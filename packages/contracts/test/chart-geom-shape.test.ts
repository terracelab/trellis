// 차트 계산 코어 ②(PH-02): 경로 · 스택 · 호 · 가까운 점. 루트 export로 불러 공개 API까지 확인한다.
import { describe, expect, it } from 'vitest';
import {
  arcPath,
  arcPoint,
  areaPath,
  bandPath,
  bandScale,
  donutSlices,
  linearScale,
  linePath,
  nearestIndex,
  nearestPoint,
  pointScale,
  stackSeries,
  type ChartPoint,
} from '../src/index.js';

/** 시험 경우(PH-01 목록 + 섞인 스택 · 모든 값 0 · 조각 1개) */
const MIXED = [-38, -12, 0, 9, 31];
const SAME = [50, 50, 50];
const ZEROS = [0, 0, 0];
const RATIOS = [0.012, 0.034, 0.087, 0.05];
const EOK = [3e8, 7.2e8, 1.8e9, 9.5e8];

/** 값 배열 → 폭 400 · 높이 200 좌표(세로는 위가 큰 값) */
function toPoints(values: readonly (number | null)[]): (ChartPoint | null)[] {
  const nums = values.filter((v): v is number => v !== null);
  const lo = Math.min(...nums, 0);
  const hi = Math.max(...nums, 1);
  const x = pointScale(values.length, [0, 400]);
  const y = linearScale([lo, hi], [200, 0]);
  return values.map((v, i) => (v === null ? null : { x: x.center(i), y: y.map(v) }));
}

/** path 문자열의 명령 글자 */
const commands = (d: string) => d.replace(/[^MLHVCAZ]/g, '');
/** 3차 베지어 위 점 */
const bez = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3;

/** smooth 경로의 구간마다 곡선을 표본으로 찍어 y가 두 끝점 사이에 있는지 */
function expectWithinNeighbours(d: string) {
  const nums = (s: string) => s.split(/[ ,]/).filter(Boolean).map(Number);
  const start = /^M([^C]+)/.exec(d);
  expect(start).not.toBeNull();
  let [x0, y0] = nums(start![1]!) as [number, number];
  const segs = [...d.matchAll(/C([^C]+)/g)].map((m) => nums(m[1]!));
  expect(segs.length).toBeGreaterThan(0);
  for (const [c1x, c1y, c2x, c2y, x1, y1] of segs as number[][]) {
    const lo = Math.min(y0, y1!) - 0.01;
    const hi = Math.max(y0, y1!) + 0.01;
    for (let t = 0; t <= 1; t += 0.05) {
      const y = bez(y0, c1y!, c2y!, y1!, t);
      expect(y).toBeGreaterThanOrEqual(lo);
      expect(y).toBeLessThanOrEqual(hi);
      const x = bez(x0, c1x!, c2x!, x1!, t);
      expect(x).toBeGreaterThanOrEqual(x0 - 0.01);
      expect(x).toBeLessThanOrEqual(x1! + 0.01);
    }
    x0 = x1!;
    y0 = y1!;
  }
}

describe('linePath', () => {
  it('linear는 점마다 L', () => {
    expect(
      linePath([
        { x: 0, y: 10 },
        { x: 50, y: 20 },
        { x: 100, y: 0 },
      ]),
    ).toBe('M0,10L50,20L100,0');
  });
  it('step은 다음 점까지 수평 뒤 수직(stepAfter)', () => {
    expect(
      linePath(
        [
          { x: 0, y: 10 },
          { x: 50, y: 20 },
          { x: 100, y: 0 },
        ],
        'step',
      ),
    ).toBe('M0,10H50V20H100V0');
  });
  it('smooth는 이웃 값 범위를 넘지 않는다(음수 섞임 · 소수 · 억)', () => {
    for (const values of [MIXED, RATIOS, EOK, [10, 80, 75, 76, 10, 9, 60]]) {
      const d = linePath(toPoints(values), 'smooth');
      expect(commands(d)).toBe(`M${'C'.repeat(values.length - 1)}`);
      expectWithinNeighbours(d);
    }
  });
  it('smooth: 같은 값이 이어지는 구간은 평평하다', () => {
    const d = linePath(toPoints([10, 40, 40, 40, 5]), 'smooth');
    const segs = [...d.matchAll(/C([^C]+)/g)].map((m) => m[1]!.split(/[ ,]/).map(Number));
    // 둘째 · 셋째 구간(40 → 40)은 제어점 y가 모두 같다
    for (const s of segs.slice(1, 3)) expect(new Set([s[1], s[3], s[5]]).size).toBe(1);
  });
  it('값이 모두 같음 · 0이면 수평선', () => {
    for (const values of [SAME, ZEROS]) {
      const pts = toPoints(values);
      const d = linePath(pts, 'smooth');
      const ys = new Set(
        d
          .split(/[MC ]/)
          .filter(Boolean)
          .map((p) => p.split(',')[1]),
      );
      expect(ys.size).toBe(1);
    }
  });
  it('null · NaN에서 선을 끊는다', () => {
    const pts = [
      { x: 0, y: 1 },
      { x: 10, y: 2 },
      null,
      { x: 30, y: 3 },
      { x: 40, y: Number.NaN },
      { x: 50, y: 5 },
      { x: 60, y: 6 },
    ];
    expect(linePath(pts)).toBe('M0,1L10,2M30,3M50,5L60,6');
    expect(commands(linePath(pts, 'smooth'))).toBe('MCMMC');
  });
  it('빈 배열 · 점 1개', () => {
    expect(linePath([])).toBe('');
    expect(linePath([null, undefined])).toBe('');
    expect(linePath([{ x: 5, y: 5 }], 'smooth')).toBe('M5,5');
  });
  it('좌표는 소수 둘째 자리까지, −0은 0', () => {
    expect(
      linePath([
        { x: -0, y: 1 / 3 },
        { x: 2 / 3, y: -0.001 },
      ]),
    ).toBe('M0,0.33L0.67,0');
  });
});

describe('areaPath · bandPath', () => {
  it('영역은 기준선까지 닫는다', () => {
    expect(
      areaPath(
        [
          { x: 0, y: 10 },
          { x: 50, y: 20 },
        ],
        100,
      ),
    ).toBe('M0,10L50,20L50,100L0,100Z');
  });
  it('음수 섞임: 기준선(0의 좌표)이 가운데여도 닫힌다', () => {
    const y = linearScale([-38, 31], [200, 0]);
    const d = areaPath(toPoints(MIXED), y.map(0), 'smooth');
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
  });
  it('위 · 아래 두 줄 영역(신뢰 구간), step은 거꾸로도 같은 계단', () => {
    const pts = [
      { x: 0, y0: 30, y1: 10 },
      { x: 50, y0: 40, y1: 20 },
    ];
    expect(bandPath(pts)).toBe('M0,10L50,20L50,40L0,30Z');
    expect(bandPath(pts, 'step')).toBe('M0,10H50V20L50,40V30H0Z');
    expect(commands(bandPath(pts, 'smooth'))).toBe('MCLCZ');
  });
  it('null에서 끊고, 점 1개 조각은 그리지 않는다', () => {
    const pts = [
      { x: 0, y0: 30, y1: 10 },
      null,
      { x: 20, y0: 30, y1: 10 },
      { x: 30, y0: 30, y1: 15 },
    ];
    expect(bandPath(pts)).toBe('M20,10L30,15L30,30L20,30Z');
    expect(bandPath([])).toBe('');
  });
});

describe('stackSeries', () => {
  const keys = ['a', 'b', 'c'];
  it('양수는 0에서 위로, 음수는 0에서 아래로, 계열은 입력 순서', () => {
    const r = stackSeries([{ a: 10, b: -4, c: 5 }], keys);
    expect(r.segments.map((s) => s[0])).toEqual([
      [0, 10],
      [-4, 0],
      [10, 15],
    ]);
    expect(r.totals).toEqual([11]);
    expect(r.extent).toEqual([-4, 15]);
  });
  it('음수 · 양수 섞인 여러 행', () => {
    const rows = [
      { a: -38, b: -12, c: 31 },
      { a: 9, b: 0, c: -5 },
    ];
    const r = stackSeries(rows, keys);
    expect(r.segments[0]).toEqual([
      [-38, 0],
      [0, 9],
    ]);
    expect(r.segments[1]).toEqual([
      [-50, -38],
      [9, 9],
    ]);
    expect(r.segments[2]).toEqual([
      [0, 31],
      [-5, 0],
    ]);
    expect(r.totals).toEqual([-19, 4]);
    expect(r.extent).toEqual([-50, 31]);
  });
  it('모든 값 0', () => {
    const r = stackSeries([{ a: 0, b: 0, c: 0 }], keys);
    expect(r.segments.map((s) => s[0])).toEqual([
      [0, 0],
      [0, 0],
      [0, 0],
    ]);
    expect(r.totals).toEqual([0]);
    expect(r.extent).toEqual([0, 0]);
  });
  it('null · NaN은 칸을 비우고 합계에 넣지 않는다', () => {
    const r = stackSeries([{ a: null, b: Number.NaN, c: 3 }, { a: undefined }], keys);
    expect(r.segments.map((s) => s[0])).toEqual([null, null, [0, 3]]);
    expect(r.totals).toEqual([3, 0]);
    expect(r.filled).toEqual([true, false]);
  });
  it('억 단위 · 소수', () => {
    const eok = stackSeries([{ a: 3e8, b: 1.5e9 }], ['a', 'b']);
    expect(eok.segments[1]![0]).toEqual([3e8, 1.8e9]);
    const ratio = stackSeries([{ a: 0.012, b: 0.087 }], ['a', 'b']);
    expect(ratio.totals[0]).toBeCloseTo(0.099, 12);
  });
  it('빈 배열', () => {
    const r = stackSeries([], keys);
    expect(r.segments).toEqual([[], [], []]);
    expect(r.extent).toEqual([0, 0]);
  });
});

describe('donutSlices · arcPath', () => {
  it('값 비율대로 12시에서 시계 방향, 값 0 · 음수 · null 조각은 그리지 않는다', () => {
    const s = donutSlices([30, 0, 10, null, -5, 60]);
    expect(s.map((x) => x?.index ?? null)).toEqual([0, null, 2, null, null, 5]);
    expect(s[0]!.startAngle).toBe(0);
    expect(s[0]!.endAngle).toBeCloseTo(Math.PI * 0.6, 12);
    expect(s[5]!.endAngle).toBeCloseTo(Math.PI * 2, 12);
  });
  it('모든 값 0 · 빈 배열', () => {
    expect(donutSlices(ZEROS)).toEqual([null, null, null]);
    expect(donutSlices([])).toEqual([]);
  });
  it('조각 1개는 닫힌 고리(바깥 원 + 안쪽 구멍)', () => {
    const [only] = donutSlices([42]);
    const d = arcPath({ cx: 50, cy: 50, innerRadius: 30, outerRadius: 45, ...only!, gap: 2 });
    expect(commands(d)).toBe('MAAZMAAZ');
    expect(d.startsWith('M50,5A45,45 0 1 1 50,95')).toBe(true);
    expect(d).toContain('M50,20A30,30 0 1 0 50,80');
  });
  it('조각 사이 간격은 안 · 바깥에서 같은 폭', () => {
    const d = arcPath({
      cx: 0,
      cy: 0,
      innerRadius: 30,
      outerRadius: 60,
      startAngle: 0,
      endAngle: Math.PI / 2,
      gap: 2,
    });
    const pts = [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    // 첫 점(바깥 시작)과 안쪽 끝 점의 x는 모두 간격의 반(1)
    expect(pts[0]![0]).toBeCloseTo(1, 1);
    expect(pts[pts.length - 1]![0]).toBeCloseTo(1, 1);
  });
  it('간격보다 작은 조각은 빈 경로, 반 바퀴 넘는 조각은 큰 호 플래그', () => {
    const tiny = arcPath({
      cx: 0,
      cy: 0,
      innerRadius: 30,
      outerRadius: 60,
      startAngle: 0,
      endAngle: 0.01,
      gap: 2,
    });
    expect(tiny).toBe('');
    const big = arcPath({
      cx: 0,
      cy: 0,
      innerRadius: 30,
      outerRadius: 60,
      startAngle: 0,
      endAngle: 4,
    });
    expect(big).toMatch(/A60,60 0 1 1/);
    expect(big).toMatch(/A30,30 0 1 0/);
  });
  it('안쪽 반지름 0은 파이 조각, 잘못된 입력은 빈 경로', () => {
    expect(
      arcPath({ cx: 0, cy: 0, innerRadius: 0, outerRadius: 10, startAngle: 0, endAngle: 1 }),
    ).toMatch(/L0,0Z$/);
    expect(
      arcPath({ cx: 0, cy: 0, innerRadius: 0, outerRadius: 0, startAngle: 0, endAngle: 1 }),
    ).toBe('');
    expect(
      arcPath({ cx: 0, cy: 0, innerRadius: 5, outerRadius: 10, startAngle: 1, endAngle: 1 }),
    ).toBe('');
  });
  it('arcPoint: 0은 12시, π/2는 3시', () => {
    expect(arcPoint(0, 0, 10, 0).map((v) => Math.round(v) + 0)).toEqual([0, -10]);
    expect(arcPoint(0, 0, 10, Math.PI / 2).map((v) => Math.round(v) + 0)).toEqual([10, 0]);
  });
});

describe('nearestIndex · nearestPoint', () => {
  it('밴드 스케일: 포인터 x에서 가장 가까운 범주', () => {
    const s = bandScale(5, [0, 500]);
    expect(nearestIndex(s.center(2), s)).toBe(2);
    expect(nearestIndex(s.start(3) + 1, s)).toBe(3);
    expect(nearestIndex(-100, s)).toBe(0);
    expect(nearestIndex(900, s)).toBe(4);
  });
  it('점 스케일 · 점 1개 · 빈 범주', () => {
    const p = pointScale(3, [0, 200]);
    expect(nearestIndex(49, p)).toBe(0);
    expect(nearestIndex(51, p)).toBe(1);
    expect(nearestIndex(10, pointScale(1, [0, 200]))).toBe(0);
    expect(nearestIndex(10, bandScale(0, [0, 200]))).toBe(-1);
    expect(nearestIndex(Number.NaN, p)).toBe(-1);
  });
  it('x · y에서 가장 가까운 점(최대 거리 안에서만)', () => {
    const pts = [
      { x: 0, y: 0 },
      null,
      { x: 10, y: 10 },
      { x: 10, y: 10 },
      { x: 50, y: Number.NaN },
    ];
    expect(nearestPoint(pts, 9, 9)).toBe(2); // 같은 좌표 점 여럿이면 앞의 것
    expect(nearestPoint(pts, 1, 1, 5)).toBe(0);
    expect(nearestPoint(pts, 30, 30, 5)).toBe(-1);
    expect(nearestPoint([], 0, 0)).toBe(-1);
  });
});
