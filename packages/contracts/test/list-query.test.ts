// 서버 페이지 목록 조건(PR-67): 조건 칸 · 주소 질의 ↔ 질의 변환
import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  countListFilters,
  initialListQuery,
  listField,
  listPageCount,
  listQueryKey,
  listSearchString,
  readListQuery,
  writeListQuery,
  type ListFieldInput,
  type ListFilters,
  type ListQueryOptions,
} from '../src/_shared/list-query.js';

const fields = {
  q: listField.text(),
  status: listField.manyOf(['active', 'suspended', 'reported'] as const),
  plan: listField.oneOf(['all', 'free', 'plus'] as const, { initial: 'all' }),
  period: listField.dateRange(),
};
const options: ListQueryOptions<typeof fields> = {
  fields,
  defaults: { sort: { key: 'createdAt', direction: 'desc' } },
  pageSizeOptions: [20, 50, 100],
  sortKeys: ['createdAt', 'name'],
};

describe('질의 ↔ 주소', () => {
  it('아무것도 없는 주소는 기본값', () => {
    expect(readListQuery(options, '')).toEqual({
      filters: { q: '', status: [], plan: 'all', period: null },
      page: 1,
      pageSize: 20,
      sort: { key: 'createdAt', direction: 'desc' },
    });
    expect(readListQuery(options, undefined)).toEqual(initialListQuery(options));
  });

  it('메모의 주소 모양을 읽고 같은 값으로 다시 쓴다', () => {
    const url =
      'q=%ED%95%9C%EC%94%A8&status=active,reported&period=2026-11-01~2026-11-30&sort=-name&page=3&size=50';
    const query = readListQuery(options, url);
    expect(query).toEqual({
      filters: {
        q: '한씨',
        status: ['active', 'reported'],
        plan: 'all',
        period: { from: '2026-11-01', to: '2026-11-30' },
      },
      page: 3,
      pageSize: 50,
      sort: { key: 'name', direction: 'desc' },
    });
    const params = writeListQuery(options, query);
    expect(params).toEqual({
      q: '한씨',
      status: 'active,reported',
      period: '2026-11-01~2026-11-30',
      sort: '-name',
      size: '50',
      page: '3',
    });
    expect(listSearchString(params)).toBe(
      'q=%ED%95%9C%EC%94%A8&status=active,reported&period=2026-11-01~2026-11-30&sort=-name&size=50&page=3',
    );
  });

  it('기본값과 같은 값은 쓰지 않는다', () => {
    expect(writeListQuery(options, initialListQuery(options))).toEqual({});
    const q = initialListQuery(options);
    expect(writeListQuery(options, { ...q, filters: { ...q.filters, q: '   ' } })).toEqual({});
  });

  it('모르는 값 · 틀린 값은 그 칸만 기본값', () => {
    const query = readListQuery(
      options,
      'status=active,deleted&plan=gold&period=2026-02-30~2026-03-01&sort=-password&page=-2&size=7',
    );
    expect(query.filters.status).toEqual(['active']);
    expect(query.filters.plan).toBe('all');
    expect(query.filters.period).toBeNull();
    expect(query.sort).toEqual({ key: 'createdAt', direction: 'desc' });
    expect(query.page).toBe(1);
    expect(query.pageSize).toBe(20);
    expect(readListQuery(options, 'status=deleted').filters.status).toEqual([]);
    expect(readListQuery(options, 'page=2.5').page).toBe(1);
  });

  it('거꾸로 된 기간은 바로 놓고, 정렬을 비운 상태는 sort=로 남긴다', () => {
    expect(readListQuery(options, 'period=2026-11-30~2026-11-01').filters.period).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
    });
    const q = { ...initialListQuery(options), sort: null };
    expect(writeListQuery(options, q)).toEqual({ sort: '' });
    expect(readListQuery(options, 'sort=').sort).toBeNull();
  });

  it('지금 주소의 다른 값(id · tab)은 두고 목록 값만 바꾼다', () => {
    const q = { ...initialListQuery(options), page: 2 };
    expect(writeListQuery(options, q, 'id=a-12&tab=log&page=9&q=old')).toEqual({
      id: 'a-12',
      tab: 'log',
      page: '2',
    });
    expect(writeListQuery(options, q, { id: 'a-12', empty: undefined })).toEqual({
      id: 'a-12',
      page: '2',
    });
  });

  it('pageSizeOptions가 없으면 1 ~ 1000 정수를 믿는다', () => {
    const plain = { fields: { q: listField.text() } };
    expect(readListQuery(plain, 'size=30').pageSize).toBe(30);
    expect(readListQuery(plain, 'size=5000').pageSize).toBe(20);
    expect(readListQuery(plain, 'sort=anything').sort).toEqual({
      key: 'anything',
      direction: 'asc',
    });
  });

  it('쪽 · 정렬 이름과 겹치는 칸은 막는다', () => {
    expect(() => readListQuery({ fields: { page: listField.text() } }, '')).toThrow(/page/);
  });

  it('listQueryKey는 같은 질의면 같은 글자(순서 무관)', () => {
    const a = readListQuery(options, 'status=reported,active&page=2');
    const b = readListQuery(options, 'page=2&status=reported,active');
    expect(listQueryKey(options, a)).toBe(listQueryKey(options, b));
    expect(listQueryKey(options, a)).not.toBe(listQueryKey(options, { ...a, page: 3 }));
  });
});

describe('조건 칸', () => {
  it('coerce: 입력이 보낸 모르는 값은 기본값', () => {
    expect(fields.plan.coerce('gold')).toBe('all');
    expect(fields.plan.coerce(null)).toBe('all');
    expect(fields.status.coerce(['reported', 'x', 'reported'])).toEqual(['reported']);
    expect(fields.period.coerce({ from: '2026-12-31', to: '2026-12-01' })).toEqual({
      from: '2026-12-01',
      to: '2026-12-31',
    });
    expect(fields.q.clean('  한씨 ')).toBe('한씨');
  });

  it('기본값이 있는 기간을 비우면 period=로 남긴다', () => {
    const month = { from: '2026-12-01', to: '2026-12-13' };
    const period = listField.dateRange({ initial: month });
    expect(period.format(month)).toBeNull();
    expect(period.format(null)).toBe('');
    expect(period.parse('')).toBeNull();
    expect(listField.dateRange().parse('')).toBeUndefined();
  });

  it('countListFilters: 기본값에서 바꾼 칸 수(여러 개 고르기는 순서 무관)', () => {
    const f = { ...initialListQuery(options).filters };
    expect(countListFilters(fields, f)).toBe(0);
    expect(countListFilters(fields, { ...f, q: '한', status: ['active'], plan: 'plus' })).toBe(3);
    const many = listField.manyOf(['a', 'b'] as const, { initial: ['a', 'b'] });
    expect(many.equal(['b', 'a'], ['a', 'b'])).toBe(true);
  });

  it('listPageCount: 최소 1쪽', () => {
    expect(listPageCount(0, 20)).toBe(1);
    expect(listPageCount(41, 20)).toBe(3);
  });

  it('타입: 칸 정의에서 조건 값 · 입력 값을 얻는다', () => {
    expectTypeOf<ListFilters<typeof fields>['status']>().toEqualTypeOf<
      readonly ('active' | 'suspended' | 'reported')[]
    >();
    expectTypeOf<ListFilters<typeof fields>['plan']>().toEqualTypeOf<
      'all' | 'free' | 'plus' | null
    >();
    expectTypeOf<ListFieldInput<typeof fields, 'plan'>>().toEqualTypeOf<string | null>();
    expectTypeOf<ListFieldInput<typeof fields, 'q'>>().toEqualTypeOf<string>();
  });
});

describe('값 목록 없는 하나 고르기(PR-69)', () => {
  const opts = {
    fields: {
      assignee: listField.value(),
      album: listField.value({ accept: (v) => /^alb_\d+$/.test(v) }),
      endsOn: listField.date(),
      owner: listField.value({ initial: 'me' }),
    },
  };

  it('빈 값이 아닌 글자를 받아 주소에 그대로 쓴다', () => {
    const q = readListQuery(opts, 'assignee=admin-12&album=alb_9&endsOn=2026-12-31');
    expect(q.filters).toEqual({
      assignee: 'admin-12',
      album: 'alb_9',
      endsOn: '2026-12-31',
      owner: 'me',
    });
    expect(listSearchString(writeListQuery(opts, q))).toBe(
      'assignee=admin-12&album=alb_9&endsOn=2026-12-31',
    );
  });

  it('accept가 거른 값 · 틀린 날짜 · 빈 값은 기본값', () => {
    const q = readListQuery(opts, 'assignee=&album=x1&endsOn=2026-02-30');
    expect(q.filters).toMatchObject({ assignee: null, album: null, endsOn: null });
  });

  it('기본값이 있으면 비운 상태를 빈 값으로 남긴다(oneOf와 같다)', () => {
    const f = opts.fields.owner;
    expect(f.format('me')).toBeNull();
    expect(f.format(null)).toBe('');
    expect(f.parse('')).toBeNull();
    expect(f.coerce(null)).toBeNull();
    expect(f.coerce('' as string)).toBe('me');
  });
});
