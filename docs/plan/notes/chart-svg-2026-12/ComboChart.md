# ComboChart 전 · 후 비교(PH-08, D-162)

스토리 `Components/ComboChart` Basic(막대 + 비교 점선). 전 = 지금 스냅샷(Recharts), 후 = 자체 SVG. 차이는 장마다 11,539 ~ 11,709픽셀(전체의 4%)이다. 막대 자리 · 폭, 점선이 막대 가운데를 지나는 것, x 라벨은 같다.

| | 전 | 후 |
|---|---|---|
| 라이트 · compact | ![](ComboChart/before-light-compact.png) | ![](ComboChart/after-light-compact.png) |
| 라이트 · comfortable | ![](ComboChart/before-light-comfortable.png) | ![](ComboChart/after-light-comfortable.png) |
| 다크 · compact | ![](ComboChart/before-dark-compact.png) | ![](ComboChart/after-dark-compact.png) |
| 다크 · comfortable | ![](ComboChart/before-dark-comfortable.png) | ![](ComboChart/after-dark-comfortable.png) |

## 달라진 점과 근거

| 달라진 점 | 근거 |
|---|---|
| y 눈금이 0 · 5.5억 · 11억 · 17억(1 · 2 · 5 간격 밖)에서 0 · 5억 · 10억 · 15억 · 20억으로 바뀌었다. 축 끝이 눈금과 맞는다 | PH-01 눈금 규칙. 서식이 `formatCompactWon`이라 1 · 2 · 5 × 10ⁿ에서 고른다(PH-07 `tickSteps`) |
| 범위가 넓어져 막대 · 선이 조금 낮다 | 위와 같다 |

쌓은 막대는 맨 위 조각만 끝이 둥글고(음수 쌓기는 맨 아래 조각), 조각 사이 `bg.surface` 2 간격은 전과 같은 테두리 방식이다. 위 · 아래 차트는 같은 칸 눈금과 같은 축 폭을 쓰고, 가리키면 툴팁 하나에 위(막대 · 선 · 합계)와 아래 값이 함께 보인다(전에는 차트마다 툴팁이 하나씩 떴다. spec "툴팁은 위·아래 차트를 함께").

PR-47: `lower`에 음수 · 양수가 섞이면(이익률 −38 ~ +31) 전에는 눈금 계산이 LN10 오류로 화면을 깨뜨렸다. 이제 눈금이 −50 · 0 · 50이고 0을 지난다(시험 `charts.test.tsx` "PR-47").
