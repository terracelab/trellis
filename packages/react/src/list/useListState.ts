'use client';
// 서버 페이지 목록 상태(PR-67): 조건 초안 · 적용한 조건 · 쪽 · 정렬 · 쪽 크기를 들고 주소 질의와 맞춘다.
// 데이터를 가져오지 않는다. query를 앱의 데이터 라이브러리에 넘기거나 useListQuery를 쓴다.
// 적용한 질의는 주소에서 읽는다(새로 고침 · 뒤로 가기 · 주소 공유에서 같은 목록). 질의 변환은 contracts list-query
import {
  countListFilters,
  initialListFilters,
  listQueryKey,
  listSearchString,
  readListQuery,
  writeListQuery,
  type ListFieldInput,
  type ListFields,
  type ListFilters,
  type ListParamsInput,
  type ListQuery,
  type ListQueryOptions,
  type ListSort,
} from '@terracelab/trellis-contracts';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseListStateOptions<F extends ListFields> extends ListQueryOptions<F> {
  /**
   * submit = 조회 단추 · Enter(FilterBar onSearch)로 적용(기본), instant = 고르면 바로 적용(검색어는 입력이 멈춘 뒤).
   * 칸마다 listField.*({ instant: true })로 바로 적용을 켤 수 있다. 검색 단추가 없는 한 줄 FilterBar는 instant를 쓴다
   */
  apply?: 'submit' | 'instant';
  /**
   * 지금 주소 질의(라우터의 searchParams · 블록의 useScreenParams()). onParamsChange와 함께 준다.
   * 둘 다 없으면 브라우저 주소(location.search)를 읽고 history로 쓴다
   */
  params?: ListParamsInput;
  /**
   * 주소를 바꿀 때(라우터의 setSearchParams · navigate). next는 지금 주소에 목록 값만 바꾼 전체 값이다.
   * replace = 뒤로 가기 기록을 남기지 않는다(쪽 크기 · 검색어 바로 적용 · 넘친 쪽 바로잡기)
   */
  onParamsChange?: (next: Record<string, string>, options: { replace: boolean }) => void;
  /** 검색어를 바로 적용할 때 입력이 멈춘 뒤 기다리는 시간(ms). 기본 300 */
  debounceMs?: number;
}

/** 조건 입력에 펼쳐 주는 값: <Select {...list.field('status')} /> */
export interface ListFieldBinding<V, In> {
  name: string;
  value: V;
  onChange: (value: In) => void;
}

export interface ListState<F extends ListFields> {
  /** 적용한 조건 · 쪽 · 정렬(서버에 보낼 질의) */
  query: ListQuery<ListFilters<F>>;
  /** query를 한 줄 글자로(같은 질의면 같은 글자). 데이터 라이브러리의 키로 쓴다 */
  queryKey: string;
  /** 입력 중인 조건(적용 전) */
  draft: ListFilters<F>;
  /** 조건 입력에 펼칠 name · value · onChange */
  field<K extends keyof F & string>(
    name: K,
  ): ListFieldBinding<ListFilters<F>[K], ListFieldInput<F, K>>;
  /** 초안을 적용하고 1쪽으로 */
  apply(): void;
  /** 조건을 모두 기본값으로(정렬 · 쪽 크기는 둔다) */
  reset(): void;
  /** 한 칸만 기본값으로 */
  clear(name: keyof F & string): void;
  setPage(page: number, options?: { replace?: boolean }): void;
  /** 쪽 크기를 바꾸고 1쪽으로(뒤로 가기 기록을 남기지 않는다) */
  setPageSize(pageSize: number): void;
  /** 정렬을 바꾸고 1쪽으로 */
  setSort(sort: ListSort | null): void;
  /** 적용한 조건 가운데 기본값에서 바꾼 칸 수 */
  activeCount: number;
  /** <FilterBar {...list.filterBar}> */
  filterBar: {
    onSearch: () => void;
    onReset: () => void;
    onClearFilter: (name: string) => void;
    activeCount: number;
  };
  /** <DataGrid {...list.grid}> */
  grid: {
    sort: ListSort | null;
    onSortChange: (sort: ListSort | null) => void;
    filtered: boolean;
  };
  /** <Pagination {...list.pagination}> */
  pagination: {
    page: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: number) => void;
    pageSizeOptions?: readonly number[];
  };
}

const DEBOUNCE_MS = 300;

const browserSearch = () => (typeof window === 'undefined' ? '' : window.location.search);

/** 조건 칸 값만 한 줄 글자로(쪽 · 정렬과 상관없이 조건이 바뀌었는지 본다) */
function filtersKeyOf<F extends ListFields>(fields: F, filters: ListFilters<F>): string {
  const values = filters as Record<string, unknown>;
  return JSON.stringify(Object.entries(fields).map(([name, f]) => f.format(values[name])));
}

/**
 * 목록 상태 + 주소 동기화. 데이터 가져오기는 하지 않는다.
 *   const list = useListState({ fields: { q: listField.text(), status: listField.oneOf(STATUS) } });
 *   useQuery({ queryKey: ['albums', list.queryKey], queryFn: () => api.albums(list.query) });
 */
export function useListState<F extends ListFields>(options: UseListStateOptions<F>): ListState<F> {
  const opts = useRef(options);
  opts.current = options;
  const { fields, params, onParamsChange } = options;

  // 주소: 라우터가 넘기면 그것, 아니면 브라우저 주소(뒤로 가기 popstate를 따라간다)
  const [ownSearch, setOwnSearch] = useState<ListParamsInput>(() => params ?? browserSearch());
  const routed = onParamsChange !== undefined;
  useEffect(() => {
    if (routed || typeof window === 'undefined') return;
    const sync = () => setOwnSearch(window.location.search);
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [routed]);
  const current: ListParamsInput = routed ? (params ?? '') : ownSearch;

  const query = readListQuery(options, current);
  const queryKey = listQueryKey(options, query);
  const queryRef = useRef(query);
  queryRef.current = query;
  const currentRef = useRef(current);
  currentRef.current = current;

  // 초안: 적용한 조건이 바뀌면(적용 · 뒤로 가기 · 주소) 그 값으로 다시 맞춘다. 쪽 · 정렬만 바뀌면 둔다
  const filtersKey = filtersKeyOf(fields, query.filters);
  const [draftState, setDraftState] = useState({ key: filtersKey, draft: query.filters });
  let draft = draftState.draft;
  if (draftState.key !== filtersKey) {
    draft = query.filters;
    setDraftState({ key: filtersKey, draft });
  }
  // 초안을 바꾼다. applied가 있으면 이 훅이 직접 적용한 조건이라 기준 키를 함께 옮긴다
  // (그래야 위의 '바깥에서 바뀌면 다시 맞추기'가 입력 중인 다른 칸 초안을 지우지 않는다)
  const setDraft = useCallback(
    (update: (d: ListFilters<F>) => ListFilters<F>, applied?: ListFilters<F>) =>
      setDraftState((s) => ({
        key: applied ? filtersKeyOf(opts.current.fields, applied) : s.key,
        draft: update(s.draft),
      })),
    [],
  );

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => cancelTimer, []);

  /** 새 질의를 주소에 쓴다. 같은 질의면 쓰지 않는다(뒤로 가기 기록이 겹치지 않게) */
  const commit = useCallback((next: ListQuery<ListFilters<F>>, replace: boolean) => {
    const o = opts.current;
    if (listQueryKey(o, next) === listQueryKey(o, queryRef.current)) return;
    const nextParams = writeListQuery(o, next, currentRef.current);
    if (o.onParamsChange) {
      o.onParamsChange(nextParams, { replace });
      return;
    }
    if (typeof window === 'undefined') return;
    const search = listSearchString(nextParams);
    const url = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
    if (replace) window.history.replaceState(window.history.state, '', url);
    else window.history.pushState(window.history.state, '', url);
    setOwnSearch(search);
  }, []);

  const cleanFilters = (filters: ListFilters<F>): ListFilters<F> => {
    const out: Record<string, unknown> = {};
    const values = filters as Record<string, unknown>;
    for (const [name, f] of Object.entries(opts.current.fields)) out[name] = f.clean(values[name]);
    return out as ListFilters<F>;
  };

  const apply = () => {
    cancelTimer();
    const filters = cleanFilters(draftState.draft);
    setDraft(() => filters, filters);
    commit({ ...queryRef.current, filters, page: 1 }, false);
  };

  /** 한 칸만 적용한다(바로 적용 칸 · 칩 해제). 다른 칸의 초안은 둔다 */
  const applyOne = (name: string, value: unknown, replace: boolean) => {
    const f = opts.current.fields[name];
    if (!f) return;
    const q = queryRef.current;
    const filters = { ...q.filters, [name]: f.clean(value) };
    setDraft((d) => ({ ...d, [name]: value }), filters);
    commit({ ...q, filters, page: 1 }, replace);
  };

  const reset = () => {
    cancelTimer();
    const filters = initialListFilters(opts.current.fields);
    setDraft(() => filters, filters);
    commit({ ...queryRef.current, filters, page: 1 }, false);
  };

  const clear = (name: keyof F & string) => {
    const f = opts.current.fields[name];
    if (!f) return;
    cancelTimer();
    applyOne(name, f.initial, false);
  };

  const field = <K extends keyof F & string>(name: K) => {
    const f = fields[name];
    if (!f) throw new Error(`useListState: no field "${name}" in fields`);
    return {
      name,
      value: (draft as Record<string, unknown>)[name] as ListFilters<F>[K],
      onChange: (input: ListFieldInput<F, K>) => {
        const value = f.coerce(input);
        setDraft((d) => ({ ...d, [name]: value }));
        const instant = f.instant === true || opts.current.apply === 'instant';
        if (!instant) return;
        if (f.kind !== 'text') {
          applyOne(name, value, false);
          return;
        }
        // 검색어는 입력이 멈춘 뒤 한 번, 기록을 남기지 않고(글자마다 뒤로 가기가 쌓이지 않게)
        cancelTimer();
        timer.current = setTimeout(() => {
          timer.current = null;
          applyOne(name, value, true);
        }, opts.current.debounceMs ?? DEBOUNCE_MS);
      },
    };
  };

  const setPage = (page: number, o?: { replace?: boolean }) =>
    commit({ ...queryRef.current, page: Math.max(1, Math.floor(page)) }, o?.replace ?? false);
  const setPageSize = (pageSize: number) =>
    commit({ ...queryRef.current, pageSize, page: 1 }, true);
  const setSort = (sort: ListSort | null) => commit({ ...queryRef.current, sort, page: 1 }, false);

  const activeCount = countListFilters(fields, query.filters);
  return {
    query,
    queryKey,
    draft,
    field,
    apply,
    reset,
    clear,
    setPage,
    setPageSize,
    setSort,
    activeCount,
    filterBar: {
      onSearch: apply,
      onReset: reset,
      onClearFilter: (name) => {
        if (name in fields) clear(name as keyof F & string);
      },
      activeCount,
    },
    grid: { sort: query.sort, onSortChange: setSort, filtered: activeCount > 0 },
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      onPageChange: (page) => setPage(page),
      onPageSizeChange: setPageSize,
      ...(options.pageSizeOptions ? { pageSizeOptions: options.pageSizeOptions } : {}),
    },
  };
}
