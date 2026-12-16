// Select · MultiSelect가 선택지가 바뀔 때 고른 값을 지우지 않는다(PR-81, 서비스 관리자 보강 요청).
// Base UI 1.9 SelectPositioner의 onMapChange는 항목 목록이 바뀌면 "직전 값이 목록에 있는지" 보고
// 없으면 처음 값이나 null로 setValue(reason 'none')를 부른다. 껍데기가 이 자동 초기화를 앱에 넘기지 않는다
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { SelectOption } from '@terracelab/trellis-contracts';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MultiSelect, Select } from '../src/core/index.js';

/** 기본 선택지 셋. 7일 안 = '2026-12-20' */
const BASE: SelectOption[] = [
  { value: '2026-12-16', label: '3일 안에 끝남' },
  { value: '2026-12-20', label: '7일 안에 끝남' },
  { value: '2027-01-12', label: '30일 안에 끝남' },
];

/** value가 기본 셋 밖의 날짜면 "그날까지 끝남"을 하나 더 붙인다(서비스 화면 그대로) */
function expiresOptions(value: string | null): SelectOption[] {
  if (value === null || BASE.some((o) => o.value === value)) return BASE;
  return [...BASE, { value, label: `${value}까지 끝남` }];
}

function ExpiresFilter({
  initial,
  onChange,
}: {
  initial: string | null;
  onChange: (v: string | null) => void;
}) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <Select
        label="끝나는 날"
        placeholder="조건 없음"
        options={expiresOptions(value)}
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
      />
      {/* 같은 화면에서 주소만 바뀌는 경우(링크로 ?expiresBefore=2026-12-31) */}
      <button type="button" onClick={() => setValue('2026-12-31')}>
        연말까지 보기
      </button>
    </>
  );
}

/** 서버에서 오는 담당자 선택지 */
const PEOPLE: SelectOption[] = [
  { value: 'kim', label: '김민지' },
  { value: 'lee', label: '이영희' },
  { value: 'park', label: '박서준' },
];
const without = (list: SelectOption[], v: string) => list.filter((o) => o.value !== v);

async function openList(trigger: HTMLElement) {
  await act(async () => {
    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  });
  return screen.findByRole('listbox');
}

/** 목록을 열고 화살표로 name 줄까지 옮겨 Enter(사람이 고르는 동작 그대로) */
async function pick(trigger: HTMLElement, name: RegExp) {
  const listbox = await openList(trigger);
  const target = within(listbox).getByRole('option', { name });
  // 열 때 첫 포커스가 놓인 뒤에 누른다(그 전에 누르면 화살표가 첫 포커스에 먹힌다)
  await waitFor(() => expect(listbox.contains(document.activeElement)).toBe(true));
  const options = within(listbox).getAllByRole('option');
  const key =
    options.indexOf(target) < options.indexOf(document.activeElement as HTMLElement)
      ? 'ArrowUp'
      : 'ArrowDown';
  for (let i = 0; i < options.length && document.activeElement !== target; i += 1) {
    await act(async () => {
      fireEvent.keyDown(document.activeElement!, { key });
    });
  }
  expect(document.activeElement).toBe(target);
  await act(async () => {
    fireEvent.keyDown(target, { key: 'Enter' });
  });
}

/**
 * 단추에 포커스를 둔다. Base UI는 포커스 뒤 setTimeout(0)에 닫힌 목록의 항목을 미리 붙인다.
 * 항목이 붙어 있어야 글자로 찾고(typeahead), 목록이 바뀌었을 때 자동 초기화도 돈다(사람이 한 번 만진 화면)
 */
async function mountItems(trigger: HTMLElement) {
  await act(async () => {
    trigger.focus();
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 10));
  });
}

/** 닫힌 단추에서 글자 하나 */
async function typeOnClosed(trigger: HTMLElement, key: string) {
  await mountItems(trigger);
  await act(async () => {
    fireEvent.keyDown(trigger, { key });
  });
}

function narrow() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((media: string) => ({
      matches: false,
      media,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

const valueText = () => document.querySelector('.tl-select__value')!;

describe('Select: 선택지가 바뀌어도 value를 스스로 바꾸지 않는다', () => {
  it('재현: 붙은 선택지 값에서 기본 선택지를 고르면 onChange는 새 값으로 한 번', async () => {
    const onChange = vi.fn();
    render(<ExpiresFilter initial="2026-12-31" onChange={onChange} />);
    const trigger = screen.getByRole('combobox', { name: '끝나는 날' });
    expect(trigger).toHaveTextContent('2026-12-31까지 끝남');
    await pick(trigger, /7일 안에 끝남/);
    await waitFor(() => expect(trigger).toHaveTextContent('7일 안에 끝남'));
    expect(onChange.mock.calls).toEqual([['2026-12-20']]);
  });

  it('처음 값으로 되돌리지도 않는다(처음 7일 → 주소로 연말 → 3일을 고름)', async () => {
    const onChange = vi.fn();
    render(<ExpiresFilter initial="2026-12-20" onChange={onChange} />);
    const trigger = screen.getByRole('combobox', { name: '끝나는 날' });
    fireEvent.click(screen.getByRole('button', { name: '연말까지 보기' }));
    await waitFor(() => expect(trigger).toHaveTextContent('2026-12-31까지 끝남'));
    await pick(trigger, /3일 안에 끝남/);
    await waitFor(() => expect(trigger).toHaveTextContent('3일 안에 끝남'));
    // Base UI는 목록에서 빠진 직전 값 대신 처음 값('2026-12-20')을 보내려 한다
    expect(onChange.mock.calls).toEqual([['2026-12-16']]);
  });

  it('지금 값과 상관없는 선택지가 빠지면(서버 선택지를 다시 불러옴) onChange가 오지 않는다', async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Select label="담당자" options={PEOPLE} value="kim" onChange={onChange} />,
    );
    await mountItems(screen.getByRole('combobox', { name: '담당자' }));
    rerender(
      <Select label="담당자" options={without(PEOPLE, 'park')} value="kim" onChange={onChange} />,
    );
    // 같은 내용의 새 배열(다시 불러옴)
    rerender(
      <Select
        label="담당자"
        options={[...without(PEOPLE, 'park')]}
        value="kim"
        onChange={onChange}
      />,
    );
    await act(async () => {});
    expect(screen.getByRole('combobox', { name: '담당자' })).toHaveTextContent('김민지');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('지금 값이 options에서 빠지면 onChange 없이 placeholder, 돌아오면 다시 보인다', async () => {
    const onChange = vi.fn();
    const props = { label: '담당자', placeholder: '담당자 없음', onChange };
    // 처음 값(kim)과 지금 값(lee)이 다르다: Base UI는 빠진 값 대신 처음 값을 보내려 한다
    const { rerender } = render(<Select {...props} options={PEOPLE} value="kim" />);
    await mountItems(screen.getByRole('combobox', { name: '담당자' }));
    rerender(<Select {...props} options={PEOPLE} value="lee" />);
    rerender(<Select {...props} options={without(PEOPLE, 'lee')} value="lee" />);
    await act(async () => {});
    const trigger = screen.getByRole('combobox', { name: '담당자' });
    expect(trigger).toHaveTextContent('담당자 없음');
    expect(valueText()).toHaveAttribute('data-placeholder');
    // 날 값 글자('lee')를 보이지 않는다
    expect(trigger).not.toHaveTextContent('lee');
    rerender(<Select {...props} options={PEOPLE} value="lee" />);
    await act(async () => {});
    expect(trigger).toHaveTextContent('이영희');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('처음부터 options에 없는 값(선택지를 불러오는 중)도 placeholder, 폼에는 빈 값', async () => {
    const { rerender } = render(
      <form aria-label="조건">
        <Select label="담당자" placeholder="담당자 없음" name="owner" options={[]} value="lee" />
      </form>,
    );
    const form = screen.getByRole('form', { name: '조건' }) as HTMLFormElement;
    expect(screen.getByRole('combobox', { name: '담당자' })).toHaveTextContent('담당자 없음');
    expect(new FormData(form).get('owner')).toBe('');
    rerender(
      <form aria-label="조건">
        <Select
          label="담당자"
          placeholder="담당자 없음"
          name="owner"
          options={PEOPLE}
          value="lee"
        />
      </form>,
    );
    await act(async () => {});
    expect(screen.getByRole('combobox', { name: '담당자' })).toHaveTextContent('이영희');
    expect(new FormData(form).get('owner')).toBe('lee');
  });

  it('비제어형도 같다: 고른 값이 빠지면 onChange 없이 placeholder, 돌아오면 그 값', async () => {
    const onChange = vi.fn();
    const props = { label: '담당자', placeholder: '담당자 없음', defaultValue: 'lee', onChange };
    const { rerender } = render(<Select {...props} options={PEOPLE} />);
    await mountItems(screen.getByRole('combobox', { name: '담당자' }));
    rerender(<Select {...props} options={without(PEOPLE, 'lee')} />);
    await act(async () => {});
    const trigger = screen.getByRole('combobox', { name: '담당자' });
    expect(trigger).toHaveTextContent('담당자 없음');
    rerender(<Select {...props} options={PEOPLE} />);
    await act(async () => {});
    expect(trigger).toHaveTextContent('이영희');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('닫힌 단추 typeahead는 그대로 고른다', async () => {
    const onChange = vi.fn();
    render(<Select label="담당자" options={PEOPLE} defaultValue="kim" onChange={onChange} />);
    const trigger = screen.getByRole('combobox', { name: '담당자' });
    await typeOnClosed(trigger, '박');
    expect(screen.queryByRole('listbox')).toBeNull();
    await waitFor(() => expect(trigger).toHaveTextContent('박서준'));
    expect(onChange.mock.calls).toEqual([['park']]);
  });

  it('닫힌 단추 typeahead로 고른 뒤 선택지가 바뀌어도 한 번만(재현을 키보드로)', async () => {
    const onChange = vi.fn();
    render(<ExpiresFilter initial="2026-12-31" onChange={onChange} />);
    const trigger = screen.getByRole('combobox', { name: '끝나는 날' });
    await typeOnClosed(trigger, '7');
    await waitFor(() => expect(trigger).toHaveTextContent('7일 안에 끝남'));
    expect(onChange.mock.calls).toEqual([['2026-12-20']]);
  });

  it('좁은 화면 시트도 options에 없는 값은 placeholder', () => {
    narrow();
    render(
      <Select
        label="담당자"
        placeholder="담당자 없음"
        options={without(PEOPLE, 'lee')}
        value="lee"
      />,
    );
    expect(screen.getByRole('button', { name: '담당자 담당자 없음' })).toBeInTheDocument();
  });
});

/** 여러 개 고르기: 고른 동안만 붙는 선택지('지난 캠페인') */
const TAGS: SelectOption[] = [
  { value: 'new', label: '신규' },
  { value: 'vip', label: '우수' },
  { value: 'sleep', label: '휴면' },
];
function tagOptions(value: readonly string[]): SelectOption[] {
  return value.includes('old') ? [...TAGS, { value: 'old', label: '지난 캠페인' }] : TAGS;
}
function TagFilter({
  initial,
  onChange,
}: {
  initial: string[];
  onChange: (v: readonly string[]) => void;
}) {
  const [value, setValue] = useState<readonly string[]>(initial);
  return (
    <MultiSelect
      label="회원 묶음"
      placeholder="전체"
      options={tagOptions(value)}
      value={value}
      onChange={(next) => {
        onChange(next);
        setValue(next);
      }}
    />
  );
}

describe('MultiSelect: 선택지가 바뀌어도 value를 스스로 바꾸지 않는다', () => {
  it('재현: 붙은 선택지를 풀면 onChange는 새 배열로 한 번', async () => {
    const onChange = vi.fn();
    render(<TagFilter initial={['new', 'old']} onChange={onChange} />);
    const trigger = screen.getByRole('combobox', { name: '회원 묶음' });
    expect(trigger).toHaveTextContent('신규 외 1');
    await pick(trigger, /지난 캠페인/);
    await waitFor(() => expect(trigger).toHaveTextContent(/^신규$/));
    expect(onChange.mock.calls).toEqual([[['new']]]);
  });

  it('지금 값과 상관없는 선택지가 빠지면 onChange가 오지 않는다', async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <MultiSelect label="회원 묶음" options={TAGS} value={['new']} onChange={onChange} />,
    );
    await mountItems(screen.getByRole('combobox', { name: '회원 묶음' }));
    rerender(
      <MultiSelect
        label="회원 묶음"
        options={[...without(TAGS, 'sleep')]}
        value={['new']}
        onChange={onChange}
      />,
    );
    await act(async () => {});
    expect(screen.getByRole('combobox', { name: '회원 묶음' })).toHaveTextContent('신규');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('고른 값 하나가 빠지면 onChange 없이 남은 것만 보이고, 돌아오면 다시 둘', async () => {
    const onChange = vi.fn();
    const props = { label: '회원 묶음', placeholder: '전체', value: ['new', 'vip'], onChange };
    const { rerender } = render(<MultiSelect {...props} options={TAGS} />);
    await mountItems(screen.getByRole('combobox', { name: '회원 묶음' }));
    rerender(<MultiSelect {...props} options={without(TAGS, 'vip')} />);
    await act(async () => {});
    const trigger = screen.getByRole('combobox', { name: '회원 묶음' });
    expect(trigger).toHaveTextContent(/^신규$/);
    rerender(<MultiSelect {...props} options={TAGS} />);
    await act(async () => {});
    expect(trigger).toHaveTextContent('신규 외 1');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('고른 값이 모두 빠지면 placeholder, 폼에도 싣지 않는다', async () => {
    const onChange = vi.fn();
    const view = (options: SelectOption[]) => (
      <form aria-label="조건">
        <MultiSelect
          label="회원 묶음"
          placeholder="전체"
          name="tag"
          options={options}
          value={['vip']}
          onChange={onChange}
        />
      </form>
    );
    const { rerender } = render(view(TAGS));
    await mountItems(screen.getByRole('combobox', { name: '회원 묶음' }));
    rerender(view(without(TAGS, 'vip')));
    await act(async () => {});
    expect(screen.getByRole('combobox', { name: '회원 묶음' })).toHaveTextContent('전체');
    expect(valueText()).toHaveAttribute('data-placeholder');
    const form = screen.getByRole('form', { name: '조건' }) as HTMLFormElement;
    expect(new FormData(form).getAll('tag')).toEqual([]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('비제어형도 같다. 사람이 고르면 그때 options에 있는 값만 남긴다', async () => {
    const onChange = vi.fn();
    const props = { label: '회원 묶음', defaultValue: ['new', 'vip'], onChange };
    const { rerender } = render(<MultiSelect {...props} options={TAGS} />);
    await mountItems(screen.getByRole('combobox', { name: '회원 묶음' }));
    rerender(<MultiSelect {...props} options={without(TAGS, 'vip')} />);
    await act(async () => {});
    const trigger = screen.getByRole('combobox', { name: '회원 묶음' });
    expect(trigger).toHaveTextContent(/^신규$/);
    expect(onChange).not.toHaveBeenCalled();
    await pick(trigger, /휴면/);
    expect(onChange.mock.calls).toEqual([[['new', 'sleep']]]);
  });

  it('닫힌 단추에서 글자를 쳐도 고르지 않는다(여러 개 고르기는 열린 목록에서만 고른다)', async () => {
    const onChange = vi.fn();
    render(<MultiSelect label="회원 묶음" options={TAGS} onChange={onChange} />);
    const trigger = screen.getByRole('combobox', { name: '회원 묶음' });
    await typeOnClosed(trigger, '우');
    expect(onChange).not.toHaveBeenCalled();
    // 열린 목록의 글자 찾기는 줄만 옮기고 Enter로 고른다
    const listbox = await openList(trigger);
    await waitFor(() => expect(listbox.contains(document.activeElement)).toBe(true));
    await act(async () => {
      fireEvent.keyDown(document.activeElement!, { key: '우' });
    });
    const vip = within(listbox).getByRole('option', { name: /우수/ });
    await waitFor(() => expect(document.activeElement).toBe(vip));
    await act(async () => {
      fireEvent.keyDown(vip, { key: 'Enter' });
    });
    expect(onChange.mock.calls).toEqual([[['vip']]]);
  });

  it('좁은 화면 시트도 options에 없는 값은 빼고 요약한다', () => {
    narrow();
    render(
      <MultiSelect
        label="회원 묶음"
        placeholder="전체"
        options={without(TAGS, 'vip')}
        value={['vip']}
      />,
    );
    expect(screen.getByRole('button', { name: '회원 묶음 전체' })).toBeInTheDocument();
  });
});
