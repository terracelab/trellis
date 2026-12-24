# MaskedValue
## 용도
가린 개인정보(주민등록번호 · 계좌번호 · 전화번호 · 주소)를 보이고, 사유를 받은 뒤 잠깐 원문을 보여 줄 때 쓴다. 가린 글자는 contracts `formatRrn` · `maskAccount` · `maskPhone` · `maskName` · `maskAddress`로 만든다. 권한 확인과 열람 기록은 앱이 `onReveal` 안에서 한다. 입력하면서 가리는 칸은 MaskedInput, 항목 전체를 한 번에 여닫는 것은 HrRecord `onRevealChange`.
## 해부(Anatomy)
root(`span`, 글줄 안에 놓인다) · text(가린 글자 · 원문, tabular, `fg.primary`) · toggle(IconButton ghost sm: eye "보기" · eye-off "다시 가리기") · timer(timer 아이콘 + "58초 뒤 가림", `type.caption` `fg.tertiary`) · copy(CopyButton, 원문이 보일 때만) · lock(자물쇠 아이콘 `fg.tertiary` + 이유 `type.caption` `fg.tertiary`. 이유는 좁은 칸 · 큰 글자에서 줄을 바꾸고 아이콘은 첫 줄에 남는다. compact는 자물쇠 하나만 두고 이유는 Tooltip) · ReasonDialog(사유 입력) · 숨은 알림 영역(`aria-live`).
## Props
contract 표.
## Variants
보기 가능(onReveal 있음 · canReveal) · 잠김(canReveal false: 자물쇠 + 이유) · 읽기 전용(onReveal 없음: 가린 글자만). 원문이 보이는 동안은 남은 시간과 copyable이면 복사 단추가 붙는다. `variant`: default(글줄 · 설명 목록) · compact(표 칸 · 목록 행: 잠김은 자물쇠 아이콘 하나, 남은 시간은 "58초". 행 높이가 늘지 않는다).
## States
default · focus(보기 · 복사 단추의 포커스 링) · disabled(canReveal false, 단추 대신 자물쇠). 원문을 불러오는 동안의 loading과 실패한 error는 ReasonDialog 안에 보인다(확인 단추 스피너 · 오류 문구. 오류 문구는 `revealErrorText`가 돌려준 서버 이유, 없으면 "원문을 불러오지 못했습니다"). hover · active는 IconButton을 따른다.
## 동작
보기 단추를 누르면 ReasonDialog(제목 "{label} 보기", 확인 "원문 보기")가 열린다. 사유를 넣고 확인하면 `onReveal(사유)`를 부르고, 돌려받은 원문을 revealSeconds(기본 60초) 동안 보인다. 남은 시간은 1초마다 줄고 0이 되면 다시 가린다. 다시 가리기 단추로 먼저 가릴 수 있다. 다시 가리면 원문을 메모리에서도 지운다. 컴포넌트가 사라져도 지운다. onReveal이 실패하면 대화 상자가 열린 채 오류 문구가 보인다. 거부된 값은 `revealErrorText(error)`로 넘겨 앱이 서버 이유와 요청 번호를 문구로 만든다("한 시간에 30번까지 볼 수 있습니다(요청 R-0412)"). undefined · 빈 글자를 돌려주거나 문구를 만들다 실패하면 기본 문구다. 대화 상자를 닫으면 오류 문구도 지운다. 사유 최소 글자 수는 `reasonMinLength`(기본 1)로 정하고 ReasonDialog `minLength`로 넘긴다. 서버 규칙과 같은 수를 쓴다. 복사는 원문이 보일 때만 되고 "복사했습니다"를 알린다. 보기 · 다시 가리기는 같은 단추라 포커스가 그 자리에 남는다.
## 접근성
보기 단추 이름 "{label} 보기", 다시 가리기 "{label} 다시 가리기", 복사 "{label} 복사". 복사 단추는 CopyButton(sm)이고 복사 결과(복사했습니다 · 복사하지 못했습니다)는 그 단추의 `role="status"` 글자와 툴팁으로 알린다(PR-88). 원문을 보이면 숨은 알림 영역이 "원문을 보입니다. 60초 뒤 다시 가립니다"를, 다시 가리면 "다시 가렸습니다"를 읽는다(`aria-live="polite"`). 1초마다 바뀌는 남은 시간 글자는 알림 영역 밖이라 계속 읽히지 않는다. 가린 글자 ●는 읽히는 그대로다. 잠김 이유는 화면 글자로 보인다. compact 잠김은 자물쇠가 Tab으로 닿는 `role="img"`이고 이유가 접근성 이름이다. 포커스 · 마우스를 올리면 같은 이유가 Tooltip으로 보인다.
## 밀도
단추는 IconButton sm(`density.control-height-sm`). 글자는 부모 글줄을 따른다. 표 칸에 넣어도 행 높이가 바뀌지 않는다. 표 칸에서 잠김 이유가 길면 compact를 쓴다(이유 문장이 칸 안에서 여러 줄이 되지 않게).
## 플랫폼 차이
네이티브는 같은 단추 구성. 복사는 Clipboard, 알림은 AccessibilityInfo.announceForAccessibility.
## 금지 사항
원문을 props로 받아 화면 안에서만 가리기(가린 글자를 넘긴다) · 사유 없이 원문 보이기 · 원문을 시간 제한 없이 두기 · 권한 확인 · 기록을 컴포넌트에 맡기기 · 가린 글자를 문자열 템플릿으로 직접 만들기 → 리뷰.
## 스토리
Resident · Locked · InRecord · States · RefusedReason · InTable.
## 참고
ReasonDialog, MaskedInput, HrRecord, content.md §4(주민등록번호 표기), `_shared/format.ts` 가림 함수.
