import { defineContract, type ContractBase } from '../_base.js';
import { CHART_PROP_META, type ChartColor, type ValueFormatter } from '../charts/_shared.js';

export interface HistogramProps<T extends object = Record<string, unknown>> extends ContractBase {
  /** 값 배열, 또는 행 배열(`field`로 값 필드를 고른다) */
  data: readonly number[] | readonly T[];
  /** data가 행 배열일 때 값 필드 */
  field?: string;
  /** 원하는 구간 수(대략). 경계는 보기 좋은 간격이다 */
  bins?: number;
  /** 구간 폭. 주면 bins보다 앞선다 */
  binWidth?: number;
  /** 값 단위(시간 · 원). 구간 라벨 끝과 x축 이름에 붙는다 */
  unit?: string;
  /** x축 이름(근무시간 · 주문 금액) */
  label?: string;
  /** 센 것의 단위(명 · 건). y축 이름과 툴팁 값에 붙는다 */
  countUnit?: string;
  /** 한 색(구간마다 색을 바꾸지 않는다) */
  color?: ChartColor;
  /** 기준선(주 52시간) */
  reference?: { value: number; label?: string };
  /** 경계 서식 */
  format?: ValueFormatter;
  height?: number;
  /** 값이 바뀌면 이전 값에서 새 값으로 옮긴다. 기본 false(D-172) */
  animateChanges?: boolean;
  ariaLabel: string;
}

export const HistogramContract = defineContract<HistogramProps>({
  name: 'Histogram',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    data: { type: 'number[] | T[]', required: true, description: '값 배열 또는 행 배열' },
    field: { type: 'keyof T', description: 'data가 행 배열일 때 값 필드' },
    bins: {
      type: 'number',
      default: 8,
      description: '원하는 구간 수(대략, 경계는 보기 좋은 간격)',
    },
    binWidth: { type: 'number', description: '구간 폭. bins보다 앞선다' },
    unit: { type: 'string', description: '값 단위. 구간 라벨 끝과 x축 이름에 붙는다' },
    label: { type: 'string', description: 'x축 이름' },
    countUnit: { type: 'string', description: '센 것의 단위(명 · 건). y축 이름 · 툴팁' },
    color: {
      type: 'ChartColor',
      default: 'series-1',
      description: '한 색(구간마다 바꾸지 않는다)',
    },
    reference: { type: '{ value: number; label?: string }', description: '기준선(주 52시간)' },
    format: { type: '(value: number) => string', description: '경계 서식. 기본은 formatAmount' },
    height: { ...CHART_PROP_META.height, default: 240 },
    ariaLabel: CHART_PROP_META.ariaLabel,
    animateChanges: CHART_PROP_META.animateChanges,
  },
  states: ['default', 'hover'],
  a11y: { role: 'img', keyboard: [], labelling: 'aria-label' },
  platforms: { web: true, native: true },
});
