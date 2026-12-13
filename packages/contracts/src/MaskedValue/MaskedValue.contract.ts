import { defineContract, type ContractBase } from '../_base.js';

export interface MaskedValueProps extends ContractBase {
  /** 가린 글자(formatRrn · maskAccount · maskPhone · maskName · maskAddress의 결과) */
  value: string;
  /** 무엇의 값인지(주민등록번호 · 계좌번호). 단추 · 대화상자 이름에 쓴다 */
  label: string;
  /**
   * 사유를 받아 원문을 돌려준다. 권한 확인 · 열람 기록은 앱이 여기서 한다.
   * 없으면 보기 단추가 없다(가린 글자만)
   */
  onReveal?: (reason: string) => Promise<string>;
  /**
   * onReveal이 거부했을 때 보일 문구(서버가 준 이유 · 요청 번호). 거부된 값을 받는다.
   * 없거나 빈 글자를 돌려주면 "원문을 불러오지 못했습니다"
   */
  revealErrorText?: (error: unknown) => string | undefined;
  /** 사유 최소 글자 수(앞뒤 공백 제외). ReasonDialog minLength로 간다. 기본 1 */
  reasonMinLength?: number;
  /** 원문을 보이는 시간(초). 끝나면 다시 가린다. 기본 60 */
  revealSeconds?: number;
  /** 원문이 보이는 동안 복사 단추 */
  copyable?: boolean;
  /** false면 보기 단추 대신 자물쇠 + lockedReason */
  canReveal?: boolean;
  /** canReveal = false일 때 이유. 기본 "볼 권한이 없습니다" */
  lockedReason?: string;
  /** compact = 표 칸 · 목록 행: 잠김은 자물쇠 아이콘 하나(이유는 툴팁), 남은 시간은 "58초" */
  variant?: 'default' | 'compact';
}

export const MaskedValueContract = defineContract<MaskedValueProps>({
  name: 'MaskedValue',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    value: { type: 'string', required: true, description: '가린 글자' },
    label: { type: 'string', required: true, description: '값 이름(단추 · 대화상자 이름)' },
    onReveal: {
      type: '(reason: string) => Promise<string>',
      description: '사유 → 원문(권한 확인 · 기록은 앱)',
    },
    revealErrorText: {
      type: '(error: unknown) => string | undefined',
      description: '거부 이유 문구(없으면 기본 문구)',
    },
    reasonMinLength: { type: 'number', default: 1, description: '사유 최소 글자 수' },
    revealSeconds: { type: 'number', default: 60, description: '원문을 보이는 시간(초)' },
    copyable: { type: 'boolean', default: false, description: '원문 복사 단추' },
    canReveal: { type: 'boolean', default: true, description: 'false면 자물쇠 + 이유' },
    lockedReason: { type: 'string', description: '볼 수 없는 이유' },
    variant: {
      type: "'default' | 'compact'",
      default: 'default',
      values: ['default', 'compact'],
      description: 'compact = 표 칸(자물쇠 아이콘 + 툴팁)',
    },
  },
  states: ['default', 'focus', 'disabled'],
  a11y: { keyboard: ['Tab', 'Enter', 'Space'], labelling: 'label-prop' },
  platforms: { web: true, native: true },
});
