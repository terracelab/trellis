// 차트 계산 코어: 포인터에서 가까운 행 · 점 찾기(D-162). 툴팁 · 안내선이 쓴다.
import type { BandScale } from './scale.js';
import { isFiniteValue } from './scale.js';
import type { ChartPoint } from './path.js';

/**
 * x 위치에서 가장 가까운 범주 인덱스(밴드 · 점 스케일). 범주가 없거나 위치가 숫자가 아니면 −1.
 * 범위 밖 위치는 첫 · 끝 범주로 붙인다.
 */
export function nearestIndex(position: number, scale: BandScale): number {
  if (scale.count <= 0 || !isFiniteValue(position)) return -1;
  if (scale.count === 1 || scale.step === 0) return 0;
  const i = Math.round((position - scale.center(0)) / scale.step);
  return Math.min(scale.count - 1, Math.max(0, i));
}

/**
 * (x, y)에서 가장 가까운 점의 인덱스(산점도). maxDistance보다 멀면 −1.
 * 거리가 같으면 앞의 점이다. null · 숫자가 아닌 점은 건너뛴다.
 */
export function nearestPoint(
  points: readonly (ChartPoint | null | undefined)[],
  x: number,
  y: number,
  maxDistance = Infinity,
): number {
  if (!isFiniteValue(x) || !isFiniteValue(y)) return -1;
  let best = -1;
  let bestD = maxDistance * maxDistance;
  points.forEach((p, i) => {
    if (!p || !isFiniteValue(p.x) || !isFiniteValue(p.y)) return;
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestD || (best === -1 && d === bestD)) {
      best = i;
      bestD = d;
    }
  });
  return best;
}
