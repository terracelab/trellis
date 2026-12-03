import { cohortAverage, formatPercent } from '@terracelab/trellis-contracts';
import { ChartCard } from '../ChartCard/ChartCard.js';
import { CohortChart } from './CohortChart.js';

// 첫 주문 월별 새 거래처와 1 ~ 6개월 뒤 재주문율(%). 아직 오지 않은 달은 배열에서 뺐다
const CLIENTS = [
  { label: '2026-05', size: 42, values: [66.6, 55.7, 49.2, 45.8, 43.1, 40.8] },
  { label: '2026-06', size: 38, values: [70.3, 59.0, 52.8, 48.7, 46.2] },
  { label: '2026-07', size: 51, values: [68.7, 59.5, 52.8, 48.8] },
  { label: '2026-08', size: 47, values: [72.2, 58.4, 51.5] },
  { label: '2026-09', size: 56, values: [63.9, 53.2] },
  { label: '2026-10', size: 44, values: [70.7] },
];
const MONTHS = ['1개월', '2개월', '3개월', '4개월', '5개월', '6개월'];

/** 재주문율 — 첫 주문 월별 새 거래처가 몇 달 뒤에도 주문하나. 가중 평균 줄, 표로 보기 */
export function Reorder() {
  const avg = cohortAverage(CLIENTS);
  const pct = (v: number | null | undefined) => (typeof v === 'number' ? formatPercent(v) : '–');
  return (
    <ChartCard
      title="새 거래처 재주문율"
      subtitle="% · 첫 주문 월 기준 · 11월은 집계 중이라 뺐다"
      table={{
        columns: ['첫 주문 월', '거래처(곳)', ...MONTHS],
        rows: [
          ...CLIENTS.map((c) => [c.label, c.size, ...MONTHS.map((_, i) => pct(c.values[i]))]),
          ['가중 평균', 278, ...avg.map(pct)],
        ],
      }}
    >
      <CohortChart
        cohorts={CLIENTS}
        periodUnit="개월"
        cohortLabel="첫 주문 월"
        sizeLabel="거래처"
        sizeUnit="곳"
        average
        ariaLabel="5월부터 10월까지 첫 주문한 새 거래처의 재주문율. 1개월 뒤 약 69%, 6개월 뒤 41%"
      />
    </ChartCard>
  );
}

/** 입사 기수 — 분기 단위 재직률, 평균 줄 없이 */
export function Hires() {
  return (
    <CohortChart
      cohorts={[
        { label: '25년 1분기', size: 12, values: [100, 91.7, 83.3, 83.3, 75.0, 75.0] },
        { label: '25년 2분기', size: 9, values: [100, 88.9, 88.9, 77.8, 77.8] },
        { label: '25년 3분기', size: 15, values: [93.3, 86.7, 80.0, 80.0] },
        { label: '25년 4분기', size: 7, values: [100, 85.7, 85.7] },
        { label: '26년 1분기', size: 11, values: [90.9, 81.8] },
        { label: '26년 2분기', size: 8, values: [100] },
      ]}
      periodUnit="분기"
      cohortLabel="입사"
      sizeLabel="입사"
      sizeUnit="명"
      ariaLabel="25년 1분기부터 26년 2분기까지 입사 기수별 재직률. 1년 뒤 80% 안팎"
    />
  );
}
