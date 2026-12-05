# Attachment

> `@terracelab/trellis-react` · CSS `.tl-attachment` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { Attachment } from '@terracelab/trellis-react';
```

## 용도

문서 · 결재 · 대화에 붙은 파일 목록을 보여 주고 받기 · 삭제를 제공한다. 파일을 올리는 영역은 FileUpload.

## 해부(Anatomy)

root(`tl-attachment`, list는 `border.default` 상자 + 행 사이 `border.divider`, chips는 줄바꿈 칩) · file(행 높이 `density.row-height` · 칩 높이 `density.control-height-md`) · icon(종류별 file-text · file-spreadsheet · image · archive · file, `fg.secondary`) · name(`fg.primary`, 넘치면 말줄임) · size(`type.caption` `fg.tertiary`, tabular, 182KB · 2.4MB) · download · remove(IconButton). onOpen이 있으면 name은 단추다(링크와 같은 모양: `fg.primary` 500, 가리키거나 포커스하면 밑줄. 누르는 자리는 행 · 칩 높이).

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `files` | `AttachmentFile[]` |  | 필수 | 파일(이름 · 바이트 · 종류 · 주소) |
| `onRemove` | `(name: string) => void` |  |  | 삭제(있으면 버튼 표시) |
| `onOpen` | `(file: AttachmentFile, index: number) => void` |  |  | 있으면 파일 이름이 단추. 누르면 그 파일을 넘긴다(권한 확인 뒤 미리 보기) |
| `onDownload` | `(file: AttachmentFile, index: number) => void` |  |  | 있으면 주소 없이도 다운로드 버튼. 받기를 시작하는 대신 그 파일을 넘긴다 |
| `layout` | `'list' \| 'chips'` | `"list"` |  | 목록 · 칩 |
| `downloadable` | `boolean` | `true` |  | 주소나 onDownload가 있으면 다운로드 버튼 |

## Variants

layout list · chips × 다운로드 · 삭제 · 열기 유무.

## States

지원 상태: `default`

default. hover · focus는 안의 버튼 · 링크가 가진다. 나머지는 해당 없음.

## 동작

type을 생략하면 확장자로 정한다(pdf · xlsx/xls/csv · 이미지 · zip/7z/rar · 그 밖). href가 있고 downloadable이면 다운로드 버튼이 받기를 시작한다. downloadable이 false면 파일 이름이 새 창 링크가 된다. onRemove가 있으면 삭제 버튼이 이름을 넘긴다.

열기 · 다운로드는 화면에 넘길 수 있다(PR-56). 원본을 권한 확인 · 감사 기록 뒤에만 여는 화면은 주소(`href`)를 목록에 주지 않는다. `onOpen`이 있으면 파일 이름이 단추가 되고 누르면 그 파일과 순서를 넘긴다. 화면이 주소를 받아 FileViewer로 연다. `onDownload`가 있으면 주소가 없어도 다운로드 버튼이 보이고, 누르면 받기를 시작하지 않고 그 파일과 순서를 넘긴다. `onOpen`이 있으면 `href` 링크 대신 단추를 그린다.

크기는 1,024 단위로 B · KB(정수) · MB · GB(소수 한 자리). 파일의 `thumb`(그림 미리 보기 주소, PG-36)는 MessageThread가 쓰고 Attachment는 쓰지 않는다(그림 파일도 칩 · 목록으로 보인다).

## 접근성

`<ul aria-label="첨부 파일">`. 버튼 이름은 "견적서.pdf 다운로드" · "견적서.pdf 삭제" · "견적서.pdf 열기"처럼 파일 이름을 담는다. 이름 단추는 보이는 글자(파일 이름)로 시작하는 이름을 가진다. 아이콘은 장식이고 종류는 이름의 확장자로 읽힌다.

## 밀도

list 행 `density.row-height`, chips 칩 `density.control-height-md`.

## 플랫폼 차이

네이티브는 받기 대신 공유 시트로 연다. props는 같다.

## 금지 사항

종류를 색으로만 구분 · 크기를 문자열로 직접 만들기(formatAttachmentSize) · 타사 파일 아이콘 자산 — 리뷰.

## 예시

### 결재 문서 아래

종류 아이콘 · 이름 · 크기 · 다운로드

```tsx
import { Attachment } from '@terracelab/trellis-react';

const PURCHASE_FILES = [
  { name: '견적서_한빛상사_2611.pdf', size: 186_368, href: '/files/quote-2611.pdf' },
  { name: '단가비교표_11월.xlsx', size: 2_516_582, href: '/files/compare-11.xlsx' },
  { name: '샘플_포장사진.jpg', size: 845_312, href: '/files/sample.jpg' },
  { name: '수입신고필증_2026-1104.zip', size: 12_058_624, href: '/files/customs.zip' },
] as const;

function DocumentFiles() {
  return (
    <div style={{ maxWidth: 'calc(var(--tl-space-64) * 7)' }}>
      <Attachment files={PURCHASE_FILES} />
    </div>
  );
}
```

### 작성 중 칩

입력창 아래에 칩으로, 삭제 버튼이 파일 이름을 넘긴다

```tsx
import { Attachment } from '@terracelab/trellis-react';

const DRAFT_FILES = [
  { name: '거래명세서_대성푸드.pdf', size: 92_160 },
  { name: '입고 검수 사진.png', size: 1_363_148 },
] as const;

function DraftChips() {
  return <Attachment files={DRAFT_FILES} layout="chips" onRemove={() => {}} />;
}
```

### 눌러서 열기

이름을 누르면 화면이 권한을 확인하고 미리 보기를 연다. 다운로드도 화면이 받아서 기록을 남긴다

```tsx
import type { AttachmentFile } from '@terracelab/trellis-contracts';
import { useState } from 'react';
import { Dialog, FileViewer, Attachment } from '@terracelab/trellis-react';

const EVIDENCE_FILES = [
  { name: '세금계산서_한빛상사_2611.pdf', size: 148_480 },
  { name: '카드전표_1105.jpg', size: 412_672 },
  { name: '은행거래내역_2026-11.csv', size: 18_432 },
] as const;

const RECEIPT = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="440" viewBox="0 0 320 440">' +
    '<g fill-opacity="0.8"><rect x="32" y="36" width="150" height="18" rx="3"/></g>' +
    '<g fill-opacity="0.3"><rect x="32" y="84" width="256" height="8" rx="2"/>' +
    '<rect x="32" y="112" width="210" height="8" rx="2"/><rect x="32" y="140" width="236" height="8" rx="2"/>' +
    '<rect x="32" y="168" width="180" height="8" rx="2"/><rect x="32" y="240" width="256" height="8" rx="2"/></g>' +
    '<g fill-opacity="0.8"><rect x="168" y="300" width="120" height="16" rx="3"/></g></svg>',
)}`;

function OpenInViewer() {
  const [opened, setOpened] = useState<AttachmentFile | null>(null);
  const [downloaded, setDownloaded] = useState('');
  return (
    <div style={{ maxWidth: 'calc(var(--tl-space-64) * 7)' }}>
      <Attachment
        files={EVIDENCE_FILES}
        onOpen={(file) => setOpened(file)}
        onDownload={(file) => setDownloaded(file.name)}
      />
      <p
        role="status"
        style={{ margin: 'var(--tl-space-8) 0 0', color: 'var(--tl-color-fg-secondary)' }}
      >
        {downloaded
          ? `다운로드 기록을 남겼습니다. ${downloaded}`
          : '이름을 누르면 미리 보기가 열립니다'}
      </p>
      <Dialog
        open={opened != null}
        onOpenChange={(open) => !open && setOpened(null)}
        size="lg"
        title="증빙 보기"
        description={opened?.name ?? ''}
      >
        {opened && (
          <FileViewer
            name={opened.name}
            size={opened.size}
            height="md"
            {...(opened.name.endsWith('.jpg') ? { src: RECEIPT } : {})}
            onDownload={() => setDownloaded(opened.name)}
          />
        )}
      </Dialog>
    </div>
  );
}
```
