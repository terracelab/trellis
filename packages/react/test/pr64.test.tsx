// AppShell 검색 칸에서 명령 팔레트 열기(PR-64, 서비스 관리자 보강 요청): onSearchOpen · ⌘K · Ctrl+K
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AppShell, CommandPalette, Input } from '../src/core/index.js';

const GROUPS = [
  {
    id: 'screens',
    label: '화면',
    items: [
      { id: 'members', label: '회원 목록' },
      { id: 'claims', label: '환불 문의' },
    ],
  },
];

function Shell(props: { withSearch?: boolean; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <AppShell
      brand="관리자"
      fill="contained"
      onSearchOpen={() => {
        setOpen(true);
        props.onOpen?.();
      }}
      {...(props.withSearch ? { search: <Input label="통합검색" /> } : {})}
    >
      <p>본문</p>
      <CommandPalette open={open} onOpenChange={setOpen} groups={GROUPS} />
    </AppShell>
  );
}

// jsdom은 CSS를 읽지 않아 좁은 폭 아이콘 단추도 함께 보인다. 넓은 폭 단추는 클래스로 집는다
const searchButton = () => {
  const button = document.querySelector<HTMLButtonElement>('.tl-app-shell__search-button');
  expect(button).toHaveAccessibleName('검색 · 이동');
  return button!;
};

describe('AppShell onSearchOpen', () => {
  it('위 바에 검색 칸 모양 단추가 생기고, 누르면 팔레트가 열린다', async () => {
    const onOpen = vi.fn();
    render(<Shell onOpen={onOpen} />);
    const button = searchButton();
    expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    expect(button).toHaveAttribute('aria-keyshortcuts');
    expect(button.closest('.tl-app-shell__search')).not.toBeNull();
    await act(async () => {
      fireEvent.click(button);
    });
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('dialog', { name: '검색 · 이동' })).toBeInTheDocument();
  });

  it('⌘K · Ctrl+K로 연다. 한글 입력 상태(key가 ㅏ)여도 자판 위치로 연다', () => {
    const onOpen = vi.fn();
    render(<Shell onOpen={onOpen} />);
    fireEvent.keyDown(document.body, { key: 'k', code: 'KeyK', metaKey: true });
    fireEvent.keyDown(document.body, { key: 'K', code: 'KeyK', ctrlKey: true });
    fireEvent.keyDown(document.body, { key: 'ㅏ', code: 'KeyK', metaKey: true });
    expect(onOpen).toHaveBeenCalledTimes(3);
  });

  it('Shift · Alt가 함께이거나, 조합 중이거나, 수식 키가 없으면 열지 않는다', () => {
    const onOpen = vi.fn();
    render(<Shell onOpen={onOpen} />);
    fireEvent.keyDown(document.body, { key: 'k', code: 'KeyK', metaKey: true, shiftKey: true });
    fireEvent.keyDown(document.body, { key: 'k', code: 'KeyK', ctrlKey: true, altKey: true });
    fireEvent.keyDown(document.body, { key: 'k', code: 'KeyK', metaKey: true, isComposing: true });
    fireEvent.keyDown(document.body, { key: 'k', code: 'KeyK' });
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('단축키는 기본 동작(브라우저 주소 칸 찾기)을 막는다', () => {
    render(<Shell />);
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      code: 'KeyK',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      document.body.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
  });

  it('팔레트를 Esc로 닫으면 포커스가 검색 단추로 돌아온다', async () => {
    render(<Shell />);
    const button = searchButton();
    button.focus();
    await act(async () => {
      fireEvent.click(button);
    });
    const input = screen.getByRole('combobox');
    expect(input).toHaveFocus();
    await act(async () => {
      fireEvent.keyDown(input, { key: 'Escape' });
    });
    await act(async () => {});
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button).toHaveFocus();
  });

  it('search를 함께 주면 가운데 칸은 search, 단축키는 그대로', () => {
    const onOpen = vi.fn();
    render(<Shell withSearch onOpen={onOpen} />);
    expect(screen.getByRole('textbox', { name: '통합검색' })).toBeInTheDocument();
    expect(document.querySelector('.tl-app-shell__search-button')).toBeNull();
    fireEvent.keyDown(document.body, { key: 'k', code: 'KeyK', metaKey: true });
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('좁은 폭용 아이콘 단추도 같은 이름으로 연다', async () => {
    const onOpen = vi.fn();
    render(<Shell onOpen={onOpen} />);
    const compact = document.querySelector<HTMLButtonElement>('.tl-app-shell__search-compact');
    expect(compact).not.toBeNull();
    expect(compact).toHaveAccessibleName('검색 · 이동');
    await act(async () => {
      fireEvent.click(compact!);
    });
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('onSearchOpen이 없으면 단추도 단축키도 없다', () => {
    const onKey = vi.fn();
    render(
      <AppShell brand="관리자" fill="contained">
        <p>본문</p>
      </AppShell>,
    );
    document.addEventListener('keydown', onKey);
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      code: 'KeyK',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    document.body.dispatchEvent(event);
    document.removeEventListener('keydown', onKey);
    expect(screen.queryByRole('button', { name: '검색 · 이동' })).toBeNull();
    expect(document.querySelector('.tl-app-shell__search-compact')).toBeNull();
    expect(event.defaultPrevented).toBe(false);
  });
});
