// ReasonDialog 추가 입력 자리(PR-63, 서비스 관리자 보강 요청): children · fieldsValid
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field, Input, ReasonDialog } from '../src/core/index.js';

/** 문의 번호 + 사유. 번호는 "Q-"로 시작해야 맞다 */
function Inquiry(props: {
  onConfirm?: (reason: string, inquiry: string) => void | Promise<unknown>;
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(true);
  const [inquiry, setInquiry] = useState('');
  return (
    <ReasonDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setInquiry('');
        props.onOpenChange?.(next);
      }}
      title="환불 문의를 기록합니다"
      label="처리 사유"
      confirmLabel="기록"
      fieldsValid={/^Q-\d+$/.test(inquiry)}
      onConfirm={(reason) => props.onConfirm?.(reason, inquiry)}
    >
      <Field label="문의 번호" required>
        <Input value={inquiry} onChange={setInquiry} />
      </Field>
    </ReasonDialog>
  );
}

const reasonBox = () => screen.getByRole('textbox', { name: /처리 사유/ });
const inquiryBox = () => screen.getByRole('textbox', { name: /문의 번호/ });
const confirmButton = () => screen.getByRole('button', { name: /^(처리 중 ?)?기록$/ });

describe('ReasonDialog 추가 입력', () => {
  it('추가 입력은 사유 칸 위에 있고, 대화 상자 이름 안에 함께 들어간다', async () => {
    render(<Inquiry />);
    await act(async () => {});
    const dialog = screen.getByRole('dialog', { name: '환불 문의를 기록합니다' });
    expect(dialog).toContainElement(inquiryBox());
    // 문서 순서: 문의 번호 → 처리 사유
    expect(
      inquiryBox().compareDocumentPosition(reasonBox()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('확인은 사유와 추가 입력이 모두 맞아야 켜진다', async () => {
    const onConfirm = vi.fn();
    render(<Inquiry onConfirm={onConfirm} />);
    await act(async () => {});
    expect(confirmButton()).toBeDisabled();

    // 사유만 → 꺼짐
    fireEvent.change(reasonBox(), { target: { value: '중복 결제 환불' } });
    expect(confirmButton()).toBeDisabled();
    // 번호가 틀림 → 꺼짐
    fireEvent.change(inquiryBox(), { target: { value: '1234' } });
    expect(confirmButton()).toBeDisabled();
    // 둘 다 맞음 → 켜짐
    fireEvent.change(inquiryBox(), { target: { value: 'Q-1234' } });
    expect(confirmButton()).toBeEnabled();
    // 사유를 지우면 → 꺼짐
    fireEvent.change(reasonBox(), { target: { value: '  ' } });
    expect(confirmButton()).toBeDisabled();

    fireEvent.change(reasonBox(), { target: { value: '  중복 결제 환불 ' } });
    await act(async () => {
      fireEvent.click(confirmButton());
    });
    expect(onConfirm).toHaveBeenCalledWith('중복 결제 환불', 'Q-1234');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Ctrl+Enter도 추가 입력이 틀리면 확인하지 않는다', async () => {
    const onConfirm = vi.fn();
    render(<Inquiry onConfirm={onConfirm} />);
    await act(async () => {});
    fireEvent.change(reasonBox(), { target: { value: '중복 결제 환불' } });
    await act(async () => {
      fireEvent.keyDown(reasonBox(), { key: 'Enter', ctrlKey: true });
    });
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.change(inquiryBox(), { target: { value: 'Q-7' } });
    await act(async () => {
      fireEvent.keyDown(reasonBox(), { key: 'Enter', ctrlKey: true });
    });
    expect(onConfirm).toHaveBeenCalledWith('중복 결제 환불', 'Q-7');
  });

  it('Esc: 아무것도 넣지 않았으면 닫히고, 추가 입력에 글자를 넣었으면 닫히지 않는다', async () => {
    const onOpenChange = vi.fn();
    const { unmount } = render(<Inquiry onOpenChange={onOpenChange} />);
    await act(async () => {});
    await act(async () => {
      fireEvent.keyDown(inquiryBox(), { key: 'Escape' });
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    unmount();

    const onOpenChange2 = vi.fn();
    render(<Inquiry onOpenChange={onOpenChange2} />);
    await act(async () => {});
    fireEvent.change(inquiryBox(), { target: { value: 'Q-1' } });
    await act(async () => {
      fireEvent.keyDown(inquiryBox(), { key: 'Escape' });
    });
    expect(onOpenChange2).not.toHaveBeenCalledWith(false);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('추가 입력이 없으면 지금과 같다(fieldsValid 기본 true, 감싸는 칸 없음)', async () => {
    render(<ReasonDialog open title="결재 요청을 회수합니다" confirmLabel="회수" testID="r" />);
    await act(async () => {});
    expect(document.querySelector('.tl-reason-dialog__fields')).toBeNull();
    fireEvent.change(screen.getByRole('textbox', { name: /사유/ }), {
      target: { value: '첨부 누락' },
    });
    expect(screen.getByRole('button', { name: '회수' })).toBeEnabled();
  });
});
