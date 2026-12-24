'use client';
import {
  areaPath,
  bandPath,
  linearScale,
  linePath,
  nearestIndex,
  niceTicks,
  pointScale,
  TrendChartContract,
  type ChartPoint,
  type TrendChartProps,
} from '@terracelab/trellis-contracts';
import { useId, type ReactNode } from 'react';
import { GridLines, XTicks, YTicks } from '../_internal/chart/Axes.js';
import { ChartTip, type TipRow } from '../_internal/chart/ChartTip.js';
import { SURFACE, TRACK, chartColor, slotAt } from '../_internal/chart/colors.js';
import { axisWidth, formatCompactWon, num, tickSteps } from '../_internal/chart/format.js';
import { plotBox } from '../_internal/chart/frame.js';
import { HoverGuide, useChartHover } from '../_internal/chart/hover.js';
import { frameKey, useChartTween } from '../_internal/chart/tween.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
/** x축(라벨) 높이 */
const X_AXIS = 30;
const TICK_GAP = 8;
/** 끝 라벨 · 예측 라벨이 쓰는 여백 */
const LABEL_GAP = 5;
/** x 라벨 사이 최소 간격(옛 minTickGap 24) */
const X_GAP = 24;
/** 프레임 안의 y 끝 키(행 키와 겹치지 않게 \u0000으로 시작) */
const LO = '\u0000lo';
const HI = '\u0000hi';

export function TrendChart<T extends object>({
  data,
  x,
  series,
  unit,
  height = 240,
  xFormat,
  yFormat = formatCompactWon,
  curve = 'smooth',
  showDots = false,
  endLabel,
  yDomain = ['auto', 'auto'],
  band,
  forecast,
  animateChanges = false,
  ariaLabel,
  id,
  testID,
  className,
}: TrendChartProps<T> & { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const t = useMessages();
  const [rootRef, width] = useChartWidth();
  const rows = data as unknown as Record<string, unknown>[];
  const at = (i: number, key: string) => rows[i]?.[key];

  // 예측: 한 계열을 from번째 행에서 실적(실선) · 예측(점선)으로 나누고, lower~upper를 신뢰 구간으로
  const fKey = forecast ? (forecast.key ?? series[0]?.key) : undefined;
  const fFrom =
    forecast && data.length
      ? Math.max(0, Math.min(Math.floor(forecast.from), data.length - 1))
      : -1;
  const fSeries = fKey !== undefined && fFrom >= 0 ? series.find((s) => s.key === fKey) : undefined;
  const hasBand = Boolean(fSeries && forecast?.lower && forecast?.upper);
  const fName = forecast?.label ?? t('chart.forecast');
  const bandName = forecast?.bandLabel ?? t('chart.forecastBand');
  const colorOf = (i: number) => {
    const s = series[i]!;
    return chartColor(s.dashed ? (s.color ?? 'compare') : slotAt(i, s.color));
  };

  // y 범위: 계열 값 + 신뢰 구간 + 기준 구간(옛 extendDomain). 고정한 끝은 그대로 둔다
  const values: number[] = [];
  rows.forEach((r, i) => {
    for (const s of series) if (isNum(r[s.key])) values.push(r[s.key] as number);
    if (hasBand && i >= fFrom)
      for (const k of [forecast!.lower!, forecast!.upper!])
        if (isNum(r[k])) values.push(r[k] as number);
  });
  if (band) values.push(band.from, band.to);
  const dataLo = values.length ? Math.min(...values) : 0;
  const dataHi = values.length ? Math.max(...values) : 0;
  const [fixLo, fixHi] = yDomain;
  const lo = isNum(fixLo) ? fixLo : dataLo;
  const hi = isNum(fixHi) ? fixHi : dataHi;
  const bothFixed = isNum(fixLo) && isNum(fixHi);
  const nice = niceTicks(lo, hi, { count: 4, extend: !bothFixed, ...tickSteps(yFormat) });
  const domain: [number, number] = bothFixed
    ? [lo, hi]
    : [isNum(fixLo) ? fixLo : nice.domain[0], isNum(fixHi) ? fixHi : nice.domain[1]];
  const ticks = nice.ticks.filter((v) => v >= domain[0] - 1e-9 && v <= domain[1] + 1e-9);
  const yW = axisWidth([
    ...ticks.map(yFormat),
    ...(values.length ? [yFormat(dataHi), yFormat(dataLo)] : ['0']),
  ]);

  // 값이 바뀌면(animateChanges) 표시 값과 y 끝을 함께 옮긴다. 축 · 툴팁 · 끝 라벨 글자는 새 값 그대로다.
  // 점 수나 x가 바뀌면 옮기지 않고 첫 그리기를 다시 한다(D-172)
  const target: Record<string, number> = { [LO]: domain[0], [HI]: domain[1] };
  const tweenKeys = [
    ...series.map((s) => s.key),
    ...(hasBand ? [forecast!.lower!, forecast!.upper!] : []),
  ];
  rows.forEach((r, i) => {
    for (const k of tweenKeys) if (isNum(r[k])) target[frameKey(i, k)] = r[k] as number;
  });
  const { frame, generation } = useChartTween(target, {
    animate: animateChanges,
    host: rootRef,
    xs: rows.map((r) => r[x as string]),
  });
  /** 그림에 쓰는 값: 옮기는 중이면 프레임 값, 아니면 새 값 */
  const shown = (i: number, key: string) => frame[frameKey(i, key)] ?? (at(i, key) as number);

  const box = plotBox(width, height, {
    top: 12,
    right: endLabel ? 64 : 12,
    bottom: X_AXIS,
    left: yW,
  });
  const xs = pointScale(data.length, [box.left, box.right]);
  const y = linearScale(domain, [box.bottom, box.top], { clamp: bothFixed });
  // 선 · 면 · 점은 옮기는 중의 y 끝으로 그린다(첫 프레임에 이전 자리 그대로라 튀지 않는다)
  const markDomain: [number, number] = [frame[LO] ?? domain[0], frame[HI] ?? domain[1]];
  const ym = linearScale(markDomain, [box.bottom, box.top], { clamp: bothFixed });
  // 영역은 0까지(범위에 0이 없으면 가까운 끝까지) 닫는다
  const baseY = ym.map(Math.min(Math.max(0, markDomain[0]), markDomain[1]));
  const pts = (key: string, from = 0, to = data.length - 1): (ChartPoint | null)[] =>
    rows.map((r, i) => {
      const v = r[key];
      return i >= from && i <= to && isNum(v)
        ? { x: xs.center(i), y: ym.map(shown(i, key)) }
        : null;
    });
  // 빈 값은 건너뛰고 잇는다(옛 connectNulls)
  const joined = (p: (ChartPoint | null)[]) => p.filter((q): q is ChartPoint => q !== null);

  const { hover, layer } = useChartHover(rootRef, (px, py) => {
    if (px < box.left - xs.step / 2 || px > box.right + xs.step / 2) return -1;
    if (py < box.top || py > box.bottom) return -1;
    return nearestIndex(px, xs);
  });

  const tipRows = (i: number): TipRow[] => {
    const out: TipRow[] = [];
    if (hasBand && i >= fFrom) {
      const l = at(i, forecast!.lower!);
      const h = at(i, forecast!.upper!);
      if (isNum(l) && isNum(h))
        out.push({
          name: bandName,
          value: `${num(l)}~${num(h)}${unit ?? ''}`,
          color: colorOf(series.indexOf(fSeries!)),
        });
    }
    series.forEach((s, si) => {
      const v = at(i, s.key);
      if (!isNum(v)) return;
      // 예측으로 나눈 계열: 만나는 점까지는 실적, 그 뒤는 예측 이름
      const name = s === fSeries && i > fFrom ? fName : s.label;
      out.push({ name, value: `${num(v)}${unit ?? ''}`, color: colorOf(si) });
    });
    return out;
  };

  const marks: ReactNode[] = [];
  const dots: ReactNode[] = [];
  const labels: ReactNode[] = [];
  series.forEach((s, i) => {
    const color = colorOf(i);
    const split = s === fSeries;
    const main = pts(s.key, 0, split ? fFrom : data.length - 1);
    const line = linePath(joined(main), curve);
    if (s.type === 'area')
      marks.push(
        <path
          key={`${s.key}-area`}
          className="tl-chart__area tl-trend-chart__area"
          d={areaPath(joined(main), baseY, curve)}
          fill={`url(#${uid}-${i})`}
        />,
      );
    marks.push(
      <path
        key={`${s.key}-line`}
        className="tl-chart__line tl-trend-chart__line"
        data-series={s.key}
        data-type={s.type === 'area' ? 'area' : 'line'}
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeDasharray={s.dashed ? '4 4' : undefined}
        strokeLinejoin="round"
        strokeLinecap="round"
      />,
    );
    if (split)
      marks.push(
        <path
          key={`${s.key}-forecast`}
          className="tl-chart__line tl-trend-chart__line tl-trend-chart__forecast"
          data-series={s.key}
          data-type="forecast"
          d={linePath(joined(pts(s.key, fFrom)), curve)}
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeDasharray="4 4"
          strokeLinejoin="round"
        />,
      );
    if (showDots)
      pts(s.key).forEach((p, j) => {
        if (p)
          dots.push(
            <circle
              key={`${s.key}-dot-${j}`}
              className="tl-trend-chart__dot"
              cx={p.x}
              cy={p.y}
              r={3}
              fill={color}
              stroke={SURFACE}
              strokeWidth={2}
            />,
          );
      });
    // 끝점 값 글자: 마지막 행의 값(예측으로 나눈 계열은 예측 선 끝)
    const last = data.length - 1;
    const lastV = at(last, s.key);
    if (endLabel === s.key && last >= 0 && isNum(lastV))
      labels.push(
        <text
          key={`${s.key}-end`}
          className="tl-chart__end-label"
          x={xs.center(last) + 8}
          y={ym.map(shown(last, s.key)) + 4}
          textAnchor="start"
        >
          {yFormat(lastV)}
        </text>,
      );
  });

  const fX = fSeries ? xs.center(fFrom) : null;
  const xValue = (i: number) => at(i, x as string);
  const xText = (i: number) => {
    const v = xValue(i);
    return xFormat ? xFormat(v as never) : String(v ?? '');
  };

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-trend-chart', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
      data-curve={curve}
      data-forecast={fSeries ? true : undefined}
    >
      <svg
        className="tl-chart__svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        {...layer}
      >
        <defs>
          {series.map((s, i) =>
            s.type === 'area' ? (
              <linearGradient id={`${uid}-${i}`} x1="0" y1="0" x2="0" y2="1" key={s.key}>
                <stop offset="0%" stopColor={colorOf(i)} stopOpacity={0.18} />
                <stop offset="100%" stopColor={colorOf(i)} stopOpacity={0} />
              </linearGradient>
            ) : null,
          )}
        </defs>
        <GridLines box={box} ys={ticks.map(y.map)} />
        {band && (
          <g className="tl-trend-chart__band">
            <rect
              x={box.left}
              width={box.width}
              y={Math.min(y.map(band.from), y.map(band.to))}
              height={Math.abs(y.map(band.from) - y.map(band.to))}
              fill={TRACK}
              fillOpacity={0.7}
            />
            {band.label && (
              <text
                className="tl-chart__label"
                x={box.left + LABEL_GAP}
                y={Math.min(y.map(band.from), y.map(band.to)) + LABEL_GAP}
                textAnchor="start"
                dominantBaseline="hanging"
              >
                {band.label}
              </text>
            )}
          </g>
        )}
        <YTicks
          x={box.left - TICK_GAP}
          ticks={ticks.map((v) => ({ y: y.map(v), text: yFormat(v) }))}
        />
        <XTicks
          y={box.bottom + TICK_GAP}
          gap={X_GAP}
          labels={rows.map((_, i) => ({ x: xs.center(i), text: xText(i) }))}
        />
        {fX !== null && (
          <g className="tl-trend-chart__forecast-start">
            <line className="tl-chart__cursor" x1={fX} x2={fX} y1={box.top} y2={box.bottom} />
            <text
              className="tl-chart__label"
              x={fX - LABEL_GAP}
              y={box.top + LABEL_GAP}
              textAnchor="end"
              dominantBaseline="hanging"
            >
              {fName}
            </text>
          </g>
        )}
        {hasBand && (
          <path
            className="tl-chart__area tl-trend-chart__interval"
            d={bandPath(
              rows.map((r, i) => {
                const l = r[forecast!.lower!];
                const h = r[forecast!.upper!];
                return i >= fFrom && isNum(l) && isNum(h)
                  ? {
                      x: xs.center(i),
                      y0: ym.map(shown(i, forecast!.lower!)),
                      y1: ym.map(shown(i, forecast!.upper!)),
                    }
                  : null;
              }),
              curve,
            )}
            fill={colorOf(series.indexOf(fSeries!))}
            fillOpacity={0.14}
          />
        )}
        {hover && <HoverGuide box={box} x={xs.center(hover.index)} />}
        <g className="tl-trend-chart__series" key={generation}>
          {marks}
        </g>
        {dots}
        {hover &&
          series.map((s, i) => {
            const v = at(hover.index, s.key);
            return isNum(v) ? (
              <circle
                key={`active-${s.key}`}
                className="tl-trend-chart__active-dot"
                cx={xs.center(hover.index)}
                cy={ym.map(shown(hover.index, s.key))}
                r={4}
                fill={colorOf(i)}
                stroke={SURFACE}
                strokeWidth={2}
              />
            ) : null;
          })}
        {labels}
      </svg>
      {hover && (
        <ChartTip
          x={hover.x}
          y={hover.y}
          boxWidth={width}
          boxHeight={height}
          title={xText(hover.index)}
          rows={tipRows(hover.index)}
        />
      )}
    </div>
  );
}
TrendChart.displayName = TrendChartContract.name;
