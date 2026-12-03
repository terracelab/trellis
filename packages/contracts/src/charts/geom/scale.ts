// 차트 계산 코어: 스케일(D-162). DOM · React를 모르는 순수 함수라 웹과 네이티브가 같이 쓴다.
// 값 → 좌표만 다룬다. 그리기 · 글자 폭 재기는 플랫폼 쪽 일이다.

/** [작은 값, 큰 값] */
export type ChartInterval = readonly [number, number];

/** 숫자로 쓸 수 있는 값인가(null · undefined · NaN · ±Infinity는 아니다) */
export function isFiniteValue(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** 값 배열의 [최솟값, 최댓값]. null · NaN · ±Infinity는 건너뛴다. 쓸 값이 없으면 null */
export function valueExtent(values: Iterable<number | null | undefined>): [number, number] | null {
  let min = Infinity;
  let max = -Infinity;
  for (const v of values) {
    if (!isFiniteValue(v)) continue;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return min <= max ? [min, max] : null;
}

export interface ValueDomainOptions {
  /** 0을 범위에 넣는다. 막대는 0에서 자라므로 true, 선은 데이터 범위만 보므로 false(기본) */
  zero?: boolean;
}

/**
 * 축에 쓸 값 범위. 쓸 값이 없으면 [0, 0]이다(눈금은 `niceTicks`가 [0, 1]로 편다).
 * 눈금에 맞춰 넓히는 일은 하지 않는다 — `niceTicks`의 `domain`을 쓴다.
 */
export function valueDomain(
  values: Iterable<number | null | undefined>,
  { zero = false }: ValueDomainOptions = {},
): [number, number] {
  const ext = valueExtent(values) ?? [0, 0];
  return zero ? [Math.min(0, ext[0]), Math.max(0, ext[1])] : ext;
}

export interface LinearScale {
  /** 값 범위 [d0, d1] */
  readonly domain: ChartInterval;
  /** 좌표 범위 [r0, r1]. 세로축은 보통 [아래, 위] = [높이, 0]이다 */
  readonly range: ChartInterval;
  /** 값 → 좌표. 값이 숫자가 아니면 NaN */
  readonly map: (value: number) => number;
  /** 좌표 → 값 */
  readonly invert: (position: number) => number;
}

export interface LinearScaleOptions {
  /** 범위 밖 값을 끝으로 붙인다(고정 범위 축에서 넘치는 값) */
  clamp?: boolean;
}

/**
 * 선형 스케일. d0 = d1이면(값이 모두 같으면) 모든 값을 좌표 범위 가운데에 둔다.
 */
export function linearScale(
  domain: ChartInterval,
  range: ChartInterval,
  { clamp = false }: LinearScaleOptions = {},
): LinearScale {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const dSpan = d1 - d0;
  const rSpan = r1 - r0;
  const flat = dSpan === 0 || !Number.isFinite(dSpan);
  const mid = r0 + rSpan / 2;
  const lo = Math.min(r0, r1);
  const hi = Math.max(r0, r1);
  return {
    domain: [d0, d1],
    range: [r0, r1],
    map: (value) => {
      if (!Number.isFinite(value)) return NaN;
      if (flat) return mid;
      const p = r0 + ((value - d0) / dSpan) * rSpan;
      return clamp ? Math.min(hi, Math.max(lo, p)) : p;
    },
    invert: (position) => {
      if (!Number.isFinite(position)) return NaN;
      if (flat || rSpan === 0) return d0;
      return d0 + ((position - r0) / rSpan) * dSpan;
    },
  };
}

export interface BandScale {
  /** 범주 수 */
  readonly count: number;
  readonly range: ChartInterval;
  /** 범주 하나가 차지하는 길이(막대 + 사이 여백) */
  readonly step: number;
  /** 막대 폭. 점 스케일이면 0 */
  readonly bandwidth: number;
  /** i번째 범주 막대의 시작 좌표 */
  readonly start: (index: number) => number;
  /** i번째 범주의 가운데 좌표(선 · 점 · 라벨 위치) */
  readonly center: (index: number) => number;
}

export interface BandScaleOptions {
  /** 막대 사이 여백 = step × paddingInner(0 ~ 1). 기본 0.2 */
  paddingInner?: number;
  /** 양 끝 여백 = step × paddingOuter. 기본 0.1 */
  paddingOuter?: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));

/**
 * 밴드 스케일: 범주 count개를 range에 같은 간격으로 놓는다(막대 차트의 범주 축).
 * 범주가 1개면 range 가운데 막대 하나, 0개면 step · bandwidth가 0이다.
 */
export function bandScale(
  count: number,
  range: ChartInterval,
  { paddingInner = 0.2, paddingOuter = 0.1 }: BandScaleOptions = {},
): BandScale {
  const n = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  const inner = clamp01(paddingInner);
  const outer = Math.max(0, Number.isFinite(paddingOuter) ? paddingOuter : 0);
  const [r0, r1] = range;
  const span = r1 - r0;
  const slots = n - inner + 2 * outer;
  // 점 스케일(inner = 1)에서 범주가 1개면 slots가 0이 된다 → 가운데 한 점
  const step = n === 0 ? 0 : slots > 0 ? span / slots : 0;
  const bandwidth = step * (1 - inner);
  const offset = slots > 0 ? r0 + step * outer : r0 + span / 2;
  return {
    count: n,
    range: [r0, r1],
    step,
    bandwidth,
    start: (index) => offset + index * step,
    center: (index) => offset + index * step + bandwidth / 2,
  };
}

/**
 * 점 스케일: 범주 count개의 가운데 좌표를 range 양 끝까지 같은 간격으로 놓는다(선 · 영역 차트의 x축).
 * padding은 양 끝 여백(step 배수). 점이 1개면 range 가운데다.
 */
export function pointScale(
  count: number,
  range: ChartInterval,
  { padding = 0 }: { padding?: number } = {},
): BandScale {
  return bandScale(count, range, { paddingInner: 1, paddingOuter: padding });
}
