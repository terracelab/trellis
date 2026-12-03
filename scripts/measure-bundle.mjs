#!/usr/bin/env node
// 번들 크기 재기(D-105 방법, P3-14). 진입 파일에 import 하나만 두고 vite lib 모드로 묶은 JS를 gzip -9로 잰다.
// react · react-dom · react/jsx-runtime은 외부화한다. KB = 1024바이트. 먼저 react를 빌드한다(dist를 잰다).
//
//   pnpm --filter @terracelab/trellis-react build && node scripts/measure-bundle.mjs
//
// 진입 파일은 apps/storybook/node_modules/.cache 아래에 만든다. 그 앱이 @terracelab/trellis-react를
// 워크스페이스 의존으로 가지므로 서비스가 쓰는 것과 같은 exports(dist)로 풀린다.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

const root = new URL('..', import.meta.url).pathname;
const work = join(root, 'apps/storybook/node_modules/.cache/measure-bundle');

const CASES = [
  ['Button', "import { Button } from '@terracelab/trellis-react';\nexport { Button };\n"],
  ['DataGrid', "import { DataGrid } from '@terracelab/trellis-react';\nexport { DataGrid };\n"],
  [
    'TrendChart',
    "import { TrendChart } from '@terracelab/trellis-react/charts';\nexport { TrendChart };\n",
  ],
];

const only = process.argv.slice(2);
const rows = [];
for (const [name, source] of CASES) {
  if (only.length && !only.includes(name)) continue;
  const dir = join(work, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const entry = join(dir, 'entry.js');
  writeFileSync(entry, source);
  const outDir = join(dir, 'dist');
  await build({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    build: {
      outDir,
      emptyOutDir: true,
      minify: true,
      lib: { entry, formats: ['es'], fileName: 'bundle' },
      rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] },
    },
  });
  const files = readdirSync(outDir).filter((f) => f.endsWith('.js'));
  let raw = 0;
  let gz = 0;
  for (const f of files) {
    const buf = readFileSync(join(outDir, f));
    raw += buf.length;
    gz += gzipSync(buf, { level: 9 }).length;
  }
  rows.push({ name, raw, gz });
}

const kb = (n) => (n / 1024).toFixed(1);
for (const r of rows)
  console.log(`${r.name.padEnd(10)}  ${kb(r.raw).padStart(7)}KB  gzip ${kb(r.gz)}KB`);
