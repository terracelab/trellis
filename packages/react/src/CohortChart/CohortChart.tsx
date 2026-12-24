'use client';
import {
  cohortAverage,
  CohortChartContract,
  cohortPeriods,
  cohortRemaining,
  cohortStep,
  formatAmount,
  formatPercent,
  type CohortChartProps,
} from '@terracelab/trellis-contracts';
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ChartTip, type TipRow } from '../_internal/chart/ChartTip.js';
import { textWidth } from '../_internal/chart/frame.js';
import { useChartHover } from '../_internal/chart/hover.js';
import { useChartWidth } from '../_internal/chart/useChartWidth.js';
import { cx } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

/** 칸 사이 간격(border.width.2)과 앞 두 열 오른쪽 여백(space.8) */
const CELL_GAP = 2;
const HEAD_GAP = 8;
/** 칸 안 글자 좌우 여백 */
const VALUE_PAD = 8;

export function CohortChart({
  cohorts,
  periodUnit,
  firstPeriod = 1,
  cohortLabel,
  sizeLabel,
  sizeUnit,
  average = false,
  format = (v: number) => formatPercent(v),
  ariaLabel,
  id,
  testID,
  className,
}: CohortChartProps & { className?: string }) {
  const t = useMessages();
  const [rootRef, width] = useChartWidth();
  const n = Math.max(1, cohortPeriods(cohorts));
  const periodName = (i: number) => `${firstPeriod + i}${periodUnit}`;
  const avg = average ? cohortAverage(cohorts) : [];
  const totalSize = cohorts.reduce((s, c) => s + (Number.isFinite(c.size) ? c.size : 0), 0);
  const sizeText = (v: number) => formatAmount(v);

  // 줄: 기수들 + (가중 평균). 가중 평균 줄은 크기 합을 적는다
  const lines = [
    ...cohorts.map((c) => ({ label: c.label, size: c.size, values: c.values, avg: false })),
    ...(average
      ? [{ label: t('chart.weightedAverage'), size: totalSize, values: avg, avg: true }]
      : []),
  ];

  // 칸 폭 어림: 앞 두 열(기수 · 크기)을 뺀 나머지를 기간 수로 나눈다
  const headW =
    Math.max(textWidth(cohortLabel ?? t('chart.cohort')), ...lines.map((l) => textWidth(l.label))) +
    Math.max(
      textWidth(sizeLabel ?? t('chart.cohortStart')),
      ...lines.map((l) => textWidth(sizeText(l.size))),
    ) +
    HEAD_GAP * 2;
  const cellW = (width - headW - CELL_GAP * (n + 1)) / n;
  const valueW = Math.max(
    0,
    ...lines.flatMap((l) =>
      l.values.map((v) => (typeof v === 'number' ? textWidth(format(v)) : 0)),
    ),
  );
  const fits = cellW >= valueW + VALUE_PAD;
  const periodW = Math.max(...Array.from({ length: n }, (_, i) => textWidth(periodName(i))));
  const every = cellW > 0 ? Math.max(1, Math.ceil((periodW + 4) / (cellW + CELL_GAP))) : 1;

  const target = useRef(-1);
  const [boxHeight, setBoxHeight] = useState(0);
  const { hover, layer } = useChartHover(rootRef, () => target.current);
  const remember = (e: PointerEvent<Element>) => {
    const el = e.target instanceof Element ? e.target.closest('[data-cell]') : null;
    target.current = el ? Number(el.getAttribute('data-cell')) : -1;
    setBoxHeight(rootRef.current?.offsetHeight ?? 0);
  };
  const hr = hover ? Math.floor(hover.index / n) : -1;
  const hc = hover ? hover.index % n : -1;
  const hl = hover ? lines[hr] : undefined;
  const hv = hl?.values[hc];
  const tipRows: TipRow[] = [];
  if (hl && typeof hv === 'number') {
    tipRows.push({ name: t('chart.retention'), value: format(hv) });
    const left = hl.avg ? null : cohortRemaining(hl.size, hv);
    if (left !== null)
      tipRows.push({ name: t('chart.remaining'), value: `${formatAmount(left)}${sizeUnit ?? ''}` });
  }

  return (
    <div
      ref={rootRef}
      className={cx('tl-chart', 'tl-cohort-chart', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
    >
      <div
        className="tl-cohort-chart__grid"
        style={{ '--tl-cohort-periods': n } as CSSProperties}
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
        <span className="tl-cohort-chart__head">{cohortLabel ?? t('chart.cohort')}</span>
        <span className="tl-cohort-chart__head" data-num>
          {sizeUnit
            ? `${sizeLabel ?? t('chart.cohortStart')}(${sizeUnit})`
            : (sizeLabel ?? t('chart.cohortStart'))}
        </span>
        {Array.from({ length: n }, (_, j) => (
          <span key={`p-${j}`} className="tl-cohort-chart__period">
            {j % every === 0 && (every === 1 || j + every <= n) ? periodName(j) : ''}
          </span>
        ))}
        {lines.map((l, i) => [
          <span key={`l-${i}`} className="tl-cohort-chart__label" data-average={l.avg || undefined}>
            {l.label}
          </span>,
          <span key={`s-${i}`} className="tl-cohort-chart__size" data-average={l.avg || undefined}>
            {sizeText(l.size)}
          </span>,
          ...Array.from({ length: n }, (_, j) => {
            const v = l.values[j];
            const has = typeof v === 'number' && Number.isFinite(v);
            const index = i * n + j;
            return (
              <span
                key={`v-${i}-${j}`}
                className="tl-cohort-chart__cell"
                data-cell={has ? index : undefined}
                data-level={has ? cohortStep(v) : undefined}
                data-future={!has || undefined}
                data-average={l.avg || undefined}
                data-active={hover?.index === index || undefined}
              >
                {fits && has ? format(v) : null}
              </span>
            );
          }),
        ])}
      </div>
      {hover && hl && typeof hv === 'number' && (
        <ChartTip
          x={hover.x}
          y={hover.y}
          boxWidth={width}
          boxHeight={boxHeight}
          title={`${hl.label} · ${periodName(hc)}`}
          rows={tipRows}
        />
      )}
    </div>
  );
}
CohortChart.displayName = CohortChartContract.name;
