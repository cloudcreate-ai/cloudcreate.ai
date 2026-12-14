import * as pdfCore from '@cloudcreate/core/pdf';

export const PAGE_RANGE_ERROR_EMPTY = 'EMPTY_PAGE_RANGE';
export const PAGE_RANGE_ERROR_INVALID = 'INVALID_PAGE_RANGE';

function localGetAllPages(pageCount) {
  const count = Math.max(0, Math.floor(Number(pageCount) || 0));
  return Array.from({ length: count }, (_, idx) => idx + 1);
}

function localFormatPageRange(pages) {
  const normalized = Array.from(
    new Set((pages || []).map(Number).filter((page) => Number.isInteger(page) && page > 0)),
  ).sort((a, b) => a - b);
  if (!normalized.length) return '';

  const chunks = [];
  let start = normalized[0];
  let previous = normalized[0];

  for (let index = 1; index <= normalized.length; index += 1) {
    const current = normalized[index];
    if (current === previous + 1) {
      previous = current;
      continue;
    }
    chunks.push(start === previous ? String(start) : `${start}-${previous}`);
    start = current;
    previous = current;
  }

  return chunks.join(',');
}

export function getAllPages(pageCount) {
  return typeof pdfCore.getAllPdfPages === 'function'
    ? pdfCore.getAllPdfPages(pageCount)
    : localGetAllPages(pageCount);
}

export function getOddPages(pageCount) {
  return typeof pdfCore.getOddPdfPages === 'function'
    ? pdfCore.getOddPdfPages(pageCount)
    : getAllPages(pageCount).filter((pageNumber) => pageNumber % 2 === 1);
}

export function getEvenPages(pageCount) {
  return typeof pdfCore.getEvenPdfPages === 'function'
    ? pdfCore.getEvenPdfPages(pageCount)
    : getAllPages(pageCount).filter((pageNumber) => pageNumber % 2 === 0);
}

export function pageRangeFromPages(pages) {
  return typeof pdfCore.formatPdfPageRange === 'function'
    ? pdfCore.formatPdfPageRange(pages)
    : localFormatPageRange(pages);
}

export function parsePageRangeSpec(spec, pageCount, options = {}) {
  const emptyMode = options.empty === 'all' ? 'all' : 'none';
  const raw = String(spec || '').trim();

  if (!raw) {
    return emptyMode === 'all' ? getAllPages(pageCount) : [];
  }

  // 兼容 @cloudcreate/core@0.2.0 对单页 "0" 未拦截的情况
  for (const part of raw.split(',')) {
    if (part.trim() === '0') {
      throw new Error(PAGE_RANGE_ERROR_INVALID);
    }
  }

  try {
    return pdfCore.parsePdfPageRangeSpec(raw, pageCount, { empty: emptyMode });
  } catch (err) {
    const msg = String(err?.message || '');
    if (msg === 'No pages selected' || msg === 'Page range is required') {
      if (emptyMode === 'all') return getAllPages(pageCount);
      throw new Error(PAGE_RANGE_ERROR_EMPTY);
    }
    throw new Error(PAGE_RANGE_ERROR_INVALID);
  }
}
