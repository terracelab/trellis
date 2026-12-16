// 값이 바뀔 때 이전 값에서 새 값으로 옮겨 가는 계산(PR-82 · D-172). DOM · React를 모른다.
// 차트는 경로(d)나 SVG 속성을 CSS로 전환하지 않는다. 데이터 값을 프레임마다 보간하고
// 기존 geom 함수로 다시 계산한다. 웹은 requestAnimationFrame으로, 네이티브는 차트 구현(P1-19) 때 같은 함수를 쓴다.

/** 키 → 값. 보간하는 단위다(막대 하나 · 띠 칸 하나 · 선의 점 하나) */
export type TweenFrame = Readonly<Record<string, number>>;

/** a에서 b로 t만큼 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * 두 프레임을 t(0~1, 곡선을 지난 값)에서 섞는다. 키는 합집합이다.
 * 새로 생긴 키는 0에서 시작하고, 없어진 키는 0으로 간다. t가 1이면 새 프레임의 키만 남는다.
 */
export function tweenFrame(from: TweenFrame, to: TweenFrame, t: number): Record<string, number> {
  if (t >= 1) return { ...to };
  const out: Record<string, number> = {};
  for (const k of Object.keys(to)) out[k] = lerp(from[k] ?? 0, to[k]!, t);
  for (const k of Object.keys(from)) if (!(k in to)) out[k] = lerp(from[k]!, 0, t);
  return out;
}

/** 같은 키 · 같은 값이면 true(다시 그려도 옮길 것이 없다) */
export function sameFrame(a: TweenFrame, b: TweenFrame): boolean {
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  return ka.every((k) => k in b && Object.is(a[k], b[k]));
}

/**
 * 선 · 면 · Sparkline은 점 수와 x가 모두 같을 때만 옮긴다. 다르면 첫 그리기를 다시 한다.
 * 점이 늘거나 줄면 어느 점이 어디로 가는지 정할 수 없다.
 */
export function sameXs(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
}

/**
 * 행 배열 → 프레임. 키는 `<행 키>\u0000<계열 키>`다. 행 키는 x 값(막대 · 선)이나 이름(띠 · 도넛)이다.
 * 숫자가 아닌 값(빈 칸)은 넣지 않는다.
 */
export function rowsFrame(
  rows: readonly Readonly<Record<string, unknown>>[],
  rowKey: (row: Readonly<Record<string, unknown>>, index: number) => string,
  valueKeys: readonly string[],
): Record<string, number> {
  const out: Record<string, number> = {};
  rows.forEach((r, i) => {
    const rk = rowKey(r, i);
    for (const k of valueKeys) {
      const v = r[k];
      if (typeof v === 'number' && Number.isFinite(v)) out[`${rk}\u0000${k}`] = v;
    }
  });
  return out;
}

/**
 * 프레임 → 행 배열. rows의 숫자 칸을 프레임 값으로 바꾼다. 프레임에 없는 칸은 그대로 둔다.
 * 레이아웃(x 자리 · 축)은 새 rows로 잡고 표시 값만 바꿀 때 쓴다.
 */
export function frameRows<R extends Readonly<Record<string, unknown>>>(
  rows: readonly R[],
  rowKey: (row: R, index: number) => string,
  valueKeys: readonly string[],
  frame: TweenFrame,
): R[] {
  return rows.map((r, i) => {
    const rk = rowKey(r, i);
    let copy: Record<string, unknown> | null = null;
    for (const k of valueKeys) {
      const v = frame[`${rk}\u0000${k}`];
      if (v === undefined) continue;
      copy ??= { ...r };
      copy[k] = v;
    }
    return (copy ?? r) as R;
  });
}

/** CSS cubic-bezier와 같은 정의의 곡선. 진행률 x(0~1)에서 y를 찾는다 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (s: number) => ((ax * s + bx) * s + cx) * s;
  const sy = (s: number) => ((ay * s + by) * s + cy) * s;
  const dx = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    // 뉴턴법 몇 번, 안 되면 이분법
    let s = x;
    for (let i = 0; i < 8; i += 1) {
      const e = sx(s) - x;
      if (Math.abs(e) < 1e-6) return sy(s);
      const d = dx(s);
      if (Math.abs(d) < 1e-6) break;
      s -= e / d;
    }
    let lo = 0;
    let hi = 1;
    s = x;
    for (let i = 0; i < 30; i += 1) {
      const v = sx(s);
      if (Math.abs(v - x) < 1e-6) break;
      if (v < x) lo = s;
      else hi = s;
      s = (lo + hi) / 2;
    }
    return sy(s);
  };
}

/** 토큰 글자 `cubic-bezier(0.2, 0, 0, 1)` → 곡선 함수. 읽지 못하면 직선 */
export function parseEasing(css: string): (x: number) => number {
  const m = /cubic-bezier\(\s*([^,]+),\s*([^,]+),\s*([^,]+),\s*([^)]+)\)/.exec(css);
  if (!m) return (x) => Math.min(1, Math.max(0, x));
  const [a, b, c, d] = m.slice(1, 5).map(Number) as [number, number, number, number];
  return cubicBezier(a, b, c, d);
}

/** 토큰 글자 `300ms` · `0.3s` → 밀리초. 읽지 못하면 0 */
export function parseDuration(css: string): number {
  const m = /^\s*(-?[\d.]+)\s*(ms|s)\s*$/.exec(css);
  if (!m) return 0;
  const v = Number(m[1]);
  return m[2] === 's' ? v * 1000 : v;
}

/** 옮기는 중인 상태. start는 시작 시각(ms) */
export interface Tween {
  from: TweenFrame;
  to: TweenFrame;
  start: number;
  duration: number;
}

/**
 * now에서 보이는 프레임과 끝났는지. ease는 곡선(parseEasing).
 * 시간이 0이거나 지났으면 새 프레임 그대로다.
 */
export function tweenAt(
  tw: Tween,
  now: number,
  ease: (x: number) => number,
): { frame: Record<string, number>; done: boolean } {
  const p = tw.duration > 0 ? (now - tw.start) / tw.duration : 1;
  if (p >= 1) return { frame: { ...tw.to }, done: true };
  return { frame: tweenFrame(tw.from, tw.to, ease(Math.max(0, p))), done: false };
}

/**
 * 새 목표로 다시 시작한다. 옮기는 중에 또 바뀌면 지금 보이는 프레임(shown)에서 출발한다.
 * 처음 목표로 되돌아가도 튀지 않는다.
 */
export function retarget(shown: TweenFrame, to: TweenFrame, now: number, duration: number): Tween {
  return { from: { ...shown }, to: { ...to }, start: now, duration };
}

/**
 * 지난 순서와 새 순서를 합친다. 새 순서를 따르고, 없어진 키는 지난 순서에서 바로 앞에 있던 키 뒤에 둔다.
 * 띠 · 도넛에서 없어진 조각이 제자리에서 0으로 줄어든다.
 */
export function mergeKeys(prev: readonly string[], next: readonly string[]): string[] {
  const out = [...next];
  const kept = new Set(next);
  prev.forEach((k, i) => {
    if (kept.has(k)) return;
    let at = 0;
    for (let j = i - 1; j >= 0; j -= 1) {
      const p = out.indexOf(prev[j]!);
      if (p >= 0) {
        at = p + 1;
        break;
      }
    }
    out.splice(at, 0, k);
    kept.add(k);
  });
  return out;
}
