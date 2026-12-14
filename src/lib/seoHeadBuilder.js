import { tLang } from '$lib/i18n.js';
import { getLogicalPath } from '$lib/localePath.js';
import { buildSeoTexts, resolveSeo } from '$lib/seoMeta.js';
import { getRouteStructuredData } from '$lib/seoStructuredData.js';
import {
  siteAboutOrigin,
  siteCompany,
  siteContactEmail,
  siteGithubOrgUrl,
  siteOrigin,
  siteServiceEmail,
} from '$lib/siteConfig.js';

/** @param {string} value */
export function escapeHtmlAttr(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/** @param {string} value */
export function escapeHtmlText(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/** @param {string} json */
export function sanitizeJsonLd(json) {
  return String(json)
    .replace(/</g, '\\u003c')
    .replace(/-->/g, '--\\u003e')
    .replace(/<\/script/gi, '<\\/script');
}

/**
 * @param {string} payload
 * @param {boolean} [markSsr]
 */
export function buildJsonLdTag(payload, markSsr = false) {
  const attr = markSsr ? ' data-seo-ssr="1"' : '';
  return `<script type="application/ld+json"${attr}>${sanitizeJsonLd(payload)}</script>`;
}

/**
 * 构建指定路径的完整 SEO 数据（供 SeoHead.svelte 与 hooks.server.js 复用）。
 * @param {string} pathname
 * @param {string | undefined} [localeParam]
 */
export function buildSeoHeadData(pathname, localeParam) {
  const cleanPath = pathname || '/';
  const lang =
    localeParam === 'zh' || (!localeParam && cleanPath.startsWith('/zh')) ? 'zh' : 'en';
  const logicalPath = getLogicalPath(cleanPath);
  const spec = resolveSeo(logicalPath);
  const texts = buildSeoTexts(spec, (key) => tLang(lang, key));

  const pathSuffix = logicalPath === '/' ? '' : logicalPath;
  const urlEn = `${siteOrigin}/en${pathSuffix}`;
  const urlZh = `${siteOrigin}/zh${pathSuffix}`;
  // 无语言前缀路径（/、/image/rotate、/image/crop 等）与 /en/... 内容一致，canonical 统一指向 /en 避免权重分裂
  const hasLocalePrefix =
    cleanPath === '/en' ||
    cleanPath.startsWith('/en/') ||
    cleanPath === '/zh' ||
    cleanPath.startsWith('/zh/');
  const canonicalUrl = hasLocalePrefix ? `${siteOrigin}${cleanPath}` : urlEn;
  const ogLocale = lang === 'zh' ? 'zh_CN' : 'en_US';
  const siteBrand = tLang(lang, 'seo.siteBrand');
  const ogImage = `${siteOrigin}/cloudcreate-rounded-bg.png`;
  const pageLang = lang === 'zh' ? 'zh-CN' : 'en';
  const isNoindex = logicalPath === '/framework' || logicalPath === '/styleguide';
  const robotsContent = isNoindex
    ? 'noindex, follow'
    : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

  /** @type {Array<Record<string, unknown>>} */
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: siteBrand,
      legalName: lang === 'zh' ? siteCompany.nameZh : siteCompany.nameEn,
      url: siteOrigin,
      logo: `${siteOrigin}/android-chrome-512x512.png`,
      sameAs: [siteAboutOrigin, siteGithubOrgUrl],
      contactPoint: [
        {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: siteContactEmail,
        },
        {
          '@type': 'ContactPoint',
          contactType: 'sales',
          email: siteServiceEmail,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: siteBrand,
      url: siteOrigin,
      inLanguage: pageLang,
    },
  ];

  const isToolLike =
    logicalPath === '/tools' ||
    logicalPath === '/table' ||
    logicalPath.startsWith('/image/') ||
    logicalPath.startsWith('/pdf') ||
    logicalPath.startsWith('/css') ||
    logicalPath.startsWith('/archive') ||
    logicalPath.startsWith('/workflow') ||
    logicalPath.startsWith('/markdown') ||
    logicalPath.startsWith('/remove-watermark');

  if (isToolLike) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: texts.title,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Web',
      description: texts.description,
      url: canonicalUrl,
      inLanguage: pageLang,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      publisher: {
        '@type': 'Organization',
        name: siteBrand,
        url: siteOrigin,
      },
    });
    if (logicalPath !== '/tools') {
      const homeLabel = lang === 'zh' ? '首页' : 'Home';
      const toolsLabel = lang === 'zh' ? '工具' : 'Tools';
      const currentLabel = texts.title.split(' · ')[0] || texts.title;
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeLabel, item: `${siteOrigin}/${lang}` },
          { '@type': 'ListItem', position: 2, name: toolsLabel, item: `${siteOrigin}/${lang}/tools` },
          { '@type': 'ListItem', position: 3, name: currentLabel, item: canonicalUrl },
        ],
      });
    }
  } else {
    const pageType =
      logicalPath === '/about'
        ? 'AboutPage'
        : logicalPath === '/contact'
          ? 'ContactPage'
          : 'WebPage';
    schemas.push({
      '@context': 'https://schema.org',
      '@type': pageType,
      name: texts.title,
      description: texts.description,
      url: canonicalUrl,
      inLanguage: pageLang,
      isPartOf: {
        '@type': 'WebSite',
        name: siteBrand,
        url: siteOrigin,
      },
    });
  }

  if (
    logicalPath === '/ai-spec' ||
    logicalPath === '/ai-spec/llm' ||
    logicalPath === '/ai-spec/llm.txt'
  ) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: texts.title,
      description: texts.description,
      url: canonicalUrl,
      inLanguage: pageLang,
      author: { '@type': 'Organization', name: siteBrand },
      publisher: {
        '@type': 'Organization',
        name: siteBrand,
        url: siteOrigin,
      },
    });
  }

  schemas.push(...getRouteStructuredData(logicalPath, lang));

  return {
    lang,
    logicalPath,
    texts,
    canonicalUrl,
    urlEn,
    urlZh,
    ogLocale,
    siteBrand,
    ogImage,
    robotsContent,
    schemas,
  };
}

/**
 * 为 ssr=false 页面在服务端预渲染阶段生成静态 <head> 标签（带 data-seo-ssr="1"，hydrate 后由 SeoHead 接管并去重）。
 * @param {string} pathname
 */
export function renderStaticSeoHeadHtml(pathname) {
  const data = buildSeoHeadData(pathname);
  const title = escapeHtmlText(data.texts.title);
  const titleAttr = escapeHtmlAttr(data.texts.title);
  const descAttr = escapeHtmlAttr(data.texts.description);
  const canonicalAttr = escapeHtmlAttr(data.canonicalUrl);
  const urlEnAttr = escapeHtmlAttr(data.urlEn);
  const urlZhAttr = escapeHtmlAttr(data.urlZh);
  const siteBrandAttr = escapeHtmlAttr(data.siteBrand);
  const ogImageAttr = escapeHtmlAttr(data.ogImage);
  const ogLocaleAttr = escapeHtmlAttr(data.ogLocale);
  const robotsAttr = escapeHtmlAttr(data.robotsContent);

  const lines = [
    `<title data-seo-ssr="1">${title}</title>`,
    `<meta data-seo-ssr="1" name="description" content="${descAttr}" />`,
    `<link data-seo-ssr="1" rel="canonical" href="${canonicalAttr}" />`,
    `<link data-seo-ssr="1" rel="alternate" hreflang="en" href="${urlEnAttr}" />`,
    `<link data-seo-ssr="1" rel="alternate" hreflang="zh-CN" href="${urlZhAttr}" />`,
    `<link data-seo-ssr="1" rel="alternate" hreflang="x-default" href="${urlEnAttr}" />`,
    `<meta data-seo-ssr="1" name="robots" content="${robotsAttr}" />`,
    `<meta data-seo-ssr="1" property="og:type" content="website" />`,
    `<meta data-seo-ssr="1" property="og:site_name" content="${siteBrandAttr}" />`,
    `<meta data-seo-ssr="1" property="og:locale" content="${ogLocaleAttr}" />`,
    `<meta data-seo-ssr="1" property="og:title" content="${titleAttr}" />`,
    `<meta data-seo-ssr="1" property="og:description" content="${descAttr}" />`,
    `<meta data-seo-ssr="1" property="og:url" content="${canonicalAttr}" />`,
    `<meta data-seo-ssr="1" property="og:image" content="${ogImageAttr}" />`,
    `<meta data-seo-ssr="1" name="twitter:card" content="summary" />`,
    `<meta data-seo-ssr="1" name="twitter:title" content="${titleAttr}" />`,
    `<meta data-seo-ssr="1" name="twitter:description" content="${descAttr}" />`,
    `<meta data-seo-ssr="1" name="twitter:image" content="${ogImageAttr}" />`,
    ...data.schemas.map((s) => buildJsonLdTag(JSON.stringify(s), true)),
  ];

  return lines.join('\n    ');
}
