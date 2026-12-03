// 컴포넌트 문서의 라이브 예시. 예시 모듈과 영어 Provider는 src/lib/examples.ts 한 곳에서 온다(D-46).
// 영어 페이지(locale="en")는 TrellisProvider locale="en"으로 감싼다.
// 예시가 상자보다 넓으면(휴대폰 폭의 표 · 고정 폭 무대) 상자 밖으로 나가 페이지에 가로 스크롤이 생긴다.
// 넘칠 때만 상자를 가로 스크롤 칸으로 바꾸고(data-scroll) 키보드로 갈 수 있는 영역으로 만든다(본문 표와 같은 방법).
import { useEffect, useRef } from 'react';
import { findExample, TrellisProvider } from '../lib/examples';

export default function LiveExample({
  component,
  example,
  locale = 'ko',
}: {
  component: string;
  example: string;
  locale?: 'ko' | 'en';
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const sync = () => {
      const wide = el.scrollWidth > el.clientWidth + 1;
      if (wide === el.hasAttribute('data-scroll')) return;
      if (wide) {
        el.setAttribute('data-scroll', '');
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'region');
        el.setAttribute(
          'aria-label',
          locale === 'en' ? `${component} ${example} example` : `${component} ${example} 예시`,
        );
      } else {
        for (const name of ['data-scroll', 'tabindex', 'role', 'aria-label'])
          el.removeAttribute(name);
      }
    };
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    sync();
    void document.fonts?.ready.then(sync);
    return () => observer.disconnect();
  }, [component, example, locale]);

  const Example = findExample(component, example);
  if (!Example) {
    return (
      <p className="tl-site-example-missing">
        {locale === 'en' ? 'Example not found' : '예시를 찾지 못했습니다'}: {component}.{example}
      </p>
    );
  }
  const body = (
    <div ref={box} className="tl-site-example not-content" data-component={component}>
      <Example />
    </div>
  );
  return locale === 'en' ? <TrellisProvider locale="en">{body}</TrellisProvider> : body;
}
