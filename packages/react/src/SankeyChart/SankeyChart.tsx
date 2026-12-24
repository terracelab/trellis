'use client';
import {
  sankeyBandPath,
  SankeyChartContract,
  sankeyLayout,
  type ChartColor,
  type SankeyChartProps,
  type SankeyLayout,
} from '@terracelab/trellis-contracts';
import { useRef, type PointerEvent } from 'react';
import { ChartTip, type TipRow } from '../_internal/chart/ChartTip.js';
import { chartColor } from '../_internal/chart/colors.js';
import { num, pct } from '../_internal/chart/format.js';
import { textWidth } from '../_internal/chart/frame.js';
import { useChartHover } from '../_internal/chart/hover.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx, isDev } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

/** 노드 막대 폭(space.12)과 같은 열 노드 사이(space.16, 한 줄 라벨이 겹치지 않는 간격) */
const NODE_W = 12;
const NODE_GAP = 16;
/** 노드와 라벨 사이, 이름과 값 사이 */
const LABEL_GAP = 6;
const NAME_GAP = 4;
/** 열 사이가 이보다 좁으면 끝 열 라벨에서 값을 뺀다(노드 폭 × 8) */
const MIN_STEP = 96;
/** 위아래 여백(끝 노드 라벨이 잘리지 않게) */
const PAD_Y = 8;

export function SankeyChart({
  nodes,
  flows,
  color = 'series-1',
  unit,
  format = num,
  height = 240,
  ariaLabel,
  id,
  testID,
  className,
}: SankeyChartProps & { className?: string }) {
  const t = useMessages();
  const [rootRef, width] = useChartWidth();
  const ids = nodes.map((n) => n.id);
  const slotOf = (i: number): ChartColor => nodes[i]?.color ?? color;

  if (isDev) {
    const known = new Set(ids);
    for (const f of flows)
      for (const end of [f.source, f.target])
        if (!known.has(end))
          console.warn(
            `[trellis] SankeyChart 흐름의 노드 "${end}"가 nodes에 없어 그리지 않습니다.`,
          );
  }

  // 1차 배치로 열을 알고, 끝 열 라벨 폭만큼 좌우를 비운 뒤 다시 놓는다
  const place = (w: number, h: number): SankeyLayout | null => {
    try {
      return sankeyLayout(ids, flows, {
        width: w,
        height: h,
        nodeWidth: NODE_W,
        nodeGap: NODE_GAP,
      });
    } catch (e) {
      if (isDev) console.error(`[trellis] SankeyChart ${(e as Error).message}`);
      return null;
    }
  };
  const plotH = Math.max(0, height - PAD_Y * 2);
  const first = place(Math.max(NODE_W, width), plotH);
  const valueText = (v: number) => format(v);
  // 라벨 폭: 이름 + 값. 열 사이가 MIN_STEP보다 좁아지면 끝 열 라벨은 이름만 쓴다(값은 툴팁 · 표)
  const labelW = (i: number, withValue: boolean) =>
    textWidth(nodes[i]!.label) +
    (withValue ? NAME_GAP + textWidth(valueText(first?.nodes[i]?.value ?? 0)) : 0);
  const last = (first?.columns ?? 1) - 1;
  const margins = (withValue: boolean) => {
    const edge = (c: number) =>
      first
        ? Math.max(
            0,
            ...first.nodes
              .filter((n) => n.value > 0 && n.column === c)
              .map((n) => labelW(n.index, withValue)),
          )
        : 0;
    const left = last > 0 ? edge(0) + LABEL_GAP : 0;
    const right = edge(last) + LABEL_GAP;
    const plotW = Math.max(NODE_W, width - left - right);
    return { left, plotW, step: last > 0 ? (plotW - NODE_W) / last : plotW };
  };
  const full = margins(true);
  const showValues = last === 0 || full.step >= MIN_STEP;
  const { left, plotW } = showValues ? full : margins(false);
  const lay = first ? place(plotW, plotH) : null;
  const step = last > 0 ? (plotW - NODE_W) / last : plotW;

  // 가리킨 노드(0 ~ n-1) 또는 띠(n + 흐름 순서)
  const target = useRef(-1);
  const { hover, layer } = useChartHover(rootRef, () => target.current);
  const remember = (e: PointerEvent<Element>) => {
    const el = e.target instanceof Element ? e.target.closest('[data-hit]') : null;
    target.current = el ? Number(el.getAttribute('data-hit')) : -1;
  };
  const n = nodes.length;
  const hoverNode = hover && hover.index < n ? hover.index : -1;
  const hoverBand = hover && hover.index >= n ? hover.index - n : -1;
  const band = hoverBand >= 0 ? lay?.bands[hoverBand] : null;
  const activeBand = (j: number) => {
    const b = lay?.bands[j];
    if (!b) return false;
    return j === hoverBand || b.source === hoverNode || b.target === hoverNode;
  };
  const activeNode = (i: number) =>
    i === hoverNode ||
    (band ? band.source === i || band.target === i : false) ||
    (hoverNode >= 0 &&
      (lay?.bands.some(
        (b) =>
          b &&
          ((b.source === hoverNode && b.target === i) ||
            (b.target === hoverNode && b.source === i)),
      ) ??
        false));

  const withUnit = (v: number) => `${valueText(v)}${unit ?? ''}`;
  let tipTitle = '';
  const tipRows: TipRow[] = [];
  if (lay && hoverNode >= 0) {
    const node = lay.nodes[hoverNode]!;
    tipTitle = nodes[hoverNode]!.label;
    if (node.inflow > 0) tipRows.push({ name: t('chart.inflow'), value: withUnit(node.inflow) });
    if (node.outflow > 0) tipRows.push({ name: t('chart.outflow'), value: withUnit(node.outflow) });
  } else if (lay && band) {
    tipTitle = `${nodes[band.source]!.label} → ${nodes[band.target]!.label}`;
    tipRows.push(
      {
        name: t('chart.flow'),
        value: withUnit(band.value),
        color: chartColor(slotOf(band.source)),
      },
      { name: t('chart.share'), value: pct(band.value, lay.nodes[band.source]!.outflow) },
    );
  }

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-sankey-chart', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
      data-focus={hover ? true : undefined}
    >
      <svg
        className="tl-chart__svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        onPointerMove={(e) => {
          remember(e);
          layer.onPointerMove(e);
        }}
        onPointerDown={(e) => {
          remember(e);
          layer.onPointerDown(e);
        }}
        onPointerLeave={layer.onPointerLeave}
      >
        {lay && (
          <g className="tl-sankey-chart__plot" transform={`translate(${left},${PAD_Y})`}>
            <g className="tl-sankey-chart__bands">
              {lay.bands.map((b, j) =>
                b ? (
                  <path
                    key={j}
                    className="tl-sankey-chart__band"
                    d={sankeyBandPath(b)}
                    fill={chartColor(slotOf(b.source))}
                    data-hit={n + j}
                    data-active={activeBand(j) || undefined}
                  />
                ) : null,
              )}
            </g>
            {lay.nodes.map((node) => {
              if (node.value <= 0 || node.h <= 0) return null;
              const i = node.index;
              // 첫 열은 왼쪽, 끝 열은 오른쪽, 가운데 열은 노드 오른쪽(열 사이에 들어갈 때만)
              const onLeft = node.column === 0 && last > 0;
              const fits =
                node.column === 0 ||
                node.column === last ||
                labelW(i, true) + LABEL_GAP * 2 <= step - NODE_W;
              const withValue = showValues || (node.column !== 0 && node.column !== last);
              const lx = onLeft ? node.x - LABEL_GAP : node.x + node.w + LABEL_GAP;
              return (
                <g
                  key={i}
                  className="tl-sankey-chart__node"
                  data-hit={i}
                  data-active={activeNode(i) || undefined}
                >
                  <rect
                    className="tl-sankey-chart__bar"
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height={Math.max(1, node.h)}
                    rx={Math.min(2, node.h / 2)}
                    fill={chartColor(slotOf(i))}
                  />
                  {fits && (
                    <text
                      className="tl-sankey-chart__label"
                      x={lx}
                      y={node.y + node.h / 2}
                      textAnchor={onLeft ? 'end' : 'start'}
                      dominantBaseline="central"
                    >
                      <tspan className="tl-sankey-chart__name">{nodes[i]!.label}</tspan>
                      {withValue && (
                        <tspan className="tl-sankey-chart__value" dx={NAME_GAP}>
                          {valueText(node.value)}
                        </tspan>
                      )}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}
      </svg>
      {hover && tipRows.length > 0 && (
        <ChartTip
          x={hover.x}
          y={hover.y}
          boxWidth={width}
          boxHeight={height}
          title={tipTitle}
          rows={tipRows}
        />
      )}
    </div>
  );
}
SankeyChart.displayName = SankeyChartContract.name;
