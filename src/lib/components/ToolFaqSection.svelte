<script>
  import { page } from '$app/stores';
  import { locale } from '$lib/i18n.js';
  import { getLogicalPath } from '$lib/localePath.js';
  import { getRouteFaqs } from '$lib/seoStructuredData.js';

  const lang = $derived(
    $page.params.locale === 'zh' || ($page.params.locale !== 'en' && $locale === 'zh')
      ? 'zh'
      : 'en',
  );
  const logicalPath = $derived(getLogicalPath($page.url.pathname));
  const faqs = $derived(getRouteFaqs(logicalPath, lang));
</script>

{#if faqs.length}
  <section class="tool-faq card preset-outlined-surface-200-800 p-4 mt-6" aria-label={lang === 'zh' ? '常见问题' : 'Frequently Asked Questions'}>
    <h2 class="tool-faq-title">{lang === 'zh' ? '常见问题' : 'Frequently Asked Questions'}</h2>
    <div class="tool-faq-list">
      {#each faqs as item (item.question)}
        <details class="tool-faq-item" open>
          <summary class="tool-faq-q">{item.question}</summary>
          <p class="tool-faq-a">{item.answer}</p>
        </details>
      {/each}
    </div>
  </section>
{/if}

<style>
  .tool-faq-title {
    margin: 0 0 0.75rem;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--ccw-text-primary);
  }
  .tool-faq-list {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }
  .tool-faq-item {
    border-top: 1px solid var(--ccw-border-soft);
    padding-top: 0.65rem;
  }
  .tool-faq-item:first-child {
    border-top: none;
    padding-top: 0;
  }
  .tool-faq-q {
    cursor: pointer;
    font-size: 0.84rem;
    font-weight: 500;
    color: var(--ccw-text-primary);
    line-height: 1.45;
  }
  .tool-faq-a {
    margin: 0.35rem 0 0;
    font-size: 0.8rem;
    line-height: 1.55;
    color: var(--ccw-text-muted);
  }
</style>
