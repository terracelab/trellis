'use client';
import {
  DescriptionListContract,
  type DescriptionItem,
  type DescriptionListProps,
} from '@terracelab/trellis-contracts';
import type { ReactNode } from 'react';
import { cx } from '../_internal/cx.js';
import { CopyButton } from '../CopyButton/CopyButton.js';

export type DescriptionItemWeb = Omit<DescriptionItem, 'value'> & { value: ReactNode };

function copySource(item: DescriptionItemWeb): string {
  if (item.copyText != null) return item.copyText;
  return typeof item.value === 'string' || typeof item.value === 'number' ? String(item.value) : '';
}

export function DescriptionList({
  items,
  columns = 2,
  layout = 'horizontal',
  id,
  testID,
  className,
}: Omit<DescriptionListProps, 'items'> & {
  items: readonly DescriptionItemWeb[];
  className?: string;
}) {
  return (
    <dl
      className={cx('tl-description-list', className)}
      id={id}
      data-testid={testID}
      data-columns={columns}
      data-layout={layout}
    >
      {items.map((item, i) => {
        const span = Math.min(item.span ?? 1, columns);
        const empty = item.value == null || item.value === '';
        const text = item.copyable ? copySource(item) : '';
        return (
          <div key={`${item.label}-${i}`} className="tl-description-list__item" data-span={span}>
            <dt className="tl-description-list__label">{item.label}</dt>
            <dd className="tl-description-list__value">
              <span className="tl-description-list__text">{empty ? '–' : item.value}</span>
              {/* 복사 · 결과 알림은 CopyButton이 맡는다(PR-88) */}
              {item.copyable && text && (
                <CopyButton
                  className="tl-description-list__copy"
                  size="sm"
                  label={item.label}
                  value={text}
                />
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
DescriptionList.displayName = DescriptionListContract.name;
