---
props:
  value: "Color value `#RRGGBB` (controlled)"
  defaultValue: Initial value (uncontrolled)
  onChange: "Called when the color changes, with `#RRGGBB` in upper case or null"
  presets: "Preset colors `{ value, label }`, shown as swatches below the box"
  size: Height
  disabled: Disabled
  readOnly: Read-only
  invalid: Error (automatic with a Field error)
  required: Required
  name: Form name
  label: Accessible name outside a Field
examples:
  CompanyColor: Company color — Pick a preset color or press the swatch to open the color picker. Typing the value into the box works too.
  QrColor: "QR color — The picked color goes straight into the QR code. The value is a `#RRGGBB` string, so it is stored and passed on as it is."
  Typed: Typing and errors — Lower case and values without the hash are read. A value that cannot be read shows an error under the box and the value stays unchanged.
  Locked: Read-only and disabled — A read-only field can be read and copied. A disabled field does not take focus.
---
# ColorField
## Purpose
Use it to enter one color (company color · QR color · label color). People pick a preset color, press the swatch to open the browser's color picker, or type the value as `#RRGGBB`. Where people choose one of a few fixed options (status color · tone), use SegmentedControl or Select. Changing the colors of the whole screen from the picked color is the job of TrellisProvider `theme.brand`.
## Anatomy
root (`tl-color-field`, stacks the box and the preset colors with a `space.8` gap) · box (the same box as Input: `bg.surface`, 1px `border.strong`, `radius.md`, height `density.control-height-*`) · swatch (the current color, `radius.xs`, side `space.16` for xs · sm / `space.20` for md / `space.24` for lg · xl. The browser's color input lies over it, so pressing it opens the color picker. One diagonal line when there is no color) · control (the value text box, `font.family.mono`, the placeholder is an example value) · presets (a row of preset colors, round swatches of `space.24` with a `space.8` gap, wrapping when they overflow) · error text (the Field error slot or below the box).

The swatch and the preset colors have an inner border of `fg.primary` at 16%. White and colors equal to the surface still show their place.
## Props
Generated from the contract. The value is a `#RRGGBB` string in upper case, or null when empty. Alpha is not accepted. The `label` of `presets` becomes the accessible name and the tooltip of a swatch.
## Variants
Five sizes (xs 26 · sm 30 · md 36 · lg 42 · xl 48). With `presets` a row of swatches is added below the box.
## States
default · hover (border `border.hover`) · focus (text box: border and 1px ring `border.focus`. Swatch and preset colors: 2px focus ring) · disabled (`bg.sunken`, no border, dimmed swatches) · error (border `status.danger.default`, `aria-invalid`. The component finds values it cannot read itself). active and loading do not apply. A read-only field (`readOnly`) can be read and copied. Its swatch cannot be pressed and preset colors are not drawn.
## Behavior
Six typed digits become the value right away. Other text is read when focus leaves the field (Enter · Tab · pressing outside) with contracts `parseHexColor`. It accepts values without the hash, lower case and three digits (`F60` → `#FF6600`), and shows what it read as `#RRGGBB` in upper case. Text that cannot be read shows "Enter a color value like #FE5C2B" and the value stays unchanged. An empty field gives null. White space in pasted text is removed.

Pressing the swatch opens the browser's color picker, and `onChange` keeps coming while the color moves in the picker. Pressing a preset color makes it the value and drops the text being typed.

| Key | Action |
| --- | --- |
| Enter | Reads the typed value |
| Space · Enter (swatch) | Opens the color picker |
| ← · → · ↑ · ↓ (preset colors) | Moves to the previous · next color and picks it. Wraps from the end to the start |
| Home · End (preset colors) | First · last color |
| Tab | Swatch → text box → preset colors (one stop) → next field |

With value it is controlled and with defaultValue uncontrolled. When value changes from outside, the text in the box changes too. With `name` a hidden input holds the current value (`#RRGGBB` or an empty string).
## Accessibility
The text box is named by the Field label (or `label`). The swatch is named "Pick {label}" ("Pick a color" without a label). Preset colors are `role="radio"` inside a `role="radiogroup"` (named "Preset colors"). Each is named by `presets[].label`, and the picked color is marked with `aria-checked` and an outer ring (not by color alone). Only the picked color (or the first one) is in the tab order. Error text is read from the Field error slot or from `role="alert"` below the box. Write a name (Orange · Indigo) in `presets[].label`, not the value, so people who do not know the value can still choose.
## Density
Box height `density.control-height-*` (touch 44 · 48 · 56), input text `density.input-font-size` (touch 16). For finger input (touch density · phone width · coarse pointer) preset colors are `space.32` with a `space.12` gap (44 between swatch centers).
## Platform differences
The web uses the browser's color picker (its look differs by browser and OS). Native has no such picker, so the swatch only shows the current color and the value is entered as text or from the preset colors. Props are the same.
## Avoid
Using `<input type="color">` directly in a block → ColorField · storing a color value as plain Input text (no format check) · writing the value (`#FE5C2B`) in the `label` of a preset color · using a picked color as a text color without a contrast check (body text needs 4.5:1) → review.
## Stories
CompanyColor · QrColor · Typed · Locked.
## References
TimeField (reading on leave · error text), Input (box shape), WAI-ARIA APG Radio Group. The value notation is the same as `normalizeHex` of the theme engine `@terracelab/trellis-tokens/theme`.
