// 차트 값 보간(PR-82 · D-172): 키 맞추기 · 새 항목 0에서 · 없어진 항목 0으로 · 점 수가 다르면 옮기지 않음 ·
// t = 0 · 0.5 · 1 · 중간에 바뀌면 지금 값에서 다시 시작. 루트 export로 불러 공개 API까지 확인한다.
import { describe, expect, it } from 'vitest';
import {
  cubicBezier,
  frameRows,
  lerp,
  mergeKeys,
  parseDuration,
  parseEasing,
  retarget,
  rowsFrame,
  sameFrame,
  sameXs,
  tweenAt,
  tweenFrame,
} from '../src/index.js';

const linear = (x: number) => x;

describe('tweenFrame', () => {
  it('같은 키끼리 옮긴다(t = 0 · 0.5 · 1)', () => {
    const from = { a: 10, b: 40 };
    const to = { a: 30, b: 0 };
    expect(tweenFrame(from, to, 0)).toEqual({ a: 10, b: 40 });
    expect(tweenFrame(from, to, 0.5)).toEqual({ a: 20, b: 20 });
    expect(tweenFrame(from, to, 1)).toEqual({ a: 30, b: 0 });
  });

  it('새로 생긴 키는 0에서, 없어진 키는 0으로 간다', () => {
    const from = { old: 50, both: 10 };
    const to = { both: 20, fresh: 80 };
    expect(tweenFrame(from, to, 0)).toEqual({ old: 50, both: 10, fresh: 0 });
    expect(tweenFrame(from, to, 0.5)).toEqual({ old: 25, both: 15, fresh: 40 });
    // 끝나면 새 프레임의 키만 남는다
    expect(tweenFrame(from, to, 1)).toEqual({ both: 20, fresh: 80 });
  });

  it('lerp · sameFrame', () => {
    expect(lerp(-10, 10, 0.25)).toBe(-5);
    expect(sameFrame({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
    expect(sameFrame({ a: 1 }, { a: 1, b: 0 })).toBe(false);
    expect(sameFrame({ a: 1 }, { a: 2 })).toBe(false);
  });
});

describe('sameXs: 선은 점 수와 x가 같을 때만 옮긴다', () => {
  it('같은 x 목록', () => {
    expect(sameXs(['01', '02', '03'], ['01', '02', '03'])).toBe(true);
  });
  it('점 수가 다르거나 x가 다르면 옮기지 않는다(첫 그리기를 다시 한다)', () => {
    expect(sameXs(['01', '02'], ['01', '02', '03'])).toBe(false);
    expect(sameXs(['11월', '12월'], ['12월', '1월'])).toBe(false);
  });
});

describe('rowsFrame · frameRows: 행 키(x · 이름)로 맞춘다', () => {
  const rows = [
    { month: '10월', sales: 100, cost: 60, memo: '추정' },
    { month: '11월', sales: 200, cost: null },
  ];
  it('숫자 칸만 프레임에 넣는다', () => {
    expect(rowsFrame(rows, (r) => String(r.month), ['sales', 'cost'])).toEqual({
      '10월\u0000sales': 100,
      '10월\u0000cost': 60,
      '11월\u0000sales': 200,
    });
  });
  it('프레임 값으로 칸을 바꾸고 나머지는 그대로 둔다', () => {
    const frame = { '10월\u0000sales': 150, '11월\u0000sales': 0 };
    const out = frameRows(rows, (r) => String(r.month), ['sales', 'cost'], frame);
    expect(out[0]).toEqual({ month: '10월', sales: 150, cost: 60, memo: '추정' });
    expect(out[1]).toEqual({ month: '11월', sales: 0, cost: null });
    // 바뀐 칸이 없으면 같은 행 객체
    expect(frameRows(rows, (r) => String(r.month), ['sales'], {})[0]).toBe(rows[0]);
  });
});

describe('tweenAt · retarget: 시간과 중간 바뀜', () => {
  it('시작 · 가운데 · 끝', () => {
    const tw = retarget({ a: 0 }, { a: 100 }, 1000, 300);
    expect(tweenAt(tw, 1000, linear)).toEqual({ frame: { a: 0 }, done: false });
    expect(tweenAt(tw, 1150, linear)).toEqual({ frame: { a: 50 }, done: false });
    expect(tweenAt(tw, 1300, linear)).toEqual({ frame: { a: 100 }, done: true });
    expect(tweenAt(tw, 9999, linear).done).toBe(true);
  });

  it('시간이 0이면(움직임 줄이기) 바로 새 값', () => {
    const tw = retarget({ a: 0 }, { a: 100 }, 1000, 0);
    expect(tweenAt(tw, 1000, linear)).toEqual({ frame: { a: 100 }, done: true });
  });

  it('옮기는 중에 또 바뀌면 지금 보이는 값에서 다시 시작한다', () => {
    const first = retarget({ a: 0 }, { a: 100 }, 0, 300);
    const shown = tweenAt(first, 150, linear).frame; // a = 50
    const second = retarget(shown, { a: 20 }, 150, 300);
    expect(tweenAt(second, 150, linear).frame).toEqual({ a: 50 });
    expect(tweenAt(second, 300, linear).frame).toEqual({ a: 35 });
    expect(tweenAt(second, 450, linear).frame).toEqual({ a: 20 });
  });
});

describe('곡선 · 시간 토큰 읽기', () => {
  it('cubic-bezier: 끝점과 대칭 곡선', () => {
    const ease = cubicBezier(0.2, 0, 0, 1);
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    // standard 곡선은 앞이 빠르다: 절반 시간에 절반보다 많이 간다
    expect(ease(0.5)).toBeGreaterThan(0.5);
    expect(cubicBezier(0, 0, 1, 1)(0.3)).toBeCloseTo(0.3, 5);
  });
  it('토큰 글자를 읽는다', () => {
    expect(parseEasing('cubic-bezier(0.2, 0, 0, 1)')(0.5)).toBeCloseTo(
      cubicBezier(0.2, 0, 0, 1)(0.5),
      6,
    );
    expect(parseEasing('linear')(0.4)).toBe(0.4);
    expect(parseDuration('300ms')).toBe(300);
    expect(parseDuration('0.3s')).toBe(300);
    expect(parseDuration('0ms')).toBe(0);
    expect(parseDuration('var(--x)')).toBe(0);
  });
});

describe('mergeKeys(띠 · 도넛 조각 순서)', () => {
  it('새 순서를 따르고 없어진 키는 지난 자리 앞 키 뒤에 둔다', () => {
    expect(mergeKeys(['a', 'b', 'c'], ['a', 'c'])).toEqual(['a', 'b', 'c']);
    expect(mergeKeys(['a', 'b', 'c'], ['b', 'c'])).toEqual(['a', 'b', 'c']);
    expect(mergeKeys(['a', 'b', 'c'], ['c', 'd'])).toEqual(['a', 'b', 'c', 'd']);
    expect(mergeKeys(['a', 'b'], ['x'])).toEqual(['a', 'b', 'x']);
    expect(mergeKeys([], ['a', 'b'])).toEqual(['a', 'b']);
    expect(mergeKeys(['a', 'b'], [])).toEqual(['a', 'b']);
  });
});
