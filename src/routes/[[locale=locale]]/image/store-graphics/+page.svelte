<script>
  /**
   * 应用商店宣传图与截图制作（Google Play 1024×500 Feature Graphic、App Store iPhone/iPad 截图、Chrome 商店宣传图）
   */
  import { onDestroy } from 'svelte';
  import { browser } from '$app/environment';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { get } from 'svelte/store';
  import { t, locale } from '$lib/i18n.js';
  import { localePath } from '$lib/localePath.js';
  import {
    buildFileItem,
    downloadAsZip,
    downloadBlob,
    filterImageFiles,
  } from '$lib/batchHelpers.js';
  import { formatFileSize } from '$lib/imageProcessor.js';
  import { BG_SWATCHES, STORE_GRAPHIC_PRESETS, generateStoreGraphic } from '$lib/storeIconEngine.js';
  import {
    URL_SYNC_DEBOUNCE_MS,
    hasUrlSearchParams,
    replaceUrlSearchIfChanged,
    searchStringToParams,
  } from '$lib/urlToolSync.js';
  import { registerAgentPrompt } from '$lib/stores/agentPromptStore.js';
  import ToolPageHeader from '$lib/components/ToolPageHeader.svelte';
  import FileDropZone from '$lib/components/FileDropZone.svelte';
  import SliderWithInput from '$lib/components/common/SliderWithInput.svelte';
  import SliderComparePreview from '$lib/components/SliderComparePreview.svelte';
  import ToolFaqSection from '$lib/components/ToolFaqSection.svelte';

  let presetId = $state('play-feature');
  let landscape = $state(false);
  let fitMode = $state(/** @type {'cover'|'blur'|'contain'} */ ('blur'));
  let bgColor = $state('#111827');
  let paddingPercent = $state(0);
  let format = $state(/** @type {'png'|'jpeg'} */ ('png'));
  let quality = $state(92);

  let items = $state([]);
  let processing = $state(false);
  let error = $state('');
  let previewItem = $state(null);
  let previewBlobUrl = $state(null);
  let idCounter = 0;

  const isZh = $derived(
    $page.params.locale === 'zh' || ($page.params.locale !== 'en' && $locale === 'zh'),
  );

  const activePreset = $derived(
    STORE_GRAPHIC_PRESETS.find((p) => p.id === presetId) || STORE_GRAPHIC_PRESETS[0],
  );
  const canToggleLandscape = $derived(activePreset.height > activePreset.width);
  const targetWidth = $derived(
    canToggleLandscape && landscape ? activePreset.height : activePreset.width,
  );
  const targetHeight = $derived(
    canToggleLandscape && landscape ? activePreset.width : activePreset.height,
  );

  const presetGroups = $derived([
    {
      id: 'google-play',
      label: 'Google Play',
      items: STORE_GRAPHIC_PRESETS.filter((p) => p.platform === 'google-play'),
    },
    {
      id: 'app-store',
      label: 'Apple App Store',
      items: STORE_GRAPHIC_PRESETS.filter((p) => p.platform === 'app-store'),
    },
    {
      id: 'chrome-store',
      label: 'Chrome Web Store',
      items: STORE_GRAPHIC_PRESETS.filter((p) => p.platform === 'chrome-store'),
    },
  ]);

  // URL 参数同步（支持 ?preset=play-feature&fit=blur）
  $effect(() => {
    if (!browser || !hasUrlSearchParams($page.url.search)) return;
    const sp = searchStringToParams($page.url.search);
    const p = sp.get('preset');
    if (p && STORE_GRAPHIC_PRESETS.some((x) => x.id === p)) presetId = p;
    const f = sp.get('fit');
    if (f && ['cover', 'blur', 'contain'].includes(f)) fitMode = /** @type {'cover'|'blur'|'contain'} */ (f);
  });

  $effect(() => {
    if (!browser) return;
    void presetId;
    void fitMode;
    const next = new URLSearchParams({ preset: presetId, fit: fitMode }).toString();
    const timer = setTimeout(() => {
      replaceUrlSearchIfChanged(page, goto, next);
    }, URL_SYNC_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  });

  $effect(() => {
    void presetId;
    void targetWidth;
    void targetHeight;
    void fitMode;
    void items;
    return registerAgentPrompt({
      templateKey: 'agentPrompt.imageStoreGraphics',
      getParams: () => ({
        currentUrl: get(page).url.href,
        optionsSummary: `${presetId} (${targetWidth}×${targetHeight}), fit=${fitMode}, fmt=${format}`,
        fileCount: String(items.length),
      }),
    });
  });

  async function addFiles(fileList) {
    const filtered = filterImageFiles(fileList);
    if (filtered.length === 0) return;
    error = '';
    const added = [];
    for (const file of filtered) {
      const item = await buildFileItem(file, ++idCounter);
      added.push(item);
    }
    items = [...items, ...added];
    if (items.length === added.length) {
      // 首次上传立即生成，减少点击
      await processAll();
    }
  }

  function removeItem(item) {
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
    items = items.filter((x) => x.id !== item.id);
  }

  async function processAll() {
    if (items.length === 0 || processing) {
      if (items.length === 0) error = t('common.errAddOne');
      return;
    }
    error = '';
    processing = true;
    const preset = activePreset;
    items = items.map((x) => ({ ...x, status: 'processing', error: null }));

    for (let i = 0; i < items.length; i++) {
      const cur = items[i];
      try {
        const res = await generateStoreGraphic(cur.file, preset, {
          fitMode,
          paddingPercent,
          bgColor,
          format,
          quality,
          landscape: canToggleLandscape && landscape,
        });
        if (cur.resultUrl) URL.revokeObjectURL(cur.resultUrl);
        const resultUrl = URL.createObjectURL(res.blob);
        items = items.map((x) =>
          x.id === cur.id
            ? {
                ...x,
                status: 'done',
                blob: res.blob,
                resultUrl,
                outputName: res.name,
                newWidth: res.width,
                newHeight: res.height,
                newSize: res.blob.size,
                sizeOk: res.sizeOk,
              }
            : x,
        );
      } catch (e) {
        items = items.map((x) =>
          x.id === cur.id ? { ...x, status: 'error', error: e?.message || 'Failed' } : x,
        );
      }
    }
    processing = false;
  }

  function downloadSingle(item) {
    if (!item?.blob) return;
    downloadBlob(item.blob, item.outputName || item.name);
  }

  async function downloadAll() {
    const done = items.filter((x) => x.status === 'done' && x.blob);
    if (!done.length) return;
    await downloadAsZip(done, `store-graphics-${presetId}.zip`);
  }

  function openPreview(item) {
    if (item.status !== 'done' || !item.blob) return;
    previewBlobUrl?.startsWith('blob:') && URL.revokeObjectURL(previewBlobUrl);
    previewItem = item;
    previewBlobUrl = URL.createObjectURL(item.blob);
  }

  function closePreview() {
    if (previewBlobUrl?.startsWith('blob:')) URL.revokeObjectURL(previewBlobUrl);
    previewItem = null;
    previewBlobUrl = null;
  }

  function clear() {
    items.forEach((x) => {
      if (x.previewUrl) URL.revokeObjectURL(x.previewUrl);
      if (x.resultUrl) URL.revokeObjectURL(x.resultUrl);
    });
    items = [];
    error = '';
    closePreview();
  }

  onDestroy(() => {
    items.forEach((x) => {
      if (x.previewUrl) URL.revokeObjectURL(x.previewUrl);
      if (x.resultUrl) URL.revokeObjectURL(x.resultUrl);
    });
    closePreview();
  });
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') closePreview(); }} />

<div class="workspace-layout-operation">
  <ToolPageHeader titleKey="storeGraphics.title" descKey="storeGraphics.desc" />

  <section class="workspace-content-block">
    <p class="text-xs text-surface-500-500 m-0 mb-3">
      {isZh
        ? '内置 Google Play 1024×500 置顶大图、App Store iPhone/iPad 截图与 Chrome 商店宣传图尺寸，支持模糊铺底防变形与批量打包。'
        : 'Official presets for Google Play 1024×500 Feature Graphic, App Store iPhone/iPad screenshots, and Chrome Web Store promo tiles — with blur-backdrop fit and batch ZIP export.'}
      <span class="mx-2 opacity-40">·</span>
      <a class="text-primary-500" href={localePath($page.url.pathname, '/image/app-icon')}>
        {isZh ? '需要制作 App 图标？前往全平台图标生成器 →' : 'Need app icons? Open All-in-One App Icon Generator →'}
      </a>
    </p>
    <FileDropZone
      multiple={true}
      onFilesAdd={addFiles}
      selectedName={items.length ? `${items.length} ${isZh ? '张图片' : 'image(s)'}` : ''}
      onClear={clear}
      showClear={items.length > 0}
      idPrefix="store-graphics"
    />
    {#if error}
      <p class="text-sm text-error-500 mt-2">{error}</p>
    {/if}
  </section>

  <section class="card preset-outlined-surface-200-800 p-4 workspace-content-block">
    <div class="options-row">
      <div class="opt-field">
        <label for="store-preset" class="opt-label">{isZh ? '商店尺寸预设' : 'Store preset'}</label>
        <select id="store-preset" bind:value={presetId} class="select w-auto min-w-60">
          {#each presetGroups as group}
            <optgroup label={group.label}>
              {#each group.items as preset}
                <option value={preset.id}>
                  {isZh ? preset.labelZh : preset.labelEn} ({preset.width}×{preset.height})
                </option>
              {/each}
            </optgroup>
          {/each}
        </select>
        <span class="opt-hint">
          {isZh ? activePreset.hintZh : activePreset.hintEn}
        </span>
      </div>

      {#if canToggleLandscape}
        <div class="opt-field">
          <span class="opt-label">{isZh ? '方向' : 'Orientation'}</span>
          <div class="btn-row">
            <button
              type="button"
              class="btn btn-sm {!landscape ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
              onclick={() => (landscape = false)}
            >
              {isZh ? '竖屏' : 'Portrait'} ({activePreset.width}×{activePreset.height})
            </button>
            <button
              type="button"
              class="btn btn-sm {landscape ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
              onclick={() => (landscape = true)}
            >
              {isZh ? '横屏' : 'Landscape'} ({activePreset.height}×{activePreset.width})
            </button>
          </div>
        </div>
      {/if}

      <div class="opt-field">
        <span class="opt-label">{isZh ? '画面适配模式' : 'Fit mode'}</span>
        <div class="btn-row">
          <button
            type="button"
            class="btn btn-sm {fitMode === 'blur' ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
            onclick={() => (fitMode = 'blur')}
          >
            {isZh ? '模糊铺底 (不裁切)' : 'Blur backdrop'}
          </button>
          <button
            type="button"
            class="btn btn-sm {fitMode === 'cover' ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
            onclick={() => (fitMode = 'cover')}
          >
            {isZh ? '铺满裁切 (Cover)' : 'Fill & crop (Cover)'}
          </button>
          <button
            type="button"
            class="btn btn-sm {fitMode === 'contain' ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
            onclick={() => (fitMode = 'contain')}
          >
            {isZh ? '纯色留边 (Contain)' : 'Solid background'}
          </button>
        </div>
      </div>

      {#if fitMode !== 'cover'}
        <div class="opt-field">
          <span class="opt-label">{isZh ? `内边距 (${paddingPercent}%)` : `Padding (${paddingPercent}%)`}</span>
          <SliderWithInput
            id="store-graphic-pad"
            value={paddingPercent}
            min={0}
            max={25}
            step={1}
            oninput={(v) => (paddingPercent = v)}
            inputWidth="56px"
          />
        </div>
      {/if}

      {#if fitMode === 'contain'}
        <div class="opt-field">
          <span class="opt-label">{isZh ? '底色' : 'Background'}</span>
          <div class="swatch-row">
            {#each BG_SWATCHES as sw}
              <button
                type="button"
                class="swatch-btn {bgColor.toLowerCase() === sw.hex ? 'is-active' : ''}"
                style="background-color: {sw.hex};"
                title={isZh ? sw.labelZh : sw.labelEn}
                aria-label={isZh ? sw.labelZh : sw.labelEn}
                onclick={() => (bgColor = sw.hex)}
              ></button>
            {/each}
            <input
              type="color"
              class="color-input"
              value={bgColor}
              oninput={(e) => (bgColor = e.currentTarget.value)}
            />
          </div>
        </div>
      {/if}

      <div class="opt-field">
        <label for="store-format" class="opt-label">{isZh ? '导出格式' : 'Format'}</label>
        <select id="store-format" bind:value={format} class="select w-auto min-w-28">
          <option value="png">PNG (24-bit)</option>
          <option value="jpeg">JPEG</option>
        </select>
      </div>

      {#if format === 'jpeg'}
        <div class="opt-field">
          <span class="opt-label">{t('common.quality')}</span>
          <SliderWithInput
            id="store-jpeg-quality"
            value={quality}
            min={60}
            max={100}
            step={1}
            oninput={(v) => (quality = v)}
            inputWidth="56px"
          />
        </div>
      {/if}
    </div>
  </section>

  <section class="workspace-primary-actions">
    <button
      type="button"
      class="btn preset-filled-primary-500 disabled:opacity-60 disabled:cursor-not-allowed"
      onclick={processAll}
      disabled={processing || items.length === 0}
    >
      {processing
        ? t('common.processing')
        : (isZh ? `生成 ${targetWidth}×${targetHeight} 图片` : `Generate ${targetWidth}×${targetHeight}`)}
    </button>
    {#if items.some((x) => x.status === 'done')}
      <button type="button" class="btn preset-outlined-surface-200-800" onclick={downloadAll}>
        {t('common.downloadAll')}
      </button>
    {/if}
    {#if items.length > 0}
      <button type="button" class="btn preset-outlined-surface-200-800" onclick={clear}>
        {t('common.clearAll')}
      </button>
    {/if}
  </section>

  {#if items.length > 0}
    <section class="result-grid workspace-content-block">
      {#each items as item (item.id)}
        <div class="card preset-outlined-surface-200-800 result-card">
          <div class="result-thumb-wrap">
            <img
              src={item.resultUrl || item.previewUrl}
              alt={item.name}
              class="result-thumb"
            />
          </div>
          <div class="result-meta">
            <div class="result-name" title={item.outputName || item.name}>
              {item.outputName || item.name}
            </div>
            <div class="result-sub">
              {#if item.status === 'done'}
                <span class="spec-badge">✓ {item.newWidth}×{item.newHeight}</span>
                <span>{formatFileSize(item.newSize)}</span>
              {:else if item.status === 'processing'}
                <span>{t('common.processing')}</span>
              {:else if item.status === 'error'}
                <span class="text-error-500">{item.error}</span>
              {:else}
                <span>{item.width}×{item.height} → {targetWidth}×{targetHeight}</span>
              {/if}
            </div>
            <div class="result-actions">
              {#if item.status === 'done'}
                <button type="button" class="btn btn-sm preset-outlined-surface-200-800" onclick={() => openPreview(item)}>
                  {t('common.preview')}
                </button>
                <button type="button" class="btn btn-sm preset-filled-primary-500" onclick={() => downloadSingle(item)}>
                  {t('common.download')}
                </button>
              {/if}
              <button
                type="button"
                class="btn btn-sm preset-outlined-surface-200-800 ml-auto"
                onclick={() => removeItem(item)}
                aria-label={isZh ? '移除' : 'Remove'}
              >
                ×
              </button>
            </div>
          </div>
        </div>
      {/each}
    </section>
  {/if}

  <ToolFaqSection />

  <SliderComparePreview
    open={!!previewItem}
    item={previewItem}
    resultBlobUrl={previewBlobUrl}
    onClose={closePreview}
  />
</div>

<style>
  .options-row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 1rem 1.35rem;
  }
  .opt-field {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .opt-label {
    font-size: 0.75rem;
    color: var(--ccw-text-muted);
  }
  .opt-hint {
    font-size: 0.72rem;
    color: var(--ccw-text-muted);
    max-width: 28rem;
  }
  .btn-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  .swatch-row {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    min-height: 28px;
  }
  .swatch-btn {
    width: 24px;
    height: 24px;
    padding: 0;
    border-radius: var(--ccw-radius-button);
    border: 1px solid var(--ccw-border-contrast);
    cursor: pointer;
  }
  .swatch-btn.is-active {
    border-color: var(--ccw-accent);
    box-shadow: 0 0 0 2px var(--ccw-focus-ring);
  }
  .color-input {
    width: 26px;
    height: 26px;
    padding: 0;
    border: 1px solid var(--ccw-border-contrast);
    border-radius: var(--ccw-radius-button);
    background: var(--ccw-bg-base);
    cursor: pointer;
  }
  .result-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 0.85rem;
  }
  .result-card {
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .result-thumb-wrap {
    height: 160px;
    background: var(--ccw-bg-base);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.5rem;
    border-bottom: 1px solid var(--ccw-border-soft);
  }
  .result-thumb {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: 3px;
  }
  .result-meta {
    padding: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }
  .result-name {
    font-size: 0.8rem;
    font-weight: 500;
    color: var(--ccw-text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .result-sub {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.74rem;
    color: var(--ccw-text-muted);
  }
  .result-actions {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin-top: 0.15rem;
  }
  .spec-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.08rem 0.42rem;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 500;
    color: var(--color-success-400, #4ade80);
    background: rgba(34, 197, 94, 0.12);
    border: 1px solid rgba(34, 197, 94, 0.25);
  }
</style>
