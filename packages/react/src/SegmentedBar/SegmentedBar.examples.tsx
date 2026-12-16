import { useState } from 'react';
import { formatCompactWon } from '@terracelab/trellis-contracts';
import { SegmentedBar } from './SegmentedBar.js';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js';
import { Button } from '../Button/Button.js';

/** 기본 — 부분-전체 한 줄 + 범례 */
export function Basic() {
  return (
    <SegmentedBar
      data={[
        { label: '직판', value: 742_000_000, color: 'series-1' },
        { label: '대리점', value: 486_000_000, color: 'series-2' },
        { label: '온라인', value: 238_000_000, color: 'series-3' },
        { label: '수출', value: 122_000_000, color: 'series-4' },
      ]}
      unit="원"
      format={formatCompactWon}
      ariaLabel="10월 채널 구성"
    />
  );
}

/** 얇게 — 순위 트랙(나머지는 compare) */
export function Thin() {
  return (
    <SegmentedBar
      data={[
        { label: '서울 본사', value: 612, color: 'series-1' },
        { label: '경기 남부', value: 318, color: 'series-2' },
        { label: '부산·경남', value: 246, color: 'series-4' },
        { label: '나머지 4곳', value: 412, color: 'compare' },
      ]}
      unit="백만원"
      size="thin"
      ariaLabel="지사 매출 비중"
    />
  );
}

/** 값 바뀜 전환 — 기간을 바꾸면 칸 너비가 이전 값에서 새 값으로 옮겨 간다(animateChanges). 없어진 칸은 제자리에서 줄어든다 */
export function AnimateChanges() {
  const [period, setPeriod] = useState('this');
  const data =
    period === 'this'
      ? [
          { label: '카드', value: 612 },
          { label: '계좌이체', value: 248 },
          { label: '간편결제', value: 186 },
          { label: '현금', value: 42 },
        ]
      : [
          { label: '카드', value: 540 },
          { label: '계좌이체', value: 302 },
          { label: '간편결제', value: 121 },
        ];
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-12)', justifyItems: 'start' }}>
      <SegmentedControl
        label="기간"
        size="sm"
        value={period}
        onChange={setPeriod}
        options={[
          { value: 'this', label: '이번 주' },
          { value: 'last', label: '지난 주' },
        ]}
      />
      <div style={{ width: '100%' }}>
        <SegmentedBar
          data={data}
          unit="건"
          animateChanges
          ariaLabel={`${period === 'this' ? '이번 주' : '지난 주'} 결제 수단 구성`}
        />
      </div>
    </div>
  );
}

/** 첫 그리기 — 띠가 왼쪽에서 드러난다. 다른 차트와 같은 시간이고 움직임 줄이기면 바로 그린다 */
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
      <div style={{ width: '100%' }}>
        <SegmentedBar
          key={round}
          data={[
            { label: '정상', value: 182 },
            { label: '주의', value: 46 },
            { label: '위험', value: 12 },
          ]}
          unit="개"
          ariaLabel="재고 상태 구성. 정상 182개, 주의 46개, 위험 12개"
        />
      </div>
    </div>
  );
}
