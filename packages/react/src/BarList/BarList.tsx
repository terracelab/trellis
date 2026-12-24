'use client';
import {
  bandScale,
  BarListContract,
  linearScale,
  nearestIndex,
  niceTicks,
  type BarListProps,
  type Slice,
} from '@terracelab/trellis-contracts';
import type { KeyboardEvent } from 'react';
import { GridColumns, GridLines, XTicks, YTicks } from '../_internal/chart/Axes.js';
import { barPath, MAX_BAR } from '../_internal/chart/bar.js';
import { ChartTip } from '../_internal/chart/ChartTip.js';
import { chartColor } from '../_internal/chart/colors.js';
import { axisWidth, num } from '../_internal/chart/format.js';
import { plotBox } from '../_internal/chart/frame.js';
import { HoverGuide, useChartHover } from '../_internal/chart/hover.js';
import { itemKeys, useChartTween } from '../_internal/chart/tween.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx, isDev } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

/** 세로 막대의 x축(범주 이름) 높이 */
const X_AXIS = 30;
/** 축 글자와 그림 사이 */
const TICK_GAP = 8;
/** 프레임 안의 값 축 끝 키(항목 키와 겹치지 않게 \u0000으로 시작) */
const LO = '\u0000lo';
const HI = '\u0000hi';

export function BarList({
  data,
  unit,
  layout = 'vertical',
  height = 240,
  showValues = false,
  format = num,
  max,
  color = 'series-1',
  extremes = false,
  onBarPress,
  animateChanges = false,
  ariaLabel,
  id,
  testID,
  className,
}: BarListProps & { className?: string }) {
  const t = useMessages();
  if (isDev && layout === 'vertical' && data.length > 6)
    console.warn('[trellis] BarList 항목이 6개를 넘으면 layout="horizontal"이 읽기 쉽습니다.');
  const horizontal = layout === 'horizontal';
  const [rootRef, width] = useChartWidth();
  const fill = chartColor(color);
  const values = data.map((d) => d.value).filter((v) => Number.isFinite(v));
  const high = Math.max(...values);
  const low = Math.min(...values);
  // extremes가 showValues보다 앞선다(값 글자 자리는 같다)
  const labelled = extremes || showValues;

  // 값 축: 0에서 시작한다. max를 주면 그 끝에 고정하고 그 안의 눈금만 고른다
  const lo = Math.min(0, ...values);
  const nice =
    max !== undefined
      ? niceTicks(lo, max, { count: horizontal ? 5 : 4, extend: false })
      : niceTicks(lo, Math.max(0, ...values), { count: horizontal ? 5 : 4 });
  const domain: [number, number] = max !== undefined ? [lo, max] : nice.domain;
  const valueW = axisWidth(data.map((d) => format(d.value)));
  const yW = axisWidth([...nice.ticks.map(format), ...data.map((d) => format(d.value))]);
  const labelW = axisWidth(data.map((d) => d.label));

  const box = plotBox(
    width,
    height,
    horizontal
      ? { top: 8, right: labelled ? valueW : 8, bottom: 0, left: labelW }
      : { top: labelled ? 20 : 8, right: 8, bottom: X_AXIS, left: yW },
  );
  const band = horizontal
    ? bandScale(data.length, [box.top, box.bottom], { paddingInner: 0.3, paddingOuter: 0.15 })
    : bandScale(data.length, [box.left, box.right], { paddingInner: 0.28, paddingOuter: 0.14 });
  const scale = horizontal
    ? linearScale(domain, [box.left, box.right], { clamp: max !== undefined })
    : linearScale(domain, [box.bottom, box.top], { clamp: max !== undefined });
  const thick = Math.min(band.bandwidth, MAX_BAR);

  // 값이 바뀌면(animateChanges) 같은 이름의 막대를 이전 길이에서 새 길이로 옮기고 값 축 끝도 함께 옮긴다.
  // 새 항목은 0에서 자란다. 눈금 · 값 글자 · 툴팁은 새 값 그대로다(D-172)
  const keys = itemKeys(data.map((d) => d.label));
  const target: Record<string, number> = { [LO]: domain[0], [HI]: domain[1] };
  data.forEach((d, i) => {
    if (Number.isFinite(d.value)) target[keys[i]!] = d.value;
  });
  const { frame } = useChartTween(target, { animate: animateChanges, host: rootRef });
  const markScale = linearScale(
    [frame[LO] ?? domain[0], frame[HI] ?? domain[1]],
    horizontal ? [box.left, box.right] : [box.bottom, box.top],
    { clamp: max !== undefined },
  );
  const zero = markScale.map(0);

  const { hover, layer } = useChartHover(rootRef, (x, y) => {
    if (x < box.left || x > box.right || y < box.top || y > box.bottom) return -1;
    return nearestIndex(horizontal ? y : x, band);
  });
  const hovered = hover ? data[hover.index] : undefined;

  // 막대를 누르면: 막대마다 role="button"인 <g>(Tab으로 닿고 Enter · Space로 누른다). 루트는 img → group
  const press = (item: Slice) => onBarPress?.(item);
  const onKey = (item: Slice) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    press(item);
  };

  const bars = data.map((d, i) => {
    const c = band.center(i);
    const end = markScale.map(frame[keys[i]!] ?? d.value);
    const neg = d.value < 0;
    const rect = horizontal
      ? { x: Math.min(zero, end), y: c - thick / 2, w: Math.abs(end - zero), h: thick }
      : { x: c - thick / 2, y: Math.min(zero, end), w: thick, h: Math.abs(end - zero) };
    const barFill = d.color ? chartColor(d.color) : fill;
    const path = (
      <path
        className="tl-chart__bar tl-bar-list__rect"
        d={barPath(
          rect.x,
          rect.y,
          rect.w,
          rect.h,
          horizontal ? (neg ? 'left' : 'right') : neg ? 'bottom' : 'top',
        )}
        fill={barFill}
        data-horizontal={horizontal || undefined}
        data-negative={neg || undefined}
      />
    );
    // 값 글자 자리: 막대 끝 바깥
    const tip = horizontal
      ? { x: neg ? rect.x : rect.x + rect.w, y: c }
      : { x: c, y: neg ? rect.y + rect.h : rect.y };
    let label = null;
    if (extremes) {
      if (d.value === high || d.value === low)
        label = (
          <text
            className="tl-bar-list__extreme"
            data-extreme={d.value === high ? 'high' : 'low'}
            x={horizontal ? tip.x + (neg ? -6 : 6) : tip.x}
            y={horizontal ? tip.y : tip.y + (neg ? 6 : -6)}
            textAnchor={horizontal ? (neg ? 'end' : 'start') : 'middle'}
            dominantBaseline={horizontal ? 'central' : neg ? 'hanging' : 'auto'}
          >
            {format(d.value)}
          </text>
        );
    } else if (showValues) {
      label = (
        <text
          className="tl-bar-list__value"
          x={horizontal ? tip.x + (neg ? -5 : 5) : tip.x}
          y={horizontal ? tip.y : tip.y + (neg ? 5 : -5)}
          textAnchor={horizontal ? (neg ? 'end' : 'start') : 'middle'}
          dominantBaseline={horizontal ? 'central' : neg ? 'hanging' : 'auto'}
        >
          {format(d.value)}
        </text>
      );
    }
    const mark = onBarPress ? (
      <g
        role="button"
        tabIndex={0}
        className="tl-bar-list__bar"
        aria-label={`${d.label} ${format(d.value)}${unit ?? ''}`}
        onClick={() => press(d)}
        onKeyDown={onKey(d)}
      >
        {path}
        {/* 포커스 링: 막대 바깥 2 띄워 2 두께(focus.css의 outline과 같은 자리). 막대 색과 겹치지 않는다 */}
        <rect
          className="tl-bar-list__ring"
          x={rect.x - 3}
          y={rect.y - 3}
          width={Math.max(0, rect.w + 6)}
          height={Math.max(0, rect.h + 6)}
          rx={4}
        />
      </g>
    ) : (
      path
    );
    return (
      <g key={`${d.label}-${i}`}>
        {mark}
        {label}
      </g>
    );
  });

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-bar-list', className)}
      role={onBarPress ? 'group' : 'img'}
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
      data-layout={layout}
    >
      <svg
        className="tl-chart__svg"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        {...layer}
      >
        {horizontal ? (
          <GridColumns box={box} xs={nice.ticks.map(scale.map)} />
        ) : (
          <GridLines box={box} ys={nice.ticks.map(scale.map)} />
        )}
        {hover && (
          <HoverGuide
            box={box}
            x={band.center(hover.index)}
            band={band.step}
            horizontal={horizontal}
          />
        )}
        {horizontal ? (
          <YTicks
            x={box.left - TICK_GAP}
            ticks={data.map((d, i) => ({ y: band.center(i), text: d.label }))}
          />
        ) : (
          <>
            <YTicks
              x={box.left - TICK_GAP}
              ticks={nice.ticks.map((v) => ({ y: scale.map(v), text: format(v) }))}
            />
            <XTicks
              y={box.bottom + TICK_GAP}
              all
              labels={data.map((d, i) => ({ x: band.center(i), text: d.label }))}
            />
          </>
        )}
        <g className="tl-bar-list__bars">{bars}</g>
      </svg>
      {hover && hovered && (
        <ChartTip
          x={hover.x}
          y={hover.y}
          boxWidth={width}
          boxHeight={height}
          title={hovered.label}
          rows={[
            {
              name: unit ? t('common.valueWithUnit', { unit }) : t('common.value'),
              value: `${format(hovered.value)}${unit ?? ''}`,
              color: hovered.color ? chartColor(hovered.color) : fill,
            },
          ]}
        />
      )}
    </div>
  );
}
BarList.displayName = BarListContract.name;
