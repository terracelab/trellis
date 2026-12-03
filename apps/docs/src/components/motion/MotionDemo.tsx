// 미니어처 한 개(PD-11). 카탈로그 데이터의 값을 무대의 CSS 변수로 내리고 재생을 맡는다.
// 숫자는 여기에 없다. 시간은 motion.provisional.ts(토큰 + 임시 값), 재생 간격은 PLAYBACK에서 온다.
import {
  Fragment,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from 'react';
import type { MotionItem } from '../../motion/motion-catalog';
import {
  MAGNITUDE,
  PLAYBACK,
  type DurationKey,
  type MotionValues,
} from '../../motion/motion.provisional';
import { DEMOS } from './demos';

export interface MotionStageHandle {
  /** 한 번 재생한다. 반복 데모와 재생 중에는 아무 일도 하지 않는다 */
  play: () => void;
}

/** 화면 밖 무대의 반복을 쉬게 한다. 관찰자 하나를 모든 무대가 같이 쓴다 */
let observer: IntersectionObserver | undefined;
function watch(el: Element) {
  observer ??= new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.toggleAttribute('data-inview', entry.isIntersecting);
  });
  observer.observe(el);
  return () => observer?.unobserve(el);
}

const ms = (value: number) => `${value}ms`;

/** 항목이 쓰는 값 → 무대의 CSS 변수와 한 구간의 길이. factor는 느리게 보기 배율 */
function stageTiming(item: MotionItem, values: MotionValues, factor: number) {
  const time = (key: DurationKey) =>
    (key === 'linked' ? PLAYBACK.gesture : values.durations[key].ms) * factor;
  const main = time(item.duration);
  const exit = item.exit ? time(item.exit.duration) : main;
  const also = (item.also ?? []).map(time);
  const gesture = PLAYBACK.gesture * factor;
  const easing = values.easings[item.easing].css;
  const style = {
    '--tl-site-m-d': ms(main),
    '--tl-site-m-e': easing,
    '--tl-site-m-xd': ms(exit),
    '--tl-site-m-xe': item.exit ? values.easings[item.exit.easing].css : easing,
    '--tl-site-m-a': ms(also[0] ?? main),
    '--tl-site-m-b': ms(also[1] ?? main),
    '--tl-site-m-ae': item.alsoEasing ? values.easings[item.alsoEasing].css : easing,
    '--tl-site-m-g': ms(gesture),
    '--tl-site-m-ge': values.easings.inOut.css,
    '--tl-site-m-scale-subtle': MAGNITUDE.scaleSubtle,
    '--tl-site-m-scale-pop': MAGNITUDE.scalePop,
    '--tl-site-m-scale-press': MAGNITUDE.scalePress,
    '--tl-site-m-scale-small': MAGNITUDE.scaleSmall,
    '--tl-site-m-scale-lift': MAGNITUDE.scaleLift,
  } as CSSProperties;
  const span =
    Math.max(main, exit, DEMOS[item.id]?.gesture ? gesture : 0) + also.reduce((a, b) => a + b, 0);
  return { style, span, gesture };
}

export function MotionStage({
  item,
  values,
  slow = false,
  ref,
}: {
  item: MotionItem;
  values: MotionValues;
  /** 0.25배속 */
  slow?: boolean;
  ref?: Ref<MotionStageHandle>;
}) {
  const def = DEMOS[item.id];
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const [played, setPlayed] = useState(false);
  const el = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);
  const busy = useRef(false);
  const timing = useMemo(
    () => stageTiming(item, values, slow ? PLAYBACK.slowFactor : 1),
    [item, values, slow],
  );

  const clear = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
    busy.current = false;
  }, []);

  const play = useCallback(() => {
    if (!def || def.mode === 'loop' || busy.current) return;
    busy.current = true;
    setPlayed(true);
    let at = 0;
    const then = (wait: number, fn: () => void) => {
      at += wait;
      timers.current.push(window.setTimeout(fn, at));
    };
    const done = () => {
      busy.current = false;
    };
    if (def.mode === 'run') {
      setRun((n) => n + 1);
      then(timing.span, done);
      return;
    }
    // 쉬는 모습이 보이는 상태면 사라졌다가 곧 다시 나타난다. 아니면 바뀐 상태를 잠깐 보여 준다
    const pause = def.rest === 'shown' ? PLAYBACK.gap : PLAYBACK.hold;
    setStep(1);
    if (def.steps === 2) then(timing.gesture + PLAYBACK.gap, () => setStep(2));
    then(timing.span + pause, () => setStep(0));
    then(timing.span, done);
  }, [def, timing]);

  useImperativeHandle(ref, () => ({ play }), [play]);

  // 항목이나 속도가 바뀌면 처음 모습으로
  useEffect(() => {
    setStep(0);
    return clear;
  }, [item.id, slow, clear]);

  useEffect(() => (el.current ? watch(el.current) : undefined), []);

  if (!def) return null;
  return (
    <span
      ref={el}
      className="tl-site-m-stage"
      data-demo={item.id}
      data-mode={def.mode}
      data-step={step}
      data-run={run > 0 ? '' : undefined}
      data-played={played ? '' : undefined}
      style={timing.style}
      aria-hidden="true"
    >
      <Fragment key={run}>{def.render()}</Fragment>
    </span>
  );
}
