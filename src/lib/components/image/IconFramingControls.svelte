<script>
  /**
   * 商店图标通用背景与安全区边距调节面板（Play Store / App Store / 全平台 App Icon 共用）。
   */
  import { BG_SWATCHES } from '$lib/storeIconEngine.js';
  import SliderWithInput from '$lib/components/common/SliderWithInput.svelte';

  /**
   * @type {{
   *   isZh: boolean,
   *   fitMode: 'cover' | 'contain',
   *   bgColor: string,
   *   paddingPercent: number,
   *   allowTransparent?: boolean,
   *   onChange?: () => void
   * }}
   */
  let {
    isZh,
    fitMode = $bindable('cover'),
    bgColor = $bindable('#ffffff'),
    paddingPercent = $bindable(0),
    allowTransparent = false,
    onChange,
  } = $props();

  const customHex = $derived(bgColor === 'transparent' ? '#ffffff' : bgColor);

  function setFit(mode) {
    if (fitMode === mode) return;
    fitMode = mode;
    onChange?.();
  }

  function setBg(value) {
    if (bgColor === value) return;
    bgColor = value;
    onChange?.();
  }

  function setPadding(val) {
    const next = Math.min(30, Math.max(0, Math.round(Number(val) || 0)));
    if (paddingPercent === next) return;
    paddingPercent = next;
    onChange?.();
  }
</script>

<div class="framing-bar card preset-outlined-surface-200-800 p-4 workspace-content-block">
  <div class="framing-group">
    <span class="framing-label">{isZh ? '裁切与适配' : 'Fit mode'}</span>
    <div class="framing-btn-row">
      <button
        type="button"
        class="btn btn-sm {fitMode === 'cover' ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
        onclick={() => setFit('cover')}
      >
        {isZh ? '填满裁方 (Cover)' : 'Fill square (Cover)'}
      </button>
      <button
        type="button"
        class="btn btn-sm {fitMode === 'contain' ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
        onclick={() => setFit('contain')}
      >
        {isZh ? '完整保留 (Contain)' : 'Fit inside (Contain)'}
      </button>
    </div>
  </div>

  <div class="framing-group">
    <span class="framing-label">
      {isZh
        ? allowTransparent
          ? '背景填充（可选透明）'
          : '背景底色（自动去除透明通道）'
        : allowTransparent
          ? 'Background (optional)'
          : 'Opaque background (removes alpha)'}
    </span>
    <div class="framing-swatch-row">
      {#if allowTransparent}
        <button
          type="button"
          class="swatch-btn swatch-transparent {bgColor === 'transparent' ? 'is-active' : ''}"
          title={isZh ? '透明背景' : 'Transparent'}
          aria-label={isZh ? '透明背景' : 'Transparent'}
          onclick={() => setBg('transparent')}
        ></button>
      {/if}
      {#each BG_SWATCHES as sw}
        <button
          type="button"
          class="swatch-btn {bgColor.toLowerCase() === sw.hex ? 'is-active' : ''}"
          style="background-color: {sw.hex};"
          title={isZh ? sw.labelZh : sw.labelEn}
          aria-label={isZh ? sw.labelZh : sw.labelEn}
          onclick={() => setBg(sw.hex)}
        ></button>
      {/each}
      <label class="color-picker-wrap" title={isZh ? '自定义背景色' : 'Custom color'}>
        <input
          type="color"
          class="color-picker-input"
          value={customHex}
          oninput={(e) => setBg(e.currentTarget.value)}
        />
        <span class="color-picker-code">{bgColor === 'transparent' ? (isZh ? '透明' : 'None') : bgColor.toUpperCase()}</span>
      </label>
    </div>
  </div>

  <div class="framing-group">
    <span class="framing-label">
      {isZh
        ? `安全留白（${paddingPercent}% · 满幅图标保持 0%，透明 Logo 可调 10%–18%）`
        : `Padding (${paddingPercent}% · 0% for full-bleed icons, 10%–18% for transparent logos)`}
    </span>
    <div class="framing-pad-row">
      <SliderWithInput
        id="icon-safe-padding"
        value={paddingPercent}
        min={0}
        max={30}
        step={1}
        oninput={setPadding}
        inputWidth="56px"
      />
      <div class="framing-btn-row">
        {#each [0, 10, 18] as preset}
          <button
            type="button"
            class="btn btn-sm {paddingPercent === preset ? 'preset-filled-primary-500' : 'preset-outlined-surface-200-800'}"
            onclick={() => setPadding(preset)}
          >
            {preset}%
          </button>
        {/each}
      </div>
    </div>
  </div>
</div>

<style>
  .framing-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 1rem 1.5rem;
  }
  .framing-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .framing-label {
    font-size: 0.75rem;
    color: var(--ccw-text-muted);
  }
  .framing-btn-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
  }
  .framing-swatch-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    min-height: 28px;
  }
  .swatch-btn {
    width: 24px;
    height: 24px;
    padding: 0;
    border-radius: var(--ccw-radius-button);
    border: 1px solid var(--ccw-border-contrast);
    cursor: pointer;
    transition: transform 120ms ease, box-shadow 120ms ease, border-color 120ms ease;
  }
  .swatch-btn:hover {
    border-color: var(--ccw-text-secondary);
  }
  .swatch-btn.is-active {
    border-color: var(--ccw-accent);
    box-shadow: 0 0 0 2px var(--ccw-focus-ring);
  }
  .swatch-transparent {
    background-image:
      linear-gradient(45deg, #555 25%, transparent 25%),
      linear-gradient(-45deg, #555 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, #555 75%),
      linear-gradient(-45deg, transparent 75%, #555 75%);
    background-size: 8px 8px;
    background-position: 0 0, 0 4px, 4px -4px, -4px 0;
    background-color: #2a2a2a;
  }
  .color-picker-wrap {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 24px;
    padding: 0 0.45rem 0 0.25rem;
    border: 1px solid var(--ccw-border-contrast);
    border-radius: var(--ccw-radius-button);
    background: var(--ccw-bg-base);
    cursor: pointer;
  }
  .color-picker-input {
    width: 16px;
    height: 16px;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }
  .color-picker-code {
    font-size: 0.72rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    color: var(--ccw-text-secondary);
  }
  .framing-pad-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
</style>
