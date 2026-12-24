import { CopyButton } from './CopyButton.js';

/** 값 옆 — 복사할 값 바로 뒤에 아이콘만 둔다. 복사하면 2초 동안 아이콘이 체크로 바뀐다 */
export function InRow() {
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-8)' }}>
      {[
        { label: '단축 링크', value: 'https://example.com/s/winter-sale' },
        { label: '원본 주소', value: 'https://example.com/shop/events/2026-winter?ref=mail' },
      ].map((row) => (
        <div
          key={row.label}
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--tl-space-4)', minWidth: 0 }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {row.value}
          </span>
          <CopyButton size="sm" label={row.label} value={row.value} />
        </div>
      ))}
    </div>
  );
}

/** 글자와 함께 — 복사가 화면의 주 동작이면 아이콘 옆에 글자를 보인다 */
export function WithLabel() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-8)', flexWrap: 'wrap' }}>
      <CopyButton
        showLabel
        variant="primary"
        label="단축 링크"
        value="https://example.com/s/winter-sale"
      />
      <CopyButton showLabel variant="secondary" label="계좌번호" value="110123456789" />
      <CopyButton showLabel label="문서 번호" value="DOC-2026-1224-018" />
    </div>
  );
}

/** 크기 — 값 옆은 sm, 좁은 표는 xs */
export function Sizes() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-8)', alignItems: 'center' }}>
      <CopyButton size="xs" label="문서 번호" value="DOC-2026-1224-018" />
      <CopyButton size="sm" label="문서 번호" value="DOC-2026-1224-018" />
      <CopyButton size="md" label="문서 번호" value="DOC-2026-1224-018" />
      <CopyButton size="lg" variant="secondary" label="문서 번호" value="DOC-2026-1224-018" />
      <CopyButton size="md" label="문서 번호" value="DOC-2026-1224-018" disabled />
    </div>
  );
}

/** 실패 — 클립보드를 쓸 수 없으면 단추가 툴팁과 스크린리더 알림으로 알린다. onError로 기록을 남길 수 있다 */
export function Failure() {
  return (
    <CopyButton
      showLabel
      variant="secondary"
      label="API 키"
      value="key-example-0000"
      onError={() => {
        // 여기서 실패를 기록한다. 사용자에게는 단추가 이미 알렸다
      }}
    />
  );
}
