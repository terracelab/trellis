import { Button } from './Button.js';

/** 역할 — 화면의 주 동작은 primary 하나, 되돌릴 수 없는 동작은 danger */
export function Variants() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-8)', flexWrap: 'wrap' }}>
      <Button variant="primary" icon="send">
        발행
      </Button>
      <Button icon="save">임시 저장</Button>
      <Button variant="ghost" icon="printer">
        인쇄
      </Button>
      <Button variant="danger" icon="trash-2">
        삭제
      </Button>
    </div>
  );
}

/** 상태 — 진행 중 · 비활성 · 크기 */
export function States() {
  return (
    <div
      style={{ display: 'flex', gap: 'var(--tl-space-8)', alignItems: 'center', flexWrap: 'wrap' }}
    >
      <Button variant="primary" loading>
        발행
      </Button>
      <Button disabled>엑셀 다운로드</Button>
      <Button size="sm">작게</Button>
      <Button size="lg" iconEnd="chevron-down">
        더 보기
      </Button>
    </div>
  );
}

/** 비활성 이유 — 권한이 없거나 마감이 지난 동작. 포커스가 닿고 이유를 툴팁으로 알린다 */
export function DisabledReason() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-8)', flexWrap: 'wrap' }}>
      <Button variant="primary" disabled disabledReason="결재 권한이 없습니다">
        승인
      </Button>
      <Button disabled disabledReason="11월 마감이 끝나 수정할 수 없습니다" icon="pencil">
        전표 수정
      </Button>
    </div>
  );
}

/** 버튼 모양 링크 — 목록 위 "새로 만들기"처럼 이동이지만 버튼으로 보여야 하는 자리. 앱 안 주소는 TrellisProvider navigate로, 바깥 주소는 새 탭으로 연다 */
export function AsLink() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-8)', flexWrap: 'wrap' }}>
      <Button variant="primary" icon="plus" href="#new">
        링크 만들기
      </Button>
      <Button href="https://example.com/docs" iconEnd="external-link">
        문서 보기
      </Button>
      <Button href="#import" disabled disabledReason="가져오기 권한이 없습니다">
        가져오기
      </Button>
    </div>
  );
}

// 앱이 가진 로고(예시). viewBox가 있어야 아이콘 칸에 맞게 줄어든다
const APP_MARK = (
  <svg viewBox="0 0 24 24">
    <rect x="2" y="2" width="14" height="14" rx="4" fill="var(--tl-color-brand-default)" />
    <rect x="8" y="8" width="14" height="14" rx="4" fill="var(--tl-color-chart-series-2)" />
  </svg>
);

/** 앱이 가진 SVG 아이콘 — Trellis 아이콘에 없는 로고는 icon에 SVG 요소를 넣는다. 크기와 간격은 이름으로 넣은 아이콘과 같다 */
export function AppIcon() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-8)', flexWrap: 'wrap' }}>
      <Button icon={APP_MARK}>회사 계정으로 로그인</Button>
      <Button icon="log-in">아이디로 로그인</Button>
      <Button size="lg" variant="ghost" iconEnd={APP_MARK}>
        앱에서 열기
      </Button>
    </div>
  );
}
