# Treemap

> `@terracelab/trellis-react/charts` · CSS `.tl-treemap` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { Treemap } from '@terracelab/trellis-react/charts';
```

## 용도

항목이 많은 전체의 구성을 볼 때 쓴다(비용 계정, 품목군 매출). 칸 넓이가 값에 비례한다. 항목이 6개 이상일 때 쓰고, 5개 이하는 Donut · SegmentedBar, 순위 비교는 BarList를 쓴다.

## 해부(Anatomy)

root(`role="img"`) · cell(계열 색 면, 끝 radius 4, 이웃 칸 사이 바탕색 간격 `border.width.2`) · cell text(선택, 칸 왼쪽 위 이름 `type.caption` 600 + 아래 줄 값) · active(가리킨 칸 안쪽 테두리 2 `fg.primary`) · tooltip.

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | `{ label; value; group? }[]` |  | 필수 | 칸 목록. 큰 값부터 넘긴다. 0 · 음수는 칸이 없고 표 대체에만 남는다 |
| `groupColors` | `Record<string, ChartColor>` |  |  | 묶음 이름 → 색 슬롯 상수 맵(5개 + compare). 맵에 없는 묶음은 compare |
| `color` | `ChartColor` | `"series-1"` |  | 묶음이 없을 때 칸 색 |
| `unit` | `string` |  |  | 단위(원·건·%). 부제·툴팁·표 머리글에 쓰고 값 글자에는 붙이지 않는다 |
| `format` | `(value: number) => string` |  |  | 값 서식. 기본은 formatAmount(천 단위) |
| `height` | `number` | `240` |  | 차트 높이(SVG 사용자 단위). 카드가 높이를 고정해 로딩 때 레이아웃이 뛰지 않게 한다 |
| `ariaLabel` | `string` |  | 필수 | 차트를 한 문장으로(무엇을, 어느 기간, 어디서 어디로). role="img"의 이름 |

## Variants

묶음 유무(`group` + `groupColors`) × 칸 글자 유무(칸 크기로 정해진다).

## States

지원 상태: `default` · `hover`

default · hover(칸 안쪽 테두리 + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).

## 동작

배치는 두 단계다(`treemapLayout`). 묶음 합으로 묶음 칸을 놓고, 그 안에 항목 칸을 놓는다. 묶음은 처음 나온 순서, 항목은 입력 순서대로 왼쪽 위부터 채우고 칸 가로세로비가 1에 가깝게 줄을 나눈다(`squarify`). 정렬은 하지 않는다. 0 · 음수 · 숫자가 아닌 값은 칸이 없고 합에서 빠진다(표 대체에는 남는다). 칸 글자는 이름과 값이 모두 들어가는 칸에만 쓴다(가로 글자 폭 + 여백 8 × 2, 세로 두 줄 32 + 여백 6 × 2). 작은 칸은 툴팁 · 표로 본다. 툴팁은 묶음이 있으면 제목 = 칸 이름, 줄 = 묶음 · 값, 비율(전체 합 대비)이고 묶음이 없으면 줄 = 칸 이름 · 값, 비율이다. 묶음이 5개를 넘으면 호출자가 "기타"(`compare`)로 접는다.

## 글자 색

계열 색 위 글자는 4.5:1이어야 한다. 지금 토큰으로는 슬롯마다 맞는 글자 토큰이 다르다. `series-1` · `series-3` · `income` · `expense` · `success` · `danger`는 `fg.inverse`(라이트 흰색 · 다크 진한 회색), `series-2` · `series-4` · `series-5` · `compare` · `warning`은 두 테마 모두 진한 `status.warning.on`을 빌린다. 라이트 `series-3` 위 흰 글자는 4.35:1로 모자란다. 차트 글자 토큰(`color.chart.ink.*`)을 제안해 두었다(트랙 H PH-14, 사람 확인). 토큰이 생기면 CSS 한 곳만 바꾼다.

## 접근성

[차트 고르기](../guides/charts.md). root는 `role="img"` + ariaLabel("10월 비용 7억 780만 원의 계정별 구성. 재료비가 63%로 가장 크다")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체 열은 이름 · (묶음) · 값이고 칸이 없는 0 · 음수 항목도 넣는다. 묶음이 2개 이상이면 ChartCard `legend`를 둔다.

## 밀도

높이는 호출자가 정한다(기본 240). 폭은 부모를 채우고, 폭 390에서는 칸이 작아져 글자가 있는 칸이 줄어든다. 칸 크기는 밀도와 상관없다.

## 플랫폼 차이

네이티브는 같은 props로 `react-native-svg` 사각형을 그린다(Phase 3). 툴팁은 칸을 눌러 고정 표시한다.

## 금지 사항

5개 이하 구성(Donut · SegmentedBar, 리뷰) · 시간 변화(TrendChart, 리뷰) · 순위대로 다시 칠하기(리뷰) · 칸마다 다른 색(색은 묶음, 리뷰) · 계층 3단 이상(리뷰) · 표 대체 없음(리뷰).

## 예시

### 비용 계정 구성

분류 묶음 색, 칸이 크면 이름과 금액. 0원 계정은 표로 보기에만 있다

```tsx
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { ChartCard, Treemap } from '@terracelab/trellis-react/charts';

const COST_COLORS = {
  재료비: 'series-1',
  인건비: 'series-2',
  경비: 'series-4',
  기타: 'compare',
} as const;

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

function CostAccounts() {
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
```

### 한 색

묶음 없이 품목군 매출 8개

```tsx
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { Treemap } from '@terracelab/trellis-react/charts';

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

function Categories() {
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
```
