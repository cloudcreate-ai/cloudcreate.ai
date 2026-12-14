export function parsePdfCompressQuery(sp) {
  const out = /** @type {{ renderScale?: number, jpegQualityPercent?: number, pageImageFormat?: 'jpeg' | 'png' }} */ ({});
  const rs = sp.get('rs') ?? sp.get('rscale');
  if (rs != null && rs !== '') {
    const n = Number(rs);
    if (!Number.isNaN(n) && n > 0) {
      out.renderScale = Math.min(3, Math.max(0.75, Math.round(n * 10) / 10));
    }
  }
  const jq = sp.get('jq') ?? sp.get('jpegQ');
  if (jq != null && jq !== '') {
    const n = Math.round(Number(jq));
    if (!Number.isNaN(n)) {
      out.jpegQualityPercent = Math.min(98, Math.max(75, n));
    }
  }
  const pf = (sp.get('pf') ?? sp.get('imgfmt') ?? '').toLowerCase();
  if (pf === 'jpeg' || pf === 'jpg') out.pageImageFormat = 'jpeg';
  if (pf === 'png') out.pageImageFormat = 'png';
  return out;
}

export function buildPdfCompressQuery(renderScale, jpegQualityPercent, pageImageFormat) {
  const p = new URLSearchParams();
  p.set('rs', String(renderScale));
  p.set('jq', String(jpegQualityPercent));
  p.set('pf', pageImageFormat);
  return p;
}
