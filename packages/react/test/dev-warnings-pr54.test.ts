// 개발 경고 신호(PR-54): 번들러가 `process.env.NODE_ENV`를 값으로 바꾼 뒤에는 `process`를 읽지 않아야
// 브라우저(Vite · webpack 앱)에서 경고가 켜진다. 1.2.0까지는 `typeof process`가 남아 늘 꺼졌다.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

// vitest 루트 = packages/react
const SOURCE = readFileSync(join(process.cwd(), 'src/_internal/cx.ts'), 'utf8');

/** 주석과 타입 선언을 뺀 코드 */
const code = SOURCE.replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/(^|[^:])\/\/.*$/gm, '$1')
  .replace(/^declare const process:.*$/m, '');

async function loadWith(nodeEnv: string) {
  vi.resetModules();
  vi.stubEnv('NODE_ENV', nodeEnv);
  return import('../src/_internal/cx.js');
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe('개발 경고 신호', () => {
  it('번들러가 바꾸는 식 process.env.NODE_ENV를 그대로 쓴다', () => {
    expect(code).toContain('process.env.NODE_ENV');
    expect(code).not.toMatch(/typeof\s+process/);
    expect(code).not.toMatch(/process\?\./);
  });

  it('그 식을 값으로 바꾸면 process를 더 읽지 않는다(브라우저에는 process가 없다)', () => {
    const replaced = code.replaceAll('process.env.NODE_ENV', '"development"');
    expect(replaced).not.toMatch(/\bprocess\b/);
  });

  it('바꾼 코드는 process가 없는 곳에서 개발이면 켜지고 배포면 꺼진다', () => {
    // readDev 본문만 떼어 process가 없는 범위에서 실행한다(번들러가 값을 넣은 브라우저와 같다)
    const body = /function readDev\(\)[^{]*\{([\s\S]*?)\n\}/.exec(code)?.[1];
    expect(body).toBeTruthy();
    const run = (value: string) =>
      new Function('process', body!.replaceAll('process.env.NODE_ENV', JSON.stringify(value)))(
        undefined,
      ) as boolean;
    expect(run('development')).toBe(true);
    expect(run('production')).toBe(false);
  });

  it('번들러가 바꾸지 않았고 process도 없으면 오류 없이 꺼진다', () => {
    const body = /function readDev\(\)[^{]*\{([\s\S]*?)\n\}/.exec(code)?.[1];
    const run = new Function('process', body!) as (p: unknown) => boolean;
    expect(run(undefined)).toBe(false);
  });

  it('Node(SSR · 테스트)에서는 NODE_ENV를 읽는다', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const dev = await loadWith('development');
    expect(dev.isDev).toBe(true);
    dev.warnDev('확인');
    expect(warn).toHaveBeenCalledWith('[trellis] 확인');

    warn.mockClear();
    const prod = await loadWith('production');
    expect(prod.isDev).toBe(false);
    prod.warnDev('확인');
    expect(warn).not.toHaveBeenCalled();
  });
});
