'use client';
import {
  MultiSelectContract,
  multiSelectSummary,
  type MultiSelectProps,
} from '@terracelab/trellis-contracts';
import { useId, useMemo, useRef, useState } from 'react';
import { Select as S } from '../_headless/index.js';
import { cx } from '../_internal/cx.js';
import { useFieldControl } from '../_internal/field.js';
import { OptionMark } from '../_internal/option-mark.js';
import { CommitEnd, CommitStart, isAutoChange } from '../_internal/select-change.js';
import { Sheet, useSheetMode } from '../_internal/sheet.js';
import { Button } from '../Button/Button.js';
import { Icon } from '../Icon/Icon.js';
import { useLocale, useMessages } from '../_internal/locale.js';

const EMPTY: readonly string[] = [];

export function MultiSelect({
  options,
  value,
  defaultValue,
  onChange,
  placeholder: placeholderProp,
  size = 'md',
  disabled,
  invalid,
  required,
  name,
  width = 'full',
  label,
  id,
  testID,
  className,
}: MultiSelectProps & { className?: string }) {
  const t = useMessages();
  const locale = useLocale();
  const placeholder = placeholderProp ?? t('multiSelect.placeholder');
  const field = useFieldControl({ id, invalid, required, disabled });
  const sheet = useSheetMode();
  const valueId = useId();
  const [inner, setInner] = useState<readonly string[]>(defaultValue ?? EMPTY);
  const current = value === undefined ? inner : value;
  const [open, setOpen] = useState(false);
  const committing = useRef(false);
  // 선택지 순서로 돌려준다(누른 순서와 상관없이 같은 값이 같은 배열)
  const commit = (next: readonly string[]) => {
    const ordered = options.map((o) => o.value).filter((v) => next.includes(v));
    if (value === undefined) setInner(ordered);
    onChange?.(ordered);
  };
  // options에 없는 값은 고르지 않은 것처럼 보인다. value는 앱의 것이라 바꾸지 않는다(D-171).
  // 모두 있으면 같은 배열을 그대로 넘긴다(Base UI가 값이 바뀐 것으로 보지 않게)
  const shown = useMemo(() => {
    const known = new Set(options.map((o) => o.value));
    return current.every((v) => known.has(v)) ? current : current.filter((v) => known.has(v));
  }, [current, options]);
  const summary = multiSelectSummary(options, current, placeholder, locale);
  const empty = shown.length === 0;
  // 닫힌 칸의 앞 표시 = 요약 글자에 이름이 보이는 첫 선택지의 표시
  const first = options.find((o) => current.includes(o.value));
  const trigger = {
    className: cx('tl-select', 'tl-multi-select', 'tl-focusable', className),
    id: field.id,
    'data-testid': testID,
    'data-size': size,
    'data-width': width,
    'data-state': field.invalid ? 'error' : undefined,
    'aria-invalid': field.invalid || undefined,
    'aria-describedby': field.describedBy,
    'aria-label': field.labelId ? undefined : label,
    'aria-labelledby': field.labelId,
  };

  if (sheet) {
    const title = field.labelText ?? label ?? placeholder;
    return (
      <>
        <button
          {...trigger}
          type="button"
          disabled={field.disabled}
          data-disabled={field.disabled || undefined}
          data-popup-open={open || undefined}
          // 버튼은 aria-label이 내용을 덮는다. 이름 + 지금 값을 함께 읽게 한다(WCAG 2.5.3)
          aria-label={field.labelId ? undefined : label && `${label} ${summary}`}
          aria-labelledby={field.labelId ? `${field.labelId} ${valueId}` : undefined}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <OptionMark leading={first?.leading} />
          <span id={valueId} className="tl-select__value" data-placeholder={empty ? '' : undefined}>
            {summary}
          </span>
          <span className="tl-select__chevron" aria-hidden="true">
            <Icon name="chevron-down" />
          </span>
        </button>
        {name && shown.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
        <Sheet
          open={open}
          onOpenChange={setOpen}
          title={title}
          footer={
            <>
              <Button variant="secondary" disabled={empty} onPress={() => commit(EMPTY)}>
                {t('multiSelect.clear')}
              </Button>
              <Button variant="primary" onPress={() => setOpen(false)}>
                {t('common.done')}
              </Button>
            </>
          }
        >
          {options.length === 0 ? (
            <p className="tl-select__empty" role="status">
              {t('select.empty')}
            </p>
          ) : (
            <div className="tl-sheet-options" role="group" aria-label={title}>
              {options.map((o) => {
                const checked = current.includes(o.value);
                return (
                  <button
                    key={o.value}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    disabled={o.disabled}
                    className="tl-sheet-option tl-focusable"
                    onClick={() =>
                      commit(checked ? current.filter((v) => v !== o.value) : [...current, o.value])
                    }
                  >
                    <span className="tl-multi-select__box" data-checked={checked || undefined}>
                      {checked && <Icon name="check" />}
                    </span>
                    <OptionMark leading={o.leading} />
                    <span className="tl-sheet-option__label">{o.label}</span>
                    {o.note && <span className="tl-select__note">{o.note}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </Sheet>
      </>
    );
  }

  const items = options.map((o) => ({ value: o.value, label: o.label }));
  return (
    <S.Root
      multiple
      items={items}
      value={shown as string[]}
      onValueChange={(v, details) => {
        // 목록이 바뀌어 Base UI가 걸러 낸 배열은 넘기지 않는다(D-171)
        if (isAutoChange(details, committing)) return;
        commit((v as string[] | null) ?? EMPTY);
      }}
      open={open}
      onOpenChange={setOpen}
      disabled={field.disabled}
      required={field.required}
      name={name}
    >
      {/* 커밋 동안 Base UI가 스스로 고친 값을 가린다(D-171). 앞 · 끝 자식이라 S.Root 안쪽 layout effect를 감싼다 */}
      <CommitStart flag={committing} />
      <S.Trigger {...trigger}>
        <OptionMark leading={first?.leading} />
        <S.Value className="tl-select__value" data-placeholder={empty ? '' : undefined}>
          {() => summary}
        </S.Value>
        <S.Icon className="tl-select__chevron">
          <Icon name="chevron-down" />
        </S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Positioner className="tl-select__positioner" sideOffset={4} alignItemWithTrigger={false}>
          <S.Popup className="tl-select__popup">
            {options.length === 0 && (
              <p className="tl-select__empty" role="status">
                {t('select.empty')}
              </p>
            )}
            <S.List hidden={options.length === 0}>
              {options.map((o) => (
                <S.Item
                  key={o.value}
                  value={o.value}
                  disabled={o.disabled}
                  className="tl-select__item tl-multi-select__item"
                >
                  <span className="tl-multi-select__box">
                    <S.ItemIndicator className="tl-multi-select__check">
                      <Icon name="check" />
                    </S.ItemIndicator>
                  </span>
                  <span className="tl-select__item-label">
                    <OptionMark leading={o.leading} />
                    <S.ItemText className="tl-multi-select__text">{o.label}</S.ItemText>
                  </span>
                  {o.note && <span className="tl-select__note">{o.note}</span>}
                </S.Item>
              ))}
            </S.List>
          </S.Popup>
        </S.Positioner>
      </S.Portal>
      <CommitEnd flag={committing} />
    </S.Root>
  );
}
MultiSelect.displayName = MultiSelectContract.name;
