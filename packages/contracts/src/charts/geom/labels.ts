// 차트 계산 코어: 축 라벨 솎기(D-162). 글자 폭은 플랫폼이 재서 넘긴다(웹은 측정, 네이티브 · 서버는 추정).

export interface LabelBox {
  /** 라벨 가운데의 축 방향 좌표. 축 순서대로 넘긴다 */
  position: number;
  /** 축 방향 길이(가로축은 글자 폭, 세로축은 글자 높이) */
  size: number;
}

export interface ThinLabelsOptions {
  /** 이웃 라벨 사이에 둘 최소 간격. 기본 0 */
  gap?: number;
}

const sizeOf = (box: LabelBox) => (Number.isFinite(box.size) ? Math.max(0, box.size) : 0);

function overlaps(a: LabelBox, b: LabelBox, gap: number): boolean {
  return Math.abs(b.position - a.position) < (sizeOf(a) + sizeOf(b)) / 2 + gap;
}

/**
 * 겹치지 않게 남길 라벨의 인덱스(작은 순서).
 *
 * 첫 라벨과 끝 라벨을 먼저 남기고, 그 사이는 같은 간격(k개마다 하나)으로 고른다. k는 겹치지 않는 가장 작은 값이다.
 * 끝 라벨이 k 간격에 걸리지 않으면 끝 라벨을 더하고, 바로 앞 라벨과 겹치면 그 앞 라벨을 뺀다.
 * 첫 라벨과 끝 라벨이 서로 겹치면 첫 라벨 하나만 남긴다.
 */
export function thinLabels(
  labels: readonly LabelBox[],
  { gap = 0 }: ThinLabelsOptions = {},
): number[] {
  const n = labels.length;
  if (n === 0) return [];
  if (n === 1) return [0];
  const g = Number.isFinite(gap) ? Math.max(0, gap) : 0;
  const at = (i: number) => labels[i] as LabelBox;

  for (let k = 1; k < n; k += 1) {
    const kept: number[] = [];
    for (let i = 0; i < n; i += k) kept.push(i);
    const lastKept = kept[kept.length - 1] as number;
    if (lastKept !== n - 1) {
      if (kept.length > 1 && overlaps(at(lastKept), at(n - 1), g)) kept.pop();
      kept.push(n - 1);
    }
    let fits = true;
    for (let j = 1; j < kept.length && fits; j += 1)
      fits = !overlaps(at(kept[j - 1] as number), at(kept[j] as number), g);
    if (fits) return kept;
  }
  return [0];
}
