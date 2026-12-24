import { defineContract, type ContractBase } from '../_base.js';
import { QR_LEVELS, type QrLevel } from '../_shared/qr.js';
import type { IconSvg } from '../Icon/Icon.contract.js';

export interface QrCodeProps extends ContractBase {
  /** QR에 담을 글자(주소 · 번호). 읽으면 이 글자가 그대로 나온다 */
  value: string;
  /** 접근성 이름. 무엇의 QR인지 말한다(겨울 세일 링크 QR 코드) */
  label: string;
  /** 한 변 길이(조용한 테두리 포함). 기본 160 */
  size?: number;
  /** 오류 복원 수준 L 7% · M 15% · Q 25% · H 30%. 기본 M, mark가 있으면 H */
  level?: QrLevel;
  /**
   * 어두운 칸 색(CSS 색 글자). 기본 paper.fg.
   * 사용자가 고른 QR 색처럼 데이터로 받은 값을 넘기는 자리다. 코드에 색 값을 적지 않는다
   */
  foreground?: string;
  /** 바탕 색(CSS 색 글자). 기본 paper.bg. 어두운 칸보다 밝아야 읽힌다 */
  background?: string;
  /** 조용한 테두리 칸 수. 기본 4(규격 최소) */
  quietZone?: number;
  /** 가운데 표시(앱 로고 SVG 요소). 한 변의 약 24%를 비우고 그 안에 그린다. 수준 Q · H에서만 쓴다 */
  mark?: IconSvg;
}

/** QrCode 기본 한 변 길이. 웹 · 네이티브가 같은 값을 쓴다 */
export const QR_CODE_SIZE = 160;

export const QrCodeContract = defineContract<QrCodeProps>({
  name: 'QrCode',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    value: { type: 'string', required: true, description: 'QR에 담을 글자' },
    label: { type: 'string', required: true, description: '접근성 이름(무엇의 QR인지)' },
    size: { type: 'number', default: 160, description: '한 변 길이(조용한 테두리 포함)' },
    level: {
      type: "'L' | 'M' | 'Q' | 'H'",
      values: QR_LEVELS,
      description: '오류 복원 수준. 기본 M, mark가 있으면 H',
    },
    foreground: { type: 'string', description: '어두운 칸 색(CSS 색 글자). 기본 paper.fg' },
    background: { type: 'string', description: '바탕 색(CSS 색 글자). 기본 paper.bg' },
    quietZone: { type: 'number', default: 4, description: '조용한 테두리 칸 수' },
    mark: { type: 'ReactElement', description: '가운데 표시(앱 로고 SVG 요소)' },
  },
  states: ['default', 'error'],
  a11y: { role: 'img', keyboard: [], labelling: 'label-prop' },
  platforms: { web: true, native: true },
});
