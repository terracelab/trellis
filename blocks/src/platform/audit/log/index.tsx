// 플랫폼 기본 · 감사 로그. 조건 · 쪽은 주소에 남는다(useListQuery, 서버 페이지 목록 가이드)
import {
  Badge,
  DataGrid,
  FilterBar,
  Input,
  listField,
  PageHeader,
  Pagination,
  PeriodPicker,
  Select,
  useListQuery,
  type ListFilters,
} from '@terracelab/trellis-react';
import modules from '@terracelab/trellis-tokens/modules';
import { TODAY } from '../../../_data/index.js';
import {
  AUDIT,
  USERS,
  useScreenParams,
  useScreens,
  type AuditEntry,
} from '../../../_platform/index.js';
import { ExportButton, monthStart, Page, type CsvColumn } from '../../../_ui/index.js';

const label = (id: string) => modules.modules.find((m) => m.id === id)?.label ?? '플랫폼';
const risky = (a: string) => /권한|실패|잠금|삭제/.test(a);

/** 엑셀 다운로드 열(표와 같은 순서) */
const CSV: CsvColumn<AuditEntry>[] = [
  { label: '일시', value: 'at' },
  { label: '사용자', value: 'actor' },
  { label: '동작', value: 'action' },
  { label: '대상', value: 'target' },
  { label: '모듈', value: (a) => label(a.module) },
  { label: 'IP', value: 'ip' },
];

const ACTORS = ['all', '시스템', ...USERS.map((u) => u.name)];
const FIELDS = {
  q: listField.text(),
  actor: listField.oneOf(ACTORS, { initial: 'all' }),
  period: listField.dateRange({ initial: { from: monthStart(TODAY), to: TODAY } }),
};

/** 조건에 맞는 기록. 실제 서비스에서는 서버가 거르고 한 쪽만 돌려준다 */
const matching = ({ q, actor, period }: ListFilters<typeof FIELDS>) =>
  AUDIT.filter(
    (a) =>
      (actor === 'all' || !actor || a.actor === actor) &&
      (!q || `${a.action}${a.target}`.includes(q)) &&
      (!period || (a.at.slice(0, 10) >= period.from && a.at.slice(0, 10) <= period.to)),
  );

export default function Audit() {
  const screens = useScreens();
  const list = useListQuery({
    fields: FIELDS,
    // 검색 단추가 없는 한 줄 FilterBar라 고르면 바로 적용(검색어는 입력이 멈춘 뒤)
    apply: 'instant',
    params: useScreenParams(),
    onParamsChange: (next, { replace }) => screens.go('platform/audit/log', next, { replace }),
    fetch: async (query) => {
      const all = matching(query.filters);
      const start = (query.page - 1) * query.pageSize;
      return { rows: all.slice(start, start + query.pageSize), total: all.length };
    },
  });
  return (
    <Page
      fill
      header={
        <PageHeader
          breadcrumbs={[{ label: '관리' }, { label: '감사 로그' }]}
          title="감사 로그"
          description="5년 보관 · 수정할 수 없습니다"
          actions={
            <ExportButton
              module="platform"
              name="감사 로그"
              rows={matching(list.query.filters)}
              columns={CSV}
            >
              엑셀 다운로드
            </ExportButton>
          }
        />
      }
    >
      <FilterBar
        {...list.filterBar}
        search={
          <Input
            type="search"
            icon="search"
            placeholder="동작 · 대상"
            {...list.field('q')}
            clearable
            size="sm"
          />
        }
      >
        <PeriodPicker label="기간" {...list.field('period')} today={TODAY} size="sm" />
        <Select
          size="sm"
          width="auto"
          label="사용자"
          {...list.field('actor')}
          options={[
            { value: 'all', label: '사용자 전체' },
            { value: '시스템', label: '시스템' },
            ...USERS.map((u) => ({ value: u.name, label: `${u.name} ${u.title}` })),
          ]}
        />
      </FilterBar>
      <DataGrid
        {...list.grid}
        caption="감사 로그"
        height="fill"
        rowKey="id"
        rowTone={(a) => (risky(a.action) ? 'warning' : undefined)}
        columns={[
          { key: 'at', header: '일시', width: 'md' },
          { key: 'actor', header: '사용자', width: 'sm' },
          {
            key: 'action',
            header: '동작',
            width: 'lg',
            render: (a) => (risky(a.action) ? <Badge tone="warning">{a.action}</Badge> : a.action),
          },
          { key: 'target', header: '대상' },
          { key: 'module', header: '모듈', width: 'sm', render: (a) => label(a.module) },
          {
            key: 'ip',
            header: 'IP',
            width: 'md',
            render: (a) => <span className="tl-block-code">{a.ip}</span>,
          },
        ]}
      />
      <Pagination {...list.pagination} />
    </Page>
  );
}
