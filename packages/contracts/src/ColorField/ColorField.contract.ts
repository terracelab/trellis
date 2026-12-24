import { defineContract, SIZES, type ContractBase, type Size } from '../_base.js';

export interface ColorPreset {
  /** 색 값 #RRGGBB */
  value: string;
  /** 색 이름(주황 · 회사 색). 견본의 접근성 이름과 툴팁이 된다 */
  label: string;
}

export interface ColorFieldProps extends ContractBase {
  /** 색 값 #RRGGBB(대문자). 비었으면 null */
  value?: string | null;
  defaultValue?: string | null;
  /** 색이 바뀔 때. #RRGGBB(대문자) 또는 null(비움)만 온다 */
  onChange?: (value: string | null) => void;
  /** 미리 정한 색. 칸 아래에 견본으로 놓인다 */
  presets?: readonly ColorPreset[];
  size?: Size;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  required?: boolean;
  name?: string;
  /** Field 밖(표 칸 · 설정 줄)에서 쓸 때의 접근성 이름 */
  label?: string;
}

export const ColorFieldContract = defineContract<ColorFieldProps>({
  name: 'ColorField',
  props: {
    id: { type: 'string', description: 'DOM id(Field 안이면 자동)' },
    testID: { type: 'string', description: '테스트 식별자' },
    value: { type: 'string | null', description: '색 값 #RRGGBB(제어)' },
    defaultValue: { type: 'string | null', description: '처음 값(비제어)' },
    onChange: {
      type: '(value: string | null) => void',
      description: '색이 바뀔 때. #RRGGBB(대문자) 또는 null',
    },
    presets: {
      type: 'ColorPreset[]',
      description: '미리 정한 색 `{ value, label }`. 칸 아래 견본',
    },
    size: {
      type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
      default: 'md',
      values: SIZES,
      description: '높이',
    },
    disabled: { type: 'boolean', default: false, description: '비활성' },
    readOnly: { type: 'boolean', default: false, description: '읽기 전용' },
    invalid: { type: 'boolean', default: false, description: '오류(Field error면 자동)' },
    required: { type: 'boolean', default: false, description: '필수' },
    name: { type: 'string', description: '폼 이름' },
    label: { type: 'string', description: 'Field 밖 접근성 이름' },
  },
  states: ['default', 'hover', 'focus', 'disabled', 'error'],
  a11y: {
    role: 'textbox',
    keyboard: ['Enter(친 값 읽기)', 'ArrowLeft · ArrowRight(미리 정한 색)', 'Space(색 고르는 창)'],
    labelling: 'label-prop',
  },
  platforms: { web: true, native: true },
});
