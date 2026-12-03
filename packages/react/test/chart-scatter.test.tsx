import { ScatterChartContract, type ScatterChartProps } from '@terracelab/trellis-contracts';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { ScatterChart } from '../src/charts/index.js';

const ROWS = [
  { name: '가', a: 10, b: 100, s: 4, g: '북' },
  { name: '나', a: 20, b: 300, s: 16, g: '남' },
  { name: '다', a: 30, b: 200, s: 1, g: '북' },
];

function points(container: HTMLElement) {
  return [...container.querySelectorAll<SVGCircleElement>('.tl-scatter-chart__point')];
}

/** 차트 루트 기준 좌표에 포인터를 둔다(시험 환경의 루트는 0,0에 있다) */
function hoverAt(container: HTMLElement, x: number, y: number) {
  const svg = container.querySelector('svg.tl-chart__svg')!;
  fireEvent.pointerMove(svg, { clientX: x, clientY: y, pointerType: 'mouse' });
}

describe('ScatterChart', () => {
  it('contract parity: displayName · props', () => {
    expect(ScatterChart.displayName).toBe(ScatterChartContract.name);
    expectTypeOf<ScatterChartProps<Record<string, unknown>>>().toMatchTypeOf<
      Parameters<typeof ScatterChart<Record<string, unknown>>>[0]
    >();
    for (const [k, meta] of Object.entries(ScatterChartContract.props))
      expect(meta.description, k).toBeTruthy();
  });

  it('행마다 점 하나, 루트는 role="img" + ariaLabel', () => {
    const { container, getByRole } = render(
      <ScatterChart
        data={ROWS}
        name="name"
        x={{ key: 'a', label: '가로' }}
        y={{ key: 'b', label: '세로' }}
        ariaLabel="시험 산점도"
      />,
    );
    expect(getByRole('img', { name: '시험 산점도' })).toHaveClass('tl-chart', 'tl-scatter-chart');
    expect(points(container)).toHaveLength(3);
    // 크기 필드가 없으면 모두 같은 반지름
    expect(new Set(points(container).map((c) => c.getAttribute('r')))).toEqual(new Set(['4']));
  });

  it('축은 0을 넣지 않고 데이터 범위에 맞춘다', () => {
    const { container } = render(
      <ScatterChart
        data={[
          { n: 'a', x: 1200, y: 82 },
          { n: 'b', x: 1800, y: 96 },
        ]}
        name="n"
        x={{ key: 'x', label: 'x' }}
        y={{ key: 'y', label: 'y' }}
        ariaLabel="범위"
      />,
    );
    const yTicks = [...container.querySelectorAll('.tl-chart__axis--y .tl-chart__tick')].map(
      (t) => t.textContent,
    );
    expect(yTicks).not.toContain('0');
    expect(yTicks[0]).toBe('80');
  });

  it('크기 필드: 넓이가 값에 비례한다(값 4배 → 반지름 2배)', () => {
    const { container } = render(
      <ScatterChart
        data={ROWS}
        name="name"
        x={{ key: 'a', label: '가로' }}
        y={{ key: 'b', label: '세로' }}
        size={{ key: 's', label: '크기' }}
        ariaLabel="크기"
      />,
    );
    // 크기 16 · 4 · 1 → 반지름 16 · 8 · 4. 큰 점을 먼저 그린다
    const radii = points(container).map((c) => Number(c.getAttribute('r')));
    expect(radii).toEqual([16, 8, 4]);
  });

  it('묶음 색은 상수 맵, 맵에 없는 값은 compare', () => {
    const { container } = render(
      <ScatterChart
        data={ROWS}
        name="name"
        x={{ key: 'a', label: '가로' }}
        y={{ key: 'b', label: '세로' }}
        group={{ key: 'g', label: '권역', colors: { 북: 'series-2' } }}
        ariaLabel="묶음"
      />,
    );
    const fills = points(container).map((c) => [c.dataset.group, c.getAttribute('fill')]);
    expect(fills).toContainEqual(['북', 'var(--tl-color-chart-series-2)']);
    expect(fills).toContainEqual(['남', 'var(--tl-color-chart-compare)']);
  });

  it('점 1개: 눈금이 깨지지 않고 점이 그림 영역 안에 있다', () => {
    const { container } = render(
      <ScatterChart
        data={[{ n: '하나', x: 5, y: 5 }]}
        name="n"
        x={{ key: 'x', label: 'x' }}
        y={{ key: 'y', label: 'y' }}
        ariaLabel="하나"
      />,
    );
    const [p] = points(container);
    expect(p).toBeDefined();
    const cx = Number(p!.getAttribute('cx'));
    const cy = Number(p!.getAttribute('cy'));
    expect(Number.isFinite(cx) && Number.isFinite(cy)).toBe(true);
    expect(cx).toBeGreaterThan(0);
    expect(cx).toBeLessThan(480);
    expect(container.querySelectorAll('.tl-chart__axis--y .tl-chart__tick').length).toBeGreaterThan(
      1,
    );
  });

  it('같은 좌표 점 여럿: 모두 그리고 툴팁 제목에 이름을 함께 적는다', () => {
    const same = [
      { n: '강남점', x: 3, y: 7 },
      { n: '판교점', x: 3, y: 7 },
      { n: '수원점', x: 3, y: 7 },
      { n: '일산점', x: 3, y: 7 },
      { n: '서면점', x: 9, y: 1 },
    ];
    const { container } = render(
      <ScatterChart
        data={same}
        name="n"
        x={{ key: 'x', label: 'x' }}
        y={{ key: 'y', label: 'y' }}
        ariaLabel="같은 자리"
      />,
    );
    expect(points(container)).toHaveLength(5);
    const p = points(container).find(
      (c) => c.getAttribute('cx') === points(container)[0]!.getAttribute('cx'),
    )!;
    hoverAt(container, Number(p.getAttribute('cx')), Number(p.getAttribute('cy')));
    const title = container.querySelector('.tl-chart-tooltip__label');
    expect(title?.textContent).toBe('강남점, 판교점 외 2개');
  });

  it('기준선: mean이면 평균 값에 점선과 라벨', () => {
    const { container } = render(
      <ScatterChart
        data={ROWS}
        name="name"
        x={{ key: 'a', label: '가로' }}
        y={{ key: 'b', label: '세로', reference: 'mean' }}
        ariaLabel="평균"
      />,
    );
    const ref = container.querySelector('.tl-scatter-chart__reference[data-axis="y"]');
    expect(ref?.querySelector('.tl-chart__rule')).not.toBeNull();
    expect(ref?.textContent).toBe('평균 200');
  });

  it('툴팁 줄: 묶음 · x · y · 크기', () => {
    const { container } = render(
      <ScatterChart
        data={ROWS}
        name="name"
        x={{ key: 'a', label: '가로', unit: '건' }}
        y={{ key: 'b', label: '세로', unit: '원' }}
        size={{ key: 's', label: '크기' }}
        group={{ key: 'g', label: '권역', colors: { 북: 'series-1', 남: 'series-2' } }}
        ariaLabel="툴팁"
      />,
    );
    const p = points(container).find((c) => c.dataset.group === '남')!;
    hoverAt(container, Number(p.getAttribute('cx')), Number(p.getAttribute('cy')));
    expect(container.querySelector('.tl-scatter-chart__active')).not.toBeNull();
    const rows = [...container.querySelectorAll('.tl-chart-tooltip__row')].map(
      (r) => r.textContent,
    );
    expect(rows).toEqual(['권역남', '가로20건', '세로300원', '크기16']);
  });

  it('색은 ChartColor 슬롯만 받는다', () => {
    render(
      <ScatterChart
        data={ROWS}
        name="name"
        x={{ key: 'a', label: '가로' }}
        y={{ key: 'b', label: '세로' }}
        // @ts-expect-error hex 문자열은 타입이 막는다
        color="#ff0000"
        ariaLabel="색"
      />,
    );
    render(
      <ScatterChart
        data={ROWS}
        name="name"
        x={{ key: 'a', label: '가로' }}
        y={{ key: 'b', label: '세로' }}
        // @ts-expect-error 묶음 색도 슬롯만
        group={{ key: 'g', label: '권역', colors: { 북: '#00ff00' } }}
        ariaLabel="묶음 색"
      />,
    );
  });
});
