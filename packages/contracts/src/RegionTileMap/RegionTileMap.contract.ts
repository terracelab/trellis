import { defineContract, type ContractBase } from '../_base.js';
import { CHART_PROP_META, type ValueFormatter } from '../charts/_shared.js';

/** 시도 하나의 값 */
export interface RegionValue {
  /** 시도 코드 2자리(`SIDO_TILES`) */
  code: string;
  /** 값. 없으면 null(빈 칸 `chart.track`) */
  value: number | null;
}

export interface RegionTileMapProps extends ContractBase {
  /** 시도별 값. 빠진 시도는 빈 칸이다 */
  data: readonly RegionValue[];
  unit?: string;
  format?: ValueFormatter;
  /** 단계 기준 최댓값. 없으면 값의 최댓값(기간을 바꿔도 색 기준을 고정할 때) */
  max?: number;
  /** 칸 안 값 글자. 가장 긴 값이 칸에 들어갈 때만 보인다 */
  showValues?: boolean;
  /** 아래 5단계 범례(적음 ~ 많음) */
  legend?: boolean;
  ariaLabel: string;
}

export const RegionTileMapContract = defineContract<RegionTileMapProps>({
  name: 'RegionTileMap',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    data: {
      type: '{ code; value }[]',
      required: true,
      description: '시도별 값(코드 2자리 · 값 또는 null). 빠진 시도는 빈 칸',
    },
    unit: CHART_PROP_META.unit,
    format: CHART_PROP_META.format,
    max: { type: 'number', description: '단계 기준 최댓값. 없으면 값의 최댓값' },
    showValues: {
      type: 'boolean',
      default: true,
      description: '칸 안 값 글자. 가장 긴 값이 칸에 들어갈 때만 보인다',
    },
    legend: { type: 'boolean', default: true, description: '5단계 범례(적음 ~ 많음)' },
    ariaLabel: CHART_PROP_META.ariaLabel,
  },
  states: ['default', 'hover'],
  a11y: { role: 'img', keyboard: [], labelling: 'aria-label' },
  platforms: { web: true, native: true },
});
