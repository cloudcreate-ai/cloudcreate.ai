<script>
  /**
   * 工具页底部可折叠指南区块：使用步骤（HowTo）+ 参数说明 + 常见问题（FAQ）。
   * 默认折叠并沉底展示，不干扰主操作区；HTML 完整保留在 DOM 中，与 JSON-LD 单一数据源同步。
   */
  import { page } from '$app/stores';
  import { locale } from '$lib/i18n.js';
  import { getLogicalPath } from '$lib/localePath.js';
  import { getRouteFaqs, getRouteHowTo, getRouteParamGuides } from '$lib/seoStructuredData.js';

  const lang = $derived(
    $page.params.locale === 'zh' || ($page.params.locale !== 'en' && $locale === 'zh')
      ? 'zh'
      : 'en',
  );
  const logicalPath = $derived(getLogicalPath($page.url.pathname));
  const howTo = $derived(getRouteHowTo(logicalPath, lang));
  const paramGuides = $derived(getRouteParamGuides(logicalPath, lang));
  const faqs = $derived(getRouteFaqs(logicalPath, lang));
  const hasContent = $derived(Boolean(howTo?.steps?.length || paramGuides.length || faqs.length));

  const summaryMeta = $derived.by(() => {
    const parts = [];
    if (howTo?.steps?.length) {
      parts.push(lang === 'zh' ? `${howTo.steps.length} 步指南` : `${howTo.steps.length} steps`);
    }
    if (paramGuides.length) {
      parts.push(lang === 'zh' ? `${paramGuides.length} 项参数说明` : `${paramGuides.length} options`);
    }
    if (faqs.length) {
      parts.push(lang === 'zh' ? `${faqs.length} 条 FAQ` : `${faqs.length} FAQs`);
    }
    return parts.join(' · ');
  });
</script>

{#if hasContent}
  <section class="tool-guide" aria-label={lang === 'zh' ? '使用说明与常见问题' : 'Guide and FAQ'}>
    <details class="tool-guide-accordion card preset-outlined-surface-200-800">
      <summary class="tool-guide-summary">
        <span class="tool-guide-summary-left">
          <span class="tool-guide-chevron" aria-hidden="true">▸</span>
          <span class="tool-guide-summary-title">
            {lang === 'zh' ? '使用指南、参数说明与常见问题' : 'Guide, Options & FAQ'}
          </span>
        </span>
        {#if summaryMeta}
          <span class="tool-guide-summary-meta">{summaryMeta}</span>
        {/if}
      </summary>

      <div class="tool-guide-body">
        {#if howTo?.steps?.length || paramGuides.length}
          <div class="tool-guide-grid" class:tool-guide-grid--single={!howTo?.steps?.length || !paramGuides.length}>
            {#if howTo?.steps?.length}
              <div class="tool-guide-block">
                <h2 class="tool-guide-heading">{howTo.name}</h2>
                <ol class="tool-howto-list">
                  {#each howTo.steps as step, index}
                    <li class="tool-howto-item">
                      <span class="tool-howto-num">{index + 1}</span>
                      <span>{step}</span>
                    </li>
                  {/each}
                </ol>
              </div>
            {/if}

            {#if paramGuides.length}
              <div class="tool-guide-block">
                <h2 class="tool-guide-heading">{lang === 'zh' ? '参数与模式说明' : 'Options & Parameters'}</h2>
                <dl class="tool-param-list">
                  {#each paramGuides as param (param.label)}
                    <div class="tool-param-item">
                      <dt class="tool-param-term">{param.label}</dt>
                      <dd class="tool-param-desc">{param.desc}</dd>
                    </div>
                  {/each}
                </dl>
              </div>
            {/if}
          </div>
        {/if}

        {#if faqs.length}
          <div class="tool-faq">
            <h2 class="tool-guide-heading">{lang === 'zh' ? '常见问题' : 'Frequently Asked Questions'}</h2>
            <div class="tool-faq-list">
              {#each faqs as item (item.question)}
                <div class="tool-faq-item">
                  <p class="tool-faq-q">{item.question}</p>
                  <p class="tool-faq-a">{item.answer}</p>
                </div>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    </details>
  </section>
{/if}

<style>
  .tool-guide {
    margin-top: auto;
    padding-top: 1.5rem;
    width: 100%;
  }
  .tool-guide-accordion {
    overflow: hidden;
  }
  .tool-guide-summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.7rem 1rem;
    cursor: pointer;
    list-style: none;
    user-select: none;
    transition: background-color 150ms ease;
  }
  .tool-guide-summary::-webkit-details-marker {
    display: none;
  }
  .tool-guide-summary:hover {
    background: rgba(255, 255, 255, 0.03);
  }
  .tool-guide-summary-left {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  }
  .tool-guide-chevron {
    display: inline-block;
    font-size: 0.78rem;
    color: var(--ccw-text-muted);
    transition: transform 150ms ease;
  }
  .tool-guide-accordion[open] .tool-guide-chevron {
    transform: rotate(90deg);
  }
  .tool-guide-summary-title {
    font-size: 0.84rem;
    font-weight: 500;
    color: var(--ccw-text-secondary);
  }
  .tool-guide-accordion[open] .tool-guide-summary-title {
    color: var(--ccw-text-primary);
  }
  .tool-guide-summary-meta {
    font-size: 0.74rem;
    color: var(--ccw-text-muted);
    white-space: nowrap;
  }
  .tool-guide-body {
    padding: 1rem;
    border-top: 1px solid var(--ccw-border-soft);
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
  }
  .tool-guide-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }
  .tool-guide-grid--single {
    grid-template-columns: minmax(0, 1fr);
  }
  @media (max-width: 820px) {
    .tool-guide-grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .tool-guide-summary-meta {
      display: none;
    }
  }
  .tool-guide-heading {
    margin: 0 0 0.65rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--ccw-text-primary);
  }
  .tool-howto-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }
  .tool-howto-item {
    display: flex;
    align-items: flex-start;
    gap: 0.55rem;
    font-size: 0.8rem;
    line-height: 1.55;
    color: var(--ccw-text-secondary);
  }
  .tool-howto-num {
    flex-shrink: 0;
    width: 1.3rem;
    height: 1.3rem;
    border-radius: 999px;
    background: rgba(10, 132, 255, 0.16);
    color: var(--ccw-accent);
    font-size: 0.7rem;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-top: 0.08rem;
  }
  .tool-param-list {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }
  .tool-param-item {
    display: flex;
    flex-direction: column;
    gap: 0.12rem;
  }
  .tool-param-term {
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--ccw-text-primary);
  }
  .tool-param-desc {
    margin: 0;
    font-size: 0.78rem;
    line-height: 1.5;
    color: var(--ccw-text-muted);
  }
  .tool-faq {
    border-top: 1px solid var(--ccw-border-soft);
    padding-top: 0.9rem;
  }
  .tool-faq-list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 0.85rem 1.25rem;
  }
  .tool-faq-item {
    min-width: 0;
  }
  .tool-faq-q {
    margin: 0;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--ccw-text-primary);
    line-height: 1.45;
  }
  .tool-faq-a {
    margin: 0.25rem 0 0;
    font-size: 0.78rem;
    line-height: 1.5;
    color: var(--ccw-text-muted);
  }
</style>
