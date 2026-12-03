import { HistogramContract, type HistogramProps } from '@terracelab/trellis-contracts';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { Histogram } from '../src/charts/index.js';

function bars(container: HTMLElement) {
  return [...container.querySelectorAll<SVGPathElement>('.tl-histogram__bar')];
}

/** 경로 d의 막대 높이(아래 끝 − 위 끝) */
function heightOf(d: string): number {
  const bottom = Number(/^M[\d.]+,([\d.]+)/.exec(d)?.[1]);
  const ys = [...d.matchAll(/[ ,]([\d.]+)H/g)].map((m) => Number(m[1]));
  return bottom - Math.min(...ys);
}

const HOURS = [38, 41, 42, 44, 45, 46, 47, 48, 48, 49, 53, 56];

describe('Histogram', () => {
  it('contract parity: displayName · props', () => {
    expect(Histogram.displayName).toBe(HistogramContract.name);
    expectTypeOf<HistogramProps<Record<string, unknown>>>().toMatchTypeOf<
      Parameters<typeof Histogram<Record<string, unknown>>>[0]
    >();
    for (const [k, meta] of Object.entries(HistogramContract.props))
      expect(meta.description, k).toBeTruthy();
  });

  it('구간마다 막대 하나, 한 색, 루트는 role="img"', () => {
    const { container, getByRole } = render(
      <Histogram data={HOURS} binWidth={5} ariaLabel="근무시간" />,
    );
    expect(getByRole('img', { name: '근무시간' })).toHaveClass('tl-chart', 'tl-histogram');
    // 35 ~ 60: 35 · 40 · 45 · 50 · 55 구간
    expect(bars(container)).toHaveLength(5);
    expect(new Set(bars(container).map((b) => b.getAttribute('fill')))).toEqual(
      new Set(['var(--tl-color-chart-series-1)']),
    );
    const ticks = [...container.querySelectorAll('.tl-chart__axis--x .tl-chart__tick')].map(
      (t) => t.textContent,
    );
    expect(ticks[0]).toBe('35');
    expect(ticks.at(-1)).toBe('60');
  });

  it('막대 높이는 개수에 비례(45 ~ 49 구간 6개 = 35 ~ 39 구간 1개의 6배)', () => {
    const { container } = render(<Histogram data={HOURS} binWidth={5} ariaLabel="비례" />);
    const h = bars(container).map((b) => heightOf(b.getAttribute('d')!));
    expect(h[2]! / h[0]!).toBeCloseTo(6, 1);
  });

  it('행 배열 + field', () => {
    const rows = HOURS.map((h, i) => ({ id: i, hours: h }));
    const { container } = render(
      <Histogram data={rows} field="hours" binWidth={5} ariaLabel="행" />,
    );
    expect(bars(container)).toHaveLength(5);
  });

  it('모두 같은 값: 막대 하나와 라벨 하나', () => {
    const { container } = render(<Histogram data={[40, 40, 40]} unit="시간" ariaLabel="같은 값" />);
    expect(bars(container)).toHaveLength(1);
    expect(container.querySelector('.tl-chart__axis--x')?.textContent).toBe('40시간');
  });

  it('빈 배열: 막대 없음, 깨지지 않는다', () => {
    const { container } = render(<Histogram data={[]} ariaLabel="빈" />);
    expect(bars(container)).toHaveLength(0);
    expect(container.querySelector('svg.tl-chart__svg')).not.toBeNull();
  });

  it('기준선: 범위 안이면 세로 점선과 라벨', () => {
    const { container } = render(
      <Histogram
        data={HOURS}
        binWidth={5}
        reference={{ value: 52, label: '주 52시간' }}
        ariaLabel="기준"
      />,
    );
    const ref = container.querySelector('.tl-histogram__reference');
    expect(ref?.querySelector('.tl-chart__rule')).not.toBeNull();
    expect(ref?.textContent).toBe('주 52시간');
  });

  it('툴팁: 구간 라벨 · 개수 · 비율', () => {
    const { container } = render(
      <Histogram data={HOURS} binWidth={5} unit="시간" countUnit="명" ariaLabel="툴팁" />,
    );
    const b = bars(container)[2]!;
    const x0 = Number(/^M([\d.]+)/.exec(b.getAttribute('d')!)?.[1]) + 2;
    fireEvent.pointerMove(container.querySelector('svg')!, {
      clientX: x0,
      clientY: 120,
      pointerType: 'mouse',
    });
    expect(container.querySelector('.tl-chart-tooltip__label')?.textContent).toBe('45 ~ 49시간');
    const rows = [...container.querySelectorAll('.tl-chart-tooltip__row')].map(
      (r) => r.textContent,
    );
    expect(rows).toEqual(['개수6명', '비율50.0%']);
  });

  it('색은 ChartColor 슬롯만 받는다', () => {
    render(
      <Histogram
        data={HOURS}
        // @ts-expect-error hex 문자열은 타입이 막는다
        color="#123456"
        ariaLabel="색"
      />,
    );
  });
});
