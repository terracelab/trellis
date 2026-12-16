# Motion principles and tokens

Transitions in Trellis components use only the durations and easings defined as tokens. This guide lists the five motion principles and where the existing tokens are used. A catalog of the transitions used in apps and web services, with moving examples, is on the [Motion](https://trellis.terracelab.co.kr/en/docs/foundations/motion/) page of the site.

## Principles

1. **No motion without a purpose.** Motion explains a state change, a spatial relationship or feedback.
2. **Respond to input within 100ms.** Press, hover and selection change within 100ms.
3. **Decelerate on enter, accelerate on exit.** Exits are shorter than entrances.
4. **The more often it is seen, the shorter and smaller.** A menu opened dozens of times a day takes 100ms. A bottom sheet opened now and then takes 300ms.
5. **Follow the reduced motion setting.** Loops stop, and movement and scaling become fades.

The shorter exit in principle 3 and the fade in principle 5 are not in the components yet. See "Not tokens yet" below.

## Duration tokens

| Token | Value | Used for |
| --- | --- | --- |
| `--tl-duration-fast` | 100ms | Background, text color and border changes on hover, active and selection. Small popups (Menu, Popover, Tooltip) |
| `--tl-duration-normal` | 150ms | Dialogs, page enter, switches |
| `--tl-duration-slow` | 200ms | Drawers, the tab underline, collapsing |
| `--tl-duration-slower` | 300ms | Bottom sheets, toasts, the width of a progress bar |
| `--tl-duration-spin` | 900ms | One turn of a spinning indicator |
| `--tl-duration-pulse` | 1500ms | One cycle of a repeating indicator (skeleton, progress line, blink) |

The first draw of a chart takes `calc(var(--tl-duration-slower) * 2)`. Lines are revealed from the left and bars grow from the baseline. Segmented bars are revealed from the left and donuts are drawn clockwise from 12 o'clock.

When the data changes, charts do not move by default. A chart with `animateChanges` moves from the old values to the new ones over `--tl-duration-slower`. The rules are in [Choosing a chart](./charts.md).

## Easing tokens

| Token | Value | Used for |
| --- | --- | --- |
| `--tl-easing-standard` | `cubic-bezier(0.2, 0, 0, 1)` | The default. Transitions between states |
| `--tl-easing-enter` | `cubic-bezier(0, 0, 0, 1)` | Entering |
| `--tl-easing-exit` | `cubic-bezier(0.3, 0, 1, 1)` | Leaving |

Do not use the numeric names (`--tl-duration-100`) or `--tl-easing-decelerate` and `--tl-easing-accelerate` in app code. Use only the semantic names in the tables above.

## How to use them

```css
.row {
  transition: background-color var(--tl-duration-fast) var(--tl-easing-standard);
}

.panel {
  transition: transform var(--tl-duration-slow) var(--tl-easing-enter);
}
```

- When hover, active or selection changes a color, put a `transition` on that element.
- Prefer `transform` and `opacity`. Animate width and height only when the content below has to move.
- Do not count numbers up. In charts only lines and bars move, and value text shows the new value from the start.
- When the screen changes, the new content appears once with a slight rise. It does not slide by direction.
- While content loads, draw a [Skeleton](../components/Skeleton.md) of the same shape right away. Skeleton appears after 150ms, so the app does not add its own delay.

## Reduced motion

When the user turns on reduced motion on the device, the tokens set every duration to 0ms. Setting `<html data-motion="reduce">` in the app does the same. Transitions finish at once. Do not write `transition: none` in components or apps.

Only [Spinner](../components/Spinner.md) keeps turning, with `--tl-duration-essential`. It tells the user that work is in progress.

## Not tokens yet

These values in the catalog are provisional. They are not tokens, so do not use them in app code.

- Exit durations shorter than the entrance. Overlays in the components use the same duration for enter and exit today.
- Transitions longer than 300ms, and springs.
- A rule that turns movement into a fade under reduced motion. Today the change is instant.
