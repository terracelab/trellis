---
props:
  label: Input name (needed outside a Field)
  placeholder: Example text
  value: Text (controlled)
  defaultValue: Initial text
  onChange: Called when the text changes
  onSend: Sends the text and the attached files
  attachable: Attaches files (the attach button, pasting and dropping)
  accept: File types to accept (also filters pasted and dropped files)
  defaultFiles: Files attached from the start
  maxLength: Character limit (shows the count near the limit)
  maxRows: Most rows the input grows to
  enterToSend: Enter sends (Ctrl+Enter when false)
  loading: Sending
  disabled: Disabled
  sendLabel: Send button text
  sticky: Sticks to the bottom of the screen on phones
  suggestions: Suggested questions above the input (pressing one puts it in the input)
  mentions: People listed after "@" (mentions)
  commands: Commands listed after "/" at the start of the text
  onCommand: Called when a command is picked
examples:
  Chat: Message input — Enter sends and Shift+Enter adds a line. Enter during Korean composition does not send. Attached images show as thumbnails and other files as chips.
  Suggestions: Suggested questions — They sit above the input. Pressing one puts its text in the input, where it can be edited before sending.
  Reply: Customer reply — For long text, Enter adds a line and Ctrl+Enter sends. Inside a Field it uses the Field label and help.
  MentionsCommands: Mentions and commands — "@" lists people and "/" at the start lists commands above the input. Arrow keys move, Enter or Tab inserts. Enter during Korean composition only commits the text.
  Images: Pasting images — Copy a screen capture and paste it in the input, or drop files on it. Images show as thumbnails before sending, other files as chips, and each can be removed. Files that do not match `accept` are not attached.
---
# Composer
## Purpose
Use it to write a message and send it with files in a conversation or a support case. It puts a growing input, an attach button and a send button on one line. Screen captures and photos can be pasted or dropped in, and show as thumbnails before sending (PR-58). Use Textarea for long text that is saved (remarks · reasons) and FileUpload for an area that only uploads files.
## Anatomy
root (`tl-composer`, no frame: the place it sits in sets padding and the top line) · suggestions (suggested questions, SuggestionChips above the input) · files (what is attached, on one line that wraps: images as thumbs, other files as Attachment chips with remove) · thumbs (PR-58, the attached image list: each one a `space.64` square with `radius.md`, border `border.divider`, background `bg.sunken`, and the image covering the box. Remove = a `size.icon-20` circle at the top right with background `bg.surface`, border `border.default` and an x icon in `fg.secondary`. Its press area is `space.10` wider than the circle on every side) · notice (one line per file that was not accepted, circle-alert in `status.danger.default` with `type.caption`. Same look as FileUpload) · drop (the drop area that covers the Composer while files are dragged over it: dashed border `border.focus`, background `brand.subtle`, a paperclip and `놓으면 첨부합니다` in `type.label` 500) · row · attach (IconButton paperclip with a hidden `<input type="file" multiple>`) · input (`<textarea>`, `bg.surface` · `border.default` · `radius.md`, text `density.input-font-size`, one-line height `density.control-height-md`) · count (from 80% of the limit, `type.caption` `fg.tertiary`) · send (primary Button with the send icon) · menu (mention and command list, PG-33: a `role="listbox"` that opens above the input, styled like the Menu popup with `bg.elevated` · `border.default` · `radius.md` · `shadow.md`, width `space.64` × 5, rows `density.row-height` (`space.48` on phones), the highlighted row `bg.sunken`, a mention row = Avatar 24 + name + secondary text, a command row = `/name` + description in `type.caption` `fg.secondary`).
## Props
Generated from the contract.
## Variants
attachable on · off (when off, the attach button, pasting and dropping are all turned off) × enterToSend (Enter sends · Ctrl+Enter sends) × sticky (pinned to the bottom on phones) × mentions · commands on · off (when off it behaves as before: no list, no wrapper around the input, and onSend receives only the text and files. The hidden live region is there when attachable is on or when mentions or commands are given).
## States
default · hover (input `border.strong`) · focus (input `border.focus` border and a 1px outline, same as Textarea) · disabled (input `bg.sunken` · `fg.disabled`, attach and send disabled, `data-state="disabled"`) · loading (the send button shows progress, the input stays usable, `aria-busy` · `data-state="loading"`). active and error do not apply (maxLength stops extra characters).
## Behavior
- Sending: the send button turns on only when there is text (trimmed) or an attached file. Sending calls `onSend(text, files)`, clears the input and files, and keeps focus in the input. When controlled (value), it reports the clear with onChange('').
- Rows: it starts at one row and grows with the text up to `maxRows` (default 6), then scrolls inside.
- Korean input: Enter during composition (`isComposing`, including Safari's keyCode 229) confirms the characters and does not send.
- Attach: the button opens the file picker (`accept`, several files). Attached images show as thumbnails and other files as chips, and a remove button takes each one out.
- Pasting (PR-58): when the clipboard holds images or files (a screen capture, a copied photo, copied files), pasting in the input attaches them and no text is inserted. Content copied from a spreadsheet or document app carries a picture of the text next to the text (`text/html` or `text/rtf` with `text/plain`). In that case the text is inserted and the picture is not attached. Pasting plain text works as before.
- Dropping (PR-58): dragging files over the Composer covers it with a drop area (`놓으면 첨부합니다`). Dropping attaches them and moves focus to the input. Leaving the Composer removes the drop area. Dragged text and links are left to the browser.
- File types: with `accept`, picked, pasted and dropped files are all filtered (`acceptsFile` in contracts). A file that does not match is not attached, and a line above the input row reads `원장 백업.zip: 받을 수 있는 형식이 아닙니다`. It clears the next time a file is attached or the message is sent.
- Thumbnails (PR-58): images (`image/*`) show as `space.64` square thumbnails. Pasted captures can all share one name (image.png), so each file is removed on its own, and removing a thumbnail moves focus to the input. The thumbnail address (blob:) is created when the thumbnail is drawn and released when it is removed, sent or the screen is left. Images the browser cannot draw (HEIC and others) and environments that cannot create the address show a chip. After sending, MessageThread `files[].thumb` shows the image.
- Files from the start (`defaultFiles`): use it to restore a draft or to pass in files received on another screen. It is read once, at the start.
- Suggested questions (`suggestions`): SuggestionChips above the input. Pressing one puts its text in the input (onChange when controlled) and moves focus to the input. It does not send, so the text can be edited first. When Composer is disabled the chips are off too. The app decides when they show (start of a conversation, after an answer) through `suggestions`.
- Phones (`sticky`): below `breakpoint.sm` it sticks to the bottom of the screen (`position: sticky`) with bottom padding for the home indicator (`env(safe-area-inset-bottom)`). Input text is 16 (the touch density input text token), so iOS does not zoom.
- Mentions (`mentions`, PG-33): typing `@` at the start of the text or after a space opens the people list above the input (the `@` in an email address does not). The text after `@` filters names and secondary text and shows up to 8 people. Picking one inserts `@name ` and puts the caret after it. On send, the ids of the people whose `@name` is still in the text come back as the third argument of `onSend`, `meta.mentions` (a name that was inserted and then deleted is left out).
- Commands (`commands`, PG-33): typing `/` at the very start of the text opens the command list (name + description). Picking one inserts `/name ` and calls `onCommand(id)`. When the text still starts with `/name` on send, `meta.command` is that id. Running the command (attaching a card, posting a notice) is the app's job.
- While a list is open, the up and down arrows move the highlighted row, Enter and Tab pick it, and Escape closes only the list (it does not reach a side panel or sheet around it). Typing more opens it again. Keys during Korean composition (Enter included) commit the characters and do not pick. Picking with the pointer keeps focus in the input. When no person or command matches, the list closes.

| Key | Action |
| --- | --- |
| Enter | Send (enterToSend). Adds a line when false. Picks the row when a list is open |
| Shift+Enter | Adds a line |
| Ctrl+Enter · Cmd+Enter | Send |
| Ctrl+V · Cmd+V | Paste. Attaches the images or files in the clipboard |
| ArrowUp · ArrowDown | Move the highlighted row in the mention or command list |
| Tab | Suggested questions → remove buttons on thumbnails and chips → attach → input → send. Picks the row when a list is open |
| Escape | Closes the mention or command list |
## Accessibility
Inside a Field, the input uses the Field label and help (`aria-describedby`). Outside, `label` (or `메시지`) is its `aria-label`. The placeholder is an example, not a name. The attach button is named `파일 첨부` and a chip remove button `사진.jpg 삭제`. Thumbnails are a list (named `첨부 그림`), the image `alt` is the file name, and the remove button is named `image.png 삭제`. When several share a name, the list position tells them apart. Attaching files makes the hidden live region read `파일 2개를 첨부했습니다`, and the reason a file was not accepted is read through `role="alert"`. Dragging is a mouse action, so the drop area is not read (`aria-hidden`). With the keyboard, pasting and the attach button do the same job. The phone keyboard shows a send key through `enterkeyhint="send"`. When the count shows, it is linked to the input's description. The focus ring always shows. With mentions or commands the input has `aria-autocomplete="list"`, and while a list is open it has `aria-controls` (the list) and `aria-activedescendant` (the highlighted row). Focus stays in the input. The list is `role="listbox"` (named `멘션할 사람` or `명령`) and its rows are `role="option"` with `aria-selected`. A hidden live region reads `사람 3명. 위아래 화살표로 고르고 Enter로 넣습니다` (3 people, use the arrows and Enter) and, after a pick, `@박서연 넣었습니다` (inserted).
## Density
One-line height = `density.control-height-md` (compact 28 · comfortable 32 · touch 40), line height `density.body-line-height`, `space.8` between buttons.
## Platform differences
Native uses a multiline TextInput and the document and photo pickers (same onSend). Attached images show as thumbnails of the same size. Dropping is web only, and pasting works only when the OS keyboard offers image paste. The input row moves up with the keyboard (KeyboardAvoidingView). Enter to send works only with a hardware keyboard. Props are the same.
## Avoid
An icon-only send button. A placeholder instead of a label. Hiding how to add a line when Enter sends. Sending on Enter during composition. Input text under 16 on phones. Running a command as soon as it is picked (only insert it, and let the app run it on send). Marking mentions by text color alone (in the conversation, MessageThread `mentions` shows them in bold). Sending a pasted image right away (show the thumbnail and let the user send). Dropping a file of the wrong type without saying so (show the reason). Code review checks these.
## Stories
Chat · Suggestions · Reply · MentionsCommands · Images.
## References
components.md §10 ConversationalWork (input pinned to the bottom), patterns/ConversationalWork (PG-30), SuggestionChips (PG-31), mentions and commands (PG-33), pasting, dropping and thumbnails (PR-58, the Terrace One work assistant). Pulled up from the groupware/messenger/chat and crm/support/tickets blocks (PF-15 · PR-08). Blocks that use mentions and commands: groupware/messenger/chat · platform/assistant/chat.
