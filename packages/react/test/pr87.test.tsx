// KpiCard 추이선 자리 · 앱이 가진 SVG 아이콘(PR-87, 단축 링크 콘솔 보강 요청)
import { KPI_TREND_SIZE } from '@terracelab/trellis-contracts';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button, Icon, IconButton, KpiCard, TrellisProvider } from '../src/core/index.js';

const WEEK = [1204, 1310, 1275, 1422, 1390, 1688, 1820];

describe('KpiCard trend', () => {
  it('값 옆에 추이선을 그리고, 이름에 지표 이름과 첫 값 · 끝 값을 넣는다', () => {
    const { container } = render(
      <KpiCard label="오늘 클릭" value={1820} unit="건" trend={{ data: WEEK }} />,
    );
    const line = screen.getByRole('img', { name: '오늘 클릭 추이. 1,204건에서 1,820건' });
    expect(line).toHaveClass('tl-sparkline', 'tl-kpi-card__trend');
    expect(line).toHaveAttribute('width', String(KPI_TREND_SIZE.md.width));
    expect(line).toHaveAttribute('height', String(KPI_TREND_SIZE.md.height));
    expect(container.querySelector('.tl-kpi-card')).toHaveAttribute('data-trend', 'true');
    // 값과 증감은 추이선과 같은 묶음 안에 있다
    const main = container.querySelector('.tl-kpi-card__figure-main');
    expect(main?.querySelector('.tl-kpi-card__number')).toHaveTextContent('1,820');
  });

  it('이름은 카드의 서식을 따른다(percent · digits)', () => {
    render(
      <KpiCard
        label="발송 실패율"
        value={1.17}
        format="percent"
        digits={2}
        trend={{ data: [1.62, 1.17] }}
      />,
    );
    expect(screen.getByRole('img', { name: '발송 실패율 추이. 1.62%에서 1.17%' })).toBeVisible();
  });

  it('trend.label을 주면 그 글을 이름으로 쓰고, 영어 화면은 영어 문장이다', () => {
    const { unmount } = render(
      <KpiCard
        label="오늘 클릭"
        value={1820}
        trend={{ data: WEEK, label: '최근 7일 클릭. 1,204건에서 1,820건' }}
      />,
    );
    expect(screen.getByRole('img', { name: '최근 7일 클릭. 1,204건에서 1,820건' })).toBeVisible();
    unmount();
    render(
      <TrellisProvider locale="en">
        <KpiCard label="Clicks" value={1820} trend={{ data: WEEK }} />
      </TrellisProvider>,
    );
    expect(screen.getByRole('img', { name: 'Clicks trend. From 1,204 to 1,820' })).toBeVisible();
  });

  it('크기는 카드 size를 따른다', () => {
    render(<KpiCard size="sm" label="새 링크" value={42} trend={{ data: [18, 42] }} />);
    const line = screen.getByRole('img');
    expect(line).toHaveAttribute('width', String(KPI_TREND_SIZE.sm.width));
    expect(line).toHaveAttribute('height', String(KPI_TREND_SIZE.sm.height));
  });

  it('불러오는 중 · 오류 · 가린 값에서는 추이선을 그리지 않는다', () => {
    for (const state of [{ loading: true }, { error: true }, { masked: true }]) {
      const { container, unmount } = render(
        <KpiCard label="오늘 클릭" value={1820} trend={{ data: WEEK }} {...state} />,
      );
      expect(container.querySelector('.tl-sparkline')).toBeNull();
      expect(container.querySelector('.tl-kpi-card')).not.toHaveAttribute('data-trend');
      unmount();
    }
  });

  it('trend가 없으면 마크업은 전과 같다(묶음 상자를 두지 않는다)', () => {
    const { container } = render(<KpiCard label="미수금" value={18420000} format="amount" />);
    expect(container.querySelector('.tl-kpi-card__figure')).toBeNull();
    expect(container.querySelector('.tl-kpi-card > .tl-kpi-card__value')).not.toBeNull();
  });

  it('누르는 카드의 이름에도 추이선 글이 들어간다', () => {
    render(
      <KpiCard
        label="새 링크"
        value={42}
        unit="개"
        trend={{ data: [18, 42] }}
        onPress={() => {}}
      />,
    );
    expect(screen.getByRole('button')).toHaveAccessibleName(
      /새 링크.*42.*새 링크 추이. 18개에서 42개/,
    );
  });
});

function Glyph() {
  return (
    <svg viewBox="0 0 24 24" data-testid="glyph">
      <path d="M2 12h10" />
    </svg>
  );
}

describe('Icon svg', () => {
  it('앱이 가진 SVG를 같은 크기 칸에 넣는다. 라벨이 없으면 장식이다', () => {
    const { container } = render(<Icon svg={<Glyph />} size={20} />);
    const box = container.querySelector('.tl-icon');
    expect(box?.tagName).toBe('SPAN');
    expect(box).toHaveAttribute('data-size', '20');
    expect(box).toHaveAttribute('data-custom');
    expect(box).toHaveAttribute('aria-hidden', 'true');
    expect(box?.querySelector('[data-testid="glyph"]')).not.toBeNull();
  });

  it('라벨이 있으면 그림 하나로 읽힌다', () => {
    render(<Icon svg={<Glyph />} label="앱으로 여는 링크" />);
    expect(screen.getByRole('img', { name: '앱으로 여는 링크' })).toHaveClass('tl-icon');
  });

  it('이름으로 넣은 아이콘은 그대로 svg다', () => {
    const { container } = render(<Icon name="link" />);
    const icon = container.querySelector('.tl-icon');
    expect(icon?.tagName).toBe('svg');
    expect(icon).not.toHaveAttribute('data-custom');
  });
});

describe('Button · IconButton icon에 앱 SVG', () => {
  it('Button icon · iconEnd가 SVG 요소를 받는다. 이름에는 들어가지 않는다', () => {
    const { container } = render(
      <Button icon={<Glyph />} iconEnd="chevron-down">
        회사 계정으로 로그인
      </Button>,
    );
    const button = screen.getByRole('button', { name: '회사 계정으로 로그인' });
    const icons = button.querySelectorAll('.tl-icon');
    expect(icons).toHaveLength(2);
    expect(icons[0]).toHaveAttribute('data-custom');
    expect(icons[0]).toHaveAttribute('aria-hidden', 'true');
    expect(icons[1]?.tagName).toBe('svg');
    expect(container.querySelector('[data-testid="glyph"]')).not.toBeNull();
  });

  it('진행 중에는 앱 SVG도 스피너로 바뀐다', () => {
    const { container } = render(
      <Button icon={<Glyph />} iconEnd={<Glyph />} loading>
        저장
      </Button>,
    );
    expect(container.querySelector('[data-testid="glyph"]')).toBeNull();
  });

  it('IconButton은 단추 크기에 맞는 칸에 넣고 이름은 label이다', () => {
    render(<IconButton icon={<Glyph />} label="앱에서 열기" size="lg" />);
    const button = screen.getByRole('button', { name: '앱에서 열기' });
    const box = button.querySelector('.tl-icon');
    expect(box).toHaveAttribute('data-size', '20');
    expect(box).toHaveAttribute('data-custom');
  });
});
