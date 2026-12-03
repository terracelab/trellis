// 막대 경로(D-162). 끝(값 쪽) 두 모서리만 둥글린다. 0선 쪽은 각지다.

/**
 * 막대 끝 둥글림 4. 경로 좌표라 CSS 변수(`--tl-radius-*`)를 쓸 수 없고
 * primitive 값을 읽는 것은 lint가 막는다(semantic 토큰만). 차트 막대용 semantic 토큰이 생기면 그 값으로 바꾼다
 */
export const BAR_RADIUS = 4;
/** 막대 두께 상한(옛 maxBarSize) */
export const MAX_BAR = 32;

export type BarEnd = 'top' | 'bottom' | 'right' | 'left' | 'none';

const f = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return r === 0 ? '0' : String(r);
};

/**
 * (x, y, w, h) 사각형 막대. end 쪽 두 모서리를 둥글린다(쌓은 막대의 안쪽 조각은 'none').
 * 높이 · 폭이 0이면 빈 문자열(그리지 않는다).
 */
export function barPath(
  x: number,
  y: number,
  w: number,
  h: number,
  end: BarEnd,
  radius = BAR_RADIUS,
): string {
  if (!(w > 0) || !(h > 0)) return '';
  const vertical = end === 'top' || end === 'bottom';
  const r =
    end === 'none' ? 0 : Math.max(0, Math.min(radius, vertical ? w / 2 : h / 2, vertical ? h : w));
  const X = f(x);
  const Y = f(y);
  const R = f(x + w);
  const B = f(y + h);
  if (r === 0) return `M${X},${Y}H${R}V${B}H${X}Z`;
  const a = `A${f(r)},${f(r)} 0 0 1`;
  switch (end) {
    case 'top':
      return `M${X},${B}V${f(y + r)}${a} ${f(x + r)},${Y}H${f(x + w - r)}${a} ${R},${f(y + r)}V${B}Z`;
    case 'bottom':
      return `M${X},${Y}H${R}V${f(y + h - r)}${a} ${f(x + w - r)},${B}H${f(x + r)}${a} ${X},${f(y + h - r)}Z`;
    case 'right':
      return `M${X},${Y}H${f(x + w - r)}${a} ${R},${f(y + r)}V${f(y + h - r)}${a} ${f(x + w - r)},${B}H${X}Z`;
    default:
      return `M${R},${Y}V${B}H${f(x + r)}${a} ${X},${f(y + h - r)}V${f(y + r)}${a} ${f(x + r)},${Y}Z`;
  }
}
