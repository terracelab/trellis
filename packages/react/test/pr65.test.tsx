// FileViewer 영상 · 워터마크(PR-65, 서비스 관리자 보강 요청): kind video · poster · 내려받기 끔 · 만료 주소 다시 받기 · watermark
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FileViewer } from '../src/core/index.js';

const NAME = '신고 영상 0412.mp4';
const OLD = 'https://files.example/v/0412.mp4?sig=old';
const NEW = 'https://files.example/v/0412.mp4?sig=new';
const PNG = 'data:image/png;base64,iVBORw0KGgo=';
const MARK = '열람 한지원 · 2026-12-13 14:02';

const video = () => document.querySelector('video')!;

/** jsdom은 영상을 틀지 않는다. 보던 시각 · 재생 여부를 붙인다 */
function playing(el: HTMLVideoElement, time: number, paused = false) {
  Object.defineProperty(el, 'currentTime', { configurable: true, writable: true, value: time });
  Object.defineProperty(el, 'paused', { configurable: true, value: paused });
  Object.defineProperty(el, 'ended', { configurable: true, value: false });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('영상', () => {
  it('video/* · mp4는 영상으로 틀고 포스터 · 재생 도구 · 이름을 둔다', () => {
    render(<FileViewer name={NAME} src={OLD} poster="poster.jpg" />);
    const el = video();
    expect(el).toHaveAttribute('src', OLD);
    expect(el).toHaveAttribute('poster', 'poster.jpg');
    expect(el).toHaveAttribute('controls');
    expect(el).toHaveAttribute('preload', 'metadata');
    expect(el).toHaveAccessibleName(NAME);
    expect(el.closest('.tl-file-viewer')).toHaveAttribute('data-kind', 'video');
    // 내려받기는 기본으로 켜져 있다
    expect(el).not.toHaveAttribute('controlslist');
    expect(screen.getByRole('button', { name: '다운로드' })).toBeInTheDocument();
  });

  it('downloadable=false: 도구 줄 다운로드 · 재생 도구 다운로드 · 오른쪽 클릭 메뉴를 끈다', () => {
    render(<FileViewer name={NAME} src={OLD} downloadable={false} />);
    const el = video();
    expect(el.getAttribute('controlslist')).toBe('nodownload');
    expect(screen.queryByRole('button', { name: '다운로드' })).toBeNull();
    // fireEvent는 preventDefault가 불리면 false를 돌려준다
    expect(fireEvent.contextMenu(el)).toBe(false);
  });

  it('주소가 만료되면 refreshSrc로 새 주소를 받아 보던 시각에서 이어 튼다', async () => {
    const refreshSrc = vi.fn().mockResolvedValue(NEW);
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    render(<FileViewer name={NAME} src={OLD} refreshSrc={refreshSrc} />);
    playing(video(), 42.5);
    await act(async () => {
      fireEvent.error(video());
    });
    expect(refreshSrc).toHaveBeenCalledTimes(1);
    const reopened = video();
    expect(reopened).toHaveAttribute('src', NEW);
    fireEvent.loadedMetadata(reopened);
    expect(reopened.currentTime).toBe(42.5);
    expect(play).toHaveBeenCalledTimes(1);
    // 오류 블록은 서지 않는다
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('멈춰 있던 영상은 시각만 옮기고 틀지 않는다', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    render(<FileViewer name={NAME} src={OLD} refreshSrc={() => Promise.resolve(NEW)} />);
    playing(video(), 12, true);
    await act(async () => {
      fireEvent.error(video());
    });
    fireEvent.loadedMetadata(video());
    expect(video().currentTime).toBe(12);
    expect(play).not.toHaveBeenCalled();
  });

  it('새 주소도 실패하면 오류 블록, 다시 시도는 다시 받기부터 밟는다', async () => {
    const refreshSrc = vi.fn().mockResolvedValue(NEW);
    render(<FileViewer name={NAME} src={OLD} refreshSrc={refreshSrc} />);
    await act(async () => {
      fireEvent.error(video());
    });
    await act(async () => {
      fireEvent.error(video());
    });
    expect(refreshSrc).toHaveBeenCalledTimes(1);
    expect(video()).toBeNull();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(video()).toHaveAttribute('src', NEW);
    await act(async () => {
      fireEvent.error(video());
    });
    expect(refreshSrc).toHaveBeenCalledTimes(2);
  });

  it('재생 준비를 마치면 다음 만료에서 다시 받는다', async () => {
    let n = 0;
    const refreshSrc = vi.fn(() => Promise.resolve(`${NEW}&n=${(n += 1)}`));
    render(<FileViewer name={NAME} src={OLD} refreshSrc={refreshSrc} />);
    await act(async () => {
      fireEvent.error(video());
    });
    fireEvent.canPlay(video());
    await act(async () => {
      fireEvent.error(video());
    });
    expect(refreshSrc).toHaveBeenCalledTimes(2);
    expect(video()).toHaveAttribute('src', `${NEW}&n=2`);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('refreshSrc가 없거나 거부하면 처음 실패에서 오류 블록', async () => {
    const { unmount } = render(<FileViewer name={NAME} src={OLD} />);
    fireEvent.error(video());
    expect(screen.getByRole('alert')).toBeInTheDocument();
    unmount();
    render(
      <FileViewer name={NAME} src={OLD} refreshSrc={() => Promise.reject(new Error('403'))} />,
    );
    await act(async () => {
      fireEvent.error(video());
    });
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('src가 바뀌면 다시 받은 주소를 버린다', async () => {
    const { rerender } = render(
      <FileViewer name={NAME} src={OLD} refreshSrc={() => Promise.resolve(NEW)} />,
    );
    await act(async () => {
      fireEvent.error(video());
    });
    expect(video()).toHaveAttribute('src', NEW);
    rerender(
      <FileViewer name="다른 영상.webm" src="other.webm" refreshSrc={() => Promise.resolve(NEW)} />,
    );
    expect(video()).toHaveAttribute('src', 'other.webm');
  });
});

describe('워터마크', () => {
  it('그림 위에 글자를 반복하고 읽히지 않으며 누르기를 막지 않는다', () => {
    render(<FileViewer name="신고 사진.png" src={PNG} watermark={MARK} />);
    const layer = document.querySelector('.tl-file-viewer__watermark')!;
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    const texts = layer.querySelectorAll('.tl-file-viewer__watermark-text');
    expect(texts.length).toBeGreaterThan(1);
    // 글자는 CSS 내용(::before)이라 페이지 찾기 · 복사에 걸리지 않는다
    texts.forEach((t) => expect(t).toHaveAttribute('data-text', MARK));
    expect(layer.textContent).toBe('');
    // 보기 영역 밖(겹치는 층)이라 영역이 스크롤해도 제자리다
    expect(layer.parentElement).toHaveClass('tl-file-viewer__view');
    expect(screen.getByRole('group', { name: '그림 보기 영역' })).not.toContainElement(
      layer as HTMLElement,
    );
    // 그림 이름 · 도구는 그대로
    expect(screen.getByRole('img')).toHaveAccessibleName('신고 사진.png');
  });

  it('영상에는 워터마크와 함께 전체 화면 · 화면 속 화면 · 다른 기기 보내기를 끈다', () => {
    render(<FileViewer name={NAME} src={OLD} watermark={MARK} downloadable={false} />);
    const el = video();
    expect(el.getAttribute('controlslist')).toBe('nodownload nofullscreen noremoteplayback');
    expect(el).toHaveAttribute('disablepictureinpicture');
    expect(el).toHaveAttribute('disableremoteplayback');
    expect(document.querySelector('.tl-file-viewer__watermark')).not.toBeNull();
  });

  it('controlsList를 모르는 브라우저: 영상이 전체 화면 · 화면 속 화면에 들어가면 바로 나온다', () => {
    const exitFullscreen = vi.fn(() => Promise.resolve());
    const exitPip = vi.fn(() => Promise.resolve());
    Object.assign(document, { exitFullscreen, exitPictureInPicture: exitPip });
    const { unmount } = render(<FileViewer name={NAME} src={OLD} watermark={MARK} />);
    const el = video();
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: el });
    fireEvent(document, new Event('fullscreenchange'));
    expect(exitFullscreen).toHaveBeenCalledTimes(1);
    Object.defineProperty(document, 'pictureInPictureElement', { configurable: true, value: el });
    fireEvent(el, new Event('enterpictureinpicture'));
    expect(exitPip).toHaveBeenCalledTimes(1);
    unmount();
    // 워터마크가 없으면 막지 않는다
    render(<FileViewer name={NAME} src={OLD} />);
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: video() });
    fireEvent(document, new Event('fullscreenchange'));
    expect(exitFullscreen).toHaveBeenCalledTimes(1);
    Reflect.deleteProperty(document, 'fullscreenElement');
    Reflect.deleteProperty(document, 'pictureInPictureElement');
  });

  it('글꼴이 늦게 내려와 마디 폭만 바뀌어도 다시 재어 엇갈림을 맞춘다', () => {
    const observers: { cb: ResizeObserverCallback; targets: Element[] }[] = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        targets: Element[] = [];
        constructor(public cb: ResizeObserverCallback) {
          observers.push(this);
        }
        observe(el: Element) {
          this.targets.push(el);
        }
        unobserve() {}
        disconnect() {}
      },
    );
    let width = 100;
    const isText = (el: HTMLElement) => el.classList.contains('tl-file-viewer__watermark-text');
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return isText(this) ? width : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return isText(this) ? 20 : 0;
    });
    render(<FileViewer name="신고 사진.png" src={PNG} watermark={MARK} />);
    const layer = document.querySelector<HTMLElement>('.tl-file-viewer__watermark')!;
    const shift = () => layer.style.getPropertyValue('--tl-file-viewer-watermark-shift');
    expect(shift()).toBe('50px');
    // 층 크기는 그대로, 첫 마디 폭만 바뀐다(대체 글꼴 → 웹 글꼴)
    const sample = layer.querySelector('.tl-file-viewer__watermark-text')!;
    const watcher = observers.find((o) => o.targets.includes(sample));
    expect(watcher).toBeDefined();
    width = 120;
    act(() => watcher!.cb([], watcher as unknown as ResizeObserver));
    expect(shift()).toBe('60px');
  });

  it('PDF · CSV · 파일 카드 · 오류 · 빈 글자에는 얹지 않는다', () => {
    const cases = [
      <FileViewer key="pdf" name="보고서.pdf" src="a.pdf" watermark={MARK} />,
      <FileViewer key="csv" name="내역.csv" text={'a,b\n1,2'} watermark={MARK} />,
      <FileViewer key="other" name="자료.zip" src="a.zip" watermark={MARK} />,
      <FileViewer key="error" name="사진.png" src={PNG} error="권한이 없습니다" watermark={MARK} />,
      <FileViewer key="blank" name="사진.png" src={PNG} watermark="  " />,
      <FileViewer key="none" name="사진.png" src={PNG} />,
    ];
    for (const ui of cases) {
      const { unmount } = render(ui);
      expect(document.querySelector('.tl-file-viewer__watermark')).toBeNull();
      unmount();
    }
  });
});
