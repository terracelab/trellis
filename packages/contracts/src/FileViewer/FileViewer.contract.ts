import { defineContract, type ContractBase } from '../_base.js';

/**
 * 보는 방법: image = 그림(확대 · 맞춤 · 회전), pdf = 브라우저 내장 PDF 보기(쪽 넘기기),
 * video = 영상(브라우저 재생 도구: 재생 · 멈춤 · 탐색, PR-65),
 * csv = 표(줄 번호 · 머리줄, PR-57), text = 글(줄 번호, PR-57), other = 파일 카드(다운로드)
 */
export const FILE_VIEWER_KINDS = ['image', 'pdf', 'video', 'csv', 'text', 'other'] as const;
export type FileViewerKind = (typeof FILE_VIEWER_KINDS)[number];

const IMAGE_EXT = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'bmp', 'svg']);
const VIDEO_EXT = new Set(['mp4', 'm4v', 'webm', 'mov', 'ogv']);
const CSV_EXT = new Set(['csv', 'tsv']);
const TEXT_EXT = new Set(['txt', 'log', 'md', 'json', 'xml', 'yaml', 'yml', 'ini', 'sql']);

/**
 * 파일 이름 · MIME으로 보는 방법을 정한다. MIME이 분명하면 먼저 본다(image/* · video/* · application/pdf · text/csv).
 * 그 밖에는 확장자를 보고, 확장자를 모르는 글자 MIME(text/* · application/json)은 text다.
 * CSV는 MIME이 text/plain이나 스프레드시트 앱 것으로 오는 일이 많아 확장자(csv · tsv)를 text/*보다 먼저 본다
 */
export function fileViewerKind(name: string, mimeType?: string): FileViewerKind {
  const mime = (mimeType?.toLowerCase() ?? '').split(';')[0]!.trim();
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime === 'application/pdf') return 'pdf';
  if (mime === 'text/csv' || mime === 'text/tab-separated-values') return 'csv';
  const dot = name.lastIndexOf('.');
  const ext = dot < 0 ? '' : name.slice(dot + 1).toLowerCase();
  if (ext === 'pdf') return 'pdf';
  if (IMAGE_EXT.has(ext)) return 'image';
  if (VIDEO_EXT.has(ext)) return 'video';
  if (CSV_EXT.has(ext)) return 'csv';
  if (TEXT_EXT.has(ext) || mime.startsWith('text/') || mime === 'application/json') return 'text';
  return 'other';
}

/** 글자 파일을 줄로 나눈다(CRLF · LF · CR). 맨 앞 BOM과 마지막 줄 끝의 줄바꿈은 뺀다 */
export function splitTextLines(text: string): string[] {
  const body = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  if (body === '') return [];
  const lines = body.split(/\r\n|\n|\r/);
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

/** CSV · 텍스트를 한 번에 그리는 줄 수. 넘으면 그 범위만 그리고 몇째 줄인지 알린다 */
export const FILE_VIEWER_MAX_LINES = 2000;
/** CSV · 텍스트로 미리 보는 크기 상한(10MB). 넘으면 파일 카드 */
export const FILE_VIEWER_MAX_TEXT_BYTES = 10 * 1024 * 1024;

/**
 * 그릴 행 범위(0부터, end는 포함하지 않는다). 전체가 max 이하면 전부다.
 * 넘으면 anchor(강조한 행의 순서)가 가운데에 오게 max개를 고르고, anchor가 없으면 처음 max개다
 */
export function fileViewerLineWindow(
  total: number,
  anchor?: number,
  max: number = FILE_VIEWER_MAX_LINES,
): { start: number; end: number } {
  const count = Math.max(0, Math.floor(total));
  const size = Math.max(1, Math.floor(max));
  if (count <= size) return { start: 0, end: count };
  if (anchor == null || !Number.isFinite(anchor)) return { start: 0, end: size };
  const start = Math.min(count - size, Math.max(0, Math.round(anchor) - Math.floor(size / 2)));
  return { start, end: start + size };
}

/** CSV 칸이 숫자로 읽히는지(천 단위 쉼표 · 부호 · 소수 · 끝의 %). 숫자뿐인 열은 오른쪽에 맞춘다 */
export function isNumericCell(value: string): boolean {
  return /^[-+−]?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?%?$/.test(value.trim());
}

/** 확대 단계(배율). 맞춤 배율에서 확대하면 그보다 큰 첫 단계로 간다 */
export const FILE_VIEWER_ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4] as const;

/** 지금 배율에서 한 단계 확대(1) · 축소(-1). 끝 단계면 그대로 */
export function nextZoom(scale: number, direction: 1 | -1): number {
  const steps = FILE_VIEWER_ZOOM_STEPS;
  if (direction > 0) return steps.find((s) => s > scale + 0.001) ?? steps[steps.length - 1]!;
  return [...steps].reverse().find((s) => s < scale - 0.001) ?? steps[0]!;
}

/** 쪽 번호를 1 ~ pageCount 안으로. pageCount를 모르면 1 이상만 */
export function clampPage(page: number, pageCount?: number): number {
  const p = Math.max(1, Math.round(Number.isFinite(page) ? page : 1));
  return pageCount && pageCount > 0 ? Math.min(p, pageCount) : p;
}

/**
 * 브라우저 내장 PDF 보기에 넘기는 주소. 쪽 · 배율은 주소 뒤 조각(#page=3&zoom=125)으로 넘기고,
 * 내장 도구 줄은 감춘다(FileViewer 도구 줄이 쪽 · 배율을 맡는다). zoom이 없으면 폭에 맞춤
 */
export function fileViewerPdfSrc(src: string, { page, zoom }: { page: number; zoom?: number }) {
  const base = src.split('#')[0]!;
  const view = zoom ? `zoom=${Math.round(zoom * 100)}` : 'view=FitH';
  return `${base}#page=${clampPage(page)}&${view}&toolbar=0&navpanes=0`;
}

/** 그림 위 위치 코멘트 핀(R-02). x · y는 회전 전 원본 그림 기준 0~1 비율이라 확대 · 회전해도 같은 자리에 선다 */
export interface FileViewerPin {
  id: string;
  /** 그림 왼쪽에서 0~1 */
  x: number;
  /** 그림 위에서 0~1 */
  y: number;
  /** 핀 글자(번호). 없으면 목록 순서 1부터 */
  label?: string;
  /** 코멘트 첫 줄. 핀 단추의 접근성 이름에 붙는다 */
  title?: string;
  /** 해결된 코멘트: 회색 핀 */
  resolved?: boolean;
}

/** 0~1 비율 점을 회전한 그림(오른쪽으로 90도 단위) 위 자리로. 핀을 그릴 때 쓴다 */
export function rotatePinPoint(point: { x: number; y: number }, rotation: number) {
  const r = ((Math.round(rotation / 90) % 4) + 4) % 4;
  if (r === 1) return { x: 1 - point.y, y: point.x };
  if (r === 2) return { x: 1 - point.x, y: 1 - point.y };
  if (r === 3) return { x: point.y, y: 1 - point.x };
  return { x: point.x, y: point.y };
}

/** rotatePinPoint의 반대: 회전한 그림 위에서 누른 자리를 원본 그림 비율로 */
export function unrotatePinPoint(point: { x: number; y: number }, rotation: number) {
  return rotatePinPoint(point, 360 - (((rotation % 360) + 360) % 360));
}

export interface FileViewerProps extends ContractBase {
  /** 파일 이름(확장자 포함). 보는 방법 · 아이콘 · 다운로드 이름 · 접근성 이름 */
  name: string;
  /** 파일 주소(서버 주소 · blob: · data:). 없으면 파일 카드. CSV · 텍스트는 이 주소를 받아 읽는다 */
  src?: string;
  /** 영상 포스터 그림 주소(PR-65). 재생 전에 보인다 */
  poster?: string;
  /**
   * 영상 주소가 만료됐을 때 새 주소를 받는다(PR-65). 영상을 받다가 실패하면 한 번 부르고,
   * 받은 주소로 다시 열어 보던 시각과 재생 여부를 되살린다. 새 주소도 실패하면 오류 블록.
   * 없으면 처음 실패에서 오류 블록
   */
  refreshSrc?: () => Promise<string>;
  /**
   * 그림 · 영상 위에 비스듬히 반복해 얹는 글자(PR-65). 보는 사람 · 시각을 넣어 화면 캡처에 출처가 남게 한다.
   * 누르기 · 확대를 막지 않고 보조 기술에는 읽히지 않는다. 영상은 이 글자가 빠지는 전체 화면 · 화면 속 화면을 끈다
   */
  watermark?: string;
  /**
   * CSV · 텍스트의 글자 내용(PR-57). 있으면 src를 읽지 않는다.
   * 권한 확인 · 감사 기록 뒤에 화면이 받은 내용을 넘길 때 쓴다
   */
  text?: string;
  /** 바이트(도구 줄의 형식 · 크기 한 줄) */
  size?: number;
  /** MIME(image/png · application/pdf). 없으면 확장자로 정한다 */
  mimeType?: string;
  /** 보는 방법. 없으면 MIME · 확장자로 정한다(fileViewerKind) */
  kind?: FileViewerKind;
  /** 그림 대체 글자. 없으면 파일 이름 */
  alt?: string;
  /** PDF 전체 쪽 수(서버가 아는 값). 있으면 "3 / 12"를 보이고 마지막 쪽에서 다음 쪽 단추가 꺼진다 */
  pageCount?: number;
  /** 지금 쪽(제어, 1부터) */
  page?: number;
  /** 처음 쪽(비제어) */
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** 보기 높이: sm 240 · md 400 · lg 560 · fill = 부모 남은 높이 */
  height?: 'sm' | 'md' | 'lg' | 'fill';
  /** 파일 주소를 받는 중(Skeleton) */
  loading?: boolean;
  /** 불러오지 못한 이유 한 문장. 있으면 오류 블록. 그림이 깨져도 기본 문구로 같은 블록이 선다 */
  error?: string;
  /** 오류 블록의 다시 시도. 없으면 그림을 다시 불러온다 */
  onRetry?: () => void;
  /** 다운로드를 누를 때. 없으면 src를 파일 이름으로 받는다 */
  onDownload?: () => void;
  /** 다운로드 단추(기본 true). false면 영상의 재생 도구 다운로드 · 오른쪽 클릭 메뉴도 끈다 */
  downloadable?: boolean;
  /**
   * CSV · 텍스트에서 강조할 줄 번호(PR-57). 파일의 줄 순서이고 1부터다(CSV 머리줄이 1).
   * 처음 강조한 줄이 보이게 열고, 도구 줄의 이전 · 다음 단추로 강조한 줄 사이를 오간다
   */
  highlightLines?: readonly number[];
  /** CSV 첫 줄을 머리줄로 그린다(기본 true). false면 모든 줄이 본문이다 */
  csvHeader?: boolean;
  /** 그림 위 위치 코멘트 핀(그림만). 시안 검수에서 버전마다 받은 코멘트 */
  pins?: readonly FileViewerPin[];
  /** 강조할 핀(옆 목록에서 고른 코멘트) */
  activePin?: string | null;
  /** 핀을 누를 때(옆 목록의 그 코멘트로 간다) */
  onPinPress?: (id: string) => void;
  /** 있으면 도구 줄에 "위치 코멘트" 단추. 켜고 그림을 누르면(방향 키로 옮기고 Enter) 그 자리를 0~1 비율로 받는다 */
  onPinAdd?: (point: { x: number; y: number }) => void;
}

export const FileViewerContract = defineContract<FileViewerProps>({
  name: 'FileViewer',
  props: {
    id: { type: 'string', description: 'DOM id' },
    testID: { type: 'string', description: '테스트 식별자' },
    name: { type: 'string', required: true, description: '파일 이름(확장자 포함)' },
    src: { type: 'string', description: '파일 주소(없으면 파일 카드)' },
    poster: { type: 'string', description: '영상 포스터 그림 주소' },
    refreshSrc: {
      type: '() => Promise<string>',
      description: '영상 주소가 만료되면 새 주소를 받는다(보던 시각 · 재생을 되살린다)',
    },
    watermark: {
      type: 'string',
      description: '그림 · 영상 위에 반복해 얹는 글자(보는 사람 · 시각)',
    },
    text: { type: 'string', description: 'CSV · 텍스트 내용(있으면 src를 읽지 않는다)' },
    size: { type: 'number', description: '바이트' },
    mimeType: { type: 'string', description: 'MIME(없으면 확장자로)' },
    kind: {
      type: "'image' | 'pdf' | 'video' | 'csv' | 'text' | 'other'",
      values: FILE_VIEWER_KINDS,
      description: '보는 방법(없으면 MIME · 확장자로)',
    },
    alt: { type: 'string', description: '그림 대체 글자(없으면 파일 이름)' },
    pageCount: { type: 'number', description: 'PDF 전체 쪽 수' },
    page: { type: 'number', description: '지금 쪽(제어, 1부터)' },
    defaultPage: { type: 'number', default: 1, description: '처음 쪽' },
    onPageChange: { type: '(page: number) => void', description: '쪽이 바뀔 때' },
    height: {
      type: "'sm' | 'md' | 'lg' | 'fill'",
      default: 'md',
      values: ['sm', 'md', 'lg', 'fill'],
      description: '보기 높이(sm 240 · md 400 · lg 560 · fill)',
    },
    loading: { type: 'boolean', default: false, description: '주소를 받는 중(Skeleton)' },
    error: { type: 'string', description: '불러오지 못한 이유(오류 블록)' },
    onRetry: { type: '() => void', description: '오류 블록의 다시 시도' },
    onDownload: { type: '() => void', description: '다운로드(없으면 src를 받는다)' },
    downloadable: {
      type: 'boolean',
      default: true,
      description: '다운로드 단추(false면 영상 재생 도구의 다운로드 · 오른쪽 클릭 메뉴도 끈다)',
    },
    highlightLines: {
      type: 'number[]',
      description: 'CSV · 텍스트에서 강조할 줄 번호(1부터). 처음 강조한 줄에서 연다',
    },
    csvHeader: { type: 'boolean', default: true, description: 'CSV 첫 줄을 머리줄로' },
    pins: {
      type: 'FileViewerPin[]',
      description: '그림 위 위치 코멘트 핀(x · y는 원본 그림 0~1, label · title · resolved)',
    },
    activePin: { type: 'string | null', description: '강조할 핀 id' },
    onPinPress: { type: '(id: string) => void', description: '핀을 누를 때' },
    onPinAdd: {
      type: '(point: { x: number; y: number }) => void',
      description: '있으면 "위치 코멘트" 도구. 그림에서 고른 자리(0~1)를 받는다',
    },
  },
  states: ['default', 'focus', 'loading', 'error'],
  a11y: {
    role: 'group',
    keyboard: [
      'Tab',
      '←/→ · Home/End(도구 사이)',
      'Enter/Space',
      '+ · − · 0 · R(그림 영역)',
      '방향 키 · Enter · Esc(위치 코멘트를 켰을 때 자리 옮기기 · 고르기 · 그만두기)',
      '방향 키 · PageUp/PageDown(표 · 글 영역 스크롤)',
      'PageUp/PageDown(쪽)',
      '영상: 브라우저 재생 도구(Space 재생 · 멈춤, ← → 탐색)',
    ],
    labelling: 'label-prop',
  },
  slots: ['toolbar', 'stage'],
  platforms: { web: true, native: true },
});
