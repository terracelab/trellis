// @vitest-environment node
// 컴포넌트별 CSS 진입점(PR-91): src/css/<Name>.css가 생성 결과와 같은지, 필요한 CSS가 빠지지 않았는지 본다.
// 다르면 node scripts/build-css.mjs. 화면으로 견주는 검사는 apps/storybook의 check:css-entries
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  BASE_CSS,
  classesUsed,
  componentCssFiles,
  componentNames,
  cssEntries,
  entryCss,
  reachableModules,
  selectorClasses,
} from '../scripts/css-entries.mjs';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(PKG, 'src');
const { files, components } = cssEntries(SRC);
const names = componentNames(SRC);
const kebab = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

describe('컴포넌트별 CSS 진입점', () => {
  it('컴포넌트마다 진입점이 하나 있고 src/css의 파일이 생성 결과와 같다', () => {
    expect(Object.keys(components)).toEqual(names);
    const onDisk = readdirSync(join(SRC, 'css')).sort();
    expect(onDisk).toEqual(names.map((n) => `${n}.css`).sort());
    for (const name of names)
      expect(readFileSync(join(SRC, 'css', `${name}.css`), 'utf8'), name).toBe(
        entryCss(name, components[name]!),
      );
  });

  it('진입점은 바탕 CSS와 자기 CSS를 싣고, 순서는 styles.css와 같다', () => {
    const order = [
      ...readFileSync(join(SRC, 'styles.css'), 'utf8').matchAll(/@import '\.\/(.+?)';/g),
    ].map((m) => m[1]!);
    expect(order).toEqual(files);
    for (const name of names) {
      const list = components[name]!;
      for (const base of BASE_CSS) expect(list, `${name} ← ${base}`).toContain(base);
      const own = `${name}/${name}.css`;
      if (files.includes(own)) expect(list, name).toContain(own);
      expect(list, `${name}: styles.css 순서`).toEqual(order.filter((f) => list.includes(f)));
      for (const file of list) expect(existsSync(join(SRC, file)), `${name} ← ${file}`).toBe(true);
    }
  });

  // 생성 규칙(선택자의 클래스가 전부 쓰이는가)과 다른 길로 본다: 닿는 모듈이 다른 컴포넌트의 클래스를
  // 쓰면(tl-field__note처럼 import 없이 클래스만 빌려 쓰는 곳 포함) 그 컴포넌트의 CSS가 진입점에 있어야 한다
  it('닿는 모듈이 쓰는 클래스의 주인 CSS가 빠지지 않는다', () => {
    const owner = new Map(
      names
        .filter((n) => files.includes(`${n}/${n}.css`))
        .map((n) => [`tl-${kebab(n)}`, `${n}/${n}.css`]),
    );
    const missing: string[] = [];
    for (const name of names) {
      const list = components[name]!;
      for (const cls of classesUsed(reachableModules(SRC, name))) {
        const css = owner.get(cls.split('__')[0]!);
        if (!css || list.includes(css)) continue;
        // 주인 CSS에 그 클래스가 아예 없으면(스타일 없는 표시용 클래스) 필요 없다
        if (!new RegExp(`\\.${cls}(?![\\w-])`).test(readFileSync(join(SRC, css), 'utf8'))) continue;
        missing.push(`${name}: ${cls} → ${css}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('import로 드러나지 않는 CSS도 싣는다', () => {
    // Field 밖 오류 문구(_internal/own-note.tsx)는 Field의 클래스를 빌려 쓴다
    expect(components['TimeField']).toContain('Field/Field.css');
    expect(components['ColorField']).toContain('Field/Field.css');
    // 좁은 화면 시트 · 차트 공통 CSS
    expect(components['TimeField']).toContain('_internal/sheet.css');
    expect(components['TrendChart']).toContain('charts/charts.css');
    // 안에서 그리는 컴포넌트
    expect(components['Dialog']).toEqual(
      expect.arrayContaining(['IconButton/IconButton.css', 'Icon/Icon.css']),
    );
  });

  it('쓰지 않는 컴포넌트의 CSS는 싣지 않는다', () => {
    expect(components['Button']).toEqual([
      'Button/Button.css',
      'Icon/Icon.css',
      'Spinner/Spinner.css',
      'Tooltip/Tooltip.css',
      ...BASE_CSS,
    ]);
    const all = componentCssFiles(SRC).length;
    for (const name of names) expect(components[name]!.length, name).toBeLessThan(all / 4);
  });

  it('패키지가 진입점을 내보낸다(소스 조건 포함)', () => {
    const pkg = JSON.parse(readFileSync(join(PKG, 'package.json'), 'utf8'));
    expect(pkg.exports['./css/*.css']).toEqual({
      '@terracelab/source': './src/css/*.css',
      default: './dist/css/*.css',
    });
  });
});

describe('selectorClasses', () => {
  it('선택자마다 tl 클래스 묶음을 뽑는다(쉼표 · @media · :is · 주석)', () => {
    const css = `
      /* .tl-comment { } */
      .tl-a, .tl-b .tl-c__d[data-x='1'] { color: red; }
      @media (max-width: 639px) { .tl-a:is(.tl-e, .tl-f) > .tl-g { margin: 0; } }
      [data-theme='dark'] :where(html) { color: blue; }
    `;
    expect(selectorClasses(css).map((s: Set<string>) => [...s].sort())).toEqual([
      ['tl-a'],
      ['tl-b', 'tl-c__d'],
      ['tl-a', 'tl-e', 'tl-f', 'tl-g'],
      [],
    ]);
  });

  it('선언 값 · @keyframes 단계 · 변수 이름은 선택자가 아니다', () => {
    const css = `
      @keyframes tl-spin { from { opacity: 0; } to { opacity: 1; } }
      .tl-a { animation: tl-spin 1s; --tl-a-size: var(--tl-space-8); }
    `;
    expect(selectorClasses(css).map((s: Set<string>) => [...s])).toEqual([['tl-a']]);
  });
});
