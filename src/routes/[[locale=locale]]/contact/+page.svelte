<script>
  /**
   * 全站「联系我们」页面：提供工具反馈、商务/游戏发行合作邮箱（含一键复制）、GitHub Issues 与公司办公地址。
   */
  import { page } from '$app/stores';
  import { locale } from '$lib/i18n.js';
  import { localePath } from '$lib/localePath.js';
  import {
    siteAboutOrigin,
    siteCompany,
    siteContactEmail,
    siteGithubUrl,
    siteServiceEmail,
  } from '$lib/siteConfig.js';
  import WorkspacePageShell from '$lib/components/layout/WorkspacePageShell.svelte';

  const isZh = $derived(
    $page.params.locale === 'zh' || ($page.params.locale !== 'en' && $locale === 'zh'),
  );
  const aboutContactUrl = $derived(`${siteAboutOrigin}/${isZh ? 'zh/contact' : 'en/contact'}`);
  const githubIssuesUrl = `${siteGithubUrl}/issues`;

  let copiedKey = $state('');

  /** @param {string} value @param {string} key */
  async function copyEmail(value, key) {
    try {
      await navigator.clipboard?.writeText(value);
      copiedKey = key;
      setTimeout(() => {
        if (copiedKey === key) copiedKey = '';
      }, 2000);
    } catch {
      /* ignore clipboard errors */
    }
  }
</script>

<WorkspacePageShell layout="content">
  <article class="contact-page">
    <header class="contact-hero">
      <p class="contact-eyebrow">{isZh ? '联系我们' : 'Contact Us'}</p>
      <h1 class="contact-title">
        {isZh ? '问题反馈、功能建议与商务合作' : 'Feedback, support & business inquiries'}
      </h1>
      <p class="contact-lead">
        {isZh
          ? '无论是使用 CloudCreate.ai 在线工具遇到问题、希望新增某类实用工具，还是咨询全球游戏发行与商务合作，都欢迎通过以下方式联系我们。'
          : 'Whether you want to report a bug, suggest a new browser tool, ask a privacy question, or discuss game publishing and partnerships, reach us through the channels below.'}
      </p>
    </header>

    <section class="contact-grid" aria-label={isZh ? '联系方式' : 'Contact channels'}>
      <div class="card preset-outlined-surface-200-800 contact-card">
        <span class="contact-tag">{isZh ? '在线工具与隐私咨询' : 'Tools & General Support'}</span>
        <h2 class="contact-card-title">{siteContactEmail}</h2>
        <p class="contact-card-desc">
          {isZh
            ? '适用于工具使用问题、隐私政策咨询、站点建议或版权反馈。'
            : 'Best for CloudCreate.ai tool feedback, privacy inquiries, site suggestions, or general questions.'}
        </p>
        <div class="contact-actions">
          <a href={'mailto:' + siteContactEmail} class="btn btn-sm preset-filled-primary-500">
            {isZh ? '发送邮件' : 'Send email'}
          </a>
          <button
            type="button"
            class="btn btn-sm preset-outlined-surface-200-800"
            onclick={() => copyEmail(siteContactEmail, 'contact')}
          >
            {copiedKey === 'contact' ? (isZh ? '已复制' : 'Copied') : (isZh ? '复制邮箱' : 'Copy email')}
          </button>
        </div>
      </div>

      <div class="card preset-outlined-surface-200-800 contact-card">
        <span class="contact-tag">{isZh ? '商务与游戏发行合作' : 'Publishing & Business'}</span>
        <h2 class="contact-card-title">{siteServiceEmail}</h2>
        <p class="contact-card-desc">
          {isZh
            ? '适用于全球游戏发行、分销服务及企业合作咨询（与 about.cloudcreate.ai 官方联系邮箱一致）。'
            : 'For global game publishing, distribution partnerships, and corporate inquiries (same official contact as about.cloudcreate.ai).'}
        </p>
        <div class="contact-actions">
          <a href={'mailto:' + siteServiceEmail} class="btn btn-sm preset-filled-primary-500">
            {isZh ? '联系商务' : 'Email service team'}
          </a>
          <button
            type="button"
            class="btn btn-sm preset-outlined-surface-200-800"
            onclick={() => copyEmail(siteServiceEmail, 'service')}
          >
            {copiedKey === 'service' ? (isZh ? '已复制' : 'Copied') : (isZh ? '复制邮箱' : 'Copy email')}
          </button>
        </div>
      </div>

      <div class="card preset-outlined-surface-200-800 contact-card">
        <span class="contact-tag">{isZh ? '开源与缺陷反馈' : 'Open Source & Bugs'}</span>
        <h2 class="contact-card-title">GitHub Issues</h2>
        <p class="contact-card-desc">
          {isZh
            ? '如果你发现某个工具解析异常、样式错位，或希望提议新功能，欢迎直接在仓库提交 Issue，方便跟踪修复进度。'
            : 'Found a bug, edge-case file failure, or want to request a new tool? Open a GitHub Issue so progress stays transparent.'}
        </p>
        <div class="contact-actions">
          <a
            href={githubIssuesUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-sm preset-outlined-surface-200-800"
          >
            {isZh ? '提交 Issue' : 'Open GitHub Issues'}
          </a>
        </div>
      </div>
    </section>

    <section class="card preset-outlined-surface-200-800 contact-office" aria-labelledby="contact-office-title">
      <div class="contact-office-head">
        <div>
          <h2 id="contact-office-title" class="contact-section-h2">
            {isZh ? '运营主体与办公地址' : 'Company & Office Location'}
          </h2>
          <p class="contact-company-name">
            {isZh ? siteCompany.nameZh : siteCompany.nameEn}
          </p>
        </div>
        <a
          href={aboutContactUrl}
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-sm preset-outlined-surface-200-800"
        >
          {isZh ? '查看 about.cloudcreate.ai 联系页' : 'View about.cloudcreate.ai'}
        </a>
      </div>
      <p class="contact-address">
        {isZh ? siteCompany.addressZh : siteCompany.addressEn}
      </p>
      <p class="contact-note">
        {isZh
          ? '提示：反馈工具问题时，建议附上浏览器版本、操作步骤及文件类型/大致体积，请勿在邮件中附带机密或敏感个人文件（本站工具全部在本地浏览器运行，不保存用户文件）。'
          : 'Tip: When reporting a tool issue, please include your browser version, steps to reproduce, and file format/size — please do not email sensitive private files, as our browser tools never store or upload your files.'}
      </p>
    </section>

    <nav class="contact-footer-links" aria-label={isZh ? '相关页面' : 'Related pages'}>
      <a class="btn btn-sm preset-outlined-surface-200-800" href={localePath($page.url.pathname, '/about')}>
        {isZh ? '关于我们' : 'About CloudCreate.ai'}
      </a>
      <a class="btn btn-sm preset-outlined-surface-200-800" href={localePath($page.url.pathname, '/privacy')}>
        {isZh ? '隐私政策' : 'Privacy Policy'}
      </a>
      <a class="btn btn-sm preset-outlined-surface-200-800" href={localePath($page.url.pathname, '/terms')}>
        {isZh ? '服务条款' : 'Terms of Service'}
      </a>
    </nav>
  </article>
</WorkspacePageShell>

<style>
  .contact-page {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1.35rem;
    padding-bottom: 1.5rem;
  }
  .contact-hero {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  .contact-eyebrow {
    margin: 0;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ccw-accent);
  }
  .contact-title {
    margin: 0;
    font-size: 1.45rem;
    font-weight: 700;
    line-height: 1.3;
    color: var(--ccw-text-primary);
  }
  .contact-lead {
    margin: 0.15rem 0 0;
    font-size: 0.9rem;
    line-height: 1.65;
    color: var(--ccw-text-secondary);
  }
  .contact-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 0.85rem;
  }
  .contact-card {
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }
  .contact-tag {
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--ccw-accent);
  }
  .contact-card-title {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--ccw-text-primary);
    word-break: break-all;
  }
  .contact-card-desc {
    margin: 0;
    font-size: 0.8rem;
    line-height: 1.55;
    color: var(--ccw-text-muted);
    flex: 1;
  }
  .contact-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    padding-top: 0.35rem;
  }
  .contact-office {
    padding: 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }
  .contact-office-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .contact-section-h2 {
    margin: 0;
    font-size: 0.98rem;
    font-weight: 600;
    color: var(--ccw-text-primary);
  }
  .contact-company-name {
    margin: 0.25rem 0 0;
    font-size: 0.84rem;
    font-weight: 500;
    color: var(--ccw-text-secondary);
  }
  .contact-address {
    margin: 0;
    font-size: 0.84rem;
    line-height: 1.55;
    color: var(--ccw-text-primary);
  }
  .contact-note {
    margin: 0;
    padding-top: 0.65rem;
    border-top: 1px solid var(--ccw-border-soft);
    font-size: 0.78rem;
    line-height: 1.55;
    color: var(--ccw-text-muted);
  }
  .contact-footer-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
</style>
