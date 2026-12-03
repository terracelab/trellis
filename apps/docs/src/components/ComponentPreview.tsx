// 묶음 페이지의 미리보기 한 칸. 컴포넌트 예시 하나를 원래 크기로 그린 뒤 칸에 들어가게 줄인다.
// 줄이는 것은 transform이라 예시 안의 폭 측정(차트의 ResizeObserver)은 원래 크기를 그대로 본다.
// 미리보기는 보기 전용이다(inert · aria-hidden). 누르면 카드의 이름 링크가 컴포넌트 페이지로 간다.
// 칸보다 작은 예시는 줄이지 않고 가운데에 둔다. 큰 예시는 MIN_SCALE까지만 줄이고 넘는 아래쪽은 잘린다.
// 무대 폭은 먼저 예시의 내용 폭(max-content)이다. 칸 폭을 채우는 컴포넌트(배너 · 자리 표시 · 폭을 재는 표)는
// 내용 폭이 0에 가깝거나 세로로 길게 접히므로, 그렇게 보이면 무대를 고정 폭(data-fill)으로 바꿔 다시 잰다.
// 앱 틀처럼 화면 하나를 통째로 그리는 예시는 넓은 무대(data-fill="wide")에 그리고 칸 폭에 맞을 때까지 줄인다.
import { useLayoutEffect, useRef, useState } from 'react';
import { findExample, TrellisProvider } from '../lib/examples';

/** 이보다 작게 줄이면 글자가 무늬가 된다. 넘는 부분은 위쪽부터 보이게 자른다 */
const MIN_SCALE = 0.5;
/** 넓은 무대는 글자보다 배치를 보여 주는 것이라 더 줄인다 */
const MIN_SCALE_WIDE = 0.3;

type Stage = 'content' | 'fill' | 'wide';

/** 내용 폭으로 잰 크기가 이렇게 보이면 칸을 채우는 컴포넌트로 본다(폭이 없거나 좁은데 세로로 길다) */
const collapsed = (w: number, h: number) => w < 8 || (w < 120 && h > w * 2);

interface Fit {
  scale: number;
  width: number;
  height: number;
  clipped: boolean;
}

export default function ComponentPreview({
  component,
  example,
  stage: first = 'content',
  locale = 'ko',
}: {
  component: string;
  example: string;
  /** 처음 무대 폭: 내용 폭 · 고정 폭 · 넓은 고정 폭(src/component-groups.mjs의 fill · wide) */
  stage?: Stage;
  locale?: 'ko' | 'en';
}) {
  const frame = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<Fit | null>(null);
  const [stage, setStage] = useState<Stage>(first);

  useLayoutEffect(() => {
    const box = frame.current;
    const inner = stageRef.current;
    if (!box || !inner) return;
    const sync = () => {
      const style = getComputedStyle(box);
      const availW =
        box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const availH =
        box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      const w = inner.offsetWidth;
      const h = inner.offsetHeight;
      if (stage === 'content' && collapsed(w, h)) {
        setStage('fill');
        return;
      }
      if (!w || !h || availW <= 0 || availH <= 0) return;
      const min = stage === 'wide' ? MIN_SCALE_WIDE : MIN_SCALE;
      const scale = Math.max(min, Math.min(1, availW / w, availH / h));
      const next = { scale, width: w * scale, height: h * scale, clipped: h * scale > availH + 1 };
      setFit((prev) =>
        prev &&
        Math.abs(prev.scale - next.scale) < 0.005 &&
        Math.abs(prev.height - next.height) < 1 &&
        prev.clipped === next.clipped
          ? prev
          : next,
      );
    };
    const observer = new ResizeObserver(sync);
    observer.observe(box);
    observer.observe(inner);
    sync();
    void document.fonts?.ready.then(sync);
    return () => observer.disconnect();
  }, [component, example, stage]);

  const Example = findExample(component, example);
  if (!Example) return <div className="tl-site-preview" aria-hidden="true" />;
  const body = (
    <div
      ref={frame}
      className="tl-site-preview"
      data-clipped={fit?.clipped ? '' : undefined}
      aria-hidden="true"
      inert
    >
      <div
        className="tl-site-preview-sizer"
        style={fit ? { width: fit.width, height: fit.height } : undefined}
        data-ready={fit ? '' : undefined}
      >
        <div
          ref={stageRef}
          className="tl-site-preview-stage"
          data-fill={stage === 'content' ? undefined : stage}
          style={fit ? { transform: `scale(${fit.scale})` } : undefined}
        >
          <Example />
        </div>
      </div>
    </div>
  );
  return locale === 'en' ? <TrellisProvider locale="en">{body}</TrellisProvider> : body;
}
