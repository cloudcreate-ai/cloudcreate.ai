<script>
  /**
   * Google Play 商店图标生成 - 512×512 sRGB PNG + 可选底色/留白 + Android mipmap/Adaptive 打包
   */
  import { onDestroy } from 'svelte';
  import { t, locale } from '$lib/i18n.js';
  import { localePath } from '$lib/localePath.js';
  import { filterImageFiles, downloadBlob } from '$lib/batchHelpers.js';
  import { PLAY_ICON_MAX_BYTES, PLAY_ICON_TOO_LARGE } from '$lib/playStoreIcon.js';
  import {
    generateAndroidAdaptivePreview,
    generateAndroidIconZip,
    generateFramedPlayStoreIcon,
  } from '$lib/storeIconEngine.js';
  import { getImageDimensions, formatFileSize } from '$lib/imageProcessor.js';
  import ToolPageHeader from '$lib/components/ToolPageHeader.svelte';
  import FileDropZone from '$lib/components/FileDropZone.svelte';
  import IconFramingControls from '$lib/components/image/IconFramingControls.svelte';
  import { page } from '$app/stores';
  import { get } from 'svelte/store';
  import { registerAgentPrompt } from '$lib/stores/agentPromptStore.js';
  import SliderComparePreview from '$lib/components/SliderComparePreview.svelte';
  import ToolFaqSection from '$lib/components/ToolFaqSection.svelte';

  let sourceFile = $state(null);
  let sourcePreviewUrl = $state(null);
  let sourceWidth = $state(null);
  let sourceHeight = $state(null);
  let fitMode = $state(/** @type {'cover'|'contain'} */ ('cover'));
  let bgColor = $state('transparent');
  let paddingPercent = $state(0);
  let result = $state(null);
  let adaptivePreviewUrl = $state(null);
  let processing = $state(false);
  let exportingZip = $state(false);
  let error = $state('');
  let previewOpen = $state(false);
  let generateToken = 0;
  let regenTimer = null;

  const isZh = $derived(
    $page.params.locale === 'zh' || ($page.params.locale !== 'en' && $locale === 'zh'),
  );
  const isUpscaled = $derived(
    sourceWidth != null && sourceHeight != null && (sourceWidth < 512 || sourceHeight < 512),
  );

  $effect(() => {
    void sourceFile;
    void fitMode;
    void bgColor;
    void paddingPercent;
    return registerAgentPrompt({
      templateKey: 'agentPrompt.imagePlaystore',
      getParams: () => ({
        currentUrl: get(page).url.href,
        optionsSummary: `512×512 sRGB PNG, fit=${fitMode}, bg=${bgColor}, pad=${paddingPercent}%, max 1024KB`,
        fileCount: sourceFile ? '1' : '0',
      }),
    });
  });

  async function handleFiles(files) {
    const filtered = filterImageFiles(files);
    if (filtered.length === 0) return;
    sourcePreviewUrl && URL.revokeObjectURL(sourcePreviewUrl);
    result?.previewUrl && URL.revokeObjectURL(result.previewUrl);
    adaptivePreviewUrl && URL.revokeObjectURL(adaptivePreviewUrl);
    sourceFile = filtered[0];
    sourcePreviewUrl = URL.createObjectURL(sourceFile);
    sourceWidth = null;
    sourceHeight = null;
    result = null;
    adaptivePreviewUrl = null;
    error = '';
    try {
      const dim = await getImageDimensions(sourceFile);
      sourceWidth = dim.width;
      sourceHeight = dim.height;
    } catch (_) {}
    await generate();
  }

  function scheduleRegenerate() {
    if (!sourceFile) return;
    clearTimeout(regenTimer);
    regenTimer = setTimeout(() => {
      void generate();
    }, 120);
  }

  async function generate() {
    if (!sourceFile) {
      error = t('common.errAddOne');
      return;
    }
    const token = ++generateToken;
    error = '';
    processing = true;
    try {
      const [r, adaptiveRes] = await Promise.all([
        generateFramedPlayStoreIcon(sourceFile, {
          fitMode,
          bgColor,
          paddingPercent,
        }),
        generateAndroidAdaptivePreview(sourceFile, {
          fitMode,
          bgColor,
          paddingPercent,
        }),
      ]);
      if (token !== generateToken) return;
      result?.previewUrl && URL.revokeObjectURL(result.previewUrl);
      adaptivePreviewUrl && URL.revokeObjectURL(adaptivePreviewUrl);
      result = {
        ...r,
        previewUrl: URL.createObjectURL(r.blob),
      };
      adaptivePreviewUrl = URL.createObjectURL(adaptiveRes.blob);
    } catch (e) {
      if (token !== generateToken) return;
      error = e?.code === PLAY_ICON_TOO_LARGE ? t('playstore.errTooLarge') : e?.message || t('playstore.errGenerate');
    } finally {
      if (token === generateToken) {
        processing = false;
      }
    }
  }

  function download() {
    if (!result?.blob) return;
    downloadBlob(result.blob, result.name);
  }

  async function downloadAndroidPack() {
    if (!sourceFile || exportingZip) return;
    exportingZip = true;
    error = '';
    try {
      const pack = await generateAndroidIconZip(sourceFile, {
        fitMode,
        bgColor,
        paddingPercent,
        includeAdaptive: true,
      });
      downloadBlob(pack.blob, pack.name);
    } catch (e) {
      error = e?.code === PLAY_ICON_TOO_LARGE ? t('playstore.errTooLarge') : e?.message || t('playstore.errGenerate');
    } finally {
      exportingZip = false;
    }
  }

  function clear() {
    clearTimeout(regenTimer);
    generateToken += 1;
    sourcePreviewUrl && URL.revokeObjectURL(sourcePreviewUrl);
    result?.previewUrl && URL.revokeObjectURL(result.previewUrl);
    adaptivePreviewUrl && URL.revokeObjectURL(adaptivePreviewUrl);
    sourceFile = null;
    sourcePreviewUrl = null;
    sourceWidth = null;
    sourceHeight = null;
    result = null;
    adaptivePreviewUrl = null;
    error = '';
    processing = false;
    previewOpen = false;
  }

  onDestroy(() => {
    clearTimeout(regenTimer);
    generateToken += 1;
    sourcePreviewUrl && URL.revokeObjectURL(sourcePreviewUrl);
    result?.previewUrl && URL.revokeObjectURL(result.previewUrl);
    adaptivePreviewUrl && URL.revokeObjectURL(adaptivePreviewUrl);
  });

  const PLAY_ICON_SPEC_URL =
    'https://developer.android.com/distribute/google-play/resources/icon-design-specifications';

  function openPreview() {
    if (!result || !sourcePreviewUrl || !sourceFile) return;
    previewOpen = true;
  }
</script>

<div class="workspace-layout-operation">
  <ToolPageHeader titleKey="playstore.title" descKey="playstore.desc" />

  <section class="workspace-content-block">
    <p class="text-xs text-surface-500-500 m-0 mb-3">
      {t('playstore.spec')}
      <a class="ml-2 text-primary-500" href={PLAY_ICON_SPEC_URL} target="_blank" rel="noopener noreferrer">
        {t('playstore.specLink')}
      </a>
      <span class="mx-2 opacity-40">·</span>
      <a class="text-primary-500" href={localePath($page.url.pathname, '/image/app-icon')}>
        {isZh ? '同时生成 iOS + Android 全套图标 →' : 'Need iOS + Android full pack? →'}
      </a>
    </p>
    <FileDropZone
      multiple={false}
      onFilesAdd={handleFiles}
      selectedName={sourceFile?.name ?? ''}
      onClear={clear}
      showClear={!!sourceFile}
      idPrefix="playstore"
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
        {#if processing}
          <span class="text-xs text-primary-500 ml-auto">{t('common.processing')}</span>
        {/if}
      </div>
    {/if}
    {#if isUpscaled}
      <p class="text-xs text-warning-500 mt-2 mb-0">
        {isZh
          ? `提示：原图尺寸（${sourceWidth}×${sourceHeight}）小于 512×512，放大导出可能略显模糊，建议使用更高分辨率源图。`
          : `Note: source image (${sourceWidth}×${sourceHeight}) is smaller than 512×512 and will be upscaled.`}
      </p>
    {/if}
  </section>

  <IconFramingControls
    {isZh}
    bind:fitMode
    bind:bgColor
    bind:paddingPercent
    allowTransparent={true}
    onChange={scheduleRegenerate}
  />

  {#if error}
    <p class="text-sm text-error-500 mb-4">{error}</p>
  {/if}

  {#if result}
    <section class="card preset-outlined-surface-200-800 overflow-hidden mb-4">
      <div class="p-4 border-b border-surface-200-800 flex flex-wrap justify-between items-center gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-base font-medium m-0">{t('playstore.results')}</h2>
          <span class="spec-badge">✓ 512×512</span>
          <span class="spec-badge">✓ sRGB PNG</span>
          <span class="spec-badge">
            ✓ {formatFileSize(result.blob.size)} / {Math.round(PLAY_ICON_MAX_BYTES / 1024)} KB
          </span>
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-sm preset-outlined-surface-200-800" onclick={openPreview}>{t('common.preview')}</button>
          <button
            class="btn btn-sm preset-outlined-surface-200-800"
            onclick={downloadAndroidPack}
            disabled={exportingZip}
          >
            {exportingZip
              ? t('common.processing')
              : (isZh ? '下载 Android mipmap + Adaptive ZIP' : 'Download Android mipmap + Adaptive ZIP')}
          </button>
          <button class="btn btn-sm preset-filled-primary-500" onclick={download}>
            {isZh ? '下载 512×512 PNG' : 'Download 512×512 PNG'}
          </button>
        </div>
      </div>
      <div class="p-4 flex flex-wrap items-center gap-6">
        <div class="icon-preview-box">
          <button type="button" class="block p-0 border-0 bg-transparent cursor-pointer" onclick={openPreview} aria-label={t('common.preview')}>
            <img src={result.previewUrl} alt="" class="w-28 h-28 object-contain border border-surface-200-800 checker-bg" />
          </button>
          <span class="text-[11px] text-surface-500-500">{isZh ? '导出原件（512×512 方形）' : 'Exported file (512×512 square)'}</span>
        </div>
        <div class="icon-preview-box">
          <button type="button" class="block p-0 border-0 bg-transparent cursor-pointer" onclick={openPreview} aria-label={t('common.preview')}>
            <img src={result.previewUrl} alt="" class="w-28 h-28 object-contain play-mask-preview" />
          </button>
          <span class="text-[11px] text-surface-500-500">{isZh ? 'Play 商店圆角模拟' : 'Play Store rounded mask'}</span>
        </div>
        <div class="icon-preview-box">
          <button type="button" class="block p-0 border-0 bg-transparent cursor-pointer adaptive-ring-wrap" onclick={openPreview} aria-label={t('common.preview')}>
            <img src={adaptivePreviewUrl || result.previewUrl} alt="" class="w-28 h-28 object-contain adaptive-circle-preview" />
            <span class="safe-zone-ring" aria-hidden="true"></span>
          </button>
          <span class="text-[11px] text-surface-500-500">{isZh ? 'Android 自适应圆形 (72dp)' : 'Android Adaptive (72dp)'}</span>
        </div>
        <div class="flex flex-col gap-1 min-w-0 flex-1">
          <span class="text-sm font-medium">{result.name}</span>
          <span class="text-xs text-surface-500-500">{formatFileSize(result.blob.size)} · 512×512 PNG · sRGB</span>
          <span class="text-xs text-surface-500-500">
            {isZh
              ? '满幅成图保持 0% 留白即可（Google Play 与 Android 会自动裁切圆角/圆形）；透明底纯 Logo 可选底色并加 10%–18% 留白。'
              : 'Keep 0% padding for full-bleed icons (Google Play & Android mask corners automatically); add 10%–18% padding only for transparent logos.'}
          </span>
          <a class="text-xs text-primary-500 mt-1" href={localePath($page.url.pathname, '/image/store-graphics')}>
            {isZh ? '下一步：制作 Google Play 1024×500 置顶大图 →' : 'Next step: Create 1024×500 Feature Graphic →'}
          </a>
        </div>
      </div>
    </section>
  {/if}

  <ToolFaqSection />

  <SliderComparePreview
    open={previewOpen}
    item={result && sourceFile ? { name: result.name, previewUrl: sourcePreviewUrl, size: sourceFile.size, newSize: result.blob.size, width: sourceWidth, height: sourceHeight, newWidth: 512, newHeight: 512 } : null}
    resultBlobUrl={result?.previewUrl ?? null}
    onClose={() => (previewOpen = false)}
  />
</div>

<style>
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
  .icon-preview-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.4rem;
  }
  .checker-bg {
    background-image:
      linear-gradient(45deg, #2b2b2b 25%, transparent 25%),
      linear-gradient(-45deg, #2b2b2b 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #2b2b2b 75%),
      linear-gradient(-45deg, transparent 75%, #2b2b2b 75%);
    background-size: 12px 12px;
    background-position: 0 0, 0 6px, 6px -6px, -6px 0;
  }
  .play-mask-preview {
    border-radius: 20%;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.32);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .adaptive-circle-preview {
    border-radius: 999px;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.32);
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
</style>
