// PR-61: DueBadge 시간 단위 · Stepper auto · DataGrid autoMinWidth (서비스 관리자 보강 요청 2026-12-13)
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataGrid, DueBadge, dueHourState, Stepper } from '../src/index.js';

const NOW = '2026-11-08T10:00:00+09:00';

const stubWidth = (wide: boolean) =>
  vi.stubGlobal(
    'matchMedia',
    vi.fn((media: string) => ({
      // sm(min-width)만 맞으면 sm 단계, 전부 맞으면 2xl
      matches: wide || media.includes(String(640)),
      media,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })),
  );

describe('DueBadge unit="hour"', () => {
  it('남은 시간 · 경과 시간을 글자로, 상태 색은 warnHours 기준', () => {
    render(
      <>
        <DueBadge unit="hour" due="2026-11-08T07:30:00+09:00" today={NOW} testID="over" />
        <DueBadge unit="hour" due="2026-11-08T10:40:00+09:00" today={NOW} testID="min" />
        <DueBadge unit="hour" due="2026-11-08T13:00:00+09:00" today={NOW} testID="soon" />
        <DueBadge unit="hour" due="2026-11-09T06:00:00+09:00" today={NOW} testID="later" />
        <DueBadge
          unit="hour"
          due="2026-11-08T09:00:00+09:00"
          today={NOW}
          done
          doneLabel="답변 완료"
        />
      </>,
    );
    expect(screen.getByText('2시간 경과')).toHaveAttribute('data-due', 'overdue');
    expect(screen.getByText('40분 남음')).toHaveAttribute('data-due', 'soon');
    expect(screen.getByText('3시간 남음')).toHaveAttribute('data-due', 'soon');
    expect(screen.getByText('20시간 남음')).toHaveAttribute('data-due', 'later');
    expect(screen.getByText('답변 완료')).toHaveAttribute('data-due', 'done');
    // 실제 기한 시각을 datetime으로 준다
    expect(screen.getByText('3시간 남음')).toHaveAttribute('datetime', '2026-11-08T04:00:00.000Z');
  });

  it('warnHours를 바꾸면 주의 구간이 바뀐다', () => {
    expect(dueHourState('2026-11-08T13:00:00+09:00', NOW, 2)).toBe('later');
    expect(dueHourState('2026-11-08T13:00:00+09:00', NOW, 3)).toBe('soon');
  });

  it('unit을 주지 않으면 날짜 단위 그대로', () => {
    render(<DueBadge due="2026-11-10" today="2026-11-08" />);
    expect(screen.getByText('D-2')).toHaveAttribute('data-unit', 'day');
  });
});

describe('Stepper orientation="auto"', () => {
  afterEach(() => vi.unstubAllGlobals());
  const steps = [
    { id: 'a', label: '접수', state: 'done' as const },
    { id: 'b', label: '확인', state: 'current' as const },
  ];

  it('breakpoint.md보다 좁으면 세로', () => {
    stubWidth(false);
    render(<Stepper steps={steps} orientation="auto" />);
    const list = screen.getByRole('list');
    expect(list).toHaveAttribute('data-orientation', 'vertical');
    expect(list).toHaveAttribute('data-orientation-mode', 'auto');
  });

  it('넓으면 가로, 정한 방향은 폭과 상관없다', () => {
    stubWidth(true);
    render(
      <>
        <Stepper steps={steps} orientation="auto" label="자동" />
        <Stepper steps={steps} orientation="vertical" label="세로" />
      </>,
    );
    expect(screen.getByRole('list', { name: '자동' })).toHaveAttribute(
      'data-orientation',
      'horizontal',
    );
    expect(screen.getByRole('list', { name: '세로' })).toHaveAttribute(
      'data-orientation',
      'vertical',
    );
  });
});

describe('DataGrid autoMinWidth', () => {
  const rows = [{ id: 'P-1', name: '한빛무역', owner: '김도윤', balance: 1000 }];
  const columns = [
    { key: 'name', header: '거래처' },
    { key: 'owner', header: '담당자' },
    { key: 'balance', header: '잔액', width: 'lg' as const, format: 'amount' as const },
  ];
  const minWidth = () =>
    (document.querySelector('.tl-data-grid__table') as HTMLElement).style.minWidth;

  it('없으면 auto 열 2.5(160) 단위', () => {
    render(<DataGrid caption="거래처" rows={rows} rowKey="id" columns={columns} />);
    expect(minWidth()).toBe('calc(var(--tl-space-64) * 8)');
  });

  it('주면 auto 열이 그 단계 폭으로 센다', () => {
    render(
      <DataGrid caption="거래처" rows={rows} rowKey="id" columns={columns} autoMinWidth="xl" />,
    );
    expect(minWidth()).toBe('calc(var(--tl-space-64) * 11)');
  });
});
