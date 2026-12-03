import { CohortChartContract } from '@terracelab/trellis-contracts';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CohortChart } from '../src/charts/index.js';

function cells(container: HTMLElement) {
  return [...container.querySelectorAll<HTMLElement>('.tl-cohort-chart__cell')];
}

const COHORTS = [
  { label: '05월', size: 40, values: [80, 60, 50] },
  { label: '06월', size: 20, values: [70, 45] },
  { label: '07월', size: 10, values: [90] },
];

describe('CohortChart', () => {
  it('contract parity: displayName · props 메타', () => {
    expect(CohortChart.displayName).toBe(CohortChartContract.name);
    for (const [k, meta] of Object.entries(CohortChartContract.props))
      expect(meta.description, k).toBeTruthy();
  });

  it('기수 × 기간 칸, 아직 오지 않은 기간은 비어 계단 모양', () => {
    const { container, getByRole } = render(
      <CohortChart cohorts={COHORTS} periodUnit="개월" ariaLabel="재주문율" />,
    );
    expect(getByRole('img', { name: '재주문율' })).toHaveClass('tl-chart', 'tl-cohort-chart');
    expect(cells(container)).toHaveLength(9);
    const future = cells(container).map((c) => c.hasAttribute('data-future'));
    expect(future).toEqual([false, false, false, false, false, true, false, true, true]);
    expect(cells(container).map((c) => c.dataset.level ?? '-')).toEqual([
      '5',
      '4',
      '3',
      '4',
      '3',
      '-',
      '5',
      '-',
      '-',
    ]);
    const heads = [...container.querySelectorAll('.tl-cohort-chart__period')].map(
      (h) => h.textContent,
    );
    expect(heads).toEqual(['1개월', '2개월', '3개월']);
    // 크기 열은 색 없는 숫자
    expect(
      [...container.querySelectorAll('.tl-cohort-chart__size')].map((s) => s.textContent),
    ).toEqual(['40', '20', '10']);
  });

  it('가중 평균 줄: 크기 합과 기간별 가중 평균', () => {
    const { container } = render(
      <CohortChart cohorts={COHORTS} periodUnit="개월" average ariaLabel="평균" />,
    );
    const avgCells = cells(container).filter((c) => c.hasAttribute('data-average'));
    expect(avgCells).toHaveLength(3);
    // 1개월: (80×40 + 70×20 + 90×10) ÷ 70 = 78.6
    expect(avgCells[0]!.textContent).toBe('78.6%');
    expect(container.querySelector('.tl-cohort-chart__size[data-average]')?.textContent).toBe('70');
    expect(container.querySelector('.tl-cohort-chart__label[data-average]')?.textContent).toBe(
      '가중 평균',
    );
  });

  it('툴팁: 기수 · 기간 제목, 유지율 · 남은 수', () => {
    const { container } = render(
      <CohortChart cohorts={COHORTS} periodUnit="개월" sizeUnit="곳" ariaLabel="툴팁" />,
    );
    fireEvent.pointerMove(cells(container)[1]!, {
      clientX: 200,
      clientY: 30,
      pointerType: 'mouse',
    });
    expect(container.querySelector('.tl-chart-tooltip__label')?.textContent).toBe('05월 · 2개월');
    const rows = [...container.querySelectorAll('.tl-chart-tooltip__row')].map(
      (r) => r.textContent,
    );
    expect(rows).toEqual(['유지율60.0%', '남은 수24곳']);
    // 빈 칸(아직 오지 않은 기간)은 툴팁이 없다
    fireEvent.pointerMove(cells(container)[5]!, {
      clientX: 300,
      clientY: 60,
      pointerType: 'mouse',
    });
    expect(container.querySelector('.tl-chart-tooltip__label')).toBeNull();
  });

  it('기수 1개 · 기간 1개', () => {
    const { container } = render(
      <CohortChart
        cohorts={[{ label: '1기', size: 8, values: [75] }]}
        periodUnit="분기"
        ariaLabel="하나"
      />,
    );
    expect(cells(container)).toHaveLength(1);
    expect(cells(container)[0]!.dataset.level).toBe('4');
  });

  it('크기 0 기수: 그려지고 평균에서 빠진다', () => {
    const { container } = render(
      <CohortChart
        cohorts={[
          { label: '0명', size: 0, values: [0] },
          { label: '10명', size: 10, values: [50] },
        ]}
        periodUnit="개월"
        average
        ariaLabel="크기 0"
      />,
    );
    expect(cells(container)[0]!.dataset.level).toBe('0');
    const avg = cells(container).filter((c) => c.hasAttribute('data-average'));
    expect(avg[0]!.textContent).toBe('50.0%');
  });
});
