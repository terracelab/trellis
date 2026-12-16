---
props:
  value: Current value
  max: Maximum (one full turn of the ring)
  label: Metric name (achievement rate, repurchase rate)
  caption: Secondary text (against the target)
  unit: Value unit
  size: Diameter 80 · 120 · 160
  tone: Ring color
  digits: Decimal places
  animateChanges: Moves from the old values to the new ones when the data changes (duration.slower). Draws the new values at once under reduced motion
examples:
  Tones: Sizes and tones — Use one large ring per card.
  AnimateChanges: Change transition — Switching the period moves the arc from the old value to the new one (animateChanges). The number in the center switches at once and never counts up.
---
# RadialMeter
## Purpose
Use it to show one ratio against a target or limit (achievement rate, repurchase rate) as a large ring. For several rows, use a BulletBar list.
## Anatomy
svg (`role="meter"`) · track (`chart.track`, thickness 9% of the diameter) · arc (tone color, round cap) · value (`type.amountLg` fg.primary + unit `type.caption`) · label (`type.caption` fg.secondary) · caption (`fg.tertiary`).
## Props
Generated from the contract.
## Variants
size 3 × tone 4. size is a diameter, not a control height, so it uses its own `RadialMeterSize` type (sm · md · lg) instead of the control `Size` (xs to xl).
## States
default.
## Behavior
When value is greater than max, the ring fills completely and the value is shown as it is.

With `animateChanges` (default false), the marks move from the old values to the new ones when the data changes (D-172). It takes `duration.slower` with `easing.standard`. Under reduced motion (the device setting or TrellisProvider `motion="reduce"`), the new values are drawn at once. The arc angle (the filled ratio) moves. While moving, the number in the center, aria-valuenow and aria-valuetext already show the new values, and numbers never count up.
## Accessibility
Uses `role="meter" aria-valuenow/min/max aria-label=label`.
## Density
None (fixed diameter).
## Platform differences
Native uses the same interpolation functions (tween in contracts `charts/geom`) for animateChanges when the charts are built (P1-19).
## Avoid
More than one ring in a card. Code review checks this.
## Stories
Default · Sizes · Tones · AnimateChanges.
## References
None.
