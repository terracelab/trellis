import {
  formatRrn,
  maskAccount,
  maskAddress,
  maskName,
  maskPhone,
} from '@terracelab/trellis-contracts';
import { DataGrid } from '../DataGrid/DataGrid.js';
import { DescriptionList } from '../DescriptionList/DescriptionList.js';
import { MaskedValue } from './MaskedValue.js';

/** 주민등록번호 — 보기를 누르면 사유를 받고, 60초 동안 원문을 보인 뒤 다시 가린다 */
export function Resident() {
  return (
    <MaskedValue
      label="주민등록번호"
      value={formatRrn('9204152345678')}
      onReveal={async () => formatRrn('9204152345678', { masked: false })}
    />
  );
}

/** 권한 없음 — 보기 단추 대신 자물쇠와 이유 */
export function Locked() {
  return (
    <MaskedValue
      label="계좌번호"
      value={`국민은행 ${maskAccount('482-21-0193-847')}`}
      canReveal={false}
      lockedReason="급여 담당자만 봅니다"
    />
  );
}

/** 설명 목록 안 — 계좌번호는 끝 네 자리만, 원문이 보이는 동안 복사할 수 있다 */
export function InRecord() {
  return (
    <DescriptionList
      items={[
        { label: '성명', value: '한서연' },
        {
          label: '휴대전화',
          value: (
            <MaskedValue
              label="휴대전화"
              value={maskPhone('010-2231-7780')}
              onReveal={async () => '010-2231-7780'}
              copyable
            />
          ),
        },
        {
          label: '급여 계좌',
          value: (
            <MaskedValue
              label="급여 계좌"
              value={`국민은행 ${maskAccount('482-21-0193-847')}`}
              onReveal={async () => '국민은행 482-21-0193-847'}
              revealSeconds={30}
              copyable
            />
          ),
        },
        {
          label: '주소',
          value: (
            <MaskedValue
              label="주소"
              value={maskAddress('서울특별시 강남구 테헤란로 152 강남파이낸스센터 4층')}
              onReveal={async () => '서울특별시 강남구 테헤란로 152 강남파이낸스센터 4층'}
            />
          ),
          span: 2,
        },
      ]}
    />
  );
}

/** 상태 — onReveal이 없으면 읽기 전용, 잠김, 원문을 불러오지 못하면 대화 상자에 오류가 남는다 */
export function States() {
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-12)', justifyItems: 'start' }}>
      <MaskedValue label="주민등록번호" value={formatRrn('9204152345678')} />
      <MaskedValue label="주민등록번호" value={formatRrn('9204152345678')} canReveal={false} />
      <MaskedValue
        label="주민등록번호"
        value={formatRrn('9204152345678')}
        onReveal={() => Promise.reject(new Error('forbidden'))}
      />
    </div>
  );
}

// 서버가 거절할 때 주는 오류: 이유 문구와 요청 번호(오류 모양은 앱이 정한다)
const refuse = (message: string, requestId: string) =>
  Object.assign(new Error(message), { requestId });

/** 거부 이유 · 사유 최소 글자 — 사유는 5자 이상, 서버가 거절하면 그 이유와 요청 번호를 대화 상자에 보인다 */
export function RefusedReason() {
  return (
    <MaskedValue
      label="휴대전화"
      value={maskPhone('010-2231-7780')}
      reasonMinLength={5}
      onReveal={() =>
        Promise.reject(refuse('한 시간에 30번까지 볼 수 있습니다', 'R-20261213-0412'))
      }
      revealErrorText={(error) =>
        error instanceof Error && 'requestId' in error
          ? `${error.message}(요청 ${String(error.requestId)})`
          : undefined
      }
    />
  );
}

const MEMBERS = [
  { id: 'm1', name: '한서연', phone: '010-2231-7780', account: '482-21-0193-847', open: true },
  { id: 'm2', name: '오수입', phone: '010-4410-2093', account: '110-382-559102', open: false },
  { id: 'm3', name: '김도윤', phone: '010-9032-1187', account: '3333-08-1920443', open: false },
];

/** 표 칸 — compact는 잠김을 자물쇠 하나로 줄여 행 높이가 그대로다. 이유는 자물쇠에 마우스를 올리거나 포커스하면 툴팁 */
export function InTable() {
  return (
    <DataGrid
      caption="회원 연락처"
      rows={MEMBERS}
      rowKey="id"
      columns={[
        { key: 'name', header: '이름', width: 'sm', render: (r) => maskName(r.name) },
        {
          key: 'phone',
          header: '휴대전화',
          width: 'lg',
          render: (r) => (
            <MaskedValue
              variant="compact"
              label={`${maskName(r.name)} 휴대전화`}
              value={maskPhone(r.phone)}
              onReveal={async () => r.phone}
            />
          ),
        },
        {
          key: 'account',
          header: '환불 계좌',
          width: 'xl',
          render: (r) => (
            <MaskedValue
              variant="compact"
              label={`${maskName(r.name)} 환불 계좌`}
              value={maskAccount(r.account)}
              canReveal={r.open}
              lockedReason="환불 계좌는 정산 담당자만 봅니다"
              onReveal={async () => r.account}
            />
          ),
        },
      ]}
    />
  );
}
