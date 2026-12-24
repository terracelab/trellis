'use client';
// 차트 폭 측정(D-162). 부모 폭을 ResizeObserver로 잰다. 서버 렌더와 첫 그리기는 폭 480이다.
// 높이는 호출자가 height로 고정하므로 폭이 바뀌어도 레이아웃이 뛰지 않는다.
import { useEffect, useRef, useState, type RefObject } from 'react';

/** 서버 렌더 · 첫 그리기 폭(옛 ResponsiveContainer initialDimension과 같다) */
export const INITIAL_CHART_WIDTH = 480;

export function useChartWidth<E extends HTMLElement = HTMLDivElement>(
  initial = INITIAL_CHART_WIDTH,
): [RefObject<E | null>, number] {
  const ref = useRef<E | null>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[entries.length - 1]?.contentRect.width;
      // 숨은 탭(폭 0)에서는 마지막 폭을 둔다. 다시 보일 때 새 폭이 온다
      if (typeof w === 'number' && w > 0) setWidth((prev) => (Math.abs(prev - w) < 0.5 ? prev : w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}
