'use client';
import {
  binLabel,
  binValues,
  formatAmount,
  formatPercent,
  HistogramContract,
  linearScale,
  niceTicks,
  type HistogramProps,
} from '@terracelab/trellis-contracts';
import { GridLines, XTicks, YTicks } from '../_internal/chart/Axes.js';
import { barPath, MAX_BAR } from '../_internal/chart/bar.js';
import { ChartTip } from '../_internal/chart/ChartTip.js';
import { chartColor } from '../_internal/chart/colors.js';
import { axisWidth, tickSteps } from '../_internal/chart/format.js';
import { plotBox } from '../_internal/chart/frame.js';
import { HoverGuide, useChartHover } from '../_internal/chart/hover.js';
import { useChartTween } from '../_internal/chart/tween.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

/** 축 글자와 그림 사이 */
const TICK_GAP = 8;
/** 막대 사이 바탕색 간격(charts/README `border.width.2`) */
const BAR_GAP = 2;
/** 프레임 안의 y 끝 키(구간 키와 겹치지 않게 \u0000으로 시작) */
const LO = '\u0000lo';
const HI = '\u0000hi';

type Row = Record<string, unknown>;

export function Histogram<T extends object>({
  data,
  field,
  bins = 8,
  binWidth,
  unit,
  label,
  countUnit,
  color = 'series-1',
  reference,
  format,
  height = 240,
  animateChanges = false,
  ariaLabel,
  id,
  testID,
  className,
}: HistogramProps<T> & { className?: string }) {
  const t = useMessages();
  const [rootRef, width] = useChartWidth();
  const values = (data as readonly (number | Row)[]).map((d) => {
    if (typeof d === 'number') return d;
    const v = field ? d[field] : undefined;
    return typeof v === 'number' ? v : null;
  });
  const result = binValues(values, {
    count: bins,
    ...(binWidth !== undefined ? { width: binWidth } : {}),
    ...(format ? tickSteps(format) : {}),
  });
  const f = format ?? ((v: number) => formatAmount(v, { digits: result.decimals }));
  const labelOf = (i: number) =>
    binLabel(result.bins[i]!, {
      format: f,
      unit: unit ?? '',
      integer: result.integer,
    });
  const fill = chartColor(color);
  const single = result.bins.length === 1 && result.step === 0;

  const maxCount = Math.max(0, ...result.bins.map((b) => b.count));
  const yNice = niceTicks(0, maxCount, { count: 4, integer: true });
  const yText = yNice.ticks.map((v) => formatAmount(v));
  const box = plotBox(width, height, {
    top: 12,
    right: 16,
    bottom: label ? 44 : 28,
    left: axisWidth(yText),
  });
  const first = result.bins[0];
  const lastBin = result.bins.at(-1);
  // 값이 모두 같으면 구간 하나를 가운데 막대 하나로 그린다
  const domain: [number, number] = first && lastBin && !single ? [first.x0, lastBin.x1] : [0, 1];
  const xs = linearScale(domain, [box.left, box.right]);
  const ys = linearScale(yNice.domain, [box.bottom, box.top]);

  // 값이 바뀌면(animateChanges) 시작값이 같은 구간끼리 건수를 옮기고 y 끝도 함께 옮긴다.
  // 구간 자리 · 눈금 · 툴팁은 새 값 그대로다(D-172)
  const binKey = (x0: number) => `x${x0}`;
  const target: Record<string, number> = { [LO]: yNice.domain[0], [HI]: yNice.domain[1] };
  for (const b of result.bins) target[binKey(b.x0)] = b.count;
  const { frame } = useChartTween(target, { animate: animateChanges, host: rootRef });
  const ym = linearScale(
    [frame[LO] ?? yNice.domain[0], frame[HI] ?? yNice.domain[1]],
    [box.bottom, box.top],
  );

  const bars = result.bins.map((b) => {
    if (single) {
      const w = Math.min(MAX_BAR * 2, box.width / 3);
      const c = (box.left + box.right) / 2;
      return { x0: c - w / 2, x1: c + w / 2, count: b.count };
    }
    return { x0: xs.map(b.x0), x1: xs.map(b.x1), count: b.count };
  });

  const { hover, layer } = useChartHover(rootRef, (px, py) => {
    if (py < box.top || py > box.bottom) return -1;
    return bars.findIndex(
      (b, i) => px >= b.x0 && (px < b.x1 || (i === bars.length - 1 && px <= b.x1)),
    );
  });
  const hovered = hover ? result.bins[hover.index] : undefined;
  const hoveredBar = hover ? bars[hover.index] : undefined;

  const edges = single ? [] : [...result.bins.map((b) => b.x0), ...(lastBin ? [lastBin.x1] : [])];
  const refX =
    reference && !single && reference.value >= domain[0] && reference.value <= domain[1]
      ? xs.map(reference.value)
      : null;

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-histogram', className)}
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
        <GridLines box={box} ys={yNice.ticks.map(ys.map)} />
        {hover && hoveredBar && (
          <HoverGuide
            box={box}
            x={(hoveredBar.x0 + hoveredBar.x1) / 2}
            band={hoveredBar.x1 - hoveredBar.x0}
          />
        )}
        <YTicks
          x={box.left - TICK_GAP}
          ticks={yNice.ticks.map((v, i) => ({ y: ys.map(v), text: yText[i]! }))}
        />
        <XTicks
          y={box.bottom + TICK_GAP}
          labels={
            single
              ? [{ x: (box.left + box.right) / 2, text: labelOf(0) }]
              : edges.map((v) => ({ x: xs.map(v), text: f(v) }))
          }
        />
        {label && (
          <text
            className="tl-chart__axis-title"
            x={box.right}
            y={height}
            textAnchor="end"
            aria-hidden="true"
          >
            {unit ? `${label}(${unit})` : label}
          </text>
        )}
        <g className="tl-histogram__bars">
          {bars.map((b, i) => {
            const top = ym.map(frame[binKey(result.bins[i]!.x0)] ?? b.count);
            return (
              <path
                key={i}
                className="tl-chart__bar tl-histogram__bar"
                d={barPath(b.x0 + BAR_GAP / 2, top, b.x1 - b.x0 - BAR_GAP, box.bottom - top, 'top')}
                fill={fill}
              />
            );
          })}
        </g>
        {reference && refX !== null && (
          <g className="tl-histogram__reference">
            <line className="tl-chart__rule" x1={refX} x2={refX} y1={box.top} y2={box.bottom} />
            <text className="tl-chart__label" x={refX + 4} y={box.top} dominantBaseline="hanging">
              {reference.label ?? `${f(reference.value)}${unit ?? ''}`}
            </text>
          </g>
        )}
      </svg>
      {hover && hovered && (
        <ChartTip
          x={hover.x}
          y={hover.y}
          boxWidth={width}
          boxHeight={height}
          title={labelOf(hover.index)}
          rows={[
            {
              name: t('chart.count'),
              value: `${formatAmount(hovered.count)}${countUnit ?? ''}`,
              color: fill,
            },
            { name: t('chart.share'), value: formatPercent(hovered.share) },
          ]}
        />
      )}
    </div>
  );
}
Histogram.displayName = HistogramContract.name;
