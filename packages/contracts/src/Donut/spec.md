# Donut
## 용도
전체에서 각각의 비중(≤ 5조각). 조각이 많거나 글자가 길면 SegmentedBar 또는 BarList horizontal.
## 해부(Anatomy)
root · ring(두께 = 반지름의 28%, 조각 사이 2px `bg.surface` 간격, 색 `Slice.color` 또는 순서대로 `series-n`) · center(label `type.caption` fg.secondary, value `type.amount` fg.primary) · legend(옆, 라벨 · 값 · 비율) · tooltip.
## Props
| 이름 | 타입 | 기본값 | 필수 | 설명 |
|---|---|---|---|---|
| data | Slice[] | — | ✓ | 조각 |
| unit | string | — | | 단위 |
| height | number | 200 | | 높이 |
| centerLabel | string | — | | 가운데 라벨 |
| centerValue | string | — | | 가운데 값 |
| legend | boolean | true | | 범례 |
| format | (v: number) => string | formatAmount | | 서식 |
| animateChanges | boolean | false | | 값이 바뀌면 이전 값에서 새 값으로 옮긴다(움직임 줄이기면 바로) |
| ariaLabel | string | — | ✓ | 한 문장 설명 |
## Variants
legend 유무, center 유무.
## States
default · hover(조각 살짝 확장 없음 — 툴팁만).
## 동작
조각이 5개를 넘으면 개발 모드 경고(호출자가 "기타"로 접는다). 0 값 조각은 그리지 않고 범례에만.

첫 그리기는 12시에서 시계 방향으로 그린다(PR-82). 조각 위 가림막 고리의 선 길이를 늘리는 방식이고, 끝나면 가림막이 온 고리라서 모양이 그대로다. 다른 차트와 같이 `duration.slower` × 2, `easing.enter`이고 움직임 줄이기면 0이다. animateChanges와 상관없이 언제나 켜져 있다.

`animateChanges`(기본 false)면 값이 바뀔 때 이전 값에서 새 값으로 옮긴다(D-172). 시간은 `duration.slower`, 곡선은 `easing.standard`다. 움직임 줄이기(기기 설정 · TrellisProvider `motion="reduce"`)면 바로 새 값을 그린다. 같은 이름의 조각 각도를 옮긴다. 새 조각은 0에서 열리고, 없어진 조각은 제자리에서 닫힌다. 툴팁은 새 값의 조각 자리로 찾는다. 옮기는 것은 조각뿐이다. 가운데 글자 · 범례 · 툴팁은 처음부터 새 값이고 숫자를 세어 올리지 않는다.
## 접근성
`charts/README.md`. 범례의 비율은 소수 1자리.
## 밀도
390에서는 범례를 아래로.
## 플랫폼 차이
네이티브는 차트 구현(P1-19) 때 animateChanges에 같은 보간 함수(contracts `charts/geom`의 tween)를 쓴다.
## 금지 사항
파이(구멍 없음)·3D·조각 > 5 → 리뷰.
## 스토리
Default · NoLegend · WithCenter · Density · AnimateChanges · FirstDraw.
## 참고
—
