# FileViewer

> `@terracelab/trellis-react` · CSS `.tl-file-viewer` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { FileViewer } from '@terracelab/trellis-react';
```

## 용도

파일 하나를 다운로드하지 않고 화면 안에서 볼 때 쓴다. 그림(PNG · JPG · SVG)은 확대 · 축소 · 맞춤 · 회전, PDF는 브라우저 내장 PDF 보기로 쪽을 넘기고, 영상(MP4 · WebM · MOV)은 브라우저 재생 도구로 튼다(PR-65). CSV · 텍스트는 줄 번호가 있는 표로 보이고 강조한 줄에서 연다(PR-57). 다른 형식은 파일 카드와 다운로드 단추를 보인다. 파일 목록 · 첨부 칩은 Attachment, 파일을 고르는 칸은 FileUpload, 인쇄할 서식은 Paper · PaperPreview다.

## 해부(Anatomy)

root(`tl-file-viewer`, `role="group"`, 테두리 `border.divider` · `radius.lg` · 바탕 `bg.surface`) · bar(도구 줄, 아래 선 `border.divider`, 안쪽 여백 `space.4` `space.8`) · name(파일 아이콘 16 `fg.tertiary` + 이름 `type.label` 600 `fg.primary` 말줄임 + 형식 · 크기 `type.caption` `fg.secondary` tabular) · tools(`role="toolbar"`, IconButton ghost sm, 묶음 사이 세로 선 `border.divider`) · value(배율 125% · 쪽 3 / 12, `type.caption` tabular `fg.secondary`) · stage(보기 영역, 바탕 `bg.sunken`, 넘치면 안에서 스크롤, 포커스 링 `border.focus` 안쪽) · image(그림, 그림자 `shadow.sm`) · pdf(`object`, 영역 전체) · video(PR-65, `video` 브라우저 재생 도구, 영역 높이를 채우고 비율 유지, 남는 곳은 `bg.sunken`) · watermark(PR-65, 그림 · 영상 위 비스듬한 반복 글자 `type.label` 600 `fg.watermark` + 그림자 `fg.watermark-shadow`, 줄 사이 `space.48` · 마디 사이 `space.64`, -30도, 짝수 줄은 반 마디 엇갈림, D-169) · table(CSV · 텍스트, 바탕 `bg.surface`, 칸 여백 `space.4` `space.8`, 줄 사이 선 `border.divider`. 머리줄은 `bg.sunken` · `type.label` 600이고 위에 붙는다. 줄 번호 열은 `type.caption` `fg.tertiary` 오른쪽 맞춤이고 왼쪽에 붙는다. 텍스트는 `font.family.mono` · `type.label`이고 줄 사이 선이 없다) · highlight(강조한 줄: 바탕 `bg.row-selected` + 줄 번호 `fg.primary` 600. 왼쪽 띠는 없다, D-57) · note(일부만 그릴 때의 안내 한 줄, `type.caption` `fg.secondary`) · card(EmptyState: 형식 아이콘 · 안내 · 다운로드 단추) · status(숨은 알림 줄, 배율 · 쪽 · 회전이 바뀌면 읽는다) · pin(R-02, 그림 위 위치 코멘트: 원 `size.icon-24` · 바탕 `brand.default` · 글자 `brand.on-brand` caption 600 tabular · 테두리 2 `bg.surface` · `shadow.sm`. 해결됨 = 바탕 `fg.tertiary` 글자 `fg.inverse`, 고른 핀 = 바깥 고리 2 `border.focus`, 고르는 중인 자리 = 점선 고리 `brand.default` + `brand.subtle`).

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `name` | `string` |  | 필수 | 파일 이름(확장자 포함) |
| `src` | `string` |  |  | 파일 주소(없으면 파일 카드) |
| `poster` | `string` |  |  | 영상 포스터 그림 주소 |
| `refreshSrc` | `() => Promise<string>` |  |  | 영상 주소가 만료되면 새 주소를 받는다(보던 시각 · 재생을 되살린다) |
| `watermark` | `string` |  |  | 그림 · 영상 위에 반복해 얹는 글자(보는 사람 · 시각) |
| `text` | `string` |  |  | CSV · 텍스트 내용(있으면 src를 읽지 않는다) |
| `size` | `number` |  |  | 바이트 |
| `mimeType` | `string` |  |  | MIME(없으면 확장자로) |
| `kind` | `'image' \| 'pdf' \| 'video' \| 'csv' \| 'text' \| 'other'` |  |  | 보는 방법(없으면 MIME · 확장자로) |
| `alt` | `string` |  |  | 그림 대체 글자(없으면 파일 이름) |
| `pageCount` | `number` |  |  | PDF 전체 쪽 수 |
| `page` | `number` |  |  | 지금 쪽(제어, 1부터) |
| `defaultPage` | `number` | `1` |  | 처음 쪽 |
| `onPageChange` | `(page: number) => void` |  |  | 쪽이 바뀔 때 |
| `height` | `'sm' \| 'md' \| 'lg' \| 'fill'` | `"md"` |  | 보기 높이(sm 240 · md 400 · lg 560 · fill) |
| `loading` | `boolean` | `false` |  | 주소를 받는 중(Skeleton) |
| `error` | `string` |  |  | 불러오지 못한 이유(오류 블록) |
| `onRetry` | `() => void` |  |  | 오류 블록의 다시 시도 |
| `onDownload` | `() => void` |  |  | 다운로드(없으면 src를 받는다) |
| `downloadable` | `boolean` | `true` |  | 다운로드 단추(false면 영상 재생 도구의 다운로드 · 오른쪽 클릭 메뉴도 끈다) |
| `highlightLines` | `number[]` |  |  | CSV · 텍스트에서 강조할 줄 번호(1부터). 처음 강조한 줄에서 연다 |
| `csvHeader` | `boolean` | `true` |  | CSV 첫 줄을 머리줄로 |
| `pins` | `FileViewerPin[]` |  |  | 그림 위 위치 코멘트 핀(x · y는 원본 그림 0~1, label · title · resolved) |
| `activePin` | `string \| null` |  |  | 강조할 핀 id |
| `onPinPress` | `(id: string) => void` |  |  | 핀을 누를 때 |
| `onPinAdd` | `(point: { x: number; y: number }) => void` |  |  | 있으면 "위치 코멘트" 도구. 그림에서 고른 자리(0~1)를 받는다 |

## Variants

kind 6 × height 4.

| kind | 보기 영역 | 도구 줄 |
|---|---|---|
| image | 그림. 처음에는 영역에 맞춤(작은 그림은 100%) | 축소 · 배율 · 확대 · 화면에 맞춤 · 회전 · 다운로드 |
| pdf | 브라우저 내장 PDF 보기(`object`). 쪽 · 배율은 주소 조각(`#page=3&zoom=125`)으로 넘긴다 | 이전 쪽 · 쪽 · 다음 쪽 · 축소 · 배율 · 확대 · 화면에 맞춤 · 새 창에서 열기 · 다운로드 |
| video | 영상(`video`, `controls`). 재생 · 멈춤 · 탐색 · 소리 · 전체 화면은 브라우저 재생 도구다. 재생 전에는 `poster` | 다운로드 |
| csv | 줄 번호 + 머리줄 + 칸으로 된 표. 숫자뿐인 열은 오른쪽 맞춤 | 이전 강조 줄 · 순서 · 다음 강조 줄(`highlightLines`가 있을 때) · 다운로드 |
| text | 줄 번호 + 고정폭 글자. 긴 줄은 접힌다 | csv와 같다 |
| other | 파일 카드(형식 아이콘 · "미리 볼 수 없는 형식입니다" · 다운로드) | 다운로드 |

height sm 240 · md 400 · lg 560(`space.64` 배수) · fill(부모 남은 높이, Dialog · 목록 옆 칸). 좁은 칸(컨테이너 폭 400 미만)에서는 이름이 한 줄을 차지하고 도구가 그 아래 줄로 내려간다.

kind가 없으면 `fileViewerKind(name, mimeType)`가 정한다. MIME `image/*` · `video/*` · `application/pdf` · `text/csv`가 먼저이고, 없으면 확장자다. mp4 · m4v · webm · mov · ogv는 video다(PR-65). 소리 파일은 아직 other다. csv · tsv는 csv, txt · log · md · json · xml · yaml · yml · ini · sql은 text다. 확장자를 모르는 `text/*` · `application/json`도 text다. CSV는 MIME이 `text/plain`이나 표 계산 앱 것으로 오는 일이 많아 확장자를 `text/*`보다 먼저 본다.

## States

지원 상태: `default` · `focus` · `loading` · `error`

default · focus(보기 영역에 포커스 링 `border.focus` 2px 안쪽, 도구 단추는 IconButton 포커스 링) · loading(`loading` 또는 그림 · CSV · 텍스트를 받는 동안 보기 영역에 Skeleton rect. Skeleton이 `duration.normal` 뒤에 나타나 빠른 응답에 깜빡이지 않는다. root `aria-busy`) · error(`error` 또는 그림이 깨지거나 영상을 끝내 받지 못하거나 CSV · 텍스트를 받지 못하면 보기 영역에 EmptyState kind="error": 이유 · 다시 시도. 도구 줄의 다운로드는 남는다). hover · active · disabled는 도구 단추(IconButton)의 상태이고 root에는 해당 없음.

## 동작

그림: 처음에는 영역에 맞춤이다(영역보다 작은 그림은 100%). 확대 · 축소는 25 · 50 · 75 · 100 · 125 · 150 · 200 · 300 · 400% 단계를 오간다(`nextZoom`). 맞춤 배율에서 확대하면 그보다 큰 첫 단계로 간다. 회전은 오른쪽으로 90도씩이고 맞춤은 회전한 모양에 맞춘다. 영역보다 크면 끌어서 옮기고, 두 번 누르면 맞춤 ↔ 100%다. 파일이 바뀌면 맞춤 · 회전 0으로 돌아간다.

PDF: 브라우저 내장 PDF 보기를 `object`로 넣고 쪽 · 배율을 주소 조각으로 넘긴다(PDF 라이브러리를 넣지 않는다, 외부 요청 없음). 쪽을 넘기면 보기를 그 쪽에서 다시 연다. `pageCount`가 있으면 "3 / 12"와 마지막 쪽에서 꺼지는 다음 쪽 단추, 없으면 "3쪽"이다. 사용자가 내장 보기 안에서 스크롤한 쪽은 도구 줄이 알지 못한다. 내장 PDF 보기가 없는 브라우저(`navigator.pdfViewerEnabled === false`, 머리 없는 브라우저 포함)는 보기 대신 안내 카드("이 브라우저는 PDF를 바로 보여 주지 않습니다")와 다운로드를 보이고, 새 창에서 열기는 남는다. `object`가 문서를 그리지 못해도 같은 카드가 선다.

CSV · 텍스트(PR-57): 내용은 `text`로 넘기거나 `src`에서 받아 읽는다. `text`가 있으면 `src`를 받지 않는다. 원본을 열 때 권한 확인과 감사 기록을 거쳐야 하는 화면은 직접 받은 내용을 `text`로 넘기고 다운로드는 `onDownload`로 받는다. `src`에서 받은 바이트는 UTF-8(BOM 포함)로 먼저 읽고, UTF-8이 아니면 EUC-KR로 읽는다(은행 · 카드사 거래내역). UTF-16은 BOM으로 알아본다. 받지 못하면 오류 블록이 서고 다시 시도가 다시 받는다.

CSV는 `parseCsv`(contracts)로 읽는다. 큰따옴표로 감싼 칸의 구분자 · 줄바꿈 · `""`를 읽고, 구분자는 첫 줄에서 쉼표 · 탭 · 쌍반점 · 세로선 가운데 가장 많은 것으로 정한다. 첫 줄은 머리줄이고 `csvHeader={false}`면 모든 줄이 본문이다. 본문 칸이 모두 숫자(천 단위 쉼표 · 부호 · 소수 · %)인 열은 오른쪽에 맞춘다. 칸 글자는 고치지 않고 그대로 보인다(서식 · 단위를 붙이지 않는다). 긴 칸은 말줄임이고 전체 글자는 `title`이다. 텍스트는 줄마다 한 줄이고 긴 줄은 접힌다.

줄 번호는 파일의 줄 순서이고 1부터다. CSV 머리줄이 1이다. 따옴표 안에서 줄이 바뀐 행은 시작 줄 번호를 쓰고 여러 줄을 차지한다. `highlightLines`는 그 줄이 든 행을 강조한다. 파일에 없는 줄 번호는 무시한다. 처음 강조한 줄이 보기 영역 가운데에 오게 열고, 영역 안에서만 스크롤한다(페이지는 움직이지 않는다). 강조한 줄이 있으면 도구 줄에 이전 · 다음 강조 줄 단추와 "1 / 2"가 서고, 끝에서 다음은 처음으로 돈다. `highlightLines`나 파일이 바뀌면 처음 강조한 줄로 돌아간다.

한 번에 2,000줄까지 그린다(`FILE_VIEWER_MAX_LINES`). 넘으면 강조한 줄 둘레 2,000줄(강조가 없으면 처음 2,000줄)만 그리고 도구 줄 아래에 "전체 12,480줄 중 501~2,500줄을 보입니다"를 적는다. 10MB(`FILE_VIEWER_MAX_TEXT_BYTES`)가 넘는 파일은 받지 않고 파일 카드를 보인다. 내용이 없는 파일도 파일 카드다. 표 계산 파일(xlsx)은 읽지 않는다(other).

영상(PR-65): `video`에 `src` · `poster`를 넘기고 `preload="metadata"`로 길이만 먼저 받는다. 재생 도구는 브라우저 것이라 키보드(Space 재생 · 멈춤, ← → 탐색)와 화면 읽기 프로그램을 브라우저가 맡는다. 서명된 주소처럼 시간이 지나면 막히는 주소는 `refreshSrc`를 넘긴다. 영상을 받다가 실패하면(탐색하다 만료된 주소로 다시 받을 때 포함) `refreshSrc`를 한 번 부르고, 받은 주소로 영상을 다시 열어 보던 시각으로 옮기고 재생 중이었으면 이어서 튼다. 새 주소로 재생 준비를 마치면 다음 만료에서 다시 부를 수 있다. 새 주소도 실패하거나 `refreshSrc`가 거부하면 오류 블록이고, 다시 시도는 영상을 다시 열어 같은 순서를 밟는다. `refreshSrc`가 없으면 처음 실패에서 오류 블록이다. `src`가 바뀌면 다시 받은 주소는 버린다.

워터마크(PR-65): `watermark` 글자를 그림 · 영상 위에 비스듬히 반복한다. 보는 사람과 시각("열람 한지원 · 2026-12-13 14:02")을 넣어 화면을 캡처해도 출처가 남게 한다. 글자 한 마디를 재서 영역 대각선을 덮는 줄 · 마디 수를 정하고, 영역 크기가 바뀌면 다시 잰다. 영역 위에 고정이라 그림을 확대 · 끌기 · 회전해도 제자리다. 누르기 · 끌기 · 핀은 아래로 지나간다. 흰 글자 56%와 검은 그림자 40%라 밝은 곳에서는 그림자가, 어두운 곳에서는 글자가 보이고 라이트 · 다크가 같다(D-169). PDF · CSV · 텍스트 · 파일 카드에는 얹지 않는다. 영상은 전체 화면 · 화면 속 화면 · 다른 기기로 보내기를 끈다(`controlsList="nofullscreen noremoteplayback"` · `disablePictureInPicture`). 이 셋은 영상만 따로 띄워 워터마크가 빠진다. `controlsList`를 모르는 브라우저(Safari · Firefox)에서 전체 화면 · 화면 속 화면에 들어가면 바로 나온다. 워터마크는 화면 캡처의 출처 표시이고 복사 방지가 아니다. 원본 보호는 서버 권한 · 감사 기록이 맡는다.

다운로드: `onDownload`가 있으면 그것, 없으면 `src`를 파일 이름으로 받는다(`a[download]`). `downloadable={false}`면 단추가 없다. 영상은 재생 도구의 다운로드(`controlsList="nodownload"`)와 오른쪽 클릭 메뉴(다른 이름으로 저장)도 끈다.

위치 코멘트(R-02, 그림만): `pins`의 x · y는 회전 전 원본 그림 기준 0~1 비율이라 확대 · 회전해도 같은 자리에 선다(`rotatePinPoint`). 핀 가운데가 그 자리이고 번호는 `label`, 없으면 목록 순서다. `onPinPress`가 있으면 핀은 단추이고(이름 "코멘트 2: 첫 줄", 해결됨이면 ", 해결됨"), 없으면 이름 있는 그림이다. 고른 코멘트는 `activePin`(aria-current). `onPinAdd`가 있으면 도구 줄 배율 묶음 끝에 "위치 코멘트" 토글(`map-pin`)이 선다. 켜면 보기 영역에 포커스가 가고 가운데에 고르는 자리 표시가 선다. 그림을 누르거나 방향 키(2%, Shift 10%)로 옮기고 Enter · Space를 누르면 그 자리를 원본 그림 비율(`unrotatePinPoint`, 소수 넷째 자리)로 넘기고 꺼진다. Esc는 그만둔다. 켜져 있는 동안 끌어서 옮기기 · 두 번 눌러 맞춤은 쉬고 핀은 누를 수 없다. 코멘트 글과 목록은 화면이 그린다(옆 칸의 Timeline · 목록). PDF 쪽 위 핀은 없다(브라우저 내장 보기 위에 그릴 자리를 알 수 없다).

쪽은 `page` · `onPageChange`로 제어하거나 `defaultPage`로 둔다. 배율 · 회전은 안에서 관리한다.

| 키 | 동작 |
|---|---|
| Tab | 도구 줄(지금 단추 하나) → 보기 영역 |
| ← · → | 도구 줄 안에서 앞 · 뒤 단추(꺼진 단추는 건너뛴다) |
| Home · End | 첫 · 끝 단추 |
| Enter · Space | 단추 누르기 |
| + · = / − / 0 | 그림 영역에서 확대 · 축소 · 화면에 맞춤 |
| R | 그림 영역에서 오른쪽으로 회전 |
| 방향 키 · Enter · Esc | 위치 코멘트를 켰을 때 고르는 자리 옮기기(Shift = 10%) · 고르기 · 그만두기 |
| 방향 키 | 확대한 그림 옮기기(영역 스크롤) |
| 방향 키 · PageUp · PageDown · Home · End | 표 · 글 영역 스크롤(영역에 포커스가 있을 때) |
| PageUp · PageDown | 도구 줄에서 이전 · 다음 쪽(PDF) |
| Space · ← · → | 영상 재생 도구에서 재생 · 멈춤 · 탐색(브라우저) |

## 접근성

root는 `role="group"`이고 이름은 "{파일 이름} 미리 보기"다. 도구 줄은 `role="toolbar"`(이름 "보기 도구", `aria-controls` = 보기 영역)이고 탭 정지는 하나다(roving tabindex). 단추 이름은 IconButton `label`이 툴팁과 같다. 화면에 맞춤은 `aria-pressed`. 그림 영역은 `role="group"` · 이름 "그림 보기 영역"이고 키 안내를 `aria-describedby`로 읽는다. 넘치면 스크롤 영역이라 탭으로 닿는다. 그림 `alt`는 `alt` 또는 파일 이름. PDF `object`는 `title` · `aria-label`이 파일 이름이다. 영상은 `aria-label`이 `alt` 또는 파일 이름이고 재생 도구의 이름 · 상태는 브라우저가 읽는다. 워터마크는 `aria-hidden`이라 읽지 않는다(장식, 대비 예외 D-169). CSV · 텍스트는 `table`이고 이름(`caption`)은 파일 이름이다. 머리줄 칸은 열 머리, 줄 번호 칸은 행 머리다. 강조한 줄은 색만으로 알리지 않는다. 줄 번호 뒤에 숨은 글자 "강조한 줄"이 붙고 줄 번호가 굵다. 표 · 글 영역은 `role="group"` · 이름 "표 보기 영역" · "글 보기 영역"이고 탭으로 닿는다. 배율 · 쪽 · 회전 · 강조한 줄이 바뀌면 숨은 `role="status"`가 읽는다("배율 125%" · "12쪽 중 3쪽" · "강조한 줄 2개 중 2번째, 12번째 줄"). 불러오는 중은 root `aria-busy`, 오류는 EmptyState `role="alert"`. 글자 대비는 `fg.primary` · `fg.secondary`로 4.5:1 이상, 포커스 링은 늘 보인다. 움직임은 없다(배율 변화는 즉시).

## 밀도

도구 단추는 IconButton sm(밀도의 `control-height-sm`). 보기 높이는 밀도와 관계없다. 휴대폰(touch)에서는 단추가 손가락 크기다.

## 플랫폼 차이

웹은 그림 `img`와 브라우저 내장 PDF 보기(`object`), 영상은 `video`, CSV · 텍스트는 `table`. 네이티브는 그림이 Image + 핀치 확대이고, PDF는 OS 미리 보기(공유 시트 · 빠른 보기)로 연다. 네이티브의 CSV · 텍스트는 같은 줄 모델(`parseCsv` · `splitTextLines`)을 FlatList로 그린다. 네이티브 영상은 OS 재생기이고 워터마크는 같은 격자를 겹친다. props는 같다.

## 금지 사항

PDF를 그리려고 PDF 라이브러리 · 외부 보기 서비스(외부 요청)를 넣기 → 리뷰. 보기 영역 바탕을 상태색으로 칠하기 · 오류에 붉은 바탕(D-56) → 리뷰. 미리 보기를 위해 파일을 서버 밖 주소로 보내기 → 리뷰. 도구 단추에 글자 없는 아이콘만 두고 `label`을 빼기 → IconButton이 막는다. 강조한 줄에 왼쪽 색 띠 · 상태색 바탕(D-57) → 리뷰. CSV 칸의 값을 고쳐 보이기(서식 · 단위 · 반올림) → 리뷰, 원본 그대로 보인다. CSV를 고치거나 정렬 · 필터하는 표로 쓰기 → DataTable. 영상 재생 도구를 따로 그리기 → 리뷰, 브라우저 재생 도구를 쓴다. 워터마크를 PDF · 표 위에 얹으려고 겹치는 층을 따로 만들기 → 리뷰. 워터마크 글자색을 상태색 · 회사 색으로 바꾸기 → 리뷰.

## 예시

### 그림

확대 · 축소 · 맞춤 · 회전. 그림 영역에서 + · − · 0 · R 키로도 된다

```tsx
import { FileViewer } from '@terracelab/trellis-react';

const SCAN = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="760" viewBox="0 0 560 760">',
    '<g fill-opacity="0.82"><rect x="48" y="56" width="220" height="22" rx="3"/></g>',
    '<g fill-opacity="0.35"><rect x="48" y="92" width="150" height="10" rx="2"/>',
    '<rect x="360" y="56" width="152" height="10" rx="2"/><rect x="392" y="74" width="120" height="10" rx="2"/></g>',
    '<g fill="none" stroke-opacity="0.5" stroke="currentColor"><rect x="48" y="136" width="464" height="420"/>',
    '<path d="M48 176H512M48 216H512M48 256H512M48 296H512M48 336H512M48 376H512M48 416H512M48 456H512M48 496H512M300 136V556M392 136V556"/></g>',
    '<g fill-opacity="0.25">',
    [0, 1, 2, 3, 4, 5, 6, 7]
      .map(
        (i) =>
          `<rect x="60" y="${190 + i * 40}" width="${150 + ((i * 37) % 80)}" height="10" rx="2"/>` +
          `<rect x="316" y="${190 + i * 40}" width="60" height="10" rx="2"/>` +
          `<rect x="${440 - ((i * 13) % 30)}" y="${190 + i * 40}" width="${60 + ((i * 13) % 30)}" height="10" rx="2"/>`,
      )
      .join(''),
    '</g><g fill-opacity="0.82"><rect x="300" y="580" width="212" height="18" rx="3"/></g>',
    '<circle cx="452" cy="664" r="34" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="4"/>',
    '</svg>',
  ].join(''),
)}`;

function Image() {
  return <FileViewer name="거래명세서 스캔 2026-11-05.png" size={184320} src={SCAN} />;
}
```

### PDF

브라우저 내장 PDF 보기에 쪽 · 배율을 넘긴다. 내장 보기가 없는 브라우저는 파일 카드

```tsx
import { useEffect, useState } from 'react';
import { FileViewer } from '@terracelab/trellis-react';

const samplePdf = (pages: number) => {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${Array.from({ length: pages }, (_, i) => `${4 + i * 2} 0 R`).join(' ')}] /Count ${pages} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  for (let i = 0; i < pages; i += 1) {
    const draw = `BT /F1 18 Tf 56 776 Td (2026-10 Closing report  ${i + 1} / ${pages}) Tj ET 0.8 g 56 720 483 10 re f 56 700 420 10 re f 56 680 450 10 re f 56 640 483 160 re S`;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`,
      `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`,
    );
  }
  let out = '%PDF-1.4\n';
  const offsets = objects.map((o, i) => {
    const at = out.length;
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return at;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  return `${out}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
};

function Pdf() {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    const url = URL.createObjectURL(new Blob([samplePdf(3)], { type: 'application/pdf' }));
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, []);
  return (
    <FileViewer
      name="2026년 10월 결산 보고서.pdf"
      size={2516600}
      src={src}
      loading={!src}
      pageCount={3}
    />
  );
}
```

### CSV

표로 보이고 근거 줄을 강조해 그 줄에서 연다. 강조한 줄이 여럿이면 도구 줄에서 오간다. 숫자뿐인 열은 오른쪽에 맞춘다

```tsx
import { FileViewer } from '@terracelab/trellis-react';

const BANK_ROWS = [
  ['2026-11-02 09:12', '한빛상사 10월분', '', '12,480,000', '58,912,400', '세금계산서 2610-031'],
  ['2026-11-02 14:40', '사무실 임차료', '2,200,000', '', '56,712,400', '자동이체'],
  ['2026-11-03 10:05', '대성푸드 원재료', '4,315,000', '', '52,397,400', '거래명세서 1103'],
  ['2026-11-03 16:22', '택배비 정산', '184,300', '', '52,213,100', ''],
  ['2026-11-04 09:01', '카드 매출 입금', '', '3,126,500', '55,339,600', '11월 1주차'],
  ['2026-11-04 11:47', '통신 요금', '132,000', '', '55,207,600', '자동이체'],
  ['2026-11-05 13:30', '누리식품 선급금', '6,000,000', '', '49,207,600', '발주 PO-2611-014'],
  ['2026-11-05 17:58', '이자 입금', '', '8,420', '49,216,020', ''],
  ['2026-11-06 09:20', '급여 이체 10명', '31,480,000', '', '17,736,020', '11월 급여'],
  ['2026-11-06 10:15', '4대 보험료', '5,214,700', '', '12,521,320', '자동이체'],
  ['2026-11-06 15:02', '한빛상사 11월 선수금', '', '20,000,000', '32,521,320', ''],
  ['2026-11-09 09:44', '전기 요금', '418,200', '', '32,103,120', '자동이체'],
  ['2026-11-09 13:10', '카드 매출 입금', '', '2,874,000', '34,977,120', '11월 2주차'],
  ['2026-11-10 10:31', '부가세 예정 고지', '3,650,000', '', '31,327,120', '홈택스'],
] as const;

const quote = (cell: string) => (cell.includes(',') ? `"${cell}"` : cell);

const BANK_CSV = [
  '거래일시,적요,출금(원),입금(원),잔액(원),메모',
  ...BANK_ROWS.map((row) => row.map(quote).join(',')),
].join('\r\n');

function Csv() {
  return (
    <FileViewer
      name="은행거래내역_2026-11.csv"
      size={1_843}
      text={BANK_CSV}
      highlightLines={[8, 12]}
      height="sm"
      onDownload={() => {}}
    />
  );
}
```

### 텍스트

줄 번호와 함께 보이고 긴 줄은 접힌다. 강조한 줄은 바탕과 굵은 줄 번호로 알린다

```tsx
import { FileViewer } from '@terracelab/trellis-react';

const SEND_LOG = [
  '2026-11-06 09:10:02 전송 시작 세금계산서 12건',
  '2026-11-06 09:10:03 TI-2611-0109 전송 완료 승인번호 20261106-41000012-8f2c01aa',
  '2026-11-06 09:10:03 TI-2611-0110 전송 완료 승인번호 20261106-41000012-8f2c01ab',
  '2026-11-06 09:10:04 TI-2611-0116 전송 실패 공급받는자 사업자 상태가 폐업입니다. 거래처 정보를 확인한 뒤 다시 발행하세요',
  '2026-11-06 09:10:05 TI-2611-0117 전송 완료 승인번호 20261106-41000012-8f2c01ad',
  '2026-11-06 09:10:07 전송 끝 완료 11건 실패 1건',
].join('\n');

function Text() {
  return (
    <FileViewer
      name="국세청 전송 기록 2026-11-06.log"
      size={612}
      text={SEND_LOG}
      highlightLines={[4]}
      height="sm"
      onDownload={() => {}}
    />
  );
}
```

### 다른 형식

미리 볼 수 없는 형식은 파일 카드와 다운로드 단추

```tsx
import { FileViewer } from '@terracelab/trellis-react';

function Other() {
  return (
    <FileViewer name="11월 1주차 자금 일보.xlsx" size={186400} height="sm" onDownload={() => {}} />
  );
}
```

### 불러오는 중 · 오류

주소를 받는 동안 Skeleton, 실패하면 이유 · 다시 시도 · 다운로드

```tsx
import { FileViewer } from '@terracelab/trellis-react';

function LoadingError() {
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-16)' }}>
      <FileViewer name="평택 냉동센터 검수 사진 01.jpg" size={2411724} height="sm" loading />
      <FileViewer
        name="평택 냉동센터 검수 사진 02.jpg"
        size={2290116}
        height="sm"
        error="사진을 불러오지 못했습니다"
        onRetry={() => {}}
        onDownload={() => {}}
      />
    </div>
  );
}
```

### 크게 보기

목록 옆 작은 보기에서 Dialog lg로 크게 연다

```tsx
import { useState } from 'react';
import { Button, Dialog, FileViewer } from '@terracelab/trellis-react';

const SCAN = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="760" viewBox="0 0 560 760">',
    '<g fill-opacity="0.82"><rect x="48" y="56" width="220" height="22" rx="3"/></g>',
    '<g fill-opacity="0.35"><rect x="48" y="92" width="150" height="10" rx="2"/>',
    '<rect x="360" y="56" width="152" height="10" rx="2"/><rect x="392" y="74" width="120" height="10" rx="2"/></g>',
    '<g fill="none" stroke-opacity="0.5" stroke="currentColor"><rect x="48" y="136" width="464" height="420"/>',
    '<path d="M48 176H512M48 216H512M48 256H512M48 296H512M48 336H512M48 376H512M48 416H512M48 456H512M48 496H512M300 136V556M392 136V556"/></g>',
    '<g fill-opacity="0.25">',
    [0, 1, 2, 3, 4, 5, 6, 7]
      .map(
        (i) =>
          `<rect x="60" y="${190 + i * 40}" width="${150 + ((i * 37) % 80)}" height="10" rx="2"/>` +
          `<rect x="316" y="${190 + i * 40}" width="60" height="10" rx="2"/>` +
          `<rect x="${440 - ((i * 13) % 30)}" y="${190 + i * 40}" width="${60 + ((i * 13) % 30)}" height="10" rx="2"/>`,
      )
      .join(''),
    '</g><g fill-opacity="0.82"><rect x="300" y="580" width="212" height="18" rx="3"/></g>',
    '<circle cx="452" cy="664" r="34" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="4"/>',
    '</svg>',
  ].join(''),
)}`;

function Expand() {
  const [open, setOpen] = useState(false);
  return (
    <div
      style={{
        display: 'grid',
        gap: 'var(--tl-space-8)',
        maxWidth: 'calc(var(--tl-space-64) * 5)',
      }}
    >
      <FileViewer name="거래명세서 스캔 2026-11-05.png" size={184320} src={SCAN} height="sm" />
      <Button icon="maximize-2" onPress={() => setOpen(true)}>
        크게 보기
      </Button>
      <Dialog open={open} onOpenChange={setOpen} size="lg" title="거래명세서 스캔 2026-11-05.png">
        <FileViewer name="거래명세서 스캔 2026-11-05.png" size={184320} src={SCAN} height="lg" />
      </Dialog>
    </div>
  );
}
```

### 위치 코멘트

시안 검수. 핀을 누르면 그 코멘트를 고르고, "위치 코멘트"를 켠 뒤 그림을 누르면(방향 키로 옮기고 Enter) 새 핀이 선다. 확대 · 회전해도 핀은 같은 자리다(R-02)

```tsx
import type { FileViewerPin } from '@terracelab/trellis-contracts';
import { useState } from 'react';
import { FileViewer } from '@terracelab/trellis-react';

const PROOF = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="405" viewBox="0 0 720 405">',
    '<rect width="720" height="405" fill-opacity="0.06"/>',
    '<g fill-opacity="0.78"><rect x="48" y="96" width="300" height="30" rx="4"/></g>',
    '<g fill-opacity="0.32"><rect x="48" y="146" width="260" height="12" rx="3"/>',
    '<rect x="48" y="168" width="220" height="12" rx="3"/></g>',
    '<rect x="400" y="64" width="272" height="236" rx="8" fill-opacity="0.18"/>',
    '<path d="M424 268L500 180L556 236L596 200L648 268Z" fill-opacity="0.3"/>',
    '<circle cx="612" cy="116" r="22" fill-opacity="0.3"/>',
    '<rect x="48" y="292" width="148" height="44" rx="22" fill-opacity="0.62"/>',
    '</svg>',
  ].join(''),
)}`;

const PROOF_PINS: FileViewerPin[] = [
  { id: 'c1', x: 0.27, y: 0.27, title: '제목 글자를 한 단계 키워 주세요' },
  { id: 'c2', x: 0.74, y: 0.45, title: '사진을 오른쪽 끝에 붙여 주세요' },
  { id: 'c3', x: 0.17, y: 0.77, title: '단추 색은 회사 색으로', resolved: true },
];

function Pins() {
  const [pins, setPins] = useState<FileViewerPin[]>(PROOF_PINS);
  const [active, setActive] = useState<string | null>('c1');
  return (
    <FileViewer
      name="11월 배너 시안 v3.png"
      size={248_320}
      src={PROOF}
      height="lg"
      pins={pins}
      activePin={active}
      onPinPress={setActive}
      onPinAdd={(at) => {
        const id = `c${pins.length + 1}`;
        setPins((list) => [...list, { id, ...at, title: '새 코멘트' }]);
        setActive(id);
      }}
    />
  );
}
```

### 영상

포스터 · 재생 · 멈춤 · 탐색은 브라우저 재생 도구다. 내려받기를 끄면 재생 도구의 다운로드와 오른쪽 클릭 메뉴도 꺼진다. 주소가 만료되면 refreshSrc로 새 주소를 받아 보던 곳에서 이어 튼다

```tsx
import { FileViewer } from '@terracelab/trellis-react';

const CLIP = `data:video/webm;base64,${[
  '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',
  's4EAt4r3gQHxggGn8IED',
].join('')}`;

const PHOTO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">',
    '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-opacity="0.86"/><stop offset="1" stop-opacity="0.06"/></linearGradient></defs>',
    '<rect width="640" height="400" fill="url(#sky)"/>',
    '<circle cx="488" cy="92" r="36" fill-opacity="0.18"/>',
    '<path d="M0 286L118 196L236 268L360 168L486 252L640 186V400H0Z" fill-opacity="0.42"/>',
    '<path d="M0 340L160 280L330 326L470 292L640 332V400H0Z" fill-opacity="0.6"/>',
    '</svg>',
  ].join(''),
)}`;

const fetchVideoUrl = async () => CLIP;

function Video() {
  return (
    <FileViewer
      name="신고 영상 2026-12-12 21-04.webm"
      size={18350080}
      src={CLIP}
      poster={PHOTO}
      downloadable={false}
      refreshSrc={fetchVideoUrl}
      watermark="열람 한지원 · 2026-12-13 14:02"
    />
  );
}
```

### 워터마크

보는 사람과 시각을 그림 위에 비스듬히 반복해 화면 캡처에도 출처가 남는다. 확대 · 끌기 · 회전은 그대로 되고, 글자는 밝은 곳에서는 그림자로 어두운 곳에서는 흰 글자로 보인다

```tsx
import { FileViewer } from '@terracelab/trellis-react';

const PHOTO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">',
    '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-opacity="0.86"/><stop offset="1" stop-opacity="0.06"/></linearGradient></defs>',
    '<rect width="640" height="400" fill="url(#sky)"/>',
    '<circle cx="488" cy="92" r="36" fill-opacity="0.18"/>',
    '<path d="M0 286L118 196L236 268L360 168L486 252L640 186V400H0Z" fill-opacity="0.42"/>',
    '<path d="M0 340L160 280L330 326L470 292L640 332V400H0Z" fill-opacity="0.6"/>',
    '</svg>',
  ].join(''),
)}`;

function Watermark() {
  return (
    <FileViewer
      name="신고 사진 2026-12-12 0412.jpg"
      size={412160}
      src={PHOTO}
      downloadable={false}
      watermark="열람 한지원 · 2026-12-13 14:02"
    />
  );
}
```
