<script>
  /**
   * 全站 head：title、description、canonical、Open Graph、Twitter Card、JSON-LD
   * 与 hooks.server.js 共用 seoHeadBuilder.js，保证 SSR、预渲染与客户端导航完全一致。
   */
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { buildJsonLdTag, buildSeoHeadData } from '$lib/seoHeadBuilder.js';

  const headData = $derived(buildSeoHeadData($page.url.pathname, $page.params.locale));
  const schemaTags = $derived(headData.schemas.map((s) => buildJsonLdTag(JSON.stringify(s))));

  // 清理 ssr=false 页面在预渲染阶段由 hooks.server.js 静态注入的副本，避免客户端重复标签
  onMount(() => {
    for (const el of document.head.querySelectorAll('[data-seo-ssr="1"]')) {
      el.remove();
    }
  });
</script>

<svelte:head>
  <title>{headData.texts.title}</title>
  <meta name="description" content={headData.texts.description} />
  <link rel="canonical" href={headData.canonicalUrl} />
  <link rel="alternate" hreflang="en" href={headData.urlEn} />
  <link rel="alternate" hreflang="zh-CN" href={headData.urlZh} />
  <link rel="alternate" hreflang="x-default" href={headData.urlEn} />
  <meta
    name="robots"
    content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"
  />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={headData.siteBrand} />
  <meta property="og:locale" content={headData.ogLocale} />
  <meta property="og:title" content={headData.texts.title} />
  <meta property="og:description" content={headData.texts.description} />
  <meta property="og:url" content={headData.canonicalUrl} />
  <meta property="og:image" content={headData.ogImage} />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content={headData.texts.title} />
  <meta name="twitter:description" content={headData.texts.description} />
  <meta name="twitter:image" content={headData.ogImage} />
  {#each schemaTags as schemaTag}
    {@html schemaTag}
  {/each}
</svelte:head>
