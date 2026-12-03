import { SankeyChartContract, type SankeyChartProps } from '@terracelab/trellis-contracts';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { SankeyChart } from '../src/charts/index.js';

const NODES = [
  { id: 'in', label: '입금', color: 'income' as const },
  { id: 'acc', label: '계좌', color: 'compare' as const },
  { id: 'buy', label: '매입', color: 'expense' as const },
  { id: 'pay', label: '인건비', color: 'expense' as const },
];
const FLOWS = [
  { source: 'in', target: 'acc', value: 100 },
  { source: 'acc', target: 'buy', value: 60 },
  { source: 'acc', target: 'pay', value: 40 },
];

const bands = (c: HTMLElement) => [...c.querySelectorAll<SVGPathElement>('.tl-sankey-chart__band')];
const nodesOf = (c: HTMLElement) => [...c.querySelectorAll<SVGGElement>('.tl-sankey-chart__node')];

function point(c: HTMLElement, el: Element) {
  fireEvent.pointerMove(el, { clientX: 10, clientY: 10, pointerType: 'mouse' });
  return c;
}

describe('SankeyChart', () => {
  it('contract parity: displayName · props', () => {
    expect(SankeyChart.displayName).toBe(SankeyChartContract.name);
    expectTypeOf<SankeyChartProps>().toMatchTypeOf<Parameters<typeof SankeyChart>[0]>();
    for (const [k, meta] of Object.entries(SankeyChartContract.props))
      expect(meta.description, k).toBeTruthy();
  });

  it('흐름마다 띠, 노드마다 막대 · 라벨, 루트는 role="img"', () => {
    const { container, getByRole } = render(
      <SankeyChart nodes={NODES} flows={FLOWS} ariaLabel="시험 흐름" />,
    );
    expect(getByRole('img', { name: '시험 흐름' })).toHaveClass('tl-chart', 'tl-sankey-chart');
    expect(bands(container)).toHaveLength(3);
    expect(nodesOf(container)).toHaveLength(4);
    expect(container.querySelector('.tl-sankey-chart__name')?.textContent).toBe('입금');
  });

  it('띠 색은 출발 노드 색, 노드 색은 슬롯(수입 빨강 · 지출 파랑)', () => {
    const { container } = render(<SankeyChart nodes={NODES} flows={FLOWS} ariaLabel="색" />);
    expect(bands(container).map((b) => b.getAttribute('fill'))).toEqual([
      'var(--tl-color-finance-income)',
      'var(--tl-color-chart-compare)',
      'var(--tl-color-chart-compare)',
    ]);
    const bars = nodesOf(container).map((g) => g.querySelector('rect')!.getAttribute('fill'));
    expect(bars).toContain('var(--tl-color-finance-expense)');
  });

  it('값 0 흐름은 띠가 없고, 그 흐름만 있는 노드는 그리지 않는다', () => {
    const { container } = render(
      <SankeyChart
        nodes={[...NODES, { id: 'loss', label: '폐기' }]}
        flows={[...FLOWS, { source: 'acc', target: 'loss', value: 0 }]}
        ariaLabel="0"
      />,
    );
    expect(bands(container)).toHaveLength(3);
    expect(container.textContent).not.toContain('폐기');
  });

  it('순환이면 개발 오류를 내고 아무것도 그리지 않는다', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(
      <SankeyChart
        nodes={NODES}
        flows={[...FLOWS, { source: 'buy', target: 'in', value: 5 }]}
        ariaLabel="순환"
      />,
    );
    expect(bands(container)).toHaveLength(0);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('순환'));
    error.mockRestore();
  });

  it('노드를 가리키면 그 노드 · 닿은 띠가 진하고 툴팁은 유입 · 유출', () => {
    const { container } = render(
      <SankeyChart nodes={NODES} flows={FLOWS} unit="원" ariaLabel="가리킴" />,
    );
    const acc = nodesOf(container)[1]!;
    point(container, acc.querySelector('rect')!);
    expect(container.querySelector('.tl-sankey-chart')).toHaveAttribute('data-focus');
    expect(bands(container).filter((b) => b.dataset.active !== undefined)).toHaveLength(3);
    expect(container.querySelector('.tl-chart-tooltip__label')?.textContent).toBe('계좌');
    const rows = [...container.querySelectorAll('.tl-chart-tooltip__row')].map(
      (r) => r.textContent,
    );
    expect(rows).toEqual(['유입100원', '유출100원']);
  });

  it('띠를 가리키면 툴팁은 출발 → 도착 · 흐름 · 비율', () => {
    const { container } = render(
      <SankeyChart nodes={NODES} flows={FLOWS} unit="원" ariaLabel="띠" />,
    );
    point(container, bands(container)[2]!);
    expect(container.querySelector('.tl-chart-tooltip__label')?.textContent).toBe('계좌 → 인건비');
    const rows = [...container.querySelectorAll('.tl-chart-tooltip__row')].map(
      (r) => r.textContent,
    );
    expect(rows).toEqual(['흐름40원', '비율40.0%']);
    expect(bands(container).filter((b) => b.dataset.active !== undefined)).toHaveLength(1);
  });

  it('색은 ChartColor 슬롯만 받는다', () => {
    render(
      <SankeyChart
        nodes={NODES}
        flows={FLOWS}
        // @ts-expect-error hex 문자열은 타입이 막는다
        color="#ff0000"
        ariaLabel="색"
      />,
    );
    render(
      <SankeyChart
        // @ts-expect-error 노드 색도 슬롯만 받는다
        nodes={[{ id: 'a', label: 'a', color: '#ff0000' }]}
        flows={[]}
        ariaLabel="노드 색"
      />,
    );
  });
});
