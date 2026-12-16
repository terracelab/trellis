# Donut

> `@terracelab/trellis-react/charts` · CSS `.tl-donut` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { Donut } from '@terracelab/trellis-react/charts';
```

## 용도

전체에서 각각의 비중(≤ 5조각). 조각이 많거나 글자가 길면 SegmentedBar 또는 BarList horizontal.

## 해부(Anatomy)

root · ring(두께 = 반지름의 28%, 조각 사이 2px `bg.surface` 간격, 색 `Slice.color` 또는 순서대로 `series-n`) · center(label `type.caption` fg.secondary, value `type.amount` fg.primary) · legend(옆, 라벨 · 값 · 비율) · tooltip.

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | `Slice[]` |  | 필수 | 조각(≤ 5 + 기타) |
| `unit` | `string` |  |  | 단위(원·건·%). 부제·툴팁·표 머리글에 쓰고 값 글자에는 붙이지 않는다 |
| `height` | `number` | `200` |  | 차트 높이(SVG 사용자 단위). 카드가 높이를 고정해 로딩 때 레이아웃이 뛰지 않게 한다 |
| `centerLabel` | `string` |  |  | 가운데 작은 라벨 |
| `centerValue` | `string` |  |  | 가운데 큰 값 |
| `legend` | `boolean` | `true` |  | 옆 범례(값·비율 포함) |
| `format` | `(value: number) => string` |  |  | 값 서식. 기본은 formatAmount(천 단위) |
| `ariaLabel` | `string` |  | 필수 | 차트를 한 문장으로(무엇을, 어느 기간, 어디서 어디로). role="img"의 이름 |
| `animateChanges` | `boolean` | `false` |  | 값이 바뀌면 이전 값에서 새 값으로 옮긴다(duration.slower). 움직임 줄이기면 바로 새 값 |

## Variants

legend 유무, center 유무.

## States

지원 상태: `default` · `hover`

default · hover(조각 살짝 확장 없음 — 툴팁만).

## 동작

조각이 5개를 넘으면 개발 모드 경고(호출자가 "기타"로 접는다). 0 값 조각은 그리지 않고 범례에만.

첫 그리기는 12시에서 시계 방향으로 그린다(PR-82). 조각 위 가림막 고리의 선 길이를 늘리는 방식이고, 끝나면 가림막이 온 고리라서 모양이 그대로다. 다른 차트와 같이 `duration.slower` × 2, `easing.enter`이고 움직임 줄이기면 0이다. animateChanges와 상관없이 언제나 켜져 있다.

`animateChanges`(기본 false)면 값이 바뀔 때 이전 값에서 새 값으로 옮긴다(D-172). 시간은 `duration.slower`, 곡선은 `easing.standard`다. 움직임 줄이기(기기 설정 · TrellisProvider `motion="reduce"`)면 바로 새 값을 그린다. 같은 이름의 조각 각도를 옮긴다. 새 조각은 0에서 열리고, 없어진 조각은 제자리에서 닫힌다. 툴팁은 새 값의 조각 자리로 찾는다. 옮기는 것은 조각뿐이다. 가운데 글자 · 범례 · 툴팁은 처음부터 새 값이고 숫자를 세어 올리지 않는다.

## 접근성

[차트 고르기](../guides/charts.md). 범례의 비율은 소수 1자리.

## 밀도

390에서는 범례를 아래로.

## 플랫폼 차이

네이티브는 차트 구현(P1-19) 때 animateChanges에 같은 보간 함수(contracts `charts/geom`의 tween)를 쓴다.

## 금지 사항

파이(구멍 없음)·3D·조각 > 5 → 리뷰.

## 예시

### 기본

가운데 합계 + 옆 범례(값 · 비율)

```tsx
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { Donut } from '@terracelab/trellis-react/charts';

function Basic() {
  const data = [
    { label: '직판', value: 742_000_000, color: 'series-1' as const },
    { label: '대리점', value: 486_000_000, color: 'series-2' as const },
    { label: '온라인', value: 238_000_000, color: 'series-3' as const },
    { label: '수출', value: 122_000_000, color: 'series-4' as const },
  ];
  return (
    <Donut
      data={data}
      unit="원"
      height={168}
      format={formatCompactWon}
      centerValue="16억"
      centerLabel="합계"
      ariaLabel="10월 채널 구성. 직판 47%, 대리점 31%, 온라인 15%, 수출 8%"
    />
  );
}
```

### 값 바뀜 전환

기간을 바꾸면 조각 각도가 이전 값에서 새 값으로 옮겨 간다(animateChanges). 가운데 글자 · 범례는 바로 새 값이다

```tsx
import { useState } from 'react';
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { Donut } from '@terracelab/trellis-react/charts';
import { SegmentedControl } from '@terracelab/trellis-react';

function AnimateChanges() {
  const [period, setPeriod] = useState('this');
  const values = period === 'this' ? [742, 486, 238, 122] : [618, 512, 301, 88];
  const total = values.reduce((s, v) => s + v, 0);
  const data = ['직판', '대리점', '온라인', '수출'].map((label, i) => ({
    label,
    value: values[i]! * 1_000_000,
  }));
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-12)', justifyItems: 'start' }}>
      <SegmentedControl
        label="기간"
        size="sm"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'this', label: '이번 달' },
          { value: 'last', label: '지난달' },
        ]}
      />
      <Donut
        data={data}
        unit="원"
        height={168}
        format={formatCompactWon}
        centerValue={formatCompactWon(total * 1_000_000)}
        centerLabel="합계"
        animateChanges
        ariaLabel={`${period === 'this' ? '이번 달' : '지난달'} 채널 구성`}
      />
    </div>
  );
}
```

### 첫 그리기

12시에서 시계 방향으로 그린다. 다른 차트와 같은 시간이고 움직임 줄이기면 바로 그린다

```tsx
import { useState } from 'react';
import { Donut } from '@terracelab/trellis-react/charts';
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
      <Donut
        key={round}
        data={[
          { label: '승인', value: 31 },
          { label: '진행', value: 12 },
          { label: '반려', value: 5 },
        ]}
        unit="건"
        height={144}
        centerValue="48"
        centerLabel="결재"
        ariaLabel="이번 달 결재 48건. 승인 31건, 진행 12건, 반려 5건"
      />
    </div>
  );
}
```
