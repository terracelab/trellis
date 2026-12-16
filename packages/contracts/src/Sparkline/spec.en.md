---
props:
  data: Values only. No axes or labels. It shows the shape only
  width: Width
  height: Height
  area: Light area under the line
  color: Line color
  ariaLabel: The chart in one sentence (what, which period, from what to what). Name for role="img"
  animateChanges: Moves from the old values to the new ones when the data changes (duration.slower). Draws the new values at once under reduced motion
examples:
  InStat: Inside a stat card — Shape only, without axes or values.
  AnimateChanges: Change transition — Switching the period moves each point from the old value to the new one (animateChanges). With a different point count the new values are drawn at once.
---
# Sparkline
## Purpose
Use it to show a small trend line inside a number tile. It has no axes, values or legend. It shows the shape only. When people need to read the values, use TrendChart.
## Anatomy
svg (`role="img"`) · area (light area, line color at opacity 0.12) · line (1.5px `color`) · end dot (r 2.5).
## Props
Generated from the contract.
## Variants
With or without area.
## States
default. The other states do not apply (no tooltip).
## Behavior
With fewer than 2 values, it draws a flat line. It draws its own SVG.

With `animateChanges` (default false), the marks move from the old values to the new ones when the data changes (D-172). It takes `duration.slower` with `easing.standard`. Under reduced motion (the device setting or TrellisProvider `motion="reduce"`), the new values are drawn at once. With the same point count each point moves, and the top and bottom of the range move too. With a different count the new values are drawn at once. Sparkline has no first-draw animation. While moving, ariaLabel already describes the new values, and numbers never count up.
## Accessibility
Put the start and end values in `ariaLabel`.
## Density
In a tile footer, width 140 · height 24 is recommended.
## Platform differences
Native uses the same interpolation functions (tween in contracts `charts/geom`) for animateChanges when the charts are built (P1-19).
## Avoid
Using it as decoration on every stat tile (a trend with no value). Code review checks this.
## Stories
Default · NoArea · InStatCard · AnimateChanges.
## References
None.
