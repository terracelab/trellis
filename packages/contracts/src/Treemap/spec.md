# Treemap
## 용도
항목이 많은 전체의 구성을 볼 때 쓴다(비용 계정, 품목군 매출). 칸 넓이가 값에 비례한다. 항목이 6개 이상일 때 쓰고, 5개 이하는 Donut · SegmentedBar, 순위 비교는 BarList를 쓴다.
## 해부(Anatomy)
root(`role="img"`) · cell(계열 색 면, 끝 radius 4, 이웃 칸 사이 바탕색 간격 `border.width.2`) · cell text(선택, 칸 왼쪽 위 이름 `type.caption` 600 + 아래 줄 값) · active(가리킨 칸 안쪽 테두리 2 `fg.primary`) · tooltip.
## Props
contract 표. `data`는 `{ label, value, group? }[]`이고 큰 값부터 넘긴다. `groupColors`는 묶음 이름 → `ChartColor` 슬롯 상수 맵이고 맵에 없는 묶음은 `compare`(개발 모드 경고)다. `groupColors`가 없으면 묶음이 있어도 모든 칸이 `color` 한 색이다.
## Variants
묶음 유무(`group` + `groupColors`) × 칸 글자 유무(칸 크기로 정해진다).
## States
default · hover(칸 안쪽 테두리 + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).
## 동작
배치는 두 단계다(`treemapLayout`). 묶음 합으로 묶음 칸을 놓고, 그 안에 항목 칸을 놓는다. 묶음은 처음 나온 순서, 항목은 입력 순서대로 왼쪽 위부터 채우고 칸 가로세로비가 1에 가깝게 줄을 나눈다(`squarify`). 정렬은 하지 않는다. 0 · 음수 · 숫자가 아닌 값은 칸이 없고 합에서 빠진다(표 대체에는 남는다). 칸 글자는 이름과 값이 모두 들어가는 칸에만 쓴다(가로 글자 폭 + 여백 8 × 2, 세로 두 줄 32 + 여백 6 × 2). 작은 칸은 툴팁 · 표로 본다. 툴팁은 묶음이 있으면 제목 = 칸 이름, 줄 = 묶음 · 값, 비율(전체 합 대비)이고 묶음이 없으면 줄 = 칸 이름 · 값, 비율이다. 묶음이 5개를 넘으면 호출자가 "기타"(`compare`)로 접는다.
## 글자 색
계열 색 위 글자는 4.5:1이어야 한다. 지금 토큰으로는 슬롯마다 맞는 글자 토큰이 다르다. `series-1` · `series-3` · `income` · `expense` · `success` · `danger`는 `fg.inverse`(라이트 흰색 · 다크 진한 회색), `series-2` · `series-4` · `series-5` · `compare` · `warning`은 두 테마 모두 진한 `status.warning.on`을 빌린다. 라이트 `series-3` 위 흰 글자는 4.35:1로 모자란다. 차트 글자 토큰(`color.chart.ink.*`)을 제안해 두었다(트랙 H PH-14, 사람 확인). 토큰이 생기면 CSS 한 곳만 바꾼다.
## 접근성
`charts/README.md`. root는 `role="img"` + ariaLabel("10월 비용 7억 780만 원의 계정별 구성. 재료비가 63%로 가장 크다")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체 열은 이름 · (묶음) · 값이고 칸이 없는 0 · 음수 항목도 넣는다. 묶음이 2개 이상이면 ChartCard `legend`를 둔다.
## 밀도
높이는 호출자가 정한다(기본 240). 폭은 부모를 채우고, 폭 390에서는 칸이 작아져 글자가 있는 칸이 줄어든다. 칸 크기는 밀도와 상관없다.
## 플랫폼 차이
네이티브는 같은 props로 `react-native-svg` 사각형을 그린다(Phase 3). 툴팁은 칸을 눌러 고정 표시한다.
## 금지 사항
5개 이하 구성(Donut · SegmentedBar, 리뷰) · 시간 변화(TrendChart, 리뷰) · 순위대로 다시 칠하기(리뷰) · 칸마다 다른 색(색은 묶음, 리뷰) · 계층 3단 이상(리뷰) · 표 대체 없음(리뷰).
## 스토리
CostAccounts(10월 비용 계정 13개, 분류 묶음 색 · 범례 · 표, 0원 계정은 표에만) · Categories(품목군 매출 8개, 한 색).
## 참고
트랙 H PH-14(D-162). 칸 배치는 squarified 방식(가로세로비가 1에 가깝게)이다.
