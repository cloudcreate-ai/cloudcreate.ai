import { renderStaticSeoHeadHtml } from '$lib/seoHeadBuilder.js';

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
  const path = event.url.pathname;
  const langAttr = path.startsWith('/zh') ? 'zh-CN' : 'en';

  const response = await resolve(event, {
    transformPageChunk: ({ html }) => {
      let out = html.replaceAll('%lang%', langAttr);
      // ssr=false 的工具页预渲染时不会执行 SeoHead.svelte，此处注入首字节静态 SEO head
      if (out.includes('</head>') && !out.includes('<title')) {
        const seoTags = renderStaticSeoHeadHtml(path);
        out = out.replace('</head>', `    ${seoTags}\n  </head>`);
      }
      return out;
    },
  });
  return response;
}
