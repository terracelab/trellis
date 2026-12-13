// Composer 그림 붙여넣기 · 끌어다 놓기 · 썸네일(PR-58)
import { ComposerContract } from '@terracelab/trellis-contracts';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Composer } from '../src/core/index.js';

const image = (name = 'image.png') => new File(['png'], name, { type: 'image/png' });
const pdf = (name = '거래명세서.pdf') => new File(['pdf'], name, { type: 'application/pdf' });
const input = () => screen.getByRole('textbox');
const root = () => input().closest<HTMLElement>('.tl-composer')!;

/** 클립보드 내용: 파일과 글자(형식 → 값) */
const clipboard = (files: File[], text: Record<string, string> = {}) => ({
  clipboardData: {
    files,
    types: [...Object.keys(text), ...(files.length ? ['Files'] : [])],
    getData: (type: string) => text[type] ?? '',
  },
});
/** 끌어 온 것: 파일이면 types에 Files가 있다 */
const dragged = (files: File[], types = ['Files']) => ({ dataTransfer: { files, types } });

// 시험 환경의 URL.createObjectURL은 jsdom File을 받지 못한다. 썸네일 시험에서만 바꿔 끼운다
const original = { create: URL.createObjectURL, revoke: URL.revokeObjectURL };
let made: string[] = [];
const revoke = vi.fn();
function withObjectUrls() {
  made = [];
  Object.assign(URL, {
    createObjectURL: vi.fn(() => {
      const url = `blob:thumb-${made.length + 1}`;
      made.push(url);
      return url;
    }),
    revokeObjectURL: revoke,
  });
}

beforeEach(() => {
  revoke.mockClear();
});
afterEach(() => {
  Object.assign(URL, { createObjectURL: original.create, revokeObjectURL: original.revoke });
});

describe('Composer 붙여넣기(PR-58)', () => {
  it('클립보드에 그림만 있으면 붙인다: 글자는 넣지 않고 알림을 읽고 그림만으로도 보낸다', () => {
    const onSend = vi.fn();
    render(<Composer label="메시지" onSend={onSend} />);
    const shot = image();
    // preventDefault를 부르면 fireEvent는 false를 돌려준다
    expect(fireEvent.paste(input(), clipboard([shot]))).toBe(false);
    expect(screen.getByRole('status')).toHaveTextContent('파일 1개를 첨부했습니다');
    expect(input()).toHaveValue('');
    fireEvent.click(screen.getByRole('button', { name: '보내기' }));
    expect(onSend).toHaveBeenCalledWith('', [shot]);
    expect(screen.queryByRole('list', { name: '첨부 파일' })).toBeNull();
  });

  it('글자와 그 글자의 그림이 같이 있으면(표 계산 · 문서 앱) 글자를 넣게 둔다', () => {
    render(<Composer label="메시지" onSend={() => {}} />);
    const cells = { 'text/plain': '품목\t수량', 'text/html': '<table></table>' };
    expect(fireEvent.paste(input(), clipboard([image()], cells))).toBe(true);
    expect(screen.queryByRole('list', { name: '첨부 파일' })).toBeNull();
    // 서식 없는 글자(파일 이름)와 같이 온 파일은 파일로 받는다
    expect(fireEvent.paste(input(), clipboard([pdf()], { 'text/plain': '거래명세서.pdf' }))).toBe(
      false,
    );
    expect(
      within(screen.getByRole('list', { name: '첨부 파일' })).getAllByRole('listitem'),
    ).toHaveLength(1);
    // 글자만 있는 붙여넣기는 건드리지 않는다
    expect(fireEvent.paste(input(), clipboard([], { 'text/plain': '안녕하세요' }))).toBe(true);
  });

  it('attachable={false} · disabled면 붙여넣은 파일을 받지 않는다', () => {
    const { rerender } = render(<Composer label="메시지" onSend={() => {}} attachable={false} />);
    expect(fireEvent.paste(input(), clipboard([image()]))).toBe(true);
    expect(screen.queryByRole('list')).toBeNull();
    rerender(<Composer label="메시지" onSend={() => {}} disabled />);
    expect(fireEvent.paste(input(), clipboard([image()]))).toBe(true);
    expect(screen.queryByRole('list')).toBeNull();
  });
});

describe('Composer 끌어다 놓기(PR-58)', () => {
  it('파일을 끌어 오면 놓을 자리가 보이고, 나가면 사라지고, 놓으면 붙는다', () => {
    const onSend = vi.fn();
    render(<Composer label="메시지" onSend={onSend} />);
    const file = pdf();
    expect(fireEvent.dragEnter(root(), dragged([file]))).toBe(false);
    expect(root()).toHaveAttribute('data-dragging');
    expect(screen.getByText('놓으면 첨부합니다')).toHaveAttribute('aria-hidden', 'true');
    expect(fireEvent.dragOver(root(), dragged([file]))).toBe(false);
    // 안쪽 요소로 들어갔다 나와도 놓을 자리는 남는다
    fireEvent.dragEnter(input(), dragged([file]));
    fireEvent.dragLeave(input(), dragged([file]));
    expect(root()).toHaveAttribute('data-dragging');
    fireEvent.dragLeave(root(), dragged([file]));
    expect(root()).not.toHaveAttribute('data-dragging');
    expect(screen.queryByText('놓으면 첨부합니다')).toBeNull();

    fireEvent.dragEnter(root(), dragged([file]));
    expect(fireEvent.drop(root(), dragged([file]))).toBe(false);
    expect(root()).not.toHaveAttribute('data-dragging');
    expect(input()).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: '보내기' }));
    expect(onSend).toHaveBeenCalledWith('', [file]);
  });

  it('글자 끌기는 브라우저에 맡기고, attachable={false}면 파일도 받지 않는다', () => {
    const { rerender } = render(<Composer label="메시지" onSend={() => {}} />);
    expect(fireEvent.dragEnter(root(), dragged([], ['text/plain']))).toBe(true);
    expect(root()).not.toHaveAttribute('data-dragging');
    expect(fireEvent.drop(root(), dragged([], ['text/plain']))).toBe(true);
    rerender(<Composer label="메시지" onSend={() => {}} attachable={false} />);
    expect(fireEvent.dragEnter(root(), dragged([pdf()]))).toBe(true);
    expect(fireEvent.drop(root(), dragged([pdf()]))).toBe(true);
    expect(screen.queryByRole('list')).toBeNull();
  });
});

describe('Composer accept(PR-58)', () => {
  it('붙여넣은 · 놓은 · 고른 파일을 모두 거르고 받지 않은 이유를 보인다', () => {
    const onSend = vi.fn();
    const { container } = render(<Composer label="메시지" onSend={onSend} accept="image/*,.pdf" />);
    const zip = new File(['z'], '원장 백업.zip', { type: 'application/zip' });
    const ok = pdf();
    fireEvent.drop(root(), dragged([zip, ok]));
    expect(screen.getByRole('alert')).toHaveTextContent(
      '원장 백업.zip: 받을 수 있는 형식이 아닙니다',
    );
    expect(
      within(screen.getByRole('list', { name: '첨부 파일' })).getAllByRole('listitem'),
    ).toHaveLength(1);
    // 다음에 받은 파일이 있으면 이유를 지운다
    fireEvent.paste(input(), clipboard([image()]));
    expect(screen.queryByRole('alert')).toBeNull();
    // 파일 고르기 창에서 형식을 바꿔 고른 파일도 거른다
    const picker = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    fireEvent.change(picker, { target: { files: [zip] } });
    expect(screen.getByRole('alert')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '보내기' }));
    expect(onSend.mock.calls[0]![1]).toHaveLength(2);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('Composer 썸네일(PR-58)', () => {
  it('그림은 썸네일 목록, 다른 파일은 칩. 이름이 같은 그림도 하나씩 뺀다', () => {
    withObjectUrls();
    const onSend = vi.fn();
    render(<Composer label="메시지" onSend={onSend} />);
    const first = image();
    const second = image();
    const doc = pdf();
    fireEvent.paste(input(), clipboard([first, second, doc]));
    const thumbs = screen.getByRole('list', { name: '첨부 그림' });
    const shots = within(thumbs).getAllByRole('img', { name: 'image.png' });
    expect(shots.map((img) => img.getAttribute('src'))).toEqual(['blob:thumb-1', 'blob:thumb-2']);
    expect(
      within(screen.getByRole('list', { name: '첨부 파일' })).getAllByRole('listitem'),
    ).toHaveLength(1);

    // 첫 그림을 빼면 그 주소만 지우고 입력 칸에 포커스를 둔다
    fireEvent.click(within(thumbs).getAllByRole('button', { name: 'image.png 삭제' })[0]!);
    expect(within(thumbs).getAllByRole('img')).toHaveLength(1);
    expect(within(thumbs).getByRole('img')).toHaveAttribute('src', 'blob:thumb-2');
    expect(revoke).toHaveBeenCalledWith('blob:thumb-1');
    expect(revoke).not.toHaveBeenCalledWith('blob:thumb-2');
    expect(input()).toHaveFocus();

    // 보내면 남은 파일을 넘기고 썸네일 주소를 지운다
    fireEvent.click(screen.getByRole('button', { name: '보내기' }));
    expect(onSend).toHaveBeenCalledWith('', [second, doc]);
    expect(revoke).toHaveBeenCalledWith('blob:thumb-2');
    expect(screen.queryByRole('list', { name: '첨부 그림' })).toBeNull();
  });

  it('브라우저가 그리지 못하는 그림(HEIC)은 칩으로 바꾸고, 화면을 떠나면 주소를 지운다', () => {
    withObjectUrls();
    const { unmount } = render(<Composer label="메시지" onSend={() => {}} />);
    fireEvent.paste(
      input(),
      clipboard([new File(['h'], '영수증.heic', { type: 'image/heic' }), image('캡처.png')]),
    );
    fireEvent.error(screen.getByRole('img', { name: '영수증.heic' }));
    expect(screen.queryByRole('img', { name: '영수증.heic' })).toBeNull();
    expect(
      within(screen.getByRole('list', { name: '첨부 파일' })).getByText('영수증.heic'),
    ).toBeInTheDocument();
    expect(revoke).toHaveBeenCalledWith('blob:thumb-1');
    unmount();
    expect(revoke).toHaveBeenCalledWith('blob:thumb-2');
  });

  it('defaultFiles: 처음부터 붙어 있고 보낼 때 같이 넘긴다', () => {
    withObjectUrls();
    const onSend = vi.fn();
    const files = [image('화면 캡처.png'), pdf()];
    render(
      <Composer label="메시지" onSend={onSend} defaultFiles={files} defaultValue="전표 초안" />,
    );
    expect(screen.getByRole('img', { name: '화면 캡처.png' })).toBeInTheDocument();
    expect(screen.getByText('거래명세서.pdf')).toBeInTheDocument();
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onSend).toHaveBeenCalledWith('전표 초안', files);
  });

  it('파일 주소를 만들지 못하면(없거나 실패) 그림도 칩으로 보인다', () => {
    Object.assign(URL, {
      createObjectURL: () => {
        throw new TypeError('blob 주소를 만들 수 없습니다');
      },
    });
    const { unmount } = render(<Composer label="메시지" onSend={() => {}} />);
    fireEvent.paste(input(), clipboard([image()]));
    expect(screen.queryByRole('list', { name: '첨부 그림' })).toBeNull();
    expect(
      within(screen.getByRole('list', { name: '첨부 파일' })).getByText('image.png'),
    ).toBeInTheDocument();
    unmount();

    Object.assign(URL, { createObjectURL: undefined });
    render(<Composer label="메시지" onSend={() => {}} />);
    fireEvent.paste(input(), clipboard([image()]));
    expect(screen.queryByRole('list', { name: '첨부 그림' })).toBeNull();
    expect(screen.getByText('image.png')).toBeInTheDocument();
  });
});

describe('Composer contract(PR-58)', () => {
  it('defaultFiles prop과 붙여넣기 키를 적는다. 라이브 영역은 첨부나 멘션 · 명령이 있을 때만 둔다', () => {
    expect(Object.keys(ComposerContract.props)).toContain('defaultFiles');
    expect(ComposerContract.a11y.keyboard).toContain('Ctrl+V(그림 · 파일 붙여넣기)');
    const { rerender } = render(<Composer label="메시지" onSend={() => {}} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    rerender(<Composer label="메시지" onSend={() => {}} attachable={false} />);
    expect(screen.queryByRole('status')).toBeNull();
  });
});
