// 모션 카탈로그의 미니어처 데모(PD-11). 항목 id → 그리는 법.
// 시간 · 가속은 여기에 적지 않는다. MotionDemo가 카탈로그 데이터에서 CSS 변수로 내리고 motion.css가 그 변수만 쓴다.
// 버튼 안에 들어가므로 전부 span · svg로 그린다. 도형의 크기와 자리는 무대 폭 비율(cqi)이다.
import { Icon } from '@terracelab/trellis-react';
import type { CSSProperties, ReactNode } from 'react';

export interface DemoDef {
  /** loop = 늘 반복, toggle = 두 상태를 오간다, run = 한 번 재생(쉬는 모습이 끝 상태) */
  mode: 'loop' | 'toggle' | 'run';
  /** toggle에서 쉬는 모습이 '보이는' 상태. 퇴장 → 등장 순서로 재생하고 사이를 짧게 둔다 */
  rest?: 'shown';
  /** toggle 단계 수(기본 1). 2면 1 → 2 → 0 */
  steps?: 2;
  /** 손가락 · 스크롤을 흉내 내는 구간이 있다 */
  gesture?: boolean;
  render: () => ReactNode;
}

type Tone = 'strong' | 'accent' | 'on' | 'inverse' | 'danger';
const Line = ({ w, tone }: { w?: number; tone?: Tone }) => (
  <span className="tl-site-m-line" data-w={w} data-tone={tone} />
);
const Bone = ({ w, shape, fx }: { w?: number; shape?: 'circle'; fx?: 'shine' | 'breathe' }) => (
  <span
    className="tl-site-m-bone"
    data-w={w}
    data-shape={shape}
    data-fx={fx}
    data-loop={fx ? '' : undefined}
  />
);
const Ring = ({ size, tone, slot }: { size?: 'sm'; tone?: 'on'; slot?: 'a' }) => (
  <span
    className="tl-site-m-ring"
    data-size={size}
    data-tone={tone}
    data-slot={slot}
    data-loop=""
  />
);
const Center = ({ children, dir }: { children: ReactNode; dir?: 'row' }) => (
  <span className="tl-site-m-center" data-dir={dir}>
    {children}
  </span>
);
/** 작은 화면: 제목 줄과 본문 줄 */
const Page = ({ children }: { children?: ReactNode }) => (
  <span className="tl-site-m-page">
    <Line w={40} tone="strong" />
    <Line />
    <Line w={80} />
    <Line w={60} />
    {children}
  </span>
);
const Item = ({ tone, children }: { tone?: 'accent'; children?: ReactNode }) => (
  <span className="tl-site-m-item">
    <span className="tl-site-m-mark" data-tone={tone} />
    <Line w={60} />
    {children}
  </span>
);
const Chevron = () => (
  <svg className="tl-site-m-chev" viewBox="0 0 10 10" aria-hidden="true">
    <path d="M3.5 2 6.5 5 3.5 8" />
  </svg>
);
const Check = () => (
  <svg className="tl-site-m-check" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2.6 6.3 5 8.7 9.5 3.6" pathLength={1} />
  </svg>
);
const Dim = () => <span className="tl-site-m-dim tl-site-m-fx" data-from="fade" />;
const Dots = () => (
  <span className="tl-site-m-dots">
    <span data-loop="" />
    <span data-loop="" />
    <span data-loop="" />
  </span>
);
/** 프로필 줄. bones면 자리 표시 */
const Profile = ({ bones, fx }: { bones?: boolean; fx?: 'shine' | 'breathe' }) => (
  <span className="tl-site-m-col">
    <span className="tl-site-m-row">
      {bones ? <Bone shape="circle" fx={fx} /> : <span className="tl-site-m-avatar" />}
      <span className="tl-site-m-col">
        {bones ? <Bone w={70} fx={fx} /> : <Line w={70} tone="strong" />}
        {bones ? <Bone w={50} fx={fx} /> : <Line w={50} />}
      </span>
    </span>
    {bones ? <Bone fx={fx} /> : <Line />}
    {bones ? <Bone w={80} fx={fx} /> : <Line w={80} />}
  </span>
);
/** 작은 앱 틀: 위 바 · 메뉴 열 · 본문 */
const Shell = ({ children, bar }: { children?: ReactNode; bar?: ReactNode }) => (
  <span className="tl-site-m-shell">
    <span className="tl-site-m-shell__bar">
      <Line w={20} tone="strong" />
      {bar}
    </span>
    <span className="tl-site-m-shell__nav">
      {[0, 1, 2, 3].map((i) => (
        <span className="tl-site-m-row" key={i}>
          <span className="tl-site-m-mark" data-tone={i === 0 ? 'accent' : undefined} />
          <Line w={60} />
        </span>
      ))}
    </span>
    <span className="tl-site-m-shell__main">{children}</span>
  </span>
);
/** 작은 표: 머리 줄과 행. 행은 children */
const Table = ({ children, head }: { children: ReactNode; head?: ReactNode }) => (
  <span className="tl-site-m-table">
    <span className="tl-site-m-table__head">
      <Line w={30} tone="strong" />
      {head}
    </span>
    {children}
  </span>
);
const Cells = () => (
  <>
    <Line w={70} />
    <Line w={50} />
    <Line w={40} />
  </>
);

/** 컨페티 조각: 가운데에서 고르게 퍼지는 방향. 각도와 거리는 조각 번호에서 계산한다 */
const CONFETTI_PIECES = 12;
const CONFETTI = Array.from({ length: CONFETTI_PIECES }, (_, i) => {
  const angle = (i / CONFETTI_PIECES) * Math.PI * 2;
  const reach = i % 2 ? 1 : 0.7;
  return {
    x: Math.cos(angle) * reach,
    y: Math.sin(angle) * reach,
    hue: (i % 5) + 1,
    turn: i % 2 ? 1 : -1,
  };
});

export const DEMOS: Record<string, DemoDef> = {
  // ── 로딩 · 대기 ──
  spinner: {
    mode: 'loop',
    render: () => (
      <Center>
        <Ring />
      </Center>
    ),
  },
  skeleton: {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-box tl-site-m-swap">
          <span className="tl-site-m-swap__a">
            <Profile bones />
          </span>
          <span className="tl-site-m-swap__b">
            <Profile />
          </span>
        </span>
      </Center>
    ),
  },
  shimmer: {
    mode: 'loop',
    render: () => (
      <Center>
        <span className="tl-site-m-box">
          <Profile bones fx="shine" />
        </span>
      </Center>
    ),
  },
  pulse: {
    mode: 'loop',
    render: () => (
      <Center>
        <Table>
          {[0, 1, 2].map((i) => (
            <span className="tl-site-m-table__row" key={i}>
              <Bone w={70} fx="breathe" />
              <Bone w={50} fx="breathe" />
              <Bone w={40} fx="breathe" />
            </span>
          ))}
        </Table>
      </Center>
    ),
  },
  'dot-loading': {
    mode: 'loop',
    render: () => (
      <Center>
        <span className="tl-site-m-dots" data-kind="grow">
          <span data-loop="" />
          <span data-loop="" />
          <span data-loop="" />
        </span>
      </Center>
    ),
  },
  'progress-bar': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-meter">
          <Line w={30} tone="strong" />
          <span className="tl-site-m-track">
            <span className="tl-site-m-fill" />
          </span>
        </span>
      </Center>
    ),
  },
  'indeterminate-progress': {
    mode: 'loop',
    render: () => (
      <Center>
        <span className="tl-site-m-box" data-flush="">
          <span className="tl-site-m-track" data-edge="">
            <span className="tl-site-m-sweep" data-loop="" />
          </span>
          <Line w={40} tone="strong" />
          <Line />
          <Line w={70} />
        </span>
      </Center>
    ),
  },
  'circular-progress': {
    mode: 'toggle',
    render: () => (
      <Center>
        <svg className="tl-site-m-circle" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx={20} cy={20} r={16} />
          <circle cx={20} cy={20} r={16} pathLength={100} />
        </svg>
      </Center>
    ),
  },
  'step-progress': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-steps">
          <span className="tl-site-m-steps__dot" data-at="1" />
          <span className="tl-site-m-steps__bar" data-at="1" />
          <span className="tl-site-m-steps__dot" data-at="2" />
          <span className="tl-site-m-steps__bar" data-at="2" />
          <span className="tl-site-m-steps__dot" data-at="3" />
        </span>
      </Center>
    ),
  },
  'button-loading': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-btn tl-site-m-swap" data-tone="primary">
          <span className="tl-site-m-swap__a">
            <Line w={50} tone="on" />
          </span>
          <span className="tl-site-m-swap__b">
            <Ring size="sm" tone="on" slot="a" />
          </span>
        </span>
      </Center>
    ),
  },
  'pull-to-refresh': {
    mode: 'toggle',
    gesture: true,
    render: () => (
      <>
        <span className="tl-site-m-pull">
          <Ring size="sm" slot="a" />
        </span>
        <span className="tl-site-m-list" data-top="">
          <Item />
          <Item />
          <Item />
          <Item />
        </span>
      </>
    ),
  },
  'infinite-scroll-loader': {
    mode: 'toggle',
    render: () => (
      <span className="tl-site-m-list" data-top="">
        <Item />
        <Item />
        <span className="tl-site-m-swap">
          <span className="tl-site-m-swap__a">
            <span className="tl-site-m-more">
              <Ring size="sm" slot="a" />
            </span>
          </span>
          <span className="tl-site-m-swap__b tl-site-m-list">
            <Item />
            <Item />
          </span>
        </span>
      </span>
    ),
  },
  'scroll-progress': {
    mode: 'toggle',
    gesture: true,
    render: () => (
      <>
        <span className="tl-site-m-track" data-top="">
          <span className="tl-site-m-fill" />
        </span>
        <span className="tl-site-m-page" data-long="">
          <Line w={40} tone="strong" />
          <Line />
          <Line w={80} />
          <Line w={60} />
          <Line />
          <Line w={70} />
          <Line w={40} tone="strong" />
          <Line />
          <Line w={80} />
          <Line w={50} />
        </span>
      </>
    ),
  },
  'typing-indicator': {
    mode: 'loop',
    render: () => (
      <span className="tl-site-m-chat">
        <span className="tl-site-m-bubble" data-side="me">
          <Line tone="on" />
        </span>
        <span className="tl-site-m-bubble">
          <Dots />
        </span>
      </span>
    ),
  },
  'streaming-text': {
    mode: 'run',
    render: () => (
      <span className="tl-site-m-chat">
        <span className="tl-site-m-bubble" data-side="me">
          <Line tone="on" />
        </span>
        <span className="tl-site-m-bubble" data-wide="">
          <span className="tl-site-m-stream">
            <Line />
          </span>
          <span className="tl-site-m-stream">
            <Line />
          </span>
          <span className="tl-site-m-stream" data-last="">
            <Line w={50} />
            <span className="tl-site-m-caret" data-loop="" />
          </span>
        </span>
      </span>
    ),
  },
  'delayed-appear': {
    mode: 'run',
    render: () => (
      <Center>
        <span className="tl-site-m-box">
          <span className="tl-site-m-late">
            <Profile bones />
          </span>
        </span>
      </Center>
    ),
  },
  'route-progress': {
    mode: 'loop',
    render: () => (
      <Shell
        bar={
          <span className="tl-site-m-track" data-under="">
            <span className="tl-site-m-sweep" data-loop="" />
          </span>
        }
      >
        <Line w={40} tone="strong" />
        <Line />
        <Line w={70} />
      </Shell>
    ),
  },

  // ── 등장 · 퇴장 ──
  fade: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <Center>
        <span className="tl-site-m-box tl-site-m-fx" data-from="fade">
          <Line w={40} tone="strong" />
          <Line />
          <Line w={70} />
        </span>
      </Center>
    ),
  },
  'scale-in': {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <Center>
        <span className="tl-site-m-box tl-site-m-fx" data-from="scale" data-raised="">
          <Line w={40} tone="strong" />
          <Line />
          <Line w={70} />
        </span>
      </Center>
    ),
  },
  slide: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <Center>
        <span className="tl-site-m-box tl-site-m-fx" data-from="slide">
          <Line w={40} tone="strong" />
          <Line />
          <Line w={70} />
        </span>
      </Center>
    ),
  },
  collapse: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <span className="tl-site-m-page" data-gap="sm">
        <span className="tl-site-m-box" data-fill="" data-tight="">
          <span className="tl-site-m-row">
            <Line w={50} tone="strong" />
            <span className="tl-site-m-turn" data-open="">
              <Chevron />
            </span>
          </span>
          <span className="tl-site-m-fold">
            <span className="tl-site-m-fold__in">
              <Line />
              <Line w={80} />
              <Line w={60} />
            </span>
          </span>
        </span>
        <span className="tl-site-m-box" data-fill="">
          <Line w={40} tone="strong" />
        </span>
      </span>
    ),
  },
  'chevron-rotate': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-tree">
          <span className="tl-site-m-row">
            <span className="tl-site-m-turn">
              <Chevron />
            </span>
            <span className="tl-site-m-mark" data-tone="accent" />
            <Line w={50} tone="strong" />
          </span>
          <span className="tl-site-m-fold" data-rest="closed">
            <span className="tl-site-m-fold__in" data-indent="">
              <span className="tl-site-m-row">
                <span className="tl-site-m-mark" />
                <Line w={60} />
              </span>
              <span className="tl-site-m-row">
                <span className="tl-site-m-mark" />
                <Line w={40} />
              </span>
            </span>
          </span>
          <span className="tl-site-m-row">
            <span className="tl-site-m-turn" data-still="">
              <Chevron />
            </span>
            <span className="tl-site-m-mark" />
            <Line w={40} tone="strong" />
          </span>
        </span>
      </Center>
    ),
  },
  stagger: {
    mode: 'run',
    render: () => (
      <Center>
        <span className="tl-site-m-list" data-seq="">
          <Item />
          <Item />
          <Item />
          <Item />
        </span>
      </Center>
    ),
  },
  'list-insert-remove': {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <span className="tl-site-m-list" data-top="" data-slots="">
        <span className="tl-site-m-slot">
          <Item />
        </span>
        <span className="tl-site-m-fold">
          <span className="tl-site-m-slot tl-site-m-fold__in">
            <Item tone="accent" />
          </span>
        </span>
        <span className="tl-site-m-slot">
          <Item />
        </span>
        <span className="tl-site-m-slot">
          <Item />
        </span>
      </span>
    ),
  },
  'layout-reorder': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-list" data-swap="">
          <Item tone="accent" />
          <Item />
          <Item />
        </span>
      </Center>
    ),
  },

  // ── 오버레이 ──
  modal: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <>
        <Page />
        <Dim />
        <Center>
          <span className="tl-site-m-box tl-site-m-fx" data-from="scale" data-raised="" data-w="sm">
            <Line w={50} tone="strong" />
            <Line />
            <span className="tl-site-m-row" data-end="">
              <span className="tl-site-m-pill" />
              <span className="tl-site-m-pill" data-tone="accent" />
            </span>
          </span>
        </Center>
      </>
    ),
  },
  'bottom-sheet': {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <>
        <Page />
        <Dim />
        <span className="tl-site-m-sheet tl-site-m-fx" data-from="bottom">
          <span className="tl-site-m-grab" />
          <Line w={40} tone="strong" />
          <Line />
          <Line w={70} />
        </span>
      </>
    ),
  },
  drawer: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <>
        <Page />
        <Dim />
        <span className="tl-site-m-side tl-site-m-fx" data-from="right">
          <Line w={50} tone="strong" />
          <Line />
          <Line w={80} />
          <Line w={60} />
        </span>
      </>
    ),
  },
  popover: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <span className="tl-site-m-page">
        <span className="tl-site-m-btn" data-size="sm">
          <Line w={50} />
        </span>
        <span
          className="tl-site-m-menu tl-site-m-fx"
          data-from="scale-subtle"
          data-origin="top-left"
        >
          <Line w={70} />
          <Line w={50} tone="strong" />
          <Line w={60} />
        </span>
        <Line />
        <Line w={80} />
        <Line w={60} />
      </span>
    ),
  },
  tooltip: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <Center>
        <span className="tl-site-m-tip tl-site-m-fx" data-from="scale" data-origin="bottom">
          <Line tone="inverse" />
        </span>
        <span className="tl-site-m-iconbtn">
          <Icon name="bell" size={16} />
        </span>
      </Center>
    ),
  },
  backdrop: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <>
        <Page />
        <Dim />
      </>
    ),
  },
  toast: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <>
        <Page />
        <span className="tl-site-m-toast tl-site-m-fx" data-from="toast">
          <span className="tl-site-m-mark" data-tone="success" />
          <Line w={70} />
        </span>
      </>
    ),
  },
  'toast-stack': {
    mode: 'toggle',
    render: () => (
      <>
        <Page />
        <span className="tl-site-m-toast" data-layer="back">
          <span className="tl-site-m-mark" data-tone="success" />
          <Line w={70} />
        </span>
        <span className="tl-site-m-toast" data-layer="front">
          <span className="tl-site-m-mark" data-tone="success" />
          <Line w={50} />
        </span>
      </>
    ),
  },
  snackbar: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <>
        <Page />
        <span className="tl-site-m-snack tl-site-m-fx" data-from="toast">
          <Line w={50} tone="inverse" />
          <Line w={20} tone="accent" />
        </span>
      </>
    ),
  },
  banner: {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <span className="tl-site-m-page" data-gap="none">
        <span className="tl-site-m-fold">
          <span className="tl-site-m-slot tl-site-m-fold__in">
            <span className="tl-site-m-banner">
              <span className="tl-site-m-mark" data-tone="info" />
              <Line w={70} />
            </span>
          </span>
        </span>
        <span className="tl-site-m-col" data-gap="md">
          <Line w={40} tone="strong" />
          <Line />
          <Line w={80} />
          <Line w={60} />
        </span>
      </span>
    ),
  },

  // ── 화면 전환 · 내비게이션 ──
  'push-pop': {
    mode: 'toggle',
    render: () => (
      <>
        <span className="tl-site-m-screen" data-layer="under">
          <span className="tl-site-m-list" data-top="">
            <Item />
            <Item tone="accent" />
            <Item />
            <Item />
          </span>
        </span>
        <span className="tl-site-m-screen" data-layer="over">
          <Page />
        </span>
      </>
    ),
  },
  'cross-fade': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-box tl-site-m-swap" data-tall="">
          <span className="tl-site-m-swap__a tl-site-m-col">
            <Line w={40} tone="strong" />
            <Line />
            <Line w={80} />
            <Line w={60} />
          </span>
          <span className="tl-site-m-swap__b tl-site-m-bars">
            <span data-h="40" />
            <span data-h="70" />
            <span data-h="50" />
            <span data-h="90" />
            <span data-h="60" />
          </span>
        </span>
      </Center>
    ),
  },
  'shared-element': {
    mode: 'toggle',
    render: () => (
      <>
        <span className="tl-site-m-hero" />
        <span className="tl-site-m-swap" data-cover="">
          <span className="tl-site-m-swap__a tl-site-m-heroside">
            <Line w={70} tone="strong" />
            <Line w={50} />
            <span className="tl-site-m-list" data-under="">
              <Item />
              <Item />
            </span>
          </span>
          <span className="tl-site-m-swap__b tl-site-m-herobody">
            <Line w={50} tone="strong" />
            <Line />
            <Line w={70} />
          </span>
        </span>
      </>
    ),
  },
  'page-enter': {
    mode: 'run',
    render: () => (
      <Shell>
        <span className="tl-site-m-col tl-site-m-arrive" data-gap="md">
          <Line w={40} tone="strong" />
          <Line />
          <Line w={80} />
          <Line w={60} />
        </span>
      </Shell>
    ),
  },
  'tab-indicator': {
    mode: 'toggle',
    render: () => (
      <span className="tl-site-m-page">
        <span className="tl-site-m-tabs">
          <span>
            <Line w={60} />
          </span>
          <span>
            <Line w={60} />
          </span>
          <span>
            <Line w={60} />
          </span>
          <span className="tl-site-m-tabs__bar" />
        </span>
        <Line />
        <Line w={80} />
        <Line w={60} />
      </span>
    ),
  },
  'segmented-control': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-segmented">
          <span className="tl-site-m-segmented__thumb" />
          <span>
            <Line w={50} tone="strong" />
          </span>
          <span>
            <Line w={50} tone="strong" />
          </span>
          <span>
            <Line w={50} tone="strong" />
          </span>
        </span>
      </Center>
    ),
  },
  'page-indicator': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-box" data-w="sm">
          <Line w={40} tone="strong" />
          <Line />
          <Line w={70} />
        </span>
        <span className="tl-site-m-pager">
          <span />
          <span />
          <span />
          <span />
          <span className="tl-site-m-pager__on" />
        </span>
      </Center>
    ),
  },
  carousel: {
    mode: 'toggle',
    render: () => (
      <span className="tl-site-m-reel">
        {[0, 1, 2].map((i) => (
          <span className="tl-site-m-box" key={i}>
            <Line w={40} tone="strong" />
            <Line />
            <Line w={70} />
          </span>
        ))}
      </span>
    ),
  },
  'step-transition': {
    mode: 'toggle',
    render: () => (
      <span className="tl-site-m-page">
        <span className="tl-site-m-steps" data-size="sm">
          <span className="tl-site-m-steps__dot" data-at="1" />
          <span className="tl-site-m-steps__bar" data-at="2" />
          <span className="tl-site-m-steps__dot" data-at="3" />
        </span>
        <span className="tl-site-m-swap" data-dir="">
          <span className="tl-site-m-swap__a tl-site-m-box" data-fill="">
            <Line w={40} tone="strong" />
            <Line />
            <Line w={70} />
          </span>
          <span className="tl-site-m-swap__b tl-site-m-box" data-fill="">
            <Line w={60} tone="strong" />
            <Line w={80} />
            <Line w={50} />
          </span>
        </span>
      </span>
    ),
  },
  'sidebar-collapse': {
    mode: 'toggle',
    render: () => (
      <Shell>
        <Line w={40} tone="strong" />
        <Line />
        <Line w={70} />
      </Shell>
    ),
  },

  // ── 입력 · 선택 ──
  press: {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-btn" data-tone="primary">
          <Line w={50} tone="on" />
        </span>
      </Center>
    ),
  },
  hover: {
    mode: 'toggle',
    gesture: true,
    render: () => (
      <Center>
        <span className="tl-site-m-list">
          <Item />
          <Item />
          <Item />
        </span>
        <svg className="tl-site-m-cursor" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2 1.5 9.5 7 6 7.5 4.4 10.6Z" />
        </svg>
      </Center>
    ),
  },
  'focus-ring': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-field">
          <Line w={40} />
        </span>
        <span className="tl-site-m-field" data-ring="">
          <Line w={60} />
        </span>
      </Center>
    ),
  },
  ripple: {
    mode: 'run',
    render: () => (
      <Center>
        <span className="tl-site-m-btn" data-clip="">
          <Line w={50} tone="strong" />
          <span className="tl-site-m-ripple" />
        </span>
      </Center>
    ),
  },
  switch: {
    mode: 'toggle',
    render: () => (
      <Center dir="row">
        <span className="tl-site-m-switch">
          <span />
        </span>
        <Line w={30} />
      </Center>
    ),
  },
  checkbox: {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-choice">
          <span className="tl-site-m-tick" data-on="">
            <Check />
          </span>
          <Line w={50} />
        </span>
        <span className="tl-site-m-choice">
          <span className="tl-site-m-tick" data-live="">
            <Check />
          </span>
          <Line w={60} />
        </span>
      </Center>
    ),
  },
  'check-draw': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-choice">
          <span className="tl-site-m-tick" data-live="" data-round="" data-draw="">
            <Check />
          </span>
          <Line w={60} />
        </span>
      </Center>
    ),
  },
  radio: {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-choice">
          <span className="tl-site-m-radio" data-at="0">
            <span />
          </span>
          <Line w={50} />
        </span>
        <span className="tl-site-m-choice">
          <span className="tl-site-m-radio" data-at="1">
            <span />
          </span>
          <Line w={60} />
        </span>
      </Center>
    ),
  },
  'chip-select': {
    mode: 'toggle',
    render: () => (
      <Center dir="row">
        <span className="tl-site-m-chip" data-on="">
          <Line />
        </span>
        <span className="tl-site-m-chip" data-live="">
          <Line />
        </span>
        <span className="tl-site-m-chip">
          <Line />
        </span>
      </Center>
    ),
  },
  stepper: {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-stepper">
          <span className="tl-site-m-stepper__key">−</span>
          <span className="tl-site-m-stepper__value">
            <span className="tl-site-m-stepper__digits">
              <span>2</span>
              <span>3</span>
            </span>
          </span>
          <span className="tl-site-m-stepper__key" data-live="">
            +
          </span>
        </span>
      </Center>
    ),
  },
  'floating-label': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-field" data-float="">
          <span className="tl-site-m-field__label" />
          <span className="tl-site-m-field__value">
            <Line w={50} tone="strong" />
          </span>
        </span>
      </Center>
    ),
  },
  shake: {
    mode: 'run',
    render: () => (
      <Center>
        <span className="tl-site-m-field" data-error="">
          <Line w={40} tone="strong" />
        </span>
        <span className="tl-site-m-hint">
          <Line w={50} tone="danger" />
        </span>
      </Center>
    ),
  },
  'drag-and-drop': {
    mode: 'toggle',
    steps: 2,
    gesture: true,
    render: () => (
      <Center>
        <span className="tl-site-m-list" data-drag="">
          <Item tone="accent" />
          <Item />
          <Item />
        </span>
      </Center>
    ),
  },
  'swipe-action': {
    mode: 'toggle',
    gesture: true,
    render: () => (
      <Center>
        <span className="tl-site-m-list">
          <Item />
          <span className="tl-site-m-swipe">
            <span className="tl-site-m-swipe__action">
              <Icon name="x" size={16} />
            </span>
            <Item />
          </span>
          <Item />
        </span>
      </Center>
    ),
  },

  // ── 피드백 · 상태 ──
  'badge-pop': {
    mode: 'toggle',
    rest: 'shown',
    render: () => (
      <Center>
        <span className="tl-site-m-iconbtn">
          <Icon name="bell" size={16} />
          <span className="tl-site-m-count tl-site-m-fx" data-from="small">
            3
          </span>
        </span>
      </Center>
    ),
  },
  dot: {
    mode: 'loop',
    render: () => (
      <Center>
        <span className="tl-site-m-box" data-w="sm">
          <span className="tl-site-m-row">
            <span className="tl-site-m-status">
              <span data-loop="" />
            </span>
            <Line w={60} tone="strong" />
          </span>
          <span className="tl-site-m-row">
            <span className="tl-site-m-status" data-tone="idle" />
            <Line w={40} />
          </span>
        </span>
      </Center>
    ),
  },
  'live-badge': {
    mode: 'loop',
    render: () => (
      <Center>
        <span className="tl-site-m-live">
          <span data-loop="" />
          LIVE
        </span>
      </Center>
    ),
  },
  'success-check': {
    mode: 'run',
    render: () => (
      <Center>
        <span className="tl-site-m-done">
          <Check />
        </span>
        <Line w={30} tone="strong" />
      </Center>
    ),
  },
  'number-roll': {
    mode: 'run',
    render: () => (
      <Center>
        <span className="tl-site-m-kpi">
          <Line w={40} />
          <span className="tl-site-m-roll">
            {['1', '2', '8'].map((digit, i) => (
              <span className="tl-site-m-roll__digit" key={i}>
                <span>
                  <span>{(Number(digit) + 7) % 10}</span>
                  <span>{(Number(digit) + 4) % 10}</span>
                  <span>{digit}</span>
                </span>
              </span>
            ))}
          </span>
        </span>
      </Center>
    ),
  },
  'value-flash': {
    mode: 'run',
    render: () => (
      <Center>
        <Table>
          <span className="tl-site-m-table__row">
            <Cells />
          </span>
          <span className="tl-site-m-table__row" data-flash="">
            <Cells />
          </span>
          <span className="tl-site-m-table__row">
            <Cells />
          </span>
        </Table>
      </Center>
    ),
  },
  'save-state': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-swap" data-w="status">
          <span className="tl-site-m-swap__a tl-site-m-row">
            <span className="tl-site-m-glyph" data-tone="success">
              <Icon name="check" size={16} />
            </span>
            <Line w={50} />
          </span>
          <span className="tl-site-m-swap__b tl-site-m-row">
            <Ring size="sm" slot="a" />
            <Line w={70} />
          </span>
        </span>
      </Center>
    ),
  },
  'icon-toggle': {
    mode: 'toggle',
    render: () => (
      <Center>
        <span className="tl-site-m-heart">
          <Icon name="heart" size={24} />
        </span>
      </Center>
    ),
  },
  confetti: {
    mode: 'run',
    render: () => (
      <Center>
        <span className="tl-site-m-done" data-size="sm">
          <Check />
        </span>
        <span className="tl-site-m-burst">
          {CONFETTI.map((piece, i) => (
            <span
              key={i}
              data-hue={piece.hue}
              style={
                {
                  '--tl-site-m-px': piece.x.toFixed(3),
                  '--tl-site-m-py': piece.y.toFixed(3),
                  '--tl-site-m-turn': piece.turn,
                } as CSSProperties
              }
            />
          ))}
        </span>
      </Center>
    ),
  },

  // ── 데이터 · 표 · 차트 ──
  'chart-draw': {
    mode: 'run',
    render: () => (
      <Center>
        <span className="tl-site-m-chart">
          <svg viewBox="0 0 100 56" aria-hidden="true">
            <path className="tl-site-m-chart__grid" d="M0 14H100M0 28H100M0 42H100" />
            <path
              className="tl-site-m-chart__line"
              d="M2 44 16 36 30 40 44 24 58 28 72 14 86 18 98 8"
            />
          </svg>
        </span>
      </Center>
    ),
  },
  'bar-grow': {
    mode: 'run',
    render: () => (
      <Center>
        <span className="tl-site-m-chart tl-site-m-bars" data-grow="">
          <span data-h="40" />
          <span data-h="70" />
          <span data-h="50" />
          <span data-h="90" />
          <span data-h="60" />
        </span>
      </Center>
    ),
  },
  'row-highlight': {
    mode: 'toggle',
    render: () => (
      <Center>
        <Table>
          <span className="tl-site-m-table__row" data-hi="0">
            <Cells />
          </span>
          <span className="tl-site-m-table__row" data-hi="1">
            <Cells />
          </span>
          <span className="tl-site-m-table__row">
            <Cells />
          </span>
        </Table>
      </Center>
    ),
  },
  'sort-reorder': {
    mode: 'toggle',
    render: () => (
      <Center>
        <Table
          head={
            <span className="tl-site-m-turn" data-flip="">
              <Chevron />
            </span>
          }
        >
          <span className="tl-site-m-table__row" data-sort="a">
            <Line w={30} />
            <Line w={30} tone="accent" />
          </span>
          <span className="tl-site-m-table__row" data-sort="b">
            <Line w={30} />
            <Line w={80} tone="accent" />
          </span>
          <span className="tl-site-m-table__row" data-sort="c">
            <Line w={30} />
            <Line w={50} tone="accent" />
          </span>
        </Table>
      </Center>
    ),
  },
  'row-expand': {
    mode: 'toggle',
    render: () => (
      <Center>
        <Table>
          <span className="tl-site-m-table__row" data-lead="">
            <span className="tl-site-m-turn">
              <Chevron />
            </span>
            <Line w={60} />
            <Line w={40} />
          </span>
          <span className="tl-site-m-fold" data-rest="closed">
            <span className="tl-site-m-fold__in">
              <span className="tl-site-m-table__detail">
                <Line w={80} />
                <Line w={60} />
              </span>
            </span>
          </span>
          <span className="tl-site-m-table__row" data-lead="">
            <span className="tl-site-m-turn" data-still="">
              <Chevron />
            </span>
            <Line w={50} />
            <Line w={40} />
          </span>
        </Table>
      </Center>
    ),
  },
};
