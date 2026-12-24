// 색 값 읽기(PR-90): ColorField와 앱이 같이 쓰는 parseHexColor · isFullHexColor
import { describe, expect, it } from 'vitest';
import { isFullHexColor, parseHexColor } from '../src/index.js';

describe('parseHexColor', () => {
  it('여섯 자리를 #RRGGBB 대문자로 읽는다(# 없음 · 소문자 · 앞뒤 공백)', () => {
    expect(parseHexColor('#FE5C2B')).toBe('#FE5C2B');
    expect(parseHexColor('fe5c2b')).toBe('#FE5C2B');
    expect(parseHexColor('  #fe5c2B ')).toBe('#FE5C2B');
  });

  it('세 자리는 자리마다 두 번 써서 읽는다', () => {
    expect(parseHexColor('#f60')).toBe('#FF6600');
    expect(parseHexColor('FFF')).toBe('#FFFFFF');
  });

  it('읽을 수 없으면 null: 빈 값 · 자리 수 · 16진이 아닌 글자 · 투명도 · 색 이름', () => {
    for (const text of [
      '',
      '   ',
      '#',
      '#FE5C',
      '#FE5C2',
      '#FE5C2BA',
      '#FE5C2BFF',
      '#GGGGGG',
      'red',
    ])
      expect(parseHexColor(text), text).toBeNull();
    expect(parseHexColor(null)).toBeNull();
    expect(parseHexColor(undefined)).toBeNull();
  });
});

describe('isFullHexColor', () => {
  it('여섯 자리만 다 친 값이다. 세 자리는 치는 중일 수 있다', () => {
    expect(isFullHexColor('#fe5c2b')).toBe(true);
    expect(isFullHexColor('FE5C2B')).toBe(true);
    expect(isFullHexColor('#f60')).toBe(false);
    expect(isFullHexColor('#fe5c2')).toBe(false);
    expect(isFullHexColor('')).toBe(false);
    expect(isFullHexColor(null)).toBe(false);
  });
});
