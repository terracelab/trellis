import { MatrixHeatmapContract } from '@terracelab/trellis-contracts';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MatrixHeatmap } from '../src/charts/index.js';

function cells(container: HTMLElement) {
  return [...container.querySelectorAll<HTMLElement>('.tl-matrix-heatmap__cell')];
}

describe('MatrixHeatmap', () => {
  it('contract parity: displayName · props 메타', () => {
    expect(MatrixHeatmap.displayName).toBe(MatrixHeatmapContract.name);
    for (const [k, meta] of Object.entries(MatrixHeatmapContract.props))
      expect(meta.description, k).toBeTruthy();
  });

  it('행 × 열 칸, 루트는 role="img"', () => {
    const { container, getByRole } = render(
      <MatrixHeatmap
        rows={['월', '화']}
        columns={['9시', '10시', '11시']}
        values={[
          [1, 5, 10],
          [2, 4, 8],
        ]}
        ariaLabel="요일 시간대"
      />,
    );
    expect(getByRole('img', { name: '요일 시간대' })).toHaveClass('tl-chart', 'tl-matrix-heatmap');
    expect(cells(container)).toHaveLength(6);
    expect(cells(container).map((c) => c.dataset.level)).toEqual(['1', '3', '5', '1', '2', '4']);
    expect(container.querySelectorAll('.tl-matrix-heatmap__row')).toHaveLength(2);
    expect(container.querySelectorAll('.tl-matrix-heatmap__swatch')).toHaveLength(5);
  });

  it('모든 값이 같음: 모두 5단계', () => {
    const { container } = render(
      <MatrixHeatmap
        rows={['a', 'b']}
        columns={['x', 'y']}
        values={[
          [3, 3],
          [3, 3],
        ]}
        ariaLabel="같음"
      />,
    );
    expect(new Set(cells(container).map((c) => c.dataset.level))).toEqual(new Set(['5']));
  });

  it('빈 칸 섞임: null은 data-empty · 0단계, 툴팁 "없음"', () => {
    const { container } = render(
      <MatrixHeatmap
        rows={['일']}
        columns={['8시', '9시']}
        values={[[null, 6]]}
        unit="건"
        showValues
        ariaLabel="빈 칸"
      />,
    );
    const [empty, full] = cells(container);
    expect(empty).toHaveAttribute('data-empty');
    expect(empty!.dataset.level).toBe('0');
    expect(empty!.textContent).toBe('');
    expect(full!.textContent).toBe('6');
    fireEvent.pointerMove(empty!, { clientX: 40, clientY: 30, pointerType: 'mouse' });
    expect(container.querySelector('.tl-chart-tooltip__label')?.textContent).toBe('일 · 8시');
    expect(container.querySelector('.tl-chart-tooltip__row')?.textContent).toBe('값(건)없음');
    fireEvent.pointerMove(full!, { clientX: 80, clientY: 30, pointerType: 'mouse' });
    expect(full).toHaveAttribute('data-active');
    expect(container.querySelector('.tl-chart-tooltip__row')?.textContent).toBe('값(건)6건');
  });

  it('max 고정: 그 값이 5단계 끝', () => {
    const { container } = render(
      <MatrixHeatmap
        rows={['a']}
        columns={['x', 'y']}
        values={[[3, 6]]}
        max={15}
        ariaLabel="고정"
      />,
    );
    expect(cells(container).map((c) => c.dataset.level)).toEqual(['1', '2']);
  });

  it('칸이 좁으면 값 글자를 감추고 열 라벨을 솎는다', () => {
    const cols = Array.from({ length: 48 }, (_, i) => `${i}시`);
    const { container } = render(
      <MatrixHeatmap
        rows={['월']}
        columns={cols}
        values={[cols.map((_, i) => i * 1000)]}
        showValues
        ariaLabel="좁음"
      />,
    );
    // 폭 480(시험 환경)에 48칸: 값 글자(46,000)가 들어가지 않는다
    expect(cells(container).every((c) => c.textContent === '')).toBe(true);
    const shown = [...container.querySelectorAll('.tl-matrix-heatmap__col')].filter(
      (c) => c.textContent,
    );
    expect(shown.length).toBeGreaterThan(1);
    expect(shown.length).toBeLessThan(48);
  });
});
