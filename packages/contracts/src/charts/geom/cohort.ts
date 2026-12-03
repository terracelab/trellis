// 차트 계산 코어: 기수별 유지율(D-162, PH-13 CohortChart).

/** 유지율 한 줄: 시작 크기와 기간별 비율(%). 아직 오지 않은 기간은 null */
export interface CohortSeries {
  size: number;
  values: readonly (number | null)[];
}

/**
 * 유지율(%) → 단계 0 ~ 5. 구간은 고정이다: 80 이상 5 · 60 이상 4 · 40 이상 3 · 20 이상 2 · 0 초과 1.
 * 0 · 음수 · null은 0이다. 기수 · 기간이 달라도 같은 비율은 같은 색이다.
 */
export function cohortStep(rate: number | null | undefined): number {
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) return 0;
  if (rate >= 80) return 5;
  if (rate >= 60) return 4;
  if (rate >= 40) return 3;
  if (rate >= 20) return 2;
  return 1;
}

/** 기간 수(가장 긴 기수의 값 수) */
export function cohortPeriods(cohorts: readonly CohortSeries[]): number {
  return cohorts.reduce((n, c) => Math.max(n, c.values.length), 0);
}

/**
 * 기간별 가중 평균(가중치 = 기수 크기). 그 기간 값이 있는 기수만 센다.
 * 센 기수가 없거나 크기 합이 0이면 null이다.
 */
export function cohortAverage(cohorts: readonly CohortSeries[]): (number | null)[] {
  const n = cohortPeriods(cohorts);
  return Array.from({ length: n }, (_, i) => {
    let sum = 0;
    let weight = 0;
    for (const c of cohorts) {
      const v = c.values[i];
      if (typeof v !== 'number' || !Number.isFinite(v)) continue;
      if (!(c.size > 0)) continue;
      sum += v * c.size;
      weight += c.size;
    }
    return weight > 0 ? sum / weight : null;
  });
}

/** 남은 수 = 크기 × 비율 ÷ 100(반올림). 비율이 없으면 null */
export function cohortRemaining(size: number, rate: number | null | undefined): number | null {
  if (typeof rate !== 'number' || !Number.isFinite(rate) || !Number.isFinite(size)) return null;
  return Math.round((size * rate) / 100);
}
