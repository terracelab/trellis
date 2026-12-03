// 차트 계산 코어: 넓이 칸 배치(D-162, PH-14 Treemap). 칸 가로세로비가 1에 가깝게(squarified),
// 입력 순서를 지켜 왼쪽 위부터 놓는다. 호출자는 큰 값부터 넘긴다.
import { isFiniteValue } from './scale.js';

export interface LayoutRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const r2 = (n: number) => {
  const v = Math.round(n * 100) / 100;
  return v === 0 ? 0 : v;
};
const rounded = (r: LayoutRect): LayoutRect => ({ x: r2(r.x), y: r2(r.y), w: r2(r.w), h: r2(r.h) });

/** 줄 하나(넓이 목록)를 짧은 변 s에 놓았을 때 가장 나쁜 가로세로비 */
function worst(areas: readonly number[], s: number): number {
  let sum = 0;
  let max = 0;
  let min = Infinity;
  for (const a of areas) {
    sum += a;
    if (a > max) max = a;
    if (a < min) min = a;
  }
  if (sum <= 0 || s <= 0) return Infinity;
  const s2 = s * s;
  const sum2 = sum * sum;
  return Math.max((s2 * max) / sum2, sum2 / (s2 * min));
}

/**
 * 값을 넓이로 해서 rect 안에 칸을 놓는다. 값 순서대로 왼쪽 위부터 채운다.
 * 0 · 음수 · 숫자가 아닌 값은 칸이 없다(null). 남는 값이 하나면 rect 전체다.
 */
export function squarify(values: readonly number[], rect: LayoutRect): (LayoutRect | null)[] {
  const out: (LayoutRect | null)[] = values.map(() => null);
  const live = values.map((v, i) => ({ v, i })).filter((d) => isFiniteValue(d.v) && d.v > 0);
  const total = live.reduce((s, d) => s + d.v, 0);
  if (total <= 0 || !(rect.w > 0) || !(rect.h > 0)) return out;
  const scale = (rect.w * rect.h) / total;
  const items = live.map((d) => ({ i: d.i, a: d.v * scale }));

  let r = { ...rect };
  let row: { i: number; a: number }[] = [];
  const place = () => {
    const sum = row.reduce((s, d) => s + d.a, 0);
    if (sum <= 0) return;
    if (r.w >= r.h) {
      // 넓으면 왼쪽에 세로 줄을 세운다
      const w = Math.min(r.w, sum / r.h);
      let y = r.y;
      for (const d of row) {
        const h = d.a / w;
        out[d.i] = rounded({ x: r.x, y, w, h });
        y += h;
      }
      r = { x: r.x + w, y: r.y, w: r.w - w, h: r.h };
    } else {
      // 높으면 위에 가로 줄을 눕힌다
      const h = Math.min(r.h, sum / r.w);
      let x = r.x;
      for (const d of row) {
        const w = d.a / h;
        out[d.i] = rounded({ x, y: r.y, w, h });
        x += w;
      }
      r = { x: r.x, y: r.y + h, w: r.w, h: r.h - h };
    }
    row = [];
  };

  for (const d of items) {
    const s = Math.min(r.w, r.h);
    const areas = row.map((x) => x.a);
    if (row.length === 0 || worst([...areas, d.a], s) <= worst(areas, s)) row.push(d);
    else {
      place();
      row.push(d);
    }
  }
  place();
  return out;
}

export interface TreemapLayout {
  /** 묶음 칸(묶음 합이 0 이하면 null) */
  groups: (LayoutRect | null)[];
  /** 묶음마다 항목 칸 */
  items: (LayoutRect | null)[][];
}

/**
 * 두 단계 배치: 묶음 합으로 묶음 칸을 놓고, 그 안에 항목 칸을 놓는다. 묶음 · 항목 모두 입력 순서다.
 * 0 · 음수 항목은 합에서 빠지고 칸이 없다.
 */
export function treemapLayout(
  groups: readonly (readonly number[])[],
  rect: LayoutRect,
): TreemapLayout {
  const sums = groups.map((g) => g.reduce((s, v) => s + (isFiniteValue(v) && v > 0 ? v : 0), 0));
  const outer = squarify(sums, rect);
  return {
    groups: outer,
    items: groups.map((g, i) => {
      const box = outer[i];
      return box ? squarify(g, box) : g.map(() => null);
    }),
  };
}
