# ScatterChart
## 용도
두 값이 같이 움직이는지 볼 때 쓴다(매장별 매출 × 객단가, 거래처별 주문 건수 × 반품률). 점 하나가 항목 하나다. 시간에 따른 변화는 TrendChart, 한 값의 범주 비교는 BarList, 한 값의 분포는 Histogram을 쓴다.
## 해부(Anatomy)
root(`role="img"`) · grid(`chart.grid` 가로선만) · y-axis(눈금 `chart.axis` + `type.caption`, 위 왼쪽에 축 이름 "객단가(원)") · x-axis(눈금, 아래 오른쪽에 축 이름 "매출(원)") · reference(선택, x · y마다 하나, `chart.axis` 점선 + 라벨 "평균 17,000") · point(원, 색 = 묶음 슬롯 또는 `color`, 테두리 1 `bg.surface`) · active(가리킨 점 바깥 고리 2 `fg.primary`) · tooltip.
## Props
contract 표. `x` · `y`는 `{ key, label, unit?, format?, reference?, referenceLabel? }`, `size`는 `{ key, label, unit?, format? }`, `group`은 `{ key, label, colors }`다. `colors`는 묶음 값 → `ChartColor` 슬롯 상수 맵이고 맵에 없는 값은 `compare`(개발 모드 경고)다.
## Variants
크기 유무(`size`) × 묶음 유무(`group`) × 기준선 유무(x · y `reference`).
## States
default · hover(가장 가까운 점에 고리 + 툴팁). focus · active · disabled · loading · error는 해당 없음(ChartCard가 맡는다).
## 동작
축은 데이터 범위에 맞춘 눈금이고 0을 꼭 넣지 않는다(기준선 값은 범위에 들인다). 눈금 수는 x 5 · y 4 근처다. 점 반지름은 크기 필드가 없으면 4, 있으면 넓이가 값에 비례하는 3 ~ 16이다(`sizeScale`, 0 · 음수 · 빈 값은 3). 큰 점을 먼저 그려 작은 점이 위에 남는다. 겹친 점은 바탕색 테두리로 구별한다. 툴팁은 포인터에서 24 안의 가장 가까운 점이고(`nearestPoint`), 같은 x · y 값의 점이 여럿이면 제목에 이름을 함께 적는다(넷부터 "강남점, 판교점 외 2개"). 툴팁 줄은 묶음 · x · y · 크기 순이다. x · y가 숫자가 아닌 행은 그리지 않는다. 묶음이 5개를 넘으면 호출자가 "기타"(`compare`)로 접는다.
## 접근성
`charts/README.md`. root는 `role="img"` + ariaLabel("10월 매장 12곳의 매출과 객단가. 매출이 큰 매장일수록 객단가도 높다")이고 숫자 확인은 ChartCard "표로 보기"가 맡는다. 표 대체 열은 이름 · (묶음) · x · y · (크기)다. 묶음이 2개 이상이면 ChartCard `legend`를 둔다.
## 밀도
높이는 호출자가 정한다(기본 240). 폭 390에서는 x 눈금 글자를 솎는다(첫 · 끝은 남긴다). 점 크기는 밀도와 상관없다.
## 플랫폼 차이
네이티브는 같은 props로 `react-native-svg` 원을 그린다(Phase 3). 툴팁은 점을 눌러 고정 표시한다.
## 금지 사항
이중 축(리뷰) · 점마다 값 글자(리뷰) · 색으로 크기를 나타내기(크기는 `size`, 리뷰) · 선으로 점 잇기(순서가 없는 점이다, 리뷰) · 표 대체 없음(리뷰).
## 스토리
StoreSales(매장 매출 × 객단가, 권역 묶음 · 평균선 · 표) · Sized(거래처 주문 × 반품률, 점 크기 = 매출).
## 참고
트랙 H PH-10(D-162). dataviz 스킬: 크기는 넓이로, 색은 범주에 고정.
