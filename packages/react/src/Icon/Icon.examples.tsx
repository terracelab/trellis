import { Icon } from './Icon.js';

/** 크기 — 16 · 20 · 24. 색은 글자 색을 따른다 */
export function Sizes() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-16)', alignItems: 'center' }}>
      <Icon name="receipt" size={16} />
      <Icon name="receipt" size={20} />
      <Icon name="receipt" size={24} label="세금계산서" />
    </div>
  );
}

// 앱이 가진 글리프(예시). currentColor로 그려 글자 색을 따른다
const DEEP_LINK_GLYPH = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="8" y="3" width="11" height="18" rx="2" />
    <path d="M2 12h10" />
    <path d="m9 9 3 3-3 3" />
  </svg>
);

// 앱이 가진 로고(예시). 제 색을 가진 그림은 색이 그대로 나온다
const APP_MARK = (
  <svg viewBox="0 0 24 24">
    <rect x="2" y="2" width="14" height="14" rx="4" fill="var(--tl-color-brand-default)" />
    <rect x="8" y="8" width="14" height="14" rx="4" fill="var(--tl-color-chart-series-2)" />
  </svg>
);

/** 앱이 가진 SVG — Trellis 아이콘에 없는 로고 · 제품 글리프는 svg로 넣는다. 같은 칸(16 · 20 · 24)에 맞춰진다 */
export function AppSvg() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-16)', alignItems: 'center' }}>
      <Icon svg={DEEP_LINK_GLYPH} size={16} />
      <Icon svg={DEEP_LINK_GLYPH} size={20} />
      <Icon svg={DEEP_LINK_GLYPH} size={24} label="앱으로 여는 링크" />
      <Icon svg={APP_MARK} size={24} label="서비스 로고" />
    </div>
  );
}
