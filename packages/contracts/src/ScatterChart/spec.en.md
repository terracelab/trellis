---
props:
  data: Rows (one point per row)
  name: Name field (tooltip title and first table column)
  x: x-axis measure. `reference` is a number or `mean` for a reference line
  y: y-axis measure. `reference` is a number or `mean` for a reference line
  size: Point size measure. Point area is proportional to the value
  group: Group colors. A constant map from group value to color slot (5 plus compare)
  color: Point color when there is no group
  height: Chart height (SVG user units). The card fixes the height so the layout does not jump while loading
  ariaLabel: The chart in one sentence (what, which period, from where to where). Name of `role="img"`
examples:
  StoreSales: Store sales × average ticket — Region colors and a mean line for the average ticket. The table view shows the same numbers.
  Sized: Point size — Orders × return rate per client, point area = sales. A mean line for orders.
---
# ScatterChart
## Purpose
Use it to see whether two values move together (sales × average ticket per store, orders × return rate per client). Each point is one item. Use TrendChart for change over time, BarList to compare one value across categories, and Histogram for the distribution of one value.
## Anatomy
root (`role="img"`) · grid (`chart.grid`, horizontal lines only) · y-axis (ticks in `chart.axis` + `type.caption`, axis name at the top left such as `객단가(원)` (average ticket, won)) · x-axis (ticks, axis name at the bottom right such as `매출(원)` (sales, won)) · reference (optional, one per x and y, `chart.axis` dashed line + a label such as `평균 17,000` (mean 17,000)) · point (circle, color = group slot or `color`, 1 `bg.surface` outline) · active (ring 2 `fg.primary` around the pointed point) · tooltip.
## Props
Generated from the contract. `x` and `y` are `{ key, label, unit?, format?, reference?, referenceLabel? }`, `size` is `{ key, label, unit?, format? }`, and `group` is `{ key, label, colors }`. `colors` is a constant map from group value to a `ChartColor` slot. A value missing from the map is drawn in `compare` (with a development warning).
## Variants
With or without size (`size`) × with or without groups (`group`) × with or without reference lines (x and y `reference`).
## States
default · hover (ring and tooltip on the nearest point). focus · active · disabled · loading · error do not apply (ChartCard handles them).
## Behavior
The axes use ticks fitted to the data range and do not have to include 0 (a reference value is kept inside the range). About 5 ticks on x and 4 on y. The point radius is 4 without a size field. With a size field it is 3 to 16 so that the area is proportional to the value (`sizeScale`; 0, negative and empty values are 3). Larger points are drawn first so smaller points stay on top. Overlapping points are told apart by the background-colored outline. The tooltip shows the nearest point within 24 of the pointer (`nearestPoint`). When several points share the same x and y values, the title lists their names (from four on, `강남점, 판교점 외 2개` (Gangnam, Pangyo and 2 more)). Tooltip rows are group · x · y · size. Rows whose x or y is not a number are not drawn. With more than 5 groups the caller folds the rest into `기타` (other, `compare`).
## Accessibility
Follows `charts/README.md`. The root is `role="img"` + ariaLabel (for example `10월 매장 12곳의 매출과 객단가. 매출이 큰 매장일수록 객단가도 높다`, sales and average ticket of 12 stores in October; stores with higher sales have a higher average ticket), and ChartCard's table view handles checking the numbers. The table columns are name · (group) · x · y · (size). With 2 or more groups, pass a ChartCard `legend`.
## Density
The caller sets the height (default 240). At a width of 390, x tick labels are thinned (the first and last stay). Point size does not depend on density.
## Platform differences
Native draws `react-native-svg` circles with the same props (Phase 3). The tooltip is pinned by tapping a point.
## Avoid
Dual axes. A value label on every point. Showing size with color (use `size`). Lines joining the points (the points have no order). No table alternative. Code review checks these.
## Stories
StoreSales (store sales × average ticket, region groups · mean line · table) · Sized (orders × return rate per client, point size = sales).
## References
Track H PH-10 (D-162). dataviz skill: show size as area, fix colors to categories.
