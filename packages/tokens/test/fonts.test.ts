import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { rangeCodepoints, woff2Codepoints, woff2Table } from '../scripts/woff2-cmap.mjs';
import { fontsCss, fontsSubsetCss } from '../sd/formats/css.mjs';
import { PKG } from './helpers';

const FONTS = join(PKG, 'fonts');
const SUBSET = join(FONTS, 'subset');
const sha256 = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
const BUNDLE = {
  native: { primitive: [{ path: ['font', 'family', 'sans'], $value: 'Pretendard Variable' }] },
};

interface SubsetMeta {
  version: string;
  sources: { package: string; integrity: string }[];
  counts: { full: number; covered: number; uncovered: number; files: number; bytes: number };
  faces: { file: string; bytes: number; chars: number; unicodeRange: string }[];
  uncovered: string;
}
const META = JSON.parse(readFileSync(join(SUBSET, 'faces.json'), 'utf8')) as SubsetMeta;

describe('fonts', () => {
  it('CHECKSUMS와 파일 해시가 같다', () => {
    const lines = readFileSync(join(FONTS, 'CHECKSUMS'), 'utf8').trim().split('\n');
    expect(lines.map((l) => l.split(/\s+/)[1])).toEqual([
      'PretendardVariable.woff2',
      'LICENSE-OFL.txt',
      'LICENSE-OFL-STD.txt',
    ]);
    for (const line of lines) {
      const [hash, file] = line.split(/\s+/);
      expect(sha256(join(FONTS, file!)), file).toBe(hash);
    }
  });

  it('woff2는 1.5~2.5MB이고 OFL 라이선스가 함께 있다', () => {
    const size = statSync(join(FONTS, 'PretendardVariable.woff2')).size;
    expect(size).toBeGreaterThan(1.5e6);
    expect(size).toBeLessThan(2.5e6);
    expect(readFileSync(join(FONTS, 'LICENSE-OFL.txt'), 'utf8')).toContain(
      'SIL Open Font License, Version 1.1',
    );
  });

  it('fonts.css의 url()이 dist/css 기준으로 실제 파일을 가리킨다', () => {
    const css = fontsCss(BUNDLE);
    const url = /url\("([^"]+)"\)/.exec(css)?.[1];
    expect(url).toBeDefined();
    expect(existsSync(resolve(join(PKG, 'dist/css'), url!))).toBe(true);
    expect(css).toContain('font-display: swap');
    expect(css).toContain('font-weight: 100 900');
    expect(dirname(url!)).toBe('../../fonts');
  });
});

// 글자 범위로 나눈 조각 글꼴(D-177). 조각은 Pretendard가 배포한 파일 그대로이고, 범위는 조각의 글자표에서 계산한 생성물이다
describe('fonts-subset', () => {
  const full = woff2Codepoints(readFileSync(join(FONTS, 'PretendardVariable.woff2')));
  const faces = META.faces.map((face) => ({
    ...face,
    range: rangeCodepoints(face.unicodeRange),
    buf: readFileSync(join(SUBSET, face.file)),
  }));
  const owner = new Map<number, string>();
  for (const face of faces) for (const c of face.range) owner.set(c, face.file);
  const uncovered = rangeCodepoints(META.uncovered);
  const cp = (ch: string) => ch.codePointAt(0)!;

  it('조각 파일은 faces.json · CHECKSUMS와 같고 그 밖의 파일이 없다', () => {
    const lines = readFileSync(join(SUBSET, 'CHECKSUMS'), 'utf8').trim().split('\n');
    expect(lines.map((l) => l.split(/\s+/)[1])).toEqual(META.faces.map((f) => f.file));
    for (const line of lines) {
      const [hash, file] = line.split(/\s+/);
      expect(sha256(join(SUBSET, file!)), file).toBe(hash);
    }
    expect(readdirSync(SUBSET).sort()).toEqual(
      [...META.faces.map((f) => f.file), 'CHECKSUMS', 'faces.json'].sort(),
    );
    for (const face of faces) expect(face.buf.length, face.file).toBe(face.bytes);
  });

  it('Pretendard 1.3.9와 Pretendard Std 1.3.9의 가변 굵기 조각이고 라이선스가 함께 있다', () => {
    expect(META.version).toBe('1.3.9');
    expect(META.sources.map((s) => s.package)).toEqual([
      'pretendard@1.3.9',
      'pretendard-std@1.3.9',
    ]);
    for (const face of faces) {
      expect(face.file).toMatch(/^Pretendard(Std)?Variable\.subset\.\d+\.woff2$/);
      // 굵기 축 표(fvar)가 있어야 font-weight 100~900을 한 파일로 그린다
      expect(woff2Table(face.buf, 'fvar'), face.file).not.toBeNull();
    }
    const std = readFileSync(join(FONTS, 'LICENSE-OFL-STD.txt'), 'utf8');
    expect(std).toContain('SIL Open Font License, Version 1.1');
    expect(std).toContain('Reserved Font Name Pretendard Std');
  });

  it('조각이 맡은 글자는 그 파일에 글리프가 있고, 조각끼리 겹치지 않는다', () => {
    let total = 0;
    for (const face of faces) {
      const glyphs = woff2Codepoints(face.buf);
      expect(face.range.size, face.file).toBe(face.chars);
      expect(face.range.size, face.file).toBeGreaterThan(0);
      for (const c of face.range) {
        if (!glyphs.has(c)) throw new Error(`${face.file}에 U+${c.toString(16)} 글리프가 없다`);
      }
      total += face.range.size;
    }
    expect(owner.size).toBe(total);
  });

  it('조각의 글자 범위 합 + 남는 글자 = 통파일의 글자', () => {
    expect(full.size).toBe(META.counts.full);
    expect(owner.size).toBe(META.counts.covered);
    expect(uncovered.size).toBe(META.counts.uncovered);
    for (const c of owner.keys()) expect(full.has(c)).toBe(true);
    for (const c of uncovered) {
      expect(full.has(c)).toBe(true);
      expect(owner.has(c)).toBe(false);
    }
    expect(owner.size + uncovered.size).toBe(full.size);
    // 통파일 14,336자 가운데 13,289자. 남는 1,047자는 fonts-subset.css가 선언하지 않는다
    expect(META.counts).toMatchObject({ full: 14336, covered: 13289, uncovered: 1047 });
  });

  it('한글 음절 11,172자 · 호환 자모 · 기본 라틴 글자 · 업무 화면 기호가 조각에 있다', () => {
    for (let c = 0xac00; c <= 0xd7a3; c++) expect(owner.has(c)).toBe(true);
    for (let c = 0x3131; c <= 0x318e; c++) expect(owner.has(c)).toBe(full.has(c));
    for (let c = 0x20; c <= 0x7e; c++) expect(owner.has(c)).toBe(true);
    const marks = '−±×÷%‰·…•※→←↑↓▲▼◀▶■□●○①②③⑩₩€¥£℃㎡㎏㈜№™©®—–‘’“”「」『』≤≥≠';
    for (const ch of marks) expect(owner.has(cp(ch)), ch).toBe(true);
    for (const ch of 'ñÖéüçÁãЯяαωşČłđ₹₫₽') expect(owner.has(cp(ch)), ch).toBe(true);
  });

  it('숫자 · 기본 라틴 글자 · 음수 기호가 한 파일에서 나온다(숫자 옆 기호의 높이가 통파일과 같다)', () => {
    const file = owner.get(cp('0'));
    for (const ch of '0123456789+-−.,:/%() ABCXYZabcxyz·') expect(owner.get(cp(ch)), ch).toBe(file);
  });

  it('남는 글자는 발음 기호 · 결합 부호 · 일부 기호다. 화면 글에 흔한 글자는 없다', () => {
    // Trellis가 직접 그리는 글자 가운데 남는 것: 단축키 표시 둘
    for (const ch of '⌘↵') expect(uncovered.has(cp(ch)), ch).toBe(true);
    for (const c of uncovered) {
      const hangul = (c >= 0xac00 && c <= 0xd7a3) || (c >= 0x3131 && c <= 0x318e);
      if (hangul || (c >= 0x20 && c <= 0xff)) throw new Error(`U+${c.toString(16)}가 남았다`);
    }
  });

  it('fonts-subset.css는 조각마다 @font-face 하나, fonts.css와 같은 이름 · 굵기 범위로 쓴다', () => {
    const css = fontsSubsetCss(BUNDLE, META.faces);
    const rules = [...css.matchAll(/@font-face \{([^}]*)\}/g)].map((m) => m[1]!);
    expect(rules.length).toBe(META.faces.length);
    rules.forEach((rule, i) => {
      const face = META.faces[i]!;
      expect(rule).toContain('font-family: "Pretendard Variable";');
      expect(rule).toContain('font-weight: 100 900;');
      expect(rule).toContain('font-display: swap;');
      expect(rule).toContain(`unicode-range: ${face.unicodeRange};`);
      const url = /url\("([^"]+)"\) format\("woff2"\)/.exec(rule)?.[1];
      expect(url).toBe(`../../fonts/subset/${face.file}`);
      expect(existsSync(resolve(join(PKG, 'dist/css'), url!))).toBe(true);
    });
  });

  it('조각은 모두 합쳐 2.9~3.3MB다', () => {
    const bytes = faces.reduce((sum, f) => sum + f.buf.length, 0);
    expect(bytes).toBe(META.counts.bytes);
    expect(bytes).toBeGreaterThan(2.9e6);
    expect(bytes).toBeLessThan(3.3e6);
  });
});
