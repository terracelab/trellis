'use client';
import {
  encodeQr,
  QR_CODE_SIZE,
  QR_QUIET_ZONE,
  QrCodeContract,
  qrMarkHole,
  qrPath,
  type QrCodeProps,
} from '@terracelab/trellis-contracts';
import { useMemo, type ReactElement, type Ref } from 'react';
import { cx } from '../_internal/cx.js';
import { useMessages } from '../_internal/locale.js';
import { Icon } from '../Icon/Icon.js';

export type QrCodeWebProps = Omit<QrCodeProps, 'mark'> & {
  /** 가운데 표시(앱 로고 SVG 요소). viewBox가 있어야 자리에 맞게 줄어든다 */
  mark?: ReactElement;
  className?: string;
  /** 그린 svg. `downloadQrCode`에 넘긴다 */
  ref?: Ref<SVGSVGElement>;
};

export function QrCode({
  value,
  label,
  size = QR_CODE_SIZE,
  level,
  foreground,
  background,
  quietZone = QR_QUIET_ZONE,
  mark,
  id,
  testID,
  className,
  ref,
}: QrCodeWebProps) {
  const t = useMessages();
  // 가운데를 가리면 오류 복원으로 읽어야 하므로 수준을 올린다
  const wanted = level ?? (mark ? 'H' : 'M');
  const qr = useMemo(() => {
    if (!value) return null;
    try {
      return encodeQr(value, { level: wanted });
    } catch {
      // 버전 40에도 들어가지 않는 길이
      return null;
    }
  }, [value, wanted]);

  if (!qr) {
    const message = t(value ? 'qrCode.tooLong' : 'qrCode.empty');
    return (
      <span
        className={cx('tl-qr-code', className)}
        data-state="error"
        role="img"
        aria-label={`${label}. ${message}`}
        id={id}
        data-testid={testID}
        style={{ ['--tl-qr-code-size' as string]: `${size}px` }}
      >
        <Icon name="qr-code" size={24} />
        <span className="tl-qr-code__message">{message}</span>
      </span>
    );
  }

  const quiet = Math.max(0, Math.round(quietZone));
  const side = qr.size + quiet * 2;
  const hole = mark ? qrMarkHole(qr.size) : undefined;
  return (
    <svg
      ref={ref}
      className={cx('tl-qr-code', className)}
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox={`0 0 ${side} ${side}`}
      shapeRendering="crispEdges"
      data-version={qr.version}
      data-level={qr.level}
      id={id}
      data-testid={testID}
    >
      <rect width={side} height={side} fill={background ?? 'var(--tl-paper-bg)'} />
      <path d={qrPath(qr, quiet, hole)} fill={foreground ?? 'var(--tl-paper-fg)'} />
      {hole && (
        // 비운 자리 안쪽에 반 칸 여백을 두고 그린다. 앱의 svg는 이 상자를 채운다
        <svg
          className="tl-qr-code__mark"
          x={hole.x + quiet + 0.5}
          y={hole.y + quiet + 0.5}
          width={hole.size - 1}
          height={hole.size - 1}
          shapeRendering="geometricPrecision"
        >
          {mark}
        </svg>
      )}
    </svg>
  );
}
QrCode.displayName = QrCodeContract.name;
