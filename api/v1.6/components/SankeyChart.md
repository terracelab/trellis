# SankeyChart

> `@terracelab/trellis-react/charts` · CSS `.tl-sankey-chart` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { SankeyChart } from '@terracelab/trellis-react/charts';
```

## 용도

어디서 어디로 얼마나 흐르는지 볼 때 쓴다(자금 흐름, 재고 흐름). 띠 굵기가 흐름 값에 비례한다. 단계가 없는 구성은 Treemap · Donut, 단계마다 줄어드는 한 흐름은 FunnelChart, 시작 → 증감 → 끝은 WaterfallChart를 쓴다.

## 해부(Anatomy)

root(`role="img"`) · band(출발 노드 색의 옅은 면, 불투명도 0.14, 위 · 아래 두 곡선으로 닫은 면) · node(계열 색 막대, 폭 12, 같은 열 사이 16) · label(노드 옆 한 줄: 이름 `fg.primary` 600 + 값 `fg.secondary`, `type.caption`) · tooltip.

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `nodes` | `{ id; label; color? }[]` |  | 필수 | 노드. 같은 열 안에서는 이 순서대로 위에서부터 놓는다 |
| `flows` | `{ source; target; value }[]` |  | 필수 | 흐름(출발 id · 도착 id · 값). 0 이하는 띠가 없다. 순환은 개발 오류 |
| `color` | `ChartColor` | `"series-1"` |  | 노드 색이 없을 때 |
| `unit` | `string` |  |  | 단위(원·건·%). 부제·툴팁·표 머리글에 쓰고 값 글자에는 붙이지 않는다 |
| `format` | `(value: number) => string` |  |  | 값 서식. 기본은 formatAmount(천 단위) |
| `height` | `number` | `240` |  | 차트 높이(SVG 사용자 단위). 카드가 높이를 고정해 로딩 때 레이아웃이 뛰지 않게 한다 |
| `ariaLabel` | `string` |  | 필수 | 차트를 한 문장으로(무엇을, 어느 기간, 어디서 어디로). role="img"의 이름 |

## Variants

노드 색 유무(`nodes[].color`) × 열 수(2 ~ 4 권장).

## States

지원 상태: `default` · `hover`

default · hover(노드를 가리키면 그 노드와 닿은 띠 · 맞은편 노드만 진하게, 띠를 가리키면 그 띠와 두 끝 노드만 진하게, 나머지는 흐리게 + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).

## 동작

배치는 `sankeyLayout`이다. 열은 앞에서부터 단계 순서다. 들어오는 흐름이 없는 노드가 첫 열이고, 그 뒤는 가장 긴 경로로 정한다. 노드 높이는 들어오는 값과 나가는 값 중 큰 값에 비례하고 가장 붐비는 열이 높이를 채운다. 같은 열 안 순서는 `nodes` 순서다. 첫 열은 위아래 가운데에 놓고, 뒤 열 노드는 들어오는 띠 가운데 쪽으로 붙이되 순서와 간격 16을 지킨다. 띠는 출발 노드에서는 도착 노드가 위인 것부터, 도착 노드에서는 출발 노드가 위인 것부터 쌓는다. 값이 0 이하인 흐름은 띠가 없고(표 대체에는 남는다) 그런 흐름만 있는 노드는 그리지 않는다. nodes에 없는 id를 가리키는 흐름은 그리지 않는다(개발 모드 경고). 순환(a → b → a)은 개발 오류다. 개발 모드 콘솔 오류를 내고 아무것도 그리지 않는다.

## 라벨

첫 열 라벨은 노드 왼쪽, 끝 열 라벨은 노드 오른쪽이고 차트가 그 폭만큼 좌우를 비운다. 가운데 열 라벨은 노드 오른쪽 띠 위에 쓰고 다음 열까지 들어갈 때만 쓴다. 툴팁은 노드면 제목 = 이름, 줄 = 유입 · 유출이고, 띠면 제목 = "출발 → 도착", 줄 = 흐름 · 비율(출발 노드 유출 대비)이다.

## 접근성

[차트 고르기](../guides/charts.md). root는 `role="img"` + ariaLabel("10월 운영 계좌 자금 흐름. 6억 400만 원이 들어와 매입 대금으로 가장 많이 나갔다")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체 열은 출발 · 도착 · 값이고 값 0 흐름도 넣는다. 노드 색이 여럿이면 ChartCard `legend`에 색의 뜻(입금 · 출금 · 계좌)을 적는다.

## 밀도

높이는 호출자가 정한다(기본 240). 폭 390에서는 열 사이가 좁아져 가운데 열 라벨이 빠지고 툴팁 · 표로 본다. 열이 3개를 넘는 흐름도 가로 스크롤 없이 폭 안에 그린다(`role="img"` 안에 초점이 가는 스크롤 영역을 두지 않는다). 열 사이가 노드 폭의 네 배보다 좁아지면 차트 대신 표 대체를 먼저 보여 주는 것을 권한다.

## 플랫폼 차이

네이티브는 같은 props로 `react-native-svg` 경로를 그린다(Phase 3). 툴팁은 노드 · 띠를 눌러 고정 표시한다.

## 금지 사항

순환이 있는 흐름(개발 오류) · 수입 파랑 · 지출 빨강(리뷰) · 노드마다 다른 계열 색 남발(색은 뜻이 있을 때만, 리뷰) · 열 5개 이상(표로, 리뷰) · 표 대체 없음(리뷰).

## 예시

### 자금 흐름

입금 3곳이 운영 계좌를 거쳐 지출 4곳과 이월로 나간다. 표로 보기에 출발 · 도착 · 금액

```tsx
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { ChartCard, SankeyChart } from '@terracelab/trellis-react/charts';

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

function CashFlow() {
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
```

### 한 색

재고 흐름(kg), 매입 → 물류 센터 → 출고. 값 0 흐름은 띠가 없다

```tsx
import { SankeyChart } from '@terracelab/trellis-react/charts';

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

function StockFlow() {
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
```
