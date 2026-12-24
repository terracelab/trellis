'use client';
import {
  bandScale,
  ComboChartContract,
  foldSeries,
  frameRows,
  linearScale,
  linePath,
  MAX_CHART_SERIES,
  nearestIndex,
  niceTicks,
  pointScale,
  rowsFrame,
  stackSeries,
  type ChartPoint,
  type ComboChartProps,
  type SeriesDef,
} from '@terracelab/trellis-contracts';
import type { ReactNode } from 'react';
import { GridLines, XTicks, YTicks } from '../_internal/chart/Axes.js';
import { barPath, MAX_BAR, type BarEnd } from '../_internal/chart/bar.js';
import { ChartTip, type TipRow } from '../_internal/chart/ChartTip.js';
import { SURFACE, chartColor, slotAt } from '../_internal/chart/colors.js';
import {
  axisWidth,
  formatAmount,
  formatCompactWon,
  num,
  tickSteps,
} from '../_internal/chart/format.js';
import { plotBox, type PlotBox } from '../_internal/chart/frame.js';
import { HoverGuide, useChartHover } from '../_internal/chart/hover.js';
import { frameKey, useChartTween } from '../_internal/chart/tween.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx, isDev } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const X_AXIS = 30;
const TICK_GAP = 8;
/** 나란한 막대 사이(옛 barGap) */
const BAR_GAP = 2;
/** 아래 차트 막대 두께 상한 */
const MAX_LOWER_BAR = 24;
/** x 라벨 사이 최소 간격(옛 minTickGap 16) */
const X_GAP = 16;
/** 위 · 아래 차트 경계의 양쪽 여백. 위 차트 0 눈금 글자와 아래 차트 맨 위 눈금 글자가 겹치지 않는다 */
const LOWER_GAP = 8;
/** 프레임 안의 y 끝 키(위 · 아래 차트). 행 키와 겹치지 않게 \u0000으로 시작 */
const UP_LO = '\u0000up-lo';
const UP_HI = '\u0000up-hi';
const LOW_LO = '\u0000low-lo';
const LOW_HI = '\u0000low-hi';

type Row = Record<string, unknown>;

export function ComboChart<T extends object>({
  data,
  x,
  bars: barsProp,
  lines = [],
  stacked = false,
  unit,
  height = 240,
  xFormat,
  yFormat = formatCompactWon,
  lower,
  animateChanges = false,
  ariaLabel,
  id,
  testID,
  className,
}: ComboChartProps<T> & { className?: string }) {
  const t = useMessages();
  const [rootRef, width] = useChartWidth();
  if (isDev && !stacked && barsProp.length > 2)
    console.warn(
      '[trellis] ComboChart 나란한 막대는 1~2개가 읽기 쉽습니다. 구성이면 stacked, 아니면 표로 보여 주세요.',
    );
  if (isDev && barsProp.length > MAX_CHART_SERIES)
    console.warn(
      `[trellis] ComboChart 막대 계열이 ${barsProp.length}개입니다. 앞 ${MAX_CHART_SERIES}개 뒤는 "기타"로 접습니다. 범례에도 기타를 두세요.`,
    );
  // 색 슬롯(5)보다 많으면 앞 다섯을 남기고 나머지를 "기타"(compare) 하나로 접는다. 색을 새로 만들지 않는다
  const folded = foldSeries(data, barsProp, { label: t('chart.other') });
  const bars = folded.series;
  const rows = folded.data as unknown as Row[];
  const n = rows.length;
  const barColor = (i: number) => chartColor(slotAt(i, bars[i]!.color));
  const lineColor = (s: SeriesDef, i: number) =>
    chartColor(s.dashed ? (s.color ?? 'compare') : slotAt(bars.length + i, s.color));
  const lowerColor = (s: SeriesDef, i: number) =>
    chartColor(s.dashed ? (s.color ?? 'compare') : slotAt(bars.length + lines.length + i, s.color));

  // 위 차트 값 범위: 막대는 0에서 자라므로 0을 넣는다. 쌓으면 행마다 쌓은 끝
  const stack = stacked
    ? stackSeries(
        rows,
        bars.map((s) => s.key),
      )
    : null;
  const upperValues: number[] = [0];
  if (stack) upperValues.push(...stack.extent);
  else
    for (const r of rows)
      for (const s of bars) if (isNum(r[s.key])) upperValues.push(r[s.key] as number);
  for (const r of rows)
    for (const s of lines) if (isNum(r[s.key])) upperValues.push(r[s.key] as number);
  const upperNice = niceTicks(Math.min(...upperValues), Math.max(...upperValues), {
    count: 4,
    ...tickSteps(yFormat),
  });

  // 아래 차트: 눈금 2개 근처, 0을 넣는다. 음수 · 양수가 섞여도(이익률 −38 ~ +31) 눈금이 0을 지난다(PR-47).
  // 높이가 낮아(기본 84) 범위를 눈금에 맞춰 넓히면 값이 눌린다(−60 ~ +31이 −100 ~ 100 축에서 절반도 못 쓴다).
  // 범위는 0과 값의 최소 · 최대로 두고 그 안의 눈금만 고른다(PR-55). 값이 모두 같으면 넓혀서 0 ~ 1처럼 편다
  const lowerFmt = lower?.yFormat ?? num;
  const lowerValues: number[] = [0];
  if (lower)
    for (const r of rows)
      for (const s of lower.series) if (isNum(r[s.key])) lowerValues.push(r[s.key] as number);
  const lowerMin = Math.min(...lowerValues);
  const lowerMax = Math.max(...lowerValues);
  const lowerNice = niceTicks(lowerMin, lowerMax, {
    count: 2,
    extend: lowerMin === lowerMax,
    ...tickSteps(lowerFmt),
  });

  // 축 폭: 두 차트가 같은 폭을 써야 x가 맞는다. 쌓은 막대는 합계 글자도 잰다
  const labels = (keys: readonly string[], fmt: (v: number) => string) =>
    rows
      .flatMap((r) => keys.map((k) => r[k]))
      .filter(isNum)
      .map(fmt);
  const yW = axisWidth([
    ...labels(
      [...bars, ...lines].map((s) => s.key),
      yFormat,
    ),
    ...(stack ? stack.totals.map(yFormat) : []),
    ...upperNice.ticks.map(yFormat),
  ]);
  const lowerW = lower
    ? axisWidth([
        ...labels(
          lower.series.map((s) => s.key),
          lowerFmt,
        ),
        ...lowerNice.ticks.map(lowerFmt),
      ])
    : 0;
  const axisW = Math.max(yW, lowerW);
  const lowerH = lower ? (lower.height ?? 84) : 0;

  // 값이 바뀌면(animateChanges) 막대는 같은 x · 같은 계열끼리 옮기고 y 끝도 함께 옮긴다.
  // 선은 점 수와 x가 같을 때만 옮기고, 다르면 첫 그리기를 다시 한다. 축 · 툴팁은 새 값 그대로다(D-172)
  const xKey = (r: Row) => String(r[x as string]);
  const lowerBarKeys = lower ? lower.series.filter((s) => s.type === 'bar').map((s) => s.key) : [];
  const lowerLineKeys = lower ? lower.series.filter((s) => s.type !== 'bar').map((s) => s.key) : [];
  const barKeys = [...bars.map((s) => s.key), ...lowerBarKeys];
  const lineKeys = [...lines.map((s) => s.key), ...lowerLineKeys];
  const barTween = useChartTween(
    {
      ...rowsFrame(rows, xKey, barKeys),
      [UP_LO]: upperNice.domain[0],
      [UP_HI]: upperNice.domain[1],
      [LOW_LO]: lowerNice.domain[0],
      [LOW_HI]: lowerNice.domain[1],
    },
    { animate: animateChanges, host: rootRef },
  );
  const lineTween = useChartTween(
    rowsFrame(rows, (_r, i) => String(i), lineKeys),
    { animate: animateChanges, host: rootRef, xs: rows.map((r) => r[x as string]) },
  );
  const bf = barTween.frame;
  /** 막대 그림에 쓰는 행(옮기는 중이면 프레임 값) */
  const barRows = frameRows(rows, xKey, barKeys, bf);
  const lineAt = (i: number, key: string) =>
    lineTween.frame[frameKey(i, key)] ?? (rows[i]?.[key] as number);

  const upperBox = plotBox(width, height, {
    top: 12,
    right: 12,
    bottom: lower ? LOWER_GAP : X_AXIS,
    left: axisW,
  });
  const lowerBox: PlotBox | null = lower
    ? plotBox(width, lowerH, { top: LOWER_GAP, right: 12, bottom: X_AXIS, left: axisW })
    : null;
  // 막대가 한쪽에만 있어도 두 차트의 x는 같은 칸(band) 눈금을 쓴다. 선만 있으면 점 눈금(양 끝에 붙는다)
  const banded = bars.length > 0 || (lower?.series.some((s) => s.type === 'bar') ?? false);
  const xs = banded
    ? bandScale(n, [upperBox.left, upperBox.right], { paddingInner: 0.28, paddingOuter: 0.14 })
    : pointScale(n, [upperBox.left, upperBox.right]);
  const yUp = linearScale(upperNice.domain, [upperBox.bottom, upperBox.top]);
  const yLow = lowerBox ? linearScale(lowerNice.domain, [lowerBox.bottom, lowerBox.top]) : null;
  // 막대 · 선은 옮기는 중의 y 끝으로 그린다(첫 프레임에 이전 자리 그대로라 튀지 않는다)
  const upDomain: [number, number] = [
    bf[UP_LO] ?? upperNice.domain[0],
    bf[UP_HI] ?? upperNice.domain[1],
  ];
  const lowDomain: [number, number] = [
    bf[LOW_LO] ?? lowerNice.domain[0],
    bf[LOW_HI] ?? lowerNice.domain[1],
  ];
  const yUpM = linearScale(upDomain, [upperBox.bottom, upperBox.top]);
  const yLowM = lowerBox ? linearScale(lowDomain, [lowerBox.bottom, lowerBox.top]) : null;
  const markStack =
    stack && animateChanges
      ? stackSeries(
          barRows,
          bars.map((s) => s.key),
        )
      : stack;

  const { hover, layer } = useChartHover(rootRef, (px) => {
    if (px < upperBox.left || px > upperBox.right) return -1;
    return nearestIndex(px, xs);
  });

  // 막대
  const barMarks: ReactNode[] = [];
  const zeroUp = yUpM.map(0);
  if (stack && markStack) {
    const w = Math.min(xs.bandwidth, MAX_BAR);
    rows.forEach((_, ri) => {
      // 맨 위(양수) · 맨 아래(음수) 조각만 끝을 둥글린다
      let top = -1;
      let bottom = -1;
      bars.forEach((_s, si) => {
        const seg = markStack.segments[si]![ri];
        if (!seg || seg[1] === seg[0]) return;
        if (seg[0] >= 0 && (top < 0 || seg[1] >= markStack.segments[top]![ri]![1])) top = si;
        if (seg[1] <= 0 && (bottom < 0 || seg[0] <= markStack.segments[bottom]![ri]![0]))
          bottom = si;
      });
      bars.forEach((s, si) => {
        const seg = markStack.segments[si]![ri];
        if (!seg) return;
        const y0 = yUpM.map(seg[1]);
        const y1 = yUpM.map(seg[0]);
        const end: BarEnd = si === top ? 'top' : si === bottom ? 'bottom' : 'none';
        const d = barPath(xs.center(ri) - w / 2, y0, w, y1 - y0, end);
        if (d)
          barMarks.push(
            <path
              key={`${s.key}-${ri}`}
              className="tl-chart__bar tl-combo-chart__bar"
              data-series={s.key}
              data-negative={seg[1] <= 0 || undefined}
              d={d}
              fill={barColor(si)}
              stroke={SURFACE}
              strokeWidth={2}
            />,
          );
      });
    });
  } else if (bars.length > 0) {
    const k = bars.length;
    const each = Math.max(0, Math.min(MAX_BAR, (xs.bandwidth - (k - 1) * BAR_GAP) / k));
    const group = k * each + (k - 1) * BAR_GAP;
    rows.forEach((r, ri) => {
      bars.forEach((s, si) => {
        if (!isNum(r[s.key])) return;
        const v = barRows[ri]![s.key] as number;
        const left = xs.center(ri) - group / 2 + si * (each + BAR_GAP);
        const yv = yUpM.map(v);
        const d = barPath(
          left,
          Math.min(yv, zeroUp),
          each,
          Math.abs(yv - zeroUp),
          v < 0 ? 'bottom' : 'top',
        );
        if (d)
          barMarks.push(
            <path
              key={`${s.key}-${ri}`}
              className="tl-chart__bar tl-combo-chart__bar"
              data-series={s.key}
              data-negative={v < 0 || undefined}
              d={d}
              fill={barColor(si)}
            />,
          );
      });
    });
  }

  const linePoints = (key: string, y: (v: number) => number): ChartPoint[] =>
    rows.flatMap((r, i) => (isNum(r[key]) ? [{ x: xs.center(i), y: y(lineAt(i, key)) }] : []));

  const lowerMarks: ReactNode[] = [];
  if (lower && lowerBox && yLowM) {
    const zeroLow = yLowM.map(Math.min(Math.max(0, lowDomain[0]), lowDomain[1]));
    const lowerBars = lower.series.filter((s) => s.type === 'bar');
    const k = lowerBars.length;
    const each = k
      ? Math.max(0, Math.min(MAX_LOWER_BAR, (xs.bandwidth - (k - 1) * BAR_GAP) / k))
      : 0;
    const group = k * each + (k - 1) * BAR_GAP;
    lower.series.forEach((s, si) => {
      const color = lowerColor(s, si);
      if (s.type === 'bar') {
        const bi = lowerBars.indexOf(s);
        rows.forEach((r, ri) => {
          if (!isNum(r[s.key])) return;
          const v = barRows[ri]![s.key] as number;
          const left = xs.center(ri) - group / 2 + bi * (each + BAR_GAP);
          const yv = yLowM.map(v);
          const d = barPath(
            left,
            Math.min(yv, zeroLow),
            each,
            Math.abs(yv - zeroLow),
            v < 0 ? 'bottom' : 'top',
          );
          if (d)
            lowerMarks.push(
              <path
                key={`${s.key}-${ri}`}
                className="tl-chart__bar tl-combo-chart__bar"
                data-series={s.key}
                data-negative={v < 0 || undefined}
                d={d}
                fill={color}
              />,
            );
        });
      } else {
        lowerMarks.push(
          <path
            key={`${s.key}-${lineTween.generation}`}
            className="tl-chart__line tl-combo-chart__line"
            data-series={s.key}
            d={linePath(linePoints(s.key, yLowM.map), 'smooth')}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeDasharray={s.dashed ? '4 4' : undefined}
            strokeLinejoin="round"
          />,
        );
      }
    });
  }

  const xText = (i: number) => {
    const v = rows[i]?.[x];
    return xFormat ? xFormat(v as never) : String(v ?? '');
  };
  const xLabels = rows.map((_, i) => ({ x: xs.center(i), text: xText(i) }));
  // 아래 차트 툴팁 값: 축 서식(yFormat)은 눈금용이라 단위 · 반올림이 들어 있다. 툴팁은 값 + 단위 한 번이고
  // 소수는 한 자리까지 둔다(마진율 13.3%)
  const lowerTip = (v: number) => formatAmount(v, Number.isInteger(v) ? {} : { digits: 1 });

  const tipRows = (i: number): TipRow[] => {
    const r = rows[i] ?? {};
    const out: TipRow[] = [];
    bars.forEach((s, si) => {
      if (isNum(r[s.key]))
        out.push({
          name: s.label,
          value: `${num(r[s.key] as number)}${unit ?? ''}`,
          color: barColor(si),
        });
    });
    lines.forEach((s, si) => {
      if (isNum(r[s.key]))
        out.push({
          name: s.label,
          value: `${num(r[s.key] as number)}${unit ?? ''}`,
          color: lineColor(s, si),
        });
    });
    // 쌓은 막대는 막대 합계 줄(선 값은 더하지 않는다)
    if (stack && bars.length > 1 && stack.filled[i])
      out.push({ name: t('chart.total'), value: `${num(stack.totals[i]!)}${unit ?? ''}` });
    lower?.series.forEach((s, si) => {
      if (isNum(r[s.key]))
        out.push({
          name: s.label,
          value: `${lowerTip(r[s.key] as number)}${lower.unit ?? ''}`,
          color: lowerColor(s, si),
        });
    });
    return out;
  };

  const activeDots = (
    series: readonly SeriesDef[],
    y: (v: number) => number,
    color: (s: SeriesDef, i: number) => string,
    r: number,
  ) =>
    hover
      ? series.map((s, i) => {
          if (s.type === 'bar') return null;
          const v = rows[hover.index]?.[s.key];
          return isNum(v) ? (
            <circle
              key={`active-${s.key}`}
              className="tl-combo-chart__active-dot"
              cx={xs.center(hover.index)}
              cy={y(lineAt(hover.index, s.key))}
              r={r}
              fill={color(s, i)}
              stroke={SURFACE}
              strokeWidth={2}
            />
          ) : null;
        })
      : null;

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-combo-chart', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
      data-stacked={stacked || undefined}
    >
      <svg
        className="tl-chart__svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        {...layer}
      >
        <GridLines box={upperBox} ys={upperNice.ticks.map(yUp.map)} />
        <YTicks
          x={upperBox.left - TICK_GAP}
          ticks={upperNice.ticks.map((v) => ({ y: yUp.map(v), text: yFormat(v) }))}
        />
        {!lower && <XTicks y={upperBox.bottom + TICK_GAP} gap={X_GAP} labels={xLabels} />}
        {hover && <HoverGuide box={upperBox} x={xs.center(hover.index)} />}
        <g className="tl-combo-chart__bars">{barMarks}</g>
        {lines.map((s, i) => (
          <path
            key={`${s.key}-${lineTween.generation}`}
            className="tl-chart__line tl-combo-chart__line"
            data-series={s.key}
            d={linePath(linePoints(s.key, yUpM.map), 'smooth')}
            fill="none"
            stroke={lineColor(s, i)}
            strokeWidth={2}
            strokeDasharray={s.dashed ? '4 4' : undefined}
            strokeLinejoin="round"
          />
        ))}
        {activeDots(lines, yUpM.map, lineColor, 4)}
      </svg>
      {lower && lowerBox && yLow && (
        <div className="tl-combo-chart__lower">
          <svg
            className="tl-chart__svg"
            width={width}
            height={lowerH}
            viewBox={`0 0 ${width} ${lowerH}`}
            {...layer}
          >
            <GridLines box={lowerBox} ys={lowerNice.ticks.map(yLow.map)} />
            <YTicks
              x={lowerBox.left - TICK_GAP}
              ticks={lowerNice.ticks.map((v) => ({ y: yLow.map(v), text: lowerFmt(v) }))}
            />
            <XTicks y={lowerBox.bottom + TICK_GAP} gap={X_GAP} labels={xLabels} />
            {hover && <HoverGuide box={lowerBox} x={xs.center(hover.index)} />}
            {lowerMarks}
            {activeDots(lower.series, yLowM!.map, lowerColor, 3)}
          </svg>
        </div>
      )}
      {hover && (
        <ChartTip
          x={hover.x}
          y={hover.y}
          boxWidth={width}
          boxHeight={height + lowerH}
          title={xText(hover.index)}
          rows={tipRows(hover.index)}
        />
      )}
    </div>
  );
}
ComboChart.displayName = ComboChartContract.name;
