# Icon
## 용도
버튼 · 메뉴 · 상태 옆의 라인 아이콘. 모듈 앱 아이콘(타일)은 ModuleIcon을 쓴다. Trellis 아이콘에 없는 앱의 로고 · 제품 글리프는 `svg`로 넣는다.
## 해부(Anatomy)
svg(24 viewBox, stroke `currentColor` 1.5, 채움 없음). 색은 글자 색을 따른다. 앱이 가진 SVG는 같은 크기의 칸(span, `data-custom`) 안에 그 그림을 넣는다.
## Props
contract 표.
## Variants
size 16 · 20 · 24.
## States
default.
## 동작
이름은 `@terracelab/trellis-icons`의 `ICON_NAMES`(Lucide에서 생성)만. 없는 이름은 타입 오류.

앱이 가진 SVG(PR-87): `svg`에 SVG 요소를 주면 `name` 대신 그 그림을 같은 칸(16 · 20 · 24)에 그린다. 그림에는 `viewBox`가 있어야 칸에 맞게 줄어든다. 색은 그림이 정한다. `currentColor`로 그린 글리프는 글자 색을 따르고, 제 색을 가진 로고는 그대로 나온다. `name`과 `svg`는 하나만 준다(둘 다 주거나 둘 다 빼면 타입 오류). Button의 `icon` · `iconEnd`와 IconButton의 `icon`도 이름 대신 같은 요소를 받는다. 그 밖의 컴포넌트(SideNav · Menu · Tag 등)의 `icon`은 이름만 받는다.
## 접근성
label이 없으면 `aria-hidden`. 아이콘만 있는 버튼은 IconButton의 label이 이름이 된다. 앱이 가진 SVG도 같다. label이 있으면 칸이 `role="img"`이고 그림 안의 `title`은 읽히지 않는다.
## 밀도
크기는 밀도와 무관. compact에서도 16. 크기는 토큰 `size.icon.16` · `20` · `24`가 정한다(`data-size`, 우선도 0인 `:where` 규칙, R-37). 앱이 글자 크기 모드에서 이 토큰을 키우면 아이콘도 커진다. 컴포넌트가 따로 정한 크기(MultiSelect 상자 안 75% 등)는 그대로 이긴다. width · height 속성은 CSS가 없을 때를 위해 남긴다(기본 토큰 값과 같아 화면은 그대로).
## 플랫폼 차이
네이티브는 react-native-svg로 같은 데이터를 그린다. `svg`는 react-native-svg 요소를 받는다.
## 금지 사항
Lucide를 직접 import(어댑터 1곳 원칙) · 아이콘에 상태 색 칠하기(상태는 Badge · StatusDot) · Trellis 아이콘에 같은 뜻의 그림이 있는데 `svg`로 다시 그리기(화면마다 아이콘이 달라진다).
## 스토리
Sizes · InButton · AppSvg(앱이 가진 SVG, PR-87).
## 참고
Lucide(ISC).
