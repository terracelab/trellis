'use client';
// 서버 페이지 목록 가져오기(PR-67): useListState + 요청 · 이전 결과 유지 · 늦은 응답 버리기 · 오류.
// 데이터 라이브러리에 묶이지 않는다. 앱이 준 함수 하나 fetch(query, { signal })만 부른다.
// 캐시 · 다시 가져오기 주기 · 낙관적 갱신은 하지 않는다(데이터 라이브러리를 쓰면 useListState만 쓴다)
import {
  listPageCount,
  type DataGridError,
  type ListFields,
  type ListFilters,
  type ListQuery,
} from '@terracelab/trellis-contracts';
import { useEffect, useRef, useState } from 'react';
import { useListState, type ListState, type UseListStateOptions } from './useListState.js';

/** 서버가 돌려준 한 쪽: 행과 조건에 맞는 전체 건수 */
export interface ListResult<Row> {
  rows: readonly Row[];
  total: number;
}

export interface UseListQueryOptions<F extends ListFields, Row> extends UseListStateOptions<F> {
  /** 한 쪽을 받아 온다. signal은 다음 요청이 시작되면 끊긴다(끊기지 않아도 늦은 응답은 버린다) */
  fetch: (
    query: ListQuery<ListFilters<F>>,
    context: { signal: AbortSignal },
  ) => Promise<ListResult<Row>>;
  /** false면 가져오지 않는다(권한 · 꼭 필요한 조건을 기다릴 때). 기본 true */
  enabled?: boolean;
  /**
   * 요청이 실패할 때마다. 보이는 행을 같은 조건으로 다시 받다 실패하면 표는 행을 두고 오류 블록을 그리지 않으므로
   * (DataGrid 규칙) 여기서 Toast로 알린다. stale = 그 경우
   */
  onError?: (error: unknown, context: { stale: boolean }) => void;
  /**
   * 오류 → 표 오류 블록의 문장 · 요청 ID. 없으면 기본 문장("목록을 불러오지 못했습니다")이고,
   * 오류 객체에 requestId 글자가 있으면 그것을 보인다. 서버 오류 원문을 그대로 보이지 않는다
   */
  describeError?: (error: unknown) => { message?: string; requestId?: string };
}

export interface ListQueryState<F extends ListFields, Row> extends ListState<F> {
  /** 마지막으로 받은 행(새 결과를 받는 동안에도 이전 행) */
  rows: readonly Row[];
  /** 조건에 맞는 전체 건수(처음 받기 전 0) */
  total: number;
  /** 보일 결과 없이 받는 중(처음) */
  loading: boolean;
  /** 이전 결과를 보이며 받는 중(다음 쪽 · 새 정렬 · 새 조건) */
  refreshing: boolean;
  /** 마지막 요청의 오류(다시 받는 중이면 null) */
  error: unknown;
  /** 같은 질의로 다시 받는다 */
  refetch(): void;
  grid: ListState<F>['grid'] & {
    rows: readonly Row[];
    loading: boolean;
    refreshing: boolean;
    error: DataGridError | null;
  };
  pagination: ListState<F>['pagination'] & { total: number };
  filterBar: ListState<F>['filterBar'] & { resultCount?: number; searching: boolean };
}

interface Done<Row> {
  /** 끝난 요청(질의 글자 + 다시 받기 번호) */
  key: string;
  data: ListResult<Row> | null;
  /** data를 받은 질의 글자 */
  dataKey: string;
  error: unknown;
}

const EMPTY: readonly never[] = [];

function defaultDescribe(error: unknown): { requestId?: string } {
  const id = (error as { requestId?: unknown } | null)?.requestId;
  return typeof id === 'string' && id ? { requestId: id } : {};
}

/**
 * 목록 상태 + 가져오기. FilterBar · DataGrid · Pagination에 펼친다:
 *   const list = useListQuery({ fields, fetch: (query, { signal }) => api.albums(query, { signal }) });
 *   <FilterBar {...list.filterBar}>…</FilterBar> <DataGrid {...list.grid} …/> <Pagination {...list.pagination} />
 */
export function useListQuery<F extends ListFields, Row>(
  options: UseListQueryOptions<F, Row>,
): ListQueryState<F, Row> {
  const list = useListState(options);
  const enabled = options.enabled ?? true;
  const fetchRef = useRef(options.fetch);
  fetchRef.current = options.fetch;
  const queryRef = useRef(list.query);
  queryRef.current = list.query;

  const [nonce, setNonce] = useState(0);
  const requestKey = `${list.queryKey}#${nonce}`;
  const [done, setDone] = useState<Done<Row>>({ key: '', data: null, dataKey: '', error: null });
  const queryKeyRef = useRef(list.queryKey);
  queryKeyRef.current = list.queryKey;
  const onErrorRef = useRef(options.onError);
  onErrorRef.current = options.onError;
  const done0 = useRef(done);
  done0.current = done;

  useEffect(() => {
    if (!enabled) return;
    const queryKey = queryKeyRef.current;
    const controller = new AbortController();
    let live = true;
    // 다음 요청이 시작되면(질의가 바뀌거나 다시 받기) 이 요청은 끊고, 그래도 온 응답은 버린다
    Promise.resolve()
      .then(() => fetchRef.current(queryRef.current, { signal: controller.signal }))
      .then(
        (data) => {
          if (live) setDone({ key: requestKey, data, dataKey: queryKey, error: null });
        },
        (error: unknown) => {
          if (!live) return;
          setDone((d) => ({ ...d, key: requestKey, error }));
          const prev = done0.current;
          onErrorRef.current?.(error, { stale: prev.data !== null && prev.dataKey === queryKey });
        },
      );
    return () => {
      live = false;
      controller.abort();
    };
  }, [requestKey, enabled]);

  const fetching = enabled && done.key !== requestKey;
  const data = done.data;
  const rows = data?.rows ?? EMPTY;
  const total = data?.total ?? 0;
  const loading = fetching && data === null;
  const refreshing = fetching && data !== null;
  const error = fetching ? null : done.error;
  // 보이는 행을 같은 조건으로 다시 받다 실패: 행을 두고 오류 블록을 그리지 않는다(onError로 알린다).
  // 다른 쪽 · 조건으로 바꾸다 실패하면 이전 행이 틀린 쪽 번호 아래 보이게 되므로 오류 블록을 세운다
  const stale = error != null && data !== null && done.dataKey === list.queryKey;

  // 전체 수가 줄어 지금 쪽이 사라지면 마지막 쪽으로(기록을 남기지 않는다)
  const { page, pageSize } = list.query;
  const setPageRef = useRef(list.setPage);
  setPageRef.current = list.setPage;
  const settled = !fetching && data !== null;
  useEffect(() => {
    if (!settled || !data) return;
    const last = listPageCount(data.total, pageSize);
    if (page > last) setPageRef.current(last, { replace: true });
  }, [settled, data, page, pageSize]);

  const refetch = () => setNonce((n) => n + 1);
  const gridError: DataGridError | null =
    error == null || stale
      ? null
      : { ...(options.describeError ?? defaultDescribe)(error), onRetry: refetch };

  return {
    ...list,
    rows,
    total,
    loading,
    refreshing,
    error,
    refetch,
    grid: { ...list.grid, rows, loading, refreshing, error: gridError },
    pagination: { ...list.pagination, total },
    filterBar: {
      ...list.filterBar,
      ...(data ? { resultCount: total } : {}),
      searching: fetching,
    },
  };
}
