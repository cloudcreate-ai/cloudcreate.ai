<script>
  /**
   * App Store 图标生成 - 1024×1024 不透明 PNG + 自定义底色/安全区留白 + Xcode AppIcon.appiconset 打包
   */
  import { onDestroy } from 'svelte';
  import { t, locale } from '$lib/i18n.js';
  import { localePath } from '$lib/localePath.js';
  import { filterImageFiles, downloadBlob } from '$lib/batchHelpers.js';
  import { generateFramedAppStoreIcon, generateXcodeAppIconZip } from '$lib/storeIconEngine.js';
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
  let bgColor = $state('#ffffff');
  let paddingPercent = $state(0);
  let result = $state(null);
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
    sourceWidth != null && sourceHeight != null && (sourceWidth < 1024 || sourceHeight < 1024),
  );

  $effect(() => {
    void sourceFile;
    void fitMode;
    void bgColor;
    void paddingPercent;
    return registerAgentPrompt({
      templateKey: 'agentPrompt.imageAppstore',
      getParams: () => ({
        currentUrl: get(page).url.href,
        optionsSummary: `1024×1024 opaque PNG, fit=${fitMode}, bg=${bgColor}, pad=${paddingPercent}%`,
        fileCount: sourceFile ? '1' : '0',
      }),
    });
  });

  async function handleFiles(files) {
    const filtered = filterImageFiles(files);
    if (filtered.length === 0) return;
    sourcePreviewUrl && URL.revokeObjectURL(sourcePreviewUrl);
    result?.previewUrl && URL.revokeObjectURL(result.previewUrl);
    sourceFile = filtered[0];
    sourcePreviewUrl = URL.createObjectURL(sourceFile);
    sourceWidth = null;
    sourceHeight = null;
    result = null;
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
      const r = await generateFramedAppStoreIcon(sourceFile, {
        fitMode,
        bgColor,
        paddingPercent,
      });
      if (token !== generateToken) return;
      result?.previewUrl && URL.revokeObjectURL(result.previewUrl);
      result = {
        ...r,
        previewUrl: URL.createObjectURL(r.blob),
      };
    } catch (e) {
      if (token !== generateToken) return;
      error = e?.message || 'Generate failed';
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

  async function downloadXcodePack() {
    if (!sourceFile || exportingZip) return;
    exportingZip = true;
    error = '';
    try {
      const pack = await generateXcodeAppIconZip(sourceFile, {
        fitMode,
        bgColor,
        paddingPercent,
        includeLegacy: true,
      });
      downloadBlob(pack.blob, pack.name);
    } catch (e) {
      error = e?.message || 'Generate failed';
    } finally {
      exportingZip = false;
    }
  }

  function clear() {
    clearTimeout(regenTimer);
    generateToken += 1;
    sourcePreviewUrl && URL.revokeObjectURL(sourcePreviewUrl);
    result?.previewUrl && URL.revokeObjectURL(result.previewUrl);
    sourceFile = null;
    sourcePreviewUrl = null;
    sourceWidth = null;
    sourceHeight = null;
    result = null;
    error = '';
    processing = false;
    previewOpen = false;
  }

  onDestroy(() => {
    clearTimeout(regenTimer);
    generateToken += 1;
    sourcePreviewUrl && URL.revokeObjectURL(sourcePreviewUrl);
    result?.previewUrl && URL.revokeObjectURL(result.previewUrl);
  });

  function openPreview() {
    if (!result || !sourcePreviewUrl || !sourceFile) return;
    previewOpen = true;
  }
</script>

<div class="workspace-layout-operation">
  <ToolPageHeader titleKey="appstore.title" descKey="appstore.desc" />

  <section class="workspace-content-block">
    <p class="text-xs text-surface-500-500 m-0 mb-3">
      {t('appstore.spec')}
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
      idPrefix="appstore"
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
          ? `提示：原图尺寸（${sourceWidth}×${sourceHeight}）小于 1024×1024，放大导出可能略显模糊，建议使用更高分辨率源图。`
          : `Note: source image (${sourceWidth}×${sourceHeight}) is smaller than 1024×1024 and will be upscaled.`}
      </p>
    {/if}
  </section>

  <IconFramingControls
    {isZh}
    bind:fitMode
    bind:bgColor
    bind:paddingPercent
    allowTransparent={false}
    onChange={scheduleRegenerate}
  />

  {#if error}
    <p class="text-sm text-error-500 mb-4">{error}</p>
  {/if}

  {#if result}
    <section class="card preset-outlined-surface-200-800 overflow-hidden mb-4">
      <div class="p-4 border-b border-surface-200-800 flex flex-wrap justify-between items-center gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-base font-medium m-0">{t('appstore.results')}</h2>
          <span class="spec-badge">✓ 1024×1024</span>
          <span class="spec-badge">✓ sRGB PNG (No Alpha)</span>
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-sm preset-outlined-surface-200-800" onclick={openPreview}>{t('common.preview')}</button>
          <button
            class="btn btn-sm preset-outlined-surface-200-800"
            onclick={downloadXcodePack}
            disabled={exportingZip}
          >
            {exportingZip
              ? t('common.processing')
              : (isZh ? '下载 Xcode AppIcon.appiconset ZIP' : 'Download Xcode AppIcon.appiconset ZIP')}
          </button>
          <button class="btn btn-sm preset-filled-primary-500" onclick={download}>
            {isZh ? '下载 1024×1024 PNG' : 'Download 1024×1024 PNG'}
          </button>
        </div>
      </div>
      <div class="p-4 flex flex-wrap items-center gap-6">
        <div class="icon-preview-box">
          <button type="button" class="block p-0 border-0 bg-transparent cursor-pointer" onclick={openPreview} aria-label={t('common.preview')}>
            <img src={result.previewUrl} alt="" class="w-28 h-28 object-contain border border-surface-200-800" />
          </button>
          <span class="text-[11px] text-surface-500-500">{isZh ? '导出原件（1024×1024 方形）' : 'Exported file (1024×1024 square)'}</span>
        </div>
        <div class="icon-preview-box">
          <button type="button" class="block p-0 border-0 bg-transparent cursor-pointer" onclick={openPreview} aria-label={t('common.preview')}>
            <img src={result.previewUrl} alt="" class="w-28 h-28 object-contain ios-mask-preview" />
          </button>
          <span class="text-[11px] text-surface-500-500">{isZh ? 'iOS 圆角效果模拟' : 'iOS squircle preview'}</span>
        </div>
        <div class="icon-preview-box">
          <button type="button" class="block p-0 border-0 bg-transparent cursor-pointer" onclick={openPreview} aria-label={t('common.preview')}>
            <img src={result.previewUrl} alt="" class="w-15 h-15 object-contain ios-mask-preview" />
          </button>
          <span class="text-[11px] text-surface-500-500">{isZh ? '主屏幕 60px 清晰度' : 'Home screen 60px check'}</span>
        </div>
        <div class="flex flex-col gap-1 min-w-0 flex-1">
          <span class="text-sm font-medium">{result.name}</span>
          <span class="text-xs text-surface-500-500">{formatFileSize(result.blob.size)} · 1024×1024 PNG · No Alpha</span>
          <span class="text-xs text-surface-500-500">
            {isZh
              ? '透明背景已自动合成到所选底色，彻底避免 App Store Connect 透明通道拒审。'
              : 'Transparent areas are flattened onto your chosen background to prevent App Store Connect alpha-channel rejections.'}
          </span>
          <a class="text-xs text-primary-500 mt-1" href={localePath($page.url.pathname, '/image/store-graphics')}>
            {isZh ? '下一步：调整 App Store iPhone / iPad 宣传截图 →' : 'Next step: Resize App Store iPhone / iPad screenshots →'}
          </a>
        </div>
      </div>
    </section>
  {/if}

  <ToolFaqSection />

  <SliderComparePreview
    open={previewOpen}
    item={result && sourceFile ? { name: result.name, previewUrl: sourcePreviewUrl, size: sourceFile.size, newSize: result.blob.size, width: sourceWidth, height: sourceHeight, newWidth: 1024, newHeight: 1024 } : null}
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
  .ios-mask-preview {
    border-radius: 22.37%;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.32);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .w-15 {
    width: 60px;
    height: 60px;
  }
</style>
