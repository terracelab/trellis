# Histogram
## 용도
한 값이 어디에 몰려 있는지 볼 때 쓴다(직원 근무시간, 주문 금액 분포). 값을 구간으로 나눠 구간마다 몇 개인지 막대로 보인다. 범주 비교는 BarList, 두 값의 관계는 ScatterChart, 시간에 따른 변화는 TrendChart를 쓴다.
## 해부(Anatomy)
root(`role="img"`) · grid(`chart.grid` 가로선만) · y-axis(개수 눈금, 정수만) · x-axis(구간 경계 눈금, 아래 오른쪽에 축 이름 "근무시간(시간)") · bar(한 색 `series-1` 또는 `color`, 이웃 막대 사이 2 바탕색 간격, 위 끝만 둥글다) · reference(선택, `chart.axis` 세로 점선 + 라벨 "주 52시간") · tooltip(구간 라벨 · 개수 · 비율).
## Props
contract 표. data는 값 배열이거나 행 배열이다(행이면 `field`로 값 필드를 고른다). 구간은 `binValues`(contracts)가 나누고 라벨은 `binLabel`이 만든다. 표 대체를 만들 때도 같은 두 함수를 쓴다.
## Variants
구간 수(`bins`) 또는 구간 폭(`binWidth`) × 기준선 유무 × x축 이름 유무(`label`).
## States
default · hover(가리킨 구간 바탕 `bg.sunken` + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).
## 동작
구간은 왼쪽 닫힘 [시작, 끝)이고 마지막 구간만 양쪽 닫힘이다. 경계는 보기 좋은 눈금 간격(1 · 2 · 2.5 · 5 × 10ⁿ, 서식이 `formatCompactWon`이면 2.5를 뺀다)이고, `binWidth`를 주면 그 폭의 배수다. 값이 모두 정수이고 폭도 정수면 구간 라벨은 "40 ~ 44시간"(끝 − 1)이고, 마지막 구간은 끝을 그대로 적는다. 값이 모두 같으면 구간 하나를 가운데 막대 하나로 그린다. 빈 배열이면 막대가 없다(빈 상태는 ChartCard `empty`). 숫자가 아닌 값은 세지 않는다. 기준선이 구간 범위 밖이면 그리지 않는다. 툴팁은 구간 라벨 · 개수(`countUnit`) · 비율(소수 1자리)이다.

`animateChanges`(기본 false)면 값이 바뀔 때 이전 값에서 새 값으로 옮긴다(D-172). 시간은 `duration.slower`, 곡선은 `easing.standard`다. 움직임 줄이기(기기 설정 · TrellisProvider `motion="reduce"`)면 바로 새 값을 그린다. 시작값이 같은 구간끼리 건수를 옮긴다. 구간 경계가 바뀌면 새 구간은 0에서 자란다. 경계를 맞추려면 `binWidth`를 준다. y 끝도 함께 옮긴다. 옮기는 것은 그림뿐이다. 축 눈금 · 툴팁 · ariaLabel은 처음부터 새 값이고 숫자를 세어 올리지 않는다. 구간 자리는 바로 새 자리다.
## 접근성
`charts/README.md`. root는 `role="img"` + ariaLabel("지난주 직원 48명의 근무시간 분포. 45 ~ 49시간이 가장 많고 52시간을 넘은 사람은 5명")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체 열은 구간 · 개수 · 비율이다. 막대 색은 한 색이라 범례가 없다(제목이 이름).
## 밀도
높이는 호출자가 정한다(기본 240). 폭 390에서는 x 경계 글자를 솎는다(첫 · 끝은 남긴다).
## 플랫폼 차이
네이티브는 같은 props로 `react-native-svg` 막대를 그린다(Phase 3). 툴팁은 막대를 눌러 고정 표시한다.

네이티브는 차트 구현(P1-19) 때 animateChanges에 같은 보간 함수(contracts `charts/geom`의 tween)를 쓴다.
## 금지 사항
구간마다 다른 색(한 측정값이다, 리뷰) · 막대 사이 간격 없애기 · 값 글자 모두 달기(리뷰) · 구간을 화면 코드에서 직접 나누기(`binValues`를 쓴다, 리뷰) · 표 대체 없음(리뷰).
## 스토리
WorkHours(근무시간 5시간 구간, 주 52시간 기준선, 표) · OrderAmounts(행 배열 · 값 필드, 만 단위 경계) · AnimateChanges.
## 참고
트랙 H PH-11(D-162). dataviz 스킬: 분포는 한 색 막대, 구간 경계는 보기 좋은 간격.
