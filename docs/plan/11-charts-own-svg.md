# 트랙 H · 차트 자체 SVG · 새 차트 7종

상태: PH-01 ~ PH-17 완료 2026-12-03(D-162, manifest 한도는 D-163). GH 체크리스트의 자동 항목은 모두 통과했다. 비교 시트 6종은 2026-12-04 Patrick이 승인해 스냅샷 28장을 갱신했고, 남은 사람 항목은 번들 예산 숫자와 토큰 값이다.

목표는 둘이다.

1. 차트 15종을 전부 자체 SVG로 그리고 `recharts`를 의존성에서 뺀다. 계산은 DOM을 모르는 순수 함수로 두고 웹과 네이티브(P3)가 같이 쓴다.
2. 지금 차트로 답하지 못하는 질문 7개에 맞는 차트 7종을 더한다(15종 → 22종, 컴포넌트 121종 → 128종).

사람 작업(Patrick): 스냅샷이 달라진 차트의 전 · 후 비교 시트 승인(`vrt-update` 라벨), 새 semantic 토큰 값 승인, 차트 엔트리 번들 예산 숫자(P3-14), d3 도입 제안이 오면 그 결정.
규격: `packages/contracts/src/charts/README.md`(공통 규칙), 차트마다 `spec.md`, `docs/spec/components.md` §11, `docs/spec/pipeline.md` §3 · §6, `docs/spec/tokens.md`(`color.chart.*`), `docs/spec/content.md`.
근거: 2026-12-03 코드 확인(0절).

## 0. 지금(2026-12-03)

| 항목 | 지금 |
|---|---|
| 차트 | 15종(`packages/react/src/charts/index.ts`). Recharts 3.10.1을 import하는 것은 TrendChart · ComboChart · BarList · WaterfallChart · Donut 5종과 `_internal/chart/Tooltip.tsx`(타입 하나)뿐이다. 나머지 10종(ChartCard · SegmentedBar · CalendarHeatmap · Sparkline · Legend · RadialMeter · BulletBar · DataBar · HeatCell · FunnelChart)은 이미 자체 SVG/div다. components.md §11과 D-39는 앞의 10종을 Recharts 래퍼로 적고 있다 |
| Recharts에서 쓰는 것 | 축 눈금, 스택(`stackId`), 폭 측정(`ResponsiveContainer`, 첫 폭 `initialDimension` 480), 툴팁 위치. 애니메이션(`isAnimationActive={false}`)과 접근성 레이어(`accessibilityLayer={false}`)는 꺼 두었고 툴팁 내용 · 서식 · 색은 직접 넣는다. 곡선은 smooth = monotone, step = stepAfter다 |
| 번들 | TrendChart만 넣은 번들 132.2KB(D-105, 2026-11-10). Recharts가 `@reduxjs/toolkit` · `react-redux` · `immer` · `victory-vendor`(d3 묶음)를 가져온다 |
| Recharts에 기대는 곳 | 차트 5개 파일과 `Tooltip.tsx`. `charts/charts.css`의 `.recharts-*` 셀렉터(첫 그리기 애니메이션 PR-26 포함). `stylelint.config.js`의 `recharts-` 클래스 패턴. 시험 3개(`charts.test.tsx` · `dashboard-pg39.test.tsx` · `pr30-overlays.test.tsx`)와 `test/setup.ts` 주석. `apps/one/scripts/check.mjs`(home-sales 칸의 `.recharts-wrapper`를 센다. 그 칸은 ComboChart다). `apps/storybook/README.md`(recharts peer 때문에 react-is 19.3.1 고정). 문서: 설치 가이드 한 · 영, Sparkline spec 한 · 영, `charts/README.md` 플랫폼 · 반응형 절, components.md §11, 미리보기 charts 절 글(`apps/preview/src/sections/charts.tsx`) |
| 공개 함수 | `@terracelab/trellis-react/charts`가 `smoothPath`(Sparkline, Catmull-Rom) · `buildWaterfall` · `buildHeatCells` · `heatLevel` · `bulletState` · `heatCellLevel` · `chartColor` · `SERIES`를 내보낸다 |
| 계산 선례 | contracts `_shared/format.ts`(서식) · `charts/fold.ts`(`foldSeries`). contracts 패키지는 루트 엔트리 하나다 |
| 알려진 버그 | PR-47: ComboChart `lower`에 음수가 섞이면(이익률 −38 ~ +31) LN10 precision limit exceeded로 화면이 깨진다(backlog 2026-11-22) |
| 쓰는 곳 | 블록 파일 수: TrendChart 10 · BarList 10 · ComboChart 6 · WaterfallChart 4 · Donut 2(`git grep -l -w <Name> -- blocks/src`). 그 밖에 미리보기(`apps/preview`), 소개 사이트 갤러리(`apps/site`), 테라스원(미리보기 조각) |
| 검사 도구 | `scripts/check-spec-parity.mjs`는 아직 없다(P1-01). 차트 DoD는 아래 명령으로 증명한다 |

## 1. 결정(D-162)

본문은 `decisions.md` D-162다. 이 트랙에서 지킬 것만 다시 적는다.

- 새 런타임 의존성은 넣지 않는다. 눈금이나 곡선을 직접 만들기 어렵다고 판단하면 d3-scale · d3-shape 도입을 README "사람에게 넘기기" 절차로 제안만 한다.
- 계산 코어는 contracts 패키지 `src/charts/geom/`에 둔다. DOM · React를 import하지 않는다. contracts 루트 export에 더해진다(공개 API 추가, minor).
- contract(props · 이벤트 · 공개 export)는 바꾸지 않는다. 0절의 공개 함수도 같은 이름 · 같은 결과로 내보낸다. 바꿔야 하면 넘긴다.
- 기준은 픽셀 동일이 아니라 spec.md와 `charts/README.md` 규칙 일치다.
- 바깥 차트 라이브러리는 구조와 패턴만 참고한다. 코드를 옮기지 않고 제품 이름을 저장소에 적지 않는다(주석 · 커밋 메시지 포함).

## 2. 관련 작업

| 작업 | 관계 |
|---|---|
| P1-19 차트 계열 정식화 | 스토리 · VRT · a11y DoD와 Glyph → Icon 교체는 P1-19에 남는다. 이 트랙은 구현을 바꾼다 |
| P3-14 번들 예산 | PH-09가 TrendChart 번들을 다시 재서 측정 줄에 적는다. 예산 숫자는 제안만 한다 |
| PR-47 컴포넌트 버그 다섯 | ComboChart lower 음수 눈금은 PH-08이 재현 시험과 함께 고친다. 나머지 넷은 PR-47에 남는다 |
| PE-08 TimelineChart · diverging | 자체 SVG 차트다. PH-01 · PH-02 코어와 PH-03 부품을 쓴다 |
| PG-45 지역 지도 | 경계 데이터 결정 대기. 시도 단위 값 비교는 PH-16 RegionTileMap(경계 데이터 없음)이 먼저 덮는다. 경계가 있는 지도는 PG-45에 남는다 |
| P3-01~08 네이티브 | 1.0 뒤(D-101). 코어를 같이 쓰고 그리기만 react-native-svg로 한다(backlog) |

## 3. 실행 순서

| 순번 | 작업 | 의존 | 누가 |
|---|---|---|---|
| 1 | PH-01 계산 코어 ① 스케일 · 눈금 · 라벨 솎기 | 없음 | 에이전트 |
| 2 | PH-02 계산 코어 ② 경로 · 스택 · 호 · 가까운 점 | PH-01 | 에이전트 |
| 3 | PH-03 웹 공용 부품 | PH-02 | 에이전트 |
| 4 | PH-04 Donut 이식 | PH-03 | 에이전트 → 사람(비교 시트가 있으면) |
| 5 | PH-05 BarList 이식 | PH-04 | 에이전트 → 사람(〃) |
| 6 | PH-06 WaterfallChart 이식 | PH-05 | 에이전트 → 사람(〃) |
| 7 | PH-07 TrendChart 이식 | PH-06 | 에이전트 → 사람(〃) |
| 8 | PH-08 ComboChart 이식 | PH-07 | 에이전트 → 사람(〃) |
| 9 | PH-09 Recharts 제거 마감 | PH-08 | 에이전트 → 사람(예산 숫자) |
| 10 | PH-10 ScatterChart | PH-09 | 에이전트 |
| 11 | PH-11 Histogram | PH-09 | 에이전트 |
| 12 | PH-12 MatrixHeatmap | PH-09 | 에이전트 |
| 13 | PH-13 CohortChart | PH-09 | 에이전트 |
| 14 | PH-14 Treemap | PH-09 | 에이전트 |
| 15 | PH-15 SankeyChart | PH-09 | 에이전트 |
| 16 | PH-16 RegionTileMap | PH-09 | 에이전트 |
| 17 | PH-17 마감: 선택 표 · 개수 · 동봉 문서 | PH-09 · PH-10~16 | 에이전트 |

비교 시트 승인을 기다리는 동안 다음 이식으로 넘어가도 된다. 승인은 이식 작업의 완료 조건이 아니다(4절).

## 4. 공통 규칙

- 시작할 때 `packages/contracts/src/charts/README.md`와 그 차트의 `spec.md`를 읽는다. 판단 기준은 이 두 문서다.
- 코어 함수는 DOM · React를 모른다. 글자 폭처럼 화면에서 재야 하는 값은 인자로 받는다.
- 색은 `chartColor(slot)`로 `var(--tl-color-chart-*)` 등 토큰 변수만 쓴다. CSS · style 속성에 px 글자를 쓰지 않는다. SVG 좌표는 계산한 숫자다.
- 클래스는 `tl-<kebab>` 루트와 `__` 요소(`tl-trend-chart__line`), 상태는 `data-*`다. `.recharts-*`를 새로 쓰지 않는다. 시험은 이 클래스와 data 속성으로 찾는다.
- 첫 그리기(PR-26)는 그대로 둔다. 선 · 면은 왼쪽에서 드러나고, 막대는 0선에서 자란다(가로 막대는 왼쪽에서). 띠는 왼쪽에서 드러나고 도넛은 12시에서 시계 방향으로 그린다(PR-82). 시간은 `--tl-duration-slower` × 2이고 움직임 줄이기면 0이다.
- 데이터가 바뀌어 다시 그릴 때는 기본으로 움직이지 않는다. 차트마다 `animateChanges`를 켜면 이전 값에서 새 값으로 옮긴다(D-172, PR-82). 규칙은 `charts/README.md`의 "움직임"이다.
- VRT가 달라지면 스냅샷을 갱신하지 않는다. `docs/plan/notes/chart-svg-2026-12/<Name>.md`에 전 · 후 그림(라이트 · 다크 × compact · comfortable, 그림은 같은 폴더 `<Name>/`)을 두고, 달라진 점마다 근거가 된 spec · README 규칙을 적는다. `vrt-update` 라벨은 붙이지 않는다(pipeline.md §3). 세션 끝에 비교 시트를 Artifact 페이지로 보여 준다.
- 공개 패키지를 바꾸면 changeset을 넣는다. 코어 · 새 차트 · 제거는 minor, 이식은 patch다.

**이식 완료 조건**(PH-04~08, `<Name>` = 그 차트)

1. `git grep -n recharts -- packages/react/src/<Name>` 결과 0줄
2. `pnpm --filter @terracelab/trellis-react test`의 contract parity 시험 통과(`charts.test.tsx`)
3. `pnpm storybook:build && (cd apps/storybook && node scripts/a11y.mjs --only components-<name 소문자>)` violation 0
4. `node blocks/scripts/check-blocks.mjs` 통과, `pnpm --filter @terracelab/demo build && pnpm --filter @terracelab/demo check` 통과
5. `(cd apps/storybook && node vrt/run.mjs -- --grep " <Name> ")` 통과. 다르면 4절 비교 시트가 있고 달라진 장마다 근거가 적혀 있다
6. `pnpm lint && pnpm typecheck && pnpm test` 통과

**새 차트 완료 조건**(PH-10~16)

1. README 컴포넌트 DoD 1~9. spec은 한 · 영(`spec.md` · `spec.en.md`), 예시(`<Name>.examples.tsx`)에 `ChartCard` + `table` 표 대체 예가 하나 이상 있다
2. contract에 `ariaLabel` 필수, 루트 `role="img"`. 색 props는 `ChartColor` 슬롯만 받는다(hex를 넘기면 타입 오류가 나는 시험)
3. 배치 계산은 `geom/`의 순수 함수이고 시험이 있다(빈 배열 · 값 1개 · 같은 값 · 음수 섞임 중 해당하는 것)
4. `packages/react/src/charts/index.ts`와 `packages/contracts/src/charts/index.ts`에서 내보낸다(동봉 문서의 차트 분류가 이 파일로 정해진다)
5. VRT 새 4장(라이트 · 다크 × compact · comfortable). 기존 스냅샷이 바뀌면 4절 비교 시트
6. 390 폭에서 넘치지 않는다(스토리 또는 데모 블록으로 확인). 새 semantic 토큰이 필요하면 이름과 값은 제안만 하고 사람 확인에 적는다
7. `pnpm lint && pnpm typecheck && pnpm test` 통과

## 5. 작업

### PH-01 계산 코어 ① 스케일 · 눈금 · 라벨 솎기
상태: ☑ 완료 2026-12-03 — `geom/scale.ts`(`linearScale` · `bandScale` · `pointScale` · `valueExtent` · `valueDomain`) · `geom/ticks.ts`(`niceTicks`: count · integer · extend) · `geom/labels.ts`(`thinLabels`), contracts 루트 export. 시험 46개(`chart-geom-scale.test.ts`), contracts 160 통과, DOM import 검사 0줄, `pnpm lint` · `typecheck` · `test` 통과. 눈금 간격에 2.5를 더했다(0 · 25 · 50 · 75 · 100 비율 축, react `ticksOf`와 같은 집합). 건수 축은 `integer`로 정수 간격만 고른다
의존: 없음
목표: 값을 좌표로 바꾸는 스케일과 보기 좋은 눈금을 DOM 없는 순수 함수로 만든다.
산출물: `packages/contracts/src/charts/geom/{scale,ticks,labels,index}.ts`, `charts/index.ts` export, `packages/contracts/test/chart-geom-scale.test.ts`, changeset(contracts minor).
작업:
1. 선형 스케일: 정의역 → 치역, 역변환, 0을 포함할지 고르는 옵션(막대는 0 포함, 선은 데이터 범위).
2. 밴드 스케일: 범주 → 시작 · 폭, 안쪽 · 바깥 여백 비율, 점 위치(밴드 가운데).
3. 보기 좋은 눈금: 1 · 2 · 2.5 · 5 × 10ⁿ 간격, 원하는 개수 근처(지금 ComboChart 4 · lower 2), 정의역을 눈금에 맞춰 넓히기. 부동소수 오차는 간격 자릿수로 반올림한다. 로그 계산이 음수 · 0 · 같은 값에서 깨지지 않는다(PR-47 원인 후보).
4. 라벨 솎기: 라벨 위치 · 폭(호출자가 잰 값) · 최소 간격을 받아 남길 인덱스를 돌려준다. 첫 · 끝 라벨을 먼저 남기고 같은 간격으로 고른다.
5. 시험 경우(함수마다 해당하는 것): 음수 · 양수 섞임(−38 ~ +31), 값이 모두 같음(0 포함), 빈 배열, 점 1개, 소수 비율(0.012 ~ 0.087), 억 단위(3억 ~ 18억, 눈금이 `formatCompactWon`으로 끊어지는 값), null · NaN 섞임.
완료 조건:
- `pnpm --filter @terracelab/trellis-contracts test` 통과, 위 경우마다 시험이 있다
- `git grep -n -E "from 'react|document\.|window\." -- packages/contracts/src/charts/geom` 결과 0줄
- `pnpm lint && pnpm typecheck && pnpm test` 통과
사람 확인: 없음

### PH-02 계산 코어 ② 경로 · 스택 · 호 · 가까운 점
상태: ☑ 완료 2026-12-03 — `geom/path.ts`(`linePath` · `areaPath` · `bandPath`, linear · step · smooth 단조 3차) · `geom/stack.ts`(`stackSeries`) · `geom/arc.ts`(`donutSlices` · `arcPath` · `arcPoint`) · `geom/nearest.ts`(`nearestIndex` · `nearestPoint`). 시험 28개(`chart-geom-shape.test.ts`, smooth는 곡선을 표본으로 찍어 이웃 범위 안인지 본다), contracts 188 통과, DOM import 검사 0줄, `pnpm lint` · `typecheck` · `test` 통과
의존: PH-01
목표: 선 · 영역 경로, 스택, 도넛 호, 포인터에서 가까운 점 찾기를 순수 함수로 만든다.
산출물: `geom/{path,stack,arc,nearest}.ts`, `packages/contracts/test/chart-geom-shape.test.ts`, changeset(contracts minor).
작업:
1. 선 · 영역 경로: `linear`, `step`(다음 점까지 수평 뒤 수직, 지금의 stepAfter), `smooth`(단조 3차. 점 사이에서 이웃 값 범위를 넘지 않는다. 지금 TrendChart · ComboChart의 monotone과 같은 성질). 값이 null이면 선을 끊는다. 영역은 기준선(0 또는 아래 경계)까지 닫는다. 신뢰 구간용 위 · 아래 두 줄 영역.
2. Sparkline `smoothPath`(Catmull-Rom)는 고치지 않는다. 코어 `smooth`와 다른 곡선이라는 것을 주석에 적는다.
3. 스택: 행마다 양수는 0에서 위로, 음수는 0에서 아래로 쌓는다. 계열 순서는 입력 순서다. 결과는 계열 × 행의 [아래, 위]와 행 합계(툴팁 합계 줄)다.
4. 호: 중심 · 안 반지름 · 바깥 반지름 · 시작각 · 끝각으로 도넛 조각 경로. 조각 사이 간격, 조각 1개(닫힌 고리), 값 0 조각(그리지 않음).
5. 가까운 점: x 위치 → 가장 가까운 행 인덱스(밴드 · 점 스케일), x · y → 가장 가까운 점(최대 거리 안에서만, 산점도용).
6. 시험 경우: PH-01 목록과 같다. 더해서 음수 · 양수가 섞인 스택 행, 모든 값 0, 조각 1개.
완료 조건:
- `pnpm --filter @terracelab/trellis-contracts test` 통과, 위 경우마다 시험이 있다
- PH-01의 DOM import 검사 0줄
- `pnpm lint && pnpm typecheck && pnpm test` 통과
사람 확인: 없음

### PH-03 웹 공용 부품
상태: ☑ 완료 2026-12-03 — `_internal/chart/`에 `useChartWidth.ts`(첫 폭 480, ResizeObserver, 폭 0 무시) · `frame.ts`(`plotBox` · `textWidth` · `visibleXLabels`) · `Axes.tsx`(`GridLines` · `GridColumns` · `YTicks` · `XTicks`) · `ChartTip.tsx`(`ChartTipContent` · `placeTip` · `ChartTip`) · `hover.tsx`(`useChartHover` · `HoverGuide`). 이벤트는 차트 `<svg>`가 받는다(막대 단추를 덮지 않게 투명 면 대신 SVG 자체). `charts.css`에 `tl-chart__*` 클래스와 마크 첫 그리기(`tl-chart__line` · `__area` · `__bar`). 부품 시험 10개(`chart-parts.test.tsx`), recharts grep 0줄, `pnpm lint` · `typecheck` · `test` 통과
의존: PH-02
목표: 이식할 차트 5개가 같이 쓸 축 · 격자 · 폭 측정 · 툴팁 · 호버 레이어를 `_internal/chart/`에 만든다.
산출물: `packages/react/src/_internal/chart/` 새 파일(축 · 격자 · `useChartWidth` · 툴팁 · 호버 레이어, 이름은 바꿔도 된다), `charts.css`의 새 클래스, `packages/react/test/chart-parts.test.tsx`.
작업:
1. 축 · 격자: 가로 격자선만(`chart.grid`), 축 글자 `chart.axis` + `type.caption` + 고정폭 숫자. y축 폭은 가장 긴 라벨에서 정한다. x 라벨은 PH-01 솎기로 줄여 390에서 겹치지 않는다.
2. 폭 측정: ResizeObserver로 부모 폭을 잰다. 서버 렌더와 첫 그리기는 지금처럼 폭 480이다. 높이는 `height`로 고정되어 있어 레이아웃이 뛰지 않는다.
3. 툴팁: 지금 `Tooltip.tsx`의 내용(제목 · 계열 줄 · 합계 줄)과 모양 · 접근성 속성을 옮긴다. hover와 터치에서 같은 내용이다. 위치는 포인터 옆이고 차트 상자를 넘으면 반대쪽으로 뒤집는다.
4. 호버 레이어: 투명한 면 하나가 포인터 이벤트를 받아 PH-02 가까운 점으로 행을 고른다. 마우스는 따라가고, 터치는 누른 행에 고정되며 바깥을 누르면 닫힌다. 가리킨 행에 세로 안내선(막대 차트는 옅은 열 면).
5. 옛 `Tooltip.tsx`(recharts 타입)는 남긴다. PH-09가 지운다.
완료 조건:
- 부품 시험 통과: 첫 렌더 폭 480, ResizeObserver 폭 변경 반영, 툴팁 내용이 mouse · touch에서 같음, 가장자리에서 뒤집기
- `git grep -n recharts -- packages/react/src/_internal/chart ':!packages/react/src/_internal/chart/Tooltip.tsx'` 결과 0줄
- `pnpm lint && pnpm typecheck && pnpm test` 통과
사람 확인: 없음

### PH-04 Donut 이식
상태: ☑ 완료 2026-12-03(비교 시트 2026-12-04 Patrick 승인, 스냅샷 갱신) — `donutSlices` · `arcPath`(간격 2, 안 · 바깥 같은 폭)와 `ChartTip` · `useChartHover`로 다시 그렸다. recharts grep 0줄, `charts.test.tsx` 통과(조각 · 툴팁 · 조각 1개 · 모든 값 0 시험 추가), a11y 위반 0, 블록 81 · 데모 83화면 검사 통과, `pnpm lint` · `typecheck` · `test` 통과. VRT 4장이 달라 비교 시트 `notes/chart-svg-2026-12/Donut.md`(간격이 spec대로 2로 일정, 모서리 둥글림 빠짐)
의존: PH-03
목표: Donut을 PH-02 호와 PH-03 부품으로 다시 그린다. contract는 그대로다.
산출물: `packages/react/src/Donut/Donut.tsx`(필요하면 `Donut.css`), 시험 갱신, 비교 시트(달라지면), changeset(react patch).
작업:
1. spec 규칙 확인: 조각 5개 이하 + 기타, 조각 사이 바탕색 간격(`border.width.2`), 가운데 `centerLabel` · `centerValue`, 옆 범례(값 · 비율, `legend`), 값 0 조각.
2. 그리기 · 툴팁 · 첫 그리기.
3. `.recharts-pie-sector`로 찾던 시험(`charts.test.tsx`)을 새 클래스로 바꾼다.
4. VRT를 비교하고, 다르면 비교 시트를 만든다.
완료 조건: 4절 이식 완료 조건 전부(`<Name>` = Donut)
사람 확인: 비교 시트가 있으면 승인 → `vrt-update`

### PH-05 BarList 이식
상태: ☑ 완료 2026-12-03(비교 시트 2026-12-04 Patrick 승인, 스냅샷 갱신) — 밴드 · 선형 스케일 · `niceTicks`와 PH-03 부품으로 다시 그렸다. 막대 경로는 `_internal/chart/bar.ts`(`barPath`, 끝 두 모서리만 4로 둥글림). recharts grep 0줄, `charts.test.tsx` · `pr30-overlays.test.tsx` 통과(onBarPress 단추 · Enter · Space 시험 포함), a11y 위반 0(스토리 4), 블록 81 · 데모 83화면 통과, `pnpm lint` · `typecheck` · `test` 통과. VRT 4장이 달라 비교 시트 `notes/chart-svg-2026-12/BarList.md`(눈금 60 간격 → 50 간격)
의존: PH-04
목표: BarList를 밴드 · 선형 스케일과 PH-03 부품으로 다시 그린다. contract는 그대로다.
산출물: `packages/react/src/BarList/BarList.tsx`, 시험 갱신, 비교 시트(달라지면), changeset(react patch).
작업:
1. `layout` 세로 · 가로, `max` 축 고정, `showValues` · `extremes` 값 글자, 가로 막대의 이름 칸 폭, 한 색(`color`).
2. `onBarPress`가 있으면 막대가 단추다(Tab · Enter · Space, 포커스 링 표시). 키보드 시험을 둔다.
3. `.recharts-bar-rectangle`로 찾던 시험을 새 클래스로 바꾼다. 가로 막대 첫 그리기는 왼쪽에서 자란다.
완료 조건: 4절 이식 완료 조건 전부(`<Name>` = BarList), 그리고 `onBarPress` 키보드 시험 통과
사람 확인: 비교 시트가 있으면 승인 → `vrt-update`

### PH-06 WaterfallChart 이식
상태: ☑ 완료 2026-12-03(비교 시트 2026-12-04 Patrick 승인, 스냅샷 갱신) — [아래, 위] 구간 막대 하나로 다시 그렸다(투명 받침 없음). `buildWaterfall`은 react에 그대로 두고 결과를 시험으로 고정했다. spec에 있던 연결 점선(`border.strong`)을 더했다. recharts grep 0줄, `charts.test.tsx` 통과(고정 · 색 · 음수 누계 0선 · 툴팁 시험), a11y 위반 0(스토리 2), 블록 81 · 데모 83화면 통과, `pnpm lint` · `typecheck` · `test` 통과. VRT 4장이 달라 비교 시트 `notes/chart-svg-2026-12/WaterfallChart.md`(연결선, 눈금 0 · 2.5억 · 5억, 축 글자 caption)
의존: PH-05
목표: WaterfallChart를 투명 받침 막대 없이 [아래, 위] 구간 막대로 다시 그린다. contract와 `buildWaterfall` 결과는 그대로다.
산출물: `packages/react/src/WaterfallChart/WaterfallChart.tsx`, 시험 갱신, 비교 시트(달라지면), changeset(react patch).
작업:
1. `buildWaterfall`이 지금 돌려주는 행을 시험으로 먼저 고정한다. 계산을 contracts로 옮기면 react에서 같은 이름으로 다시 내보낸다.
2. `polarity`: updown은 증가 `finance.income`(빨강) · 감소 `finance.expense`(파랑), neutral은 한 색. 시작 · 합계 막대, `reference` 기준선.
3. 음수 합계가 있는 단계에서 0선을 지나는 막대를 시험한다.
완료 조건: 4절 이식 완료 조건 전부(`<Name>` = WaterfallChart), 그리고 `buildWaterfall` 고정 시험 통과
사람 확인: 비교 시트가 있으면 승인 → `vrt-update`

### PH-07 TrendChart 이식
상태: ☑ 완료 2026-12-03(비교 시트 2026-12-04 Patrick 승인, 스냅샷 갱신) — 점 스케일 · `linePath` · `areaPath` · `bandPath`와 PH-03 부품으로 다시 그렸다(빈 값은 건너뛰고 잇는다, 영역은 0 또는 가까운 끝까지). `niceTicks`에 `mantissas`를 더하고 react `tickSteps`로 `formatCompactWon` 축은 2.5 간격을 뺐다(WaterfallChart도, 비교 시트 갱신). recharts grep 0줄, `charts.test.tsx` · `dashboard-pg39.test.tsx` 통과(forecast 툴팁 · band · endLabel · step · yDomain 시험 추가), a11y 위반 0(스토리 4), 블록 81 · 데모 83화면 통과, `pnpm lint` · `typecheck` · `test` 통과. VRT 8장(회사 색 4장 포함)이 달라 비교 시트 `notes/chart-svg-2026-12/TrendChart.md`(눈금 7.5 · 8 · 8.5 · 9억)
의존: PH-06
목표: TrendChart를 PH-02 경로와 PH-03 부품으로 다시 그린다(forecast · band · endLabel 포함). contract는 그대로다.
산출물: `packages/react/src/TrendChart/TrendChart.tsx`, 시험 갱신, 비교 시트(달라지면), changeset(react patch).
작업:
1. 계열(선 · 영역, 비교 계열 점선 + `compare`), `curve` smooth · linear · step, `showDots`, `yDomain`(auto 포함), `unit` · `xFormat` · `yFormat`.
2. `endLabel`: 끝점 값 글자(글자 색은 `fg.*`).
3. `band`: 기준 구간 음영과 라벨.
4. `forecast`: `from`번째 행부터 같은 계열 색 점선, `lower` ~ `upper` 신뢰 구간 옅은 면(불투명도 0.14), 예측 시작 세로 점선 하나와 "예측" 라벨.
5. `.recharts-line-curve` · `.recharts-area-*` · `.recharts-reference-line`으로 찾던 시험(`charts.test.tsx` · `dashboard-pg39.test.tsx`)을 새 클래스로 바꾼다.
완료 조건: 4절 이식 완료 조건 전부(`<Name>` = TrendChart), 그리고 forecast · band · endLabel 시험 통과
사람 확인: 비교 시트가 있으면 승인 → `vrt-update`

### PH-08 ComboChart 이식
상태: ☑ 완료 2026-12-03(비교 시트 2026-12-04 Patrick 승인, 스냅샷 갱신) — 밴드 · 점 스케일 · `stackSeries` · `linePath`와 PH-03 부품으로 다시 그렸다. 위 · 아래 차트는 같은 칸 눈금 · 같은 축 폭이고 툴팁 하나에 위 · 아래 값을 함께 보인다. 쌓기는 맨 위 · 맨 아래 조각만 둥글다. PR-47 재현 시험(lower −38 ~ +31, 눈금 −50 · 0 · 50) 통과. 테라스원 검사는 `.tl-combo-chart svg`를 센다. recharts grep 0줄, `charts.test.tsx` · `dashboard-pg39.test.tsx` 통과, a11y 위반 0(스토리 4), 블록 81 · 데모 83화면 · 테라스원 검사 통과, `pnpm lint` · `typecheck` · `test` 통과. 데모 검사에서 현장 보드(`mes/shop-floor/board`)가 axe `scrollable-region-focusable`에 걸렸다. 전에는 Recharts 툴팁 상자(tabindex −1)가 스크롤 영역의 포커스 대상이 되어 가려졌던 것이라, 작업지시 번호를 작업지시 화면 링크로 바꿔 키보드로 닿게 했다. 차트 SVG는 CSS 폭 100%로 두어 잰 폭이 부모 칸 최소 폭이 되지 않게 했다. VRT 4장이 달라 비교 시트 `notes/chart-svg-2026-12/ComboChart.md`(눈금 0 · 5 · 10 · 15 · 20억)
의존: PH-07
목표: ComboChart를 PH-02 스택과 PH-03 부품으로 다시 그리고(stacked · lower · foldSeries) PR-47의 lower 음수 눈금 오류를 없앤다. contract는 그대로다.
산출물: `packages/react/src/ComboChart/ComboChart.tsx`, 시험 갱신, `apps/one/scripts/check.mjs`, 비교 시트(달라지면), changeset(react patch).
작업:
1. 막대 + 선, `stacked`(양수 위 · 음수 아래, 툴팁 합계 줄), 계열 5개 초과는 `foldSeries`("기타" `compare`를 다섯째 옆에), 표 대체에는 접힌 계열까지.
2. `lower`: 다른 단위의 아래 보조 차트. 위 차트와 x 위치가 같고 눈금 2개.
3. PR-47 재현 시험: `lower`에 이익률 −38 ~ +31을 넣어 오류 없이 그려지고 눈금이 0을 지난다.
4. `.recharts-*`로 찾던 시험(`charts.test.tsx` · `dashboard-pg39.test.tsx` · `pr30-overlays.test.tsx`)을 새 클래스로 바꾼다.
5. 테라스원 검사가 home-sales 칸의 `.recharts-wrapper`를 센다. 이 이식 뒤에는 0이 되므로 차트 루트 클래스로 바꾼다.
6. backlog의 ComboChart lower 줄 상태를 `완료(PH-08)`로 고친다.
완료 조건: 4절 이식 완료 조건 전부(`<Name>` = ComboChart), 그리고
- PR-47 재현 시험 통과
- `pnpm --filter @terracelab/one build && pnpm --filter @terracelab/one check` 통과
사람 확인: 비교 시트가 있으면 승인 → `vrt-update`

### PH-09 Recharts 제거 마감
상태: ☑ 완료 2026-12-03(번들 예산 숫자는 사람) — `recharts`를 react 의존성에서 빼고 lockfile에서 딸린 패키지 35개가 빠졌다. 옛 `_internal/chart/Tooltip.tsx`, `charts.css`의 `.recharts-*` 셀렉터, stylelint의 `recharts-` 클래스 패턴을 지웠다. storybook의 react-is 19.3.1 고정은 빼고 전체 VRT를 돌려 확인했다(이식한 차트 5종과 ChartCard Basic 28장만 다르고 나머지 통과). ChartCard Basic은 안에 TrendChart가 있어 달라진 것이라 비교 시트 `notes/chart-svg-2026-12/ChartCard.md`를 더했다. 문서(설치 가이드 한 · 영, components.md §11, `charts/README.md`, Sparkline spec 한 · 영, 미리보기 글)를 고쳤다. 번들은 `scripts/measure-bundle.mjs`로 재고 P3-14에 적었다: TrendChart만 132.2KB → 26.7KB, Button만 66.4KB, DataGrid만 106.7KB. grep 두 개 0줄, 테라스원 · 미리보기 · 블록 81 · 데모 83화면 검사 통과, `pnpm build` · `lint` · `typecheck` · `test` 통과
의존: PH-08
목표: `recharts`와 딸린 패키지를 저장소에서 빼고, 번들을 다시 재고, Recharts를 적은 문서를 고친다.
산출물: `packages/react/package.json` · `pnpm-lock.yaml`, `charts.css` · `stylelint.config.js`, 시험 · 검사 스크립트, 문서, P3-14 측정 줄, changeset(react minor).
작업:
1. `packages/react/package.json`에서 `recharts`를 지우고 `pnpm install`로 lockfile을 고친다.
2. 옛 `_internal/chart/Tooltip.tsx`를 지운다(쓰는 곳이 없어야 한다).
3. `charts.css`의 `.recharts-*` 셀렉터와 `stylelint.config.js`의 `recharts-` 클래스 패턴을 지운다.
4. 시험 · 검사: `packages/react/test/*`에 남은 `.recharts-`, `test/setup.ts` 주석(ResizeObserver 목은 PH-03 폭 측정이 쓰므로 남긴다), `apps/one/scripts/check.mjs`를 확인한다.
5. `apps/storybook/README.md`의 react-is 19.3.1 고정: recharts peer가 사라진 뒤에도 필요한지 시험으로 확인하고, 필요 없으면 devDependency와 그 줄을 지운다.
6. 문서: `charts/README.md` 플랫폼 · 반응형 절(ResponsiveContainer), components.md §11의 래퍼 표기와 Recharts 줄, 설치 가이드 한 · 영(`docs/guides/install.md` · `docs/guides/en/install.md`), Sparkline spec 한 · 영의 "(Recharts 없음)", 미리보기 charts 절 글, `packages/react/src/charts/index.ts` 머리 주석.
7. 번들: D-105와 같은 방법으로 잰다. 진입 파일에 `import { TrendChart } from '@terracelab/trellis-react/charts'` 하나, vite 8 lib 모드, react · react-dom · react/jsx-runtime 외부화, gzip -9, KB = 1024바이트. Button만 · DataGrid만도 같은 방법으로 다시 잰다. 숫자와 재는 명령을 P3-14 측정 줄에 적고, 차트 엔트리 예산 숫자는 P3-14에 제안으로 적는다.
완료 조건:
- `git grep -n -i -E "recharts|@reduxjs/toolkit|victory-vendor" -- packages apps blocks templates scripts stylelint.config.js pnpm-lock.yaml ':!**/CHANGELOG.md'` 결과 0줄
- `git grep -n -i recharts -- docs/spec docs/guides` 결과 0줄
- `pnpm --filter @terracelab/one build && pnpm --filter @terracelab/one check` 통과
- `pnpm --filter @terracelab/preview build && pnpm --filter @terracelab/preview check` 통과
- `node blocks/scripts/check-blocks.mjs`, `pnpm --filter @terracelab/demo build && pnpm --filter @terracelab/demo check` 통과
- P3-14 측정 줄에 2026-12 숫자 셋(TrendChart만 · Button만 · DataGrid만)과 재는 명령이 있다
- `pnpm build && pnpm lint && pnpm typecheck && pnpm test` 통과
사람 확인: 차트 엔트리 번들 예산 숫자(P3-14)

### PH-10 ScatterChart
상태: ☑ 완료 2026-12-03(점 크기 토큰 제안은 사람) — contract · spec 한 · 영 · 구현 · CSS · 예시 2(StoreSales: ChartCard + 표 · 권역 묶음 · 평균선, Sized: 점 크기). 코어에 `geom/size.ts`(`sizeScale` 넓이 비례 반지름 · `valueMean`)와 시험 8개(`chart-geom-extra.test.ts`). react 시험 10개(`chart-scatter.test.tsx`: parity · 0 없는 축 · 넓이 비례 · 묶음 색 · 점 1개 · 같은 좌표 점 4개 · 평균선 · 툴팁 줄 · hex 타입 오류). VRT 새 4장(`ScatterChart/store-sales-*`), a11y 위반 0(스토리 2), 1024 · 390 넘침 0, `pnpm lint` · `typecheck` · `test` 통과. 공용 CSS에 `tl-chart__axis-title`(두 축이 측정값인 차트의 축 이름)과 `tl-chart-fade`를 더했다. 점 반지름은 기존 size 토큰에 맞는 것이 없어 상수(4, 크기 필드면 3 ~ 16)로 두었다. 제안: `size.chart.point` 4 · `size.chart.point-min` 3 · `size.chart.point-max` 16(사람 확인)
의존: PH-09
목표: "두 값이 같이 움직이나?"에 답하는 점 차트를 더한다. 예: 매장별 매출 × 객단가.
산출물: `packages/contracts/src/ScatterChart/`(contract · spec 한 · 영), `packages/react/src/ScatterChart/`(구현 · CSS · 예시), 코어 보강(넓이 비례 크기 스케일), VRT 4장, changeset(minor). PH-11~16의 "contract · spec · 구현 · 예시"는 이와 같은 파일 구성이다.
작업:
1. spec: x · y 필드, 크기 필드(선택, 점 넓이가 값에 비례), 이름 필드(툴팁 · 표), 묶음 필드(선택, 묶음 → `ChartColor` 슬롯 상수 맵, 5개 + compare). 축은 데이터 범위에 맞춘 눈금이고 0을 꼭 넣지 않는다. 평균 · 기준선(선택).
2. 점 반지름의 최소 · 최대는 기존 size 토큰에서 고른다. 없으면 토큰을 제안한다.
3. 툴팁은 PH-02의 x · y 가까운 점. 겹친 점은 바탕색 테두리로 구별한다.
4. 표 대체 열: 이름 · x · y · 크기.
완료 조건: 4절 새 차트 완료 조건 전부(`<Name>` = ScatterChart), 그리고 점 1개 · 같은 좌표 점 여럿 시험
사람 확인: 새 토큰을 제안했으면 그 값

### PH-11 Histogram
상태: ☑ 완료 2026-12-03 — contract · spec 한 · 영 · 구현 · 예시 2(WorkHours: ChartCard + 표 · 5시간 구간 · 주 52시간 기준선, OrderAmounts: 행 배열 + 필드 · 만 단위 경계). 코어 `geom/bins.ts`(`binValues` · `binLabel`)와 시험 7개(빈 배열, 모두 같은 값 → 구간 1개, 닫힘 규칙, 보기 좋은 간격, 음수 섞임, 소수 0.1 × 3 오차, 비율 합). react 시험 9개(`chart-histogram.test.tsx`). 정수 값이면 구간 라벨이 "40 ~ 44시간"이고 마지막 구간은 끝을 그대로 적는다. VRT 새 4장(`Histogram/work-hours-*`), a11y 위반 0(스토리 2), 1024 · 390 넘침 0, `pnpm lint` · `typecheck` · `test` 통과
의존: PH-09
목표: "값이 어디에 몰려 있나?"에 답하는 구간 막대(한 색)를 더한다. 예: 근무시간 · 주문 금액 분포.
산출물: `Histogram` contract · spec · 구현 · 예시, 코어 보강(구간 나누기), VRT 4장, changeset(minor).
작업:
1. 코어: 구간 나누기. 경계는 PH-01 눈금 간격을 쓰고 개수 · 폭을 지정할 수 있다. 구간은 왼쪽 닫힘이고 마지막 구간만 양쪽 닫힘이다.
2. spec: 값 배열(또는 행 + 필드), 구간 개수 · 폭, 한 색(`color`, 기본 `series-1`), 기준선(선택, 예: 주 52시간), 구간 라벨 서식("40 ~ 44시간").
3. 툴팁 · 표 대체: 구간 · 개수 · 비율.
완료 조건: 4절 새 차트 완료 조건 전부(`<Name>` = Histogram), 그리고 구간 나누기 시험(빈 배열, 모두 같은 값 → 구간 1개, 음수 섞임, 소수)
사람 확인: 없음

### PH-12 MatrixHeatmap
상태: ☑ 완료 2026-12-03 — contract · spec 한 · 영 · 구현 · CSS · 예시 2(OrderHours: ChartCard + 표 · 요일 × 시간대 · 값 글자 · 빈 칸, Branches: 지점 × 월 · `max` 고정). 단계는 `geom/heat.ts`(`heatStep` · `matrixMax`, CalendarHeatmap · HeatCell과 같은 선형 5등분 올림)이고 시험 4개(5등분, 모두 같은 값 → 5단계, 빈 칸 · 0 · 음수 → 0단계, 고정 max 넘침). react 시험 6개(`chart-matrix-heatmap.test.tsx`: 모든 값이 같음 · 빈 칸 섞임 · 툴팁 "없음" · 좁은 칸). 390은 가로 스크롤 대신 칸을 줄이고 값 글자를 감추고 열 라벨을 솎는다(spec 밀도 절). 칸 격자에 호버를 붙이려고 `_internal/chart/hover.tsx` 이벤트 타입을 `Element`로 넓혔다. VRT 새 4장(`MatrixHeatmap/order-hours-*`), a11y 위반 0(스토리 2), 1024 · 390 넘침 0, `pnpm lint` · `typecheck` · `test` 통과
의존: PH-09
목표: "언제 · 어디에 몰리나?"에 답하는 행 × 열 칸 차트(한 색 5단계)를 더한다. 예: 요일 × 시간대 주문.
산출물: `MatrixHeatmap` contract · spec · 구현 · 예시, VRT 4장, changeset(minor).
작업:
1. spec: 행 라벨 · 열 라벨 · 값(없는 칸은 null). 색은 `chart.heat` 1~5, 글자는 1~3 `fg.primary` · 4~5 `fg.inverse`(`chart.heatInk`). 단계 나누기는 CalendarHeatmap `heatLevel` · HeatCell `heatCellLevel`과 같은 규칙에서 고른다. 빈 칸은 `chart.track`.
2. 5단계 범례(적음 ~ 많음), 칸 안 값 글자(선택), 툴팁(행 · 열 · 값).
3. 390 폭: 칸을 줄이거나 가로 스크롤. spec에 하나를 적는다.
완료 조건: 4절 새 차트 완료 조건 전부(`<Name>` = MatrixHeatmap), 그리고 모든 값이 같음 · 빈 칸 섞임 시험
사람 확인: 없음

### PH-13 CohortChart
상태: ☑ 완료 2026-12-03 — contract · spec 한 · 영 · 구현 · CSS · 예시 2(Reorder: ChartCard + 표 · 가중 평균 줄, Hires: 분기 재직률). 코어 `geom/cohort.ts`(`cohortStep` 고정 비율 구간 · `cohortAverage` 가중 평균 · `cohortPeriods` · `cohortRemaining`)와 시험 5개(기수 1개 · 기간 1개 · 크기 0 기수 · 빈 목록 포함). react 시험 6개(`chart-cohort.test.tsx`). VRT 새 4장(`CohortChart/reorder-*`), a11y 위반 0(스토리 2), 1024 · 390 넘침 0. 처음에는 `manifest.json 308955B > 307200`으로 react build와 docs 시험이 실패했고, D-163(2026-12-03, 한도 340 KB) 뒤 `pnpm turbo run lint typecheck test --continue` 53개 작업이 통과했다(react 시험 915개 · contracts 232개)
의존: PH-09
목표: "시작 시기별로 얼마나 남나?"에 답하는 유지율 표(한 색 진하기)를 더한다. 예: 재주문율 · 입사 기수별 재직률.
산출물: `CohortChart` contract · spec · 구현 · 예시, VRT 4장, changeset(minor).
작업:
1. spec: 기수마다 라벨 · 크기(시작 인원 · 고객 수) · 기간별 값(비율, 아직 오지 않은 기간은 null). 기간 이름("개월" · "분기"). 비율 서식은 `formatPercent`.
2. 칸 색은 `chart.heat` 1~5(비율 구간 고정, spec에 적는다). 아직 오지 않은 기간은 비워 계단 모양이 된다. 크기 열은 색 없이 숫자.
3. 가중 평균 줄(선택), 툴팁(기수 · 기간 · 비율 · 남은 수).
완료 조건: 4절 새 차트 완료 조건 전부(`<Name>` = CohortChart), 그리고 기수 1개 · 기간 1개 · 크기 0 기수 시험
사람 확인: 없음

### PH-14 Treemap
상태: ☑ 완료 2026-12-03(글자 토큰 제안은 사람) — contract · spec 한 · 영 · 구현 · CSS · 예시 2(CostAccounts: ChartCard + 표 · 범례 · 0원 계정은 표에만, Categories: 한 색). 코어 `geom/treemap.ts`(`squarify` 입력 순서 유지 · `treemapLayout` 묶음 → 항목)와 시험 6개(항목 1개 · 값이 크게 차이 나는 항목 · 0 · 음수 · NaN 섞임 · 같은 값 넷 정사각형 · 두 단계 포함 관계). react 시험 8개(`chart-treemap.test.tsx`). VRT 새 4장(`Treemap/cost-accounts-*`), a11y 위반 0(스토리 2 · 검사 4), 1024 · 390 넘침 0(라이트 · 다크). 칸 글자 대비: 지금 토큰으로 4.5:1을 모든 슬롯에서 맞추는 글자 토큰이 없다. 밝은 글자 슬롯(series-1 · 3 · income · expense · success · danger)은 `fg.inverse`, 진한 글자 슬롯(series-2 · 4 · 5 · compare · warning)은 두 테마 모두 진한 `status.warning.on`을 빌렸다. 라이트 series-3 위 흰 글자는 4.35:1로 모자란다. D-163(2026-12-03, manifest 한도 340 KB) 뒤 `pnpm turbo run lint typecheck test --continue` 53개 작업 통과(react 시험 915개 · contracts 232개, `docs.test.ts` · `docs-examples.test.ts` 포함, manifest 314,320B)
넘김: 차트 글자 토큰 제안 `color.chart.ink.series.1~5` · `color.chart.ink.compare`. 라이트 1 `base.white`(4.50) · 2 `neutral.900`(5.08) · 3 `neutral.950`(4.63) · 4 `neutral.900`(5.76) · 5 `neutral.900`(5.92) · compare `neutral.900`(6.99), 다크 모두 `neutral.900`(5.08 ~ 8.69). 색각 친화 · 고대비 팔레트에도 같은 이름으로 값을 둔다. 승인되면 `Treemap.css`의 `--tl-treemap-ink` 두 줄만 바꾼다
의존: PH-09
목표: "항목이 많은 전체의 구성은?"에 답하는 넓이 칸 차트를 더한다. 항목이 6개 이상일 때 쓰고, 5개 이하는 Donut · SegmentedBar다. 예: 비용 계정 · 품목군 매출.
산출물: `Treemap` contract · spec · 구현 · 예시, 코어 보강(칸 배치), VRT 4장, changeset(minor).
작업:
1. 코어: 칸 배치. 칸 가로세로비가 1에 가깝게 놓고, 입력 순서(큰 값부터)를 지킨다. 두 단계(묶음 → 항목)를 받는다.
2. 색: 묶음마다 `ChartColor` 슬롯(5개 + 기타 `compare`), 묶음이 없으면 한 색. 칸 사이 바탕색 간격(`border.width.2`).
3. 칸 글자: 칸이 충분히 크면 이름 + 값, 작으면 툴팁 · 표에만. 계열 색 위 글자 대비 4.5:1을 확인하고, 맞는 글자 토큰이 없으면 semantic 토큰을 제안한다.
4. 0 · 음수 항목은 칸에서 빼고 표 대체에만 둔다.
완료 조건: 4절 새 차트 완료 조건 전부(`<Name>` = Treemap), 그리고 배치 시험(항목 1개, 값이 크게 차이 나는 항목, 0 · 음수 섞임)
사람 확인: 새 토큰을 제안했으면 그 값

### PH-15 SankeyChart
상태: ☑ 완료 2026-12-03 — contract · spec 한 · 영 · 구현 · CSS · 예시 2(CashFlow: ChartCard + 표 · 범례, 입금 income · 출금 expense · 계좌 compare, StockFlow: 한 색 · 값 0 흐름). 코어 `geom/sankey.ts`(`sankeyLayout` 열 = 가장 긴 경로 · 높이 = max(유입, 유출) · 같은 열 입력 순서, `sankeyCycle`, `sankeyBandPath` 두 곡선으로 닫은 면)와 시험 6개(노드 2개 · 한 노드에서 여러 갈래 · 값 0 흐름 · 순환 오류 · 가장 긴 경로 · 흐름 없음). react 시험 8개(`chart-sankey.test.tsx`, 순환이면 개발 오류 · 그리지 않음 포함). VRT 새 4장(`SankeyChart/cash-flow-*`), a11y 위반 0(스토리 2 · 검사 4), 1024 · 390 넘침 0(라이트 · 다크). 390 정책(spec 밀도 절): 가로 스크롤은 쓰지 않는다(`role="img"` 안에 초점 가는 스크롤 영역을 두지 않는다). 열 사이가 96보다 좁으면 끝 열 라벨은 이름만, 가운데 열 라벨은 들어갈 때만 쓰고 나머지는 툴팁 · 표로 본다. D-163(2026-12-03, manifest 한도 340 KB) 뒤 `pnpm turbo run lint typecheck test --continue` 53개 작업 통과(react 시험 915개 · contracts 232개, `docs.test.ts` · `docs-examples.test.ts` 포함, manifest 314,320B)
의존: PH-09
목표: "어디서 어디로 얼마나 흐르나?"에 답하는 띠 차트를 더한다. 예: 자금 · 재고 흐름.
산출물: `SankeyChart` contract · spec · 구현 · 예시, 코어 보강(노드 열 배치 · 띠 경로), VRT 4장, changeset(minor).
작업:
1. 코어: 노드를 열로 나누고(앞에서부터 단계 순서), 노드 높이는 들어오는 흐름과 나가는 흐름 중 큰 값이다. 같은 열 안 순서는 입력 순서다. 띠는 두 곡선으로 닫은 면이다. 순환이 있는 입력은 개발 오류로 알린다.
2. 색: 노드는 `ChartColor` 슬롯(돈의 흐름이면 수입 `income` 빨강 · 지출 `expense` 파랑 관습을 지킨다), 띠는 출발 노드 색의 옅은 면(TrendChart 신뢰 구간과 같은 불투명도).
3. 가리키면 그 노드 · 띠만 진하게 두고 나머지는 흐리게 한다. 노드 옆 이름 + 값.
4. 390 폭: 열이 3개를 넘으면 어떻게 할지(가로 스크롤 · 표만) spec에 적는다.
5. 표 대체 열: 출발 · 도착 · 값.
완료 조건: 4절 새 차트 완료 조건 전부(`<Name>` = SankeyChart), 그리고 배치 시험(노드 2개, 한 노드에서 여러 갈래, 값 0 흐름, 순환 입력 오류)
사람 확인: 없음

### PH-16 RegionTileMap
상태: ☑ 완료 2026-12-03(시도 코드 12 확인은 사람) — contract · spec 한 · 영 · 구현 · CSS · 예시 2(SalesByRegion: ChartCard + 표 · 코드 순서, Stores: 값 없는 시도 빈 칸 · 이름만). 시도 표 `charts/sido.ts`(`SIDO_TILES` 16곳 · `SIDO_GRID` 4열 × 6행 · `SIDO_BASE_DATE` 2026-07-01)와 시험 5개(시도 수 16 · 코드 중복 0 · 칸 겹침 0 · 통합 · 개칭 반영 · 서울 · 인천 · 경기 이웃). 구현하는 날(2026-12-03) 다시 확인한 결과 2026-07-01 전남광주통합특별시가 출범해 광주광역시 29 · 전라남도 46이 없어졌다(행정안전부 2026.7.1. 시행 변경내역). 대전 · 충남, 대구 · 경북 통합법은 2026-02 국회 법사위에서 보류됐다. react 시험 8개(`chart-region-tile-map.test.tsx`). 색 props가 없는 한 색 차트라 hex 타입 시험은 해당 없다. VRT 새 4장(`RegionTileMap/sales-by-region-*`), a11y 위반 0(스토리 2 · 검사 4), 1024 · 390 넘침 0(라이트 · 다크). D-163(2026-12-03, manifest 한도 340 KB) 뒤 `pnpm turbo run lint typecheck test --continue` 53개 작업 통과(react 시험 915개 · contracts 232개, `docs.test.ts` · `docs-examples.test.ts` 포함, manifest 314,320B)
넘김: 전남광주통합특별시 시도 코드 12는 정부24 기관 정보의 지역 코드(1200000000)로 확인했다. 행정안전부 주소 코드 파일(2026.7.1. 기준)로 한 번 더 맞춰 주세요
의존: PH-09
목표: "지역마다 얼마나?"에 답하는 시도 타일 격자(한 색 5단계, 경계 데이터 없음)를 더한다. 예: 시도별 매출 · 가맹점 수.
산출물: `RegionTileMap` contract · spec · 구현 · 예시, 시도 타일 표(contracts, 코드 · 짧은 이름 · 이름 · 행 · 열), VRT 4장, changeset(minor).
작업:
1. 시도 타일 표: 시도마다 행정표준코드 시도 2자리, 짧은 이름(서울 · 경기 …), 이름, 격자 행 · 열. 배치는 이웃 관계를 지키게 직접 정하고(서울 · 인천 · 경기 인접, 제주는 아래) 근거를 spec에 적는다.
2. 행정구역 기준일을 spec과 표 파일 머리에 적는다. 구현하는 날 기준으로 시도 목록 · 이름 · 코드를 다시 확인한다(시도 통합 · 이름 변경이 있으면 표를 고치고 기준일을 바꾼다).
3. 칸: 짧은 이름 + 값(선택), 색 `chart.heat` 1~5와 글자 `chart.heatInk` 규칙, 값 없음은 `chart.track`. 5단계 범례, 툴팁(이름 · 값).
4. 표 대체 열: 시도 · 값. 시도 순서는 코드 순서다.
완료 조건: 4절 새 차트 완료 조건 전부(`<Name>` = RegionTileMap), 그리고 시도 표 시험(코드 중복 0, 칸 겹침 0, 시도 수가 기준일의 수와 같음)
사람 확인: 없음

### PH-17 마감: 선택 표 · 개수 · 동봉 문서
상태: ☑ 완료 2026-12-03 — 선택 표 새 7줄(components.md §11 · 가이드 charts 한 · 영, Treemap 줄에 6개 이상 · 5개 이하는 Donut · SegmentedBar), `charts/README.md` 첫 줄 22종, 개수 표기 128종(기본 106 · 차트 22: overview 한 · 영 · react README · charts 가이드 · components.md · react `charts/index.ts`), 대시보드 가이드 한 · 영(일곱 가지 표에 MatrixHeatmap · RegionTileMap · Treemap), 스킬 3곳(trellis SKILL.md 차트 줄 · trellis-npm `dashboard.md` 표 7줄 · shared `do-dont.md` 4줄), contracts `charts/index.ts` 머리 주석. 확인: `git grep` 옛 개수는 figma.md(제외 대상)와 무관한 줄만 남았다(모듈 타일 15종 · 업종 확장 15종 · react CHANGELOG 지난 기록 두 줄). `pnpm build:docs`는 검증 오류가 `manifest.json 314320B > 307200` 하나뿐이고, 써진 manifest의 차트 수는 22(전체 128)다. `node scripts/check-forbidden.mjs` 통과(추적 파일 2,962개 · 0곳). D-163(한도 340 KB) 뒤 `pnpm build:docs` 오류 0(manifest 314,320B · 차트 22 · 전체 128), `pnpm turbo run lint typecheck test --continue` 53개 작업 통과(react 시험 915개 · contracts 232개)
의존: PH-09, PH-10 ~ PH-16
목표: 차트 22종 기준으로 선택 표 · 개수 표기 · 동봉 문서를 맞춘다.
산출물: components.md §11, `docs/guides/charts.md` · `docs/guides/en/charts.md`, 개수 표기가 있는 문서, `charts/index.ts` 두 곳, 동봉 문서, changeset(minor).
작업:
1. 선택 표(components.md §11 · 가이드 한 · 영)에 새 질문 7줄을 넣는다. Treemap 줄에 "6개 이상, 5개 이하는 Donut · SegmentedBar"를 적는다. `charts/README.md` 첫 줄 목록도 22종으로.
2. 개수 표기: `git grep -n -E "15종|15 charts|15 chart|121종|121 (web|React|components)|106종과 차트"`에 걸린 곳 전부(지금은 `docs/guides/overview.md` 한 · 영, 가이드 charts 한 · 영, `packages/react/README.md`, components.md §11, `charts/README.md`, react `charts/index.ts` 머리 주석). 사이트 · 미리보기 숫자는 manifest에서 센다. `docs/guides/figma.md`의 "차트 15세트"는 Figma 세트 수라 세트를 만들 때 고친다(backlog).
3. 차트를 고르는 다른 문서: 대시보드 가이드 한 · 영(`docs/guides/dashboards.md`), 스킬(`packages/skill/skills/trellis/SKILL.md` 차트 줄, `trellis-npm/references/dashboard.md`, `shared/references/do-dont.md`)에 새 차트가 필요한 줄을 더한다.
4. `charts/index.ts` 두 곳(react · contracts)의 머리 주석 · 순서 · 타입 export를 정리한다. 새 차트 export 자체는 PH-10~16이 넣었다.
5. `pnpm build:docs`로 동봉 문서(manifest · llms.txt · 컴포넌트 md)를 다시 만든다.
완료 조건:
- 2번 `git grep` 결과에 옛 개수가 0줄(figma.md 제외)
- `pnpm build:docs` 뒤 manifest의 차트 수가 22: `node -e "const m=require('./packages/react/dist/docs/manifest.json'); console.log(m.components.filter(c=>c.category==='chart').length)"`
- `node scripts/check-forbidden.mjs` 통과
- `pnpm lint && pnpm typecheck && pnpm test` 통과
사람 확인: 없음

## GH 체크리스트

**자동**
- [x] 저장소에 `recharts` · `@reduxjs/toolkit` · `victory-vendor` 0(PH-09)
- [x] 계산 코어가 DOM · React를 import하지 않는다(PH-01 · PH-02)
- [x] 이식 5종 contract parity · a11y 0 · 블록 · 데모 검사 통과(PH-04~08)
- [x] PR-47 ComboChart lower 재현 시험 통과(PH-08)
- [x] TrendChart 번들 재측정이 P3-14에 있다(PH-09)
- [x] 새 차트 7종 컴포넌트 DoD(PH-10~16)
- [x] manifest 차트 22종, 옛 개수 표기 0(PH-17)

**사람(Patrick)**
- [x] 이식 차트의 비교 시트 승인과 스냅샷 갱신(2026-12-04 Patrick 승인. BarList · ChartCard · ComboChart · Donut · TrendChart · WaterfallChart 28장, 새 스냅샷은 시트의 "후" 그림과 픽셀이 같다. PR이 없는 main 작업이라 라벨 대신 커밋 본문에 승인을 적었다)
- [ ] 차트 엔트리 번들 예산 숫자
- [ ] 새 semantic 토큰 값(제안이 있으면)

## 시작 프롬프트(Opus용)

```
Trellis 레포다. CLAUDE.md, docs/plan/README.md, docs/plan/11-charts-own-svg.md를 읽어.
11번 문서 3절 "실행 순서"에서 의존이 끝난 가장 위 작업 하나를 실행해. 4절 공통 규칙을 따라.
끝나면 완료 조건을 명령 실행 결과로 증명하고 상태 줄을 고친 뒤 커밋해. 토큰 값은 바꾸지 말고 제안만 해. VRT 스냅샷은 갱신하지 말고 비교 시트를 남겨.
```
