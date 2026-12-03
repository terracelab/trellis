import {
  arcPath,
  donutSlices,
  DonutContract,
  type DonutProps,
} from '@terracelab/trellis-contracts';
import { useRef } from 'react';
import { ChartTip } from '../_internal/chart/ChartTip.js';
import { chartColor, slotAt } from '../_internal/chart/colors.js';
import { num, pct } from '../_internal/chart/format.js';
import { useChartHover } from '../_internal/chart/hover.js';
import { cx, isDev } from '../_internal/cx.js';

/** 고리 바깥 · 안 반지름(반지름 대비). 두께 = 반지름의 28%(spec) */
const OUTER = 0.94;
const INNER = 0.66;
/** 조각 사이 바탕색 간격(border.width.2) */
const GAP = 2;
const TAU = Math.PI * 2;

export function Donut({
  data,
  unit,
  height = 200,
  centerLabel,
  centerValue,
  legend = true,
  format = num,
  ariaLabel,
  id,
  testID,
  className,
}: DonutProps & { className?: string }) {
  if (isDev && data.length > 6) console.warn('[trellis] Donut 조각은 5개 + 기타까지입니다.');
  const total = data.reduce((s, d) => s + d.value, 0);
  const slices = data.map((d, i) => ({ ...d, fill: chartColor(slotAt(i, d.color)) }));
  const size = height;
  const c = size / 2;
  const ro = c * OUTER;
  const ri = c * INNER;
  // 0 · 음수 조각은 그리지 않고 범례에만 둔다
  const arcs = donutSlices(data.map((d) => d.value));
  const drawn = arcs.filter((a) => a !== null).length;
  const ringRef = useRef<HTMLDivElement>(null);
  const { hover, layer } = useChartHover(ringRef, (x, y) => {
    const dx = x - c;
    const dy = y - c;
    const r = Math.hypot(dx, dy);
    if (r < ri || r > ro) return -1;
    let a = Math.atan2(dx, -dy);
    if (a < 0) a += TAU;
    return arcs.find((s) => s && a >= s.startAngle && a < s.endAngle)?.index ?? -1;
  });
  const hovered = hover ? slices[hover.index] : undefined;

  return (
    <div
      className={cx('tl-chart', 'tl-donut', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
      data-legend={legend || undefined}
      style={{ ['--tl-donut-size' as string]: `${height}px` }}
    >
      <div className="tl-donut__ring" ref={ringRef}>
        <svg
          className="tl-chart__svg tl-donut__svg"
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          aria-hidden="true"
          focusable="false"
          {...layer}
        >
          {arcs.map((a) =>
            a ? (
              <path
                key={a.index}
                className="tl-donut__slice"
                d={arcPath({
                  cx: c,
                  cy: c,
                  innerRadius: ri,
                  outerRadius: ro,
                  startAngle: a.startAngle,
                  endAngle: a.endAngle,
                  gap: drawn > 1 ? GAP : 0,
                })}
                fill={slices[a.index]!.fill}
              />
            ) : null,
          )}
        </svg>
        {(centerLabel || centerValue) && (
          <div className="tl-donut__center" aria-hidden="true">
            {centerValue && <strong className="tl-donut__value">{centerValue}</strong>}
            {centerLabel && <span className="tl-donut__label">{centerLabel}</span>}
          </div>
        )}
        {hover && hovered && (
          <ChartTip
            x={hover.x}
            y={hover.y}
            boxWidth={size}
            boxHeight={size}
            rows={[
              {
                name: hovered.label,
                value: `${format(hovered.value)}${unit ?? ''}`,
                color: hovered.fill,
              },
            ]}
          />
        )}
      </div>
      {legend && (
        <ul className="tl-donut__legend" role="list">
          {slices.map((d, i) => (
            <li key={`${d.label}-${i}`} className="tl-donut__item">
              <span
                className="tl-donut__swatch"
                style={{ background: d.fill }}
                aria-hidden="true"
              />
              <span className="tl-donut__name">{d.label}</span>
              <span className="tl-donut__num">
                {format(d.value)}
                {unit ?? ''}
              </span>
              <span className="tl-donut__pct">{pct(d.value, total)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
Donut.displayName = DonutContract.name;
