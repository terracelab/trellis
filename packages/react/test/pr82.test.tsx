// PR-82 · D-172: 차트 animateChanges(값 바뀜 전환) · 띠 · 도넛 첫 그리기 · Card refreshing.
// 시간은 가짜 시계(requestAnimationFrame · performance)로 돌린다. 시간 · 곡선은 실제 tokens.css를 문서에 넣어
// 차트 루트에서 읽는다(움직임 줄이기면 0ms).
import { act, fireEvent, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { ReactElement } from 'react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BarList,
  Card,
  ChartCard,
  ComboChart,
  Donut,
  FunnelChart,
  Histogram,
  RadialMeter,
  SegmentedBar,
  Sparkline,
  TrellisProvider,
  TrendChart,
  WaterfallChart,
} from '../src/index.js';

let tokensStyle: HTMLStyleElement;
beforeAll(() => {
  const css = readFileSync(
    createRequire(import.meta.url).resolve('@terracelab/trellis-tokens/tokens.css'),
    'utf8',
  );
  tokensStyle = document.createElement('style');
  tokensStyle.textContent = css;
  document.head.appendChild(tokensStyle);
});
afterAll(() => tokensStyle.remove());

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'performance',
      'setTimeout',
      'clearTimeout',
      'Date',
    ],
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const tick = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

/** 막대 경로(M · H · V · A · Z)의 가로 · 세로 크기 */
function size(d: string | null | undefined) {
  const xs: number[] = [];
  const ys: number[] = [];
  let x = 0;
  let y = 0;
  for (const m of (d ?? '').matchAll(/([MHVAZ])([^MHVAZ]*)/g)) {
    const n = m[2]!.trim().split(/[ ,]+/).filter(Boolean).map(Number);
    if (m[1] === 'M') [x, y] = [n[0]!, n[1]!];
    else if (m[1] === 'H') x = n[0]!;
    else if (m[1] === 'V') y = n[0]!;
    else if (m[1] === 'A') [x, y] = [n[5]!, n[6]!];
    else continue;
    xs.push(x);
    ys.push(y);
  }
  return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}

const between = (v: number, a: number, b: number) =>
  v > Math.min(a, b) + 0.5 && v < Math.max(a, b) - 0.5;

/** 처음 그림 → 바꾼 그림. 바꾼 직후(0) · 150 · 300ms 값을 잰다 */
function timeline(first: ReactElement, next: ReactElement, read: (c: HTMLElement) => number) {
  const { container, rerender } = render(first);
  const before = read(container);
  rerender(next);
  const at0 = read(container);
  tick(150);
  const at150 = read(container);
  tick(200);
  const at300 = read(container);
  return { before, at0, at150, at300, container, rerender };
}

const SALES = [
  { label: '서울', value: 100 },
  { label: '부산', value: 60 },
];
const SALES2 = [
  { label: '서울', value: 40 },
  { label: '부산', value: 90 },
];
const barH = (c: HTMLElement, i = 0) =>
  size(c.querySelectorAll('.tl-bar-list__rect')[i]?.getAttribute('d')).h;

describe('animateChanges 끔(기본)', () => {
  it('BarList: 바뀐 값이 바로 그려진다', () => {
    const { container, rerender } = render(<BarList data={SALES} ariaLabel="매출" />);
    rerender(<BarList data={SALES2} ariaLabel="매출" />);
    const now = barH(container);
    tick(400);
    expect(barH(container)).toBe(now);
    const { container: fresh } = render(<BarList data={SALES2} ariaLabel="매출" />);
    expect(now).toBe(barH(fresh));
  });
});

describe('animateChanges 켬', () => {
  it('BarList: 바꾼 직후는 이전 높이, 150ms는 사이, 300ms는 새 높이', () => {
    const { container: fresh } = render(<BarList data={SALES2} ariaLabel="매출" />);
    const target = barH(fresh);
    const t = timeline(
      <BarList data={SALES} animateChanges ariaLabel="매출" />,
      <BarList data={SALES2} animateChanges ariaLabel="매출" />,
      (c) => barH(c),
    );
    expect(t.at0).toBeCloseTo(t.before, 1);
    expect(between(t.at150, t.before, target)).toBe(true);
    expect(t.at300).toBeCloseTo(target, 1);
  });

  it('BarList: 값 글자 · 툴팁은 옮기는 중에도 새 값이다(세어 올리지 않는다)', () => {
    const { container, rerender } = render(
      <BarList data={SALES} showValues animateChanges ariaLabel="1월 매출" />,
    );
    rerender(<BarList data={SALES2} showValues animateChanges ariaLabel="2월 매출" />);
    tick(100);
    expect(
      [...container.querySelectorAll('.tl-bar-list__value')].map((n) => n.textContent),
    ).toEqual(['40', '90']);
    expect(container.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('2월 매출');
    fireEvent.pointerMove(container.querySelector('svg')!, {
      clientX: 120,
      clientY: 120,
      pointerType: 'mouse',
    });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toContain('40');
  });

  it('BarList: 새 항목은 0에서 자라고, 옮기는 중 또 바뀌면 지금 높이에서 다시 간다', () => {
    const { container, rerender } = render(
      <BarList data={[SALES[0]!]} animateChanges ariaLabel="매출" />,
    );
    rerender(<BarList data={SALES} animateChanges ariaLabel="매출" />);
    // 부산은 새 항목: 바꾼 직후 0(그리지 않음)
    expect(container.querySelectorAll('.tl-bar-list__rect')[1]?.getAttribute('d')).toBe('');
    tick(150);
    const mid = barH(container, 0);
    rerender(<BarList data={SALES2} animateChanges ariaLabel="매출" />);
    expect(barH(container, 0)).toBeCloseTo(mid, 1);
    tick(400);
    const { container: fresh } = render(<BarList data={SALES2} ariaLabel="매출" />);
    expect(barH(container, 0)).toBeCloseTo(barH(fresh, 0), 1);
  });

  it('BarList: 옮기는 중에 내리면 requestAnimationFrame이 남지 않는다', () => {
    const { rerender, unmount } = render(<BarList data={SALES} animateChanges ariaLabel="매출" />);
    rerender(<BarList data={SALES2} animateChanges ariaLabel="매출" />);
    tick(50);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    tick(400);
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it('ComboChart: 같은 x 막대는 옮기고, 툴팁은 새 값', () => {
    const rows = (a: number, b: number) => [
      { m: '1월', v: a },
      { m: '2월', v: b },
    ];
    const chart = (a: number, b: number) => (
      <ComboChart
        data={rows(a, b)}
        x="m"
        bars={[{ key: 'v', label: '매출' }]}
        yFormat={String}
        animateChanges
        ariaLabel="매출"
      />
    );
    const h = (c: HTMLElement) =>
      size(c.querySelector('.tl-combo-chart__bar')?.getAttribute('d')).h;
    const { container: fresh } = render(
      <ComboChart
        data={rows(40, 90)}
        x="m"
        bars={[{ key: 'v', label: '매출' }]}
        yFormat={String}
        ariaLabel="매출"
      />,
    );
    const target = h(fresh);
    const t = timeline(chart(100, 60), chart(40, 90), h);
    expect(t.at0).toBeCloseTo(t.before, 1);
    expect(between(t.at150, t.before, target)).toBe(true);
    expect(t.at300).toBeCloseTo(target, 1);
  });

  it('TrendChart: x가 같으면 선을 옮기고, x가 바뀌면 옮기지 않고 첫 그리기를 다시 한다', () => {
    const data = (a: number, b: number, x = ['1월', '2월', '3월']) =>
      x.map((m, i) => ({ m, v: [a, b, 50][i]! }));
    const chart = (d: ReturnType<typeof data>) => (
      <TrendChart
        data={d}
        x="m"
        series={[{ key: 'v', label: '매출' }]}
        animateChanges
        ariaLabel="매출"
      />
    );
    const line = (c: HTMLElement) => c.querySelector('.tl-trend-chart__line')?.getAttribute('d');
    const { container, rerender } = render(chart(data(10, 20)));
    const old = line(container);
    const group = container.querySelector('.tl-trend-chart__series');
    rerender(chart(data(80, 90)));
    expect(line(container)).toBe(old);
    tick(150);
    const mid = line(container);
    expect(mid).not.toBe(old);
    tick(200);
    const { container: fresh } = render(
      <TrendChart
        data={data(80, 90)}
        x="m"
        series={[{ key: 'v', label: '매출' }]}
        ariaLabel="매출"
      />,
    );
    expect(line(container)).toBe(line(fresh));
    expect(mid).not.toBe(line(fresh));
    // 같은 묶음 요소가 남는다(첫 그리기 애니메이션이 다시 돌지 않는다)
    expect(container.querySelector('.tl-trend-chart__series')).toBe(group);

    rerender(chart(data(30, 40, ['4월', '5월', '6월'])));
    const { container: fresh2 } = render(
      <TrendChart
        data={data(30, 40, ['4월', '5월', '6월'])}
        x="m"
        series={[{ key: 'v', label: '매출' }]}
        ariaLabel="매출"
      />,
    );
    expect(line(container)).toBe(line(fresh2));
    expect(container.querySelector('.tl-trend-chart__series')).not.toBe(group);
  });

  it('WaterfallChart · Histogram: 막대가 사이 값을 지난다', () => {
    const steps = (d: number) => [
      { label: '시작', value: 100, kind: 'start' as const },
      { label: '지출', value: -d, kind: 'delta' as const },
      { label: '끝', value: 100 - d, kind: 'total' as const },
    ];
    const wh = (c: HTMLElement) =>
      size(c.querySelectorAll('.tl-waterfall-chart__bar')[2]?.getAttribute('d')).h;
    const w = timeline(
      <WaterfallChart steps={steps(20)} animateChanges ariaLabel="잔액" />,
      <WaterfallChart steps={steps(70)} animateChanges ariaLabel="잔액" />,
      wh,
    );
    expect(w.at0).toBeCloseTo(w.before, 1);
    expect(between(w.at150, w.before, w.at300)).toBe(true);

    // 첫 구간(0~2)의 건수 1 → 5
    const hh = (c: HTMLElement) => size(c.querySelector('.tl-histogram__bar')?.getAttribute('d')).h;
    const h = timeline(
      <Histogram data={[1, 2, 2, 3, 3, 3, 8]} binWidth={2} animateChanges ariaLabel="분포" />,
      <Histogram data={[1, 1, 1, 1, 1, 3, 8]} binWidth={2} animateChanges ariaLabel="분포" />,
      hh,
    );
    expect(h.at0).toBeCloseTo(h.before, 1);
    expect(between(h.at150, h.before, h.at300)).toBe(true);
  });

  it('FunnelChart: 막대 너비가 사이 값을 지나고 비율 글자는 바로 새 값', () => {
    const data = (b: number) => [
      { label: '방문', value: 100 },
      { label: '주문', value: b },
    ];
    const w = (c: HTMLElement) =>
      parseFloat((c.querySelectorAll('.tl-funnel-chart__bar')[1] as HTMLElement).style.width);
    const t = timeline(
      <FunnelChart data={data(20)} animateChanges ariaLabel="전환" />,
      <FunnelChart data={data(80)} animateChanges ariaLabel="전환" />,
      w,
    );
    expect(t.at0).toBeCloseTo(20, 1);
    expect(between(t.at150, 20, 80)).toBe(true);
    expect(t.at300).toBeCloseTo(80, 1);
  });

  it('SegmentedBar: 칸 너비를 옮기고, 없어진 칸은 제자리에서 0으로 줄어든다', () => {
    const grow = (c: HTMLElement) =>
      [...c.querySelectorAll<HTMLElement>('.tl-segmented-bar__segment')].map((s) =>
        Number(s.style.flexGrow),
      );
    const { container, rerender } = render(
      <SegmentedBar
        data={[
          { label: '카드', value: 60 },
          { label: '현금', value: 20 },
          { label: '이체', value: 20 },
        ]}
        animateChanges
        ariaLabel="결제 수단"
      />,
    );
    rerender(
      <SegmentedBar
        data={[
          { label: '카드', value: 30 },
          { label: '이체', value: 70 },
        ]}
        animateChanges
        ariaLabel="결제 수단"
      />,
    );
    expect(grow(container)).toEqual([60, 20, 20]);
    tick(150);
    const mid = grow(container);
    expect(mid).toHaveLength(3);
    expect(between(mid[0]!, 60, 30)).toBe(true);
    expect(between(mid[1]!, 20, 0)).toBe(true);
    // 범례는 새 값만
    expect(container.querySelectorAll('.tl-segmented-bar__item')).toHaveLength(2);
    tick(200);
    expect(grow(container)).toEqual([30, 70]);
  });

  it('Donut: 조각 각도가 사이 값을 지나고, 툴팁 · 범례는 새 값', () => {
    const data = (a: number) => [
      { label: '직판', value: a },
      { label: '온라인', value: 100 - a },
    ];
    const d = (c: HTMLElement) => c.querySelector('.tl-donut__slice')?.getAttribute('d');
    const { container, rerender } = render(
      <Donut data={data(25)} animateChanges ariaLabel="채널" />,
    );
    const old = d(container);
    rerender(<Donut data={data(75)} animateChanges ariaLabel="채널" />);
    expect(d(container)).toBe(old);
    tick(150);
    const mid = d(container);
    expect(mid).not.toBe(old);
    expect(container.querySelector('.tl-donut__num')?.textContent).toBe('75');
    tick(200);
    const { container: fresh } = render(<Donut data={data(75)} ariaLabel="채널" />);
    expect(d(container)).toBe(d(fresh));
  });

  it('RadialMeter: 호 길이가 사이 값을 지나고 가운데 숫자 · aria-valuenow는 바로 새 값', () => {
    const arc = (c: HTMLElement) =>
      parseFloat(c.querySelectorAll('circle')[1]!.getAttribute('stroke-dasharray')!.split(' ')[0]!);
    const t = timeline(
      <RadialMeter value={20} label="달성률" animateChanges />,
      <RadialMeter value={80} label="달성률" animateChanges />,
      arc,
    );
    expect(t.at0).toBeCloseTo(t.before, 1);
    expect(between(t.at150, t.before, t.at300)).toBe(true);
    const { container, rerender } = render(
      <RadialMeter value={20} label="달성률" animateChanges />,
    );
    rerender(<RadialMeter value={80} label="달성률" animateChanges />);
    tick(100);
    expect(container.querySelector('[role="meter"]')?.getAttribute('aria-valuenow')).toBe('80');
    expect(container.querySelector('.tl-radial-meter__value')?.textContent).toBe('80%');
  });

  it('Sparkline: 점 수가 같으면 옮기고, 다르면 바로 새 값', () => {
    const line = (c: HTMLElement) => c.querySelectorAll('path')[1]?.getAttribute('d');
    const { container, rerender } = render(
      <Sparkline data={[1, 5, 3]} animateChanges ariaLabel="추이" />,
    );
    rerender(<Sparkline data={[4, 2, 6]} animateChanges ariaLabel="추이" />);
    const at0 = line(container);
    tick(150);
    expect(line(container)).not.toBe(at0);
    rerender(<Sparkline data={[4, 2, 6, 1]} animateChanges ariaLabel="추이" />);
    const { container: fresh } = render(<Sparkline data={[4, 2, 6, 1]} ariaLabel="추이" />);
    expect(line(container)).toBe(line(fresh));
  });

  it('ChartCard 표 · ariaLabel은 옮기는 중에도 새 값이다', () => {
    const card = (v: number) => (
      <ChartCard title="매출" table={{ columns: ['지점', '매출'], rows: [['서울', v]] }}>
        <BarList data={[{ label: '서울', value: v }]} animateChanges ariaLabel={`서울 ${v}`} />
      </ChartCard>
    );
    const { container, rerender } = render(card(100));
    rerender(card(40));
    tick(100);
    expect(container.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('서울 40');
    fireEvent.click(container.querySelector('.tl-chart-card__toggle')!);
    expect(container.querySelector('td:last-child')?.textContent).toContain('40');
  });
});

describe('움직임 줄이기면 animateChanges여도 바로 새 값', () => {
  const settled = () => {
    const { container } = render(<BarList data={SALES2} ariaLabel="매출" />);
    return barH(container);
  };

  it('기기 설정(prefers-reduced-motion)', () => {
    const target = settled();
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('prefers-reduced-motion'),
      media: q,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    }));
    const { container, rerender } = render(
      <BarList data={SALES} animateChanges ariaLabel="매출" />,
    );
    rerender(<BarList data={SALES2} animateChanges ariaLabel="매출" />);
    expect(barH(container)).toBeCloseTo(target, 1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('TrellisProvider motion="reduce"', () => {
    const target = settled();
    const app = (data: typeof SALES) => (
      <TrellisProvider motion="reduce" scope>
        <BarList data={data} animateChanges ariaLabel="매출" />
      </TrellisProvider>
    );
    const { container, rerender } = render(app(SALES));
    rerender(app(SALES2));
    expect(barH(container)).toBeCloseTo(target, 1);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('Card refreshing', () => {
  it('본문을 흐리게 두고 내용 · 자리는 그대로', () => {
    const { container, rerender } = render(<Card title="입고">목록</Card>);
    expect(container.querySelector('.tl-card')?.hasAttribute('data-refreshing')).toBe(false);
    rerender(
      <Card title="입고" refreshing>
        목록
      </Card>,
    );
    expect(container.querySelector('.tl-card')?.getAttribute('data-refreshing')).toBe('true');
    expect(container.querySelector('.tl-card__body')?.textContent).toBe('목록');
  });
});

describe('띠 · 도넛 첫 그리기', () => {
  it('띠는 칸이 있을 때만 드러나기 애니메이션을 단다(빈 띠는 글자만)', () => {
    const { container } = render(
      <>
        <SegmentedBar data={[{ label: '카드', value: 1 }]} ariaLabel="a" />
        <SegmentedBar data={[]} ariaLabel="b" />
      </>,
    );
    const tracks = container.querySelectorAll('.tl-segmented-bar__track');
    expect(tracks[0]?.hasAttribute('data-empty')).toBe(false);
    expect(tracks[1]?.getAttribute('data-empty')).toBe('true');
  });

  it('도넛은 12시에서 시작하는 가림막 고리 안에 조각을 그린다', () => {
    const { container } = render(
      <Donut
        data={[
          { label: '승인', value: 3 },
          { label: '반려', value: 1 },
        ]}
        ariaLabel="결재"
      />,
    );
    const mask = container.querySelector('mask');
    const ring = mask?.querySelector('.tl-donut__reveal');
    expect(ring?.getAttribute('pathLength')).toBe('1');
    expect(ring?.getAttribute('transform')).toMatch(/^rotate\(-90 /);
    const g = container.querySelector('g[mask]');
    expect(g?.getAttribute('mask')).toBe(`url(#${mask?.id})`);
    expect(g?.querySelectorAll('.tl-donut__slice')).toHaveLength(2);
  });
});
