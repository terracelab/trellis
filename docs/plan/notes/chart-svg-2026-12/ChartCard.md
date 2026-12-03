# ChartCard 전 · 후 비교(PH-09, D-162)

스토리 `Components/ChartCard` Basic. 카드 안에 TrendChart(월별 매출, 영역 + 전년 점선)가 들어 있어 PH-07 TrendChart 이식으로 함께 달라졌다. PH-09 전체 VRT에서 찾았다. 전 = 지금 스냅샷(Recharts), 후 = 자체 SVG. 카드 제목 · 부제 · 범례 · "표로 보기" 단추 · 테두리 · 여백은 같고 차트 영역만 다르다.

| | 전 | 후 |
|---|---|---|
| 라이트 · compact | ![](ChartCard/before-light-compact.png) | ![](ChartCard/after-light-compact.png) |
| 라이트 · comfortable | ![](ChartCard/before-light-comfortable.png) | ![](ChartCard/after-light-comfortable.png) |
| 다크 · compact | ![](ChartCard/before-dark-compact.png) | ![](ChartCard/after-dark-compact.png) |
| 다크 · comfortable | ![](ChartCard/before-dark-comfortable.png) | ![](ChartCard/after-dark-comfortable.png) |

## 달라진 점과 근거

| 달라진 점 | 근거 |
|---|---|
| y 눈금이 12 · 14 · 15 · 17억(간격이 고르지 않음)에서 12 · 13 · 14 · 15 · 16억으로 바뀌었다. 축 끝이 눈금과 맞는다 | PH-01 눈금 규칙. 서식이 `formatCompactWon`이라 1 · 2 · 5 × 10ⁿ 간격에서 고른다(TrendChart 비교 시트와 같은 근거) |
| 영역 그라데이션이 조금 진해 보인다(같은 색 0.18 → 0) | TrendChart spec 해부 "area는 같은 색 opacity 그라데이션" |

선 굵기 2, 색 슬롯, 전년 점선(`compare`), x 라벨(05월 ~ 10월 전부)은 같다.
