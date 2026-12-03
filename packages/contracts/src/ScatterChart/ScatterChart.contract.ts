import { defineContract, type ContractBase } from '../_base.js';
import { CHART_PROP_META, type ChartColor, type ValueFormatter } from '../charts/_shared.js';

/** 산점도 한 축(또는 점 크기)의 측정값 */
export interface ScatterMeasure {
  /** 행의 숫자 필드 */
  key: string;
  /** 축 이름 · 툴팁 · 표 머리글(매출 · 객단가) */
  label: string;
  /** 단위(원 · 건 · %). 축 이름 뒤 괄호와 툴팁 값에 붙는다 */
  unit?: string;
  format?: ValueFormatter;
}

/** x · y 축. 기준선(평균 · 목표)을 하나 둘 수 있다 */
export interface ScatterAxis extends ScatterMeasure {
  /** 기준선 값. 'mean'이면 점들의 평균 */
  reference?: number | 'mean';
  /** 기준선 라벨. 없으면 "평균 {값}" 또는 값 */
  referenceLabel?: string;
}

/** 묶음(지역 · 업태)별 색. 색은 묶음 값에 고정한다 */
export interface ScatterGroup {
  /** 행의 묶음 필드 */
  key: string;
  /** 툴팁 · 표 머리글 이름 */
  label: string;
  /** 묶음 값 → 색 슬롯(5개 + compare). 상수로 둔다. 맵에 없는 값은 compare */
  colors: Readonly<Record<string, ChartColor>>;
}

export interface ScatterChartProps<
  T extends object = Record<string, unknown>,
> extends ContractBase {
  data: readonly T[];
  /** 이름 필드(툴팁 제목 · 표 첫 열) */
  name: string;
  x: ScatterAxis;
  y: ScatterAxis;
  /** 점 크기(선택). 점 넓이가 값에 비례한다 */
  size?: ScatterMeasure;
  /** 묶음 색(선택). 없으면 모든 점이 color */
  group?: ScatterGroup;
  /** 묶음이 없을 때 점 색 */
  color?: ChartColor;
  height?: number;
  ariaLabel: string;
}

export const ScatterChartContract = defineContract<ScatterChartProps>({
  name: 'ScatterChart',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    data: { type: 'T[]', required: true, description: '행 배열(점 하나 = 행 하나)' },
    name: { type: 'keyof T', required: true, description: '이름 필드(툴팁 제목 · 표 첫 열)' },
    x: {
      type: '{ key; label; unit?; format?; reference?; referenceLabel? }',
      required: true,
      description: 'x축 측정값. reference는 숫자 또는 mean(평균) 기준선',
    },
    y: {
      type: '{ key; label; unit?; format?; reference?; referenceLabel? }',
      required: true,
      description: 'y축 측정값. reference는 숫자 또는 mean(평균) 기준선',
    },
    size: {
      type: '{ key; label; unit?; format? }',
      description: '점 크기 측정값. 점 넓이가 값에 비례한다',
    },
    group: {
      type: '{ key; label; colors: Record<string, ChartColor> }',
      description: '묶음 색. 묶음 값 → 색 슬롯 상수 맵(5개 + compare)',
    },
    color: { type: 'ChartColor', default: 'series-1', description: '묶음이 없을 때 점 색' },
    height: { ...CHART_PROP_META.height, default: 240 },
    ariaLabel: CHART_PROP_META.ariaLabel,
  },
  states: ['default', 'hover'],
  a11y: { role: 'img', keyboard: [], labelling: 'aria-label' },
  platforms: { web: true, native: true },
});
