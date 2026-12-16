import { useState } from 'react';
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { Donut } from './Donut.js';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js';
import { Button } from '../Button/Button.js';

/** 기본 — 가운데 합계 + 옆 범례(값 · 비율) */
export function Basic() {
  const data = [
    { label: '직판', value: 742_000_000, color: 'series-1' as const },
    { label: '대리점', value: 486_000_000, color: 'series-2' as const },
    { label: '온라인', value: 238_000_000, color: 'series-3' as const },
    { label: '수출', value: 122_000_000, color: 'series-4' as const },
  ];
  return (
    <Donut
      data={data}
      unit="원"
      height={168}
      format={formatCompactWon}
      centerValue="16억"
      centerLabel="합계"
      ariaLabel="10월 채널 구성. 직판 47%, 대리점 31%, 온라인 15%, 수출 8%"
    />
  );
}

/** 값 바뀜 전환 — 기간을 바꾸면 조각 각도가 이전 값에서 새 값으로 옮겨 간다(animateChanges). 가운데 글자 · 범례는 바로 새 값이다 */
export function AnimateChanges() {
  const [period, setPeriod] = useState('this');
  const values = period === 'this' ? [742, 486, 238, 122] : [618, 512, 301, 88];
  const total = values.reduce((s, v) => s + v, 0);
  const data = ['직판', '대리점', '온라인', '수출'].map((label, i) => ({
    label,
    value: values[i]! * 1_000_000,
  }));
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
      <Donut
        data={data}
        unit="원"
        height={168}
        format={formatCompactWon}
        centerValue={formatCompactWon(total * 1_000_000)}
        centerLabel="합계"
        animateChanges
        ariaLabel={`${period === 'this' ? '이번 달' : '지난달'} 채널 구성`}
      />
    </div>
  );
}

/** 첫 그리기 — 12시에서 시계 방향으로 그린다. 다른 차트와 같은 시간이고 움직임 줄이기면 바로 그린다 */
export function FirstDraw() {
  const [round, setRound] = useState(0);
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-12)', justifyItems: 'start' }}>
      <Button
        size="sm"
        variant="secondary"
        icon="refresh-cw"
        onPress={() => setRound((n) => n + 1)}
      >
        다시 그리기
      </Button>
      <Donut
        key={round}
        data={[
          { label: '승인', value: 31 },
          { label: '진행', value: 12 },
          { label: '반려', value: 5 },
        ]}
        unit="건"
        height={144}
        centerValue="48"
        centerLabel="결재"
        ariaLabel="이번 달 결재 48건. 승인 31건, 진행 12건, 반려 5건"
      />
    </div>
  );
}
