# Histogram

> `@terracelab/trellis-react/charts` · CSS `.tl-histogram` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { Histogram } from '@terracelab/trellis-react/charts';
```

## 용도

한 값이 어디에 몰려 있는지 볼 때 쓴다(직원 근무시간, 주문 금액 분포). 값을 구간으로 나눠 구간마다 몇 개인지 막대로 보인다. 범주 비교는 BarList, 두 값의 관계는 ScatterChart, 시간에 따른 변화는 TrendChart를 쓴다.

## 해부(Anatomy)

root(`role="img"`) · grid(`chart.grid` 가로선만) · y-axis(개수 눈금, 정수만) · x-axis(구간 경계 눈금, 아래 오른쪽에 축 이름 "근무시간(시간)") · bar(한 색 `series-1` 또는 `color`, 이웃 막대 사이 2 바탕색 간격, 위 끝만 둥글다) · reference(선택, `chart.axis` 세로 점선 + 라벨 "주 52시간") · tooltip(구간 라벨 · 개수 · 비율).

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | `number[] \| T[]` |  | 필수 | 값 배열 또는 행 배열 |
| `field` | `keyof T` |  |  | data가 행 배열일 때 값 필드 |
| `bins` | `number` | `8` |  | 원하는 구간 수(대략, 경계는 보기 좋은 간격) |
| `binWidth` | `number` |  |  | 구간 폭. bins보다 앞선다 |
| `unit` | `string` |  |  | 값 단위. 구간 라벨 끝과 x축 이름에 붙는다 |
| `label` | `string` |  |  | x축 이름 |
| `countUnit` | `string` |  |  | 센 것의 단위(명 · 건). y축 이름 · 툴팁 |
| `color` | `ChartColor` | `"series-1"` |  | 한 색(구간마다 바꾸지 않는다) |
| `reference` | `{ value: number; label?: string }` |  |  | 기준선(주 52시간) |
| `format` | `(value: number) => string` |  |  | 경계 서식. 기본은 formatAmount |
| `height` | `number` | `240` |  | 차트 높이(SVG 사용자 단위). 카드가 높이를 고정해 로딩 때 레이아웃이 뛰지 않게 한다 |
| `ariaLabel` | `string` |  | 필수 | 차트를 한 문장으로(무엇을, 어느 기간, 어디서 어디로). role="img"의 이름 |
| `animateChanges` | `boolean` | `false` |  | 값이 바뀌면 이전 값에서 새 값으로 옮긴다(duration.slower). 움직임 줄이기면 바로 새 값 |

## Variants

구간 수(`bins`) 또는 구간 폭(`binWidth`) × 기준선 유무 × x축 이름 유무(`label`).

## States

지원 상태: `default` · `hover`

default · hover(가리킨 구간 바탕 `bg.sunken` + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).

## 동작

구간은 왼쪽 닫힘 [시작, 끝)이고 마지막 구간만 양쪽 닫힘이다. 경계는 보기 좋은 눈금 간격(1 · 2 · 2.5 · 5 × 10ⁿ, 서식이 `formatCompactWon`이면 2.5를 뺀다)이고, `binWidth`를 주면 그 폭의 배수다. 값이 모두 정수이고 폭도 정수면 구간 라벨은 "40 ~ 44시간"(끝 − 1)이고, 마지막 구간은 끝을 그대로 적는다. 값이 모두 같으면 구간 하나를 가운데 막대 하나로 그린다. 빈 배열이면 막대가 없다(빈 상태는 ChartCard `empty`). 숫자가 아닌 값은 세지 않는다. 기준선이 구간 범위 밖이면 그리지 않는다. 툴팁은 구간 라벨 · 개수(`countUnit`) · 비율(소수 1자리)이다.

`animateChanges`(기본 false)면 값이 바뀔 때 이전 값에서 새 값으로 옮긴다(D-172). 시간은 `duration.slower`, 곡선은 `easing.standard`다. 움직임 줄이기(기기 설정 · TrellisProvider `motion="reduce"`)면 바로 새 값을 그린다. 시작값이 같은 구간끼리 건수를 옮긴다. 구간 경계가 바뀌면 새 구간은 0에서 자란다. 경계를 맞추려면 `binWidth`를 준다. y 끝도 함께 옮긴다. 옮기는 것은 그림뿐이다. 축 눈금 · 툴팁 · ariaLabel은 처음부터 새 값이고 숫자를 세어 올리지 않는다. 구간 자리는 바로 새 자리다.

## 접근성

[차트 고르기](../guides/charts.md). root는 `role="img"` + ariaLabel("지난주 직원 48명의 근무시간 분포. 45 ~ 49시간이 가장 많고 52시간을 넘은 사람은 5명")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체 열은 구간 · 개수 · 비율이다. 막대 색은 한 색이라 범례가 없다(제목이 이름).

## 밀도

높이는 호출자가 정한다(기본 240). 폭 390에서는 x 경계 글자를 솎는다(첫 · 끝은 남긴다).

## 플랫폼 차이

네이티브는 같은 props로 `react-native-svg` 막대를 그린다(Phase 3). 툴팁은 막대를 눌러 고정 표시한다.

네이티브는 차트 구현(P1-19) 때 animateChanges에 같은 보간 함수(contracts `charts/geom`의 tween)를 쓴다.

## 금지 사항

구간마다 다른 색(한 측정값이다, 리뷰) · 막대 사이 간격 없애기 · 값 글자 모두 달기(리뷰) · 구간을 화면 코드에서 직접 나누기(`binValues`를 쓴다, 리뷰) · 표 대체 없음(리뷰).

## 예시

### 근무시간 분포

5시간 구간, 주 52시간 기준선. 표로 보기에 구간 · 인원 · 비율

```tsx
import { binLabel, binValues } from '@terracelab/trellis-contracts';
import { ChartCard, Histogram } from '@terracelab/trellis-react/charts';

const HOURS = [
  35, 36, 37, 37, 38, 41, 41, 41, 42, 42, 42, 42, 43, 43, 43, 44, 44, 44, 44, 45, 45, 45, 45, 46,
  46, 47, 47, 47, 47, 48, 48, 48, 48, 48, 48, 49, 49, 49, 49, 49, 51, 52, 52, 53, 53, 55, 56, 58,
];

function WorkHours() {
  const result = binValues(HOURS, { width: 5 });
  return (
    <ChartCard
      title="주간 근무시간 분포"
      subtitle="명 · 지난주 · 직원 48명"
      table={{
        columns: ['구간', '인원(명)', '비율(%)'],
        rows: result.bins.map((b) => [
          binLabel(b, { unit: '시간', integer: result.integer }),
          b.count,
          Math.round(b.share * 10) / 10,
        ]),
      }}
    >
      <Histogram
        data={HOURS}
        binWidth={5}
        unit="시간"
        label="근무시간"
        countUnit="명"
        reference={{ value: 52, label: '주 52시간' }}
        ariaLabel="지난주 직원 48명의 근무시간 분포. 45 ~ 49시간이 가장 많고 52시간을 넘은 사람은 5명"
      />
    </ChartCard>
  );
}
```

### 주문 금액

행 배열과 값 필드, 만 단위 경계

```tsx
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { Histogram } from '@terracelab/trellis-react/charts';

const ORDERS = [
  { no: 'SO-1101', amount: 70_000 },
  { no: 'SO-1102', amount: 127_000 },
  { no: 'SO-1103', amount: 144_000 },
  { no: 'SO-1104', amount: 173_000 },
  { no: 'SO-1105', amount: 180_000 },
  { no: 'SO-1106', amount: 191_000 },
  { no: 'SO-1107', amount: 211_000 },
  { no: 'SO-1108', amount: 222_000 },
  { no: 'SO-1109', amount: 235_000 },
  { no: 'SO-1110', amount: 251_000 },
  { no: 'SO-1111', amount: 269_000 },
  { no: 'SO-1112', amount: 280_000 },
  { no: 'SO-1113', amount: 281_000 },
  { no: 'SO-1114', amount: 288_000 },
  { no: 'SO-1115', amount: 301_000 },
  { no: 'SO-1116', amount: 326_000 },
  { no: 'SO-1117', amount: 341_000 },
  { no: 'SO-1118', amount: 348_000 },
  { no: 'SO-1119', amount: 376_000 },
  { no: 'SO-1120', amount: 416_000 },
  { no: 'SO-1121', amount: 449_000 },
  { no: 'SO-1122', amount: 460_000 },
  { no: 'SO-1123', amount: 517_000 },
  { no: 'SO-1124', amount: 580_000 },
  { no: 'SO-1125', amount: 612_000 },
  { no: 'SO-1126', amount: 671_000 },
  { no: 'SO-1127', amount: 742_000 },
  { no: 'SO-1128', amount: 836_000 },
  { no: 'SO-1129', amount: 1_237_000 },
  { no: 'SO-1130', amount: 1_375_000 },
];

function OrderAmounts() {
  return (
    <Histogram
      data={ORDERS}
      field="amount"
      bins={7}
      unit="원"
      label="주문 금액"
      countUnit="건"
      format={formatCompactWon}
      ariaLabel="11월 주문 30건의 금액 분포. 20만 ~ 40만 원이 가장 많다"
    />
  );
}
```

### 값 바뀜 전환

기간을 바꾸면 시작값이 같은 구간끼리 막대가 옮겨 간다(animateChanges). 구간 폭을 고정하면 구간이 맞는다

```tsx
import { useState } from 'react';
import { Histogram } from '@terracelab/trellis-react/charts';
import { SegmentedControl } from '@terracelab/trellis-react';

function AnimateChanges() {
  const [period, setPeriod] = useState('this');
  const hours =
    period === 'this'
      ? [38, 40, 41, 42, 42, 43, 44, 44, 45, 45, 46, 47, 48, 48, 50, 52]
      : [36, 39, 40, 40, 41, 41, 42, 42, 42, 43, 43, 44, 45, 46, 47, 49];
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-12)', justifyItems: 'start' }}>
      <SegmentedControl
        label="기간"
        size="sm"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'this', label: '이번 주' },
          { value: 'last', label: '지난 주' },
        ]}
      />
      <div style={{ width: '100%' }}>
        <Histogram
          data={hours}
          binWidth={2}
          unit="시간"
          label="주간 근무 시간"
          countUnit="명"
          height={200}
          animateChanges
          ariaLabel={`${period === 'this' ? '이번 주' : '지난 주'} 직원 16명의 주간 근무 시간 분포`}
        />
      </div>
    </div>
  );
}
```
