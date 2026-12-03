import { defineContract, type ContractBase } from '../_base.js';
import { CHART_PROP_META, type ChartColor, type ValueFormatter } from '../charts/_shared.js';

/** 넓이 칸 하나 */
export interface TreemapItem {
  /** 칸 이름(계정 · 품목) */
  label: string;
  /** 넓이가 되는 값. 0 · 음수는 칸이 없고 표 대체에만 남는다 */
  value: number;
  /** 묶음 이름(계정 분류 · 품목군). 같은 묶음 칸은 한데 모이고 같은 색이다 */
  group?: string;
}

export interface TreemapProps extends ContractBase {
  /** 칸 목록. 큰 값부터 넘긴다(입력 순서대로 왼쪽 위부터 놓는다) */
  data: readonly TreemapItem[];
  /** 묶음 이름 → 색 슬롯(5개 + compare). 상수로 둔다. 맵에 없는 묶음은 compare */
  groupColors?: Readonly<Record<string, ChartColor>>;
  /** 묶음이 없을 때 칸 색 */
  color?: ChartColor;
  unit?: string;
  format?: ValueFormatter;
  height?: number;
  ariaLabel: string;
}

export const TreemapContract = defineContract<TreemapProps>({
  name: 'Treemap',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    data: {
      type: '{ label; value; group? }[]',
      required: true,
      description: '칸 목록. 큰 값부터 넘긴다. 0 · 음수는 칸이 없고 표 대체에만 남는다',
    },
    groupColors: {
      type: 'Record<string, ChartColor>',
      description: '묶음 이름 → 색 슬롯 상수 맵(5개 + compare). 맵에 없는 묶음은 compare',
    },
    color: { type: 'ChartColor', default: 'series-1', description: '묶음이 없을 때 칸 색' },
    unit: CHART_PROP_META.unit,
    format: CHART_PROP_META.format,
    height: { ...CHART_PROP_META.height, default: 240 },
    ariaLabel: CHART_PROP_META.ariaLabel,
  },
  states: ['default', 'hover'],
  a11y: { role: 'img', keyboard: [], labelling: 'aria-label' },
  platforms: { web: true, native: true },
});
