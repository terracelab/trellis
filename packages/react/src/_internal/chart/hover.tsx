'use client';
// 호버 레이어(D-162). 차트 SVG가 포인터 이벤트를 받아 pick(x, y)으로 행(또는 점)을 고른다.
// 마우스 · 펜은 따라가고 벗어나면 닫힌다. 터치는 누른 행에 고정되고 차트 바깥을 누르면 닫힌다.
import { useEffect, useState, type PointerEvent, type RefObject } from 'react';
import type { PlotBox } from './frame.js';

export interface ChartHover {
  /** 고른 행 · 점 인덱스 */
  index: number;
  /** 차트 루트 기준 포인터 좌표 */
  x: number;
  y: number;
  /** 터치로 고정했는가 */
  pinned: boolean;
}

export function useChartHover(
  rootRef: RefObject<HTMLElement | null>,
  pick: (x: number, y: number) => number,
) {
  const [hover, setHover] = useState<ChartHover | null>(null);
  const pinned = hover?.pinned ?? false;

  useEffect(() => {
    if (!pinned) return;
    const close = (e: Event) => {
      const root = rootRef.current;
      if (root && e.target instanceof Node && root.contains(e.target)) return;
      setHover(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [pinned, rootRef]);

  const update = (e: PointerEvent<Element>, pin: boolean) => {
    const r = rootRef.current?.getBoundingClientRect();
    const x = e.clientX - (r?.left ?? 0);
    const y = e.clientY - (r?.top ?? 0);
    const index = pick(x, y);
    setHover(index < 0 ? null : { index, x, y, pinned: pin });
  };

  /** 차트 <svg>(칸 차트는 격자 <div>)에 펼친다 */
  const layer = {
    onPointerMove: (e: PointerEvent<Element>) => {
      if (e.pointerType === 'touch') return;
      update(e, false);
    },
    onPointerLeave: (e: PointerEvent<Element>) => {
      if (e.pointerType === 'touch') return;
      setHover((h) => (h?.pinned ? h : null));
    },
    onPointerDown: (e: PointerEvent<Element>) => {
      if (e.pointerType !== 'touch') return;
      update(e, true);
    },
  };

  return { hover, layer, close: () => setHover(null) };
}

/** 가리킨 행의 안내선: 선 · 영역 차트는 세로 점선, 막대 차트는 옅은 열 면 */
export function HoverGuide({
  box,
  x,
  band,
  horizontal = false,
}: {
  box: PlotBox;
  /** 행 가운데(가로 막대면 y) */
  x: number;
  /** 막대 차트의 열 폭(없으면 세로선) */
  band?: number;
  /** 가로 막대: 열 면이 가로로 눕는다 */
  horizontal?: boolean;
}) {
  if (band !== undefined && band > 0) {
    return horizontal ? (
      <rect
        className="tl-chart__cursor-band"
        x={box.left}
        y={x - band / 2}
        width={box.width}
        height={band}
      />
    ) : (
      <rect
        className="tl-chart__cursor-band"
        x={x - band / 2}
        y={box.top}
        width={band}
        height={box.height}
      />
    );
  }
  return <line className="tl-chart__cursor" x1={x} x2={x} y1={box.top} y2={box.bottom} />;
}
