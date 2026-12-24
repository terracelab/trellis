// woff2-cmap.mjs 의 타입 선언(테스트용)
export declare function woff2Table(buf: Buffer, tag: string): Buffer | null;
export declare function cmapCodepoints(cmap: Buffer): Set<number>;
export declare function woff2Codepoints(buf: Buffer): Set<number>;
export declare function parseUnicodeRange(text: string): [number, number][];
export declare function formatUnicodeRange(codepoints: Iterable<number>): string;
export declare function rangeCodepoints(text: string): Set<number>;
