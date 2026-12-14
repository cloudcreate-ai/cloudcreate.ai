<script>
  import { onDestroy } from 'svelte';
  import { t } from '$lib/i18n.js';
  import { ENCODE_FORMATS } from '$lib/imageProcessor.js';
  import {
    buildFileItem,
    downloadBlob,
    downloadAsZip,
    filterImageFiles,
  } from '$lib/batchHelpers.js';
  import { loadToolConfig, saveToolConfig } from '$lib/toolConfig.js';
  import { runWorkflowFromPreset } from '$lib/workflow/workflowLoader.js';
  import ToolPageHeader from '$lib/components/ToolPageHeader.svelte';
  import FileDropZone from '$lib/components/FileDropZone.svelte';
  import BatchResultsTable from '$lib/components/BatchResultsTable.svelte';
  import SliderComparePreview from '$lib/components/SliderComparePreview.svelte';
  import SliderWithInput from '$lib/components/common/SliderWithInput.svelte';
  import ToolFaqSection from '$lib/components/ToolFaqSection.svelte';
  import { page } from '$app/stores';
  import { get } from 'svelte/store';
  import { browser } from '$app/environment';
  import { goto } from '$app/navigation';
  import { registerAgentPrompt } from '$lib/stores/agentPromptStore.js';
  import {
    URL_SYNC_DEBOUNCE_MS,
    hasUrlSearchParams,
    replaceUrlSearchIfChanged,
    searchStringToParams,
  } from '$lib/urlToolSync.js';
  import { buildResizeQuery, parseResizeQuery } from '$lib/urlParams/resizeQuery.js';

  const VALID_MODES = ['percent', 'max', 'width', 'height', 'long', 'exact'];
  const resizeDefaults = {
    scaleMode: 'percent',
    scalePercent: 50,
    maxWidth: 1920,
    maxHeight: 1080,
    targetWidth: 1920,
    targetHeight: 1080,
    targetLong: 1920,
    targetFormat: '',
    quality: 75,
  };
  const saved = loadToolConfig('resize', resizeDefaults);
  const validResizeFormat = saved.targetFormat === '' || ENCODE_FORMATS.includes(saved.targetFormat) ? saved.targetFormat : '';

  let items = $state([]);
  let scaleMode = $state(VALID_MODES.includes(saved.scaleMode) ? saved.scaleMode : 'percent');
  let scalePercent = $state(Math.min(200, Math.max(1, saved.scalePercent ?? 50)));
  let maxWidth = $state(Math.max(1, saved.maxWidth ?? 1920));
  let maxHeight = $state(Math.max(1, saved.maxHeight ?? 1080));
  let targetWidth = $state(Math.max(1, saved.targetWidth ?? 1920));
  let targetHeight = $state(Math.max(1, saved.targetHeight ?? 1080));
  let targetLong = $state(Math.max(1, saved.targetLong ?? 1920));
  let targetFormat = $state(validResizeFormat);
  let quality = $state(Math.min(100, Math.max(1, saved.quality ?? 75)));

  $effect(() =>
    saveToolConfig('resize', {
      scaleMode,
      scalePercent,
      maxWidth,
      maxHeight,
      targetWidth,
      targetHeight,
      targetLong,
      targetFormat,
      quality,
    })
  );

  $effect(() => {
    if (!browser) return;
    const raw = $page.url.search;
    if (!hasUrlSearchParams(raw)) return;
    const norm = raw.startsWith('?') ? raw.slice(1) : raw;
    if (norm === lastSyncedSearch) return;
    const sp = searchStringToParams(raw);
    if ([...sp.keys()].length === 0) return;
    const p = parseResizeQuery(sp);
    if (p.scaleMode != null) scaleMode = /** @type {typeof scaleMode} */ (p.scaleMode);
    if (p.scalePercent != null) scalePercent = p.scalePercent;
    if (p.maxWidth != null) maxWidth = p.maxWidth;
    if (p.maxHeight != null) maxHeight = p.maxHeight;
    if (p.targetWidth != null) targetWidth = p.targetWidth;
    if (p.targetHeight != null) targetHeight = p.targetHeight;
    if (p.targetLong != null) targetLong = p.targetLong;
    if (p.quality != null) quality = p.quality;
    if (p.targetFormat !== undefined) targetFormat = p.targetFormat;
  });

  $effect(() => {
    if (!browser) return;
    void scaleMode;
    void scalePercent;
    void maxWidth;
    void maxHeight;
    void targetWidth;
    void targetHeight;
    void targetLong;
    void targetFormat;
    void quality;
    const next = buildResizeQuery(
      scaleMode,
      scalePercent,
      maxWidth,
      maxHeight,
      targetWidth,
      targetHeight,
      targetLong,
      targetFormat,
      quality
    ).toString();
    const h = setTimeout(() => {
      lastSyncedSearch = next;
      replaceUrlSearchIfChanged(page, goto, next);
    }, URL_SYNC_DEBOUNCE_MS);
    return () => clearTimeout(h);
  });

  let processing = $state(false);
  let error = $state('');
  let idCounter = 0;
  let lastSyncedSearch = '';

  const PERCENT_PRESETS = [25, 50, 75, 150];
  const PIXEL_PRESETS = [800, 1080, 1280, 1920];

  function positiveInt(value, fallback) {
    const n = Math.round(Number(value));
    return Number.isFinite(n) && n >= 1 ? n : fallback;
  }

  /** 根据当前缩放模式实时预估目标尺寸 */
  function estimateDimensions(w, h) {
    if (!w || !h) return null;
    if (scaleMode === 'percent') {
      const pct = Math.min(200, Math.max(1, Number(scalePercent) || 50)) / 100;
      return { width: Math.max(1, Math.round(w * pct)), height: Math.max(1, Math.round(h * pct)) };
    }
    if (scaleMode === 'max') {
      const mw = positiveInt(maxWidth, 1920);
      const mh = positiveInt(maxHeight, 1080);
      const ratio = Math.min(mw / w, mh / h, 1);
      return { width: Math.max(1, Math.round(w * ratio)), height: Math.max(1, Math.round(h * ratio)) };
    }
    if (scaleMode === 'width') {
      const tw = positiveInt(targetWidth, 1920);
      const ratio = tw / w;
      return { width: tw, height: Math.max(1, Math.round(h * ratio)) };
    }
    if (scaleMode === 'height') {
      const th = positiveInt(targetHeight, 1080);
      const ratio = th / h;
      return { width: Math.max(1, Math.round(w * ratio)), height: th };
    }
    if (scaleMode === 'long') {
      const tl = positiveInt(targetLong, 1920);
      const longSide = Math.max(w, h);
      const ratio = tl / longSide;
      return { width: Math.max(1, Math.round(w * ratio)), height: Math.max(1, Math.round(h * ratio)) };
    }
    if (scaleMode === 'exact') {
      return { width: positiveInt(targetWidth, 1920), height: positiveInt(targetHeight, 1080) };
    }
    return null;
  }

  const displayItems = $derived(
    items.map((x) => {
      if (x.width == null || x.height == null || x.newWidth != null) return x;
      const est = estimateDimensions(x.width, x.height);
      return est ? { ...x, estimatedWidth: est.width, estimatedHeight: est.height } : x;
    }),
  );

  function applyPixelPreset(px) {
    if (scaleMode === 'max') {
      maxWidth = px;
      maxHeight = px;
    } else if (scaleMode === 'width') {
      targetWidth = px;
    } else if (scaleMode === 'height') {
      targetHeight = px;
    } else if (scaleMode === 'long') {
      targetLong = px;
    }
  }

  $effect(() => {
    void scaleMode;
    void scalePercent;
    void maxWidth;
    void maxHeight;
    void targetWidth;
    void targetHeight;
    void targetLong;
    void targetFormat;
    void quality;
    void items;
    return registerAgentPrompt({
      templateKey: 'agentPrompt.imageResize',
      getParams: () => {
        const paramsSummary = `mode=${scaleMode} pct=${scalePercent} maxW=${maxWidth} maxH=${maxHeight} exact=${targetWidth}x${targetHeight} long=${targetLong} fmt=${targetFormat || 'orig'} q=${quality}`;
        return {
          currentUrl: get(page).url.href,
          mode: scaleMode,
          paramsSummary,
          fileCount: String(items.length),
        };
      },
    });
  });

  async function addFiles(fileList) {
    const filtered = filterImageFiles(fileList);
    if (filtered.length === 0) return;
    error = '';
    for (const file of filtered) {
      const item = await buildFileItem(file, ++idCounter);
      items = [...items, item];
    }
  }

  async function processFiles() {
    if (items.length === 0) {
      error = t('common.errAddOne');
      return;
    }
    error = '';
    processing = true;
    const paramsOverrides = {
      resize: {
        scaleMode,
        scalePercent: Math.min(200, Math.max(1, Math.round(Number(scalePercent) || 50))),
        maxWidth: positiveInt(maxWidth, 1920),
        maxHeight: positiveInt(maxHeight, 1080),
        targetWidth: positiveInt(targetWidth, 1920),
        targetHeight: positiveInt(targetHeight, 1080),
        targetLong: positiveInt(targetLong, 1920),
      },
      output: { targetFormat: targetFormat || undefined, quality },
    };
    const files = items.map((x) => x.file);
    items = items.map((x) => ({ ...x, status: 'processing' }));
    try {
      const results = await runWorkflowFromPreset('/workflows/resize.json', files, {
        paramsOverrides,
      });
      items = items.map((x, i) => {
        const r = results[i];
        const status = r?.error ? 'error' : r?.blob ? 'done' : 'pending';
        const newSize = r?.blob?.size;
        const ratio = x.size > 0 && newSize != null ? (1 - newSize / x.size) * 100 : null;
        return {
          ...x,
          status,
          error: r?.error,
          blob: r?.blob,
          outputName: r?.outputName,
          newSize,
          ratio,
          newWidth: r?.width,
          newHeight: r?.height,
        };
      });
    } catch (e) {
      error = e.message || 'Run failed';
      items = items.map((x) => ({ ...x, status: 'pending' }));
    } finally {
      processing = false;
    }
  }

  function download(item) {
    if (item.status !== 'done' || !item.blob) return;
    downloadBlob(item.blob, item.outputName || item.name);
  }

  async function downloadAll() {
    const done = items.filter((x) => x.status === 'done' && x.blob);
    await downloadAsZip(done, 'resized-images.zip');
  }

  function removeItem(target) {
    if (processing) return;
    if (target.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(target.previewUrl);
    if (previewItem?.id === target.id) closePreview();
    items = items.filter((x) => x.id !== target.id);
  }

  function clear() {
    items.forEach((x) => x.previewUrl && URL.revokeObjectURL(x.previewUrl));
    items = [];
    error = '';
    closePreview();
  }

  onDestroy(() => {
    items.forEach((x) => x.previewUrl && URL.revokeObjectURL(x.previewUrl));
    if (previewBlobUrl?.startsWith('blob:')) URL.revokeObjectURL(previewBlobUrl);
  });

  let previewItem = $state(null);
  let previewBlobUrl = $state(null);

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

  const optionsSummary = $derived(
    scaleMode === 'percent'
      ? `${scalePercent}%`
      : scaleMode === 'max'
        ? `${t('resize.maxLabel')} ${maxWidth}×${maxHeight}`
        : scaleMode === 'width'
          ? `${t('resize.byWidth')} ${targetWidth}px`
          : scaleMode === 'height'
            ? `${t('resize.byHeight')} ${targetHeight}px`
            : scaleMode === 'long'
              ? `${t('resize.byLong')} ${targetLong}px`
              : `${targetWidth}×${targetHeight}`
  );
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') closePreview(); }} />

<div class="workspace-layout-operation">
  <ToolPageHeader titleKey="resize.title" descKey="resize.desc" />

  <section class="workspace-content-block">
    <FileDropZone onFilesAdd={addFiles} />
    {#if error}
      <p class="text-sm text-error-500 mt-2">{error}</p>
    {/if}
  </section>

  <details open class="card preset-outlined-surface-200-800 p-4 workspace-content-block">
    <summary class="cursor-pointer list-none [&::-webkit-details-marker]:hidden flex items-center justify-between">
      <span class="font-medium">{t('common.options')}</span>
      <span class="text-surface-600-400 text-sm">{targetFormat ? targetFormat.toUpperCase() : t('common.sameAsOriginal')}, {optionsSummary}, {t('common.quality')}: {quality}</span>
    </summary>
    <div class="mt-3 pt-3 border-t border-surface-200-800 flex flex-wrap items-end gap-3">
      <div class="flex flex-col gap-0.5">
        <label for="outFormat" class="text-xs text-surface-600-400">{t('compress.outputFormat')}</label>
        <select id="outFormat" bind:value={targetFormat} class="select w-auto min-w-28">
          <option value="">{t('common.sameAsOriginal')}</option>
          {#each ENCODE_FORMATS as fmt}
            <option value={fmt}>{fmt.toUpperCase()}</option>
          {/each}
        </select>
      </div>
      <div class="flex flex-wrap gap-2 items-center">
        <label class="flex items-center gap-1.5 cursor-pointer text-xs">
          <input type="radio" name="scaleMode" value="percent" bind:group={scaleMode} class="radio" />
          <span>{t('resize.byPercent')}</span>
        </label>
        <label class="flex items-center gap-1.5 cursor-pointer text-xs">
          <input type="radio" name="scaleMode" value="max" bind:group={scaleMode} class="radio" />
          <span>{t('resize.byMax')}</span>
        </label>
        <label class="flex items-center gap-1.5 cursor-pointer text-xs">
          <input type="radio" name="scaleMode" value="width" bind:group={scaleMode} class="radio" />
          <span>{t('resize.byWidth')}</span>
        </label>
        <label class="flex items-center gap-1.5 cursor-pointer text-xs">
          <input type="radio" name="scaleMode" value="height" bind:group={scaleMode} class="radio" />
          <span>{t('resize.byHeight')}</span>
        </label>
        <label class="flex items-center gap-1.5 cursor-pointer text-xs">
          <input type="radio" name="scaleMode" value="long" bind:group={scaleMode} class="radio" />
          <span>{t('resize.byLong')}</span>
        </label>
        <label class="flex items-center gap-1.5 cursor-pointer text-xs">
          <input type="radio" name="scaleMode" value="exact" bind:group={scaleMode} class="radio" />
          <span>{t('resize.byExact')}</span>
        </label>
      </div>
      {#if scaleMode === 'exact'}
        <p class="text-xs text-surface-500-500 w-full mb-1">{t('resize.aspectWarning')}</p>
        <div class="flex flex-col gap-0.5">
          <label for="exactW" class="text-xs text-surface-600-400">{t('resize.targetWidth')}</label>
          <input id="exactW" type="number" min="1" bind:value={targetWidth} class="input w-20" />
        </div>
        <div class="flex flex-col gap-0.5">
          <label for="exactH" class="text-xs text-surface-600-400">{t('resize.targetHeight')}</label>
          <input id="exactH" type="number" min="1" bind:value={targetHeight} class="input w-20" />
        </div>
      {:else if scaleMode === 'percent'}
        <div class="flex flex-wrap items-end gap-2">
          <div class="flex flex-col gap-0.5">
            <label for="scalePercent" class="text-xs text-surface-600-400">{t('resize.scalePercent')}</label>
            <SliderWithInput
              id="scalePercent"
              value={scalePercent}
              min={1}
              max={200}
              step={1}
              oninput={(v) => (scalePercent = v)}
              inputWidth="64px"
            />
          </div>
          <div class="flex flex-wrap gap-1 items-center pb-0.5">
            {#each PERCENT_PRESETS as pct (pct)}
              <button
                type="button"
                class="btn btn-sm {scalePercent === pct ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
                onclick={() => (scalePercent = pct)}
              >
                {pct}%
              </button>
            {/each}
          </div>
        </div>
      {:else if scaleMode === 'max'}
        <div class="flex flex-col gap-0.5">
          <label for="maxW" class="text-xs text-surface-600-400">{t('resize.maxWidth')}</label>
          <input id="maxW" type="number" min="1" bind:value={maxWidth} class="input w-20" />
        </div>
        <div class="flex flex-col gap-0.5">
          <label for="maxH" class="text-xs text-surface-600-400">{t('resize.maxHeight')}</label>
          <input id="maxH" type="number" min="1" bind:value={maxHeight} class="input w-20" />
        </div>
        <div class="flex flex-wrap gap-1 items-center">
          {#each PIXEL_PRESETS as px (px)}
            <button type="button" class="btn btn-sm preset-outlined-surface-200-800" onclick={() => applyPixelPreset(px)}>
              {px}px
            </button>
          {/each}
        </div>
      {:else if scaleMode === 'width'}
        <div class="flex flex-col gap-0.5">
          <label for="targetW" class="text-xs text-surface-600-400">{t('resize.targetWidth')}</label>
          <input id="targetW" type="number" min="1" bind:value={targetWidth} class="input w-20" />
        </div>
        <div class="flex flex-wrap gap-1 items-center">
          {#each PIXEL_PRESETS as px (px)}
            <button
              type="button"
              class="btn btn-sm {targetWidth === px ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
              onclick={() => applyPixelPreset(px)}
            >
              {px}px
            </button>
          {/each}
        </div>
      {:else if scaleMode === 'height'}
        <div class="flex flex-col gap-0.5">
          <label for="targetH" class="text-xs text-surface-600-400">{t('resize.targetHeight')}</label>
          <input id="targetH" type="number" min="1" bind:value={targetHeight} class="input w-20" />
        </div>
        <div class="flex flex-wrap gap-1 items-center">
          {#each PIXEL_PRESETS as px (px)}
            <button
              type="button"
              class="btn btn-sm {targetHeight === px ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
              onclick={() => applyPixelPreset(px)}
            >
              {px}px
            </button>
          {/each}
        </div>
      {:else if scaleMode === 'long'}
        <div class="flex flex-col gap-0.5">
          <label for="targetLong" class="text-xs text-surface-600-400">{t('resize.targetLong')}</label>
          <input id="targetLong" type="number" min="1" bind:value={targetLong} class="input w-20" />
        </div>
        <div class="flex flex-wrap gap-1 items-center">
          {#each PIXEL_PRESETS as px (px)}
            <button
              type="button"
              class="btn btn-sm {targetLong === px ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
              onclick={() => applyPixelPreset(px)}
            >
              {px}px
            </button>
          {/each}
        </div>
      {/if}
      <div class="flex flex-col gap-0.5">
        <label for="quality" class="text-xs text-surface-600-400">{t('common.quality')}</label>
        <SliderWithInput
          id="quality"
          value={quality}
          min={1}
          max={100}
          step={1}
          oninput={(v) => (quality = v)}
          inputWidth="64px"
        />
      </div>
    </div>
  </details>

  <section class="workspace-primary-actions">
    <button
      onclick={processFiles}
      disabled={processing || items.length === 0}
      class="btn preset-filled-primary-500 disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {processing ? t('common.processing') : t('resize.resize')}
    </button>
    <button onclick={clear} class="btn preset-outlined-surface-200-800">{t('common.clearAll')}</button>
  </section>

  {#if items.length > 0}
    <BatchResultsTable
      items={displayItems}
      onPreview={openPreview}
      onDownload={download}
      onDownloadAll={downloadAll}
      onRemove={removeItem}
    />
  {/if}

  <ToolFaqSection />

  <SliderComparePreview
    open={!!previewItem}
    item={previewItem}
    resultBlobUrl={previewBlobUrl}
    onClose={closePreview}
  />
</div>
