/**
 * 构建完成后写入 build/sitemap.xml（含成对 hreflang）与 build/robots.txt。
 * 自动排除根路径重复 canonical（/）、内部开发页（/framework、/styleguide）及纯文本文件（llm.txt）。
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRERENDER_PATHS } from '../src/lib/site-paths.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const buildDir = join(__dirname, '..', 'build');

const site = (process.env.PUBLIC_SITE_URL || 'https://cloudcreate.ai').replace(/\/$/, '');

const EXCLUDED_SUFFIXES = new Set([
  '/framework',
  '/styleguide',
  '/ai-spec/llm.txt',
]);

const LOW_PRIORITY_SUFFIXES = new Set([
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/simple-snip/privacy',
  '/ai-spec',
  '/ai-spec/llm',
]);

function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSuffix(path) {
  if (path === '/en' || path === '/zh') return '';
  if (path.startsWith('/en/')) return path.slice(3);
  if (path.startsWith('/zh/')) return path.slice(3);
  return path;
}

const lastmod = new Date().toISOString().slice(0, 10);

const sitemapPaths = PRERENDER_PATHS.filter((path) => {
  if (path === '/') return false;
  const suffix = getSuffix(path);
  return !EXCLUDED_SUFFIXES.has(suffix);
});

const urlEntries = sitemapPaths
  .map((path) => {
    const suffix = getSuffix(path);
    const loc = `${site}${path}`;
    const enUrl = `${site}/en${suffix}`;
    const zhUrl = `${site}/zh${suffix}`;
    const priority =
      suffix === '' ? '1.0' : LOW_PRIORITY_SUFFIXES.has(suffix) ? '0.5' : '0.8';
    return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enUrl)}" />
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${escapeXml(zhUrl)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(enUrl)}" />
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
  })
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries}
</urlset>
`;

writeFileSync(join(buildDir, 'sitemap.xml'), sitemap, 'utf8');

const robots = `User-agent: *
Allow: /

Sitemap: ${site}/sitemap.xml
`;

writeFileSync(join(buildDir, 'robots.txt'), robots, 'utf8');

console.log(`Sitemap: ${sitemapPaths.length} URLs → build/sitemap.xml`);
console.log(`robots.txt → build/robots.txt (Sitemap: ${site}/sitemap.xml)`);
