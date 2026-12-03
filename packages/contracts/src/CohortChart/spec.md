# CohortChart
## 용도
시작 시기가 같은 묶음(기수)이 시간이 지나며 얼마나 남는지 볼 때 쓴다(첫 주문 월별 재주문율, 입사 기수별 재직률). 기수가 행, 지난 기간이 열이고 칸은 유지율을 한 색 진하기로 칠한다. 한 값의 시간 변화는 TrendChart, 요일 × 시간대처럼 순서 없는 두 범주는 MatrixHeatmap, 단계별 전환은 FunnelChart를 쓴다.
## 해부(Anatomy)
root(`role="img"`) · grid(기수 열 · 크기 열 + 기간 칸, 칸 사이 `border.width.2`) · head(열 머리 `chart.axis` + `type.caption`: "첫 주문 월" · "거래처(곳)" · "1개월" …, 좁으면 기간 머리를 k칸마다 하나) · label(기수 라벨 `fg.primary`) · size(시작 크기, 색 없는 숫자, 오른쪽 정렬 tabular) · cell(높이 `space.24`, `radius.xs`, `chart.heat` 1~5, 글자 1~3단계 `fg.primary` · 4~5단계 `chart.heatInk`) · future(아직 오지 않은 기간, 빈 칸이라 계단 모양) · average(선택, 맨 아래 "가중 평균" 줄, 굵게, 위로 `space.4` 띄움) · tooltip(기수 · 기간 · 유지율 · 남은 수).
## Props
contract 표. 기수(Cohort)는 `{ label, size, values }`이고 values는 기간별 유지율(%, 0 ~ 100)이다. 아직 오지 않은 기간은 null이거나 배열 끝에서 뺀다. 열 머리는 `firstPeriod + i` + `periodUnit`("1개월")이다. 가중 평균은 `cohortAverage`(contracts)가 계산하고, 표 대체도 같은 함수를 쓴다.
## Variants
가중 평균 줄 유무(`average`) × 첫 기간 번호(`firstPeriod`, 시작 시점 100%를 넣으면 0).
## States
default · hover(가리킨 칸 테두리 2 `fg.primary` + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).
## 동작
칸 색 단계는 비율 구간으로 고정이다(`cohortStep`): 80% 이상 5 · 60 이상 4 · 40 이상 3 · 20 이상 2 · 0 초과 1 · 0은 `chart.track`. 기수 · 기간이 달라도 같은 비율은 같은 색이다. 가중 평균은 기간마다 그 기간 값이 있는 기수만 크기로 가중한다(크기 0 기수는 빠진다). 칸 글자는 비율(`formatPercent`, 소수 1자리)이고 가장 긴 글자가 칸에 들어갈 때만 보인다. 툴팁은 "2026-07 · 3개월" 제목에 유지율과 남은 수(크기 × 비율, 반올림, `sizeUnit`)다. 가중 평균 줄의 툴팁에는 남은 수가 없다.
## 접근성
`charts/README.md`. root는 `role="img"` + ariaLabel("5월부터 10월까지 첫 주문한 새 거래처의 재주문율. 1개월 뒤 약 69%, 6개월 뒤 41%")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체 열은 기수 · 크기 · 기간들이고 아직 오지 않은 기간은 "–"다. 4~5단계 위 글자는 `chart.heatInk`로 4.5:1을 지킨다.
## 밀도
칸 높이는 `space.24`로 밀도와 상관없다. 390 폭에서는 칸을 줄인다(가로 스크롤하지 않는다). 칸이 좁아지면 칸 글자를 감추고 기간 머리를 솎는다. 값은 툴팁과 표로 본다.
## 플랫폼 차이
네이티브는 같은 props로 칸을 그린다(Phase 3). 툴팁은 칸을 눌러 고정 표시한다.
## 금지 사항
기수마다 다른 색(한 측정값이다, 리뷰) · 데이터마다 단계 구간 바꾸기(비율 구간은 고정이다) · 덜 끝난 기간을 값으로 넣기(null로 비우고 부제에 "집계 중", 리뷰) · 표 대체 없음(리뷰).
## 스토리
Reorder(첫 주문 월별 재주문율, 가중 평균 줄, 표) · Hires(입사 기수별 분기 재직률).
## 참고
트랙 H PH-13(D-162). dataviz 스킬: 유지율은 한 색 진하기, 계단 모양 빈 칸.
