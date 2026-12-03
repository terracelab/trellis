import { defineContract, type ContractBase } from '../_base.js';
import { CHART_PROP_META, type ValueFormatter } from '../charts/_shared.js';

/** 기수 하나(시작 시기가 같은 묶음) */
export interface Cohort {
  /** 기수 라벨(2026-06 · 24년 상반기 입사) */
  label: string;
  /** 시작 크기(고객 수 · 입사 인원) */
  size: number;
  /** 기간별 유지율(%, 0 ~ 100). 아직 오지 않은 기간은 null이거나 배열 끝에서 뺀다 */
  values: readonly (number | null)[];
}

export interface CohortChartProps extends ContractBase {
  cohorts: readonly Cohort[];
  /** 기간 단위 이름(개월 · 분기). 열 머리는 "1개월" */
  periodUnit: string;
  /** 첫 열의 기간 번호(기본 1. 시작 시점 100%를 넣으면 0) */
  firstPeriod?: number;
  /** 기수 열 머리 */
  cohortLabel?: string;
  /** 크기 열 머리(시작 고객 · 입사) */
  sizeLabel?: string;
  /** 크기 단위(명 · 곳) */
  sizeUnit?: string;
  /** 아래 가중 평균 줄(가중치 = 크기) */
  average?: boolean;
  /** 비율 서식. 기본 formatPercent(소수 1자리) */
  format?: ValueFormatter;
  ariaLabel: string;
}

export const CohortChartContract = defineContract<CohortChartProps>({
  name: 'CohortChart',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    cohorts: {
      type: 'Cohort[]',
      required: true,
      description: '기수(라벨 · 크기 · 기간별 유지율 %). 아직 오지 않은 기간은 null',
    },
    periodUnit: { type: 'string', required: true, description: '기간 단위 이름(개월 · 분기)' },
    firstPeriod: { type: 'number', default: 1, description: '첫 열의 기간 번호' },
    cohortLabel: { type: 'string', description: '기수 열 머리. 기본 "기수"' },
    sizeLabel: { type: 'string', description: '크기 열 머리. 기본 "시작"' },
    sizeUnit: { type: 'string', description: '크기 단위(명 · 곳)' },
    average: { type: 'boolean', default: false, description: '아래 가중 평균 줄(가중치 = 크기)' },
    format: { type: '(value: number) => string', description: '비율 서식. 기본 formatPercent' },
    ariaLabel: CHART_PROP_META.ariaLabel,
  },
  states: ['default', 'hover'],
  a11y: { role: 'img', keyboard: [], labelling: 'aria-label' },
  platforms: { web: true, native: true },
});
