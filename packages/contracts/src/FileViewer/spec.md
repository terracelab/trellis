# FileViewer
## 용도
파일 하나를 다운로드하지 않고 화면 안에서 볼 때 쓴다. 그림(PNG · JPG · SVG)은 확대 · 축소 · 맞춤 · 회전, PDF는 브라우저 내장 PDF 보기로 쪽을 넘기고, 영상(MP4 · WebM · MOV)은 브라우저 재생 도구로 튼다(PR-65). CSV · 텍스트는 줄 번호가 있는 표로 보이고 강조한 줄에서 연다(PR-57). 다른 형식은 파일 카드와 다운로드 단추를 보인다. 파일 목록 · 첨부 칩은 Attachment, 파일을 고르는 칸은 FileUpload, 인쇄할 서식은 Paper · PaperPreview다.
## 해부(Anatomy)
root(`tl-file-viewer`, `role="group"`, 테두리 `border.divider` · `radius.lg` · 바탕 `bg.surface`) · bar(도구 줄, 아래 선 `border.divider`, 안쪽 여백 `space.4` `space.8`) · name(파일 아이콘 16 `fg.tertiary` + 이름 `type.label` 600 `fg.primary` 말줄임 + 형식 · 크기 `type.caption` `fg.secondary` tabular) · tools(`role="toolbar"`, IconButton ghost sm, 묶음 사이 세로 선 `border.divider`) · value(배율 125% · 쪽 3 / 12, `type.caption` tabular `fg.secondary`) · stage(보기 영역, 바탕 `bg.sunken`, 넘치면 안에서 스크롤, 포커스 링 `border.focus` 안쪽) · image(그림, 그림자 `shadow.sm`) · pdf(`object`, 영역 전체) · video(PR-65, `video` 브라우저 재생 도구, 영역 높이를 채우고 비율 유지, 남는 곳은 `bg.sunken`) · watermark(PR-65, 그림 · 영상 위 비스듬한 반복 글자 `type.label` 600 `fg.watermark` + 그림자 `fg.watermark-shadow`, 줄 사이 `space.48` · 마디 사이 `space.64`, -30도, 짝수 줄은 반 마디 엇갈림, D-169) · table(CSV · 텍스트, 바탕 `bg.surface`, 칸 여백 `space.4` `space.8`, 줄 사이 선 `border.divider`. 머리줄은 `bg.sunken` · `type.label` 600이고 위에 붙는다. 줄 번호 열은 `type.caption` `fg.tertiary` 오른쪽 맞춤이고 왼쪽에 붙는다. 텍스트는 `font.family.mono` · `type.label`이고 줄 사이 선이 없다) · highlight(강조한 줄: 바탕 `bg.row-selected` + 줄 번호 `fg.primary` 600. 왼쪽 띠는 없다, D-57) · note(일부만 그릴 때의 안내 한 줄, `type.caption` `fg.secondary`) · card(EmptyState: 형식 아이콘 · 안내 · 다운로드 단추) · status(숨은 알림 줄, 배율 · 쪽 · 회전이 바뀌면 읽는다) · pin(R-02, 그림 위 위치 코멘트: 원 `size.icon-24` · 바탕 `brand.default` · 글자 `brand.on-brand` caption 600 tabular · 테두리 2 `bg.surface` · `shadow.sm`. 해결됨 = 바탕 `fg.tertiary` 글자 `fg.inverse`, 고른 핀 = 바깥 고리 2 `border.focus`, 고르는 중인 자리 = 점선 고리 `brand.default` + `brand.subtle`).
## Props
contract 표.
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
## 스토리
Image · Pdf · Csv(표 · 줄 강조) · Text(글 · 줄 강조) · Other · LoadingError · Expand · Pins(위치 코멘트) · Video(포스터 · 내려받기 끔 · 주소 다시 받기 · 워터마크) · Watermark(그림 위 워터마크).
## 참고
SY-16 · PG-44 · PR-57(CSV · 텍스트, 테라스원 거래 상세의 근거 줄) · PR-65(영상 · 워터마크, 서비스 관리자 신고 확인 화면). 문서함(`ecm/my-docs/browser`)의 미리 보기. Attachment(파일 종류 · 크기 서식 `inferAttachmentType` · `formatAttachmentSize`), EmptyState(파일 카드 · 오류), IconButton. 벤치마크는 구조만.
