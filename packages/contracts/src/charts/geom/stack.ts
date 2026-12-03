// 차트 계산 코어: 쌓기(D-162). 행마다 양수는 0에서 위로, 음수는 0에서 아래로 쌓는다.
// 계열 순서는 입력 순서다(첫 계열이 0에 붙는다). 숫자가 아닌 값은 쌓지 않고 칸을 비운다.
import { isFiniteValue } from './scale.js';

/** [아래, 위] 값 구간. 그리지 않을 칸은 null */
export type StackSegment = readonly [number, number] | null;

export interface StackResult {
  /** segments[계열][행] */
  segments: StackSegment[][];
  /** 행마다 숫자 값의 합(양수 + 음수). 툴팁 합계 줄 */
  totals: number[];
  /** 행마다 숫자 값이 하나라도 있는가(합계 줄을 보일지) */
  filled: boolean[];
  /** 모든 칸을 덮는 값 범위. 0을 포함한다 */
  extent: [number, number];
}

/**
 * 행(레코드) 배열과 계열 키로 쌓는다.
 * 값 0은 높이 0 구간([a, a])으로 남긴다(그리는 쪽이 건너뛴다). null · NaN은 null 구간이다.
 */
export function stackSeries(rows: readonly object[], keys: readonly string[]): StackResult {
  const segments: StackSegment[][] = keys.map(() => []);
  const totals: number[] = [];
  const filled: boolean[] = [];
  let lo = 0;
  let hi = 0;
  for (const row of rows) {
    const r = row as Record<string, unknown>;
    let up = 0;
    let down = 0;
    let total = 0;
    let any = false;
    keys.forEach((k, s) => {
      const v = r[k];
      if (!isFiniteValue(v)) {
        segments[s]!.push(null);
        return;
      }
      any = true;
      total += v;
      if (v >= 0) {
        segments[s]!.push([up, up + v]);
        up += v;
      } else {
        segments[s]!.push([down + v, down]);
        down += v;
      }
    });
    totals.push(total);
    filled.push(any);
    if (up > hi) hi = up;
    if (down < lo) lo = down;
  }
  return { segments, totals, filled, extent: [lo, hi] };
}
