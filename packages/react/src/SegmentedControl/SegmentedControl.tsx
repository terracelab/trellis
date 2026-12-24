'use client';
import {
  formatCount,
  SegmentedControlContract,
  type SegmentedControlProps,
} from '@terracelab/trellis-contracts';
import { useCallback, useEffect, useRef } from 'react';
import { Radio, RadioGroup as RG } from '../_headless/index.js';
import { cx } from '../_internal/cx.js';
import { useOverflowEdges } from '../_internal/overflow-edges.js';
import { useFieldControl } from '../_internal/field.js';
import { Icon } from '../Icon/Icon.js';
import { useMessages } from '../_internal/locale.js';

export function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  size = 'md',
  fullWidth = false,
  disabled,
  name,
  label,
  id,
  testID,
  className,
}: SegmentedControlProps & { className?: string }) {
  const t = useMessages();
  const field = useFieldControl({ id, disabled });
  const rootRef = useRef<HTMLDivElement | null>(null);
  // 좁은 폭에서 넘치면 가로로 민다(PR-68). 고른 칸이 가려져 있으면 이 줄만 밀어 보이게 한다(페이지는 움직이지 않는다)
  const edges = useOverflowEdges(rootRef);
  const overflowing = edges !== '';
  const revealChecked = useCallback(() => {
    const root = rootRef.current;
    if (!root || root.scrollWidth <= root.clientWidth) return;
    const segs = root.querySelectorAll<HTMLElement>('.tl-segmented-control__segment');
    const seg = root.querySelector<HTMLElement>('[data-checked]');
    if (!seg) return;
    const left = seg.offsetLeft;
    const right = left + seg.offsetWidth;
    // 첫 칸 · 끝 칸은 줄 끝까지 민다(안쪽 여백만큼 남으면 그쪽 끝이 흐린 채 남는다).
    // 화살표 키로 옮기면 브라우저가 포커스 칸만 보이게 밀어 두므로 여기서 마저 민다
    let next = root.scrollLeft;
    if (seg === segs[0]) next = 0;
    else if (seg === segs[segs.length - 1]) next = root.scrollWidth - root.clientWidth;
    else if (left < next) next = left;
    else if (right > next + root.clientWidth) next = right - root.clientWidth;
    if (next !== root.scrollLeft) root.scrollLeft = next;
  }, []);
  useEffect(revealChecked, [revealChecked, value, overflowing]);
  return (
    <RG
      ref={rootRef}
      className={cx('tl-segmented-control', className)}
      id={field.id}
      data-testid={testID}
      data-size={size}
      data-full={fullWidth || undefined}
      data-overflow={edges || undefined}
      data-state={field.disabled ? 'disabled' : undefined}
      {...(value !== undefined
        ? { value }
        : { defaultValue: defaultValue ?? options[0]?.value ?? null })}
      onValueChange={(v) => {
        onChange?.(v as string);
        requestAnimationFrame(revealChecked);
      }}
      disabled={field.disabled}
      name={name}
      aria-labelledby={field.labelId}
      aria-label={field.labelId ? undefined : label}
      aria-describedby={field.describedBy}
      aria-orientation="horizontal"
    >
      {options.map((o) => (
        <Radio.Root
          key={o.value}
          value={o.value}
          className="tl-segmented-control__segment tl-focusable"
        >
          {o.icon && <Icon name={o.icon} size={16} />}
          <span className="tl-segmented-control__label">{o.label}</span>
          {o.count != null && (
            <>
              {/* 칸 이름을 "진행 12건"으로 읽게 띄어 쓴다(flex 안의 공백은 화면에 안 보인다) */}{' '}
              <span className="tl-segmented-control__count">
                {formatCount(o.count)}
                <span className="tl-sr-only">{t('common.itemsSuffix')}</span>
              </span>
            </>
          )}
        </Radio.Root>
      ))}
    </RG>
  );
}
SegmentedControl.displayName = SegmentedControlContract.name;
