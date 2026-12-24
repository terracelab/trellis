import type { IconName } from '@terracelab/trellis-icons';
import { defineContract, type ContractBase } from '../_base.js';

/**
 * 앱이 가진 그림(PR-87). 웹은 svg 요소(ReactElement), 네이티브는 react-native-svg 요소다.
 * 문자열인 아이콘 이름과 구별되게 객체만 받는다
 */
export type IconSvg = object;

/** 아이콘 자리에 넣는 값: Trellis 아이콘 이름 또는 앱이 가진 그림(Button · IconButton `icon`) */
export type IconSource = IconName | IconSvg;

export interface IconBaseProps extends ContractBase {
  size?: 16 | 20 | 24;
  /** 뜻이 있는 아이콘이면 라벨. 없으면 장식(aria-hidden) */
  label?: string;
}

export interface IconNameProps extends IconBaseProps {
  /** @terracelab/trellis-icons의 ICON_NAMES 중 하나(Lucide 이름) */
  name: IconName;
  svg?: undefined;
}

export interface IconSvgProps extends IconBaseProps {
  name?: undefined;
  /**
   * 앱이 가진 SVG(로고 · 제품 글리프). Trellis 아이콘에 없는 그림만 넣는다.
   * viewBox가 있어야 칸(16 · 20 · 24)에 맞게 줄어든다. `currentColor`로 그리면 글자 색을 따른다
   */
  svg: IconSvg;
}

/** `name`과 `svg` 가운데 하나만 준다 */
export type IconProps = IconNameProps | IconSvgProps;

export const IconContract = defineContract<IconProps>({
  name: 'Icon',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    name: { type: 'IconName', description: '아이콘 이름(Lucide). name과 svg 가운데 하나' },
    svg: {
      type: 'ReactElement',
      description: '앱이 가진 SVG 요소(로고 · 제품 글리프). name 대신 준다',
    },
    size: { type: '16 | 20 | 24', default: 16, values: ['16', '20', '24'], description: '크기' },
    label: { type: 'string', description: '뜻이 있는 아이콘의 접근성 이름. 없으면 장식' },
  },
  states: ['default'],
  a11y: { role: 'img', keyboard: [], labelling: 'label-prop' },
  platforms: { web: true, native: true },
});
