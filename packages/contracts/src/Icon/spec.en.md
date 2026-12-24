---
props:
  name: Icon name (Lucide). Give either name or svg
  svg: An SVG element the app owns (a logo or product glyph). Give it in place of name
  size: Size
  label: Accessible name for an icon that carries meaning. Without it, the icon is decorative
examples:
  Sizes: Sizes — 16, 20 and 24. The color follows the text color.
  AppSvg: SVG the app owns — Logos and product glyphs that Trellis icons do not have go in through svg. They fit the same box (16, 20 or 24).
---
# Icon
## Purpose
Use it for line icons next to buttons, menus and states. For module app icons (tiles), use ModuleIcon. An app's own logo or product glyph that Trellis icons do not have goes in through `svg`.
## Anatomy
svg (24 viewBox, stroke `currentColor` 1.5, no fill). The color follows the text color. An SVG the app owns sits inside a box of the same size (span, `data-custom`).
## Props
Generated from the contract.
## Variants
size 16 · 20 · 24.
## States
default.
## Behavior
Names come only from `ICON_NAMES` in `@terracelab/trellis-icons` (generated from Lucide). An unknown name is a type error.

SVG the app owns (PR-87): give an SVG element in `svg` and the icon draws it in the same box (16, 20 or 24) in place of `name`. The drawing needs a `viewBox` to scale to the box. The drawing sets its own color. A glyph drawn with `currentColor` follows the text color, and a logo with its own colors shows as it is. Give only one of `name` and `svg` (both or neither is a type error). `icon` and `iconEnd` on Button and `icon` on IconButton take the same element in place of a name. `icon` on other components (SideNav, Menu, Tag and so on) takes names only.
## Accessibility
Without a label, the icon gets `aria-hidden`. For a button with only an icon, the IconButton label becomes the name. An SVG the app owns follows the same rule. With a label the box is `role="img"`, and a `title` inside the drawing is not read.
## Density
Size does not change with density. It stays 16 in compact. The tokens `size.icon.16`, `20` and `24` set the size (`data-size` with a zero-specificity `:where` rule, R-37). When an app enlarges these tokens in a text size mode, icons grow too. Sizes a component sets itself (75% inside the MultiSelect box and so on) still win. The width and height attributes stay as a fallback without CSS (they equal the default token values, so nothing moves).
## Platform differences
Native draws the same data with react-native-svg. `svg` takes a react-native-svg element.
## Avoid
Importing Lucide directly (the rule is one adapter in one place). Coloring an icon with a status color (use Badge or StatusDot for states). Redrawing through `svg` a picture that Trellis icons already have (icons then differ from screen to screen).
## Stories
Sizes · InButton · AppSvg (SVG the app owns, PR-87).
## References
Lucide (ISC).
