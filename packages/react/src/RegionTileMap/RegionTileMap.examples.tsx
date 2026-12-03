import { formatCompactWon, SIDO_TILES } from '@terracelab/trellis-contracts';
import { ChartCard } from '../ChartCard/ChartCard.js';
import { RegionTileMap } from './RegionTileMap.js';

const SALES = [
  { code: '11', value: 4_820_000_000 },
  { code: '12', value: 1_160_000_000 },
  { code: '26', value: 1_380_000_000 },
  { code: '27', value: 910_000_000 },
  { code: '28', value: 1_240_000_000 },
  { code: '30', value: 640_000_000 },
  { code: '31', value: 420_000_000 },
  { code: '36', value: 180_000_000 },
  { code: '41', value: 5_310_000_000 },
  { code: '43', value: 520_000_000 },
  { code: '44', value: 760_000_000 },
  { code: '47', value: 690_000_000 },
  { code: '48', value: 1_020_000_000 },
  { code: '50', value: 260_000_000 },
  { code: '51', value: 470_000_000 },
  { code: '52', value: 580_000_000 },
];

// 표 대체는 시도 코드 순서(SIDO_TILES 순서)다
const valueOf = (code: string) => SALES.find((s) => s.code === code)?.value ?? '–';

/** 시도별 매출 — 한 색 5단계, 칸에 짧은 이름과 금액. 표로 보기는 시도 코드 순서 */
export function SalesByRegion() {
  return (
    <ChartCard
      title="시도별 매출"
      subtitle="10월 · 단위 원"
      height={340}
      table={{
        columns: ['시도', '매출(원)'],
        rows: SIDO_TILES.map((t) => [t.name, valueOf(t.code)]),
      }}
    >
      <RegionTileMap
        data={SALES}
        unit="원"
        format={formatCompactWon}
        ariaLabel="10월 시도별 매출. 경기 53억 원과 서울 48억 원이 가장 많고 세종이 1억 8,000만 원으로 가장 적다"
      />
    </ChartCard>
  );
}

/** 값 없는 시도 — 가맹점이 없는 시도는 빈 칸(chart.track), 값 글자 없이 이름만 */
export function Stores() {
  return (
    <RegionTileMap
      data={[
        { code: '11', value: 42 },
        { code: '41', value: 57 },
        { code: '28', value: 18 },
        { code: '26', value: 21 },
        { code: '27', value: 12 },
        { code: '30', value: 9 },
        { code: '43', value: 6 },
        { code: '44', value: 8 },
        { code: '48', value: 11 },
        { code: '12', value: 14 },
        { code: '50', value: null },
      ]}
      unit="곳"
      showValues={false}
      ariaLabel="시도별 가맹점 수. 경기 57곳 · 서울 42곳 순이고 가맹점이 없는 시도가 6곳이다"
    />
  );
}
