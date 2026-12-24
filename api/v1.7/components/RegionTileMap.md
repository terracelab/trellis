# RegionTileMap

> `@terracelab/trellis-react/charts` · CSS `.tl-region-tile-map` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { RegionTileMap } from '@terracelab/trellis-react/charts';
```

## 용도

지역마다 얼마나인지 볼 때 쓴다(시도별 매출, 시도별 가맹점 수). 시도마다 같은 크기 칸 하나를 한 색 5단계로 칠한다. 경계 지도 데이터가 없어 넓은 도가 커 보이는 왜곡이 없다. 순위 비교는 BarList, 시간 × 범주는 MatrixHeatmap을 쓴다.

## 해부(Anatomy)

root(`role="img"`) · grid(4열 × 6행, 칸 `space.64` × `space.48`, 사이 `border.width.2`, 가운데 정렬) · tile(`radius.xs`, 짧은 이름 `type.caption` 600 + 아래 줄 값, `chart.heat` 1~5, 값 없음은 `chart.track`, 글자 1~3단계 `fg.primary` · 4~5단계 `chart.heatInk`) · legend(아래 "적음 ▢▢▢▢▢ 많음", 칸 `space.12`) · tooltip(시도 이름 · 값).

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | `{ code; value }[]` |  | 필수 | 시도별 값(코드 2자리 · 값 또는 null). 빠진 시도는 빈 칸 |
| `unit` | `string` |  |  | 단위(원·건·%). 부제·툴팁·표 머리글에 쓰고 값 글자에는 붙이지 않는다 |
| `format` | `(value: number) => string` |  |  | 값 서식. 기본은 formatAmount(천 단위) |
| `max` | `number` |  |  | 단계 기준 최댓값. 없으면 값의 최댓값 |
| `showValues` | `boolean` | `true` |  | 칸 안 값 글자. 가장 긴 값이 칸에 들어갈 때만 보인다 |
| `legend` | `boolean` | `true` |  | 5단계 범례(적음 ~ 많음) |
| `ariaLabel` | `string` |  | 필수 | 차트를 한 문장으로(무엇을, 어느 기간, 어디서 어디로). role="img"의 이름 |

## Variants

값 글자 유무(`showValues`) × 범례 유무(`legend`).

## States

지원 상태: `default` · `hover`

default · hover(칸 테두리 2 `fg.primary` + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).

## 동작

단계는 `heatStep`(최댓값을 다섯으로 나눈 선형 구간, 올림)이고 `max`가 없으면 값의 최댓값이 기준이다. 0 · 음수 · 없는 값은 `chart.track`이다. 값 글자는 가장 긴 값이 칸 글자 자리(64 − 4 × 2)에 들어갈 때만 쓰고, 아니면 이름만 쓴다(값은 툴팁 · 표). 툴팁은 제목 = 시도 이름(서울특별시), 줄 = 값(값이 없으면 "없음")이다.

## 시도 표

`SIDO_TILES`(contracts `charts/sido.ts`)에 시도마다 코드 · 짧은 이름 · 이름 · 행 · 열을 둔다. 행정구역 기준일은 **2026-07-01**이다(전남광주통합특별시 출범으로 광주광역시 29 · 전라남도 46이 없어지고 시도 16곳이 됐다). 확인일은 2026-12-03이다. 코드는 행정표준코드(법정동코드) 앞 두 자리다. 강원특별자치도 51(2023-06-11), 전북특별자치도 52(2024-01-18), 전남광주통합특별시 12(2026-07-01)다. 시도가 통합되거나 이름이 바뀌면 표와 기준일을 함께 고치고 changeset을 넣는다.

## 배치

4열 × 6행이다. 이웃 관계를 지키게 직접 정했다.
- 1행: 서울(2열) · 강원(3열). 서울은 경기 위, 강원은 서울 · 경기의 동쪽이다.
- 2행: 인천 · 경기 · 충북 · 경북. 인천은 경기 서쪽, 충북은 경기 · 강원 아래, 경북은 강원 동남쪽이다.
- 3행: 충남 · 세종 · 대전 · 대구. 충남 · 세종 · 대전이 경기 · 충북 아래에 서에서 동으로 놓이고, 대구는 경북 아래다.
- 4행: 전북(2열) · 경남(3열) · 울산(4열). 전북은 세종 · 대전 아래, 경남은 대전 · 대구 아래, 울산은 대구 아래다.
- 5행: 전남광주(2열) · 부산(4열). 전남광주는 전북 아래, 부산은 울산 아래이고 경남과 대각선으로 닿는다.
- 6행: 제주(1열). 전남광주 남서쪽 바다에 떨어져 있다.

## 접근성

[차트 고르기](../guides/charts.md). root는 `role="img"` + ariaLabel("10월 시도별 매출. 경기와 서울이 가장 많다")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체 열은 시도 · 값이고 시도 순서는 코드 순서(`SIDO_TILES` 순서)다. 단계 색만으로 값을 전하지 않는다(값 글자 · 툴팁 · 표).

## 밀도

격자 크기는 고정이다(폭 262 · 높이 298). 폭 390에서도 넘치지 않는다. 밀도와 상관없다.

## 플랫폼 차이

네이티브는 같은 props와 같은 시도 표로 칸을 그린다(Phase 3). 툴팁은 칸을 눌러 고정 표시한다.

## 금지 사항

시군구 단위(칸이 너무 많다, 표로, 리뷰) · 여러 색 범주 칠하기(한 색 단계만, 리뷰) · 경계 지도처럼 칸 크기를 넓이에 맞추기(리뷰) · 표 대체 없음(리뷰).

## 예시

### 시도별 매출

한 색 5단계, 칸에 짧은 이름과 금액. 표로 보기는 시도 코드 순서

```tsx
import { formatCompactWon, SIDO_TILES } from '@terracelab/trellis-contracts';
import { ChartCard, RegionTileMap } from '@terracelab/trellis-react/charts';

const SALES = [
  { code: '11', value: 4_820_000_000 },
  { code: '12', value: 1_160_000_000 },
  { code: '26', value: 1_380_000_000 },
  { code: '27', value: 910_000_000 },
  { code: '28', value: 1_240_000_000 },
  { code: '30', value: 640_000_000 },
  { code: '31', value: 420_000_000 },
  { code: '36', value: 180_000_000 },
  { code: '41', value: 5_310_000_000 },
  { code: '43', value: 520_000_000 },
  { code: '44', value: 760_000_000 },
  { code: '47', value: 690_000_000 },
  { code: '48', value: 1_020_000_000 },
  { code: '50', value: 260_000_000 },
  { code: '51', value: 470_000_000 },
  { code: '52', value: 580_000_000 },
];

const valueOf = (code: string) => SALES.find((s) => s.code === code)?.value ?? '–';

function SalesByRegion() {
  return (
    <ChartCard
      title="시도별 매출"
      subtitle="10월 · 단위 원"
      height={340}
      table={{
        columns: ['시도', '매출(원)'],
        rows: SIDO_TILES.map((t) => [t.name, valueOf(t.code)]),
      }}
    >
      <RegionTileMap
        data={SALES}
        unit="원"
        format={formatCompactWon}
        ariaLabel="10월 시도별 매출. 경기 53억 원과 서울 48억 원이 가장 많고 세종이 1억 8,000만 원으로 가장 적다"
      />
    </ChartCard>
  );
}
```

### 값 없는 시도

가맹점이 없는 시도는 빈 칸(chart.track), 값 글자 없이 이름만

```tsx
import { RegionTileMap } from '@terracelab/trellis-react/charts';

function Stores() {
  return (
    <RegionTileMap
      data={[
        { code: '11', value: 42 },
        { code: '41', value: 57 },
        { code: '28', value: 18 },
        { code: '26', value: 21 },
        { code: '27', value: 12 },
        { code: '30', value: 9 },
        { code: '43', value: 6 },
        { code: '44', value: 8 },
        { code: '48', value: 11 },
        { code: '12', value: 14 },
        { code: '50', value: null },
      ]}
      unit="곳"
      showValues={false}
      ariaLabel="시도별 가맹점 수. 경기 57곳 · 서울 42곳 순이고 가맹점이 없는 시도가 6곳이다"
    />
  );
}
```
