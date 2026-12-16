// 서버 페이지 목록 조건(PR-67): 조건 칸 종류 · 조건 ↔ 주소 질의 변환. 웹 · 네이티브가 같은 규칙으로 쓰는 순수 함수다.
// 상태를 들고 주소와 맞추는 훅(useListState)과 결과를 받아 오는 훅(useListQuery)은 react에 있다.
// 주소 모양: ?q=한씨&status=active,reported&period=2026-11-01~2026-11-30&sort=-createdAt&page=3&size=50
// 기본값과 같은 값은 쓰지 않는다. 모르는 값 · 틀린 값은 버리고 그 칸만 기본값으로 연다.
import { formatDate } from './format.js';

/** 정렬(DataGridSort와 같은 모양) */
export interface ListSort {
  key: string;
  direction: 'asc' | 'desc';
}

/** 기간(PeriodPicker 값과 같은 모양) */
export interface ListDateRange {
  from: string;
  to: string;
}

/**
 * 목록 조건 한 칸. V = 들고 있는 값, In = 입력 컴포넌트가 onChange로 보내는 값.
 * listField.text · oneOf · value · date · manyOf · dateRange로 만든다
 */
export interface ListField<V, In = V> {
  readonly kind: 'text' | 'one' | 'many' | 'range';
  /** 기본값. 이 값이면 주소에 쓰지 않고 바꾼 조건 수에 세지 않는다 */
  readonly initial: V;
  /** true면 훅의 apply와 상관없이 고르면 바로 적용(검색어는 입력이 멈춘 뒤) */
  readonly instant?: boolean;
  /** 입력이 보낸 값 → 값. 모르는 값은 기본값 */
  coerce(input: In): V;
  /** 적용할 때 다듬는다(검색어 앞뒤 빈칸) */
  clean(value: V): V;
  /** 주소 값 → 값. 틀리면 undefined(기본값으로 연다) */
  parse(raw: string): V | undefined;
  /** 값 → 주소 값. 기본값이면 null(주소에 쓰지 않는다) */
  format(value: V): string | null;
  /** 같은 조건인지(여러 개 고르기는 순서를 보지 않는다) */
  equal(a: V, b: V): boolean;
}

// 칸마다 V · In이 달라 모아 둘 때는 어떤 칸이든 받는다(메서드 매개변수는 양방향으로 맞춰 본다)
export type ListFields = Readonly<Record<string, ListField<unknown, unknown>>>;
/** 칸 정의 → 조건 값 객체 */
export type ListFilters<F extends ListFields> = {
  readonly [K in keyof F]: F[K] extends ListField<infer V, unknown> ? V : never;
};
/** 그 칸의 입력이 보내는 값 */
export type ListFieldInput<F extends ListFields, K extends keyof F> =
  F[K] extends ListField<unknown, infer In> ? In : never;

/** 적용한 조건 · 쪽 · 정렬 = 서버에 보낼 질의 */
export interface ListQuery<Filters> {
  readonly filters: Filters;
  /** 1부터 */
  readonly page: number;
  readonly pageSize: number;
  readonly sort: ListSort | null;
}

export interface ListQueryOptions<F extends ListFields> {
  /** 조건 칸. 이름이 주소 질의 이름이다(page · size · sort는 쓸 수 없다) */
  fields: F;
  /** 처음 정렬 · 쪽 크기(기본 20) */
  defaults?: { sort?: ListSort | null; pageSize?: number };
  /** 고를 수 있는 쪽 크기. 있으면 주소의 size가 여기 없을 때 기본값으로 연다 */
  pageSizeOptions?: readonly number[];
  /** 정렬할 수 있는 열. 있으면 주소의 sort가 여기 없을 때 기본값으로 연다 */
  sortKeys?: readonly string[];
}

/** 주소 질의: 'a=1&b=2' · URLSearchParams · 객체(useScreenParams · 라우터 값) */
export type ListParamsInput =
  string | URLSearchParams | Readonly<Record<string, string | undefined>>;

/** 쪽 · 쪽 크기 · 정렬이 쓰는 주소 질의 이름 */
export const LIST_QUERY_KEYS = { page: 'page', size: 'size', sort: 'sort' } as const;
/** 쪽 크기 기본값 */
export const LIST_PAGE_SIZE = 20;
/** 쪽 크기 상한(pageSizeOptions가 없을 때 주소 값을 믿는 끝) */
const MAX_PAGE_SIZE = 1000;

interface FieldOptions {
  /** 고르면 바로 적용(검색어는 입력이 멈춘 뒤) */
  instant?: boolean;
}

const isDate = (s: unknown): s is string =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && formatDate(s) === s;
const sameSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((v) => b.includes(v));
const sameRange = (a: ListDateRange | null, b: ListDateRange | null) =>
  a === b || (!!a && !!b && a.from === b.from && a.to === b.to);

/** 조건 칸 만들기 */
export const listField = {
  /** 검색어(Input). 적용할 때 앞뒤 빈칸을 뺀다 */
  text(options: FieldOptions & { initial?: string } = {}): ListField<string, string> {
    const initial = (options.initial ?? '').trim();
    return {
      kind: 'text',
      initial,
      instant: options.instant ?? false,
      coerce: (v) => (typeof v === 'string' ? v : initial),
      clean: (v) => v.trim(),
      parse: (raw) => raw.trim(),
      format: (v) => (v.trim() === initial ? null : v.trim()),
      equal: (a, b) => a.trim() === b.trim(),
    };
  },

  /** 하나 고르기(Select · SegmentedControl). values 밖의 값은 기본값 */
  oneOf<const T extends string>(
    values: readonly T[],
    options: FieldOptions & { initial?: T | null } = {},
  ): ListField<T | null, string | null> {
    const initial = options.initial ?? null;
    const known = (v: unknown): v is T => typeof v === 'string' && values.includes(v as T);
    return {
      kind: 'one',
      initial,
      instant: options.instant ?? false,
      coerce: (v) => (known(v) ? v : initial),
      clean: (v) => v,
      // 기본값이 있는데 비운 상태는 빈 값으로 남긴다(sort=와 같은 규칙)
      parse: (raw) => (known(raw) ? raw : raw === '' && initial !== null ? null : undefined),
      format: (v) => (v === initial ? null : (v ?? '')),
      equal: (a, b) => a === b,
    };
  },

  /**
   * 값 목록 없이 하나 고르기(서버에서 오는 담당자 id · 앨범 id처럼 미리 정할 수 없는 값, PR-69).
   * 빈 값이 아닌 글자를 받는다. accept가 있으면 그것이 받는 값만, 모르는 값은 기본값
   */
  value(
    options: FieldOptions & { initial?: string | null; accept?: (value: string) => boolean } = {},
  ): ListField<string | null, string | null> {
    const initial = options.initial ?? null;
    const accept = options.accept;
    const known = (v: unknown): v is string =>
      typeof v === 'string' && v !== '' && (!accept || accept(v));
    return {
      kind: 'one',
      initial,
      instant: options.instant ?? false,
      coerce: (v) => (v === null ? null : known(v) ? v : initial),
      clean: (v) => v,
      parse: (raw) => (known(raw) ? raw : raw === '' && initial !== null ? null : undefined),
      format: (v) => (v === initial ? null : (v ?? '')),
      equal: (a, b) => a === b,
    };
  },

  /** 날짜 하나(DateField). 주소에는 YYYY-MM-DD. 틀린 날짜는 기본값(PR-69) */
  date(
    options: FieldOptions & { initial?: string | null } = {},
  ): ListField<string | null, string | null> {
    return listField.value({ ...options, accept: isDate });
  },

  /** 여러 개 고르기(MultiSelect). 주소에는 쉼표로 잇는다(값에 쉼표를 쓰지 않는다) */
  manyOf<const T extends string>(
    values: readonly T[],
    options: FieldOptions & { initial?: readonly T[] } = {},
  ): ListField<readonly T[], readonly string[]> {
    const known = (v: unknown): v is T => typeof v === 'string' && values.includes(v as T);
    const pick = (list: readonly unknown[]): readonly T[] => [...new Set(list.filter(known))];
    const initial = pick(options.initial ?? []);
    return {
      kind: 'many',
      initial,
      instant: options.instant ?? false,
      coerce: (v) => (Array.isArray(v) ? pick(v) : initial),
      clean: (v) => v,
      parse: (raw) => {
        if (raw === '') return [];
        const list = pick(raw.split(','));
        return list.length > 0 ? list : undefined;
      },
      format: (v) => (sameSet(v, initial) ? null : v.join(',')),
      equal: sameSet,
    };
  },

  /** 기간(PeriodPicker). 주소에는 from~to. 날짜가 틀리면 기본값, 거꾸로면 바로 놓는다 */
  dateRange(
    options: FieldOptions & { initial?: ListDateRange | null } = {},
  ): ListField<ListDateRange | null, ListDateRange | null> {
    const fix = (v: unknown): ListDateRange | null | undefined => {
      if (v === null) return null;
      const r = v as Partial<ListDateRange> | undefined;
      if (!r || !isDate(r.from) || !isDate(r.to)) return undefined;
      return r.from <= r.to ? { from: r.from, to: r.to } : { from: r.to, to: r.from };
    };
    const initial = fix(options.initial ?? null) ?? null;
    return {
      kind: 'range',
      initial,
      instant: options.instant ?? false,
      coerce: (v) => {
        const r = fix(v);
        return r === undefined ? initial : r;
      },
      clean: (v) => v,
      parse: (raw) => {
        if (raw === '') return initial === null ? undefined : null;
        const [from, to, ...rest] = raw.split('~');
        return rest.length > 0 ? undefined : (fix({ from, to }) ?? undefined);
      },
      format: (v) => (sameRange(v, initial) ? null : v ? `${v.from}~${v.to}` : ''),
      equal: sameRange,
    };
  },
};

function toRecord(input: ListParamsInput | undefined): Record<string, string> {
  if (input == null) return {};
  if (typeof input === 'string' || input instanceof URLSearchParams)
    return Object.fromEntries(new URLSearchParams(input));
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) if (typeof v === 'string') out[k] = v;
  return out;
}

function checkFields(fields: ListFields) {
  const reserved = Object.values(LIST_QUERY_KEYS) as string[];
  for (const name of Object.keys(fields))
    if (reserved.includes(name))
      throw new Error(`listQuery: 조건 칸 이름 "${name}"은 쪽 · 정렬이 쓴다. 다른 이름을 쓴다`);
}

const defaultSort = <F extends ListFields>(o: ListQueryOptions<F>) => o.defaults?.sort ?? null;
const defaultSize = <F extends ListFields>(o: ListQueryOptions<F>) =>
  o.defaults?.pageSize ?? o.pageSizeOptions?.[0] ?? LIST_PAGE_SIZE;
const sameSort = (a: ListSort | null, b: ListSort | null) =>
  a === b || (!!a && !!b && a.key === b.key && a.direction === b.direction);

/** 조건 칸마다 기본값 */
export function initialListFilters<F extends ListFields>(fields: F): ListFilters<F> {
  const out: Record<string, unknown> = {};
  for (const [name, f] of Object.entries(fields)) out[name] = f.initial;
  return out as ListFilters<F>;
}

/** 아무 조건도 바꾸지 않은 첫 질의 */
export function initialListQuery<F extends ListFields>(
  options: ListQueryOptions<F>,
): ListQuery<ListFilters<F>> {
  return {
    filters: initialListFilters(options.fields),
    page: 1,
    pageSize: defaultSize(options),
    sort: defaultSort(options),
  };
}

/** 주소 질의 → 질의. 틀린 칸만 기본값으로 */
export function readListQuery<F extends ListFields>(
  options: ListQueryOptions<F>,
  params: ListParamsInput | undefined,
): ListQuery<ListFilters<F>> {
  checkFields(options.fields);
  const p = toRecord(params);
  const base = initialListQuery(options);
  const filters: Record<string, unknown> = { ...base.filters };
  for (const [name, f] of Object.entries(options.fields)) {
    const raw = p[name];
    if (raw === undefined) continue;
    const v = f.parse(raw);
    if (v !== undefined) filters[name] = v;
  }
  const pageRaw = p[LIST_QUERY_KEYS.page];
  const page = pageRaw && /^\d+$/.test(pageRaw) && Number(pageRaw) >= 1 ? Number(pageRaw) : 1;
  const sizeRaw = p[LIST_QUERY_KEYS.size];
  const size = sizeRaw && /^\d+$/.test(sizeRaw) ? Number(sizeRaw) : NaN;
  const sizeOk = options.pageSizeOptions
    ? options.pageSizeOptions.includes(size)
    : size >= 1 && size <= MAX_PAGE_SIZE;
  return {
    filters: filters as ListFilters<F>,
    page,
    pageSize: sizeOk ? size : base.pageSize,
    sort: parseSort(p[LIST_QUERY_KEYS.sort], options.sortKeys, base.sort),
  };
}

function parseSort(
  raw: string | undefined,
  keys: readonly string[] | undefined,
  fallback: ListSort | null,
): ListSort | null {
  if (raw === undefined) return fallback;
  if (raw === '') return null;
  const desc = raw.startsWith('-');
  const key = desc ? raw.slice(1) : raw;
  if (!key || (keys && !keys.includes(key))) return fallback;
  return { key, direction: desc ? 'desc' : 'asc' };
}

/**
 * 질의 → 주소 질의 값. base(지금 주소 값)에서 목록이 쓰는 이름만 바꾸고 나머지(id · tab)는 둔다.
 * 기본값과 같은 값은 쓰지 않는다
 */
export function writeListQuery<F extends ListFields>(
  options: ListQueryOptions<F>,
  query: ListQuery<ListFilters<F>>,
  base?: ListParamsInput,
): Record<string, string> {
  const out = toRecord(base);
  const filters = query.filters as Record<string, unknown>;
  for (const [name, f] of Object.entries(options.fields)) {
    delete out[name];
    const raw = f.format(filters[name]);
    if (raw !== null) out[name] = raw;
  }
  for (const k of Object.values(LIST_QUERY_KEYS)) delete out[k];
  const sort = defaultSort(options);
  if (!sameSort(query.sort, sort))
    out[LIST_QUERY_KEYS.sort] = query.sort
      ? `${query.sort.direction === 'desc' ? '-' : ''}${query.sort.key}`
      : '';
  if (query.pageSize !== defaultSize(options)) out[LIST_QUERY_KEYS.size] = String(query.pageSize);
  if (query.page > 1) out[LIST_QUERY_KEYS.page] = String(query.page);
  return out;
}

/**
 * 질의를 한 줄 글자로(목록이 쓰는 이름만, 이름 순). 같은 질의면 같은 글자다.
 * 다시 가져올지 판단 · 캐시 키에 쓴다
 */
export function listQueryKey<F extends ListFields>(
  options: ListQueryOptions<F>,
  query: ListQuery<ListFilters<F>>,
): string {
  const q = new URLSearchParams(writeListQuery(options, query));
  q.sort();
  return q.toString();
}

/** 주소 질의 값 → 'a=1&b=2'. 쉼표 · 물결은 그대로 두어 주소가 읽기 쉽다 */
export function listSearchString(params: Readonly<Record<string, string>>): string {
  return Object.entries(params)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v).replace(/%2C/gi, ',')}`)
    .join('&');
}

/** 기본값에서 바꾼 조건 수(FilterBar activeCount) */
export function countListFilters<F extends ListFields>(fields: F, filters: ListFilters<F>): number {
  const values = filters as Record<string, unknown>;
  return Object.entries(fields).filter(([name, f]) => !f.equal(values[name], f.initial)).length;
}

/** 전체 건수 · 쪽 크기 → 쪽 수(최소 1) */
export function listPageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(Math.max(0, total) / Math.max(1, pageSize)));
}
