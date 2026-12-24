'use client';
import {
  heatStep,
  RegionTileMapContract,
  SIDO_GRID,
  SIDO_TILES,
  type RegionTileMapProps,
} from '@terracelab/trellis-contracts';
import { useRef, useState, type PointerEvent } from 'react';
import { ChartTip } from '../_internal/chart/ChartTip.js';
import { num } from '../_internal/chart/format.js';
import { textWidth } from '../_internal/chart/frame.js';
import { useChartHover } from '../_internal/chart/hover.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx, isDev } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

const LEVELS = [1, 2, 3, 4, 5] as const;
/** 칸 폭(space.64)에서 좌우 여백(space.4 × 2)을 뺀 글자 자리 */
const VALUE_ROOM = 64 - 4 * 2;

export function RegionTileMap({
  data,
  unit,
  format = num,
  max,
  showValues = true,
  legend = true,
  ariaLabel,
  id,
  testID,
  className,
}: RegionTileMapProps & { className?: string }) {
  const t = useMessages();
  const [rootRef, width] = useChartWidth();

  const byCode = new Map<string, number | null>();
  for (const d of data) {
    if (isDev && !SIDO_TILES.some((s) => s.code === d.code))
      console.warn(
        `[trellis] RegionTileMap 시도 코드 "${d.code}"가 시도 표에 없어 그리지 않습니다.`,
      );
    byCode.set(d.code, d.value);
  }
  const values = SIDO_TILES.map((s) => byCode.get(s.code) ?? null);
  const top =
    max ??
    values.reduce<number>(
      (m, v) => (typeof v === 'number' && Number.isFinite(v) && v > m ? v : m),
      0,
    );
  // 칸 안 값 글자: 가장 긴 값이 칸에 들어가야 보인다
  const longest = Math.max(
    0,
    ...values.map((v) => (typeof v === 'number' && Number.isFinite(v) ? textWidth(format(v)) : 0)),
  );
  const fits = showValues && longest <= VALUE_ROOM;

  const target = useRef(-1);
  const [boxHeight, setBoxHeight] = useState(0);
  const { hover, layer } = useChartHover(rootRef, () => target.current);
  const remember = (e: PointerEvent<Element>) => {
    const el = e.target instanceof Element ? e.target.closest('[data-tile]') : null;
    target.current = el ? Number(el.getAttribute('data-tile')) : -1;
    setBoxHeight(rootRef.current?.offsetHeight ?? 0);
  };
  const active = hover ? SIDO_TILES[hover.index] : undefined;
  const av = hover ? values[hover.index] : null;

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-region-tile-map', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
    >
      <div
        className="tl-region-tile-map__grid"
        style={{
          gridTemplateColumns: `repeat(${SIDO_GRID.cols}, var(--tl-space-64))`,
          gridTemplateRows: `repeat(${SIDO_GRID.rows}, var(--tl-space-48))`,
        }}
        onPointerMove={(e) => {
          remember(e);
          layer.onPointerMove(e);
        }}
        onPointerDown={(e) => {
          remember(e);
          layer.onPointerDown(e);
        }}
        onPointerLeave={layer.onPointerLeave}
        aria-hidden="true"
      >
        {SIDO_TILES.map((s, i) => {
          const v = values[i];
          const has = typeof v === 'number' && Number.isFinite(v);
          const level = has ? heatStep(v, top) : 0;
          return (
            <span
              key={s.code}
              className="tl-region-tile-map__tile"
              style={{ gridRow: s.row + 1, gridColumn: s.col + 1 }}
              data-tile={i}
              data-code={s.code}
              data-level={level || undefined}
              data-active={hover?.index === i || undefined}
            >
              <span className="tl-region-tile-map__name">{s.short}</span>
              {fits && has && <span className="tl-region-tile-map__value">{format(v)}</span>}
            </span>
          );
        })}
      </div>
      {legend && (
        <div className="tl-region-tile-map__legend" aria-hidden="true">
          <span>{t('chart.less')}</span>
          {LEVELS.map((l) => (
            <span key={l} className="tl-region-tile-map__swatch" data-level={l} />
          ))}
          <span>{t('chart.more')}</span>
        </div>
      )}
      {hover && active && (
        <ChartTip
          x={hover.x}
          y={hover.y}
          boxWidth={width}
          boxHeight={boxHeight}
          title={active.name}
          rows={[
            {
              name: unit ? t('common.valueWithUnit', { unit }) : t('common.value'),
              value: typeof av === 'number' ? `${format(av)}${unit ?? ''}` : t('chart.noValue'),
            },
          ]}
        />
      )}
    </div>
  );
}
RegionTileMap.displayName = RegionTileMapContract.name;
