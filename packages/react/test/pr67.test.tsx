// 서버 페이지 목록 묶음(PR-67): useListState(조건 ↔ 주소 · 적용 시점 · 뒤로 가기 단위) · useListQuery(이전 결과 유지 ·
// 늦은 응답 버리기 · 쪽 넘침 · 오류) · DataGrid refreshing
import { act, render, renderHook, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DataGrid,
  listField,
  useListQuery,
  useListState,
  type ListQuery,
  type ListResult,
} from '../src/core/index.js';

const STATUS = ['active', 'suspended', 'reported'] as const;
const fields = {
  q: listField.text(),
  status: listField.oneOf(STATUS),
  tags: listField.manyOf(['family', 'school'] as const),
};

const go = (url: string) => window.history.replaceState(null, '', url);

beforeEach(() => go('/albums'));
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('useListState: 주소', () => {
  it('브라우저 주소에서 조건 · 쪽 · 정렬을 읽는다', () => {
    go('/albums?status=reported&page=3&sort=-createdAt&size=50&id=a-1');
    const { result } = renderHook(() =>
      useListState({ fields, pageSizeOptions: [20, 50], sortKeys: ['createdAt'] }),
    );
    expect(result.current.query).toEqual({
      filters: { q: '', status: 'reported', tags: [] },
      page: 3,
      pageSize: 50,
      sort: { key: 'createdAt', direction: 'desc' },
    });
    expect(result.current.field('status').value).toBe('reported');
    expect(result.current.pagination).toMatchObject({ page: 3, pageSize: 50 });
    expect(result.current.activeCount).toBe(1);
    expect(result.current.grid.filtered).toBe(true);
  });

  it('기본은 조회 단추로 적용: 고르는 동안 주소는 그대로, 적용하면 1쪽 + 기록을 남긴다', () => {
    go('/albums?page=4&id=a-1');
    const push = vi.spyOn(window.history, 'pushState');
    const { result } = renderHook(() => useListState({ fields }));
    act(() => result.current.field('status').onChange('suspended'));
    act(() => result.current.field('q').onChange('  한씨 '));
    expect(result.current.draft).toMatchObject({ q: '  한씨 ', status: 'suspended' });
    expect(result.current.query.filters.status).toBeNull();
    expect(window.location.search).toBe('?page=4&id=a-1');
    act(() => result.current.filterBar.onSearch());
    expect(push).toHaveBeenCalledTimes(1);
    // 다른 주소 값(id)은 둔다. 검색어는 앞뒤 빈칸을 뺀다
    expect(new URLSearchParams(window.location.search).get('id')).toBe('a-1');
    expect(result.current.query).toMatchObject({
      filters: { q: '한씨', status: 'suspended' },
      page: 1,
    });
    expect(result.current.draft.q).toBe('한씨');
  });

  it('모르는 값은 기본값으로 받는다', () => {
    const { result } = renderHook(() => useListState({ fields }));
    act(() => result.current.field('status').onChange('deleted'));
    expect(result.current.draft.status).toBeNull();
    act(() => result.current.field('tags').onChange(['school', 'x', 'school']));
    expect(result.current.draft.tags).toEqual(['school']);
  });

  it('instant: 고르면 바로, 검색어는 멈춘 뒤 한 번(기록을 남기지 않는다)', () => {
    vi.useFakeTimers();
    const push = vi.spyOn(window.history, 'pushState');
    const replace = vi.spyOn(window.history, 'replaceState');
    const { result } = renderHook(() => useListState({ fields, apply: 'instant' }));
    act(() => result.current.field('status').onChange('active'));
    expect(result.current.query.filters.status).toBe('active');
    expect(push).toHaveBeenCalledTimes(1);
    act(() => result.current.field('q').onChange('한'));
    act(() => result.current.field('q').onChange('한씨'));
    expect(result.current.query.filters.q).toBe('');
    act(() => vi.advanceTimersByTime(300));
    expect(result.current.query.filters).toMatchObject({ q: '한씨', status: 'active' });
    expect(replace).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledTimes(1);
  });

  it('칸 하나만 instant: 그 칸은 바로, 다른 칸 초안은 적용하지 않는다', () => {
    const local = { ...fields, status: listField.oneOf(STATUS, { instant: true }) };
    const { result } = renderHook(() => useListState({ fields: local }));
    act(() => result.current.field('q').onChange('한씨'));
    act(() => result.current.field('status').onChange('reported'));
    expect(result.current.query.filters).toMatchObject({ q: '', status: 'reported' });
    expect(result.current.draft.q).toBe('한씨');
  });

  it('뒤로 가기(popstate)를 따라가고 초안도 그 조건으로 맞춘다', () => {
    const { result } = renderHook(() => useListState({ fields }));
    act(() => result.current.field('status').onChange('active'));
    act(() => result.current.apply());
    act(() => result.current.setPage(2));
    expect(window.location.search).toBe('?status=active&page=2');
    act(() => {
      go('/albums?status=reported');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(result.current.query).toMatchObject({ filters: { status: 'reported' }, page: 1 });
    expect(result.current.draft.status).toBe('reported');
  });

  it('쪽 · 정렬만 바뀌면 입력 중인 초안을 둔다', () => {
    const { result } = renderHook(() => useListState({ fields }));
    act(() => result.current.field('q').onChange('입력 중'));
    act(() => result.current.setPage(2));
    expect(result.current.draft.q).toBe('입력 중');
  });
});

describe('useListState: 라우터', () => {
  it('params · onParamsChange: 쪽 · 정렬 · 조건은 push, 쪽 크기는 replace', () => {
    const onParamsChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ params }) => useListState({ fields, params, onParamsChange, defaults: { pageSize: 20 } }),
      { initialProps: { params: { tab: 'log', status: 'active' } as Record<string, string> } },
    );
    expect(result.current.query.filters.status).toBe('active');
    act(() => result.current.setPage(3));
    expect(onParamsChange).toHaveBeenLastCalledWith(
      { tab: 'log', status: 'active', page: '3' },
      { replace: false },
    );
    act(() => result.current.grid.onSortChange({ key: 'name', direction: 'asc' }));
    expect(onParamsChange).toHaveBeenLastCalledWith(
      { tab: 'log', status: 'active', sort: 'name' },
      { replace: false },
    );
    act(() => result.current.pagination.onPageSizeChange(50));
    expect(onParamsChange).toHaveBeenLastCalledWith(
      { tab: 'log', status: 'active', size: '50' },
      { replace: true },
    );
    // 라우터가 새 값을 넘기면 그것을 읽는다
    rerender({ params: { tab: 'log', status: 'suspended', page: '2' } });
    expect(result.current.query).toMatchObject({ filters: { status: 'suspended' }, page: 2 });
    expect(result.current.field('status').value).toBe('suspended');
    // 같은 질의는 다시 쓰지 않는다
    onParamsChange.mockClear();
    act(() => result.current.setPage(2));
    expect(onParamsChange).not.toHaveBeenCalled();
  });

  it('FilterBar 칩 해제 · 초기화: 칸을 기본값으로, 정렬 · 쪽 크기는 둔다', () => {
    const onParamsChange = vi.fn();
    const params = { status: 'active', q: '한', size: '50', sort: 'name', page: '4' };
    const { result } = renderHook(() =>
      useListState({ fields, params, onParamsChange, pageSizeOptions: [20, 50] }),
    );
    act(() => result.current.filterBar.onClearFilter('status'));
    expect(onParamsChange).toHaveBeenLastCalledWith(
      { q: '한', size: '50', sort: 'name' },
      { replace: false },
    );
    act(() => result.current.filterBar.onReset());
    expect(onParamsChange).toHaveBeenLastCalledWith(
      { size: '50', sort: 'name' },
      { replace: false },
    );
    // 모르는 칩 이름은 무시
    onParamsChange.mockClear();
    act(() => result.current.filterBar.onClearFilter('기간'));
    expect(onParamsChange).not.toHaveBeenCalled();
  });
});

/** 응답을 손으로 끝내는 가짜 서버 */
function deferredServer() {
  const calls: {
    query: ListQuery<unknown>;
    signal: AbortSignal;
    resolve: (r: ListResult<{ id: string }>) => void;
    reject: (e: unknown) => void;
  }[] = [];
  const fetch = vi.fn(
    (query: ListQuery<unknown>, { signal }: { signal: AbortSignal }) =>
      new Promise<ListResult<{ id: string }>>((resolve, reject) => {
        calls.push({ query, signal, resolve, reject });
      }),
  );
  return { calls, fetch };
}
const page = (ids: string[], total: number): ListResult<{ id: string }> => ({
  rows: ids.map((id) => ({ id })),
  total,
});
const flush = () => act(async () => {});

describe('useListQuery', () => {
  it('처음은 loading, 다음 쪽은 이전 행을 둔 채 refreshing', async () => {
    const server = deferredServer();
    const { result } = renderHook(() => useListQuery({ fields, fetch: server.fetch }));
    await flush();
    expect(result.current.loading).toBe(true);
    expect(result.current.grid).toMatchObject({ loading: true, refreshing: false, rows: [] });
    expect(result.current.filterBar.resultCount).toBeUndefined();
    await act(async () => server.calls[0]!.resolve(page(['a', 'b'], 45)));
    expect(result.current.loading).toBe(false);
    expect(result.current.rows).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(result.current.pagination.total).toBe(45);
    expect(result.current.filterBar).toMatchObject({ resultCount: 45, searching: false });

    act(() => result.current.pagination.onPageChange(2));
    await flush();
    expect(server.calls[1]!.query.page).toBe(2);
    expect(result.current.refreshing).toBe(true);
    expect(result.current.grid.rows).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(result.current.filterBar.searching).toBe(true);
    await act(async () => server.calls[1]!.resolve(page(['c'], 45)));
    expect(result.current.refreshing).toBe(false);
    expect(result.current.rows).toEqual([{ id: 'c' }]);
  });

  it('늦게 온 이전 요청의 응답은 버리고, 이전 요청은 끊는다', async () => {
    const server = deferredServer();
    const { result } = renderHook(() => useListQuery({ fields, fetch: server.fetch }));
    await flush();
    await act(async () => server.calls[0]!.resolve(page(['a'], 60)));
    act(() => result.current.setPage(2));
    await flush();
    act(() => result.current.setPage(3));
    await flush();
    expect(server.calls[1]!.signal.aborted).toBe(true);
    await act(async () => server.calls[2]!.resolve(page(['p3'], 60)));
    await act(async () => server.calls[1]!.resolve(page(['p2'], 60)));
    expect(result.current.rows).toEqual([{ id: 'p3' }]);
    expect(result.current.query.page).toBe(3);
  });

  it('전체 수가 줄어 지금 쪽이 사라지면 마지막 쪽으로(기록을 남기지 않는다)', async () => {
    go('/albums?page=5');
    const replace = vi.spyOn(window.history, 'replaceState');
    const server = deferredServer();
    const { result } = renderHook(() => useListQuery({ fields, fetch: server.fetch }));
    await flush();
    await act(async () => server.calls[0]!.resolve(page([], 41)));
    expect(result.current.query.page).toBe(3);
    expect(replace).toHaveBeenCalled();
    expect(server.calls[1]!.query.page).toBe(3);
  });

  it('오류: 표 오류 블록 값(요청 ID · 다시 시도), 다시 받는 동안은 오류를 비운다', async () => {
    const server = deferredServer();
    const { result } = renderHook(() => useListQuery({ fields, fetch: server.fetch }));
    await flush();
    await act(async () =>
      server.calls[0]!.reject(Object.assign(new Error('500 internal'), { requestId: 'R-77' })),
    );
    expect(result.current.grid.error).toMatchObject({ requestId: 'R-77' });
    expect(result.current.grid.error).not.toHaveProperty('message');
    act(() => result.current.grid.error!.onRetry!());
    await flush();
    expect(server.fetch).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(true);
    await act(async () => server.calls[1]!.resolve(page(['a'], 1)));
    expect(result.current.rows).toEqual([{ id: 'a' }]);
  });

  it('보이는 행을 같은 조건으로 다시 받다 실패하면 행을 두고 onError(stale)로 알린다', async () => {
    const server = deferredServer();
    const onError = vi.fn();
    const { result } = renderHook(() => useListQuery({ fields, fetch: server.fetch, onError }));
    await flush();
    await act(async () => server.calls[0]!.resolve(page(['a'], 30)));
    act(() => result.current.refetch());
    await flush();
    expect(result.current.refreshing).toBe(true);
    await act(async () => server.calls[1]!.reject(new Error('timeout')));
    expect(onError).toHaveBeenLastCalledWith(expect.any(Error), { stale: true });
    expect(result.current.grid.error).toBeNull();
    expect(result.current.grid.rows).toEqual([{ id: 'a' }]);
    expect(result.current.error).toBeInstanceOf(Error);
    // 다른 쪽으로 가다 실패하면 이전 행이 틀린 쪽 번호 아래 보이므로 오류 블록
    act(() => result.current.setPage(2));
    await flush();
    await act(async () => server.calls[2]!.reject(new Error('timeout')));
    expect(onError).toHaveBeenLastCalledWith(expect.any(Error), { stale: false });
    expect(result.current.grid.error).not.toBeNull();
  });

  it('describeError로 문장을 정하고, enabled=false면 가져오지 않는다', async () => {
    const fetch = vi.fn(() => Promise.reject(new Error('x')));
    const { result, rerender } = renderHook(
      ({ enabled }) =>
        useListQuery({
          fields,
          fetch,
          enabled,
          describeError: () => ({ message: '권한이 없습니다' }),
        }),
      { initialProps: { enabled: false } },
    );
    await flush();
    expect(fetch).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
    rerender({ enabled: true });
    await flush();
    await flush();
    expect(result.current.grid.error).toMatchObject({ message: '권한이 없습니다' });
  });
});

describe('DataGrid refreshing', () => {
  const columns = [{ key: 'name', header: '이름' }];
  const rows = [
    { id: '1', name: '한씨네 가족' },
    { id: '2', name: '청과마을' },
  ];

  it('이전 행을 그대로 두고 머리 아래 막대만, 표는 aria-busy', () => {
    const { container } = render(
      <DataGrid caption="앨범" columns={columns} rows={rows} rowKey="id" refreshing />,
    );
    const region = screen.getByRole('region', { name: '앨범' });
    expect(region).toHaveAttribute('aria-busy', 'true');
    expect(within(region).getByText('한씨네 가족')).toBeInTheDocument();
    const bar = container.querySelector('.tl-data-grid__refresh');
    expect(bar).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.tl-data-grid__skeleton')).toBeNull();
  });

  it('loading이 함께 오면 스켈레톤이 먼저, 둘 다 없으면 막대 · aria-busy 없음', () => {
    const { container, rerender } = render(
      <DataGrid caption="앨범" columns={columns} rows={rows} rowKey="id" refreshing loading />,
    );
    expect(container.querySelector('.tl-data-grid__refresh')).toBeNull();
    expect(container.querySelector('.tl-data-grid__skeleton')).not.toBeNull();
    rerender(<DataGrid caption="앨범" columns={columns} rows={rows} rowKey="id" />);
    expect(container.querySelector('.tl-data-grid__refresh')).toBeNull();
    expect(screen.getByRole('region', { name: '앨범' })).not.toHaveAttribute('aria-busy');
  });
});
