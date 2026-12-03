---
props:
  data: Values per 시도 (two-digit code · value or null). A missing 시도 is an empty tile
  unit: Unit (won, count, %). Used in the subtitle, tooltip and table header, not on value labels
  format: Value format. Defaults to formatAmount (thousands separators)
  max: Maximum for the steps. Defaults to the largest value
  showValues: Value text in the tiles. Shown only when the longest value fits a tile
  legend: 5-step legend (less to more)
  ariaLabel: The chart in one sentence (what, which period, from where to where). Name of `role="img"`
examples:
  SalesByRegion: Sales by 시도 — 5 steps of one color, short name and amount in each tile. The table view is in 시도 code order.
  Stores: 시도 without values — 시도 without stores are empty tiles (chart.track), names only without value text.
---
# RegionTileMap
## Purpose
Use it to see how much each region has (sales by 시도 (province-level region), stores by 시도). Each 시도 is one tile of the same size, colored with 5 steps of one color. There is no boundary map data, so large provinces do not look bigger than they are. To compare ranks, use BarList. For time × category, use MatrixHeatmap.
## Anatomy
root (`role="img"`) · grid (4 columns × 6 rows, tiles `space.64` × `space.48`, gap `border.width.2`, centered) · tile (`radius.xs`, short name in `type.caption` 600 + the value on the next line, `chart.heat` 1 to 5, `chart.track` without a value, text `fg.primary` on steps 1 to 3 and `chart.heatInk` on steps 4 and 5) · legend (below, `적음 ▢▢▢▢▢ 많음` (less … more), swatches `space.12`) · tooltip (시도 name · value).
## Props
Generated from the contract. `data` is `{ code, value }[]`, and `code` is the two-digit 시도 code (`SIDO_TILES`). Codes missing from the 시도 table are not drawn (development warning). A missing 시도 and `value: null` are empty tiles.
## Variants
With or without value text (`showValues`) × with or without a legend (`legend`).
## States
default · hover (outline 2 `fg.primary` on the tile + tooltip). focus · active · disabled · loading · error do not apply (ChartCard handles them).
## Behavior
Steps come from `heatStep` (linear fifths of the maximum, rounded up). Without `max`, the largest value is the maximum. 0, negative and missing values are `chart.track`. Value text is drawn only when the longest value fits the text room of a tile (64 − 4 × 2). Otherwise only the name is drawn (the value is in the tooltip and table). The tooltip title is the 시도 name (for example 서울특별시), and the row is the value (`없음`, none, without a value).
## 시도 table
`SIDO_TILES` (contracts `charts/sido.ts`) holds the code, short name, name, row and column of each 시도. The reference date for administrative districts is **2026-07-01**: 전남광주통합특별시 launched, 광주광역시 (29) and 전라남도 (46) ended, and there are 16 시도. It was checked on 2026-12-03. Codes are the first two digits of the administrative standard code (법정동코드). 강원특별자치도 is 51 (2023-06-11), 전북특별자치도 is 52 (2024-01-18) and 전남광주통합특별시 is 12 (2026-07-01). When 시도 merge or change names, update the table and the reference date together and add a changeset.
## Layout
4 columns × 6 rows, set by hand to keep neighbors next to each other.
- Row 1: 서울 (column 2) · 강원 (column 3). 서울 sits above 경기, and 강원 is east of 서울 and 경기.
- Row 2: 인천 · 경기 · 충북 · 경북. 인천 is west of 경기, 충북 is below 경기 and 강원, and 경북 is southeast of 강원.
- Row 3: 충남 · 세종 · 대전 · 대구. 충남, 세종 and 대전 sit below 경기 and 충북 from west to east, and 대구 is below 경북.
- Row 4: 전북 (column 2) · 경남 (column 3) · 울산 (column 4). 전북 is below 세종 and 대전, 경남 is below 대전 and 대구, and 울산 is below 대구.
- Row 5: 전남광주 (column 2) · 부산 (column 4). 전남광주 is below 전북, and 부산 is below 울산 and touches 경남 diagonally.
- Row 6: 제주 (column 1), apart in the sea southwest of 전남광주.
## Accessibility
Follows `charts/README.md`. The root is `role="img"` + ariaLabel (for example `10월 시도별 매출. 경기와 서울이 가장 많다`, October sales by 시도; 경기 and 서울 are the highest), and ChartCard's table view handles checking the numbers. The table columns are 시도 · value, in code order (`SIDO_TILES` order). Values are never shown by step color alone (value text, tooltip and table).
## Density
The grid has a fixed size (width 262, height 298), so it does not overflow at a width of 390. It does not depend on density.
## Platform differences
Native draws the tiles with the same props and the same 시도 table (Phase 3). The tooltip is pinned by tapping a tile.
## Avoid
시군구 (district) level (too many tiles, use a table). Several category colors (only steps of one color). Sizing tiles by area like a boundary map. No table alternative. Code review checks these.
## Stories
SalesByRegion (October sales by 시도, value text · legend · table) · Stores (stores by 시도, empty tiles for 시도 without values, names only).
## References
Track H PH-16 (D-162). Administrative district reference: Ministry of the Interior and Safety, "행정기관(행정동) 및 관할구역(법정동) 변경내역(2026.7.1. 시행)" (changes effective 2026-07-01).
