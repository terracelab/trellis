# WaterfallChart 전 · 후 비교(PH-06, D-162)

스토리 `Components/WaterfallChart` Budget. 전 = 지금 스냅샷(Recharts, 투명 받침 막대 + 보이는 막대를 쌓음), 후 = 자체 SVG([아래, 위] 구간 막대 하나). 차이는 장마다 10,995 ~ 11,191픽셀(전체의 3 ~ 4%)이다. 단계마다 막대가 차지하는 값 구간 · 색은 같다.

| | 전 | 후 |
|---|---|---|
| 라이트 · compact | ![](WaterfallChart/before-light-compact.png) | ![](WaterfallChart/after-light-compact.png) |
| 라이트 · comfortable | ![](WaterfallChart/before-light-comfortable.png) | ![](WaterfallChart/after-light-comfortable.png) |
| 다크 · compact | ![](WaterfallChart/before-dark-compact.png) | ![](WaterfallChart/after-dark-compact.png) |
| 다크 · comfortable | ![](WaterfallChart/before-dark-comfortable.png) | ![](WaterfallChart/after-dark-comfortable.png) |

## 달라진 점과 근거

| 달라진 점 | 근거 |
|---|---|
| 단계 사이에 연결 점선이 생겼다(앞 막대의 누계 높이에서 다음 막대까지) | WaterfallChart spec 해부 "connectors(`border.strong` 점선)". 전에는 spec에 있는데 그리지 않았다 |
| 값 축이 0 · 2억 · 4억(위 끝 4.2억, 눈금 없는 맨 윗줄)에서 0 · 2억 · 4억 · 6억으로 바뀌었다. 축 끝이 눈금과 맞는다 | PH-01 눈금 규칙(범위를 눈금에 맞춰 넓힘). 글자 서식 `formatCompactWon`은 억 아래 한 자리까지라 2.5 간격을 빼고 1 · 2 · 5 × 10ⁿ에서 고른다(PH-07에서 더한 `tickSteps`) |
| 단계 이름 · 캡션 글자가 조금 작아졌다(전에는 캡션 크기가 걸리지 않은 기본 글자였다) | charts/README 형식 "축 글자 `chart.axis` + `type.caption`". 캡션 색은 spec대로 `fg.tertiary` |
| 기준선 점선이 조금 진하다(같은 `chart.axis` 색, 전에는 반 픽셀에 걸려 흐렸다) | spec 해부 "reference line(`chart.axis` 점선 + 라벨)" |

증가 빨강(`finance.income`) · 감소 파랑(`finance.expense`), 시작 · 합계 `series-1`, 막대 폭(범주의 70%, 최대 40), 툴팁(단계 · 증감 부호 · 누계)은 같다. 음수 누계를 지나는 막대는 전에는 받침 쌓기 때문에 어긋났고 이제 [아래, 위] 구간 그대로 그린다(시험 `charts.test.tsx` "음수 누계").
