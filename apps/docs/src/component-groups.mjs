// 컴포넌트 묶음 — 사이드바(astro.config.mjs) · 전체 목록(ComponentCards.astro) · 묶음 페이지(ComponentGroup.astro,
// sync-content.mjs가 docs/components/groups/<id>.mdx를 만든다)가 같이 쓴다.
// 일반 부품을 먼저, 업무 영역 부품을 뒤에, 차트를 맨 끝에 둔다. 묶음 안은 이름 순서다.
// 새 컴포넌트는 반드시 한 묶음에 넣는다. 빠지거나 없는 이름이 있으면 assertGroups가 빌드를 멈춘다.

/**
 * intro: 묶음 페이지 첫 문단(한 · 영). guide: 같이 볼 가이드 한 줄 [앞, 링크 글자, 뒤]. preview: 미리보기에 쓸 예시(없으면 첫 예시).
 * fill: 미리보기 무대를 처음부터 고정 폭으로(가로로 늘어놓는 예시가 내용 폭에서 세로로 접히는 것)
 * wide: 화면 하나를 통째로 그리는 예시(앱 틀). 넓은 무대에 그리고 칸 폭에 맞을 때까지 더 줄인다
 * @typedef {{ ko: string, en: string }} Text
 * @typedef {{ slug: string, ko: [string, string, string], en: [string, string, string] }} GuideLine
 * @typedef {{ id: string, ko: string, en: string, intro: Text, guide?: GuideLine, preview?: Record<string, string>, fill?: string[], wide?: string[], names: string[] }} ComponentGroup
 */

/** @type {ComponentGroup[]} */
export const COMPONENT_GROUPS = [
  {
    id: 'layout',
    ko: '틀 · 레이아웃',
    en: 'Layout',
    preview: { TrellisProvider: 'CompanyTheme' },
    fill: ['Card', 'SectionHeader'],
    wide: ['AppShell'],
    intro: {
      ko: '화면의 틀과 구역을 잡는 컴포넌트입니다. 앱 맨 바깥의 TrellisProvider와 AppShell 안에 페이지 머리 · 구역 제목 · 카드를 놓습니다.',
      en: 'Components that set up the frame and sections of a screen. Inside TrellisProvider and AppShell you place the page header, section headers and cards.',
    },
    guide: {
      slug: 'dashboards',
      ko: ['대시보드 카드 배치는 ', '대시보드 만들기', '에 있습니다.'],
      en: ['How to lay out dashboard cards is in ', 'Building dashboards', '.'],
    },
    names: [
      'AppShell',
      'Card',
      'DashboardGrid',
      'Divider',
      'PageHeader',
      'SectionHeader',
      'TrellisProvider',
    ],
  },
  {
    id: 'navigation',
    ko: '이동',
    en: 'Navigation',
    intro: {
      ko: '화면 사이를 옮기거나 한 화면 안의 보기를 바꿀 때 씁니다. 사이드바 메뉴 · 탭 · 페이지 이동 · 처리 단계 · 빠른 찾기가 있습니다.',
      en: 'Use these to move between screens or switch views within one: the sidebar menu, tabs, pagination, process steps and quick search.',
    },
    names: [
      'CommandPalette',
      'Link',
      'Pagination',
      'SegmentedControl',
      'SideNav',
      'Stepper',
      'Tabs',
    ],
  },
  {
    id: 'actions',
    ko: '버튼 · 동작',
    en: 'Buttons and actions',
    intro: {
      ko: '동작을 실행하는 단추와 동작 묶음입니다. 단추 · 아이콘 단추 · 더 보기 메뉴 · 도구 줄 · 폼 아래 저장 줄이 있습니다.',
      en: 'Buttons and groups of actions: buttons, icon buttons, overflow menus, toolbars and the save bar under a form.',
    },
    names: ['ActionBar', 'Button', 'ContextMenu', 'CopyButton', 'IconButton', 'Menu', 'Toolbar'],
  },
  {
    id: 'inputs',
    ko: '입력',
    en: 'Inputs',
    intro: {
      ko: '값 하나를 받는 기본 입력입니다. 글자 · 선택 · 켜고 끄기 · 날짜와 시각 · 색 · 파일을 받습니다. 라벨과 오류는 Field로 붙입니다.',
      en: 'Basic inputs that take one value: text, choices, toggles, dates and times, colors and files. Labels and errors come from Field.',
    },
    guide: {
      slug: 'forms',
      ko: ['입력을 폼으로 묶는 법은 ', '폼 만들기', '에 있습니다.'],
      en: ['How to combine inputs into a form is in ', 'Building forms', '.'],
    },
    fill: ['Textarea'],
    names: [
      'Checkbox',
      'CheckboxGroup',
      'ColorField',
      'DateField',
      'FileUpload',
      'Input',
      'MultiSelect',
      'PeriodPicker',
      'RadioGroup',
      'Select',
      'SelectableCard',
      'Switch',
      'TagInput',
      'Textarea',
      'TimeField',
    ],
  },
  {
    id: 'business-inputs',
    ko: '업무 입력',
    en: 'Business inputs',
    intro: {
      ko: '업무 값에 맞춘 입력입니다. 금액 · 수량 · 사업자등록번호 같은 번호 · 주소 · 코드 검색 · 바코드와 줄 단위 품목 입력이 있습니다.',
      en: 'Inputs shaped for business values: amounts, quantities, numbers such as business registration numbers, addresses, code search, barcodes and line items.',
    },
    guide: {
      slug: 'forms',
      ko: ['입력을 폼으로 묶는 법은 ', '폼 만들기', '에 있습니다.'],
      en: ['How to combine inputs into a form is in ', 'Building forms', '.'],
    },
    names: [
      'AddressInput',
      'AmountInput',
      'CodeSearch',
      'LineItemsEditor',
      'MaskedInput',
      'QuantityInput',
      'ScanField',
    ],
  },
  {
    id: 'forms',
    ko: '폼',
    en: 'Forms',
    intro: {
      ko: '입력을 폼으로 묶고 검증 결과를 보여 줍니다. 라벨 · 도움말 · 오류, 폼 묶음, 오류 모음, 저장 전 변경 비교가 있습니다.',
      en: 'Group inputs into forms and show validation results: labels, help and errors, form sections, error summaries and a before and after diff.',
    },
    guide: {
      slug: 'forms',
      ko: ['폼을 짜는 순서는 ', '폼 만들기', '에 있습니다.'],
      en: ['How to put a form together is in ', 'Building forms', '.'],
    },
    names: ['ChangeDiff', 'ErrorSummary', 'Field', 'FormSection', 'IssueList'],
  },
  {
    id: 'lists',
    ko: '목록 · 표',
    en: 'Lists and tables',
    intro: {
      ko: '여러 건을 보여 주고 고르는 화면의 본체입니다. 업무 표 · 표 위 필터 줄 · 목록 · 상세의 왼쪽 목록 · 칸반 · 속성 목록이 있습니다.',
      en: 'The core of screens that show and pick records: the data grid, the filter bar above it, master-detail lists, kanban boards and description lists.',
    },
    guide: {
      slug: 'patterns',
      ko: ['목록 · 상세 화면의 짜임은 ', '화면 패턴', '에 있습니다.'],
      en: ['The layout of list and detail screens is in ', 'Screen patterns', '.'],
    },
    names: ['DataGrid', 'DescriptionList', 'FilterBar', 'KanbanBoard', 'SelectableList'],
  },
  {
    id: 'display',
    ko: '표시',
    en: 'Display',
    fill: ['KpiCard'],
    intro: {
      ko: '상태와 값을 짧게 보여 줍니다. 상태 배지 · 상태 점 · 태그 · 기한 · 증감 · 지표 카드 · 아이콘 · QR 코드 · 가린 개인정보 · 금액 계산 줄이 있습니다.',
      en: 'Show status and values briefly: status badges and dots, tags, due dates, deltas, KPI cards, icons, QR codes, masked personal data and amount breakdowns.',
    },
    names: [
      'AmountBreakdown',
      'Badge',
      'Delta',
      'DueBadge',
      'Icon',
      'KpiCard',
      'MaskedValue',
      'ModuleIcon',
      'QrCode',
      'StatusDot',
      'Tag',
    ],
  },
  {
    id: 'feedback',
    ko: '피드백 · 알림',
    en: 'Feedback and alerts',
    intro: {
      ko: '방금 한 일의 결과와 기다림, 알림을 보여 줍니다. 토스트 · 배너 · 빈 상태 · 진행 막대 · 스피너 · 자리 표시 · 알림 목록이 있습니다.',
      en: 'Show results, waiting and notifications: toasts, banners, empty states, progress bars, spinners, skeletons and notification lists.',
    },
    names: [
      'Banner',
      'EmptyState',
      'NotificationCard',
      'NotificationItem',
      'NotificationList',
      'Progress',
      'Skeleton',
      'Spinner',
      'Toast',
    ],
  },
  {
    id: 'overlays',
    ko: '오버레이',
    en: 'Overlays',
    intro: {
      ko: '화면을 떠나지 않고 위에 여는 창입니다. 확인 대화상자 · 사유 입력 · 옆 서랍 · 작은 패널 · 도움말 한 줄이 있습니다. 미리보기에는 여는 단추가 보입니다.',
      en: 'Windows that open on top of the screen without leaving it: confirm dialogs, reason dialogs, drawers, popovers and tooltips. The previews show the button that opens them.',
    },
    names: ['Dialog', 'Drawer', 'Popover', 'ReasonDialog', 'Tooltip'],
  },
  {
    id: 'people',
    ko: '사람 · 조직',
    en: 'People and organization',
    intro: {
      ko: '사람과 조직을 보여 줍니다. 아바타 · 이름표 · 구성원 머리 · 조직도 · 역할별 권한 표가 있습니다.',
      en: 'Show people and the organization: avatars, person labels, profile headers, the org chart and the role permission matrix.',
    },
    names: [
      'Avatar',
      'AvatarGroup',
      'OrgChart',
      'PermissionMatrix',
      'PersonLabel',
      'ProfileHeader',
    ],
  },
  {
    id: 'schedule',
    ko: '일정 · 진행',
    en: 'Schedules and progress',
    intro: {
      ko: '날짜와 차례가 있는 일을 보여 줍니다. 월 달력 · 팀 일정 · 30일 기한 줄 · 처리 이력 · 할 일 목록이 있습니다.',
      en: 'Show work that has dates and an order: the month calendar, team schedule, 30-day deadline strip, history timeline and checklists.',
    },
    names: ['Checklist', 'DeadlineStrip', 'MonthCalendar', 'TeamSchedule', 'Timeline'],
  },
  {
    id: 'approval',
    ko: '결재 · 문서',
    en: 'Approvals and files',
    preview: { FileViewer: 'Pdf' },
    intro: {
      ko: '전자결재와 문서 · 파일을 다룹니다. 결재선 보기와 고치기 · 첨부 파일 · 파일 보기 · 폴더 트리 · A4 서식이 있습니다.',
      en: 'Electronic approval, documents and files: the approval line and its editor, attachments, the file viewer, folder trees and A4 paper forms.',
    },
    names: [
      'ApprovalLine',
      'ApprovalLineEditor',
      'Attachment',
      'FileViewer',
      'FolderTree',
      'Paper',
    ],
  },
  {
    id: 'hr',
    ko: '인사 · 근태',
    en: 'HR and attendance',
    intro: {
      ko: '인사와 근태 화면에 씁니다. 인사기록카드 · 연차 · 임금명세서 · 출퇴근 기록 · 주 근무 시간 · 요일별 출퇴근 막대가 있습니다.',
      en: 'For HR and attendance screens: the personnel record card, leave balance, payslip, time clock, weekly work hours and the weekly attendance timeline.',
    },
    names: ['HrRecord', 'LeaveBalance', 'Payslip', 'TimeClock', 'WorkHoursMeter', 'WorkTimeline'],
  },
  {
    id: 'conversation',
    ko: '대화 · 에이전트',
    en: 'Conversation and agents',
    intro: {
      ko: '메신저 · 상담과 AI 에이전트 화면에 씁니다. 메시지 목록 · 입력 칸 · 서식 있는 답변 · 출처 · 추천 질문 · 실행 단계 · 변경 제안 · 작업 재생이 있습니다.',
      en: 'For messenger, support and AI agent screens: message threads, the composer, rich answers, citations, suggestions, run steps, change proposals and agent replay.',
    },
    guide: {
      slug: 'conversation',
      ko: ['대화 화면을 짜는 법은 ', '에이전트 대화 화면', '에 있습니다.'],
      en: ['How to build a conversation screen is in ', 'Agent conversation screens', '.'],
    },
    names: [
      'AgentReplay',
      'Citation',
      'Composer',
      'MessageThread',
      'ProposalCard',
      'RichText',
      'RunSteps',
      'SuggestionChips',
    ],
  },
  {
    id: 'charts',
    ko: '차트',
    en: 'Charts',
    intro: {
      ko: '숫자의 추이 · 구성 · 비교 · 분포 · 흐름을 보여 줍니다. 차트는 ChartCard에 담고 표로 보기를 함께 둡니다.',
      en: 'Show trends, composition, comparison, distribution and flow of numbers. Put each chart in a ChartCard with a table view.',
    },
    guide: {
      slug: 'charts',
      ko: ['어떤 차트를 쓸지는 ', '차트 고르기', '에 있습니다.'],
      en: ['Which chart to use is in ', 'Choosing a chart', '.'],
    },
    names: [
      'BarList',
      'BulletBar',
      'CalendarHeatmap',
      'ChartCard',
      'CohortChart',
      'ComboChart',
      'DataBar',
      'Donut',
      'FunnelChart',
      'HeatCell',
      'Histogram',
      'Legend',
      'MatrixHeatmap',
      'RadialMeter',
      'RegionTileMap',
      'SankeyChart',
      'ScatterChart',
      'SegmentedBar',
      'Sparkline',
      'Treemap',
      'TrendChart',
      'WaterfallChart',
    ],
  },
];

/** 묶음 페이지 주소(언어 경로 없이). 컴포넌트 페이지와 겹치지 않게 groups/ 아래에 둔다 */
export const groupSlug = (id) => `docs/components/groups/${id}`;

/** PascalCase → 페이지 주소의 케밥(sync-content.mjs와 같은 규칙) */
export const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/**
 * 묶음이 manifest의 컴포넌트와 하나도 빠짐없이 한 번씩 맞는지 본다. 틀리면 이유를 모아 던진다
 * @param {{ name: string, category: string, examples: { name: string }[] }[]} components
 */
export function assertGroups(components) {
  const errors = [];
  const known = new Set(components.map((c) => c.name));
  const seen = new Map();
  for (const g of COMPONENT_GROUPS)
    for (const n of g.names) {
      if (seen.has(n)) errors.push(`${n}: '${seen.get(n)}'와 '${g.id}' 두 묶음에 있다`);
      seen.set(n, g.id);
      if (!known.has(n)) errors.push(`${n}: manifest에 없는 컴포넌트다('${g.id}')`);
    }
  const byName = new Map(components.map((c) => [c.name, c]));
  for (const g of COMPONENT_GROUPS)
    for (const [key, list] of Object.entries({ fill: g.fill, wide: g.wide }))
      for (const n of list ?? [])
        if (!g.names.includes(n)) errors.push(`${n}: '${g.id}' ${key}에 있지만 묶음에 없다`);
  for (const g of COMPONENT_GROUPS)
    for (const [n, example] of Object.entries(g.preview ?? {})) {
      if (!g.names.includes(n)) errors.push(`${n}: '${g.id}' 미리보기에 있지만 묶음에 없다`);
      else if (!byName.get(n)?.examples.some((e) => e.name === example))
        errors.push(`${n}: 미리보기 예시 '${example}'가 없다`);
    }
  for (const c of components) {
    if (kebab(c.name) === 'groups')
      errors.push(`${c.name}: 주소가 묶음 페이지 폴더(groups)와 겹친다`);
    if (!c.examples?.length) errors.push(`${c.name}: 미리보기에 쓸 예시가 없다`);
    if (!seen.has(c.name))
      errors.push(`${c.name}: 어느 묶음에도 없다. src/component-groups.mjs에 넣는다`);
    else if ((c.category === 'chart') !== (seen.get(c.name) === 'charts'))
      errors.push(`${c.name}: category '${c.category}'인데 '${seen.get(c.name)}' 묶음에 있다`);
  }
  if (errors.length)
    throw new Error(`컴포넌트 묶음 오류 ${errors.length}건\n- ${errors.join('\n- ')}`);
}
