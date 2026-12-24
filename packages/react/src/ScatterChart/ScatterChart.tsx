'use client';
import {
  linearScale,
  nearestPoint,
  niceTicks,
  ScatterChartContract,
  sizeScale,
  valueMean,
  type ChartColor,
  type ScatterAxis,
  type ScatterChartProps,
} from '@terracelab/trellis-contracts';
import { GridLines, XTicks, YTicks } from '../_internal/chart/Axes.js';
import { ChartTip, type TipRow } from '../_internal/chart/ChartTip.js';
import { chartColor } from '../_internal/chart/colors.js';
import { axisWidth, num } from '../_internal/chart/format.js';
import { plotBox } from '../_internal/chart/frame.js';
import { useChartHover } from '../_internal/chart/hover.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx, isDev } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

/** 축 글자와 그림 사이 */
const TICK_GAP = 8;
/**
 * 점 반지름. 크기 필드가 없으면 POINT, 있으면 넓이 비례로 POINT_MIN ~ POINT_MAX.
 * SVG 좌표라 CSS 변수를 쓸 수 없다. 차트 점 크기 semantic 토큰이 생기면 그 값으로 바꾼다(PH-10 제안)
 */
export const SCATTER_POINT = 4;
export const SCATTER_POINT_MIN = 3;
export const SCATTER_POINT_MAX = 16;
/** 포인터에서 이 거리 안의 점만 고른다 */
const HIT = 24;
/** 같은 자리 점 이름은 이만큼만 툴팁 제목에 적는다 */
const SAME_NAMES = 3;

type Row = Record<string, unknown>;

interface Dot {
  index: number;
  label: string;
  x: number;
  y: number;
  size: number | null;
  group: string | null;
  color: ChartColor;
}

const numberAt = (row: Row, key: string): number | null => {
  const v = row[key];
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
};

const withUnit = (label: string, unit?: string) => (unit ? `${label}(${unit})` : label);

export function ScatterChart<T extends object>({
  data,
  name,
  x,
  y,
  size,
  group,
  color = 'series-1',
  height = 240,
  ariaLabel,
  id,
  testID,
  className,
}: ScatterChartProps<T> & { className?: string }) {
  const t = useMessages();
  const [rootRef, width] = useChartWidth();
  const xf = x.format ?? num;
  const yf = y.format ?? num;
  const sf = size?.format ?? num;

  const dots: Dot[] = [];
  (data as readonly Row[]).forEach((row, index) => {
    const xv = numberAt(row, x.key);
    const yv = numberAt(row, y.key);
    if (xv === null || yv === null) return;
    const g = group ? String(row[group.key] ?? '') : null;
    let c = color;
    if (group && g !== null) {
      const slot = group.colors[g];
      if (!slot && isDev)
        console.warn(`[trellis] ScatterChart 묶음 "${g}"의 색이 없어 compare로 그립니다.`);
      c = slot ?? 'compare';
    }
    dots.push({
      index,
      label: String(row[name] ?? ''),
      x: xv,
      y: yv,
      size: size ? numberAt(row, size.key) : null,
      group: g,
      color: c,
    });
  });

  const refValue = (axis: ScatterAxis, values: number[]) =>
    axis.reference === 'mean' ? valueMean(values) : (axis.reference ?? null);
  const xRef = refValue(
    x,
    dots.map((d) => d.x),
  );
  const yRef = refValue(
    y,
    dots.map((d) => d.y),
  );

  // 축은 데이터 범위에 맞춘다(0을 꼭 넣지 않는다). 기준선도 범위 안에 들인다
  const span = (values: number[], ref: number | null): [number, number] => {
    const all = ref === null ? values : [...values, ref];
    return all.length ? [Math.min(...all), Math.max(...all)] : [0, 0];
  };
  const [x0, x1] = span(
    dots.map((d) => d.x),
    xRef,
  );
  const [y0, y1] = span(
    dots.map((d) => d.y),
    yRef,
  );
  const xNice = niceTicks(x0, x1, { count: 5 });
  const yNice = niceTicks(y0, y1, { count: 4 });

  const radius = size
    ? sizeScale(
        dots.map((d) => d.size),
        [SCATTER_POINT_MIN, SCATTER_POINT_MAX],
      )
    : null;
  const rOf = (d: Dot) => (radius ? radius.map(d.size) : SCATTER_POINT);
  const rMax = radius ? SCATTER_POINT_MAX : SCATTER_POINT;

  const yTickText = yNice.ticks.map(yf);
  const box = plotBox(width, height, {
    // 위: y축 이름, 아래: x 눈금 + x축 이름
    top: 24,
    right: Math.max(12, rMax + 4),
    bottom: 44,
    left: Math.max(axisWidth(yTickText), rMax + 4),
  });
  const xs = linearScale(xNice.domain, [box.left, box.right]);
  const ys = linearScale(yNice.domain, [box.bottom, box.top]);
  const placed = dots.map((d) => ({ ...d, px: xs.map(d.x), py: ys.map(d.y), r: rOf(d) }));

  const { hover, layer } = useChartHover(rootRef, (px, py) =>
    nearestPoint(
      placed.map((p) => ({ x: p.px, y: p.py })),
      px,
      py,
      HIT,
    ),
  );
  const active = hover ? placed[hover.index] : undefined;
  // 같은 자리(같은 x · y 값) 점들: 툴팁 제목에 이름을 함께 적는다
  const same = active ? placed.filter((p) => p.x === active.x && p.y === active.y) : [];

  const tipTitle =
    same.length <= SAME_NAMES
      ? same.map((p) => p.label).join(', ')
      : t('chart.andMore', {
          names: same
            .slice(0, SAME_NAMES - 1)
            .map((p) => p.label)
            .join(', '),
          count: same.length - (SAME_NAMES - 1),
        });
  const tipRows: TipRow[] = active
    ? [
        ...(group && active.group !== null
          ? [{ name: group.label, value: active.group, color: chartColor(active.color) }]
          : []),
        { name: x.label, value: `${xf(active.x)}${x.unit ?? ''}` },
        { name: y.label, value: `${yf(active.y)}${y.unit ?? ''}` },
        ...(size && same.every((p) => p.size === active.size)
          ? [
              {
                name: size.label,
                value: active.size === null ? '–' : `${sf(active.size)}${size.unit ?? ''}`,
              },
            ]
          : []),
      ]
    : [];

  // 큰 점을 먼저 그려 작은 점이 위에 남는다
  const order = [...placed].sort((a, b) => b.r - a.r || a.index - b.index);
  const xRefPos = xRef === null ? null : xs.map(xRef);
  const yRefPos = yRef === null ? null : ys.map(yRef);
  const refText = (axis: ScatterAxis, v: number, f: (n: number) => string) =>
    axis.referenceLabel ??
    (axis.reference === 'mean' ? t('chart.mean', { value: f(v) }) : `${f(v)}${axis.unit ?? ''}`);

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-scatter-chart', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
      data-sized={size ? true : undefined}
    >
      <svg
        className="tl-chart__svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        {...layer}
      >
        <GridLines box={box} ys={yNice.ticks.map(ys.map)} />
        <YTicks
          x={box.left - TICK_GAP}
          ticks={yNice.ticks.map((v, i) => ({ y: ys.map(v), text: yTickText[i]! }))}
        />
        <XTicks
          y={box.bottom + TICK_GAP}
          labels={xNice.ticks.map((v) => ({ x: xs.map(v), text: xf(v) }))}
        />
        <text
          className="tl-chart__axis-title"
          x={0}
          y={0}
          dominantBaseline="hanging"
          aria-hidden="true"
        >
          {withUnit(y.label, y.unit)}
        </text>
        <text
          className="tl-chart__axis-title"
          x={box.right}
          y={height}
          textAnchor="end"
          aria-hidden="true"
        >
          {withUnit(x.label, x.unit)}
        </text>
        {xRef !== null && xRefPos !== null && (
          <g className="tl-scatter-chart__reference" data-axis="x">
            <line
              className="tl-chart__rule"
              x1={xRefPos}
              x2={xRefPos}
              y1={box.top}
              y2={box.bottom}
            />
            <text
              className="tl-chart__label"
              x={xRefPos + 4}
              y={box.top}
              dominantBaseline="hanging"
            >
              {refText(x, xRef, xf)}
            </text>
          </g>
        )}
        {yRef !== null && yRefPos !== null && (
          <g className="tl-scatter-chart__reference" data-axis="y">
            <line
              className="tl-chart__rule"
              x1={box.left}
              x2={box.right}
              y1={yRefPos}
              y2={yRefPos}
            />
            <text className="tl-chart__label" x={box.right} y={yRefPos - 4} textAnchor="end">
              {refText(y, yRef, yf)}
            </text>
          </g>
        )}
        <g className="tl-scatter-chart__points">
          {order.map((p) => (
            <circle
              key={p.index}
              className="tl-scatter-chart__point"
              cx={p.px}
              cy={p.py}
              r={p.r}
              fill={chartColor(p.color)}
              data-group={p.group ?? undefined}
            />
          ))}
        </g>
        {active && (
          <circle
            className="tl-scatter-chart__active"
            cx={active.px}
            cy={active.py}
            r={active.r + 2}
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
          title={tipTitle}
          rows={tipRows}
        />
      )}
    </div>
  );
}
ScatterChart.displayName = ScatterChartContract.name;
