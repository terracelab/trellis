# MatrixHeatmap
## 용도
언제 · 어디에 몰리는지 볼 때 쓴다(요일 × 시간대 주문, 지점 × 월 결품). 행 × 열 칸을 한 색 진하기 5단계로 칠한다. 날짜 하나하나의 달력은 CalendarHeatmap, 표 안 한 칸은 HeatCell, 시작 시기별 유지율은 CohortChart를 쓴다.
## 해부(Anatomy)
root(`role="img"`) · grid(첫 열 = 행 라벨, 칸 사이 `border.width.2`) · column label(`chart.axis` + `type.caption`, 좁으면 k칸마다 하나) · row label(`chart.axis` + `type.caption`) · cell(높이 `space.24`, `radius.xs`, `chart.heat` 1~5, 빈 칸 · 0은 `chart.track`, 값 글자 1~3단계 `fg.primary` · 4~5단계 `chart.heatInk`) · legend(아래 오른쪽 "적음 ▢▢▢▢▢ 많음", 칸 `space.12`) · tooltip(행 · 열 · 값).
## Props
contract 표. `values[행][열]`이고 없는 칸은 null이다. `max`를 주면 그 값이 5단계 끝이다(기간을 바꿔도 색 기준이 같다).
## Variants
값 글자 유무(`showValues`) × 범례 유무(`legend`).
## States
default · hover(가리킨 칸 테두리 2 `fg.primary` + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).
## 동작
단계는 CalendarHeatmap `heatLevel` · HeatCell `heatCellLevel`과 같은 규칙이다(`heatStep`): 최댓값을 다섯으로 나눈 선형 구간을 올림하고, 0보다 큰 값은 적어도 1단계, 최댓값은 5단계다. 0 · 음수 · null은 0단계(`chart.track`)다. 모든 값이 같으면(0보다 크면) 모두 5단계다. 값 글자는 `showValues`이고 가장 긴 값 글자가 칸에 들어갈 때만 보인다. 툴팁 제목은 "화 · 12시", 줄은 값(단위)이고 null 칸은 "없음"이다.
## 접근성
`charts/README.md`. root는 `role="img"` + ariaLabel("지난 4주 요일 · 시간대별 평균 주문. 평일 12시와 18시에 가장 많고 일요일이 가장 적다")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체는 같은 모양(행 = 행 라벨, 열 = 열 라벨)이고 빈 칸은 "–"다. 4~5단계 위 글자는 `chart.heatInk`로 4.5:1을 지킨다.
## 밀도
칸 높이는 `space.24`로 밀도와 상관없다. 390 폭에서는 칸을 줄인다(가로 스크롤하지 않는다). 칸이 좁아지면 값 글자를 감추고 열 라벨을 k칸마다 하나만 적는다. 오른쪽 끝에서 넘칠 라벨은 감춘다. 값은 툴팁과 표로 본다.
## 플랫폼 차이
네이티브는 같은 props로 칸을 그린다(Phase 3). 툴팁은 칸을 눌러 고정 표시한다.
## 금지 사항
여러 색 팔레트(한 측정값이다, 리뷰) · 행 · 열 순서를 값 크기로 다시 정렬하기(요일 · 시간 순서를 지킨다, 리뷰) · 표 대체 없음(리뷰).
## 스토리
OrderHours(요일 × 시간대 주문, 값 글자, 빈 칸, 표) · Branches(지점 × 월 결품, `max` 고정, 값 글자 없음).
## 참고
트랙 H PH-12(D-162). CalendarHeatmap · HeatCell과 같은 `chart.heat` 단계.
