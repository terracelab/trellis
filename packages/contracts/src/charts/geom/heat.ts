// 차트 계산 코어: 순차 5단계(D-162, PH-12). CalendarHeatmap `heatLevel` · HeatCell `heatCellLevel`과 같은 규칙이다.

/**
 * 값 → 단계 0 ~ 5. 최댓값을 다섯으로 나눈 선형 구간이고 올림한다(최댓값 = 5, 0보다 크면 적어도 1).
 * 0 · 음수 · 없는 값 · 최댓값이 0 이하면 0(색 없음, `chart.track`)이다.
 */
export function heatStep(value: number | null | undefined, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return 0;
  if (!Number.isFinite(max) || max <= 0) return 0;
  return Math.min(5, Math.max(1, Math.ceil((value / max) * 5)));
}

/** 2차원 값(행 × 열)의 최댓값. null · NaN은 건너뛴다. 쓸 값이 없으면 0 */
export function matrixMax(values: readonly (readonly (number | null | undefined)[])[]): number {
  let max = 0;
  for (const row of values)
    for (const v of row) if (typeof v === 'number' && Number.isFinite(v) && v > max) max = v;
  return max;
}
