// 차트 계산 코어: 구간 나누기(D-162, PH-11 Histogram). 경계는 보기 좋은 눈금 간격(niceTicks)이다.
import { formatAmount } from '../../_shared/format.js';
import { isFiniteValue } from './scale.js';
import { niceTicks } from './ticks.js';

export interface HistogramBin {
  /** 구간 시작(닫힘) */
  x0: number;
  /** 구간 끝. 마지막 구간만 닫힘이고 나머지는 열림이다 */
  x1: number;
  /** 구간에 든 값 수 */
  count: number;
  /** 전체 대비 비율(%) */
  share: number;
  /** 마지막 구간인가(끝이 닫힘) */
  last: boolean;
}

export interface Bins {
  bins: HistogramBin[];
  /** 구간 폭. 값이 모두 같아 구간이 하나면 0 */
  step: number;
  /** 경계의 소수 자릿수 */
  decimals: number;
  /** 값이 모두 정수이고 폭도 정수인가(라벨을 "40 ~ 44"로 적는다) */
  integer: boolean;
  /** 센 값 수(숫자가 아닌 값은 빼고) */
  total: number;
}

export interface BinOptions {
  /** 원하는 구간 수(대략, 기본 8). 실제 수는 경계가 보기 좋은 간격이 되도록 조금 달라진다 */
  count?: number;
  /** 구간 폭. 주면 count보다 앞선다. 경계는 폭의 배수다 */
  width?: number;
  /** 경계 간격의 앞자리(× 10ⁿ). niceTicks와 같다 */
  mantissas?: readonly number[];
}

const placesOf = (n: number) => {
  const t = String(n);
  if (t.includes('e')) return 0;
  const i = t.indexOf('.');
  return i < 0 ? 0 : t.length - i - 1;
};
const round = (v: number, d: number) => {
  const r = Number(v.toFixed(Math.min(d, 100)));
  return r === 0 ? 0 : r;
};

/**
 * 값을 구간으로 나눠 센다. 구간은 왼쪽 닫힘 [x0, x1)이고 마지막 구간만 양쪽 닫힘 [x0, x1]이다.
 * 빈 배열이면 구간이 없다. 값이 모두 같으면 구간 하나([v, v])다. null · NaN · ±Infinity는 세지 않는다.
 */
export function binValues(
  values: Iterable<number | null | undefined>,
  options: BinOptions = {},
): Bins {
  const list: number[] = [];
  for (const v of values) if (isFiniteValue(v)) list.push(v);
  const total = list.length;
  if (total === 0) return { bins: [], step: 0, decimals: 0, integer: false, total };
  let min = Infinity;
  let max = -Infinity;
  for (const v of list) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const allInteger = list.every(Number.isInteger);
  if (min === max) {
    return {
      bins: [{ x0: min, x1: max, count: total, share: 100, last: true }],
      step: 0,
      decimals: placesOf(min),
      integer: allInteger,
      total,
    };
  }

  let start: number;
  let step: number;
  let n: number;
  let decimals: number;
  if (isFiniteValue(options.width) && options.width > 0) {
    step = options.width;
    decimals = placesOf(step);
    const i0 = Math.floor(round(min / step, 9));
    const i1 = Math.ceil(round(max / step, 9));
    start = i0 * step;
    n = Math.max(1, i1 - i0);
  } else {
    const count = Math.max(1, Math.round(isFiniteValue(options.count) ? options.count : 8));
    const nice = niceTicks(min, max, {
      count: count + 1,
      integer: allInteger && max - min >= count,
      ...(options.mantissas ? { mantissas: options.mantissas } : {}),
    });
    step = nice.step;
    decimals = nice.decimals;
    start = nice.domain[0];
    n = Math.max(1, nice.ticks.length - 1);
  }

  const edges = Array.from({ length: n + 1 }, (_, i) => round(start + i * step, decimals));
  const counts = new Array<number>(n).fill(0);
  for (const v of list) {
    let i = Math.floor(round((v - start) / step, 9));
    if (i >= n) i = n - 1; // 마지막 구간은 끝이 닫힘
    if (i < 0) i = 0;
    counts[i] = (counts[i] ?? 0) + 1;
  }
  const bins = counts.map((count, i) => ({
    x0: edges[i]!,
    x1: edges[i + 1]!,
    count,
    share: (count / total) * 100,
    last: i === n - 1,
  }));
  return { bins, step, decimals, integer: allInteger && Number.isInteger(step), total };
}

export interface BinLabelOptions {
  /** 경계 서식(기본 formatAmount, 경계 자릿수만큼 소수) */
  format?: (value: number) => string;
  /** 끝에 붙일 단위("시간") */
  unit?: string;
  /** 정수 값 구간을 "40 ~ 44"처럼 끝을 1 빼서 적는다(binValues의 integer) */
  integer?: boolean;
  /** 경계 소수 자릿수(기본 서식에 쓴다) */
  decimals?: number;
}

/**
 * 구간 라벨. 정수 값이면 "40 ~ 44시간"(끝 − 1, 마지막 구간은 끝 그대로), 아니면 "40 ~ 45시간".
 * 폭이 1인 정수 구간과 구간이 하나뿐인 같은 값은 "40시간"이다.
 */
export function binLabel(bin: HistogramBin, options: BinLabelOptions = {}): string {
  const { unit = '', integer = false, decimals = 0 } = options;
  const f = options.format ?? ((v: number) => formatAmount(v, { digits: decimals }));
  const end = integer && !bin.last ? bin.x1 - 1 : bin.x1;
  if (end <= bin.x0) return `${f(bin.x0)}${unit}`;
  return `${f(bin.x0)} ~ ${f(end)}${unit}`;
}
