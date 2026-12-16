# MatrixHeatmap

> `@terracelab/trellis-react/charts` · CSS `.tl-matrix-heatmap` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { MatrixHeatmap } from '@terracelab/trellis-react/charts';
```

## 용도

언제 · 어디에 몰리는지 볼 때 쓴다(요일 × 시간대 주문, 지점 × 월 결품). 행 × 열 칸을 한 색 진하기 5단계로 칠한다. 날짜 하나하나의 달력은 CalendarHeatmap, 표 안 한 칸은 HeatCell, 시작 시기별 유지율은 CohortChart를 쓴다.

## 해부(Anatomy)

root(`role="img"`) · grid(첫 열 = 행 라벨, 칸 사이 `border.width.2`) · column label(`chart.axis` + `type.caption`, 좁으면 k칸마다 하나) · row label(`chart.axis` + `type.caption`) · cell(높이 `space.24`, `radius.xs`, `chart.heat` 1~5, 빈 칸 · 0은 `chart.track`, 값 글자 1~3단계 `fg.primary` · 4~5단계 `chart.heatInk`) · legend(아래 오른쪽 "적음 ▢▢▢▢▢ 많음", 칸 `space.12`) · tooltip(행 · 열 · 값).

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `rows` | `string[]` |  | 필수 | 행 라벨(요일 · 지점) |
| `columns` | `string[]` |  | 필수 | 열 라벨(시간대 · 월) |
| `values` | `(number \| null)[][]` |  | 필수 | 값[행][열]. 없는 칸은 null |
| `unit` | `string` |  |  | 단위(원·건·%). 부제·툴팁·표 머리글에 쓰고 값 글자에는 붙이지 않는다 |
| `format` | `(value: number) => string` |  |  | 값 서식. 기본은 formatAmount(천 단위) |
| `max` | `number` |  |  | 단계 기준 최댓값. 없으면 값의 최댓값 |
| `showValues` | `boolean` | `false` |  | 칸 안 값 글자. 칸이 좁으면 감춘다 |
| `legend` | `boolean` | `true` |  | 5단계 범례(적음 ~ 많음) |
| `ariaLabel` | `string` |  | 필수 | 차트를 한 문장으로(무엇을, 어느 기간, 어디서 어디로). role="img"의 이름 |

## Variants

값 글자 유무(`showValues`) × 범례 유무(`legend`).

## States

지원 상태: `default` · `hover`

default · hover(가리킨 칸 테두리 2 `fg.primary` + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).

## 동작

단계는 CalendarHeatmap `heatLevel` · HeatCell `heatCellLevel`과 같은 규칙이다(`heatStep`): 최댓값을 다섯으로 나눈 선형 구간을 올림하고, 0보다 큰 값은 적어도 1단계, 최댓값은 5단계다. 0 · 음수 · null은 0단계(`chart.track`)다. 모든 값이 같으면(0보다 크면) 모두 5단계다. 값 글자는 `showValues`이고 가장 긴 값 글자가 칸에 들어갈 때만 보인다. 툴팁 제목은 "화 · 12시", 줄은 값(단위)이고 null 칸은 "없음"이다.

## 접근성

[차트 고르기](../guides/charts.md). root는 `role="img"` + ariaLabel("지난 4주 요일 · 시간대별 평균 주문. 평일 12시와 18시에 가장 많고 일요일이 가장 적다")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체는 같은 모양(행 = 행 라벨, 열 = 열 라벨)이고 빈 칸은 "–"다. 4~5단계 위 글자는 `chart.heatInk`로 4.5:1을 지킨다.

## 밀도

칸 높이는 `space.24`로 밀도와 상관없다. 390 폭에서는 칸을 줄인다(가로 스크롤하지 않는다). 칸이 좁아지면 값 글자를 감추고 열 라벨을 k칸마다 하나만 적는다. 오른쪽 끝에서 넘칠 라벨은 감춘다. 값은 툴팁과 표로 본다.

## 플랫폼 차이

네이티브는 같은 props로 칸을 그린다(Phase 3). 툴팁은 칸을 눌러 고정 표시한다.

## 금지 사항

여러 색 팔레트(한 측정값이다, 리뷰) · 행 · 열 순서를 값 크기로 다시 정렬하기(요일 · 시간 순서를 지킨다, 리뷰) · 표 대체 없음(리뷰).

## 예시

### 요일 × 시간대 주문

칸 안 값 글자, 아래 5단계 범례. 표로 보기에 같은 숫자가 있다

```tsx
import { ChartCard, MatrixHeatmap } from '@terracelab/trellis-react/charts';

const DAYS = ['월', '화', '수', '목', '금', '토', '일'];

const HOURS = Array.from({ length: 14 }, (_, i) => `${i + 8}시`);

const ORDERS: (number | null)[][] = [
  [3, 8, 14, 24, 32, 15, 10, 13, 12, 17, 32, 21, 14, 6],
  [3, 7, 15, 26, 31, 20, 13, 9, 15, 20, 24, 17, 14, 6],
  [3, 10, 16, 27, 29, 21, 12, 13, 16, 16, 22, 19, 15, 6],
  [3, 7, 14, 21, 29, 19, 13, 13, 14, 23, 31, 26, 13, 5],
  [4, 10, 17, 23, 34, 16, 14, 12, 12, 16, 31, 26, 10, 7],
  [2, 4, 8, 15, 21, 9, 8, 5, 9, 11, 19, 16, 7, 4],
  [null, 2, 5, 6, 9, 6, 5, 3, 4, 8, 9, 9, 5, null],
];

function OrderHours() {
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
```

### 지점 × 월

색 기준 최댓값 고정(max), 값 글자 없이

```tsx
import { MatrixHeatmap } from '@terracelab/trellis-react/charts';

function Branches() {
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
```
