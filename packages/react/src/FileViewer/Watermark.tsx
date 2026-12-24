'use client';
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';

/** 화면 좌표의 사각형(getBoundingClientRect 모양) */
export interface WatermarkArea {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** 재기 전(서버 렌더 · 크기를 모르는 환경) 줄 · 마디 수 */
const FALLBACK = { rows: 8, cols: 4, shift: 0 };
/** 아주 짧은 글자 · 아주 큰 영역에서도 마디 수가 끝없이 늘지 않게 */
const MAX = 60;

/**
 * 그림 · 영상 위 워터마크(PR-65). 글자 한 마디를 재서 층의 대각선을 덮는 줄 · 마디 수를 정하고,
 * 비스듬히 돌린 격자로 반복한다. 짝수 줄은 반 마디 밀어 엇갈린다.
 * area가 있으면 그 사각형(지금 보이는 그림 · 영상 화면) 밖은 잘라 빈 여백에 글자가 얹히지 않는다.
 * 글자는 CSS 내용(::before)이라 페이지 찾기 · 복사에 걸리지 않고, 층은 보조 기술에 읽히지 않으며
 * 누르기 · 끌기는 아래로 지나간다(pointer-events: none)
 */
export function Watermark({
  text,
  area,
  watch,
  areaKey,
}: {
  text: string;
  /** 덮을 사각형(화면 좌표). 없으면 층 전체 */
  area?: () => WatermarkArea | null;
  /** 이 요소가 스크롤하거나 크기가 바뀌면 덮을 사각형을 다시 잰다 */
  watch?: RefObject<HTMLElement | null>;
  /** 바뀌면 덮을 사각형을 다시 잰다(배율 · 회전 · 그림 · 영상 크기) */
  areaKey?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState(FALLBACK);
  const [clip, setClip] = useState<readonly number[] | null>(null);
  const areaRef = useRef(area);
  useEffect(() => {
    areaRef.current = area;
  });

  // 줄 · 마디 수: 글자 한 마디 크기와 층 크기로 정한다
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const measure = () => {
      const list = box.firstElementChild as HTMLElement | null;
      const row = list?.firstElementChild as HTMLElement | null;
      const sample = row?.firstElementChild as HTMLElement | null;
      if (!list || !row || !sample) return;
      // offsetWidth · offsetHeight는 회전 전 크기다
      const w = sample.offsetWidth;
      const h = sample.offsetHeight;
      if (w <= 0 || h <= 0) return;
      const colGap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const rowGap = parseFloat(getComputedStyle(list).rowGap) || 0;
      const diagonal = Math.hypot(box.clientWidth, box.clientHeight);
      const pitch = w + colGap;
      const rows = Math.min(MAX, Math.ceil(diagonal / (h + rowGap)) + 1);
      const cols = Math.min(MAX, Math.ceil(diagonal / pitch) + 2);
      const shift = Math.round(pitch / 2);
      setGrid((g) =>
        g.rows === rows && g.cols === cols && g.shift === shift ? g : { rows, cols, shift },
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    // 글꼴이 늦게 내려오면 층 크기는 그대로이고 마디 폭만 바뀐다. 첫 마디도 지켜본다
    const sample = box.querySelector('.tl-file-viewer__watermark-text');
    if (sample) ro.observe(sample);
    return () => ro.disconnect();
  }, [text]);

  // 덮을 사각형: 층 기준 위 · 오른쪽 · 아래 · 왼쪽 안쪽 거리로 자른다(clip-path라 격자는 움직이지 않는다)
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const update = () => {
      const r = areaRef.current?.();
      if (!r) {
        setClip(null);
        return;
      }
      const b = box.getBoundingClientRect();
      const next = [r.top - b.top, b.right - r.right, b.bottom - r.bottom, r.left - b.left].map(
        (v) => Math.max(0, Math.round(v)),
      );
      setClip((c) => (c && c.every((v, i) => v === next[i]) ? c : next));
    };
    update();
    const watched = watch?.current;
    watched?.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    ro?.observe(box);
    if (watched) ro?.observe(watched);
    return () => {
      watched?.removeEventListener('scroll', update);
      ro?.disconnect();
    };
  }, [watch, areaKey]);

  const style: Record<string, string> = { '--tl-file-viewer-watermark-shift': `${grid.shift}px` };
  if (clip) style['clipPath'] = `inset(${clip.map((v) => `${v}px`).join(' ')})`;

  return (
    <div ref={ref} className="tl-file-viewer__watermark" aria-hidden style={style as CSSProperties}>
      <div className="tl-file-viewer__watermark-grid">
        {Array.from({ length: grid.rows }, (_, r) => (
          <div key={r} className="tl-file-viewer__watermark-row">
            {Array.from({ length: grid.cols }, (_, c) => (
              <span key={c} className="tl-file-viewer__watermark-text" data-text={text} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
