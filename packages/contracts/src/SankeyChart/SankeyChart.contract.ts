import { defineContract, type ContractBase } from '../_base.js';
import { CHART_PROP_META, type ChartColor, type ValueFormatter } from '../charts/_shared.js';
import type { SankeyFlow } from '../charts/geom/sankey.js';

/** 흐름의 한 끝(계좌 · 창고 · 계정) */
export interface SankeyNode {
  /** flows의 source · target이 가리키는 값 */
  id: string;
  /** 노드 옆 이름 · 툴팁 · 표 */
  label: string;
  /** 노드 색. 돈의 흐름이면 들어온 돈 income · 나간 돈 expense. 없으면 color */
  color?: ChartColor;
}

export interface SankeyChartProps extends ContractBase {
  /** 노드. 같은 열 안에서는 이 순서대로 위에서부터 놓는다 */
  nodes: readonly SankeyNode[];
  /** 흐름(출발 id · 도착 id · 값). 0 이하는 띠가 없고 표 대체에만 남는다. 순환은 개발 오류다 */
  flows: readonly SankeyFlow[];
  /** 노드 색이 없을 때 */
  color?: ChartColor;
  unit?: string;
  format?: ValueFormatter;
  height?: number;
  ariaLabel: string;
}

export const SankeyChartContract = defineContract<SankeyChartProps>({
  name: 'SankeyChart',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    nodes: {
      type: '{ id; label; color? }[]',
      required: true,
      description: '노드. 같은 열 안에서는 이 순서대로 위에서부터 놓는다',
    },
    flows: {
      type: '{ source; target; value }[]',
      required: true,
      description: '흐름(출발 id · 도착 id · 값). 0 이하는 띠가 없다. 순환은 개발 오류',
    },
    color: { type: 'ChartColor', default: 'series-1', description: '노드 색이 없을 때' },
    unit: CHART_PROP_META.unit,
    format: CHART_PROP_META.format,
    height: { ...CHART_PROP_META.height, default: 240 },
    ariaLabel: CHART_PROP_META.ariaLabel,
  },
  states: ['default', 'hover'],
  a11y: { role: 'img', keyboard: [], labelling: 'aria-label' },
  platforms: { web: true, native: true },
});
