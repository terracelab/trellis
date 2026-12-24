// ColorField(PR-90, 단축 링크 콘솔 보강 요청): 글자 읽기 · 견본 · 미리 정한 색 · Field 연결
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ColorField, Field, TrellisProvider } from '../src/core/index.js';

const ORANGE = '#FE5C2B';
const INK = '#3D4A5C';
const TEAL = '#0F9A9A';
const PRESETS = [
  { value: ORANGE, label: '주황' },
  { value: INK, label: '먹' },
  { value: TEAL, label: '청록' },
];

const picker = (name = '색 고르기') => screen.getByLabelText(name) as HTMLInputElement;

function Controlled({ onChange }: { onChange?: (v: string | null) => void }) {
  const [color, setColor] = useState<string | null>(ORANGE);
  return (
    <>
      <ColorField
        label="회사 색"
        value={color}
        onChange={(v) => {
          setColor(v);
          onChange?.(v);
        }}
        presets={PRESETS}
      />
      <button type="button" onClick={() => setColor(TEAL)}>
        바깥에서 바꾸기
      </button>
    </>
  );
}

describe('ColorField', () => {
  it('값을 글자 칸과 견본에 보인다. 견본의 색 입력은 소문자 값을 받는다', () => {
    const { container } = render(<ColorField label="회사 색" defaultValue="fe5c2b" />);
    expect(screen.getByRole('textbox', { name: '회사 색' })).toHaveValue(ORANGE);
    expect(picker('회사 색 고르기')).toHaveValue(ORANGE.toLowerCase());
    const chip = container.querySelector<HTMLElement>('.tl-color-field__chip')!;
    expect(chip.style.background).not.toBe('');
    expect(container.querySelector('.tl-color-field__swatch')).not.toHaveAttribute('data-empty');
  });

  it('비었으면 견본은 빈 자리이고 자리 글자가 예시 값을 보인다', () => {
    const { container } = render(<ColorField label="강조 색" />);
    const input = screen.getByRole('textbox', { name: '강조 색' });
    expect(input).toHaveValue('');
    expect(input).toHaveAttribute('placeholder', ORANGE);
    expect(container.querySelector('.tl-color-field__swatch')).toHaveAttribute('data-empty');
  });

  it('여섯 자리를 다 치면 바로 값이 된다. 그 전에는 onChange가 오지 않는다', () => {
    const onChange = vi.fn();
    render(<ColorField label="강조 색" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: '강조 색' });
    fireEvent.change(input, { target: { value: '3d4a5' } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: '3d4a5c' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(INK);
    // 치는 동안에는 친 글자를 그대로 둔다(커서가 튀지 않게). 떠나면 고쳐 보인다
    expect(input).toHaveValue('3d4a5c');
    fireEvent.blur(input);
    expect(input).toHaveValue(INK);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('세 자리는 칸을 떠날 때(또는 Enter) 읽는다', () => {
    const onChange = vi.fn();
    render(<ColorField label="강조 색" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: '강조 색' });
    fireEvent.change(input, { target: { value: '#f60' } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenLastCalledWith('#FF6600');
    expect(input).toHaveValue('#FF6600');
  });

  it('읽을 수 없는 값은 오류를 보이고 값은 그대로 둔다. 다시 치면 오류가 내려간다', () => {
    const onChange = vi.fn();
    render(<ColorField label="강조 색" defaultValue={INK} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: '강조 색' });
    fireEvent.change(input, { target: { value: 'red' } });
    fireEvent.blur(input);
    expect(screen.getByRole('alert')).toHaveTextContent(`색 값은 ${ORANGE}처럼 넣으세요`);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', screen.getByRole('alert').id);
    expect(input).toHaveValue('red');
    expect(onChange).not.toHaveBeenCalled();
    expect(picker('강조 색 고르기')).toHaveValue(INK.toLowerCase());
    fireEvent.change(input, { target: { value: 're' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('비우면 null이 온다', () => {
    const onChange = vi.fn();
    const { container } = render(
      <ColorField label="강조 색" defaultValue={INK} onChange={onChange} />,
    );
    fireEvent.change(screen.getByRole('textbox', { name: '강조 색' }), { target: { value: '' } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(container.querySelector('.tl-color-field__swatch')).toHaveAttribute('data-empty');
  });

  it('붙여 넣은 글자의 공백을 지운다', () => {
    const onChange = vi.fn();
    render(<ColorField label="강조 색" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: '강조 색' });
    fireEvent.change(input, { target: { value: ' #3d4a5c ' } });
    expect(input).toHaveValue('#3d4a5c');
    expect(onChange).toHaveBeenLastCalledWith(INK);
  });

  it('색 고르는 창에서 고른 값은 대문자로 오고 치던 글자를 버린다', () => {
    const onChange = vi.fn();
    render(<ColorField label="강조 색" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: '강조 색' });
    fireEvent.change(input, { target: { value: 'ab' } });
    fireEvent.change(picker('강조 색 고르기'), { target: { value: '#0f9a9a' } });
    expect(onChange).toHaveBeenLastCalledWith(TEAL);
    expect(input).toHaveValue(TEAL);
  });

  it('미리 정한 색: radiogroup, 고른 색만 탭 순서에 들고 누르면 그 값이 된다', () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    const group = screen.getByRole('radiogroup', { name: '미리 정한 색' });
    const radios = screen.getAllByRole('radio');
    expect(group).toContainElement(radios[0]!);
    expect(radios.map((r) => r.getAttribute('aria-label'))).toEqual(['주황', '먹', '청록']);
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false']);
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1]);
    fireEvent.click(radios[1]!);
    expect(onChange).toHaveBeenLastCalledWith(INK);
    expect(screen.getByRole('textbox', { name: '회사 색' })).toHaveValue(INK);
    expect(radios.map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('미리 정한 색: 화살표 · Home · End로 옮기며 고르고 끝에서 처음으로 돈다', () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    const radios = screen.getAllByRole('radio');
    radios[0]!.focus();
    fireEvent.keyDown(radios[0]!, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(INK);
    expect(radios[1]).toHaveFocus();
    fireEvent.keyDown(radios[1]!, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(TEAL);
    expect(radios[2]).toHaveFocus();
    fireEvent.keyDown(radios[2]!, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(ORANGE);
    expect(radios[0]).toHaveFocus();
    fireEvent.keyDown(radios[0]!, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(TEAL);
    fireEvent.keyDown(radios[2]!, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith(ORANGE);
  });

  it('미리 정한 색에 없는 값이면 아무것도 고르지 않은 상태이고 첫 색이 탭 순서에 든다', () => {
    render(<ColorField label="회사 색" defaultValue="#123456" presets={PRESETS} />);
    const radios = screen.getAllByRole('radio');
    expect(radios.every((r) => r.getAttribute('aria-checked') === 'false')).toBe(true);
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1]);
  });

  it('읽을 수 없는 미리 정한 색은 그리지 않는다', () => {
    render(<ColorField label="회사 색" presets={[...PRESETS, { value: 'red', label: '빨강' }]} />);
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('바깥에서 value가 바뀌면 치던 글자를 버리고 새 값을 보인다', () => {
    render(<Controlled />);
    const input = screen.getByRole('textbox', { name: '회사 색' });
    fireEvent.change(input, { target: { value: '#12' } });
    expect(input).toHaveValue('#12');
    fireEvent.click(screen.getByRole('button', { name: '바깥에서 바꾸기' }));
    expect(input).toHaveValue(TEAL);
  });

  it('컨트롤드에서 부모가 값을 받지 않으면 칸은 부모 값으로 돌아간다', () => {
    render(<ColorField label="회사 색" value={ORANGE} onChange={() => {}} />);
    const input = screen.getByRole('textbox', { name: '회사 색' });
    fireEvent.change(input, { target: { value: INK } });
    expect(input).toHaveValue(ORANGE);
  });

  it('Field 안: 라벨로 이름이 붙고 오류는 Field 오류 칸에 올라간다', () => {
    render(
      <Field label="QR 색" help="어두운 색을 고릅니다">
        <ColorField />
      </Field>,
    );
    const input = screen.getByLabelText('QR 색', { selector: 'input[type="text"]' });
    expect(picker('QR 색 고르기')).toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'zzz' } });
    fireEvent.blur(input);
    const alerts = screen.getAllByText(`색 값은 ${ORANGE}처럼 넣으세요`);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]!.closest('.tl-field')).not.toBeNull();
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('Field error면 오류 상태가 된다', () => {
    const { container } = render(
      <Field label="QR 색" error="색을 골라 주세요">
        <ColorField />
      </Field>,
    );
    expect(container.querySelector('.tl-color-field')).toHaveAttribute('data-state', 'error');
  });

  it('비활성은 견본과 미리 정한 색이 눌리지 않고, 읽기 전용은 미리 정한 색을 그리지 않는다', () => {
    const { rerender, container } = render(
      <ColorField label="회사 색" defaultValue={ORANGE} presets={PRESETS} disabled />,
    );
    expect(container.querySelector('.tl-color-field')).toHaveAttribute('data-state', 'disabled');
    expect(screen.getByRole('textbox', { name: '회사 색' })).toBeDisabled();
    expect(picker('회사 색 고르기')).toBeDisabled();
    expect(screen.getAllByRole('radio').every((r) => (r as HTMLButtonElement).disabled)).toBe(true);
    rerender(<ColorField label="회사 색" defaultValue={ORANGE} presets={PRESETS} readOnly />);
    const input = screen.getByRole('textbox', { name: '회사 색' });
    expect(input).not.toBeDisabled();
    expect(input).toHaveAttribute('readonly');
    expect(picker('회사 색 고르기')).toBeDisabled();
    expect(container.querySelector('.tl-color-field')).toHaveAttribute('data-readonly', 'true');
    expect(screen.queryByRole('radiogroup')).toBeNull();
  });

  it('name을 주면 숨은 입력에 지금 값이 들어간다', () => {
    const { container } = render(<ColorField label="회사 색" name="brand" defaultValue="f60" />);
    const hidden = container.querySelector<HTMLInputElement>('input[type="hidden"]')!;
    expect(hidden.name).toBe('brand');
    expect(hidden.value).toBe('#FF6600');
  });

  it('영어 문구', () => {
    render(
      <TrellisProvider locale="en">
        <ColorField label="Brand color" presets={PRESETS} />
      </TrellisProvider>,
    );
    expect(picker('Pick Brand color')).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Preset colors' })).toBeInTheDocument();
    const input = screen.getByRole('textbox', { name: 'Brand color' });
    fireEvent.change(input, { target: { value: 'nope' } });
    fireEvent.blur(input);
    expect(screen.getByRole('alert')).toHaveTextContent(`Enter a color value like ${ORANGE}`);
  });
});
