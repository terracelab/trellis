import { useState } from 'react';
import { binLabel, binValues, formatCompactWon } from '@terracelab/trellis-contracts';
import { ChartCard } from '../ChartCard/ChartCard.js';
import { Histogram } from './Histogram.js';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js';

// 직원 48명의 지난주 근무시간(시간)
const HOURS = [
  35, 36, 37, 37, 38, 41, 41, 41, 42, 42, 42, 42, 43, 43, 43, 44, 44, 44, 44, 45, 45, 45, 45, 46,
  46, 47, 47, 47, 47, 48, 48, 48, 48, 48, 48, 49, 49, 49, 49, 49, 51, 52, 52, 53, 53, 55, 56, 58,
];

/** 근무시간 분포 — 5시간 구간, 주 52시간 기준선. 표로 보기에 구간 · 인원 · 비율 */
export function WorkHours() {
  const result = binValues(HOURS, { width: 5 });
  return (
    <ChartCard
      title="주간 근무시간 분포"
      subtitle="명 · 지난주 · 직원 48명"
      table={{
        columns: ['구간', '인원(명)', '비율(%)'],
        rows: result.bins.map((b) => [
          binLabel(b, { unit: '시간', integer: result.integer }),
          b.count,
          Math.round(b.share * 10) / 10,
        ]),
      }}
    >
      <Histogram
        data={HOURS}
        binWidth={5}
        unit="시간"
        label="근무시간"
        countUnit="명"
        reference={{ value: 52, label: '주 52시간' }}
        ariaLabel="지난주 직원 48명의 근무시간 분포. 45 ~ 49시간이 가장 많고 52시간을 넘은 사람은 5명"
      />
    </ChartCard>
  );
}

const ORDERS = [
  { no: 'SO-1101', amount: 70_000 },
  { no: 'SO-1102', amount: 127_000 },
  { no: 'SO-1103', amount: 144_000 },
  { no: 'SO-1104', amount: 173_000 },
  { no: 'SO-1105', amount: 180_000 },
  { no: 'SO-1106', amount: 191_000 },
  { no: 'SO-1107', amount: 211_000 },
  { no: 'SO-1108', amount: 222_000 },
  { no: 'SO-1109', amount: 235_000 },
  { no: 'SO-1110', amount: 251_000 },
  { no: 'SO-1111', amount: 269_000 },
  { no: 'SO-1112', amount: 280_000 },
  { no: 'SO-1113', amount: 281_000 },
  { no: 'SO-1114', amount: 288_000 },
  { no: 'SO-1115', amount: 301_000 },
  { no: 'SO-1116', amount: 326_000 },
  { no: 'SO-1117', amount: 341_000 },
  { no: 'SO-1118', amount: 348_000 },
  { no: 'SO-1119', amount: 376_000 },
  { no: 'SO-1120', amount: 416_000 },
  { no: 'SO-1121', amount: 449_000 },
  { no: 'SO-1122', amount: 460_000 },
  { no: 'SO-1123', amount: 517_000 },
  { no: 'SO-1124', amount: 580_000 },
  { no: 'SO-1125', amount: 612_000 },
  { no: 'SO-1126', amount: 671_000 },
  { no: 'SO-1127', amount: 742_000 },
  { no: 'SO-1128', amount: 836_000 },
  { no: 'SO-1129', amount: 1_237_000 },
  { no: 'SO-1130', amount: 1_375_000 },
];

/** 주문 금액 — 행 배열과 값 필드, 만 단위 경계 */
export function OrderAmounts() {
  return (
    <Histogram
      data={ORDERS}
      field="amount"
      bins={7}
      unit="원"
      label="주문 금액"
      countUnit="건"
      format={formatCompactWon}
      ariaLabel="11월 주문 30건의 금액 분포. 20만 ~ 40만 원이 가장 많다"
    />
  );
}

/** 값 바뀜 전환 — 기간을 바꾸면 시작값이 같은 구간끼리 막대가 옮겨 간다(animateChanges). 구간 폭을 고정하면 구간이 맞는다 */
export function AnimateChanges() {
  const [period, setPeriod] = useState('this');
  const hours =
    period === 'this'
      ? [38, 40, 41, 42, 42, 43, 44, 44, 45, 45, 46, 47, 48, 48, 50, 52]
      : [36, 39, 40, 40, 41, 41, 42, 42, 42, 43, 43, 44, 45, 46, 47, 49];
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
        <Histogram
          data={hours}
          binWidth={2}
          unit="시간"
          label="주간 근무 시간"
          countUnit="명"
          height={200}
          animateChanges
          ariaLabel={`${period === 'this' ? '이번 주' : '지난 주'} 직원 16명의 주간 근무 시간 분포`}
        />
      </div>
    </div>
  );
}
