import { useState } from 'react';
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { WaterfallChart } from './WaterfallChart.js';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js';

/** 예산 집행 — 감소 파랑(지출) · 증가 빨강(수입), 기준선 */
export function Budget() {
  return (
    <WaterfallChart
      steps={[
        { label: '예산', value: 420_000_000, kind: 'start' },
        { label: '인건비', value: -186_000_000, kind: 'delta', caption: '44%' },
        { label: '재료비', value: -124_500_000, kind: 'delta', caption: '30%' },
        { label: '경비', value: -38_200_000, kind: 'delta', caption: '9%' },
        { label: '추가', value: 25_000_000, kind: 'delta', caption: '편성' },
        { label: '잔액', value: 96_300_000, kind: 'total' },
      ]}
      unit="원"
      height={240}
      format={formatCompactWon}
      reference={{ value: 100_000_000, label: '최소 잔액' }}
      ariaLabel="11월 예산 4.2억에서 집행 후 잔액 9,630만"
    />
  );
}

/** 가격 구성 — 증감 색 없이(neutral) */
export function Price() {
  return (
    <WaterfallChart
      steps={[
        { label: '기본가', value: 12_000, kind: 'start' },
        { label: '수량 할인', value: -1_200, kind: 'delta' },
        { label: '배송비', value: 800, kind: 'delta' },
        { label: '견적가', value: 11_600, kind: 'total' },
      ]}
      unit="원"
      height={200}
      polarity="neutral"
      ariaLabel="기본가 12,000원에서 견적가 11,600원까지의 구성"
    />
  );
}

/** 좁은 폭 — 단계 일곱이 한 칸에 caption을 다 못 담으면 caption 줄을 빼고 툴팁 제목 뒤에 적는다 */
export function Narrow() {
  return (
    <div style={{ width: 'calc(var(--tl-space-64) * 5.375)' }}>
      <WaterfallChart
        steps={[
          { label: '매출', value: 420_000_000, kind: 'start' },
          { label: '인건비', value: -186_000_000, kind: 'delta', caption: '44%' },
          { label: '재료비', value: -124_500_000, kind: 'delta', caption: '30%' },
          { label: '경비', value: -38_200_000, kind: 'delta', caption: '9%' },
          { label: '광고', value: -12_000_000, kind: 'delta', caption: '3%' },
          { label: '추가', value: 25_000_000, kind: 'delta', caption: '추가 편성' },
          { label: '이익', value: 84_300_000, kind: 'total' },
        ]}
        unit="원"
        height={220}
        format={formatCompactWon}
        ariaLabel="매출 4.2억에서 비용을 빼고 이익 8,430만"
      />
    </div>
  );
}

/** 값 바뀜 전환 — 기간을 바꾸면 단계 값이 옮겨 가고 누계 · 연결선이 따라 다시 계산된다(animateChanges) */
export function AnimateChanges() {
  const [period, setPeriod] = useState('this');
  const [labor, material, etc] = period === 'this' ? [186, 124, 38] : [172, 141, 52];
  const rest = 420 - labor! - material! - etc!;
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-12)', justifyItems: 'start' }}>
      <SegmentedControl
        label="기간"
        size="sm"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'this', label: '이번 달' },
          { value: 'last', label: '지난달' },
        ]}
      />
      <div style={{ width: '100%' }}>
        <WaterfallChart
          steps={[
            { label: '예산', value: 420_000_000, kind: 'start' },
            { label: '인건비', value: -labor! * 1_000_000, kind: 'delta' },
            { label: '재료비', value: -material! * 1_000_000, kind: 'delta' },
            { label: '경비', value: -etc! * 1_000_000, kind: 'delta' },
            { label: '잔액', value: rest * 1_000_000, kind: 'total' },
          ]}
          unit="원"
          height={220}
          format={formatCompactWon}
          animateChanges
          ariaLabel={`${period === 'this' ? '이번 달' : '지난달'} 예산 4.2억에서 집행 후 잔액 ${rest}00만`}
        />
      </div>
    </div>
  );
}
