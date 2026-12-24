// 색 값 글자(#RRGGBB) 읽기. ColorField와 앱(저장 전 검사)이 같이 쓴다.
// 표기는 테마 엔진(tokens/theme normalizeHex)과 같다: # + 여섯 자리 대문자.

/**
 * 색 값 글자를 #RRGGBB(대문자)로 읽는다. # 없이 친 값 · 소문자 · 세 자리(F60 → FF6600)를 받는다.
 * 읽을 수 없으면 null. 투명도(여덟 자리)는 받지 않는다
 */
export function parseHexColor(text: string | null | undefined): string | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((text ?? '').trim());
  if (!m) return null;
  const digits = m[1]!;
  const full = digits.length === 3 ? [...digits].map((d) => d + d).join('') : digits;
  return `#${full.toUpperCase()}`;
}

/** 여섯 자리를 다 친 색 값인지. 세 자리는 치는 중일 수 있어 false */
export function isFullHexColor(text: string | null | undefined): boolean {
  return /^#?[0-9a-f]{6}$/i.test((text ?? '').trim());
}
