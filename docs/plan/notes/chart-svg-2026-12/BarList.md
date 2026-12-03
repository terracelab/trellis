# BarList 전 · 후 비교(PH-05, D-162)

스토리 `Components/BarList` Vertical. 전 = 지금 스냅샷(Recharts), 후 = 자체 SVG. 차이는 장마다 2,529 ~ 2,601픽셀(전체의 1%)이다. 막대 자리 · 폭 · 범주 이름은 같다.

| | 전 | 후 |
|---|---|---|
| 라이트 · compact | ![](BarList/before-light-compact.png) | ![](BarList/after-light-compact.png) |
| 라이트 · comfortable | ![](BarList/before-light-comfortable.png) | ![](BarList/after-light-comfortable.png) |
| 다크 · compact | ![](BarList/before-dark-compact.png) | ![](BarList/after-dark-compact.png) |
| 다크 · comfortable | ![](BarList/before-dark-comfortable.png) | ![](BarList/after-dark-comfortable.png) |

## 달라진 점과 근거

| 달라진 점 | 근거 |
|---|---|
| 값 축 눈금이 0 · 60 · 120 · 180에서 0 · 50 · 100 · 150 · 200으로 바뀌었다. 60 간격은 1 · 2 · 2.5 · 5 × 10ⁿ 밖이다 | PH-01 눈금 규칙(D-162). 기존 react `ticksOf`도 같은 간격 집합을 쓴다. 숫자는 `formatAmount` 그대로 |
| 격자선이 한 픽셀에 맞아 조금 또렷하다(전에는 반 픽셀에 걸려 흐렸다). 색은 같은 `chart.grid` | charts/README 형식 "격자는 `chart.grid` 가로선만" |

막대 폭(범주 폭의 72%, 최대 32), 막대 끝 둥글림 4, 범주 이름 자리, 색, 툴팁 내용은 같다.

참고: charts/README는 막대 끝을 `radius.sm`이라 적었지만 지금 `radius.sm`은 6이고 막대는 전부터 4다. 경로 좌표에는 CSS 변수를 못 쓰고 primitive 값 읽기는 lint가 막아 4를 그대로 두었다. 차트 막대 둥글림 semantic 토큰을 둘지는 사람 확인에 적는다.
