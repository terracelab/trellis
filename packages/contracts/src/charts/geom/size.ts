// 차트 계산 코어: 크기 스케일 · 평균(D-162, PH-10). 산점도 점 크기처럼 값을 넓이로 보일 때 쓴다.
import type { ChartInterval } from './scale.js';
import { isFiniteValue } from './scale.js';

export interface SizeScale {
  /** 가장 큰 값(0보다 큰 값이 없으면 0) */
  readonly max: number;
  /** [최소 반지름, 최대 반지름] */
  readonly range: ChartInterval;
  /** 값 → 반지름 */
  readonly map: (value: number | null | undefined) => number;
}

/**
 * 넓이 비례 크기 스케일. 반지름 = 최대 반지름 × √(값 ÷ 최댓값)이라 점 넓이가 값에 비례한다.
 * 작은 값도 보이게 최소 반지름 아래로는 줄이지 않는다. 0 · 음수 · 숫자가 아닌 값은 최소 반지름이다.
 * 0보다 큰 값이 하나도 없으면 모든 점이 최소 반지름이다.
 */
export function sizeScale(
  values: Iterable<number | null | undefined>,
  range: ChartInterval,
): SizeScale {
  const [rMin, rMax] = range;
  let max = 0;
  for (const v of values) if (isFiniteValue(v) && v > max) max = v;
  return {
    max,
    range: [rMin, rMax],
    map: (value) => {
      if (!isFiniteValue(value) || value <= 0 || max <= 0) return rMin;
      return Math.max(rMin, rMax * Math.sqrt(Math.min(value, max) / max));
    },
  };
}

/** 평균. null · NaN · ±Infinity는 건너뛴다. 쓸 값이 없으면 null */
export function valueMean(values: Iterable<number | null | undefined>): number | null {
  let sum = 0;
  let n = 0;
  for (const v of values) {
    if (!isFiniteValue(v)) continue;
    sum += v;
    n += 1;
  }
  return n > 0 ? sum / n : null;
}
