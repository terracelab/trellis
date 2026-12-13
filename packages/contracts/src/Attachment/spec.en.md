---
props:
  files: Files (name · bytes · type · URL)
  onRemove: Remove handler. Shows a remove button when set
  onOpen: When set, the file name is a button. Pressing it passes the file (open a preview after a permission check)
  onDownload: When set, the download button shows without a URL. It passes the file instead of starting the download
  layout: List · chips
  downloadable: Shows a download button when the file has a URL or onDownload is set
examples:
  DocumentFiles: Under an approval document — Type icon, name, size and download.
  DraftChips: Chips while writing — Chips under the input. The remove button passes the file name.
  OpenInViewer: Press to open — Pressing the name lets the screen check permission and open a preview. The screen also takes the download and records it.
---
# Attachment
## Purpose
Use it to list the files attached to a document, an approval or a conversation, with download and remove. For the area where users upload files, use FileUpload.
## Anatomy
root (`tl-attachment`; list is a `border.default` box with `border.divider` between rows, chips wrap onto new lines) · file (row height `density.row-height` · chip height `density.control-height-md`) · icon (by type: file-text · file-spreadsheet · image · archive · file, `fg.secondary`) · name (`fg.primary`, ellipsis when it overflows) · size (`type.caption` `fg.tertiary`, tabular, 182KB · 2.4MB) · download · remove (IconButton). When onOpen is set, name is a button (it looks like the link: `fg.primary` 500, underlined on hover and focus, and its press area is the full row or chip height).
## Props
Generated from the contract.
## Variants
layout list · chips × with or without download · remove · open.
## States
default. The buttons and links inside carry hover and focus. The other states do not apply.
## Behavior
When type is omitted, the file extension sets it (pdf · xlsx/xls/csv · images · zip/7z/rar · anything else). When href is set and downloadable is true, the download button starts the download. When downloadable is false, the file name becomes a link that opens in a new window. When onRemove is set, the remove button passes the file name.

Opening and downloading can be handed to the screen (PR-56). A screen that opens the original only after a permission check and an audit record does not put the URL (`href`) in the list. When `onOpen` is set, the file name is a button, and pressing it passes the file and its index. The screen gets the URL and opens it in FileViewer. When `onDownload` is set, the download button shows even without a URL, and pressing it passes the file and its index instead of starting the download. When `onOpen` is set, the button replaces the `href` link.

Sizes use steps of 1,024: B · KB (whole number) · MB · GB (one decimal place).
## Accessibility
`<ul aria-label="첨부 파일">` (attached files). Button names include the file name, for example `견적서.pdf 다운로드` (download quote.pdf), `견적서.pdf 삭제` (delete quote.pdf) and `견적서.pdf 열기` (open quote.pdf). The name button has a name that starts with its visible text (the file name). Icons are decorative. The file type is read from the extension in the name.
## Density
list rows `density.row-height`, chips `density.control-height-md`.
## Platform differences
Native opens the share sheet instead of downloading. The props are the same.
## Avoid
Telling file types apart by color alone. Building the size string by hand (use formatAttachmentSize). Third-party file icon assets. Code review checks these.
## Stories
List · Chips · ReadOnly · Removable · OpenInViewer.
## References
components.md §10 ApprovalFlow · ConversationalWork.
