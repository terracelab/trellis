// 컴포넌트별 CSS 진입점 검사(PR-91): 스토리마다 그 예시가 쓰는 컴포넌트의 진입점(css/<Name>.css)만 싣고,
// 모든 요소의 계산된 스타일이 styles.css를 다 실은 보통 빌드와 같은지 본다.
// 진입점은 이름 순 · 이름 역순 두 가지로 이어 붙인다(겹치는 파일은 지우지 않는다 — 번들러가 중복을 어떻게
// 다루든, 앱이 어떤 순서로 싣든 같아야 한다).
//   node scripts/check-css-entries.mjs [--only <id 접두>[,<id 접두>…]] [--skip-build]
// 먼저 pnpm build(react의 dist/css/index.json) · pnpm storybook:build. 이 스크립트가 컴포넌트 CSS 자리를 비운 빌드(TRELLIS_CSS_ORDER=slot)를 따로 만든다.
import { spawnSync } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';
import { APP, STATIC_DIR } from '../vrt/targets.mjs';

const REACT_SRC = join(APP, '../../packages/react/src');
/** 컴포넌트 CSS 자리를 비운 빌드. storybook-static 안이라 git · eslint가 보지 않고, 보통 빌드를 다시 하면 지워진다 */
const SLOT_DIR = join(STATIC_DIR, '__css-entries');
/** .storybook/main.ts의 CSS_SLOT과 같다 */
const SLOT = /\.tl-css-entries-slot\s*\{[^}]*\}/;
/** 미리보기 틀(.storybook/preview.tsx)이 쓰는 컴포넌트 */
const ALWAYS = ['TrellisProvider'];
const WIDTHS = [1280, 390];
const WORKERS = 6;
/** 움직이는 중에 재면 두 화면이 달라지는 속성(reduced-motion으로도 남는 것). 값이 아니라 시점 차이다 */
const MOVING =
  /^(::(before|after) )?(transform|opacity|translate|rotate|scale|stroke-dashoffset|stroke-dasharray|offset-distance|background-position(-x|-y)?|animation.*|transition.*|will-change|perspective-origin|transform-origin)$/;

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
if (!existsSync(join(STATIC_DIR, 'index.json'))) {
  console.error('storybook-static 없음. 먼저 pnpm storybook:build');
  process.exit(1);
}
if (!args.includes('--skip-build') || !existsSync(join(SLOT_DIR, 'index.json'))) {
  const res = spawnSync(
    'pnpm',
    ['exec', 'storybook', 'build', '--output-dir', SLOT_DIR, '--quiet'],
    { cwd: APP, stdio: 'inherit', env: { ...process.env, TRELLIS_CSS_ORDER: 'slot' } },
  );
  if (res.status !== 0) process.exit(res.status ?? 1);
}

/** 패키지가 내는 진입점 표(dist/css/index.json). 앱 · doctor가 보는 것과 같은 파일이다 */
const indexFile = createRequire(import.meta.url).resolve(
  '@terracelab/trellis-react/css/index.json',
);
const { components } = JSON.parse(readFileSync(indexFile, 'utf8'));
const names = Object.keys(components);
const fileText = new Map();
const text = (file) => {
  if (!fileText.has(file)) fileText.set(file, readFileSync(join(REACT_SRC, file), 'utf8'));
  return fileText.get(file);
};
/** 예시 파일이 가져오는 컴포넌트(앱이 화면에서 import하는 컴포넌트에 해당한다) */
function usedBy(name) {
  const file = join(REACT_SRC, name, `${name}.examples.tsx`);
  const used = new Set([name, ...ALWAYS]);
  if (existsSync(file))
    for (const m of readFileSync(file, 'utf8').matchAll(/from\s*'\.\.\/([A-Za-z0-9]+)\//g))
      if (names.includes(m[1])) used.add(m[1]);
  return [...used].sort();
}
/** 진입점을 순서대로 이어 붙인 CSS. 진입점마다 자기 목록 전체를 다시 싣는다 */
function entriesCss(list) {
  return list.map((n) => components[n].map(text).join('\n')).join('\n');
}

const index = JSON.parse(readFileSync(join(STATIC_DIR, 'index.json'), 'utf8'));
const stories = Object.values(index.entries).filter(
  (e) => e.type === 'story' && (!only || only.some((prefix) => e.id.startsWith(prefix))),
);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};
const server = createServer((req, res) => {
  const url = decodeURIComponent((req.url ?? '/').split('?')[0]);
  let file = normalize(join(STATIC_DIR, url));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!file.startsWith(STATIC_DIR) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

async function styles(page, url, width) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(url);
  await page.waitForFunction(
    () =>
      document.body.classList.contains('sb-show-main') &&
      document.querySelector('#storybook-root')?.childElementCount,
    null,
    { timeout: 20000 },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  return page.evaluate(() => {
    const out = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (['SCRIPT', 'STYLE', 'LINK'].includes(el.tagName)) continue;
      const props = {};
      for (const pseudo of [null, '::before', '::after']) {
        const cs = getComputedStyle(el, pseudo);
        if (pseudo && (cs.content === 'none' || cs.content === 'normal')) continue;
        for (let i = 0; i < cs.length; i++)
          props[pseudo ? `${pseudo} ${cs[i]}` : cs[i]] = cs.getPropertyValue(cs[i]);
      }
      out.push({ el: `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`, props });
    }
    return out;
  });
}

/**
 * 사용자 정의 속성(--tl-*)의 계산된 값은 CSS에 적힌 글자 그대로라 공백까지 남는다.
 * 보통 빌드는 줄인 CSS이고 진입점은 원본 CSS라 여러 줄로 적은 값(`color-mix(\n in srgb, …)`)의 공백만 다르다.
 * 그 속성을 쓰는 쪽(background 등)은 따로 견주므로 여기서는 공백을 빼고 견준다
 */
const sameValue = (k, a, b) =>
  a === b ||
  (/^(::(before|after) )?--/.test(k) && a.replace(/\s+/g, '') === (b ?? '').replace(/\s+/g, ''));

function compare(full, part) {
  if (full.length !== part.length) return [`요소 수 ${full.length} ≠ ${part.length}`];
  const out = [];
  for (let i = 0; i < full.length; i++)
    for (const [k, v] of Object.entries(full[i].props))
      if (!sameValue(k, v, part[i].props[k]) && !MOVING.test(k))
        out.push(
          `${full[i].el.slice(0, 80)} { ${k}: ${v.slice(0, 50)} → ${(part[i].props[k] ?? '없음').slice(0, 50)} }`,
        );
  return out;
}

const failures = [];
const queue = [...stories];
let done = 0;
async function worker() {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const fullPage = await context.newPage();
  const partPage = await context.newPage();
  let css = '';
  await partPage.route('**/*.css', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    if (!SLOT.test(body)) return route.fulfill({ response });
    // 함수로 넘긴다: CSS 안의 `$`가 치환 무늬로 읽히지 않게
    await route.fulfill({ response, body: body.replace(SLOT, () => css) });
  });
  while (queue.length) {
    const story = queue.shift();
    const used = usedBy(story.title.split('/').pop());
    const query = `iframe.html?id=${story.id}&viewMode=story&globals=theme:light;density:compact;locale:ko`;
    for (const order of ['이름 순', '이름 역순']) {
      css = entriesCss(order === '이름 순' ? used : [...used].reverse());
      for (const width of WIDTHS) {
        let diff = [];
        // 한 번 다르면 다시 잰다(늦게 뜨는 요소 때문에 요소 수가 어긋날 때가 있다)
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const [full, part] = await Promise.all([
              styles(fullPage, `${origin}/${query}`, width),
              styles(partPage, `${origin}/__css-entries/${query}`, width),
            ]);
            diff = compare(full, part);
          } catch (error) {
            diff = [`오류 ${String(error).split('\n')[0].slice(0, 160)}`];
          }
          if (!diff.length) break;
        }
        if (diff.length) failures.push({ id: story.id, order, width, used, diff });
      }
    }
    done++;
    if (done % 50 === 0) console.log(`${done}/${stories.length}`);
  }
  await context.close();
}
await Promise.all(Array.from({ length: WORKERS }, worker));
await browser.close();
server.close();

for (const f of failures) {
  console.error(`\n${f.id} · ${f.order} · ${f.width} · 진입점 ${f.used.join(' ')}`);
  for (const line of f.diff.slice(0, 12)) console.error(`  ${line}`);
  if (f.diff.length > 12) console.error(`  … ${f.diff.length - 12}개 더`);
}
console.log(
  `css 진입점: 스토리 ${stories.length} × 순서 2 × 폭 ${WIDTHS.length} · 다른 화면 ${failures.length}`,
);
process.exit(failures.length ? 1 : 0);
