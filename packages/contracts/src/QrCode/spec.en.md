---
props:
  value: Text to put in the QR code
  label: Accessible name (what the QR code is for)
  size: Side length, including the quiet zone
  level: Error correction level. M by default, H when mark is given
  foreground: Color of the dark modules (a CSS color string). `paper.fg` by default
  background: Background color (a CSS color string). `paper.bg` by default
  quietZone: Quiet zone width in modules
  mark: Center mark (an SVG element with the app's logo)
examples:
  Basic: Basic — Draws an address as a QR code. In the dark theme it still draws dark modules on a light background.
  Sizes: Sizes — Give the side length as a number. Small in a list row, large in a print preview.
  Levels: Error correction levels — A higher level stays readable when covered or dirty, and the modules get denser. Use M on screens and Q or H on print and stickers.
  WithMark: Center mark — Puts the app's logo in the center. Covered modules are read through error correction, so the level goes up to H.
  Colors: Colors — Passes on the colors a user picked. The dark modules must be clearly darker than the background to be read.
  Download: Download — Downloads the code drawn on the screen as a PNG or SVG file. Colors and the center mark go in as shown.
  Invalid: A value that cannot be drawn — When the value is empty or too long, the reason is shown in a place of the same size.
---
# QrCode
## Purpose
Use it to draw text (an address or a number) as a QR code. It fits values people read with a phone camera, such as a short link, an invitation address or an entry number. For an input that receives what a scanner reads, use ScanField.
## Anatomy
svg (`role="img"`, square) · background (rect, `paper.bg`) · modules (one path, `paper.fg`) · quiet zone (4 modules of the background color) · center mark (optional; about 24% of the side is cleared and the app's logo sits inside). For a value that cannot be drawn, a place of the same size (dashed `border.strong`, qr-code icon, one reason line in `type.caption`).
## Props
Generated from the contract.
## Variants
4 levels (L · M · Q · H), with or without mark. size is a number.
## States
default · error (the value is empty or too long to draw, `data-state="error"`).
## Behavior
Turns `value` into a QR code matrix and draws it. Encoding is done by `encodeQr` in contracts (ISO/IEC 18004, versions 1 to 40) with no outside library. Digits only use numeric mode, uppercase letters, digits and nine symbols (`space $ % * + - . / :`) use alphanumeric mode, and everything else uses byte mode (UTF-8). It picks the smallest version for the level and the mask pattern with the lowest penalty. The same value and level always give the same drawing.

The error correction level (`level`) is how much of the code can be covered or dirty and still be read: about 7% at L, 15% at M, 25% at Q and 30% at H. A higher level makes the modules denser. The default is M, and H when `mark` is given. Use M on screens and Q or H on print and stickers.

Colors: by default, `paper.fg` modules on a `paper.bg` background. The paper tokens do not change with the theme, so the dark theme also draws dark modules on a light background (some readers cannot read light modules on a dark background). `foreground` and `background` are for values received as data, such as QR colors a user picked. The dark modules must be darker than the background, and below a 4.5:1 contrast the code may not be read.

The quiet zone (`quietZone`) is the empty band around the code. The default of 4 modules is the minimum in the standard. `size` is the side length including this band. Reduce it only when the surrounding area already has the same color.

Center mark (`mark`): give an SVG element with the app's logo (the same as `svg` on Icon, and it needs a `viewBox`). The modules in the very center (about 24% of the side, an odd number of modules) are cleared and the logo is drawn inside with half a module of padding. Covered modules are read through error correction, so use it only at levels Q and H.

A value that cannot be drawn: when `value` is empty the place reads `QR 코드로 만들 값이 없습니다` (there is no value to make a QR code from), and when it does not fit even version 40 it reads `값이 너무 길어 QR 코드로 만들 수 없습니다` (the value is too long for a QR code). Measure how much fits with `qrCapacity(level)` (2,331 bytes in byte mode at M, and one Korean character takes 3 bytes).

Download: `downloadQrCode(svg, { name, format, pixels })` downloads the code drawn on the screen as a PNG (the default, 1024 pixels a side) or an SVG file. Pass the svg received through `ref`. Colors and the center mark go in as shown, and token colors are fixed to their computed values. To make the image on a server, build the SVG yourself with `encodeQr` and `qrPath`.
## Accessibility
It is `role="img"` and its name is `label`. Say what the QR code is for (`겨울 세일 링크 QR 코드`, QR code for the winter sale link). A QR code is useless without a camera, so show the same value as text too (the address and a CopyButton). The place for a value that cannot be drawn adds the reason after the name.
## Density
Size does not depend on density. To be read on a screen, use a side of at least 96 and keep each module at 2 pixels or more (version 10 has 65 modules, so a side of at least 130).
## Platform differences
Native draws the same matrix with react-native-svg. It exports the image through the share sheet instead of a download.
## Avoid
Showing only the QR code without the same value as text. Light modules on a dark background (inverted). A center mark at level L or M. A quiet zone of 0 next to a different color. A size where long text makes the modules smaller than 2 pixels. Code review checks these.
## Stories
Basic · Sizes · Levels · WithMark · Colors · Download · Invalid.
## References
ISO/IEC 18004 (QR code model 2). "QR Code" is a registered trademark.
