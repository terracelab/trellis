// 화면에 그린 QrCode를 파일로 내려받는다. 보이는 그대로(색 · 가운데 표시 포함) SVG 글자로 굳힌 뒤 내려받는다.
// 외부 요청 없이 브라우저 안에서만 만든다(설치형 · 오프라인에서도 같다).
import { downloadFile } from '../_internal/download.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_MIME = 'image/svg+xml';
/** 굳히는 색 속성. CSS 변수 · currentColor가 파일 안에서는 풀리지 않는다 */
const PAINT = ['fill', 'stroke', 'color', 'stop-color'] as const;

export interface QrDownloadOptions {
  /** 파일 이름(확장자 없이). 파일 이름에 쓸 수 없는 글자는 뺀다 */
  name: string;
  /** 기본 png */
  format?: 'png' | 'svg';
  /** 한 변 픽셀 수. 기본 1024(인쇄물에는 더 크게) */
  pixels?: number;
}

/**
 * 그린 QrCode(svg)를 혼자 설 수 있는 SVG 글자로 만든다.
 * 토큰 색(CSS 변수)과 currentColor를 계산된 값으로 바꾸고, 크기를 pixels로 맞춘다
 */
export function serializeQrCode(svg: SVGSVGElement, pixels = 1024): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const from = [svg, ...svg.querySelectorAll<SVGElement>('*')];
  const to = [clone, ...clone.querySelectorAll<SVGElement>('*')];
  from.forEach((el, i) => {
    const target = to[i]!;
    const style = getComputedStyle(el);
    for (const prop of PAINT) {
      const value = style.getPropertyValue(prop);
      if (value) target.setAttribute(prop, value);
    }
    for (const name of ['class', 'id', 'data-testid', 'style']) target.removeAttribute(name);
  });
  const label = svg.getAttribute('aria-label');
  clone.setAttribute('xmlns', SVG_NS);
  clone.setAttribute('width', String(pixels));
  clone.setAttribute('height', String(pixels));
  clone.removeAttribute('role');
  clone.removeAttribute('aria-label');
  if (label) {
    const title = svg.ownerDocument.createElementNS(SVG_NS, 'title');
    title.textContent = label;
    clone.insertBefore(title, clone.firstChild);
  }
  return new XMLSerializer().serializeToString(clone);
}

function fileName(name: string, format: string): string {
  return `${name.replace(/[\\/:*?"<>|]+/g, '').trim() || 'qr-code'}.${format}`;
}

/**
 * 화면에 그린 QrCode를 PNG 또는 SVG 파일로 내려받는다. 서버 렌더 · svg가 없으면 아무것도 하지 않는다.
 *
 * ```tsx
 * const ref = useRef<SVGSVGElement>(null);
 * <QrCode ref={ref} value={url} label="겨울 세일 링크 QR 코드" />
 * <Button onPress={() => void downloadQrCode(ref.current, { name: '겨울 세일 QR' })}>PNG 내려받기</Button>
 * ```
 */
export async function downloadQrCode(
  svg: SVGSVGElement | null,
  { name, format = 'png', pixels = 1024 }: QrDownloadOptions,
): Promise<void> {
  if (!svg || typeof document === 'undefined') return;
  const side = Math.max(1, Math.round(pixels));
  const text = serializeQrCode(svg, side);
  if (format === 'svg') {
    downloadFile(fileName(name, 'svg'), text, SVG_MIME);
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: SVG_MIME }));
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('QrCode: the image could not be drawn'));
      image.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = side;
    canvas.height = side;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('QrCode: canvas 2d context is unavailable');
    // 칸 가장자리가 번지지 않게
    context.imageSmoothingEnabled = false;
    context.drawImage(image, 0, 0, side, side);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('QrCode: the PNG could not be made');
    downloadFile(fileName(name, 'png'), blob, 'image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}
