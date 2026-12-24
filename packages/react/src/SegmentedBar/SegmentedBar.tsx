'use client';
import { SegmentedBarContract, type SegmentedBarProps } from '@terracelab/trellis-contracts';
import { useRef } from 'react';
import { chartColor, slotAt } from '../_internal/chart/colors.js';
import { num, pct } from '../_internal/chart/format.js';
import { itemKeys, useChartTween, useLeavingItems } from '../_internal/chart/tween.js';
import { cx } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';

export function SegmentedBar({
  data,
  unit,
  size = 'tall',
  legend = true,
  format = num,
  animateChanges = false,
  ariaLabel,
  id,
  testID,
  className,
}: SegmentedBarProps & { className?: string }) {
  const t = useMessages();
  const total = data.reduce((s, d) => s + d.value, 0);
  const parts = data.map((d, i) => ({
    ...d,
    fill: chartColor(slotAt(i, d.color)),
    ratio: total > 0 ? d.value / total : 0,
  }));
  // 값이 바뀌면(animateChanges) 같은 이름의 칸 너비를 이전 값에서 새 값으로 옮긴다. 새 칸은 0에서 넓어지고
  // 없어진 칸은 제자리에서 0으로 줄어든다. 범례 · 칸 설명은 새 값 그대로다(D-172)
  const rootRef = useRef<HTMLDivElement>(null);
  const keys = itemKeys(parts.map((p) => p.label));
  const target: Record<string, number> = {};
  parts.forEach((p, i) => {
    if (p.value > 0) target[keys[i]!] = p.value;
  });
  const { frame } = useChartTween(target, { animate: animateChanges, host: rootRef });
  const segments = useLeavingItems(keys, parts, frame).filter(({ key }) => (frame[key] ?? 0) > 0);
  return (
    <div
      ref={rootRef}
      className={cx('tl-segmented-bar', className)}
      role="img"
      aria-label={ariaLabel}
      id={id}
      data-testid={testID}
      data-size={size}
    >
      {/* 첫 그리기: 칸들이 왼쪽에서 드러난다(charts.css와 같은 시간 · 곡선, 움직임 줄이기면 0) */}
      <div className="tl-segmented-bar__track" data-empty={total === 0 || undefined}>
        {total === 0 ? (
          <span className="tl-segmented-bar__empty">{t('common.noData')}</span>
        ) : (
          segments.map(({ key, item: p, leaving }) => (
            <span
              key={key}
              className="tl-segmented-bar__segment"
              style={{ flexGrow: frame[key], background: p.fill }}
              title={
                leaving
                  ? undefined
                  : `${p.label} ${format(p.value)}${unit ?? ''} · ${pct(p.value, total)}`
              }
            />
          ))
        )}
      </div>
      {legend && (
        <ul className="tl-segmented-bar__legend" role="list">
          {parts.map((p, i) => (
            <li key={`${p.label}-${i}`} className="tl-segmented-bar__item">
              <span
                className="tl-segmented-bar__swatch"
                style={{ background: p.fill }}
                aria-hidden="true"
              />
              <span className="tl-segmented-bar__name">{p.label}</span>
              <span className="tl-segmented-bar__num">
                {format(p.value)}
                {unit ?? ''}
              </span>
              <span className="tl-segmented-bar__pct">{pct(p.value, total)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
SegmentedBar.displayName = SegmentedBarContract.name;
