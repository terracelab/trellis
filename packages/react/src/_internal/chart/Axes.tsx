'use client';
// 축 · 격자(D-162). 격자는 chart.grid 가로선만, 축 글자는 chart.axis + type.caption + 고정폭 숫자(charts.css).
// 축선 · 눈금선은 그리지 않는다.
import type { PlotBox } from './frame.js';
import { visibleXLabels, X_LABEL_GAP } from './frame.js';

/** 가로 격자선. ys는 SVG y 좌표 */
export function GridLines({ box, ys }: { box: PlotBox; ys: readonly number[] }) {
  return (
    <g className="tl-chart__grid" aria-hidden="true">
      {ys.map((y, i) => (
        <line key={i} x1={box.left} x2={box.right} y1={y} y2={y} />
      ))}
    </g>
  );
}

/** 세로 격자선(가로 막대의 값 축). xs는 SVG x 좌표 */
export function GridColumns({ box, xs }: { box: PlotBox; xs: readonly number[] }) {
  return (
    <g className="tl-chart__grid" aria-hidden="true">
      {xs.map((x, i) => (
        <line key={i} x1={x} x2={x} y1={box.top} y2={box.bottom} />
      ))}
    </g>
  );
}

/** y축 라벨: x(축 오른쪽 끝)에 오른쪽 맞춤 */
export function YTicks({ x, ticks }: { x: number; ticks: readonly { y: number; text: string }[] }) {
  return (
    <g className="tl-chart__axis tl-chart__axis--y" aria-hidden="true">
      {ticks.map((t, i) => (
        <text
          key={i}
          className="tl-chart__tick"
          x={x}
          y={t.y}
          textAnchor="end"
          dominantBaseline="central"
        >
          {t.text}
        </text>
      ))}
    </g>
  );
}

/**
 * x축 라벨: y(글자 위쪽)에 가운데 맞춤. 겹치면 첫 · 끝을 남기고 같은 간격으로 솎는다(390 폭).
 * all이면 솎지 않는다(범주가 적은 막대 차트).
 */
export function XTicks({
  y,
  labels,
  all = false,
  gap = X_LABEL_GAP,
}: {
  y: number;
  labels: readonly { x: number; text: string; caption?: string | undefined }[];
  all?: boolean;
  gap?: number;
}) {
  const keep = all
    ? labels.map((_, i) => i)
    : visibleXLabels(
        labels.map((l) => ({ position: l.x, text: l.text })),
        gap,
      );
  return (
    <g className="tl-chart__axis tl-chart__axis--x" aria-hidden="true">
      {keep.map((i) => {
        const l = labels[i]!;
        return (
          <g key={i} transform={`translate(${l.x},${y})`}>
            <text className="tl-chart__tick" textAnchor="middle" dominantBaseline="hanging">
              {l.text}
            </text>
            {l.caption && (
              <text
                className="tl-chart__tick-caption"
                dy={14}
                textAnchor="middle"
                dominantBaseline="hanging"
              >
                {l.caption}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
