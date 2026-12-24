import { defineContract, SIZES, type ContractBase, type Size } from '../_base.js';
import type { IconSource } from '../Icon/Icon.contract.js';

export interface ButtonProps extends ContractBase {
  /** primary = 화면의 주 동작 하나, secondary = 기본, ghost = 표 · 툴바 안, danger = 되돌릴 수 없는 동작 */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: Size;
  /** 앞 아이콘. Trellis 아이콘 이름 또는 앱이 가진 SVG 요소(로고 · 제품 글리프, PR-87) */
  icon?: IconSource;
  /** 뒤 아이콘(드롭다운 · 다음 단계). 이름 또는 앱이 가진 SVG 요소 */
  iconEnd?: IconSource;
  loading?: boolean;
  disabled?: boolean;
  /**
   * 비활성 이유(권한 없음 · 마감 지남). disabled와 함께 주면 포커스가 닿는 aria-disabled 단추가 되고,
   * 이유를 툴팁(가리킴 · 키보드 포커스)과 aria-describedby로 알린다
   */
  disabledReason?: string;
  fullWidth?: boolean;
  type?: 'button' | 'submit' | 'reset';
  /**
   * 주소. 있으면 버튼 모양 링크로 그린다. 앱 안 주소는 TrellisProvider navigate로, 바깥 주소는 새 탭으로 연다(Link와 같다).
   * 이동이지만 버튼으로 보여야 하는 자리(목록 위 "새로 만들기" · 사이드바의 주 동작)에 쓴다. type은 쓰지 않는다
   */
  href?: string;
  /** 새 탭으로 여는 바깥 주소(href와 함께). 없으면 http(s)로 시작하는 주소를 바깥으로 본다 */
  external?: boolean;
  /** 눌렀을 때. href가 있으면 이동 전에 부르고 이동은 그대로 일어난다 */
  onPress?: () => void;
  /** 라벨. 동사 어간 또는 명사 2~5자(content.md §5) */
  children?: unknown;
}

export const ButtonContract = defineContract<ButtonProps>({
  name: 'Button',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    variant: {
      type: "'primary' | 'secondary' | 'ghost' | 'danger'",
      default: 'secondary',
      values: ['primary', 'secondary', 'ghost', 'danger'],
      description: '역할',
    },
    size: {
      type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
      default: 'md',
      values: SIZES,
      description: '높이(밀도 토큰)',
    },
    icon: { type: 'IconName | ReactElement', description: '앞 아이콘(이름 또는 앱이 가진 SVG)' },
    iconEnd: {
      type: 'IconName | ReactElement',
      description: '뒤 아이콘(이름 또는 앱이 가진 SVG)',
    },
    loading: { type: 'boolean', default: false, description: '진행 중(누를 수 없고 스피너)' },
    disabled: { type: 'boolean', default: false, description: '비활성' },
    disabledReason: {
      type: 'string',
      description: '비활성 이유(disabled와 함께. 포커스 유지 · 툴팁 · aria-describedby)',
    },
    fullWidth: { type: 'boolean', default: false, description: '부모 폭 전체' },
    type: { type: "'button' | 'submit' | 'reset'", default: 'button', description: '폼 동작' },
    href: {
      type: 'string',
      description:
        '주소. 있으면 버튼 모양 링크(앱 안 주소는 TrellisProvider navigate, 바깥은 새 탭)',
    },
    external: {
      type: 'boolean',
      description: '새 탭으로 여는 바깥 주소(href와 함께. 없으면 http(s) 주소를 바깥으로 본다)',
    },
    onPress: { type: '() => void', description: '눌렀을 때(href가 있으면 이동 전에)' },
    children: { type: 'ReactNode', description: '라벨' },
  },
  states: ['default', 'hover', 'active', 'focus', 'disabled', 'loading'],
  a11y: { role: 'button', keyboard: ['Enter', 'Space'], labelling: 'children' },
  platforms: { web: true, native: true },
});
