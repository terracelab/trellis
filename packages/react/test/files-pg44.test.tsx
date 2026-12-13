// 파일 · 오류(PG-44): FileViewer(그림 확대 · 회전, PDF 쪽 넘기기, 파일 카드, 도구 줄 키보드) · EmptyState notFound · expired · headingLevel
// CSV · 텍스트 보기와 줄 강조(PR-57)
import {
  EmptyStateContract,
  FileViewerContract,
  type FileViewerProps,
} from '@terracelab/trellis-contracts';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState, type ComponentProps } from 'react';
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { EmptyState, FileViewer } from '../src/core/index.js';
import { decodeFileText } from '../src/FileViewer/TextView.js';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';

/** jsdom은 그림을 받지 않는다. 크기를 붙이고 load를 일으킨다 */
function loadImage(w = 800, h = 600) {
  const img = screen.getByRole('img');
  Object.defineProperty(img, 'naturalWidth', { configurable: true, value: w });
  Object.defineProperty(img, 'naturalHeight', { configurable: true, value: h });
  fireEvent.load(img);
  return img;
}

const status = () => screen.getByRole('status');
const toolbar = () => screen.getByRole('toolbar', { name: '보기 도구' });
const tool = (name: string) => within(toolbar()).getByRole('button', { name });

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, 'pdfViewerEnabled');
});

describe('contract parity', () => {
  it('displayName === contract.name, props에 id · testID', () => {
    expect(FileViewer.displayName).toBe(FileViewerContract.name);
    expect(Object.keys(FileViewerContract.props)).toEqual(expect.arrayContaining(['id', 'testID']));
    expectTypeOf<FileViewerProps>().toMatchTypeOf<ComponentProps<typeof FileViewer>>();
  });

  it('values가 있는 prop은 값마다 data-<prop>, loading · error는 data-state', () => {
    for (const kind of FileViewerContract.props.kind.values!) {
      const { unmount } = render(
        <FileViewer name="a.bin" kind={kind as FileViewerProps['kind']} testID="v" />,
      );
      expect(screen.getByTestId('v')).toHaveAttribute('data-kind', kind);
      unmount();
    }
    for (const height of FileViewerContract.props.height.values!) {
      const { unmount } = render(
        <FileViewer name="a.png" height={height as FileViewerProps['height']} testID="v" />,
      );
      expect(screen.getByTestId('v')).toHaveAttribute('data-height', height);
      unmount();
    }
    const { rerender } = render(<FileViewer name="a.png" src={PNG} loading testID="v" />);
    expect(screen.getByTestId('v')).toHaveAttribute('data-state', 'loading');
    expect(screen.getByTestId('v')).toHaveAttribute('aria-busy', 'true');
    rerender(<FileViewer name="a.png" src={PNG} error="사진을 불러오지 못했습니다" testID="v" />);
    expect(screen.getByTestId('v')).toHaveAttribute('data-state', 'error');
  });

  it('보는 방법은 MIME · 확장자로 정한다', () => {
    const { rerender } = render(<FileViewer name="scan.JPG" testID="v" />);
    expect(screen.getByTestId('v')).toHaveAttribute('data-kind', 'image');
    rerender(<FileViewer name="결산.pdf" testID="v" />);
    expect(screen.getByTestId('v')).toHaveAttribute('data-kind', 'pdf');
    rerender(<FileViewer name="download" mimeType="application/pdf" testID="v" />);
    expect(screen.getByTestId('v')).toHaveAttribute('data-kind', 'pdf');
    rerender(<FileViewer name="자금 일보.xlsx" testID="v" />);
    expect(screen.getByTestId('v')).toHaveAttribute('data-kind', 'other');
    rerender(<FileViewer name="거래내역.csv" mimeType="text/plain" testID="v" />);
    expect(screen.getByTestId('v')).toHaveAttribute('data-kind', 'csv');
    rerender(<FileViewer name="전송 기록.log" testID="v" />);
    expect(screen.getByTestId('v')).toHaveAttribute('data-kind', 'text');
  });
});

describe('FileViewer 그림', () => {
  it('이름 · 형식 · 크기 줄, 그림 alt, 받기 전에는 배율 단추가 꺼지고 aria-busy', () => {
    render(<FileViewer name="거래명세서 스캔.png" size={184320} src={PNG} testID="v" />);
    const root = screen.getByRole('group', { name: '거래명세서 스캔.png 미리 보기' });
    expect(within(root).getByText('PNG · 180KB')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('alt', '거래명세서 스캔.png');
    expect(root).toHaveAttribute('aria-busy', 'true');
    expect(tool('확대')).toBeDisabled();
    loadImage();
    expect(root).not.toHaveAttribute('aria-busy');
    expect(tool('확대')).toBeEnabled();
    expect(tool('화면에 맞춤')).toHaveAttribute('aria-pressed', 'true');
  });

  it('확대 · 축소 · 맞춤 · 회전: 배율 글자와 숨은 알림이 바뀐다', () => {
    render(<FileViewer name="scan.png" src={PNG} />);
    loadImage();
    // jsdom은 영역 크기가 0이라 맞춤 배율이 100%다
    expect(within(toolbar()).getByText('100%')).toBeInTheDocument();
    fireEvent.click(tool('확대'));
    expect(within(toolbar()).getByText('125%')).toBeInTheDocument();
    expect(status()).toHaveTextContent('배율 125%');
    expect(tool('화면에 맞춤')).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(tool('축소'));
    fireEvent.click(tool('축소'));
    expect(status()).toHaveTextContent('배율 75%');
    fireEvent.click(tool('화면에 맞춤'));
    expect(status()).toHaveTextContent('화면에 맞춤');
    fireEvent.click(tool('오른쪽으로 회전'));
    expect(status()).toHaveTextContent('90도 회전');
  });

  it('그림 영역 키: + · − · 0 · R', () => {
    render(<FileViewer name="scan.png" src={PNG} />);
    loadImage();
    const stage = screen.getByRole('group', { name: '그림 보기 영역' });
    expect(stage).toHaveAttribute('tabindex', '0');
    expect(stage).toHaveAccessibleDescription(/확대/);
    fireEvent.keyDown(stage, { key: '+' });
    expect(status()).toHaveTextContent('배율 125%');
    fireEvent.keyDown(stage, { key: '-' });
    fireEvent.keyDown(stage, { key: '-' });
    expect(status()).toHaveTextContent('배율 75%');
    fireEvent.keyDown(stage, { key: '0' });
    expect(status()).toHaveTextContent('화면에 맞춤');
    fireEvent.keyDown(stage, { key: 'r' });
    expect(status()).toHaveTextContent('90도 회전');
  });

  it('도구 줄: 탭 정지 하나, ← → Home End로 옮기고 꺼진 단추는 건너뛴다', () => {
    render(<FileViewer name="scan.png" src={PNG} onDownload={() => {}} />);
    loadImage();
    const buttons = within(toolbar()).getAllByRole('button');
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual([
      '축소',
      '확대',
      '화면에 맞춤',
      '오른쪽으로 회전',
      '다운로드',
    ]);
    expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    act(() => buttons[0]!.focus());
    fireEvent.keyDown(buttons[0]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(buttons[1]);
    fireEvent.keyDown(buttons[1]!, { key: 'End' });
    expect(document.activeElement).toBe(buttons[4]);
    fireEvent.keyDown(buttons[4]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(buttons[0]);
    fireEvent.keyDown(buttons[0]!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(buttons[4]);
    expect(buttons[4]).toHaveAttribute('tabindex', '0');
    expect(buttons[0]).toHaveAttribute('tabindex', '-1');
  });

  it('깨진 그림: 오류 블록(role alert) · 다시 시도로 다시 받는다', () => {
    const onRetry = vi.fn();
    render(<FileViewer name="scan.png" src={PNG} onRetry={onRetry} />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByRole('alert')).toHaveTextContent('파일을 불러오지 못했습니다');
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('다른 파일이 오면 맞춤 · 회전 0으로', () => {
    const { rerender } = render(<FileViewer name="a.png" src={PNG} />);
    loadImage();
    fireEvent.click(tool('확대'));
    expect(tool('화면에 맞춤')).toHaveAttribute('aria-pressed', 'false');
    rerender(<FileViewer name="b.png" src={`${PNG}#b`} />);
    loadImage();
    expect(tool('화면에 맞춤')).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('FileViewer PDF', () => {
  it('내장 보기에 쪽 · 배율을 넘기고 이전 · 다음 쪽 · PageDown으로 넘긴다', () => {
    const onPageChange = vi.fn();
    render(
      <FileViewer
        name="결산 보고서.pdf"
        src="blob:report"
        pageCount={3}
        onPageChange={onPageChange}
        testID="v"
      />,
    );
    const pdf = () => document.querySelector('object')!;
    expect(pdf()).toHaveAttribute('title', '결산 보고서.pdf');
    expect(pdf()).toHaveAttribute('aria-label', '결산 보고서.pdf');
    expect(pdf()).toHaveAttribute('type', 'application/pdf');
    expect(pdf()).toHaveAttribute('data', 'blob:report#page=1&view=FitH&toolbar=0&navpanes=0');
    expect(within(toolbar()).getByText('1 / 3')).toBeInTheDocument();
    expect(tool('이전 쪽')).toBeDisabled();
    fireEvent.click(tool('다음 쪽'));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    expect(status()).toHaveTextContent('3쪽 중 2쪽');
    expect(pdf().getAttribute('data')).toContain('#page=2&');
    fireEvent.keyDown(screen.getByTestId('v'), { key: 'PageDown' });
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    expect(tool('다음 쪽')).toBeDisabled();
    fireEvent.click(tool('확대'));
    expect(pdf().getAttribute('data')).toContain('&zoom=125&');
    expect(screen.getByRole('button', { name: '새 창에서 열기' })).toBeInTheDocument();
  });

  it('제어 쪽: page가 바뀌어야 넘어간다', () => {
    function Controlled() {
      const [page, setPage] = useState(2);
      return (
        <FileViewer name="a.pdf" src="blob:a" pageCount={5} page={page} onPageChange={setPage} />
      );
    }
    render(<Controlled />);
    expect(within(toolbar()).getByText('2 / 5')).toBeInTheDocument();
    fireEvent.click(tool('이전 쪽'));
    expect(within(toolbar()).getByText('1 / 5')).toBeInTheDocument();
  });

  it('내장 PDF 보기가 없는 브라우저: 안내 카드 · 다운로드, 쪽 도구 없음', () => {
    Object.defineProperty(navigator, 'pdfViewerEnabled', { configurable: true, value: false });
    const onDownload = vi.fn();
    render(<FileViewer name="a.pdf" src="blob:a" pageCount={3} onDownload={onDownload} />);
    expect(document.querySelector('object')).toBeNull();
    expect(screen.getByText('이 브라우저는 PDF를 바로 보여 주지 않습니다')).toBeInTheDocument();
    expect(within(toolbar()).queryByRole('button', { name: '다음 쪽' })).toBeNull();
    expect(tool('새 창에서 열기')).toBeInTheDocument();
    const card = screen.getByText('새 창에서 열거나 다운로드하세요').closest('.tl-empty-state')!;
    fireEvent.click(within(card as HTMLElement).getByRole('button', { name: '다운로드' }));
    expect(onDownload).toHaveBeenCalledTimes(1);
  });
});

describe('FileViewer 다른 형식 · 다운로드', () => {
  it('파일 카드: 안내와 다운로드(onDownload)', () => {
    const onDownload = vi.fn();
    render(<FileViewer name="자금 일보.xlsx" size={186400} onDownload={onDownload} />);
    expect(screen.getByText('미리 볼 수 없는 형식입니다')).toBeInTheDocument();
    expect(screen.getByText('XLSX · 182KB')).toBeInTheDocument();
    fireEvent.click(tool('다운로드'));
    expect(onDownload).toHaveBeenCalledTimes(1);
  });

  it('onDownload가 없으면 src를 파일 이름으로 받는다, downloadable=false면 단추 없음', () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      expect(this.getAttribute('download')).toBe('명세.xlsx');
      expect(this.getAttribute('href')).toBe('blob:sheet');
    });
    const { rerender } = render(<FileViewer name="명세.xlsx" src="blob:sheet" />);
    fireEvent.click(tool('다운로드'));
    expect(click).toHaveBeenCalledTimes(1);
    rerender(<FileViewer name="명세.xlsx" src="blob:sheet" downloadable={false} />);
    expect(screen.queryByRole('button', { name: '다운로드' })).toBeNull();
  });
});

describe('EmptyState notFound · expired · headingLevel(PG-44)', () => {
  it('새 종류의 기본 제목 · 설명, 원래 종류는 그대로', () => {
    render(
      <>
        <EmptyState kind="notFound" testID="a" />
        <EmptyState kind="expired" testID="b" />
        <EmptyState kind="forbidden" testID="c" />
      </>,
    );
    expect(screen.getByTestId('a')).toHaveTextContent('주소에 해당하는 화면이 없습니다');
    expect(screen.getByTestId('a')).toHaveAttribute('data-kind', 'notFound');
    expect(screen.getByTestId('b')).toHaveTextContent('로그인이 만료되었습니다');
    expect(screen.getByTestId('b')).toHaveTextContent('다시 로그인한 뒤 이어서 작업하세요');
    expect(screen.getByTestId('c')).toHaveTextContent('볼 수 있는 권한이 없습니다');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(EmptyStateContract.props.kind.values).toContain('notFound');
  });

  it('headingLevel: 제목이 그 단계의 제목, 1 · 2는 화면 크기(data-heading)', () => {
    const { rerender } = render(
      <EmptyState kind="notFound" headingLevel={1} requestId="req-1" testID="e" />,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      '주소에 해당하는 화면이 없습니다',
    );
    expect(screen.getByTestId('e')).toHaveAttribute('data-heading', 'page');
    expect(screen.getByText('요청 ID req-1')).toBeInTheDocument();
    rerender(<EmptyState kind="empty" headingLevel={3} testID="e" />);
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
    expect(screen.getByTestId('e')).not.toHaveAttribute('data-heading');
    rerender(<EmptyState kind="empty" testID="e" />);
    expect(screen.queryByRole('heading')).toBeNull();
  });
});

describe('FileViewer 위치 코멘트(R-02)', () => {
  const PINS = [
    { id: 'c1', x: 0.25, y: 0.5, title: '제목을 키워 주세요' },
    { id: 'c2', x: 0.75, y: 0.25, resolved: true },
  ];
  const stage = () => screen.getByRole('group', { name: '그림 보기 영역' });
  const pin = (name: string) => within(stage()).getByRole('button', { name });

  it('rotatePinPoint · unrotatePinPoint는 서로 되돌린다', async () => {
    const { rotatePinPoint, unrotatePinPoint } = await import('@terracelab/trellis-contracts');
    const p = { x: 0.2, y: 0.7 };
    expect(rotatePinPoint(p, 90)).toEqual({ x: 0.30000000000000004, y: 0.2 });
    for (const r of [0, 90, 180, 270]) {
      const back = unrotatePinPoint(rotatePinPoint(p, r), r);
      expect(back.x).toBeCloseTo(p.x);
      expect(back.y).toBeCloseTo(p.y);
    }
  });

  it('핀: 번호 · 이름 · 해결됨, 누르면 onPinPress, 고른 핀은 aria-current, 회전하면 자리가 돈다', () => {
    const onPinPress = vi.fn();
    render(
      <FileViewer name="시안.png" src={PNG} pins={PINS} activePin="c1" onPinPress={onPinPress} />,
    );
    loadImage();
    const first = pin('코멘트 1: 제목을 키워 주세요');
    expect(first).toHaveTextContent('1');
    expect(first).toHaveAttribute('aria-current', 'true');
    expect(first.style.left).toBe('25%');
    expect(first.style.top).toBe('50%');
    expect(pin('코멘트 2, 해결됨')).toHaveAttribute('data-resolved', 'true');
    fireEvent.click(pin('코멘트 2, 해결됨'));
    expect(onPinPress).toHaveBeenCalledWith('c2');
    fireEvent.click(tool('오른쪽으로 회전'));
    // 90도: (x, y) → (1 − y, x)
    expect(first.style.left).toBe('50%');
    expect(first.style.top).toBe('25%');
  });

  it('onPinPress가 없으면 핀은 단추가 아니라 이름 있는 그림이다', () => {
    render(<FileViewer name="시안.png" src={PNG} pins={PINS} />);
    loadImage();
    expect(screen.getByRole('img', { name: '코멘트 1: 제목을 키워 주세요' })).toBeInTheDocument();
    expect(within(stage()).queryByRole('button')).toBeNull();
  });

  it('키보드: 위치 코멘트를 켜고 방향 키로 옮겨 Enter, 회전한 그림이면 원본 자리로 돌려 넘긴다', () => {
    const onPinAdd = vi.fn();
    render(<FileViewer name="시안.png" src={PNG} onPinAdd={onPinAdd} />);
    loadImage();
    expect(tool('위치 코멘트')).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(tool('위치 코멘트'));
    expect(tool('위치 코멘트')).toHaveAttribute('aria-pressed', 'true');
    expect(status()).toHaveTextContent('그림을 눌러 자리를 고릅니다');
    expect(stage()).toHaveFocus();
    for (let i = 0; i < 5; i += 1) fireEvent.keyDown(stage(), { key: 'ArrowRight' });
    fireEvent.keyDown(stage(), { key: 'ArrowDown', shiftKey: true });
    fireEvent.keyDown(stage(), { key: 'Enter' });
    expect(onPinAdd).toHaveBeenLastCalledWith({ x: 0.6, y: 0.6 });
    expect(status()).toHaveTextContent('자리를 골랐습니다');
    expect(tool('위치 코멘트')).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(tool('오른쪽으로 회전'));
    fireEvent.click(tool('위치 코멘트'));
    for (let i = 0; i < 5; i += 1) fireEvent.keyDown(stage(), { key: 'ArrowRight' });
    fireEvent.keyDown(stage(), { key: ' ' });
    // 보이는 자리 (0.6, 0.5)를 90도 되돌리면 (0.5, 0.4)
    expect(onPinAdd).toHaveBeenLastCalledWith({ x: 0.5, y: 0.4 });
  });

  it('누르기: 그림 틀 안 자리를 비율로 넘기고, Esc는 그만둔다', () => {
    const onPinAdd = vi.fn();
    const { container } = render(<FileViewer name="시안.png" src={PNG} onPinAdd={onPinAdd} />);
    loadImage();
    const frame = container.querySelector<HTMLElement>('.tl-file-viewer__frame')!;
    vi.spyOn(frame, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 50,
      width: 200,
      height: 100,
      right: 300,
      bottom: 150,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    });
    // 켜기 전 누르기는 아무 일 없다
    fireEvent.click(frame, { clientX: 150, clientY: 75 });
    expect(onPinAdd).not.toHaveBeenCalled();
    fireEvent.click(tool('위치 코멘트'));
    fireEvent.click(frame, { clientX: 150, clientY: 75 });
    expect(onPinAdd).toHaveBeenCalledWith({ x: 0.25, y: 0.25 });
    fireEvent.click(tool('위치 코멘트'));
    fireEvent.keyDown(stage(), { key: 'Escape' });
    expect(status()).toHaveTextContent('위치 코멘트를 그만뒀습니다');
    expect(tool('위치 코멘트')).toHaveAttribute('aria-pressed', 'false');
    expect(onPinAdd).toHaveBeenCalledTimes(1);
  });
});

describe('FileViewer CSV · 텍스트(PR-57)', () => {
  const CSV = [
    '일자,적요,금액',
    '2026-11-02,"한빛상사, 10월분","12,480,000"',
    '2026-11-03,"메모 ""급""',
    '둘째 줄",-33000',
    '2026-11-04,카드 대금,48000',
  ].join('\r\n');
  const stage = (name: string) => screen.getByRole('group', { name });
  const line = (n: number) => document.querySelector<HTMLElement>(`tr[data-line="${n}"]`);
  const bytes = (text: string) => new TextEncoder().encode(text).buffer;
  const respond = (body: ArrayBuffer, ok = true) =>
    Promise.resolve({ ok, status: ok ? 200 : 403, arrayBuffer: () => Promise.resolve(body) });
  /** 받기 대역: 늘 body를 돌려준다 */
  const fetcher = (body: ArrayBuffer) =>
    vi.fn<(src: string, init?: RequestInit) => ReturnType<typeof respond>>(() => respond(body));

  it('CSV: 줄 번호가 있는 표. 머리줄 · 따옴표 칸 · 숫자 열 오른쪽 · 줄 수를 그린다', () => {
    render(<FileViewer name="은행거래내역.csv" size={2048} text={CSV} testID="v" />);
    expect(screen.getByTestId('v')).toHaveAttribute('data-kind', 'csv');
    expect(screen.getByText('CSV · 2KB · 5줄')).toBeInTheDocument();
    const table = screen.getByRole('table', { name: '은행거래내역.csv' });
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((th) => th.textContent),
    ).toEqual(['줄 1', '일자', '적요', '금액']);
    // 본문 3행: 줄 번호는 행 머리. 따옴표 안에서 줄이 바뀐 행은 시작 줄 번호(3)를 쓴다
    expect(
      within(table)
        .getAllByRole('rowheader')
        .map((th) => th.textContent),
    ).toEqual(['2', '3', '5']);
    expect(within(line(2)!).getAllByRole('cell')[1]).toHaveTextContent('한빛상사, 10월분');
    expect(within(line(3)!).getAllByRole('cell')[1]!.textContent).toBe('메모 "급"\r\n둘째 줄');
    // 금액 열만 숫자뿐이라 머리칸과 칸이 오른쪽에 맞는다
    expect(within(table).getByRole('columnheader', { name: '금액' })).toHaveAttribute(
      'data-numeric',
    );
    expect(within(table).getByRole('columnheader', { name: '일자' })).not.toHaveAttribute(
      'data-numeric',
    );
    expect(within(line(5)!).getAllByRole('cell')[2]).toHaveAttribute('data-numeric');
    // 넘치면 스크롤하는 영역은 이름이 있고 키보드로 닿는다
    expect(stage('표 보기 영역')).toHaveAttribute('tabindex', '0');
    expect(document.querySelector('[data-highlight]')).toBeNull();
    expect(screen.queryByRole('button', { name: '다음 강조 줄' })).toBeNull();
  });

  it('highlightLines: 그 줄의 행을 강조하고(숨은 글자 포함) 처음 강조한 줄로 영역을 스크롤한다', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      // 행은 24씩 아래에 있고 영역을 스크롤한 만큼 올라간다
      const scrolled = this.closest('.tl-file-viewer__stage');
      const top =
        Number(this.dataset['line'] ?? 0) * 24 -
        (scrolled && scrolled !== this ? scrolled.scrollTop : 0);
      return { top, bottom: top + 24, left: 0, right: 0, width: 0, height: 24 } as DOMRect;
    });
    render(<FileViewer name="은행거래내역.csv" text={CSV} highlightLines={[4, 5]} />);
    // 4번째 줄은 3번째 줄에서 시작한 행(따옴표 안 줄바꿈)에 든다
    expect(line(3)).toHaveAttribute('data-highlight');
    expect(line(5)).toHaveAttribute('data-highlight');
    expect(line(2)).not.toHaveAttribute('data-highlight');
    expect(within(line(3)!).getByRole('rowheader')).toHaveTextContent('3, 강조한 줄');
    expect(stage('표 보기 영역').scrollTop).toBe(72);
    expect(within(toolbar()).getByText('1 / 2')).toBeInTheDocument();

    fireEvent.click(tool('다음 강조 줄'));
    expect(status()).toHaveTextContent('강조한 줄 2개 중 2번째, 5번째 줄');
    expect(within(toolbar()).getByText('2 / 2')).toBeInTheDocument();
    expect(stage('표 보기 영역').scrollTop).toBe(120);
    // 끝에서 다음은 처음으로, 처음에서 이전은 끝으로 돈다
    fireEvent.click(tool('다음 강조 줄'));
    expect(status()).toHaveTextContent('강조한 줄 2개 중 1번째, 3번째 줄');
    fireEvent.click(tool('이전 강조 줄'));
    expect(status()).toHaveTextContent('강조한 줄 2개 중 2번째, 5번째 줄');
  });

  it('머리줄도 강조할 수 있고, highlightLines가 바뀌면 처음 강조한 줄로 돌아간다', () => {
    const { rerender } = render(
      <FileViewer name="은행거래내역.csv" text={CSV} highlightLines={[1, 5]} />,
    );
    expect(line(1)).toHaveAttribute('data-highlight');
    expect(within(line(1)!).getAllByRole('columnheader')[0]).toHaveTextContent('줄 1, 강조한 줄');
    fireEvent.click(tool('다음 강조 줄'));
    expect(within(toolbar()).getByText('2 / 2')).toBeInTheDocument();
    rerender(<FileViewer name="은행거래내역.csv" text={CSV} highlightLines={[2, 5]} />);
    expect(within(toolbar()).getByText('1 / 2')).toBeInTheDocument();
    // 파일에 없는 줄 번호는 무시한다
    rerender(<FileViewer name="은행거래내역.csv" text={CSV} highlightLines={[99]} />);
    expect(document.querySelector('[data-highlight]')).toBeNull();
    expect(screen.queryByRole('button', { name: '다음 강조 줄' })).toBeNull();
  });

  it('csvHeader={false}: 머리줄 없이 모든 줄이 본문이다', () => {
    render(<FileViewer name="금액.csv" text={'100,가\n200,나'} csvHeader={false} />);
    expect(screen.queryAllByRole('columnheader')).toHaveLength(0);
    expect(screen.getAllByRole('rowheader').map((th) => th.textContent)).toEqual(['1', '2']);
    expect(within(line(1)!).getAllByRole('cell')[0]).toHaveAttribute('data-numeric');
    expect(within(line(1)!).getAllByRole('cell')[1]).not.toHaveAttribute('data-numeric');
  });

  it('텍스트: 줄 번호와 한 줄씩. 빈 줄도 줄 번호를 지킨다', () => {
    render(
      <FileViewer
        name="전송 기록.log"
        text={'전송 시작\n\nTI-2611-0116 전송 실패\n'}
        highlightLines={[3]}
        testID="v"
      />,
    );
    expect(screen.getByTestId('v')).toHaveAttribute('data-kind', 'text');
    expect(screen.getByText('LOG · 3줄')).toBeInTheDocument();
    expect(screen.getByRole('table', { name: '전송 기록.log' })).toHaveAttribute(
      'data-kind',
      'text',
    );
    expect(screen.getAllByRole('rowheader').map((th) => th.textContent)).toEqual([
      '1',
      '2',
      '3, 강조한 줄',
    ]);
    expect(within(line(3)!).getByRole('cell')).toHaveTextContent('TI-2611-0116 전송 실패');
    expect(stage('글 보기 영역')).toHaveAttribute('tabindex', '0');
    // 강조한 줄이 하나여도 그 줄로 다시 가는 단추가 있다
    fireEvent.click(tool('다음 강조 줄'));
    expect(status()).toHaveTextContent('강조한 줄 1개 중 1번째, 3번째 줄');
  });

  it('text가 없으면 src를 받아 읽는다. 받는 동안 aria-busy, text가 있으면 받지 않는다', async () => {
    const fetchMock = fetcher(bytes(CSV));
    vi.stubGlobal('fetch', fetchMock);
    const { rerender } = render(<FileViewer name="은행거래내역.csv" src="/files/31" testID="v" />);
    expect(screen.getByTestId('v')).toHaveAttribute('aria-busy', 'true');
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.getByTestId('v')).not.toHaveAttribute('aria-busy');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]![0]).toBe('/files/31');
    rerender(<FileViewer name="메모.txt" src="/files/32" text="화면이 받은 내용" testID="v" />);
    expect(screen.getByRole('cell')).toHaveTextContent('화면이 받은 내용');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it('받지 못하면 오류 블록, 다시 시도로 다시 받는다', async () => {
    const onRetry = vi.fn();
    const fetchMock = fetcher(bytes(CSV)).mockImplementationOnce(() => respond(bytes(''), false));
    vi.stubGlobal('fetch', fetchMock);
    render(<FileViewer name="은행거래내역.csv" src="/files/31" onRetry={onRetry} testID="v" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('파일을 불러오지 못했습니다');
    expect(screen.getByTestId('v')).toHaveAttribute('data-state', 'error');
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('v')).not.toHaveAttribute('data-state');
    vi.unstubAllGlobals();
  });

  it('decodeFileText: UTF-8(BOM) · UTF-16 · EUC-KR(은행 CSV)을 읽는다', () => {
    expect(decodeFileText(bytes('\uFEFF일자,금액'))).toBe('일자,금액');
    expect(decodeFileText(new Uint8Array([0xc0, 0xcf, 0xc0, 0xda, 0x2c, 0x31]).buffer)).toBe(
      '일자,1',
    );
    expect(decodeFileText(new Uint8Array([0xff, 0xfe, 0x7c, 0xc7, 0x90, 0xc7]).buffer)).toBe(
      '일자',
    );
  });

  it('2,000줄이 넘으면 강조한 줄 둘레 2,000줄만 그리고 몇째 줄인지 알린다', () => {
    const text = Array.from({ length: 2500 }, (_, i) => `줄 ${i + 1}`).join('\n');
    render(<FileViewer name="긴 기록.log" text={text} highlightLines={[2400]} />);
    expect(screen.getAllByRole('rowheader')).toHaveLength(2000);
    expect(line(500)).toBeNull();
    expect(line(501)).not.toBeNull();
    expect(line(2400)).toHaveAttribute('data-highlight');
    expect(
      screen.getByText('전체 2,500줄 중 501~2,500줄을 보입니다. 나머지는 다운로드해서 확인하세요'),
    ).toBeInTheDocument();
  });

  it('빈 파일 · 큰 파일은 파일 카드(큰 파일은 받지 않는다)', () => {
    const fetchMock = fetcher(bytes(CSV));
    vi.stubGlobal('fetch', fetchMock);
    const onDownload = vi.fn();
    const { rerender } = render(<FileViewer name="빈 파일.csv" text="" onDownload={onDownload} />);
    expect(screen.getByText('내용이 없는 파일입니다')).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
    rerender(
      <FileViewer
        name="5년치 거래내역.csv"
        src="/files/40"
        size={48 * 1024 * 1024}
        onDownload={onDownload}
      />,
    );
    expect(screen.getByText('파일이 커서 미리 보지 않습니다')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(tool('다운로드'));
    expect(onDownload).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it('loading · error가 먼저다: 내용이 있어도 Skeleton · 오류 블록', () => {
    const { rerender } = render(<FileViewer name="은행거래내역.csv" text={CSV} loading />);
    expect(screen.queryByRole('table')).toBeNull();
    rerender(<FileViewer name="은행거래내역.csv" text={CSV} error="권한이 없습니다" />);
    expect(screen.getByRole('alert')).toHaveTextContent('권한이 없습니다');
    expect(screen.queryByRole('table')).toBeNull();
  });
});
