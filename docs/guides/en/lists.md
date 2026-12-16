# Server-paged lists

List screens where the server returns one page at a time (members, orders, reports, audit logs) always connect FilterBar, DataGrid and Pagination the same way. `useListQuery` does that wiring. It holds the conditions, page and sort, keeps them in step with the URL query, fetches the result and hands each component its part. Apps that use a data library use `useListState`, which handles only the state.

## Basic shape

```tsx
import {
  DataGrid,
  FilterBar,
  Input,
  listField,
  MultiSelect,
  Pagination,
  PeriodPicker,
  useListQuery,
} from '@terracelab/trellis-react';

const STATUS = ['active', 'suspended', 'reported'] as const;
const fields = {
  q: listField.text(),
  status: listField.manyOf(STATUS),
  period: listField.dateRange(),
};

export function AlbumList() {
  const list = useListQuery({
    fields,
    defaults: { sort: { key: 'createdAt', direction: 'desc' } },
    pageSizeOptions: [20, 50, 100],
    fetch: (query, { signal }) => api.albums(query, { signal }), // { rows, total }
  });
  return (
    <>
      <FilterBar
        layout="grid"
        {...list.filterBar}
        search={<Input type="search" icon="search" aria-label="Search" {...list.field('q')} />}
      >
        <MultiSelect label="Status" options={STATUS_OPTIONS} {...list.field('status')} />
        <PeriodPicker label="Created" {...list.field('period')} />
      </FilterBar>
      <DataGrid {...list.grid} caption="Family albums" columns={COLUMNS} rowKey="id" />
      <Pagination {...list.pagination} />
    </>
  );
}
```

- `list.field(name)` gives an input its `name`, `value` and `onChange`. The value is the draft, before it is applied.
- `list.filterBar` gives `onSearch` (apply the draft), `onReset`, `onClearFilter` (chip clear), `activeCount`, `resultCount` and `searching`.
- `list.grid` gives `rows`, `sort`, `onSortChange`, `loading`, `refreshing`, `error` and `filtered`.
- `list.pagination` gives `page`, `pageSize`, `total`, `onPageChange`, `onPageSizeChange` and `pageSizeOptions`.
- It also returns `list.query` (the applied conditions, page and sort) and `list.refetch()`.

## Condition fields

| Create | Input | Value | URL |
|---|---|---|---|
| `listField.text()` | Input | Text. Leading and trailing spaces are removed when applied | `q=Han` |
| `listField.oneOf(values, { initial })` | Select · SegmentedControl | One of values, or null | `plan=plus` |
| `listField.value({ initial, accept })` | Select · CodeSearch (options from the server) | One non-empty text value, or null. With `accept`, only values it accepts | `assignee=admin-12` |
| `listField.date({ initial })` | DateField | One `YYYY-MM-DD`, or null. A wrong date falls back to the default | `endsOn=2026-12-31` |
| `listField.manyOf(values)` | MultiSelect | A list of values | `status=active,reported` |
| `listField.dateRange({ initial })` | PeriodPicker | `{ from, to }` or null | `period=2026-11-01~2026-11-30` |

A field's name is its URL query name. `page`, `size` and `sort` are used by the page and sort, so fields cannot use them. For a Select whose first option is "All", match the default with `oneOf(['all', …], { initial: 'all' })`. When options come from the server and cannot be listed ahead, like assignees or albums, use `value()`. Whether the URL value is in the list is for the screen to judge from the result.

## When conditions apply

| Mode | Where | Behavior |
|---|---|---|
| `apply: 'submit'` (default) | Lookup screens with a search button (FilterBar `layout="grid"`) | Choosing only changes the draft. The search button or Enter applies it and goes to page 1 |
| `apply: 'instant'` | A one-line FilterBar without a search button | Choosing applies at once. A search term applies 300ms after typing stops (`debounceMs`) |
| `listField.*({ instant: true })` | One field on a lookup screen | That field applies at once and the other fields keep their drafts |

Clearing a chip and resetting apply at once in every mode. Reset returns only the conditions to their defaults and keeps the sort and page size.

## URL query

The applied conditions, page and sort stay in the URL. Reloading, going back and sharing the URL open the same list.

```
?q=Han&status=active,reported&period=2026-11-01~2026-11-30&sort=-createdAt&page=3&size=50
```

- Values equal to the default are not written. A first list with no changed conditions adds nothing to the URL.
- Unknown or invalid values (a status that does not exist, a date that does not exist, a column that cannot be sorted) open with that field's default. `sortKeys` and `pageSizeOptions` block any other sort or page size.
- Values the list does not use (`id`, `tab`) stay. Moving to another page with a detail Drawer open keeps the Drawer in the URL.
- Page, sort and applied conditions add a history entry. Changing the page size, applying a search term as you type and correcting a page that no longer exists do not.

With the app's router, pass `params` and `onParamsChange` together. Without both, the hook reads the browser URL and writes with history.

```tsx
const [search, setSearch] = useSearchParams();
const list = useListQuery({
  fields,
  params: search,
  onParamsChange: (next, { replace }) => setSearch(next, { replace }),
  fetch,
});
```

Blocks read with `useScreenParams()` and write by moving to the screen. The audit log block (`platform/audit/log`) shows how.

## While loading and on errors

- The first load, with no result to show yet, is `loading`. The table shows skeleton rows.
- While the next page, a new sort or new conditions load, it is `refreshing`. The current rows stay and a thin progress bar runs under the table header. The rows do not turn into skeletons, so the screen does not flash.
- Charts next to a list work the same way. While reloading, keep passing the previous data and dim it with `refreshing` on `ChartCard` or `Card`. Switching to a skeleton redraws the chart from scratch ([Choosing a chart](./charts.md)).
- A new request aborts the previous request's `signal`. A late response that was not aborted is discarded too.
- When the total shrinks and the current page no longer exists, the list moves to the last page.
- When the first request, or a request for another page or other conditions, fails, the table puts an error block (sentence, request ID, retry) in place of the rows. A `requestId` string on the error object is shown, and `describeError` sets the sentence. The raw server error is not shown.
- When reloading the shown rows with the same conditions fails, the rows stay and no error block appears. Report it with a Toast from `onError(error, { stale: true })`.

## With a data library

When you need caching, refetch intervals or optimistic updates, use a data library and take only `useListState` from Trellis. Pass `list.query` to the request and `list.queryKey` (the same text for the same query) as the cache key, and give DataGrid the loading flags yourself.

```tsx
const list = useListState({ fields, apply: 'submit' });
const result = useQuery({ key: ['albums', list.queryKey], fetch: () => api.albums(list.query) });
<DataGrid
  {...list.grid}
  rows={result.data?.rows ?? []}
  loading={result.pending && !result.data}
  refreshing={result.fetching && !!result.data}
  caption="Family albums"
  columns={COLUMNS}
  rowKey="id"
/>
<Pagination {...list.pagination} total={result.data?.total ?? 0} />
```

## Out of scope

- Caching, refetch intervals and optimistic updates. Those belong to a data library.
- Infinite scroll and cursor pages (next-page tokens). Only page numbers are covered.
- The server response is assumed to be `{ rows, total }`. Adapt other shapes inside `fetch`.
- DataGrid column filters only filter the rows already received. Take server search conditions with FilterBar.
