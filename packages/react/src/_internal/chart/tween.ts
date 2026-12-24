'use client';
// 값이 바뀔 때 이전 값에서 새 값으로 옮긴다(animateChanges, PR-82 · D-172).
// 보간(키 맞추기 · 0에서 시작 · 옮기는 중 다시 바뀌면 지금 값에서 출발)은 contracts charts/geom/tween.ts가 하고,
// 여기는 프레임 시계(requestAnimationFrame)만 돈다. 경로(d)나 SVG 속성을 CSS로 전환하지 않고
// 프레임마다 값을 보간해 geom 함수로 다시 그린다. 축 · 툴팁 · 표 · ariaLabel은 이 값이 아니라 새 데이터를 쓴다.
import {
  mergeKeys,
  parseDuration,
  parseEasing,
  retarget,
  sameFrame,
  sameXs,
  tweenAt,
  tweenFrame,
  type Tween,
  type TweenFrame,
} from '@terracelab/trellis-contracts';
import { tokens } from '@terracelab/trellis-tokens';
import { useEffect, useRef, useState, type RefObject } from 'react';

/** `var(--tl-duration-slower)` → `--tl-duration-slower` */
const varName = (v: string) => /var\((--[\w-]+)\)/.exec(v)?.[1] ?? '';
const DURATION_VAR = varName(tokens.duration.slower);
const EASING_VAR = varName(tokens.easing.standard);

/**
 * 옮기는 시간 · 곡선. 차트 루트에서 duration.slower · easing.standard 변수 값을 읽는다.
 * 움직임 줄이기면 토큰이 0ms라 바로 끝난다. 토큰 CSS가 없으면(값이 비면) 움직이지 않는다.
 */
function motionOf(el: Element | null): { duration: number; ease: (x: number) => number } {
  if (!el || typeof getComputedStyle !== 'function') return { duration: 0, ease: (x) => x };
  const cs = getComputedStyle(el);
  return {
    duration: parseDuration(cs.getPropertyValue(DURATION_VAR)),
    ease: parseEasing(cs.getPropertyValue(EASING_VAR)),
  };
}

/**
 * 움직임 줄이기: 기기 설정(prefers-reduced-motion) 또는 TrellisProvider motion="reduce"(data-motion).
 * 두 경우 모두 duration 토큰이 0이 되는 것과 같은 조건이다.
 */
export function reducedMotion(el: Element | null): boolean {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return true;
  const from = el ?? (typeof document !== 'undefined' ? document.documentElement : null);
  return Boolean(from?.closest('[data-motion="reduce"]'));
}

interface TweenState {
  target: TweenFrame;
  xs: readonly unknown[] | undefined;
  frame: TweenFrame;
  tween: Tween | null;
  ease: (x: number) => number;
  generation: number;
}

export interface ChartTweenOptions {
  /** animateChanges. false면 언제나 새 값 그대로다 */
  animate: boolean;
  /** 움직임 줄이기(data-motion)를 찾을 요소. 차트 루트 */
  host: RefObject<Element | null>;
  /**
   * 선 · 면의 x 값들. 점 수나 x가 바뀌면 옮기지 않고 새 값으로 바로 간다(geom sameXs).
   * 그때 generation이 1 오른다. 그림 묶음의 React key로 쓰면 첫 그리기가 다시 돈다.
   */
  xs?: readonly unknown[];
}

/**
 * 보이는 값(프레임). 처음 그릴 때는 target 그대로이고, 첫 그리기는 CSS(charts.css)가 맡는다.
 * target이 바뀌면 animate일 때 duration.slower 동안 이전 프레임에서 새 프레임으로 옮긴다.
 */
export function useChartTween(
  target: TweenFrame,
  { animate, host, xs }: ChartTweenOptions,
): { frame: TweenFrame; generation: number } {
  const [state, setState] = useState<TweenState>(() => ({
    target,
    xs,
    frame: target,
    tween: null,
    ease: (x) => x,
    generation: 0,
  }));
  let cur = state;
  const resetChanged = xs !== undefined && state.xs !== undefined && !sameXs(state.xs, xs);
  if (resetChanged || !sameFrame(state.target, target)) {
    // 렌더 중에 이전 렌더의 값과 비교해 상태를 고친다(React의 "이전 props 저장" 방식). 시계는 효과가 돌린다
    const motion =
      animate && !resetChanged && !reducedMotion(host.current) ? motionOf(host.current) : null;
    if (motion && motion.duration > 0) {
      const tw = retarget(state.frame, target, 0, motion.duration);
      cur = {
        target,
        xs,
        frame: tweenFrame(tw.from, tw.to, 0),
        tween: tw,
        ease: motion.ease,
        generation: state.generation,
      };
    } else {
      cur = {
        target,
        xs,
        frame: target,
        tween: null,
        ease: state.ease,
        generation: state.generation + (animate && resetChanged ? 1 : 0),
      };
    }
    setState(cur);
  }

  const { tween, ease } = cur;
  useEffect(() => {
    if (!tween) return undefined;
    const start = performance.now();
    let id = requestAnimationFrame(function tick() {
      const { frame, done } = tweenAt({ ...tween, start }, performance.now(), ease);
      setState((s) => (s.tween === tween ? { ...s, frame, tween: done ? null : tween } : s));
      if (!done) id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [tween, ease]);

  return { frame: animate ? cur.frame : target, generation: cur.generation };
}

/** 프레임 키(`<행>\u0000<계열>`). geom rowsFrame · frameRows와 같은 모양 */
export const frameKey = (row: string | number, key: string) => `${row}\u0000${key}`;

/**
 * 이름 목록 → 프레임 키. 같은 이름이 또 나오면 몇 번째인지 붙인다(같은 이름 막대 둘이 한 값을 나눠 갖지 않게).
 * 이름이 같으면 이전 값에서 옮기고, 처음 보는 이름은 0에서 시작한다.
 */
export function itemKeys(labels: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return labels.map((l) => {
    const n = seen.get(l) ?? 0;
    seen.set(l, n + 1);
    return n ? `${l}\u0000${n}` : l;
  });
}

/**
 * 띠 · 도넛 조각 목록. 새 항목에 더해, 옮기는 중에는 없어진 항목을 지난 자리에 두고 0으로 줄인다.
 * 없어진 항목의 그림 정보(이름 · 색)는 지난 렌더에서 가져온다. leaving이면 툴팁 · 범례에 넣지 않는다.
 */
export function useLeavingItems<I>(
  keys: readonly string[],
  items: readonly I[],
  frame: TweenFrame,
): { key: string; item: I; leaving: boolean }[] {
  const kept = useRef<{ order: readonly string[]; meta: ReadonlyMap<string, I> }>({
    order: [],
    meta: new Map(),
  });
  const current = new Set(keys);
  const meta = new Map(kept.current.meta);
  keys.forEach((k, i) => meta.set(k, items[i]!));
  const order = mergeKeys(kept.current.order, keys).filter(
    (k) => current.has(k) || (k in frame && meta.has(k)),
  );
  useEffect(() => {
    kept.current = { order, meta: new Map(order.map((k) => [k, meta.get(k)!])) };
  });
  return order.map((k) => ({ key: k, item: meta.get(k)!, leaving: !current.has(k) }));
}
