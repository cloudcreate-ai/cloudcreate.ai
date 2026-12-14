<script>
  /**
   * 图片旋转与镜像
   */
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
  import { transformImage } from '$lib/imageTransform.js';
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
  import { buildRotateQuery, parseRotateQuery } from '$lib/urlParams/rotateQuery.js';

  const ROTATE_OPTIONS = [
    { value: 270, icon: '⟲', labelKey: 'rotate.90left' },
    { value: 90, icon: '⟳', labelKey: 'rotate.90right' },
    { value: 180, icon: '↻', labelKey: 'rotate.180deg' },
    { value: 0, icon: '', labelKey: 'rotate.0deg' },
  ];

  // 默认选中顺时针 90°，避免用户进入旋转页未改动时白执行一次 0° 重编码
  const defaults = { rotate: 90, flipH: false, flipV: false, targetFormat: '', quality: 85 };
  const saved = loadToolConfig('rotate', defaults);
  const validFormat = saved.targetFormat === '' || ENCODE_FORMATS.includes(saved.targetFormat) ? saved.targetFormat : '';

  let items = $state([]);
  let rotate = $state(ROTATE_OPTIONS.some((o) => o.value === saved.rotate) ? saved.rotate : 90);
  let flipH = $state(!!saved.flipH);
  let flipV = $state(!!saved.flipV);
  let targetFormat = $state(validFormat);
  let quality = $state(Math.min(100, Math.max(1, saved.quality ?? 85)));
  let processing = $state(false);
  let error = $state('');
  let idCounter = 0;
  let lastSyncedSearch = '';

  const previewTransform = $derived.by(() => {
    const parts = [];
    if (rotate) parts.push(`rotate(${rotate}deg)`);
    if (flipH) parts.push('scaleX(-1)');
    if (flipV) parts.push('scaleY(-1)');
    return parts.join(' ');
  });

  const displayItems = $derived(
    items.map((x) => {
      if (x.width == null || x.height == null || x.newWidth != null) return x;
      const swap = rotate === 90 || rotate === 270;
      return {
        ...x,
        estimatedWidth: swap ? x.height : x.width,
        estimatedHeight: swap ? x.width : x.height,
      };
    }),
  );

  $effect(() => saveToolConfig('rotate', { rotate, flipH, flipV, targetFormat, quality }));

  $effect(() => {
    if (!browser) return;
    const raw = $page.url.search;
    if (!hasUrlSearchParams(raw)) return;
    const norm = raw.startsWith('?') ? raw.slice(1) : raw;
    if (norm === lastSyncedSearch) return;
    const sp = searchStringToParams(raw);
    if ([...sp.keys()].length === 0) return;
    const p = parseRotateQuery(sp);
    if (p.rotate != null) rotate = p.rotate;
    if (p.flipH !== undefined) flipH = p.flipH;
    if (p.flipV !== undefined) flipV = p.flipV;
    if (p.quality != null) quality = p.quality;
    if (p.targetFormat !== undefined) targetFormat = p.targetFormat;
  });

  $effect(() => {
    if (!browser) return;
    void rotate;
    void flipH;
    void flipV;
    void targetFormat;
    void quality;
    const next = buildRotateQuery(rotate, flipH, flipV, targetFormat, quality).toString();
    const h = setTimeout(() => {
      lastSyncedSearch = next;
      replaceUrlSearchIfChanged(page, goto, next);
    }, URL_SYNC_DEBOUNCE_MS);
    return () => clearTimeout(h);
  });

  $effect(() => {
    void rotate;
    void flipH;
    void flipV;
    void targetFormat;
    void items;
    return registerAgentPrompt({
      templateKey: 'agentPrompt.imageRotate',
      getParams: () => ({
        currentUrl: get(page).url.href,
        transformSummary: `rotate ${rotate}° flipH=${flipH} flipV=${flipV}`,
        outputFormat: targetFormat || t('common.sameAsOriginal'),
        fileCount: String(items.length),
      }),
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

  function removeItem(target) {
    if (processing) return;
    if (target.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(target.previewUrl);
    if (previewItem?.id === target.id) closePreview();
    items = items.filter((x) => x.id !== target.id);
  }

  async function processFiles() {
    if (items.length === 0) {
      error = t('common.errAddOne');
      return;
    }
    error = '';
    processing = true;
    const opts = { rotate, flipH, flipV, targetFormat: targetFormat || undefined, quality };

    try {
      // 串行逐张处理，避免多张大图并发解码/编码导致内存峰值过高
      for (let i = 0; i < items.length; i += 1) {
        const current = items[i];
        items = items.map((x, idx) => (idx === i ? { ...x, status: 'processing', error: undefined } : x));
        const r = await transformImage(current.file, opts);
        const status = r?.error ? 'error' : r?.blob ? 'done' : 'pending';
        const newSize = r?.blob?.size;
        const ratio = current.size > 0 && newSize != null ? (1 - newSize / current.size) * 100 : null;
        items = items.map((x, idx) =>
          idx === i
            ? {
                ...x,
                status,
                error: r?.error,
                blob: r?.blob,
                outputName: r?.outputName,
                newSize,
                newWidth: r?.width,
                newHeight: r?.height,
                ratio,
              }
            : x,
        );
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
    } catch (e) {
      error = e?.message || 'Run failed';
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
    await downloadAsZip(done, 'rotated-images.zip');
  }

  function clear() {
    items.forEach((x) => x.previewUrl && URL.revokeObjectURL(x.previewUrl));
    items = [];
    error = '';
    closePreview();
  }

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

  onDestroy(() => {
    items.forEach((x) => x.previewUrl && URL.revokeObjectURL(x.previewUrl));
    if (previewBlobUrl?.startsWith('blob:')) URL.revokeObjectURL(previewBlobUrl);
  });
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') closePreview(); }} />

<div class="workspace-layout-operation">
  <ToolPageHeader titleKey="rotate.title" descKey="rotate.desc" />

  <section class="workspace-content-block">
    <FileDropZone onFilesAdd={addFiles} />
    {#if error}
      <p class="text-sm text-error-500 mt-2">{error}</p>
    {/if}
  </section>

  <details open class="card preset-outlined-surface-200-800 p-4 workspace-content-block">
    <summary class="cursor-pointer list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-2">
      <span class="font-medium">{t('common.options')}</span>
      <span class="text-surface-600-400 text-sm">
        {t(ROTATE_OPTIONS.find((o) => o.value === rotate)?.labelKey ?? 'rotate.0deg')}
        {flipH ? ` · ${t('rotate.flipH')}` : ''}{flipV ? ` · ${t('rotate.flipV')}` : ''}
        · {targetFormat ? targetFormat.toUpperCase() : t('common.sameAsOriginal')}
      </span>
    </summary>
    <div class="mt-3 pt-3 border-t border-surface-200-800 flex flex-wrap items-end gap-4">
      <div class="flex flex-col gap-1">
        <span class="text-xs text-surface-600-400">{t('rotate.rotation')}</span>
        <div class="flex flex-wrap gap-1.5" role="group" aria-label={t('rotate.rotation')}>
          {#each ROTATE_OPTIONS as opt (opt.value)}
            <button
              type="button"
              class="btn btn-sm {rotate === opt.value ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
              onclick={() => (rotate = opt.value)}
              aria-pressed={rotate === opt.value}
            >
              {#if opt.icon}<span>{opt.icon}</span>{/if}
              <span>{t(opt.labelKey)}</span>
            </button>
          {/each}
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <span class="text-xs text-surface-600-400">{t('rotate.flipH')} / {t('rotate.flipV')}</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            type="button"
            class="btn btn-sm {flipH ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
            onclick={() => (flipH = !flipH)}
            aria-pressed={flipH}
          >
            ⇄ {t('rotate.flipH')}
          </button>
          <button
            type="button"
            class="btn btn-sm {flipV ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
            onclick={() => (flipV = !flipV)}
            aria-pressed={flipV}
          >
            ⇅ {t('rotate.flipV')}
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-0.5">
        <label for="format" class="text-xs text-surface-600-400">{t('compress.outputFormat')}</label>
        <select id="format" bind:value={targetFormat} class="select w-auto min-w-28">
          <option value="">{t('common.sameAsOriginal')}</option>
          {#each ENCODE_FORMATS as fmt}
            <option value={fmt}>{fmt.toUpperCase()}</option>
          {/each}
        </select>
      </div>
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
      class="btn preset-filled-primary-500 disabled:opacity-60 disabled:cursor-not-allowed"
      onclick={processFiles}
      disabled={processing || items.length === 0}
    >
      {processing ? t('common.processing') : t('rotate.rotate')}
    </button>
    <button class="btn preset-outlined-surface-200-800" onclick={clear}>{t('common.clearAll')}</button>
  </section>

  {#if items.length > 0}
    <BatchResultsTable
      items={displayItems}
      previewTransform={previewTransform}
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
