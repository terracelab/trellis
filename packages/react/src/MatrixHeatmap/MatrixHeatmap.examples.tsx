import { ChartCard } from '../ChartCard/ChartCard.js';
import { MatrixHeatmap } from './MatrixHeatmap.js';

const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
const HOURS = Array.from({ length: 14 }, (_, i) => `${i + 8}시`);
// 요일 × 시간대 주문 건수(지난 4주 평균). 일요일 8시 · 21시는 영업하지 않는다
const ORDERS: (number | null)[][] = [
  [3, 8, 14, 24, 32, 15, 10, 13, 12, 17, 32, 21, 14, 6],
  [3, 7, 15, 26, 31, 20, 13, 9, 15, 20, 24, 17, 14, 6],
  [3, 10, 16, 27, 29, 21, 12, 13, 16, 16, 22, 19, 15, 6],
  [3, 7, 14, 21, 29, 19, 13, 13, 14, 23, 31, 26, 13, 5],
  [4, 10, 17, 23, 34, 16, 14, 12, 12, 16, 31, 26, 10, 7],
  [2, 4, 8, 15, 21, 9, 8, 5, 9, 11, 19, 16, 7, 4],
  [null, 2, 5, 6, 9, 6, 5, 3, 4, 8, 9, 9, 5, null],
];

/** 요일 × 시간대 주문 — 칸 안 값 글자, 아래 5단계 범례. 표로 보기에 같은 숫자가 있다 */
export function OrderHours() {
  return (
    <ChartCard
      title="요일 · 시간대별 주문"
      subtitle="건 · 지난 4주 평균 · 빈 칸은 영업하지 않은 시간"
      table={{
        columns: ['요일', ...HOURS.map((h) => `${h}(건)`)],
        rows: DAYS.map((d, i) => [d, ...ORDERS[i]!.map((v) => v ?? '–')]),
      }}
    >
      <MatrixHeatmap
        rows={DAYS}
        columns={HOURS}
        values={ORDERS}
        unit="건"
        showValues
        ariaLabel="지난 4주 요일 · 시간대별 평균 주문. 평일 12시와 18시에 가장 많고 일요일이 가장 적다"
      />
    </ChartCard>
  );
}

/** 지점 × 월 — 색 기준 최댓값 고정(max), 값 글자 없이 */
export function Branches() {
  return (
    <MatrixHeatmap
      rows={['강남점', '판교점', '수원점', '서면점', '둔산점', '상무점']}
      columns={['6월', '7월', '8월', '9월', '10월', '11월']}
      values={[
        [4, 6, 12, 9, 3, 2],
        [2, 3, 8, 6, 2, 1],
        [5, 7, 14, 11, 6, 4],
        [1, 2, 6, 5, 1, 0],
        [3, 4, 9, 8, 4, 2],
        [0, 1, 4, 3, 1, 1],
      ]}
      unit="건"
      max={15}
      ariaLabel="6월부터 11월까지 지점별 결품 건수. 8월에 모든 지점이 가장 많다"
    />
  );
}
