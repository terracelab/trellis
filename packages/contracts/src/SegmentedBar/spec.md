# SegmentedBar
## 용도
부분-전체의 기본형(한 줄 막대). 순위 트랙(나머지는 `chart.track`)은 thin.
## 해부(Anatomy)
root · track(`chart.track`, radius `radius.full`) · segments(`Slice.color` 또는 `series-n`, 사이 2px 바탕 간격, `title`로 라벨·값·비율) · legend(아래, 라벨 · 값 · 비율). 조각 안에는 글자를 넣지 않는다 — 계열 색 위 12px 글자는 4.5:1을 보장할 수 없다(green.500 위 4.2). 값·비율은 범례와 툴팁(title)이 맡는다.
## Props
| 이름 | 타입 | 기본값 | 필수 | 설명 |
|---|---|---|---|---|
| data | Slice[] | — | ✓ | 부분 |
| unit | string | — | | 단위 |
| size | 'tall' \| 'thin' | 'tall' | | 두께(tall 32 · thin 8) |
| legend | boolean | true | | 범례 |
| format | (v: number) => string | formatAmount | | 서식 |
| animateChanges | boolean | false | | 값이 바뀌면 이전 값에서 새 값으로 옮긴다(움직임 줄이기면 바로) |
| ariaLabel | string | — | ✓ | 한 문장 설명 |
## Variants
size 2.
## States
default · hover(조각 툴팁).
## 동작
합이 0이면 트랙만 그리고 "데이터 없음" 글자.

첫 그리기는 띠가 왼쪽에서 드러난다(PR-82). 다른 차트와 같이 `duration.slower` × 2, `easing.enter`이고 움직임 줄이기면 0이다. animateChanges와 상관없이 언제나 켜져 있다. 끝나면 잘라 내기를 남기지 않는다.

`animateChanges`(기본 false)면 값이 바뀔 때 이전 값에서 새 값으로 옮긴다(D-172). 시간은 `duration.slower`, 곡선은 `easing.standard`다. 움직임 줄이기(기기 설정 · TrellisProvider `motion="reduce"`)면 바로 새 값을 그린다. 같은 이름의 칸 너비를 옮긴다. 새 칸은 0에서 넓어지고, 없어진 칸은 제자리에서 0으로 줄어든다. 옮기는 것은 칸 너비뿐이다. 범례 · 칸 설명(title) · ariaLabel은 처음부터 새 값이고 숫자를 세어 올리지 않는다.
## 접근성
`charts/README.md`. 각 조각은 `title`로 라벨·값.
## 밀도
tall 높이 `size.control-md`(32), thin 8.
## 플랫폼 차이
네이티브는 차트 구현(P1-19) 때 animateChanges에 같은 보간 함수(contracts `charts/geom`의 tween)를 쓴다.
## 금지 사항
조각 ≥ 7 → 리뷰.
## 스토리
Default · Thin · NoLegend · Density · AnimateChanges · FirstDraw.
## 참고
—
