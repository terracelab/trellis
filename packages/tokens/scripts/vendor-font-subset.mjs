// Pretendard가 배포하는 조각(dynamic subset)을 fonts/subset/에 담고, 조각마다 맡는 글자 범위를 정한다(D-177).
// 글꼴 파일은 고치지 않고 그대로 복사한다. 범위는 조각의 글자표(cmap)를 읽어 계산해 faces.json에 적고,
// 빌드(sd.config.mjs)가 그 표로 dist/css/fonts-subset.css를 쓴다. 글꼴 버전을 올릴 때만 다시 돌린다.
//
//   npm pack pretendard@1.3.9 pretendard-std@1.3.9
//   node scripts/vendor-font-subset.mjs --pretendard pretendard-1.3.9.tgz --std pretendard-std-1.3.9.tgz
//
// 범위를 정하는 법
//   1. 라틴 조각(pretendard-std, 7개)이 자기 범위에서 글리프가 있는 글자를 먼저 맡는다. 겹치는 글자는 뒤에 선언된 조각이 맡는다.
//      숫자 · 기본 라틴 글자 · 음수 기호(U+2212)가 한 파일에서 나와야 숫자 옆 기호의 높이(문맥 대체)가 통파일과 같다.
//   2. 한글 조각(pretendard, 92개)이 나머지를 맡는다. 공식 범위 가운데 글리프가 없는 코드포인트는 뺀다.
//   3. 어느 조각에도 없는 글자는 uncovered에 적는다. fonts-subset.css는 그 글자를 선언하지 않는다(시스템 글꼴로 넘어간다).

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatUnicodeRange, rangeCodepoints, woff2Codepoints } from './woff2-cmap.mjs';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const FONTS = join(PKG, 'fonts');
const OUT = join(FONTS, 'subset');
const VERSION = '1.3.9';

/** npm 레지스트리가 적은 꾸러미 무결성 값. 다르면 멈춘다 */
const SOURCES = {
  pretendard: {
    name: 'pretendard',
    integrity:
      'sha512-PaQAADyLY5v4kYFwkpSJHbSSYIkiriY/1xXw75TKoZ9UQQqeU+tvP05yTdZAWibiIYoo8ZKtRv8PM7w0IaywSw==',
    css: 'package/dist/web/variable/pretendardvariable-dynamic-subset.css',
    dir: 'package/dist/web/variable/woff2-dynamic-subset',
    extra: ['package/dist/web/variable/woff2/PretendardVariable.woff2'],
  },
  std: {
    name: 'pretendard-std',
    integrity:
      'sha512-83gUehoxcEEPm4nDeuHAdsbXTojdT7MglGdteNqK0dZTs+AMtnEDnYrsLAMPJcGvIDOeOl299gRgiZw+RB9hHw==',
    css: 'package/dist/web/variable/pretendardvariable-std-dynamic-subset.css',
    dir: 'package/dist/web/variable/woff2-dynamic-subset',
    extra: ['package/dist/LICENSE.txt'],
  },
};

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

function unpack(source, tarball, into) {
  if (!tarball)
    throw new Error(`--${source.name === 'pretendard' ? 'pretendard' : 'std'} <tgz>가 필요하다`);
  const got = `sha512-${createHash('sha512').update(readFileSync(tarball)).digest('base64')}`;
  if (got !== source.integrity)
    throw new Error(`${basename(tarball)}의 무결성 값이 ${source.name}@${VERSION}과 다르다`);
  const dir = join(into, source.name);
  mkdirSync(dir, { recursive: true });
  execFileSync('tar', ['-xzf', tarball, '-C', dir, source.css, source.dir, ...source.extra]);
  return dir;
}

/** 공식 CSS의 @font-face → { file, range(공식 범위), glyphs(파일의 글자표) } (선언 순서) */
function officialFaces(root, source) {
  const css = readFileSync(join(root, source.css), 'utf8');
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => {
    const file = /woff2-dynamic-subset\/([^"')]+\.woff2)/.exec(m[1])[1];
    const path = join(root, source.dir, file);
    return {
      file,
      path,
      range: rangeCodepoints(/unicode-range:\s*([^;]+);/.exec(m[1])[1]),
      glyphs: woff2Codepoints(readFileSync(path)),
    };
  });
}

const work = mkdtempSync(join(tmpdir(), 'trellis-fonts-'));
try {
  const krRoot = unpack(SOURCES.pretendard, arg('pretendard'), work);
  const stdRoot = unpack(SOURCES.std, arg('std'), work);

  // 통파일은 이미 fonts/에 있는 것과 같은 파일이어야 한다(같은 판의 글자표로 견준다)
  const fullBuf = readFileSync(join(krRoot, SOURCES.pretendard.extra[0]));
  const bundled = readFileSync(join(FONTS, 'PretendardVariable.woff2'));
  if (sha256(fullBuf) !== sha256(bundled))
    throw new Error('꾸러미의 통파일이 fonts/PretendardVariable.woff2와 다르다');
  const full = woff2Codepoints(fullBuf);

  const kr = officialFaces(krRoot, SOURCES.pretendard);
  const std = officialFaces(stdRoot, SOURCES.std);

  const owner = new Map();
  // 1. 라틴 조각: 뒤에 선언된 조각이 먼저 맡는다(브라우저가 겹치는 범위를 고르는 순서와 같다)
  for (const face of [...std].reverse())
    for (const c of face.range)
      if (face.glyphs.has(c) && full.has(c) && !owner.has(c)) owner.set(c, face);
  // 2. 한글 조각: 나머지
  for (const face of kr)
    for (const c of face.range) {
      if (!face.glyphs.has(c) || !full.has(c)) continue;
      if (owner.has(c)) {
        if (kr.includes(owner.get(c))) throw new Error(`한글 조각끼리 겹친다: U+${c.toString(16)}`);
        continue;
      }
      owner.set(c, face);
    }

  const owned = new Map([...kr, ...std].map((f) => [f, []]));
  for (const [c, face] of owner) owned.get(face).push(c);
  const uncovered = [...full].filter((c) => !owner.has(c));

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  const faces = [];
  const checksums = [];
  for (const face of [...kr, ...std]) {
    const chars = owned.get(face);
    if (chars.length === 0) continue; // 맡을 글자가 없는 조각은 담지 않는다
    const buf = readFileSync(face.path);
    copyFileSync(face.path, join(OUT, face.file));
    checksums.push(`${sha256(buf)}  ${face.file}`);
    faces.push({
      file: face.file,
      bytes: buf.length,
      chars: chars.length,
      unicodeRange: formatUnicodeRange(chars),
    });
  }
  const meta = {
    $comment: '생성물 — 수정 금지. node scripts/vendor-font-subset.mjs (D-177)',
    version: VERSION,
    sources: Object.values(SOURCES).map((s) => ({
      package: `${s.name}@${VERSION}`,
      integrity: s.integrity,
    })),
    counts: {
      full: full.size,
      covered: owner.size,
      uncovered: uncovered.length,
      files: faces.length,
      bytes: faces.reduce((sum, f) => sum + f.bytes, 0),
    },
    faces,
    uncovered: formatUnicodeRange(uncovered),
  };
  writeFileSync(join(OUT, 'faces.json'), `${JSON.stringify(meta, null, 2)}\n`);
  writeFileSync(join(OUT, 'CHECKSUMS'), `${checksums.join('\n')}\n`);
  copyFileSync(join(stdRoot, 'package/dist/LICENSE.txt'), join(FONTS, 'LICENSE-OFL-STD.txt'));

  const { counts } = meta;
  console.log(
    `fonts/subset: 조각 ${counts.files}개 · ${(counts.bytes / 1024).toFixed(0)}KB · 통파일 ${counts.full}자 가운데 ${counts.covered}자(남는 글자 ${counts.uncovered}자)`,
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
