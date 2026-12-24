// QR 인코더(PR-89): 참조 인코더와 같은 행렬, 판독기로 다시 읽기, 버전 · 모드 고르기, 벌점, 경로
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import { describe, expect, it } from 'vitest';
import {
  encodeQr,
  QR_LEVELS,
  QR_QUIET_ZONE,
  qrCapacity,
  qrMarkHole,
  qrMode,
  qrPath,
  qrPenalty,
  qrSize,
  type QrHole,
  type QrLevel,
  type QrMatrix,
  type QrMode,
} from '../src/index.js';

/** 정해진 씨앗으로 만든 글자(시험이 늘 같은 값을 쓴다) */
function sample(length: number, alphabet: string, seed: number): string {
  let state = seed >>> 0 || 1;
  let out = '';
  for (let i = 0; i < length; i += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    out += alphabet[state % alphabet.length];
  }
  return out;
}

const BYTE = 'abcdefghijklmnopqrstuvwxyz0123456789-._~:/?#[]@!$&()*+,;=%';
const ALNUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
const DIGITS = '0123456789';

/** 참조 인코더(시험 전용 devDependency)로 같은 조건의 행렬을 만든다 */
function reference(
  text: string,
  mode: QrMode,
  options: { version?: number; level: QrLevel; mask?: number },
): { size: number; modules: Uint8Array; version: number; mask: number } {
  const qr = QRCode.create([{ data: text, mode }] as unknown as QRCode.QRCodeSegment[], {
    errorCorrectionLevel: options.level,
    ...(options.version ? { version: options.version } : {}),
    ...(options.mask === undefined
      ? {}
      : { maskPattern: options.mask as QRCode.QRCodeMaskPattern }),
  });
  return {
    size: qr.modules.size,
    modules: Uint8Array.from(qr.modules.data),
    version: qr.version,
    mask: qr.maskPattern as number,
  };
}

/** 행렬을 그림(RGBA)으로 그려 판독기로 읽는다. hole은 가운데 표시처럼 밝게 비운다 */
function decode(qr: QrMatrix, hole?: QrHole): string | null {
  const scale = 4;
  const n = qr.size + QR_QUIET_ZONE * 2;
  const side = n * scale;
  const rgba = new Uint8ClampedArray(side * side * 4).fill(255);
  for (let y = 0; y < qr.size; y += 1) {
    for (let x = 0; x < qr.size; x += 1) {
      if (!qr.modules[y * qr.size + x]) continue;
      if (hole && x >= hole.x && x < hole.x + hole.size && y >= hole.y && y < hole.y + hole.size)
        continue;
      for (let dy = 0; dy < scale; dy += 1) {
        for (let dx = 0; dx < scale; dx += 1) {
          const at =
            (((y + QR_QUIET_ZONE) * scale + dy) * side + (x + QR_QUIET_ZONE) * scale + dx) * 4;
          rgba[at] = 0;
          rgba[at + 1] = 0;
          rgba[at + 2] = 0;
        }
      }
    }
  }
  return jsQR(rgba, side, side)?.data ?? null;
}

describe('encodeQr: 참조 인코더와 같은 행렬', () => {
  it('버전 1~40 × 수준 4에서 바이트 모드 행렬이 같다(가림 무늬는 버전 1~10 · 5의 배수에서 여덟 모두, 나머지는 둘)', () => {
    let compared = 0;
    for (let version = 1; version <= 40; version += 1) {
      for (const level of QR_LEVELS) {
        // 그 버전을 거의 채우는 길이(채움 바이트가 조금 남는다)
        const room = Math.max(1, capacityAt(version, level, 'byte') - 2);
        const text = sample(room, BYTE, version * 7 + QR_LEVELS.indexOf(level));
        const masks =
          version <= 10 || version % 5 === 0
            ? [0, 1, 2, 3, 4, 5, 6, 7]
            : [version % 8, (version + 3) % 8];
        for (const mask of masks) {
          const mine = encodeQr(text, { level, minVersion: version, mask });
          const ref = reference(text, 'byte', { version, level, mask });
          expect(mine.version, `v${version} ${level}`).toBe(version);
          expect(mine.size).toBe(ref.size);
          expect(same(mine.modules, ref.modules), `v${version} ${level} mask ${mask}`).toBe(true);
          compared += 1;
        }
      }
    }
    expect(compared).toBe((16 * 8 + 24 * 2) * 4);
  }, 120_000);

  it('숫자 · 영숫자 모드도 같다(여러 길이: 묶음의 나머지 0 · 1 · 2)', () => {
    for (const level of QR_LEVELS) {
      for (const length of [1, 2, 3, 4, 5, 17, 40, 41, 120, 500]) {
        const digits = sample(length, DIGITS, length);
        expect(qrMode(digits)).toBe('numeric');
        const a = encodeQr(digits, { level, mask: 2 });
        const ra = reference(digits, 'numeric', { level, mask: 2 });
        expect(a.version, `numeric ${length} ${level}`).toBe(ra.version);
        expect(same(a.modules, ra.modules), `numeric ${length} ${level}`).toBe(true);

        const alnum = `A${sample(length, ALNUM, length + 99)}`;
        expect(qrMode(alnum)).toBe('alphanumeric');
        const b = encodeQr(alnum, { level, mask: 5 });
        const rb = reference(alnum, 'alphanumeric', { level, mask: 5 });
        expect(b.version, `alnum ${length} ${level}`).toBe(rb.version);
        expect(same(b.modules, rb.modules), `alnum ${length} ${level}`).toBe(true);
      }
    }
  });

  it('한글 · 그림 글자는 UTF-8 바이트로 담는다', () => {
    const text = '테라스랩 단축 링크 🔗 https://example.com/s/겨울-세일';
    const mine = encodeQr(text, { level: 'Q', mask: 3 });
    const ref = reference(text, 'byte', { level: 'Q', mask: 3 });
    expect(mine.mode).toBe('byte');
    expect(mine.version).toBe(ref.version);
    expect(same(mine.modules, ref.modules)).toBe(true);
  });

  it('가장 작은 버전을 고른다: 경계 길이에서 참조 인코더와 같은 버전', () => {
    for (const level of QR_LEVELS) {
      for (let version = 1; version <= 40; version += 3) {
        const cap = capacityAt(version, level, 'byte');
        for (const length of [cap, cap + 1]) {
          if (length > qrCapacity(level)) continue;
          const text = sample(length, BYTE, length);
          expect(encodeQr(text, { level, mask: 0 }).version, `${level} ${length}`).toBe(
            reference(text, 'byte', { level, mask: 0 }).version,
          );
        }
      }
    }
  }, 60_000);
});

describe('encodeQr: 판독기로 다시 읽기', () => {
  it('가림 무늬를 스스로 고른 코드가 원래 글자로 읽힌다', () => {
    const texts = [
      'https://example.com/s/winter-sale',
      '01012345678',
      'ORDER-2026-1224/A',
      '테라스랩 단축 링크',
      sample(300, BYTE, 5),
      sample(900, BYTE, 9),
    ];
    for (const level of QR_LEVELS) {
      for (const text of texts) {
        const qr = encodeQr(text, { level });
        expect(qr.mask).toBeGreaterThanOrEqual(0);
        expect(decode(qr), `${level} ${text.slice(0, 20)}`).toBe(text);
      }
    }
  });

  it('고른 가림 무늬는 여덟 가운데 벌점이 가장 낮다', () => {
    const text = 'https://example.com/s/winter-sale?utm_source=mail';
    const chosen = encodeQr(text, { level: 'M' });
    const penalties = Array.from({ length: 8 }, (_, mask) => {
      const qr = encodeQr(text, { level: 'M', mask });
      return qrPenalty(qr.modules, qr.size);
    });
    expect(penalties.indexOf(Math.min(...penalties))).toBe(chosen.mask);
  });

  it('가운데 표시 자리를 비워도 수준 Q · H에서 읽힌다', () => {
    for (const level of ['Q', 'H'] as const) {
      for (const text of [
        'https://example.com/s/a',
        'https://example.com/s/winter-sale',
        `https://example.com/s/${sample(80, BYTE, 3)}`,
        `https://example.com/s/${sample(260, BYTE, 4)}`,
      ]) {
        const qr = encodeQr(text, { level });
        const hole = qrMarkHole(qr.size);
        expect(decode(qr, hole), `${level} v${qr.version}`).toBe(text);
      }
    }
  });
});

describe('버전 · 모드 · 길이', () => {
  it('모드: 숫자만 numeric, 대문자 · 숫자 · 기호 9종 alphanumeric, 그 밖은 byte', () => {
    expect(qrMode('0123456789')).toBe('numeric');
    expect(qrMode('HTTPS://EXAMPLE.COM/S/A1')).toBe('alphanumeric');
    expect(qrMode('https://example.com')).toBe('byte');
    expect(qrMode('가')).toBe('byte');
    expect(qrMode('')).toBe('byte');
  });

  it('qrCapacity는 규격 표의 버전 40 값과 같다', () => {
    expect(QR_LEVELS.map((l) => qrCapacity(l, 'byte'))).toEqual([2953, 2331, 1663, 1273]);
    expect(QR_LEVELS.map((l) => qrCapacity(l, 'alphanumeric'))).toEqual([4296, 3391, 2420, 1852]);
    expect(QR_LEVELS.map((l) => qrCapacity(l, 'numeric'))).toEqual([7089, 5596, 3993, 3057]);
  });

  it('가장 긴 길이까지 담고, 하나 더 길면 RangeError', () => {
    for (const level of QR_LEVELS) {
      const max = qrCapacity(level);
      expect(encodeQr(sample(max, BYTE, 1), { level }).version).toBe(40);
      expect(() => encodeQr(sample(max + 1, BYTE, 1), { level })).toThrow(RangeError);
    }
  });

  it('minVersion은 그 버전보다 작게 만들지 않는다', () => {
    expect(encodeQr('a').version).toBe(1);
    expect(encodeQr('a', { minVersion: 5 }).version).toBe(5);
    expect(encodeQr('a', { minVersion: 5 }).size).toBe(qrSize(5));
  });
});

describe('qrPenalty', () => {
  it('같은 색 줄 · 2 × 2 묶음 · 비율', () => {
    // 5 × 5 전부 밝음: 행 5 + 열 5개의 5칸 줄(3점씩 30) + 2 × 2 묶음 16개(48) + 비율 0%(100)
    expect(qrPenalty(new Uint8Array(25), 5)).toBe(30 + 48 + 100);
    // 바둑판: 이어진 줄 · 묶음 없음, 13/25 = 52%라 비율 벌점 0
    const checker = Uint8Array.from({ length: 25 }, (_, i) => (i % 2 === 0 ? 1 : 0));
    expect(qrPenalty(checker, 5)).toBe(0);
  });

  it('위치 찾기 무늬처럼 보이는 1:1:3:1:1에 40', () => {
    const size = 11;
    const base = () =>
      Uint8Array.from({ length: size * size }, (_, i) => {
        const x = i % size;
        const y = Math.floor(i / size);
        return (x + y) % 2 === 0 ? 1 : 0;
      });
    const plain = qrPenalty(base(), size);
    const withPattern = base();
    // 첫 행에 밝음 4 + 1011101
    [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1].forEach((v, x) => {
      withPattern[x] = v;
    });
    expect(qrPenalty(withPattern, size)).toBeGreaterThanOrEqual(plain + 40);
  });
});

describe('qrPath · qrMarkHole', () => {
  it('경로는 어두운 칸 수만큼의 넓이를 그리고 조용한 테두리만큼 들인다', () => {
    const qr = encodeQr('https://example.com/s/winter-sale');
    const d = qrPath(qr);
    const runs = [...d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)];
    const area = runs.reduce((sum, m) => sum + Number(m[3]), 0);
    expect(area).toBe(qr.modules.reduce((sum, v) => sum + v, 0));
    expect(Math.min(...runs.map((m) => Number(m[1])))).toBe(QR_QUIET_ZONE);
    expect(Math.min(...runs.map((m) => Number(m[2])))).toBe(QR_QUIET_ZONE);
    expect(qrPath(qr, 0).startsWith('M0 0h7')).toBe(true);
  });

  it('가운데 자리는 홀수 칸이고 한가운데에 있다. 그 안의 칸은 그리지 않는다', () => {
    for (const version of [1, 3, 7, 20, 40]) {
      const size = qrSize(version);
      const hole = qrMarkHole(size);
      expect(hole.size % 2).toBe(1);
      expect(hole.x * 2 + hole.size).toBe(size);
      expect(hole.size / size).toBeLessThan(0.3);
    }
    const qr = encodeQr('https://example.com/s/winter-sale', { level: 'H' });
    const hole = qrMarkHole(qr.size);
    const runs = [...qrPath(qr, 0, hole).matchAll(/M(\d+) (\d+)h(\d+)/g)];
    for (const m of runs) {
      const [x, y, w] = [Number(m[1]), Number(m[2]), Number(m[3])];
      const insideRow = y >= hole.y && y < hole.y + hole.size;
      if (insideRow) expect(x + w <= hole.x || x >= hole.x + hole.size).toBe(true);
    }
  });
});

function same(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
  return true;
}

/** 그 버전에 들어가는 가장 긴 길이(이분 탐색. 시험용) */
function capacityAt(version: number, level: QrLevel, mode: QrMode): number {
  const alphabet = mode === 'byte' ? 'a' : mode === 'numeric' ? '1' : 'A';
  let lo = 1;
  let hi = qrCapacity(level, mode);
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    // 버전 고르기는 가림 무늬와 상관없다. 무늬를 고정해 벌점 계산을 건너뛴다
    if (encodeQr(alphabet.repeat(mid), { level, mask: 0 }).version <= version) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
