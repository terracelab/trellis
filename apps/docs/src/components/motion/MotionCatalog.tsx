// 모션 카탈로그 화면(PD-11): 범주 필터 · 이름 검색 · 카드 그리드 · 상세 · 토큰화 후보 표.
// 항목은 motion-catalog.ts, 값은 motion.provisional.ts에서 온다. 이 파일은 그리기만 한다.
import {
  Button,
  Dialog,
  Icon,
  Input,
  Link,
  Switch,
  Tabs,
  TrellisProvider,
} from '@terracelab/trellis-react';
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { withBase } from '../../lib/site';
import {
  CATEGORIES,
  MOTION_CATALOG,
  type MotionCategory,
  type MotionItem,
  type MotionTiming,
} from '../../motion/motion-catalog';
import {
  PLAYBACK,
  SPRING,
  resolveMotion,
  type DurationKey,
  type EasingKey,
  type MotionSource,
  type MotionValues,
  type TokenValues,
} from '../../motion/motion.provisional';
import { DEMOS } from './demos';
import { MotionStage, type MotionStageHandle } from './MotionDemo';
import './motion.css';

type Lang = 'ko' | 'en';

const TEXT = {
  ko: {
    all: '전체',
    filter: '범주',
    search: '이름 검색',
    searchHint: '스피너 · Spinner',
    count: (shown: number, total: number) =>
      shown === total ? `전체 ${total}개` : `${total}개 가운데 ${shown}개`,
    empty: '맞는 항목이 없습니다. 다른 이름으로 찾거나 범주를 전체로 바꾸세요.',
    list: '트랜지션 목록',
    play: '재생',
    playOf: (name: string) => `${name} 재생`,
    slow: '0.25배속',
    trigger: { auto: '자동', hover: '호버', click: '클릭', drag: '드래그' },
    platform: { web: '웹', app: '앱', both: '공통' },
    tier: { core: '핵심', optional: '선택', rare: '드묾' },
    when: '쓰면 좋은 경우',
    avoid: '피할 경우',
    timing: '값',
    enter: '등장',
    exit: '퇴장',
    also: '함께 쓰는 값',
    linked: '입력 연동',
    spring: '스프링',
    component: 'Trellis 컴포넌트',
    notes: '메모',
    existing: '목록 밖 항목입니다. 기존 컴포넌트가 이미 씁니다.',
    valuesTitle: '토큰화 후보',
    valuesLead:
      '데모가 실제로 쓴 값입니다. 같은 값은 한 줄로 묶었습니다. 출처가 토큰인 줄은 지금 있는 값이고, 임시인 줄이 새 후보입니다.',
    durations: '시간',
    easings: '가속',
    name: '이름',
    value: '값',
    curve: '곡선',
    source: '출처',
    uses: '사용 항목',
    items: '쓰는 항목',
    settle: '멈추는 시간',
    sourceLabel: { token: '토큰', derived: '토큰에서 계산', provisional: '임시' },
    more: (n: number) => `외 ${n}개`,
    unit: '개',
    springValue: (s: typeof SPRING) => `강성 ${s.stiffness} · 감쇠 ${s.damping} · 질량 ${s.mass}`,
    prefix: '',
  },
  en: {
    all: 'All',
    filter: 'Category',
    search: 'Search by name',
    searchHint: 'Spinner',
    count: (shown: number, total: number) =>
      shown === total ? `All ${total}` : `${shown} of ${total}`,
    empty: 'No matching items. Try another name or set the category to All.',
    list: 'Transitions',
    play: 'Play',
    playOf: (name: string) => `Play ${name}`,
    slow: '0.25× speed',
    trigger: { auto: 'Auto', hover: 'Hover', click: 'Click', drag: 'Drag' },
    platform: { web: 'Web', app: 'App', both: 'Web and app' },
    tier: { core: 'Core', optional: 'Optional', rare: 'Rare' },
    when: 'Use when',
    avoid: 'Avoid when',
    timing: 'Values',
    enter: 'Enter',
    exit: 'Exit',
    also: 'Also uses',
    linked: 'Input-linked',
    spring: 'Spring',
    component: 'Trellis component',
    notes: 'Notes',
    existing: 'Not in the original list. Existing components already use it.',
    valuesTitle: 'Token candidates',
    valuesLead:
      'The values the demos actually use. Equal values share one row. Rows sourced from a token exist today. Provisional rows are new candidates.',
    durations: 'Duration',
    easings: 'Easing',
    name: 'Name',
    value: 'Value',
    curve: 'Curve',
    source: 'Source',
    uses: 'Items',
    items: 'Used by',
    settle: 'Settle time',
    sourceLabel: { token: 'Token', derived: 'Computed from a token', provisional: 'Provisional' },
    more: (n: number) => `and ${n} more`,
    unit: '',
    springValue: (s: typeof SPRING) =>
      `Stiffness ${s.stiffness} · damping ${s.damping} · mass ${s.mass}`,
    prefix: '/en',
  },
} as const;
type Text = (typeof TEXT)[Lang];

const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const cssVar = (ref: string) => `--tl-${ref.replaceAll('.', '-')}`;
/** 검색어 비교: 대소문자 · 띄어쓰기 · 구분 기호를 무시한다("바텀 시트" = "바텀시트") */
const fold = (text: string) => text.toLowerCase().replace(/[\s/·&-]+/g, '');

const names = (item: MotionItem, lang: Lang) =>
  lang === 'en'
    ? { main: item.nameEn, sub: item.nameKo, subLang: 'ko' }
    : { main: item.nameKo, sub: item.nameEn, subLang: 'en' };

function timingLabel(timing: MotionTiming, values: MotionValues, t: Text) {
  if (timing.duration === 'linked') return t.linked;
  const time = `${values.durations[timing.duration].ms}ms`;
  return timing.duration === 'spring' ? `${t.spring} ${time}` : `${time} · ${timing.easing}`;
}

function Meta({ item, values, t }: { item: MotionItem; values: MotionValues; t: Text }) {
  return (
    <ul className="tl-site-motion-meta">
      <li>{t.trigger[item.trigger]}</li>
      <li>{timingLabel(item, values, t)}</li>
      <li>{t.platform[item.platform]}</li>
      <li data-tier={item.tier}>{t.tier[item.tier]}</li>
    </ul>
  );
}

function Card({
  item,
  values,
  lang,
  onOpen,
}: {
  item: MotionItem;
  values: MotionValues;
  lang: Lang;
  onOpen: (item: MotionItem) => void;
}) {
  const t = TEXT[lang];
  const stage = useRef<MotionStageHandle>(null);
  const pointer = useRef('mouse');
  const name = names(item, lang);
  const playable = DEMOS[item.id]?.mode !== 'loop';
  // 터치 화면에는 호버가 없다. 그림을 누르면 재생하고 글자를 누르면 상세를 연다
  const press = (event: MouseEvent<HTMLButtonElement>) => {
    const onStage = (event.target as Element).closest('.tl-site-m-stage');
    if (playable && onStage && pointer.current === 'touch') stage.current?.play();
    else onOpen(item);
  };
  return (
    <li
      className="tl-site-motion-card"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') stage.current?.play();
      }}
    >
      <button
        type="button"
        className="tl-site-motion-card__open"
        id={`motion-${item.id}`}
        aria-haspopup="dialog"
        onPointerDown={(event) => {
          pointer.current = event.pointerType;
        }}
        onClick={press}
      >
        <MotionStage ref={stage} item={item} values={values} />
        <span className="tl-site-motion-card__name">
          <strong>{name.main}</strong>
          <span lang={name.subLang}>{name.sub}</span>
        </span>
        <span className="tl-site-motion-card__usage">{item.usage[lang]}</span>
      </button>
      {playable && (
        <button
          type="button"
          className="tl-site-motion-card__play"
          aria-label={t.playOf(name.main)}
          onClick={() => stage.current?.play()}
        >
          <Icon name="play" size={16} />
        </button>
      )}
      <Meta item={item} values={values} t={t} />
    </li>
  );
}

function Detail({ item, values, lang }: { item: MotionItem; values: MotionValues; lang: Lang }) {
  const t = TEXT[lang];
  const stage = useRef<MotionStageHandle>(null);
  const [slow, setSlow] = useState(false);
  const playable = DEMOS[item.id]?.mode !== 'loop';
  // 열리면 한 번 재생한다
  useEffect(() => {
    const id = window.setTimeout(() => stage.current?.play(), PLAYBACK.gap);
    return () => window.clearTimeout(id);
  }, [item.id]);
  const also = [...new Set(item.also ?? [])].map((key) => `${values.durations[key].ms}ms`);
  return (
    <div className="tl-site-motion-detail">
      <div className="tl-site-motion-detail__demo">
        <MotionStage ref={stage} item={item} values={values} slow={slow} />
        <div className="tl-site-motion-detail__controls">
          {playable && (
            <Button icon="play" size="sm" onPress={() => stage.current?.play()}>
              {t.play}
            </Button>
          )}
          <Switch size="sm" checked={slow} onChange={setSlow}>
            {t.slow}
          </Switch>
        </div>
      </div>
      <div className="tl-site-motion-detail__info">
        <p className="tl-site-motion-detail__usage">{item.usage[lang]}</p>
        <Meta item={item} values={values} t={t} />
        <dl className="tl-site-motion-facts">
          <div>
            <dt>{t.when}</dt>
            <dd>{item.when[lang]}</dd>
          </div>
          <div>
            <dt>{t.avoid}</dt>
            <dd>{item.avoid[lang]}</dd>
          </div>
          <div>
            <dt>{t.timing}</dt>
            <dd>
              {item.exit ? `${t.enter} ` : ''}
              {timingLabel(item, values, t)}
              {item.exit && ` / ${t.exit} ${timingLabel(item.exit, values, t)}`}
              {also.length > 0 && ` / ${t.also} ${also.join(' · ')}`}
            </dd>
          </div>
          {item.relatedComponent && (
            <div>
              <dt>{t.component}</dt>
              <dd>
                <Link
                  href={withBase(`${t.prefix}/docs/components/${kebab(item.relatedComponent)}/`)}
                >
                  {item.relatedComponent}
                </Link>
              </dd>
            </div>
          )}
          {(item.notes || item.origin) && (
            <div>
              <dt>{t.notes}</dt>
              <dd>
                {item.notes?.[lang]}
                {item.notes && item.origin ? ' ' : ''}
                {item.origin && t.existing}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}

/** 가속 곡선을 작은 그림으로. 가로가 시간, 세로가 진행 */
const CURVE = { width: 40, height: 24 } as const;
/** CSS 키워드 ease-in-out의 정의(CSS Easing Functions) */
const EASE_IN_OUT = [0.42, 0, 0.58, 1] as const;
function curvePath(css: string) {
  const x = (v: number) => (v * CURVE.width).toFixed(2);
  const y = (v: number) => ((1 - v) * CURVE.height).toFixed(2);
  const bezier = (p: readonly number[]) =>
    `M${x(0)} ${y(0)}C${x(p[0] ?? 0)} ${y(p[1] ?? 0)} ${x(p[2] ?? 1)} ${y(p[3] ?? 1)} ${x(1)} ${y(1)}`;
  if (css.startsWith('cubic-bezier')) return bezier((css.match(/-?[\d.]+/g) ?? []).map(Number));
  if (css === 'ease-in-out') return bezier(EASE_IN_OUT);
  if (css.startsWith('steps')) return `M${x(0)} ${y(0)}H${x(1)}V${y(1)}`;
  return `M${x(0)} ${y(0)}L${x(1)} ${y(1)}`;
}

interface UsageRow<K> {
  keys: K[];
  value: string;
  order: number;
  source: MotionSource;
  ref?: string;
  items: MotionItem[];
}

/** 데모가 쓴 값을 값별로 묶고 쓰는 항목을 센다 */
function usage(values: MotionValues) {
  const durations = new Map<number, UsageRow<DurationKey>>();
  const easings = new Map<string, UsageRow<EasingKey>>();
  const spring: MotionItem[] = [];
  for (const item of MOTION_CATALOG) {
    const durationKeys = new Set([item.duration, item.exit?.duration, ...(item.also ?? [])]);
    const easingKeys = new Set([item.easing, item.exit?.easing, item.alsoEasing]);
    if (durationKeys.has('spring') || easingKeys.has('spring')) spring.push(item);
    for (const key of durationKeys) {
      if (!key || key === 'linked' || key === 'spring') continue;
      const v = values.durations[key];
      const row = durations.get(v.ms) ?? {
        keys: [],
        value: `${v.ms}ms`,
        order: v.ms,
        source: v.source,
        ref: v.ref,
        items: [],
      };
      if (!row.keys.includes(key)) row.keys.push(key);
      if (!row.items.includes(item)) row.items.push(item);
      durations.set(v.ms, row);
    }
    for (const key of easingKeys) {
      if (!key || key === 'spring') continue;
      const v = values.easings[key];
      const row = easings.get(v.css) ?? {
        keys: [],
        value: v.css,
        order: 0,
        source: v.source,
        ref: v.ref,
        items: [],
      };
      if (!row.keys.includes(key)) row.keys.push(key);
      if (!row.items.includes(item)) row.items.push(item);
      easings.set(v.css, row);
    }
  }
  return {
    durations: [...durations.values()].sort((a, b) => a.order - b.order),
    easings: [...easings.values()].sort((a, b) => b.items.length - a.items.length),
    spring,
  };
}

/** 쓰는 항목 이름: 앞의 몇 개만 적고 나머지는 수로 */
const LISTED = 5;
function itemNames(items: MotionItem[], lang: Lang, t: Text) {
  const listed = items.slice(0, LISTED).map((item) => names(item, lang).main);
  const rest = items.length - listed.length;
  return listed.join(' · ') + (rest > 0 ? ` ${t.more(rest)}` : '');
}

function Source({ row, t }: { row: UsageRow<unknown>; t: Text }) {
  if (row.source === 'provisional') return <>{t.sourceLabel.provisional}</>;
  // 계산값의 식은 '토큰 이름 × 배수' 꼴이다
  const [ref = '', times] = (row.ref ?? '').split(' × ');
  return (
    <>
      {t.sourceLabel[row.source]} <code>{cssVar(ref)}</code>
      {times ? ` × ${times}` : ''}
    </>
  );
}

function Values({ values, lang }: { values: MotionValues; lang: Lang }) {
  const t = TEXT[lang];
  const rows = useMemo(() => usage(values), [values]);
  const count = (items: MotionItem[]) => `${items.length}${t.unit}`;
  return (
    <section className="tl-site-motion-values" aria-labelledby="motion-values">
      <h2 id="motion-values">{t.valuesTitle}</h2>
      <p>{t.valuesLead}</p>
      <h3 id="motion-values-duration">{t.durations}</h3>
      <div
        className="tl-site-table-wrap"
        tabIndex={0}
        role="region"
        aria-labelledby="motion-values-duration"
      >
        <table className="tl-site-table">
          <thead>
            <tr>
              <th scope="col">{t.name}</th>
              <th scope="col">{t.value}</th>
              <th scope="col">{t.source}</th>
              <th scope="col">{t.uses}</th>
              <th scope="col">{t.items}</th>
            </tr>
          </thead>
          <tbody>
            {rows.durations.map((row) => (
              <tr key={row.value}>
                <td>
                  <code>{row.keys.join(' · ')}</code>
                </td>
                <td className="tl-site-mono">{row.value}</td>
                <td>
                  <Source row={row} t={t} />
                </td>
                <td className="tl-site-mono">{count(row.items)}</td>
                <td>{itemNames(row.items, lang, t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 id="motion-values-easing">{t.easings}</h3>
      <div
        className="tl-site-table-wrap"
        tabIndex={0}
        role="region"
        aria-labelledby="motion-values-easing"
      >
        <table className="tl-site-table">
          <thead>
            <tr>
              <th scope="col">{t.name}</th>
              <th scope="col">{t.curve}</th>
              <th scope="col">{t.value}</th>
              <th scope="col">{t.source}</th>
              <th scope="col">{t.uses}</th>
              <th scope="col">{t.items}</th>
            </tr>
          </thead>
          <tbody>
            {rows.easings.map((row) => (
              <tr key={row.value}>
                <td>
                  <code>{row.keys.join(' · ')}</code>
                </td>
                <td>
                  <svg
                    className="tl-site-motion-curve"
                    viewBox={`0 0 ${CURVE.width} ${CURVE.height}`}
                    aria-hidden="true"
                  >
                    <path d={curvePath(row.value)} />
                  </svg>
                </td>
                <td className="tl-site-mono">{row.value}</td>
                <td>
                  <Source row={row} t={t} />
                </td>
                <td className="tl-site-mono">{count(row.items)}</td>
                <td>{itemNames(row.items, lang, t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 id="motion-values-spring">{t.spring}</h3>
      <div
        className="tl-site-table-wrap"
        tabIndex={0}
        role="region"
        aria-labelledby="motion-values-spring"
      >
        <table className="tl-site-table">
          <thead>
            <tr>
              <th scope="col">{t.value}</th>
              <th scope="col">{t.settle}</th>
              <th scope="col">{t.source}</th>
              <th scope="col">{t.uses}</th>
              <th scope="col">{t.items}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t.springValue(SPRING)}</td>
              <td className="tl-site-mono">{values.durations.spring.ms}ms</td>
              <td>{t.sourceLabel.provisional}</td>
              <td className="tl-site-mono">{count(rows.spring)}</td>
              <td>{itemNames(rows.spring, lang, t)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function MotionCatalog({
  lang = 'ko',
  tokens,
}: {
  lang?: Lang;
  tokens: TokenValues;
}) {
  const t = TEXT[lang];
  const values = useMemo(() => resolveMotion(tokens), [tokens]);
  const [category, setCategory] = useState<MotionCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<MotionItem | null>(null);

  const shown = useMemo(() => {
    const q = fold(query);
    return MOTION_CATALOG.filter(
      (item) =>
        (category === 'all' || item.category === category) &&
        (!q || fold(`${item.nameKo} ${item.nameEn} ${item.id}`).includes(q)),
    );
  }, [category, query]);

  const tabs = useMemo(
    () => [
      { value: 'all', label: t.all },
      ...CATEGORIES.map((c) => ({ value: c.id, label: c[lang] })),
    ],
    [lang, t],
  );
  const title = detail ? names(detail, lang) : null;

  const body = (
    <div className="tl-site-motion not-content">
      <div className="tl-site-motion-tools">
        <Tabs
          items={tabs}
          value={category}
          onChange={(value) => setCategory(value as MotionCategory | 'all')}
          label={t.filter}
          size="sm"
        />
        <div className="tl-site-motion-search">
          <Input
            type="search"
            icon="search"
            size="sm"
            value={query}
            onChange={setQuery}
            placeholder={t.searchHint}
            label={t.search}
            clearable
          />
        </div>
      </div>
      <p className="tl-site-motion-count" role="status">
        {t.count(shown.length, MOTION_CATALOG.length)}
      </p>
      {shown.length > 0 ? (
        <ul className="tl-site-motion-grid" aria-label={t.list}>
          {shown.map((item) => (
            <Card
              key={item.id}
              item={item}
              values={values}
              lang={lang}
              onOpen={(next) => {
                setDetail(next);
                setOpen(true);
              }}
            />
          ))}
        </ul>
      ) : (
        <p className="tl-site-motion-empty">{t.empty}</p>
      )}
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={title?.main ?? ''}
        description={title?.sub}
        size="lg"
      >
        {detail && <Detail key={detail.id} item={detail} values={values} lang={lang} />}
      </Dialog>
      <Values values={values} lang={lang} />
    </div>
  );
  return lang === 'en' ? <TrellisProvider locale="en">{body}</TrellisProvider> : body;
}
