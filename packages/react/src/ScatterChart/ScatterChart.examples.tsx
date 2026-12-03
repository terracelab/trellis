import { formatAmount, formatCompactWon } from '@terracelab/trellis-contracts';
import { ChartCard } from '../ChartCard/ChartCard.js';
import { ScatterChart } from './ScatterChart.js';

const STORES = [
  { store: '강남점', region: '수도권', sales: 482_000_000, ticket: 18_400 },
  { store: '판교점', region: '수도권', sales: 396_000_000, ticket: 21_200 },
  { store: '수원점', region: '수도권', sales: 312_000_000, ticket: 17_900 },
  { store: '일산점', region: '수도권', sales: 274_000_000, ticket: 16_800 },
  { store: '서면점', region: '영남', sales: 345_000_000, ticket: 15_600 },
  { store: '동성로점', region: '영남', sales: 291_000_000, ticket: 14_900 },
  { store: '해운대점', region: '영남', sales: 238_000_000, ticket: 19_800 },
  { store: '둔산점', region: '충청', sales: 226_000_000, ticket: 16_100 },
  { store: '천안점', region: '충청', sales: 194_000_000, ticket: 15_700 },
  { store: '청주점', region: '충청', sales: 168_000_000, ticket: 14_400 },
  { store: '상무점', region: '호남', sales: 186_000_000, ticket: 15_200 },
  { store: '전주점', region: '호남', sales: 142_000_000, ticket: 13_800 },
];

// 권역 → 색 슬롯(상수). 필터로 권역이 빠져도 색이 그대로다
const REGION_COLORS = {
  수도권: 'series-1',
  영남: 'series-2',
  충청: 'series-3',
  호남: 'series-4',
} as const;

/** 매장 매출 × 객단가 — 권역 묶음 색 · 객단가 평균선. 표로 보기에 같은 숫자가 있다 */
export function StoreSales() {
  return (
    <ChartCard
      title="매장 매출과 객단가"
      subtitle="10월 · 매장 12곳 · 점선은 객단가 평균"
      legend={Object.entries(REGION_COLORS).map(([label, color]) => ({ label, color }))}
      table={{
        columns: ['매장', '권역', '매출(원)', '객단가(원)'],
        rows: STORES.map((s) => [s.store, s.region, s.sales, s.ticket]),
      }}
    >
      <ScatterChart
        data={STORES}
        name="store"
        x={{ key: 'sales', label: '매출', unit: '원', format: formatCompactWon }}
        y={{ key: 'ticket', label: '객단가', unit: '원', reference: 'mean' }}
        group={{ key: 'region', label: '권역', colors: REGION_COLORS }}
        ariaLabel="10월 매장 12곳의 매출과 객단가. 매출이 큰 수도권 매장의 객단가가 높다"
      />
    </ChartCard>
  );
}

const CLIENTS = [
  { client: '한빛푸드', orders: 214, returns: 1.2, amount: 86_400_000 },
  { client: '다온식자재', orders: 168, returns: 2.8, amount: 52_100_000 },
  { client: '새벽상회', orders: 142, returns: 0.9, amount: 61_800_000 },
  { client: '푸른유통', orders: 121, returns: 4.6, amount: 23_900_000 },
  { client: '정원마트', orders: 96, returns: 1.8, amount: 31_200_000 },
  { client: '바른급식', orders: 88, returns: 3.4, amount: 44_600_000 },
  { client: '소담식당', orders: 54, returns: 5.2, amount: 8_700_000 },
  { client: '하늘베이커리', orders: 47, returns: 2.1, amount: 12_300_000 },
];

/** 점 크기 — 거래처 주문 건수 × 반품률, 점 넓이 = 매출. 주문 건수 평균선 */
export function Sized() {
  return (
    <ScatterChart
      data={CLIENTS}
      name="client"
      x={{ key: 'orders', label: '주문', unit: '건', reference: 'mean' }}
      y={{
        key: 'returns',
        label: '반품률',
        unit: '%',
        format: (v) => formatAmount(v, { digits: 1 }),
      }}
      size={{ key: 'amount', label: '매출', unit: '원', format: formatAmount }}
      height={260}
      ariaLabel="10월 거래처 8곳의 주문 건수와 반품률. 주문이 적은 거래처의 반품률이 높다"
    />
  );
}
