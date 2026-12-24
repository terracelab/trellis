// QR 코드 인코더(ISO/IEC 18004, 모델 2). 글자 → 칸 행렬. 바깥 의존 없이 순수 함수라 서버 · 웹 · 네이티브가 같이 쓴다.
// 범위: 버전 1~40, 오류 복원 수준 L · M · Q · H, 숫자 · 영숫자 · 바이트(UTF-8) 모드 가운데 하나를 골라 한 구간으로 담는다.
// 그리기는 QrCode 컴포넌트가 맡고, 여기서는 행렬과 SVG 경로 글자만 만든다.

/** 오류 복원 수준. 가려지거나 더러워져도 읽히는 정도: L 약 7% · M 15% · Q 25% · H 30% */
export const QR_LEVELS = ['L', 'M', 'Q', 'H'] as const;
export type QrLevel = (typeof QR_LEVELS)[number];

export type QrMode = 'numeric' | 'alphanumeric' | 'byte';

export interface QrMatrix {
  /** 1~40. 한 변 칸 수 = 17 + 4 × version */
  version: number;
  level: QrLevel;
  /** 가림 무늬 0~7 */
  mask: number;
  mode: QrMode;
  /** 한 변 칸 수(조용한 테두리 제외) */
  size: number;
  /** 행 우선 size × size. 1 = 어두운 칸 */
  modules: Uint8Array;
}

export interface QrOptions {
  /** 기본 M */
  level?: QrLevel;
  /** 이 버전보다 작게 만들지 않는다(여러 코드를 같은 칸 수로 맞출 때). 기본 1 */
  minVersion?: number;
  /** 가림 무늬를 고정한다(0~7). 없으면 벌점이 가장 낮은 무늬를 고른다 */
  mask?: number;
}

/** 조용한 테두리 기본 칸 수(규격 최소 4) */
export const QR_QUIET_ZONE = 4;

const MAX_VERSION = 40;

/** 블록 하나의 오류 정정 코드워드 수. [수준][버전] */
const ECC_PER_BLOCK: Record<QrLevel, readonly number[]> = {
  L: [
    0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30,
    30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  M: [
    0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28,
    28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
  ],
  Q: [
    0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30,
    30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  H: [
    0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
};

/** 오류 정정 블록 수. [수준][버전] */
const BLOCKS: Record<QrLevel, readonly number[]> = {
  L: [
    0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14,
    15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25,
  ],
  M: [
    0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25,
    26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49,
  ],
  Q: [
    0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34,
    34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68,
  ],
  H: [
    0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37,
    40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81,
  ],
};

/** 형식 정보에 들어가는 수준 2비트 */
const LEVEL_BITS: Record<QrLevel, number> = { L: 1, M: 0, Q: 3, H: 2 };
const MODE_BITS: Record<QrMode, number> = { numeric: 1, alphanumeric: 2, byte: 4 };
/** 글자 수 칸의 비트 수. 버전 1~9 · 10~26 · 27~40 */
const COUNT_BITS: Record<QrMode, readonly [number, number, number]> = {
  numeric: [10, 12, 14],
  alphanumeric: [9, 11, 13],
  byte: [8, 16, 16],
};
const ALPHANUMERIC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

/** 버전의 한 변 칸 수 */
export function qrSize(version: number): number {
  return 17 + 4 * version;
}

/** 기능 무늬를 뺀 칸 수(자투리 비트 포함) */
function rawModules(version: number): number {
  let n = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    n -= (25 * align - 10) * align - 55;
    if (version >= 7) n -= 36;
  }
  return n;
}

/** 데이터 코드워드 수(8비트 단위) */
function dataCodewords(version: number, level: QrLevel): number {
  return (
    Math.floor(rawModules(version) / 8) - ECC_PER_BLOCK[level][version]! * BLOCKS[level][version]!
  );
}

function countBits(mode: QrMode, version: number): number {
  return COUNT_BITS[mode][version <= 9 ? 0 : version <= 26 ? 1 : 2];
}

/** 글자가 들어가는 가장 짧은 모드 */
export function qrMode(text: string): QrMode {
  if (/^\d+$/.test(text)) return 'numeric';
  for (const ch of text) if (!ALPHANUMERIC.includes(ch)) return 'byte';
  return text.length > 0 ? 'alphanumeric' : 'byte';
}

/** UTF-8 바이트. 짝이 맞지 않는 대리 문자는 U+FFFD로 바꾼다(TextEncoder와 같다) */
function utf8(text: string): number[] {
  const out: number[] = [];
  for (const ch of text) {
    let cp = ch.codePointAt(0)!;
    if (cp >= 0xd800 && cp <= 0xdfff) cp = 0xfffd;
    if (cp < 0x80) out.push(cp);
    else if (cp < 0x800) out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    else if (cp < 0x10000)
      out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    else
      out.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f),
      );
  }
  return out;
}

function pushBits(bits: number[], value: number, length: number): void {
  for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
}

/** 모드에 맞춘 데이터 비트와 글자 수(바이트 모드는 바이트 수) */
function segment(text: string, mode: QrMode): { bits: number[]; count: number } {
  const bits: number[] = [];
  if (mode === 'numeric') {
    for (let i = 0; i < text.length; i += 3) {
      const part = text.slice(i, i + 3);
      pushBits(bits, Number(part), part.length * 3 + 1);
    }
    return { bits, count: text.length };
  }
  if (mode === 'alphanumeric') {
    for (let i = 0; i + 1 < text.length; i += 2)
      pushBits(bits, ALPHANUMERIC.indexOf(text[i]!) * 45 + ALPHANUMERIC.indexOf(text[i + 1]!), 11);
    if (text.length % 2 === 1) pushBits(bits, ALPHANUMERIC.indexOf(text[text.length - 1]!), 6);
    return { bits, count: text.length };
  }
  const bytes = utf8(text);
  for (const b of bytes) pushBits(bits, b, 8);
  return { bits, count: bytes.length };
}

/**
 * 수준별로 담을 수 있는 가장 긴 길이(버전 40). 바이트 모드는 UTF-8 바이트 수다(한글 한 글자 = 3바이트).
 * 입력 칸의 길이 제한 · 안내에 쓴다
 */
export function qrCapacity(level: QrLevel = 'M', mode: QrMode = 'byte'): number {
  const bits = dataCodewords(MAX_VERSION, level) * 8 - 4 - countBits(mode, MAX_VERSION);
  if (mode === 'byte') return Math.floor(bits / 8);
  if (mode === 'alphanumeric') return Math.floor(bits / 11) * 2 + (bits % 11 >= 6 ? 1 : 0);
  const rest = bits % 10;
  return Math.floor(bits / 10) * 3 + (rest >= 7 ? 2 : rest >= 4 ? 1 : 0);
}

// ── 리드 솔로몬(GF(256), 원시 다항식 0x11D) ─────────────────────────────

function gfMultiply(a: number, b: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i -= 1) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((b >>> i) & 1) * a;
  }
  return z;
}

/** 차수 degree인 생성 다항식의 계수(최고차 1은 뺀다) */
function rsDivisor(degree: number): number[] {
  const out = new Array<number>(degree).fill(0);
  out[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    for (let j = 0; j < degree; j += 1) {
      out[j] = gfMultiply(out[j]!, root);
      if (j + 1 < degree) out[j] = out[j]! ^ out[j + 1]!;
    }
    root = gfMultiply(root, 2);
  }
  return out;
}

function rsRemainder(data: readonly number[], divisor: readonly number[]): number[] {
  const out = new Array<number>(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ out.shift()!;
    out.push(0);
    for (let i = 0; i < divisor.length; i += 1) out[i] = out[i]! ^ gfMultiply(divisor[i]!, factor);
  }
  return out;
}

/** 데이터 코드워드 → 블록으로 나눠 오류 정정을 붙이고 섞은 최종 코드워드 */
function interleave(data: readonly number[], version: number, level: QrLevel): number[] {
  const blocks = BLOCKS[level][version]!;
  const eccLen = ECC_PER_BLOCK[level][version]!;
  const total = Math.floor(rawModules(version) / 8);
  const shortBlocks = blocks - (total % blocks);
  const shortLen = Math.floor(total / blocks) - eccLen;
  const divisor = rsDivisor(eccLen);
  const dataBlocks: number[][] = [];
  const eccBlocks: number[][] = [];
  let at = 0;
  for (let i = 0; i < blocks; i += 1) {
    const len = shortLen + (i < shortBlocks ? 0 : 1);
    const block = data.slice(at, at + len);
    at += len;
    dataBlocks.push(block);
    eccBlocks.push(rsRemainder(block, divisor));
  }
  const out: number[] = [];
  for (let i = 0; i <= shortLen; i += 1)
    for (const block of dataBlocks) if (i < block.length) out.push(block[i]!);
  for (let i = 0; i < eccLen; i += 1) for (const block of eccBlocks) out.push(block[i]!);
  return out;
}

// ── 행렬 ────────────────────────────────────────────────────────────────

/** 정렬 무늬 중심 좌표(행 · 열 공통) */
function alignmentPositions(version: number): number[] {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  // 첫 중심 6과 끝 중심 사이를 고르게 나눈 짝수 간격. 버전 32만 규격 표가 이 식과 다르다
  const step = version === 32 ? 26 : Math.ceil((qrSize(version) - 13) / (count * 2 - 2)) * 2;
  const out = [6];
  for (let pos = qrSize(version) - 7; out.length < count; pos -= step) out.splice(1, 0, pos);
  return out;
}

class Grid {
  readonly version: number;
  readonly size: number;
  readonly modules: Uint8Array;
  /** 기능 무늬 칸(데이터를 놓지 않고 가리지 않는다) */
  readonly reserved: Uint8Array;

  constructor(version: number) {
    this.version = version;
    this.size = qrSize(version);
    this.modules = new Uint8Array(this.size * this.size);
    this.reserved = new Uint8Array(this.size * this.size);
  }

  get(x: number, y: number): number {
    return this.modules[y * this.size + x]!;
  }

  /** 기능 무늬 칸을 놓는다 */
  mark(x: number, y: number, dark: boolean | number): void {
    this.modules[y * this.size + x] = dark ? 1 : 0;
    this.reserved[y * this.size + x] = 1;
  }

  drawFunctionPatterns(): void {
    const { size, version } = this;
    // 타이밍 무늬
    for (let i = 0; i < size; i += 1) {
      this.mark(6, i, i % 2 === 0);
      this.mark(i, 6, i % 2 === 0);
    }
    // 위치 찾기 무늬 셋(둘레의 밝은 띠 포함)
    for (const [cx, cy] of [
      [3, 3],
      [size - 4, 3],
      [3, size - 4],
    ] as const) {
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || x >= size || y < 0 || y >= size) continue;
          const ring = Math.max(Math.abs(dx), Math.abs(dy));
          this.mark(x, y, ring !== 2 && ring !== 4);
        }
      }
    }
    // 정렬 무늬(위치 찾기 무늬와 겹치는 세 모서리는 뺀다)
    const align = alignmentPositions(version);
    const last = align.length - 1;
    align.forEach((cy, i) => {
      align.forEach((cx, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
        for (let dy = -2; dy <= 2; dy += 1)
          for (let dx = -2; dx <= 2; dx += 1)
            this.mark(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      });
    });
    // 형식 정보 자리(값은 가림 무늬를 고른 뒤에 쓴다) · 버전 정보
    this.drawFormat('M', 0);
    this.drawVersion();
  }

  /** 형식 정보 15비트(수준 2 + 가림 3 + BCH 10)를 두 곳에 쓴다 */
  drawFormat(level: QrLevel, mask: number): void {
    const { size } = this;
    const data = (LEVEL_BITS[level] << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i += 1) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;
    const bit = (i: number) => (bits >>> i) & 1;
    for (let i = 0; i <= 5; i += 1) this.mark(8, i, bit(i));
    this.mark(8, 7, bit(6));
    this.mark(8, 8, bit(7));
    this.mark(7, 8, bit(8));
    for (let i = 9; i < 15; i += 1) this.mark(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i += 1) this.mark(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i += 1) this.mark(8, size - 15 + i, bit(i));
    // 늘 어두운 칸
    this.mark(8, size - 8, 1);
  }

  /** 버전 정보 18비트(버전 6 + BCH 12). 버전 7부터 */
  drawVersion(): void {
    const { size, version } = this;
    if (version < 7) return;
    let rem = version;
    for (let i = 0; i < 12; i += 1) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i += 1) {
      const dark = (bits >>> i) & 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      this.mark(a, b, dark);
      this.mark(b, a, dark);
    }
  }

  /** 코드워드를 오른쪽 아래에서부터 두 열씩 지그재그로 놓는다 */
  drawCodewords(codewords: readonly number[]): void {
    const { size } = this;
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step += 1) {
        for (let j = 0; j < 2; j += 1) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? size - 1 - step : step;
          if (this.reserved[y * size + x] || i >= codewords.length * 8) continue;
          this.modules[y * size + x] = (codewords[i >>> 3]! >>> (7 - (i & 7))) & 1;
          i += 1;
        }
      }
    }
  }

  /** 가림 무늬를 데이터 칸에 건다. 두 번 걸면 원래대로 돌아온다 */
  applyMask(mask: number): void {
    const { size } = this;
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        if (this.reserved[y * size + x]) continue;
        if (maskAt(mask, x, y)) this.modules[y * size + x] = this.modules[y * size + x]! ^ 1;
      }
    }
  }
}

function maskAt(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0:
      return (x + y) % 2 === 0;
    case 1:
      return y % 2 === 0;
    case 2:
      return x % 3 === 0;
    case 3:
      return (x + y) % 3 === 0;
    case 4:
      return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
}

const FINDER_LIKE = [1, 0, 1, 1, 1, 0, 1] as const;

/** 한 줄의 벌점: 같은 색 5칸 이상 이어짐(3 + 넘는 칸 수) · 위치 찾기 무늬처럼 보이는 1:1:3:1:1(40) */
function linePenalty(line: readonly number[]): number {
  let score = 0;
  let run = 1;
  for (let i = 1; i <= line.length; i += 1) {
    if (i < line.length && line[i] === line[i - 1]) {
      run += 1;
      continue;
    }
    if (run >= 5) score += 3 + (run - 5);
    run = 1;
  }
  // 무늬 앞이나 뒤 4칸이 밝으면 센다. 코드 밖은 조용한 테두리라 밝은 칸이다
  const light = (from: number, to: number) => {
    for (let i = Math.max(from, 0); i < Math.min(to, line.length); i += 1)
      if (line[i]) return false;
    return true;
  };
  for (let i = 0; i + 7 <= line.length; i += 1) {
    if (!FINDER_LIKE.every((v, k) => line[i + k] === v)) continue;
    if (light(i - 4, i) || light(i + 7, i + 11)) score += 40;
  }
  return score;
}

/** 가림 무늬 벌점(규격 7.8.3). 낮을수록 읽기 쉽다 */
export function qrPenalty(modules: Uint8Array, size: number): number {
  let score = 0;
  let dark = 0;
  const row = new Array<number>(size);
  const col = new Array<number>(size);
  for (let a = 0; a < size; a += 1) {
    for (let b = 0; b < size; b += 1) {
      row[b] = modules[a * size + b]!;
      col[b] = modules[b * size + a]!;
      dark += row[b]!;
    }
    score += linePenalty(row) + linePenalty(col);
  }
  // 2 × 2 같은 색 묶음마다 3
  for (let y = 0; y + 1 < size; y += 1) {
    for (let x = 0; x + 1 < size; x += 1) {
      const sum =
        modules[y * size + x]! +
        modules[y * size + x + 1]! +
        modules[(y + 1) * size + x]! +
        modules[(y + 1) * size + x + 1]!;
      if (sum === 0 || sum === 4) score += 3;
    }
  }
  // 어두운 칸 비율이 50%에서 5% 벗어날 때마다 10
  const total = size * size;
  score += Math.floor(Math.abs(dark * 20 - total * 10) / total) * 10;
  return score;
}

/**
 * 글자를 QR 코드 행렬로 만든다. 수준에 맞는 가장 작은 버전을 고른다.
 * 버전 40에도 들어가지 않으면 RangeError를 던진다(`qrCapacity`로 미리 잴 수 있다).
 *
 * ```ts
 * const qr = encodeQr('https://example.com/s/winter-sale', { level: 'M' });
 * qr.size; // 29(버전 3)
 * ```
 */
export function encodeQr(text: string, options: QrOptions = {}): QrMatrix {
  const level = options.level ?? 'M';
  const minVersion = Math.min(MAX_VERSION, Math.max(1, Math.round(options.minVersion ?? 1)));
  const mode = qrMode(text);
  const { bits: payload, count } = segment(text, mode);

  let version = 0;
  for (let v = minVersion; v <= MAX_VERSION; v += 1) {
    const width = countBits(mode, v);
    if (count < 2 ** width && 4 + width + payload.length <= dataCodewords(v, level) * 8) {
      version = v;
      break;
    }
  }
  if (version === 0) throw new RangeError('QR 코드에 담기에는 값이 너무 길다');

  // 모드 4비트 + 글자 수 + 데이터 + 끝 표시(최대 0 네 개) + 바이트 맞춤 + 채움 바이트(0xEC · 0x11)
  const capacity = dataCodewords(version, level) * 8;
  const bits: number[] = [];
  pushBits(bits, MODE_BITS[mode], 4);
  pushBits(bits, count, countBits(mode, version));
  for (const b of payload) bits.push(b);
  pushBits(bits, 0, Math.min(4, capacity - bits.length));
  pushBits(bits, 0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) pushBits(bits, pad, 8);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j]!;
    data.push(byte);
  }

  const grid = new Grid(version);
  grid.drawFunctionPatterns();
  grid.drawCodewords(interleave(data, version, level));

  let mask = options.mask ?? -1;
  if (!(Number.isInteger(mask) && mask >= 0 && mask <= 7)) {
    let best = Infinity;
    for (let m = 0; m < 8; m += 1) {
      grid.applyMask(m);
      grid.drawFormat(level, m);
      const penalty = qrPenalty(grid.modules, grid.size);
      if (penalty < best) {
        best = penalty;
        mask = m;
      }
      grid.applyMask(m);
    }
  }
  grid.applyMask(mask);
  grid.drawFormat(level, mask);
  return { version, level, mask, mode, size: grid.size, modules: grid.modules };
}

/** 가운데 표시가 가리는 칸 범위(조용한 테두리 제외 좌표) */
export interface QrHole {
  x: number;
  y: number;
  size: number;
}

/**
 * 가운데 표시(로고) 자리. 한 변의 약 24%(홀수 칸, 넓이 약 6%)를 비운다.
 * 가려진 칸은 오류 복원으로 읽으므로 수준 Q · H에서만 쓴다
 */
export function qrMarkHole(size: number): QrHole {
  let side = Math.round(size * 0.24);
  if (side % 2 === 0) side += 1;
  side = Math.max(5, side);
  const start = (size - side) / 2;
  return { x: start, y: start, size: side };
}

/**
 * 어두운 칸을 SVG path `d`로 만든다. 단위는 칸이고 조용한 테두리만큼 안으로 들인다.
 * viewBox는 `0 0 n n`, n = size + quietZone × 2. hole 안의 칸은 그리지 않는다.
 *
 * ```ts
 * const qr = encodeQr(url);
 * const n = qr.size + QR_QUIET_ZONE * 2;
 * const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}"><path d="${qrPath(qr)}"/></svg>`;
 * ```
 */
export function qrPath(matrix: QrMatrix, quietZone: number = QR_QUIET_ZONE, hole?: QrHole): string {
  const { size, modules } = matrix;
  const dark = (x: number, y: number) =>
    modules[y * size + x] === 1 &&
    !(hole && x >= hole.x && x < hole.x + hole.size && y >= hole.y && y < hole.y + hole.size);
  let d = '';
  for (let y = 0; y < size; y += 1) {
    let x = 0;
    while (x < size) {
      if (!dark(x, y)) {
        x += 1;
        continue;
      }
      let end = x;
      while (end < size && dark(end, y)) end += 1;
      d += `M${x + quietZone} ${y + quietZone}h${end - x}v1h${x - end}z`;
      x = end;
    }
  }
  return d;
}
