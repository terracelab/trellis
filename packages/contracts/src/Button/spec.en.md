---
props:
  variant: Role. `primary` is the one main action on a screen, `secondary` is the default, `ghost` sits inside tables and toolbars, `danger` is for actions that cannot be undone
  size: Height (density token)
  icon: Leading icon. A Trellis icon name or an SVG element the app owns
  iconEnd: Trailing icon (dropdown or next step). A name or an SVG element the app owns
  loading: In progress. The button cannot be pressed and shows a spinner
  disabled: Disabled
  disabledReason: Why it is disabled. Use with disabled. The button stays focusable and gives the reason in a tooltip and through aria-describedby
  fullWidth: Fills the parent width
  type: Form behavior
  href: Address. With it the button renders as a link that looks like a button. In-app addresses go through TrellisProvider navigate and outside addresses open in a new tab
  external: Outside address that opens in a new tab. Use with href. Without it, addresses that start with http(s) count as outside
  onPress: Called when pressed. With href it is called before the move
  children: Label
examples:
  Variants: Roles — Use one primary for the main action on a screen and danger for actions that cannot be undone.
  States: States — In progress, disabled and sizes.
  DisabledReason: Disabled reason — An action the user has no permission for or whose deadline has passed. The button stays focusable and a tooltip gives the reason.
  AppIcon: SVG icon the app owns — A logo that Trellis icons do not have goes into icon as an SVG element. Size and spacing match an icon given by name.
  AsLink: Link that looks like a button — A move that has to look like a button, such as "New" above a list. In-app addresses go through TrellisProvider navigate and outside addresses open in a new tab.
---
# Button
## Purpose
Use it to run an action. A screen has one primary button (save, issue, request approval). Use a link to navigate. When a move has to look like a button ("New" above a list, the main action in a sidebar), give it `href`.
## Anatomy
root (`tl-button`, height `density.control-height-*`, radius `radius.md`) · icon (16) · label (600. Text size xs · sm `type.caption` 12, md `type.label` 13, lg · xl `type.body` 14) · spinner (loading).
primary uses a `brand.default` background with `brand.onBrand` text, secondary uses `bg.surface` with `border.default`, ghost is transparent, danger uses `status.danger.default` with `status.danger.on`.
## Props
Generated from the contract.
## Variants
4 variants × 5 sizes (xs · sm · md · lg · xl).
## States
default · hover (`brand.hover` · `bg.canvas`) · active (`brand.active` · `bg.sunken`) · focus (ring) · disabled (`bg.sunken` with `fg.disabled`) · loading (spinner, width kept).
## Behavior
While loading, the button cannot be pressed and sets `aria-busy`. The label keeps its width so the button does not shrink. A submit button that is loading or disabled does not submit the form.

Icons (PR-87): `icon` and `iconEnd` take a Trellis icon name. For an app's own logo or product glyph that Trellis icons do not have, give an SVG element in place of the name (the same as `svg` on Icon, and it needs a `viewBox`). Size (16) and spacing stay the same, and while loading a spinner takes the place of the leading icon.

Link that looks like a button (href): with `href` the button renders as an `<a>` with the same look. In-app addresses go through TrellisProvider `navigate`, so the document does not reload. Presses that open a new tab (Ctrl, Cmd, Shift, Alt, middle button) are left to the browser. Outside addresses (starting with http(s), or `external`) open in a new tab. `onPress` is called before the move and the move still happens. When disabled or loading, the address is removed and nothing moves. `type` is not used.

Disabled reason (disabledReason): when it is given with disabled, the button looks disabled but stays focusable. Pointing at it or focusing it with the keyboard shows the reason in a Trellis Tooltip. Pressing it does not call onPress. Use it for reasons the user cannot see on the screen, such as a missing permission or a passed deadline. Without disabled it is ignored.
## Accessibility
Renders `<button type>`. Icons are decorative and are not part of the name (an SVG the app owns too). Use IconButton for a button with only an icon. Enter and Space press it. With `href` it renders `<a>`, so the role is link and Enter opens it. A link that opens a new tab gets the hidden text "opens in a new tab" at the end of its name. A link that cannot be pressed has `aria-disabled="true"` and no address. With disabledReason the button uses `aria-disabled="true"` instead of native `disabled`, so it stays in the Tab order. The reason is hidden text (`hidden`) linked with `aria-describedby`, so it is read as a description after the name. The tooltip only shows the same text.
## Density
xs · sm · md · lg · xl = `density.control-height-*` (compact and comfortable 26 · 30 · 36 · 42 · 48, touch 44 · 44 · 48 · 56 · 56). Side padding xs `space.6` · sm `space.8` · md `space.12` · lg `space.16` · xl `space.20`.
## Platform differences
Native uses Pressable and has no hover. `href` goes through navigate (the injected router) for in-app addresses and `Linking.openURL` for outside addresses, the same as Link.
## Avoid
Two primary buttons on one screen. "Yes" or "OK" in a confirmation dialog (use a label that names the result). A button that navigates instead of a link (do not call the router in `onPress`, give it `href`). A button with `href` inside a sentence (use Link). An action blocked by a permission or a deadline that is disabled without a reason (use disabledReason). Code review checks these.
## Stories
Variants · Sizes · Icon · Loading · Disabled · DisabledReason · AsLink · AppIcon (SVG icon the app owns, PR-87).
## References
content.md §5 (button labels).
