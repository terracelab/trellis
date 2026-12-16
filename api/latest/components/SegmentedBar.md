# SegmentedBar

> `@terracelab/trellis-react/charts` · CSS `.tl-segmented-bar` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { SegmentedBar } from '@terracelab/trellis-react/charts';
```

## 용도

부분-전체의 기본형(한 줄 막대). 순위 트랙(나머지는 `chart.track`)은 thin.

## 해부(Anatomy)

root · track(`chart.track`, radius `radius.full`) · segments(`Slice.color` 또는 `series-n`, 사이 2px 바탕 간격, `title`로 라벨·값·비율) · legend(아래, 라벨 · 값 · 비율). 조각 안에는 글자를 넣지 않는다 — 계열 색 위 12px 글자는 4.5:1을 보장할 수 없다(green.500 위 4.2). 값·비율은 범례와 툴팁(title)이 맡는다.

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | `Slice[]` |  | 필수 | 부분(합 = 전체). 색은 항목 고정 맵에서 |
| `unit` | `string` |  |  | 단위(원·건·%). 부제·툴팁·표 머리글에 쓰고 값 글자에는 붙이지 않는다 |
| `size` | `'tall' \| 'thin'` | `"tall"` |  | 두께 |
| `legend` | `boolean` | `true` |  | 아래 범례(값·비율) |
| `format` | `(value: number) => string` |  |  | 값 서식. 기본은 formatAmount(천 단위) |
| `ariaLabel` | `string` |  | 필수 | 차트를 한 문장으로(무엇을, 어느 기간, 어디서 어디로). role="img"의 이름 |
| `animateChanges` | `boolean` | `false` |  | 값이 바뀌면 이전 값에서 새 값으로 옮긴다(duration.slower). 움직임 줄이기면 바로 새 값 |

## Variants

size 2.

## States

지원 상태: `default` · `hover`

default · hover(조각 툴팁).

## 동작

합이 0이면 트랙만 그리고 "데이터 없음" 글자.

첫 그리기는 띠가 왼쪽에서 드러난다(PR-82). 다른 차트와 같이 `duration.slower` × 2, `easing.enter`이고 움직임 줄이기면 0이다. animateChanges와 상관없이 언제나 켜져 있다. 끝나면 잘라 내기를 남기지 않는다.

`animateChanges`(기본 false)면 값이 바뀔 때 이전 값에서 새 값으로 옮긴다(D-172). 시간은 `duration.slower`, 곡선은 `easing.standard`다. 움직임 줄이기(기기 설정 · TrellisProvider `motion="reduce"`)면 바로 새 값을 그린다. 같은 이름의 칸 너비를 옮긴다. 새 칸은 0에서 넓어지고, 없어진 칸은 제자리에서 0으로 줄어든다. 옮기는 것은 칸 너비뿐이다. 범례 · 칸 설명(title) · ariaLabel은 처음부터 새 값이고 숫자를 세어 올리지 않는다.

## 접근성

[차트 고르기](../guides/charts.md). 각 조각은 `title`로 라벨·값.

## 밀도

tall 높이 `size.control-md`(32), thin 8.

## 플랫폼 차이

네이티브는 차트 구현(P1-19) 때 animateChanges에 같은 보간 함수(contracts `charts/geom`의 tween)를 쓴다.

## 금지 사항

조각 ≥ 7 → 리뷰.

## 예시

### 기본

부분-전체 한 줄 + 범례

```tsx
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { SegmentedBar } from '@terracelab/trellis-react/charts';

function Basic() {
  return (
    <SegmentedBar
      data={[
        { label: '직판', value: 742_000_000, color: 'series-1' },
        { label: '대리점', value: 486_000_000, color: 'series-2' },
        { label: '온라인', value: 238_000_000, color: 'series-3' },
        { label: '수출', value: 122_000_000, color: 'series-4' },
      ]}
      unit="원"
      format={formatCompactWon}
      ariaLabel="10월 채널 구성"
    />
  );
}
```

### 얇게

순위 트랙(나머지는 compare)

```tsx
import { SegmentedBar } from '@terracelab/trellis-react/charts';

function Thin() {
  return (
    <SegmentedBar
      data={[
        { label: '서울 본사', value: 612, color: 'series-1' },
        { label: '경기 남부', value: 318, color: 'series-2' },
        { label: '부산·경남', value: 246, color: 'series-4' },
        { label: '나머지 4곳', value: 412, color: 'compare' },
      ]}
      unit="백만원"
      size="thin"
      ariaLabel="지사 매출 비중"
    />
  );
}
```

### 값 바뀜 전환

기간을 바꾸면 칸 너비가 이전 값에서 새 값으로 옮겨 간다(animateChanges). 없어진 칸은 제자리에서 줄어든다

```tsx
import { useState } from 'react';
import { SegmentedBar } from '@terracelab/trellis-react/charts';
import { SegmentedControl } from '@terracelab/trellis-react';

function AnimateChanges() {
  const [period, setPeriod] = useState('this');
  const data =
    period === 'this'
      ? [
          { label: '카드', value: 612 },
          { label: '계좌이체', value: 248 },
          { label: '간편결제', value: 186 },
          { label: '현금', value: 42 },
        ]
      : [
          { label: '카드', value: 540 },
          { label: '계좌이체', value: 302 },
          { label: '간편결제', value: 121 },
        ];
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
        <SegmentedBar
          data={data}
          unit="건"
          animateChanges
          ariaLabel={`${period === 'this' ? '이번 주' : '지난 주'} 결제 수단 구성`}
        />
      </div>
    </div>
  );
}
```

### 첫 그리기

띠가 왼쪽에서 드러난다. 다른 차트와 같은 시간이고 움직임 줄이기면 바로 그린다

```tsx
import { useState } from 'react';
import { SegmentedBar } from '@terracelab/trellis-react/charts';
import { Button } from '@terracelab/trellis-react';

function FirstDraw() {
  const [round, setRound] = useState(0);
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-12)', justifyItems: 'start' }}>
      <Button
        size="sm"
        variant="secondary"
        icon="refresh-cw"
        onPress={() => setRound((n) => n + 1)}
      >
        다시 그리기
      </Button>
      <div style={{ width: '100%' }}>
        <SegmentedBar
          key={round}
          data={[
            { label: '정상', value: 182 },
            { label: '주의', value: 46 },
            { label: '위험', value: 12 },
          ]}
          unit="개"
          ariaLabel="재고 상태 구성. 정상 182개, 주의 46개, 위험 12개"
        />
      </div>
    </div>
  );
}
```
