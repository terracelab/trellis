// dist/tailwind/*.css — 소비 앱용 Tailwind v4 preset. 값은 전부 --tl-* 변수를 가리킨다.
// theme.css는 전부, 나머지는 같은 내용을 갈래별로 나눈 파일이다(PR-85): 이미 Tailwind 기본 간격으로 쓴 앱은
// spacing을 빼고 color · type · radius만 받는다.
import { cssName, kebab } from '../transforms/name.mjs';
import { HEADER } from './_util.mjs';

/** 갈래 순서 = theme.css 안의 순서 */
export const TAILWIND_PARTS = ['color', 'spacing', 'radius', 'shadow', 'motion', 'type'];

const USE =
  '사용: @import "tailwindcss"; @import "@terracelab/trellis-tokens/tokens.css"; @import "@terracelab/trellis-tokens/tailwind";';

export function tailwind(b) {
  const v = (t) => `var(--${cssName(t.path)})`;
  const block = (comment, entries) => [
    `  /* ${comment} */`,
    ...entries.map(([k, val]) => `  ${k}: ${val};`),
  ];
  const prim = (root) => b.css.primitive.filter((t) => t.path[0] === root);
  const text = [];
  const styles = [...new Set(b.css.typography.map((t) => t.path[1]))];
  for (const style of styles) {
    const get = (prop) => b.css.typography.find((t) => t.path[1] === style && t.path[2] === prop);
    const name = kebab(style);
    text.push([`--text-${name}`, v(get('fontSize'))]);
    text.push([`--text-${name}--line-height`, v(get('lineHeight'))]);
    text.push([`--text-${name}--font-weight`, v(get('fontWeight'))]);
    text.push([`--text-${name}--letter-spacing`, v(get('letterSpacing'))]);
  }
  const parts = {
    color: [
      ...block(
        'color.* → --color-* (semantic만)',
        b.css.semanticLight.map((t) => [`--color-${t.path.slice(1).map(kebab).join('-')}`, v(t)]),
      ),
      ...block(
        'paper.* 색 → --color-paper-* (종이 서식, 테마와 무관)',
        b.css.paper
          .filter((t) => t.$type === 'color')
          .map((t) => [`--color-${t.path.map(kebab).join('-')}`, v(t)]),
      ),
    ],
    // 숫자는 px다. 단계에 있는 숫자(p-16)는 토큰을 가리키고, 없는 숫자(p-3)도 기본 배수가 1px이라 px다.
    // 기본 배수를 두지 않으면 Tailwind 기본값 0.25rem이 남아 p-4는 4px, p-3은 12px로 섞인다(PR-85)
    spacing: block('space.* → --spacing-* (숫자 = px. 기본 배수 --spacing도 1px)', [
      ['--spacing', '1px'],
      ...prim('space').map((t) => [`--spacing-${t.path[1]}`, v(t)]),
    ]),
    radius: block(
      'radius.* → --radius-*',
      prim('radius').map((t) => [`--radius-${t.path[1]}`, v(t)]),
    ),
    shadow: block(
      'shadow.* → --shadow-*',
      prim('shadow').map((t) => [`--shadow-${t.path[1]}`, v(t)]),
    ),
    motion: block(
      'easing.* → --ease-*',
      prim('easing').map((t) => [`--ease-${t.path[1]}`, v(t)]),
    ),
    type: [
      ...block(
        'font.family.* → --font-*',
        prim('font')
          .filter((t) => t.path[1] === 'family')
          .map((t) => [`--font-${t.path[2]}`, v(t)]),
      ),
      ...block('type.*.fontSize → --text-* (+ line-height·font-weight·letter-spacing)', text),
    ],
  };
  const bp = prim('breakpoint').map((t) => `  --breakpoint-${t.path[1]}: ${t.$value};`);
  const breakpoint = `/* 미디어 쿼리는 var()를 못 쓰므로 breakpoint만 값으로 둔다 */
@theme {
${bp.join('\n')}
}
`;
  const inline = (lines) => `@theme inline {\n${lines.join('\n')}\n}\n`;
  const files = {
    'tailwind/theme.css': `/* ${HEADER} */
/* ${USE} */
${inline(TAILWIND_PARTS.flatMap((p) => parts[p]))}
${breakpoint}`,
    'tailwind/breakpoint.css': `/* ${HEADER} */
/* theme.css의 한 갈래. 사용: @import "@terracelab/trellis-tokens/tailwind/breakpoint"; */
${breakpoint}`,
  };
  for (const p of TAILWIND_PARTS)
    files[`tailwind/${p}.css`] = `/* ${HEADER} */
/* theme.css의 한 갈래. 사용: @import "@terracelab/trellis-tokens/tailwind/${p}"; */
${inline(parts[p])}`;
  return files;
}
