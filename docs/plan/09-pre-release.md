# 공개 배포 전 — 2026-11-09 →

목표: npm 첫 배포(PF-04) 바로 앞까지. 안전망(스토리 · VRT · 린트 · CI 초록불)을 먼저 깔고, ERP 핵심 컴포넌트 · 블록 범용화 · 영어를 채운다(Patrick, 2026-11-09: "npm 전까지 다 작업해줘").
범위: 웹만. 네이티브(Phase 3) · Figma 동기화는 다음 단계. 공개 저장소 생성 · 푸시 · npm publish는 사람 확인 뒤(PF-04).
결정: D-64(결재 글자 토큰) · D-65(locale) · D-66(공개 기록은 새로 만든다).

---

### PR-01 결재 글자 토큰 · 대비 테스트 초록불
상태: ☑ 완료 2026-11-09 — approval.*.text(D-64), 토큰 테스트 192개 통과, 미리보기 승인 대기 표시 0, pnpm test 14/14
목표: 라이트 결재 4색 대비 실패(P0-05 막힘)를 푼다. `approval.*.text`를 더해 글자만 진하게, 배지 점은 지금 색(Patrick 2026-11-09).
완료 조건: `pnpm --filter @terracelab/trellis-tokens test` 전부 통과. 미리보기 · 문서 · 데모 검사의 "승인 대기 대비"가 0.

### PR-02 TrellisProvider · locale(ko · en)
상태: ☑ 완료 2026-11-09 — 사전 150여 키(ko · en), TrellisProvider(contract · spec · 예시), 컴포넌트 47개 파일 전환, strings · locale 테스트, react 113개 · 문서 · 데모 검사 통과
목표: 컴포넌트 안 문구("달력 열기" · "필터" · "선택 해제" · "닫기" …)를 사전으로 빼고 `TrellisProvider locale`로 고른다. 기본 ko, Provider 없이도 ko로 동작.
완료 조건: 컴포넌트 소스에 한국어 문자열 리터럴 0(검사 스크립트), en 렌더 테스트, 문서 동봉.

### PR-03 Storybook · VRT 인프라(P1-04)
상태: ☑ 완료 2026-11-09 — Storybook 10.6.3(a11y), 생성 스토리 168(예시 111 · Matrix 33 · States 24, 컴포넌트 67 = 파일 67 검사), VRT 268장(Docker playwright v1.64.1 amd64, 두 번째 실행 통과). CI 잡은 PR-05. P1-04의 Foundations 스토리 · ContractProps 문서 블록 · test-runner a11y는 남음
목표: `apps/storybook`에 모든 컴포넌트 스토리(예시 · variant × size 격자 · States), Playwright VRT(Docker 고정 이미지) 라이트 · 다크 × compact · comfortable.
완료 조건: `pnpm storybook` · `pnpm vrt` 통과, 스냅샷 커밋, 컴포넌트 수 = 스토리 파일 수 검사.

### PR-04 린트 플러그인(P1-03 린트 부분)
상태: ☑ 완료 2026-11-09 — `packages/eslint-plugin-trellis` 5규칙(no-raw-color · no-px · no-font-family · no-primitive-token · dependency-direction), 픽스처 테스트 69개 통과, stylelint primitive 색 변수 규칙 추가, 레포 전체 0건(d274fed 기준). headless-boundary · event-naming은 남음
목표: `eslint-plugin-trellis` — raw hex · px · font-family 리터럴, primitive 토큰 직접 참조, 의존 방향(tokens ← icons ← contracts ← react ← apps).
완료 조건: 규칙별 valid/invalid 픽스처, 레포 전체 0건.

### PR-05 CI 게이트 v1(P1-16)
상태: ☑ 완료 2026-11-09 — .github/workflows/ci.yml: verify(금칙어 · build · lint · typecheck · test · 블록 검사) · checks(문서 한 · 영 · 소개 · 데모 · 미리보기) · vrt(Playwright 컨테이너) · changeset. 2d48e11에서 네 잡 모두 초록불(D-68). 처음 돌린 게이트가 리눅스 390 가로 넘침(입력 기본 폭)과 VRT 브라우저 경로를 잡아 고쳤다. 남은 것: 저장소 비밀 값 TRELLIS_FORBIDDEN_WORDS 등록(사람)
목표: lint · typecheck · test · build · 문서 · 소개 · 데모 검사 · VRT · 금칙어를 PR마다. main이 초록불.
완료 조건: GitHub Actions 초록불 한 번.

### PR-06 DataGrid 업무 기능
상태: ☑ 완료 2026-11-09 — model.ts(필터 → 정렬 → 트리 · 묶음 → 화면 줄) · EditCell · HeaderFilter · ColumnsMenu · VirtualRows(@tanstack/react-virtual 3.14.21). 예시 5개(Editable · FiltersAndColumns · Grouped · Tree · ThousandRows), test/datagrid.test.tsx 16개, react 테스트 129 · lint · typecheck · build · 데모 검사(59화면 × 2폭 × 2테마, axe 0) 통과. 영어 spec은 PR-12 병합 때 맞췄다
목표: 가상 스크롤(1000행) · 칸 편집(Enter 저장 · Esc 취소) · 열 필터 · 열 설정(숨김 · 순서 · 저장 키) · 그룹 소계 행 · 트리 행.
완료 조건: contract · spec · 예시 · 테스트, 데모 검사 통과.

### PR-07 LineItemsEditor(편집형 품목 표)
상태: ☑ 완료 2026-11-09 — contract · spec(한 · 영) · 구현 · 예시 2(PurchaseLines · JournalLines) · test/lineitems.test.tsx 6 · VRT 4장. 전표(journal) · 세금계산서(invoice-issue) · 발주(po-form) · 견적(quotes/editor) 4블록이 컴포넌트를 쓰고 블록 안 줄 표 CSS · Enter 이동 코드를 지웠다. 데모 검사 59화면 × 2폭 × 2테마 axe 0
목표: 전표 · 세금계산서 · 발주 · 견적 4곳의 블록 안 임시 구현을 컴포넌트로. Enter로 다음 칸, 행 추가 · 삭제, 합계.
완료 조건: 4블록이 컴포넌트를 쓴다, 데모 검사 통과.

### PR-08 블록에서 나온 컴포넌트
상태: ☑ 완료 2026-11-09 — 10종(MonthCalendar · KanbanBoard(+KanbanCard) · FolderTree · MessageThread · Composer · ContextMenu · Popover · SelectableCard · CheckboxGroup(서비스 요청 R-27 API) · AddressInput), 각각 contract · spec(한 · 영) · 구현 · 예시 · 테스트 · VRT. 블록: 일정 · 영업기회 · 문서함 · 메일 · 메신저 · 상담 · 채널 · 작업지시 · 입고 · BOM · 상품 등록 · 쿠폰 · 부가세 · 주문 상세(배송지 수정). 컴포넌트 79개, 데모 검사 · check:i18n 79/79 통과(D-75)
목표: SelectableCard · CheckboxGroup · Popover · ContextMenu · AddressInput · MonthCalendar · KanbanBoard · FolderTree · MessageThread · Composer(PF-15 · PE-05).
완료 조건: 후보마다 contract · spec · 구현 · 예시 · 테스트, 쓰던 블록이 컴포넌트로 바뀐다.

### PR-09 폼 어댑터
상태: ☑ 완료 2026-11-09 — @terracelab/trellis-react/form(useTrellisForm: field · bind · bindChecked · submit · summary, schemaResolver), ErrorSummary(contract · spec · 구현 · 예시). react-hook-form 7.91.0 선택 peer, zod 4.6.7은 테스트만. test/form.test.tsx 5개, 가이드 docs/guides/forms.md
목표: `useTrellisForm`(react-hook-form · zod 선택) + ErrorSummary. Field 오류 연결 자동.
완료 조건: `@terracelab/trellis-react/form` 엔트리, 예시 · 테스트.

### PR-10 Menu · CodeSearch 좁은 화면 시트
상태: ☑ 완료 2026-11-09 — Menu(같은 트리거 → 시트, title prop · 트리거 이름) · CodeSearch(칸 = 시트 여는 단추, 찾기 칸 + 목록, 지우기 40). 390 시트 라이트 · 다크 axe 0(데모 po-list 상세 Drawer 위 Menu 시트 · po-form 거래처 CodeSearch 시트, 포커스 시트 안), 테스트 3개(test/mobile.test.tsx). 다크 elevated 위 코드 글자 대비 실패를 찾아 코드 · 설명 · 보조 정보를 fg.secondary로
목표: D-60 시트 문법을 Menu(행 더 보기) · CodeSearch(검색해서 고르기)에도.
완료 조건: 390 시트 axe 0, 테스트.

### PR-11 블록 범용화
상태: ☑ 완료 2026-11-09 — _data/profile.ts(회사 하나 = 파일 하나: 시각 · 근무 · 콜드체인 · 출고 · 결재선 · 담당자), 산업 문구 · 기본 레코드를 데이터에서, 타입을 string + 데이터 목록으로 넓힘, 화면 링크 능력(PlatformProvider screens · useScreens), check-blocks 샘플 고유명사 검사(176개 0곳), trellis-demos 피드백 버그(재고 부족 계산 · 면세 계산서 · 매입 미수 aging 등). trellis-demos는 dasom 4파일이 넓힌 타입 때문에 다시 복사해야 한다(PR-14)
목표: 블록 코드의 업종 문구 · 값을 샘플 데이터로 빼고, 샘플 타입을 업종 값에서 풀고, 없는 화면으로는 링크하지 않는다(trellis-demos 피드백).
완료 조건: 블록 코드에 업종 고유명사 0(검사), 데모 · trellis-demos 검사 통과.

### PR-12 문서 사이트 영어판
상태: ☑ 완료 2026-11-09 — Starlight en 로케일(/en/…, 한국어 84 · 영어 85쪽), spec.en.md 68개(형식 distribution.md §3.2), 영어 가이드 13개 · README.en.md, check:i18n --strict 68/68 · 13/13 · 토큰 117/117. 사이트 검사 두 언어 × 라이트 · 다크 axe 0, 내부 링크 176 깨짐 0. 병합 때 DataGrid · Menu · CodeSearch · ErrorSummary · forms 영어판을 맞추고, 번역하며 찾은 원문 모순(Banner 띠 · DataGrid 예시 · DateField 달력 언어 · SegmentedControl 칸 수)과 TrellisProvider 예시가 페이지 lang을 바꾸던 문제를 고쳤다
목표: Starlight locale `en` — 시작하기 · 가이드 · 토큰 · 컴포넌트 전 페이지 영어, 영어 README.
완료 조건: `/en/` 전 페이지 빌드 · 검사(axe · 링크) 통과.

### PR-13 공개 저장소용 새 기록
상태: ☑ 완료 2026-11-09 — scripts/make-public-snapshot.mjs(git archive → 금칙어 검사 → .publicignore 제외 → 커밋 하나, 원격 없음). d274fed 기준 파일 882 · 금칙어 0(비공개 기록 73곳), 새 기록에서 install · build 11/11 · test 14/14 통과. 남은 것: .publicignore에 무엇을 뺄지(PF-02), 공개 저장소 생성 · 푸시(PF-04). 2026-11-13 추가(D-153): `--onto <주소>`로 공개 저장소 위에 커밋 하나를 얹고, 작성자 · 커밋한 사람은 공개용 계정으로 적는다. 2f3e2ca 기준 파일 2775 · 금칙어 0 · LICENSE 유지, 푸시 전
목표: 비공개 저장소는 그대로 두고, 금칙어 없는 새 기록(한 커밋)을 로컬에 만든다. 푸시는 npm 때(PF-04).
완료 조건: 만든 기록 전체에서 금칙어 0, 빌드 · 테스트 통과.

### PR-14 따라가기 · 검토
상태: ☑ 완료 2026-11-09 — trellis-demos 하위 모듈 adca858, 회사 profile.ts · 새 블록 export 채움(08d2a4a · 4c3f7d6, 로컬 커밋), check 3곳 53화면 문제 0. 데모가 찾은 것 중 버그 2건(기안 기본 결재선 · 근태 신청 중 0일)은 고치고, 데이터 모양 제안 5건 · 부가세 샘플 확인 1건은 backlog로. 서비스는 그쪽 세션이 5442aba로 올려 임시 구현을 걷어 내고, R-33 · R-34는 1cd1cb7로 돌려줌. 검토 페이지는 라운드 끝 보고에 링크
목표: trellis-demos · 서비스를 올리고 검토 페이지로 보인다.

## 서비스 등록 화면 요청(2026-11-09, TRELLIS_REQUESTS R-24 ~ R-32)

서비스(테라스랩 법인 백오피스) 등록 화면에서 막힌 것들이다. 들어오면 서비스가 앱 임시 구현을 걷어 낸다(PR-14에서 갱신).

### PR-15 LineItemsEditor 서비스 요구(R-24)
상태: ☑ 완료 2026-11-09 — cellError · required · totals · footnote · empty · mobile title · 상자 폭 줄 모양, 칸 이름 "{표 이름} {행} {열}", 줄 칸 Select 예외 문서(RadioGroup · Select spec · 스킬 do-dont), 예시 4개 더(세금계산서 품목 · 비목 예산 · 참여 인력 · 빈 상태), 테스트 10, 블록 4곳 title 열 · invoice-issue 합계를 totals로(D-69)
목표: PR-07 위에 칸 오류(cellError → 칸 아래 글자 + aria-invalid), required 머리 표시, totals · footnote 묶음, empty(minLines 0), 칸 이름 "{표 이름} {n} {열}", 폭 단계(표 · 머리 없는 줄 · 카드, 칸 위 작은 머리 글자), 행 칸 안 고르기는 Select(RadioGroup 규칙 예외) 문서화.
완료 조건: 컴포넌트 작업 공통 DoD, 블록 4곳 그대로 통과, 예시(세금계산서 품목 · 비목 예산 오류 · 참여 인력 · 빈 상태).

### PR-16 CodeSearch 새로 등록 · 자유 입력 · 코드 숨김(R-25)
상태: ☑ 완료 2026-11-09 — onCreate · createLabel · allowCustomValue · onCustomValue · showCode, 넓은 화면(목록 마지막 option) · 시트(목록 아래 단추) 둘 다. 시트 테스트 3개(test/mobile.test.tsx), 넓은 화면은 Storybook 빌드에서 Playwright로 새로 등록 · 고르기 · 자유 입력 유지 · 지우기 확인. 예시 CreateNew · FreeText(D-70)
목표: onCreate · createLabel · allowCustomValue · onCustomValue · showCode. 좁은 화면 시트(PR-10)에도 같은 줄.
완료 조건: 컴포넌트 작업 공통 DoD, Enter · 클릭 · 인자 테스트.

### PR-17 MaskedInput rrn · secret, formatRrn · isValidBizNo(R-26)
상태: ☑ 완료 2026-11-09 — rrn 프리셋(외국인등록번호 같은 형식), secret(뒷자리 첫 숫자만 · 방금 친 글자 1초 · 보기 단추 aria-pressed), bizNo validate(선택), contracts formatRrn · isValidBizNo(_shared/validate.ts), 커서 기준 편집(edit.ts), Field 오류 자리 내부 통로 useFieldMessage(D-72). 남은 확인: 가림 글자 ●가 Pretendard에서 숫자보다 굵다(• 로 바꾸면 상수 하나)
목표: rrn 프리셋, 뒷자리 가림(secret), contracts 서식 · 검증 함수.
완료 조건: 컴포넌트 작업 공통 DoD, 함수 테스트.

### PR-18 FormSection 접기(R-28)
상태: ☑ 완료 2026-11-09 — collapsible · open · defaultOpen · onOpenChange, 접힌 제목 옆 "입력 N개", 오류가 생기면 펼침, inert, 높이 전환(reduced-motion 없음). fieldset 이름이 비어 있던 것을 aria-labelledby로 고쳤다. 테스트 4, 예시 OptionalCollapsed(D-71)
목표: collapsible · defaultOpen · open/onOpenChange, 안에 오류가 있으면 펼침, reduced-motion.
완료 조건: 컴포넌트 작업 공통 DoD, 키보드 · 오류 시 펼침 테스트.

### PR-19 Toast가 아래 시트 · 고정 ActionBar · 탭바를 가리지 않게(R-29)
상태: ☑ 완료 2026-11-09 — _internal/bottom-inset.ts(차지한 높이 → --tl-toast-offset-bottom), Drawer(아래 · 휴대폰) footer · Sheet footer · AppShell 탭바 · sticky ActionBar가 등록. 데모 발주서 작성에서 1440 · 390 모두 토스트가 동작 줄 · 탭바 위(브라우저 확인), 테스트 4, 예시 AboveBottomActions(D-76)
목표: 열린 아래 시트 · 탭바 · sticky ActionBar 높이만큼 토스트를 올린다(--tl-toast-offset-bottom). 층 순서는 D-63 그대로.
완료 조건: 컴포넌트 작업 공통 DoD, 예시(시트 + 토스트 · 탭바 + 토스트).

### PR-20 Select 선택지 앞 표시 · note(R-30)
상태: ☑ 완료 2026-11-09 — SelectOption leading(dot = SelectMarkTone: 차트 11색 · info · neutral · 결재 5 · icon), note, 닫힌 칸 · MultiSelect · 시트 같은 모양(D-73)
목표: SelectOption leading(dot = 토큰 이름 · icon), note. MultiSelect · 좁은 화면 시트 같은 모양, 닫힌 칸에도 앞 표시.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-21 DateField min · max 밖 입력 안내(R-31)
상태: ☑ 완료 2026-11-09 — 범위 밖 글자는 onChange 없이 invalid + "{min} 이후 날짜를 넣으세요" · "{max}까지 넣을 수 있습니다", outOfRangeText, Field error 우선, 바른 날 · 지움 · 달력 고르기 · 바깥 value 변경에서 지움(D-74). PeriodPicker는 min · max가 없어 해당 없음
목표: 범위 밖 글자 입력은 값을 바꾸지 않고 invalid + 안내 문구(outOfRangeText), Field error가 우선.
완료 조건: 컴포넌트 작업 공통 DoD, 글자 입력 · blur 테스트.

### PR-22 Paper(A4 종이 서식) · 종이 토큰 · 인쇄(R-32)
상태: ◐ 진행 — 구현 완료 2026-11-09, 토큰 값 승인 대기(D-77). 종이 토큰(paper.bg · fg · muted · line · lineStrong · fill · shadow · size a4 · a5 · margin sm · md, 테마와 무관, CSS · TS · native · Figma · Tailwind), Paper(size · orientation · margin · density) · 서식 조각(PaperTitle · Fields · MoneyTable · Text · Signature · SignPair · Seal) · PaperPreview · printPapers · usePrintPapers, 테스트 17, VRT, 세금계산서 발행 블록 미리 보기 · 인쇄. 넘김: paper.fg 순검정 vs neutral.950, paper.fill neutral.100 vs 50, 여백 12 · 18mm 승인
목표: 종이 토큰(값은 가안, 사람 승인), Paper · PaperPreview · 인쇄 도우미, 서식 조각. 테마와 무관한 흰 종이.
완료 조건: 컴포넌트 작업 공통 DoD, 토큰 값 승인 전까지 가안 표시.

CheckboxGroup(R-27)은 PR-08에서 만들었다(서비스 API 그대로 + selectAll true · maxVisible).

### PR-23 LineItemsEditor 후속(R-34)
상태: ☑ 완료 2026-11-09 — Enter 칸 선택자가 tabindex=-1 · aria-hidden · 숨은 요소를 빼고(QuantityInput · CodeSearch · Select 칸), 읽기 칸 column.tone(앞 아이콘 + 숨은 상태 글자), addIcon. 빈 상태는 PR-15에서 이미. 테스트 2(D-79)

### PR-24 접근성 묶음(R-33)
상태: ◐ 진행 — 2026-11-09 Card headingLevel · landmark, Dialog · Drawer · 시트 Tab 순환(keydown) + aria-modal(빠른 Tab에서 새던 것을 브라우저로 재현 · 확인), Checkbox 누르는 자리 24, data-motion="reduce" 토큰 모드(D-78). 남은 것(토큰 값 승인 필요): 글자 크기 모드 data-text-size lg · xl, 고대비 모드, 상태 글자 색 status.*.fg, Radio 누르는 자리 점검

### PR-25 서비스 반영 후속(R-35)
상태: ◐ 진행 — 구현 완료 2026-11-09, 종이 글자 토큰 값 승인 대기(D-80). CodeSearch 넓은 화면 목록이 열려도 바깥 aria-hidden을 걷음(axe aria-hidden-focus 0, Storybook 4개 스토리에서 확인) · 자유 입력 글자 지우기 단추 · 시트 모드 data-filled로 FormSection 세기(D-83). DateField onOutOfRangeChange · setCustomValidity · form.bindDate(D-81). LineItemsEditor 줄 위 정렬(오류 줄에서 입력이 20px 어긋나던 것) · 0줄이면 합계 숨김, CheckboxGroup meta · pending · onChange 두 번째 인자(D-82). Paper paper.type.*(pt, 지금 px와 같은 값) · onOverflowChange · 미리보기 1장 끝 선 · paginateMoneyRows + carryIn · carryOut · printPapers onOpen · onClose(D-80). 빈 값 기호는 '–'(en dash)로 이미 통일
목표: 서비스가 1cd1cb7을 반영하며 남긴 R-35(CodeSearch 3 · DateField 1 · LineItemsEditor 2 · Paper 4 · CheckboxGroup 2).
완료 조건: 컴포넌트 작업 공통 DoD, 종이 글자 토큰은 가안 표시.

### PR-26 완성도 점검 24항목(서비스와 식자재 ERP 비교)
상태: ☑ 완료 2026-11-09 — lint · typecheck(20) · test(react 346 · tokens 215) 통과, 데모 59화면 × 2폭 × 2테마 · 문서 · 미리보기 · 소개 사이트 axe 0, 블록 57 통과, VRT 324장 통과(바뀐 기준 36 + 새 4). 서비스 pnpm check 통과, 344 ~ 1440 가로 넘침 0. 검사 중 잡은 것: 다크 brand 600에서 브랜드색 글자(미리보기 로고 · 문서 사이드바 지금 쪽)가 3:1 아래 → fg.link · fg.inverse로
목표: Patrick 2026-11-09 "직관성 · 트랜지션 · 가독성 보완, 다 수정해줘(토큰 수정해도 된다)". 점검 페이지(Claude 아티팩트 "Trellis 완성도 점검")의 24항목을 한 번에. 한 세션 한 작업 규칙의 예외(사람이 한꺼번에 요청).
산출물: 토큰(bg.nav · border.selected · 움직임 의미 이름 · row.heightTall · fg · 다크 brand · divider, D-84 · D-85 · D-86 · D-89), AppShell scope · user · busy(D-84), SideNav(D-90), DataGrid 행동 칸 · 세로선 · 머리 단위 · 결과 열 · 링크 열 · DataGridLines(D-86), FilterBar grid(D-87), CommandPalette(D-88), PageHeader 행동 lg(D-90), hover 전환 28곳 + stylelint 규칙 2개 · reduce 중복 27곳 삭제 · 화면 진입 · 차트 첫 그리기(D-85), 데모 검사 열 높이 경고(D-90). 서비스 반영: 상단바 법인 · 사용자 · 진행 줄, 할 일 건수, 홈 오른쪽 열, 새로고침 라벨, 검색 · 이동 → CommandPalette, 두 줄 칸 높이, 급여 단위 · 실지급 강조.
완료 조건: `pnpm lint && pnpm typecheck && pnpm test`, 토큰 대비 테스트(nav · selected 쌍 포함), 데모 검사(59화면 × 2폭 × 2테마 axe 0), 블록 검사, `pnpm vrt` 통과.
사람 확인: 토큰 값(사이드바 neutral.100 · 다크 brand 600 · 글자 700/600)은 승인됨. 화면 모양은 점검 페이지의 이후 캡처로 확인

### PR-27 브랜드 짙은 사이드바 · 차분한 HR 결 · 스켈레톤 · HR 컴포넌트 9종
상태: ☑ 완료 2026-11-09 — lint · typecheck(20) · test(react 383 · tokens 238) 통과, VRT 360장(새 36 · 바뀐 30), 데모 62화면 × 2폭 × 2테마 axe 0, 문서 216쪽 × 2테마 axe 0 · 링크 깨짐 0, 미리보기 · 소개 사이트 axe 0, 블록 60 통과. 서비스 pnpm check 통과, 390 · 1024 · 1440 가로 넘침 0
목표: Patrick 2026-11-09 "스켈레톤도 안 되어 있고 사이드바 배경이 어색하다, 브랜드 색에 맞게 대비되게. 국내 HR SaaS 대시보드와 비슷한 결로 전면 수정(토큰 수정 허락), 인사 관리 컴포넌트와 한국형 HR 마스터도". 한 세션 한 작업 규칙의 예외(사람이 한꺼번에 요청).
산출물: 토큰 bg.nav · nav.* · avatar.* · 흰 canvas · sunken · 굵은 제목(D-91 · D-92), AppShell 화면 높이 사이드바 · SideNav nav 토큰 · 테마 생성기 동기화(D-91), PageHeader siblings · Tabs · FilterBar 칩 · Avatar 모양 · 색(D-92), Skeleton 묶음 모양 · 지연(D-93), PersonLabel · ProfileHeader · OrgChart · HrRecord(D-94), TimeClock · WorkHoursMeter · LeaveBalance · TeamSchedule · Payslip(D-95), manifest 압축(D-96), 블록(인사 마스터 · 조직도 · 임금명세서 새로, 직원 · 내 근태 · 팀 근태 갱신). 서비스 반영: 남색 틀 · 로딩 모양 46곳 · 첫 진입 틀 스켈레톤 · 제목 줄 탭(묶음 2~4개) · 직원 이름 칸 · 연차 현황 · 팀 일정표 · 임금명세서.
완료 조건: `pnpm lint && pnpm typecheck && pnpm test`, 토큰 대비 테스트(nav · avatar 쌍), 데모 검사(전 화면 × 2폭 × 2테마 axe 0), 블록 검사, `pnpm vrt` 통과, 서비스 `pnpm check`.
사람 확인: 토큰 값(사이드바 brand.950 · 흰 canvas · 아바타 6색 · 제목 700)은 이번 요청으로 승인됨. 화면 모양은 점검 페이지의 캡처로 확인

## 식자재 ERP 토큰 · 컴포넌트 품질 이식(Patrick 2026-11-10)

식자재 ERP 리뉴얼 디자인 시스템의 토큰 값과 컴포넌트 품질을 Trellis로 옮긴다. 회사마다 메인 색 하나만 넣으면 모든 컴포넌트가 그 색에 맞게 바뀌는 구조로 만든다. 범위: 디자인 토큰 · 테마 엔진 · 컴포넌트. 블록 · 데모 · 네이티브 · Django는 깨지지 않는지만 본다. 사람이 한꺼번에 요청한 작업이라 한 세션 한 작업 규칙의 예외다(PR-26과 같은 방식). 문맥이 모자라 끊기면 다음 세션은 남은 PR부터 잇는다.
사람 승인(Patrick, 2026-11-10): 이 범위에서는 "토큰 값은 에이전트가 제안만" 대신 원본 값과 테마 계산 규칙을 승인, 이 작업의 `pnpm vrt:update`도 승인. 그대로 이기는 것: 텍스트 대비 4.5:1(큰 글자 · UI 경계 3:1), 금융색, 결재 5상태, 상태 어휘 7개, 토큰 밖 값 금지, semantic만 참조, 이름 lock(추가만). 결정: D-97 · D-98 · D-99.

### PR-28 토큰 이식
상태: ☑ 완료 2026-11-10 — 대응표(semantic 69개: (a) 47 · (b) 5 · (c) 17 + primitive · 크기 · 글자 · 접근성 모드), 토큰 테스트 429(대비 라이트 · 다크 · 고대비 2 · 기본 테마 = 엔진 · 이름 lock 82개 추가 0개 삭제), pnpm build 11/11 · lint 22/22 · typecheck 20/20 · test 16/16(react 389 · tokens 429). 확인 질문 4개 전부 추천안(2026-11-10)
목표: 식자재 ERP 원본의 색 · 크기 · 레이아웃 · 글자 · 접근성 모드를 Trellis 토큰으로 옮긴다. 회사 색을 따라가는 토큰과 고정 토큰을 나눈다.
산출물: 대응표 `docs/plan/notes/token-port-2026-11.md`, primitive(blue · graphite · neutral 앵커 · shell · cvd · alpha), semantic(라이트 · 다크 · 고대비 2 · 색각 친화 2), density(xs · xl · 36/40), typography(600 · h4 · micro · mono), space · shadow · size.touch · layout 와이드 · border 3, 글자 크기 112 · 125, `docs/spec/tokens.md` §1 · §2 · §3 · §7, NAMES.lock(추가만).
완료 조건: `pnpm --filter @terracelab/trellis-tokens test`(대비 4모드 · 기본 테마 = 엔진 · 이름 lock), `pnpm build · lint · typecheck · test`.
사람 확인: 대비로 바꾼 쌍 · (c) · 고정 토큰 값 · 경고 기준 — 2026-11-10 확인(전부 추천안).

### PR-29 회사 테마 엔진
상태: ☑ 완료 2026-11-10 — 검증 색 10 × 회색 톤 3 × 버튼 규칙 2 · 극단 20 × 회색 톤 3 · 컬러칩 9에서 대비 못 넘는 쌍 0(4모드 156개 검사), 겹침 경고는 주황 · 파랑 · 초록 · 빨강 · 노랑에서만(기준 ΔEOK 9), 기본 테마 = createTheme('#FE5C2B') 테스트, Chromium 180개 입력 Node와 같음(WebKit · Firefox는 이 Playwright 버전용 미설치), Provider 런타임 · 범위 지정 테스트 5, 가이드 한 · 영, 미리보기 https://claude.ai/artifact/XNitUu75AFRcjgm7PfPJSh
의존: PR-28
목표: 회사 메인 색 하나(+ 회색 톤 · 주 버튼 글자 규칙)로 회사 색 토큰 21개 × 라이트 · 다크 · 고대비 라이트 · 고대비 다크를 계산한다. 기본 테마 = createTheme('#fe5c2b').
산출물: `packages/tokens/theme`(OKLCH 스케일 · 역할별 대비 선택 · 이유 · 겹침 경고 · 범위 지정 CSS), `scripts/gen-default-theme.mjs`(gen:theme), `gen-theme`(4모드 · --button-text), `TrellisProvider theme={{ brand }}` · `scope`, `test/theme.test.ts` · `test/default-theme.test.ts` · react `company-theme.test.tsx`, 브라우저 대조 검사, `docs/guides/theme.md`.
완료 조건: 검증 색 10개 + 테스트 20색 × 회색 톤 3 + 컬러칩 대비 못 넘는 쌍 0, 겹침 경고가 정한 색에서만, 기본 테마 = 엔진 테스트, Node = 브라우저.
사람 확인: 없음(규칙 승인됨)

### PR-30 컴포넌트 품질 맞추기
상태: ☑ 완료 2026-11-10 — 대조표 42항목 전부(새 컴포넌트 6: Delta · AmountBreakdown · ChangeDiff · IssueList · ReasonDialog · MaskedValue, D-100). pnpm build 11/11 · lint 22/22 · typecheck 20/20 · test 16/16(react 521 · tokens 429 · contracts 40), Storybook axe 323스토리 × 라이트 · 다크(+ 대표 14 × 파랑 · 노랑) 760회 위반 0, `pnpm vrt:update` → `pnpm vrt` 440 통과(기존 360 중 335 바뀜, 회사 색 변형 56 · 새 컴포넌트 24 새로), i18n strict 96/96 · 토큰 234/234, `pnpm build:docs`(컴포넌트 96 · 예시 246), 데모 62화면 × 2폭 × 2테마 axe 0(390 가로 넘침 2건을 잡아 고침: 좁은 FilterBar · BulletBar 비율 열), 블록 60 통과, 서비스 하위 모듈 1efac26 + `pnpm check` 통과(서비스는 커밋하지 않음), 테마 Node = Chromium 180입력. 미리보기 https://claude.ai/artifact/XNitUu75AFRcjgm7PfPJSh
의존: PR-28, PR-29
목표: 식자재 ERP 컴포넌트 28모듈 + 업무 조각과 대조해 "식자재 ERP이 낫다"를 전부 고친다. 회사 색을 바꿔도 깨지지 않는지 본다.
산출물: 대조표 `docs/plan/notes/component-parity-2026-11.md`, contract · spec → 구현 · 스토리 · VRT, Storybook 테마 전환 툴바(주황 · 파랑 · 노랑 · 거의 검정), VRT(기본 주황 전체 + 파랑 · 노랑 대표 14).
완료 조건: 컴포넌트 작업 공통 DoD, primitive · 원색 참조 0(린트), Storybook a11y 0, `pnpm vrt:update` → `pnpm vrt`, `pnpm build:docs`, 데모 검사(전 화면 × 2폭 × 2테마 axe 0), `node blocks/scripts/check-blocks.mjs`, 서비스 하위 모듈 `pnpm check`.
사람 확인: 화면 모양은 미리보기 아티팩트로

### PR-31 Figma 변수 · 컴포넌트 갱신
상태: ⛔ 대체 — 2026-11-10 P2-15 · P2-16 · P2-20(Figma 새 파일 셋, G2 전 초안)이 대신한다(D-103). 넘김 세 가지는 이렇게 정했다. (1) 고대비는 Semantic 컬렉션의 모드(HC Light · HC Dark, 86e320c `variables.json`), 색각 친화는 모드로 두지 않았다(Primitives에 `color/cvd/*` 12색만 있다). (2) Company 컬렉션을 둔다(회사 색 프리셋 8모드 × 84변수). (3) 새 컴포넌트 · 크기 xs · xl은 Components 초안 범위(P2-16)
의존: PR-28, PR-29, PR-30
목표: Figma 파일의 변수 · 컴포넌트를 PR-28~30 토큰과 맞춘다.
넘김: Figma 파일(`docs/guides/figma.md`)에 쓰려면 Patrick 계정의 Figma 세션이 필요하다. 결정할 것: (1) 고대비 · 색각 친화를 Semantic 컬렉션의 모드(Light HC · Dark HC · CVD)로 둘지, 별도 컬렉션으로 둘지 — 추천: 모드(코드의 data-* 모드와 같은 구조) (2) 회사 색 토큰 21개를 Figma에서 바꿔 볼 "Brand" 컬렉션(모드 = 컬러칩)을 둘지 — 추천: 둔다(주황 · 파랑 · 노랑 · 거의 검정 4모드, 값은 `createTheme` 결과) (3) 새 컴포넌트 6개 · 크기 xs · xl 변형을 Figma 컴포넌트에 더할 시점 — 추천: G2 승인 뒤 P2-15와 함께. 산출물 `dist/figma/variables.json`은 이미 새 토큰을 담고 있다(Light · Dark).

## 서비스 요청 R-37 ~ R-43(서비스 전수 점검 · 서비스, 2026-11-11)

원문은 서비스 쪽 `docs/TRELLIS_REQUESTS.md` R-37 ~ R-43이다(R-36은 R-37 3번에 합쳤다). 토큰 **값**(색 · 크기)은 제안까지만 하고 Patrick이 승인한다. 결정 번호는 묶음마다 미리 나눴다: 틀 · 내비 D-130~134, 표 · 달력 D-135~139, 면 · 머리 D-140~144, 색 제안 D-145~149.

### PR-32 컴포넌트 전수 점검(R-37)
상태: ◐ 진행
표 · 달력 가지(2026-11-11): 4 DataGrid sticky 'end' · 여러 고정 열 자리 · 가로 넘침 안쪽 그림자(data-overflow-start · end) · 잘린 칸 title(D-136), 5 FilterBar 초기화는 md 그대로(PR-30부터 줄이 md, D-135), 8 MonthCalendar colors · icon · state · 잘린 칩 title(D-137), 9 TeamSchedule 날짜 머리 숨은 글자(D-135). 남은 것: 다크 그림자 단서(shadow 토큰 다크 값 · shadow.edge 제안, 승인 필요)
면 · 머리 가지(2026-11-11): 6 형제 가리킴 밑줄 · Siblings VRT(1280 + 390) · 7 NotificationItem · NotificationList · formatRelativeTime · relativeDayGroup · 10 Drawer 첫 초점 = 제목(data-autofocus 예외) · StatusDot 한 크기 지침(D-141 · D-144). 1 · 2 · 3 · 4 · 5 · 8 · 9는 다른 가지
- 1 · 3번(틀 가지) 구현 끝 2026-11-11(D-132 · D-133): tokens.css 테마마다 color-scheme, `_internal/scrollbar.css`(border.strong thin, 펼친 사이드바 nav.hover → nav.fgMuted · gutter stable), Icon `data-size` + `size.icon.*`(기본 값 VRT 차이 0), IconButton 배지 = caption 글자 + space.4, 바 높이 max(globalBar 48, control md), 휴대폰 탭 최소 56. VRT 524 중 바뀐 것은 DataGrid invoices 다크 4장뿐(행 고르기 네이티브 체크박스가 color-scheme dark로 어두워짐, 의도). 남은 것: Trellis 글자 크기 모드(data-font-scale)가 아이콘 · 컨트롤을 키울지 토큰 값 결정(제안만), 네이티브 Icon은 1.0 뒤
의존: 없음
목표: 서비스 화면 39개 점검에서 나온 컴포넌트 · 토큰 보강 10항목. 6번(PageHeader siblings 구분)은 d95bc37에서 했고 가리킴 밑줄 · Siblings VRT가 남았다.
작업: 1 color-scheme · 스크롤바 문법(틀) · 2 SideNav 가리킴 · 선택 대비(값 제안, PR-33 묶음) · 3 Icon 크기 토큰 · IconButton 개수 배지 · 상단 바 높이(틀) · 4 DataGrid 넘침 그림자 · 오른쪽 고정 · 잘린 칸 툴팁(표) · 5 FilterBar 초기화 sm(표) · 6 siblings 남은 것 · 7 NotificationItem · NotificationList · formatRelativeTime(면) · 8 MonthCalendar 점 여러 개 · 아이콘 · 상태 · 잘린 제목(표) · 9 TeamSchedule 날짜 머리 sr-only(표) · 10 Drawer 첫 초점 · StatusDot 크기 지침(면)
완료 조건: 컴포넌트 작업 공통 DoD + `pnpm lint · typecheck · test · build`. 기본 값에서 바뀌면 안 되는 것(3번)은 VRT 차이 0.
2번 제안 2026-11-11(D-147, 승인 대기): 후보 3개(N1 밝은 중립 선택 면 · N2 회사 색 면 · N3 반전 면)를 데모 실제 틀에 입혀 라이트 · 다크로 비교, 추천 N1 + 초점 링 brand.400 + 넘침 흐림. 측정 표 `notes/color-proposals-2026-11-11.md` §3. SideNav 코드는 고치지 않았다.

### PR-33 범주 식별색 토큰 · CategoryTag(R-38, R-01 · R-06)
상태: ◐ 진행 — 구현 완료 2026-11-11(색 가지), 토큰 값 승인 대기(D-145). `color.category.1~6`(+ subtle) · 새 primitive `color.magenta` · `alpha.magenta.16`, 대비 · 색차 테스트(점 3:1 × 바탕 3, pill 글자 4.5:1, 전체 쌍 정상 ≥ 10 · 색각 3종 ≥ 7), CategoryTag(contract · spec 한 · 영 · react · 스토리 Slots · InTable · CardHead · Matrix variant × slot × size · 테스트 6 · VRT 4 · Storybook axe 0). SideNav group · MonthCalendar color가 같은 슬롯을 받게 하는 것은 대응표(spec)까지 — 두 컴포넌트를 고치는 가지(PR-32 · PR-37)가 합쳐진 뒤
의존: 없음
목표: 상태색과 섞지 않는 범주 식별색 6슬롯과 점 태그. SideNav group · ChartColor · MonthCalendar color 대응표.
완료 조건: 컴포넌트 작업 공통 DoD. 토큰 값은 Patrick 승인 뒤 머지(그 전까지 가지에 둔다).

### PR-34 Avatar · PersonLabel 공석(R-39)
상태: ☑ 완료 2026-11-11 — Avatar · PersonLabel vacant(점선 border.strong + user 아이콘, "담당자 없음", vacantLabel · action, 같은 높이), 테스트 3, VRT Vacant 스토리 2(D-144)
의존: 없음
목표: 담당자 공석을 점선 원 + "담당자 없음" 글자 + 선택 단추로, 사람 있는 줄과 같은 높이로 보인다.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-35 기한 띠(R-40)
상태: ☑ 완료 2026-11-11 — 제안 B 새 DeadlineStrip(D-138): 날짜순 ol · 같은 날 숫자 묶음(띠 아래 목록) · 지남 n · 오늘 중립색 선 + 글자 · 로빙 ← → Home End · 640 미만 세로 목록. 344 · 390 · 720 · 1024 · 1440 가로 넘침 0, Storybook axe 위반 0, 테스트 5, VRT 새 4장. 점 색은 ChartColor(R-38 범주 슬롯은 그 가지가 들어온 뒤)
의존: 없음
목표: 기준일부터 N일의 기한을 가로 날짜 축에 점으로(폰은 세로 목록), 오늘 표시 · 지난 기한 · 같은 날 묶음.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-36 AppShell 옆 칸 폭 · 떠 있는 패널 · AgentReplay(R-41)
상태: ☑ 완료 2026-11-11 — 옆 칸 폭 손잡이(separator · 끌기 · ← → Home End Enter · 두 번 누르기, 320 ~ 720 · 본문 560 이상), 사이드바 접기 단추 · 틀 → SideNav 접힘 문맥 · 저절로 접힘(본문 < 1024) · brandCollapsed, AgentReplay 새 컴포넌트(D-130). 떠 있는 패널(1024 ~ 1279)은 PG-33에 이미 있었다. 시험 shell-r41 26개, Storybook axe 위반 0(AgentReplay · AppShell · SideNav · Icon · IconButton), VRT AgentReplay 새 4장 · 그 밖 기존 그대로, `pnpm lint · typecheck · test · build` · `pnpm build:docs` 통과
의존: PG-33(옆 칸 자리는 있다)
목표: 옆 칸 폭 끌기 · 1024~1279 떠 있는 패널 · 사이드바 접기 단추와 자동 접힘 · brandCollapsed, 화면 조작 재생 층 AgentReplay.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-37 SideNav 묶음 열림 제어(R-42)
상태: ☑ 완료 2026-11-11 — 묶음 open · onSectionOpenChange · revealActive(처음 열림 + activeId 이동 시 드러내기, 다시 그리지 않음) · 접힌 묶음 머리 지금 화면 표시(nav.fgActive 700 + 숨은 글) · data-section-id · 닫힌 동안 aria-controls 없음(D-131). 스토리 ControlledSections · ActiveInCollapsed, 시험 8개, VRT Trade 그대로
의존: 없음
목표: SideNavSection open · SideNav onSectionOpenChange · revealActive · 접힌 묶음 안 지금 위치 표시 · data-section-id.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-38 디자인 품질 점검 7항목(R-43)
상태: ◐ 진행
표 · 달력 가지(2026-11-11): 5 MonthCalendar size sm(칸 space.48, 점 + 건수) · onDayPress(D-137)
면 · 머리 가지(2026-11-11): 1 Card emphasis · tone · 빈 본문(D-140) · 3 형제 휴대폰 한 줄 스크롤 · meta 설명 줄(크기는 제안, D-141) · 4 neutral 배지 · DueBadge 먼 단계 점 없음(D-142) · 6 Banner 좁은 폭 · 7 SectionHeader · platform.md §7.3(D-143). 2 · 5는 다른 가지. 남은 것: strong 무게 · 형제 크기 Patrick 확인
의존: 없음
목표: 1 Card 무게 단계 · 2 링크와 위험색(값 제안) · 3 PageHeader siblings 무게(크기 제안) · 4 neutral 배지 점 · 6 Banner 좁은 폭 · 5 MonthCalendar sm · 7 SectionHeader.
완료 조건: 컴포넌트 작업 공통 DoD. 2 · 3의 토큰 값 · 크기는 제안 표까지만.
2번 반영 2026-11-11(D-146 확정, Patrick 승인): a 표 · 목록 안 링크 = fg.primary 500 + 가리키거나 초점이면 밑줄(Link variant="plain", DataGrid 링크 열 · 칸 안 Link · DescriptionList · Attachment · 블록 3곳), c 오늘 표시 = fg.strong 면 + fg.inverse 글자(MonthCalendar 오늘 원 · 주 머리 · 목록 날 · 지금 선, TeamSchedule 오늘 원 · 열, 그룹웨어 달력 블록). b 제외(지출 파랑과 ΔE 7.8). 토큰 값 변화 없음

### PR-39 1.0.0 공개 정리 — 넘침 점검 · Figma 4차 동기화 · 공개 기록 다시 시작
상태: ☑ 완료 2026-11-13 — 비공개 da54009 → 공개 `terracelab/trellis` `main` ba1e0d6("Trellis 1.0.0", 커밋 1개, 옛 머리 0ab61d8) · `gh-pages` afece45("site: Trellis 1.0.0", 커밋 1개, 옛 머리 51555c7). 작성자는 둘 다 공개용 계정. `https://trellis.terracelab.co.kr/`가 v1.0으로 열리고 manifest는 1.0.0 · 121종 stable이다. 아래 완료 조건의 명령은 모두 이 날 돌려 통과했다. 올리기 전 공개 저장소는 git bundle로 받아 두었다(저장소 밖). Figma Components 다시 게시와 사람 확인 항목은 남아 있다
의존: 없음
목표: 지금 코드로 데모 · Figma 파일 셋 · 소개 사이트를 맞추고, 문서에서 글자가 표 · 상자 밖으로 나가는 곳을 고친 뒤, 버전을 1.0.0으로 올려 공개 저장소와 사이트에 낸다(2026-11-13 Patrick 지시, D-154).
산출물:
- 넘침 고침(react): PermissionMatrix · LineItemsEditor 스크롤 칸 기준 블록, MessageThread 답글 인용, KpiCard 숫자, KanbanBoard 카드 금액 줄, MonthCalendar 7일 시간표 칸 폭 규칙. 블록 `erp/production/work-orders` 실적 칸.
- 문서 사이트: 본문 표(칸 옆 여백 12 · 한글 낱말 단위 줄바꿈 · 첫 열 최소 폭 · 표 안 코드 경로의 "/" 뒤 줄바꿈 · 넘치는 표 끝 그늘), 넘치는 예시는 상자 안 가로 스크롤(`LiveExample`), 모듈 표의 코드, DashboardGrid 예시 폭.
- 소개 사이트: 홈 테마 칸의 앱 창(칸이 좁으면 메뉴를 아이콘만), 테마 화면 입출금 표, 블록 그림 168장 다시 찍기, 1.0 문구.
- 동봉 문서: 컴포넌트 상태를 VRT 스냅샷 폴더 기준으로(121종 `stable`), 변경 이력은 `packages/react/CHANGELOG.md`.
- Figma: 4차 동기화(`docs/figma/README.md`, `docs/figma/audit/sync-4.json`, 캡처 `notes/figma-sync-4/`).
- 버전: 공개 패키지 7개 1.0.0 · 패키지별 `CHANGELOG.md` · `.changeset/changelog.cjs`.
- 공개: `make-public-snapshot.mjs --fresh` · `pnpm public:push --fresh` · `apps/site/scripts/deploy.mjs --fresh`.
- 넘침 점검 스크립트 `apps/site/scripts/overflow.mjs`(`pnpm --filter @terracelab/site check:overflow`). 공개 저장소에 올린 뒤에 넣었다. 다음 공개 때 나간다.
완료 조건:
- 넘침 점검: `pnpm --filter @terracelab/site check:overflow` 통과. 묶음의 문서 · 소개 사이트 287쪽 × 폭 7(1920 · 1440 · 1280 · 1024 · 768 · 600 · 390)과 데모 78화면 × 폭 4에서 넘침 0. 알려진 자리로 따로 세는 것은 소개 사이트 컴포넌트 목록의 줄인 미리보기(일부러 자르고 흐린다)와 AppShell 휴대폰 바 brand(backlog)다. 같은 점검을 고치기 전 빌드(e3e1d00)에 돌리면 알려진 자리 밖에서 페이지 가로 넘침 13곳(컴포넌트 문서 다섯 쪽. PermissionMatrix는 390 폭에서 485px) · 상자 밖 글자 17곳 · 말줄임 없이 잘린 글자 17곳 · 잘린 표 2곳 · 데모의 잘린 숫자 3곳이 나온다.
- 본문 표: 데스크톱 폭(1024 ~ 1920)에서 가로로 넘치는 표가 토큰 표 2개뿐이다(고치기 전 1440에서 4 · 1280에서 10).
- `pnpm lint` · `pnpm typecheck` · `pnpm test` 통과, `pnpm vrt` 558장 차이 0.
- `pnpm --filter @terracelab/site check` · `@terracelab/docs check`(4조각) · `@terracelab/demo check` 통과.
- `node scripts/figma-audit.mjs --check docs/figma/audit/sync-4.json` 통과.
- 공개 저장소 `terracelab/trellis`의 `main` · `gh-pages`가 커밋 하나씩이고 작성자가 공개용 계정이다. `https://trellis.terracelab.co.kr/`가 v1.0으로 열린다.
올린 뒤(공개 1.0.0에는 없다. 다음 공개 때 나간다): 넘침 점검 스크립트(0b0236c), doctor가 `inner-override:` 표시를 보게 한 고침(cb51a50, patch changeset). 고객사 데모 저장소 `trellis-demos`를 이 커밋으로 올렸다(복사한 블록 42개, 회사 3곳 · 53화면 check 문제 0, `ds:doctor` 통과, 로컬 커밋 d5ecf5e). 그쪽에서 찾은 Trellis 쪽 항목은 그 저장소 `docs/trellis-feedback.md` 2026-11-13 줄에 있다. 공개 저장소의 CI · Sites 워크플로는 ba1e0d6에서 통과했다.
사람 확인: Figma Components 라이브러리 다시 게시(새 13 · 바뀜 33), 패키지 `license` 칸(`UNLICENSED`)과 공개 저장소 LICENSE(Apache-2.0) 맞추기, `.publicignore`에 `docs/plan`을 넣을지, 저장소 `terracelab.github.io`의 `trellis/` 폴더와 커밋 기록 정리(옛 주소 `terracelab.github.io/trellis/`는 지금 새 주소로 301이다. 공개 저장소 `trellis`의 Pages가 그 경로를 가져간다).

## 테라스원 보강 요청 초안 R-01 ~ R-10(2026-11-22)

원문은 서비스 쪽 `docs/plan/requests-draft.md`의 표다. 서비스는 막힐 때만 `.trellis/requests.md`로 옮기기로 했지만, Patrick이 "적용 안 된 것들 수정해줘"라고 해 열 줄을 한 번에 받았다. 서비스가 임시로 조립해 둔 화면(R-03 ~ R-06)은 Trellis 샘플 회사로 바꿔 블록으로 옮겼다. 결정은 D-158(모듈) · D-159(DataGrid · FileViewer) · D-160(블록 · 홈 개인 기록). npm에 아직 올리지 않은 1.1.0에 합쳤다(Patrick: "1.1.0에 합쳐서 커밋해줘"). changeset을 따로 쌓지 않고 패키지별 1.1.0 변경 이력에 바로 적었다.

### PR-40 테라스원 모듈 9개(R-01)
상태: ☑ 완료 2026-11-22 — modules.json 44개(그룹웨어 mission · general · agent, ERP expense · subscription · asset · grant · design, ECM contract), 1.1.0 타일 9종을 모듈에 묶음(미배정은 지출결의 하나), 영어 이름, 미리보기 모듈 지도는 업종 35개만(`MOLECULE_LAYOUT.modules`), 데모 사무 프리셋에 임무. 테스트: tokens 433 · icons 53 · ModuleIcon 타일(mission). Figma는 다음 동기화
의존: D-157(타일)
목표: 서비스가 nav.ts에 직접 적던 모듈 9개의 이름 · 아이콘 · 타일을 Trellis에서 받는다.
완료 조건: tokens · icons 테스트, 미리보기 모듈 지도 테스트, 문서 모듈 수.

### PR-41 DataGrid 칸 복사(R-08)
상태: ☑ 완료 2026-11-22 — `column.copyable` · `copyText`, 숫자는 구분 기호 없이, 표마다 라이브 영역 하나, 머리 · 합계 칸 정렬. 예시 CopyValues, 테스트 2, VRT 새 8장(회사 색 변형 포함), spec 한 · 영
의존: 없음
목표: 신고서 값을 국세청 사이트에 옮겨 적을 때 칸 값을 단추 한 번으로 복사한다.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-42 FileViewer 위치 코멘트(R-02)
상태: ☑ 완료 2026-11-22 — `pins` · `activePin` · `onPinPress` · `onPinAdd`, 원본 그림 0~1 자리(`rotatePinPoint` · `unrotatePinPoint`), 위치 코멘트 토글(누르기 · 방향 키 + Enter · Esc). 예시 Pins, 테스트 5, VRT 새 4장, spec 한 · 영
의존: 없음
목표: 시안 검수에서 그림 위 자리에 번호 핀을 찍고 코멘트와 잇는다.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-43 화면 블록 셋: 임무 목록 · 검토함 · 처음 설정(R-03 · R-04 · R-06)
상태: ☑ 완료 2026-11-22 — `groupware/mission/list`(내 임무: 탭 다섯 · 숫자 셋 · 정시 완수 기록 · 표 · 상세 서랍 · 보류 사유 · 기한 변경 · 재배정 요청 · 임무 등록), `erp/accounting/review`(검토함: 미분류 · 증빙 누락 · 이상 지출, 제안 카드 건별 승인 · 반려, 확신 90% 이상 일괄 승인, ↑ ↓ · Enter), `platform/onboarding/setup`(처음 설정: 회사 · 사람 · 자료 · 에이전트 · 확인, 단계마다 나중에, 서류에서 읽은 값 제안). 샘플 `_data/mission.ts` · `review.ts` · `onboarding.ts`. 샘플 회사 사업자등록번호를 검증 숫자가 맞는 값으로 고침(`_platform/mock.ts`)
의존: PR-40(임무 모듈)
목표: 서비스가 임시로 조립한 세 화면을 다른 서비스도 쓰는 블록으로.
완료 조건: check-blocks · blocks typecheck · eslint, 1440 · 390 × 라이트 · 다크 스크린샷, 데모 check.

### PR-44 세무 신고 블록 둘: 원천세 · 법인세(R-05)
상태: ☑ 완료 2026-11-22 — `erp/tax/withholding`(원천세 · 지급명세서: 원천세 신고 · 간이 · 연간 지급명세서 탭, 지급 내역 확인 → 신고서 값 → 제출 → 보관, 10월 귀속 신고 전 · 11월 막힘 둘 · 1~9월 신고 완료, 사람별 금액 MaskedValue), `erp/tax/corporate`(법인세 신고: 결산 확정 → 세무조정 → 신고서 값 → 점검 → 제출, 서식 탭 다섯, 법인지방소득세 카드, 2026 추정 · 2025 신고 완료, 직전 연도 수입금액 70억 이상이면 세무 대리인 카드). 신고서 값 칸은 모두 `copyable`(PR-41). 공유 부품 `withholding/filing.tsx`(ValueGrid · ValueCheckAll · FilingBox). 샘플 `_data/tax-filing.ts`: 10월 귀속 근로소득은 급여 대장 11월 지급분 + 10-31 퇴직자 = PAYROLL_PREV(12명 52,384,000), 법인세는 손익계산서 → 세무조정 → 과세표준 760,110,000 → 산출세액 124,420,900 → 납부할 세액 53,752,900까지 맞아떨어진다. 결산 보고서 미리보기의 누계 법인세차감전이익(743,635,100 → 742,635,100, 행 합계와 맞춤)을 고쳤다. 세율 · 한도 · 공제액(2025 구간 세율 9 · 19 · 21%, 중소기업 기업업무추진비 한도, 통합고용세액공제 청년 1인 1,450만, 외부 조정 기준 70억)은 샘플 값이라 사람 확인이 남는다
의존: PR-41(칸 복사)
목표: TaxFiling 패턴을 부가세 밖으로. 원천세 · 지급명세서, 법인세(결산 → 세무조정 → 서식 값 → 점검 → 제출 안내).
완료 조건: PR-43과 같다. 샘플 세액이 맞아떨어진다.

### PR-45 홈 개인 기록 자리 · 서비스 가이드 둘(R-07 · R-09 · R-10)
상태: ☑ 완료 2026-11-22 — 패턴 가이드 "홈의 개인 기록"(한 · 영, `record` 자리: 첫 줄 아래 12열 카드 · 숫자 셋 + 3개월 달력 · 본인 것만 · 출처 화면이 없으면 뺀다), `home/dashboard/people` 구성원 보기에 자리. 서비스 가이드 "샘플 회사가 둘일 때" · "앱이 둘일 때"(한 · 영), 시작 템플릿 eslint 주석, 스킬 blocks.md 두 줄
의존: PR-43(임무 목록이 기록의 출처)
목표: 연속 일수 같은 개인 기록의 자리를 정하고, 서비스 저장소에 앱이 둘이거나 샘플 회사가 둘일 때의 기준을 문서에 둔다.
완료 조건: 문서 · 블록 검사.

## 테라스원 보강 요청 29줄(2026-11-22 밤)

`node scripts/collect-requests.mjs /Users/kyong/dev/Projects/terracelab/one`가 낸 29줄(모두 "요청")을 backlog에 붙였다. 같은 요청 하나(모바일 홈 "오늘 할 일" 제목 말줄임)는 데모 390 전수조사 줄에 합쳤다. 1.1.0에서 생긴 블록 버그 넷과 TeamSchedule 여백을 먼저 고쳤고(PR-46), 나머지는 backlog에 처음 나온 순서대로 작업 번호를 매겼다(Patrick: "나머지는 backlog 순서대로 정한다"). 토큰 값이 드는 범주 색(PR-49)은 PR-33 승인 뒤다.

### PR-46 1.1.0 블록 버그 넷 · TeamSchedule 여백
상태: ☑ 완료 2026-11-22 — TeamSchedule 칸 기본값 `:where(th, td)`(서비스 하위 모듈 cf602ac를 cherry-pick 5085f83, react patch changeset) · VRT 4장 다시 찍음(8cdfd93). 블록(1286014): ds:add가 블록 사이 TS import를 `.js` 그대로 패키지 경로로(데모 앱에 복사해 tsc · vite build 확인), 검토함 ProposalCard `key`, 원천세 소득별 · 부가세 칸 표 금액 열 md(1280 · 1365에서 표 = 카드 폭), FilingBox `archive` · `archiveLabel` + 문서함 `?folder=`
의존: PR-43 · PR-44
목표: 서비스가 1.1.0 블록을 받으며 막힌 넷과 TeamSchedule 여백.
완료 조건: check-blocks · blocks typecheck · eslint, 데모에서 표 폭 · 카드 단추 · 보관함 이동 확인, TeamSchedule VRT.

### PR-47 컴포넌트 버그 다섯
상태: 대기
의존: 없음
목표: AppShell 휴대폰 사용자 단추 접근성 이름(보이는 이니셜과 이름이 어긋나 axe label-content-name-mismatch), PersonLabel 공석 ↔ 사람 훅 순서, DeadlineStrip 넓은 칸 월 경계 날짜 겹침, ComboChart lower 음수 눈금 오류, AmountBreakdown activeKey의 +/− 줄 hint 다크 대비.
옮김(2026-12-03, D-162): ComboChart lower 음수 눈금 오류는 트랙 H PH-08(ComboChart 자체 SVG 이식)이 재현 시험과 함께 고친다. 이 작업은 나머지 넷이다. PH-08이 2026-12-03에 고쳤다(재현 시험 `charts.test.tsx` "PR-47").
완료 조건: 컴포넌트 작업 공통 DoD. 버그마다 재현 시험 하나.

### PR-48 블록 고침 여섯
상태: 대기
의존: 없음
목표: platform/notifications/center 알림 카드 격자 최소 폭(344에서 넘침), home/dashboard/mobile 할 일 제목 말줄임, erp/hr-payroll/payroll 요약 5단계, groupware/approval/document 결재선 key 중복, platform/jobs/batch 휴대폰 카드 "사용" Switch, erp/treasury/reconcile 일자 열 폭.
완료 조건: check-blocks, 데모 check(344 · 390 포함).

### PR-49 범주 식별색 7~8개
상태: 대기 — PR-33(color.category 6슬롯, D-145) 값 승인 뒤
의존: PR-33
목표: 일정 캘린더 7종을 색으로 가를 수 있게 범주 식별색을 늘린다. 값은 제안까지.
완료 조건: 대비 · 색차 시험(PR-33과 같은 기준), Patrick 승인.

### PR-50 DeadlineStrip 90 · 180일
상태: 대기
의존: 없음(PR-47 월 경계 겹침과 같이 보면 좋다)
목표: days 7~60 제한을 넓혀 세무 현황 90일 · 법인 서류 180일 띠를 그린다. 긴 기간의 날짜 축 표기(주 · 월 눈금).
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-51 근거 표시 셋
상태: 대기
의존: 없음
목표: Citation에 인용문(quote) 칸 또는 근거 문장 컴포넌트, ProposalCard의 ChangeDiff 줄과 칸별 Citation 잇기, 표 칸에 놓는 근거 링크 모양.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-52 props 다섯
상태: 대기
의존: 없음
목표: BulletBar 표 칸 모양(이름 숨김), Dialog lg보다 넓은 크기, ExportButton `onExport`(감사 기록), AppShell 바 단추가 옆 칸 id를 아는 길, LineItemsEditor 칸 아래 정보 글자.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-53 DataGrid 셋
상태: 대기
의존: 없음
목표: 가린 금액 칸(칸 가림 + 가린 동안 합계 줄 막기), 쪽 나눔과 함께 쓰는 전체 합계, 트리 첫 칸의 DataGridLines와 펼침 단추 한 줄.
완료 조건: 컴포넌트 작업 공통 DoD.


## 테라스원 보강 요청 5줄(2026-12-04)

`node scripts/collect-requests.mjs /Users/kyong/dev/Projects/terracelab/one`가 낸 12줄을 backlog에 붙였다(2026-12-06). 2026-11-23의 7줄은 "요청"으로 두었고, Patrick이 넘긴 2026-12-04의 5줄을 아래 작업으로 옮겼다. 버그를 먼저 고치고 나머지는 작은 것부터 한다.

### PR-54 개발 경고 신호
상태: ☑ 완료 2026-12-06 — `_internal/cx.ts`가 `process.env.NODE_ENV`를 그대로 읽고 오류는 잡아 끈다. 데모 개발 서버(Vite 8) 83화면 × 2폭: 고치기 전 경고 0건(재현), 고친 뒤 `crm/quotes/editor`의 ActionBar 순서 경고 1종이 나와 블록을 고쳐 0건. 데모 배포 빌드에서는 `isDev`가 `false`로 접힌다. `import.meta.env`는 쓰지 않았다(Vite 전용이고 CJS · 다른 번들러에서 문법 오류나 경고가 난다. Vite는 개발 서버 · 빌드 모두 `process.env.NODE_ENV`를 바꿔 준다). 시험 5개, react 920개 통과
의존: 없음
목표: `isDev` · `warnDev`가 번들러를 쓰는 브라우저 앱(Vite · webpack)에서 켜지게 한다. 지금은 `typeof process` 때문에 늘 꺼져 WaterfallChart · AmountBreakdown 합계 불일치 같은 경고가 화면에 나가도 보이지 않는다.
작업: `_internal/cx.ts`가 `process.env.NODE_ENV`를 그대로 읽는다(번들러가 그 식을 값으로 바꾼다). 번들러가 없는 페이지는 오류를 잡아 끈다. 켜진 뒤 데모 전 화면을 개발 서버로 돌려 Trellis 블록의 경고를 0으로 맞춘다.
완료 조건: 재현 시험(`dev-warnings-pr54.test.ts`), 데모 개발 서버에서 경고가 켜지고 배포 빌드에서는 꺼지는 것 확인, 데모 전 화면 경고 0, react 테스트 · check-blocks.

### PR-55 ComboChart 아래 차트: 문서 맞춤 · 눈금
상태: ☑ 완료 2026-12-06 — 문서를 구현에 맞췄다(D-165). 밀도 절은 "폭과 상관없이 그린다"(한 · 영). 아래 차트는 `niceTicks(…, { extend: false })`로 범위를 0과 값의 최소 · 최대에 두고 그 안의 눈금만 그린다. −60 ~ +31이 눈금 −50 · 0으로 높이를 다 쓴다. 예시 LowerNegative, 시험 2개(`charts.test.tsx` "PR-55"), 344 · 700 캡처에서 넘침 0. `lower`를 쓰는 블록 둘(home/dashboard/trade · erp/sales/analysis)은 데모 check 통과. 소개 사이트의 블록 그림은 다음 배포 때 다시 찍는다
의존: 없음
목표: 밀도 절 "390에서는 lower를 숨기고 표로 대체"와 구현(폭과 상관없이 그린다) 중 하나로 맞춘다. 아래 차트 눈금이 범위를 크게 넓혀(−60 ~ +31 → −100 ~ 100) 값이 눌리는 것을 고친다.
완료 조건: spec(한 · 영) · 동봉 문서가 구현과 같다. 눈금 재현 시험(`charts.test.tsx`). WithLower 예시 캡처. 컴포넌트 작업 공통 DoD.

### PR-56 Attachment 파일 열기
상태: ☑ 완료 2026-12-06 — `onOpen(file, index)`이 있으면 파일 이름이 단추다(링크와 같은 모양, 누르는 자리는 행 · 칩 높이). `onDownload(file, index)`가 있으면 주소 없이도 다운로드 버튼이 보이고 받기를 시작하지 않고 넘긴다. 요청은 `onOpen`뿐이었지만 요청 글의 이유(열기 · 다운로드 모두 권한 확인 · 감사 기록 뒤)가 같아 `onDownload`를 함께 넣었다. 2026-12-06 Patrick 확인 뒤 그대로 둔다. 메시지 `common.open`, 예시 OpenInViewer(Dialog 안 FileViewer), 시험 2개, 캡처(라이트 · 다크 가리킴 · 390) 넘침 0
의존: 없음
목표: 파일 이름을 눌러 여는 자리(`onOpen`)와 주소 없이 다운로드를 앱에 넘기는 자리(`onDownload`)를 둔다. 권한 확인 · 감사 기록 뒤에 여는 화면이 파일 주소를 목록에 바로 주지 않아도 된다.
완료 조건: 컴포넌트 작업 공통 DoD. 열기 · 다운로드 시험.

### PR-57 FileViewer CSV · 텍스트 보기와 줄 강조
상태: ☑ 완료 2026-12-06 — `kind`에 csv · text를 더했다. 줄 번호가 있는 표로 보이고 `highlightLines`(1부터, CSV 머리줄이 1)의 행을 강조해 처음 강조한 줄에서 연다. 도구 줄의 이전 · 다음 강조 줄 단추로 오간다. 내용은 `text`로 넘기거나 `src`에서 받아 읽는다(UTF-8 · UTF-16 · EUC-KR). `csvHeader`(기본 true). contracts에 `parseCsv` · `detectCsvDelimiter` · `splitTextLines` · `fileViewerLineWindow` · `isNumericCell`. 2,000줄 넘으면 강조한 줄 둘레만 그리고 10MB 넘으면 파일 카드다. 예시 Csv · Text, 시험 contracts 8개 · react 12개(`files.test.ts` · `files-pg44.test.tsx` "PR-57"), 캡처(라이트 · 다크 · 390) 넘침 0, manifest 309KB. 새 VRT 스냅샷 10장(Csv 6 · Text 4, `3b4fa92`)은 2026-12-06 Patrick이 확인 페이지를 보고 완료 · push를 지시해 승인으로 적는다
의존: 없음
목표: `kind` csv(표) · text(글)를 더하고 `highlightLines`로 근거 줄을 강조해 그 줄에서 연다.
완료 조건: 컴포넌트 작업 공통 DoD. CSV 읽기(따옴표 · 구분자 · 줄 번호) 시험, 강조 줄 이동 시험, 새 스토리 VRT.

### PR-58 Composer 그림 붙여넣기 · 끌어다 놓기 · 썸네일
상태: ☑ 완료 2026-12-06 — `attachable`이면 입력 칸에 붙여넣은 그림 · 파일과 Composer 위에 놓은 파일을 붙인다. 표 계산 · 문서 앱에서 복사한 글자(글자 + 그 글자의 그림)는 글자로 넣는다. 붙인 그림은 `space.64` 썸네일 목록("첨부 그림"), 다른 파일은 칩이고 하나씩 뺀다. `accept`는 고른 · 붙여넣은 · 놓은 파일을 모두 거르고(`acceptsFile`, contracts로 옮겨 FileUpload와 같이 쓴다) 받지 않은 이유를 보인다. 요청에 없던 `defaultFiles`(처음 붙여 둘 파일)를 넣었다. 썸네일을 예시 · VRT에 그리려면 처음 상태가 필요했고, 쓰다 만 메시지를 되살릴 때도 쓴다. 예시 Images, 시험 11개(`composer-pr58.test.tsx`) + `acceptsFile` 1개, 실제 브라우저에서 붙여넣기 · 놓기 · 거르기 확인, 캡처(라이트 · 다크 · 390) 넘침 0. 새 VRT 스냅샷 6장(Images, `3b4fa92`)은 2026-12-06 Patrick이 확인 페이지를 보고 완료 · push를 지시해 승인으로 적는다. `defaultFiles`도 그대로 둔다
의존: 없음
목표: 클립보드 그림 붙여넣기와 파일 끌어다 놓기로 첨부하고, 보내기 전에 그림은 썸네일로 보인다.
완료 조건: 컴포넌트 작업 공통 DoD. 붙여넣기 · 놓기 · `accept` 거르기 · 썸네일 삭제 시험.

### PR-59 모듈 타일 48 격자 세트로 교체
상태: ✅ 완료 2026-12-13 — 타일 45장(세트 44 + 지출결의)을 Patrick이 준 48 격자 그림으로 바꾸고 파이프라인 틀을 48로 옮겼다(D-166). 받은 그림에서 바꾼 것은 ₩ 글자 4곳(선 그림)뿐이다. build · typecheck · lint · test 통과(react 946 · contracts 242 · icons 53). VRT 614장 가운데 12장이 바뀌었다(ModuleIcon · NotificationCard · PermissionMatrix, 테마 2 × 밀도 2). 갱신 뒤 614장 통과. 사이트 블록 그림은 6개 블록 14장을 다시 찍었다. Patrick이 확인 페이지를 본 뒤 사이트 · Figma 반영을 지시해 승인으로 적는다. Figma는 5차 동기화(Components 타일 45 · key 유지, Foundations 사본 · 모듈 표 44행), 다시 게시는 사람. 사이트는 gh-pages bcb0b36(소스 965806f, SITE_INDEXABLE=1) 배포. 생성 프롬프트는 `packages/icons/src/module-tiles/prompt.md`. 커밋 1779bb8 · cd7b3bd · dba48b8 · 0c98b24 · 965806f
의존: 없음
목표: 모듈 앱 아이콘 전부를 새 세트로 바꾸고, 정규화 · 검사 · 스프라이트가 새 틀을 받는다.
완료 조건: icons build · test 통과, 전 패키지 build · typecheck · lint · test 통과, 바뀐 VRT 스냅샷과 사이트 블록 그림을 사람이 확인하고 승인.

## 서비스 관리자 보강 요청 15줄(2026-12-13)

Patrick이 서비스 관리자 화면을 만들다 찾은 15줄을 backlog에 붙였고(`e337558`), 같은 날 "보강요청 구현 시작해줘"로 아래 작업으로 옮겼다. AppShell 좁은 폭 사용자 단추의 접근성 이름은 PR-47과 같은 요청이라 그 작업에 묶었고, useBreakpoint는 이미 내보내고 있어 작업이 없다. 버그와 작은 props부터 한다.

### PR-60 지출결의를 그룹웨어 모듈로
상태: ✅ 완료 2026-12-13 — modules.json 45개(그룹웨어 `expense-approval` 지출결의, 전자결재 뒤, 아이콘 coins, badge approval, 영어 Expense approvals). 타일 `expense`를 묶어 모듈 45 · 미배정 0(D-167). 시험 tokens 433 · icons 53 · ModuleIcon 25 · preview 4 통과. VRT 614장 그대로. 데모 프리셋에 넣지 않아 사이트 블록 그림도 그대로다. Figma Foundations 모듈 표 45행, `_tile/expense` 묶음 그룹웨어
의존: PR-59
목표: 미배정이던 지출결의 타일을 그룹웨어 모듈에 묶는다(D-167).
완료 조건: tokens · icons · ModuleIcon 시험, 문서 모듈 수, VRT 바뀜 없음 또는 사람 승인, Figma 모듈 표.

### PR-61 작은 props · 버그 넷
상태: ☑ 완료 2026-12-13 — DueBadge `unit="hour"` · `warnHours`(contracts `dueMinutes`), Stepper `orientation="auto"`(md 미만 세로), DataGrid `autoMinWidth`, DescriptionList 값 칸 Link 밑줄(D-168). pnpm lint · build · typecheck 0, test(react 953 · contracts 245 · tokens 433 · icons 53) 통과, `pnpm build:docs`(컴포넌트 128 · 예시 382 · manifest 310KB), `pnpm vrt` 614 통과(기존 스냅샷 바뀜 0이라 승인할 것 없음). 새 예시 4개(Hours · AutoOrientation · WithLinks · AutoMinWidth)는 VRT 대상이 아니다(컴포넌트마다 대표 스토리 1개, pipeline.md §3). 대신 Storybook axe 5컴포넌트 19스토리 × 라이트 · 다크 위반 0, 800 · 390 캡처에서 가로 넘침 0.
의존: 없음
목표: DescriptionList 값 칸 안 Link가 링크로 보인다(버그). DueBadge `unit="hour"`로 시간 단위 기한(남은 시간 · 넘긴 시간)을 보인다. DataGrid에 표 최소 폭 prop을 둔다. Stepper `orientation="auto"`가 좁은 폭에서 세로로 바뀐다.
완료 조건: 컴포넌트 작업 공통 DoD. 각 항목 시험, 새 예시와 그 VRT, 기존 스냅샷이 바뀌면 사람 승인.

### PR-62 MaskedValue 거부 이유 · 사유 최소 글자 · 표 칸 잠금
상태: ☑ 완료 2026-12-13 — `revealErrorText(error)`(서버 이유 · 요청 번호, 없거나 비면 기본 문구), `reasonMinLength`(ReasonDialog minLength), `variant="compact"`(자물쇠 하나 + Tooltip, 남은 시간 "58초"). 시험 9개(pr62). pnpm lint · build · typecheck 0, test(react 975 · contracts 245 · tokens 433 · icons 53) 통과, `pnpm build:docs`(컴포넌트 128 · 예시 386 · manifest 312KB). VRT: contract에 variant 값이 생겨 대표 스토리가 Resident → Matrix로 바뀌었다(Resident 4장 삭제, Matrix 4장 새로). compact 잠금은 Matrix에 안 나와 InTable을 EXTRA_VRT에 올렸다(4장 새로). 기존 스냅샷 중 바뀐 것은 없다. 새 8장 · 삭제 4장은 2026-12-13 Patrick 승인(커밋 `7978408`). Storybook axe 7스토리 위반 0, 열린 상태(거부 문구 · 잠금 툴팁) × 라이트 · 다크 axe 0.
의존: 없음
목표: `onReveal`이 거부할 때 서버 이유 문구를 보인다. `reasonMinLength`로 사유 최소 글자 수를 ReasonDialog와 맞춘다. 표 칸에서는 잠금을 아이콘 + 툴팁 한 줄로 줄인다.
완료 조건: 컴포넌트 작업 공통 DoD. 거부 문구 · 최소 글자 · 좁은 잠금 시험.

### PR-63 ReasonDialog 입력 자리
상태: ☑ 완료 2026-12-13 — `children`(사유 칸 위 추가 입력) · `fieldsValid`(false면 확인 · Ctrl+Enter 꺼짐). 추가 입력에 손대면 Esc로 닫지 않고, 대화 상자 밖에 뜬 층(펼침 목록)의 Esc는 그 층만 닫는다. 시험 5개(pr63: 사유 · 추가 입력 유효성을 함께 보는 확인, Ctrl+Enter, Esc). pnpm lint · build · typecheck 0, test(react 975 · contracts 245 · tokens 433 · icons 53) 통과, `pnpm build:docs`(컴포넌트 128 · 예시 386 · manifest 312KB). VRT 대표 스토리(Reject, 닫힌 트리거)는 그대로. Storybook axe 4스토리 위반 0, WithFields 연 상태 × 라이트 · 다크 axe 0.
의존: 없음
목표: 사유 칸 위에 다른 입력(기간 일수 · 문의 번호 · 금액)을 넣는 자리를 두어 대화상자 한 번으로 끝낸다.
완료 조건: 컴포넌트 작업 공통 DoD. 확인 단추가 사유와 추가 입력의 유효성을 함께 보는 시험.

### PR-64 AppShell 검색 칸에서 명령 팔레트 열기
상태: ☑ 완료 2026-12-13 — `onSearchOpen`(위 바 검색 칸 모양 단추 "검색 · 이동 ⌘K", 1024 미만은 오른쪽 아이콘 단추, ⌘K · Ctrl+K는 한글 입력 상태도 자판 위치로) · `searchPlaceholder`. 팔레트 열림은 앱이 들고 있다. 시험 8개(pr64: 클릭 · 단축키 · 막는 조합 · 기본 동작 막기 · Esc 뒤 포커스 복귀 · search와 함께 · 좁은 폭 단추 · 없을 때). pnpm lint · build · typecheck 0, test(react 975 · contracts 245 · tokens 433 · icons 53) 통과, `pnpm build:docs`(컴포넌트 128 · 예시 386 · manifest 312KB). VRT: SearchPalette를 EXTRA_VRT(휴대폰 폭 포함)에 올려 10장 새로(회사 색 대표 컴포넌트라 파랑 · 노랑 포함), 2026-12-13 Patrick 승인(커밋 `7978408`). Storybook axe 8스토리 위반 0, 팔레트 연 상태 1280 · 390 × 라이트 · 다크 axe 0 · 가로 넘침 0.
의존: 없음
목표: 위 바 검색 칸을 누르거나 ⌘K · Ctrl+K를 누르면 CommandPalette가 열린다.
완료 조건: 컴포넌트 작업 공통 DoD. 클릭 · 단축키 · 포커스 복귀 시험.

### PR-65 FileViewer 영상 · 워터마크
상태: ☑ 완료 2026-12-13 — 토큰 `color.alpha.white.56` · `color.fg.watermark` · `color.fg.watermarkShadow`(D-169, 값은 Patrick 승인 "만들고 계속 진행해"). FileViewer `kind="video"`(브라우저 재생 도구, `fileViewerKind`가 video/* · mp4 · m4v · webm · mov · ogv) · `poster` · `refreshSrc`(받지 못하면 한 번 새 주소를 받아 다시 열고 보던 시각 · 재생을 되살린다, 새 주소도 실패하면 오류 블록) · `downloadable={false}`면 재생 도구 다운로드 · 오른쪽 클릭 메뉴도 끈다 · `watermark`(그림 · 영상 위 비스듬한 반복 글자, 보이는 그림 · 영상 화면으로 자르고 영상 재생 도구 줄은 비운다, 글자는 CSS 내용이라 페이지 찾기 · 복사 · 대비 검사에 걸리지 않는다, 영상은 전체 화면 · 화면 속 화면 · 다른 기기 보내기를 끄고 그것을 모르는 브라우저에서는 들어가면 바로 나온다). 시험 13개(pr65, 글꼴이 늦게 내려와 마디 폭만 바뀌어도 다시 재기 포함. VRT에서 한 번 흔들려 고쳤다) + 영상 종류 1개(contracts). 실제 브라우저(Chromium)에서 403 주소 → 새 주소, 재생 2.65초에서 실패 → 새 주소로 2.65초부터 이어 재생 확인. pnpm lint · build · typecheck 0, test(react 987 · contracts 246 · tokens 433 · icons 53) 통과, `pnpm build:docs`(컴포넌트 128 · 예시 388 · manifest 314KB). VRT: 기존 스냅샷 바뀜 0, Video · Watermark를 EXTRA_VRT에 올려 8장 새로(2026-12-13 Patrick 승인, 커밋 `74648bb`). Storybook axe(Video · Watermark · Image, 1280 · 390 × 라이트 · 다크, 확대 · 재생 중 포함) 위반 0.
의존: 없음
목표: `kind="video"`(포스터 · 재생 · 탐색, 내려받기 끄기, 만료되는 주소를 다시 받는 콜백)와 그림 위 반복 워터마크.
완료 조건: 컴포넌트 작업 공통 DoD. 주소 만료 뒤 다시 받기 시험.

### PR-66 ProfileHeader 사람이 아닌 대상
상태: ☑ 완료 2026-12-13 — `kind="entity"`(사람 얼굴 대신 둥근 네모 표시: `src` 그림 → `icon` → 이름 첫 글자 `entityMonogram`, 그림이 깨지면 다음 것으로, 색은 이름으로 정하는 `avatarTone`, 표시는 꾸밈이라 aria-hidden) · `description`(부서 · 직책 줄 대신) · `badges`(상태 옆 추가 배지, `tone` 기본 neutral). `kind`를 주지 않으면 사람 머리 그대로. 예시 Entity(가족 앨범) · Vendor(거래처). 시험 7개(pr66). pnpm lint · typecheck 0, test(react 995 · contracts 246 · tokens 433 · icons 53) 통과, `pnpm build:docs`(컴포넌트 128 · 예시 390 · manifest 315KB). VRT: 기존 스냅샷 바뀜 0, Entity를 EXTRA_VRT에 올려 4장 새로(2026-12-13 Patrick 승인, 커밋 `235f7b2`). Storybook axe(Entity · Vendor · 사람, 1280 · 390 × 라이트 · 다크) 위반 0.
의존: 없음
목표: 가족 앨범 · 거래처 같은 대상의 머리(이름 · 상태 배지 · 만든 날 · 요금제)를 ProfileHeader로 그린다.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-67 서버 페이지 목록 묶음
상태: ☑ 완료 2026-12-13 — 설계 메모 확인(D-170) 뒤 구현. contracts `listField`(text · oneOf · manyOf · dateRange) · `readListQuery` · `writeListQuery`(기본값은 주소에서 뺌, 다른 질의는 둠). react `useListState`(조건 초안 · 적용 · 주소 읽고 쓰기, `apply: 'submit'` 기본, 칸마다 `instant`, 검색어 즉시 적용은 300ms 뒤 replace, 조건 바꿈 · 정렬은 push, 쪽 크기 · 넘친 쪽 보정은 replace, 라우터는 `params` · `onParamsChange`로) · `useListQuery`(`fetch(query, { signal })`, 첫 결과 전 loading · 그 뒤 refreshing, 늦은 응답 버림, 같은 조건 다시 받기 실패는 행을 두고 `onError(error, { stale: true })`, 새 조건 실패는 오류 블록과 requestId). DataGrid `refreshing`(머리 아래 진행 막대, aria-busy, 움직임 줄이기면 멈춘 막대). 블록 `screens.go`에 `{ replace }`를 더하고 감사 로그 블록을 훅으로 바꿈(조건이 주소에 남고 뒤로 가기로 돌아감). 안내서 `lists`(한 · 영). 시험 list-query 14 · pr67 17. pnpm lint · typecheck 0, test(react 1012 · contracts 260) 통과, `pnpm build:docs`(컴포넌트 128 · 예시 391 · 안내서 17 · manifest 315KB), check-blocks 81 통과, 데모 `check.mjs --only platform/audit`(1440 · 390 × 라이트 · 다크 axe 0) 통과. VRT: 기존 스냅샷 바뀜 0, DataGrid Refreshing을 EXTRA_VRT에 올려 8장 새로(2026-12-13 Patrick 승인, 커밋 `9d662a9`). Storybook axe(Refreshing 1280 라이트 · 다크, 390 다크 카드, 움직임 줄이기) 위반 0.
의존: 없음
목표: FilterBar · DataGrid · Pagination을 잇는 훅(조건 ↔ 주소 질의, 페이지 · 정렬 상태, 이전 결과 유지)을 둔다. 데이터 가져오기 라이브러리에 묶이지 않는 모양을 먼저 정한다.
완료 조건: D-170의 네 가지(적용 시점 · 훅 두 층 · DataGrid refreshing · 기록 규칙)가 코드 · 시험 · 안내서에 있고, 블록 하나가 그 훅으로 주소 상태를 지킨다.

## 서비스 관리자 보강 요청 40줄(2026-12-14 · 15)

Patrick이 서비스 관리자 화면을 만들다 찾은 41줄을 backlog에 옮겼고(`1795b76`), 같은 날 "ㄱㄱ"로 아래 작업으로 옮겼다. AppShell 좁은 폭 사용자 단추는 PR-47 줄과 같은 요청이다. 목록 부품 · JSON 코드 블록 · DataGrid 행 묶음은 이미 있어 작업이 없다. 버그와 작은 props부터 한다. 언어별 글꼴 스택의 값과 글꼴 파일을 패키지에 넣을지는 사람이 정한다(PR-73). 새 모듈 둘은 타일 그림이 있어야 해서 넘긴다(PR-80).

### PR-68 버그 · 좁은 폭 여섯
상태: ☑ 완료 2026-12-16 — Toast: 펼침 층(Menu · Select · 날짜 · 기간 · 시각 · 코드 찾기 · 표 필터 · Popover의 positioner `[data-open]`)이 열려 있으면 알림 영역 z를 `z.dropdown − 1`(449, 대화 상자보다는 위)로 내린다. 토큰 값은 그대로다. DataGrid 선택 · 열린 · 방금 바뀐 행 안 `fg.tertiary`를 `fg.secondary`로(Drawer · Dialog 선례. 다크에서 회사 색 주황 · 노랑 · 하늘 · 연두 · 보라 기준 4.03 ~ 4.59 → 4.66 ~ 5.30:1). SideNav `footerCollapsed`(접힌 동안 footer 숨김). ChartCard · Card 머리: 제목 칸이 160(`space.64` × 2.5)보다 좁으면 도구 · action을 아래 줄로, 도구 줄 안에서는 줄을 바꾸지 않고 Select가 줄어든다. 같은 일을 하던 home/dashboard franchise · forecast 블록 덮어쓰기를 지웠다. WaterfallChart: 칸을 넘는 caption이 하나라도 있으면 caption 줄을 빼고 툴팁 제목 뒤에 적는다. SegmentedControl: 넘치면 이 줄만 가로로 밀고(넘친 쪽 끝 흐림, Tabs 넘침 훅을 `_internal/overflow-edges`로 옮겨 같이 씀) 고른 칸이 보이게 민다(첫 칸 · 끝 칸은 줄 끝까지). 문서 빌드는 예시의 상대 import를 경로마다 차트 · core로 고른다(ChartCard 예시가 Select를 쓴다). 예시 4(SegmentedControl Narrow · WaterfallChart Narrow · ChartCard NarrowAction · SideNav CollapsedFooter), 시험 pr68 10개 + parseExamples 1개. pnpm lint · typecheck 0, test(react 1023 · contracts 260 · tokens 433 · icons 53) 통과, `pnpm build:docs`(컴포넌트 128 · 예시 395 · manifest 316KB), check-blocks 81 통과, 데모 검사 83화면 × 1440 · 390 × 라이트 · 다크 axe 0 · 외부 요청 0 · 콘솔 오류 0. Chromium 확인: 메뉴 열림 동안 알림 z 500 → 449 → 500, 390에서 도구 줄이 제목 아래 · 가로 넘침 0, Waterfall caption 0 · 툴팁 "인건비 · 44%", 접힌 footer는 얼굴만, 다크 선택 행 tertiary #9a9a9a → #a6a6a6, SegmentedControl 344 폭 scroll 379 · 끝 칸 보임 · 화살표로 첫 칸에 가면 0. Storybook axe(SegmentedControl · SideNav · WaterfallChart · ChartCard · DataGrid · Toast · Menu · Tabs 전 스토리 × 라이트 · 다크) 위반 0. VRT 648장 통과(기존 스냅샷 바뀜 0, 새 예시는 대표 스토리가 아니라 VRT 대상이 아니다). 커밋 `4c75276`
의존: 없음
목표: sticky ActionBar에서 연 Menu를 Toast가 가리지 않는다. 다크 테마 DataGrid 선택 행 위 흐린 글자가 대비 4.5:1을 넘는다. 사이드바가 접히면 SideNav footer 글자가 한 글자씩 줄바꿈되지 않는다. 좁은 폭에서 ChartCard action이 제목 아래로 내려가고, WaterfallChart 막대 아래 caption이 겹치지 않고, SegmentedControl이 화면 밖으로 넘치지 않는다.
완료 조건: 컴포넌트 작업 공통 DoD. 항목마다 재현 시험 또는 390 캡처(라이트 · 다크) 넘침 0 · axe 0. 기존 스냅샷이 바뀌면 사람 승인.

### PR-69 작은 props 여덟
상태: ☑ 완료 2026-12-16 — KpiCard `digits`(number · amount 기본 0, percent 기본 1, 0 ~ 6으로 자름) · `finance`(값 글자를 `finance.income` · `finance.expense`로, 부호가 아니라 뜻으로. 증감 색과 따로). DataGrid 열 `finance`가 `'income'` · `'expense'`도 받는다(0 · 빈 칸은 색 없음, `true`는 이전처럼 부호). `groupBy`는 개발 경고 대신 열이 columns에 없어도 행 값으로 묶게 했다(묶음 이름을 열로 또 보이지 않아도 된다). Checklist `labels`(줄마다 상태 글자 · 진행 요약 막대 이름 · 남은 항목 요약, 없는 상태는 기본 글자). contracts `listField.value({ initial, accept, instant })` · `listField.date()`, 안내서 lists(한 · 영) 표에 더함. PageHeader 경로 · 형제 링크: 앱 안 주소면 TrellisProvider `navigate`(형제는 `onSiblingPress`가 먼저), 새 탭 조합 키 · 가운데 단추 · 바깥 주소는 브라우저에 맡김. AppShellAside `size`('md' 400 · 'lg' 520 = `space.40` × 13): 폭 순서 끄는 중 > `asideWidth` > 손으로 정한 폭 > size > `defaultAsideWidth`, 단계가 다른 옆 칸이 열리면 손으로 정한 폭을 걷고 옆 칸이 사라지면 틀 기본. 예시 4(KpiCard DigitsAndFinance · Checklist Labels · DataGrid GroupedRefunds · AppShell AsideSize), 시험 pr69 11 · list-query 3. pnpm lint · typecheck 0(docs 빌드 경합 한 번 뒤 재실행 통과), test(react 1034 · contracts 263 · tokens 433 · icons 53) 통과, `pnpm build:docs`(컴포넌트 128 · 예시 399 · manifest 318KB), 영어판 상태 새 항목 0, check-blocks 81 통과, 금칙어 0, 데모 검사 83화면 × 1440 · 390 × 라이트 · 다크 axe 0 · 외부 요청 0 · 콘솔 오류 0. Chromium 확인: KpiCard 입금 #c7313a · 환불 · 단가 #1f56e2(다크 #f67270 · #5f91ff), 1.17 · 8.4 자리 그대로. GroupedRefunds 묶음 "결제 운영 · 고객 지원", 환불액 4칸 모두 지출 색, 390 카드 가로 넘침 0. Checklist 끝남 · 진행 중 · 막힘 · 할 일, 요약 "진행 중 1 · 막힘 1 · 할 일 1". AsideSize 520 → 메모 400 → End 720 → 회원 상세 520. Storybook axe(KpiCard · Checklist · DataGrid · PageHeader · AppShell 전 스토리 × 라이트 · 다크) 위반 0. VRT 648장 통과(기존 스냅샷 바뀜 0, 새 예시는 VRT 대상 아님). 커밋 `3c275ca`
의존: 없음
목표: KpiCard `digits`(소수 자리) · 값 금액 의미 색. DataGrid 금액 열 `finance`에 `income` · `expense` 고정 의미. Checklist 상태 글자 바꾸기(`labels`). PageHeader Crumb이 앱 안 주소면 TrellisProvider navigate를 거친다. AppShellAside 처음 폭. `listField.value()`(값 목록 없는 하나 고르기). DataGrid `groupBy` 열이 없을 때 개발 경고와 문서.
완료 조건: 컴포넌트 작업 공통 DoD. 항목마다 시험, 새 예시.

### PR-70 KpiCard 한도 막대 · FunnelChart 진행 중 몫
상태: ⬜ 대기
의존: 없음
목표: KpiCard 안에 "이용 중 n / 상한 m" 막대를 보인다. FunnelChart가 아직 진행 중인 몫(체험 중)을 이탈과 다른 모양으로 보인다.
완료 조건: 컴포넌트 작업 공통 DoD. 표 대체 · 접근성 이름에 두 값이 들어간다.

### PR-71 블록: 오류 화면 · 목록 상세 옆 칸
상태: ⬜ 대기
의존: PR-69(AppShellAside 폭)
목표: platform/errors/*가 서비스 이름 · 브랜드를 플랫폼 값이나 prop으로 받고, forbidden이 필요한 권한 이름 · 설명을 받는다. ListDetail 블록(crm/support/tickets, groupware/board/notices)에 넓은 화면에서 상세를 AppShellAside에 붙이는 변형을 둔다(좁은 화면은 지금처럼 상세 화면).
완료 조건: check-blocks 통과, 데모 검사(1440 · 834 높이 · 390 × 라이트 · 다크) axe 0, 사이트 블록 그림이 바뀌면 다시 찍기.

### PR-72 새 부품 넷: 초 단위 남은 시간 · 읽기 전용 줄 목록 · 켜면 열리는 설정 묶음 · CodeSearch 서버 검색
상태: ⬜ 대기
의존: 없음
목표: 곧 끝나는 주소의 남은 시간을 초 단위로 세고 끝나면 상태가 바뀌는 배지. 카드 안 "이름 · 상태 배지 · 설명 한두 줄" 읽기 전용 목록. Switch로 켜면 아래 입력이 열리는 설정 묶음. CodeSearch `onSearch`(비동기 결과 · 불러오는 중 · 늦은 응답 버림). 이름은 기존 부품을 넓힐지 새로 둘지 작업 시작 때 정하고 결정 기록에 적는다.
완료 조건: 컴포넌트 작업 공통 DoD. 타이머 · 비동기 검색 시험.

### PR-73 다국어 기초: 내용 언어 · 줄바꿈 · 글꼴 · 안내서
상태: ⬜ 대기
의존: 없음
목표: MessageThreadItem · RichText · FileViewer(text) · NotificationItem · DescriptionList 항목에 `lang`. keep-all을 쓰는 여섯 곳(DescriptionList · MaskedValue · Paper · EmptyState · HrRecord · LineItemsEditor)이 `:lang(ja)` · `:lang(zh-Hant)` 안에서 `word-break: normal` · `line-break: strict`로 돈다. 언어별 글꼴 스택 토큰과 `:lang()` 규칙(값과 글꼴 파일 동봉 여부는 사람 결정). `guides/i18n.md`(화면 언어와 내용 언어, 언어 이름 표기, 기준 언어 대체 표시, 국기 그림 쓰지 않기 외).
완료 조건: 컴포넌트 작업 공통 DoD. 일본어 · 번체 중국어 긴 글 VRT, 안내서 한 · 영.

### PR-74 서식 함수: 통화 · 언어 · 나라 · 시간대 · 국제 가림
상태: ⬜ 대기
의존: 없음
목표: `CurrencyCode`에 TWD · VND, 그 밖의 ISO 4217은 Intl 일반 경로, 현지 금액 + 원화 환산 서식. `formatLocaleName` · `formatCountryName` · `formatCurrencyName`. `formatDateTime(value, { timeZone })`, 운영자 시각 + 현지 시각 서식, 시간대 이름, DueBadge · formatRelativeTime 기준 시간대. 나라 번호를 남기는 국제 번호 가림, 나라별 이름 가림 규칙, MaskedInput 나라 번호.
완료 조건: contracts 함수 시험(나라 · 통화 · 시간대마다), 쓰는 컴포넌트 예시, 문서.

### PR-75 언어마다 쓰는 폼 · Tabs 상태 자리
상태: ⬜ 대기
의존: PR-73
목표: 언어 탭과 탭 상태(작성함 · 안 씀 · 기준 언어를 고친 뒤 안 고침), 기준 언어 참고 · 복사, 자소 단위 글자 수와 한도, 탭 안 오류 표시와 ErrorSummary 이동, 칸 `lang` 자동, 언어 하나면 탭 없음, 값은 언어 코드 → 값. Tabs 항목에 상태(점 · 짧은 글자) 자리. Textarea 글자 수를 자소 단위로 센다.
완료 조건: 컴포넌트 작업 공통 DoD. 오류 요약 → 탭 열기 → 포커스 시험.

### PR-76 알림 미리보기
상태: ⬜ 대기
의존: PR-73
목표: 받는 사람 언어로 푸시 · 알림 센터 글을 미리 보인다(제목 · 본문 · 보낸 곳 · lang), 언어 탭, iOS · Android 잠금 화면에서 잘리는 줄 수, 번역이 없는 언어는 기준 언어로 간다는 표시.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-77 문서 비교
상태: ⬜ 대기
의존: PR-73
목표: 두 판을 좌우(좁으면 위아래)로 놓고 제목 · 문단 단위로 줄을 맞춰 더해짐 · 빠짐 · 바뀜을 색과 글자로 보인다. 칸마다 lang, 한쪽에만 있는 조항 건수, 달라진 곳으로 건너뛰기.
완료 조건: 컴포넌트 작업 공통 DoD. 줄 맞춤 계산 시험(contracts).

### PR-78 crontab 입력
상태: ⬜ 대기
의존: 없음
목표: 분 · 시 · 일 · 월 · 요일 다섯 칸, 도움말, 검증, 사람 말 풀이("매주 월요일 9시"), 다음 실행 시각.
완료 조건: 컴포넌트 작업 공통 DoD. 풀이 · 검증 · 다음 실행 계산 시험(contracts).

### PR-79 출시 국가 블록
상태: ⬜ 대기
의존: PR-73 · PR-74
목표: 나라 · 언어를 단계로 여는 목록 블록(여는 순서 Stepper, 시장 카드)과 상세 블록(준비 항목 Checklist, 번역 현황, 가격 · 마진, 문화 묶음, 로그인 · 문자 · 푸시 수단, 법 · 규제 기한, 보관 리전).
완료 조건: check-blocks 통과, 데모 검사 axe 0, 블록 그림.

### PR-80 신고 · 안전, 미디어 처리 모듈
상태: ⛔ 막힘(새 모듈은 묶음과 타일 그림이 있어야 한다)
의존: 없음
목표: modules.json에 신고 · 안전, 미디어 처리 모듈을 더해 NotificationCard `module`에 맞는 아이콘을 준다.
완료 조건: tokens · icons 시험, 타일 그림, 문서 모듈 수, Figma 모듈 표.
넘김: (1) 두 모듈을 만들지, (2) 어느 묶음에 둘지(그룹웨어 · 플랫폼 · 새 묶음), (3) 타일 그림 둘. 추천: 서비스가 쓸 일이 분명하면 둘 다 만들고 타일은 `prompt.md`로 받는다. 그림이 오기 전에는 생성형 폴백(D-36)으로 먼저 더할 수도 있다.

### PR-81 Select 선택지가 바뀔 때 값 지움
상태: ☑ 완료 2026-12-16 — Base UI 1.9.0 SelectPositioner `onMapChange`가 목록이 바뀐 커밋 안에서 직전 값으로 목록을 찾아 reason 'none'으로 null이나 처음 값을 보내던 것을 껍데기에서 버린다(D-171). S.Root의 처음 · 끝 자식(`CommitStart` · `CommitEnd`, `_internal/select-change.ts`)의 layout effect로 커밋 동안을 표시하고 그 사이에 온 reason 'none'만 버린다. 닫힌 단추 typeahead · 자동 완성은 그대로다. options에 없는 value는 Base UI에 null(여러 개는 있는 값만)을 넘겨 날 값 글자 대신 placeholder, 폼에는 빈 값. 비제어형도 같다. MultiSelect도 재현되어(같은 배열 onChange 두 번, 서버 선택지를 다시 불러오면 값을 걸러 냄) 같은 규칙. 네이티브는 Select 구현이 없어 증상 없음(D-101). Base UI: npm 최신 1.9.0, main은 같은 렌더 갈래를 고쳤지만 미출시이고 값이 목록에서 빠지면 여전히 초기화한다. 의존성은 올리지 않았다. spec 한 · 영. 시험 pr81 16개(고치기 전 코드에서 10개 실패, 나머지 6개는 원래 되던 것을 지키는 시험). 처음에 쓴 "키 누름 동안만 켜지는 표시"는 jsdom에서 통과했지만 실제 Chromium에서 typeahead를 막아(캡처 · 버블 리스너 사이 마이크로태스크) 커밋 창 방식으로 바꿨다. pnpm lint · typecheck 0, test(react 1050 · contracts 263 · tokens 433 · icons 53) 통과, `pnpm build:docs`(컴포넌트 128 · 예시 399 · manifest 318KB), check-blocks 81 통과, 금칙어 0, 데모 검사 83화면 × 1440 · 390 × 라이트 · 다크 axe 0 · 외부 요청 0 · 콘솔 오류 0. Chromium 1440 고치기 전 → 뒤(onChange 기록 · 화면 글자): 마우스로 7일 `["2026-12-20", null]` 조건 없음 → `["2026-12-20"]` 7일 안에 끝남. 닫힌 단추 '7' 같음. 처음 7일 → 주소로 연말 → 3일 `["2026-12-16", "2026-12-20"]` 7일 → `["2026-12-16"]` 3일. MultiSelect 붙은 선택지 풀기 `[["new"], ["new"]]` → `[["new"]]`. 담당자 목록에서 지금 값이 빠짐 `[null]` → `[]` 담당자 없음. 선택지가 안 바뀌는 typeahead '3'은 둘 다 `["2027-01-12"]`. Storybook axe(Select · MultiSelect 전 스토리 × 라이트 · 다크) 위반 0. VRT 648장 통과(기존 스냅샷 바뀜 0). 커밋 `267eb91`
의존: 없음
목표: 제어형 Select에서 값과 options가 한 렌더에서 함께 바뀌어도 onChange가 새 값으로 한 번만 온다. options가 바뀌어도 Select · MultiSelect가 value를 스스로 바꾸지 않고, options에 없는 값은 placeholder로 보인다. 닫힌 단추 typeahead는 그대로 고른다.
완료 조건: 컴포넌트 작업 공통 DoD. 재현 · 상관없는 선택지 빠짐 · 지금 값 빠짐 · typeahead 시험(Select · MultiSelect, `test/pr81.test.tsx`), spec 한 · 영, 결정 기록. 데모 검사 · Storybook axe 0, VRT 기존 스냅샷 바뀜 0.

### PR-82 차트 값 바뀜 전환 · 띠 · 도넛 첫 그리기
상태: ☑ 완료 2026-12-16 — `e904105` contracts `charts/geom/tween.ts`(키 맞추기 · 새 키는 0에서 · 없어진 키는 0으로 · 옮기는 중 바뀌면 지금 값에서 · cubic-bezier · `mergeKeys`, 시험 13). `1d2fa43` 차트 10종 `animateChanges`(기본 false, requestAnimationFrame 훅 `_internal/chart/tween.ts`, 시간 · 곡선은 차트 루트의 `--tl-duration-slower` · `--tl-easing-standard`), SegmentedBar · Donut 첫 그리기, Card `refreshing`, spec 한 · 영 · charts README "움직임" · 차트 · 목록 · 움직임 안내 한 · 영, 예시 13, 시험 pr82 19. 축 눈금은 바로 새 값이고 그림은 y 끝을 같이 옮긴다(사람 확인 필요, D-172 (4)). 없어진 막대는 축 차트에서 바로 빠지고 띠 · 도넛 조각만 0으로 줄어든다(사람 확인 필요, D-172 (6)). 검사: lint · typecheck · test(react 1069 · contracts 276) · `pnpm build` · build:docs(예시 412, manifest 322KB) · check-blocks 81 · check:i18n(건드린 컴포넌트 손볼 것 0) · 데모 332회 axe 0 · 콘솔 오류 0 · Storybook axe(차트 10 · Card · ChartCard · BulletBar 53 스토리, 라이트 · 다크) 0 · VRT 648 바뀜 0. Chromium 1440(Playwright clock)에서 기간을 바꾼 뒤 0 · 150 · 300ms: BarList 막대 162 → 61.2 → 48.7px(끝 48.6), SegmentedBar 칸 358 · 119 · 119 → 203 · 16 · 377 → 179 · 0 · 417px(끝 179 · 419), Donut 첫 조각 88.5 → 244.2 → 268.4°(끝 268.5), RadialMeter 호 72 → 258.8 → 287.9°(끝 288). 움직임 줄이기(기기 · Provider)와 prop 끔은 0ms에 끝 값. 큰 눈금 변화(80 → 500)에서 y 끝을 옮기지 않으면 첫 프레임이 162 → 13px로 튄다.
의존: PR-81
목표: 차트 10종(TrendChart · ComboChart · BarList · WaterfallChart · Histogram · FunnelChart · SegmentedBar · Donut · RadialMeter · Sparkline)에 `animateChanges`(기본 false)를 두어, 켜면 기간을 바꿀 때 값이 이전 값에서 새 값으로 `duration.slower` 동안 옮겨 간다. 기본은 지금처럼 움직이지 않는다. 움직임 줄이기면 바로 새 값이다. 축 · 툴팁 · 표 · ariaLabel은 처음부터 새 값이다. SegmentedBar는 왼쪽에서 드러나고 Donut은 12시에서 시계 방향으로 그리는 첫 그리기를 더한다. 다시 받는 동안 이전 데이터를 두는 법을 안내하고 Card에 `refreshing`을 더한다(D-172).
완료 조건: 컴포넌트 작업 공통 DoD. contracts 보간 시험 · React 시험(가짜 시계로 끔 · 켬 · 두 가지 움직임 줄이기 · 옮기는 중 내림 · 툴팁과 표, `test/pr82.test.tsx`), spec 한 · 영, 결정 기록, 안내(차트 · 목록 · 움직임, 한 · 영). `pnpm build` · build:docs · check-blocks · 데모 검사 · 건드린 차트와 Card의 Storybook axe(라이트 · 다크) 0. VRT 기존 스냅샷 바뀜 0(바뀌면 사람 승인). Chromium에서 기간을 바꾼 뒤 0 · 150 · 300ms 막대 높이 · 칸 너비 · 호 각도, 움직임 줄이기면 0ms에 새 값.
넘김: (1) 히트맵 · 코호트 · 트리맵 · 생키 · 지역 타일 · 산점도는 옮기지 않는다(칸 · 띠 배치가 값마다 달라 짝 맞추기를 따로 정해야 한다). (2) BulletBar의 늘 켜진 너비 전환을 animateChanges에 맞추기(spec에 지금 동작을 적었다).

## 단축 링크 콘솔 보강 요청 15줄(2026-12-24)

Patrick이 단축 링크 콘솔(Next.js 16 App Router · Tailwind v4, 아직 Trellis를 들이기 전)에 Trellis를 맞춰 보다 찾은 15줄이다. 줄마다 코드에서 확인했고 이미 있는 기능은 없었다. 들이는 것을 막는 줄(서버 컴포넌트 빌드 실패 · 메뉴를 누르면 문서를 다시 불러옴 · Tailwind 간격이 섞임 · 문서가 틀림)부터 한다. 밝은 사이드바의 색 값(PR-92)과 글꼴 파일을 나눠 싣는 일(PR-93)은 사람이 정한다(둘 다 2026-12-24에 정했다).

### PR-83 Next.js App Router에서 쓰기: `'use client'` · 안내
상태: ☑ 완료 2026-12-24 — React 런타임 값을 가져오거나 JSX를 그리는 모듈 167개(소스 197개 가운데, 예시 제외) 첫 줄에 `'use client'`를 넣었다. tsc가 그대로 dist에 낸다. 진입 파일 넷과 계산 모듈 30개에는 없다. 지시어를 소스에 둔 이유: 빌드 뒤에 붙이면 소스맵이 어긋나고 `@terracelab/source` 조건으로 소스를 읽는 앱에는 닿지 않는다. 재현: Next.js 16.5.3 스크래치 앱의 서버 컴포넌트가 `Badge` · `Button`을 import하면 1.6.0은 `TypeError: (0 , f.createContext) is not a function`으로 `next build` 실패, 고친 뒤 Turbopack · webpack 모두 통과(서버 컴포넌트에서 Badge · Button · Link · PageHeader · Card · KpiCard · `/charts` Sparkline, 클라이언트 파일에서 `/form`). 시험 `test/use-client.test.ts` 5개(필요한 모듈에 있음 · 필요 없는 모듈에 없음 · 진입 파일 · 지시어 모듈의 `export *` 0 · 지시어 없는 모듈이 지시어 모듈의 값을 쓰지 않음). 안내: setup(한 · 영)에 Next.js App Router 절, install(한 · 영) 한 줄, 스킬 `trellis-npm` setup 참고 문서. 서버에서 만든 회사 색 `<style>`이 CSS 파일 링크 뒤에 놓이는 것도 스크래치 앱의 HTML에서 확인했다. `pnpm lint · typecheck · test`(react 1074) `· build` 통과. Vite 8로 빌드하는 저장소 앱(demo · preview · starter-web)은 Trellis 파일에서도 `MODULE_LEVEL_DIRECTIVE` 경고를 낸다(앱마다 166건, Base UI 313건은 전부터 있었다). 동작은 같고 스킬 문서의 기존 안내대로 둔다.
의존: 없음
목표: `@terracelab/trellis-react`를 Next.js App Router의 서버 컴포넌트에서 import해도 빌드가 된다. 빌드 산출물의 React 모듈이 `'use client'`로 시작한다. 설치 안내에 App Router에서 쓰는 법(클라이언트 경계 · Provider를 두는 곳 · `navigate`에 `router.push` 잇기 · CSS import 순서)을 적는다.
완료 조건: Next.js 16 스크래치 앱에서 서버 컴포넌트가 `Badge` · `Button`을 import한 채 `next build` 통과(고치기 전에는 실패). dist의 지시어를 보는 시험. 안내 한 · 영, 스킬 setup 참고 문서. `pnpm lint · typecheck · test · build`.

### PR-84 `href`는 navigate를 거친다: SideNav · AppShell 탭 · Button
상태: ☑ 완료 2026-12-24 — `ca014e5`. `_internal/navigate.ts`에 `linkClick`(훅 없이 쓰는 본체)을 두고 `useLinkClick`이 그것을 부른다. SideNav 항목 `href`: `onNavigate(id)`를 부른 뒤 앱 안 주소면 TrellisProvider `navigate`(새 탭 조합 키 · 가운데 단추 · 바깥 주소 · navigate 없음은 브라우저에 맡김). AppShell `tabs` 항목 `href`: 링크로 그리고 `onTabPress(id)` 뒤 같은 규칙. Button `href` · `external`: 같은 모양의 `<a>`, 바깥 주소는 새 탭 + 이름 끝 "새 창에서 열림", disabled · loading이면 주소를 떼고 `aria-disabled`, 이유가 있으면 포커스가 닿는다. `href`와 `onNavigate` 안 라우터 호출을 함께 쓰던 앱은 두 번 옮기게 되어 spec · 안내 · 변경 세트에 적었다(저장소 안에는 그런 곳이 없다). spec 한 · 영(Button · SideNav · AppShell), 예시 2(Button AsLink · SideNav Links), 안내 setup 한 · 영과 스킬 setup. 시험 `test/pr84.test.tsx` 10개. `pnpm lint · typecheck · test`(react 1084 · contracts 276) `· build`(예시 414) 통과, `check:i18n`에 건드린 컴포넌트 없음. VRT: Button · IconButton · Link · SideNav · AppShell 42장 바뀜 0(다른 작업과 함께 돌린 첫 실행은 30초 시간 초과가 섞여 혼자 다시 돌렸다).
의존: 없음
목표: SideNav 항목의 `href`가 앱 안 주소면 TrellisProvider `navigate`를 거친다(새 탭 조합 키 · 가운데 단추 · 바깥 주소는 브라우저에 맡긴다. Link와 같은 규칙). AppShell `tabs` 항목이 `href`를 받아 링크로 그린다. Button이 `href`를 받아 버튼 모양 링크로 그린다.
완료 조건: 컴포넌트 작업 공통 DoD. 항목마다 시험(navigate 호출 · 조합 키 · 바깥 주소 · disabled), spec 한 · 영, 새 예시. VRT 기존 스냅샷 바뀜 0(바뀌면 사람 승인).

### PR-85 Tailwind 테마 간격이 기본 배수와 섞이지 않게
상태: ☑ 완료 2026-12-24 — 테마가 기본 배수 `--spacing: 1px`를 함께 정의해 숫자 간격이 모두 px다(D-173). 단계에 있는 숫자는 지금처럼 토큰 변수, 없는 숫자는 `calc(1px * n)`. theme.css에서 바뀐 것은 그 한 줄과 주석이다. 같은 내용을 갈래로 나눈 `tailwind/color` · `spacing` · `radius` · `shadow` · `motion` · `type` · `breakpoint`를 내고 `exports`에 `./tailwind/*`를 더했다. 재현과 확인은 Tailwind 4.3.5 `compile()`로 했다: 고치기 전 `p-4` = `var(--tl-space-4)` · `p-3` = `calc(var(--spacing) * 3)`(0.25rem 배수), 고친 뒤 `p-3` = `calc(1px * 3)` · `h-11` = `calc(1px * 11)`, 간격을 뺀 갈래(color · type · radius)만 얹으면 간격은 Tailwind 기본 배수 그대로이고 색 · 글자 · 반경만 토큰. 시험 `test/tailwind.test.ts` 5개(tokens devDependency `tailwindcss` 4.3.5), 산출물 스냅샷 7개 추가 · 1개 갱신. tokens 시험 445. 안내 setup(한 · 영) Tailwind 절, tokens spec §4 표, tokens README. 바뀌는 것: 이 테마를 쓰면서 단계에 없는 숫자를 0.25rem 배수로 쓰던 앱은 값이 px가 된다(변경 세트에 적음).
의존: 없음
목표: `@terracelab/trellis-tokens/tailwind`를 쓰는 앱에서 숫자 간격 클래스가 한 가지 뜻만 갖는다. 이미 Tailwind 기본 간격으로 쓴 앱이 간격을 건드리지 않고 색 · 글자 · 반경만 받을 길을 둔다.
완료 조건: Tailwind v4로 실제 빌드한 CSS에서 `p-3` · `p-4` · `h-10` · `h-11` 값을 보는 시험. 결정 기록. 안내(setup 한 · 영), tokens spec. `pnpm --filter @terracelab/trellis-tokens test`.

### PR-86 동봉 문서의 패키지 · 설치 값
상태: ☑ 완료 2026-12-24 — `scripts/build-docs.mjs`가 `packages/*/package.json` 가운데 `private`가 아닌 `@terracelab/trellis-*`만 적는다(tokens · icons · contracts · react · skill. native · tailwind · eslint-plugin은 npm에 없어 빠진다). `install.status`는 react 패키지를 내면 `registry`, `install.provider`는 `TrellisProvider`. `install.htmlAttributes`는 `HTML_ATTRIBUTES` 상수 하나에서 온다: `data-theme` 2 · `data-density` 3(`touch` 포함) · `data-font-scale` · `data-contrast` · `data-focus` · `data-links` · `data-chart` · `data-motion` · `data-content-width`. `llms.txt` 설치 절의 `<html …>` 줄을 그 값에서 만들고 Tailwind v4 테마 진입점 한 줄을 더했다(4,806B, 한도 6KB). 시험 `test/docs.test.ts` 3개 추가(패키지 목록 = private가 아닌 package.json · llms.txt에 private 패키지 이름 0 · 전부 같은 버전, install 값과 CSS · Tailwind 진입점이 `exports`에 있음, 속성 값마다 CSS 선택자가 있고 TrellisProvider가 그 속성을 건다). manifest 323KB(한도 340KB). 문서 사이트 첫 화면의 "패키지" 숫자는 6에서 5가 된다. `pnpm lint · typecheck · test`(react 1087) `· build` 통과.
의존: PR-85(Tailwind 진입점 이름)
목표: `llms.txt`와 manifest `packages`가 npm에 있는 패키지만 적는다. manifest `install.status`가 배포 상태와 맞고 `htmlAttributes`에 `data-density="touch"`를 비롯해 지금 받는 값이 모두 있다. `install.provider`가 TrellisProvider를 가리킨다.
완료 조건: `pnpm build:docs` 뒤 manifest · llms.txt를 보는 시험(패키지 목록은 `private`가 아닌 package.json에서 만든다). manifest 크기 한도 안.

### PR-87 KpiCard 추이선 자리 · 앱이 가진 SVG 아이콘
상태: ☑ 완료 2026-12-24 — KpiCard `trend`(값 · 증감 오른쪽 아래 Sparkline, 카드 높이 그대로, 좁으면 아래 줄, 휴대폰은 이름과 값 사이 열. loading · error · masked에서는 그리지 않는다. 크기 `KPI_TREND_SIZE`). Icon `svg`, Button `icon` · `iconEnd`, IconButton `icon`이 SVG 요소를 받는다(`IconSource`). KpiCard spec의 스파크라인 금지 문장을 바꿨다(D-174, Patrick이 2026-12-24 확정). 시험 13개(`pr87.test.tsx`), 예시 KpiCard WithTrend · Icon AppSvg · Button AppIcon, spec 한 · 영. `pnpm lint` · `typecheck` · `test`(react 1100) · `build` exit 0, VRT " (KpiCard|Icon|Button|IconButton|Sparkline) " 28 통과(스냅샷 변화 0). 표 대체는 두지 않았다: 추이선은 축 · 값이 없는 모양이라 이름에 첫 값 · 끝 값을 넣고, 값을 하나씩 읽는 추이는 ChartCard `table`로 안내했다
의존: 없음
목표: KpiCard가 값 옆에 추이선(Sparkline)을 그린다. Icon과 Button `icon` · `iconEnd`가 Trellis 아이콘 이름 말고 앱이 가진 SVG도 받는다(로고 · 제품 글리프).
완료 조건: 컴포넌트 작업 공통 DoD. 시험, spec 한 · 영, 새 예시. 추이선은 접근성 이름(첫 값 · 끝 값)이 있다.

### PR-88 CopyButton
상태: ☑ 완료 2026-12-24 — `CopyButton`(contract · spec 한 · 영 · 예시 4 · 스토리 · VRT 4장 새로). 아이콘만(이름 "{label} 복사") · `showLabel`, variant 3 · size 5. 복사하면 2초 동안 체크 + 툴팁 · `role="status"` "복사했습니다", 실패하면 같은 자리에 "복사하지 못했습니다. 값을 직접 선택해 복사하세요" + `onError`. 클립보드 API가 없는 http 화면은 선택 복사로 대신한다(`_internal/clipboard.ts`). DescriptionList · MaskedValue `copyable`이 이 단추를 그린다. 시험 11개(`copy-button-pr88.test.tsx`). `pnpm lint` · `typecheck` · `test`(react 1111) · `build` exit 0, VRT " (CopyButton|DescriptionList|MaskedValue|Tooltip|IconButton|Button|HrRecord|ProfileHeader) " 44 통과(기존 스냅샷 변화 0). Chromium에서 누른 뒤 클립보드 값 · 알림 글자 확인. 새 스냅샷 4장(`CopyButton/matrix-*`)은 Patrick이 승인했다(2026-12-24). Figma 컴포넌트는 만들지 않았다(트랙 G)
의존: 없음
목표: 값을 클립보드에 복사하고 복사했음을 알리는 버튼(아이콘만 · 글자와 함께, 표 칸 크기). 실패하면 알린다. DescriptionList · MaskedValue 안에서 하던 복사가 같은 부품을 쓴다.
완료 조건: 컴포넌트 작업 공통 DoD(spec · contract · 스토리 · VRT).

### PR-89 QrCode
상태: ☑ 완료 2026-12-24 — 인코더 `packages/contracts/src/_shared/qr.ts`(`encodeQr` · `qrPath` · `qrCapacity` · `qrMode` · `qrMarkHole` · `qrPenalty` · `qrSize`. 버전 1~40, 수준 4, 숫자 · 영숫자 · 바이트(UTF-8), 바깥 의존 0). `QrCode`(contract · spec 한 · 영 · 예시 7 · 스토리 · VRT 4장 새로): `size` · `level` · `quietZone` · `foreground` · `background` · `mark`(가운데 표시, 수준 H로), 만들 수 없는 값의 자리. `downloadQrCode`(PNG · SVG) · `serializeQrCode`. 인코더 시험 15개(`contracts/test/qr.test.ts`): 참조 인코더(시험 전용 devDependency `qrcode` 1.5.4)와 버전 1~40 × 수준 4 × 가림 무늬에서 행렬 704개 같음, 숫자 · 영숫자 · 한글 같음, 경계 길이의 버전 같음, 판독기(`jsqr` 1.4.0)로 다시 읽기(가운데 자리를 비운 것 포함), 규격 표의 버전 40 길이(바이트 2953 · 2331 · 1663 · 1273). 컴포넌트 시험 9개(`qr-code-pr89.test.tsx`). Chromium에서 내려받은 PNG(1024) · 화면 그림(라이트 · 다크 · 가운데 표시 · 색 · 수준 4 · 크기 3)을 판독기로 읽어 원래 주소 확인, SVG 파일은 계산된 색으로 굳음. `pnpm lint` · `typecheck`(문서 경합으로 한 번 다시) · `test`(react 1120 · contracts 291) · `build` exit 0, VRT " (QrCode|CopyButton|Icon|Tooltip) " 16 통과. 새 스냅샷 4장(`QrCode/basic-*`)은 Patrick이 승인했다(2026-12-24). 가림 무늬 고르기는 규격 벌점 4종을 따르고 참조 인코더와 맞추지는 않았다(참조 쪽 비율 벌점이 규격과 다르다). Figma 컴포넌트는 만들지 않았다(트랙 G)
의존: 없음
목표: 글자를 QR 코드로 그리는 컴포넌트. 인코딩은 contracts에 자체 구현으로 둔다(바깥 의존 0). 크기 · 오류 복원 수준 · 색(토큰) · 가운데 표시 · 조용한 테두리. SVG · PNG로 내려받는 함수.
완료 조건: 컴포넌트 작업 공통 DoD. 인코더 시험(버전 · 오류 복원 수준별로 알려진 행렬과 같다, 판독기로 다시 읽기).

### PR-90 ColorField
상태: ☑ 완료 2026-12-24 — `ColorField`(contract · spec 한 · 영 · 예시 4 · 스토리 · VRT 4장 새로): 견본(브라우저 색 입력을 겹쳐 색 고르는 창을 연다) · 값 글자 칸(`#RRGGBB` 대문자, 비면 null) · `presets`(미리 정한 색, `role="radiogroup"` · 화살표 · 툴팁). 여섯 자리를 다 치면 바로 값, `#` 없는 값 · 소문자 · 세 자리는 칸을 떠날 때 읽고, 읽을 수 없으면 Field 오류 칸(또는 칸 아래)에 문구. `size` 5 · `disabled` · `readOnly` · `invalid` · `required` · `name` · `label`. contracts `parseHexColor` · `isFullHexColor`(`_shared/color.ts`). 시험: contracts 4(`color.test.ts`) · react 19(`color-field-pr90.test.tsx`). Chromium에서 미리 정한 색 누르기 · 화살표, 탭 순서(견본 → 글자 칸 → 미리 정한 색 한 번), 색 입력에 넣은 값, 세 자리 · 잘못된 값 · 가운데 글자 고치기(커서 그대로), 고른 색이 QrCode에 들어가는 것 확인, 콘솔 경고 0. `pnpm lint` · `typecheck` · `test` · `build` exit 0(컴포넌트 131), VRT " (ColorField|QrCode|Input|Field|TimeField|Tooltip) " 28 통과. 새 스냅샷 4장(`ColorField/matrix-*`)은 Patrick이 승인했다(2026-12-24). 색 고르는 창은 브라우저 것을 쓴다(자체 창은 만들지 않았다). Figma 컴포넌트는 만들지 않았다(트랙 G)
의존: 없음
목표: 색 하나를 고르는 입력(견본 · hex 값 · 미리 정한 색 목록). 폼 필드 규칙을 따른다.
완료 조건: 컴포넌트 작업 공통 DoD.

### PR-91 컴포넌트별 CSS
상태: ☑ 완료 2026-12-24 — `@terracelab/trellis-react/css/<Name>.css` 131개(생성물, `scripts/css-entries.mjs` · `src/css/`에도 쓴다)와 `css/index.json`(컴포넌트별 CSS 목록 · export 이름 → 컴포넌트). 진입점은 안에서 그리는 컴포넌트의 CSS와 공통 CSS 넷을 함께 불러온다(D-175). `styles.css`는 그대로. 시험: react `css-entries.test.ts` 8(생성 결과와 같은지 · 자기 CSS와 공통 CSS · 숨은 의존 · export), skill 52 + doctor가 CSS가 빠진 컴포넌트와 더할 줄을 알린다(JS import 줄 · CSS `@import` 둘 다). 순서: 컴포넌트 CSS가 파일 순서에 기대던 세 곳을 고쳤다(FilterBar · Link · ProfileHeader, KpiCard는 미리). `check:css-entries` 스토리 544 × 순서 2 × 폭 2에서 다른 화면 0, `vrt:css-order`(순서를 뒤집은 빌드) 660장이 모두 보통 순서의 스냅샷과 같다. 한 번에 통과 623장, 다시 시도해 통과 36장, 세 번 다 브라우저가 죽은 Badge 1장은 워커 2개로 따로 돌려 통과했다. 떨어진 시도는 모두 Docker 안 브라우저가 죽거나 시간이 넘은 것이고 화면이 다르다는 결과는 없다. 보통 빌드 VRT ` (FilterBar|ProfileHeader|Link|KpiCard|Select|PageHeader|AppShell|SideNav|TrellisProvider) ` 72장 통과(1장은 다시 시도해 통과). 크기(줄임 · gzip): 전체 427KB · 52.2KB, Button 7KB · 1.7KB, 17종 98KB · 13.7KB. 시험 앱(컴포넌트 11종): Next.js 16은 477KB → 73KB이고 두 쪽의 계산된 스타일 · 캡처가 같다. Vite 8은 73KB(CSS `@import`) · 85KB(JS import 줄). 안내: setup 한 · 영 "쓰는 컴포넌트의 CSS만 싣기", 스킬 참고 문서, react · skill README, spec(components · pipeline §3 · distribution 4.3). `pnpm build` · `lint` · `typecheck` · `test` exit 0
의존: 없음
목표: 앱이 쓰는 컴포넌트의 CSS만 실을 수 있게 컴포넌트별 CSS 진입점을 낸다(그 컴포넌트가 안에서 그리는 다른 컴포넌트의 CSS 포함). `styles.css`는 그대로 둔다.
완료 조건: 진입점마다 필요한 CSS가 빠지지 않았는지 보는 시험(컴포넌트 import 그래프에서 만든다). 안내(setup 한 · 영). 스크래치 앱에서 몇 개만 실은 크기.

### PR-92 밝은 사이드바
상태: ☑ 완료 2026-12-24 — 색 값은 Patrick이 제안대로 확정했다(2026-12-24). 테마 입력 `nav: 'dark' | 'light'`(기본 dark, 결과는 전과 같다). `createTheme` · TrellisProvider `theme={{ nav }}` · `gen-theme --nav light` · theme.css 첫 줄의 고른 값. `'light'`는 사이드바 변수 9개만 바꾼다: 라이트는 흰 면 · 회색 글자 · 회사 색의 옅은 선택 면, 다크는 화면 면과 같은 짙은 회색, 고대비 두 모드 포함(값은 D-176). 시험: tokens `theme.test.ts`에 밝은 사이드바 묶음(기본과 같음 · 9개만 바뀜 · 검증 색 10 · 극단 색 6 대비 · 선택 면 구분 · 포커스 3:1 · 첫 줄 다시 읽기), react `company-theme.test.tsx` 1, skill `theme-nav.test.ts` 3(허용 변수 · 낡음 검사). 기본 사이드바는 108개 조합에서 고치기 전 엔진과 결과 · CSS가 같다. `check:theme` Chromium 360개 입력 Node와 같다. doctor 허용 목록은 그대로다(사이드바 변수 9개는 이미 들어 있다). 안내: theme 한 · 영, TrellisProvider spec 한 · 영, 스킬 두 방식. 넣지 않은 것: 사이드바와 본문 사이 선(토큰 `nav.edge`가 필요하다), apps/site 테마 패널의 고르는 칸
의존: 없음
목표: 테마 엔진과 회사 테마 CSS가 밝은 사이드바를 고를 수 있다(`nav` 입력).
완료 조건: 엔진 시험(대비 검사 포함), doctor 허용 목록, 안내(theme 한 · 영).
사람 확인: 밝은 사이드바의 색 값(바탕 · 글자 · 선택 · 선). 에이전트는 값을 제안만 한다.

### PR-93 글꼴을 unicode-range로 나눠 싣기
상태: ☑ 완료 2026-12-24 — 공식 조각을 tokens 패키지에 그대로 담는 쪽을 Patrick이 골랐고, 아래 두 가지를 더한 지금 구성도 확정했다. `@terracelab/trellis-tokens/fonts-subset.css`: `@font-face` 98개(글꼴 이름 · 굵기 범위 · `font-display`는 `fonts.css`와 같다), 조각은 `fonts/subset/`(3,086KB), 범위 표 `faces.json`은 `scripts/vendor-font-subset.mjs`가 조각의 글자표를 읽어 만든다. `fonts.css`는 그대로다. 처음 고른 안에 더한 것 둘(D-177): (1) 공식 조각 92개에는 통파일 14,336자 가운데 12,029자만 있고 `−`(U+2212) · 악센트 라틴 글자 · 키릴 · 그리스 글자가 빠져 있어, 같은 제작자의 라틴 꾸러미(`pretendard-std` 1.3.9) 조각 6개(198KB)를 함께 담았다. (2) 그래도 남는 1,047자(`⌘` · `↵` · `✓` · 발음 기호 등)는 선언하지 않아 시스템 글꼴로 그린다(`fonts.css`를 앞에 함께 실으면 그 글자가 나올 때만 통파일을 받는다). 완료 조건의 "범위 합이 통파일과 같다"는 공식 조각으로 맞출 수 없어 "맡은 글자 + 남는 글자 = 통파일"로 바꿨다. 시험: tokens `fonts.test.ts` 9개 추가(파일 목록 = 범위 표 = 체크섬 · 맡은 글자에 글리프가 있고 겹치지 않음 · 14,336 = 13,289 + 1,047 · 한글 11,172자와 업무 기호 · 숫자와 `−`가 한 파일 · CSS 규칙 98개와 주소), 산출물 스냅샷 1개 추가, skill doctor 2개 추가(`fonts-subset.css`를 글꼴 줄로 받음 · 둘을 함께 실을 때 순서). 측정(macOS의 Chromium): 데모 앱 화면 83개에서 글 14,605개의 위치와 크기가 통파일 빌드와 모두 같고 화면마다 208~496KB(중앙값 334KB)를 받는다(통파일 2,009KB). Next.js 16 시험 앱 첫 화면 6개 183KB, 바깥 요청 0. 2배 화면에서 문구 4,368줄 가운데 4,353줄이 픽셀까지 같다. 1배 화면에서 20px보다 작은 한글은 획 가장자리의 짙기가 통파일과 다르다(원인은 글리프 이름 표, D-177 (7)). 꾸러미 tarball 2.1MB → 5.3MB. 안내: setup 한 · 영 "글꼴을 나눠 받기", 스킬 참고 문서, tokens · skill README, `fonts/README.md`, spec(tokens §4 · distribution doctor 표), NOTICE 6곳. `pnpm build` · `lint` · `typecheck` · `test` exit 0
의존: 없음
목표: `fonts.css` 말고 unicode-range로 나눈 글꼴 CSS를 고를 수 있다. 글꼴 파일은 패키지에 담는다(바깥 네트워크 의존 0).
완료 조건: 조각이 맡은 글자와 남는 글자를 더하면 통파일과 같다는 시험(처음에는 "나눈 파일의 글자 범위 합이 통파일과 같다"였다. 공식 조각에 없는 글자가 있어 2026-12-24에 바꿨다, D-177). 패키지 크기. 안내.
사람 확인: 글꼴 파일을 패키지에 더 싣는 것과 나누는 방법은 Patrick이 공식 조각을 그대로 담는 쪽으로 정했다(2026-12-24). 라틴 꾸러미의 조각 6개를 함께 담은 것과 남는 1,047자를 시스템 글꼴에 맡긴 것도 확정했다(2026-12-24, tarball은 2.1MB에서 5.3MB가 된다).
