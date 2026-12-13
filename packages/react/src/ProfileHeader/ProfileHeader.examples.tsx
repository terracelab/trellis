import { formatDate } from '@terracelab/trellis-contracts';
import { Button } from '../Button/Button.js';
import { ProfileHeader } from './ProfileHeader.js';

/** 구성원 상세 — 이름 · 재직 상태 · 오늘 근무, 소속 줄, 사번 · 입사일 · 근속 · 고용 형태 */
export function Member() {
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

/** 휴직 중 계약직 — 상태는 Badge 하나, 더 붙일 요약은 facts */
export function OnLeave() {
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

/** 사람이 아닌 대상 — 가족 앨범의 머리. 표지는 아이콘, 둘째 줄은 description, 상태는 badges, 만든 날 · 요금제는 facts */
export function Entity() {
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

/** 거래처 — 아이콘이 없으면 이름 첫 글자가 표지다. 거래가 멈춘 곳은 상태 배지로 알린다 */
export function Vendor() {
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
