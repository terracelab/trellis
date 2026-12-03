// 차트 공용 부품(PH-03, D-162): 폭 측정 · 툴팁 · 호버 레이어 · 축.
import { bandScale, nearestIndex } from '@terracelab/trellis-contracts';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { XTicks } from '../src/_internal/chart/Axes.js';
import { ChartTip, placeTip } from '../src/_internal/chart/ChartTip.js';
import { plotBox, textWidth, visibleXLabels } from '../src/_internal/chart/frame.js';
import { HoverGuide, useChartHover } from '../src/_internal/chart/hover.js';
import { INITIAL_CHART_WIDTH, useChartWidth } from '../src/_internal/chart/useChartWidth.js';

/** 콜백을 손으로 부르는 ResizeObserver */
class FakeRO {
  static last: FakeRO | null = null;
  constructor(public cb: ResizeObserverCallback) {
    FakeRO.last = this;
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
  FakeRO.last = null;
});

function Width() {
  const [ref, width] = useChartWidth();
  return (
    <div ref={ref} data-testid="w">
      {width}
    </div>
  );
}

describe('useChartWidth', () => {
  it('첫 렌더 폭은 480(서버 렌더와 같다)', () => {
    expect(INITIAL_CHART_WIDTH).toBe(480);
    render(<Width />);
    expect(screen.getByTestId('w').textContent).toBe('480');
  });

  it('ResizeObserver 폭 변경을 반영하고, 폭 0(숨은 탭)은 무시한다', () => {
    globalThis.ResizeObserver = FakeRO as unknown as typeof ResizeObserver;
    render(<Width />);
    act(() => FakeRO.last!.fire(390));
    expect(screen.getByTestId('w').textContent).toBe('390');
    act(() => FakeRO.last!.fire(0));
    expect(screen.getByTestId('w').textContent).toBe('390');
  });
});

describe('placeTip', () => {
  const size = { width: 120, height: 60, boxWidth: 480, boxHeight: 240 };
  it('기본은 포인터 오른쪽 아래', () => {
    expect(placeTip({ x: 100, y: 50, ...size })).toEqual({
      left: 112,
      top: 62,
      flipX: false,
      flipY: false,
    });
  });
  it('오른쪽 · 아래 가장자리에서 뒤집는다', () => {
    const p = placeTip({ x: 420, y: 220, ...size });
    expect(p.flipX).toBe(true);
    expect(p.flipY).toBe(true);
    expect(p.left).toBe(420 - 12 - 120);
    expect(p.top).toBe(220 - 12 - 60);
  });
  it('뒤집어도 넘치면 상자 안으로 붙인다', () => {
    const p = placeTip({ x: 60, y: 30, width: 120, height: 60, boxWidth: 150, boxHeight: 84 });
    expect(p.left).toBeGreaterThanOrEqual(0);
    expect(p.left + 120).toBeLessThanOrEqual(150);
    expect(p.top).toBeGreaterThanOrEqual(0);
  });
});

const ROWS = ['1월', '2월', '3월', '4월'];
function HoverChart() {
  const ref = useRef<HTMLDivElement>(null);
  const scale = bandScale(ROWS.length, [0, 400]);
  const { hover, layer } = useChartHover(ref, (x) => nearestIndex(x, scale));
  const box = plotBox(400, 200, { top: 0, right: 0, bottom: 0, left: 0 });
  return (
    <div ref={ref} className="tl-chart">
      <svg className="tl-chart__svg" width={400} height={200} {...layer}>
        {hover && <HoverGuide box={box} x={scale.center(hover.index)} band={scale.step} />}
      </svg>
      {hover && (
        <ChartTip
          x={hover.x}
          y={hover.y}
          boxWidth={400}
          boxHeight={200}
          title={ROWS[hover.index]}
          rows={[
            {
              name: '매출',
              value: `${hover.index + 1}0만`,
              color: 'var(--tl-color-chart-series-1)',
            },
          ]}
        />
      )}
      <button type="button">바깥</button>
    </div>
  );
}

describe('useChartHover · ChartTip', () => {
  it('마우스는 따라가고 벗어나면 닫힌다', () => {
    const { container } = render(<HoverChart />);
    const svg = container.querySelector('svg')!;
    fireEvent.pointerMove(svg, { clientX: 150, clientY: 50, pointerType: 'mouse' });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toBe('2월매출20만');
    expect(container.querySelector('.tl-chart__cursor-band')).not.toBeNull();
    fireEvent.pointerMove(svg, { clientX: 350, clientY: 50, pointerType: 'mouse' });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toBe('4월매출40만');
    fireEvent.pointerLeave(svg, { pointerType: 'mouse' });
    expect(container.querySelector('.tl-chart-tooltip')).toBeNull();
  });

  it('터치는 누른 행에 고정되고(마우스와 같은 내용) 바깥을 누르면 닫힌다', () => {
    const { container } = render(<HoverChart />);
    const svg = container.querySelector('svg')!;
    fireEvent.pointerMove(svg, { clientX: 150, clientY: 50, pointerType: 'mouse' });
    const mouseText = container.querySelector('.tl-chart-tooltip')?.textContent;
    fireEvent.pointerLeave(svg, { pointerType: 'mouse' });

    fireEvent.pointerDown(svg, { clientX: 150, clientY: 50, pointerType: 'touch' });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toBe(mouseText);
    // 터치 이동 · 떠남으로는 닫히지 않는다
    fireEvent.pointerMove(svg, { clientX: 350, clientY: 50, pointerType: 'touch' });
    fireEvent.pointerLeave(svg, { pointerType: 'touch' });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toBe(mouseText);
    // 차트 안 다른 곳을 누르면 그 행으로 옮긴다
    fireEvent.pointerDown(svg, { clientX: 350, clientY: 50, pointerType: 'touch' });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toBe('4월매출40만');
    // 바깥
    fireEvent.pointerDown(document.body, { pointerType: 'touch' });
    expect(container.querySelector('.tl-chart-tooltip')).toBeNull();
  });

  it('툴팁은 role=presentation이고 스와치 색은 토큰 변수다', () => {
    const { container } = render(<HoverChart />);
    fireEvent.pointerMove(container.querySelector('svg')!, {
      clientX: 10,
      clientY: 10,
      pointerType: 'mouse',
    });
    const tip = container.querySelector('.tl-chart-tooltip')!;
    expect(tip.getAttribute('role')).toBe('presentation');
    expect((tip.querySelector('.tl-chart-tooltip__swatch') as HTMLElement).style.background).toBe(
      'var(--tl-color-chart-series-1)',
    );
  });
});

describe('축', () => {
  it('글자 폭 어림: 한글 12, 그 외 7', () => {
    expect(textWidth('1월')).toBe(19);
    expect(textWidth('1,200')).toBe(35);
  });

  it('x 라벨: 390 폭 30개면 솎고, 첫 · 끝을 남긴다', () => {
    const scale = bandScale(30, [40, 390]);
    const labels = Array.from({ length: 30 }, (_, i) => ({
      x: scale.center(i),
      text: `11/${i + 1}`,
    }));
    const keep = visibleXLabels(labels.map((l) => ({ position: l.x, text: l.text })));
    expect(keep[0]).toBe(0);
    expect(keep[keep.length - 1]).toBe(29);
    expect(keep.length).toBeLessThan(30);
    const { container } = render(
      <svg>
        <XTicks y={0} labels={labels} />
      </svg>,
    );
    expect(container.querySelectorAll('.tl-chart__tick').length).toBe(keep.length);
  });
});
