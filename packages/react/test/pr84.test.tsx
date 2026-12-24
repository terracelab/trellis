// href는 navigate를 거친다(PR-84, 단축 링크 콘솔 보강 요청): SideNav 항목 · AppShell 탭 · Button href
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppShell, Button, SideNav, TrellisProvider } from '../src/core/index.js';

const SECTIONS = [
  {
    id: 'main',
    items: [
      { id: 'links', label: '링크', icon: 'link' as const, href: '/links' },
      { id: 'docs', label: '도움말', href: 'https://example.com/help' },
      { id: 'qr', label: 'QR 코드' },
    ],
  },
];

describe('SideNav 항목 href', () => {
  it('앱 안 주소는 onNavigate를 부른 뒤 TrellisProvider navigate로 옮긴다', () => {
    const navigate = vi.fn();
    const onNavigate = vi.fn();
    render(
      <TrellisProvider navigate={navigate}>
        <SideNav sections={SECTIONS} activeId="qr" onNavigate={onNavigate} />
      </TrellisProvider>,
    );
    const links = screen.getByRole('link', { name: '링크' });
    expect(links).toHaveAttribute('href', '/links');
    // 기본 이동(문서를 다시 불러옴)을 막는다
    expect(fireEvent.click(links)).toBe(false);
    expect(onNavigate).toHaveBeenCalledWith('links');
    expect(navigate).toHaveBeenCalledWith('/links');
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it('새 탭으로 여는 누름 · 바깥 주소는 브라우저에 맡긴다', () => {
    const navigate = vi.fn();
    render(
      <TrellisProvider navigate={navigate}>
        <SideNav sections={SECTIONS} />
      </TrellisProvider>,
    );
    const links = screen.getByRole('link', { name: '링크' });
    expect(fireEvent.click(links, { metaKey: true })).toBe(true);
    expect(fireEvent.click(links, { ctrlKey: true })).toBe(true);
    expect(fireEvent.click(links, { button: 1 })).toBe(true);
    expect(fireEvent.click(screen.getByRole('link', { name: '도움말' }))).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('navigate가 없으면 보통 링크이고, href가 없는 항목은 단추다', () => {
    const onNavigate = vi.fn();
    render(<SideNav sections={SECTIONS} onNavigate={onNavigate} />);
    expect(fireEvent.click(screen.getByRole('link', { name: '링크' }))).toBe(true);
    expect(onNavigate).toHaveBeenCalledWith('links');
    fireEvent.click(screen.getByRole('button', { name: 'QR 코드' }));
    expect(onNavigate).toHaveBeenLastCalledWith('qr');
  });
});

describe('AppShell 탭 href', () => {
  const tabs = [
    { id: 'home', label: '홈', icon: 'house' as const, href: '/' },
    { id: 'links', label: '링크', icon: 'link' as const, href: '/links', count: 3 },
    { id: 'stats', label: '통계', icon: 'chart-bar' as const },
  ];

  it('주소가 있는 탭은 링크, 없는 탭은 단추다', () => {
    render(
      <AppShell brand="콘솔" tabs={tabs} activeTabId="links">
        본문
      </AppShell>,
    );
    const nav = screen.getByRole('navigation', { name: '주요 메뉴' });
    const link = screen.getByRole('link', { name: /링크/ });
    expect(nav).toContainElement(link);
    expect(link).toHaveAttribute('href', '/links');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveClass('tl-app-shell__tab');
    expect(screen.getByRole('link', { name: '홈' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('button', { name: '통계' })).toHaveClass('tl-app-shell__tab');
  });

  it('앱 안 주소는 onTabPress를 부른 뒤 navigate로 옮기고, 새 탭 누름은 그대로 둔다', () => {
    const navigate = vi.fn();
    const onTabPress = vi.fn();
    render(
      <TrellisProvider navigate={navigate}>
        <AppShell brand="콘솔" tabs={tabs} activeTabId="home" onTabPress={onTabPress}>
          본문
        </AppShell>
      </TrellisProvider>,
    );
    const link = screen.getByRole('link', { name: /링크/ });
    expect(fireEvent.click(link)).toBe(false);
    expect(onTabPress).toHaveBeenCalledWith('links');
    expect(navigate).toHaveBeenCalledWith('/links');
    navigate.mockClear();
    expect(fireEvent.click(link, { metaKey: true })).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: '통계' }));
    expect(onTabPress).toHaveBeenLastCalledWith('stats');
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe('Button href', () => {
  it('버튼 모양 링크로 그리고 앱 안 주소는 navigate로 옮긴다', () => {
    const navigate = vi.fn();
    const onPress = vi.fn();
    render(
      <TrellisProvider navigate={navigate}>
        <Button variant="primary" icon="plus" href="/links/new" onPress={onPress}>
          링크 만들기
        </Button>
      </TrellisProvider>,
    );
    const link = screen.getByRole('link', { name: '링크 만들기' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/links/new');
    expect(link).toHaveClass('tl-button');
    expect(link).toHaveAttribute('data-variant', 'primary');
    expect(link).not.toHaveAttribute('type');
    expect(screen.queryByRole('button')).toBeNull();
    expect(fireEvent.click(link)).toBe(false);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('/links/new');
    navigate.mockClear();
    expect(fireEvent.click(link, { metaKey: true })).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('바깥 주소는 새 탭으로 열고 이름 끝에 알린다', () => {
    const navigate = vi.fn();
    render(
      <TrellisProvider navigate={navigate}>
        <Button href="https://example.com/docs">문서 보기</Button>
        <Button href="/export.csv" external>
          내보내기
        </Button>
      </TrellisProvider>,
    );
    // jsdom의 이름 계산은 숨은 글자 앞 띄어쓰기를 지우기도 한다(Link 시험과 같다)
    const docs = screen.getByRole('link', { name: /^문서 보기 ?새 창에서 열림$/ });
    expect(docs).toHaveAttribute('target', '_blank');
    expect(docs).toHaveAttribute('rel', 'noopener noreferrer');
    expect(fireEvent.click(docs)).toBe(true);
    const exportLink = screen.getByRole('link', { name: /^내보내기 ?새 창에서 열림$/ });
    expect(exportLink).toHaveAttribute('target', '_blank');
    expect(fireEvent.click(exportLink)).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('disabled · loading이면 주소를 떼고 누를 수 없다', () => {
    const navigate = vi.fn();
    const onPress = vi.fn();
    const { rerender } = render(
      <TrellisProvider navigate={navigate}>
        <Button href="/links/new" disabled onPress={onPress}>
          링크 만들기
        </Button>
      </TrellisProvider>,
    );
    const link = screen.getByRole('link', { name: '링크 만들기' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('data-state', 'disabled');
    fireEvent.click(link);
    expect(onPress).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    rerender(
      <TrellisProvider navigate={navigate}>
        <Button href="/links/new" loading onPress={onPress}>
          링크 만들기
        </Button>
      </TrellisProvider>,
    );
    const busy = screen.getByRole('link', { name: /링크 만들기/ });
    expect(busy).not.toHaveAttribute('href');
    expect(busy).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(busy);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('비활성 이유가 있으면 포커스가 닿고 이유를 설명으로 읽는다', () => {
    render(
      <Button href="/links/new" disabled disabledReason="이번 달 한도를 다 썼습니다">
        링크 만들기
      </Button>,
    );
    const link = screen.getByRole('link', { name: '링크 만들기' });
    expect(link).toHaveAttribute('tabindex', '0');
    expect(link).toHaveAccessibleDescription('이번 달 한도를 다 썼습니다');
  });

  it('href가 없으면 지금처럼 button이다', () => {
    const onPress = vi.fn();
    render(<Button onPress={onPress}>저장</Button>);
    const button = screen.getByRole('button', { name: '저장' });
    expect(button).toHaveAttribute('type', 'button');
    fireEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
