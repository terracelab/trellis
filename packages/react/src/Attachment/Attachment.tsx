'use client';
import {
  AttachmentContract,
  formatAttachmentSize,
  inferAttachmentType,
  type AttachmentFileType,
  type AttachmentProps,
} from '@terracelab/trellis-contracts';
import type { IconName } from '@terracelab/trellis-icons';
import { cx } from '../_internal/cx.js';
import { Icon } from '../Icon/Icon.js';
import { IconButton } from '../IconButton/IconButton.js';
import { useMessages } from '../_internal/locale.js';

const TYPE_ICON: Record<AttachmentFileType, IconName> = {
  pdf: 'file-text',
  xlsx: 'file-spreadsheet',
  image: 'image',
  zip: 'archive',
  other: 'file',
};

/** 버튼으로 받기를 시작한다(<a download>를 잠깐 만들어 누른다) */
function startDownload(href: string, name: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function Attachment({
  files,
  onRemove,
  onOpen,
  onDownload,
  layout = 'list',
  downloadable = true,
  id,
  testID,
  className,
}: AttachmentProps & { className?: string }) {
  const t = useMessages();
  const chips = layout === 'chips';
  const buttonSize = chips ? 'sm' : 'md';
  return (
    <ul
      className={cx('tl-attachment', className)}
      id={id}
      data-testid={testID}
      data-layout={layout}
      aria-label={t('common.attachments')}
    >
      {files.map((file, i) => {
        const type = file.type ?? inferAttachmentType(file.name);
        // onDownload가 있으면 주소 없이도 다운로드 버튼을 보인다(받기는 화면이 시작한다, PR-56)
        const canDownload = downloadable && (file.href != null || onDownload != null);
        return (
          <li key={`${i}-${file.name}`} className="tl-attachment__file" data-type={type}>
            <Icon name={TYPE_ICON[type]} size={chips ? 16 : 20} className="tl-attachment__icon" />
            {onOpen ? (
              // 이름을 누르면 화면이 연다(권한 확인 · 감사 기록 뒤 미리 보기). 주소를 목록에 주지 않아도 된다
              <button
                type="button"
                className="tl-attachment__name tl-focusable"
                title={file.name}
                aria-label={t('common.open', { name: file.name })}
                onClick={() => onOpen(file, i)}
              >
                {file.name}
              </button>
            ) : file.href != null && !downloadable ? (
              <a
                className="tl-attachment__name tl-focusable"
                href={file.href}
                target="_blank"
                rel="noopener noreferrer"
                title={file.name}
              >
                {file.name}
              </a>
            ) : (
              <span className="tl-attachment__name" title={file.name}>
                {file.name}
              </span>
            )}
            <span className="tl-attachment__size">{formatAttachmentSize(file.size)}</span>
            {(canDownload || onRemove) && (
              <span className="tl-attachment__actions">
                {canDownload && (
                  <IconButton
                    icon="download"
                    label={t('common.download', { name: file.name })}
                    size={buttonSize}
                    onPress={() =>
                      onDownload
                        ? onDownload(file, i)
                        : startDownload(file.href as string, file.name)
                    }
                  />
                )}
                {onRemove && (
                  <IconButton
                    icon="x"
                    label={t('common.delete', { name: file.name })}
                    size={buttonSize}
                    onPress={() => onRemove(file.name)}
                  />
                )}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
Attachment.displayName = AttachmentContract.name;
