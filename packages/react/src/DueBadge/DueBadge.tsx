'use client';
import {
  DueBadgeContract,
  dueDays,
  dueMinutes,
  formatDate,
  formatDueDays,
  type DueBadgeProps,
  type StatusTone,
} from '@terracelab/trellis-contracts';
import { cx } from '../_internal/cx.js';
import { Badge } from '../Badge/Badge.js';
import { useMessages } from '../_internal/locale.js';

export type DueState = 'overdue' | 'soon' | 'later' | 'done';

/** 기한 상태: 지남 · warnDays 안 · 그 뒤 · 완료 */
export function dueState(
  due: string,
  today: string | Date = new Date(),
  warnDays = 3,
  done = false,
): DueState {
  if (done) return 'done';
  const days = dueDays(due, today);
  if (days < 0) return 'overdue';
  return days <= warnDays ? 'soon' : 'later';
}

/** 시간 단위 기한 상태(PR-61): 지남 · warnHours 안 · 그 뒤 · 완료 */
export function dueHourState(
  due: string,
  now: string | Date = new Date(),
  warnHours = 4,
  done = false,
): DueState {
  if (done) return 'done';
  const minutes = dueMinutes(due, now);
  if (minutes < 0) return 'overdue';
  return minutes <= warnHours * 60 ? 'soon' : 'later';
}

const pad = (n: number) => String(n).padStart(2, '0');

const LOOK: Record<DueState, { tone: StatusTone; variant: 'solid' | 'subtle' }> = {
  overdue: { tone: 'danger', variant: 'solid' },
  soon: { tone: 'warning', variant: 'subtle' },
  later: { tone: 'neutral', variant: 'subtle' },
  done: { tone: 'neutral', variant: 'subtle' },
};

export function DueBadge({
  due,
  today,
  unit = 'day',
  warnDays = 3,
  warnHours = 4,
  done = false,
  doneLabel: doneLabelProp,
  size = 'md',
  id,
  testID,
  className,
}: DueBadgeProps & { className?: string }) {
  const t = useMessages();
  const doneLabel = doneLabelProp ?? t('dueBadge.done');
  const base = today ?? new Date();
  const hour = unit === 'hour';
  const state = hour
    ? dueHourState(due, base, warnHours, done)
    : dueState(due, base, warnDays, done);
  const { tone, variant } = LOOK[state];
  const iso = formatDate(due);
  let text: string;
  let title: string;
  let dateTime: string;
  if (hour) {
    // 한 시간 안은 분, 그 밖은 시간(내림). 지난 시간도 같은 단위로 센다
    const minutes = dueMinutes(due, base);
    const abs = Math.abs(minutes);
    const over = minutes < 0;
    text =
      abs < 60
        ? t(over ? 'dueBadge.minutesOver' : 'dueBadge.minutesLeft', {
            n: Math.max(abs, over ? 1 : 0),
          })
        : t(over ? 'dueBadge.hoursOver' : 'dueBadge.hoursLeft', { n: Math.floor(abs / 60) });
    const d = new Date(due);
    const at = `${iso} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    title = t('dueBadge.due', { date: at });
    dateTime = Number.isNaN(d.getTime()) ? iso : d.toISOString();
  } else {
    text = formatDueDays(due, base);
    title = t('dueBadge.due', { date: iso });
    dateTime = iso;
  }
  return (
    <Badge
      className={cx('tl-due-badge', className)}
      id={id}
      testID={testID}
      tone={tone}
      variant={variant}
      size={size}
    >
      <time
        className="tl-due-badge__text"
        dateTime={dateTime}
        title={title}
        data-due={state}
        data-unit={unit}
      >
        {state === 'done' ? doneLabel : text}
      </time>
    </Badge>
  );
}
DueBadge.displayName = DueBadgeContract.name;
