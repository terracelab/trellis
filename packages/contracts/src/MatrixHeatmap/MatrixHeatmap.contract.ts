import { defineContract, type ContractBase } from '../_base.js';
import { CHART_PROP_META, type ValueFormatter } from '../charts/_shared.js';

export interface MatrixHeatmapProps extends ContractBase {
  /** 행 라벨(요일 · 지점) */
  rows: readonly string[];
  /** 열 라벨(시간대 · 월) */
  columns: readonly string[];
  /** 값[행][열]. 없는 칸은 null */
  values: readonly (readonly (number | null)[])[];
  unit?: string;
  format?: ValueFormatter;
  /** 단계 기준 최댓값. 없으면 값의 최댓값(기간을 바꿔도 색 기준을 고정할 때) */
  max?: number;
  /** 칸 안 값 글자. 칸이 좁으면 감춘다 */
  showValues?: boolean;
  /** 아래 5단계 범례(적음 ~ 많음) */
  legend?: boolean;
  ariaLabel: string;
}

export const MatrixHeatmapContract = defineContract<MatrixHeatmapProps>({
  name: 'MatrixHeatmap',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    rows: { type: 'string[]', required: true, description: '행 라벨(요일 · 지점)' },
    columns: { type: 'string[]', required: true, description: '열 라벨(시간대 · 월)' },
    values: {
      type: '(number | null)[][]',
      required: true,
      description: '값[행][열]. 없는 칸은 null',
    },
    unit: CHART_PROP_META.unit,
    format: CHART_PROP_META.format,
    max: { type: 'number', description: '단계 기준 최댓값. 없으면 값의 최댓값' },
    showValues: {
      type: 'boolean',
      default: false,
      description: '칸 안 값 글자. 칸이 좁으면 감춘다',
    },
    legend: { type: 'boolean', default: true, description: '5단계 범례(적음 ~ 많음)' },
    ariaLabel: CHART_PROP_META.ariaLabel,
  },
  states: ['default', 'hover'],
  a11y: { role: 'img', keyboard: [], labelling: 'aria-label' },
  platforms: { web: true, native: true },
});
