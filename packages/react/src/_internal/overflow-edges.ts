'use client';
import { useEffect, useState } from 'react';

/**
 * 가로로 넘치는 줄의 넘친 쪽: 'start' · 'end' · 'start end' · ''. 그쪽 끝을 흐리게 해 더 있음을 보인다(좁은 화면).
 * 스크롤 · 크기 바뀜마다 다시 잰다. Tabs 줄 · SegmentedControl이 같이 쓴다
 */
export function useOverflowEdges(ref: React.RefObject<HTMLElement | null>) {
  const [edges, setEdges] = useState('');
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const start = el.scrollLeft > 1;
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setEdges(start && end ? 'start end' : start ? 'start' : end ? 'end' : '');
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    ro?.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro?.disconnect();
    };
  }, [ref]);
  return edges;
}
