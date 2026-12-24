// css.mjs 의 타입 선언(테스트용)
export declare function fontsCss(bundle: {
  native: { primitive: { path: string[]; $value: unknown }[] };
}): string;
export declare function fontsSubsetCss(
  bundle: { native: { primitive: { path: string[]; $value: unknown }[] } },
  faces: { file: string; unicodeRange: string }[],
): string;
