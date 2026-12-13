# DueBadge

> `@terracelab/trellis-react` · CSS `.tl-due-badge` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { DueBadge } from '@terracelab/trellis-react';
```

## 용도

기한까지 남은 날(D-3 · D-day · 2일 경과)을 배지로 보여 줄 때 쓴다. 신고 마감 · 입고 예정 · 결재 처리 기한 · 유통기한 칸에 쓴다. 답변 목표 24시간처럼 시간 단위 기한은 `unit="hour"`(3시간 남음 · 2시간 경과)다.

## 해부(Anatomy)

Badge 하나(`tl-badge tl-due-badge`) · text(`<time datetime>`, 숫자 tabular). 색은 Badge 톤을 그대로 쓴다.

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `due` | `string` |  | 필수 | 기한(ISO 날짜) |
| `today` | `string` |  |  | 기준일(ISO, 기본 오늘). unit hour면 기준 시각 |
| `unit` | `'day' \| 'hour'` | `"day"` |  | 셈 단위(일 · 시간) |
| `warnDays` | `number` | `3` |  | 주의 색으로 바뀌는 남은 일수 |
| `warnHours` | `number` | `4` |  | unit hour일 때 주의 색으로 바뀌는 남은 시간 |
| `done` | `boolean` | `false` |  | 처리 완료(중립 라벨) |
| `doneLabel` | `string` | `"완료"` |  | 완료 라벨 |
| `size` | `'sm' \| 'md'` | `"md"` |  | 크기 |

## Variants

지남 = danger solid · 0 ~ warnDays일 남음(unit hour면 warnHours시간 안) = warning subtle · 그보다 많이 남음 = neutral subtle · done = neutral subtle "완료". size 2. 점은 급한 단계(warning)에만 있다. neutral 단계(그 뒤 · 완료)는 Badge 규칙대로 점 없이 글자만이다(PR-38). 지남은 solid라 점이 없다.

## States

지원 상태: `default`

default.

## 동작

글자는 `formatDueDays(due, today)`, 일수는 `dueDays`. 날짜만 비교한다(시각 무시). `unit="hour"`(PR-61)는 `dueMinutes(due, today)`로 시각까지 본다. 한 시간 안은 분(40분 남음 · 15분 경과), 그 밖은 시간을 내려서 센다(3시간 남음 · 2시간 경과). 이때 due · today는 시각이 든 ISO 값이다. today를 넘기지 않으면 렌더한 날이 기준이므로 스토리 · 테스트 · VRT는 today를 고정한다. 처리를 끝낸 항목은 done으로 기한을 지운다.

## 접근성

`<time datetime="2026-11-12">`과 `title`("기한 2026-11-12")로 실제 날짜를 함께 준다. unit hour면 datetime은 시각까지(UTC ISO), title은 "기한 2026-11-08 13:00"이다. 지남은 색만이 아니라 "경과" 글자로 구분된다.

## 밀도

Badge와 같다(md 20 · sm 16).

## 플랫폼 차이

없음.

## 금지 사항

기한 배지를 직접 Badge로 조립하기(일수 계산이 화면마다 달라진다) · 처리 끝난 항목에 경과 표시 → 리뷰.

## 예시

### 남은 날

지남은 위험 · 3일 안은 주의 · 그 뒤는 중립

```tsx
import { DueBadge } from '@terracelab/trellis-react';

const TODAY = '2026-11-08';

function Ranges() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-8)', flexWrap: 'wrap' }}>
      <DueBadge due="2026-11-05" today={TODAY} />
      <DueBadge due="2026-11-08" today={TODAY} />
      <DueBadge due="2026-11-10" today={TODAY} />
      <DueBadge due="2026-11-25" today={TODAY} />
    </div>
  );
}
```

### 처리 완료

끝난 항목은 기한 대신 완료 라벨

```tsx
import { DueBadge } from '@terracelab/trellis-react';

const TODAY = '2026-11-08';

function Done() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-8)' }}>
      <DueBadge due="2026-11-05" today={TODAY} done />
      <DueBadge due="2026-11-12" today={TODAY} done doneLabel="입고 완료" size="sm" />
    </div>
  );
}
```

### 시간 단위(답변 목표 24시간)

한 시간 안은 분, 4시간 안은 주의 색, 지나면 위험 색

```tsx
import { DueBadge } from '@terracelab/trellis-react';

const NOW = '2026-11-08T10:00:00+09:00';

function Hours() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-8)', flexWrap: 'wrap' }}>
      <DueBadge unit="hour" due="2026-11-08T07:30:00+09:00" today={NOW} />
      <DueBadge unit="hour" due="2026-11-08T10:40:00+09:00" today={NOW} />
      <DueBadge unit="hour" due="2026-11-08T13:00:00+09:00" today={NOW} />
      <DueBadge unit="hour" due="2026-11-09T06:00:00+09:00" today={NOW} />
      <DueBadge
        unit="hour"
        due="2026-11-08T09:00:00+09:00"
        today={NOW}
        done
        doneLabel="답변 완료"
      />
    </div>
  );
}
```
