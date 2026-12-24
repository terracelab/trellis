'use client';
import { ButtonContract, isExternalHref, type ButtonProps } from '@terracelab/trellis-contracts';
import {
  useContext,
  useId,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '../_internal/cx.js';
import { useLinkClick } from '../_internal/navigate.js';
import { renderIcon, type IconSourceWeb } from '../Icon/Icon.js';
import { Spinner } from '../Spinner/Spinner.js';
import { Tooltip, TooltipTriggerContext } from '../Tooltip/Tooltip.js';
import { useMessages } from '../_internal/locale.js';

export type ButtonWebProps = Omit<ButtonProps, 'children' | 'icon' | 'iconEnd'> &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonProps | 'children'> & {
    /** 앞 아이콘. Trellis 아이콘 이름 또는 앱이 가진 SVG 요소(PR-87) */
    icon?: IconSourceWeb;
    /** 뒤 아이콘. 이름 또는 앱이 가진 SVG 요소 */
    iconEnd?: IconSourceWeb;
    children?: ReactNode;
    className?: string;
    ref?: Ref<HTMLButtonElement>;
  };

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconEnd,
  loading = false,
  disabled = false,
  disabledReason,
  fullWidth = false,
  type = 'button',
  href,
  external,
  onPress,
  children,
  id,
  testID,
  className,
  onClick,
  'aria-describedby': describedBy,
  ...rest
}: ButtonWebProps) {
  const t = useMessages();
  const reasonId = useId();
  const wrapped = useContext(TooltipTriggerContext);
  const inert = disabled || loading;
  // 이유가 있는 비활성은 aria-disabled로 포커스를 남겨 이유를 읽을 수 있게 한다(native disabled는 Tab에서 빠진다)
  const explained = disabled && !loading && Boolean(disabledReason);
  // 버튼 모양 링크(PR-84): 앱 안 주소는 TrellisProvider navigate로, 바깥 주소는 새 탭으로(Link와 같다)
  const outside = href !== undefined && (external ?? isExternalHref(href));
  const target = outside ? '_blank' : undefined;
  const onLinkClick = useLinkClick(href, { target, onPress });
  const newTab = outside && !(disabled || loading);
  const shared = {
    id,
    'data-testid': testID,
    className: cx('tl-button', 'tl-focusable', className),
    'data-variant': variant,
    'data-size': size,
    'data-state': loading ? 'loading' : disabled ? 'disabled' : undefined,
    'data-full': fullWidth || undefined,
    'aria-busy': loading || undefined,
    'aria-describedby':
      [describedBy, explained ? reasonId : undefined].filter(Boolean).join(' ') || undefined,
  };
  const content = (
    <>
      {loading ? <Spinner size={16} label={t('common.processing')} /> : icon && renderIcon(icon)}
      {children != null && (
        <span className="tl-button__label">
          {children}
          {/* 새 탭으로 여는 링크: 이름 끝에 띄어 붙는다(라벨 글자 바로 뒤라야 이름 계산이 띄어쓰기를 지킨다) */}
          {newTab && <span className="tl-sr-only">{` ${t('link.newTab')}`}</span>}
        </span>
      )}
      {iconEnd && !loading && renderIcon(iconEnd)}
      {/* 이름에는 들어가지 않고(hidden) 설명으로만 읽힌다 */}
      {explained && (
        <span id={reasonId} hidden>
          {disabledReason}
        </span>
      )}
    </>
  );
  const button =
    href !== undefined ? (
      // 누를 수 없는 링크는 주소를 뗀다(Link와 같다). 이유가 있으면 포커스를 남겨 이유를 읽게 한다
      <a
        {...(rest as unknown as AnchorHTMLAttributes<HTMLAnchorElement>)}
        {...shared}
        href={inert ? undefined : href}
        role={inert ? 'link' : undefined}
        aria-disabled={inert || undefined}
        tabIndex={explained ? 0 : undefined}
        {...(newTab ? { target, rel: 'noopener noreferrer' } : {})}
        onClick={(e) => {
          if (inert) {
            e.preventDefault();
            return;
          }
          onClick?.(e as unknown as MouseEvent<HTMLButtonElement>);
          onLinkClick(e);
        }}
      >
        {content}
      </a>
    ) : (
      <button
        {...rest}
        {...shared}
        type={type}
        disabled={disabled && !explained}
        aria-disabled={loading || explained || undefined}
        onClick={(e) => {
          if (inert) {
            // aria-disabled인 submit 단추가 폼을 보내지 않게
            e.preventDefault();
            return;
          }
          onClick?.(e);
          onPress?.();
        }}
      >
        {content}
      </button>
    );
  if (!explained || wrapped) return button;
  return <Tooltip content={disabledReason as string}>{button}</Tooltip>;
}
Button.displayName = ButtonContract.name;
