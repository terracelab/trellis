// 트랙 H 새 차트(PH-10 ~ PH-16)의 계산 코어 시험. 경우: 빈 배열 · 값 1개 · 같은 값 · 음수 섞임 중 해당하는 것
import { describe, expect, it } from 'vitest';
import {
  binLabel,
  binValues,
  cohortAverage,
  cohortPeriods,
  cohortRemaining,
  cohortStep,
  heatStep,
  matrixMax,
  sankeyBandPath,
  sankeyCycle,
  sankeyLayout,
  SIDO_BASE_DATE,
  SIDO_GRID,
  SIDO_TILES,
  sizeScale,
  squarify,
  treemapLayout,
  valueMean,
  type LayoutRect,
} from '../src/index.js';

describe('sizeScale(넓이 비례 크기)', () => {
  it('넓이가 값에 비례한다: 값 4배 → 반지름 2배', () => {
    const s = sizeScale([1, 4, 16], [2, 16]);
    expect(s.max).toBe(16);
    expect(s.map(16)).toBe(16);
    expect(s.map(4)).toBe(8);
    expect(s.map(1)).toBe(4);
  });

  it('최소 반지름 아래로 줄이지 않는다', () => {
    const s = sizeScale([1, 10_000], [3, 16]);
    expect(s.map(1)).toBe(3);
  });

  it('0 · 음수 · 숫자가 아닌 값은 최소 반지름', () => {
    const s = sizeScale([-5, 0, 9, null, Number.NaN], [3, 12]);
    expect(s.max).toBe(9);
    expect(s.map(0)).toBe(3);
    expect(s.map(-5)).toBe(3);
    expect(s.map(null)).toBe(3);
    expect(s.map(undefined)).toBe(3);
    expect(s.map(Number.NaN)).toBe(3);
    expect(s.map(9)).toBe(12);
  });

  it('빈 배열 · 0보다 큰 값이 없으면 모두 최소 반지름', () => {
    expect(sizeScale([], [3, 12]).map(5)).toBe(3);
    expect(sizeScale([0, -1], [3, 12]).map(0)).toBe(3);
  });

  it('값 1개 · 같은 값: 모두 최대 반지름', () => {
    expect(sizeScale([7], [3, 12]).map(7)).toBe(12);
    const same = sizeScale([5, 5, 5], [3, 12]);
    expect([5, 5, 5].map(same.map)).toEqual([12, 12, 12]);
  });

  it('최댓값보다 큰 값은 최대 반지름에서 멈춘다', () => {
    expect(sizeScale([4], [2, 10]).map(400)).toBe(10);
  });
});

describe('valueMean', () => {
  it('평균, 숫자가 아닌 값은 건너뛴다', () => {
    expect(valueMean([10, 20, 30])).toBe(20);
    expect(valueMean([10, null, Number.NaN, 30, undefined, Infinity])).toBe(20);
  });

  it('음수 섞임 · 값 1개 · 빈 배열', () => {
    expect(valueMean([-38, 31, 7])).toBe(0);
    expect(valueMean([5])).toBe(5);
    expect(valueMean([])).toBeNull();
    expect(valueMean([null, Number.NaN])).toBeNull();
  });
});

describe('binValues(구간 나누기)', () => {
  it('빈 배열 · 숫자가 아닌 값뿐이면 구간이 없다', () => {
    expect(binValues([]).bins).toEqual([]);
    expect(binValues([null, Number.NaN, undefined]).total).toBe(0);
  });

  it('모두 같은 값 → 구간 1개', () => {
    const b = binValues([40, 40, 40]);
    expect(b.bins).toEqual([{ x0: 40, x1: 40, count: 3, share: 100, last: true }]);
    expect(binLabel(b.bins[0]!, { unit: '시간', integer: b.integer })).toBe('40시간');
  });

  it('왼쪽 닫힘, 마지막 구간만 양쪽 닫힘', () => {
    const b = binValues([0, 10, 19, 20, 40], { width: 10 });
    expect(b.bins.map((x) => [x.x0, x.x1, x.count])).toEqual([
      [0, 10, 1],
      [10, 20, 2],
      [20, 30, 1],
      [30, 40, 1],
    ]);
    expect(b.bins.at(-1)!.last).toBe(true);
    expect(b.bins.reduce((n, x) => n + x.count, 0)).toBe(5);
  });

  it('경계는 보기 좋은 간격, 개수는 count 근처', () => {
    const hours = [38, 40, 41, 42, 44, 45, 46, 47, 48, 49, 50, 52, 53, 55, 58, 61];
    const b = binValues(hours, { count: 6 });
    expect(b.step).toBe(5);
    expect(b.bins[0]!.x0).toBe(35);
    expect(b.bins.at(-1)!.x1).toBe(65);
    expect(b.integer).toBe(true);
    expect(b.bins.reduce((n, x) => n + x.count, 0)).toBe(hours.length);
    expect(binLabel(b.bins[1]!, { unit: '시간', integer: true })).toBe('40 ~ 44시간');
    expect(binLabel(b.bins.at(-1)!, { unit: '시간', integer: true })).toBe('60 ~ 65시간');
  });

  it('음수 섞임', () => {
    const b = binValues([-38, -12, -3, 0, 4, 18, 31], { count: 7 });
    expect(b.bins[0]!.x0).toBeLessThanOrEqual(-38);
    expect(b.bins.at(-1)!.x1).toBeGreaterThanOrEqual(31);
    const zero = b.bins.find((x) => x.x0 === 0)!;
    expect(zero.count).toBe(2); // 0과 4
    expect(b.bins.reduce((n, x) => n + x.count, 0)).toBe(7);
  });

  it('소수: 부동소수 오차 없이 경계와 개수', () => {
    const rates = [0.012, 0.018, 0.021, 0.034, 0.041, 0.052, 0.087];
    const b = binValues(rates, { width: 0.02 });
    expect(b.bins.map((x) => x.x0)).toEqual([0, 0.02, 0.04, 0.06, 0.08]);
    expect(b.bins.map((x) => x.count)).toEqual([2, 2, 2, 0, 1]);
    expect(b.integer).toBe(false);
    expect(binLabel(b.bins[1]!, { decimals: b.decimals })).toBe('0.02 ~ 0.04');
    // 0.3은 [0.3, 0.4)에 든다(0.1 × 3 = 0.30000000000000004 오차에 밀리지 않는다)
    const t = binValues([0, 0.1, 0.2, 0.3, 0.4], { width: 0.1 });
    expect(t.bins.map((x) => x.count)).toEqual([1, 1, 1, 2]);
  });

  it('비율 합은 100', () => {
    const b = binValues([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], { count: 4 });
    expect(b.bins.reduce((n, x) => n + x.share, 0)).toBeCloseTo(100);
  });
});

describe('heatStep(순차 5단계)', () => {
  it('최댓값의 5등분을 올림, 0보다 크면 적어도 1단계', () => {
    expect([1, 20, 21, 40, 60, 80, 100].map((v) => heatStep(v, 100))).toEqual([
      1, 1, 2, 2, 3, 4, 5,
    ]);
  });

  it('모든 값이 같으면 모두 5단계', () => {
    const values = [
      [7, 7],
      [7, 7],
    ];
    const max = matrixMax(values);
    expect(values.flat().map((v) => heatStep(v, max))).toEqual([5, 5, 5, 5]);
  });

  it('빈 칸 · 0 · 음수 · 최댓값 0은 0단계', () => {
    const values = [
      [null, 0, 12],
      [-3, Number.NaN, 4],
    ];
    const max = matrixMax(values);
    expect(max).toBe(12);
    expect(values.flat().map((v) => heatStep(v, max))).toEqual([0, 0, 5, 0, 0, 2]);
    expect(heatStep(5, 0)).toBe(0);
    expect(matrixMax([[null], []])).toBe(0);
  });

  it('최댓값을 넘는 값(고정 max)은 5단계에서 멈춘다', () => {
    expect(heatStep(30, 15)).toBe(5);
  });
});

describe('cohort(유지율)', () => {
  it('단계는 고정 비율 구간', () => {
    expect([100, 80, 79.9, 60, 40, 20, 19.9, 0.1, 0, -5, null].map(cohortStep)).toEqual([
      5, 5, 4, 4, 3, 2, 1, 1, 0, 0, 0,
    ]);
  });

  it('가중 평균: 그 기간 값이 있는 기수만, 크기로 가중', () => {
    const avg = cohortAverage([
      { size: 100, values: [60, 40] },
      { size: 300, values: [80] },
    ]);
    expect(avg).toEqual([75, 40]);
  });

  it('기수 1개 · 기간 1개', () => {
    const one = [{ size: 12, values: [50] }];
    expect(cohortPeriods(one)).toBe(1);
    expect(cohortAverage(one)).toEqual([50]);
    expect(cohortRemaining(12, 50)).toBe(6);
  });

  it('크기 0 기수는 평균에서 빠지고, 모두 0이면 null', () => {
    expect(
      cohortAverage([
        { size: 0, values: [10] },
        { size: 20, values: [70] },
      ]),
    ).toEqual([70]);
    expect(cohortAverage([{ size: 0, values: [10, null] }])).toEqual([null, null]);
    expect(cohortRemaining(0, 40)).toBe(0);
    expect(cohortRemaining(10, null)).toBeNull();
  });

  it('빈 기수 목록', () => {
    expect(cohortPeriods([])).toBe(0);
    expect(cohortAverage([])).toEqual([]);
  });
});

describe('squarify · treemapLayout(넓이 칸 배치)', () => {
  const R = { x: 0, y: 0, w: 400, h: 200 };
  const area = (r: LayoutRect | null | undefined) => (r ? r.w * r.h : 0);
  const ratio = (r: LayoutRect) => Math.max(r.w / r.h, r.h / r.w);

  it('항목 1개 → rect 전체', () => {
    expect(squarify([42], R)).toEqual([R]);
  });

  it('넓이는 값에 비례하고 합은 rect 넓이, 첫 항목은 왼쪽 위', () => {
    const values = [60, 30, 20, 10, 5, 3, 2];
    const rs = squarify(values, R);
    const total = values.reduce((a, b) => a + b, 0);
    rs.forEach((r, i) => expect(area(r)).toBeCloseTo((values[i]! / total) * 400 * 200, -1));
    expect(rs.reduce((s, r) => s + area(r), 0)).toBeCloseTo(400 * 200, -1);
    expect(rs[0]).toMatchObject({ x: 0, y: 0 });
    // 칸이 rect 밖으로 나가지 않는다
    for (const r of rs) {
      expect(r!.x).toBeGreaterThanOrEqual(0);
      expect(r!.y).toBeGreaterThanOrEqual(0);
      expect(r!.x + r!.w).toBeLessThanOrEqual(400.01);
      expect(r!.y + r!.h).toBeLessThanOrEqual(200.01);
    }
  });

  it('가로세로비가 1에 가깝다(같은 값 4개 → 정사각형 넷)', () => {
    const rs = squarify([1, 1, 1, 1], { x: 0, y: 0, w: 200, h: 200 });
    for (const r of rs) expect(ratio(r!)).toBeCloseTo(1, 5);
  });

  it('값이 크게 차이 나는 항목: 작은 칸도 넓이가 0보다 크다', () => {
    const rs = squarify([10_000, 10, 1], R);
    expect(area(rs[2]!)).toBeGreaterThan(0);
    expect(area(rs[0]!) / area(rs[2]!)).toBeCloseTo(10_000, -2);
  });

  it('0 · 음수 · 숫자가 아닌 값은 칸이 없다', () => {
    const rs = squarify([50, 0, -20, Number.NaN, 50], R);
    expect(rs[1]).toBeNull();
    expect(rs[2]).toBeNull();
    expect(rs[3]).toBeNull();
    expect(area(rs[0]!)).toBeCloseTo(area(rs[4]!), 0);
    expect(squarify([0, -1], R)).toEqual([null, null]);
    expect(squarify([], R)).toEqual([]);
  });

  it('두 단계: 묶음 칸 안에 항목 칸', () => {
    const lay = treemapLayout([[40, 20], [30, 0, 10], [0]], R);
    expect(lay.groups[2]).toBeNull();
    expect(lay.items[2]).toEqual([null]);
    expect(lay.items[1]![1]).toBeNull();
    lay.items.forEach((items, gi) => {
      const g = lay.groups[gi];
      for (const r of items) {
        if (!r || !g) continue;
        expect(r.x).toBeGreaterThanOrEqual(g.x - 0.01);
        expect(r.y).toBeGreaterThanOrEqual(g.y - 0.01);
        expect(r.x + r.w).toBeLessThanOrEqual(g.x + g.w + 0.01);
        expect(r.y + r.h).toBeLessThanOrEqual(g.y + g.h + 0.01);
      }
    });
    expect(area(lay.groups[0])).toBeCloseTo((60 / 100) * 400 * 200, -1);
  });
});

describe('sankeyLayout(흐름 띠 배치)', () => {
  const OPT = { width: 400, height: 200, nodeWidth: 12, nodeGap: 16 };

  it('노드 2개: 두 열, 노드와 띠가 높이를 채운다', () => {
    const lay = sankeyLayout(['a', 'b'], [{ source: 'a', target: 'b', value: 10 }], OPT);
    expect(lay.columns).toBe(2);
    expect(lay.nodes.map((n) => [n.column, n.x, n.y, n.h])).toEqual([
      [0, 0, 0, 200],
      [1, 388, 0, 200],
    ]);
    expect(lay.bands[0]).toMatchObject({ x0: 12, sy0: 0, sy1: 200, x1: 388, ty0: 0, ty1: 200 });
    expect(sankeyBandPath(lay.bands[0]!)).toBe(
      'M12,0C200,0 200,0 388,0L388,200C200,200 200,200 12,200Z',
    );
  });

  it('한 노드에서 여러 갈래: 높이는 값에 비례하고 띠는 출발 노드 안에 쌓인다', () => {
    const lay = sankeyLayout(
      ['a', 'b', 'c'],
      [
        { source: 'a', target: 'b', value: 6 },
        { source: 'a', target: 'c', value: 4 },
      ],
      OPT,
    );
    const [a, b, c] = lay.nodes;
    expect(b!.h / c!.h).toBeCloseTo(1.5, 5);
    // 같은 열은 입력 순서, 간격 16
    expect(c!.y).toBeCloseTo(b!.y + b!.h + 16, 1);
    const [ab, ac] = lay.bands;
    expect(ab!.sy0).toBeCloseTo(a!.y, 1);
    expect(ac!.sy0).toBeCloseTo(ab!.sy1, 1);
    expect(ac!.sy1).toBeCloseTo(a!.y + a!.h, 1);
    expect(ab!.ty0).toBeCloseTo(b!.y, 1);
    expect(ac!.ty1).toBeCloseTo(c!.y + c!.h, 1);
  });

  it('노드 높이는 들어옴 · 나감 중 큰 값, 열은 가장 긴 경로', () => {
    const lay = sankeyLayout(
      ['a', 'b', 'c'],
      [
        { source: 'a', target: 'b', value: 10 },
        { source: 'b', target: 'c', value: 4 },
        { source: 'a', target: 'c', value: 2 },
      ],
      OPT,
    );
    expect(lay.nodes.map((n) => n.column)).toEqual([0, 1, 2]);
    expect(lay.nodes.map((n) => [n.inflow, n.outflow, n.value])).toEqual([
      [0, 12, 12],
      [10, 4, 10],
      [6, 0, 6],
    ]);
  });

  it('값 0 흐름: 띠가 없고 그 흐름만 있는 노드는 값 0', () => {
    const lay = sankeyLayout(
      ['a', 'b', 'c'],
      [
        { source: 'a', target: 'b', value: 10 },
        { source: 'a', target: 'c', value: 0 },
        { source: 'a', target: 'x', value: 5 },
      ],
      OPT,
    );
    expect(lay.bands[1]).toBeNull();
    expect(lay.bands[2]).toBeNull();
    expect(lay.nodes[2]!.value).toBe(0);
    expect(lay.nodes[0]!.h).toBe(200);
  });

  it('순환 입력은 오류', () => {
    const flows = [
      { source: 'a', target: 'b', value: 1 },
      { source: 'b', target: 'c', value: 1 },
      { source: 'c', target: 'a', value: 0 },
    ];
    expect(sankeyCycle(['a', 'b', 'c'], flows)).toEqual(['a', 'b', 'c', 'a']);
    expect(() => sankeyLayout(['a', 'b', 'c'], flows, OPT)).toThrow(/순환/);
    expect(sankeyCycle(['a', 'b'], [{ source: 'a', target: 'b', value: 1 }])).toBeNull();
  });

  it('흐름이 없으면 노드는 값 0, 열 1개', () => {
    const lay = sankeyLayout(['a'], [], OPT);
    expect(lay.columns).toBe(1);
    expect(lay.nodes[0]).toMatchObject({ value: 0, h: 0 });
  });
});

describe('SIDO_TILES(시도 타일 표)', () => {
  it('시도 수는 기준일의 수(2026-07-01, 16곳)와 같다', () => {
    expect(SIDO_BASE_DATE).toBe('2026-07-01');
    expect(SIDO_TILES).toHaveLength(16);
  });

  it('코드 중복 0, 코드 순서, 두 자리 숫자', () => {
    const codes = SIDO_TILES.map((s) => s.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect([...codes].sort()).toEqual(codes);
    for (const c of codes) expect(c).toMatch(/^\d{2}$/);
  });

  it('칸 겹침 0, 모든 칸이 격자 안', () => {
    const cells = SIDO_TILES.map((s) => `${s.row},${s.col}`);
    expect(new Set(cells).size).toBe(cells.length);
    for (const s of SIDO_TILES) {
      expect(s.row).toBeGreaterThanOrEqual(0);
      expect(s.row).toBeLessThan(SIDO_GRID.rows);
      expect(s.col).toBeGreaterThanOrEqual(0);
      expect(s.col).toBeLessThan(SIDO_GRID.cols);
    }
  });

  it('통합 · 개칭 반영: 광주 29 · 전남 46은 없고 전남광주 12 · 강원 51 · 전북 52가 있다', () => {
    const byCode = new Map(SIDO_TILES.map((s) => [s.code, s.name]));
    expect(byCode.has('29')).toBe(false);
    expect(byCode.has('46')).toBe(false);
    expect(byCode.has('42')).toBe(false);
    expect(byCode.has('45')).toBe(false);
    expect(byCode.get('12')).toBe('전남광주통합특별시');
    expect(byCode.get('51')).toBe('강원특별자치도');
    expect(byCode.get('52')).toBe('전북특별자치도');
  });

  it('이웃: 서울 · 인천 · 경기가 붙어 있고 제주는 맨 아래 행', () => {
    const at = (short: string) => SIDO_TILES.find((s) => s.short === short)!;
    const touch = (a: string, b: string) =>
      Math.abs(at(a).row - at(b).row) <= 1 && Math.abs(at(a).col - at(b).col) <= 1;
    expect(touch('서울', '경기')).toBe(true);
    expect(touch('인천', '경기')).toBe(true);
    expect(touch('서울', '인천')).toBe(true);
    expect(at('제주').row).toBe(SIDO_GRID.rows - 1);
  });
});
