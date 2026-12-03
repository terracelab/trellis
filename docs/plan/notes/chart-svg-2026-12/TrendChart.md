# TrendChart 전 · 후 비교(PH-07, D-162)

스토리 `Components/TrendChart` Area. 전 = 지금 스냅샷(Recharts), 후 = 자체 SVG. 기본 4장과 회사 색 변형 4장(파랑 · 노랑 × 라이트 · 다크, compact). 차이는 장마다 5,023 ~ 5,115픽셀(전체의 2%)이다. 선 모양(단조 곡선) · 점 자리 · 끝점 글자 · x 라벨 솎기는 같다.

| | 전 | 후 |
|---|---|---|
| 라이트 · compact | ![](TrendChart/before-light-compact.png) | ![](TrendChart/after-light-compact.png) |
| 라이트 · comfortable | ![](TrendChart/before-light-comfortable.png) | ![](TrendChart/after-light-comfortable.png) |
| 다크 · compact | ![](TrendChart/before-dark-compact.png) | ![](TrendChart/after-dark-compact.png) |
| 다크 · comfortable | ![](TrendChart/before-dark-comfortable.png) | ![](TrendChart/after-dark-comfortable.png) |
| 파랑 · 라이트 | ![](TrendChart/before-brand-blue-light-compact.png) | ![](TrendChart/after-brand-blue-light-compact.png) |
| 파랑 · 다크 | ![](TrendChart/before-brand-blue-dark-compact.png) | ![](TrendChart/after-brand-blue-dark-compact.png) |
| 노랑 · 라이트 | ![](TrendChart/before-brand-yellow-light-compact.png) | ![](TrendChart/after-brand-yellow-light-compact.png) |
| 노랑 · 다크 | ![](TrendChart/before-brand-yellow-dark-compact.png) | ![](TrendChart/after-brand-yellow-dark-compact.png) |

## 달라진 점과 근거

| 달라진 점 | 근거 |
|---|---|
| y 눈금이 7.7 · 8.1 · 8.4 · 8.8억(간격이 고르지 않음)에서 7.5 · 8 · 8.5 · 9억으로 바뀌었다. 축 끝이 눈금과 맞는다 | PH-01 눈금 규칙. 서식이 `formatCompactWon`이라 2.5 간격을 빼고 1 · 2 · 5 × 10ⁿ에서 고른다(0.25억 간격이면 7.8 · 8 · 8.3 · 8.5 · 8.8억으로 반올림되어 읽힌다) |
| 축 범위가 넓어져 선이 위아래로 조금 납작해졌다 | 위와 같다(범위를 눈금에 맞춰 넓힘) |
| 영역 그라데이션이 같은 색 0.18 → 0으로 맞다(전에는 둘째 정지점이 영역 계열 순번으로 색을 골라 계열이 둘 이상이면 어긋날 수 있었다) | TrendChart spec 해부 "area는 같은 색 opacity 그라데이션" |

선 굵기 2, 색 슬롯, 끝점 글자(`fg.primary`), 툴팁(가장 가까운 행의 모든 계열, 세로 안내선)은 같다. forecast · band · endLabel은 시험으로 확인한다(`charts.test.tsx` · `dashboard-pg39.test.tsx`).
