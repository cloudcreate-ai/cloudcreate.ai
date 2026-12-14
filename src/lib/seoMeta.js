/**
 * 按逻辑路径解析 SEO 文案键；供预渲染与各语言下 <svelte:head> 使用。
 */
import { ALL_SIDEBAR_GROUPS } from '$lib/toolList.js';

/** @typedef {{ template: 'home' } | { template: 'brand', titleKey: string, descKey: string } | { template: 'verbatim', titleKey: string, descKey: string }} SeoSpec */

/** @param {string} titleKey */
function titleKeyToDescKey(titleKey) {
  if (titleKey.endsWith('Title')) return titleKey.slice(0, -'Title'.length) + 'Desc';
  return `${titleKey}Desc`;
}

/** @param {string} logicalPath */
function normalizeLogicalPath(logicalPath) {
  if (logicalPath == null || logicalPath === '') return '/';
  const t = String(logicalPath).replace(/\/$/, '');
  return t === '' ? '/' : t;
}

/** @type {Record<string, SeoSpec>} */
const SEO_EXACT = {
  '/': { template: 'verbatim', titleKey: 'seo.homeTitle', descKey: 'seo.homeDesc' },
  '/tools': { template: 'brand', titleKey: 'layout.toolsOverview', descKey: 'home.toolsOverviewIntro' },
  '/image/resize': { template: 'brand', titleKey: 'seo.imageResizeTitle', descKey: 'seo.imageResizeDesc' },
  '/image/rotate': { template: 'brand', titleKey: 'seo.imageRotateTitle', descKey: 'seo.imageRotateDesc' },
  '/image/app-icon': { template: 'brand', titleKey: 'seo.imageAppIconTitle', descKey: 'seo.imageAppIconDesc' },
  '/image/playstore': { template: 'brand', titleKey: 'seo.imagePlaystoreTitle', descKey: 'seo.imagePlaystoreDesc' },
  '/image/compress': { template: 'brand', titleKey: 'seo.imageCompressTitle', descKey: 'seo.imageCompressDesc' },
  '/image/appstore': { template: 'brand', titleKey: 'seo.imageAppstoreTitle', descKey: 'seo.imageAppstoreDesc' },
  '/image/store-graphics': { template: 'brand', titleKey: 'seo.imageStoreGraphicsTitle', descKey: 'seo.imageStoreGraphicsDesc' },
  '/image/favicon': { template: 'brand', titleKey: 'seo.imageFaviconTitle', descKey: 'seo.imageFaviconDesc' },
  '/image/gif': { template: 'brand', titleKey: 'seo.imageGifTitle', descKey: 'seo.imageGifDesc' },
  '/pdf/merge': { template: 'brand', titleKey: 'seo.pdfMergeTitle', descKey: 'seo.pdfMergeDesc' },
  '/pdf/split': { template: 'brand', titleKey: 'seo.pdfSplitTitle', descKey: 'seo.pdfSplitDesc' },
  '/pdf/extract': { template: 'brand', titleKey: 'seo.pdfExtractTitle', descKey: 'seo.pdfExtractDesc' },
  '/pdf/compress': { template: 'brand', titleKey: 'seo.pdfCompressTitle', descKey: 'seo.pdfCompressDesc' },
  '/css': { template: 'brand', titleKey: 'cssIndex.title', descKey: 'cssIndex.desc' },
  '/archive': { template: 'brand', titleKey: 'archiveIndex.title', descKey: 'archiveIndex.desc' },
  '/framework': { template: 'brand', titleKey: 'home.frameworkTitle', descKey: 'home.frameworkDesc' },
  /** 入口已从导航隐藏，直链仍可访问 */
  '/workflow': { template: 'brand', titleKey: 'home.workflowTitle', descKey: 'home.workflowDesc' },
  '/workflow/advanced': {
    template: 'brand',
    titleKey: 'seo.workflowAdvancedTitle',
    descKey: 'seo.workflowAdvancedDesc',
  },
  '/creative': { template: 'brand', titleKey: 'creative.landingTitle', descKey: 'creative.landingDesc' },
  /** 列表用短标题键 aitiListLabel，描述仍用 aitiDesc */
  '/creative/aiti': { template: 'brand', titleKey: 'creative.aitiListLabel', descKey: 'creative.aitiDesc' },
  '/intro/cli': { template: 'brand', titleKey: 'seo.cliIntroTitle', descKey: 'seo.cliIntroDesc' },
  '/intro/core-lib': {
    template: 'brand',
    titleKey: 'seo.coreLibIntroTitle',
    descKey: 'seo.coreLibIntroDesc',
  },
  '/simple-snip': {
    template: 'brand',
    titleKey: 'seo.simpleSnipTitle',
    descKey: 'seo.simpleSnipDesc',
  },
  '/simple-snip/privacy': {
    template: 'brand',
    titleKey: 'seo.simpleSnipPrivacyTitle',
    descKey: 'seo.simpleSnipPrivacyDesc',
  },
  '/about': { template: 'brand', titleKey: 'seo.aboutTitle', descKey: 'seo.aboutDesc' },
  '/contact': { template: 'brand', titleKey: 'seo.contactTitle', descKey: 'seo.contactDesc' },
  '/privacy': { template: 'brand', titleKey: 'seo.privacyTitle', descKey: 'seo.privacyDesc' },
  '/terms': { template: 'brand', titleKey: 'seo.termsTitle', descKey: 'seo.termsDesc' },
};

function buildHrefSeoMap() {
  /** @type {Record<string, SeoSpec>} */
  const map = {};
  for (const g of ALL_SIDEBAR_GROUPS) {
    for (const item of g.items) {
      if (item.hash) continue;
      const { href, titleKey } = item;
      if (map[href]) continue;
      map[href] = { template: 'brand', titleKey, descKey: titleKeyToDescKey(titleKey) };
    }
  }
  map['/table'] = { template: 'brand', titleKey: 'home.tableToolsTitle', descKey: 'home.tableToolsDesc' };
  return map;
}

const HREF_SEO = buildHrefSeoMap();

const FALLBACK_SEO = /** @type {const} */ ({
  template: 'verbatim',
  titleKey: 'pageTitle',
  descKey: 'seo.defaultDescription',
});

/**
 * @param {string} logicalPath
 * @returns {SeoSpec}
 */
export function resolveSeo(logicalPath) {
  const p = normalizeLogicalPath(logicalPath);
  const exact = SEO_EXACT[p];
  if (exact) return exact;

  const direct = HREF_SEO[p];
  if (direct) return direct;

  let best = /** @type {string | null} */ (null);
  let bestLen = 0;
  for (const h of Object.keys(HREF_SEO)) {
    if (p === h || p.startsWith(`${h}/`)) {
      if (h.length > bestLen) {
        bestLen = h.length;
        best = h;
      }
    }
  }
  if (best) return HREF_SEO[best];

  return FALLBACK_SEO;
}

/**
 * @param {SeoSpec} spec
 * @param {(key: string) => string} t
 */
export function buildSeoTexts(spec, t) {
  if (spec.template === 'home') {
    const title = `${t('home.title')} – ${t('home.subtitle')}`;
    return { title, description: t('home.subtitle') };
  }
  if (spec.template === 'verbatim') {
    return { title: t(spec.titleKey), description: t(spec.descKey) };
  }
  return {
    title: `${t(spec.titleKey)} · ${t('seo.siteBrand')}`,
    description: t(spec.descKey),
  };
}
