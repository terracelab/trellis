import { useRef } from 'react';
import { Button } from '../Button/Button.js';
import { downloadQrCode } from './download.js';
import { QrCode } from './QrCode.js';

/** 기본 — 주소를 QR 코드로 그린다. 다크 테마에서도 밝은 바탕에 어두운 칸이다 */
export function Basic() {
  return <QrCode value="https://example.com/s/winter-sale" label="겨울 세일 링크 QR 코드" />;
}

/** 크기 — 한 변 길이를 숫자로 준다. 목록 행에는 작게, 인쇄 미리보기에는 크게 */
export function Sizes() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-16)', alignItems: 'flex-end' }}>
      <QrCode size={96} value="https://example.com/s/winter-sale" label="겨울 세일 링크 QR 코드" />
      <QrCode size={128} value="https://example.com/s/winter-sale" label="겨울 세일 링크 QR 코드" />
      <QrCode size={200} value="https://example.com/s/winter-sale" label="겨울 세일 링크 QR 코드" />
    </div>
  );
}

/** 오류 복원 수준 — 높을수록 가려지거나 더러워져도 읽히고 칸이 촘촘해진다. 화면에는 M, 인쇄물 · 스티커에는 Q나 H */
export function Levels() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-16)', flexWrap: 'wrap' }}>
      {(['L', 'M', 'Q', 'H'] as const).map((level) => (
        <figure key={level} style={{ margin: 0, display: 'grid', gap: 'var(--tl-space-4)' }}>
          <QrCode
            size={128}
            level={level}
            value="https://example.com/s/winter-sale?utm_source=poster"
            label={`겨울 세일 링크 QR 코드(수준 ${level})`}
          />
          <figcaption>수준 {level}</figcaption>
        </figure>
      ))}
    </div>
  );
}

// 앱이 가진 로고(예시). viewBox가 있어야 가운데 자리에 맞게 줄어든다
const APP_MARK = (
  <svg viewBox="0 0 24 24">
    <rect x="2" y="2" width="14" height="14" rx="4" fill="var(--tl-color-brand-default)" />
    <rect x="8" y="8" width="14" height="14" rx="4" fill="var(--tl-color-chart-series-2)" />
  </svg>
);

/** 가운데 표시 — 앱 로고를 가운데에 둔다. 가린 칸은 오류 복원으로 읽으므로 수준이 H로 올라간다 */
export function WithMark() {
  return (
    <QrCode
      size={200}
      value="https://example.com/s/winter-sale"
      label="겨울 세일 링크 QR 코드"
      mark={APP_MARK}
    />
  );
}

/** 색 — 사용자가 고른 색을 그대로 넘긴다. 어두운 칸이 바탕보다 충분히 어두워야 읽힌다 */
export function Colors() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-16)' }}>
      <QrCode
        value="https://example.com/s/winter-sale"
        label="겨울 세일 링크 QR 코드"
        foreground="var(--tl-color-chart-series-1)"
      />
      <QrCode
        value="https://example.com/s/winter-sale"
        label="겨울 세일 링크 QR 코드"
        foreground="var(--tl-paper-fg)"
        background="var(--tl-paper-fill)"
      />
    </div>
  );
}

/** 내려받기 — 화면에 그린 코드를 PNG · SVG 파일로 내려받는다. 색과 가운데 표시가 보이는 그대로 들어간다 */
export function Download() {
  const ref = useRef<SVGSVGElement>(null);
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-12)', justifyItems: 'start' }}>
      <QrCode ref={ref} value="https://example.com/s/winter-sale" label="겨울 세일 링크 QR 코드" />
      <div style={{ display: 'flex', gap: 'var(--tl-space-8)' }}>
        <Button
          icon="download"
          onPress={() => void downloadQrCode(ref.current, { name: '겨울 세일 QR' })}
        >
          PNG 내려받기
        </Button>
        <Button
          variant="ghost"
          onPress={() => void downloadQrCode(ref.current, { name: '겨울 세일 QR', format: 'svg' })}
        >
          SVG 내려받기
        </Button>
      </div>
    </div>
  );
}

/** 만들 수 없는 값 — 값이 비었거나 너무 길면 같은 크기의 자리에 이유를 적는다 */
export function Invalid() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-16)' }}>
      <QrCode value="" label="새 링크 QR 코드" />
      <QrCode value={'가'.repeat(1200)} label="긴 안내문 QR 코드" />
    </div>
  );
}
