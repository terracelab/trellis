# ScatterChart

> `@terracelab/trellis-react/charts` · CSS `.tl-scatter-chart` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { ScatterChart } from '@terracelab/trellis-react/charts';
```

## 용도

두 값이 같이 움직이는지 볼 때 쓴다(매장별 매출 × 객단가, 거래처별 주문 건수 × 반품률). 점 하나가 항목 하나다. 시간에 따른 변화는 TrendChart, 한 값의 범주 비교는 BarList, 한 값의 분포는 Histogram을 쓴다.

## 해부(Anatomy)

root(`role="img"`) · grid(`chart.grid` 가로선만) · y-axis(눈금 `chart.axis` + `type.caption`, 위 왼쪽에 축 이름 "객단가(원)") · x-axis(눈금, 아래 오른쪽에 축 이름 "매출(원)") · reference(선택, x · y마다 하나, `chart.axis` 점선 + 라벨 "평균 17,000") · point(원, 색 = 묶음 슬롯 또는 `color`, 테두리 1 `bg.surface`) · active(가리킨 점 바깥 고리 2 `fg.primary`) · tooltip.

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | `T[]` |  | 필수 | 행 배열(점 하나 = 행 하나) |
| `name` | `keyof T` |  | 필수 | 이름 필드(툴팁 제목 · 표 첫 열) |
| `x` | `{ key; label; unit?; format?; reference?; referenceLabel? }` |  | 필수 | x축 측정값. reference는 숫자 또는 mean(평균) 기준선 |
| `y` | `{ key; label; unit?; format?; reference?; referenceLabel? }` |  | 필수 | y축 측정값. reference는 숫자 또는 mean(평균) 기준선 |
| `size` | `{ key; label; unit?; format? }` |  |  | 점 크기 측정값. 점 넓이가 값에 비례한다 |
| `group` | `{ key; label; colors: Record<string, ChartColor> }` |  |  | 묶음 색. 묶음 값 → 색 슬롯 상수 맵(5개 + compare) |
| `color` | `ChartColor` | `"series-1"` |  | 묶음이 없을 때 점 색 |
| `height` | `number` | `240` |  | 차트 높이(SVG 사용자 단위). 카드가 높이를 고정해 로딩 때 레이아웃이 뛰지 않게 한다 |
| `ariaLabel` | `string` |  | 필수 | 차트를 한 문장으로(무엇을, 어느 기간, 어디서 어디로). role="img"의 이름 |

## Variants

크기 유무(`size`) × 묶음 유무(`group`) × 기준선 유무(x · y `reference`).

## States

지원 상태: `default` · `hover`

default · hover(가장 가까운 점에 고리 + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).

## 동작

축은 데이터 범위에 맞춘 눈금이고 0을 꼭 넣지 않는다(기준선 값은 범위에 들인다). 눈금 수는 x 5 · y 4 근처다. 점 반지름은 크기 필드가 없으면 4, 있으면 넓이가 값에 비례하는 3 ~ 16이다(`sizeScale`, 0 · 음수 · 빈 값은 3). 큰 점을 먼저 그려 작은 점이 위에 남는다. 겹친 점은 바탕색 테두리로 구별한다. 툴팁은 포인터에서 24 안의 가장 가까운 점이고(`nearestPoint`), 같은 x · y 값의 점이 여럿이면 제목에 이름을 함께 적는다(넷부터 "강남점, 판교점 외 2개"). 툴팁 줄은 묶음 · x · y · 크기 순이다. x · y가 숫자가 아닌 행은 그리지 않는다. 묶음이 5개를 넘으면 호출자가 "기타"(`compare`)로 접는다.

## 접근성

[차트 고르기](../guides/charts.md). root는 `role="img"` + ariaLabel("10월 매장 12곳의 매출과 객단가. 매출이 큰 매장일수록 객단가도 높다")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체 열은 이름 · (묶음) · x · y · (크기)다. 묶음이 2개 이상이면 ChartCard `legend`를 둔다.

## 밀도

높이는 호출자가 정한다(기본 240). 폭 390에서는 x 눈금 글자를 솎는다(첫 · 끝은 남긴다). 점 크기는 밀도와 상관없다.

## 플랫폼 차이

네이티브는 같은 props로 `react-native-svg` 원을 그린다(Phase 3). 툴팁은 점을 눌러 고정 표시한다.

## 금지 사항

이중 축(리뷰) · 점마다 값 글자(리뷰) · 색으로 크기를 나타내기(크기는 `size`, 리뷰) · 선으로 점 잇기(순서가 없는 점이다, 리뷰) · 표 대체 없음(리뷰).

## 예시

### 매장 매출 × 객단가

권역 묶음 색 · 객단가 평균선. 표로 보기에 같은 숫자가 있다

```tsx
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { ChartCard, ScatterChart } from '@terracelab/trellis-react/charts';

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

const REGION_COLORS = {
  수도권: 'series-1',
  영남: 'series-2',
  충청: 'series-3',
  호남: 'series-4',
} as const;

function StoreSales() {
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
```

### 점 크기

거래처 주문 건수 × 반품률, 점 넓이 = 매출. 주문 건수 평균선

```tsx
import { formatAmount } from '@terracelab/trellis-contracts';
import { ScatterChart } from '@terracelab/trellis-react/charts';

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

function Sized() {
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
```
