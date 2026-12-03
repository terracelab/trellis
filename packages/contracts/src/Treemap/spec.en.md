---
props:
  data: Cells. Pass the largest value first. 0 and negative values get no cell and stay only in the table alternative
  groupColors: Constant map from group name to color slot (5 plus compare). A group missing from the map is compare
  color: Cell color when there are no groups
  unit: Unit (won, count, %). Used in the subtitle, tooltip and table header, not on value labels
  format: Value format. Defaults to formatAmount (thousands separators)
  height: Chart height (SVG user units). The card fixes the height so the layout does not jump while loading
  ariaLabel: The chart in one sentence (what, which period, from where to where). Name of `role="img"`
examples:
  CostAccounts: Cost accounts — Group colors by account type. Large cells show the name and amount. Accounts at 0 appear only in the table view.
  Categories: One color — Sales of 8 product categories without groups.
---
# Treemap
## Purpose
Use it to see the make-up of a whole with many items (cost accounts, sales by product category). Cell area is proportional to the value. Use it with 6 or more items. With 5 or fewer, use Donut or SegmentedBar. To compare ranks, use BarList.
## Anatomy
root (`role="img"`) · cell (series color fill, corner radius 4, a background-colored gap of `border.width.2` between neighboring cells) · cell text (optional, name in `type.caption` 600 at the top left and the value on the next line) · active (inner outline 2 `fg.primary` on the pointed cell) · tooltip.
## Props
Generated from the contract. `data` is `{ label, value, group? }[]`, largest value first. `groupColors` is a constant map from group name to a `ChartColor` slot. A group missing from the map is drawn in `compare` (with a development warning). Without `groupColors`, every cell is drawn in the single `color`, even when groups are given.
## Variants
With or without groups (`group` + `groupColors`) × with or without cell text (decided by cell size).
## States
default · hover (inner outline and tooltip on the cell). focus · active · disabled · loading · error do not apply (ChartCard handles them).
## Behavior
Layout has two levels (`treemapLayout`). Group cells are placed by group sum, then item cells are placed inside each group. Groups follow the order they first appear, and items fill from the top left in input order. Rows are split so that each cell's aspect ratio stays close to 1 (`squarify`). Nothing is sorted. Values that are 0, negative or not numbers get no cell and are left out of the sum (they stay in the table alternative). Cell text is drawn only when both the name and the value fit (text width + 8 × 2 padding across, two lines of 32 + 6 × 2 padding down). Small cells are read through the tooltip or the table. With groups, the tooltip title is the cell name and the rows are group · value and share (of the total). Without groups, the rows are cell name · value and share. With more than 5 groups the caller folds the rest into `기타` (other, `compare`).
## Text color
Text on series colors must reach 4.5:1. With the current tokens, the text token that passes differs by slot. `series-1` · `series-3` · `income` · `expense` · `success` · `danger` use `fg.inverse` (white in light, dark gray in dark). `series-2` · `series-4` · `series-5` · `compare` · `warning` borrow `status.warning.on`, which is dark in both themes. White text on light `series-3` is 4.35:1, which falls short. Chart text tokens (`color.chart.ink.*`) are proposed (track H PH-14, waiting for a person to confirm). When they exist, only one place in the CSS changes.
## Accessibility
Follows `charts/README.md`. The root is `role="img"` + ariaLabel (for example `10월 비용 7억 780만 원의 계정별 구성. 재료비가 63%로 가장 크다`, the make-up of October costs of 707.8 million won by account; materials are the largest at 63%), and ChartCard's table view handles checking the numbers. The table columns are name · (group) · value, and the 0 or negative items without cells are included. With 2 or more groups, pass a ChartCard `legend`.
## Density
The caller sets the height (default 240). The width fills the parent. At a width of 390 the cells get smaller, so fewer cells show text. Cell size does not depend on density.
## Platform differences
Native draws `react-native-svg` rectangles with the same props (Phase 3). The tooltip is pinned by tapping a cell.
## Avoid
A make-up of 5 or fewer items (use Donut or SegmentedBar). Change over time (use TrendChart). Recoloring by rank. A different color per cell (color shows the group). Three or more levels. No table alternative. Code review checks these.
## Stories
CostAccounts (13 cost accounts in October, group colors · legend · table, the 0-won account only in the table) · Categories (sales of 8 product categories, one color).
## References
Track H PH-14 (D-162). Cell layout follows the squarified method (aspect ratio close to 1).
