<script>
  /**
   * 全站「关于我们」页面：介绍 CloudCreate.ai 本地工具定位与运营主体（与 about.cloudcreate.ai 对齐）。
   */
  import { page } from '$app/stores';
  import { locale } from '$lib/i18n.js';
  import { localePath } from '$lib/localePath.js';
  import { siteAboutOrigin, siteCompany, siteGithubOrgUrl, siteGithubUrl } from '$lib/siteConfig.js';
  import WorkspacePageShell from '$lib/components/layout/WorkspacePageShell.svelte';

  const isZh = $derived(
    $page.params.locale === 'zh' || ($page.params.locale !== 'en' && $locale === 'zh'),
  );
  const aboutSiteUrl = $derived(`${siteAboutOrigin}/${isZh ? 'zh/about' : 'en/about'}`);

  const pillars = $derived(
    isZh
      ? [
          {
            title: '纯本地处理，隐私优先',
            desc: '图片、PDF、表格、压缩包与代码工具均在你的浏览器本地运行，文件不上传服务器，无需注册、不加水印。',
          },
          {
            title: '源自真实研发与发行工作流',
            desc: '包含 Google Play / App Store 图标生成、多渠道规格表批处理、PDF 拆分提取等高频刚需，直接解决日常上线与运营痛点。',
          },
          {
            title: 'Web + 核心库 + CLI 开放生态',
            desc: '核心能力沉淀在 @cloudcreate/core 与命令行工具中，让同一套处理逻辑同时服务网页端、脚本自动化与 AI Agent。',
          },
        ]
      : [
          {
            title: 'Local-first & privacy by design',
            desc: 'Image, PDF, table, archive, and developer utilities run locally inside your browser — no file uploads, no sign-ups, and no watermarks.',
          },
          {
            title: 'Built from real production workflows',
            desc: 'Tools like Google Play / App Store icon generators, spec-sheet batch exporters, and PDF splitters grew directly out of daily shipping needs.',
          },
          {
            title: 'Open Web, Core Library & CLI stack',
            desc: 'Shared logic powers both the browser UI and our @cloudcreate/core library and CLI, ready for local scripts and automation.',
          },
        ],
  );

  const companyServices = $derived(
    isZh
      ? [
          {
            title: '游戏开发',
            desc: '使用前沿技术与经验丰富的研发团队提供专业游戏开发服务。',
          },
          {
            title: '全球发行',
            desc: '依托覆盖全球主要市场的发行与本地化网络，助力开发团队走向国际市场。',
          },
          {
            title: '多平台分销与增长',
            desc: '提供多平台分销、市场推广与运营支持，放大游戏产品的全球影响力。',
          },
        ]
      : [
          {
            title: 'Game Development',
            desc: 'Professional game development powered by modern technology and experienced production teams.',
          },
          {
            title: 'Global Publishing',
            desc: 'Worldwide publishing and distribution network with local market expertise across key regions.',
          },
          {
            title: 'Multi-Platform Distribution',
            desc: 'Go-to-market marketing, distribution, and operational support to maximize global reach.',
          },
        ],
  );

  const openSourceRepos = $derived(
    isZh
      ? [
          {
            name: 'cloudcreate.ai',
            url: siteGithubUrl,
            tag: 'Svelte',
            desc: '本站全部浏览器创意工具与前端界面源码。',
          },
          {
            name: 'cloudcreate-lib',
            url: `${siteGithubOrgUrl}/cloudcreate-lib`,
            tag: 'JavaScript · MIT',
            desc: '网站与 CLI 共用的核心处理库（@cloudcreate/core），涵盖图片、PDF、表格与压缩包处理。',
          },
          {
            name: 'cloudcreate-cli',
            url: `${siteGithubOrgUrl}/cloudcreate-cli`,
            tag: 'CLI',
            desc: '面向终端与 AI Agent 的命令行工具集，方便在脚本与本地批处理中直接调用。',
          },
          {
            name: 'cloudcreate.ai.skills',
            url: `${siteGithubOrgUrl}/cloudcreate.ai.skills`,
            tag: 'Agent Skills · MIT',
            desc: '面向外部 AI Agent 的使用技能说明，帮助 Agent 正确发现并调用 CloudCreate 工具。',
          },
          {
            name: 'adsense-checklist & geo-checklist',
            url: `${siteGithubOrgUrl}/adsense-checklist`,
            tag: 'TypeScript',
            desc: '面向站长与 Agent 的开源网站检查工具，辅助排查 AdSense 上线准备度与 GEO/SEO 规范。',
          },
        ]
      : [
          {
            name: 'cloudcreate.ai',
            url: siteGithubUrl,
            tag: 'Svelte',
            desc: 'Source code for this human–AI browser creative toolkit website.',
          },
          {
            name: 'cloudcreate-lib',
            url: `${siteGithubOrgUrl}/cloudcreate-lib`,
            tag: 'JavaScript · MIT',
            desc: 'Shared core processing utilities (@cloudcreate/core) powering both the web UI and CLI.',
          },
          {
            name: 'cloudcreate-cli',
            url: `${siteGithubOrgUrl}/cloudcreate-cli`,
            tag: 'CLI',
            desc: 'AI-native command-line toolkit for local automation and batch processing.',
          },
          {
            name: 'cloudcreate.ai.skills',
            url: `${siteGithubOrgUrl}/cloudcreate.ai.skills`,
            tag: 'Agent Skills · MIT',
            desc: 'Reusable skills that teach AI agents how to invoke CloudCreate.ai tools.',
          },
          {
            name: 'adsense-checklist & geo-checklist',
            url: `${siteGithubOrgUrl}/adsense-checklist`,
            tag: 'TypeScript',
            desc: 'Open-source CLI checklists for auditing website AdSense readiness and GEO/SEO health.',
          },
        ],
  );
</script>

<WorkspacePageShell layout="content">
  <article class="info-page">
    <header class="info-hero">
      <p class="info-eyebrow">{isZh ? '关于 CloudCreate.ai' : 'About CloudCreate.ai'}</p>
      <h1 class="info-title">
        {isZh
          ? '免费、纯本地运行的浏览器创意工具箱'
          : 'Free, privacy-first browser tools built for everyday creators and developers'}
      </h1>
      <p class="info-lead">
        {isZh
          ? 'CloudCreate.ai 是由云上创意（厦门）科技有限公司打造的公开创意工具与想法实验室，聚焦图片处理、PDF 工具、表格转换、压缩包解压与前端小工具，打开浏览器即可使用，数据始终留在你的设备上。'
          : 'CloudCreate.ai is the public browser-based toolkit and idea lab created by Xiamen Cloud Creativity Technology Co., Ltd. It brings together fast, zero-upload utilities for images, PDFs, tables, archives, CSS, and Markdown.'}
      </p>
    </header>

    <section class="info-section" aria-labelledby="about-principles">
      <h2 id="about-principles" class="info-h2">
        {isZh ? '我们的设计原则' : 'How we build CloudCreate.ai'}
      </h2>
      <div class="info-grid">
        {#each pillars as item}
          <div class="card preset-outlined-surface-200-800 info-card">
            <h3 class="info-card-title">{item.title}</h3>
            <p class="info-card-desc">{item.desc}</p>
          </div>
        {/each}
      </div>
    </section>

    <section class="info-section" aria-labelledby="about-company">
      <div class="card preset-outlined-surface-200-800 info-company-card">
        <div class="info-company-head">
          <div>
            <h2 id="about-company" class="info-h2 m-0">
              {isZh ? '背后的团队与公司' : 'The company behind CloudCreate.ai'}
            </h2>
            <p class="info-company-name">
              {isZh ? siteCompany.nameZh : siteCompany.nameEn}
            </p>
          </div>
          <a
            href={aboutSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-sm preset-outlined-surface-200-800"
          >
            {isZh ? '访问公司官网 (about.cloudcreate.ai)' : 'Visit about.cloudcreate.ai'}
          </a>
        </div>

        <p class="info-body">
          {isZh
            ? '我们是一家专注于全球游戏发行、分销与研发服务的科技公司，致力于帮助全球游戏开发者进入国际市场并实现商业成功。CloudCreate.ai 上的诸多在线工具，正是源于团队在游戏素材制作、商店上架与日常工程协作中沉淀出来的实用效率工具。'
            : 'We are a global game publishing and distribution company dedicated to helping game developers reach international markets and achieve commercial success. Many tools on CloudCreate.ai started as internal helpers for asset pipelines, app-store preparation, and engineering workflows — now shared openly for everyone.'}
        </p>

        <div class="info-subgrid">
          {#each companyServices as svc}
            <div class="info-subcard">
              <h3 class="info-card-title">{svc.title}</h3>
              <p class="info-card-desc">{svc.desc}</p>
            </div>
          {/each}
        </div>
      </div>
    </section>

    <section class="info-section" aria-labelledby="about-opensource">
      <div class="card preset-outlined-surface-200-800 info-company-card">
        <div class="info-company-head">
          <div>
            <h2 id="about-opensource" class="info-h2 m-0">
              {isZh ? '开源社区与 GitHub 组织' : 'Open Source on GitHub'}
            </h2>
            <p class="info-company-name">
              github.com/cloudcreate-ai · {isZh ? '与 AI 协同创作（Cowork with AI in creative work）' : 'Cowork with AI in creative work.'}
            </p>
          </div>
          <a
            href={siteGithubOrgUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-sm preset-outlined-surface-200-800"
          >
            {isZh ? '访问 GitHub 组织' : 'Visit @cloudcreate-ai'}
          </a>
        </div>

        <p class="info-body">
          {isZh
            ? '我们在 GitHub 组织 @cloudcreate-ai 下持续开源网页工具、核心处理库、命令行工具、AI Agent Skills 以及站长 SEO/AdSense 诊断脚本，欢迎查阅源码、提交 Issue 或参与贡献。'
            : 'Under the @cloudcreate-ai GitHub organization, we open-source our web toolkit, shared processing core, CLI, AI agent skills, and website SEO/AdSense audit utilities. Explore the repositories, file issues, or contribute.'}
        </p>

        <div class="info-repo-grid">
          {#each openSourceRepos as repo}
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              class="info-repo-item"
            >
              <div class="info-repo-head">
                <span class="info-repo-name">{repo.name}</span>
                <span class="info-repo-tag">{repo.tag}</span>
              </div>
              <p class="info-card-desc">{repo.desc}</p>
            </a>
          {/each}
        </div>
      </div>
    </section>

    <section class="info-section" aria-labelledby="about-links">
      <h2 id="about-links" class="info-h2">
        {isZh ? '延伸入口' : 'Explore more'}
      </h2>
      <div class="info-links">
        <a class="btn preset-filled-primary-500" href={localePath($page.url.pathname, '/tools')}>
          {isZh ? '浏览全部在线工具' : 'Browse all tools'}
        </a>
        <a class="btn preset-outlined-surface-200-800" href={localePath($page.url.pathname, '/contact')}>
          {isZh ? '联系我们' : 'Contact us'}
        </a>
        <a class="btn preset-outlined-surface-200-800" href={localePath($page.url.pathname, '/intro/cli')}>
          {isZh ? 'CLI 命令行工具' : 'CLI Tool'}
        </a>
        <a class="btn preset-outlined-surface-200-800" href={localePath($page.url.pathname, '/intro/core-lib')}>
          @cloudcreate/core
        </a>
        <a
          class="btn preset-outlined-surface-200-800"
          href={siteGithubOrgUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub (@cloudcreate-ai)
        </a>
      </div>
    </section>
  </article>
</WorkspacePageShell>

<style>
  .info-page {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding-bottom: 1.5rem;
  }
  .info-hero {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }
  .info-eyebrow {
    margin: 0;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ccw-accent);
  }
  .info-title {
    margin: 0;
    font-size: 1.45rem;
    font-weight: 700;
    line-height: 1.3;
    color: var(--ccw-text-primary);
  }
  .info-lead {
    margin: 0.2rem 0 0;
    font-size: 0.9rem;
    line-height: 1.65;
    color: var(--ccw-text-secondary);
  }
  .info-section {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .info-h2 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: var(--ccw-text-primary);
  }
  .info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 0.85rem;
  }
  .info-card {
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  .info-card-title {
    margin: 0;
    font-size: 0.86rem;
    font-weight: 600;
    color: var(--ccw-text-primary);
  }
  .info-card-desc {
    margin: 0;
    font-size: 0.8rem;
    line-height: 1.55;
    color: var(--ccw-text-muted);
  }
  .info-company-card {
    padding: 1.15rem;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }
  .info-company-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .info-company-name {
    margin: 0.25rem 0 0;
    font-size: 0.82rem;
    color: var(--ccw-text-muted);
  }
  .info-body {
    margin: 0;
    font-size: 0.84rem;
    line-height: 1.65;
    color: var(--ccw-text-secondary);
  }
  .info-subgrid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.75rem;
    padding-top: 0.65rem;
    border-top: 1px solid var(--ccw-border-soft);
  }
  .info-subcard {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }
  .info-repo-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 0.65rem;
    padding-top: 0.65rem;
    border-top: 1px solid var(--ccw-border-soft);
  }
  .info-repo-item {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: 0.7rem 0.8rem;
    border-radius: var(--ccw-radius-button);
    border: 1px solid var(--ccw-border-soft);
    background: rgba(255, 255, 255, 0.02);
    text-decoration: none;
    transition: border-color 150ms ease, background-color 150ms ease;
  }
  .info-repo-item:hover {
    border-color: var(--ccw-border-contrast);
    background: rgba(255, 255, 255, 0.045);
  }
  .info-repo-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .info-repo-name {
    font-size: 0.83rem;
    font-weight: 600;
    color: var(--ccw-accent);
    word-break: break-word;
  }
  .info-repo-tag {
    font-size: 0.7rem;
    color: var(--ccw-text-muted);
    white-space: nowrap;
  }
  .info-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
  }
</style>
