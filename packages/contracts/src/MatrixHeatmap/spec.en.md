---
props:
  rows: Row labels (weekdays, branches)
  columns: Column labels (hours, months)
  values: Values [row][column]. Empty cells are null
  unit: Unit (`원`, `건`, `%`). Used in the subtitle, tooltip and table header, not added to value text
  format: Value format. Defaults to formatAmount (thousands separators)
  max: Maximum value for the steps. Defaults to the largest value
  showValues: Value text inside cells. Hidden when cells are narrow
  legend: 5-step legend (less to more)
  ariaLabel: The chart in one sentence (what, which period, from where to where). Name of `role="img"`
examples:
  OrderHours: Orders by weekday × hour — Value text in cells and a 5-step legend below. The table view shows the same numbers.
  Branches: Branch × month — The step maximum is fixed (max), no value text.
---
# MatrixHeatmap
## Purpose
Use it to see when and where things gather (orders by weekday × hour, stockouts by branch × month). It colors row × column cells with 5 steps of one color. Use CalendarHeatmap for a calendar of individual dates, HeatCell for one cell in a table, and CohortChart for retention by start period.
## Anatomy
root (`role="img"`) · grid (first column = row labels, `border.width.2` between cells) · column label (`chart.axis` + `type.caption`, one every k cells when narrow) · row label (`chart.axis` + `type.caption`) · cell (height `space.24`, `radius.xs`, `chart.heat` 1–5, empty cells and 0 are `chart.track`, value text `fg.primary` on steps 1–3 and `chart.heatInk` on steps 4–5) · legend (bottom right, `적음 ▢▢▢▢▢ 많음` (less … more), swatches `space.12`) · tooltip (row · column · value).
## Props
Generated from the contract. `values[row][column]`, and empty cells are null. With `max`, that value is the end of step 5 (the color scale stays the same when the period changes).
## Variants
With or without value text (`showValues`) × with or without legend (`legend`).
## States
default · hover (pointed cell gets a 2 `fg.primary` outline + tooltip). focus · active · disabled · loading · error do not apply (ChartCard handles them).
## Behavior
Steps follow the same rule as CalendarHeatmap `heatLevel` and HeatCell `heatCellLevel` (`heatStep`): linear fifths of the maximum, rounded up. Any value above 0 is at least step 1, and the maximum is step 5. 0, negative values and null are step 0 (`chart.track`). When all values are the same (and above 0), they are all step 5. Value text appears with `showValues`, and only when the longest value fits in a cell. The tooltip title reads `화 · 12시` (Tue · 12:00), the row shows the value (with unit), and a null cell shows `없음` (none).
## Accessibility
Follows `charts/README.md`. The root is `role="img"` + ariaLabel (for example `지난 4주 요일 · 시간대별 평균 주문. 평일 12시와 18시에 가장 많고 일요일이 가장 적다`, average orders by weekday and hour over the last 4 weeks; most at 12:00 and 18:00 on weekdays, fewest on Sunday), and ChartCard's table view handles checking the numbers. The table alternative has the same shape (rows = row labels, columns = column labels) and empty cells are `–`. Text on steps 4–5 uses `chart.heatInk` to keep 4.5:1.
## Density
Cell height is `space.24` and does not depend on density. At a width of 390, cells shrink (no horizontal scrolling). When cells get narrow, value text is hidden and column labels appear once every k cells. A label that would overflow at the right end is hidden. Values remain in the tooltip and the table.
## Platform differences
Native draws the cells with the same props (Phase 3). The tooltip is pinned by tapping a cell.
## Avoid
A multi-color palette (it is one measure). Re-sorting rows or columns by value (keep weekday and hour order). No table alternative. Code review checks these.
## Stories
OrderHours (orders by weekday × hour, value text, empty cells, table) · Branches (stockouts by branch × month, fixed `max`, no value text).
## References
Track H PH-12 (D-162). Same `chart.heat` steps as CalendarHeatmap and HeatCell.
