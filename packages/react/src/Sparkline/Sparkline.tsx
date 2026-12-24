'use client';
import { SparklineContract, type SparklineProps } from '@terracelab/trellis-contracts';
import { useId, useRef } from 'react';
import { chartColor } from '../_internal/chart/colors.js';
import { useChartTween } from '../_internal/chart/tween.js';
import { cx } from '../_internal/cx.js';

/** 프레임 안의 위아래 끝 키(점 키와 겹치지 않게 \u0000으로 시작) */
const LO = '\u0000lo';
const HI = '\u0000hi';

/** Catmull-Rom → 베지어 */
export function smoothPath(points: readonly (readonly [number, number])[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M${points[0]![0]},${points[0]![1]}`;
  let d = `M${points[0]![0]},${points[0]![1]}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(i - 1, 0)]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[Math.min(i + 2, points.length - 1)]!;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((n) => n.toFixed(1)).join(',')} ${c2.map((n) => n.toFixed(1)).join(',')} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export function Sparkline({
  data,
  width = 112,
  height = 32,
  area = true,
  color = 'series-1',
  animateChanges = false,
  ariaLabel,
  id,
  testID,
  className,
}: SparklineProps & { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const pad = 3;
  const n = Math.max(data.length, 2);
  const values = data.length >= 2 ? data : [data[0] ?? 0, data[0] ?? 0];
  const min = Math.min(...values);
  const max = Math.max(...values);
  // 값이 바뀌면(animateChanges) 점마다 이전 값에서 새 값으로 옮기고 위아래 끝도 함께 옮긴다.
  // 점 수가 바뀌면 옮기지 않고 새 값으로 바로 그린다(D-172)
  const ref = useRef<SVGSVGElement>(null);
  const target: Record<string, number> = { [LO]: min, [HI]: max };
  values.forEach((v, i) => {
    target[`${i}`] = v;
  });
  const { frame } = useChartTween(target, {
    animate: animateChanges,
    host: ref,
    xs: values.map((_, i) => i),
  });
  const lo = frame[LO] ?? min;
  const span = (frame[HI] ?? max) - lo || 1;
  const pts = values.map(
    (v, i) =>
      [
        Math.round((pad + ((width - pad * 2) * i) / (n - 1)) * 10) / 10,
        Math.round((pad + (height - pad * 2) * (1 - ((frame[`${i}`] ?? v) - lo) / span)) * 10) / 10,
      ] as const,
  );
  const line = smoothPath(pts);
  const last = pts[pts.length - 1]!;
  const stroke = chartColor(color);
  return (
    <svg
      ref={ref}
      className={cx('tl-sparkline', className)}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
    >
      {area && (
        <>
          <defs>
            <linearGradient id={`${uid}-a`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.18} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path
            d={`${line} L${last[0]},${height - pad} L${pts[0]![0]},${height - pad} Z`}
            fill={`url(#${uid}-a)`}
          />
        </>
      )}
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last[0]} cy={last[1]} r={2.5} fill={stroke} />
    </svg>
  );
}
Sparkline.displayName = SparklineContract.name;
