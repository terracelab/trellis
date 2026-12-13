// 파일 보기 · 오류 화면(PG-44)의 순수 함수와 어휘: 보는 방법 · 확대 단계 · 쪽 · PDF 주소 · EmptyState 종류
import { describe, expect, it } from 'vitest';
import {
  EMPTY_STATE_ICONS,
  EMPTY_STATE_KINDS,
  EmptyStateContract,
} from '../src/EmptyState/EmptyState.contract.js';
import {
  clampPage,
  FILE_VIEWER_KINDS,
  FILE_VIEWER_MAX_LINES,
  FILE_VIEWER_ZOOM_STEPS,
  FileViewerContract,
  fileViewerKind,
  fileViewerLineWindow,
  fileViewerPdfSrc,
  isNumericCell,
  nextZoom,
  splitTextLines,
} from '../src/FileViewer/FileViewer.contract.js';
import { CSV_BOM, detectCsvDelimiter, parseCsv, toCsv } from '../src/_shared/csv.js';
import { acceptsFile } from '../src/_shared/files.js';
import { MESSAGES } from '../src/_shared/messages.js';

describe('FileViewer 보는 방법', () => {
  it('fileViewerKind: MIME이 먼저, 없으면 확장자(대소문자 무관)', () => {
    expect(fileViewerKind('검수 사진.JPG')).toBe('image');
    expect(fileViewerKind('scan.webp')).toBe('image');
    expect(fileViewerKind('도면.svg')).toBe('image');
    expect(fileViewerKind('10월 결산 보고서.pdf')).toBe('pdf');
    expect(fileViewerKind('자금 일보.xlsx')).toBe('other');
    expect(fileViewerKind('이름없음')).toBe('other');
    expect(fileViewerKind('download', 'application/pdf')).toBe('pdf');
    expect(fileViewerKind('download', 'image/png')).toBe('image');
    expect(fileViewerKind('scan.pdf', 'image/jpeg')).toBe('image');
  });

  it('fileViewerKind: 영상(PR-65). video/* MIME과 mp4 · m4v · webm · mov · ogv', () => {
    expect(fileViewerKind('신고 영상 0412.mp4')).toBe('video');
    expect(fileViewerKind('clip.WEBM')).toBe('video');
    expect(fileViewerKind('촬영본.mov')).toBe('video');
    expect(fileViewerKind('a.m4v')).toBe('video');
    expect(fileViewerKind('a.ogv')).toBe('video');
    expect(fileViewerKind('download', 'video/mp4')).toBe('video');
    expect(fileViewerKind('download', 'video/webm; codecs=vp8')).toBe('video');
    // MIME이 먼저: 그림 MIME이면 확장자가 mp4여도 그림
    expect(fileViewerKind('thumb.mp4', 'image/jpeg')).toBe('image');
    // 소리 파일은 아직 파일 카드
    expect(fileViewerKind('녹음.mp3', 'audio/mpeg')).toBe('other');
  });

  it('fileViewerKind: CSV · 텍스트(PR-57). CSV 확장자는 text/plain보다 먼저 본다', () => {
    expect(fileViewerKind('거래내역_11월.csv')).toBe('csv');
    expect(fileViewerKind('재고.TSV')).toBe('csv');
    expect(fileViewerKind('download', 'text/csv; charset=utf-8')).toBe('csv');
    expect(fileViewerKind('거래내역.csv', 'text/plain')).toBe('csv');
    expect(fileViewerKind('거래내역.csv', 'application/vnd.ms-excel')).toBe('csv');
    expect(fileViewerKind('발송 기록.log')).toBe('text');
    expect(fileViewerKind('메모.txt')).toBe('text');
    expect(fileViewerKind('설정.json')).toBe('text');
    expect(fileViewerKind('download', 'text/plain')).toBe('text');
    expect(fileViewerKind('download', 'application/json')).toBe('text');
    // 그림 · PDF 확장자는 글자 MIME보다 먼저다. 표 계산 파일은 그대로 파일 카드
    expect(fileViewerKind('도면.svg', 'text/plain')).toBe('image');
    expect(fileViewerKind('자금 일보.xlsx', 'application/octet-stream')).toBe('other');
  });

  it('contract kind 값 = FILE_VIEWER_KINDS', () => {
    expect(FileViewerContract.props.kind.values).toEqual(FILE_VIEWER_KINDS);
    expect(FileViewerContract.props.height.values).toEqual(['sm', 'md', 'lg', 'fill']);
    expect(FileViewerContract.states).toEqual(['default', 'focus', 'loading', 'error']);
  });
});

describe('CSV 읽기(PR-57)', () => {
  it('parseCsv: 따옴표 안의 구분자 · `""` · 줄바꿈을 읽고 행마다 줄 번호를 남긴다', () => {
    const text = [
      '일자,적요,금액',
      '2026-11-02,"한빛식자재, 11월분",1250000',
      '2026-11-03,"메모 ""급""',
      '둘째 줄",-33000',
      '2026-11-04,카드 대금,48000',
    ].join('\n');
    const csv = parseCsv(text);
    expect(csv.delimiter).toBe(',');
    expect(csv.columns).toBe(3);
    expect(csv.lineCount).toBe(5);
    expect(csv.records.map((r) => [r.line, r.endLine])).toEqual([
      [1, 1],
      [2, 2],
      [3, 4],
      [5, 5],
    ]);
    expect(csv.records[1]!.cells).toEqual(['2026-11-02', '한빛식자재, 11월분', '1250000']);
    expect(csv.records[2]!.cells).toEqual(['2026-11-03', '메모 "급"\n둘째 줄', '-33000']);
  });

  it('parseCsv: 줄 끝은 CRLF · LF · CR, 맨 앞 BOM과 마지막 줄바꿈은 행이 아니다', () => {
    for (const eol of ['\r\n', '\n', '\r']) {
      const csv = parseCsv(`${CSV_BOM}a,b${eol}1,2${eol}`);
      expect(csv.records.map((r) => r.cells)).toEqual([
        ['a', 'b'],
        ['1', '2'],
      ]);
      expect(csv.lineCount).toBe(2);
    }
    // 끝에 줄바꿈이 없어도 마지막 행을 읽는다
    expect(parseCsv('a,b\n1,2').records).toHaveLength(2);
    expect(parseCsv('').records).toEqual([]);
    expect(parseCsv('').lineCount).toBe(0);
  });

  it('parseCsv: 빈 줄은 줄 번호를 지키려고 칸 하나짜리 행으로 남기고, 빈 칸 · 짧은 행도 그대로 둔다', () => {
    const csv = parseCsv('a,b,c\n\n1,,3\n4\n');
    expect(csv.records.map((r) => [r.line, r.cells])).toEqual([
      [1, ['a', 'b', 'c']],
      [2, ['']],
      [3, ['1', '', '3']],
      [4, ['4']],
    ]);
    expect(csv.columns).toBe(3);
  });

  it('detectCsvDelimiter: 첫 줄(따옴표 밖)에 가장 많은 구분자, 없으면 쉼표', () => {
    expect(detectCsvDelimiter('일자\t적요\t금액\n1\t2\t3')).toBe('\t');
    expect(detectCsvDelimiter('일자;적요;금액\n1;2;3')).toBe(';');
    expect(detectCsvDelimiter('일자|적요|금액')).toBe('|');
    expect(detectCsvDelimiter('"a;b;c;d",x,y\n1;2;3;4')).toBe(',');
    expect(detectCsvDelimiter('한 칸뿐')).toBe(',');
    expect(parseCsv('일자\t적요\n11-02\t"탭\t안"').records[1]!.cells).toEqual(['11-02', '탭\t안']);
    expect(parseCsv('a;b\n1;2', { delimiter: ',' }).records[0]!.cells).toEqual(['a;b']);
  });

  it('toCsv로 만든 파일을 parseCsv가 그대로 읽는다', () => {
    const rows = [
      { name: '한빛식자재, 본점', memo: '줄\n바꿈', amount: 1250000 },
      { name: '"큰따옴표"', memo: '', amount: -33000 },
    ];
    const text = toCsv(
      rows,
      [
        { label: '거래처', value: 'name' },
        { label: '메모', value: 'memo' },
        { label: '금액', value: 'amount' },
      ],
      { escapeFormulas: false },
    );
    const csv = parseCsv(text);
    expect(csv.records.map((r) => r.cells)).toEqual([
      ['거래처', '메모', '금액'],
      ['한빛식자재, 본점', '줄\n바꿈', '1250000'],
      ['"큰따옴표"', '', '-33000'],
    ]);
    expect(csv.records.map((r) => r.line)).toEqual([1, 2, 4]);
  });
});

describe('FileViewer 줄(PR-57)', () => {
  it('splitTextLines: CRLF · LF · CR, BOM과 마지막 줄바꿈은 뺀다', () => {
    expect(splitTextLines('a\r\nb\nc\rd')).toEqual(['a', 'b', 'c', 'd']);
    expect(splitTextLines(`${CSV_BOM}첫 줄\n\n셋째 줄\n`)).toEqual(['첫 줄', '', '셋째 줄']);
    expect(splitTextLines('')).toEqual([]);
    expect(splitTextLines('\n')).toEqual(['']);
  });

  it('fileViewerLineWindow: 상한 이하면 전부, 넘으면 강조한 행을 가운데에 두고 끝에서 멈춘다', () => {
    expect(FILE_VIEWER_MAX_LINES).toBe(2000);
    expect(fileViewerLineWindow(0)).toEqual({ start: 0, end: 0 });
    expect(fileViewerLineWindow(2000, 1500)).toEqual({ start: 0, end: 2000 });
    expect(fileViewerLineWindow(5000)).toEqual({ start: 0, end: 2000 });
    expect(fileViewerLineWindow(5000, 3000)).toEqual({ start: 2000, end: 4000 });
    expect(fileViewerLineWindow(5000, 10)).toEqual({ start: 0, end: 2000 });
    expect(fileViewerLineWindow(5000, 4990)).toEqual({ start: 3000, end: 5000 });
    expect(fileViewerLineWindow(10, 7, 4)).toEqual({ start: 5, end: 9 });
  });

  it('isNumericCell: 천 단위 쉼표 · 부호 · 소수 · %는 숫자, 날짜 · 계좌 · 빈 칸은 아니다', () => {
    for (const v of ['0', '1250000', '1,250,000', '-33,000', '+12', '−60', '3.5', '31%', ' 48000 '])
      expect(isNumericCell(v), v).toBe(true);
    for (const v of ['', '2026-11-02', '110-234-567890', '1,25', '12원', 'N/A', '1e5'])
      expect(isNumericCell(v), v).toBe(false);
  });
});

describe('acceptsFile(PR-58)', () => {
  it('확장자 · MIME 묶음 · MIME 규칙을 쉼표로 나눠 본다. 대소문자를 가리지 않고 accept가 없으면 모두 받는다', () => {
    const jpg = { name: '사진.JPG', type: 'image/jpeg' };
    const pdf = { name: '명세서.pdf', type: 'application/pdf' };
    const zip = { name: '백업.zip', type: 'application/zip' };
    expect(acceptsFile(zip)).toBe(true);
    expect(acceptsFile(zip, '')).toBe(true);
    expect(acceptsFile(jpg, '.jpg,.pdf')).toBe(true);
    expect(acceptsFile(jpg, 'image/*')).toBe(true);
    expect(acceptsFile(pdf, 'image/*, .PDF')).toBe(true);
    expect(acceptsFile(pdf, 'application/pdf')).toBe(true);
    expect(acceptsFile(zip, 'image/*,.pdf')).toBe(false);
    // 붙여넣은 캡처는 이름이 image.png이고 형식만으로도 받는다. 형식이 비어 있으면 확장자로만 본다
    expect(acceptsFile({ name: 'image.png', type: 'image/png' }, 'image/*')).toBe(true);
    expect(acceptsFile({ name: '캡처.png' }, 'image/*')).toBe(false);
    expect(acceptsFile({ name: '확장자없음', type: '' }, '.pdf')).toBe(false);
  });
});

describe('FileViewer 확대 · 쪽', () => {
  it('nextZoom: 다음 단계로, 끝에서는 그대로. 맞춤 배율(단계 사이)에서는 가까운 큰 · 작은 단계', () => {
    expect(nextZoom(1, 1)).toBe(1.25);
    expect(nextZoom(1, -1)).toBe(0.75);
    expect(nextZoom(0.62, 1)).toBe(0.75);
    expect(nextZoom(0.62, -1)).toBe(0.5);
    expect(nextZoom(4, 1)).toBe(4);
    expect(nextZoom(0.25, -1)).toBe(0.25);
    expect(nextZoom(0.1, -1)).toBe(0.25);
    expect(FILE_VIEWER_ZOOM_STEPS[0]).toBe(0.25);
  });

  it('clampPage: 1 ~ pageCount, 모르면 1 이상', () => {
    expect(clampPage(0, 12)).toBe(1);
    expect(clampPage(13, 12)).toBe(12);
    expect(clampPage(3.4, 12)).toBe(3);
    expect(clampPage(40)).toBe(40);
    expect(clampPage(Number.NaN, 3)).toBe(1);
  });

  it('fileViewerPdfSrc: 원래 조각을 떼고 쪽 · 배율 · 내장 도구 줄 감춤을 붙인다', () => {
    expect(fileViewerPdfSrc('/files/a.pdf', { page: 3 })).toBe(
      '/files/a.pdf#page=3&view=FitH&toolbar=0&navpanes=0',
    );
    expect(fileViewerPdfSrc('blob:x#page=9', { page: 2, zoom: 1.25 })).toBe(
      'blob:x#page=2&zoom=125&toolbar=0&navpanes=0',
    );
  });
});

describe('EmptyState 종류(PG-44)', () => {
  it('notFound · expired가 더해지고 원래 다섯은 그대로', () => {
    expect(EMPTY_STATE_KINDS).toEqual([
      'empty',
      'noResult',
      'error',
      'forbidden',
      'offline',
      'notFound',
      'expired',
    ]);
    expect(EmptyStateContract.props.kind.values).toEqual(EMPTY_STATE_KINDS);
    expect(EMPTY_STATE_ICONS).toMatchObject({
      empty: 'inbox',
      noResult: 'search',
      error: 'circle-alert',
      forbidden: 'lock',
      offline: 'globe',
      notFound: 'map-pin-off',
      expired: 'timer-off',
    });
  });

  it('종류마다 ko · en 기본 제목 · 설명이 있다', () => {
    for (const locale of ['ko', 'en'] as const)
      for (const kind of EMPTY_STATE_KINDS) {
        const m = MESSAGES[locale] as Record<string, string>;
        expect(m[`emptyState.${kind}.title`], `${locale} ${kind}`).toBeTruthy();
        expect(m[`emptyState.${kind}.description`], `${locale} ${kind}`).toBeTruthy();
      }
  });
});
