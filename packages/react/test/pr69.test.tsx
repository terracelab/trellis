// 작은 props(PR-69, 서비스 관리자 보강 요청): KpiCard digits · finance, DataGrid finance 방향 고정 ·
// 열 없는 groupBy, Checklist labels, PageHeader 경로 · 형제 이동, AppShellAside size
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  AppShell,
  AppShellAside,
  Button,
  Checklist,
  DataGrid,
  KpiCard,
  PageHeader,
  TrellisProvider,
} from '../src/core/index.js';
import { kpiValue } from '../src/KpiCard/KpiCard.js';

describe('KpiCard digits · finance', () => {
  it('digits로 소수 자리를 정한다(number · amount 기본 0, percent 기본 1)', () => {
    expect(kpiValue(4.5, 'number').text).toBe('5');
    expect(kpiValue(4.567, 'number', '배', 'KRW', 'ko', 2)).toEqual({ text: '4.57', unit: '배' });
    expect(kpiValue(1234.5, 'amount', undefined, 'KRW', 'ko', 1).text).toBe('1,234.5');
    expect(kpiValue(12.345, 'percent').text).toBe('12.3');
    expect(kpiValue(12.345, 'percent', undefined, 'KRW', 'ko', 2).text).toBe('12.35');
    expect(kpiValue(12.345, 'percent', undefined, 'KRW', 'ko', 0).text).toBe('12');
    // 범위 밖은 0 ~ 6으로 자른다
    expect(kpiValue(1.123456789, 'number', undefined, 'KRW', 'ko', 12).text).toBe('1.123457');
    expect(kpiValue(1.5, 'number', undefined, 'KRW', 'ko', -3).text).toBe('2');
  });

  it('카드에 digits가 들어가고 finance가 숫자 색의 뜻을 정한다', () => {
    const { container } = render(
      <>
        <KpiCard label="평균 응답" value={2.345} unit="초" digits={2} />
        <KpiCard label="이번 달 입금" value={1_250_000} format="amount" finance="income" />
        <KpiCard label="이번 달 환불" value={320_000} format="amount" finance="expense" />
      </>,
    );
    const numbers = container.querySelectorAll('.tl-kpi-card__number');
    expect(numbers[0]).toHaveTextContent('2.35');
    expect(numbers[0]).not.toHaveAttribute('data-finance');
    expect(numbers[1]).toHaveAttribute('data-finance', 'income');
    // 환불은 양수여도 지출 색
    expect(numbers[2]).toHaveAttribute('data-finance', 'expense');
  });
});

type Row = { id: string; who: string; team: string; amount: number };
const ROWS: Row[] = [
  { id: 'r1', who: '김서연', team: '운영', amount: 120_000 },
  { id: 'r2', who: '박지훈', team: '운영', amount: 0 },
  { id: 'r3', who: '이하늘', team: '정산', amount: -40_000 },
];

describe('DataGrid finance 방향 · 열 없는 groupBy', () => {
  it("finance='expense'면 양수도 지출 색, true면 부호, 0은 색이 없다", () => {
    const { container, unmount } = render(
      <DataGrid
        caption="환불"
        rowKey="id"
        rows={ROWS}
        columns={[
          { key: 'who', header: '이름' },
          { key: 'amount', header: '환불액', format: 'amount', finance: 'expense' },
        ]}
      />,
    );
    const fin = [...container.querySelectorAll('td')].map((td) => td.getAttribute('data-finance'));
    expect(fin.filter(Boolean)).toEqual(['expense', 'expense']);
    unmount();

    const signed = render(
      <DataGrid
        caption="손익"
        rowKey="id"
        rows={ROWS}
        columns={[
          { key: 'who', header: '이름' },
          { key: 'amount', header: '손익', format: 'amount', finance: true },
        ]}
      />,
    );
    const signedFin = [...signed.container.querySelectorAll('td')].map((td) =>
      td.getAttribute('data-finance'),
    );
    expect(signedFin.filter(Boolean)).toEqual(['income', 'expense']);
  });

  it('groupBy 열이 columns에 없어도 행 값으로 묶는다', () => {
    const { container } = render(
      <DataGrid
        caption="담당"
        rowKey="id"
        rows={ROWS}
        groupBy="team"
        columns={[
          { key: 'who', header: '이름' },
          { key: 'amount', header: '금액', format: 'amount' },
        ]}
      />,
    );
    const labels = [...container.querySelectorAll('.tl-data-grid__group-label')].map(
      (el) => el.textContent,
    );
    expect(labels).toEqual(['운영', '정산']);
    // 묶음 열을 따로 보이지 않는다
    expect(screen.queryByRole('columnheader', { name: 'team' })).toBeNull();
  });
});

describe('Checklist labels', () => {
  it('상태 글자를 서비스 어휘로 바꾸고, 남은 항목 요약도 같은 글자를 쓴다', () => {
    render(
      <Checklist
        label="출시 점검"
        today="2026-12-16"
        labels={{ done: '통과', blocked: '막힘' }}
        items={[
          { id: 'a', title: '약관 검토', state: 'done' },
          { id: 'b', title: '결제 연결', state: 'blocked' },
          { id: 'c', title: '알림 문구', state: 'pending' },
        ]}
      />,
    );
    const states = [...document.querySelectorAll('.tl-checklist__state')].map(
      (el) => el.textContent,
    );
    // labels에 없는 상태(pending)는 기본 글자 그대로
    expect(states).toEqual(['통과', '막힘', '대기']);
    // 진행 요약 막대 이름 · 남은 항목 요약도 같은 어휘
    expect(screen.getByRole('progressbar', { name: /통과/ })).toBeInTheDocument();
    expect(document.body.textContent).toMatch(/막힘 1/);
    expect(document.body.textContent).not.toMatch(/완료|보류/);
  });
});

describe('PageHeader 경로 · 형제 이동', () => {
  it('앱 안 주소는 TrellisProvider navigate로 옮기고, 새 탭 · 바깥 주소는 그대로 둔다', () => {
    const navigate = vi.fn();
    render(
      <TrellisProvider navigate={navigate}>
        <PageHeader
          title="회원 상세"
          breadcrumbs={[
            { label: '회원', href: '/members' },
            { label: '도움말', href: 'https://example.com/help' },
            { label: '김서연' },
          ]}
        />
      </TrellisProvider>,
    );
    const members = screen.getByRole('link', { name: '회원' });
    expect(fireEvent.click(members)).toBe(false);
    expect(navigate).toHaveBeenCalledWith('/members');
    // 새 탭으로 열기는 브라우저에 맡긴다
    navigate.mockClear();
    expect(fireEvent.click(members, { metaKey: true })).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
    // 바깥 주소는 navigate를 거치지 않는다
    expect(fireEvent.click(screen.getByRole('link', { name: '도움말' }))).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('형제 탭은 onSiblingPress가 먼저, 없으면 navigate', () => {
    const navigate = vi.fn();
    const onSiblingPress = vi.fn();
    const siblings = [
      { label: '기본 정보', href: '/members/1', current: true },
      { label: '결제 내역', href: '/members/1/payments' },
    ];
    const { rerender } = render(
      <TrellisProvider navigate={navigate}>
        <PageHeader title="김서연" siblings={siblings} onSiblingPress={onSiblingPress} />
      </TrellisProvider>,
    );
    fireEvent.click(screen.getByRole('link', { name: '결제 내역' }));
    expect(onSiblingPress).toHaveBeenCalledWith('/members/1/payments');
    expect(navigate).not.toHaveBeenCalled();
    rerender(
      <TrellisProvider navigate={navigate}>
        <PageHeader title="김서연" siblings={siblings} />
      </TrellisProvider>,
    );
    fireEvent.click(screen.getByRole('link', { name: '결제 내역' }));
    expect(navigate).toHaveBeenCalledWith('/members/1/payments');
  });

  it('TrellisProvider navigate가 없으면 보통 링크로 둔다', () => {
    render(<PageHeader title="회원 상세" breadcrumbs={[{ label: '회원', href: '/members' }]} />);
    expect(fireEvent.click(screen.getByRole('link', { name: '회원' }))).toBe(true);
  });
});

describe('AppShellAside size', () => {
  const widthOf = (c: HTMLElement) =>
    (c.querySelector('.tl-app-shell') as HTMLElement).style.getPropertyValue(
      '--tl-app-shell-aside-width',
    );

  it("size='lg'면 처음 폭 520, 기본 폭 되돌리기도 520", () => {
    const { container } = render(
      <AppShell fill="contained" brand="테라스원">
        <AppShellAside title="회원 상세" size="lg" defaultOpen>
          상세
        </AppShellAside>
      </AppShell>,
    );
    expect(widthOf(container)).toBe('520px');
    const handle = screen.getByRole('separator', { name: '회원 상세 폭' });
    expect(handle).toHaveAttribute('aria-valuenow', '520');
    fireEvent.keyDown(handle, { key: 'Home' });
    expect(widthOf(container)).toBe('320px');
    fireEvent.keyDown(handle, { key: 'Enter' });
    expect(widthOf(container)).toBe('520px');
  });

  it('size가 바뀌면 사람이 정한 폭을 걷고 새 처음 폭으로 연다. 옆 칸이 사라지면 틀 기본', () => {
    function Demo() {
      const [size, setSize] = useState<'md' | 'lg' | undefined>('md');
      return (
        <AppShell fill="contained" brand="테라스원">
          <Button onPress={() => setSize('lg')}>넓게</Button>
          <Button onPress={() => setSize(undefined)}>닫기</Button>
          {size && (
            <AppShellAside title="회원 상세" size={size} defaultOpen>
              상세
            </AppShellAside>
          )}
        </AppShell>
      );
    }
    const { container } = render(<Demo />);
    expect(widthOf(container)).toBe('400px');
    fireEvent.keyDown(screen.getByRole('separator'), { key: 'End' });
    expect(widthOf(container)).toBe('720px');
    fireEvent.click(screen.getByRole('button', { name: '넓게' }));
    expect(widthOf(container)).toBe('520px');
    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    // 옆 칸이 없고 defaultAsideWidth도 없으면 폭 변수를 쓰지 않는다(CSS 기본 400)
    expect(widthOf(container)).toBe('');
  });

  it('size가 없으면 이전과 같다(defaultAsideWidth 그대로)', () => {
    const { container } = render(
      <AppShell fill="contained" brand="테라스원" defaultAsideWidth={440}>
        <AppShellAside title="회원 상세" defaultOpen>
          상세
        </AppShellAside>
      </AppShell>,
    );
    expect(widthOf(container)).toBe('440px');
  });
});
