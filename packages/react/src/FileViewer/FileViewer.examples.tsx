import type { FileViewerPin } from '@terracelab/trellis-contracts';
import { useEffect, useState } from 'react';
import { Button } from '../Button/Button.js';
import { Dialog } from '../Dialog/Dialog.js';
import { FileViewer } from './FileViewer.js';

// 거래명세서 스캔 그림(회색 도형과 숫자만). 외부 요청 없이 data: 주소로 넘긴다
const SCAN = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="760" viewBox="0 0 560 760">',
    '<g fill-opacity="0.82"><rect x="48" y="56" width="220" height="22" rx="3"/></g>',
    '<g fill-opacity="0.35"><rect x="48" y="92" width="150" height="10" rx="2"/>',
    '<rect x="360" y="56" width="152" height="10" rx="2"/><rect x="392" y="74" width="120" height="10" rx="2"/></g>',
    '<g fill="none" stroke-opacity="0.5" stroke="currentColor"><rect x="48" y="136" width="464" height="420"/>',
    '<path d="M48 176H512M48 216H512M48 256H512M48 296H512M48 336H512M48 376H512M48 416H512M48 456H512M48 496H512M300 136V556M392 136V556"/></g>',
    '<g fill-opacity="0.25">',
    [0, 1, 2, 3, 4, 5, 6, 7]
      .map(
        (i) =>
          `<rect x="60" y="${190 + i * 40}" width="${150 + ((i * 37) % 80)}" height="10" rx="2"/>` +
          `<rect x="316" y="${190 + i * 40}" width="60" height="10" rx="2"/>` +
          `<rect x="${440 - ((i * 13) % 30)}" y="${190 + i * 40}" width="${60 + ((i * 13) % 30)}" height="10" rx="2"/>`,
      )
      .join(''),
    '</g><g fill-opacity="0.82"><rect x="300" y="580" width="212" height="18" rx="3"/></g>',
    '<circle cx="452" cy="664" r="34" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="4"/>',
    '</svg>',
  ].join(''),
)}`;

// 신고 영상 표본(회색 면 위를 지나가는 네모, 4초 · VP8 2,175바이트 · 포스터와 같은 16:10). 외부 요청 없이 data: 주소로 넘긴다
const CLIP = `data:video/webm;base64,${[
  'GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAhPEU2bdLpNu4tTq4QVSalmU6yBoU',
  '27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggEmTbuMU6uEHFO7a1Osggg57AEAAAAAAABZAAAAAAAAAAAAAAAAAAAA',
  'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
  'AAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjIuMTIuMTAyV0GNTGF2ZjYyLjEyLjEwMkSJiECvQAAAAAAAFlSua8mu',
  'AQAAAAAAAEDXgQFzxYirL0DEQbEy25yBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhAdzWUDgkbCCAUC6gciagQJVsI',
  'RVuYEBElTDZ/xzc6BjwIBnyJpFo4dFTkNPREVSRIeNTGF2ZjYyLjEyLjEwMnNz1mPAi2PFiKsvQMRBsTLbZ8ihRaOH',
  'RU5DT0RFUkSHlExhdmM2Mi4yOC4xMDIgbGlidnB4Z8ihRaOIRFVSQVRJT05Eh5MwMDowMDowNC4wMDAwMDAwMDAAH0',
  'O2dUaM54EAo0CxgQAAgDARAJ0BKkAByAAARwiFhYiFhIgCAgJ11QYPDwrS+17c2TnD2TnD2TnD2TnD2TnD2TnD2TnD',
  '2TnD2TnD2TnDyAVa6lSbN7XtzZOcQMzQzM2TnD2TnbJZslg9k5w9lEW2mbXtzZOcPg/HuOj2TnD2TnD2TnD2TnD2Tn',
  'D2TnD2TnD2TnD2TnD2TnD2TnD2TnD2TnDyAP7wsDWp+Vnu++WIxEvt//91YAAAH4UAAGaAo6WBAH0AsQMABBCcABgA',
  'GFgv9AAIgAQzg9LHY/UrWE3xZmcGtAAAo6qBAPoAUQQABBCcABgAGFhf5+gQxABDMaQ1O/pNWcMI0MI0MJlA1Xo1AA',
  'Cjp4EBdwDxAwAEEJwAGAAYWC/0AAiABDOADiVGhS21G/PIpBI8XrRAAKOogQH0ABEEAAQQnAAYABhYX8/oEMQAN4US',
  'w71/iiHCIcIh49HLFYbQAKOogQJxABEEAAQQnAAYABhYL/QACIAEM3zCze8rMCqpq3O77qHI4B6AAKOogQLuABEEAA',
  'QQnAAYABhYX8/oEMQAN4VCw71/giG+Ib4h9SOO9NA4AKPYgQNrAPEFAAQQEBRgJj8CmksGvAbOp19Yw8wQoMjY8X6u',
  'IKI5dg7tAGAYeZxBABY75hcSUvPkAAAAAAAAAVgA42ABYA7oAC1AAB7ZAAAB/+/BAAAAAAAAAKOpgQPoADEEAAQQnA',
  'AYABhYX6AYEMCAL7RxOkKL9Hccdxx30t8xcaoAgACjo4EEZQBxAwAEEJwAGAAYWC/n6AiAAS1k5AAOzUIUV0JbzAAA',
  'o66BBOIA0QQABBCcABgAGFgvTZgIgAATQZiFYonTUmq2eF9s5r58y7AXvfSOsuAAo6eBBV8A8QMABBCcABgAGFgvdM',
  'gIgAAdKmNNOsI0r/+BvbwgQ876gACjpoEF3ADRAwAEEJwAGAAYWC+n+AiAACl38hWnLeWAERzX2CVI+qAAo6eBBlkA',
  '8QMABBCcABgAGFgvdMgIgAAdKdNNOsIsr9+BPcIAYt8QgACjp4EG1gDxAwAEEJwAGAAYWC9wGAiAAB0p0jlUsYEtzZ',
  'zF8ThDRLyoAKOmgQdTANEDAAQQnAAYABhYL1/4CIAAGxhSP6lqXQESmpSzBUfMwACjpoEH0ADRAwAEEJwAGAAYWC+I',
  'GAiAACEG+llUrEW68uvLjmkVhQAAo/OBCE0AcQcABBAQFGAf5KhkBfNf1FpC/1eb3X7/yN1WP2YIhz2t1wLFr2JVM+',
  'iQjUgqhkmNyakFUMkyOZMmKKSDKAAAAAAAAAAAhQAAQoAAAAAAAAHdAA+XXbwAD6FAAAAAV0ldIAAAAFdJXSAAAABX',
  'SV0go6uBCMoAcQQABBCcABgAGFgvKBgIgAATIvekzXr42wlwuHC4cKUySYZOzhgAo6eBCUcA8QMABBCcABgAGFgv9A',
  'AIgAQzbuP/iYP5uf4ieD64T/fPwACjroEJxADRBAAEEJwAGAAYWC7meAh///aVn0ezonv38cBnLGcvOT/I9lSg8xjM',
  'gACjqIEKQQARBAAEEJwAGAAYWC/0AAiABDNtQWb3lZgVU9WrzVXI4iTzAACjq4EKvgBxBAAEEJwAGAAYWC9DYAiAAB',
  'NAzGccWRMwf7Uvio/d1Vi8BuC9yACjpoELOwDRAwAEEJwAGAAYWC/D6AiAAGVf5kKu3UNzLkT3NyClWbgAo6aBC7gA',
  '0QMABBCcABgAGFgvdMgIgAAdJ+6nG2PXPrn1xkGC9bQAAKOngQw1APEDAAQQnAAYABhYL3TICIAAHSfxpp1g/lePv1',
  '7YEB5F5UAAo6mBDLIAMQQABBCcABgAGFgv5+gIgAEtXJ/AnaK75ghwp5s82KB5q6UAAKOqgQ0vAFEEAAQQnAAYABhY',
  'L1vwCIAAGxcYdkPlSuVMi6Govp2y2BXxO0AAo+eBDawA0QYABBAQFGAnDQKUr37AB1rxVEdj7Tir42YiGsT9ojhkqU',
  'MW+IaOo3r6MQ0dRvX0Yho7Q+f5s8/AAAAAAAAAIqAOOoAAAAAAcFywAfVDwAAAABurdQAAAAN1bqAAAepBurdQo6uB',
  'DikAcQQABBCcABgAGFgvEBgIgAASUvqf1fdup03BPVvMcgvQ4Sr1rIAAo6mBDqYAMQQABBCcABgAGFgvuBgIgABlXy',
  'vJmhSA9x+fcppz7/QJ0vwAAKOpgQ8jADEEAAQQnAAYABhYLvzICIAAEbWEYpXEkJCrG51cbmtPezPHAAAcU7trkbuP',
  's4EAt4r3gQHxggGn8IED',
].join('')}`;

// 영상 포스터 · 신고 사진(회색 하늘 · 언덕 · 해, 위는 어둡고 아래는 밝다)
const PHOTO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">',
    '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-opacity="0.86"/><stop offset="1" stop-opacity="0.06"/></linearGradient></defs>',
    '<rect width="640" height="400" fill="url(#sky)"/>',
    '<circle cx="488" cy="92" r="36" fill-opacity="0.18"/>',
    '<path d="M0 286L118 196L236 268L360 168L486 252L640 186V400H0Z" fill-opacity="0.42"/>',
    '<path d="M0 340L160 280L330 326L470 292L640 332V400H0Z" fill-opacity="0.6"/>',
    '</svg>',
  ].join(''),
)}`;

// 서버에서 짧게 쓰는 영상 주소를 다시 받는 자리. 표본은 같은 주소를 돌려준다
const fetchVideoUrl = async () => CLIP;

// 쪽 수만큼 서식 쪽을 그린 작은 PDF(글자는 영문 · 숫자). 문서에 넣어 둔 표본이라 바이트를 직접 쓴다
const samplePdf = (pages: number) => {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${Array.from({ length: pages }, (_, i) => `${4 + i * 2} 0 R`).join(' ')}] /Count ${pages} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  for (let i = 0; i < pages; i += 1) {
    const draw = `BT /F1 18 Tf 56 776 Td (2026-10 Closing report  ${i + 1} / ${pages}) Tj ET 0.8 g 56 720 483 10 re f 56 700 420 10 re f 56 680 450 10 re f 56 640 483 160 re S`;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`,
      `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`,
    );
  }
  let out = '%PDF-1.4\n';
  const offsets = objects.map((o, i) => {
    const at = out.length;
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return at;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  return `${out}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
};

/** 그림 — 확대 · 축소 · 맞춤 · 회전. 그림 영역에서 + · − · 0 · R 키로도 된다 */
export function Image() {
  return <FileViewer name="거래명세서 스캔 2026-11-05.png" size={184320} src={SCAN} />;
}

/** PDF — 브라우저 내장 PDF 보기에 쪽 · 배율을 넘긴다. 내장 보기가 없는 브라우저는 파일 카드 */
export function Pdf() {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    const url = URL.createObjectURL(new Blob([samplePdf(3)], { type: 'application/pdf' }));
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, []);
  return (
    <FileViewer
      name="2026년 10월 결산 보고서.pdf"
      size={2516600}
      src={src}
      loading={!src}
      pageCount={3}
    />
  );
}

// 은행 거래내역 원본(자료 업로드). 금액 칸은 쉼표가 있어 따옴표로 감싸여 있다
const BANK_ROWS = [
  ['2026-11-02 09:12', '한빛상사 10월분', '', '12,480,000', '58,912,400', '세금계산서 2610-031'],
  ['2026-11-02 14:40', '사무실 임차료', '2,200,000', '', '56,712,400', '자동이체'],
  ['2026-11-03 10:05', '대성푸드 원재료', '4,315,000', '', '52,397,400', '거래명세서 1103'],
  ['2026-11-03 16:22', '택배비 정산', '184,300', '', '52,213,100', ''],
  ['2026-11-04 09:01', '카드 매출 입금', '', '3,126,500', '55,339,600', '11월 1주차'],
  ['2026-11-04 11:47', '통신 요금', '132,000', '', '55,207,600', '자동이체'],
  ['2026-11-05 13:30', '누리식품 선급금', '6,000,000', '', '49,207,600', '발주 PO-2611-014'],
  ['2026-11-05 17:58', '이자 입금', '', '8,420', '49,216,020', ''],
  ['2026-11-06 09:20', '급여 이체 10명', '31,480,000', '', '17,736,020', '11월 급여'],
  ['2026-11-06 10:15', '4대 보험료', '5,214,700', '', '12,521,320', '자동이체'],
  ['2026-11-06 15:02', '한빛상사 11월 선수금', '', '20,000,000', '32,521,320', ''],
  ['2026-11-09 09:44', '전기 요금', '418,200', '', '32,103,120', '자동이체'],
  ['2026-11-09 13:10', '카드 매출 입금', '', '2,874,000', '34,977,120', '11월 2주차'],
  ['2026-11-10 10:31', '부가세 예정 고지', '3,650,000', '', '31,327,120', '홈택스'],
] as const;
const quote = (cell: string) => (cell.includes(',') ? `"${cell}"` : cell);
const BANK_CSV = [
  '거래일시,적요,출금(원),입금(원),잔액(원),메모',
  ...BANK_ROWS.map((row) => row.map(quote).join(',')),
].join('\r\n');

/** CSV — 표로 보이고 근거 줄을 강조해 그 줄에서 연다. 강조한 줄이 여럿이면 도구 줄에서 오간다. 숫자뿐인 열은 오른쪽에 맞춘다 */
export function Csv() {
  return (
    <FileViewer
      name="은행거래내역_2026-11.csv"
      size={1_843}
      text={BANK_CSV}
      highlightLines={[8, 12]}
      height="sm"
      onDownload={() => {}}
    />
  );
}

const SEND_LOG = [
  '2026-11-06 09:10:02 전송 시작 세금계산서 12건',
  '2026-11-06 09:10:03 TI-2611-0109 전송 완료 승인번호 20261106-41000012-8f2c01aa',
  '2026-11-06 09:10:03 TI-2611-0110 전송 완료 승인번호 20261106-41000012-8f2c01ab',
  '2026-11-06 09:10:04 TI-2611-0116 전송 실패 공급받는자 사업자 상태가 폐업입니다. 거래처 정보를 확인한 뒤 다시 발행하세요',
  '2026-11-06 09:10:05 TI-2611-0117 전송 완료 승인번호 20261106-41000012-8f2c01ad',
  '2026-11-06 09:10:07 전송 끝 완료 11건 실패 1건',
].join('\n');

/** 텍스트 — 줄 번호와 함께 보이고 긴 줄은 접힌다. 강조한 줄은 바탕과 굵은 줄 번호로 알린다 */
export function Text() {
  return (
    <FileViewer
      name="국세청 전송 기록 2026-11-06.log"
      size={612}
      text={SEND_LOG}
      highlightLines={[4]}
      height="sm"
      onDownload={() => {}}
    />
  );
}

/** 다른 형식 — 미리 볼 수 없는 형식은 파일 카드와 다운로드 단추 */
export function Other() {
  return (
    <FileViewer name="11월 1주차 자금 일보.xlsx" size={186400} height="sm" onDownload={() => {}} />
  );
}

/** 불러오는 중 · 오류 — 주소를 받는 동안 Skeleton, 실패하면 이유 · 다시 시도 · 다운로드 */
export function LoadingError() {
  return (
    <div style={{ display: 'grid', gap: 'var(--tl-space-16)' }}>
      <FileViewer name="평택 냉동센터 검수 사진 01.jpg" size={2411724} height="sm" loading />
      <FileViewer
        name="평택 냉동센터 검수 사진 02.jpg"
        size={2290116}
        height="sm"
        error="사진을 불러오지 못했습니다"
        onRetry={() => {}}
        onDownload={() => {}}
      />
    </div>
  );
}

/** 크게 보기 — 목록 옆 작은 보기에서 Dialog lg로 크게 연다 */
export function Expand() {
  const [open, setOpen] = useState(false);
  return (
    <div
      style={{
        display: 'grid',
        gap: 'var(--tl-space-8)',
        maxWidth: 'calc(var(--tl-space-64) * 5)',
      }}
    >
      <FileViewer name="거래명세서 스캔 2026-11-05.png" size={184320} src={SCAN} height="sm" />
      <Button icon="maximize-2" onPress={() => setOpen(true)}>
        크게 보기
      </Button>
      <Dialog open={open} onOpenChange={setOpen} size="lg" title="거래명세서 스캔 2026-11-05.png">
        <FileViewer name="거래명세서 스캔 2026-11-05.png" size={184320} src={SCAN} height="lg" />
      </Dialog>
    </div>
  );
}

// 배너 시안 그림(회색 도형만). 제목 줄 · 사진 자리 · 단추
const PROOF = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="405" viewBox="0 0 720 405">',
    '<rect width="720" height="405" fill-opacity="0.06"/>',
    '<g fill-opacity="0.78"><rect x="48" y="96" width="300" height="30" rx="4"/></g>',
    '<g fill-opacity="0.32"><rect x="48" y="146" width="260" height="12" rx="3"/>',
    '<rect x="48" y="168" width="220" height="12" rx="3"/></g>',
    '<rect x="400" y="64" width="272" height="236" rx="8" fill-opacity="0.18"/>',
    '<path d="M424 268L500 180L556 236L596 200L648 268Z" fill-opacity="0.3"/>',
    '<circle cx="612" cy="116" r="22" fill-opacity="0.3"/>',
    '<rect x="48" y="292" width="148" height="44" rx="22" fill-opacity="0.62"/>',
    '</svg>',
  ].join(''),
)}`;

const PROOF_PINS: FileViewerPin[] = [
  { id: 'c1', x: 0.27, y: 0.27, title: '제목 글자를 한 단계 키워 주세요' },
  { id: 'c2', x: 0.74, y: 0.45, title: '사진을 오른쪽 끝에 붙여 주세요' },
  { id: 'c3', x: 0.17, y: 0.77, title: '단추 색은 회사 색으로', resolved: true },
];

/** 위치 코멘트 — 시안 검수. 핀을 누르면 그 코멘트를 고르고, "위치 코멘트"를 켠 뒤 그림을 누르면(방향 키로 옮기고 Enter) 새 핀이 선다. 확대 · 회전해도 핀은 같은 자리다(R-02) */
export function Pins() {
  const [pins, setPins] = useState<FileViewerPin[]>(PROOF_PINS);
  const [active, setActive] = useState<string | null>('c1');
  return (
    <FileViewer
      name="11월 배너 시안 v3.png"
      size={248_320}
      src={PROOF}
      height="lg"
      pins={pins}
      activePin={active}
      onPinPress={setActive}
      onPinAdd={(at) => {
        const id = `c${pins.length + 1}`;
        setPins((list) => [...list, { id, ...at, title: '새 코멘트' }]);
        setActive(id);
      }}
    />
  );
}

/** 영상 — 포스터 · 재생 · 멈춤 · 탐색은 브라우저 재생 도구다. 내려받기를 끄면 재생 도구의 다운로드와 오른쪽 클릭 메뉴도 꺼진다. 주소가 만료되면 refreshSrc로 새 주소를 받아 보던 곳에서 이어 튼다 */
export function Video() {
  return (
    <FileViewer
      name="신고 영상 2026-12-12 21-04.webm"
      size={18350080}
      src={CLIP}
      poster={PHOTO}
      downloadable={false}
      refreshSrc={fetchVideoUrl}
      watermark="열람 한지원 · 2026-12-13 14:02"
    />
  );
}

/** 워터마크 — 보는 사람과 시각을 그림 위에 비스듬히 반복해 화면 캡처에도 출처가 남는다. 확대 · 끌기 · 회전은 그대로 되고, 글자는 밝은 곳에서는 그림자로 어두운 곳에서는 흰 글자로 보인다 */
export function Watermark() {
  return (
    <FileViewer
      name="신고 사진 2026-12-12 0412.jpg"
      size={412160}
      src={PHOTO}
      downloadable={false}
      watermark="열람 한지원 · 2026-12-13 14:02"
    />
  );
}
