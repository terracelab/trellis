# Composer

> `@terracelab/trellis-react` · CSS `.tl-composer` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { Composer } from '@terracelab/trellis-react';
```

## 용도

대화 · 상담에서 메시지를 쓰고 파일을 붙여 보낸다. 늘어나는 입력 칸 · 첨부 · 보내기를 한 줄에 둔다. 화면 캡처 · 사진은 붙여넣거나 끌어다 놓아 붙이고 보내기 전에 썸네일로 확인한다(PR-58). 저장하는 긴 글(비고 · 사유)은 Textarea, 파일만 올리는 영역은 FileUpload.

## 해부(Anatomy)

root(`tl-composer`, 둘레 없음: 여백 · 위 선은 놓는 곳이 정한다) · suggestions(추천 질문 SuggestionChips, 입력 위) · files(붙인 것, 한 줄에 놓고 넘치면 다음 줄: 그림은 thumbs, 다른 파일은 Attachment chips + 삭제) · thumbs(PR-58, 붙인 그림 목록: 한 장 `space.64` 정사각 · `radius.md` · 테두리 `border.divider` · 바탕 `bg.sunken` · 그림은 칸을 채운다(cover). 삭제 = 오른쪽 위 원 `size.icon-20`, 바탕 `bg.surface` · 테두리 `border.default` · x 아이콘 `fg.secondary`, 누르는 자리는 원보다 `space.10`씩 넓다) · notice(받지 않은 파일의 이유 한 줄씩, circle-alert `status.danger.default` + `type.caption`. FileUpload와 같은 모양) · drop(파일을 끌어 오는 동안 Composer를 덮는 놓을 자리: 점선 테두리 `border.focus` · 바탕 `brand.subtle` · paperclip + "놓으면 첨부합니다" `type.label` 500) · row · attach(IconButton paperclip, 숨은 `<input type="file" multiple>`) · input(`<textarea>`, `bg.surface` · `border.default` · `radius.md`, 글자 `density.input-font-size`, 한 줄 높이 `density.control-height-md`) · count(제한의 80%부터, `type.caption` `fg.tertiary`) · send(primary Button, send 아이콘) · menu(멘션 · 명령 목록, PG-33: 입력 칸 위에 뜨는 `role="listbox"`, Menu 팝업과 같은 모양 `bg.elevated` · `border.default` · `radius.md` · `shadow.md`, 폭 `space.64` × 5, 줄 = `density.row-height`(휴대폰 `space.48`), 고른 줄 `bg.sunken`, 멘션 줄 = Avatar 24 + 이름 + 보조 글자, 명령 줄 = "/이름" + 설명 `type.caption` `fg.secondary`).

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `label` | `string` |  |  | 입력 칸 이름(Field 밖이면 필요) |
| `placeholder` | `string` |  |  | 예시 문구 |
| `value` | `string` |  |  | 글자(제어) |
| `defaultValue` | `string` |  |  | 처음 글자 |
| `onChange` | `(text: string) => void` |  |  | 글자가 바뀔 때 |
| `onSend` | `(text: string, files: File[], meta?: ComposerSendMeta) => void` |  | 필수 | 보내기(글자 · 붙인 파일, 멘션 · 명령이 있으면 사람 id와 명령) |
| `attachable` | `boolean` | `true` |  | 파일 첨부(단추 · 붙여넣기 · 끌어다 놓기) |
| `accept` | `string` |  |  | 받을 파일 형식(붙여넣기 · 놓기도 거른다) |
| `defaultFiles` | `File[]` |  |  | 처음 붙여 둘 파일 |
| `maxLength` | `number` |  |  | 글자 수 제한(글자 수 표시) |
| `maxRows` | `number` | `6` |  | 늘어나는 최대 줄 수 |
| `enterToSend` | `boolean` | `true` |  | Enter로 보내기(false면 Ctrl+Enter) |
| `loading` | `boolean` | `false` |  | 보내는 중 |
| `disabled` | `boolean` | `false` |  | 비활성 |
| `sendLabel` | `string` |  |  | 보내기 단추 글자 |
| `sticky` | `boolean` | `false` |  | 휴대폰에서 화면 아래에 붙임 |
| `suggestions` | `string[]` |  |  | 입력 위 추천 질문(누르면 입력 칸에 넣는다) |
| `mentions` | `ComposerMention[]` |  |  | "@" 사람 목록(멘션) |
| `commands` | `ComposerCommand[]` |  |  | 글 맨 앞 "/" 명령 목록 |
| `onCommand` | `(id: string) => void` |  |  | 명령을 골랐을 때 |

## Variants

attachable 있음 · 없음(없으면 첨부 단추 · 붙여넣기 · 끌어다 놓기를 모두 받지 않는다) × enterToSend(Enter 보내기 · Ctrl+Enter 보내기) × sticky(휴대폰 아래 고정) × mentions · commands 있음 · 없음(없으면 지금과 같다: 목록 · 감싼 칸이 없고 onSend는 글 · 파일 둘만 받는다. 숨은 라이브 영역은 attachable이거나 멘션 · 명령이 있을 때 둔다).

## States

지원 상태: `default` · `hover` · `focus` · `disabled` · `loading`

default · hover(입력 칸 `border.strong`) · focus(입력 칸 `border.focus` 테두리 + 1px 선, Textarea와 같다) · disabled(입력 칸 `bg.sunken` · `fg.disabled`, 첨부 · 보내기 비활성, `data-state="disabled"`) · loading(보내기 단추 처리 중, 입력은 그대로, `aria-busy` · `data-state="loading"`). active · error는 해당 없음(글자 수는 maxLength로 막는다).

## 동작

- 보내기: 글자(앞뒤 공백 제거)나 붙인 파일이 있을 때만 보내기 단추가 켜진다. 보내면 `onSend(text, files)`를 부르고 칸 · 파일을 비운 뒤 입력 칸에 포커스를 둔다. 제어(value)면 onChange('')로 비우기를 알린다.
- 줄: 한 줄에서 시작해 글자에 맞춰 `maxRows`(기본 6)줄까지 늘어나고, 넘으면 칸 안에서 스크롤한다.
- 한글 입력: 조합 중 Enter(`isComposing`, Safari의 keyCode 229 포함)는 글자 확정이라 보내지 않는다.
- 첨부: 단추가 파일 고르기 창을 연다(`accept`, 여러 개). 붙인 그림은 썸네일로, 다른 파일은 칩으로 보이고 삭제 단추로 하나씩 뺀다.
- 붙여넣기(PR-58): 입력 칸에서 붙여넣을 때 클립보드에 그림 · 파일이 있으면 붙인다(화면 캡처 · 복사한 사진 · 복사한 파일). 그때 글자는 넣지 않는다. 표 계산 · 문서 앱에서 복사한 내용은 글자 옆에 그 글자의 그림이 같이 실린다(`text/html` 또는 `text/rtf` + `text/plain`). 그때는 그림을 붙이지 않고 글자를 넣는다. 글자만 있는 붙여넣기는 그대로다.
- 끌어다 놓기(PR-58): 파일을 Composer 위로 끌어 오면 놓을 자리("놓으면 첨부합니다")가 Composer를 덮고, 놓으면 붙이고 입력 칸에 포커스를 둔다. 밖으로 나가면 놓을 자리가 사라진다. 글자 · 링크 끌기는 브라우저에 맡긴다.
- 형식 거르기: `accept`가 있으면 고른 파일 · 붙여넣은 파일 · 놓은 파일을 모두 거른다(`acceptsFile`, contracts). 맞지 않는 파일은 붙이지 않고 입력 줄 위에 "원장 백업.zip: 받을 수 있는 형식이 아닙니다"를 보인다. 다음에 파일을 붙이거나 보내면 지운다.
- 썸네일(PR-58): 그림(`image/*`)은 `space.64` 정사각 썸네일로 보인다. 붙여넣은 캡처는 이름이 모두 같을 수 있어(image.png) 파일마다 따로 빼고, 썸네일을 빼면 입력 칸에 포커스를 둔다. 썸네일 주소(blob:)는 그릴 때 만들고 빼거나 보내거나 화면을 떠날 때 지운다. 브라우저가 그리지 못하는 그림(HEIC 등)과 주소를 만들 수 없는 환경은 칩으로 보인다. 보낸 뒤의 그림은 MessageThread `files[].thumb`이 보인다.
- 처음 붙여 둘 파일(`defaultFiles`): 쓰다 만 메시지를 되살리거나 다른 화면에서 받은 파일을 넘길 때 쓴다. 처음 한 번만 읽는다.
- 추천 질문(`suggestions`): 입력 위 SuggestionChips. 누르면 그 글을 입력 칸에 넣고(제어면 onChange) 포커스를 입력 칸에 둔다. 보내지는 않는다(고쳐서 보낼 수 있게). Composer가 비활성이면 칩도 꺼진다. 언제 보일지(대화 시작 · 답변 뒤)는 앱이 `suggestions`로 정한다.
- 휴대폰(`sticky`): 폭이 `breakpoint.sm` 미만이면 화면 아래에 붙고(`position: sticky`) 홈 표시줄만큼 아래 여백(`env(safe-area-inset-bottom)`)을 둔다. 입력 글자는 16(touch 밀도의 입력 글자 토큰)이라 iOS가 확대하지 않는다.
- 멘션(`mentions`, PG-33): 글 처음이나 띄어쓰기 뒤에 "@"를 치면 사람 목록이 입력 칸 위에 뜬다(메일 주소의 @는 부르지 않는다). "@" 뒤 글자로 이름 · 보조 글자를 걸러 8명까지 보인다. 고르면 "@이름 "을 넣고 커서를 그 뒤에 둔다. 보낼 때 글에 남은 "@이름"의 사람 id를 `onSend`의 셋째 값 `meta.mentions`로 돌려준다(넣었다가 지운 이름은 빠진다).
- 명령(`commands`, PG-33): 글 맨 앞에서 "/"를 치면 명령 목록(이름 + 설명)이 뜬다. 고르면 "/이름 "을 넣고 `onCommand(id)`를 부른다. 글이 "/이름"으로 시작한 채 보내면 `meta.command`가 그 id다. 명령을 실행하는 일(카드 붙이기 · 공지 올리기)은 앱이 한다.
- 목록이 열린 동안 위아래 화살표는 고를 줄을 옮기고, Enter · Tab은 고르고, Escape는 목록만 닫는다(바깥 옆 칸 · 시트로 번지지 않는다). 글자를 더 치면 다시 열린다. 한글 조합 중 키(Enter 포함)는 글자 확정이라 고르지 않는다. 누르기로 골라도 입력 칸이 포커스를 잃지 않는다. 맞는 사람 · 명령이 없으면 목록을 닫는다.

| 키 | 동작 |
| --- | --- |
| Enter | 보내기(enterToSend). false면 줄바꿈. 목록이 열려 있으면 고르기 |
| Shift+Enter | 줄바꿈 |
| Ctrl+Enter · Cmd+Enter | 보내기 |
| Ctrl+V · Cmd+V | 붙여넣기. 클립보드에 그림 · 파일이 있으면 붙인다 |
| ArrowUp · ArrowDown | 멘션 · 명령 목록에서 고를 줄 옮기기 |
| Tab | 추천 질문 → 썸네일 · 칩의 삭제 → 첨부 → 입력 칸 → 보내기. 목록이 열려 있으면 고르기 |
| Escape | 멘션 · 명령 목록 닫기 |

## 접근성

입력 칸은 Field 안이면 Field 라벨 · 도움말(`aria-describedby`)을 쓰고, 밖이면 `label`(없으면 "메시지")이 `aria-label`이다. placeholder는 예시이고 이름이 아니다. 첨부 단추 이름은 "파일 첨부", 칩 삭제는 "사진.jpg 삭제". 썸네일은 목록(이름 "첨부 그림")이고 그림 `alt`는 파일 이름, 삭제 단추 이름도 "image.png 삭제"다. 같은 이름이 여럿이면 목록 순서로 가른다. 파일을 붙이면 숨은 라이브 영역이 "파일 2개를 첨부했습니다"를 읽고, 받지 않은 파일의 이유는 `role="alert"`로 읽는다. 끌어다 놓기는 마우스 조작이라 놓을 자리는 읽지 않는다(`aria-hidden`). 키보드로는 붙여넣기와 첨부 단추로 같은 일을 한다. 휴대폰 키보드의 Enter 표시는 `enterkeyhint="send"`. 글자 수가 보이면 입력 칸 설명에 잇는다. 포커스 링은 항상 보인다. 멘션 · 명령이 있으면 입력 칸이 `aria-autocomplete="list"`이고, 목록이 열리면 `aria-controls`(목록) · `aria-activedescendant`(고른 줄)를 가진다. 포커스는 입력 칸에 남는다. 목록은 `role="listbox"`(이름 "멘션할 사람" · "명령"), 줄은 `role="option"` · `aria-selected`. 숨은 라이브 영역이 "사람 3명. 위아래 화살표로 고르고 Enter로 넣습니다"와 고른 뒤 "@박서연 넣었습니다"를 읽는다.

## 밀도

한 줄 높이 = `density.control-height-md`(compact 28 · comfortable 32 · touch 40), 줄 높이 `density.body-line-height`, 단추 사이 `space.8`.

## 플랫폼 차이

네이티브는 TextInput multiline + 문서 · 사진 고르기(같은 onSend). 붙인 그림은 같은 크기의 썸네일로 보인다. 끌어다 놓기는 웹만이고, 붙여넣기는 OS 키보드가 그림 붙여넣기를 줄 때만 받는다. 키보드가 올라오면 입력 줄이 따라 올라간다(KeyboardAvoidingView). Enter 보내기는 하드웨어 키보드에서만. props는 같다.

## 금지 사항

보내기 단추를 아이콘만으로(글자 없이) · placeholder를 라벨 대신 · Enter로 보내는데 줄바꿈 방법을 감추기 · 조합 중 Enter 보내기 · 입력 칸 16 미만(휴대폰) · 명령을 고르자마자 실행하기(넣기만 하고 실행은 보낼 때 앱이) · 멘션을 글자 색만으로 구분하기(대화에서는 MessageThread `mentions`가 굵게 보인다) · 붙여넣은 그림을 바로 보내기(썸네일로 확인하고 사용자가 보낸다) · 형식이 맞지 않는 파일을 말없이 버리기(이유를 보인다). 리뷰로 막는다.

## 예시

### 메시지 입력

Enter로 보내고 Shift+Enter로 줄을 바꾼다. 한글 조합 중 Enter는 보내지 않는다. 붙인 그림은 썸네일로, 다른 파일은 칩으로 보인다

```tsx
import { useState } from 'react';
import { Composer } from '@terracelab/trellis-react';

function Chat() {
  const [sent, setSent] = useState<string[]>([]);
  return (
    <div
      style={{
        display: 'grid',
        gap: 'var(--tl-space-8)',
        maxWidth: 'calc(var(--tl-space-64) * 10)',
      }}
    >
      <Composer
        label="구매 · 물류 채널에 메시지"
        placeholder="구매 · 물류 채널에 메시지 보내기"
        maxLength={1000}
        onSend={(text, files) =>
          setSent((s) => [...s, files.length ? `${text} (파일 ${files.length}개)` : text])
        }
      />
      {sent.length > 0 && (
        <p role="status" style={{ margin: 0, color: 'var(--tl-color-fg-secondary)' }}>
          보낸 메시지 {sent.length}개 · 마지막: {sent[sent.length - 1]}
        </p>
      )}
    </div>
  );
}
```

### 추천 질문

입력 위에 추천 질문을 둔다. 누르면 입력 칸에 그 글이 들어가고 고쳐서 보낼 수 있다

```tsx
import { Composer } from '@terracelab/trellis-react';

function Suggestions() {
  return (
    <div style={{ maxWidth: 'calc(var(--tl-space-64) * 10)' }}>
      <Composer
        label="업무 도우미에게 질문"
        placeholder="전표 · 재고 · 규정을 묻습니다"
        attachable={false}
        sendLabel="질문"
        suggestions={['11월 미지급금 현황', '이번 주 입고 예정', '부가세 예정신고 일정']}
        onSend={() => {}}
      />
    </div>
  );
}
```

### 고객 답변

긴 글은 Enter가 줄바꿈이고 Ctrl+Enter로 보낸다. Field 안에서는 Field 라벨과 도움말을 쓴다

```tsx
import { useState } from 'react';
import { Field, Composer } from '@terracelab/trellis-react';

function Reply() {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  return (
    <div style={{ maxWidth: 'calc(var(--tl-space-64) * 10)' }}>
      <Field label="답변" help="한지민 팀장에게 메일과 알림톡으로 보냅니다. Ctrl+Enter로 보냅니다">
        <Composer
          value={draft}
          onChange={setDraft}
          placeholder="반품 회수는 11월 7일 오전에 진행합니다"
          enterToSend={false}
          attachable={false}
          maxRows={8}
          loading={sending}
          sendLabel="답변 보내기"
          onSend={() => {
            setSending(true);
            setTimeout(() => setSending(false), 600);
          }}
        />
      </Field>
    </div>
  );
}
```

### 멘션 · 명령

"@"를 치면 사람 목록, 글 맨 앞에서 "/"를 치면 명령 목록이 입력 칸 위에 뜬다. 위아래 화살표로 고르고 Enter · Tab으로 넣는다. 한글 조합 중 Enter는 글자 확정이다

```tsx
import { useState } from 'react';
import { Composer } from '@terracelab/trellis-react';

const MEMBERS = [
  { id: 'u01', name: '윤지호', meta: '대표' },
  { id: 'u03', name: '박서연', meta: '경영지원팀 · 대리' },
  { id: 'u04', name: '이하은', meta: '구매팀 · 과장' },
  { id: 'u05', name: '정우진', meta: '물류팀 · 주임' },
];

const COMMANDS = [
  { id: 'notice', name: '공지', description: '채널 위에 고정 공지로 올립니다' },
  { id: 'po', name: '발주서', description: '발주서 카드를 붙입니다' },
  { id: 'stock', name: '재고', description: '품목 재고를 카드로 붙입니다' },
];

function MentionsCommands() {
  const [last, setLast] = useState('');
  return (
    <div
      style={{
        display: 'grid',
        gap: 'var(--tl-space-8)',
        maxWidth: 'calc(var(--tl-space-64) * 10)',
        paddingTop: 'calc(var(--tl-space-64) * 3)',
      }}
    >
      <Composer
        label="구매 · 물류 채널에 메시지"
        placeholder="@로 사람을, /로 명령을 부릅니다"
        defaultValue="입고 확인 부탁드립니다 @"
        mentions={MEMBERS}
        commands={COMMANDS}
        onSend={(text, _files, meta) =>
          setLast(
            `${text} · 멘션 ${meta?.mentions.length ?? 0}명${meta?.command ? ` · 명령 ${meta.command}` : ''}`,
          )
        }
      />
      {last && (
        <p role="status" style={{ margin: 0, color: 'var(--tl-color-fg-secondary)' }}>
          보냄: {last}
        </p>
      )}
    </div>
  );
}
```

### 그림 붙여넣기

화면 캡처를 복사해 입력 칸에 붙여넣거나 파일을 끌어다 놓는다. 그림은 보내기 전에 썸네일로, 다른 파일은 칩으로 보이고 하나씩 뺄 수 있다. `accept`에 맞지 않는 파일은 받지 않는다

```tsx
import { useState } from 'react';
import { Composer } from '@terracelab/trellis-react';

const CAPTURE =
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABIAGADASIAAhEBAxEB/8QAGgABAAMBAQEAAAAAAAAAAAAAAAQFBgMBAv/EADkQAAAEAgMNBQgDAAAAAAAAAAABAgMEEQUSkRMUFRYhMVFVYWWk0uIGQVOU0SIyUlSSk6GjcYGi/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAGBEBAQEBAQAAAAAAAAAAAAAAAAEREgL/2gAMAwEAAhEDEQA/AM9RcFhCkGoS6XO6T9qrOUiM839DRYmbx/T1CRiFvTh+oMQt6cP1Deso+Jm8f09QYmbx/T1CRiFvTh+oMQt6cP1BozVNUZgqLRD3a7VmyXWq1e8ylnPQK4bbELenD9QYhb04fqDRiQG2xC3pw/UGIW9OH6g0YkBtsQt6cP1BiFvTh+oNGJAbbELenD9QYhb04fqDRp6abi3qKfbgDWUSdWoaF1T94p5Zl3TGSwb2s8SL82XMNxEOKaZU4hs3FFKSSznlEHCMTq538+gzFZXBvazxIvzZcwYN7WeJF+bLmGqwjE6ud/PoGEYnVzv59BRlcG9rPEi/NlzBg3tZ4kX5suYarCMTq538+gsG1GttC1JNJqIjNJ92wNGFwb2s8SL82XMLfs7CU2xHuLpRT5sm0ZJuj5LKtMu6Z90xpQE0AFZF0lFQ8StpqjHnkJlJxM5Hk/gcMMRupoj/AFyhgugFLhiN1NEf65RYwES7FMqcehlw6iVKquczKRZcxAOsQ4pphS0NqcUUpJTnPKIF/wARq561XoLB5S0NKU23dFFmTWlP+xEviL+RP75AuOV/xGrnrVegX/EauetV6DrfEX8if3yC+Iv5E/vkGwypMOpTrKXFtqbUc5pMzmWUdKpbbTERD8Sa0kqDNKTPKq7Eci0iV7Ok7TE2GV7VLbaYVS22mPPZ0naYezpO0w2GV8vGbbLjiUKWpKTMkkZzUZFmFRheM1PE2q5RMiImMbeUlmAN5spSXdyTPJoMc78pHVR+ZSLsMqPheM1PE2q5RY0fEuxLClvQy4dRKlVWZzMpFlykQjX5SOqj8ykTIRx51o1REPcFVpEmuS5lpmGwyvmkIduKgnGHjWSFSncymeQyPQYo8X6O+OO+g+UaGIcU0wpaG1OKKUkpznlEC/4jVz1qvQTnVnqxW4v0d8cd9B8oYv0d8cd9B8osr/iNXPWq9Av+I1c9ar0E4i915R9Cw9HvqeZW6pSk1ZLMjKUyPuLYLGqegRoWJdfcNDkK4yRFOsozszCXVLbaYcw7r5qnoCqegfVUttphVLbaYcw6qLHQqIqDcZerk2opnU97Ic8mfQKLAdG/FSH2VcgtIukYmHiVtNUa+8hMpOJNUjyfwOGF4zU8TarlDg7qFgOjfipD7KuQXNEQjEHCqbhzeNBrNR3VJpOci0kWTIIeF4zU8TarlFjR8S7EsKW9DLh1EqVVZnMykWXKRC84l9WpR5R5VLbaYAKyVS22mFUttpgABVLbaYVS22mAAFUttphVLbaYAAVS22mFUttpgABVLbaY9IpAAD//2Q==';

const RECEIPT =
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABIAGADASIAAhEBAxEB/8QAGwAAAgMBAQEAAAAAAAAAAAAAAAYBBAUDAgf/xAA4EAABAwMBBgMEBwkAAAAAAAABAAIDBBEhBQYSE1GBoTFhkRRBcbEWIjNCUnLBMjViZHOjssLi/8QAGAEAAwEBAAAAAAAAAAAAAAAAAAIDAQT/xAAZEQEAAwEBAAAAAAAAAAAAAAAAAQIxERL/2gAMAwEAAhEDEQA/AKGOXZGOXZTlGVzuhGOfdX9Fp4arVYIJ278bt67d4i9mk+5Uei3dkv3nL/RP+TVsaycartl9Pc4kSVDQTcNDxYeWQqn0S/n/AO1/0rWu0Os1NTHLpVWIWNZulnFLbm5za1uSy97bGlGWmcfBj/lYqvmEvUodsvqDWkiSBxAuGhxufLIVSTQ9UiYXupXkD8LmuPoDdXDtJrtLir0q/nwns75C2dB1s6xxwabgGHdv9feuTfyHJZ4hvuSfNSVUDQ+enmiaTYF7CBfquPVfT0pbXzB1VTQbv7DC+/O5t/r3STXhot0u5RlRjn3Rjn3SnT1R1UY5dkY5dkBOU0bHtcG1jyDuksANsEi9/mErY5906bKRuZpRc4WEkrnNz4iwHzBTV0tsaMxr2yuMDKd8fuDnEOXj2usZ9ppzz5xyBy5mOKWRz4NUkYXEktEgIB+BXWOCuY9p9tbJHcXDohcj4hWRdKer47yzgTxOAueIyw9VNRWUlLI1tRPHC+QXbvm29ZWFnV9Rw5QyTS5auPdvvsY1wHlYrAuxzQzfZSxyfkcCkvaaV0msSMIFomtaLcrX/Upm0v2F75ZaSidTSCzX70W4Sk7V5Hy6rVue65Erm+HuBsOwSXw9NU+iOiMoypqjKMo6o6oA6J+0SN0Gi0wd9Y7heA3zJcB8cpByvo8UMkFDHTxPaZI4wxrnDFwLXsnoS6hJLQOzVabJGf4oP1CmCm0ypc4Uj5GOaLkMe5tvVWN/VGeMVNL+V5b80CrqA8CTTpQSbFzHBwVUlqGLgxCPfe+33nm5VSoj1XjufSzUvBNrRysNxjmFfWC4aPPUySRarJDM5xLtyoLc/ArA1qR1W6I+2siZIHYETiQRzz1Xzhzi97nvJc5xuScklPtS1sGhVIdVOnHBfaWRwJdcG2etkhZU7qURjn3Rjn3U9EdEiiMcuyMcuynKMoDrRxMnrIIXkhskjWGxzYmyftSmpIaYe3VIp43uDQ/f3c+Nr9EkaTJTxanBLVndiY7eJzggY8POyap6zQtWaIKqSKVrDvgS3YAfDBNs5T04nd7hEMtvY9ac4e4CVsi04mvZE1sj+I8DLrWv0S79F9nq0uNMTdvjwZ963rdePoiYTei1itg5C+B6EKqZncSGkgXIGBzWLJVsc0mt0GcC2SImyfJUhpW09Ob0+uMmA8BK3x9QV6jm2vgkaJqajqGFwBLSAQL5PiPkgLmvmGHZ90TG8JrtxsbA21sg28sApK6pu2vkYKGCIn67pd4C3iADf5hKGOXZRvqtMTlGVGOfdGOfdKdPVHVCEAZRlCEAZXaGqqoGlkFTLE0m5DHkC/QoQgLceuapEwMbVuIH4gHH1IurUe0+osYGubBIR95zTc+hAQhb2WchW1bVn6o2nD4BG6IG5DrhxNvdbHgs3KELJnrYjg6I6IQgP//Z';

const jpeg = (base64: string, name: string) =>
  new File([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], name, { type: 'image/jpeg' });

function Images() {
  const [files] = useState(() => [
    jpeg(CAPTURE, '화면 캡처 2026-11-06 09.12.jpg'),
    jpeg(RECEIPT, '주유 영수증.jpg'),
    new File([new Uint8Array(184_320)], '거래명세서_1103.pdf', { type: 'application/pdf' }),
  ]);
  const [last, setLast] = useState('');
  return (
    <div
      style={{
        display: 'grid',
        gap: 'var(--tl-space-8)',
        maxWidth: 'calc(var(--tl-space-64) * 10)',
      }}
    >
      <Composer
        label="업무 도우미에게 질문"
        placeholder="캡처를 붙여넣거나 파일을 끌어다 놓으세요"
        accept="image/*,.pdf"
        defaultFiles={files}
        defaultValue="이 거래의 전표 초안을 만들어 주세요"
        onSend={(text, sent) => setLast(`${text} · 파일 ${sent.length}개`)}
      />
      {last && (
        <p role="status" style={{ margin: 0, color: 'var(--tl-color-fg-secondary)' }}>
          보냄: {last}
        </p>
      )}
    </div>
  );
}
```
