# 서버 페이지 목록

서버가 한 쪽씩 돌려주는 목록 화면(회원 · 주문 · 신고 · 감사 로그)은 FilterBar · DataGrid · Pagination을 늘 같은 방식으로 잇습니다. `useListQuery`가 그 배선을 맡습니다. 조건 · 쪽 · 정렬을 들고 주소 질의와 맞추고, 결과를 받아 세 컴포넌트에 나눠 줍니다. 데이터 라이브러리를 쓰는 앱은 상태만 맡는 `useListState`를 씁니다.

## 기본 모양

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
        search={<Input type="search" icon="search" aria-label="검색어" {...list.field('q')} />}
      >
        <MultiSelect label="상태" options={STATUS_OPTIONS} {...list.field('status')} />
        <PeriodPicker label="만든 날" {...list.field('period')} />
      </FilterBar>
      <DataGrid {...list.grid} caption="가족 앨범" columns={COLUMNS} rowKey="id" />
      <Pagination {...list.pagination} />
    </>
  );
}
```

- `list.field(name)`은 입력에 `name` · `value` · `onChange`를 줍니다. 값은 적용 전 초안입니다.
- `list.filterBar`는 `onSearch`(초안 적용) · `onReset` · `onClearFilter`(칩 해제) · `activeCount` · `resultCount` · `searching`을 줍니다.
- `list.grid`는 `rows` · `sort` · `onSortChange` · `loading` · `refreshing` · `error` · `filtered`를 줍니다.
- `list.pagination`은 `page` · `pageSize` · `total` · `onPageChange` · `onPageSizeChange` · `pageSizeOptions`를 줍니다.
- `list.query`(적용한 조건 · 쪽 · 정렬)와 `list.refetch()`도 돌려줍니다.

## 조건 칸

| 만들기 | 입력 | 값 | 주소 |
|---|---|---|---|
| `listField.text()` | Input | 글자. 적용할 때 앞뒤 빈칸을 뺀다 | `q=한씨` |
| `listField.oneOf(values, { initial })` | Select · SegmentedControl | values 가운데 하나 또는 null | `plan=plus` |
| `listField.value({ initial, accept })` | Select · CodeSearch(서버에서 오는 선택지) | 빈 값이 아닌 글자 하나 또는 null. `accept`가 있으면 그것이 받는 값만 | `assignee=admin-12` |
| `listField.date({ initial })` | DateField | `YYYY-MM-DD` 하나 또는 null. 틀린 날짜는 기본값 | `endsOn=2026-12-31` |
| `listField.manyOf(values)` | MultiSelect | values 목록 | `status=active,reported` |
| `listField.dateRange({ initial })` | PeriodPicker | `{ from, to }` 또는 null | `period=2026-11-01~2026-11-30` |

칸 이름이 주소 질의 이름입니다. `page` · `size` · `sort`는 쪽 · 정렬이 쓰므로 칸 이름으로 쓸 수 없습니다. "전체"를 첫 선택지로 두는 Select는 `oneOf(['all', …], { initial: 'all' })`로 기본값을 맞춥니다. 담당자 · 앨범처럼 선택지를 서버에서 받아 미리 정할 수 없으면 `value()`를 씁니다. 주소의 값이 목록에 없는지는 받은 결과로 화면이 판단합니다.

## 언제 적용하나

| 방식 | 쓰는 곳 | 동작 |
|---|---|---|
| `apply: 'submit'`(기본) | 검색 단추가 있는 조회 화면(FilterBar `layout="grid"`) | 고르는 동안은 초안만 바뀝니다. 조회 단추나 Enter로 적용하고 1쪽으로 갑니다 |
| `apply: 'instant'` | 검색 단추가 없는 한 줄 FilterBar | 고르면 바로 적용합니다. 검색어는 입력이 멈추고 300ms 뒤에 적용합니다(`debounceMs`) |
| `listField.*({ instant: true })` | 조회 화면에서 한 칸만 바로 | 그 칸만 바로 적용하고 다른 칸의 초안은 둡니다 |

칩 해제와 초기화는 방식과 상관없이 바로 적용합니다. 초기화는 조건만 기본값으로 돌리고 정렬 · 쪽 크기는 둡니다.

## 주소 질의

적용한 조건 · 쪽 · 정렬은 주소에 남습니다. 새로 고침 · 뒤로 가기 · 주소 공유에서 같은 목록이 열립니다.

```
?q=한씨&status=active,reported&period=2026-11-01~2026-11-30&sort=-createdAt&page=3&size=50
```

- 기본값과 같은 값은 쓰지 않습니다. 조건을 바꾸지 않은 첫 목록은 주소에 아무것도 붙지 않습니다.
- 모르는 값 · 틀린 값(없는 상태, 없는 날짜, 정렬할 수 없는 열)은 그 칸만 기본값으로 엽니다. `sortKeys` · `pageSizeOptions`를 주면 그 밖의 정렬 · 쪽 크기를 막습니다.
- 목록이 쓰지 않는 값(`id` · `tab`)은 그대로 둡니다. 상세 Drawer를 연 상태로 쪽을 넘겨도 Drawer 주소가 남습니다.
- 쪽 · 정렬 · 조건 적용은 뒤로 가기 기록을 남깁니다. 쪽 크기 바꾸기, 검색어 바로 적용, 넘친 쪽 바로잡기는 기록을 남기지 않습니다.

앱의 라우터를 쓸 때는 `params`와 `onParamsChange`를 함께 줍니다. 둘 다 없으면 브라우저 주소를 읽고 history로 씁니다.

```tsx
const [search, setSearch] = useSearchParams();
const list = useListQuery({
  fields,
  params: search,
  onParamsChange: (next, { replace }) => setSearch(next, { replace }),
  fetch,
});
```

블록은 `useScreenParams()`로 읽고 화면 이동으로 씁니다. 감사 로그 블록(`platform/audit/log`)이 그 예입니다.

## 받는 동안 · 오류

- 보일 결과가 없는 처음은 `loading`입니다. 표가 스켈레톤 행을 보입니다.
- 다음 쪽 · 새 정렬 · 새 조건을 받는 동안은 `refreshing`입니다. 이전 행을 그대로 두고 표 머리 아래에 얇은 진행 막대만 돕니다. 행이 스켈레톤으로 바뀌지 않아 화면이 깜빡이지 않습니다.
- 목록 옆 차트도 같습니다. 다시 받는 동안 이전 데이터를 그대로 넘기고 `ChartCard` · `Card`의 `refreshing`으로 흐리게만 둡니다. 스켈레톤으로 바꾸면 차트가 처음부터 다시 그려집니다([차트 고르기](./charts.md)).
- 새 요청이 시작되면 이전 요청의 `signal`을 끊습니다. 끊기지 않고 늦게 온 응답도 버립니다.
- 전체 수가 줄어 지금 쪽이 사라지면 마지막 쪽으로 옮깁니다.
- 첫 요청이나 다른 쪽 · 조건으로 바꾸는 요청이 실패하면 표가 행 대신 오류 블록(문장 · 요청 ID · 다시 시도)을 세웁니다. 오류 객체에 `requestId` 글자가 있으면 그것을 보이고, 문장은 `describeError`로 정합니다. 서버 오류 원문은 보이지 않습니다.
- 보이는 행을 같은 조건으로 다시 받다 실패하면 행을 두고 오류 블록을 세우지 않습니다. `onError(error, { stale: true })`에서 Toast로 알립니다.

## 데이터 라이브러리와 함께

캐시 · 다시 가져오기 주기 · 낙관적 갱신이 필요하면 데이터 라이브러리를 쓰고 Trellis에서는 `useListState`만 씁니다. `list.query`를 요청에, `list.queryKey`(같은 질의면 같은 글자)를 캐시 키에 넘기고, 받는 중 표시는 DataGrid에 직접 줍니다.

```tsx
const list = useListState({ fields, apply: 'submit' });
const result = useQuery({ key: ['albums', list.queryKey], fetch: () => api.albums(list.query) });
<DataGrid
  {...list.grid}
  rows={result.data?.rows ?? []}
  loading={result.pending && !result.data}
  refreshing={result.fetching && !!result.data}
  caption="가족 앨범"
  columns={COLUMNS}
  rowKey="id"
/>
<Pagination {...list.pagination} total={result.data?.total ?? 0} />
```

## 하지 않는 것

- 캐시 · 다시 가져오기 주기 · 낙관적 갱신. 데이터 라이브러리의 일입니다.
- 무한 스크롤 · 커서 페이지(다음 쪽 토큰). 쪽 번호 방식만 다룹니다.
- 서버 응답 모양은 `{ rows, total }`만 가정합니다. 다른 모양은 `fetch` 안에서 맞춥니다.
- DataGrid 열 필터는 받은 행 안에서만 거릅니다. 서버에서 찾는 조건은 FilterBar로 받습니다.
