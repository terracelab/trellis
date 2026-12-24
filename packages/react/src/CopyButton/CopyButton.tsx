'use client';
import {
  COPY_FEEDBACK_MS,
  CopyButtonContract,
  type CopyButtonProps,
} from '@terracelab/trellis-contracts';
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type Ref } from 'react';
import { writeClipboard } from '../_internal/clipboard.js';
import { cx } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';
import { Button } from '../Button/Button.js';
import { IconButton } from '../IconButton/IconButton.js';
import { ControlledTooltip } from '../Tooltip/Tooltip.js';

export type CopyButtonWebProps = CopyButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CopyButtonProps | 'children'> & {
    className?: string;
    ref?: Ref<HTMLButtonElement>;
  };

export function CopyButton({
  value,
  label,
  showLabel = false,
  variant = 'ghost',
  size = 'md',
  disabled = false,
  onCopy,
  onError,
  id,
  testID,
  className,
  ...rest
}: CopyButtonWebProps) {
  const t = useMessages();
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);
  // 가리킴 · 포커스로 열린 툴팁(아이콘만일 때 이름을 보인다)
  const [pointed, setPointed] = useState(false);
  // 결과가 지나간 뒤 닫히는 동안에도 같은 글자를 둔다(닫히면서 이름으로 바뀌어 깜빡이지 않게)
  const [lastMessage, setLastMessage] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const name = t('common.copy', { label });
  const message =
    result === 'copied' ? t('common.copied') : result === 'failed' ? t('common.copyFailed') : '';

  const copy = async () => {
    let failure: unknown;
    let ok = true;
    try {
      await writeClipboard(value);
    } catch (e) {
      ok = false;
      failure = e;
    }
    if (alive.current) {
      setResult(ok ? 'copied' : 'failed');
      setLastMessage(t(ok ? 'common.copied' : 'common.copyFailed'));
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setResult(null), COPY_FEEDBACK_MS);
    }
    if (ok) onCopy?.(value);
    else onError?.(failure);
  };

  const shared = {
    ...rest,
    id,
    testID,
    className: cx('tl-copy-button', className),
    variant,
    size,
    disabled,
    'data-copied': result === 'copied' || undefined,
    onPress: () => void copy(),
  };
  // 복사했으면 아이콘이 체크로 바뀐다. 실패는 아이콘을 바꾸지 않고 글자로 알린다
  const icon = result === 'copied' ? 'check' : 'copy';

  return (
    <>
      <ControlledTooltip
        content={message || (pointed && !showLabel ? name : lastMessage || name)}
        // 글자가 보이는 단추는 이름을 툴팁으로 다시 띄우지 않는다. 결과만 띄운다
        open={result !== null || (pointed && !showLabel)}
        onOpenChange={(next) => {
          setPointed(next);
          if (next) setLastMessage('');
        }}
      >
        {showLabel ? (
          <Button {...shared} icon={icon}>
            {name}
          </Button>
        ) : (
          <IconButton {...shared} icon={icon} label={name} />
        )}
      </ControlledTooltip>
      {/* 라이브 영역은 처음부터 있어야 바뀐 글자가 읽힌다 */}
      <span className="tl-sr-only" role="status">
        {message}
      </span>
    </>
  );
}
CopyButton.displayName = CopyButtonContract.name;
