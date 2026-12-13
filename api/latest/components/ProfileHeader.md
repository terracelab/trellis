# ProfileHeader

> `@terracelab/trellis-react` · CSS `.tl-profile-header` · 안정 · 웹 · 네이티브(같은 props)

```ts
import { ProfileHeader } from '@terracelab/trellis-react';
```

## 용도

구성원 상세 화면 · 서랍 맨 위에서 한 사람을 소개할 때 쓴다. 큰 아바타 · 굵은 이름 · 재직 상태 · 소속 줄 · 사번 · 입사일 · 근속 · 고용 형태 요약과 오른쪽 행동(정보 수정 · 발령 · 증명서 발급)을 한 줄에 둔다. 가족 앨범 · 거래처 · 매장처럼 사람이 아닌 대상의 상세 머리도 `kind="entity"`로 같은 모양을 쓴다(PR-66). 목록 칸은 PersonLabel, 화면 제목과 위치는 PageHeader.

## 해부(Anatomy)

avatar(64, 휴대폰 48. entity는 같은 둥근 사각형 · 이름 색의 표지: 대표 그림 → 아이콘(`size.avatar-32`, 휴대폰 `size.icon-24`) → 이름 첫 글자) · name(제목 `type.h1` 700) · alt(한자 · 영문 `fg.tertiary`) · status(Badge sm) · badges(Badge sm, 상태 톤) · presence(StatusDot sm) · meta(둘째 줄 `fg.secondary`: description, 없으면 소속 · 직책 · 직위 · 직급) · facts(`<dl>` 라벨 회색 · 값 500, 항목 사이 세로 구분선. 좁아서 줄이 바뀌면 줄 첫 항목은 구분선 없이 왼쪽 끝에서 시작한다) · actions.

## Props

| 이름 | 타입 | 기본값 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| `kind` | `'person' \| 'entity'` | `"person"` |  | 대상(구성원 · 사람이 아닌 대상) |
| `name` | `string` |  | 필수 | 이름(사람은 성명) |
| `nameEn` | `string` |  |  | 영문 이름 |
| `nameHanja` | `string` |  |  | 한자 이름 |
| `src` | `string` |  |  | 사진 · 대표 그림 주소 |
| `icon` | `IconName` |  |  | 대상 표지 아이콘(entity, 없으면 이름 첫 글자) |
| `description` | `string` |  |  | 둘째 줄(없으면 사람은 소속 · 직책 · 직위 · 직급) |
| `badges` | `{ label: string; tone?: StatusTone }[]` |  |  | 이름 옆 상태 배지(재직 상태 뒤) |
| `department` | `string` |  |  | 소속 |
| `role` | `string` |  |  | 직책 |
| `position` | `string` |  |  | 직위 |
| `grade` | `string` |  |  | 직급(직위와 같으면 생략) |
| `status` | `'active' \| 'leave' \| 'leaving' \| 'resigned'` |  |  | 재직 상태(Badge) |
| `presence` | `'working' \| 'remote' \| 'fieldwork' \| 'leave' \| 'off'` |  |  | 오늘 근무 상태 |
| `employeeNo` | `string` |  |  | 사번 |
| `hireDate` | `string` |  |  | 입사일(근속 계산) |
| `employmentType` | `'regular' \| 'contract' \| 'intern' \| 'dispatch' \| 'daily' \| 'freelance'` |  |  | 고용 형태 |
| `today` | `string` |  |  | 근속 기준일(기본 오늘) |
| `facts` | `{ label: string; value: ReactNode }[]` |  |  | 더 붙일 요약 항목 |
| `actions` | `ReactNode` |  |  | 오른쪽 행동 |
| `headingLevel` | `1 \| 2 \| 3` | `2` |  | 이름 제목 단계 |

## Variants

kind person(기본) · entity(사람이 아닌 대상, PR-66). status 재직 · 휴직 · 퇴사 예정 · 퇴사(Badge 톤 `EMPLOYMENT_STATUS_TONES`). facts로 항목을 더 붙인다(복직 예정일 · 계약 종료일, 대상이면 만든 날 · 요금제 · 결제 조건).

## States

지원 상태: `default`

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

## 예시

### 구성원 상세

이름 · 재직 상태 · 오늘 근무, 소속 줄, 사번 · 입사일 · 근속 · 고용 형태

```tsx
import { Button, ProfileHeader } from '@terracelab/trellis-react';

function Member() {
  return (
    <ProfileHeader
      name="한서연"
      nameEn="Seoyeon Han"
      department="인사팀"
      role="파트장"
      position="매니저"
      grade="G4"
      status="active"
      presence="working"
      employeeNo="E-0012"
      hireDate="2022-03-02"
      employmentType="regular"
      today="2026-11-06"
      actions={
        <>
          <Button icon="pencil">정보 수정</Button>
          <Button variant="primary" icon="file-text">
            증명서 발급
          </Button>
        </>
      }
    />
  );
}
```

### 휴직 중 계약직

상태는 Badge 하나, 더 붙일 요약은 facts

```tsx
import { ProfileHeader } from '@terracelab/trellis-react';

function OnLeave() {
  return (
    <ProfileHeader
      name="오하늘"
      nameHanja="吳하늘"
      department="플랫폼팀"
      position="선임"
      status="leave"
      employeeNo="E-0047"
      hireDate="2024-01-08"
      employmentType="contract"
      today="2026-11-06"
      facts={[{ label: '복직 예정일', value: '2027-02-01' }]}
    />
  );
}
```

### 사람이 아닌 대상

가족 앨범의 머리. 표지는 아이콘, 둘째 줄은 description, 상태는 badges, 만든 날 · 요금제는 facts

```tsx
import { formatDate } from '@terracelab/trellis-contracts';
import { Button, ProfileHeader } from '@terracelab/trellis-react';

function Entity() {
  return (
    <ProfileHeader
      kind="entity"
      name="한씨네 가족"
      icon="image"
      description="가족 앨범 · 구성원 6명 · 사진 1,284장"
      badges={[{ label: '이용 중', tone: 'success' }]}
      facts={[
        { label: '만든 날', value: formatDate('2025-04-02') },
        { label: '요금제', value: '가족 플러스' },
        { label: '다음 결제일', value: formatDate('2027-01-02') },
      ]}
      actions={
        <>
          <Button icon="users">구성원 보기</Button>
          <Button variant="danger" icon="ban">
            이용 정지
          </Button>
        </>
      }
    />
  );
}
```

### 거래처

아이콘이 없으면 이름 첫 글자가 표지다. 거래가 멈춘 곳은 상태 배지로 알린다

```tsx
import { formatDate } from '@terracelab/trellis-contracts';
import { ProfileHeader } from '@terracelab/trellis-react';

function Vendor() {
  return (
    <ProfileHeader
      kind="entity"
      name="청과마을 주식회사"
      description="식자재 거래처 · 서울 성동구"
      badges={[{ label: '거래 보류', tone: 'warning' }]}
      facts={[
        { label: '사업자등록번호', value: '214-86-12345' },
        { label: '거래 시작', value: formatDate('2024-01-08') },
        { label: '결제 조건', value: '월말 마감 · 익월 10일' },
      ]}
    />
  );
}
```
