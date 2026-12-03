// 차트 틀 계산(D-162): 그림 영역 상자, 글자 폭 어림, x 라벨 솎기. 좌표는 SVG 사용자 단위(= CSS 픽셀)다.
import { thinLabels } from '@terracelab/trellis-contracts';

export interface Margin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** 그림 영역(축 · 여백을 뺀 곳) */
export interface PlotBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export function plotBox(width: number, height: number, m: Margin): PlotBox {
  const left = m.left;
  const top = m.top;
  const right = Math.max(left, width - m.right);
  const bottom = Math.max(top, height - m.bottom);
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}

/** caption(12) 글자 폭 어림: 한글 · 한자 12, 그 외 7. axisWidth와 같은 기준이다 */
export function textWidth(text: string): number {
  let w = 0;
  for (const ch of text) w += /[ᄀ-ᇿ㄰-㆏가-힯㐀-鿿]/.test(ch) ? 12 : 7;
  return w;
}

/** x 라벨 사이 최소 간격(옛 minTickGap 16 · 24의 가운데) */
export const X_LABEL_GAP = 16;

/** 겹치지 않게 남길 x 라벨 인덱스. 첫 · 끝 라벨은 남긴다 */
export function visibleXLabels(
  labels: readonly { position: number; text: string }[],
  gap = X_LABEL_GAP,
): number[] {
  return thinLabels(
    labels.map((l) => ({ position: l.position, size: textWidth(l.text) })),
    { gap },
  );
}
