'use client';
import { IconContract, type IconNameProps, type IconSvgProps } from '@terracelab/trellis-contracts';
import { uiIcons, type IconName } from '@terracelab/trellis-icons';
import { createElement, type CSSProperties, type ReactElement } from 'react';
import { cx } from '../_internal/cx.js';

/** 아이콘 자리 값(웹): Trellis 아이콘 이름 또는 앱이 가진 SVG 요소(PR-87) */
export type IconSourceWeb = IconName | ReactElement;

export type IconWebProps = (
  | IconNameProps
  | (Omit<IconSvgProps, 'svg'> & {
      /** 앱이 가진 SVG 요소. viewBox가 있어야 칸에 맞게 줄어든다 */
      svg: ReactElement;
    })
) & { className?: string; style?: CSSProperties };

export function Icon({ name, svg, size = 16, label, id, testID, className, style }: IconWebProps) {
  const a11y = label
    ? ({ role: 'img', 'aria-label': label } as const)
    : ({ 'aria-hidden': true } as const);
  // 앱이 가진 SVG(PR-87): 같은 크기 칸(16 · 20 · 24)에 넣는다. 그림은 CSS가 칸에 맞춘다
  if (svg !== undefined) {
    return (
      <span
        className={cx('tl-icon', className)}
        data-size={size}
        data-custom=""
        id={id}
        data-testid={testID}
        style={style}
        {...a11y}
      >
        {svg}
      </span>
    );
  }
  const node = uiIcons[name];
  return (
    <svg
      className={cx('tl-icon', className)}
      width={size}
      height={size}
      data-size={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      id={id}
      data-testid={testID}
      style={style}
      {...a11y}
    >
      {node.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}
Icon.displayName = IconContract.name;

/** 아이콘 자리 값(이름 또는 앱 SVG)을 같은 칸에 그린다. Button · IconButton이 쓴다 */
export function renderIcon(
  source: IconSourceWeb,
  props: { size?: 16 | 20 | 24; className?: string } = {},
) {
  return typeof source === 'string' ? (
    <Icon name={source} {...props} />
  ) : (
    <Icon svg={source} {...props} />
  );
}
