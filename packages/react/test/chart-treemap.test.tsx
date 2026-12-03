import { TreemapContract, type TreemapProps } from '@terracelab/trellis-contracts';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { Treemap } from '../src/charts/index.js';

const DATA = [
  { label: '농산물', value: 60, group: '재료비' },
  { label: '축산물', value: 30, group: '재료비' },
  { label: '급여', value: 40, group: '인건비' },
  { label: '물류비', value: 10, group: '경비' },
];

function cells(container: HTMLElement) {
  return [...container.querySelectorAll<SVGGElement>('.tl-treemap__cell')];
}

function area(g: SVGGElement) {
  const r = g.querySelector('rect')!;
  return Number(r.getAttribute('width')) * Number(r.getAttribute('height'));
}

/** 칸 가운데에 포인터를 둔다(시험 환경의 루트는 0,0에 있다) */
function hoverCell(container: HTMLElement, g: SVGGElement) {
  const r = g.querySelector('rect')!;
  const x = Number(r.getAttribute('x')) + Number(r.getAttribute('width')) / 2;
  const y = Number(r.getAttribute('y')) + Number(r.getAttribute('height')) / 2;
  fireEvent.pointerMove(container.querySelector('svg.tl-chart__svg')!, {
    clientX: x,
    clientY: y,
    pointerType: 'mouse',
  });
}

describe('Treemap', () => {
  it('contract parity: displayName · props', () => {
    expect(Treemap.displayName).toBe(TreemapContract.name);
    expectTypeOf<TreemapProps>().toMatchTypeOf<Parameters<typeof Treemap>[0]>();
    for (const [k, meta] of Object.entries(TreemapContract.props))
      expect(meta.description, k).toBeTruthy();
  });

  it('항목마다 칸 하나, 루트는 role="img" + ariaLabel', () => {
    const { container, getByRole } = render(<Treemap data={DATA} ariaLabel="시험 칸 차트" />);
    expect(getByRole('img', { name: '시험 칸 차트' })).toHaveClass('tl-chart', 'tl-treemap');
    expect(cells(container)).toHaveLength(4);
  });

  it('넓이는 값에 비례한다(간격 2만큼 오차)', () => {
    const { container } = render(
      <Treemap
        data={[
          { label: 'a', value: 300 },
          { label: 'b', value: 100 },
        ]}
        height={200}
        ariaLabel="비례"
      />,
    );
    const [a, b] = cells(container).map(area);
    expect(a! / b!).toBeGreaterThan(2.8);
    expect(a! / b!).toBeLessThan(3.2);
  });

  it('0 · 음수 항목은 칸이 없다', () => {
    const { container } = render(
      <Treemap
        data={[
          { label: 'a', value: 50 },
          { label: '영', value: 0 },
          { label: '음', value: -20 },
          { label: 'b', value: 50 },
        ]}
        ariaLabel="0 음수"
      />,
    );
    expect(cells(container)).toHaveLength(2);
    expect(container.textContent).not.toContain('영');
  });

  it('묶음 색은 상수 맵, 맵에 없는 묶음은 compare, 맵이 없으면 한 색', () => {
    const { container } = render(
      <Treemap
        data={DATA}
        groupColors={{ 재료비: 'series-1', 인건비: 'series-2' }}
        ariaLabel="묶음"
      />,
    );
    const colors = cells(container).map((g) => [g.dataset.group, g.dataset.color]);
    expect(colors).toEqual([
      ['재료비', 'series-1'],
      ['재료비', 'series-1'],
      ['인건비', 'series-2'],
      ['경비', 'compare'],
    ]);
    const single = render(<Treemap data={DATA} color="series-3" ariaLabel="한 색" />);
    expect(new Set(cells(single.container).map((g) => g.dataset.color))).toEqual(
      new Set(['series-3']),
    );
  });

  it('칸 글자: 큰 칸은 이름 + 값, 작은 칸은 글자가 없다', () => {
    const { container } = render(
      <Treemap
        data={[
          { label: '큰 칸', value: 10_000 },
          { label: '작은 칸', value: 300 },
        ]}
        height={200}
        ariaLabel="글자"
      />,
    );
    const [big, small] = cells(container);
    expect(big!.querySelector('.tl-treemap__name')?.textContent).toBe('큰 칸');
    expect(big!.querySelector('.tl-treemap__value')?.textContent).toBe('10,000');
    expect(small!.querySelector('.tl-treemap__text')).toBeNull();
  });

  it('툴팁: 제목 = 칸 이름, 줄 = 묶음 · 값, 비율', () => {
    const { container } = render(
      <Treemap
        data={DATA}
        groupColors={{ 재료비: 'series-1', 인건비: 'series-2', 경비: 'series-4' }}
        unit="원"
        ariaLabel="툴팁"
      />,
    );
    const g = cells(container).find((c) => c.dataset.group === '인건비')!;
    hoverCell(container, g);
    expect(container.querySelector('.tl-treemap__active')).not.toBeNull();
    expect(container.querySelector('.tl-chart-tooltip__label')?.textContent).toBe('급여');
    const rows = [...container.querySelectorAll('.tl-chart-tooltip__row')].map(
      (r) => r.textContent,
    );
    expect(rows).toEqual(['인건비40원', '비율28.6%']);
  });

  it('색은 ChartColor 슬롯만 받는다', () => {
    render(
      <Treemap
        data={DATA}
        // @ts-expect-error hex 문자열은 타입이 막는다
        color="#ff0000"
        ariaLabel="색"
      />,
    );
    render(
      <Treemap
        data={DATA}
        // @ts-expect-error 묶음 맵도 슬롯만 받는다
        groupColors={{ 재료비: '#ff0000' }}
        ariaLabel="묶음 색"
      />,
    );
  });
});
