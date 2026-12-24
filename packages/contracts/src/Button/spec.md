# Button
## 용도
동작을 실행한다. 화면에서 primary는 하나다(저장 · 발행 · 결재 요청). 이동은 링크로. 이동이지만 버튼으로 보여야 하는 자리(목록 위 "새로 만들기" · 사이드바의 주 동작)는 `href`를 준다.
## 해부(Anatomy)
root(`tl-button`, 높이 `density.control-height-*`, 반경 `radius.md`) · icon(16) · label(600. 글자 크기 xs · sm `type.caption` 12, md `type.label` 13, lg · xl `type.body` 14) · spinner(loading).
primary는 `brand.default` 바탕 + `brand.onBrand` 글자, secondary는 `bg.surface` + `border.default`, ghost는 투명, danger는 `status.danger.default` + `status.danger.on`.
## Props
contract 표.
## Variants
variant 4 × size 5(xs · sm · md · lg · xl).
## States
default · hover(`brand.hover` · `bg.canvas`) · active(`brand.active` · `bg.sunken`) · focus(링) · disabled(`bg.sunken` + `fg.disabled`) · loading(스피너, 폭 유지).
## 동작
loading이면 누를 수 없고 `aria-busy`. 라벨 폭은 그대로 둬 버튼이 줄어들지 않는다. loading · disabled인 submit 단추는 폼을 보내지 않는다.

아이콘(PR-87): `icon` · `iconEnd`는 Trellis 아이콘 이름을 받는다. Trellis 아이콘에 없는 앱의 로고 · 제품 글리프는 이름 대신 SVG 요소를 준다(Icon의 `svg`와 같다. `viewBox`가 있어야 한다). 크기(16) · 간격은 같고, loading이면 앞 아이콘 자리에 스피너가 온다.

버튼 모양 링크(href): `href`를 주면 같은 모양의 `<a>`로 그린다. 앱 안 주소는 TrellisProvider `navigate`로 옮기고(문서를 다시 불러오지 않는다), 새 탭으로 여는 누름(Ctrl · Cmd · Shift · Alt · 가운데 단추)은 브라우저에 맡긴다. 바깥 주소(http(s)로 시작하거나 `external`)는 새 탭으로 연다. `onPress`는 이동 전에 부르고 이동은 그대로 일어난다. disabled · loading이면 주소를 떼어 이동하지 않는다. `type`은 쓰지 않는다.

비활성 이유(disabledReason): disabled와 함께 주면 같은 비활성 모양으로 그리되 포커스가 닿는다. 가리키거나 키보드로 포커스하면 이유가 Trellis Tooltip으로 뜬다. 눌러도 onPress를 부르지 않는다. 권한 없음 · 마감 지남처럼 사용자가 화면만 보고는 모르는 이유에 쓴다. disabled 없이 주면 무시한다.
## 접근성
`<button type>`. 아이콘은 장식이라 이름에 들어가지 않는다(앱이 가진 SVG도 같다). 아이콘만 있는 버튼은 IconButton. Enter · Space. `href`가 있으면 `<a>`라 역할이 link이고 Enter로 연다. 새 탭으로 여는 링크는 이름 끝에 숨은 글자 "새 창에서 열림"이 붙는다. 누를 수 없는 링크는 `aria-disabled="true"`이고 주소가 없다. disabledReason이 있으면 native `disabled` 대신 `aria-disabled="true"`라 Tab 순서에 남고, 이유는 숨은 글자(`hidden`)를 `aria-describedby`로 이어 이름 뒤 설명으로 읽힌다. 툴팁은 같은 글자를 보이는 것뿐이다.
## 밀도
xs · sm · md · lg · xl = `density.control-height-*`(compact · comfortable 26 · 30 · 36 · 42 · 48, touch 44 · 44 · 48 · 56 · 56). 좌우 여백 xs `space.6` · sm `space.8` · md `space.12` · lg `space.16` · xl `space.20`.
## 플랫폼 차이
네이티브는 Pressable, hover 없음. `href`는 앱 안 주소면 navigate(라우터 주입), 바깥 주소면 `Linking.openURL`(Link와 같다).
## 금지 사항
한 화면에 primary 두 개 · 확인 대화상자의 "예 / 확인"(결과를 말하는 라벨로) · 링크 대신 버튼으로 이동(`onPress`에서 라우터를 부르지 않는다. `href`를 준다) · 문장 안 링크에 `href` 버튼(Link를 쓴다) · 권한 · 마감 때문에 막힌 동작을 이유 없이 비활성으로 두기(disabledReason) → 리뷰.
## 스토리
Variants · Sizes · Icon · Loading · Disabled · DisabledReason · AsLink · AppIcon(앱이 가진 SVG 아이콘, PR-87).
## 참고
content.md §5 버튼 문구.
