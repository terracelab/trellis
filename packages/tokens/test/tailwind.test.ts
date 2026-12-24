// Tailwind v4 테마를 실제 Tailwind로 컴파일해 본다(PR-85).
// 숫자 간격 클래스는 한 가지 뜻(px)만 갖고, 간격 갈래를 빼면 Tailwind 기본 배수가 그대로 남는다.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compile } from 'tailwindcss';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { build } from '../sd.config.mjs';

const require = createRequire(import.meta.url);
const out = mkdtempSync(join(tmpdir(), 'trellis-tailwind-'));
let written: string[] = [];

beforeAll(async () => {
  written = await build({ outDir: out });
});
afterAll(() => rmSync(out, { recursive: true, force: true }));

/** 테마 파일들을 얹어 후보 클래스를 컴파일하고 `클래스 → 선언` 표로 돌려준다 */
async function classes(themeFiles: string[], candidates: string[]) {
  const css = [
    '@import "tailwindcss/theme.css" layer(theme);',
    '@import "tailwindcss/utilities.css" layer(utilities);',
    ...themeFiles.map((f) => `@import "${f}";`),
  ].join('\n');
  const compiler = await compile(css, {
    base: out,
    loadStylesheet: async (id: string, base: string) => {
      const path = id.startsWith('tailwindcss') ? require.resolve(id) : join(out, id);
      return { path, base, content: readFileSync(path, 'utf8') };
    },
  });
  const built = compiler.build(candidates);
  const table: Record<string, string> = {};
  for (const m of built.matchAll(/\.([a-z0-9\\.-]+) \{\s*([^}]+)\}/g))
    table[m[1]!.replace(/\\/g, '')] = m[2]!.trim().replace(/\s+/g, ' ');
  return table;
}

const SPACING = ['p-3', 'p-4', 'p-16', 'h-10', 'h-11', 'gap-6', 'w-64', 'm-1.5'];

describe('Tailwind 테마', () => {
  it('전부(theme.css): 숫자 간격은 모두 px다. 단계에 있으면 토큰, 없으면 1px 배수', async () => {
    const t = await classes(['tailwind/theme.css'], SPACING);
    expect(t).toEqual({
      'p-3': 'padding: calc(1px * 3);',
      'p-4': 'padding: var(--tl-space-4);',
      'p-16': 'padding: var(--tl-space-16);',
      'h-10': 'height: var(--tl-space-10);',
      'h-11': 'height: calc(1px * 11);',
      'gap-6': 'gap: var(--tl-space-6);',
      'w-64': 'width: var(--tl-space-64);',
      'm-1.5': 'margin: calc(1px * 1.5);',
    });
  });

  it('Tailwind 기본 배수(0.25rem)가 섞이지 않는다', async () => {
    const t = await classes(['tailwind/theme.css'], SPACING);
    expect(Object.values(t).filter((d) => d.includes('var(--spacing)'))).toEqual([]);
  });

  it('간격을 뺀 갈래(color · type · radius): 간격은 Tailwind 기본 그대로, 색 · 글자 · 반경은 토큰', async () => {
    const t = await classes(
      ['tailwind/color.css', 'tailwind/type.css', 'tailwind/radius.css'],
      [...SPACING, 'rounded-md', 'bg-bg-surface', 'text-fg-primary', 'font-sans'],
    );
    for (const c of SPACING) expect(t[c], c).toContain('calc(var(--spacing) * ');
    expect(t['rounded-md']).toBe('border-radius: var(--tl-radius-md);');
    expect(t['bg-bg-surface']).toBe('background-color: var(--tl-color-bg-surface);');
    expect(t['text-fg-primary']).toBe('color: var(--tl-color-fg-primary);');
    expect(t['font-sans']).toBe('font-family: var(--tl-font-family-sans);');
  });

  it('갈래 파일을 모두 얹으면 theme.css와 같은 변수다', () => {
    const vars = (file: string) =>
      [...readFileSync(join(out, file), 'utf8').matchAll(/^\s+(--[a-z0-9-]+): (.+);$/gm)].map(
        (m) => `${m[1]}: ${m[2]}`,
      );
    const files = written.filter((f) => f.startsWith('tailwind/') && f !== 'tailwind/theme.css');
    expect(files).toEqual([
      'tailwind/breakpoint.css',
      'tailwind/color.css',
      'tailwind/motion.css',
      'tailwind/radius.css',
      'tailwind/shadow.css',
      'tailwind/spacing.css',
      'tailwind/type.css',
    ]);
    expect(files.flatMap(vars).sort()).toEqual(vars('tailwind/theme.css').sort());
  });

  it('package.json이 갈래를 내보낸다', () => {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));
    expect(pkg.exports['./tailwind']).toBe('./dist/tailwind/theme.css');
    expect(pkg.exports['./tailwind/*']).toBe('./dist/tailwind/*.css');
  });
});
