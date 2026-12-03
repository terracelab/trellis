import { RegionTileMapContract, type RegionTileMapProps } from '@terracelab/trellis-contracts';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { RegionTileMap } from '../src/charts/index.js';

const tiles = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('.tl-region-tile-map__tile')];
const tile = (c: HTMLElement, code: string) =>
  c.querySelector<HTMLElement>(`.tl-region-tile-map__tile[data-code="${code}"]`)!;

describe('RegionTileMap', () => {
  it('contract parity: displayName · props', () => {
    expect(RegionTileMap.displayName).toBe(RegionTileMapContract.name);
    expectTypeOf<RegionTileMapProps>().toMatchTypeOf<Parameters<typeof RegionTileMap>[0]>();
    for (const [k, meta] of Object.entries(RegionTileMapContract.props))
      expect(meta.description, k).toBeTruthy();
  });

  it('시도마다 칸 하나(16), 루트는 role="img" + ariaLabel', () => {
    const { container, getByRole } = render(
      <RegionTileMap data={[{ code: '11', value: 10 }]} ariaLabel="시험 타일" />,
    );
    expect(getByRole('img', { name: '시험 타일' })).toHaveClass('tl-chart', 'tl-region-tile-map');
    expect(tiles(container)).toHaveLength(16);
    expect(tile(container, '12').textContent).toBe('전남광주');
  });

  it('단계: 최댓값 기준 5단계, 값 없음 · 0은 단계 없음(track)', () => {
    const { container } = render(
      <RegionTileMap
        data={[
          { code: '11', value: 100 },
          { code: '41', value: 50 },
          { code: '26', value: 1 },
          { code: '27', value: 0 },
          { code: '28', value: null },
        ]}
        ariaLabel="단계"
      />,
    );
    expect(tile(container, '11').dataset.level).toBe('5');
    expect(tile(container, '41').dataset.level).toBe('3');
    expect(tile(container, '26').dataset.level).toBe('1');
    expect(tile(container, '27').dataset.level).toBeUndefined();
    expect(tile(container, '28').dataset.level).toBeUndefined();
    expect(tile(container, '50').dataset.level).toBeUndefined();
  });

  it('max를 주면 그 값이 기준이다', () => {
    const { container } = render(
      <RegionTileMap data={[{ code: '11', value: 100 }]} max={500} ariaLabel="기준" />,
    );
    expect(tile(container, '11').dataset.level).toBe('1');
  });

  it('값 글자: 들어가면 쓰고, 긴 값이나 showValues=false면 이름만', () => {
    const short = render(<RegionTileMap data={[{ code: '11', value: 42 }]} ariaLabel="짧음" />);
    expect(
      tile(short.container, '11').querySelector('.tl-region-tile-map__value')?.textContent,
    ).toBe('42');
    const long = render(
      <RegionTileMap data={[{ code: '11', value: 123_456_789 }]} ariaLabel="긺" />,
    );
    expect(tile(long.container, '11').querySelector('.tl-region-tile-map__value')).toBeNull();
    const off = render(
      <RegionTileMap data={[{ code: '11', value: 42 }]} showValues={false} ariaLabel="끔" />,
    );
    expect(tile(off.container, '11').querySelector('.tl-region-tile-map__value')).toBeNull();
  });

  it('범례 5칸, legend=false면 없다', () => {
    const on = render(<RegionTileMap data={[]} ariaLabel="범례" />);
    expect(on.container.querySelectorAll('.tl-region-tile-map__swatch')).toHaveLength(5);
    const off = render(<RegionTileMap data={[]} legend={false} ariaLabel="범례 없음" />);
    expect(off.container.querySelector('.tl-region-tile-map__legend')).toBeNull();
  });

  it('툴팁: 제목 = 시도 이름, 줄 = 값(단위), 값 없으면 없음', () => {
    const { container } = render(
      <RegionTileMap data={[{ code: '51', value: 7 }]} unit="곳" ariaLabel="툴팁" />,
    );
    const grid = container.querySelector('.tl-region-tile-map__grid')!;
    fireEvent.pointerMove(tile(container, '51'), { clientX: 5, clientY: 5, pointerType: 'mouse' });
    expect(grid.querySelector('[data-active]')).toBe(tile(container, '51'));
    expect(container.querySelector('.tl-chart-tooltip__label')?.textContent).toBe('강원특별자치도');
    expect(container.querySelector('.tl-chart-tooltip__row')?.textContent).toBe('값(곳)7곳');
    fireEvent.pointerMove(tile(container, '50'), { clientX: 5, clientY: 5, pointerType: 'mouse' });
    expect(container.querySelector('.tl-chart-tooltip__row')?.textContent).toBe('값(곳)없음');
  });

  it('시도 표에 없는 코드는 그리지 않고 개발 모드 경고', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(
      <RegionTileMap data={[{ code: '29', value: 5 }]} ariaLabel="옛 코드" />,
    );
    expect(tiles(container)).toHaveLength(16);
    expect(container.querySelector('[data-code="29"]')).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"29"'));
    warn.mockRestore();
  });
});
