// 모션 카탈로그의 값이 모이는 한 곳(PD-11, D-161). 데모는 이 파일이 내는 값만 쓴다.
// 이미 있는 토큰은 이름만 적고 값은 빌드 때 manifest.tokens에서 읽는다(MotionCatalog.astro). 값을 다시 적지 않는다.
// 토큰에 없는 것만 여기서 임시로 정한다. 임시 값은 토큰이 아니다. 고른 것만 다음 단계에서 packages/tokens로 옮긴다.

/** 값의 출처. token = 지금 있는 토큰, derived = 컴포넌트가 토큰에서 계산해 쓰는 값, provisional = 이 파일의 임시 값 */
export type MotionSource = 'token' | 'derived' | 'provisional';

/** 지금 있는 시간 토큰(packages/tokens/src/primitive/motion.json의 의미 이름) */
const DURATION_TOKENS = {
  fast: 'duration.fast',
  normal: 'duration.normal',
  slow: 'duration.slow',
  slower: 'duration.slower',
  spin: 'duration.spin',
  pulse: 'duration.pulse',
} as const;

/** 컴포넌트가 토큰에서 계산해 쓰는 시간. 차트 첫 그리기 = slower × 2(charts.css · FunnelChart.css) */
const DURATION_DERIVED = {
  chart: { from: 'slower', times: 2 },
} as const;

/** 토큰에 없어 임시로 정한 시간(ms) */
const DURATION_PROVISIONAL = {
  /** 작은 팝업의 퇴장. fast보다 짧은 단계가 없다 */
  xfast: 75,
  /** 큰 전환: 화면 밀기 · 공유 요소. slower보다 긴 단계가 없다 */
  large: 400,
  /** 긴 한 번 재생: 글자 이어 쓰기 · 강조가 빠지는 시간 · 컨페티 */
  xlong: 1200,
  /** 스태거에서 항목 사이 간격 */
  stagger: 40,
} as const;

/** 지금 있는 가속 토큰 */
const EASING_TOKENS = {
  standard: 'easing.standard',
  enter: 'easing.enter',
  exit: 'easing.exit',
} as const;

/** 토큰에 없어 임시로 둔 가속. 컴포넌트 CSS에는 이미 글자 그대로 쓰는 곳이 있다(linear 5 · ease-in-out 2 · steps 1) */
const EASING_PROVISIONAL = {
  linear: 'linear',
  inOut: 'ease-in-out',
  step: 'steps(1, end)',
} as const;

/** 스프링 1종. 넘침이 2%쯤인 얌전한 값이다. 튀는 바운스가 아니다 */
export const SPRING = { stiffness: 380, damping: 30, mass: 1 } as const;

/** 이동 · 크기 변화의 크기. 컴포넌트가 쓰는 값과 같다(Popover 0.98 · Tooltip 0.96) */
export const MAGNITUDE = {
  /** 팝오버 · 메뉴가 나타날 때 시작 크기 */
  scaleSubtle: 0.98,
  /** 대화 상자 · 툴팁 · 배지가 나타날 때 시작 크기 */
  scalePop: 0.96,
  /** 눌렀을 때 크기 */
  scalePress: 0.97,
  /** 배지 · 라디오 점 · 아이콘처럼 작은 표시가 나타날 때 시작 크기 */
  scaleSmall: 0.6,
  /** 집어 든 항목의 크기 */
  scaleLift: 1.03,
} as const;

/** 데모 재생에만 쓰는 값. 토큰 후보가 아니다 */
export const PLAYBACK = {
  /** 바뀐 상태를 보여 주는 시간(ms) */
  hold: 800,
  /** 사라졌다 다시 나타나는 데모에서 비어 있는 시간(ms) */
  gap: 350,
  /** 손가락 · 스크롤을 흉내 내는 시간(ms). 실제로는 입력을 그대로 따라간다 */
  gesture: 500,
  /** 0.25배속의 배율 */
  slowFactor: 4,
  /** 스프링 곡선을 linear()로 옮길 때 찍는 점 수 */
  springSamples: 28,
  /** 스프링이 멈췄다고 보는 남은 진폭 */
  springRest: 0.002,
} as const;

export type DurationKey =
  | keyof typeof DURATION_TOKENS
  | keyof typeof DURATION_DERIVED
  | keyof typeof DURATION_PROVISIONAL
  | 'spring'
  /** 시간 값이 없다. 스크롤 · 손가락 위치를 그대로 따라간다 */
  | 'linked';
export type EasingKey = keyof typeof EASING_TOKENS | keyof typeof EASING_PROVISIONAL | 'spring';

export interface DurationValue {
  key: DurationKey;
  ms: number;
  source: MotionSource;
  /** 토큰이면 토큰 이름(duration.fast), 계산값이면 식 */
  ref?: string;
}
export interface EasingValue {
  key: EasingKey;
  css: string;
  source: MotionSource;
  ref?: string;
}
export interface MotionValues {
  durations: Record<DurationKey, DurationValue>;
  easings: Record<EasingKey, EasingValue>;
}

/** 빌드 때 manifest에서 읽은 토큰 값. { 'duration.fast': '100ms', 'easing.enter': 'cubic-bezier(0, 0, 0, 1)' } */
export type TokenValues = Record<string, string>;

/** 이 파일이 값을 읽는 토큰 이름. MotionCatalog.astro가 이 목록만 manifest에서 꺼낸다 */
export const TOKEN_NAMES: readonly string[] = [
  ...Object.values(DURATION_TOKENS),
  ...Object.values(EASING_TOKENS),
];

const toMs = (value: string) =>
  value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000;

/**
 * 감쇠 진동(ζ < 1)의 응답을 CSS linear() 곡선과 멈추는 시간으로 옮긴다. 라이브러리 없이 계산한다.
 * x(t) = 1 − e^(−ζωt) · (cos ω_d t + (ζω / ω_d) sin ω_d t)
 */
function springCurve({ stiffness, damping, mass }: typeof SPRING) {
  const omega = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const damped = omega * Math.sqrt(1 - zeta * zeta);
  const seconds = -Math.log(PLAYBACK.springRest) / (zeta * omega);
  const points = Array.from({ length: PLAYBACK.springSamples + 1 }, (_, i) => {
    const t = (seconds * i) / PLAYBACK.springSamples;
    const x =
      1 -
      Math.exp(-zeta * omega * t) *
        (Math.cos(damped * t) + ((zeta * omega) / damped) * Math.sin(damped * t));
    return i === PLAYBACK.springSamples ? 1 : Number(x.toFixed(4));
  });
  return { css: `linear(${points.join(', ')})`, ms: Math.round((seconds * 1000) / 10) * 10 };
}

/** 토큰 값(빌드 때 읽은 것)과 임시 값을 한 벌로 합친다 */
export function resolveMotion(tokens: TokenValues): MotionValues {
  const token = (name: string) => {
    const value = tokens[name];
    if (!value) throw new Error(`모션 토큰 ${name}의 값이 없다(manifest.tokens.scale)`);
    return value;
  };
  const spring = springCurve(SPRING);
  const durations = {} as Record<DurationKey, DurationValue>;
  for (const [key, name] of Object.entries(DURATION_TOKENS))
    durations[key as DurationKey] = {
      key: key as DurationKey,
      ms: toMs(token(name)),
      source: 'token',
      ref: name,
    };
  for (const [key, rule] of Object.entries(DURATION_DERIVED))
    durations[key as DurationKey] = {
      key: key as DurationKey,
      ms: durations[rule.from].ms * rule.times,
      source: 'derived',
      ref: `${DURATION_TOKENS[rule.from]} × ${rule.times}`,
    };
  for (const [key, ms] of Object.entries(DURATION_PROVISIONAL))
    durations[key as DurationKey] = { key: key as DurationKey, ms, source: 'provisional' };
  durations.spring = { key: 'spring', ms: spring.ms, source: 'provisional' };
  durations.linked = { key: 'linked', ms: 0, source: 'provisional' };

  const easings = {} as Record<EasingKey, EasingValue>;
  for (const [key, name] of Object.entries(EASING_TOKENS))
    easings[key as EasingKey] = {
      key: key as EasingKey,
      css: token(name),
      source: 'token',
      ref: name,
    };
  for (const [key, css] of Object.entries(EASING_PROVISIONAL))
    easings[key as EasingKey] = { key: key as EasingKey, css, source: 'provisional' };
  easings.spring = { key: 'spring', css: spring.css, source: 'provisional' };
  return { durations, easings };
}
