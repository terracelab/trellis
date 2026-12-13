---
props:
  open: Open (controlled)
  defaultOpen: Open at first
  onOpenChange: Called when open changes
  trigger: Button that opens it
  title: Title
  description: One-sentence description
  label: Reason field label (`사유` by default, reason)
  placeholder: Example reason
  confirmLabel: Confirm button (says the result)
  minLength: Minimum length (leading and trailing spaces excluded)
  maxLength: Maximum length
  tone: Weight of the confirmation
  note: One line of guidance at the bottom
  onConfirm: Confirm (the reason without leading and trailing spaces)
  loading: In progress
  error: Error text
  children: Extra inputs above the reason field (one or two)
  fieldsValid: Whether the extra inputs are valid (confirm is off when false)
examples:
  Reject: Reject an approval — The reject button stays off until the reason has five characters. Clicking outside does not close it.
  Withdraw: Withdraw an approval — After confirming, it stays in progress until the request finishes, then closes.
  States: States — Confirm off, in progress, and an error message, each opened from its own button.
  WithFields: Extra input — The number of days to add and the reason in one dialog. Outside 1 to 90 days, confirm stays off even with a reason.
---
# ReasonDialog
## Purpose
Use it to confirm an action that needs a reason (rejecting or withdrawing an approval, deleting, revealing hidden details). It is a Dialog with one reason field and a confirm button that says the result. When one or two values come with the reason (days to add, inquiry number, amount), put them above the reason field with `children` so one dialog is enough. For a confirmation without a reason use Dialog, and for three or more fields use Drawer or a screen form.
## Anatomy
Dialog (sm width, `bg.elevated`, shadow and border follow Dialog) · head (title `type.h3`, description `fg.secondary`, triangle-alert `status.danger.default` when danger) · fields (extra inputs, `children`: one or two fields the app wraps in Field, `space.8` apart) · field (Field with Textarea, label `사유` (reason) by default, required dot, character count) · help (minimum length hint, `type.caption` `fg.tertiary`) · error (Field error text, `status.danger.default`) · note (one line at the bottom, `type.caption` `fg.tertiary`) · footer (Cancel secondary, confirm primary or danger).
## Props
Generated from the contract.
## Variants
tone default (primary confirm) · danger (danger confirm and a warning icon before the title). size is fixed at sm.
## States
default · disabled (confirm is off while the reason is shorter than minLength or `fieldsValid` is false) · loading (spinner on confirm, Cancel and Escape blocked, reason field read-only) · error (error text under the reason field, `aria-invalid`). hover, active and focus follow the Button and Textarea inside.
## Behavior
The reason is counted without leading and trailing spaces. While it is too short, confirm is off, and with minLength 2 or more a hint shows the minimum length. With maxLength, a character count shows and input stops at the limit. The app holds the values of the extra inputs and reports whether they are valid with `fieldsValid` (true by default). The confirm button and Ctrl+Enter work only when both the reason and the extra inputs are valid. Why an extra input is wrong shows as that field's Field error. Confirm calls `onConfirm(reason)`, and the app sends the extra values along inside it. If it returns a Promise, the dialog stays in loading until it settles. On success it closes and clears the reason. On failure it stays open and shows `처리하지 못했습니다. 다시 시도하세요` (could not complete, try again), or the error prop when given. Closing rules: clicking outside never closes it, so a reason being typed is not lost. Escape closes it only while the reason field is empty and the extra inputs are untouched (clicking or typing in an extra input counts as touched). Otherwise only Cancel closes it. Escape pressed in a layer that opens outside the dialog, such as a dropdown list or calendar of an extra input, closes only that layer. The app clears the extra inputs in onOpenChange(false). There is no close button at the top right. When it opens, focus goes to the first field (the first extra input if there is one, otherwise the reason field), and when it closes, focus returns to the opening button. With open it is controlled, without it the trigger opens it.
## Accessibility
`role="dialog"` with `aria-modal`, named by title and described by description. The reason field is tied to the Field label, and help, error and count are read through `aria-describedby`. The reason confirm is off (the minimum length, or an extra input's error) shows as text on screen. The extra inputs come before the reason field in document order, so Tab follows that order. Keyboard: Tab cycles inside, Ctrl+Enter (Cmd+Enter on Mac) confirms, Escape closes when the field is empty. The focus ring is always visible.
## Density
Follows Dialog. The reason field has 4 rows (`rows=4`), and text uses `density.input-font-size`.
## Platform differences
Native uses Modal with a multiline TextInput. The hardware back button follows the Escape rule (closes only when the field is empty).
## Avoid
`확인` or `예` (OK or yes) on the confirm button. Rejecting or withdrawing without a reason. Closing on an outside click and losing the reason. Several reason fields (use a form). Three or more extra inputs (use Drawer or a form). Leaving confirm on for a wrong extra input because fieldsValid was not given. Taking a rejection reason only through a Toast. Code review checks these.
## Stories
Reject · Withdraw · States · WithFields.
## References
Dialog, Field, Textarea, components.md §10 ApprovalFlow (reasons for rejecting and withdrawing), content.md §5 (buttons say the result), MaskedValue.
