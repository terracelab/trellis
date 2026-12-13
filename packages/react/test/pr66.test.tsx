// ProfileHeader 사람이 아닌 대상(PR-66, 서비스 관리자 보강 요청): kind entity · icon · description · badges
import { entityMonogram } from '@terracelab/trellis-contracts';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProfileHeader } from '../src/core/index.js';

const root = () => document.querySelector<HTMLElement>('.tl-profile-header')!;
const mark = () => root().querySelector<HTMLElement>('.tl-profile-header__avatar')!;

describe('사람이 아닌 대상(kind="entity")', () => {
  it('이름 · 둘째 줄 · 상태 배지 · 만든 날 · 요금제를 한 머리에 둔다', () => {
    render(
      <ProfileHeader
        kind="entity"
        name="한씨네 가족"
        icon="image"
        description="가족 앨범 · 구성원 6명"
        badges={[{ label: '이용 중', tone: 'success' }]}
        facts={[
          { label: '만든 날', value: '2025-04-02' },
          { label: '요금제', value: '가족 플러스' },
        ]}
      />,
    );
    expect(root()).toHaveAttribute('data-kind', 'entity');
    expect(screen.getByRole('heading', { level: 2, name: '한씨네 가족' })).toBeInTheDocument();
    expect(screen.getByText('가족 앨범 · 구성원 6명')).toHaveClass('tl-profile-header__meta');
    expect(screen.getByText('이용 중').closest('.tl-badge')).toHaveAttribute(
      'data-tone',
      'success',
    );
    const facts = root().querySelector('dl')!;
    expect(within(facts).getByText('만든 날').nextElementSibling).toHaveTextContent('2025-04-02');
    expect(within(facts).getByText('요금제').nextElementSibling).toHaveTextContent('가족 플러스');
  });

  it('표지: 아이콘이 있으면 아이콘, 사람 이니셜(성을 뺀 두 글자)을 쓰지 않고 꾸밈이다', () => {
    render(<ProfileHeader kind="entity" name="한씨네 가족" icon="image" />);
    expect(mark()).toHaveAttribute('aria-hidden', 'true');
    expect(mark().querySelector('.tl-profile-header__mark-icon')).not.toBeNull();
    expect(mark()).not.toHaveTextContent('씨네');
  });

  it('표지: 아이콘이 없으면 이름 첫 글자(영문은 대문자)', () => {
    const { unmount } = render(<ProfileHeader kind="entity" name="청과마을 주식회사" />);
    expect(mark()).toHaveTextContent(/^청$/);
    unmount();
    render(<ProfileHeader kind="entity" name="acme foods" />);
    expect(mark()).toHaveTextContent(/^A$/);
  });

  it('표지: 대표 그림을 불러오지 못하면 아이콘으로 돌아간다', () => {
    render(<ProfileHeader kind="entity" name="한씨네 가족" icon="image" src="cover.jpg" />);
    const img = mark().querySelector('img')!;
    expect(img).toHaveAttribute('src', 'cover.jpg');
    fireEvent.error(img);
    expect(mark().querySelector('img')).toBeNull();
    expect(mark().querySelector('.tl-profile-header__mark-icon')).not.toBeNull();
  });

  it('entityMonogram: 앞뒤 공백을 빼고 첫 글자, 빈 이름은 빈 글자', () => {
    expect(entityMonogram('  청과마을')).toBe('청');
    expect(entityMonogram('acme')).toBe('A');
    expect(entityMonogram('')).toBe('');
  });
});

describe('사람(기본)', () => {
  it('kind가 없으면 지금과 같다: 아바타 이니셜 · 소속 줄', () => {
    render(<ProfileHeader name="한서연" department="인사팀" position="매니저" status="active" />);
    expect(root()).toHaveAttribute('data-kind', 'person');
    expect(mark()).toHaveTextContent('서연');
    expect(screen.getByText('인사팀 · 매니저')).toBeInTheDocument();
  });

  it('description은 소속 줄을 대신하고 badges는 재직 상태 뒤에 선다', () => {
    render(
      <ProfileHeader
        name="한서연"
        department="인사팀"
        status="active"
        description="외부 감사인 · 2026 회계연도"
        badges={[{ label: '임시 계정' }]}
      />,
    );
    expect(screen.queryByText('인사팀')).toBeNull();
    expect(screen.getByText('외부 감사인 · 2026 회계연도')).toBeInTheDocument();
    const badges = [...root().querySelectorAll('.tl-badge')].map((b) => b.textContent);
    expect(badges).toEqual(['재직', '임시 계정']);
    expect(screen.getByText('임시 계정').closest('.tl-badge')).toHaveAttribute(
      'data-tone',
      'neutral',
    );
  });
});
