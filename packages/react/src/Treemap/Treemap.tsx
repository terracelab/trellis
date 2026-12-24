'use client';
import {
  treemapLayout,
  TreemapContract,
  type ChartColor,
  type LayoutRect,
  type TreemapProps,
} from '@terracelab/trellis-contracts';
import { ChartTip, type TipRow } from '../_internal/chart/ChartTip.js';
import { BAR_RADIUS } from '../_internal/chart/bar.js';
import { chartColor } from '../_internal/chart/colors.js';
import { num, pct } from '../_internal/chart/format.js';
import { textWidth } from '../_internal/chart/frame.js';
import { useChartHover } from '../_internal/chart/hover.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx, isDev } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

/** 칸 사이 바탕색 간격(border.width.2) */
const GAP = 2;
/** 칸 안 글자 여백(가로 space.8 · 세로 space.6)과 줄 높이(type.caption) */
const PAD_X = 8;
const PAD_Y = 6;
const LINE = 16;

interface Cell {
  index: number;
  label: string;
  value: number;
  group: string | null;
  color: ChartColor;
  rect: LayoutRect;
}

export function Treemap({
  data,
  groupColors,
  color = 'series-1',
  unit,
  format = num,
  height = 240,
  ariaLabel,
  id,
  testID,
  className,
}: TreemapProps & { className?: string }) {
  const t = useMessages();
  const [rootRef, width] = useChartWidth();

  // 묶음은 처음 나온 순서. 묶음이 없는 칸은 이름 없는 묶음 하나다
  const groups: string[] = [];
  const members = new Map<string, number[]>();
  data.forEach((d, i) => {
    const g = d.group ?? '';
    const list = members.get(g);
    if (list) list.push(i);
    else {
      members.set(g, [i]);
      groups.push(g);
    }
  });
  const colorOf = (g: string): ChartColor => {
    if (!g || !groupColors) return color;
    const slot = groupColors[g];
    if (!slot && isDev)
      console.warn(`[trellis] Treemap 묶음 "${g}"의 색이 없어 compare로 그립니다.`);
    return slot ?? 'compare';
  };

  const layout = treemapLayout(
    groups.map((g) => members.get(g)!.map((i) => data[i]!.value)),
    { x: 0, y: 0, w: width, h: height },
  );
  const total = data.reduce(
    (s, d) => s + (Number.isFinite(d.value) && d.value > 0 ? d.value : 0),
    0,
  );

  // 칸마다 안쪽으로 GAP/2씩 줄여 이웃 칸 사이가 GAP이 되게 한다. 바깥 테두리 쪽은 줄이지 않는다
  const inset = (r: LayoutRect): LayoutRect => {
    const x0 = r.x > 0.5 ? r.x + GAP / 2 : r.x;
    const y0 = r.y > 0.5 ? r.y + GAP / 2 : r.y;
    const x1 = r.x + r.w < width - 0.5 ? r.x + r.w - GAP / 2 : r.x + r.w;
    const y1 = r.y + r.h < height - 0.5 ? r.y + r.h - GAP / 2 : r.y + r.h;
    return { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) };
  };

  const cells: Cell[] = [];
  groups.forEach((g, gi) => {
    const slot = colorOf(g);
    members.get(g)!.forEach((i, k) => {
      const r = layout.items[gi]?.[k];
      if (!r) return;
      const rect = inset(r);
      if (rect.w < 1 || rect.h < 1) return;
      const d = data[i]!;
      cells.push({ index: i, label: d.label, value: d.value, group: g || null, color: slot, rect });
    });
  });

  const { hover, layer } = useChartHover(rootRef, (px, py) => {
    const hit = cells.findIndex(
      (c) =>
        px >= c.rect.x && px <= c.rect.x + c.rect.w && py >= c.rect.y && py <= c.rect.y + c.rect.h,
    );
    return hit;
  });
  const active = hover ? cells[hover.index] : undefined;
  const valueText = (v: number) => `${format(v)}${unit ?? ''}`;
  // 묶음이 있으면 제목 = 칸 이름, 첫 줄 = 묶음. 없으면 첫 줄이 칸 이름이다
  const tipRows: TipRow[] = active
    ? [
        {
          name: active.group ?? active.label,
          value: valueText(active.value),
          color: chartColor(active.color),
        },
        { name: t('chart.share'), value: pct(active.value, total) },
      ]
    : [];

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-treemap', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
    >
      <svg
        className="tl-chart__svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        {...layer}
      >
        {cells.map((c) => {
          const { x, y, w, h } = c.rect;
          const value = format(c.value);
          // 이름과 값이 둘 다 들어갈 때만 글자를 쓴다. 아니면 툴팁 · 표에만 있다
          const fits =
            w >= Math.max(textWidth(c.label), textWidth(value)) + PAD_X * 2 &&
            h >= LINE * 2 + PAD_Y * 2;
          return (
            <g
              key={c.index}
              className="tl-treemap__cell"
              data-color={c.color}
              data-group={c.group ?? undefined}
            >
              <rect
                className="tl-treemap__area"
                x={x}
                y={y}
                width={w}
                height={h}
                rx={Math.min(BAR_RADIUS, w / 2, h / 2)}
                fill={chartColor(c.color)}
              />
              {fits && (
                <text className="tl-treemap__text" x={x + PAD_X} y={y + PAD_Y}>
                  <tspan
                    className="tl-treemap__name"
                    x={x + PAD_X}
                    dy={0}
                    dominantBaseline="hanging"
                  >
                    {c.label}
                  </tspan>
                  <tspan
                    className="tl-treemap__value"
                    x={x + PAD_X}
                    dy={LINE}
                    dominantBaseline="hanging"
                  >
                    {value}
                  </tspan>
                </text>
              )}
            </g>
          );
        })}
        {active && (
          <rect
            className="tl-treemap__active"
            x={active.rect.x + 1}
            y={active.rect.y + 1}
            width={Math.max(0, active.rect.w - 2)}
            height={Math.max(0, active.rect.h - 2)}
            rx={Math.min(BAR_RADIUS, active.rect.w / 2, active.rect.h / 2)}
            aria-hidden="true"
          />
        )}
      </svg>
      {hover && active && (
        <ChartTip
          x={hover.x}
          y={hover.y}
          boxWidth={width}
          boxHeight={height}
          title={active.group ? active.label : undefined}
          rows={tipRows}
        />
      )}
    </div>
  );
}
Treemap.displayName = TreemapContract.name;
