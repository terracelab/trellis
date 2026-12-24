'use client';
import {
  heatStep,
  MatrixHeatmapContract,
  matrixMax,
  type MatrixHeatmapProps,
} from '@terracelab/trellis-contracts';
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ChartTip } from '../_internal/chart/ChartTip.js';
import { num } from '../_internal/chart/format.js';
import { textWidth } from '../_internal/chart/frame.js';
import { useChartHover } from '../_internal/chart/hover.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

/** 칸 사이 간격(border.width.2)과 행 라벨 · 칸 사이(space.8) */
const CELL_GAP = 2;
const LABEL_GAP = 8;
/** 칸 안 글자 좌우 여백 */
const VALUE_PAD = 8;
const LEVELS = [1, 2, 3, 4, 5] as const;

export function MatrixHeatmap({
  rows,
  columns,
  values,
  unit,
  format = num,
  max,
  showValues = false,
  legend = true,
  ariaLabel,
  id,
  testID,
  className,
}: MatrixHeatmapProps & { className?: string }) {
  const t = useMessages();
  const [rootRef, width] = useChartWidth();
  const top = max ?? matrixMax(values);
  const nCols = Math.max(1, columns.length);

  // 칸 폭 어림: 행 라벨 열을 뺀 나머지를 열 수로 나눈다
  const labelW = Math.max(0, ...rows.map(textWidth));
  const cellW = (width - labelW - LABEL_GAP - CELL_GAP * (nCols - 1)) / nCols;
  // 열 라벨: 겹치면 k칸마다 하나(첫 칸부터)
  const colLabelW = Math.max(0, ...columns.map(textWidth));
  const every = cellW > 0 ? Math.max(1, Math.ceil((colLabelW + 4) / (cellW + CELL_GAP))) : 1;
  // 칸 안 값 글자: 가장 긴 값이 들어가야 보인다
  const valueW = Math.max(
    0,
    ...values.flat().map((v) => (typeof v === 'number' ? textWidth(format(v)) : 0)),
  );
  const fits = showValues && cellW >= valueW + VALUE_PAD;

  // 가리킨 칸: 포인터가 지난 칸의 번호(행 × 열 수 + 열)를 기억해 hover가 고른다
  const target = useRef(-1);
  const [boxHeight, setBoxHeight] = useState(0);
  const { hover, layer } = useChartHover(rootRef, () => target.current);
  const remember = (e: PointerEvent<Element>) => {
    const el = e.target instanceof Element ? e.target.closest('[data-cell]') : null;
    target.current = el ? Number(el.getAttribute('data-cell')) : -1;
    setBoxHeight(rootRef.current?.offsetHeight ?? 0);
  };
  const r = hover ? Math.floor(hover.index / nCols) : -1;
  const c = hover ? hover.index % nCols : -1;
  const hv = hover ? values[r]?.[c] : undefined;

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-matrix-heatmap', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
    >
      <div
        className="tl-matrix-heatmap__grid"
        style={{ '--tl-matrix-cols': nCols } as CSSProperties}
        onPointerMove={(e) => {
          remember(e);
          layer.onPointerMove(e);
        }}
        onPointerDown={(e) => {
          remember(e);
          layer.onPointerDown(e);
        }}
        onPointerLeave={layer.onPointerLeave}
      >
        <span className="tl-matrix-heatmap__corner" aria-hidden="true" />
        {columns.map((col, j) => (
          <span key={`c-${j}`} className="tl-matrix-heatmap__col" aria-hidden="true">
            {/* 끝에서 k칸이 안 남은 라벨은 오른쪽으로 넘치므로 감춘다 */}
            {j % every === 0 && (every === 1 || j + every <= nCols) ? col : ''}
          </span>
        ))}
        {rows.map((row, i) => [
          <span key={`r-${i}`} className="tl-matrix-heatmap__row" aria-hidden="true">
            {row}
          </span>,
          ...columns.map((_, j) => {
            const v = values[i]?.[j] ?? null;
            const index = i * nCols + j;
            return (
              <span
                key={`v-${i}-${j}`}
                className="tl-matrix-heatmap__cell"
                data-cell={index}
                data-level={heatStep(v, top)}
                data-empty={v === null || undefined}
                data-active={hover?.index === index || undefined}
                aria-hidden="true"
              >
                {fits && v !== null ? format(v) : null}
              </span>
            );
          }),
        ])}
      </div>
      {legend && (
        <div className="tl-matrix-heatmap__legend" aria-hidden="true">
          <span>{t('chart.less')}</span>
          {LEVELS.map((l) => (
            <span key={l} className="tl-matrix-heatmap__swatch" data-level={l} />
          ))}
          <span>{t('chart.more')}</span>
        </div>
      )}
      {hover && r >= 0 && (
        <ChartTip
          x={hover.x}
          y={hover.y}
          boxWidth={width}
          boxHeight={boxHeight}
          title={`${rows[r] ?? ''} · ${columns[c] ?? ''}`}
          rows={[
            {
              name: unit ? t('common.valueWithUnit', { unit }) : t('common.value'),
              value: typeof hv === 'number' ? `${format(hv)}${unit ?? ''}` : t('chart.noValue'),
            },
          ]}
        />
      )}
    </div>
  );
}
MatrixHeatmap.displayName = MatrixHeatmapContract.name;
