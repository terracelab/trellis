import { useState } from 'react';
import { Field } from '../Field/Field.js';
import { Composer } from './Composer.js';

/** 메시지 입력 — Enter로 보내고 Shift+Enter로 줄을 바꾼다. 한글 조합 중 Enter는 보내지 않는다. 붙인 그림은 썸네일로, 다른 파일은 칩으로 보인다 */
export function Chat() {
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

/** 추천 질문 — 입력 위에 추천 질문을 둔다. 누르면 입력 칸에 그 글이 들어가고 고쳐서 보낼 수 있다 */
export function Suggestions() {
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

/** 고객 답변 — 긴 글은 Enter가 줄바꿈이고 Ctrl+Enter로 보낸다. Field 안에서는 Field 라벨과 도움말을 쓴다 */
export function Reply() {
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

/** 멘션 · 명령 — "@"를 치면 사람 목록, 글 맨 앞에서 "/"를 치면 명령 목록이 입력 칸 위에 뜬다. 위아래 화살표로 고르고 Enter · Tab으로 넣는다. 한글 조합 중 Enter는 글자 확정이다 */
export function MentionsCommands() {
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

// 붙여넣은 화면 캡처와 휴대폰으로 찍은 영수증(합성 샘플, 96 × 72 JPEG)
const CAPTURE =
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABIAGADASIAAhEBAxEB/8QAGgABAAMBAQEAAAAAAAAAAAAAAAQFBgMBAv/EADkQAAAEAgMNBQgDAAAAAAAAAAABAgMEEQUSkRMUFRYhMVFVYWWk0uIGQVOU0SIyUlSSk6GjcYGi/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAGBEBAQEBAQAAAAAAAAAAAAAAAAEREgL/2gAMAwEAAhEDEQA/AM9RcFhCkGoS6XO6T9qrOUiM839DRYmbx/T1CRiFvTh+oMQt6cP1Deso+Jm8f09QYmbx/T1CRiFvTh+oMQt6cP1BozVNUZgqLRD3a7VmyXWq1e8ylnPQK4bbELenD9QYhb04fqDRiQG2xC3pw/UGIW9OH6g0YkBtsQt6cP1BiFvTh+oNGJAbbELenD9QYhb04fqDRp6abi3qKfbgDWUSdWoaF1T94p5Zl3TGSwb2s8SL82XMNxEOKaZU4hs3FFKSSznlEHCMTq538+gzFZXBvazxIvzZcwYN7WeJF+bLmGqwjE6ud/PoGEYnVzv59BRlcG9rPEi/NlzBg3tZ4kX5suYarCMTq538+gsG1GttC1JNJqIjNJ92wNGFwb2s8SL82XMLfs7CU2xHuLpRT5sm0ZJuj5LKtMu6Z90xpQE0AFZF0lFQ8StpqjHnkJlJxM5Hk/gcMMRupoj/AFyhgugFLhiN1NEf65RYwES7FMqcehlw6iVKquczKRZcxAOsQ4pphS0NqcUUpJTnPKIF/wARq561XoLB5S0NKU23dFFmTWlP+xEviL+RP75AuOV/xGrnrVegX/EauetV6DrfEX8if3yC+Iv5E/vkGwypMOpTrKXFtqbUc5pMzmWUdKpbbTERD8Sa0kqDNKTPKq7Eci0iV7Ok7TE2GV7VLbaYVS22mPPZ0naYezpO0w2GV8vGbbLjiUKWpKTMkkZzUZFmFRheM1PE2q5RMiImMbeUlmAN5spSXdyTPJoMc78pHVR+ZSLsMqPheM1PE2q5RY0fEuxLClvQy4dRKlVWZzMpFlykQjX5SOqj8ykTIRx51o1REPcFVpEmuS5lpmGwyvmkIduKgnGHjWSFSncymeQyPQYo8X6O+OO+g+UaGIcU0wpaG1OKKUkpznlEC/4jVz1qvQTnVnqxW4v0d8cd9B8oYv0d8cd9B8osr/iNXPWq9Av+I1c9ar0E4i915R9Cw9HvqeZW6pSk1ZLMjKUyPuLYLGqegRoWJdfcNDkK4yRFOsozszCXVLbaYcw7r5qnoCqegfVUttphVLbaYcw6qLHQqIqDcZerk2opnU97Ic8mfQKLAdG/FSH2VcgtIukYmHiVtNUa+8hMpOJNUjyfwOGF4zU8TarlDg7qFgOjfipD7KuQXNEQjEHCqbhzeNBrNR3VJpOci0kWTIIeF4zU8TarlFjR8S7EsKW9DLh1EqVVZnMykWXKRC84l9WpR5R5VLbaYAKyVS22mFUttpgABVLbaYVS22mAAFUttphVLbaYAAVS22mFUttpgABVLbaY9IpAAD//2Q==';
const RECEIPT =
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABIAGADASIAAhEBAxEB/8QAGwAAAgMBAQEAAAAAAAAAAAAAAAYBBAUDAgf/xAA4EAABAwMBBgMEBwkAAAAAAAABAAIDBBEhBQYSE1GBoTFhkRRBcbEWIjNCUnLBMjViZHOjssLi/8QAGAEAAwEBAAAAAAAAAAAAAAAAAAIDAQT/xAAZEQEAAwEBAAAAAAAAAAAAAAAAAQIxERL/2gAMAwEAAhEDEQA/AKGOXZGOXZTlGVzuhGOfdX9Fp4arVYIJ278bt67d4i9mk+5Uei3dkv3nL/RP+TVsaycartl9Pc4kSVDQTcNDxYeWQqn0S/n/AO1/0rWu0Os1NTHLpVWIWNZulnFLbm5za1uSy97bGlGWmcfBj/lYqvmEvUodsvqDWkiSBxAuGhxufLIVSTQ9UiYXupXkD8LmuPoDdXDtJrtLir0q/nwns75C2dB1s6xxwabgGHdv9feuTfyHJZ4hvuSfNSVUDQ+enmiaTYF7CBfquPVfT0pbXzB1VTQbv7DC+/O5t/r3STXhot0u5RlRjn3Rjn3SnT1R1UY5dkY5dkBOU0bHtcG1jyDuksANsEi9/mErY5906bKRuZpRc4WEkrnNz4iwHzBTV0tsaMxr2yuMDKd8fuDnEOXj2usZ9ppzz5xyBy5mOKWRz4NUkYXEktEgIB+BXWOCuY9p9tbJHcXDohcj4hWRdKer47yzgTxOAueIyw9VNRWUlLI1tRPHC+QXbvm29ZWFnV9Rw5QyTS5auPdvvsY1wHlYrAuxzQzfZSxyfkcCkvaaV0msSMIFomtaLcrX/Upm0v2F75ZaSidTSCzX70W4Sk7V5Hy6rVue65Erm+HuBsOwSXw9NU+iOiMoypqjKMo6o6oA6J+0SN0Gi0wd9Y7heA3zJcB8cpByvo8UMkFDHTxPaZI4wxrnDFwLXsnoS6hJLQOzVabJGf4oP1CmCm0ypc4Uj5GOaLkMe5tvVWN/VGeMVNL+V5b80CrqA8CTTpQSbFzHBwVUlqGLgxCPfe+33nm5VSoj1XjufSzUvBNrRysNxjmFfWC4aPPUySRarJDM5xLtyoLc/ArA1qR1W6I+2siZIHYETiQRzz1Xzhzi97nvJc5xuScklPtS1sGhVIdVOnHBfaWRwJdcG2etkhZU7qURjn3Rjn3U9EdEiiMcuyMcuynKMoDrRxMnrIIXkhskjWGxzYmyftSmpIaYe3VIp43uDQ/f3c+Nr9EkaTJTxanBLVndiY7eJzggY8POyap6zQtWaIKqSKVrDvgS3YAfDBNs5T04nd7hEMtvY9ac4e4CVsi04mvZE1sj+I8DLrWv0S79F9nq0uNMTdvjwZ963rdePoiYTei1itg5C+B6EKqZncSGkgXIGBzWLJVsc0mt0GcC2SImyfJUhpW09Ob0+uMmA8BK3x9QV6jm2vgkaJqajqGFwBLSAQL5PiPkgLmvmGHZ90TG8JrtxsbA21sg28sApK6pu2vkYKGCIn67pd4C3iADf5hKGOXZRvqtMTlGVGOfdGOfdKdPVHVCEAZRlCEAZXaGqqoGlkFTLE0m5DHkC/QoQgLceuapEwMbVuIH4gHH1IurUe0+osYGubBIR95zTc+hAQhb2WchW1bVn6o2nD4BG6IG5DrhxNvdbHgs3KELJnrYjg6I6IQgP//Z';
const jpeg = (base64: string, name: string) =>
  new File([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], name, { type: 'image/jpeg' });

/** 그림 붙여넣기 — 화면 캡처를 복사해 입력 칸에 붙여넣거나 파일을 끌어다 놓는다. 그림은 보내기 전에 썸네일로, 다른 파일은 칩으로 보이고 하나씩 뺄 수 있다. `accept`에 맞지 않는 파일은 받지 않는다 */
export function Images() {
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
