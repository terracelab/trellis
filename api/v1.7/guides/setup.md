# CSS · 테마 · 밀도

## CSS를 이 순서로 불러온다

```ts
// 앱의 진입점(main.tsx, layout.tsx 등). 순서가 중요하다
import '@terracelab/trellis-tokens/fonts.css'; // Pretendard Variable(패키지에 동봉, 외부 요청 없음)
import '@terracelab/trellis-tokens/tokens.css'; // --tl-* 변수 · 라이트/다크 · 밀도
import '@terracelab/trellis-react/styles.css'; // 컴포넌트 CSS
```

폰트는 패키지 안의 woff2를 씁니다. 오프라인 설치형 앱에서도 똑같이 렌더됩니다.

## 앱 기본 CSS에 글꼴을 겁니다

컴포넌트는 글꼴과 글자색을 물려받습니다. 앱 CSS의 `body`에 아래를 둡니다. 없으면 브라우저 기본 글꼴로 보입니다.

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

새로 만든 앱이면 틀이 넣어 둔 기본 CSS(글꼴 · 색 · 가운데 정렬)를 지웁니다. `npx @terracelab/trellis-skill doctor`가 CSS import 순서와 글꼴을 확인합니다.

## 쓰는 컴포넌트의 CSS만 싣기

`styles.css`는 모든 컴포넌트의 CSS를 담습니다(줄여서 약 430KB, gzip 약 52KB). 쓰는 컴포넌트가 적은 서비스는 `styles.css` 줄을 컴포넌트별 CSS 줄로 바꿉니다.

```ts
import '@terracelab/trellis-tokens/fonts.css';
import '@terracelab/trellis-tokens/tokens.css';
import '@terracelab/trellis-react/css/Button.css';
import '@terracelab/trellis-react/css/Dialog.css';
import '@terracelab/trellis-react/css/Field.css';
import '@terracelab/trellis-react/css/Input.css';
import '@terracelab/trellis-react/css/TrellisProvider.css';
```

- 파일 이름은 컴포넌트 이름입니다. 앱 코드가 `@terracelab/trellis-react`에서 가져오는 컴포넌트마다 한 줄을 둡니다. 훅은 그 훅이 속한 컴포넌트의 줄을 둡니다(`useToast`는 `Toast.css`).
- 각 파일은 그 컴포넌트가 안에서 그리는 컴포넌트의 CSS와 공통 CSS(포커스 링 · 그림자 · 스크롤바)를 함께 불러옵니다. `Dialog.css`에는 닫기 단추와 아이콘의 CSS가 들어 있습니다. 컴포넌트 줄끼리는 순서를 맞추지 않아도 됩니다.
- 줄이 빠진 컴포넌트는 스타일 없이 보입니다. `npx @terracelab/trellis-skill doctor`가 빠진 컴포넌트와 더할 줄을 알려 줍니다. 복사해 넣은 화면 블록이 쓰는 컴포넌트도 같이 봅니다.
- 컴포넌트 11종을 쓰는 Next.js 16 시험 앱에서 전체 CSS는 477KB에서 73KB가 됐습니다(글꼴 · 토큰 CSS 포함). Next.js는 여러 줄에 겹치는 CSS를 한 번만 싣습니다.
- Vite는 공통 CSS를 줄마다 다시 싣습니다(11줄에 12KB, gzip으로는 0.2KB). CSS 줄 전부를 CSS 파일 하나에 `@import`로 옮기면 Vite도 한 번만 싣습니다.
- 쓰는 컴포넌트가 많은 서비스는 `styles.css` 한 줄을 그대로 씁니다.

## 글꼴을 나눠 받기

`fonts.css`는 Pretendard Variable 한 파일(2.0MB)을 가리킵니다. 첫 화면에서 글꼴을 덜 받으려면 `fonts.css` 줄을 `fonts-subset.css`로 바꿉니다.

```ts
import '@terracelab/trellis-tokens/fonts-subset.css';
import '@terracelab/trellis-tokens/tokens.css';
```

- 글꼴을 글자 범위로 나눈 조각 98개가 패키지에 들어 있습니다. 브라우저는 화면에 나온 글자가 든 조각만 받습니다. 바깥 요청은 없습니다.
- 데모 앱 화면 83개에서 화면마다 208~496KB를 받았습니다(중앙값 334KB, 통파일은 2,009KB). 컴포넌트 11종을 쓰는 Next.js 16 시험 앱의 첫 화면은 183KB였습니다.
- 조각은 Pretendard가 배포한 파일 그대로입니다(한글 조각 92개 · 라틴 조각 6개). 글꼴 이름과 굵기 범위가 `fonts.css`와 같아서 다른 CSS는 고치지 않습니다.
- 글자 윤곽 · 폭 · 줄 높이는 `fonts.css`와 같습니다. 숫자 · 기본 라틴 글자 · 음수 기호(−)는 한 조각에서 나와 숫자 옆 기호의 높이도 같습니다. 데모 앱 화면 83개에서 글 14,605개의 위치와 크기가 모두 같았습니다.
- 화면의 픽셀은 조금 다를 수 있습니다. 2배 화면에서는 문구 4,368줄 가운데 4,353줄이 픽셀까지 같았습니다. 1배 화면에서 20px보다 작은 한글은 획 가장자리의 짙기가 다릅니다(macOS의 Chromium에서 확인했습니다). 화면 캡처를 견주는 시험이 있으면 스냅샷을 다시 받습니다.
- 통파일의 14,336자 가운데 13,289자가 조각에 있습니다. 한글 11,172자, 기본 라틴 글자, 악센트가 붙은 라틴 글자, 키릴 · 그리스 글자, 업무 화면 기호가 들어 있습니다. 남는 1,047자(발음 기호, 결합 부호, `⌘` · `↵` · `✓` 같은 일부 기호)는 시스템 글꼴로 그립니다.
- 남는 글자까지 Pretendard로 그리려면 `fonts.css`를 `fonts-subset.css` 앞에 함께 둡니다. 그 글자가 화면에 나올 때만 통파일을 받습니다. 순서가 반대면 늘 통파일을 받습니다.
- 파일을 기기에 함께 싣는 설치형 앱은 `fonts.css`를 그대로 씁니다.

## 테마와 밀도는 html 속성 두 개

```html
<html lang="ko" data-theme="light" data-density="compact">
```

| 속성 | 값 | 기본 |
| --- | --- | --- |
| `data-theme` | `light` · `dark` | `light` |
| `data-density` | `compact` · `comfortable` · `touch` | `compact`. 업무 화면은 촘촘하게, 대시보드만 comfortable. 휴대폰(640 미만)은 루트가 자동으로 `touch`(본문 15 · 컨트롤 40 · 입력 글자 16) |

속성은 `<html>`이 아니어도 됩니다. 어떤 요소에 걸면 그 안만 바뀝니다(미리보기의 다크 폰 화면처럼). React 앱은 `TrellisProvider`의 `theme` · `density`로 걸어도 됩니다([TrellisProvider](../components/TrellisProvider.md)). 사용자의 `prefers-reduced-motion`은 토큰이 처리합니다(모든 애니메이션 시간 0).

## 문구 언어는 TrellisProvider 하나

```tsx
import { TrellisProvider } from '@terracelab/trellis-react';

<TrellisProvider locale="en">{app}</TrellisProvider>
```

컴포넌트가 직접 그리는 글자(닫기 · 필터 · 달력 요일 · 빈 상태 · 접근성 이름)가 `ko` · `en` 중 고른 언어가 됩니다. 기본은 `ko`이고 Provider가 없어도 한국어로 동작합니다. 숫자 · 금액 · 날짜 서식(원 · 만 · 억 · ISO)은 언어와 관계없이 그대로입니다. 앱 화면의 문구는 앱이 정합니다.

## 값은 변수로만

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

TS에서는 같은 이름의 객체를 씁니다.

```ts
import { tokens } from '@terracelab/trellis-tokens';
tokens.color.bg.surface; // 'var(--tl-color-bg-surface)'
```

React Native는 해석된 값을 씁니다: `import { themes, density } from '@terracelab/trellis-tokens/native'`.

## Next.js App Router

컴포넌트 파일은 `'use client'`로 시작합니다. 서버 컴포넌트에서 그대로 import해 그릴 수 있습니다.

```tsx
// app/layout.tsx (서버 컴포넌트)
import '@terracelab/trellis-tokens/fonts.css';
import '@terracelab/trellis-tokens/tokens.css';
import '@terracelab/trellis-react/styles.css';
import './globals.css'; // 앱 CSS는 세 줄 뒤
import { Providers } from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" data-theme="light" data-density="compact">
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
  return <TrellisProvider navigate={(href) => router.push(href)}>{children}</TrellisProvider>;
}
```

- CSS 세 줄은 `app/layout.tsx`에 두고 앱 CSS를 그 뒤에 둡니다.
- TrellisProvider는 `'use client'` 파일 하나에 두고 `navigate`에 `router.push`를 잇습니다. `href`를 받는 컴포넌트(Link · Button · SideNav 항목 · AppShell 탭 · PageHeader · PersonLabel · NotificationItem)가 앱 안 주소로 갈 때 문서를 다시 불러오지 않습니다. 메뉴와 버튼의 이동은 `onNavigate` · `onPress`에서 `router.push`를 부르지 않고 `href`로 줍니다. 새 탭으로 열기와 바깥 주소는 브라우저가 처리합니다.
- `data-theme` · `data-density`는 `<html>`에 직접 적습니다. TrellisProvider의 `theme` · `density`는 브라우저에서 화면이 뜬 뒤에 걸려서 서버가 그린 첫 화면에는 없습니다.
- 회사 색도 첫 화면부터 보이려면 서버에서 CSS를 만들어 `<head>`에 넣습니다. `<style>`은 CSS 파일 링크 뒤에 놓여 `tokens.css`를 덮습니다.

```tsx
// app/layout.tsx
import { createTheme, themeCss } from '@terracelab/trellis-tokens/theme';

const companyCss = themeCss(createTheme({ brand: '#0B7A5C' }));

// <html> 안, <body> 앞
<head>
  <style dangerouslySetInnerHTML={{ __html: companyCss }} />
</head>
```

- 서버 컴포넌트에서는 글자 · 숫자 · JSX처럼 넘길 수 있는 값만 props로 줍니다. 함수 props(`onPress` · `onChange` · DataGrid 열의 `render`)를 주는 파일과 훅(`useBreakpoint` 등)을 부르는 파일에는 `'use client'`를 둡니다.
- 서버 파일에서 서식 함수(`formatAmount` 등)는 `@terracelab/trellis-contracts`에서 가져옵니다.

## Tailwind v4

```css
@import 'tailwindcss';
@import '@terracelab/trellis-tokens/tokens.css';
@import '@terracelab/trellis-tokens/tailwind';
```

semantic 색 · 간격 · 반경 · 글자 · 그림자가 Tailwind 테마로 들어옵니다. `bg-bg-surface text-fg-primary p-16 rounded-md`처럼 씁니다. Tailwind 기본 팔레트(`bg-blue-500` 등)는 쓰지 않습니다.

간격 숫자는 px입니다. `p-16`은 16px이고 `--tl-space-16`을 가리킵니다. 간격 단계(0 · 2 · 4 · 6 · 8 · 10 · 12 · 14 · 16 · 18 · 20 · 24 · 28 · 32 · 40 · 48 · 64)에 없는 숫자도 px입니다(`p-3`은 3px). Tailwind 기본 눈금(`p-4` = 16px)과 다르니 단계에 있는 숫자를 씁니다.

이미 Tailwind 기본 간격으로 만든 앱은 간격을 빼고 받습니다. 기존 숫자 클래스의 값은 그대로 두고 색 · 글자 · 반경만 Trellis가 됩니다.

```css
@import 'tailwindcss';
@import '@terracelab/trellis-tokens/tokens.css';
@import '@terracelab/trellis-tokens/tailwind/color';
@import '@terracelab/trellis-tokens/tailwind/type';
@import '@terracelab/trellis-tokens/tailwind/radius';
```

| 갈래 | 들어오는 것 |
| --- | --- |
| `tailwind/color` | semantic 색 `bg-bg-surface` · `text-fg-primary` · `border-border-default` |
| `tailwind/spacing` | 간격 `p-16` · `gap-8`. 숫자가 px가 됩니다 |
| `tailwind/radius` | 반경 `rounded-md` |
| `tailwind/shadow` | 그림자 `shadow-md` |
| `tailwind/motion` | 가속 곡선 `ease-standard` |
| `tailwind/type` | 글꼴 `font-sans` · 글자 `text-body` · `text-h2` |
| `tailwind/breakpoint` | 화면 폭 단계 `sm` ~ `2xl`(Tailwind 기본과 같은 값) |

이 앱에서 Trellis 간격을 쓸 때는 변수를 적습니다: `p-(--tl-space-16)`.

## Django

`terracelab-trellis` pip 패키지(`{% trellis_css %}` 템플릿 태그 · 어드민 테마)는 1.0 뒤에 나옵니다. 지금은 `tokens.css` · `fonts.css`를 정적 파일로 복사해 씁니다.

다음: [원칙과 규칙](principles.md)
