import { useState } from 'react';
import { RadialMeter } from './RadialMeter.js';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js';

/** 크기와 톤 — 링은 카드에 하나만 크게 */
export function Tones() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--tl-space-24)' }}>
      <RadialMeter value={87.2} label="월 매출 목표" caption="목표 18.2억" digits={1} />
      <RadialMeter value={100} label="발주 소진" tone="success" size="sm" />
      <RadialMeter value={92} label="예산 집행" tone="warning" size="sm" />
      <RadialMeter value={104} label="카드 한도" tone="danger" size="sm" />
    </div>
  );
}

/** 값 바뀜 전환 — 기간을 바꾸면 호가 이전 값에서 새 값으로 옮겨 간다(animateChanges). 가운데 숫자는 세어 올리지 않고 바로 새 값이다 */
export function AnimateChanges() {
  const [period, setPeriod] = useState('this');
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
      <RadialMeter
        value={period === 'this' ? 87.2 : 64.5}
        label="월 매출 목표"
        caption="목표 18.2억"
        digits={1}
        animateChanges
      />
    </div>
  );
}
