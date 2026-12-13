---
props:
  name: File name with extension. Sets the view, icon, download name and accessible name
  src: File address (server address, blob: or data:). Without it the file card shows. CSV and text files are fetched from it
  poster: Poster image address for a video. Shows before playback
  refreshSrc: Gets a new address when the video address has expired. The viewer reopens the video at the same time and keeps playing
  watermark: Text repeated at an angle over an image or video (who is viewing and when), so screen captures show their source
  text: Content of a CSV or text file. When given, `src` is not fetched
  size: Bytes (the format and size line in the toolbar)
  mimeType: MIME type (image/png, application/pdf). Without it the extension decides
  kind: How to show the file (`image`, `pdf`, `video`, `csv`, `text` or `other`). Without it MIME type and extension decide
  alt: Alternative text for an image. Defaults to the file name
  pageCount: Total pages of a PDF, known by the server. Shows "3 / 12" and turns off next page on the last page
  page: Current page (controlled, from 1)
  defaultPage: First page (uncontrolled)
  onPageChange: Called when the page changes
  height: Viewer height (`sm` 240, `md` 400, `lg` 560, `fill` takes the remaining height of the parent)
  loading: The file address is still loading (Skeleton)
  error: Why the file could not load, in one sentence. Shows the error block
  onRetry: Try again in the error block. Without it the image reloads
  onDownload: Download handler. Without it the browser downloads `src` with the file name
  downloadable: Show the download button. With false a video also loses the player's download item and the right-click menu
  highlightLines: Line numbers to highlight in a CSV or text file (from 1). The viewer opens at the first highlighted line
  csvHeader: Draw the first CSV line as the header row
  pins: Spot comment pins on the image (x and y are 0 to 1 of the original image, plus label, title and resolved)
  activePin: ID of the pin to highlight
  onPinPress: Called when a pin is pressed
  onPinAdd: Adds the "Comment on a spot" tool. Receives the picked spot (0 to 1)
examples:
  Image: Image — Zoom out, zoom in, fit and rotate. In the image area the + − 0 R keys do the same.
  Pdf: PDF — Page and zoom go to the browser's built-in PDF viewer. Browsers without one show a file card.
  Csv: CSV — Shown as a table and opened at the highlighted evidence line. With several highlighted lines the toolbar moves between them. Columns that hold only numbers align right.
  Text: Text — Shown with line numbers, and long lines wrap. A highlighted line has a background and a bold line number.
  Other: Other formats — Formats that cannot be previewed show a file card with a download button.
  LoadingError: Loading and error — A Skeleton while the address loads. On failure the reason, try again and download.
  Expand: Larger view — Opens the small viewer next to a list in a large Dialog.
  Video: Video — Poster, play, pause and seek come from the browser's player. With downloads off, the player's download item and the right-click menu are off too. When the address expires, refreshSrc gets a new one and playback continues where it was.
  Watermark: Watermark — The viewer's name and the time repeat at an angle over the image, so a screen capture shows its source. Zoom, drag and rotate still work. Light areas show the text through its shadow and dark areas show the white text.
  Pins: Spot comments — Design review. Press a pin to choose its comment. Turn on "Comment on a spot" and click the image (or move with the arrow keys and press Enter) to add a pin. Pins stay on the same spot through zoom and rotation (R-02).
---
# FileViewer
## Purpose
Use it to view one file on the screen without downloading it. Images (PNG, JPG, SVG) zoom, fit and rotate, PDFs turn pages in the browser's built-in PDF viewer, videos (MP4, WebM, MOV) play in the browser's player (PR-65), and CSV and text files show as a table with line numbers that opens at a highlighted line (PR-57). Other formats show a file card with a download button. For a file list or attachment chips use Attachment, for picking files use FileUpload, and for printable forms use Paper and PaperPreview.
## Anatomy
root (`tl-file-viewer`, `role="group"`, border `border.divider`, `radius.lg`, background `bg.surface`) · bar (toolbar row, bottom line `border.divider`, padding `space.4` `space.8`) · name (file icon 16 `fg.tertiary`, name `type.label` 600 `fg.primary` truncated, format and size `type.caption` `fg.secondary` tabular) · tools (`role="toolbar"`, IconButton ghost sm, vertical line `border.divider` between groups) · value (zoom 125%, page 3 / 12, `type.caption` tabular `fg.secondary`) · stage (viewing area, background `bg.sunken`, scrolls inside when content overflows, focus ring `border.focus` inside) · image (shadow `shadow.sm`) · pdf (`object`, fills the area) · video (PR-65, `video` with the browser's player, fills the area height and keeps its ratio, `bg.sunken` around it) · watermark (PR-65, text repeated at an angle over an image or video, `type.label` 600 `fg.watermark` with a `fg.watermark-shadow` shadow, `space.48` between rows and `space.64` between repeats, -30 degrees, even rows offset by half a repeat, D-169) · table (CSV and text, background `bg.surface`, cell padding `space.4` `space.8`, row lines `border.divider`. The header row is `bg.sunken` with `type.label` 600 and sticks to the top. The line number column is `type.caption` `fg.tertiary`, right aligned, and sticks to the left. Text uses `font.family.mono` at `type.label` with no row lines) · highlight (a highlighted line: background `bg.row-selected` and a `fg.primary` 600 line number. No left stripe, D-57) · note (one line shown when only part of the file is drawn, `type.caption` `fg.secondary`) · card (EmptyState with a format icon, a message and a download button) · status (hidden announcement line for zoom, page and rotation changes) · pin (R-02, a spot comment on the image: circle `size.icon-24`, background `brand.default`, text `brand.on-brand` caption 600 tabular, 2 border `bg.surface`, `shadow.sm`. Resolved = background `fg.tertiary` with `fg.inverse` text, the chosen pin = a 2 outer ring in `border.focus`, the spot being picked = a dashed `brand.default` ring on `brand.subtle`).
## Props
Generated from the contract.
## Variants
6 kinds × 4 heights.

| kind | Viewing area | Toolbar |
|---|---|---|
| image | The image. Starts fitted to the area (small images at 100%) | zoom out · zoom · zoom in · fit · rotate · download |
| pdf | The browser's built-in PDF viewer (`object`). Page and zoom go in the address fragment (`#page=3&zoom=125`) | previous page · page · next page · zoom out · zoom · zoom in · fit · open in a new window · download |
| video | The video (`video`, `controls`). Play, pause, seek, sound and full screen come from the browser's player. `poster` shows before playback | download |
| csv | A table of line numbers, a header row and cells. Columns that hold only numbers align right | previous highlighted line · position · next highlighted line (with `highlightLines`) · download |
| text | Line numbers and monospace text. Long lines wrap | same as csv |
| other | File card (format icon, "This format cannot be previewed", download) | download |

height sm 240, md 400, lg 560 (multiples of `space.64`), fill (remaining height of the parent, for a Dialog or a pane next to a list). In a narrow container (under 400 wide) the name takes its own line and the tools move to the next line.

Without kind, `fileViewerKind(name, mimeType)` decides. The MIME types `image/*`, `video/*`, `application/pdf` and `text/csv` come first, then the extension. mp4, m4v, webm, mov and ogv are video (PR-65). Audio files are still other. csv and tsv are csv, and txt, log, md, json, xml, yaml, yml, ini and sql are text. `text/*` and `application/json` with an unknown extension are also text. CSV files often arrive as `text/plain` or with a spreadsheet app's MIME type, so the extension is checked before `text/*`.
## States
default · focus (focus ring `border.focus` 2px inside the viewing area, the IconButton focus ring on tools) · loading (a Skeleton rect in the viewing area while `loading` is set or the image, CSV or text file downloads. The Skeleton appears after `duration.normal`, so fast responses do not flicker. root `aria-busy`) · error (when `error` is set, the image breaks, the video still fails after a refresh, or the CSV or text file cannot be fetched, EmptyState kind="error" with the reason and try again. Download stays in the toolbar). hover, active and disabled belong to the tool buttons (IconButton) and do not apply to the root.
## Behavior
Images start fitted to the area (images smaller than the area show at 100%). Zoom moves through 25, 50, 75, 100, 125, 150, 200, 300 and 400% (`nextZoom`). Zooming in from the fitted scale goes to the first larger step. Rotation turns right by 90 degrees, and fit uses the rotated shape. When the image is larger than the area, drag it to move. A double press switches between fit and 100%. A new file resets fit and rotation.

PDFs use the browser's built-in PDF viewer in an `object`, and page and zoom go in the address fragment (no PDF library and no outside requests). Turning a page reopens the viewer at that page. With `pageCount` the toolbar shows "3 / 12" and turns off next page on the last page. Without it, it shows "Page 3". The toolbar does not know which page the user scrolled to inside the built-in viewer. Browsers without a built-in PDF viewer (`navigator.pdfViewerEnabled === false`, including headless browsers) show a message card ("This browser does not show PDFs directly") with a download button, and open in a new window stays in the toolbar. The same card shows when the `object` cannot draw the document.

CSV and text (PR-57): pass the content in `text`, or let the viewer fetch it from `src`. With `text`, `src` is not fetched. A screen that must check permission and write an audit log before opening an original passes the content it fetched in `text` and handles downloads with `onDownload`. Bytes fetched from `src` are read as UTF-8 first (with or without a BOM) and as EUC-KR when they are not UTF-8 (bank and card statements). UTF-16 is recognized by its BOM. When the fetch fails the error block shows, and try again fetches again.

CSV is read with `parseCsv` (contracts). It reads delimiters, line breaks and `""` inside double-quoted cells, and picks the delimiter that appears most in the first line out of comma, tab, semicolon and pipe. The first line is the header row, and with `csvHeader={false}` every line is a body row. A column whose body cells are all numbers (thousands commas, signs, decimals, %) aligns right. Cell text is shown as it is (no formatting or units added). Long cells are truncated and the full text is in `title`. Text files show one row per line, and long lines wrap.

Line numbers follow the file's line order and start at 1. The CSV header row is line 1. A row with a line break inside quotes uses its first line number and takes up several lines. `highlightLines` highlights the rows that contain those lines. Line numbers that are not in the file are ignored. The viewer opens with the first highlighted line in the middle of the viewing area and scrolls only inside the area (the page does not move). With highlighted lines the toolbar shows previous and next highlighted line buttons and "1 / 2", and next on the last one goes back to the first. When `highlightLines` or the file changes, the viewer returns to the first highlighted line.

Up to 2,000 lines are drawn at once (`FILE_VIEWER_MAX_LINES`). Past that, only the 2,000 lines around the highlighted line are drawn (the first 2,000 without a highlight), and a line under the toolbar reads "Showing lines 501 to 2,500 of 12,480". Files over 10MB (`FILE_VIEWER_MAX_TEXT_BYTES`) are not fetched and show the file card. An empty file also shows the file card. Spreadsheet files (xlsx) are not read (other).

Video (PR-65): `src` and `poster` go to a `video` with `preload="metadata"`, so only the length loads first. The player is the browser's, so the browser handles the keyboard (Space plays and pauses, ← → seek) and screen readers. For addresses that stop working after a while, such as signed addresses, pass `refreshSrc`. When the video fails to load (including a seek that refetches from an expired address), the viewer calls `refreshSrc` once, reopens the video at the new address, moves to the time it was at and keeps playing if it was playing. Once the new address is ready to play, the next expiry can call it again. When the new address also fails or `refreshSrc` rejects, the error block shows, and try again reopens the video and goes through the same steps. Without `refreshSrc` the first failure shows the error block. When `src` changes, the refreshed address is dropped.

Watermark (PR-65): the `watermark` text repeats at an angle over an image or video. Put the viewer's name and the time in it ("Viewed by Han Jiwon · 2026-12-13 14:02") so a screen capture shows its source. The viewer measures one repeat of the text to work out how many rows and repeats cover the area's diagonal, and measures again when the area resizes. It stays fixed over the area, so zooming, dragging and rotating the image do not move it. Clicks, drags and pins pass through it. White text at 56% with a black 40% shadow shows as the shadow on light areas and as the text on dark areas, and is the same in light and dark themes (D-169). PDFs, CSV, text and file cards get no watermark. Videos turn off full screen, picture in picture and casting (`controlsList="nofullscreen noremoteplayback"`, `disablePictureInPicture`), because those show the video on its own without the watermark. In browsers that ignore `controlsList` (Safari, Firefox), the video leaves full screen or picture in picture as soon as it enters. The watermark marks the source of a screen capture and does not stop copying. Server permissions and audit logs protect the original.

Download calls `onDownload` when given. Otherwise the browser downloads `src` with the file name (`a[download]`). With `downloadable={false}` the button is gone. Videos also turn off the player's download item (`controlsList="nodownload"`) and the right-click menu (save as).

Spot comments (R-02, images only): `pins` x and y are 0 to 1 ratios of the original image before rotation, so a pin stays on the same spot through zoom and rotation (`rotatePinPoint`). The pin's center is the spot, and its number is `label` or the list position. With `onPinPress` pins are buttons (named "Comment 2: first line", plus ", resolved"); without it they are named images. The chosen comment is `activePin` (aria-current). With `onPinAdd` a "Comment on a spot" toggle (`map-pin`) sits at the end of the zoom group. Turning it on moves focus to the viewing area and shows a pick marker in the middle. Click the image, or move the marker with the arrow keys (2%, Shift 10%) and press Enter or Space, and the spot is passed back as a ratio of the original image (`unrotatePinPoint`, four decimals) and the toggle turns off. Esc stops. While it is on, drag-to-pan and double-click-to-fit pause and pins cannot be pressed. The screen draws the comment text and list (a Timeline or list beside it). There are no pins on PDF pages (the browser's built-in viewer gives no place to draw them).

Control the page with `page` and `onPageChange`, or leave it to `defaultPage`. Zoom and rotation are managed inside.

| Key | Action |
|---|---|
| Tab | Toolbar (one current button) → viewing area |
| ← · → | Previous or next button in the toolbar (skips turned-off buttons) |
| Home · End | First or last button |
| Enter · Space | Press the button |
| + · = / − / 0 | Zoom in, zoom out or fit in the image area |
| R | Rotate right in the image area |
| Arrow keys · Enter · Esc | With spot comments on: move the pick marker (Shift = 10%), pick, stop |
| Arrow keys | Move a zoomed image (scroll the area) |
| Arrow keys · PageUp · PageDown · Home · End | Scroll the table or text area (when the area has focus) |
| PageUp · PageDown | Previous or next page in the toolbar (PDF) |
| Space · ← · → | Play, pause and seek in the video player (browser) |
## Accessibility
The root is `role="group"` named "Preview of {file name}". The toolbar is `role="toolbar"` (named "Viewer tools", `aria-controls` pointing at the viewing area) with a single tab stop (roving tabindex). Button names come from IconButton `label`, the same as the tooltip. Fit uses `aria-pressed`. The image area is `role="group"` named "Image area" and reads the key hints through `aria-describedby`. When content overflows it is a scroll region reachable with Tab. The image `alt` is `alt` or the file name. The PDF `object` has `title` and `aria-label` set to the file name. The video's `aria-label` is `alt` or the file name, and the browser reads the player's controls and state. The watermark is `aria-hidden` and is not read (decoration, a contrast exception, D-169). CSV and text files are a `table` named by the file name (`caption`). Header cells are column headers and line number cells are row headers. A highlighted line is not marked by color alone. Hidden text "highlighted line" follows the line number, and the number is bold. The table or text area is `role="group"` named "Table area" or "Text area" and is reachable with Tab. A hidden `role="status"` reads zoom, page, rotation and highlighted line changes ("Zoom 125%", "Page 3 of 12", "Highlighted line 2 of 2, line 12"). Loading sets `aria-busy` on the root, and errors use EmptyState `role="alert"`. Text contrast is 4.5:1 or more with `fg.primary` and `fg.secondary`, and the focus ring always shows. There is no motion (zoom changes apply at once).
## Density
Tool buttons are IconButton sm (the density's `control-height-sm`). The viewer height does not depend on density. On phones (touch) the buttons are finger sized.
## Platform differences
The web uses an `img` for images, the browser's built-in PDF viewer (`object`), a `video` for videos, and a `table` for CSV and text. Native shows images in an Image with pinch zoom, and opens PDFs in the OS preview (share sheet or quick look). Native draws CSV and text from the same line model (`parseCsv`, `splitTextLines`) in a FlatList. Native videos use the OS player with the same watermark grid on top. The props are the same.
## Avoid
Adding a PDF library or an outside viewer service (outside requests) to draw PDFs → review. Painting the viewing area with a status color, or a red background for errors (D-56) → review. Sending files to an address outside your server for previews → review. Tool buttons with icons and no `label` → IconButton blocks it. A colored left stripe or a status color background on highlighted lines (D-57) → review. Changing how CSV cell values read (formatting, units, rounding) → review, show the original as it is. Using it as a table to edit, sort or filter CSV → DataTable. Drawing your own video controls → review, use the browser's player. Adding a separate layer to put the watermark over PDFs or tables → review. Changing the watermark color to a status or company color → review.
## Stories
Image · Pdf · Csv · Text · Other · LoadingError · Expand · Pins · Video (poster, downloads off, address refresh, watermark) · Watermark (watermark on an image).
## References
SY-16 · PG-44 · PR-57 (CSV and text, the evidence line in the Terrace One transaction detail) · PR-65 (video and watermark, the service admin's report review screen). The preview in the document box (`ecm/my-docs/browser`). Attachment (file type and size format `inferAttachmentType`, `formatAttachmentSize`), EmptyState (file card and errors), IconButton. Benchmarks are for structure only.
