import { useState } from 'react';
import { Avatar } from '../Avatar/Avatar.js';
import { Button } from '../Button/Button.js';
import { CommandPalette } from '../CommandPalette/CommandPalette.js';
import { IconButton } from '../IconButton/IconButton.js';
import { Input } from '../Input/Input.js';
import { SideNav } from '../SideNav/SideNav.js';
import { AppShell, AppShellAside } from './AppShell.js';

/** 틀 — 글로벌 바 · 사이드바 · 본문(문서 안에서는 contained) */
export function Frame() {
  return (
    <div
      style={{
        height: 'calc(var(--tl-space-64) * 6)',
        border: 'var(--tl-border-width-1) solid var(--tl-color-border-divider)',
        borderRadius: 'var(--tl-radius-lg)',
        overflow: 'hidden',
      }}
    >
      <AppShell
        fill="contained"
        brand="테라스원"
        scope={
          <Button variant="ghost" size="sm" iconEnd="chevron-down">
            테라트레이딩 본사
          </Button>
        }
        search={<Input type="search" icon="search" placeholder="통합검색" size="sm" />}
        actions={<IconButton icon="bell" label="알림" count={7} />}
        user={
          <>
            <Avatar name="김테라" size={24} decorative />
            <span>김테라 · 관리자</span>
          </>
        }
        userName="김테라"
        sidebar={
          <SideNav
            activeId="dashboard"
            sections={[
              {
                id: 'main',
                items: [
                  { id: 'dashboard', label: '대시보드', icon: 'layout-dashboard' },
                  { id: 'po', label: '발주', icon: 'file-text', count: 4 },
                ],
              },
            ]}
          />
        }
      >
        <div style={{ padding: 'var(--tl-density-gutter)' }}>본문</div>
      </AppShell>
    </div>
  );
}

/** 화면 불러오는 중 — 바 아래 진행 줄(busy). 라우터의 불러오기 상태를 그대로 넘긴다 */
export function Busy() {
  return (
    <div
      style={{
        height: 'calc(var(--tl-space-64) * 3)',
        border: 'var(--tl-border-width-1) solid var(--tl-color-border-divider)',
        borderRadius: 'var(--tl-radius-lg)',
        overflow: 'hidden',
      }}
    >
      <AppShell fill="contained" brand="테라스원" busy>
        <div style={{ padding: 'var(--tl-density-gutter)' }}>거래 내역을 불러오는 중</div>
      </AppShell>
    </div>
  );
}

/** 사용자 메뉴 — userName · userMenu만 주면 틀이 아바타 + 이름 단추를 그린다. 휴대폰 폭(640 미만)에서는 아바타 단추 하나로 줄고 같은 메뉴를 아래 시트로 연다 */
export function UserMenu() {
  return (
    <div
      style={{
        height: 'calc(var(--tl-space-64) * 3)',
        border: 'var(--tl-border-width-1) solid var(--tl-color-border-divider)',
        borderRadius: 'var(--tl-radius-lg)',
        overflow: 'hidden',
      }}
    >
      <AppShell
        fill="contained"
        brand="테라스원 인사"
        actions={
          <>
            <IconButton icon="sliders-horizontal" label="보기 설정" />
            <IconButton icon="bell" label="알림" count={3} />
          </>
        }
        userName="김재희"
        userMenu={[
          { type: 'label', label: '역할 바꾸기' },
          { id: 'role:lead', label: '팀장', icon: 'check' },
          { id: 'role:member', label: '구성원', icon: 'user' },
          { type: 'separator' },
          { id: 'logout', label: '로그아웃', icon: 'log-out' },
        ]}
      >
        <div style={{ padding: 'var(--tl-density-gutter)' }}>본문</div>
      </AppShell>
    </div>
  );
}

const tradeSections = [
  {
    id: 'main',
    items: [
      { id: 'dashboard', label: '대시보드', icon: 'layout-dashboard' as const },
      { id: 'po', label: '발주', icon: 'file-text' as const, count: 4 },
      { id: 'tax', label: '세금계산서', icon: 'receipt' as const },
    ],
  },
];

/** 사이드바 접기 — onSidebarCollapsedChange를 주면 사이드바 아래에 접기 단추가 생긴다. 접히면 틀이 SideNav에 collapsed를 넘기고 맨 위는 brandCollapsed(짧은 이름)로 바뀐다 */
export function CollapsibleSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div
      style={{
        height: 'calc(var(--tl-space-64) * 5)',
        border: 'var(--tl-border-width-1) solid var(--tl-color-border-divider)',
        borderRadius: 'var(--tl-radius-lg)',
        overflow: 'hidden',
      }}
    >
      <AppShell
        fill="contained"
        brand="테라스원"
        brandCollapsed="TO"
        sidebarCollapsed={collapsed}
        onSidebarCollapsedChange={setCollapsed}
        sidebar={<SideNav activeId="po" sections={tradeSections} />}
      >
        <div style={{ padding: 'var(--tl-density-gutter)' }}>본문</div>
      </AppShell>
    </div>
  );
}

/** 옆 칸 폭 — 옆 칸 왼쪽 가장자리 손잡이를 끌거나 ← → · Home · End로 폭을 바꾼다(320 ~ 720, 본문 560 이상). 두 번 누르거나 Enter면 기본 폭. 본문이 1024보다 좁아지면 사이드바가 저절로 접힌다 */
export function AsideWidth() {
  const [open, setOpen] = useState(true);
  const [width, setWidth] = useState(480);
  return (
    <div
      style={{
        height: 'calc(var(--tl-space-64) * 6)',
        border: 'var(--tl-border-width-1) solid var(--tl-color-border-divider)',
        borderRadius: 'var(--tl-radius-lg)',
        overflow: 'hidden',
      }}
    >
      <AppShell
        fill="contained"
        brand="테라스원"
        brandCollapsed="TO"
        defaultSidebarCollapsed={false}
        sidebar={<SideNav activeId="tax" sections={tradeSections} />}
        asideTitle="업무 도우미"
        asideOpen={open}
        onAsideOpenChange={setOpen}
        asideWidth={width}
        onAsideWidthChange={setWidth}
        aside={
          <p
            style={{
              margin: 0,
              padding: 'var(--tl-space-16)',
              color: 'var(--tl-color-fg-secondary)',
            }}
          >
            옆 칸 폭 {width}
          </p>
        }
      >
        <div style={{ padding: 'var(--tl-density-gutter)' }}>
          <Button
            icon="panel-right-open"
            aria-expanded={open}
            aria-controls="tl-app-aside"
            onPress={() => setOpen(!open)}
          >
            업무 도우미
          </Button>
        </div>
      </AppShell>
    </div>
  );
}

/** 옆 칸 — 본문 오른쪽에 붙는 칸이다. 모달이 아니라 본문을 계속 쓴다. 1024 미만에서는 아래 시트로 열린다. 블록처럼 본문 안에서 채울 때는 AppShellAside를 쓴다 */
export function Aside() {
  const [open, setOpen] = useState(true);
  return (
    <div
      style={{
        height: 'calc(var(--tl-space-64) * 6)',
        border: 'var(--tl-border-width-1) solid var(--tl-color-border-divider)',
        borderRadius: 'var(--tl-radius-lg)',
        overflow: 'hidden',
      }}
    >
      <AppShell
        fill="contained"
        brand="테라스원"
        asideTitle="업무 도우미"
        asideOpen={open}
        onAsideOpenChange={setOpen}
        asideActions={<IconButton icon="plus" size="sm" label="새 대화" />}
        aside={
          <p
            style={{
              margin: 0,
              padding: 'var(--tl-space-16)',
              color: 'var(--tl-color-fg-secondary)',
            }}
          >
            보고 있는 문서 3건에 대해 묻습니다
          </p>
        }
      >
        <div style={{ padding: 'var(--tl-density-gutter)' }}>
          <Button
            icon="panel-right-open"
            aria-expanded={open}
            aria-controls="tl-app-aside"
            onPress={() => setOpen(!open)}
          >
            업무 도우미
          </Button>
        </div>
      </AppShell>
    </div>
  );
}

/** 옆 칸 처음 폭 — 본문 안 AppShellAside의 size로 옆 칸마다 처음 폭을 정한다(md 400 · lg 520). 단계가 다른 옆 칸이 열리면 손잡이로 바꾼 폭을 걷고 그 옆 칸의 처음 폭으로 연다 */
export function AsideSize() {
  const [panel, setPanel] = useState<'memo' | 'member' | null>('member');
  const memo = panel === 'memo';
  return (
    <div
      style={{
        height: 'calc(var(--tl-space-64) * 6)',
        border: 'var(--tl-border-width-1) solid var(--tl-color-border-divider)',
        borderRadius: 'var(--tl-radius-lg)',
        overflow: 'hidden',
      }}
    >
      <AppShell fill="contained" brand="테라스원">
        <div
          style={{
            padding: 'var(--tl-density-gutter)',
            display: 'flex',
            gap: 'var(--tl-space-8)',
          }}
        >
          <Button
            icon="pen-line"
            aria-expanded={panel === 'memo'}
            aria-controls="tl-app-aside"
            onPress={() => setPanel(memo ? null : 'memo')}
          >
            메모
          </Button>
          <Button
            icon="user"
            aria-expanded={panel === 'member'}
            aria-controls="tl-app-aside"
            onPress={() => setPanel(panel === 'member' ? null : 'member')}
          >
            회원 상세
          </Button>
        </div>
        <AppShellAside
          title={memo ? '메모' : '회원 상세'}
          size={memo ? 'md' : 'lg'}
          open={panel !== null}
          onOpenChange={(open) => {
            if (!open) setPanel(null);
          }}
        >
          <p
            style={{
              margin: 0,
              padding: 'var(--tl-space-16)',
              color: 'var(--tl-color-fg-secondary)',
            }}
          >
            {memo
              ? '짧은 메모는 처음 폭 400(md)으로 엽니다'
              : '회원 정보와 문의 대화를 함께 보는 칸은 처음 폭 520(lg)으로 엽니다'}
          </p>
        </AppShellAside>
      </AppShell>
    </div>
  );
}

const paletteGroups = [
  {
    id: 'screens',
    label: '화면',
    items: [
      { id: 'members', label: '회원 목록', icon: 'users' as const },
      { id: 'claims', label: '환불 문의', icon: 'receipt' as const, meta: '3건' },
      { id: 'reports', label: '신고 처리', icon: 'flag' as const },
    ],
  },
];

/** 검색 · 이동 — onSearchOpen을 주면 위 바 가운데에 검색 단추가 생긴다. 누르거나 ⌘K · Ctrl+K로 팔레트가 열리고, 닫으면 포커스가 단추로 돌아온다. 1024 미만에서는 오른쪽 아이콘 단추 */
export function SearchPalette() {
  const [open, setOpen] = useState(false);
  return (
    <div
      style={{
        height: 'calc(var(--tl-space-64) * 3)',
        border: 'var(--tl-border-width-1) solid var(--tl-color-border-divider)',
        borderRadius: 'var(--tl-radius-lg)',
        overflow: 'hidden',
      }}
    >
      <AppShell
        fill="contained"
        brand="서비스 관리자"
        onSearchOpen={() => setOpen(true)}
        actions={<IconButton icon="bell" label="알림" count={2} />}
        userName="한지원"
      >
        <div style={{ padding: 'var(--tl-density-gutter)' }}>본문</div>
        <CommandPalette open={open} onOpenChange={setOpen} groups={paletteGroups} filter />
      </AppShell>
    </div>
  );
}
