# Donut 전 · 후 비교(PH-04, D-162)

스토리 `Components/Donut` Basic. 전 = 지금 스냅샷(Recharts), 후 = 자체 SVG. 차이는 장마다 338 ~ 645픽셀(전체의 1%)이고 모두 고리 안이다. 범례 · 가운데 글자는 같다.

| | 전 | 후 |
|---|---|---|
| 라이트 · compact | ![](Donut/before-light-compact.png) | ![](Donut/after-light-compact.png) |
| 라이트 · comfortable | ![](Donut/before-light-comfortable.png) | ![](Donut/after-light-comfortable.png) |
| 다크 · compact | ![](Donut/before-dark-compact.png) | ![](Donut/after-dark-compact.png) |
| 다크 · comfortable | ![](Donut/before-dark-comfortable.png) | ![](Donut/after-dark-comfortable.png) |

## 달라진 점과 근거

| 달라진 점 | 근거 |
|---|---|
| 조각 사이 간격이 2로 일정하다. 전에는 각도 2° + 바탕색 테두리 2라 바깥쪽 간격이 5 안팎으로 넓었다 | Donut spec 해부 "조각 사이 2px `bg.surface` 간격", charts/README 형식 "막대 · 조각 사이 2px(`border.width.2`) 바탕색 간격" |
| 고리 바깥 · 안 가장자리가 1씩 넓어졌다(전에는 바탕색 테두리가 조각 둘레 전체를 1씩 덮었다). 두께 비율은 그대로 반지름의 28% | Donut spec 해부 "두께 = 반지름의 28%" |
| 조각 모서리가 각지다(전에는 반지름 2로 둥글렸다) | spec · README에 조각 모서리 규칙이 없다. `radius.sm`은 막대 끝 규칙이다 |

시작 각도(12시) · 방향(시계) · 색 슬롯 · 값 0 조각 생략은 같다.
