---
props:
  data: Value array or row array
  field: Value field when data is a row array
  bins: Desired number of bins (approximate; edges use nice intervals)
  binWidth: Bin width. Takes precedence over bins
  unit: Value unit. Added to the end of bin labels and to the x-axis name
  label: x-axis name
  countUnit: Unit of what is counted (`명` people, `건` count). y-axis and tooltip
  color: One color (it does not change per bin)
  reference: Reference line (such as the 52-hour week)
  format: Edge format. Defaults to formatAmount
  height: Chart height (SVG user units). The card fixes the height so the layout does not jump while loading
  ariaLabel: The chart in one sentence (what, which period, from where to where). Name of `role="img"`
  animateChanges: Moves from the old values to the new ones when the data changes (duration.slower). Draws the new values at once under reduced motion
examples:
  WorkHours: Working hours — 5-hour bins with a 52-hour reference line. The table view shows bin · people · share.
  OrderAmounts: Order amounts — A row array with a value field, edges in units of 10,000 won.
  AnimateChanges: Change transition — Switching the period moves bars between bins with the same start (animateChanges). A fixed bin width keeps the bins aligned.
---
# Histogram
## Purpose
Use it to see where the values of one measure gather (employee working hours, order amounts). It splits the values into bins and shows how many fall into each bin as bars. Use BarList to compare categories, ScatterChart for the relationship between two values, and TrendChart for change over time.
## Anatomy
root (`role="img"`) · grid (`chart.grid`, horizontal lines only) · y-axis (count ticks, integers only) · x-axis (bin edge ticks, axis name at the bottom right such as `근무시간(시간)` (working hours, hours)) · bar (one color, `series-1` or `color`, a 2 background-colored gap between neighboring bars, only the top end rounded) · reference (optional, `chart.axis` vertical dashed line + a label such as `주 52시간` (52-hour week)) · tooltip (bin label · count · share).
## Props
Generated from the contract. data is a value array or a row array (for rows, `field` picks the value field). `binValues` (contracts) splits the bins and `binLabel` makes the labels. Use the same two functions to build the table alternative.
## Variants
Bin count (`bins`) or bin width (`binWidth`) × with or without a reference line × with or without an x-axis name (`label`).
## States
default · hover (pointed bin gets a `bg.sunken` background + tooltip). focus · active · disabled · loading · error do not apply (ChartCard handles them).
## Behavior
Bins are closed on the left [start, end), and only the last bin is closed on both sides. Edges use nice tick intervals (1 · 2 · 2.5 · 5 × 10ⁿ; 2.5 is dropped when the format is `formatCompactWon`). With `binWidth`, edges are multiples of that width. When all values are integers and the width is an integer, a bin label reads `40 ~ 44시간` (40 to 44 hours, end − 1), and the last bin shows its end as is. When all values are the same, the single bin is drawn as one bar in the middle. An empty array draws no bars (use ChartCard `empty` for the empty state). Values that are not numbers are not counted. A reference line outside the bin range is not drawn. The tooltip shows the bin label · count (`countUnit`) · share (one decimal place).

With `animateChanges` (default false), the marks move from the old values to the new ones when the data changes (D-172). It takes `duration.slower` with `easing.standard`. Under reduced motion (the device setting or TrellisProvider `motion="reduce"`), the new values are drawn at once. Bins with the same start move their count. When the bin edges change, new bins grow from 0. Give `binWidth` to keep the edges. The y range moves too. While moving, bin positions, axis ticks, the tooltip and ariaLabel already show the new values, and numbers never count up.
## Accessibility
Follows `charts/README.md`. The root is `role="img"` + ariaLabel (for example `지난주 직원 48명의 근무시간 분포. 45 ~ 49시간이 가장 많고 52시간을 넘은 사람은 5명`, distribution of working hours of 48 employees last week; 45 to 49 hours is the most common and 5 people went over 52 hours), and ChartCard's table view handles checking the numbers. The table columns are bin · count · share. The bars are one color, so there is no legend (the title names it).
## Density
The caller sets the height (default 240). At a width of 390, x edge labels are thinned (the first and last stay).
## Platform differences
Native draws `react-native-svg` bars with the same props (Phase 3). The tooltip is pinned by tapping a bar.

Native uses the same interpolation functions (tween in contracts `charts/geom`) for animateChanges when the charts are built (P1-19).
## Avoid
A different color per bin (it is one measure). Removing the gap between bars. A value label on every bar. Splitting bins in screen code (use `binValues`). No table alternative. Code review checks these.
## Stories
WorkHours (working hours in 5-hour bins, 52-hour reference line, table) · OrderAmounts (row array with a value field, edges in units of 10,000 won) · AnimateChanges.
## References
Track H PH-11 (D-162). dataviz skill: a distribution is one-color bars, and bin edges use nice intervals.
