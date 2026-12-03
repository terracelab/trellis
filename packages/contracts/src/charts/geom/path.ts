// 차트 계산 코어: 선 · 영역 경로(D-162). 좌표를 받아 SVG path 문자열을 돌려준다.
// 곡선 셋(`CurveKind`): linear(직선), step(다음 점까지 수평 뒤 수직), smooth(단조 3차).
// smooth는 점 사이에서 이웃 두 값 범위를 넘지 않는다(오르내림이 없는 구간에 없는 봉우리를 만들지 않는다).
// Sparkline의 `smoothPath`(Catmull-Rom)는 이것과 다른 곡선이다. 작은 추세선이라 넘침을 감수하고 그대로 둔다.
import type { CurveKind } from '../_shared.js';
import { isFiniteValue } from './scale.js';

/** 좌표 한 점(SVG 사용자 단위) */
export interface ChartPoint {
  x: number;
  y: number;
}

/** 위 · 아래 두 y를 가진 점(영역 · 신뢰 구간). y1이 위 경계, y0이 아래 경계 */
export interface ChartBandPoint {
  x: number;
  y0: number;
  y1: number;
}

/** 좌표를 소수 둘째 자리로 줄인다(경로 문자열 길이). −0은 0 */
const f = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return r === 0 ? '0' : String(r);
};
const pt = (x: number, y: number) => `${f(x)},${f(y)}`;

const usable = (p: ChartPoint | null | undefined): p is ChartPoint =>
  p != null && isFiniteValue(p.x) && isFiniteValue(p.y);

/** null · NaN 점에서 끊어 이어진 조각들로 나눈다 */
export function splitRuns<P>(
  points: readonly (P | null | undefined)[],
  ok: (p: P | null | undefined) => p is P,
): P[][] {
  const runs: P[][] = [];
  let run: P[] = [];
  for (const p of points) {
    if (ok(p)) run.push(p);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);
  return runs;
}

/**
 * 단조 3차 보간의 점마다 기울기. x는 커지는 순서여야 한다.
 * 안쪽 점은 양옆 기울기의 부호가 다르면 0(봉우리 · 골은 평평하게), 같으면 두 기울기 중 작은 쪽의 범위로 제한한다.
 * 이 제한(|기울기| ≤ 3 × 구간 기울기)이 있으면 3차 곡선이 구간 안에서 단조라 이웃 값 범위를 넘지 않는다.
 */
function monotoneSlopes(xs: readonly number[], ys: readonly number[]): number[] {
  const n = xs.length;
  const h: number[] = [];
  const s: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    const dx = xs[i + 1]! - xs[i]!;
    h.push(dx);
    s.push(dx === 0 ? 0 : (ys[i + 1]! - ys[i]!) / dx);
  }
  const m = new Array<number>(n).fill(0);
  if (n === 2) {
    m[0] = s[0]!;
    m[1] = s[0]!;
    return m;
  }
  for (let i = 1; i < n - 1; i += 1) {
    const a = s[i - 1]!;
    const b = s[i]!;
    if (a === 0 || b === 0 || Math.sign(a) !== Math.sign(b)) continue;
    const h0 = h[i - 1]!;
    const h1 = h[i]!;
    // 구간 길이로 가중한 양옆 기울기 평균을 두 기울기의 범위로 자른다
    const p = (a * h1 + b * h0) / (h0 + h1);
    m[i] = Math.sign(a) * Math.min(Math.abs(p), 2 * Math.abs(a), 2 * Math.abs(b));
  }
  // 양 끝: 끝 구간 기울기에서 이웃 기울기를 덜어 낸 값(3점 근사)을 같은 범위로 자른다
  const end = (sEdge: number, mNext: number) => {
    if (sEdge === 0) return 0;
    const p = (3 * sEdge - mNext) / 2;
    if (Math.sign(p) !== Math.sign(sEdge)) return 0;
    return Math.sign(sEdge) * Math.min(Math.abs(p), 3 * Math.abs(sEdge));
  };
  m[0] = end(s[0]!, m[1]!);
  m[n - 1] = end(s[n - 2]!, m[n - 2]!);
  return m;
}

/** 이어진 점들을 곡선으로 그리는 명령(첫 점의 M은 빼고 L · H · V · C만) */
function segmentTo(run: readonly ChartPoint[], curve: CurveKind): string {
  if (run.length < 2) return '';
  const out: string[] = [];
  if (curve === 'linear') {
    for (let i = 1; i < run.length; i += 1) out.push(`L${pt(run[i]!.x, run[i]!.y)}`);
  } else if (curve === 'step') {
    for (let i = 1; i < run.length; i += 1) out.push(`H${f(run[i]!.x)}V${f(run[i]!.y)}`);
  } else {
    const xs = run.map((p) => p.x);
    const ys = run.map((p) => p.y);
    const m = monotoneSlopes(xs, ys);
    for (let i = 0; i < run.length - 1; i += 1) {
      const a = run[i]!;
      const b = run[i + 1]!;
      const dx = (b.x - a.x) / 3;
      out.push(
        `C${pt(a.x + dx, a.y + m[i]! * dx)} ${pt(b.x - dx, b.y - m[i + 1]! * dx)} ${pt(b.x, b.y)}`,
      );
    }
  }
  return out.join('');
}

/** 거꾸로 가는 곡선(영역의 아래 경계를 오른쪽 → 왼쪽으로 닫을 때). step은 거꾸로 가도 같은 모양이 되게 V 다음 H */
function segmentBack(run: readonly ChartPoint[], curve: CurveKind): string {
  if (run.length < 2) return '';
  if (curve !== 'step') return segmentTo([...run].reverse(), curve);
  const out: string[] = [];
  for (let i = run.length - 1; i > 0; i -= 1) out.push(`V${f(run[i - 1]!.y)}H${f(run[i - 1]!.x)}`);
  return out.join('');
}

/**
 * 선 경로. 점이 null이거나 좌표가 숫자가 아니면 그 자리에서 선을 끊는다.
 * 끊지 않고 이으려면 부르는 쪽에서 null을 빼고 넘긴다. 점이 하나뿐인 조각은 M만 남는다(점은 따로 그린다).
 */
export function linePath(
  points: readonly (ChartPoint | null | undefined)[],
  curve: CurveKind = 'linear',
): string {
  return splitRuns(points, usable)
    .map((run) => `M${pt(run[0]!.x, run[0]!.y)}${segmentTo(run, curve)}`)
    .join('');
}

const usableBand = (p: ChartBandPoint | null | undefined): p is ChartBandPoint =>
  p != null && isFiniteValue(p.x) && isFiniteValue(p.y0) && isFiniteValue(p.y1);

/**
 * 위 · 아래 두 줄 사이를 닫은 영역(신뢰 구간 · 쌓은 영역). 위 경계를 왼쪽 → 오른쪽, 아래 경계를 오른쪽 → 왼쪽으로 그린다.
 * 점이 null이면 영역을 끊는다. 점이 하나뿐인 조각은 그리지 않는다.
 */
export function bandPath(
  points: readonly (ChartBandPoint | null | undefined)[],
  curve: CurveKind = 'linear',
): string {
  return splitRuns(points, usableBand)
    .filter((run) => run.length > 1)
    .map((run) => {
      const top = run.map((p) => ({ x: p.x, y: p.y1 }));
      const bottom = run.map((p) => ({ x: p.x, y: p.y0 }));
      const last = bottom[bottom.length - 1]!;
      return `M${pt(top[0]!.x, top[0]!.y)}${segmentTo(top, curve)}L${pt(last.x, last.y)}${segmentBack(bottom, curve)}Z`;
    })
    .join('');
}

/** 선 아래를 기준선 y(보통 0의 좌표)까지 닫은 영역 */
export function areaPath(
  points: readonly (ChartPoint | null | undefined)[],
  baseY: number,
  curve: CurveKind = 'linear',
): string {
  return bandPath(
    points.map((p) => (usable(p) ? { x: p.x, y0: baseY, y1: p.y } : null)),
    curve,
  );
}
