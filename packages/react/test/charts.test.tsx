import {
  BarListContract,
  BulletBarContract,
  CalendarHeatmapContract,
  ChartCardContract,
  ComboChartContract,
  DataBarContract,
  DonutContract,
  HeatCellContract,
  LegendContract,
  RadialMeterContract,
  SegmentedBarContract,
  SparklineContract,
  TrendChartContract,
  WaterfallChartContract,
  type ChartCardProps,
  type TrendChartProps,
} from '@terracelab/trellis-contracts';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  BarList,
  BulletBar,
  CalendarHeatmap,
  ChartCard,
  ComboChart,
  DataBar,
  Donut,
  HeatCell,
  Legend,
  RadialMeter,
  SegmentedBar,
  Sparkline,
  TrendChart,
  WaterfallChart,
  buildHeatCells,
  buildWaterfall,
  bulletState,
  chartColor,
  heatCellLevel,
  smoothPath,
} from '../src/charts/index.js';

const MONTHS = [
  { month: '1월', sales: 120, prev: 100, margin: 12.1 },
  { month: '2월', sales: 140, prev: 110, margin: 13.4 },
  { month: '3월', sales: 160, prev: 150, margin: 11.8 },
];

describe('contract parity', () => {
  it('displayName === contract.name', () => {
    const pairs: [{ displayName?: string }, { name: string }][] = [
      [ChartCard, ChartCardContract],
      [TrendChart, TrendChartContract],
      [ComboChart, ComboChartContract],
      [BarList, BarListContract],
      [WaterfallChart, WaterfallChartContract],
      [Donut, DonutContract],
      [SegmentedBar, SegmentedBarContract],
      [CalendarHeatmap, CalendarHeatmapContract],
      [Sparkline, SparklineContract],
      [Legend, LegendContract],
      [RadialMeter, RadialMeterContract],
      [BulletBar, BulletBarContract],
      [DataBar, DataBarContract],
      [HeatCell, HeatCellContract],
    ];
    for (const [c, k] of pairs) expect(c.displayName).toBe(k.name);
  });

  it('웹 props는 contract props를 포함한다(타입)', () => {
    // contract props만으로 호출할 수 있어야 한다(contract ⊆ 웹 props)
    expectTypeOf<TrendChartProps<Record<string, unknown>>>().toMatchTypeOf<
      Parameters<typeof TrendChart<Record<string, unknown>>>[0]
    >();
    expectTypeOf<
      Omit<ChartCardProps, 'title' | 'subtitle' | 'action' | 'children'> & { title: string }
    >().toMatchTypeOf<ComponentProps<typeof ChartCard>>();
  });

  it('contract.props 키 = 인터페이스 키(값 메타 누락 0)', () => {
    for (const c of [TrendChartContract, BulletBarContract, ChartCardContract]) {
      for (const [k, meta] of Object.entries(c.props))
        expect(meta.description, `${c.name}.${k}`).toBeTruthy();
    }
  });
});

describe('색 슬롯', () => {
  it('슬롯 → CSS 변수(hex 없음)', () => {
    expect(chartColor('series-2')).toBe('var(--tl-color-chart-series-2)');
    expect(chartColor('compare')).toBe('var(--tl-color-chart-compare)');
    expect(chartColor('income')).toBe('var(--tl-color-finance-income)');
    expect(chartColor('warning')).toBe('var(--tl-color-status-warning-default)');
  });
});

describe('ChartCard', () => {
  it('제목·부제·범례를 그리고 표로 보기를 토글한다', () => {
    render(
      <ChartCard
        title="판매 추이"
        subtitle="원 · 최근 90일"
        legend={[{ label: '이번 기간', color: 'series-1' }]}
        table={{ columns: ['월', '매출'], rows: [['1월', 120]] }}
      >
        <div data-testid="chart" />
      </ChartCard>,
    );
    expect(screen.getByRole('figure', { name: '판매 추이' })).toBeInTheDocument();
    expect(screen.getByText('원 · 최근 90일')).toBeInTheDocument();
    expect(screen.getByRole('list')).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: '표로 보기' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggle);
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.queryByTestId('chart')).toBeNull();
    expect(screen.getByRole('button', { name: '차트로 보기' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('상태: loading · error(다시 시도) · empty', () => {
    const { rerender } = render(<ChartCard title="t" loading />);
    expect(screen.getByText('불러오는 중')).toBeInTheDocument();
    let retried = 0;
    rerender(<ChartCard title="t" error="불러오지 못했습니다" onRetry={() => (retried += 1)} />);
    expect(screen.getByRole('status')).toHaveTextContent('불러오지 못했습니다');
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(retried).toBe(1);
    rerender(<ChartCard title="t" empty="기간에 판매가 없습니다" />);
    expect(screen.getByText('기간에 판매가 없습니다')).toBeInTheDocument();
  });
});

describe('차트 마크', () => {
  it('TrendChart: role=img + aria-label, 계열마다 path', async () => {
    const { container } = render(
      <TrendChart
        data={MONTHS}
        x="month"
        series={[
          { key: 'sales', label: '매출', type: 'area' },
          { key: 'prev', label: '전년', dashed: true },
        ]}
        unit="만원"
        ariaLabel="1~3월 매출 추이"
        endLabel="sales"
      />,
    );
    expect(screen.getByRole('img', { name: '1~3월 매출 추이' })).toBeInTheDocument();
    const area = container.querySelector('.tl-trend-chart__line[data-type="area"]');
    const line = container.querySelector('.tl-trend-chart__line[data-type="line"]');
    expect(container.querySelectorAll('.tl-trend-chart__area').length).toBe(1);
    expect(line?.getAttribute('stroke-dasharray')).toBe('4 4');
    expect(line?.getAttribute('stroke')).toBe('var(--tl-color-chart-compare)');
    expect(area?.getAttribute('stroke')).toBe('var(--tl-color-chart-series-1)');
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{6}/i);
    expect(container.querySelector('svg.tl-chart__svg')).not.toBeNull();
  });

  it('TrendChart: endLabel은 마지막 행 값(yFormat, fg 글자), 툴팁은 가장 가까운 행의 모든 계열', () => {
    const { container } = render(
      <TrendChart
        data={MONTHS}
        x="month"
        series={[
          { key: 'sales', label: '매출' },
          { key: 'prev', label: '전년', dashed: true },
        ]}
        unit="만원"
        yFormat={(v) => `${v}만`}
        endLabel="sales"
        ariaLabel="매출"
      />,
    );
    expect(container.querySelector('.tl-chart__end-label')?.textContent).toBe('160만');
    // 첫 점은 그림 왼쪽 끝(점 스케일)
    fireEvent.pointerMove(container.querySelector('svg')!, {
      clientX: 60,
      clientY: 100,
      pointerType: 'mouse',
    });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toBe(
      '1월매출120만원전년100만원',
    );
    expect(container.querySelectorAll('.tl-trend-chart__active-dot').length).toBe(2);
    expect(container.querySelector('.tl-chart__cursor')).not.toBeNull();
  });

  it('TrendChart: band는 기준 구간 음영 + 라벨이고 y 범위를 넓힌다', () => {
    const { container } = render(
      <TrendChart
        data={MONTHS}
        x="month"
        series={[{ key: 'sales', label: '매출' }]}
        yFormat={(v) => String(v)}
        band={{ from: 180, to: 200, label: '목표' }}
        ariaLabel="매출"
      />,
    );
    expect(container.querySelector('.tl-trend-chart__band')?.textContent).toBe('목표');
    const ticks = [...container.querySelectorAll('.tl-chart__axis--y .tl-chart__tick')].map((t) =>
      Number(t.textContent),
    );
    expect(Math.max(...ticks)).toBeGreaterThanOrEqual(200);
  });

  it('TrendChart: curve step · linear, null은 건너뛰고 잇는다, yDomain 고정', () => {
    const data = [
      { m: '1', v: 10 },
      { m: '2', v: null },
      { m: '3', v: 30 },
    ];
    const { container, rerender } = render(
      <TrendChart
        data={data}
        x="m"
        series={[{ key: 'v', label: 'v' }]}
        curve="step"
        ariaLabel="v"
      />,
    );
    const d = container.querySelector('.tl-trend-chart__line')?.getAttribute('d') ?? '';
    expect(d.replace(/[^MHVLC]/g, '')).toBe('MHV');
    rerender(
      <TrendChart
        data={data}
        x="m"
        series={[{ key: 'v', label: 'v' }]}
        curve="linear"
        yDomain={[0, 100]}
        yFormat={(v) => String(v)}
        ariaLabel="v"
      />,
    );
    expect(
      container
        .querySelector('.tl-trend-chart__line')
        ?.getAttribute('d')
        ?.replace(/[^MHVLC]/g, ''),
    ).toBe('ML');
    const ticks = [...container.querySelectorAll('.tl-chart__axis--y .tl-chart__tick')].map(
      (t) => t.textContent,
    );
    expect(ticks[0]).toBe('0');
    expect(ticks[ticks.length - 1]).toBe('100');
  });

  it('ComboChart: 막대 + 점선 + 아래 차트', async () => {
    const { container } = render(
      <ComboChart
        data={MONTHS}
        x="month"
        bars={[{ key: 'sales', label: '매출' }]}
        lines={[{ key: 'prev', label: '전년', dashed: true }]}
        lower={{ series: [{ key: 'margin', label: '마진율' }], unit: '%' }}
        ariaLabel="월별 매출과 마진율"
      />,
    );
    expect(container.querySelectorAll('svg.tl-chart__svg').length).toBe(2);
    expect(container.querySelectorAll('.tl-combo-chart__bar').length).toBe(3);
    expect(container.querySelector('.tl-combo-chart__line')?.getAttribute('stroke-dasharray')).toBe(
      '4 4',
    );
    expect(container.querySelector('svg.tl-chart__svg')).not.toBeNull();
  });

  it('ComboChart: lower 음수 · 양수 섞임(이익률 −38 ~ +31)도 오류 없이 그리고 눈금이 0을 지난다(PR-47)', () => {
    const data = ['1월', '2월', '3월', '4월', '5월'].map((month, i) => ({
      month,
      sales: [120, 90, 60, 140, 110][i]!,
      margin: [-38, -12, 0, 9, 31][i]!,
    }));
    const { container } = render(
      <ComboChart
        data={data}
        x="month"
        bars={[{ key: 'sales', label: '매출' }]}
        lower={{ series: [{ key: 'margin', label: '이익률' }], unit: '%', yFormat: (v) => `${v}%` }}
        ariaLabel="월별 매출과 이익률"
      />,
    );
    const ticks = [
      ...container.querySelectorAll('.tl-combo-chart__lower .tl-chart__axis--y .tl-chart__tick'),
    ].map((t) => t.textContent);
    expect(ticks).toContain('0%');
    expect(ticks[0]!.startsWith('-')).toBe(true);
    expect(
      container.querySelector('.tl-combo-chart__lower .tl-combo-chart__line')?.getAttribute('d'),
    ).toMatch(/^M/);
  });

  it('ComboChart: lower는 범위를 눈금에 맞춰 넓히지 않는다(−60 ~ +31이 −100 ~ 100에 눌리지 않는다, PR-55)', () => {
    const data = ['6월', '7월', '8월', '9월', '10월'].map((month, i) => ({
      month,
      sales: [42, 88, 131, 176, 240][i]!,
      rate: [-60, -22, 4, 12, 31][i]!,
    }));
    const { container } = render(
      <ComboChart
        data={data}
        x="month"
        bars={[{ key: 'sales', label: '매출' }]}
        lower={{
          series: [{ key: 'rate', label: '이익률', type: 'bar' }],
          unit: '%',
          yFormat: (v) => `${v}%`,
        }}
        ariaLabel="월별 매출과 이익률"
      />,
    );
    const lower = container.querySelector('.tl-combo-chart__lower')!;
    const ticks = [...lower.querySelectorAll('.tl-chart__axis--y .tl-chart__tick')].map(
      (t) => t.textContent,
    );
    // 눈금은 범위 안의 것만(−50 · 0). −100 · 100으로 넓히지 않는다
    expect(ticks).toEqual(['-50%', '0%']);
    // 가장 낮은 값(−60) 막대는 그림 영역 바닥까지, 가장 높은 값(31) 막대는 꼭대기까지 간다
    // 막대 경로(barPath)에서 y 좌표만: 쉼표나 V 뒤에 오고 바로 다음이 명령 글자인 숫자
    const all = [...lower.querySelectorAll('.tl-combo-chart__bar')].flatMap((p) =>
      [...(p.getAttribute('d') ?? '').matchAll(/[,V](-?\d+(?:\.\d+)?)(?=[A-Z]|$)/g)].map((m) =>
        Number(m[1]),
      ),
    );
    expect(all.length).toBeGreaterThan(0);
    const height = Number(lower.querySelector('svg')!.getAttribute('height'));
    // 위 여백 8 · 아래 x축 30(ComboChart LOWER_GAP · X_AXIS)
    expect(Math.min(...all)).toBeCloseTo(8, 0);
    expect(Math.max(...all)).toBeCloseTo(height - 30, 0);
  });

  it('ComboChart: lower 값이 모두 0이어도 그린다(범위를 0 ~ 1로 편다, PR-55)', () => {
    const data = ['1월', '2월'].map((month) => ({ month, sales: 10, rate: 0 }));
    const { container } = render(
      <ComboChart
        data={data}
        x="month"
        bars={[{ key: 'sales', label: '매출' }]}
        lower={{ series: [{ key: 'rate', label: '이익률' }], unit: '%' }}
        ariaLabel="월별 매출과 이익률"
      />,
    );
    const d = container
      .querySelector('.tl-combo-chart__lower .tl-combo-chart__line')
      ?.getAttribute('d');
    expect(d).toMatch(/^M/);
    expect(d).not.toMatch(/NaN|Infinity/);
  });

  it('ComboChart: 아래 차트가 선뿐이어도 점은 위 막대의 가운데에 선다', async () => {
    const { container } = render(
      <ComboChart
        data={MONTHS}
        x="month"
        bars={[{ key: 'sales', label: '매출' }]}
        lower={{ series: [{ key: 'margin', label: '마진율' }], unit: '%' }}
        ariaLabel="월별 매출과 마진율"
      />,
    );
    const bars = [...container.querySelectorAll('.tl-combo-chart__bar')];
    expect(bars.length).toBe(3);
    // 막대 경로의 x 최솟값 · 최댓값 가운데
    // 위가 둥근 막대: M 왼쪽,바닥 … 호 끝 오른쪽,y V 바닥 Z
    const centres = bars.map((p) => {
      const d = p.getAttribute('d') ?? '';
      const left = Number(/^M([\d.]+),/.exec(d)?.[1]);
      const right = Number(/ ([\d.]+),[\d.]+V[\d.]+Z$/.exec(d)?.[1]);
      return (left + right) / 2;
    });
    // 단조 곡선 경로: M x0,y0 다음 C 마다 마지막 쌍이 다음 점이다
    const d =
      container.querySelector('.tl-combo-chart__lower .tl-combo-chart__line')?.getAttribute('d') ??
      '';
    const points = [
      Number(/^M([\d.]+),/.exec(d)?.[1]),
      ...[...d.matchAll(/C[^C]* ([\d.]+),[\d.]+(?=C|$)/g)].map((m) => Number(m[1])),
    ];
    expect(points).toHaveLength(3);
    points.forEach((x, i) => expect(Math.abs(x - centres[i]!)).toBeLessThan(1));
  });

  it('ComboChart: 아래 차트 툴팁은 값 뒤에 단위를 한 번 붙인다(축 서식의 % 와 겹치지 않는다)', async () => {
    const { container } = render(
      <ComboChart
        data={MONTHS}
        x="month"
        bars={[{ key: 'sales', label: '매출' }]}
        lower={{
          series: [{ key: 'margin', label: '마진율' }],
          unit: '%',
          yFormat: (v) => `${Math.round(v)}%`,
        }}
        ariaLabel="월별 매출과 마진율"
      />,
    );
    expect(container.querySelectorAll('.tl-combo-chart__bar').length).toBe(3);
    fireEvent.pointerMove(container.querySelectorAll('svg')[1]!, {
      clientX: 254,
      clientY: 260,
      pointerType: 'mouse',
    });
    expect(container.querySelector('.tl-chart-tooltip')).not.toBeNull();
    const tip = [...container.querySelectorAll('.tl-chart-tooltip')].map((t) => t.textContent);
    expect(tip.join(' ')).toContain('마진율13.4%');
    expect(tip.join(' ')).not.toContain('%%');
  });

  it('BarList: 가로 레이아웃·값 글자', async () => {
    const { container } = render(
      <BarList
        data={[
          { label: '서울', value: 30 },
          { label: '부산', value: 20 },
        ]}
        layout="horizontal"
        showValues
        ariaLabel="지사별"
      />,
    );
    expect(container.querySelector('.tl-bar-list')?.getAttribute('data-layout')).toBe('horizontal');
    expect(container.querySelectorAll('.tl-bar-list__rect').length).toBe(2);
    expect(
      [...container.querySelectorAll('.tl-bar-list__value')].map((t) => t.textContent),
    ).toEqual(['30', '20']);
    // 가로 막대는 왼쪽에서 자라고 끝(오른쪽)만 둥글다
    const bar = container.querySelector('.tl-bar-list__rect')!;
    expect(bar).toHaveAttribute('data-horizontal', 'true');
    expect(container.querySelector('svg.tl-chart__svg')).not.toBeNull();
  });

  it('BarList: 세로 막대 높이는 값에 비례하고 0에서 자란다, 툴팁은 이름 · 값 · 단위', () => {
    const { container } = render(
      <BarList
        data={[
          { label: '월', value: 50 },
          { label: '화', value: 100 },
        ]}
        unit="건"
        ariaLabel="요일별"
      />,
    );
    // 세로 막대 경로: M 왼쪽,바닥 … 호 끝점 x,위 H …
    const heights = [...container.querySelectorAll('.tl-bar-list__rect')].map((p) => {
      const d = p.getAttribute('d') ?? '';
      const bottom = Number(/^M[\d.]+,([\d.]+)/.exec(d)?.[1]);
      const top = Number(/0 0 1 [\d.]+,([\d.]+)H/.exec(d)?.[1]);
      return bottom - top;
    });
    expect(heights[1]! / heights[0]!).toBeCloseTo(2, 1);
    fireEvent.pointerMove(container.querySelector('svg')!, {
      clientX: 400,
      clientY: 100,
      pointerType: 'mouse',
    });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toBe('화값(건)100건');
    expect(container.querySelector('.tl-chart__cursor-band')).not.toBeNull();
  });

  it('BarList: max를 주면 축 끝이 고정되고 넘는 값은 끝에 붙는다', () => {
    const { container } = render(
      <BarList data={[{ label: 'A', value: 150 }]} max={100} ariaLabel="고정" />,
    );
    const ticks = [...container.querySelectorAll('.tl-chart__tick')].map((t) => t.textContent);
    expect(ticks).toContain('100');
    expect(ticks).not.toContain('150');
  });

  it('Donut: 범례에 비율, 0 조각은 그리지 않음', async () => {
    const { container } = render(
      <Donut
        data={[
          { label: 'A', value: 75 },
          { label: 'B', value: 25 },
          { label: 'C', value: 0 },
        ]}
        centerValue="100"
        centerLabel="합계"
        ariaLabel="구성"
      />,
    );
    expect(screen.getByText('75.0%')).toBeInTheDocument();
    expect(container.querySelectorAll('.tl-donut__slice').length).toBe(2);
    expect(container.querySelector('svg.tl-chart__svg')).not.toBeNull();
    expect(screen.getAllByRole('listitem').length).toBe(3);
  });

  it('Donut: 조각을 가리키면 툴팁(이름 · 값 · 단위), 고리 바깥 · 구멍에서는 닫힌다', () => {
    const { container } = render(
      <Donut
        data={[
          { label: 'A', value: 75 },
          { label: 'B', value: 25 },
        ]}
        unit="건"
        height={200}
        ariaLabel="구성"
      />,
    );
    const svg = container.querySelector('svg')!;
    // 12시에서 시계 방향: 3시 방향(오른쪽)은 A(0 ~ 270°), 9시 방향(왼쪽)은 B 끝 쪽
    fireEvent.pointerMove(svg, { clientX: 180, clientY: 100, pointerType: 'mouse' });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toBe('A75건');
    fireEvent.pointerMove(svg, { clientX: 60, clientY: 30, pointerType: 'mouse' });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toBe('B25건');
    fireEvent.pointerMove(svg, { clientX: 100, clientY: 100, pointerType: 'mouse' });
    expect(container.querySelector('.tl-chart-tooltip')).toBeNull();
  });

  it('Donut: 조각 1개는 닫힌 고리, 모든 값 0이면 조각 없음', () => {
    const { container, rerender } = render(
      <Donut data={[{ label: 'A', value: 10 }]} ariaLabel="구성" />,
    );
    expect(container.querySelectorAll('.tl-donut__slice').length).toBe(1);
    expect(container.querySelector('.tl-donut__slice')?.getAttribute('d')).toMatch(/Z.*M.*Z$/);
    rerender(<Donut data={[{ label: 'A', value: 0 }]} ariaLabel="구성" />);
    expect(container.querySelectorAll('.tl-donut__slice').length).toBe(0);
  });
});

describe('WaterfallChart', () => {
  const BUDGET = [
    { label: '예산', value: 420, kind: 'start' as const },
    { label: '인건비', value: -186, kind: 'delta' as const, caption: '44%' },
    { label: '추가', value: 25, kind: 'delta' as const },
    { label: '잔액', value: 259, kind: 'total' as const },
  ];

  it('buildWaterfall 결과를 고정한다(이식 전과 같은 행)', () => {
    expect(buildWaterfall(BUDGET)).toEqual([
      {
        label: '예산',
        value: 420,
        kind: 'start',
        base: 0,
        size: 420,
        cumulative: 420,
        direction: 'flat',
      },
      {
        label: '인건비',
        value: -186,
        kind: 'delta',
        caption: '44%',
        base: 234,
        size: 186,
        cumulative: 234,
        direction: 'down',
      },
      {
        label: '추가',
        value: 25,
        kind: 'delta',
        base: 234,
        size: 25,
        cumulative: 259,
        direction: 'up',
      },
      {
        label: '잔액',
        value: 259,
        kind: 'total',
        base: 0,
        size: 259,
        cumulative: 259,
        direction: 'flat',
      },
    ]);
    expect(buildWaterfall([{ label: '0', value: 0, kind: 'delta' }])[0]).toMatchObject({
      base: 0,
      size: 0,
      direction: 'flat',
    });
  });

  it('증가 빨강(income) · 감소 파랑(expense), 연결선 · 기준선 · 캡션', () => {
    const { container } = render(
      <WaterfallChart steps={BUDGET} reference={{ value: 300, label: '최소' }} ariaLabel="예산" />,
    );
    const fills = [...container.querySelectorAll('.tl-waterfall-chart__bar')].map((b) =>
      b.getAttribute('fill'),
    );
    expect(fills).toEqual([
      'var(--tl-color-chart-series-1)',
      'var(--tl-color-finance-expense)',
      'var(--tl-color-finance-income)',
      'var(--tl-color-chart-series-1)',
    ]);
    expect(container.querySelectorAll('.tl-waterfall-chart__connector').length).toBe(3);
    expect(container.querySelector('.tl-waterfall-chart__reference')?.textContent).toBe('최소');
    expect(container.querySelector('.tl-chart__tick-caption')?.textContent).toBe('44%');
    expect(container.querySelector('svg.tl-chart__svg')).not.toBeNull();
  });

  it('음수 누계: 0선을 지나는 막대는 [아래, 위] 구간 그대로 0선 위아래에 걸친다', () => {
    const steps = [
      { label: '시작', value: 50, kind: 'start' as const },
      { label: '손실', value: -80, kind: 'delta' as const },
      { label: '합계', value: -30, kind: 'total' as const },
    ];
    const rows = buildWaterfall(steps);
    expect(rows[1]).toMatchObject({ base: -30, size: 80, cumulative: -30 });
    const { container } = render(<WaterfallChart steps={steps} ariaLabel="손실" />);
    const ticks = [...container.querySelectorAll('.tl-chart__axis--y .tl-chart__tick')];
    const zeroY = Number(ticks.find((t) => t.textContent === '0')?.getAttribute('y'));
    const ys = (d: string) =>
      [...d.matchAll(/[MHVLA][^MHVLAZ]*/g)].flatMap((m) => {
        const nums = m[0].slice(1).split(/[ ,]/).filter(Boolean).map(Number);
        if (m[0][0] === 'V') return nums;
        if (m[0][0] === 'H') return [];
        return [nums[nums.length - 1]!];
      });
    const [, loss, total] = [...container.querySelectorAll('.tl-waterfall-chart__bar')].map((b) =>
      ys(b.getAttribute('d') ?? ''),
    );
    // 손실 막대는 0선 위아래에 걸친다
    expect(Math.min(...loss!)).toBeLessThan(zeroY);
    expect(Math.max(...loss!)).toBeGreaterThan(zeroY);
    // 음수 합계는 0선에서 아래로
    expect(Math.min(...total!)).toBeCloseTo(zeroY, 0);
    expect(container.querySelectorAll('.tl-waterfall-chart__bar')[2]).toHaveAttribute(
      'data-negative',
      'true',
    );
  });

  it('툴팁: 단계 · 증감(부호) · 누계', () => {
    const { container } = render(<WaterfallChart steps={BUDGET} unit="만원" ariaLabel="예산" />);
    const bars = container.querySelectorAll('.tl-waterfall-chart__bar');
    expect(bars.length).toBe(4);
    // 둘째 칸 가운데(폭 480, 축 폭을 뺀 그림의 3/8 근처)
    fireEvent.pointerMove(container.querySelector('svg')!, {
      clientX: 200,
      clientY: 100,
      pointerType: 'mouse',
    });
    expect(container.querySelector('.tl-chart-tooltip')?.textContent).toBe(
      '인건비증감−186만원누계234만원',
    );
  });
});

describe('순수 SVG·div', () => {
  it('WaterfallChart: 누계·받침', () => {
    const rows = buildWaterfall([
      { label: '예산', value: 100, kind: 'start' },
      { label: '집행', value: -30, kind: 'delta' },
      { label: '추가', value: 10, kind: 'delta' },
      { label: '잔액', value: 80, kind: 'total' },
    ]);
    expect(rows.map((r) => r.cumulative)).toEqual([100, 70, 80, 80]);
    expect(rows[1]).toMatchObject({ base: 70, size: 30, direction: 'down' });
    expect(rows[2]).toMatchObject({ base: 70, size: 10, direction: 'up' });
    expect(rows[3]).toMatchObject({ base: 0, size: 80 });
    const { container } = render(
      <WaterfallChart
        steps={[
          { label: '예산', value: 100, kind: 'start' },
          { label: '잔액', value: 100, kind: 'total' },
        ]}
        ariaLabel="w"
      />,
    );
    expect(container.querySelector('.tl-waterfall-chart')).toBeInTheDocument();
  });

  it('SegmentedBar: 조각 안에는 글자가 없고 범례가 값·비율을 맡는다', () => {
    const { container, rerender } = render(
      <SegmentedBar
        data={[
          { label: 'A', value: 90 },
          { label: 'B', value: 10 },
          { label: 'C', value: 5 },
        ]}
        legend={false}
        ariaLabel="s"
      />,
    );
    expect(container.querySelectorAll('.tl-segmented-bar__segment').length).toBe(3);
    expect(container.querySelector('.tl-segmented-bar__segment')?.textContent).toBe('');
    expect(container.querySelector('.tl-segmented-bar__segment')?.getAttribute('title')).toContain(
      '85.7%',
    );
    rerender(
      <SegmentedBar
        data={[
          { label: 'A', value: 90 },
          { label: 'B', value: 15 },
        ]}
        ariaLabel="s"
      />,
    );
    expect(screen.getByText('85.7%')).toBeInTheDocument();
  });

  it('CalendarHeatmap: 주 단위로 채우고 단계를 매긴다', () => {
    const { cells, weeks, max } = buildHeatCells([
      { date: '2026-11-03', value: 5 },
      { date: '2026-11-07', value: 10 },
    ]);
    expect(weeks).toBe(1);
    expect(cells.length).toBe(7);
    expect(max).toBe(10);
    expect(cells.find((c) => c.date === '2026-11-03')?.level).toBe(3);
    expect(cells.find((c) => c.date === '2026-11-07')?.level).toBe(5);
    expect(cells.find((c) => c.date === '2026-11-04')?.value).toBeNull();
    const { container } = render(
      <CalendarHeatmap data={[{ date: '2026-11-03', value: 5 }]} ariaLabel="h" />,
    );
    expect(container.querySelector('.tl-calendar-heatmap')?.getAttribute('data-layout')).toBe(
      'month',
    );
  });

  it('Sparkline: 경로와 끝점', () => {
    expect(
      smoothPath([
        [0, 0],
        [10, 10],
      ]),
    ).toMatch(/^M0,0 C/);
    const { container } = render(<Sparkline data={[1, 3, 2, 5]} ariaLabel="추이" />);
    expect(container.querySelector('circle')).toBeInTheDocument();
    expect(container.querySelectorAll('path').length).toBe(2);
  });

  it('RadialMeter: meter 의미', () => {
    render(<RadialMeter value={72.5} label="달성률" digits={1} />);
    const meter = screen.getByRole('meter', { name: '달성률' });
    expect(meter).toHaveAttribute('aria-valuenow', '72.5');
    expect(meter).toHaveAttribute('aria-valuetext', '72.5%');
  });

  it('BulletBar: 상태 계산', () => {
    expect(bulletState(100, 100, 'up-good')).toBe('reached');
    expect(bulletState(92, 100, 'up-good')).toBe('warning');
    expect(bulletState(50, 100, 'up-good')).toBe('default');
    expect(bulletState(101, 100, 'up-bad')).toBe('over');
    expect(bulletState(95, 100, 'up-bad')).toBe('warning');
    render(<BulletBar label="발주 소진" value={95} target={100} unit="%" />);
    expect(screen.getByRole('meter', { name: '발주 소진' })).toHaveAttribute(
      'data-state',
      'warning',
    );
    expect(screen.getByText('주의')).toBeInTheDocument();
  });

  it('DataBar: 경고', () => {
    render(<DataBar value={3} max={100} warnBelow={10} label="재고" />);
    const bar = screen.getByRole('img', { name: /재고 3, 최대 100, 부족/ });
    expect(bar).toHaveAttribute('data-state', 'error');
  });

  it('HeatCell: 단계', () => {
    expect(heatCellLevel(null, 10)).toBe(0);
    expect(heatCellLevel(1, 10)).toBe(1);
    expect(heatCellLevel(10, 10)).toBe(5);
    render(<HeatCell value={7} max={10} unit="건" />);
    expect(screen.getByText('7건')).toHaveAttribute('data-level', '4');
  });

  it('Legend: 모양', () => {
    render(
      <Legend
        items={[
          { label: '이번', color: 'series-1' },
          { label: '전년', color: 'compare', shape: 'dashed' },
        ]}
      />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items[1]).toHaveAttribute('data-shape', 'dashed');
  });
});
