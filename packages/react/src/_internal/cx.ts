export const cx = (...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(' ');

/** undefined 값을 뺀 객체(스프레드로 옵션 props를 넘길 때) */
export function def<T extends object>(o: T): { [K in keyof T]: Exclude<T[K], undefined> } {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as {
    [K in keyof T]: Exclude<T[K], undefined>;
  };
}

declare const process: { env: { NODE_ENV?: string } };

/**
 * 개발 모드인지 읽는다. 번들러(Vite · webpack · esbuild · Rollup replace)는 `process.env.NODE_ENV`라는
 * 글자를 값으로 바꿔 넣는다. 그래서 이 식을 그대로 적어야 한다. `typeof process`로 먼저 막거나
 * `process?.env?.['NODE_ENV']`로 적으면 번들러가 바꾸지 못하고, 브라우저에는 `process`가 없어 늘 꺼진다(PR-54).
 * 번들러 없이 읽는 브라우저 페이지는 `process`가 없어 오류가 나므로 잡아서 끈다. Node(SSR · 테스트)는 실제 값을 읽는다.
 */
function readDev(): boolean {
  try {
    return process.env.NODE_ENV !== 'production';
  } catch {
    return false;
  }
}

/** 개발 모드 경고를 켤지. 배포 빌드(NODE_ENV=production)에서는 꺼진다 */
export const isDev = readDev();
export function warnDev(message: string): void {
  if (isDev) console.warn(`[trellis] ${message}`);
}
