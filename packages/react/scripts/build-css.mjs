// 컴포넌트 CSS를 dist로 복사하고 dist/styles.css(@import 집합)와 컴포넌트별 진입점(css/<Name>.css)을 만든다.
// tsc는 CSS를 다루지 않는다.
// src/styles.css · src/css/*.css도 같은 글로 만든다: 소비 앱이 '@terracelab/source' 조건으로 소스를 바로 읽을 때 쓴다(D-58).
import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ENTRY_DIR,
  componentCssFiles,
  cssEntries,
  entryCss,
  exportOwners,
} from './css-entries.mjs';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(PKG, 'src');
const DIST = join(PKG, 'dist');

const files = componentCssFiles(SRC);
for (const file of files) {
  const out = join(DIST, file);
  mkdirSync(dirname(out), { recursive: true });
  copyFileSync(join(SRC, file), out);
}
const entry = `/* 생성물 — scripts/build-css.mjs. 모든 컴포넌트 CSS의 @import 집합 */\n${files
  .map((f) => `@import './${f}';`)
  .join('\n')}\n`;
writeFileSync(join(DIST, 'styles.css'), entry);
writeFileSync(join(SRC, 'styles.css'), entry);

// 컴포넌트별 진입점: 그 컴포넌트와 안에서 그리는 컴포넌트의 CSS만 가져온다(PR-91)
const { components } = cssEntries(SRC);
for (const root of [SRC, DIST]) {
  const dir = join(root, ENTRY_DIR);
  mkdirSync(dir, { recursive: true });
  // 없어진 컴포넌트의 진입점을 남기지 않는다
  for (const f of readdirSync(dir)) if (f.endsWith('.css')) rmSync(join(dir, f));
  for (const [name, list] of Object.entries(components))
    writeFileSync(join(dir, `${name}.css`), entryCss(name, list));
}
// 진입점 목록(dist만): 컴포넌트 → CSS 파일, 내보내는 이름 → 컴포넌트. trellis-skill doctor가 빠진 진입점을 찾는다
writeFileSync(
  join(DIST, ENTRY_DIR, 'index.json'),
  `${JSON.stringify({ components, exports: exportOwners(SRC) })}\n`,
);
console.log(
  `styles.css: ${files.length}개 CSS · css/<Name>.css: ${Object.keys(components).length}개`,
);
