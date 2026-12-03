// 시도 타일 표(D-162, PH-16 RegionTileMap). 경계 데이터 없이 시도마다 격자 칸 하나다.
// 행정구역 기준일: 2026-07-01(전남광주통합특별시 출범, 광주광역시 29 · 전라남도 46 폐지). 확인일: 2026-12-03.
// 코드는 행정표준코드(법정동코드) 앞 두 자리다. 시도가 통합되거나 이름이 바뀌면 이 표와 기준일을 함께 고친다.
// 배치(4열 × 6행)는 이웃 관계를 지키게 직접 정했다. 근거는 RegionTileMap spec.md "배치".

export interface SidoTile {
  /** 시도 코드 2자리 */
  code: string;
  /** 칸 글자(서울 · 경기 · 전남광주) */
  short: string;
  /** 툴팁 · 표 이름 */
  name: string;
  /** 격자 행 · 열(0부터) */
  row: number;
  col: number;
}

/** 이 표의 행정구역 기준일 */
export const SIDO_BASE_DATE = '2026-07-01';

/** 격자 크기 */
export const SIDO_GRID = { rows: 6, cols: 4 } as const;

/** 시도 16곳, 코드 순서 */
export const SIDO_TILES: readonly SidoTile[] = [
  { code: '11', short: '서울', name: '서울특별시', row: 0, col: 1 },
  { code: '12', short: '전남광주', name: '전남광주통합특별시', row: 4, col: 1 },
  { code: '26', short: '부산', name: '부산광역시', row: 4, col: 3 },
  { code: '27', short: '대구', name: '대구광역시', row: 2, col: 3 },
  { code: '28', short: '인천', name: '인천광역시', row: 1, col: 0 },
  { code: '30', short: '대전', name: '대전광역시', row: 2, col: 2 },
  { code: '31', short: '울산', name: '울산광역시', row: 3, col: 3 },
  { code: '36', short: '세종', name: '세종특별자치시', row: 2, col: 1 },
  { code: '41', short: '경기', name: '경기도', row: 1, col: 1 },
  { code: '43', short: '충북', name: '충청북도', row: 1, col: 2 },
  { code: '44', short: '충남', name: '충청남도', row: 2, col: 0 },
  { code: '47', short: '경북', name: '경상북도', row: 1, col: 3 },
  { code: '48', short: '경남', name: '경상남도', row: 3, col: 2 },
  { code: '50', short: '제주', name: '제주특별자치도', row: 5, col: 0 },
  { code: '51', short: '강원', name: '강원특별자치도', row: 0, col: 2 },
  { code: '52', short: '전북', name: '전북특별자치도', row: 3, col: 1 },
];
