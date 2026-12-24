// 밝은 사이드바 테마(nav light, D-176)를 doctor가 받는지: 허용 변수 범위 · 지금 생성기와 같은지
import { describe, expect, it } from 'vitest';
// @ts-expect-error — mjs 모듈(타입 없음)
import { themeStaleness, themeViolations } from '../src/checks.mjs';
import * as engine from '../../tokens/theme/index.mjs';

const { createTheme, themeCss } = engine;

describe('doctor — 밝은 사이드바 테마', () => {
  const css = themeCss(createTheme({ brand: '#0B7A5C', nav: 'light' }), {
    header: '생성물 — pnpm ds:theme --brand #0B7A5C --neutral cool --nav light',
  });

  it('밝은 사이드바 theme.css는 허용 변수만 쓴다', () => {
    expect(css).toContain('--tl-color-bg-nav: #FFFFFF;');
    expect(themeViolations(css)).toEqual([]);
  });

  it('첫 줄의 nav를 읽어 같은 값으로 다시 만든다', () => {
    expect(themeStaleness(css, engine)).toEqual({ same: true, missing: [], changed: 0 });
  });

  it('첫 줄에서 nav가 빠지면 짙은 사이드바로 다시 만들어져 다르다고 알린다', () => {
    const lost = css.replace(',"nav":"light"', '');
    expect(lost).not.toBe(css);
    const r = themeStaleness(lost, engine);
    expect(r.same).toBe(false);
    expect(r.changed).toBeGreaterThan(0);
  });
});
