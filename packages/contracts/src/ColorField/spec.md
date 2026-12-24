# ColorField
## 용도
색 하나(회사 색 · QR 색 · 라벨 색)를 넣을 때 쓴다. 미리 정한 색에서 고르거나, 견본을 눌러 브라우저의 색 고르는 창을 열거나, 값을 `#RRGGBB`로 직접 친다. 정해진 몇 가지 가운데 하나만 고르는 자리(상태 색 · 톤)는 SegmentedControl · Select를 쓴다. 고른 색으로 화면 전체 색을 바꾸는 것은 TrellisProvider `theme.brand`가 한다.
## 해부(Anatomy)
root(`tl-color-field`, 칸과 미리 정한 색을 세로로 놓는다, 사이 `space.8`) · box(Input과 같은 칸: `bg.surface`, `border.strong` 1px, `radius.md`, 높이 `density.control-height-*`) · swatch(지금 색 견본, `radius.xs`, 한 변 xs · sm `space.16` / md `space.20` / lg · xl `space.24`. 그 위에 브라우저 색 입력이 겹쳐 있어 누르면 색 고르는 창이 열린다. 색이 없으면 빗금 한 줄) · control(값 글자 칸, `font.family.mono`, 자리 글자는 예시 값) · presets(미리 정한 색 줄, 견본은 원 `space.24`, 사이 `space.8`, 넘치면 줄 바꿈) · 오류 글자(Field 오류 칸 또는 칸 아래).

견본과 미리 정한 색에는 `fg.primary` 16%의 안쪽 테두리가 있다. 흰색이나 바탕과 같은 색도 자리가 보인다.
## Props
contract 표. 값은 `#RRGGBB` 대문자 글자, 비었으면 null이다. 투명도는 받지 않는다. `presets`의 `label`은 견본의 접근성 이름과 툴팁이 된다.
## Variants
size 5(xs 26 · sm 30 · md 36 · lg 42 · xl 48). `presets`가 있으면 칸 아래에 견본 줄이 붙는다.
## States
default · hover(테두리 `border.hover`) · focus(글자 칸: 테두리 · 1px 링 `border.focus`. 견본 · 미리 정한 색: 2px 포커스 링) · disabled(면 `bg.sunken`, 테두리 없음, 견본 흐리게) · error(테두리 `status.danger.default`, `aria-invalid`. 읽을 수 없는 값은 컴포넌트가 스스로 찾는다). active · loading은 해당 없음. 읽기 전용(`readOnly`)은 값을 읽고 복사할 수 있다. 견본은 눌리지 않고 미리 정한 색은 그리지 않는다.
## 동작
여섯 자리를 다 치면 바로 값이 된다. 그 밖의 글자는 칸을 떠날 때(Enter · Tab · 바깥 누름) 읽는다(contracts `parseHexColor`). `#` 없는 값 · 소문자 · 세 자리(`F60` → `#FF6600`)를 받고, 읽은 값은 `#RRGGBB` 대문자로 고쳐 보인다. 읽을 수 없으면 "색 값은 #FE5C2B처럼 넣으세요"를 보이고 값은 그대로 둔다. 비우면 null. 붙여 넣은 글자의 공백은 지운다.

견본을 누르면 브라우저의 색 고르는 창이 열리고, 창에서 색을 움직이는 동안 `onChange`가 이어서 온다. 미리 정한 색을 누르면 그 값이 되고 치던 글자는 버린다.

| 키 | 동작 |
| --- | --- |
| Enter | 친 값을 읽는다 |
| Space · Enter(견본) | 색 고르는 창을 연다 |
| ← · → · ↑ · ↓(미리 정한 색) | 앞 · 다음 색으로 옮기고 그 색을 고른다. 끝에서 처음으로 돈다 |
| Home · End(미리 정한 색) | 첫 · 끝 색 |
| Tab | 견본 → 글자 칸 → 미리 정한 색(한 번) → 다음 칸 |

value를 주면 컨트롤드, defaultValue는 언컨트롤드다. 바깥에서 value가 바뀌면 칸 글자도 바뀐다. `name`을 주면 숨은 입력에 지금 값(`#RRGGBB` 또는 빈 글자)이 들어간다.
## 접근성
글자 칸은 Field 라벨(또는 `label`)이 이름이다. 견본의 이름은 "{라벨} 고르기"(라벨이 없으면 "색 고르기"). 미리 정한 색은 `role="radiogroup"`(이름 "미리 정한 색") 안의 `role="radio"`이고, 이름은 `presets[].label`, 고른 색은 `aria-checked`와 바깥 고리로 알린다(색만으로 알리지 않는다). 탭 순서에는 고른 색(없으면 첫 색) 하나만 든다. 오류 글자는 Field 오류 칸이나 칸 아래 `role="alert"`로 읽힌다. 색 이름을 모르는 사람도 고를 수 있게 `presets[].label`에는 값이 아니라 이름(주황 · 남색)을 적는다.
## 밀도
칸 높이 `density.control-height-*`(touch 44 · 48 · 56), 입력 글자 `density.input-font-size`(touch 16). 손가락 입력(touch 밀도 · 휴대폰 폭 · 굵은 포인터)에서 미리 정한 색은 `space.32`, 사이 `space.12`(견본 중심 사이 44).
## 플랫폼 차이
웹은 브라우저의 색 고르는 창을 쓴다(모양은 브라우저 · OS마다 다르다). 네이티브에는 그 창이 없어 견본은 지금 색만 보이고, 값은 글자와 미리 정한 색으로 넣는다. props는 같다.
## 금지 사항
`<input type="color">`를 블록이 직접 쓰기 → ColorField · 색 값을 Input 글자 그대로 저장하기(형식 검사 없음) · 미리 정한 색의 `label`에 값(`#FE5C2B`)을 적기 · 고른 색을 대비 검사 없이 글자색으로 쓰기(본문 글자는 4.5:1) → 리뷰.
## 스토리
CompanyColor · QrColor · Typed · Locked.
## 참고
TimeField(칸을 떠날 때 읽기 · 오류 문구), Input(칸 모양), WAI-ARIA APG Radio Group. 테마 엔진 `@terracelab/trellis-tokens/theme`의 `normalizeHex`와 값 표기가 같다.
