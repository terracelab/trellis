// PR-61: 시간 단위 기한(DueBadge unit hour)의 남은 분
import { describe, expect, it } from 'vitest';
import { dueMinutes } from '../src/_shared/format.js';

describe('dueMinutes (PR-61)', () => {
  const NOW = '2026-11-08T10:00:00+09:00';
  it('남은 분, 지나면 음수', () => {
    expect(dueMinutes('2026-11-08T13:00:00+09:00', NOW)).toBe(180);
    expect(dueMinutes('2026-11-08T10:40:00+09:00', NOW)).toBe(40);
    expect(dueMinutes('2026-11-08T07:30:00+09:00', NOW)).toBe(-150);
  });
  it('1분이 안 되게 지났으면 -1(내림)', () => {
    expect(dueMinutes('2026-11-08T09:59:30+09:00', NOW)).toBe(-1);
  });
  it('시간대가 달라도 같은 순간이면 0', () => {
    expect(dueMinutes('2026-11-08T01:00:00Z', NOW)).toBe(0);
  });
});
