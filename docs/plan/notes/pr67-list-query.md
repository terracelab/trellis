# PR-67 서버 페이지 목록 묶음 설계 메모

2026-12-13. Patrick이 확인한 뒤 구현 범위를 정한다(09-pre-release.md PR-67 완료 조건).

**결정(2026-12-13, Patrick: "괜찮은 것 같은데", D-170):** 4절의 제안 넷을 그대로 따른다. 구현에서 바뀐 이름: 여러 개 고르기는 `listField.manyOf`, DataGrid 새 prop은 `refreshing`(상태 어휘는 loading 그대로), 같은 조건 다시 받기 실패는 DataGrid 규칙대로 행을 두고 `onError`로 알린다. 사용법은 docs/guides/lists.md.

## 1. 푸는 문제

서비스 관리자 목록 화면(회원 · 앨범 · 신고 · 환불 문의)은 모두 같은 배선을 되풀이한다.

- 조건(검색어 · 상태 · 기간)을 주소 질의와 맞춘다. 새로고침 · 뒤로 가기 · 주소 공유에서 같은 목록이 열린다.
- 페이지 · 정렬 · 쪽 크기를 들고 있다. 조건이 바뀌면 1쪽으로 돌아간다.
- 새 결과를 받는 동안 이전 결과를 보인다. 늦게 온 이전 요청의 응답은 버린다.
- 전체 수가 줄어 지금 쪽이 사라지면 마지막 쪽으로 옮긴다.

서비스는 지금 자체 훅(useListQuery)으로 묶고 있다. FilterBar · DataGrid · Pagination에는 이 배선을 맡는 자리가 없다.

## 2. 제안: 두 층

| 층 | 이름(안) | 하는 일 | 데이터 가져오기 |
|---|---|---|---|
| 상태 | `useListState` | 조건 초안 · 적용한 조건 · 쪽 · 정렬 · 쪽 크기, 주소 질의와 맞추기 | 하지 않는다. `query`를 돌려주고 앱이 자기 라이브러리에 넘긴다 |
| 가져오기 | `useListQuery` | `useListState` + 요청 · 이전 결과 유지 · 늦은 응답 버리기 · 오류 | 앱이 준 함수 하나 `fetch(query, { signal })`만 부른다 |

데이터 가져오기 라이브러리에 묶이지 않는다. 라이브러리를 쓰는 앱은 `useListState`만 쓰고 `query`를 그 라이브러리 키로 넘긴다. 라이브러리가 없는 앱은 `useListQuery`에 fetch 함수만 준다.

주소 질의 읽기 · 쓰기는 앱의 라우터에 맞춘다. `params`(지금 질의)와 `onParamsChange(next, { replace })`를 받는다. 둘 다 없으면 `window.location` · `history`를 쓴다. 블록의 `ScreenParamsProvider`와 같은 방식이다.

질의 변환(조건 ↔ 주소)은 순수 함수라 contracts `_shared/list-query.ts`에 두고 네이티브와 같이 쓴다. 훅은 react에 둔다.

## 3. 모양(안)

```tsx
const list = useListQuery({
  fields: {
    q: listField.text(),
    status: listField.oneOf(['active', 'suspended', 'reported'] as const),
    period: listField.dateRange(),
  },
  defaults: { sort: { key: 'createdAt', direction: 'desc' }, pageSize: 20 },
  fetch: (query, { signal }) => api.albums(query, { signal }), // → { rows, total }
});

<FilterBar {...list.filterBar} search={<SearchInput {...list.field('q')} />}>
  <Select label="상태" {...list.field('status')} options={STATUS} />
  <DateRangePicker label="만든 날" {...list.field('period')} />
</FilterBar>
<DataGrid {...list.grid} columns={COLUMNS} rowKey="id" caption="가족 앨범" />
<Pagination {...list.pagination} />
```

- `list.field(name)`은 입력에 `value` · `onChange`를 준다(조건 초안).
- `list.filterBar`는 `onSearch`(초안 적용) · `onReset` · `activeCount` · `resultCount` · `searching` · `onClearFilter`를 준다.
- `list.grid`는 `rows` · `sort` · `onSortChange` · `loading` · `error`를 준다.
- `list.pagination`은 `page` · `pageSize` · `total` · `onPageChange` · `onPageSizeChange`를 준다.
- `list.query`(적용한 조건 · 쪽 · 정렬) · `list.refetch()`도 돌려준다.

주소 질의 모양: `?q=한씨&status=active,reported&period=2026-11-01~2026-11-30&sort=-createdAt&page=3&size=50`. 기본값과 같은 값은 주소에 쓰지 않는다. 모르는 값 · 틀린 값은 버리고 기본값으로 연다.

## 4. 정해 주셔야 할 것

1. **조건 적용 시점.** (가) 조회 단추(Enter)를 눌러야 적용(초안 → 적용, FilterBar `onSearch`와 맞는다), (나) 고르면 바로 적용(검색어는 입력이 멈춘 뒤). 제안은 (가)를 기본으로 하고 필드마다 `instant`를 켤 수 있게 하는 것이다.
2. **가져오기 층까지 Trellis가 둘지.** 제안은 두 층 모두다. 상태 층만 두면 이전 결과 유지 · 늦은 응답 버리기를 화면마다 다시 짠다.
3. **이전 결과를 보이는 동안의 표시.** 지금 DataGrid `loading`은 행을 Skeleton으로 바꾼다. 이전 행을 그대로 두고 표 머리 아래에 얇은 진행 막대만 보이는 `refreshing` 상태를 DataGrid에 더할지. 더하면 새 상태라 contract · VRT가 늘어난다.
4. **뒤로 가기 단위.** 쪽 · 정렬 · 조건 적용마다 기록을 남기고(push), 쪽 크기 · 입력 중 초안은 남기지 않는(replace) 것을 제안한다.

## 5. 하지 않는 것

- 캐시 · 다시 가져오기 주기 · 낙관적 갱신은 데이터 라이브러리의 일이다.
- 무한 스크롤 · 커서 페이지(다음 쪽 토큰)는 이번에 넣지 않는다. 서비스 목록이 모두 쪽 번호 방식이다.
- 서버 응답 모양은 `{ rows, total }`만 가정한다. 앱이 fetch 함수 안에서 맞춘다.

## 6. 정해지면 할 일

contracts: `list-query.ts`(필드 종류 · 질의 ↔ 주소 변환 · 시험). react: `useListState` · `useListQuery`(시험: 주소 동기화 · 1쪽 되돌리기 · 늦은 응답 버리기 · 쪽 넘침), 필요하면 DataGrid `refreshing`. 문서: 가이드 한 쪽(서버 목록 화면)과 블록 하나를 이 훅으로 바꾼 예.
