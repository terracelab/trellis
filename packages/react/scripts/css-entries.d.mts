// css-entries.mjs의 타입 선언. 시험이 생성기를 직접 불러 쓰기 위해 둔다.

/** 진입점 폴더 이름(src/css · dist/css) */
export const ENTRY_DIR: string;
/** 진입점마다 늘 싣는 공통 CSS */
export const BASE_CSS: readonly string[];

/** 컴포넌트 CSS 파일(src 기준 경로, styles.css 순서) */
export function componentCssFiles(src: string): string[];
/** 컴포넌트 이름(폴더 이름) */
export function componentNames(src: string): string[];
/** 컴포넌트 모듈에서 닿는 모듈 전부(절대 경로) */
export function reachableModules(src: string, name: string): string[];
/** 모듈들이 쓰는 `tl-*` 클래스 */
export function classesUsed(modules: readonly string[]): Set<string>;
/** CSS 글에서 선택자마다 `tl-*` 클래스 묶음 */
export function selectorClasses(css: string): Set<string>[];
/** 컴포넌트마다 필요한 CSS 파일. files는 styles.css 순서 */
export function cssEntries(src: string): { files: string[]; components: Record<string, string[]> };
/** 패키지가 내보내는 이름 → 그 이름이 사는 컴포넌트 */
export function exportOwners(src: string): Record<string, string>;
/** 진입점 파일 글 */
export function entryCss(name: string, list: readonly string[]): string;
