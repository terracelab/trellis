'use client';
import {
  ColorFieldContract,
  isFullHexColor,
  parseHexColor,
  type ColorFieldProps,
} from '@terracelab/trellis-contracts';
import { DEFAULT_BRAND } from '@terracelab/trellis-tokens/theme';
import {
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { cx } from '../_internal/cx.js';
import { useFieldControl, useFieldMessage } from '../_internal/field.js';
import { useMessages } from '../_internal/locale.js';
import { OwnErrorNote } from '../_internal/own-note.js';
import { Tooltip, TooltipProvider } from '../Tooltip/Tooltip.js';

export type ColorFieldWebProps = ColorFieldProps &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    keyof ColorFieldProps | 'children' | 'type' | 'size'
  > & {
    className?: string;
    ref?: Ref<HTMLInputElement>;
  };

/** 브라우저 색 입력은 빈 값을 받지 않는다. 색이 없을 때 넘기는 자리 값(화면에는 빈 견본이 보인다) */
const BLANK = `#${'0'.repeat(6)}`;

/**
 * 치는 중인 글자. at은 이 글자를 칠 때 기대한 값이다.
 * 값이 그것과 달라지면(바깥에서 바꿈 · 견본을 고름) 치던 글자를 버리고 값을 보인다
 */
interface Draft {
  text: string;
  at: string | null;
  bad: boolean;
}

export function ColorField({
  value,
  defaultValue,
  onChange,
  presets,
  size = 'md',
  disabled,
  readOnly = false,
  invalid,
  required,
  name,
  label,
  id,
  testID,
  className,
  ref,
  placeholder = DEFAULT_BRAND,
  'aria-describedby': ownDescribedBy,
  onBlur,
  onKeyDown,
  ...rest
}: ColorFieldWebProps) {
  const t = useMessages();
  const field = useFieldControl({ id, invalid, required, disabled });
  const [inner, setInner] = useState(() => parseHexColor(defaultValue));
  const current = value !== undefined ? parseHexColor(value) : inner;
  const [draft, setDraft] = useState<Draft | null>(null);
  const typing = draft && draft.at === current ? draft : null;
  const text = typing ? typing.text : (current ?? '');
  const presetsRef = useRef<HTMLSpanElement | null>(null);

  const message = typing?.bad ? t('colorField.invalid', { example: DEFAULT_BRAND }) : null;
  const inField = useFieldMessage(message);
  const noteId = useId();
  const ownNote = message && !inField ? noteId : undefined;
  const isInvalid = field.invalid || Boolean(message);
  const describedBy = [field.describedBy, ownNote, ownDescribedBy].filter(Boolean).join(' ');
  const locked = field.disabled || readOnly;
  const name_ = field.labelText ?? label;

  const emit = (next: string | null) => {
    if (value === undefined) setInner(next);
    if (next !== current) onChange?.(next);
  };

  /** 견본 · 색 고르는 창에서 고른 값. 치던 글자는 버린다 */
  const choose = (next: string | null) => {
    setDraft(null);
    emit(next);
  };

  /** 치던 글자를 읽는다(칸을 떠날 때 · Enter). 읽을 수 없으면 값은 그대로 두고 오류를 보인다 */
  const commitText = () => {
    if (!typing) return;
    const typed = typing.text.trim();
    const parsed = parseHexColor(typed);
    if (typed && !parsed) {
      setDraft({ ...typing, bad: true });
      return;
    }
    choose(parsed);
  };

  const list = (presets ?? [])
    .map((p) => ({ label: p.label, value: parseHexColor(p.value) }))
    .filter((p): p is { label: string; value: string } => p.value !== null);
  const checked = list.findIndex((p) => p.value === current);

  const onPresetKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = list.length - 1;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = index === last ? 0 : index + 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = index === 0 ? last : index - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    if (next < 0) return;
    e.preventDefault();
    choose(list[next]!.value);
    presetsRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  };

  return (
    <>
      <span
        className={cx('tl-color-field', className)}
        data-size={size}
        data-state={isInvalid ? 'error' : field.disabled ? 'disabled' : undefined}
        data-readonly={readOnly || undefined}
      >
        <span className="tl-color-field__box">
          <span className="tl-color-field__swatch" data-empty={current ? undefined : true}>
            <input
              type="color"
              className="tl-color-field__picker"
              aria-label={
                name_ ? t('colorField.pick', { label: name_ }) : t('colorField.pickPlain')
              }
              value={(current ?? BLANK).toLowerCase()}
              disabled={locked}
              onChange={(e) => choose(parseHexColor(e.currentTarget.value))}
            />
            <span
              className="tl-color-field__chip"
              aria-hidden="true"
              style={current ? { background: current } : undefined}
            />
          </span>
          <input
            {...rest}
            ref={ref}
            type="text"
            className="tl-color-field__control"
            id={field.id}
            data-testid={testID}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={text}
            placeholder={placeholder}
            disabled={field.disabled}
            readOnly={readOnly}
            required={field.required}
            aria-invalid={isInvalid || undefined}
            aria-describedby={describedBy || undefined}
            aria-label={field.labelId ? undefined : label}
            onChange={(e) => {
              const typed = e.currentTarget.value.replace(/\s+/g, '');
              // 여섯 자리를 다 쳤거나 비웠으면 바로 값이 된다. 그 밖에는 칸을 떠날 때 읽는다
              const next = isFullHexColor(typed) ? parseHexColor(typed) : typed ? current : null;
              setDraft({ text: typed, at: next, bad: false });
              emit(next);
            }}
            onBlur={(e) => {
              commitText();
              onBlur?.(e);
            }}
            onKeyDown={(e) => {
              onKeyDown?.(e);
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) commitText();
            }}
          />
          {name && <input type="hidden" name={name} value={current ?? ''} />}
        </span>
        {list.length > 0 && !readOnly && (
          <TooltipProvider>
            <span
              ref={presetsRef}
              className="tl-color-field__presets"
              role="radiogroup"
              aria-label={t('colorField.presets')}
              aria-disabled={field.disabled || undefined}
            >
              {list.map((p, i) => (
                <Tooltip key={`${p.value}-${i}`} content={p.label}>
                  <button
                    type="button"
                    role="radio"
                    className="tl-color-field__preset tl-focusable"
                    aria-checked={i === checked}
                    aria-label={p.label}
                    tabIndex={i === Math.max(0, checked) ? 0 : -1}
                    disabled={field.disabled}
                    style={{ background: p.value }}
                    onClick={() => choose(p.value)}
                    onKeyDown={(e) => onPresetKey(e, i)}
                  />
                </Tooltip>
              ))}
            </span>
          </TooltipProvider>
        )}
      </span>
      {ownNote && message && <OwnErrorNote id={ownNote} message={message} />}
    </>
  );
}
ColorField.displayName = ColorFieldContract.name;
