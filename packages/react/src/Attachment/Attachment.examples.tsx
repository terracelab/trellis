import type { AttachmentFile } from '@terracelab/trellis-contracts';
import { useState } from 'react';
import { Dialog } from '../Dialog/Dialog.js';
import { FileViewer } from '../FileViewer/FileViewer.js';
import { Attachment } from './Attachment.js';

const PURCHASE_FILES = [
  { name: '견적서_한빛상사_2611.pdf', size: 186_368, href: '/files/quote-2611.pdf' },
  { name: '단가비교표_11월.xlsx', size: 2_516_582, href: '/files/compare-11.xlsx' },
  { name: '샘플_포장사진.jpg', size: 845_312, href: '/files/sample.jpg' },
  { name: '수입신고필증_2026-1104.zip', size: 12_058_624, href: '/files/customs.zip' },
] as const;

const DRAFT_FILES = [
  { name: '거래명세서_대성푸드.pdf', size: 92_160 },
  { name: '입고 검수 사진.png', size: 1_363_148 },
] as const;

/** 결재 문서 아래 — 종류 아이콘 · 이름 · 크기 · 다운로드 */
export function DocumentFiles() {
  return (
    <div style={{ maxWidth: 'calc(var(--tl-space-64) * 7)' }}>
      <Attachment files={PURCHASE_FILES} />
    </div>
  );
}

/** 작성 중 칩 — 입력창 아래에 칩으로, 삭제 버튼이 파일 이름을 넘긴다 */
export function DraftChips() {
  return <Attachment files={DRAFT_FILES} layout="chips" onRemove={() => {}} />;
}

// 증빙 파일은 주소를 목록에 주지 않는다. 화면이 권한을 확인한 뒤 주소를 받아 연다
const EVIDENCE_FILES = [
  { name: '세금계산서_한빛상사_2611.pdf', size: 148_480 },
  { name: '카드전표_1105.jpg', size: 412_672 },
  { name: '은행거래내역_2026-11.csv', size: 18_432 },
] as const;

// 카드전표 그림(회색 도형만). 외부 요청 없이 data: 주소로 넘긴다
const RECEIPT = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="440" viewBox="0 0 320 440">' +
    '<g fill-opacity="0.8"><rect x="32" y="36" width="150" height="18" rx="3"/></g>' +
    '<g fill-opacity="0.3"><rect x="32" y="84" width="256" height="8" rx="2"/>' +
    '<rect x="32" y="112" width="210" height="8" rx="2"/><rect x="32" y="140" width="236" height="8" rx="2"/>' +
    '<rect x="32" y="168" width="180" height="8" rx="2"/><rect x="32" y="240" width="256" height="8" rx="2"/></g>' +
    '<g fill-opacity="0.8"><rect x="168" y="300" width="120" height="16" rx="3"/></g></svg>',
)}`;

/** 눌러서 열기 — 이름을 누르면 화면이 권한을 확인하고 미리 보기를 연다. 다운로드도 화면이 받아서 기록을 남긴다 */
export function OpenInViewer() {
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
