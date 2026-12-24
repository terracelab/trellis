# CSS, themes and density

## Import CSS in this order

```ts
// The app's entry point (main.tsx, layout.tsx, etc.). The order matters
import '@terracelab/trellis-tokens/fonts.css'; // Pretendard Variable (bundled in the package, no external requests)
import '@terracelab/trellis-tokens/tokens.css'; // --tl-* variables · light/dark · density
import '@terracelab/trellis-react/styles.css'; // Component CSS
```

The font is the woff2 file inside the package. It renders the same in TerraceLab's offline desktop app.

## Set the font in your app's base CSS

Components inherit the font and the text color. Put this on `body` in your app CSS. Without it, the screen renders in the browser's default font.

```css
html,
body,
#root {
  height: 100%;
  margin: 0;
}

body {
  background: var(--tl-color-bg-canvas);
  color: var(--tl-color-fg-primary);
  font-family: var(--tl-font-family-sans);
}
```

In a newly created app, remove the default CSS the scaffold added (font, colors, centering). `npx @terracelab/trellis-skill doctor` checks the CSS import order and the font.

## Load only the CSS of the components you use

`styles.css` holds the CSS of every component (about 430KB minified, 52KB gzipped). A service that uses few components replaces the `styles.css` line with one line per component.

```ts
import '@terracelab/trellis-tokens/fonts.css';
import '@terracelab/trellis-tokens/tokens.css';
import '@terracelab/trellis-react/css/Button.css';
import '@terracelab/trellis-react/css/Dialog.css';
import '@terracelab/trellis-react/css/Field.css';
import '@terracelab/trellis-react/css/Input.css';
import '@terracelab/trellis-react/css/TrellisProvider.css';
```

- The file name is the component name. Add one line for each component your app code imports from `@terracelab/trellis-react`. For a hook, add the line of the component it belongs to (`useToast` needs `Toast.css`).
- Each file also loads the CSS of the components that component renders inside itself, and the shared CSS (focus ring, shadows, scrollbar). `Dialog.css` includes the CSS of the close button and the icon. The component lines can be in any order.
- A component whose line is missing renders unstyled. `npx @terracelab/trellis-skill doctor` lists the components that are missing and the lines to add. It also checks the components used by screen blocks you copied in.
- In a Next.js 16 test app that uses 11 components, the total CSS went from 477KB to 73KB (font and token CSS included). Next.js loads CSS shared by several lines once.
- Vite loads the shared CSS again for each line (12KB for 11 lines, 0.2KB after gzip). If you move all the CSS lines into one CSS file as `@import` lines, Vite also loads it once.
- A service that uses many components keeps the single `styles.css` line.

## Load only the font files a screen needs

`fonts.css` points to one Pretendard Variable file (2.0MB). To fetch less font data on the first screen, replace the `fonts.css` line with `fonts-subset.css`.

```ts
import '@terracelab/trellis-tokens/fonts-subset.css';
import '@terracelab/trellis-tokens/tokens.css';
```

- The package holds 98 files that split the font by character range. The browser fetches only the files that contain characters on the screen. There are no outside requests.
- Across the 83 screens of the demo app, a screen fetched 208 to 496KB (median 334KB; the single file is 2,009KB). The first screen of a Next.js 16 test app with 11 components fetched 183KB.
- The files are the ones Pretendard publishes, unmodified (92 Korean files and 6 Latin files). The font name and weight range are the same as in `fonts.css`, so no other CSS changes.
- Glyph outlines, widths and line heights are the same as with `fonts.css`. Digits, basic Latin letters and the minus sign (−) come from one file, so the height of a sign next to a digit is the same too. Across the 83 screens of the demo app, all 14,605 pieces of text had the same position and size.
- Pixels can differ slightly. On a 2x screen, 4,353 of 4,368 lines of UI text were identical to the pixel. On a 1x screen, Korean text smaller than 20px has different shading at stroke edges (checked in Chromium on macOS). If your tests compare screenshots, take the snapshots again.
- The files cover 13,289 of the 14,336 characters in the single file: all 11,172 Hangul syllables, basic Latin, accented Latin, Cyrillic and Greek letters, and the symbols business screens use. The other 1,047 characters (phonetic symbols, combining marks and some symbols such as `⌘`, `↵` and `✓`) are drawn in the system font.
- To draw those characters in Pretendard as well, put `fonts.css` before `fonts-subset.css`. The single file is fetched only when one of those characters is on the screen. In the opposite order the single file is always fetched.
- An installed app that ships its files on the device keeps `fonts.css`.

## Theme and density are two html attributes

```html
<html lang="ko" data-theme="light" data-density="compact">
```

| Attribute | Values | Default |
| --- | --- | --- |
| `data-theme` | `light` · `dark` | `light` |
| `data-density` | `compact` · `comfortable` · `touch` | `compact`. Work screens are dense and only dashboards use comfortable. On phones (under 640) the root switches to `touch` automatically (body 15 · controls 40 · input text 16) |

The attributes do not have to be on `<html>`. Set them on any element and only its contents change (like the dark phone screen in the preview). In a React app you can also set them through the `theme` and `density` props of `TrellisProvider` ([TrellisProvider](../components/TrellisProvider.md)). Tokens handle the user's `prefers-reduced-motion` setting (every animation duration becomes 0).

## One TrellisProvider sets the text language

```tsx
import { TrellisProvider } from '@terracelab/trellis-react';

<TrellisProvider locale="en">{app}</TrellisProvider>
```

Text that components draw themselves (close, filter, calendar weekdays, empty states, accessible names) uses the language you choose, `ko` or `en`. The default is `ko`, and components work in Korean without a Provider. Number, amount and date formats (`원` won, `만` 10,000, `억` 100,000,000, ISO dates) stay the same in every language. The app decides the text on its own screens.

## Values only through variables

```css
.invoice-total {
  padding: var(--tl-space-16);
  border-radius: var(--tl-radius-md);
  background: var(--tl-color-bg-surface);
  color: var(--tl-color-fg-primary);
  font-size: var(--tl-type-amount-font-size);
  font-variant-numeric: var(--tl-font-numeric);
}
```

In TS, use the object with the same names.

```ts
import { tokens } from '@terracelab/trellis-tokens';
tokens.color.bg.surface; // 'var(--tl-color-bg-surface)'
```

React Native uses resolved values. Import them with `import { themes, density } from '@terracelab/trellis-tokens/native'`.

## Next.js App Router

Component files start with `'use client'`. You can import and render them from a server component.

```tsx
// app/layout.tsx (server component)
import '@terracelab/trellis-tokens/fonts.css';
import '@terracelab/trellis-tokens/tokens.css';
import '@terracelab/trellis-react/styles.css';
import './globals.css'; // app CSS comes after the three lines
import { Providers } from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-density="compact">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

```tsx
// app/providers.tsx
'use client';
import { useRouter } from 'next/navigation';
import { TrellisProvider } from '@terracelab/trellis-react';

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <TrellisProvider locale="en" navigate={(href) => router.push(href)}>
      {children}
    </TrellisProvider>
  );
}
```

- Put the three CSS lines in `app/layout.tsx` and the app CSS after them.
- Put TrellisProvider in one `'use client'` file and pass `router.push` to `navigate`. Components that take `href` (Link, Button, SideNav items, AppShell tabs, PageHeader, PersonLabel, NotificationItem) then move to in-app addresses without reloading the document. For menus and buttons that navigate, give `href` and do not call `router.push` in `onNavigate` or `onPress`. The browser still handles open-in-new-tab and outside addresses.
- Write `data-theme` and `data-density` on `<html>` yourself. The `theme` and `density` props of TrellisProvider apply after the page loads in the browser, so the first screen from the server does not have them.
- To show the company color from the first screen, build the CSS on the server and put it in `<head>`. The `<style>` lands after the CSS file links and overrides `tokens.css`.

```tsx
// app/layout.tsx
import { createTheme, themeCss } from '@terracelab/trellis-tokens/theme';

const companyCss = themeCss(createTheme({ brand: '#0B7A5C' }));

// inside <html>, before <body>
<head>
  <style dangerouslySetInnerHTML={{ __html: companyCss }} />
</head>
```

- From a server component, pass only values that can cross to the client, such as text, numbers and JSX. Files that pass function props (`onPress`, `onChange`, `render` on DataGrid columns) or call hooks (`useBreakpoint` and others) need `'use client'`.
- In server files, import format functions (`formatAmount` and others) from `@terracelab/trellis-contracts`.

## Tailwind v4

```css
@import 'tailwindcss';
@import '@terracelab/trellis-tokens/tokens.css';
@import '@terracelab/trellis-tokens/tailwind';
```

Semantic colors, spacing, radius, type and shadows become the Tailwind theme. Write classes like `bg-bg-surface text-fg-primary p-16 rounded-md`. Do not use the default Tailwind palette (`bg-blue-500` and so on).

Spacing numbers are px. `p-16` is 16px and points to `--tl-space-16`. Numbers outside the spacing steps (0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64) are px too (`p-3` is 3px). This differs from the default Tailwind scale (`p-4` = 16px), so use numbers that are on the steps.

An app already built with the default Tailwind spacing can leave spacing out. Its numeric classes keep their values, and only colors, type and radius become Trellis.

```css
@import 'tailwindcss';
@import '@terracelab/trellis-tokens/tokens.css';
@import '@terracelab/trellis-tokens/tailwind/color';
@import '@terracelab/trellis-tokens/tailwind/type';
@import '@terracelab/trellis-tokens/tailwind/radius';
```

| Part | What it brings |
| --- | --- |
| `tailwind/color` | Semantic colors: `bg-bg-surface`, `text-fg-primary`, `border-border-default` |
| `tailwind/spacing` | Spacing: `p-16`, `gap-8`. Numbers become px |
| `tailwind/radius` | Radius: `rounded-md` |
| `tailwind/shadow` | Shadows: `shadow-md` |
| `tailwind/motion` | Easing curves: `ease-standard` |
| `tailwind/type` | Fonts `font-sans` and text styles `text-body`, `text-h2` |
| `tailwind/breakpoint` | Width steps `sm` to `2xl` (same values as the Tailwind defaults) |

To use a Trellis spacing value in such an app, write the variable: `p-(--tl-space-16)`.

## Django

The `terracelab-trellis` pip package (the `{% trellis_css %}` template tag and an admin theme) comes after 1.0. For now, copy `tokens.css` and `fonts.css` as static files.

Next: [Principles and rules](principles.md)
