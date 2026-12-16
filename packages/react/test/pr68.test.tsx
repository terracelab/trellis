// 버그 · 좁은 폭(PR-68, 서비스 관리자 보강 요청): WaterfallChart caption · SideNav 접힌 footer ·
// SegmentedControl 넘침 · ChartCard 머리 · 선택 행 보조 글자 · 펼침 층 위 알림
import { act, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { WaterfallChart } from '../src/charts/index.js';
import { SegmentedControl, SideNav } from '../src/core/index.js';

/** 콜백을 손으로 부르는 ResizeObserver(차트 폭) */
class FakeRO {
  static all: FakeRO[] = [];
  constructor(public cb: ResizeObserverCallback) {
    FakeRO.all.push(this);
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  fire(width: number) {
    this.cb([{ contentRect: { width } } as ResizeObserverEntry], this as unknown as ResizeObserver);
  }
}

const original = globalThis.ResizeObserver;
afterEach(() => {
  globalThis.ResizeObserver = original;
  FakeRO.all = [];
});

const STEPS = [
  { label: '매출', value: 420_000_000, kind: 'start' as const },
  { label: '인건비', value: -186_000_000, kind: 'delta' as const, caption: '44%' },
  { label: '재료비', value: -124_500_000, kind: 'delta' as const, caption: '30%' },
  { label: '경비', value: -38_200_000, kind: 'delta' as const, caption: '9%' },
  { label: '광고', value: -12_000_000, kind: 'delta' as const, caption: '3%' },
  { label: '수수료', value: -9_000_000, kind: 'delta' as const, caption: '2%' },
  { label: '추가', value: 25_000_000, kind: 'delta' as const, caption: '추가 편성' },
  { label: '이익', value: 75_300_000, kind: 'total' as const },
];

const captions = (c: HTMLElement) => c.querySelectorAll('.tl-chart__tick-caption');

describe('WaterfallChart caption(좁은 폭)', () => {
  it('넓으면 caption을 막대 아래에 그린다', () => {
    globalThis.ResizeObserver = FakeRO as unknown as typeof ResizeObserver;
    const { container } = render(<WaterfallChart steps={STEPS} ariaLabel="손익 흐름" />);
    act(() => FakeRO.all.forEach((ro) => ro.fire(1200)));
    expect(captions(container)).toHaveLength(6);
  });

  it('하나라도 칸 폭을 넘으면 caption 줄을 통째로 빼고 툴팁 제목에 적는다', () => {
    globalThis.ResizeObserver = FakeRO as unknown as typeof ResizeObserver;
    const { container } = render(<WaterfallChart steps={STEPS} ariaLabel="손익 흐름" />);
    act(() => FakeRO.all.forEach((ro) => ro.fire(340)));
    expect(captions(container)).toHaveLength(0);
    // 단계 라벨은 그대로 다 그린다
    expect(container.querySelectorAll('.tl-chart__axis--x .tl-chart__tick')).toHaveLength(8);
    // 둘째 막대(인건비) 가운데를 가리키면 툴팁 제목이 "인건비 · 44%"
    const tick = container.querySelectorAll<SVGGElement>('.tl-chart__axis--x > g')[1]!;
    const x = Number(/translate\(([\d.]+)/.exec(tick.getAttribute('transform')!)![1]);
    fireEvent.pointerMove(container.querySelector('svg')!, {
      clientX: x,
      clientY: 100,
      pointerType: 'mouse',
    });
    expect(container.querySelector('.tl-chart-tooltip__label')?.textContent).toBe('인건비 · 44%');
  });
});

describe('SideNav 접힌 footer', () => {
  const sections = [
    { id: 'main', label: '메뉴', items: [{ id: 'home', label: '홈', icon: 'house' as const }] },
  ];

  it('펼치면 footer, 접히면 footer를 숨긴다', () => {
    const { rerender } = render(
      <SideNav sections={sections} footer={<span>테라트레이딩 · 샘플 데이터</span>} />,
    );
    expect(screen.getByText('테라트레이딩 · 샘플 데이터')).toBeInTheDocument();
    rerender(
      <SideNav sections={sections} collapsed footer={<span>테라트레이딩 · 샘플 데이터</span>} />,
    );
    expect(screen.queryByText('테라트레이딩 · 샘플 데이터')).toBeNull();
    expect(document.querySelector('.tl-side-nav__footer')).toBeNull();
  });

  it('접히면 footerCollapsed를 그린다', () => {
    render(
      <SideNav
        sections={sections}
        collapsed
        footer={<span>테라트레이딩 · 샘플 데이터</span>}
        footerCollapsed={<button type="button" aria-label="설정" />}
      />,
    );
    expect(screen.getByRole('button', { name: '설정' })).toBeInTheDocument();
    expect(screen.queryByText('테라트레이딩 · 샘플 데이터')).toBeNull();
  });
});

describe('SegmentedControl 넘침', () => {
  const options = ['전체', '대기', '진행', '보류', '완료'].map((label, i) => ({
    value: String(i),
    label,
    count: 120 + i,
  }));

  /** jsdom은 레이아웃이 없다. 줄 폭 · 내용 폭 · 칸 자리를 손으로 준다 */
  function layout(root: HTMLElement, { client, scroll }: { client: number; scroll: number }) {
    Object.defineProperty(root, 'clientWidth', { configurable: true, value: client });
    Object.defineProperty(root, 'scrollWidth', { configurable: true, value: scroll });
    root.querySelectorAll<HTMLElement>('.tl-segmented-control__segment').forEach((seg, i) => {
      Object.defineProperty(seg, 'offsetLeft', { configurable: true, value: 2 + i * 90 });
      Object.defineProperty(seg, 'offsetWidth', { configurable: true, value: 88 });
    });
  }

  it('넘치지 않으면 data-overflow가 없다', () => {
    globalThis.ResizeObserver = FakeRO as unknown as typeof ResizeObserver;
    render(<SegmentedControl label="상태" options={options} />);
    const root = screen.getByRole('radiogroup');
    layout(root, { client: 460, scroll: 456 });
    act(() => FakeRO.all.forEach((ro) => ro.fire(460)));
    expect(root).not.toHaveAttribute('data-overflow');
  });

  it('넘치면 넘친 쪽을 알리고, 고른 칸이 가려져 있으면 이 줄만 민다', () => {
    globalThis.ResizeObserver = FakeRO as unknown as typeof ResizeObserver;
    const { rerender } = render(<SegmentedControl label="상태" options={options} value="0" />);
    const root = screen.getByRole('radiogroup');
    layout(root, { client: 300, scroll: 456 });
    act(() => FakeRO.all.forEach((ro) => ro.fire(300)));
    expect(root).toHaveAttribute('data-overflow', 'end');
    expect(root.scrollLeft).toBe(0);

    // 넷째 칸(보류, 272 ~ 360)을 고르면 그 오른쪽 끝이 줄 안에 들어오게 민다
    rerender(<SegmentedControl label="상태" options={options} value="3" />);
    expect(root.scrollLeft).toBe(360 - 300);
    act(() => {
      root.dispatchEvent(new Event('scroll'));
    });
    // 60 + 300 < 456이라 오른쪽에도 남는다
    expect(root).toHaveAttribute('data-overflow', 'start end');

    // 끝 칸은 줄 끝까지, 첫 칸은 0까지(안쪽 여백만큼 남기지 않는다)
    rerender(<SegmentedControl label="상태" options={options} value="4" />);
    expect(root.scrollLeft).toBe(456 - 300);
    rerender(<SegmentedControl label="상태" options={options} value="0" />);
    expect(root.scrollLeft).toBe(0);
    act(() => {
      root.dispatchEvent(new Event('scroll'));
    });
    expect(root).toHaveAttribute('data-overflow', 'end');
  });
});

describe('CSS 규칙', () => {
  const css = (path: string) => readFileSync(join(process.cwd(), 'src', path), 'utf8');

  it('펼침 층이 열려 있으면 알림 영역을 그 바로 아래로 내린다', () => {
    const toast = css('Toast/Toast.css');
    for (const cls of [
      'tl-menu__positioner',
      'tl-select__positioner',
      'tl-date-field__positioner',
      'tl-period-picker__positioner',
      'tl-time-field__positioner',
      'tl-code-search__positioner',
      'tl-data-grid__popover-positioner',
      'tl-popover__positioner',
    ])
      expect(toast).toContain(`.${cls}`);
    expect(toast).toMatch(
      /\)\[data-open\]\s*\)\s*\.tl-toast__viewport\s*\{\s*z-index: calc\(var\(--tl-z-dropdown\) - 1\)/,
    );
  });

  it('선택 · 열린 행 안에서는 fg.tertiary를 secondary로 올린다', () => {
    expect(css('DataGrid/DataGrid.css')).toMatch(
      /\.tl-data-grid__row:is\(\[data-selected\], \[data-active\], \[data-flash\]\) \{\s*--tl-color-fg-tertiary: var\(--tl-color-fg-secondary\);/,
    );
  });

  it('Card 머리도 같은 규칙이다', () => {
    const card = css('Card/Card.css');
    expect(card).toMatch(/\.tl-card__head \{[^}]*flex-wrap: wrap;/);
    expect(card).toMatch(
      /\.tl-card__titles \{[^}]*flex: 1 1 calc\(var\(--tl-space-64\) \* 2\.5\);/,
    );
  });

  it('ChartCard 머리는 줄을 바꾸고 제목 칸은 열 글자 아래로 줄지 않는다', () => {
    const card = css('ChartCard/ChartCard.css');
    expect(card).toMatch(/\.tl-chart-card__head \{[^}]*flex-wrap: wrap;/);
    expect(card).toMatch(
      /\.tl-chart-card__titles \{[^}]*flex: 1 1 calc\(var\(--tl-space-64\) \* 2\.5\);/,
    );
  });
});
