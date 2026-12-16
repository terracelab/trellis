import { useState } from 'react';
import { Sparkline } from './Sparkline.js';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js';

/** 숫자 카드 안 — 축·값 없이 모양만 */
export function InStat() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--tl-space-16)',
        color: 'var(--tl-color-fg-primary)',
      }}
    >
      <strong style={{ fontSize: 'var(--tl-type-amount-lg-font-size)' }}>14.4%</strong>
      <Sparkline
        data={[12.4, 13.1, 11.2, 10.9, 12.8, 13.0, 13.6, 14.4]}
        width={140}
        height={28}
        ariaLabel="영업이익률 최근 8개월 12.4%에서 14.4%로"
      />
    </div>
  );
}

/** 값 바뀜 전환 — 기간을 바꾸면 점마다 이전 값에서 새 값으로 옮겨 간다(animateChanges). 점 수가 다르면 바로 새 값으로 그린다 */
export function AnimateChanges() {
  const [period, setPeriod] = useState('this');
  const data =
    period === 'this'
      ? [12.4, 13.1, 11.2, 10.9, 12.8, 13.0, 13.6, 14.4]
      : [9.8, 10.2, 11.0, 10.4, 9.6, 10.8, 11.2, 11.9];
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-12)', justifyItems: 'start' }}>
      <SegmentedControl
        label="기간"
        size="sm"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'this', label: '올해' },
          { value: 'last', label: '작년' },
        ]}
      />
      <Sparkline
        data={data}
        width={140}
        height={28}
        animateChanges
        ariaLabel={`영업이익률 ${period === 'this' ? '올해' : '작년'} 8개월 ${data[0]}%에서 ${data[7]}%로`}
      />
    </div>
  );
}
