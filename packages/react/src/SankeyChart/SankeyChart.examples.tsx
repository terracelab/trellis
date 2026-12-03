import { formatCompactWon } from '@terracelab/trellis-contracts';
import { ChartCard } from '../ChartCard/ChartCard.js';
import { SankeyChart } from './SankeyChart.js';

// 돈의 흐름: 들어온 돈 income(빨강) · 나간 돈 expense(파랑), 계좌와 이월은 compare
const CASH_NODES = [
  { id: 'sales', label: '매출 입금', color: 'income' },
  { id: 'card', label: '카드 정산', color: 'income' },
  { id: 'etc-in', label: '기타 입금', color: 'income' },
  { id: 'account', label: '운영 계좌', color: 'compare' },
  { id: 'purchase', label: '매입 대금', color: 'expense' },
  { id: 'payroll', label: '인건비', color: 'expense' },
  { id: 'rent', label: '임차료', color: 'expense' },
  { id: 'tax', label: '세금 · 공과금', color: 'expense' },
  { id: 'carry', label: '잔액 이월', color: 'compare' },
] as const;

const CASH_FLOWS = [
  { source: 'sales', target: 'account', value: 412_000_000 },
  { source: 'card', target: 'account', value: 168_000_000 },
  { source: 'etc-in', target: 'account', value: 24_000_000 },
  { source: 'account', target: 'purchase', value: 318_000_000 },
  { source: 'account', target: 'payroll', value: 126_000_000 },
  { source: 'account', target: 'rent', value: 42_000_000 },
  { source: 'account', target: 'tax', value: 38_000_000 },
  { source: 'account', target: 'carry', value: 80_000_000 },
];

const nameOf = (id: string) => CASH_NODES.find((n) => n.id === id)?.label ?? id;

/** 자금 흐름 — 입금 3곳이 운영 계좌를 거쳐 지출 4곳과 이월로 나간다. 표로 보기에 출발 · 도착 · 금액 */
export function CashFlow() {
  return (
    <ChartCard
      title="10월 자금 흐름"
      subtitle="운영 계좌 기준 · 단위 원"
      height={280}
      legend={[
        { label: '입금', color: 'income' },
        { label: '출금', color: 'expense' },
        { label: '계좌 · 이월', color: 'compare' },
      ]}
      table={{
        columns: ['출발', '도착', '금액(원)'],
        rows: CASH_FLOWS.map((f) => [nameOf(f.source), nameOf(f.target), f.value]),
      }}
    >
      <SankeyChart
        nodes={CASH_NODES}
        flows={CASH_FLOWS}
        format={formatCompactWon}
        unit="원"
        height={280}
        ariaLabel="10월 운영 계좌 자금 흐름. 6억 400만 원이 들어와 매입 대금으로 3억 1,800만 원이 가장 많이 나갔다"
      />
    </ChartCard>
  );
}

// 노드 색이 없으면 모두 color 한 색이다. 남부 → 폐기 0kg은 띠가 없다(표에만)
const STOCK_NODES = [
  { id: 'hq', label: '본사 매입' },
  { id: 'farm', label: '산지 직송' },
  { id: 'center', label: '중앙 센터' },
  { id: 'south', label: '남부 센터' },
  { id: 'store', label: '매장 출고' },
  { id: 'meal', label: '급식 납품' },
  { id: 'loss', label: '폐기' },
];

const STOCK_FLOWS = [
  { source: 'hq', target: 'center', value: 42_000 },
  { source: 'hq', target: 'south', value: 18_000 },
  { source: 'farm', target: 'center', value: 9_500 },
  { source: 'farm', target: 'south', value: 6_200 },
  { source: 'center', target: 'store', value: 38_400 },
  { source: 'center', target: 'meal', value: 11_200 },
  { source: 'center', target: 'loss', value: 1_900 },
  { source: 'south', target: 'store', value: 16_800 },
  { source: 'south', target: 'meal', value: 7_000 },
  { source: 'south', target: 'loss', value: 0 },
];

/** 한 색 — 재고 흐름(kg), 매입 → 물류 센터 → 출고. 값 0 흐름은 띠가 없다 */
export function StockFlow() {
  return (
    <SankeyChart
      nodes={STOCK_NODES}
      flows={STOCK_FLOWS}
      unit="kg"
      height={240}
      ariaLabel="10월 재고 흐름. 7만 5,700kg이 들어와 매장 출고로 5만 5,200kg이 나갔다"
    />
  );
}
