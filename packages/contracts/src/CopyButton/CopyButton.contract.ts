import { defineContract, SIZES, type ContractBase, type Size } from '../_base.js';

export interface CopyButtonProps extends ContractBase {
  /** 복사할 글자. 보이는 값과 달라도 된다(서식을 뗀 번호 · 전체 주소) */
  value: string;
  /** 무엇을 복사하는지(단축 링크 · 계좌번호). 이름과 툴팁이 "{label} 복사"가 된다 */
  label: string;
  /** 아이콘 옆에 "{label} 복사" 글자를 보인다. 기본은 아이콘만 */
  showLabel?: boolean;
  variant?: 'ghost' | 'secondary' | 'primary';
  size?: Size;
  disabled?: boolean;
  /** 복사한 뒤 */
  onCopy?: (value: string) => void;
  /** 복사하지 못했을 때(권한 없음 · 클립보드를 쓸 수 없는 환경). 단추는 이것과 상관없이 실패를 알린다 */
  onError?: (error: unknown) => void;
}

/** 복사 결과(복사했습니다 · 복사하지 못했습니다)를 보이는 시간(ms). 웹 · 네이티브가 같은 값을 쓴다 */
export const COPY_FEEDBACK_MS = 2000;

export const CopyButtonContract = defineContract<CopyButtonProps>({
  name: 'CopyButton',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    value: { type: 'string', required: true, description: '복사할 글자' },
    label: {
      type: 'string',
      required: true,
      description: '무엇을 복사하는지. 이름 · 툴팁이 "{label} 복사"',
    },
    showLabel: {
      type: 'boolean',
      default: false,
      description: '아이콘 옆에 "{label} 복사" 글자를 보인다',
    },
    variant: {
      type: "'ghost' | 'secondary' | 'primary'",
      default: 'ghost',
      values: ['ghost', 'secondary', 'primary'],
      description: '역할',
    },
    size: {
      type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
      default: 'md',
      values: SIZES,
      description: '크기(Button · IconButton과 같다)',
    },
    disabled: { type: 'boolean', default: false, description: '비활성' },
    onCopy: { type: '(value: string) => void', description: '복사한 뒤' },
    onError: { type: '(error: unknown) => void', description: '복사하지 못했을 때' },
  },
  states: ['default', 'hover', 'active', 'focus', 'disabled'],
  a11y: { role: 'button', keyboard: ['Enter', 'Space'], labelling: 'label-prop' },
  platforms: { web: true, native: true },
});
