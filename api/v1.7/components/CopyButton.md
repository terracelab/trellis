# CopyButton

> `@terracelab/trellis-react` · CSS `.tl-copy-button` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { CopyButton } from '@terracelab/trellis-react';
```

## 용도

값 하나를 클립보드에 복사하는 단추. 단축 링크 · 계좌번호 · 문서 번호 · API 키처럼 다른 곳에 붙여 넣는 값 옆에 둔다. 설명 목록의 값은 DescriptionList `copyable`, 가린 값의 원문은 MaskedValue `copyable`을 쓴다(둘 다 이 단추를 그린다). 표 칸의 값 복사는 DataGrid 열의 `copyable`이다.

## 해부(Anatomy)

아이콘만(기본): IconButton(copy 아이콘, 복사한 뒤 2초 동안 check) + 툴팁. 글자와 함께(`showLabel`): Button(copy 아이콘 + "{label} 복사"). 둘 다 뒤에 숨은 알림 글자(`role="status"`)가 있다. 따로 가진 색 · 크기는 없다(Button · IconButton 그대로).

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `value` | `string` |  | 필수 | 복사할 글자 |
| `label` | `string` |  | 필수 | 무엇을 복사하는지. 이름 · 툴팁이 "{label} 복사" |
| `showLabel` | `boolean` | `false` |  | 아이콘 옆에 "{label} 복사" 글자를 보인다 |
| `variant` | `'ghost' \| 'secondary' \| 'primary'` | `"ghost"` |  | 역할 |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `"md"` |  | 크기(Button · IconButton과 같다) |
| `disabled` | `boolean` | `false` |  | 비활성 |
| `onCopy` | `(value: string) => void` |  |  | 복사한 뒤 |
| `onError` | `(error: unknown) => void` |  |  | 복사하지 못했을 때 |

## Variants

variant 3(ghost · secondary · primary) × size 5(xs · sm · md · lg · xl) × showLabel 유무. 값 옆 · 표 칸에는 ghost의 xs · sm, 화면의 주 동작이면 `showLabel`과 primary.

## States

지원 상태: `default` · `hover` · `active` · `focus` · `disabled`

default · hover · active · focus · disabled. 복사한 직후(2초)는 상태가 아니라 결과 알림이다(`data-copied`).

## 동작

누르면 `value`를 클립보드에 쓴다. `value`는 보이는 값과 달라도 된다(쉼표를 뗀 금액 · 전체 주소).

복사했으면 아이콘이 check로 바뀌고 툴팁에 "복사했습니다"가 2초(`COPY_FEEDBACK_MS`) 동안 뜬 뒤 원래대로 돌아간다. `onCopy(value)`를 부른다. 2초 안에 다시 누르면 다시 복사하고 시간을 새로 잰다.

복사하지 못했으면(권한 거부 · 클립보드를 쓸 수 없는 환경) 아이콘은 그대로 두고 툴팁에 "복사하지 못했습니다. 값을 직접 선택해 복사하세요"를 2초 동안 띄운다. `onError(error)`를 부른다. 앱이 Toast를 따로 띄우지 않아도 사용자는 실패를 안다.

클립보드 API는 보안 컨텍스트(https · localhost)에서만 동작한다. http로 여는 사내망 화면에서는 숨긴 입력 칸을 선택해 복사하는 방법으로 대신한다. 둘 다 안 되면 실패로 알린다.

아이콘만일 때는 가리키거나 키보드로 포커스하면 툴팁에 이름("{label} 복사")이 뜬다. 글자가 보이는 단추는 이름을 툴팁으로 다시 띄우지 않고 결과만 띄운다.

## 접근성

`<button>`. 이름은 "{label} 복사"다(아이콘만이면 `aria-label`, `showLabel`이면 보이는 글자). 한 화면에 복사 단추가 여럿이어도 이름으로 구별된다. 결과는 단추 뒤의 `role="status"` 글자로 읽힌다(복사했습니다 · 복사하지 못했습니다). 결과를 색이나 아이콘만으로 알리지 않는다. Enter · Space.

## 밀도

크기는 Button · IconButton과 같다(`density.control-height-*`). 표 칸 · 설명 목록 값 옆은 sm, 좁은 표는 xs.

## 플랫폼 차이

네이티브는 expo-clipboard로 쓰고, 결과는 툴팁 대신 단추 옆 글자와 접근성 알림(`AccessibilityInfo.announceForAccessibility`)으로 알린다.

## 금지 사항

`label` 없이 "복사"만 이름으로 두기(여럿일 때 구별되지 않는다. 타입 오류) · 가린 값(주민등록번호 · 계좌번호)을 원문 보기 없이 복사하게 두기(MaskedValue `copyable`을 쓴다) · 복사 결과를 Toast로 한 번 더 알리기(단추가 이미 알린다) → 리뷰.

## 예시

### 값 옆

복사할 값 바로 뒤에 아이콘만 둔다. 복사하면 2초 동안 아이콘이 체크로 바뀐다

```tsx
import { CopyButton } from '@terracelab/trellis-react';

function InRow() {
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
```

### 글자와 함께

복사가 화면의 주 동작이면 아이콘 옆에 글자를 보인다

```tsx
import { CopyButton } from '@terracelab/trellis-react';

function WithLabel() {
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
```

### 크기

값 옆은 sm, 좁은 표는 xs

```tsx
import { CopyButton } from '@terracelab/trellis-react';

function Sizes() {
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
```

### 실패

클립보드를 쓸 수 없으면 단추가 툴팁과 스크린리더 알림으로 알린다. onError로 기록을 남길 수 있다

```tsx
import { CopyButton } from '@terracelab/trellis-react';

function Failure() {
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
```
