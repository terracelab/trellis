# QrCode

> `@terracelab/trellis-react` · CSS `.tl-qr-code` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { QrCode } from '@terracelab/trellis-react';
```

## 용도

글자(주소 · 번호)를 QR 코드로 그려 보여 준다. 단축 링크 · 초대 주소 · 출입 번호처럼 휴대폰 카메라로 읽게 할 값에 쓴다. 스캐너로 읽은 값을 받는 입력은 ScanField다.

## 해부(Anatomy)

svg(`role="img"`, 정사각) · 바탕(rect, `paper.bg`) · 칸(path 하나, `paper.fg`) · 조용한 테두리(바탕색 4칸) · 가운데 표시(선택. 한 변의 약 24%를 비우고 그 안에 앱 로고). 만들 수 없는 값이면 같은 크기의 자리(점선 `border.strong`, qr-code 아이콘, 이유 한 줄 `type.caption`).

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `value` | `string` |  | 필수 | QR에 담을 글자 |
| `label` | `string` |  | 필수 | 접근성 이름(무엇의 QR인지) |
| `size` | `number` | `160` |  | 한 변 길이(조용한 테두리 포함) |
| `level` | `'L' \| 'M' \| 'Q' \| 'H'` |  |  | 오류 복원 수준. 기본 M, mark가 있으면 H |
| `foreground` | `string` |  |  | 어두운 칸 색(CSS 색 글자). 기본 paper.fg |
| `background` | `string` |  |  | 바탕 색(CSS 색 글자). 기본 paper.bg |
| `quietZone` | `number` | `4` |  | 조용한 테두리 칸 수 |
| `mark` | `ReactElement` |  |  | 가운데 표시(앱 로고 SVG 요소) |

## Variants

level 4(L · M · Q · H) × mark 유무. size는 숫자다.

## States

지원 상태: `default` · `error`

default · error(값이 비었거나 너무 길어 만들 수 없다. `data-state="error"`).

## 동작

`value`를 QR 코드 행렬로 만들어 그린다. 인코딩은 contracts의 `encodeQr`(ISO/IEC 18004, 버전 1~40)가 하고 바깥 라이브러리를 쓰지 않는다. 숫자만 있으면 숫자 모드, 대문자 · 숫자 · 기호 9종(`space $ % * + - . / :`)이면 영숫자 모드, 그 밖은 바이트 모드(UTF-8)로 담고, 수준에 맞는 가장 작은 버전과 벌점이 가장 낮은 가림 무늬를 고른다. 같은 값과 수준은 늘 같은 그림이다.

오류 복원 수준(`level`)은 가려지거나 더러워져도 읽히는 정도다: L 약 7%, M 15%, Q 25%, H 30%. 높을수록 칸이 촘촘해진다. 기본은 M이고 `mark`가 있으면 H다. 화면에는 M, 인쇄물 · 스티커에는 Q나 H를 쓴다.

색: 기본은 `paper.fg` 칸에 `paper.bg` 바탕이다. paper 토큰은 테마와 무관해 다크 테마에서도 밝은 바탕에 어두운 칸으로 그린다(밝은 칸에 어두운 바탕은 읽지 못하는 판독기가 있다). `foreground` · `background`는 사용자가 고른 QR 색처럼 데이터로 받은 값을 넘기는 자리다. 어두운 칸이 바탕보다 어두워야 하고 대비가 4.5:1에 못 미치면 읽히지 않을 수 있다.

조용한 테두리(`quietZone`)는 코드 둘레의 빈 칸이다. 기본 4칸이 규격 최소다. `size`는 이 테두리를 포함한 한 변 길이다. 바깥에 같은 색 여백이 이미 있을 때만 줄인다.

가운데 표시(`mark`): 앱 로고 SVG 요소(Icon의 `svg`와 같다. `viewBox`가 있어야 한다)를 주면 한가운데 칸(한 변의 약 24%, 홀수 칸)을 비우고 반 칸 여백을 두어 그린다. 가린 칸은 오류 복원으로 읽으므로 수준 Q · H에서만 쓴다.

만들 수 없는 값: `value`가 비었으면 "QR 코드로 만들 값이 없습니다", 버전 40에도 들어가지 않으면 "값이 너무 길어 QR 코드로 만들 수 없습니다"를 같은 크기의 자리에 적는다. 담을 수 있는 길이는 `qrCapacity(level)`로 잰다(바이트 모드 M 2,331바이트, 한글 한 글자는 3바이트).

내려받기: `downloadQrCode(svg, { name, format, pixels })`가 화면에 그린 코드를 PNG(기본, 한 변 1024픽셀) 또는 SVG 파일로 내려받는다. `ref`로 받은 svg를 넘긴다. 색과 가운데 표시가 보이는 그대로 들어가고 토큰 색은 계산된 값으로 굳힌다. 서버에서 그림을 만들 때는 `encodeQr`와 `qrPath`로 SVG를 직접 만든다.

## 접근성

`role="img"`이고 이름은 `label`이다. 무엇의 QR인지 말한다("겨울 세일 링크 QR 코드"). QR 코드는 카메라가 없으면 쓸 수 없으므로 같은 값을 글자로도 보인다(주소 글자와 CopyButton). 만들 수 없는 값의 자리는 이름 뒤에 이유가 붙는다.

## 밀도

크기는 밀도와 무관하다. 화면에서 읽히려면 한 변 96 이상, 칸 하나가 2픽셀보다 작아지지 않게 한다(버전 10이면 65칸이라 한 변 130 이상).

## 플랫폼 차이

네이티브는 react-native-svg로 같은 행렬을 그린다. 내려받기 대신 공유 시트로 그림을 내보낸다.

## 금지 사항

QR 코드만 보이고 같은 값을 글자로 두지 않기 · 밝은 칸에 어두운 바탕(반전) · 수준 L · M에서 가운데 표시 · 조용한 테두리 0에 둘레가 다른 색 · 긴 글을 담아 칸이 2픽셀보다 작아지는 크기 → 리뷰.

## 예시

### 기본

주소를 QR 코드로 그린다. 다크 테마에서도 밝은 바탕에 어두운 칸이다

```tsx
import { QrCode } from '@terracelab/trellis-react';

function Basic() {
  return <QrCode value="https://example.com/s/winter-sale" label="겨울 세일 링크 QR 코드" />;
}
```

### 크기

한 변 길이를 숫자로 준다. 목록 행에는 작게, 인쇄 미리보기에는 크게

```tsx
import { QrCode } from '@terracelab/trellis-react';

function Sizes() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-16)', alignItems: 'flex-end' }}>
      <QrCode size={96} value="https://example.com/s/winter-sale" label="겨울 세일 링크 QR 코드" />
      <QrCode size={128} value="https://example.com/s/winter-sale" label="겨울 세일 링크 QR 코드" />
      <QrCode size={200} value="https://example.com/s/winter-sale" label="겨울 세일 링크 QR 코드" />
    </div>
  );
}
```

### 오류 복원 수준

높을수록 가려지거나 더러워져도 읽히고 칸이 촘촘해진다. 화면에는 M, 인쇄물 · 스티커에는 Q나 H

```tsx
import { QrCode } from '@terracelab/trellis-react';

function Levels() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-16)', flexWrap: 'wrap' }}>
      {(['L', 'M', 'Q', 'H'] as const).map((level) => (
        <figure key={level} style={{ margin: 0, display: 'grid', gap: 'var(--tl-space-4)' }}>
          <QrCode
            size={128}
            level={level}
            value="https://example.com/s/winter-sale?utm_source=poster"
            label={`겨울 세일 링크 QR 코드(수준 ${level})`}
          />
          <figcaption>수준 {level}</figcaption>
        </figure>
      ))}
    </div>
  );
}
```

### 가운데 표시

앱 로고를 가운데에 둔다. 가린 칸은 오류 복원으로 읽으므로 수준이 H로 올라간다

```tsx
import { QrCode } from '@terracelab/trellis-react';

const APP_MARK = (
  <svg viewBox="0 0 24 24">
    <rect x="2" y="2" width="14" height="14" rx="4" fill="var(--tl-color-brand-default)" />
    <rect x="8" y="8" width="14" height="14" rx="4" fill="var(--tl-color-chart-series-2)" />
  </svg>
);

function WithMark() {
  return (
    <QrCode
      size={200}
      value="https://example.com/s/winter-sale"
      label="겨울 세일 링크 QR 코드"
      mark={APP_MARK}
    />
  );
}
```

### 색

사용자가 고른 색을 그대로 넘긴다. 어두운 칸이 바탕보다 충분히 어두워야 읽힌다

```tsx
import { QrCode } from '@terracelab/trellis-react';

function Colors() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-16)' }}>
      <QrCode
        value="https://example.com/s/winter-sale"
        label="겨울 세일 링크 QR 코드"
        foreground="var(--tl-color-chart-series-1)"
      />
      <QrCode
        value="https://example.com/s/winter-sale"
        label="겨울 세일 링크 QR 코드"
        foreground="var(--tl-paper-fg)"
        background="var(--tl-paper-fill)"
      />
    </div>
  );
}
```

### 내려받기

화면에 그린 코드를 PNG · SVG 파일로 내려받는다. 색과 가운데 표시가 보이는 그대로 들어간다

```tsx
import { useRef } from 'react';
import { Button, downloadQrCode, QrCode } from '@terracelab/trellis-react';

function Download() {
  const ref = useRef<SVGSVGElement>(null);
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-12)', justifyItems: 'start' }}>
      <QrCode ref={ref} value="https://example.com/s/winter-sale" label="겨울 세일 링크 QR 코드" />
      <div style={{ display: 'flex', gap: 'var(--tl-space-8)' }}>
        <Button
          icon="download"
          onPress={() => void downloadQrCode(ref.current, { name: '겨울 세일 QR' })}
        >
          PNG 내려받기
        </Button>
        <Button
          variant="ghost"
          onPress={() => void downloadQrCode(ref.current, { name: '겨울 세일 QR', format: 'svg' })}
        >
          SVG 내려받기
        </Button>
      </div>
    </div>
  );
}
```

### 만들 수 없는 값

값이 비었거나 너무 길면 같은 크기의 자리에 이유를 적는다

```tsx
import { QrCode } from '@terracelab/trellis-react';

function Invalid() {
  return (
    <div style={{ display: 'flex', gap: 'var(--tl-space-16)' }}>
      <QrCode value="" label="새 링크 QR 코드" />
      <QrCode value={'가'.repeat(1200)} label="긴 안내문 QR 코드" />
    </div>
  );
}
```
