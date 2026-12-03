import { formatCompactWon } from '@terracelab/trellis-contracts';
import { ChartCard } from '../ChartCard/ChartCard.js';
import { Treemap } from './Treemap.js';

// 비용 계정 분류 → 색 슬롯(상수). 필터로 분류가 빠져도 색이 그대로다
const COST_COLORS = {
  재료비: 'series-1',
  인건비: 'series-2',
  경비: 'series-4',
  기타: 'compare',
} as const;

// 분류 합이 큰 분류부터, 분류 안에서는 큰 계정부터
const COSTS = [
  { label: '농산물', value: 182_400_000, group: '재료비' },
  { label: '축산물', value: 146_800_000, group: '재료비' },
  { label: '수산물', value: 64_200_000, group: '재료비' },
  { label: '가공식품', value: 52_700_000, group: '재료비' },
  { label: '급여', value: 128_500_000, group: '인건비' },
  { label: '4대 보험', value: 18_900_000, group: '인건비' },
  { label: '복리후생비', value: 9_600_000, group: '인건비' },
  { label: '물류비', value: 42_300_000, group: '경비' },
  { label: '임차료', value: 36_000_000, group: '경비' },
  { label: '수도광열비', value: 11_800_000, group: '경비' },
  { label: '소모품비', value: 6_400_000, group: '경비' },
  { label: '감가상각비', value: 8_200_000, group: '기타' },
  { label: '대손상각비', value: 0, group: '기타' },
];

/** 비용 계정 구성 — 분류 묶음 색, 칸이 크면 이름과 금액. 0원 계정은 표로 보기에만 있다 */
export function CostAccounts() {
  return (
    <ChartCard
      title="10월 비용 구성"
      subtitle="계정 13개 · 단위 원"
      height={260}
      legend={Object.entries(COST_COLORS).map(([label, color]) => ({ label, color }))}
      table={{
        columns: ['계정', '분류', '금액(원)'],
        rows: COSTS.map((c) => [c.label, c.group, c.value]),
      }}
    >
      <Treemap
        data={COSTS}
        groupColors={COST_COLORS}
        unit="원"
        format={formatCompactWon}
        height={260}
        ariaLabel="10월 비용 7억 780만 원의 계정별 구성. 재료비가 63%로 가장 크고 그중 농산물이 가장 크다"
      />
    </ChartCard>
  );
}

const CATEGORIES = [
  { label: '채소', value: 96_400_000 },
  { label: '정육', value: 84_100_000 },
  { label: '수산', value: 51_300_000 },
  { label: '과일', value: 38_600_000 },
  { label: '유제품', value: 22_900_000 },
  { label: '양념 · 소스', value: 17_400_000 },
  { label: '냉동식품', value: 12_800_000 },
  { label: '음료', value: 6_100_000 },
];

/** 한 색 — 묶음 없이 품목군 매출 8개 */
export function Categories() {
  return (
    <Treemap
      data={CATEGORIES}
      unit="원"
      format={formatCompactWon}
      height={200}
      ariaLabel="10월 품목군 8개의 매출 구성. 채소와 정육이 절반을 넘는다"
    />
  );
}
