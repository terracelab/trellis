// 차트 계산 코어: 흐름 띠 배치(D-162, PH-15 SankeyChart). 노드를 단계 열로 나누고, 노드 높이는
// 들어오는 값과 나가는 값 중 큰 값이다. 같은 열 안 순서는 입력 순서이고, 띠는 두 곡선으로 닫은 면이다.
import { isFiniteValue } from './scale.js';

export interface SankeyFlow {
  /** 출발 노드 id */
  source: string;
  /** 도착 노드 id */
  target: string;
  value: number;
}

export interface SankeyNodeBox {
  /** 입력 순서 */
  index: number;
  /** 단계 열(0부터) */
  column: number;
  /** max(들어옴, 나감). 0이면 그리지 않는다 */
  value: number;
  inflow: number;
  outflow: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SankeyBand {
  /** 입력 순서 */
  index: number;
  source: number;
  target: number;
  value: number;
  /** 출발 쪽 x와 위 · 아래 y */
  x0: number;
  sy0: number;
  sy1: number;
  /** 도착 쪽 x와 위 · 아래 y */
  x1: number;
  ty0: number;
  ty1: number;
}

export interface SankeyLayout {
  nodes: SankeyNodeBox[];
  /** 흐름마다 띠. 값이 0 이하이거나 노드를 못 찾으면 null */
  bands: (SankeyBand | null)[];
  columns: number;
}

export interface SankeyOptions {
  width: number;
  height: number;
  /** 노드 막대 폭 */
  nodeWidth: number;
  /** 같은 열 노드 사이 간격 */
  nodeGap: number;
}

const r2 = (n: number) => {
  const v = Math.round(n * 100) / 100;
  return v === 0 ? 0 : v;
};

const live = (v: number) => isFiniteValue(v) && v > 0;

/**
 * 흐름에 순환이 있으면 그 경로(id 목록, 처음 id로 닫힌다)를, 없으면 null을 돌려준다.
 * 값이 0인 흐름도 구조로 본다.
 */
export function sankeyCycle(ids: readonly string[], flows: readonly SankeyFlow[]): string[] | null {
  const at = new Map(ids.map((id, i) => [id, i]));
  const out: number[][] = ids.map(() => []);
  for (const f of flows) {
    const s = at.get(f.source);
    const t = at.get(f.target);
    if (s !== undefined && t !== undefined) out[s]!.push(t);
  }
  const state = ids.map(() => 0); // 0 처음 · 1 경로 위 · 2 끝남
  const path: number[] = [];
  const visit = (n: number): number[] | null => {
    state[n] = 1;
    path.push(n);
    for (const m of out[n]!) {
      if (state[m] === 1) return [...path.slice(path.indexOf(m)), m];
      if (state[m] === 0) {
        const found = visit(m);
        if (found) return found;
      }
    }
    path.pop();
    state[n] = 2;
    return null;
  };
  for (let i = 0; i < ids.length; i++) {
    if (state[i] !== 0) continue;
    const found = visit(i);
    if (found) return found.map((k) => ids[k]!);
  }
  return null;
}

/**
 * 노드 · 띠 좌표. 열은 앞에서부터 단계 순서(들어오는 흐름이 없는 노드가 0열, 그 뒤는 가장 긴 경로)다.
 * 노드 높이는 max(들어옴, 나감)에 비례하고, 가장 붐비는 열이 높이를 채운다.
 * 0열은 위아래 가운데, 그 뒤 열의 노드는 들어오는 띠의 가운데 쪽으로 붙이되 입력 순서와 간격을 지킨다.
 * 순환이 있으면 오류를 던진다(`sankeyCycle`로 먼저 확인할 수 있다).
 */
export function sankeyLayout(
  ids: readonly string[],
  flows: readonly SankeyFlow[],
  { width, height, nodeWidth, nodeGap }: SankeyOptions,
): SankeyLayout {
  const cycle = sankeyCycle(ids, flows);
  if (cycle) throw new Error(`흐름에 순환이 있습니다: ${cycle.join(' → ')}`);

  const at = new Map(ids.map((id, i) => [id, i]));
  const edges = flows.map((f, index) => {
    const s = at.get(f.source);
    const t = at.get(f.target);
    return s !== undefined && t !== undefined && live(f.value)
      ? { index, s, t, value: f.value }
      : null;
  });
  const used = edges.filter((e): e is NonNullable<typeof e> => e !== null);

  const inflow = ids.map(() => 0);
  const outflow = ids.map(() => 0);
  for (const e of used) {
    outflow[e.s]! += e.value;
    inflow[e.t]! += e.value;
  }

  // 열: 가장 긴 경로. 순환이 없으니 위상 순서로 한 번 돈다
  const column = ids.map(() => 0);
  const indeg = ids.map(() => 0);
  for (const e of used) indeg[e.t]! += 1;
  const queue = ids.map((_, i) => i).filter((i) => indeg[i] === 0);
  for (let q = 0; q < queue.length; q++) {
    const n = queue[q]!;
    for (const e of used) {
      if (e.s !== n) continue;
      column[e.t] = Math.max(column[e.t]!, column[n]! + 1);
      indeg[e.t]! -= 1;
      if (indeg[e.t] === 0) queue.push(e.t);
    }
  }

  const value = ids.map((_, i) => Math.max(inflow[i]!, outflow[i]!));
  const columns = Math.max(1, ...ids.map((_, i) => (value[i]! > 0 ? column[i]! + 1 : 1)));
  const byColumn: number[][] = Array.from({ length: columns }, () => []);
  ids.forEach((_, i) => {
    if (value[i]! > 0) byColumn[column[i]!]!.push(i);
  });

  // 세로 비율: 가장 붐비는 열이 높이를 채운다
  let ky = Infinity;
  for (const list of byColumn) {
    const sum = list.reduce((s, i) => s + value[i]!, 0);
    if (sum > 0) ky = Math.min(ky, (height - nodeGap * (list.length - 1)) / sum);
  }
  if (!Number.isFinite(ky) || ky < 0) ky = 0;

  const step = columns > 1 ? (width - nodeWidth) / (columns - 1) : 0;
  const y = ids.map(() => 0);
  const h = value.map((v) => v * ky);
  const center = (i: number) => y[i]! + h[i]! / 2;

  byColumn.forEach((list, c) => {
    let cursor = 0;
    if (c === 0) {
      const total = list.reduce((s, i) => s + h[i]!, 0) + nodeGap * Math.max(0, list.length - 1);
      cursor = Math.max(0, (height - total) / 2);
      for (const i of list) {
        y[i] = cursor;
        cursor += h[i]! + nodeGap;
      }
      return;
    }
    for (const i of list) {
      let sum = 0;
      let weighted = 0;
      for (const e of used) {
        if (e.t !== i) continue;
        sum += e.value;
        weighted += e.value * center(e.s);
      }
      const ideal = sum > 0 ? weighted / sum - h[i]! / 2 : cursor;
      y[i] = Math.max(cursor, ideal);
      cursor = y[i]! + h[i]! + nodeGap;
    }
    // 아래로 넘치면 밑에서부터 밀어 올린다
    let limit = height;
    for (let k = list.length - 1; k >= 0; k--) {
      const i = list[k]!;
      if (y[i]! + h[i]! > limit) y[i] = limit - h[i]!;
      limit = y[i]! - nodeGap;
    }
    for (const i of list) y[i] = Math.max(0, y[i]!);
  });

  // 띠 쌓기: 출발 노드에서는 도착 노드가 위인 띠부터, 도착 노드에서는 출발 노드가 위인 띠부터
  const sOff = ids.map(() => 0);
  const tOff = ids.map(() => 0);
  const bands: (SankeyBand | null)[] = flows.map(() => null);
  const byTarget = [...used].sort((a, b) => center(a.t) - center(b.t) || a.index - b.index);
  const bySource = [...used].sort((a, b) => center(a.s) - center(b.s) || a.index - b.index);
  const sy = new Map<number, number>();
  for (const e of byTarget) {
    sy.set(e.index, y[e.s]! + sOff[e.s]!);
    sOff[e.s]! += e.value * ky;
  }
  for (const e of bySource) {
    const ty0 = y[e.t]! + tOff[e.t]!;
    tOff[e.t]! += e.value * ky;
    const sy0 = sy.get(e.index)!;
    const thick = e.value * ky;
    bands[e.index] = {
      index: e.index,
      source: e.s,
      target: e.t,
      value: e.value,
      x0: r2(column[e.s]! * step + nodeWidth),
      sy0: r2(sy0),
      sy1: r2(sy0 + thick),
      x1: r2(column[e.t]! * step),
      ty0: r2(ty0),
      ty1: r2(ty0 + thick),
    };
  }

  return {
    nodes: ids.map((_, i) => ({
      index: i,
      column: column[i]!,
      value: value[i]!,
      inflow: inflow[i]!,
      outflow: outflow[i]!,
      x: r2(column[i]! * step),
      y: r2(y[i]!),
      w: nodeWidth,
      h: r2(h[i]!),
    })),
    bands,
    columns,
  };
}

/** 띠 하나: 위 곡선(출발 → 도착)과 아래 곡선(도착 → 출발)으로 닫은 면 */
export function sankeyBandPath(b: SankeyBand): string {
  const xm = r2((b.x0 + b.x1) / 2);
  return (
    `M${b.x0},${b.sy0}C${xm},${b.sy0} ${xm},${b.ty0} ${b.x1},${b.ty0}` +
    `L${b.x1},${b.ty1}C${xm},${b.ty1} ${xm},${b.sy1} ${b.x0},${b.sy1}Z`
  );
}
