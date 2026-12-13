import type { IconName } from '@terracelab/trellis-icons';
import { defineContract, type ContractBase } from '../_base.js';
import type { EmploymentStatus, EmploymentType, PresenceState } from '../_shared/hr.js';
import type { StatusTone } from '../_shared/vocab.js';

export interface ProfileFact {
  /** 명사 라벨(사번 · 입사일) */
  label: string;
  value: unknown;
}

/** 이름 옆 상태 배지(PR-66). 사람이 아닌 대상의 상태(운영 중 · 이용 정지 · 결제 실패) */
export interface ProfileBadge {
  label: string;
  /** 상태 톤(기본 neutral) */
  tone?: StatusTone;
}

/** 머리가 소개하는 대상: person = 구성원(사진 · 이니셜), entity = 사람이 아닌 대상(가족 앨범 · 거래처, PR-66) */
export const PROFILE_HEADER_KINDS = ['person', 'entity'] as const;
export type ProfileHeaderKind = (typeof PROFILE_HEADER_KINDS)[number];

/** 사람이 아닌 대상의 표지 글자: 이름 첫 글자(영문은 대문자). 성을 빼는 사람 이니셜 규칙을 쓰지 않는다 */
export function entityMonogram(name: string): string {
  const first = [...name.trim()][0] ?? '';
  return first.toLocaleUpperCase();
}

export interface ProfileHeaderProps extends ContractBase {
  /**
   * 대상(PR-66). person(기본) = 구성원, entity = 가족 앨범 · 거래처 같은 사람이 아닌 대상.
   * entity는 사진이 없으면 아이콘(icon) 또는 이름 첫 글자 표지이고, 둘째 줄은 description이다
   */
  kind?: ProfileHeaderKind;
  /** 이름(사람은 성명, 대상은 이름) */
  name: string;
  /** 영문 이름 */
  nameEn?: string;
  /** 한자 이름 */
  nameHanja?: string;
  /** 사진 · 대표 그림 주소 */
  src?: string;
  /** 대상 표지 아이콘(entity, 사진이 없을 때). 없으면 이름 첫 글자 */
  icon?: IconName;
  /**
   * 둘째 줄(PR-66). 대상의 종류 · 규모("가족 앨범 · 구성원 6명").
   * 없으면 사람은 소속 · 직책 · 직위 · 직급으로 만든다
   */
  description?: string;
  /** 이름 옆 상태 배지(PR-66). status(재직 상태) 뒤에 선다 */
  badges?: readonly ProfileBadge[];
  /** 소속(부서 · 팀) */
  department?: string;
  /** 직책(팀장) */
  role?: string;
  /** 직위(책임) */
  position?: string;
  /** 직급(G3). 직위와 같으면 한 번만 */
  grade?: string;
  /** 재직 상태 → Badge(재직 · 휴직 · 퇴사 예정 · 퇴사) */
  status?: EmploymentStatus;
  /** 오늘 근무 상태 → 점 + 글자 */
  presence?: PresenceState;
  /** 사번 */
  employeeNo?: string;
  /** 입사일 YYYY-MM-DD. 있으면 근속도 보인다 */
  hireDate?: string;
  employmentType?: EmploymentType;
  /** 근속을 셀 오늘(YYYY-MM-DD). 기본은 오늘 */
  today?: string;
  /** 요약 줄 뒤에 더 붙일 항목. 대상은 여기에 만든 날 · 요금제를 둔다 */
  facts?: readonly ProfileFact[];
  /** 오른쪽 행동(수정 · 발령 · 증명서 발급) */
  actions?: unknown;
  /** 이름 제목 단계(기본 2. 화면 맨 위면 1) */
  headingLevel?: 1 | 2 | 3;
}

export const ProfileHeaderContract = defineContract<ProfileHeaderProps>({
  name: 'ProfileHeader',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    kind: {
      type: "'person' | 'entity'",
      default: 'person',
      values: PROFILE_HEADER_KINDS,
      description: '대상(구성원 · 사람이 아닌 대상)',
    },
    name: { type: 'string', required: true, description: '이름(사람은 성명)' },
    nameEn: { type: 'string', description: '영문 이름' },
    nameHanja: { type: 'string', description: '한자 이름' },
    src: { type: 'string', description: '사진 · 대표 그림 주소' },
    icon: { type: 'IconName', description: '대상 표지 아이콘(entity, 없으면 이름 첫 글자)' },
    description: {
      type: 'string',
      description: '둘째 줄(없으면 사람은 소속 · 직책 · 직위 · 직급)',
    },
    badges: {
      type: '{ label: string; tone?: StatusTone }[]',
      description: '이름 옆 상태 배지(재직 상태 뒤)',
    },
    department: { type: 'string', description: '소속' },
    role: { type: 'string', description: '직책' },
    position: { type: 'string', description: '직위' },
    grade: { type: 'string', description: '직급(직위와 같으면 생략)' },
    status: {
      type: "'active' | 'leave' | 'leaving' | 'resigned'",
      values: ['active', 'leave', 'leaving', 'resigned'],
      description: '재직 상태(Badge)',
    },
    presence: {
      type: "'working' | 'remote' | 'fieldwork' | 'leave' | 'off'",
      values: ['working', 'remote', 'fieldwork', 'leave', 'off'],
      description: '오늘 근무 상태',
    },
    employeeNo: { type: 'string', description: '사번' },
    hireDate: { type: 'string', description: '입사일(근속 계산)' },
    employmentType: {
      type: "'regular' | 'contract' | 'intern' | 'dispatch' | 'daily' | 'freelance'",
      values: ['regular', 'contract', 'intern', 'dispatch', 'daily', 'freelance'],
      description: '고용 형태',
    },
    today: { type: 'string', description: '근속 기준일(기본 오늘)' },
    facts: { type: '{ label: string; value: ReactNode }[]', description: '더 붙일 요약 항목' },
    actions: { type: 'ReactNode', description: '오른쪽 행동' },
    headingLevel: {
      type: '1 | 2 | 3',
      default: 2,
      values: ['1', '2', '3'],
      description: '이름 제목 단계',
    },
  },
  states: ['default'],
  a11y: { keyboard: [], labelling: 'children' },
  slots: ['actions'],
  platforms: { web: true, native: true },
});
