// CopyButton(PR-88, 단축 링크 콘솔 보강 요청): 복사 · 결과 알림 · 실패 · DescriptionList · MaskedValue가 같은 부품을 쓴다
import { COPY_FEEDBACK_MS } from '@terracelab/trellis-contracts';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { writeClipboard } from '../src/_internal/clipboard.js';
import { CopyButton, DescriptionList, MaskedValue, TrellisProvider } from '../src/core/index.js';

const LINK = 'https://example.com/s/winter-sale';

function mockClipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
}

afterEach(() => {
  vi.useRealTimers();
  // jsdom에는 클립보드가 없다. 시험마다 지워 다음 시험이 새로 정하게 한다
  Reflect.deleteProperty(navigator, 'clipboard');
  Reflect.deleteProperty(document, 'execCommand');
});

describe('CopyButton', () => {
  let writeText: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;
  beforeEach(() => {
    writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    mockClipboard(writeText);
  });

  it('아이콘만: 이름은 "{label} 복사"이고 누르면 value를 클립보드에 쓴다', async () => {
    const onCopy = vi.fn();
    render(<CopyButton label="단축 링크" value={LINK} onCopy={onCopy} />);
    const button = screen.getByRole('button', { name: '단축 링크 복사' });
    expect(button).toHaveClass('tl-icon-button', 'tl-copy-button');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('복사했습니다'));
    expect(writeText).toHaveBeenCalledWith(LINK);
    expect(onCopy).toHaveBeenCalledWith(LINK);
    expect(button).toHaveAttribute('data-copied', 'true');
  });

  it('복사한 뒤 2초가 지나면 원래대로 돌아간다', async () => {
    vi.useFakeTimers();
    render(<CopyButton label="단축 링크" value={LINK} />);
    const button = screen.getByRole('button', { name: '단축 링크 복사' });
    fireEvent.click(button);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(screen.getByRole('status')).toHaveTextContent('복사했습니다');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(COPY_FEEDBACK_MS);
    });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(button).not.toHaveAttribute('data-copied');
  });

  it('showLabel: 보이는 글자가 이름이고 Button으로 그린다', () => {
    render(<CopyButton showLabel variant="primary" label="단축 링크" value={LINK} />);
    const button = screen.getByRole('button', { name: '단축 링크 복사' });
    expect(button).toHaveClass('tl-button', 'tl-copy-button');
    expect(button).toHaveAttribute('data-variant', 'primary');
    expect(button).toHaveTextContent('단축 링크 복사');
    expect(button).not.toHaveAttribute('aria-label');
  });

  it('복사하지 못하면 글자로 알리고 onError를 부른다. 아이콘은 체크로 바뀌지 않는다', async () => {
    const denied = new Error('denied');
    mockClipboard(vi.fn().mockRejectedValue(denied));
    const onError = vi.fn();
    const onCopy = vi.fn();
    render(<CopyButton label="API 키" value="key-0000" onCopy={onCopy} onError={onError} />);
    const button = screen.getByRole('button', { name: 'API 키 복사' });
    fireEvent.click(button);
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        '복사하지 못했습니다. 값을 직접 선택해 복사하세요',
      ),
    );
    expect(onError).toHaveBeenCalledWith(denied);
    expect(onCopy).not.toHaveBeenCalled();
    expect(button).not.toHaveAttribute('data-copied');
  });

  it('비활성이면 복사하지 않는다', () => {
    render(<CopyButton label="단축 링크" value={LINK} disabled />);
    fireEvent.click(screen.getByRole('button', { name: '단축 링크 복사' }));
    expect(writeText).not.toHaveBeenCalled();
  });

  it('영어 화면은 영어 이름 · 결과다', async () => {
    render(
      <TrellisProvider locale="en">
        <CopyButton label="short link" value={LINK} />
      </TrellisProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Copy short link' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Copied'));
  });
});

describe('writeClipboard', () => {
  it('클립보드 API가 없으면(http 사내망) 숨긴 입력 칸을 선택해 복사하고 포커스를 되돌린다', async () => {
    const exec = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, 'execCommand', { value: exec, configurable: true });
    const { container } = render(<button type="button">단추</button>);
    const button = container.querySelector('button')!;
    button.focus();
    await writeClipboard('110123456789');
    expect(exec).toHaveBeenCalledWith('copy');
    expect(document.querySelector('textarea')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('둘 다 안 되면 던진다', async () => {
    await expect(writeClipboard('값')).rejects.toThrow();
    Object.defineProperty(document, 'execCommand', {
      value: vi.fn().mockReturnValue(false),
      configurable: true,
    });
    await expect(writeClipboard('값')).rejects.toThrow();
  });

  it('API가 거부하면 옛 방법을 해 보고, 그것도 안 되면 처음 오류를 던진다', async () => {
    const denied = new Error('denied');
    mockClipboard(vi.fn().mockRejectedValue(denied));
    await expect(writeClipboard('값')).rejects.toBe(denied);
  });
});

describe('같은 부품을 쓰는 자리', () => {
  it('DescriptionList copyable은 CopyButton을 그리고 copyText를 복사한다', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    mockClipboard(writeText);
    render(
      <DescriptionList
        items={[
          { label: '계좌번호', value: '110-123-456789', copyable: true, copyText: '110123456789' },
          { label: '담당자', value: '김하늘' },
        ]}
      />,
    );
    const button = screen.getByRole('button', { name: '계좌번호 복사' });
    expect(button).toHaveClass('tl-copy-button', 'tl-description-list__copy');
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('복사했습니다'));
    expect(writeText).toHaveBeenCalledWith('110123456789');
  });

  it('MaskedValue copyable은 원문을 본 뒤에만 CopyButton을 그린다', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    mockClipboard(writeText);
    render(
      <MaskedValue
        label="주민등록번호"
        value="900101-1******"
        copyable
        onReveal={async () => '900101-1234567'}
      />,
    );
    expect(screen.queryByRole('button', { name: '주민등록번호 복사' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '주민등록번호 보기' }));
    await act(async () => {});
    fireEvent.change(screen.getByRole('textbox', { name: /사유/ }), {
      target: { value: '급여 확인' },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '원문 보기' }));
    });
    const copy = await screen.findByRole('button', { name: '주민등록번호 복사' });
    expect(copy).toHaveClass('tl-copy-button');
    fireEvent.click(copy);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('900101-1234567'));
    // 결과는 CopyButton의 알림 글자로 읽힌다
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('복사했습니다'));
  });
});
