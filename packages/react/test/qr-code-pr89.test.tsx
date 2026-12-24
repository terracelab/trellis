// QrCode(PR-89, 단축 링크 콘솔 보강 요청): 그리기 · 수준 · 가운데 표시 · 만들 수 없는 값 · SVG로 굳히기
import { encodeQr, QR_QUIET_ZONE, qrMarkHole, qrPath } from '@terracelab/trellis-contracts';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadQrCode, QrCode, serializeQrCode, TrellisProvider } from '../src/core/index.js';

const LINK = 'https://example.com/s/winter-sale';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('QrCode', () => {
  it('값을 행렬로 만들어 svg 하나로 그린다. 이름은 label이고 색은 paper 토큰이다', () => {
    render(<QrCode value={LINK} label="겨울 세일 링크 QR 코드" />);
    const svg = screen.getByRole('img', { name: '겨울 세일 링크 QR 코드' });
    const qr = encodeQr(LINK, { level: 'M' });
    const side = qr.size + QR_QUIET_ZONE * 2;
    expect(svg.tagName).toBe('svg');
    expect(svg).toHaveClass('tl-qr-code');
    expect(svg).toHaveAttribute('viewBox', `0 0 ${side} ${side}`);
    expect(svg).toHaveAttribute('width', '160');
    expect(svg).toHaveAttribute('data-level', 'M');
    expect(svg).toHaveAttribute('data-version', String(qr.version));
    expect(svg.querySelector('rect')).toHaveAttribute('fill', 'var(--tl-paper-bg)');
    const path = svg.querySelector('path');
    expect(path).toHaveAttribute('fill', 'var(--tl-paper-fg)');
    expect(path).toHaveAttribute('d', qrPath(qr));
  });

  it('size · level · quietZone · 색을 받는다', () => {
    render(
      <QrCode
        value={LINK}
        label="QR"
        size={96}
        level="Q"
        quietZone={2}
        foreground="rgb(10, 20, 30)"
        background="rgb(250, 250, 250)"
      />,
    );
    const svg = screen.getByRole('img', { name: 'QR' });
    const qr = encodeQr(LINK, { level: 'Q' });
    expect(svg).toHaveAttribute('width', '96');
    expect(svg).toHaveAttribute('data-level', 'Q');
    expect(svg).toHaveAttribute('viewBox', `0 0 ${qr.size + 4} ${qr.size + 4}`);
    expect(svg.querySelector('path')).toHaveAttribute('fill', 'rgb(10, 20, 30)');
    expect(svg.querySelector('rect')).toHaveAttribute('fill', 'rgb(250, 250, 250)');
  });

  it('mark가 있으면 수준이 H로 올라가고 가운데 칸을 비워 그 안에 그린다', () => {
    render(
      <QrCode
        value={LINK}
        label="QR"
        mark={
          <svg viewBox="0 0 24 24" data-testid="logo">
            <circle cx="12" cy="12" r="10" />
          </svg>
        }
      />,
    );
    const svg = screen.getByRole('img', { name: 'QR' });
    const qr = encodeQr(LINK, { level: 'H' });
    const hole = qrMarkHole(qr.size);
    expect(svg).toHaveAttribute('data-level', 'H');
    expect(svg.querySelector('path')).toHaveAttribute('d', qrPath(qr, QR_QUIET_ZONE, hole));
    const box = svg.querySelector('.tl-qr-code__mark');
    expect(box).toHaveAttribute('x', String(hole.x + QR_QUIET_ZONE + 0.5));
    expect(box).toHaveAttribute('width', String(hole.size - 1));
    expect(box?.querySelector('[data-testid="logo"]')).not.toBeNull();
  });

  it('level을 주면 mark가 있어도 그 수준을 쓴다', () => {
    render(<QrCode value={LINK} label="QR" level="Q" mark={<svg viewBox="0 0 1 1" />} />);
    expect(screen.getByRole('img', { name: 'QR' })).toHaveAttribute('data-level', 'Q');
  });

  it('값이 비었거나 너무 길면 같은 자리에 이유를 적는다', () => {
    const { unmount } = render(<QrCode value="" label="새 링크 QR 코드" size={120} />);
    const empty = screen.getByRole('img', {
      name: '새 링크 QR 코드. QR 코드로 만들 값이 없습니다',
    });
    expect(empty).toHaveAttribute('data-state', 'error');
    expect(empty).toHaveTextContent('QR 코드로 만들 값이 없습니다');
    expect(empty.style.getPropertyValue('--tl-qr-code-size')).toBe('120px');
    unmount();
    render(<QrCode value={'가'.repeat(1200)} label="안내문 QR 코드" />);
    expect(
      screen.getByRole('img', {
        name: '안내문 QR 코드. 값이 너무 길어 QR 코드로 만들 수 없습니다',
      }),
    ).toHaveAttribute('data-state', 'error');
  });

  it('영어 화면의 이유 문구', () => {
    render(
      <TrellisProvider locale="en">
        <QrCode value="" label="QR code" />
      </TrellisProvider>,
    );
    expect(
      screen.getByRole('img', { name: 'QR code. There is no value to make a QR code from' }),
    ).toBeVisible();
  });
});

describe('serializeQrCode · downloadQrCode', () => {
  it('혼자 설 수 있는 SVG 글자로 굳힌다: xmlns · 크기 · title, class와 역할은 뺀다', () => {
    render(<QrCode value={LINK} label="겨울 세일 링크 QR 코드" testID="qr" />);
    const svg = screen.getByTestId('qr') as unknown as SVGSVGElement;
    const text = serializeQrCode(svg, 512);
    expect(text).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(text).toContain('width="512"');
    expect(text).toContain('height="512"');
    expect(text).toContain('<title>겨울 세일 링크 QR 코드</title>');
    expect(text).not.toContain('class=');
    expect(text).not.toContain('role=');
    expect(text).not.toContain('data-testid');
    expect(text).toContain(`d="${qrPath(encodeQr(LINK))}"`);
    // 화면의 svg는 그대로다
    expect(svg).toHaveAttribute('width', '160');
    expect(svg).toHaveClass('tl-qr-code');
  });

  it('계산된 색으로 굳힌다(토큰 변수 · currentColor가 파일 안에서는 풀리지 않는다)', () => {
    render(<QrCode value={LINK} label="QR" testID="qr" />);
    const svg = screen.getByTestId('qr') as unknown as SVGSVGElement;
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el: Element) => {
      const style = real(el);
      return new Proxy(style, {
        get(target, key) {
          if (key === 'getPropertyValue')
            return (prop: string) =>
              prop === 'fill' && el.tagName === 'path'
                ? 'rgb(17, 24, 39)'
                : prop === 'fill' && el.tagName === 'rect'
                  ? 'rgb(255, 255, 255)'
                  : '';
          return Reflect.get(target, key) as unknown;
        },
      });
    });
    const text = serializeQrCode(svg);
    expect(text).toContain('fill="rgb(17, 24, 39)"');
    expect(text).toContain('fill="rgb(255, 255, 255)"');
    expect(text).not.toContain('var(--tl-paper');
  });

  it('SVG 내려받기: 이름에서 파일에 쓸 수 없는 글자를 빼고 .svg를 붙인다', async () => {
    render(<QrCode value={LINK} label="QR" testID="qr" />);
    const svg = screen.getByTestId('qr') as unknown as SVGSVGElement;
    const created: Blob[] = [];
    Object.defineProperty(URL, 'createObjectURL', {
      value: (blob: Blob) => {
        created.push(blob);
        return 'blob:qr';
      },
      configurable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', { value: () => {}, configurable: true });
    const names: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      names.push(this.download);
    });
    await downloadQrCode(svg, { name: '겨울 세일: QR/1', format: 'svg' });
    expect(click).toHaveBeenCalledTimes(1);
    expect(names).toEqual(['겨울 세일 QR1.svg']);
    expect(created[0]?.type).toBe('image/svg+xml');
    await expect(downloadQrCode(null, { name: 'x' })).resolves.toBeUndefined();
  });
});
