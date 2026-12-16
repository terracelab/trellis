---
props:
  data: Array of rows
  x: x-axis field
  bars: Bar series. 1 or 2 side by side, 3 or more when stacked. From 6, everything after the fifth folds into `기타` (other)
  lines: Line series (comparison dashed line, target)
  stacked: Stacks the bars (composition over time). The tooltip gets a total row
  unit: Unit (`원` won, `건` count, `%`). Used in the subtitle, tooltip and table header, not in the value text
  height: Chart height (SVG user units). The card fixes the height so the layout does not jump while loading
  xFormat: x label format
  yFormat: y label format
  lower: Secondary chart below (different unit). Replaces a dual axis
  ariaLabel: The chart in one sentence (what, which period, from where to where). The name for `role="img"`
  animateChanges: Moves from the old values to the new ones when the data changes (duration.slower). Draws the new values at once under reduced motion
examples:
  Basic: Bars with a dashed line for last year — Monthly sales as bars and the same month last year as a dashed line.
  Lower: Lower chart — Show the margin rate, which has a different unit, in lower instead of a dual axis.
  LowerNegative: Negative values in the lower chart — A profit rate with loss months mixed in. The lower chart draws only the range from 0 to the values, so the bars are not squeezed.
  Stacked: Stacked by channel — Monthly sales stacked by 3 sales channels. The tooltip adds the total.
  Other: Folding into other — With 7 categories the first 5 keep their colors and the rest become one gray `기타` (other) segment. The table view still shows all 7.
  AnimateChanges: Change transition — Switching the period moves bars of the same day from the old height to the new one (animateChanges). Axis ticks switch at once.
---
# ComboChart
## Purpose
Use it to show quantities (bars) and a trend or comparison (lines) on one axis. Stacked bars show composition over time (sales by channel or category) with 3 or more series. Put a secondary metric with a different unit (margin rate) in the small `lower` chart. This replaces a dual axis. Use BarList for bars only and TrendChart for lines only.
## Anatomy
root · grid · axes · bars (1 or 2 side by side · 3 or more stacked, `series-n`, from 6 everything after the fifth is `compare` other, end radius `radius.sm`, 2px gap between bars, 2px `bg.surface` between segments when stacked) · lines (comparison dashed `compare`, target solid) · tooltip · lower (same x axis, height 84, 1 or 2 series).
## Props
Generated from the contract.
## Variants
stacked × with or without lower.
## States
default · hover (one tooltip covers the upper and lower charts). The rest do not apply.
## Behavior
The upper and lower charts share x, and hover is synchronized between them. With 3 or more bars side by side, development mode shows a warning (no warning when stacked). When stacked, the first series is at the bottom and only the top segment has a rounded end. Segments are separated by a 2px `bg.surface` gap, and the tooltip ends with a total row.

The lower chart is short, so its range is not widened to fit the ticks (PR-55). The range is 0 plus the minimum and maximum of the values, and only 2 or 3 ticks inside it are drawn. For a margin rate of −60 to +31 the ticks are −50 and 0, and the bars use the full height. When every value is the same, the range is spread like 0 to 1.

Both charts use the same band scale for x. Even when the lower chart has only a line, its points sit at the centres of the upper bars. `yFormat` (upper and lower) is used only for axis ticks. The tooltip value is the number (at most one decimal place) followed by `unit` once, so a tick format that already contains the unit does not print it twice.

With 6 or more series, `foldSeries` (contracts) keeps the first 5 and adds the rest per row into one other series (gray `compare`). No new color slots are made. The caller decides which series come first (largest first), and colors stay fixed to the item. The legend also lists the other series, and the table view shows every folded series. The gray other segment sits next to the fifth (amber), which keeps the color vision simulation ΔE at 15.4 or more (next to the fourth, teal, it would be 3.0 and indistinguishable).

With `animateChanges` (default false), the marks move from the old values to the new ones when the data changes (D-172). It takes `duration.slower` with `easing.standard`. Under reduced motion (the device setting or TrellisProvider `motion="reduce"`), the new values are drawn at once. Bars in the upper and lower panels move between the same x and the same series. Bars for a new x grow from 0, and bars for a removed x leave at once because their slot is gone. Lines move only when the point count and the x values match, and otherwise the first draw runs again. Both panels move their y range too, so the first frame does not jump. While moving, axis ticks, the tooltip and ariaLabel already show the new values, and numbers never count up.
## Accessibility
See `charts/README.md`. Write the unit of lower in the subtitle.
## Density
lower is drawn at every width (it does not overflow at 344). It is not hidden on narrow screens. When each number has to be read, add the table view of ChartCard.
## Platform differences
Native does not support lower (development warning) and shows a table instead.

Native uses the same interpolation functions (tween in contracts `charts/geom`) for animateChanges when the charts are built (P1-19).
## Avoid
A dual y axis. Code review checks this. 3 or more bars side by side. A warning flags this. Adding series colors (a sixth color). Code review checks this, fold into other instead.
## Stories
Default · Stacked (3-series composition) · Other (7 series → other) · WithLower · LowerNegative (lower chart with negative values) · Compare · Density · AnimateChanges.
## References
dataviz anti-pattern "dual axis".
