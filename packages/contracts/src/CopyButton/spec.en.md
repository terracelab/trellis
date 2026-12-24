---
props:
  value: Text to copy
  label: What is copied. The name and tooltip read `{label} 복사` (Copy {label})
  showLabel: Shows the text `{label} 복사` (Copy {label}) next to the icon
  variant: Role
  size: Size (the same as Button and IconButton)
  disabled: Disabled
  onCopy: Called after copying
  onError: Called when copying fails
examples:
  InRow: Next to a value — An icon-only button sits after the value it copies. After copying, the icon turns into a check for two seconds.
  WithLabel: With text — When copying is the main action of a screen, show the text next to the icon.
  Sizes: Sizes — Use sm next to a value and xs in a narrow table.
  Failure: Failure — When the clipboard cannot be used, the button says so in the tooltip and to screen readers.
---
# CopyButton
## Purpose
Use it for a button that copies one value to the clipboard. Put it next to a value that people paste elsewhere, such as a short link, an account number, a document number or an API key. For a value in a description list use `copyable` on DescriptionList, and for the original of a masked value use `copyable` on MaskedValue (both draw this button). To copy a cell value in a table, use `copyable` on the DataGrid column.
## Anatomy
Icon only (the default): IconButton (copy icon, a check for two seconds after copying) with a tooltip. With text (`showLabel`): Button (copy icon and `{label} 복사`, Copy {label}). Both are followed by hidden status text (`role="status"`). It has no colors or sizes of its own (it uses Button and IconButton as they are).
## Props
Generated from the contract.
## Variants
3 variants (ghost · secondary · primary) × 5 sizes (xs · sm · md · lg · xl), with or without showLabel. Use ghost at xs or sm next to a value or in a table cell, and `showLabel` with primary when copying is the main action of a screen.
## States
default · hover · active · focus · disabled. The two seconds after copying are not a state. They are a result notice (`data-copied`).
## Behavior
Pressing it writes `value` to the clipboard. `value` may differ from what is shown (an amount without commas, a full address).

After a successful copy, the icon turns into a check and the tooltip shows `복사했습니다` (Copied) for two seconds (`COPY_FEEDBACK_MS`), then everything goes back. `onCopy(value)` is called. Pressing again within the two seconds copies again and restarts the time.

When copying fails (permission denied, or the clipboard cannot be used), the icon stays the same and the tooltip shows `복사하지 못했습니다. 값을 직접 선택해 복사하세요` (Could not copy. Select the value and copy it yourself) for two seconds. `onError(error)` is called. People learn about the failure even when the app shows no Toast.

The Clipboard API works only in a secure context (https or localhost). On an intranet page opened over http, the button selects a hidden input and copies that way. When neither works, it reports a failure.

When it shows only an icon, pointing at it or focusing it with the keyboard shows its name in the tooltip (`{label} 복사`). A button with visible text does not repeat its name in a tooltip and shows only the result.
## Accessibility
Renders `<button>`. The name is `{label} 복사` (Copy {label}), as `aria-label` when it shows only an icon and as the visible text with `showLabel`. Several copy buttons on one screen stay distinct by name. The result is read from the `role="status"` text after the button (copied, or could not copy). The result is never shown through color or an icon alone. Enter and Space press it.
## Density
Sizes are the same as Button and IconButton (`density.control-height-*`). Use sm in a table cell or next to a description list value, and xs in a narrow table.
## Platform differences
Native writes with expo-clipboard and reports the result with text next to the button and an accessibility announcement (`AccessibilityInfo.announceForAccessibility`) instead of a tooltip.
## Avoid
A name of only "Copy" without `label` (several buttons cannot be told apart, and it is a type error). Letting people copy a masked value (resident registration number, account number) without revealing it first (use `copyable` on MaskedValue). Announcing the copy result once more with a Toast (the button already does). Code review checks these.
## Stories
InRow · WithLabel · Sizes · Failure.
## References
content.md §5 (button labels and result messages).
