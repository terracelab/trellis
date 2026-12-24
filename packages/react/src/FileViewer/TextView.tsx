'use client';
// FileViewer의 CSV · 텍스트 보기(PR-57): 글자 받기 · 줄 모델 · 줄 번호가 있는 표.
import {
  FILE_VIEWER_MAX_TEXT_BYTES,
  isNumericCell,
  parseCsv,
  splitTextLines,
} from '@terracelab/trellis-contracts';
import { useEffect, useState } from 'react';

/** 표 · 글 보기의 한 줄. CSV는 따옴표 안 줄바꿈 때문에 한 행이 여러 줄(line ~ endLine)일 수 있다 */
export interface TextRow {
  line: number;
  endLine: number;
  cells: string[];
}

export interface TextModel {
  kind: 'csv' | 'text';
  /** CSV 머리줄(csvHeader일 때 첫 행) */
  header: TextRow | null;
  /** 본문 행(머리줄 제외) */
  rows: TextRow[];
  columns: number;
  lineCount: number;
  /** 열이 숫자뿐인지(CSV). 숫자 열은 오른쪽에 맞춘다 */
  numeric: boolean[];
}

export function buildTextModel(kind: 'csv' | 'text', text: string, csvHeader: boolean): TextModel {
  if (kind === 'text') {
    const lines = splitTextLines(text);
    return {
      kind,
      header: null,
      rows: lines.map((cell, i) => ({ line: i + 1, endLine: i + 1, cells: [cell] })),
      columns: 1,
      lineCount: lines.length,
      numeric: [false],
    };
  }
  const parsed = parseCsv(text);
  const header = csvHeader ? (parsed.records[0] ?? null) : null;
  const rows = header ? parsed.records.slice(1) : parsed.records;
  const numeric = Array.from({ length: parsed.columns }, (_, c) => {
    let filled = 0;
    for (const row of rows) {
      const value = row.cells[c];
      if (value == null || value.trim() === '') continue;
      if (!isNumericCell(value)) return false;
      filled += 1;
    }
    return filled > 0;
  });
  return { kind, header, rows, columns: parsed.columns, lineCount: parsed.lineCount, numeric };
}

/**
 * 받은 바이트를 글자로. UTF-8(BOM 포함)을 먼저 읽고, UTF-8이 아니면 EUC-KR(CP949)로 읽는다.
 * 은행 · 카드사 거래내역 CSV는 EUC-KR이 많다. UTF-16은 BOM으로 알아본다
 */
export function decodeFileText(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    try {
      return new TextDecoder('euc-kr').decode(bytes);
    } catch {
      return new TextDecoder().decode(bytes);
    }
  }
}

export type FileTextState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; text: string }
  | { status: 'large' }
  | { status: 'error' };

/**
 * CSV · 텍스트의 글자 내용. `text`가 있으면 그대로 쓰고, 없으면 `src`를 받아 읽는다.
 * 크기(`size` 또는 받은 바이트)가 상한을 넘으면 읽지 않는다. reload가 바뀌면 다시 받는다
 */
export function useFileText(
  enabled: boolean,
  src: string | undefined,
  text: string | undefined,
  size: number | undefined,
  reload: number,
): FileTextState {
  const [loaded, setLoaded] = useState<{ key: string; state: FileTextState } | null>(null);
  const key = `${src ?? ''}\n${reload}`;
  const largeBySize = text === undefined && size != null && size > FILE_VIEWER_MAX_TEXT_BYTES;
  const fetching = enabled && text === undefined && !!src && !largeBySize;

  useEffect(() => {
    if (!fetching || !src) return;
    const controller = new AbortController();
    fetch(src, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.arrayBuffer();
      })
      .then((buffer) =>
        setLoaded({
          key,
          state:
            buffer.byteLength > FILE_VIEWER_MAX_TEXT_BYTES
              ? { status: 'large' }
              : { status: 'ready', text: decodeFileText(buffer) },
        }),
      )
      .catch((e: unknown) => {
        if ((e as { name?: string } | null)?.name === 'AbortError') return;
        setLoaded({ key, state: { status: 'error' } });
      });
    return () => controller.abort();
  }, [fetching, src, key]);

  if (!enabled) return { status: 'idle' };
  if (text !== undefined)
    return text.length > FILE_VIEWER_MAX_TEXT_BYTES
      ? { status: 'large' }
      : { status: 'ready', text };
  if (largeBySize) return { status: 'large' };
  if (!src) return { status: 'idle' };
  return loaded && loaded.key === key ? loaded.state : { status: 'loading' };
}

/** 긴 칸은 말줄임이라 전체 글자를 title로 준다 */
const TITLE_FROM = 24;

/**
 * 줄 번호가 있는 표. CSV는 머리줄 + 칸, 텍스트는 줄 번호 + 한 칸이다.
 * 강조한 행은 `data-highlight`와 줄 번호 뒤의 숨은 글자로 알린다(색만으로 알리지 않는다)
 */
export function TextTable({
  model,
  name,
  start,
  end,
  marked,
  lineLabel,
  markedLabel,
}: {
  model: TextModel;
  name: string;
  /** 그릴 본문 행 범위(0부터, end 제외) */
  start: number;
  end: number;
  /** 강조한 행의 시작 줄 번호 */
  marked: ReadonlySet<number>;
  /** 줄 번호 열의 이름(숨은 글자) */
  lineLabel: string;
  /** 강조한 줄 뒤에 붙는 숨은 글자 */
  markedLabel: string;
}) {
  const { kind, header, numeric, columns } = model;
  const lineCell = (row: TextRow, scope: 'row' | 'col') => (
    <th className="tl-file-viewer__line" scope={scope}>
      {scope === 'col' && <span className="tl-sr-only">{lineLabel} </span>}
      {row.line}
      {marked.has(row.line) && <span className="tl-sr-only">, {markedLabel}</span>}
    </th>
  );
  return (
    <table className="tl-file-viewer__table" data-kind={kind}>
      <caption className="tl-sr-only">{name}</caption>
      {header && (
        <thead>
          <tr data-line={header.line} data-highlight={marked.has(header.line) || undefined}>
            {lineCell(header, 'col')}
            {Array.from({ length: columns }, (_, c) => (
              <th key={c} scope="col" data-numeric={numeric[c] || undefined}>
                {header.cells[c] ?? ''}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {model.rows.slice(start, end).map((row) => (
          <tr
            key={row.line}
            data-line={row.line}
            data-highlight={marked.has(row.line) || undefined}
          >
            {lineCell(row, 'row')}
            {kind === 'text' ? (
              <td className="tl-file-viewer__text">{row.cells[0]}</td>
            ) : (
              Array.from({ length: columns }, (_, c) => {
                const value = row.cells[c] ?? '';
                return (
                  <td
                    key={c}
                    data-numeric={numeric[c] || undefined}
                    title={value.length > TITLE_FROM ? value : undefined}
                  >
                    {value}
                  </td>
                );
              })
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
