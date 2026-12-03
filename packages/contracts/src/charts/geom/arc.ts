// 차트 계산 코어: 도넛 호(D-162). 각도는 라디안이고 0이 12시, 시계 방향으로 커진다.
import { isFiniteValue } from './scale.js';

const TAU = Math.PI * 2;
const f = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return r === 0 ? '0' : String(r);
};

/** 중심 (cx, cy)에서 반지름 r, 각도 angle인 점 */
export function arcPoint(cx: number, cy: number, r: number, angle: number): [number, number] {
  return [cx + r * Math.sin(angle), cy - r * Math.cos(angle)];
}

export interface DonutSlice {
  /** 입력 배열의 자리 */
  index: number;
  value: number;
  startAngle: number;
  endAngle: number;
}

export interface DonutSlicesOptions {
  /** 기본 0(12시) */
  startAngle?: number;
  /** 기본 startAngle + 2π(한 바퀴) */
  endAngle?: number;
}

/**
 * 값 배열을 각도로 나눈다. 입력과 같은 길이이고, 0 · 음수 · 숫자가 아닌 값은 그리지 않으므로 null이다.
 * 그릴 값이 없으면 모두 null이다.
 */
export function donutSlices(
  values: readonly (number | null | undefined)[],
  { startAngle = 0, endAngle }: DonutSlicesOptions = {},
): (DonutSlice | null)[] {
  const end = endAngle ?? startAngle + TAU;
  const span = end - startAngle;
  const total = values.reduce<number>((s, v) => (isFiniteValue(v) && v > 0 ? s + v : s), 0);
  if (!(total > 0)) return values.map(() => null);
  let a = startAngle;
  return values.map((v, index) => {
    if (!isFiniteValue(v) || v <= 0) return null;
    const next = a + (v / total) * span;
    const slice = { index, value: v, startAngle: a, endAngle: next };
    a = next;
    return slice;
  });
}

export interface ArcOptions {
  cx: number;
  cy: number;
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  /**
   * 조각 사이 간격(사용자 단위, 바탕색이 보이는 폭). 안 · 바깥 반지름에서 같은 폭이 되게 각도를 따로 줄인다.
   * 한 바퀴 조각(조각 1개)에는 간격을 두지 않는다.
   */
  gap?: number;
}

/**
 * 도넛 조각 경로. 한 바퀴면 닫힌 고리(바깥 원 + 안쪽 원 구멍), 간격보다 작은 조각은 빈 문자열이다.
 * innerRadius가 0이면 파이 조각이다.
 */
export function arcPath({
  cx,
  cy,
  innerRadius,
  outerRadius,
  startAngle,
  endAngle,
  gap = 0,
}: ArcOptions): string {
  const ro = Math.max(0, outerRadius);
  const ri = Math.min(Math.max(0, innerRadius), ro);
  const span = endAngle - startAngle;
  if (!(ro > 0) || !(span > 0) || !Number.isFinite(span)) return '';
  const P = (r: number, a: number) => {
    const [x, y] = arcPoint(cx, cy, r, a);
    return `${f(x)},${f(y)}`;
  };

  if (span >= TAU - 1e-9) {
    // 닫힌 고리: 반원 둘로 바깥 원(시계 방향), 안쪽 원은 반대 방향이라 nonzero 채우기에서 구멍이 된다
    const outer = `M${P(ro, 0)}A${f(ro)},${f(ro)} 0 1 1 ${P(ro, Math.PI)}A${f(ro)},${f(ro)} 0 1 1 ${P(ro, 0)}Z`;
    if (ri <= 0) return outer;
    return `${outer}M${P(ri, 0)}A${f(ri)},${f(ri)} 0 1 0 ${P(ri, Math.PI)}A${f(ri)},${f(ri)} 0 1 0 ${P(ri, 0)}Z`;
  }

  const half = Math.max(0, gap) / 2;
  const ao = half > 0 ? Math.asin(Math.min(1, half / ro)) : 0;
  const os = startAngle + ao;
  const oe = endAngle - ao;
  if (oe - os <= 1e-9) return '';
  const large = (a: number, b: number) => (b - a > Math.PI ? 1 : 0);
  let d = `M${P(ro, os)}A${f(ro)},${f(ro)} 0 ${large(os, oe)} 1 ${P(ro, oe)}`;
  if (ri <= 0) return `${d}L${f(cx)},${f(cy)}Z`;
  const ai = half > 0 ? Math.asin(Math.min(1, half / ri)) : 0;
  let is = startAngle + ai;
  let ie = endAngle - ai;
  // 안쪽이 간격에 다 먹히면 안쪽 변을 가운데 각도의 한 점으로 모은다(쐐기)
  if (ie - is <= 0) is = ie = (startAngle + endAngle) / 2;
  d += `L${P(ri, ie)}`;
  if (ie > is) d += `A${f(ri)},${f(ri)} 0 ${large(is, ie)} 0 ${P(ri, is)}`;
  return `${d}Z`;
}
