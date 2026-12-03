// 차트 계산 코어: 보기 좋은 눈금(D-162).
// 간격은 1 · 2 · 2.5 · 5 × 10ⁿ에서 고른다(2.5는 0 · 25 · 50 · 75 · 100 같은 비율 축 때문이다).
// 로그는 0보다 큰 간격에만 쓴다. 음수 · 0 · 같은 값 범위는 그 앞에서 정리하므로 계산이 깨지지 않는다(PR-47).
import { isFiniteValue } from './scale.js';

export interface NiceTicksOptions {
  /** 원하는 눈금 수(2 이상, 기본 4). 실제 수는 count − 1 ~ count + 1개다 */
  count?: number;
  /** 정수 간격만 쓴다(건수 · 인원 축). 1보다 작은 간격과 2.5를 고르지 않는다 */
  integer?: boolean;
  /**
   * true(기본)면 범위를 눈금에 맞춰 넓힌다(첫 · 끝 눈금 = 범위 끝).
   * false면 범위는 그대로 두고 그 안의 눈금만 고른다(`yDomain` · `max`처럼 고정한 범위).
   */
  extend?: boolean;
  /**
   * 고를 간격의 앞자리(× 10ⁿ). 기본 1 · 2 · 2.5 · 5.
   * 축 글자 서식이 자릿수를 줄이면(만 · 억 단위 `formatCompactWon`은 0.25억을 0.3억으로 보인다) 2.5를 뺀다
   */
  mantissas?: readonly number[];
}

export interface NiceTicks {
  /** 그릴 범위. extend면 [첫 눈금, 끝 눈금] */
  domain: [number, number];
  /** 작은 값부터 */
  ticks: number[];
  /** 눈금 간격. 눈금이 하나뿐이면 0 */
  step: number;
  /** 간격의 소수 자릿수(0.025 → 3). 라벨 서식에 쓴다 */
  decimals: number;
}

/** 기본 간격 앞자리 */
export const NICE_MANTISSAS: readonly number[] = [1, 2, 2.5, 5];
const MAX_TICKS = 1000;

/** m × 10^e. 음수 지수는 나눗셈으로 만들어 0.1 × 3 같은 오차를 줄인다 */
const stepOf = (m: number, e: number) => (e >= 0 ? m * 10 ** e : m / 10 ** -e);
/** 앞자리의 소수 자릿수(2.5 → 1) */
const placesOf = (m: number) => {
  const t = String(m);
  const i = t.indexOf('.');
  return i < 0 ? 0 : t.length - i - 1;
};
const decimalsOf = (m: number, e: number) => Math.max(0, -e + placesOf(m));
/** 몫의 반올림 오차(2.9999999999 → 3)를 흡수하는 여유 */
const slack = (q: number) => Math.abs(q) * 1e-12 + 1e-9;

function roundTo(value: number, decimals: number): number {
  const r = decimals === 0 ? Math.round(value) : Number(value.toFixed(Math.min(decimals, 100)));
  return r === 0 ? 0 : r; // −0 → 0
}

interface Candidate {
  step: number;
  decimals: number;
  i0: number;
  i1: number;
  n: number;
  cover: number;
}

/**
 * [min, max]에 보기 좋은 눈금을 고른다.
 *
 * - 고르는 순서: 눈금 수가 count − 1 ~ count + 1개인 간격 중 범위를 가장 적게 넓히는 것,
 *   같으면 눈금 수가 count에 가까운 것, 그래도 같으면 눈금이 많은 것.
 * - 값이 모두 같으면(min = max) 0과 그 값의 두 배 사이로 편다(50 → 0 ~ 100, 값이 가운데). 0이면 0 ~ 1.
 * - min · max 하나만 숫자면 그 값 하나로 본다. 둘 다 숫자가 아니면(빈 데이터) 0으로 본다.
 */
export function niceTicks(min: number, max: number, options: NiceTicksOptions = {}): NiceTicks {
  const { integer = false, extend = true } = options;
  const mantissas = options.mantissas?.filter((m) => m > 0 && Number.isFinite(m)) ?? [];
  const MANTISSAS = mantissas.length > 0 ? mantissas : NICE_MANTISSAS;
  const count = Math.max(2, Math.round(isFiniteValue(options.count) ? options.count : 4));

  let lo = min;
  let hi = max;
  if (!isFiniteValue(lo) && !isFiniteValue(hi)) lo = hi = 0;
  else if (!isFiniteValue(lo)) lo = hi;
  else if (!isFiniteValue(hi)) hi = lo;
  if (lo > hi) [lo, hi] = [hi, lo];

  if (lo === hi) {
    if (!extend) return { domain: [lo, hi], ticks: [lo], step: 0, decimals: 0 };
    if (lo === 0) hi = 1;
    else {
      const far = lo * 2;
      lo = Math.min(0, far);
      hi = Math.max(0, far);
    }
  }

  const span = hi - lo;
  if (!Number.isFinite(span)) return { domain: [lo, hi], ticks: [lo, hi], step: span, decimals: 0 };

  const e0 = Math.floor(Math.log10(span / (count - 1)));
  const candidates: Candidate[] = [];
  for (let e = e0 - 1; e <= e0 + 2; e += 1) {
    for (const m of MANTISSAS) {
      const step = stepOf(m, e);
      // 아주 작은 · 큰 수에서 10^e가 넘치면 간격이 0이나 Infinity가 된다
      if (!(step > 0) || !Number.isFinite(step)) continue;
      if (integer && (step < 1 || !Number.isInteger(step))) continue;
      const q0 = lo / step;
      const q1 = hi / step;
      const i0 = extend ? Math.floor(q0 + slack(q0)) : Math.ceil(q0 - slack(q0));
      const i1 = extend ? Math.ceil(q1 - slack(q1)) : Math.floor(q1 + slack(q1));
      if (!Number.isFinite(i0) || !Number.isFinite(i1)) continue;
      const n = i1 - i0 + 1;
      if (n < 1) continue;
      const cover = extend ? ((i1 - i0) * step) / span : 1;
      candidates.push({ step, decimals: decimalsOf(m, e), i0, i1, n, cover });
    }
  }

  const minN = Math.max(2, count - 1);
  const valid = candidates.filter((c) => c.n >= minN && c.n <= count + 1);
  const better = (a: Candidate, b: Candidate) => {
    if (Math.abs(a.cover - b.cover) > 1e-9) return a.cover < b.cover;
    const da = Math.abs(a.n - count);
    const db = Math.abs(b.n - count);
    if (da !== db) return da < db;
    return a.n > b.n;
  };
  const closer = (a: Candidate, b: Candidate) => {
    const da = Math.abs(a.n - count);
    const db = Math.abs(b.n - count);
    return da !== db ? da < db : a.cover < b.cover;
  };
  const pool = valid.length > 0 ? valid : candidates;
  const pick = valid.length > 0 ? better : closer;
  let best = pool[0];
  for (const c of pool) if (best === undefined || pick(c, best)) best = c;
  if (best === undefined) return { domain: [lo, hi], ticks: [lo, hi], step: span, decimals: 0 };

  const ticks: number[] = [];
  for (let i = best.i0; i <= best.i1 && ticks.length < MAX_TICKS; i += 1)
    ticks.push(roundTo(i * best.step, best.decimals));
  const first = ticks[0] ?? lo;
  const last = ticks[ticks.length - 1] ?? hi;
  return {
    domain: extend ? [first, last] : [lo, hi],
    ticks,
    step: best.step,
    decimals: best.decimals,
  };
}
