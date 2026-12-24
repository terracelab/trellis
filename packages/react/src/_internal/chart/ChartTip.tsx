'use client';
// 차트 툴팁(D-162). 내용은 제목 · 계열 줄 · 합계 줄이다. 모양은 charts.css.
// 위치는 포인터 옆이고, 차트 상자를 넘으면 반대쪽으로 뒤집는다. hover와 터치에서 같은 내용이다.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export interface TipRow {
  name: ReactNode;
  value: ReactNode;
  /** 계열 스와치 색(CSS 변수). 합계 줄은 비운다 */
  color?: string | undefined;
}

export function ChartTipContent({ title, rows }: { title?: ReactNode; rows: readonly TipRow[] }) {
  return (
    <>
      {title !== undefined && title !== null && title !== '' && (
        <div className="tl-chart-tooltip__label">{title}</div>
      )}
      <dl className="tl-chart-tooltip__rows">
        {rows.map((it, i) => (
          <div className="tl-chart-tooltip__row" key={i}>
            <dt>
              {it.color && (
                <span className="tl-chart-tooltip__swatch" style={{ background: it.color }} />
              )}
              {it.name}
            </dt>
            <dd>{it.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** 포인터와 툴팁 사이 거리 */
export const TIP_OFFSET = 12;

/**
 * 툴팁 왼쪽 위 좌표. 기본은 포인터 오른쪽 아래이고, 상자를 넘으면 왼쪽 · 위로 뒤집는다.
 * 뒤집어도 넘치면 상자 안으로 붙인다(상자보다 크면 왼쪽 · 위 끝).
 */
export function placeTip({
  x,
  y,
  width,
  height,
  boxWidth,
  boxHeight,
  offset = TIP_OFFSET,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  boxWidth: number;
  boxHeight: number;
  offset?: number;
}): { left: number; top: number; flipX: boolean; flipY: boolean } {
  let left = x + offset;
  let flipX = false;
  if (left + width > boxWidth) {
    left = x - offset - width;
    flipX = true;
  }
  left = Math.max(0, Math.min(left, boxWidth - width));
  let top = y + offset;
  let flipY = false;
  if (top + height > boxHeight) {
    top = y - offset - height;
    flipY = true;
  }
  top = Math.max(0, Math.min(top, boxHeight - height));
  return { left, top, flipX, flipY };
}

/** 차트 루트(position: relative) 안에 띄우는 툴팁. 크기를 잰 뒤 자리를 고친다 */
export function ChartTip({
  x,
  y,
  boxWidth,
  boxHeight,
  title,
  rows,
}: {
  x: number;
  y: number;
  boxWidth: number;
  boxHeight: number;
  title?: ReactNode;
  rows: readonly TipRow[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (w !== size.w || h !== size.h) setSize({ w, h });
  });
  if (rows.length === 0) return null;
  const p = placeTip({ x, y, width: size.w, height: size.h, boxWidth, boxHeight });
  return (
    <div
      ref={ref}
      className="tl-chart-tooltip tl-chart__tip"
      role="presentation"
      data-flip-x={p.flipX || undefined}
      data-flip-y={p.flipY || undefined}
      style={{ left: p.left, top: p.top }}
    >
      <ChartTipContent title={title} rows={rows} />
    </div>
  );
}
