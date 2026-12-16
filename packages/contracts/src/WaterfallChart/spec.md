# WaterfallChart
## 용도
시작값에서 더하고 빼서 끝값에 이르는 과정(예산 → 집행 → 잔액, 기본가 → 할인 → 견적가). 단순 비교는 BarList.
## 해부(Anatomy)
root · axis · bars(start/total `series-1`, delta는 polarity: updown이면 증가 `income`(빨강) · 감소 `expense`(파랑), neutral이면 모두 `series-1` 옅게) · connectors(`border.strong` 점선) · captions(`fg.tertiary`) · reference line(`chart.axis` 점선 + 라벨) · tooltip.
## Props
| 이름 | 타입 | 기본값 | 필수 | 설명 |
|---|---|---|---|---|
| steps | WaterfallStep[] | — | ✓ | 단계 |
| unit | string | — | | 단위 |
| height | number | 220 | | 높이 |
| format | (v: number) => string | formatAmount | | 서식 |
| polarity | 'updown' \| 'neutral' | 'updown' | | 증감 색 |
| reference | { value; label } | — | | 기준선 |
| animateChanges | boolean | false | | 값이 바뀌면 이전 값에서 새 값으로 옮긴다(움직임 줄이기면 바로) |
| ariaLabel | string | — | ✓ | 한 문장 설명 |
## Variants
polarity 2 × reference 유무.
## States
default · hover(툴팁: 단계 · 값 · 누계).
## 동작
누계는 컴포넌트가 계산한다(start → delta 누적 → total은 누계로 그림). total 값이 누계와 다르면 개발 모드 경고.

caption: 막대 아래 둘째 줄이다. 하나라도 칸 폭보다 길면(좁은 폭에 단계가 많을 때) caption 줄을 통째로 그리지 않고 툴팁 제목 뒤에 "인건비 · 44%"처럼 적는다(PR-68). 일부만 빼면 어느 막대의 것인지 헷갈린다. 표 대체(`ChartCard.table`)에는 그대로 둔다.

`animateChanges`(기본 false)면 값이 바뀔 때 이전 값에서 새 값으로 옮긴다(D-172). 시간은 `duration.slower`, 곡선은 `easing.standard`다. 움직임 줄이기(기기 설정 · TrellisProvider `motion="reduce"`)면 바로 새 값을 그린다. 같은 이름의 단계 값을 옮기고 누계 · 막대 · 연결선을 그 값으로 다시 계산한다. y 끝도 함께 옮긴다. 옮기는 것은 그림뿐이다. 축 눈금 · 툴팁 · ariaLabel은 처음부터 새 값이고 숫자를 세어 올리지 않는다. 기준선은 축과 같이 바로 새 자리다.
## 접근성
`charts/README.md`. 색만으로 증감을 알리지 않도록 툴팁·표에 부호(+/−).
## 밀도
단계 라벨 2~4자, 6단계를 넘으면 가로 스크롤 대신 묶기 권장.
## 플랫폼 차이
네이티브는 차트 구현(P1-19) 때 animateChanges에 같은 보간 함수(contracts `charts/geom`의 tween)를 쓴다.
## 금지 사항
서양식 반전(증가 초록·감소 빨강) → 리뷰(금융 색 고정).
## 스토리
Default(updown) · Neutral(가격 구성) · WithReference · Density · Narrow(좁은 폭 caption) · AnimateChanges.
## 참고
—
