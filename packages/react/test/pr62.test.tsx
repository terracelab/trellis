// MaskedValue 거부 이유 · 사유 최소 글자 · 표 칸 잠금(PR-62, 서비스 관리자 보강 요청)
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MaskedValue } from '../src/core/index.js';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const PHONE = '010-●●●●-7780';

async function openDialog() {
  fireEvent.click(screen.getByRole('button', { name: '휴대전화 보기' }));
  await act(async () => {});
  return screen.getByRole('dialog', { name: '휴대전화 보기' });
}

async function confirmWith(reason: string) {
  fireEvent.change(screen.getByRole('textbox', { name: /사유/ }), { target: { value: reason } });
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: '원문 보기' }));
  });
}

class Refused extends Error {
  constructor(
    message: string,
    readonly requestId: string,
  ) {
    super(message);
  }
}

describe('MaskedValue 거부 이유(revealErrorText)', () => {
  it('거부된 값으로 문구를 만들어 대화 상자에 보이고, 가린 채로 둔다', async () => {
    const revealErrorText = vi.fn((e: unknown) =>
      e instanceof Refused ? `${e.message}(요청 ${e.requestId})` : undefined,
    );
    render(
      <MaskedValue
        label="휴대전화"
        value={PHONE}
        onReveal={() => Promise.reject(new Refused('한 시간에 30번까지 볼 수 있습니다', 'R-1'))}
        revealErrorText={revealErrorText}
        testID="m"
      />,
    );
    const dialog = await openDialog();
    await confirmWith('환불 문의 확인');
    expect(revealErrorText).toHaveBeenCalledWith(expect.any(Refused));
    expect(dialog).toHaveTextContent('한 시간에 30번까지 볼 수 있습니다(요청 R-1)');
    expect(dialog).not.toHaveTextContent('원문을 불러오지 못했습니다');
    expect(screen.getByTestId('m')).not.toHaveAttribute('data-revealed');
  });

  it('undefined · 빈 글자를 돌려주거나 문구를 만들다 실패하면 기본 문구', async () => {
    const cases: ((e: unknown) => string | undefined)[] = [
      () => undefined,
      () => '  ',
      () => {
        throw new Error('bad');
      },
    ];
    for (const revealErrorText of cases) {
      const { unmount } = render(
        <MaskedValue
          label="휴대전화"
          value={PHONE}
          onReveal={() => Promise.reject(new Error('403'))}
          revealErrorText={revealErrorText}
        />,
      );
      const dialog = await openDialog();
      await confirmWith('확인');
      expect(dialog).toHaveTextContent('원문을 불러오지 못했습니다');
      unmount();
    }
  });

  it('대화 상자를 닫았다 열면 지난 거부 문구가 남지 않는다', async () => {
    render(
      <MaskedValue
        label="휴대전화"
        value={PHONE}
        onReveal={() => Promise.reject(new Refused('제한', 'R-2'))}
        revealErrorText={(e) => (e instanceof Refused ? e.message : undefined)}
      />,
    );
    let dialog = await openDialog();
    await confirmWith('확인');
    expect(dialog).toHaveTextContent('제한');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '취소' }));
    });
    dialog = await openDialog();
    expect(dialog).not.toHaveTextContent('제한');
  });
});

describe('MaskedValue 사유 최소 글자(reasonMinLength)', () => {
  it('앞뒤 공백을 뺀 글자가 모자라면 확인이 꺼지고 안내가 보인다', async () => {
    const onReveal = vi.fn(async () => '010-2231-7780');
    render(<MaskedValue label="휴대전화" value={PHONE} reasonMinLength={5} onReveal={onReveal} />);
    const dialog = await openDialog();
    expect(dialog).toHaveTextContent('5자 이상 입력하세요');
    fireEvent.change(screen.getByRole('textbox', { name: /사유/ }), {
      target: { value: '  확인  ' },
    });
    expect(screen.getByRole('button', { name: '원문 보기' })).toBeDisabled();
    await confirmWith('환불 문의 확인');
    expect(onReveal).toHaveBeenCalledWith('환불 문의 확인');
  });

  it('기본은 1자', async () => {
    render(<MaskedValue label="휴대전화" value={PHONE} onReveal={async () => 'x'} />);
    const dialog = await openDialog();
    expect(dialog).not.toHaveTextContent('자 이상 입력하세요');
  });
});

describe('MaskedValue compact(표 칸)', () => {
  it('잠김은 이유 글자 없이 자물쇠 하나. 이름 · 툴팁이 이유다', async () => {
    render(
      <MaskedValue
        variant="compact"
        label="환불 계좌"
        value="●●●-●●-●●●3-847"
        canReveal={false}
        lockedReason="정산 담당자만 봅니다"
        testID="m"
      />,
    );
    const root = screen.getByTestId('m');
    expect(root).toHaveAttribute('data-variant', 'compact');
    expect(root).toHaveAttribute('data-state', 'disabled');
    // 화면 글자는 가린 값뿐(이유는 접근성 이름과 툴팁)
    expect(root.textContent).toBe('●●●-●●-●●●3-847');
    const lock = screen.getByRole('img', { name: '정산 담당자만 봅니다' });
    expect(lock).toHaveAttribute('tabindex', '0');
    expect(screen.queryByRole('button')).toBeNull();
    await act(async () => {
      lock.focus();
    });
    expect(await screen.findByText('정산 담당자만 봅니다')).toBeInTheDocument();
  });

  it('이유가 없으면 기본 이유를 이름으로 쓴다', () => {
    render(<MaskedValue variant="compact" label="계좌" value="●●●" canReveal={false} />);
    expect(screen.getByRole('img', { name: '볼 권한이 없습니다' })).toBeInTheDocument();
  });

  it('원문이 보이는 동안 남은 시간을 짧게 쓴다', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    render(
      <MaskedValue
        variant="compact"
        label="휴대전화"
        value={PHONE}
        onReveal={async () => '010-2231-7780'}
        revealSeconds={30}
        testID="m"
      />,
    );
    await openDialog();
    await confirmWith('확인');
    const root = screen.getByTestId('m');
    expect(root).toHaveTextContent('010-2231-7780');
    expect(root).toHaveTextContent('30초');
    expect(root).not.toHaveTextContent('30초 뒤 가림');
  });

  it('default는 이유 글자와 긴 남은 시간 그대로', () => {
    render(
      <MaskedValue
        label="계좌"
        value="●●●"
        canReveal={false}
        lockedReason="정산 담당자만 봅니다"
        testID="m"
      />,
    );
    expect(screen.getByTestId('m')).toHaveAttribute('data-variant', 'default');
    expect(screen.getByTestId('m')).toHaveTextContent('정산 담당자만 봅니다');
    expect(screen.queryByRole('img')).toBeNull();
  });
});
