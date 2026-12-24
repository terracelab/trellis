// woff2 파일에서 글자표(cmap)만 꺼내 글리프가 있는 코드포인트를 읽는다.
// Node의 zlib(brotli)만 쓴다. 글꼴을 고치지 않고 읽기만 한다(scripts/vendor-font-subset.mjs · test/fonts.test.ts).

import { brotliDecompressSync } from 'node:zlib';

/** WOFF2 표 디렉터리의 알려진 태그(W3C WOFF2 §5.2). 63은 태그 4바이트가 뒤따른다 */
// prettier-ignore
const KNOWN_TAGS = [
  'cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep',
  'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE',
  'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt',
  'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar',
  'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill',
];

const HEADER_SIZE = 48;

/** woff2 버퍼에서 표 하나를 꺼낸다(변환되지 않은 표만: cmap · name 등). 없으면 null */
export function woff2Table(buf, tag) {
  if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error('woff2 파일이 아니다');
  const numTables = buf.readUInt16BE(12);
  const compressedSize = buf.readUInt32BE(20);
  let p = HEADER_SIZE;
  const base128 = () => {
    let v = 0;
    for (let i = 0; i < 5; i++) {
      const b = buf[p++];
      v = v * 128 + (b & 0x7f);
      if (!(b & 0x80)) return v;
    }
    throw new Error('UIntBase128이 5바이트를 넘는다');
  };
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const flags = buf[p++];
    let name = KNOWN_TAGS[flags & 0x3f];
    if ((flags & 0x3f) === 63) {
      name = buf.toString('latin1', p, p + 4);
      p += 4;
    }
    const version = flags >> 6;
    const origLength = base128();
    // glyf · loca는 변환 버전 0이 "변환됨", 나머지 표는 0이 "그대로"다
    const transformed = name === 'glyf' || name === 'loca' ? version === 0 : version !== 0;
    tables.push({ name, length: transformed ? base128() : origLength });
  }
  const data = brotliDecompressSync(buf.subarray(p, p + compressedSize));
  let offset = 0;
  for (const t of tables) {
    if (t.name === tag) return data.subarray(offset, offset + t.length);
    offset += t.length;
  }
  return null;
}

/** cmap 표에서 글리프가 있는 코드포인트(유니코드 하위 표 format 4 · 12의 합) */
export function cmapCodepoints(cmap) {
  const out = new Set();
  const seen = new Set();
  const count = cmap.readUInt16BE(2);
  for (let i = 0; i < count; i++) {
    const platform = cmap.readUInt16BE(4 + i * 8);
    const encoding = cmap.readUInt16BE(6 + i * 8);
    const o = cmap.readUInt32BE(8 + i * 8);
    const unicode = platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10));
    if (!unicode || seen.has(o)) continue;
    seen.add(o);
    const format = cmap.readUInt16BE(o);
    if (format === 4) {
      const segX2 = cmap.readUInt16BE(o + 6);
      const ends = o + 14;
      const starts = ends + segX2 + 2;
      const deltas = starts + segX2;
      const offsets = deltas + segX2;
      for (let s = 0; s < segX2; s += 2) {
        const end = cmap.readUInt16BE(ends + s);
        const start = cmap.readUInt16BE(starts + s);
        const delta = cmap.readUInt16BE(deltas + s);
        const rangeOffset = cmap.readUInt16BE(offsets + s);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          let glyph;
          if (rangeOffset === 0) glyph = (c + delta) & 0xffff;
          else {
            glyph = cmap.readUInt16BE(offsets + s + rangeOffset + (c - start) * 2);
            if (glyph !== 0) glyph = (glyph + delta) & 0xffff;
          }
          if (glyph !== 0) out.add(c);
        }
      }
    } else if (format === 12) {
      const groups = cmap.readUInt32BE(o + 12);
      for (let g = 0; g < groups; g++) {
        const start = cmap.readUInt32BE(o + 16 + g * 12);
        const end = cmap.readUInt32BE(o + 20 + g * 12);
        const glyph = cmap.readUInt32BE(o + 24 + g * 12);
        for (let c = start; c <= end; c++) if (glyph + (c - start) !== 0) out.add(c);
      }
    } else if (format !== 14) {
      // 14는 이형 선택자 표라 코드포인트 목록에 더할 것이 없다
      throw new Error(`읽지 못하는 cmap format ${format}`);
    }
  }
  return out;
}

/** woff2 버퍼 → 글리프가 있는 코드포인트 집합 */
export function woff2Codepoints(buf) {
  const cmap = woff2Table(buf, 'cmap');
  if (!cmap) throw new Error('cmap 표가 없다');
  return cmapCodepoints(cmap);
}

/** "U+AC00-D7A3, U+20" → [[0xac00, 0xd7a3], [0x20, 0x20]] */
export function parseUnicodeRange(text) {
  return text
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const m = /^U\+([0-9A-Fa-f]{1,6})(?:-([0-9A-Fa-f]{1,6}))?$/.exec(part);
      if (!m) throw new Error(`읽지 못하는 unicode-range: ${part}`);
      const start = parseInt(m[1], 16);
      return [start, m[2] ? parseInt(m[2], 16) : start];
    });
}

/** 코드포인트 집합 → "U+20-7E, U+A0" (오름차순, 이어진 값은 구간으로) */
export function formatUnicodeRange(codepoints) {
  const sorted = [...codepoints].sort((a, b) => a - b);
  const hex = (c) => c.toString(16).toUpperCase();
  const parts = [];
  for (let i = 0; i < sorted.length;) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    parts.push(i === j ? `U+${hex(sorted[i])}` : `U+${hex(sorted[i])}-${hex(sorted[j])}`);
    i = j + 1;
  }
  return parts.join(', ');
}

/** unicode-range 글 → 코드포인트 집합 */
export function rangeCodepoints(text) {
  const out = new Set();
  for (const [start, end] of parseUnicodeRange(text)) for (let c = start; c <= end; c++) out.add(c);
  return out;
}
