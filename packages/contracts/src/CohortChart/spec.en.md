---
props:
  cohorts: "Cohorts (label · size · retention % per period). Periods that have not come yet are null"
  periodUnit: Period unit name (`개월` months, `분기` quarters)
  firstPeriod: Period number of the first column
  cohortLabel: Cohort column header. Defaults to `기수` (cohort)
  sizeLabel: Size column header. Defaults to `시작` (start)
  sizeUnit: Size unit (`명` people, `곳` places)
  average: Weighted average row at the bottom (weight = size)
  format: Rate format. Defaults to formatPercent
  ariaLabel: The chart in one sentence (what, which period, from where to where). Name of `role="img"`
examples:
  Reorder: Reorder rate — Whether new clients still order months after their first order month. Weighted average row and table view.
  Hires: Hiring cohorts — Retention per quarter, without an average row.
---
# CohortChart
## Purpose
Use it to see how much of a group that started at the same time (a cohort) remains as time passes (reorder rate by first-order month, retention by hiring cohort). Cohorts are rows, elapsed periods are columns, and cells color the retention with shades of one color. Use TrendChart for one value over time, MatrixHeatmap for two categories without order such as weekday × hour, and FunnelChart for conversion between stages.
## Anatomy
root (`role="img"`) · grid (cohort column · size column + period cells, `border.width.2` between cells) · head (column headers in `chart.axis` + `type.caption`: `첫 주문 월` (first order month) · `거래처(곳)` (clients) · `1개월` (1 month) …; period headers appear once every k cells when narrow) · label (cohort label `fg.primary`) · size (start size, a number without color, right aligned, tabular) · cell (height `space.24`, `radius.xs`, `chart.heat` 1–5, text `fg.primary` on steps 1–3 and `chart.heatInk` on steps 4–5) · future (periods that have not come yet, left empty so the shape forms steps) · average (optional, `가중 평균` (weighted average) row at the bottom, bold, `space.4` above) · tooltip (cohort · period · retention · remaining).
## Props
Generated from the contract. A cohort is `{ label, size, values }`, and values are the retention per period (%, 0–100). Periods that have not come yet are null or left off the end of the array. Column headers are `firstPeriod + i` + `periodUnit` (`1개월`). `cohortAverage` (contracts) computes the weighted average, and the table alternative uses the same function.
## Variants
With or without a weighted average row (`average`) × first period number (`firstPeriod`, 0 when the start point at 100% is included).
## States
default · hover (pointed cell gets a 2 `fg.primary` outline + tooltip). focus · active · disabled · loading · error do not apply (ChartCard handles them).
## Behavior
Cell color steps use fixed rate bands (`cohortStep`): 80% or more is 5 · 60 or more is 4 · 40 or more is 3 · 20 or more is 2 · above 0 is 1 · 0 is `chart.track`. The same rate gets the same color in any cohort or period. The weighted average weighs, per period, only the cohorts that have a value for that period by their size (cohorts of size 0 drop out). Cell text is the rate (`formatPercent`, one decimal place), shown only when the longest text fits in a cell. The tooltip has a title such as `2026-07 · 3개월` (July 2026 · 3 months), the retention and the remaining count (size × rate, rounded, `sizeUnit`). The weighted average row's tooltip has no remaining count.
## Accessibility
Follows `charts/README.md`. The root is `role="img"` + ariaLabel (for example `5월부터 10월까지 첫 주문한 새 거래처의 재주문율. 1개월 뒤 약 69%, 6개월 뒤 41%`, reorder rate of new clients whose first order was between May and October; about 69% after 1 month and 41% after 6 months), and ChartCard's table view handles checking the numbers. The table columns are cohort · size · periods, and periods that have not come yet are `–`. Text on steps 4–5 uses `chart.heatInk` to keep 4.5:1.
## Density
Cell height is `space.24` and does not depend on density. At a width of 390, cells shrink (no horizontal scrolling). When cells get narrow, cell text is hidden and period headers are thinned. Values remain in the tooltip and the table.
## Platform differences
Native draws the cells with the same props (Phase 3). The tooltip is pinned by tapping a cell.
## Avoid
A different color per cohort (it is one measure). Changing the step bands per data set (the rate bands are fixed). Putting an unfinished period in as a value (leave it null and say `집계 중` (still counting) in the subtitle). No table alternative. Code review checks these.
## Stories
Reorder (reorder rate by first-order month, weighted average row, table) · Hires (quarterly retention by hiring cohort).
## References
Track H PH-13 (D-162). dataviz skill: retention is shades of one color, with empty step-shaped cells.
