---
props:
  data: Slices (5 or fewer, plus an other slice)
  unit: Unit (`원`, `건`, `%`). Used in the subtitle, tooltip and table header, not added to value text
  height: Chart height (SVG user units). The card fixes the height so the layout does not jump while loading
  centerLabel: Small label in the center
  centerValue: Large value in the center
  legend: Side legend (with values and shares)
  format: Value format. Defaults to formatAmount (thousands separators)
  ariaLabel: The chart in one sentence (what, which period, from where to where). Name of `role="img"`
  animateChanges: Moves from the old values to the new ones when the data changes (duration.slower). Draws the new values at once under reduced motion
examples:
  Basic: Basic — Total in the center and a side legend (values and shares).
  AnimateChanges: Change transition — Switching the period moves slice angles from the old values to the new ones (animateChanges). The center text and legend switch at once.
  FirstDraw: First draw — The ring is drawn clockwise from 12 o'clock. It takes the same time as the other charts and draws at once under reduced motion.
---
# Donut
## Purpose
Use it to show each part's share of a whole (5 slices or fewer). When there are many slices or the labels are long, use SegmentedBar or a horizontal BarList.
## Anatomy
root · ring (thickness 28% of the radius, 2px `bg.surface` gap between slices, color `Slice.color` or `series-n` in order) · center (label `type.caption` fg.secondary, value `type.amount` fg.primary) · legend (beside the ring, label · value · share) · tooltip.
## Props
Generated from the contract.
## Variants
With or without legend, with or without center.
## States
default · hover (no slice expansion, tooltip only).
## Behavior
More than 5 slices triggers a warning in development mode (the caller folds the rest into `기타`, meaning other). Slices with a value of 0 are not drawn and appear only in the legend.

On the first draw the ring is drawn clockwise from 12 o'clock (PR-82). A mask ring over the slices lengthens its stroke, and once it ends the mask is a full ring, so the shape is unchanged. Like the other charts it takes `duration.slower` × 2 with `easing.enter`, and 0 under reduced motion. It is always on, whatever animateChanges is.

With `animateChanges` (default false), the marks move from the old values to the new ones when the data changes (D-172). It takes `duration.slower` with `easing.standard`. Under reduced motion (the device setting or TrellisProvider `motion="reduce"`), the new values are drawn at once. Slices with the same label move their angle. A new slice opens from 0, and a removed slice closes in place. The tooltip finds slices by their new positions. While moving, the center text, the legend, the tooltip and ariaLabel already show the new values, and numbers never count up.
## Accessibility
Follows `charts/README.md`. Shares in the legend use one decimal place.
## Density
At a width of 390, the legend moves below the ring.
## Platform differences
Native uses the same interpolation functions (tween in contracts `charts/geom`) for animateChanges when the charts are built (P1-19).
## Avoid
A pie (no hole). 3D. More than 5 slices. Code review checks these.
## Stories
Default · NoLegend · WithCenter · Density · AnimateChanges · FirstDraw.
## References
None.
