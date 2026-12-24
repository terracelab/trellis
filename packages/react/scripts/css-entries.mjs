// 컴포넌트별 CSS 진입점(PR-91): 컴포넌트 하나가 화면에 그려질 때 필요한 CSS 파일을 계산한다.
//   1. 컴포넌트 모듈에서 상대 import를 따라 닿는 모듈을 모은다(타입만 가져오는 import · 예시는 뺀다).
//   2. 그 모듈들이 쓰는 `tl-*` 클래스를 모은다.
//   3. CSS 파일마다 선택자를 읽어, 선택자의 `tl-*` 클래스가 전부 2에 있으면 그 파일이 필요하다.
//      닿는 컴포넌트 폴더의 CSS는 클래스와 상관없이 넣는다(클래스 이름을 조합해 만드는 곳을 놓치지 않게).
//   4. 바탕 CSS(포커스 링 · 접근성 모드 · 다크 깊이 · 스크롤바)는 늘 넣는다.
// 순서는 styles.css와 같다. 진입점 하나는 styles.css에서 그 파일들만 남긴 것과 같다.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

/** 컴포넌트별 진입점이 놓이는 폴더(src · dist 아래). 여기 파일은 컴포넌트 CSS가 아니라 생성물이다 */
export const ENTRY_DIR = 'css';

/** 어느 컴포넌트를 쓰든 필요한 CSS */
export const BASE_CSS = [
  '_internal/a11y-modes.css',
  '_internal/elevation.css',
  '_internal/focus.css',
  '_internal/scrollbar.css',
];

const CLASS = /(?<![\w-])tl-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?/g;
const posix = (p) => p.split('\\').join('/');

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
}

/** styles.css에 들어가는 CSS(상대 경로, styles.css 순서) */
export function componentCssFiles(src) {
  return walk(src)
    .filter((f) => f.endsWith('.css'))
    .map((f) => posix(relative(src, f)))
    .filter((f) => f !== 'styles.css' && !f.startsWith(`${ENTRY_DIR}/`))
    .sort();
}

/** 진입점을 내는 컴포넌트: `<Name>/<Name>.tsx`가 있는 폴더 */
export function componentNames(src) {
  return readdirSync(src, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(src, e.name, `${e.name}.tsx`)))
    .map((e) => e.name)
    .sort();
}

function resolveImport(from, spec) {
  const base = resolve(dirname(from), spec.replace(/\.js$/, ''));
  for (const file of [`${base}.tsx`, `${base}.ts`, join(base, 'index.ts'), join(base, 'index.tsx')])
    if (existsSync(file) && statSync(file).isFile()) return file;
  return null;
}

/** 모듈이 값으로 가져오는 상대 경로 모듈(`import type` · `export type`은 뺀다) */
function importsOf(file) {
  const out = [];
  const source = readFileSync(file, 'utf8');
  for (const m of source.matchAll(
    /(?:^|\n)\s*(import|export)\s([^'";]*?)from\s*['"](\.[^'"]+)['"]/g,
  )) {
    if (/^type\s/.test(m[2])) continue;
    const target = resolveImport(file, m[3]);
    if (target) out.push(target);
  }
  for (const m of source.matchAll(/(?:^|\n)\s*import\s*['"](\.[^'"]+)['"]/g)) {
    const target = resolveImport(file, m[1]);
    if (target) out.push(target);
  }
  return out;
}

/** 컴포넌트 모듈에서 닿는 모듈 전부 */
export function reachableModules(src, name) {
  const entry = join(src, name, `${name}.tsx`);
  const seen = new Set([entry]);
  const queue = [entry];
  while (queue.length)
    for (const next of importsOf(queue.pop()))
      if (!seen.has(next) && !/\.examples\.tsx$/.test(next)) {
        seen.add(next);
        queue.push(next);
      }
  return [...seen].sort();
}

/** 모듈들이 쓰는 `tl-*` 클래스 */
export function classesUsed(modules) {
  const used = new Set();
  for (const file of modules)
    for (const m of readFileSync(file, 'utf8').matchAll(CLASS)) used.add(m[0]);
  return used;
}

/**
 * CSS 글에서 선택자마다 `tl-*` 클래스 묶음을 뽑는다. 주석 · 선언 블록 · @규칙 머리는 건너뛴다.
 * 클래스가 없는 선택자(`[data-theme]` · `:where(html)`)는 빈 묶음이다
 */
export function selectorClasses(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [];
  let depth = 0;
  let prelude = '';
  /** 선언 블록 안이면 true. @media · @supports처럼 규칙을 품는 블록은 false */
  const stack = [];
  for (const ch of text) {
    if (ch === '{') {
      const head = prelude.trim();
      const nested = /^@(media|supports|layer|container|scope|starting-style)\b/.test(head);
      const inDeclarations = stack[stack.length - 1] === true;
      if (!nested && !head.startsWith('@') && !inDeclarations)
        for (const selector of splitSelectors(head))
          out.push(new Set([...selector.matchAll(CLASS)].map((m) => m[0])));
      stack.push(!nested);
      depth++;
      prelude = '';
    } else if (ch === '}') {
      stack.pop();
      depth--;
      prelude = '';
    } else if (ch === ';' && (depth === 0 || stack[stack.length - 1] === true)) {
      prelude = '';
    } else prelude += ch;
  }
  return out;
}

/** 쉼표로 선택자를 나눈다. `:is(a, b)` 안의 쉼표는 나누지 않는다 */
function splitSelectors(prelude) {
  const out = [];
  let depth = 0;
  let current = '';
  for (const ch of prelude) {
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) {
      out.push(current);
      current = '';
    } else current += ch;
  }
  if (current.trim()) out.push(current);
  return out;
}

/**
 * 컴포넌트마다 필요한 CSS 파일을 계산한다.
 * @returns {{ files: string[], components: Record<string, string[]> }} files는 styles.css 순서
 */
export function cssEntries(src) {
  const files = componentCssFiles(src);
  const selectors = new Map(
    files.map((f) => [f, selectorClasses(readFileSync(join(src, f), 'utf8'))]),
  );
  const components = {};
  for (const name of componentNames(src)) {
    const modules = reachableModules(src, name);
    const used = classesUsed(modules);
    const need = new Set(BASE_CSS);
    for (const file of modules) {
      const rel = posix(relative(src, file));
      const folder = rel.split('/')[0];
      // 닿는 컴포넌트 폴더의 CSS, 모듈 옆에 같은 이름으로 놓인 CSS(_internal/sheet.tsx ↔ sheet.css)
      for (const css of [`${folder}/${folder}.css`, rel.replace(/\.tsx?$/, '.css')])
        if (selectors.has(css)) need.add(css);
    }
    for (const [css, list] of selectors)
      if (list.some((classes) => classes.size > 0 && [...classes].every((c) => used.has(c))))
        need.add(css);
    components[name] = files.filter((f) => need.has(f));
  }
  return { files, components };
}

/**
 * 패키지가 내보내는 이름 → 그 이름이 사는 컴포넌트. `useToast` → `Toast`, `TooltipProvider` → `Tooltip`.
 * 앱이 import한 이름에서 필요한 진입점을 찾는 데 쓴다(trellis-skill doctor). 타입 · 계산 함수는 뺀다
 */
export function exportOwners(src) {
  const names = new Set(componentNames(src));
  const barrels = [
    ...readdirSync(join(src, 'core')).map((f) => join(src, 'core', f)),
    join(src, 'charts', 'index.ts'),
    join(src, 'form', 'index.ts'),
    join(src, 'index.ts'),
  ].filter((f) => f.endsWith('.ts') && existsSync(f));
  const owners = {};
  for (const file of barrels)
    for (const m of readFileSync(file, 'utf8').matchAll(
      /export\s*\{([^}]*)\}\s*from\s*['"]\.\.\/([A-Za-z0-9]+)\//g,
    )) {
      if (!names.has(m[2])) continue;
      for (const part of m[1].split(',')) {
        const item = part.trim();
        if (!item || /^type\s/.test(item)) continue;
        const name = item.split(/\s+as\s+/).pop();
        // 화면에 그리는 이름만: 컴포넌트(대문자로 시작)와 훅. 계산 함수(kpiValue)는 CSS가 필요 없다
        if (/^(?:[A-Z]|use[A-Z])/.test(name)) owners[name] = m[2];
      }
    }
  return Object.fromEntries(Object.entries(owners).sort(([a], [b]) => (a < b ? -1 : 1)));
}

/** 진입점 파일 글. src/css와 dist/css에 같은 글을 쓴다(둘 다 컴포넌트 폴더의 옆 폴더다) */
export function entryCss(name, list) {
  return `/* 생성물 — scripts/build-css.mjs. ${name}에 필요한 CSS(안에서 그리는 컴포넌트 포함). 순서는 styles.css와 같다 */\n${list
    .map((f) => `@import '../${f}';`)
    .join('\n')}\n`;
}
