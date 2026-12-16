# RadialMeter

> `@terracelab/trellis-react/charts` · CSS `.tl-radial-meter` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { RadialMeter } from '@terracelab/trellis-react/charts';
```

## 용도

목표·한도 대비 하나의 비율(달성률·재구매율)을 링으로 크게. 여러 줄이면 BulletBar 목록.

## 해부(Anatomy)

svg(`role="meter"`) · track(`chart.track`, 두께 지름의 9%) · arc(tone 색, round cap) · value(`type.amountLg` fg.primary + unit `type.caption`) · label(`type.caption` fg.secondary) · caption(`fg.tertiary`).

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `value` | `number` |  | 필수 | 현재 값 |
| `max` | `number` | `100` |  | 최댓값(= 링 한 바퀴) |
| `label` | `string` |  | 필수 | 지표 이름(달성률 · 재구매율) |
| `caption` | `string` |  |  | 보조 글자(목표 대비) |
| `unit` | `string` | `"%"` |  | 값 단위 |
| `size` | `'sm' \| 'md' \| 'lg'` | `"md"` |  | 지름 80 · 120 · 160 |
| `tone` | `'accent' \| 'success' \| 'warning' \| 'danger'` | `"accent"` |  | 링 색 |
| `digits` | `number` | `0` |  | 소수 자릿수 |
| `animateChanges` | `boolean` | `false` |  | 값이 바뀌면 이전 값에서 새 값으로 옮긴다(duration.slower). 움직임 줄이기면 바로 새 값 |

## Variants

size 3 × tone 4. size는 컨트롤 높이가 아니라 지름이라 컨트롤 크기 `Size`(xs~xl)와 따로 `RadialMeterSize`(sm · md · lg) 타입을 쓴다.

## States

지원 상태: `default`

default.

## 동작

value > max면 가득 채우고 값은 그대로 표시.

`animateChanges`(기본 false)면 값이 바뀔 때 이전 값에서 새 값으로 옮긴다(D-172). 시간은 `duration.slower`, 곡선은 `easing.standard`다. 움직임 줄이기(기기 설정 · TrellisProvider `motion="reduce"`)면 바로 새 값을 그린다. 호의 각도(채운 비율)를 옮긴다. 옮기는 것은 호뿐이다. 가운데 숫자와 aria-valuenow는 처음부터 새 값이고 숫자를 세어 올리지 않는다.

## 접근성

`role="meter" aria-valuenow/min/max aria-label=label`.

## 밀도

없음(고정 지름).

## 플랫폼 차이

네이티브는 차트 구현(P1-19) 때 animateChanges에 같은 보간 함수(contracts `charts/geom`의 tween)를 쓴다.

## 금지 사항

한 카드에 링 둘 이상 → 리뷰.

## 예시

### 크기와 톤

링은 카드에 하나만 크게

```tsx
import { RadialMeter } from '@terracelab/trellis-react/charts';

function Tones() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--tl-space-24)' }}>
      <RadialMeter value={87.2} label="월 매출 목표" caption="목표 18.2억" digits={1} />
      <RadialMeter value={100} label="발주 소진" tone="success" size="sm" />
      <RadialMeter value={92} label="예산 집행" tone="warning" size="sm" />
      <RadialMeter value={104} label="카드 한도" tone="danger" size="sm" />
    </div>
  );
}
```

### 값 바뀜 전환

기간을 바꾸면 호가 이전 값에서 새 값으로 옮겨 간다(animateChanges). 가운데 숫자는 세어 올리지 않고 바로 새 값이다

```tsx
import { useState } from 'react';
import { RadialMeter } from '@terracelab/trellis-react/charts';
import { SegmentedControl } from '@terracelab/trellis-react';

function AnimateChanges() {
  const [period, setPeriod] = useState('this');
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
      <RadialMeter
        value={period === 'this' ? 87.2 : 64.5}
        label="월 매출 목표"
        caption="목표 18.2억"
        digits={1}
        animateChanges
      />
    </div>
  );
}
```
