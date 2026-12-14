<script>
  /**
   * 全平台 App 图标生成器（iOS AppIcon.appiconset + Google Play 512×512 + Android mipmap/Adaptive + Web/PWA）
   */
  import { onDestroy } from 'svelte';
  import { page } from '$app/stores';
  import { get } from 'svelte/store';
  import { t, locale } from '$lib/i18n.js';
  import { localePath } from '$lib/localePath.js';
  import { filterImageFiles, downloadBlob } from '$lib/batchHelpers.js';
  import { getImageDimensions, formatFileSize } from '$lib/imageProcessor.js';
  import {
    generateAllPlatformAppIconZip,
    generateAndroidAdaptivePreview,
    generateFramedAppStoreIcon,
    generateFramedPlayStoreIcon,
  } from '$lib/storeIconEngine.js';
  import { PLAY_ICON_TOO_LARGE } from '$lib/playStoreIcon.js';
  import { registerAgentPrompt } from '$lib/stores/agentPromptStore.js';
  import ToolPageHeader from '$lib/components/ToolPageHeader.svelte';
  import FileDropZone from '$lib/components/FileDropZone.svelte';
  import IconFramingControls from '$lib/components/image/IconFramingControls.svelte';
  import ToolFaqSection from '$lib/components/ToolFaqSection.svelte';

  let sourceFile = $state(null);
  let sourcePreviewUrl = $state(null);
  let sourceWidth = $state(null);
  let sourceHeight = $state(null);

  let fitMode = $state(/** @type {'cover'|'contain'} */ ('cover'));
  let bgColor = $state('#ffffff');
  let paddingPercent = $state(0);

  let includeIos = $state(true);
  let includeIosLegacy = $state(true);
  let includePlayStore = $state(true);
  let includeAndroidMipmap = $state(true);
  let includeAndroidAdaptive = $state(true);
  let includeWeb = $state(true);

  let iosPreview = $state(null);
  let playPreview = $state(null);
  let adaptivePreview = $state(null);
  let showSafeZone = $state(true);
  let renderingPreview = $state(false);
  let exportingZip = $state(false);
  let lastExportCount = $state(0);
  let error = $state('');
  let previewToken = 0;
  let regenTimer = null;

  const isZh = $derived(
    $page.params.locale === 'zh' || ($page.params.locale !== 'en' && $locale === 'zh'),
  );
  const isUpscaled = $derived(
    sourceWidth != null && sourceHeight != null && (sourceWidth < 1024 || sourceHeight < 1024),
  );
  const hasAnyTarget = $derived(includeIos || includePlayStore || includeAndroidMipmap || includeWeb);

  const estimatedFileCount = $derived.by(() => {
    let n = 0;
    if (includeIos) n += includeIosLegacy ? 19 : 2;
    if (includePlayStore) n += 1;
    if (includeAndroidMipmap) n += includeAndroidAdaptive ? 12 : 5;
    if (includeWeb) n += 5;
    return n;
  });

  $effect(() => {
    void sourceFile;
    void fitMode;
    void bgColor;
    void paddingPercent;
    return registerAgentPrompt({
      templateKey: 'agentPrompt.imageAppIcon',
      getParams: () => ({
        currentUrl: get(page).url.href,
        optionsSummary: `fit=${fitMode}, bg=${bgColor}, pad=${paddingPercent}%, targets=${estimatedFileCount} files`,
        fileCount: sourceFile ? '1' : '0',
      }),
    });
  });

  async function handleFiles(files) {
    const filtered = filterImageFiles(files);
    if (filtered.length === 0) return;
    revokePreviews();
    sourcePreviewUrl && URL.revokeObjectURL(sourcePreviewUrl);
    sourceFile = filtered[0];
    sourcePreviewUrl = URL.createObjectURL(sourceFile);
    sourceWidth = null;
    sourceHeight = null;
    lastExportCount = 0;
    error = '';
    try {
      const dim = await getImageDimensions(sourceFile);
      sourceWidth = dim.width;
      sourceHeight = dim.height;
    } catch (_) {}
    await renderPreviews();
  }

  function schedulePreview() {
    if (!sourceFile) return;
    clearTimeout(regenTimer);
    regenTimer = setTimeout(() => {
      void renderPreviews();
    }, 120);
  }

  function revokePreviews() {
    iosPreview?.previewUrl && URL.revokeObjectURL(iosPreview.previewUrl);
    playPreview?.previewUrl && URL.revokeObjectURL(playPreview.previewUrl);
    adaptivePreview?.previewUrl && URL.revokeObjectURL(adaptivePreview.previewUrl);
    iosPreview = null;
    playPreview = null;
    adaptivePreview = null;
  }

  async function renderPreviews() {
    if (!sourceFile) return;
    const token = ++previewToken;
    renderingPreview = true;
    error = '';
    try {
      const [iosRes, playRes, adaptiveRes] = await Promise.all([
        generateFramedAppStoreIcon(sourceFile, { fitMode, bgColor, paddingPercent }),
        generateFramedPlayStoreIcon(sourceFile, { fitMode, bgColor, paddingPercent }),
        generateAndroidAdaptivePreview(sourceFile, { fitMode, bgColor, paddingPercent }),
      ]);
      if (token !== previewToken) return;
      revokePreviews();
      iosPreview = { ...iosRes, previewUrl: URL.createObjectURL(iosRes.blob) };
      playPreview = { ...playRes, previewUrl: URL.createObjectURL(playRes.blob) };
      adaptivePreview = { ...adaptiveRes, previewUrl: URL.createObjectURL(adaptiveRes.blob) };
    } catch (e) {
      if (token !== previewToken) return;
      error = e?.code === PLAY_ICON_TOO_LARGE ? t('playstore.errTooLarge') : e?.message || 'Generate failed';
    } finally {
      if (token === previewToken) renderingPreview = false;
    }
  }

  async function downloadAllZip() {
    if (!sourceFile || !hasAnyTarget || exportingZip) return;
    exportingZip = true;
    error = '';
    try {
      const pack = await generateAllPlatformAppIconZip(sourceFile, {
        fitMode,
        bgColor,
        paddingPercent,
        includeIos,
        includeIosLegacy,
        includePlayStore,
        includeAndroidMipmap,
        includeAndroidAdaptive,
        includeWeb,
      });
      lastExportCount = pack.fileCount;
      downloadBlob(pack.blob, pack.name);
    } catch (e) {
      error = e?.code === PLAY_ICON_TOO_LARGE ? t('playstore.errTooLarge') : e?.message || 'Export failed';
    } finally {
      exportingZip = false;
    }
  }

  function clear() {
    clearTimeout(regenTimer);
    previewToken += 1;
    revokePreviews();
    sourcePreviewUrl && URL.revokeObjectURL(sourcePreviewUrl);
    sourceFile = null;
    sourcePreviewUrl = null;
    sourceWidth = null;
    sourceHeight = null;
    lastExportCount = 0;
    error = '';
    renderingPreview = false;
  }

  onDestroy(() => {
    clearTimeout(regenTimer);
    previewToken += 1;
    revokePreviews();
    sourcePreviewUrl && URL.revokeObjectURL(sourcePreviewUrl);
  });
</script>

<div class="workspace-layout-operation">
  <ToolPageHeader titleKey="appIcon.title" descKey="appIcon.desc" />

  <section class="workspace-content-block">
    <p class="text-xs text-surface-500-500 m-0 mb-3">
      {isZh
        ? '一次上传 1024×1024+ 源图，纯前端一键打包 Xcode AppIcon.appiconset、Google Play 512×512、Android mipmap/Adaptive 与 Web/PWA 图标。'
        : 'Upload one 1024×1024+ master image to export Xcode AppIcon.appiconset, Google Play 512×512, Android mipmap/Adaptive icons, and Web/PWA icons locally.'}
      <span class="mx-2 opacity-40">·</span>
      <a class="text-primary-500" href={localePath($page.url.pathname, '/image/store-graphics')}>
        {isZh ? '商店置顶大图与截图工具 →' : 'Store Feature Graphic & Screenshots →'}
      </a>
    </p>
    <FileDropZone
      multiple={false}
      onFilesAdd={handleFiles}
      selectedName={sourceFile?.name ?? ''}
      onClear={clear}
      showClear={!!sourceFile}
      idPrefix="app-icon"
    />
    {#if sourcePreviewUrl}
      <div class="mt-3 flex flex-wrap items-center gap-3">
        <img src={sourcePreviewUrl} alt="" class="w-14 h-14 object-cover rounded border border-surface-200-800" />
        <div class="flex flex-col gap-0.5 text-xs text-surface-600-400">
          <span class="text-sm font-medium text-surface-900-100">{sourceFile?.name}</span>
          <span>
            {#if sourceWidth && sourceHeight}{sourceWidth}×{sourceHeight}px · {/if}{formatFileSize(sourceFile?.size || 0)}
          </span>
        </div>
        {#if renderingPreview}
          <span class="text-xs text-primary-500 ml-auto">{t('common.processing')}</span>
        {/if}
      </div>
    {/if}
    {#if isUpscaled}
      <p class="text-xs text-warning-500 mt-2 mb-0">
        {isZh
          ? `提示：原图尺寸（${sourceWidth}×${sourceHeight}）小于 1024×1024，生成 iOS 1024×1024 时会放大，建议使用 ≥1024×1024 源图。`
          : `Note: source (${sourceWidth}×${sourceHeight}) is smaller than 1024×1024 and will be upscaled for App Store export.`}
      </p>
    {/if}
  </section>

  <IconFramingControls
    {isZh}
    bind:fitMode
    bind:bgColor
    bind:paddingPercent
    allowTransparent={true}
    onChange={schedulePreview}
  />

  <section class="card preset-outlined-surface-200-800 p-4 workspace-content-block">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <span class="text-sm font-medium">{isZh ? '选择导出平台与资源包' : 'Target platforms & bundles'}</span>
      <span class="text-xs text-surface-500-500">
        {isZh ? `预计生成 ${estimatedFileCount} 个文件` : `${estimatedFileCount} files in ZIP`}
      </span>
    </div>
    <div class="target-grid">
      <label class="target-card {includeIos ? 'is-checked' : ''}">
        <div class="target-head">
          <input type="checkbox" bind:checked={includeIos} class="checkbox" />
          <span class="target-title">iOS / Xcode (AppIcon.appiconset)</span>
        </div>
        <span class="target-desc">
          {isZh
            ? '1024×1024 不透明 PNG + Contents.json，直接拖入 Xcode Assets.xcassets。'
            : 'Opaque 1024×1024 PNG + Contents.json ready to drop into Xcode Assets.xcassets.'}
        </span>
        {#if includeIos}
          <label class="target-subcheck">
            <input type="checkbox" bind:checked={includeIosLegacy} class="checkbox" />
            <span>{isZh ? '同时包含 iPhone / iPad 全套多倍图（18 张）' : 'Include full legacy iPhone/iPad sizes (18 PNGs)'}</span>
          </label>
        {/if}
      </label>

      <label class="target-card {includePlayStore ? 'is-checked' : ''}">
        <div class="target-head">
          <input type="checkbox" bind:checked={includePlayStore} class="checkbox" />
          <span class="target-title">Google Play Store (512×512)</span>
        </div>
        <span class="target-desc">
          {isZh
            ? '标准 512×512 32 位 sRGB PNG，自动保证体积 ≤1024 KB。'
            : 'Compliant 512×512 32-bit sRGB PNG capped under Google Play’s 1024 KB limit.'}
        </span>
      </label>

      <label class="target-card {includeAndroidMipmap ? 'is-checked' : ''}">
        <div class="target-head">
          <input type="checkbox" bind:checked={includeAndroidMipmap} class="checkbox" />
          <span class="target-title">Android mipmap & Adaptive</span>
        </div>
        <span class="target-desc">
          {isZh
            ? '生成 mdpi ~ xxxhdpi 桌面图标，可直接复制到 Android Studio app/src/main/res。'
            : 'Exports mdpi through xxxhdpi launcher folders ready for app/src/main/res.'}
        </span>
        {#if includeAndroidMipmap}
          <label class="target-subcheck">
            <input type="checkbox" bind:checked={includeAndroidAdaptive} class="checkbox" />
            <span>{isZh ? '包含 Adaptive Foreground 图层与 XML 配置' : 'Include Adaptive foreground layers + XML'}</span>
          </label>
        {/if}
      </label>

      <label class="target-card {includeWeb ? 'is-checked' : ''}">
        <div class="target-head">
          <input type="checkbox" bind:checked={includeWeb} class="checkbox" />
          <span class="target-title">Web / PWA Icons</span>
        </div>
        <span class="target-desc">
          {isZh
            ? '包含 16、32、180 (Apple Touch)、192、512px PNG，满足网页与 PWA 清单。'
            : 'Exports 16, 32, 180 (Apple Touch), 192, and 512px PNGs for web and PWA manifests.'}
        </span>
      </label>
    </div>
  </section>

  <section class="workspace-primary-actions">
    <button
      type="button"
      class="btn preset-filled-primary-500 disabled:opacity-60 disabled:cursor-not-allowed"
      onclick={downloadAllZip}
      disabled={!sourceFile || !hasAnyTarget || exportingZip}
    >
      {exportingZip
        ? t('common.processing')
        : (isZh ? `一键打包下载全部 (${estimatedFileCount} 个文件 ZIP)` : `Download All Icons (${estimatedFileCount} files ZIP)`)}
    </button>
    {#if iosPreview}
      <button
        type="button"
        class="btn preset-outlined-surface-200-800"
        onclick={() => downloadBlob(iosPreview.blob, iosPreview.name)}
      >
        {isZh ? '仅下载 iOS 1024×1024' : 'iOS 1024×1024 PNG'}
      </button>
    {/if}
    {#if playPreview}
      <button
        type="button"
        class="btn preset-outlined-surface-200-800"
        onclick={() => downloadBlob(playPreview.blob, playPreview.name)}
      >
        {isZh ? '仅下载 Play 512×512' : 'Play 512×512 PNG'}
      </button>
    {/if}
    {#if sourceFile}
      <button type="button" class="btn preset-outlined-surface-200-800" onclick={clear}>
        {t('common.clearAll')}
      </button>
    {/if}
  </section>

  {#if error}
    <p class="text-sm text-error-500 mb-4">{error}</p>
  {/if}
  {#if lastExportCount > 0}
    <p class="text-xs text-success-400 text-center mb-4">
      {isZh
        ? `已生成并开始下载包含 ${lastExportCount} 个文件的全平台图标压缩包。`
        : `Generated and downloaded ZIP bundle containing ${lastExportCount} files.`}
    </p>
  {/if}

  {#if iosPreview && playPreview && adaptivePreview}
    <section class="card preset-outlined-surface-200-800 overflow-hidden mb-4">
      <div class="p-4 border-b border-surface-200-800 flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-3">
          <h2 class="text-base font-medium m-0">{isZh ? '多平台实机蒙版实时预览' : 'Live Platform Mask Preview'}</h2>
          <label class="flex items-center gap-1.5 text-xs text-surface-600-400 cursor-pointer">
            <input type="checkbox" bind:checked={showSafeZone} class="checkbox" />
            <span>{isZh ? '显示 66dp 安全区虚线' : 'Show 66dp safe zone'}</span>
          </label>
        </div>
        <div class="flex flex-wrap gap-2">
          <span class="spec-badge">✓ iOS 1024×1024 No Alpha</span>
          <span class="spec-badge">✓ Play 512×512 ({formatFileSize(playPreview.blob.size)})</span>
        </div>
      </div>
      <div class="p-4 preview-strip">
        <div class="preview-item">
          <img src={iosPreview.previewUrl} alt="iOS squircle" class="w-24 h-24 object-contain mask-ios" />
          <span class="preview-caption">{isZh ? 'iOS App Store 圆角' : 'iOS Squircle'}</span>
        </div>
        <div class="preview-item">
          <img src={playPreview.previewUrl} alt="Google Play" class="w-24 h-24 object-contain mask-play" />
          <span class="preview-caption">{isZh ? 'Google Play 圆角' : 'Google Play'}</span>
        </div>
        <div class="preview-item">
          <div class="adaptive-ring-wrap">
            <img src={adaptivePreview.previewUrl} alt="Android adaptive circle" class="w-24 h-24 object-contain mask-circle" />
            {#if showSafeZone}
              <span class="safe-zone-ring" aria-hidden="true"></span>
            {/if}
          </div>
          <span class="preview-caption">{isZh ? 'Android 自适应圆形 (72dp)' : 'Android Adaptive (72dp)'}</span>
        </div>
        <div class="preview-item">
          <img src={iosPreview.previewUrl} alt="Home screen 60px" class="w-15 h-15 object-contain mask-ios" />
          <span class="preview-caption">{isZh ? '桌面小图标 (60px)' : 'Home Screen (60px)'}</span>
        </div>
      </div>
      <p class="px-4 pb-3 pt-0 m-0 text-xs text-surface-500-500">
        {isZh
          ? '提示：自带完整背景的图标（如游戏/插画图标）保持 0% 留白即可，系统会自动裁切圆角/圆形；仅上传透明底纯图形 Logo 时建议选底色并加 10%–18% 留白，确保主体落在 66dp 虚线安全区内。'
          : 'Tip: Keep Padding at 0% for full-bleed artwork (systems mask corners automatically). Only add a background color and 10%–18% padding for transparent logos so key elements stay inside the 66dp dashed safe zone.'}
      </p>
    </section>
  {/if}

  <ToolFaqSection />
</div>

<style>
  .target-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 0.75rem;
  }
  .target-card {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.75rem 0.85rem;
    border-radius: var(--ccw-radius-button);
    border: 1px solid var(--ccw-border-soft);
    background: rgba(255, 255, 255, 0.02);
    cursor: pointer;
    transition: border-color 150ms ease, background-color 150ms ease;
  }
  .target-card.is-checked {
    border-color: color-mix(in srgb, var(--ccw-accent) 60%, var(--ccw-border-contrast));
    background: rgba(10, 132, 255, 0.06);
  }
  .target-head {
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }
  .target-title {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--ccw-text-primary);
  }
  .target-desc {
    font-size: 0.75rem;
    line-height: 1.45;
    color: var(--ccw-text-muted);
  }
  .target-subcheck {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin-top: 0.25rem;
    padding-top: 0.35rem;
    border-top: 1px solid var(--ccw-border-soft);
    font-size: 0.74rem;
    color: var(--ccw-text-secondary);
    cursor: pointer;
  }
  .spec-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.12rem 0.5rem;
    border-radius: 999px;
    font-size: 0.72rem;
    font-weight: 500;
    color: var(--color-success-400, #4ade80);
    background: rgba(34, 197, 94, 0.12);
    border: 1px solid rgba(34, 197, 94, 0.25);
  }
  .preview-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 1.5rem 2rem;
  }
  .preview-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.45rem;
  }
  .preview-caption {
    font-size: 0.72rem;
    color: var(--ccw-text-muted);
  }
  .mask-ios {
    border-radius: 22.37%;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .mask-play {
    border-radius: 20%;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .mask-circle {
    border-radius: 999px;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .adaptive-ring-wrap {
    position: relative;
    display: inline-flex;
  }
  .safe-zone-ring {
    position: absolute;
    inset: 4.17%;
    border-radius: 999px;
    border: 1.5px dashed rgba(56, 189, 248, 0.92);
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45);
    pointer-events: none;
  }
  .w-15 {
    width: 60px;
    height: 60px;
  }
</style>
