---
props:
  nodes: Nodes. Within a column they are placed from the top in this order
  flows: Flows (source id · target id · value). Values of 0 or less get no band. A cycle is a development error
  color: Node color when a node has none
  unit: Unit (won, count, %). Used in the subtitle, tooltip and table header, not on value labels
  format: Value format. Defaults to formatAmount (thousands separators)
  height: Chart height (SVG user units). The card fixes the height so the layout does not jump while loading
  ariaLabel: The chart in one sentence (what, which period, from where to where). Name of `role="img"`
examples:
  CashFlow: Cash flow — Three kinds of deposits go through the operating account and leave as four kinds of spending and a carry-over. The table view shows source · target · amount.
  StockFlow: One color — Stock flow in kg, purchase → distribution centers → shipping. A flow of 0 gets no band.
---
# SankeyChart
## Purpose
Use it to see how much flows from where to where (cash flow, stock flow). Band thickness is proportional to the flow value. For a make-up without stages, use Treemap or Donut. For one flow that shrinks stage by stage, use FunnelChart. For start → changes → end, use WaterfallChart.
## Anatomy
root (`role="img"`) · band (a light fill in the source node color, opacity 0.14, closed by an upper and a lower curve) · node (series color bar, width 12, 16 between nodes in a column) · label (one line beside the node: name in `fg.primary` 600 + value in `fg.secondary`, `type.caption`) · tooltip.
## Props
Generated from the contract. `nodes` is `{ id, label, color? }[]` and `flows` is `{ source, target, value }[]`. For money, nodes where money comes in are `income` (red) and nodes where money goes out are `expense` (blue). This follows Korean business convention; do not swap them the Western way. Nodes that are neither, such as an account or a carry-over, use `compare`. Without a node color, nodes use the single `color`.
## Variants
With or without node colors (`nodes[].color`) × number of columns (2 to 4 recommended).
## States
default · hover (pointing at a node keeps that node, its bands and the nodes at their other ends strong; pointing at a band keeps that band and its two end nodes strong; the rest fades, and a tooltip shows). focus · active · disabled · loading · error do not apply (ChartCard handles them).
## Behavior
Layout is `sankeyLayout`. Columns follow the stages from the front. Nodes without incoming flows are the first column, and the rest are placed by their longest path. Node height is proportional to the larger of incoming and outgoing value, and the busiest column fills the height. Within a column the order is the `nodes` order. The first column is centered vertically. Nodes in later columns move toward the middle of their incoming bands while keeping their order and a gap of 16. At a source node, bands are stacked starting with the one whose target is highest. At a target node, bands are stacked starting with the one whose source is highest. Flows of 0 or less get no band (they stay in the table alternative), and nodes with only such flows are not drawn. Flows pointing to an id missing from nodes are not drawn (development warning). A cycle (a → b → a) is a development error: it logs a console error in development and draws nothing.
## Labels
First-column labels sit left of the node and last-column labels sit right of it, and the chart leaves room for them on both sides. Middle-column labels sit right of the node, over the bands, only when they fit before the next column. For a node, the tooltip title is the name and the rows are in and out. For a band, the title is `출발 → 도착` (source → target) and the rows are flow and share (of the source node's outflow).
## Accessibility
Follows `charts/README.md`. The root is `role="img"` + ariaLabel (for example `10월 운영 계좌 자금 흐름. 6억 400만 원이 들어와 매입 대금으로 가장 많이 나갔다`, October cash flow of the operating account; 604 million won came in and the largest share went to purchases), and ChartCard's table view handles checking the numbers. The table columns are source · target · value, and flows of 0 are included. With several node colors, explain them in the ChartCard `legend` (deposits · withdrawals · account).
## Density
The caller sets the height (default 240). At a width of 390 the columns get closer, so middle-column labels drop out and are read through the tooltip or the table. Flows with more than 3 columns are still drawn within the width without horizontal scrolling (no focusable scroll region inside `role="img"`). When the space between columns gets narrower than four node widths, showing the table alternative first is recommended.
## Platform differences
Native draws `react-native-svg` paths with the same props (Phase 3). The tooltip is pinned by tapping a node or band.
## Avoid
Flows with a cycle (development error). Income in blue and expense in red. Many series colors without meaning (use color only when it means something). 5 or more columns (use a table). No table alternative. Code review checks these.
## Stories
CashFlow (October cash flow, deposits → operating account → withdrawals and carry-over, deposit and withdrawal colors · legend · table) · StockFlow (stock flow in kg, one color, a flow of 0).
## References
Track H PH-15 (D-162). Band opacity is the same as the TrendChart confidence interval.
