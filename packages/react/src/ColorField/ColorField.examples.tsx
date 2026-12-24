import { DEFAULT_BRAND, THEME_PRESETS } from '@terracelab/trellis-tokens/theme';
import { useState } from 'react';
import { Field } from '../Field/Field.js';
import { QrCode } from '../QrCode/QrCode.js';
import { ColorField } from './ColorField.js';

// 미리 정한 색은 데이터로 받는다. 여기서는 테마 엔진의 회사 색 목록을 쓴다
const BRAND_COLORS = THEME_PRESETS.map((p) => ({ value: p.brand, label: p.label }));

// QR 코드는 어두운 칸이 바탕보다 충분히 어두워야 읽힌다
const DARK_COLORS = THEME_PRESETS.filter((p) =>
  ['indigo', 'ocean', 'forest', 'ink', 'clay'].includes(p.id),
).map((p) => ({ value: p.brand, label: p.label }));

/** 회사 색 — 미리 정한 색에서 고르거나 견본을 눌러 색 고르는 창을 연다. 칸에 값을 직접 쳐도 된다 */
export function CompanyColor() {
  const [color, setColor] = useState<string | null>(DEFAULT_BRAND);
  return (
    <div style={{ maxWidth: 'calc(var(--tl-space-64) * 5)' }}>
      <Field label="회사 색" help="단추와 강조 색에 쓰입니다">
        <ColorField value={color} onChange={setColor} presets={BRAND_COLORS} />
      </Field>
    </div>
  );
}

/** QR 색 — 고른 색이 바로 QR 코드에 들어간다. 값은 #RRGGBB 글자라 그대로 저장하고 넘긴다 */
export function QrColor() {
  const [color, setColor] = useState<string | null>(DARK_COLORS[3]?.value ?? null);
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--tl-space-24)',
        alignItems: 'start',
      }}
    >
      <div
        style={{
          flex: '1 1 calc(var(--tl-space-64) * 3)',
          maxWidth: 'calc(var(--tl-space-64) * 5)',
        }}
      >
        <Field label="QR 색">
          <ColorField value={color} onChange={setColor} presets={DARK_COLORS} />
        </Field>
      </div>
      <QrCode
        value="https://example.com/s/winter-sale"
        label="겨울 세일 링크 QR 코드"
        size={120}
        foreground={color ?? undefined}
      />
    </div>
  );
}

/** 글자 입력 · 오류 — 소문자나 # 없는 값도 읽는다. 읽을 수 없는 값은 칸 아래에 오류가 보이고 값은 그대로다 */
export function Typed() {
  const [color, setColor] = useState<string | null>(null);
  return (
    <div style={{ maxWidth: 'calc(var(--tl-space-64) * 5)' }}>
      <Field label="강조 색" help={color ? `지금 값 ${color}` : '아직 고르지 않았습니다'}>
        <ColorField value={color} onChange={setColor} />
      </Field>
    </div>
  );
}

/** 읽기 전용 · 비활성 — 읽기 전용은 값을 읽고 복사할 수 있고, 비활성은 초점을 받지 않는다 */
export function Locked() {
  return (
    <div
      style={{
        display: 'grid',
        gap: 'var(--tl-space-12)',
        gridTemplateColumns: 'repeat(auto-fit, minmax(calc(var(--tl-space-64) * 3), 1fr))',
        maxWidth: 'calc(var(--tl-space-64) * 10)',
      }}
    >
      <Field label="회사 색" help="관리자만 바꿀 수 있습니다">
        <ColorField defaultValue={DEFAULT_BRAND} readOnly />
      </Field>
      <Field label="보조 색">
        <ColorField
          defaultValue={BRAND_COLORS[4]?.value}
          presets={BRAND_COLORS.slice(0, 5)}
          disabled
        />
      </Field>
    </div>
  );
}
