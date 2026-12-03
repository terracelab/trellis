// 차트 계산 코어 ①(PH-01): 스케일 · 눈금 · 라벨 솎기. 루트 export로 불러 공개 API까지 확인한다.
import { describe, expect, it } from 'vitest';
import {
  bandScale,
  formatCompactWon,
  linearScale,
  niceTicks,
  pointScale,
  thinLabels,
  valueDomain,
  valueExtent,
  type LabelBox,
} from '../src/index.js';

/** 시험 경우(PH-01 작업 5) */
const MIXED = [-38, -12, 0, 9, 31]; // 이익률: 음수 · 양수 섞임(PR-47)
const SAME = [50, 50, 50];
const ZEROS = [0, 0, 0];
const EMPTY: number[] = [];
const ONE = [7];
const RATIOS = [0.012, 0.034, 0.087, 0.05];
const EOK = [3e8, 7.2e8, 1.8e9, 9.5e8]; // 3억 ~ 18억
const HOLES = [null, 3, Number.NaN, -2, undefined, Infinity, -Infinity];

/** 눈금이 같은 간격이고 부동소수 찌꺼기가 없다 */
function expectClean(ticks: number[], step: number, decimals: number) {
  for (const t of ticks) expect(Number(t.toFixed(decimals))).toBe(t);
  for (let i = 1; i < ticks.length; i += 1)
    expect((ticks[i] as number) - (ticks[i - 1] as number)).toBeCloseTo(step, 9);
}

describe('niceTicks mantissas', () => {
  it('2.5를 빼면 억 단위 축이 0.5억 간격(서식이 한 자리라 0.25억은 고르지 않게 읽힌다)', () => {
    const all = niceTicks(7.8e8, 8.7e8);
    expect(all.step).toBe(2.5e7);
    const r = niceTicks(7.8e8, 8.7e8, { mantissas: [1, 2, 5] });
    expect(r.ticks).toEqual([7.5e8, 8e8, 8.5e8, 9e8]);
    expect(r.ticks.map(formatCompactWon)).toEqual(['7.5억', '8억', '8.5억', '9억']);
  });
  it('잘못된 앞자리는 무시하고 기본으로', () => {
    expect(niceTicks(0, 100, { mantissas: [0, -1, Number.NaN] }).step).toBe(25);
  });
  it('소수 앞자리의 자릿수', () => {
    expect(niceTicks(0, 0.75, { mantissas: [2.5] }).decimals).toBe(2);
  });
});

describe('valueExtent · valueDomain', () => {
  it('음수 · 양수 섞임', () => {
    expect(valueExtent(MIXED)).toEqual([-38, 31]);
    expect(valueDomain(MIXED, { zero: true })).toEqual([-38, 31]);
  });
  it('값이 모두 같음 · 0', () => {
    expect(valueExtent(SAME)).toEqual([50, 50]);
    expect(valueExtent(ZEROS)).toEqual([0, 0]);
    expect(valueDomain(SAME, { zero: true })).toEqual([0, 50]);
  });
  it('빈 배열', () => {
    expect(valueExtent(EMPTY)).toBeNull();
    expect(valueDomain(EMPTY)).toEqual([0, 0]);
    expect(valueDomain(EMPTY, { zero: true })).toEqual([0, 0]);
  });
  it('점 1개', () => {
    expect(valueExtent(ONE)).toEqual([7, 7]);
    expect(valueDomain(ONE, { zero: true })).toEqual([0, 7]);
  });
  it('소수 비율', () => {
    expect(valueExtent(RATIOS)).toEqual([0.012, 0.087]);
    expect(valueDomain(RATIOS)).toEqual([0.012, 0.087]);
  });
  it('억 단위: 막대는 0을 넣는다', () => {
    expect(valueDomain(EOK)).toEqual([3e8, 1.8e9]);
    expect(valueDomain(EOK, { zero: true })).toEqual([0, 1.8e9]);
  });
  it('음수만 있으면 0을 위에 넣는다', () => {
    expect(valueDomain([-5, -1], { zero: true })).toEqual([-5, 0]);
  });
  it('null · NaN · ±Infinity는 건너뛴다', () => {
    expect(valueExtent(HOLES)).toEqual([-2, 3]);
    expect(valueExtent([null, Number.NaN, undefined])).toBeNull();
  });
});

describe('linearScale', () => {
  it('음수 · 양수 섞임: 세로축은 아래가 큰 좌표', () => {
    const y = linearScale([-40, 40], [200, 0]);
    expect(y.map(-40)).toBe(200);
    expect(y.map(0)).toBe(100);
    expect(y.map(40)).toBe(0);
    expect(y.map(-38)).toBeCloseTo(195, 9);
    expect(y.invert(100)).toBe(0);
    expect(y.invert(y.map(31))).toBeCloseTo(31, 9);
  });
  it('값이 모두 같으면 가운데', () => {
    const y = linearScale([50, 50], [200, 0]);
    expect(y.map(50)).toBe(100);
    expect(y.map(80)).toBe(100);
    expect(y.invert(30)).toBe(50);
    expect(linearScale([0, 0], [0, 10]).map(0)).toBe(5);
  });
  it('좌표 범위가 0이어도 깨지지 않는다(점 1개 · 폭 0)', () => {
    const x = linearScale([0, 10], [40, 40]);
    expect(x.map(3)).toBe(40);
    expect(x.invert(40)).toBe(0);
  });
  it('소수 비율', () => {
    expect(linearScale([0, 0.1], [0, 100]).map(0.075)).toBeCloseTo(75, 9);
  });
  it('억 단위', () => {
    const y = linearScale([0, 2e9], [0, 100]);
    expect(y.map(5e8)).toBe(25);
    expect(y.invert(90)).toBeCloseTo(1.8e9, 0);
  });
  it('clamp: 고정 범위 밖 값은 끝에 붙는다', () => {
    const y = linearScale([0, 100], [200, 0], { clamp: true });
    expect(y.map(150)).toBe(0);
    expect(y.map(-10)).toBe(200);
    expect(linearScale([0, 100], [200, 0]).map(150)).toBe(-100);
  });
  it('NaN · null 자리는 NaN', () => {
    const y = linearScale([0, 1], [0, 1]);
    expect(y.map(Number.NaN)).toBeNaN();
    expect(y.invert(Number.NaN)).toBeNaN();
  });
});

describe('bandScale · pointScale', () => {
  it('범주 3개: 막대 폭과 가운데', () => {
    const x = bandScale(3, [0, 300]);
    expect(x.step).toBe(100);
    expect(x.bandwidth).toBe(80);
    expect(x.start(0)).toBe(10);
    expect(x.center(0)).toBe(50);
    expect(x.center(2)).toBe(250);
    expect(x.start(2) + x.bandwidth + x.step * 0.1).toBeCloseTo(300, 9);
  });
  it('여백 비율을 받는다', () => {
    const x = bandScale(4, [0, 400], { paddingInner: 0, paddingOuter: 0 });
    expect(x.step).toBe(100);
    expect(x.bandwidth).toBe(100);
    expect(x.start(3)).toBe(300);
  });
  it('빈 배열(범주 0개)', () => {
    const x = bandScale(0, [0, 300]);
    expect(x.count).toBe(0);
    expect(x.step).toBe(0);
    expect(x.bandwidth).toBe(0);
    expect(pointScale(0, [0, 300]).step).toBe(0);
  });
  it('점 1개 · 범주 1개는 가운데', () => {
    expect(bandScale(1, [0, 100]).center(0)).toBe(50);
    expect(pointScale(1, [0, 100]).center(0)).toBe(50);
    expect(pointScale(1, [0, 100]).bandwidth).toBe(0);
  });
  it('점 스케일은 양 끝까지', () => {
    const x = pointScale(3, [0, 100]);
    expect([0, 1, 2].map(x.center)).toEqual([0, 50, 100]);
    // 양 끝 여백 = step × padding: step = 100 / (2 + 2 × 0.5)
    const padded = pointScale(3, [0, 100], { padding: 0.5 });
    expect(padded.center(0)).toBeCloseTo(100 / 6, 9);
    expect(padded.center(2)).toBeCloseTo(500 / 6, 9);
  });
  it('잘못된 수는 0개로 본다', () => {
    expect(bandScale(Number.NaN, [0, 10]).count).toBe(0);
    expect(bandScale(-2, [0, 10]).count).toBe(0);
  });
});

describe('niceTicks', () => {
  it('음수 · 양수 섞임(−38 ~ +31): 0을 지나는 눈금', () => {
    const t = niceTicks(-38, 31);
    expect(t.ticks).toEqual([-40, -20, 0, 20, 40]);
    expect(t.domain).toEqual([-40, 40]);
    expect(t.step).toBe(20);
  });
  it('PR-47: ComboChart lower(눈금 2개)도 깨지지 않는다', () => {
    const t = niceTicks(-38, 31, { count: 2 });
    expect(t.ticks).toEqual([-50, 0, 50]);
    expect(t.domain).toEqual([-50, 50]);
  });
  it('값이 모두 같음: 0과 두 배 사이로 펴서 값이 가운데', () => {
    expect(niceTicks(50, 50).ticks).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(-20, -20).ticks).toEqual([-40, -30, -20, -10, 0]);
  });
  it('값이 모두 0', () => {
    expect(niceTicks(0, 0).domain).toEqual([0, 1]);
    expect(niceTicks(0, 0, { integer: true }).ticks).toEqual([0, 1]);
  });
  it('빈 배열: valueDomain([0, 0]) → [0, 1]', () => {
    const [lo, hi] = valueDomain(EMPTY);
    expect(niceTicks(lo, hi).domain).toEqual([0, 1]);
    expect(niceTicks(Number.NaN, Number.NaN).domain).toEqual([0, 1]);
  });
  it('점 1개', () => {
    const t = niceTicks(7, 7);
    expect(t.ticks).toEqual([0, 5, 10, 15]);
    expect(t.domain[0]).toBeLessThanOrEqual(7);
    expect(t.domain[1]).toBeGreaterThanOrEqual(7);
  });
  it('소수 비율: 부동소수 찌꺼기 없음', () => {
    const t = niceTicks(0.012, 0.087);
    expect(t.ticks).toEqual([0, 0.025, 0.05, 0.075, 0.1]);
    expect(t.decimals).toBe(3);
    expectClean(t.ticks, t.step, t.decimals);
    const tenths = niceTicks(0.1, 0.4);
    expect(tenths.ticks).toEqual([0.1, 0.2, 0.3, 0.4]); // 3 × 0.1 = 0.30000000000000004가 아니다
    expectClean(tenths.ticks, tenths.step, tenths.decimals);
  });
  it('억 단위: formatCompactWon으로 끊어지는 값', () => {
    expect(niceTicks(3e8, 1.8e9).ticks.map(formatCompactWon)).toEqual([
      '0',
      '5억',
      '10억',
      '15억',
      '20억',
    ]);
    const [lo, hi] = valueDomain(EOK, { zero: true });
    expect(niceTicks(lo, hi).ticks.map(formatCompactWon)).toEqual([
      '0',
      '5억',
      '10억',
      '15억',
      '20억',
    ]);
  });
  it('null · NaN 섞임: 숫자인 쪽 하나로 본다', () => {
    const t = niceTicks(Number.NaN, 31);
    expect(t.ticks.every(Number.isFinite)).toBe(true);
    expect(t.domain[0]).toBeLessThanOrEqual(31);
    expect(t.domain[1]).toBeGreaterThanOrEqual(31);
    const [lo, hi] = valueDomain(HOLES);
    expect(niceTicks(lo, hi).ticks).toEqual([-2, 0, 2, 4]);
  });
  it('음수만', () => {
    expect(niceTicks(-120, -5).ticks).toEqual([-150, -100, -50, 0]);
  });
  it('min · max 순서가 바뀌어도 같다', () => {
    expect(niceTicks(31, -38)).toEqual(niceTicks(-38, 31));
  });
  it('비율 축 0 ~ 100은 25 간격', () => {
    expect(niceTicks(0, 100).ticks).toEqual([0, 25, 50, 75, 100]);
  });
  it('integer: 건수 축은 정수 간격만', () => {
    expect(niceTicks(0, 7, { integer: true }).ticks).toEqual([0, 2, 4, 6, 8]);
    expect(niceTicks(0, 9.6, { integer: true }).ticks.every(Number.isInteger)).toBe(true);
  });
  it('extend: false면 고정 범위 안 눈금만', () => {
    const t = niceTicks(0, 90, { extend: false });
    expect(t.domain).toEqual([0, 90]);
    expect(t.ticks).toEqual([0, 25, 50, 75]);
    expect(niceTicks(5, 5, { extend: false }).ticks).toEqual([5]);
  });
  it('여러 범위에서 눈금 수가 count − 1 ~ count + 1이고 범위를 덮는다', () => {
    const ranges: [number, number][] = [
      [0, 438],
      [0, 1],
      [-1, 1],
      [12.5, 13.1],
      [0, 3.2e9],
      [-7.5e8, 2.1e8],
      [1e9, 1e9 + 5],
      [0.0001, 0.0009],
      [-38, 31],
      [99, 101],
    ];
    for (const count of [2, 4, 6]) {
      for (const [min, max] of ranges) {
        const t = niceTicks(min, max, { count });
        expect(t.ticks.length).toBeGreaterThanOrEqual(Math.max(2, count - 1));
        expect(t.ticks.length).toBeLessThanOrEqual(count + 1);
        expect(t.domain[0]).toBeLessThanOrEqual(min);
        expect(t.domain[1]).toBeGreaterThanOrEqual(max);
        expect(t.ticks[0]).toBe(t.domain[0]);
        expect(t.ticks[t.ticks.length - 1]).toBe(t.domain[1]);
        expectClean(t.ticks, t.step, t.decimals);
      }
    }
  });
  it('넘치는 범위에서도 던지지 않는다', () => {
    expect(() => niceTicks(-1e308, 1e308)).not.toThrow();
    const tiny = niceTicks(Number.MIN_VALUE, Number.MIN_VALUE * 4);
    expect(tiny.ticks.length).toBeLessThanOrEqual(5);
    expect(tiny.ticks.every(Number.isFinite)).toBe(true);
  });
});

describe('thinLabels', () => {
  const row = (n: number, gap: number, size: number): LabelBox[] =>
    Array.from({ length: n }, (_, i) => ({ position: i * gap, size }));
  const noOverlap = (labels: LabelBox[], kept: number[], gap = 0) => {
    for (let j = 1; j < kept.length; j += 1) {
      const a = labels[kept[j - 1] as number] as LabelBox;
      const b = labels[kept[j] as number] as LabelBox;
      expect(Math.abs(b.position - a.position)).toBeGreaterThanOrEqual((a.size + b.size) / 2 + gap);
    }
  };

  it('빈 배열 · 라벨 1개', () => {
    expect(thinLabels([])).toEqual([]);
    expect(thinLabels([{ position: 10, size: 40 }])).toEqual([0]);
  });
  it('다 들어가면 전부', () => {
    expect(thinLabels(row(5, 100, 40))).toEqual([0, 1, 2, 3, 4]);
  });
  it('같은 간격으로 솎고 첫 · 끝을 남긴다', () => {
    const labels = row(13, 30, 40);
    const kept = thinLabels(labels, { gap: 4 });
    expect(kept).toEqual([0, 2, 4, 6, 8, 10, 12]);
    noOverlap(labels, kept, 4);
  });
  it('끝이 간격에 안 걸리면 끝을 넣고 겹치는 앞 라벨을 뺀다', () => {
    const labels = row(12, 30, 40);
    const kept = thinLabels(labels);
    expect(kept).toEqual([0, 2, 4, 6, 8, 11]);
    noOverlap(labels, kept);
  });
  it('390 폭: 30일 라벨(MM-DD)', () => {
    const labels = row(30, 340 / 29, 31);
    const kept = thinLabels(labels, { gap: 4 });
    expect(kept[0]).toBe(0);
    expect(kept[kept.length - 1]).toBe(29);
    noOverlap(labels, kept, 4);
  });
  it('첫 · 끝이 서로 겹치면 첫 라벨만', () => {
    expect(thinLabels(row(2, 10, 40))).toEqual([0]);
    expect(thinLabels(row(4, 0, 20))).toEqual([0]);
  });
  it('세로축(좌표가 줄어드는 순서)', () => {
    const labels = [200, 150, 100, 50, 0].map((position) => ({ position, size: 14 }));
    expect(thinLabels(labels)).toEqual([0, 1, 2, 3, 4]);
    const tight = [40, 30, 20, 10, 0].map((position) => ({ position, size: 14 }));
    expect(thinLabels(tight)).toEqual([0, 2, 4]);
  });
  it('간격(gap)을 지킨다', () => {
    expect(thinLabels(row(3, 50, 40))).toEqual([0, 1, 2]);
    expect(thinLabels(row(3, 50, 40), { gap: 20 })).toEqual([0, 2]);
  });
  it('크기가 숫자가 아니면 0으로 본다', () => {
    expect(thinLabels(row(3, 10, Number.NaN))).toEqual([0, 1, 2]);
  });
});
