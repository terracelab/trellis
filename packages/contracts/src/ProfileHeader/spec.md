# ProfileHeader
## 용도
구성원 상세 화면 · 서랍 맨 위에서 한 사람을 소개할 때 쓴다. 큰 아바타 · 굵은 이름 · 재직 상태 · 소속 줄 · 사번 · 입사일 · 근속 · 고용 형태 요약과 오른쪽 행동(정보 수정 · 발령 · 증명서 발급)을 한 줄에 둔다. 가족 앨범 · 거래처 · 매장처럼 사람이 아닌 대상의 상세 머리도 `kind="entity"`로 같은 모양을 쓴다(PR-66). 목록 칸은 PersonLabel, 화면 제목과 위치는 PageHeader.
## 해부(Anatomy)
avatar(64, 휴대폰 48. entity는 같은 둥근 사각형 · 이름 색의 표지: 대표 그림 → 아이콘(`size.avatar-32`, 휴대폰 `size.icon-24`) → 이름 첫 글자) · name(제목 `type.h1` 700) · alt(한자 · 영문 `fg.tertiary`) · status(Badge sm) · badges(Badge sm, 상태 톤) · presence(StatusDot sm) · meta(둘째 줄 `fg.secondary`: description, 없으면 소속 · 직책 · 직위 · 직급) · facts(`<dl>` 라벨 회색 · 값 500, 항목 사이 세로 구분선. 좁아서 줄이 바뀌면 줄 첫 항목은 구분선 없이 왼쪽 끝에서 시작한다) · actions.
## Props
contract 표.
## Variants
kind person(기본) · entity(사람이 아닌 대상, PR-66). status 재직 · 휴직 · 퇴사 예정 · 퇴사(Badge 톤 `EMPLOYMENT_STATUS_TONES`). facts로 항목을 더 붙인다(복직 예정일 · 계약 종료일, 대상이면 만든 날 · 요금제 · 결제 조건).
## States
default.
## 동작
근속은 hireDate부터 today(기본 오늘)까지 만 년 · 개월(`serviceLength`): 3년 11개월 · 3년 · 5개월. 직급이 직위와 같으면 한 번만 보인다. `description`이 있으면 둘째 줄은 그것이다(사람도 같다). `badges`는 이름 옆, `status` 뒤에 차례로 선다. 톤이 없으면 neutral. 휴대폰(640 미만)은 행동이 아래 줄로 내려간다.

사람이 아닌 대상(`kind="entity"`, PR-66): 표지는 `src`(대표 그림) → `icon` → 이름 첫 글자(`entityMonogram`, 영문은 대문자) 순이다. 사람 이니셜 규칙(성을 뺀 두 글자)을 쓰지 않는다. 그림을 불러오지 못하면 아이콘 · 첫 글자로 돌아간다. 바탕 · 글자 색은 아바타와 같이 이름으로 고른다(`avatarTone`). 사람 전용 props(사번 · 입사일 · 고용 형태 · 근무 상태 · 재직 상태)는 쓰지 않는다. 만든 날 · 요금제 같은 요약은 `facts`, 상태는 `badges`다.
## 접근성
이름은 제목(headingLevel, 기본 h2. 화면 맨 위면 1). 아바타 · 대상 표지는 꾸밈(이름이 바로 옆에 있다). 요약은 `<dl>` 라벨 · 값 짝.
## 밀도
아바타와 본문 사이 `space.20`, 요약 줄 위 `space.12`. 밀도와 관계없이 같은 크기.
## 플랫폼 차이
네이티브는 행동을 아래 줄에 둔다.
## 금지 사항
상태마다 색 배너 · 이름 왼쪽 색 띠 · 요약 숫자를 알약으로 감싸기(D-56 · D-57) → 리뷰.
## 스토리
Member · OnLeave · Entity(가족 앨범, 아이콘 표지) · Vendor(거래처, 첫 글자 표지).
## 참고
PersonLabel, HrRecord, Badge, PageHeader. PR-66(서비스 관리자 가족 앨범 상세).
