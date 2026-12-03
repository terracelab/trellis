import {
  bandScale,
  linearScale,
  nearestIndex,
  niceTicks,
  WaterfallChartContract,
  type WaterfallChartProps,
  type WaterfallStep,
} from '@terracelab/trellis-contracts';
import { GridLines, XTicks, YTicks } from '../_internal/chart/Axes.js';
import { barPath } from '../_internal/chart/bar.js';
import { ChartTip } from '../_internal/chart/ChartTip.js';
import { chartColor } from '../_internal/chart/colors.js';
import { axisWidth, formatCompactWon, num, signed, tickSteps } from '../_internal/chart/format.js';
import { plotBox } from '../_internal/chart/frame.js';
import { HoverGuide, useChartHover } from '../_internal/chart/hover.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx, isDev } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

export interface WaterfallRow {
  label: string;
  caption?: string;
  kind: WaterfallStep['kind'];
  /** 막대 아래 끝 값(받침). 막대는 [base, base + size] 구간이다 */
  base: number;
  /** 막대 길이 */
  size: number;
  value: number;
  /** 이 단계까지의 누계 */
  cumulative: number;
  direction: 'up' | 'down' | 'flat';
}

/** 누계를 계산해 막대(받침 + 길이)로 바꾼다. total 단계는 누계를 그린다 */
export function buildWaterfall(steps: readonly WaterfallStep[]): WaterfallRow[] {
  let cum = 0;
  return steps.map((s) => {
    if (s.kind === 'start') {
      cum = s.value;
      return { ...s, base: 0, size: s.value, cumulative: cum, direction: 'flat' as const };
    }
    if (s.kind === 'total') {
      if (isDev && Math.round(s.value) !== Math.round(cum))
        console.warn(`[trellis] WaterfallChart total(${s.value})이 누계(${cum})와 다릅니다.`);
      return { ...s, base: 0, size: cum, cumulative: cum, direction: 'flat' as const };
    }
    const prev = cum;
    cum += s.value;
    return {
      ...s,
      base: Math.min(prev, cum),
      size: Math.abs(s.value),
      cumulative: cum,
      direction:
        s.value > 0 ? ('up' as const) : s.value < 0 ? ('down' as const) : ('flat' as const),
    };
  });
}

/** 막대가 차지하는 값 구간 [아래, 위]. start · total은 0에서 누계까지(음수면 아래로) */
function interval(r: WaterfallRow): [number, number] {
  const a = r.base;
  const b = r.base + r.size;
  return a <= b ? [a, b] : [b, a];
}

const TICK_GAP = 8;
/** 막대 두께 상한(옛 maxBarSize 40) */
const MAX_WATERFALL_BAR = 40;

export function WaterfallChart({
  steps,
  unit,
  height = 220,
  format = num,
  polarity = 'updown',
  reference,
  ariaLabel,
  id,
  testID,
  className,
}: WaterfallChartProps & { className?: string }) {
  const t = useMessages();
  const [rootRef, width] = useChartWidth();
  const rows = buildWaterfall(steps);
  const hasCaption = rows.some((r) => r.caption);
  const fillOf = (r: WaterfallRow) => {
    if (r.kind !== 'delta') return chartColor('series-1');
    if (polarity === 'neutral') return 'var(--tl-color-chart-heat-3)';
    return chartColor(r.direction === 'down' ? 'expense' : 'income');
  };
  // 눈금을 직접 정하고 그 글자로 축 폭을 잰다. 막대 끝값(1.1억)보다 눈금(7,500만)이 길 수 있다
  const spans = rows.map(interval);
  const lo = Math.min(0, ...spans.map((s) => s[0]));
  const hi = Math.max(0, ...spans.map((s) => s[1]));
  const nice = niceTicks(lo, hi, { count: 4, ...tickSteps(formatCompactWon) });
  const yW = axisWidth(nice.ticks.map(formatCompactWon));
  const box = plotBox(width, height, {
    top: 12,
    right: reference ? 56 : 12,
    bottom: hasCaption ? 56 : 24,
    left: yW,
  });
  const band = bandScale(rows.length, [box.left, box.right], {
    paddingInner: 0.3,
    paddingOuter: 0.15,
  });
  const y = linearScale(nice.domain, [box.bottom, box.top]);
  const thick = Math.min(band.bandwidth, MAX_WATERFALL_BAR);
  const refY =
    reference && reference.value >= nice.domain[0] && reference.value <= nice.domain[1]
      ? y.map(reference.value)
      : null;

  const { hover, layer } = useChartHover(rootRef, (px, py) => {
    if (px < box.left || px > box.right || py < box.top || py > box.bottom) return -1;
    return nearestIndex(px, band);
  });
  const hovered = hover ? rows[hover.index] : undefined;

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-waterfall-chart', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
      data-polarity={polarity}
    >
      <svg
        className="tl-chart__svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        {...layer}
      >
        <GridLines box={box} ys={nice.ticks.map(y.map)} />
        {hover && <HoverGuide box={box} x={band.center(hover.index)} band={band.step} />}
        <YTicks
          x={box.left - TICK_GAP}
          ticks={nice.ticks.map((v) => ({ y: y.map(v), text: formatCompactWon(v) }))}
        />
        <XTicks
          y={box.bottom + TICK_GAP}
          all
          labels={rows.map((r, i) => ({ x: band.center(i), text: r.label, caption: r.caption }))}
        />
        {/* 단계 사이 연결선: 앞 막대의 누계 높이에서 다음 막대까지 */}
        <g className="tl-waterfall-chart__connectors" aria-hidden="true">
          {rows.slice(0, -1).map((r, i) => {
            const cy = y.map(r.cumulative);
            return (
              <line
                key={i}
                className="tl-waterfall-chart__connector"
                x1={band.center(i) + thick / 2}
                x2={band.center(i + 1) - thick / 2}
                y1={cy}
                y2={cy}
              />
            );
          })}
        </g>
        <g className="tl-waterfall-chart__bars">
          {rows.map((r, i) => {
            const [a, b] = spans[i]!;
            const top = y.map(b);
            const bottom = y.map(a);
            // 0선 아래에만 있는 막대(음수 누계)는 아래 끝을 둥글린다
            const below = b <= 0 && a < 0;
            return (
              <path
                key={i}
                className="tl-chart__bar tl-waterfall-chart__bar"
                data-kind={r.kind}
                data-direction={r.direction}
                data-negative={below || undefined}
                d={barPath(
                  band.center(i) - thick / 2,
                  top,
                  thick,
                  bottom - top,
                  below ? 'bottom' : 'top',
                )}
                fill={fillOf(r)}
              />
            );
          })}
        </g>
        {reference && refY !== null && (
          <g className="tl-waterfall-chart__reference">
            <line className="tl-chart__rule" x1={box.left} x2={box.right} y1={refY} y2={refY} />
            <text
              className="tl-chart__label"
              x={box.right + 5}
              y={refY}
              textAnchor="start"
              dominantBaseline="central"
            >
              {reference.label}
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
          title={hovered.label}
          rows={[
            {
              name: hovered.kind === 'delta' ? t('chart.delta') : t('common.value'),
              value: `${hovered.kind === 'delta' ? signed(hovered.value) : format(hovered.value)}${unit ?? ''}`,
            },
            { name: t('chart.cumulative'), value: `${format(hovered.cumulative)}${unit ?? ''}` },
          ]}
        />
      )}
    </div>
  );
}
WaterfallChart.displayName = WaterfallChartContract.name;
