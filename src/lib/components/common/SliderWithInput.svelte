<script>
  /**
   * 滑轨 + 数字输入组合组件，支持拖拽与直接输入
   */
  let { value = 0, min = 0, max = 100, step = 1, id = '', inputWidth = '80px', oninput: onInput } = $props();

  function handleInput(e) {
    const v = Number(e.currentTarget.value);
    if (!Number.isNaN(v)) {
      const clamped = Math.max(min, Math.min(max, v));
      onInput?.(clamped);
    }
  }
</script>

<div class="slider-with-input">
  <input
    {id}
    type="range"
    {min}
    {max}
    {step}
    {value}
    oninput={handleInput}
    class="slider"
  />
  <input
    type="number"
    {min}
    {max}
    {step}
    {value}
    oninput={handleInput}
    class="input-num"
    style="width: {inputWidth}"
  />
</div>

<style>
  .slider-with-input {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }
  .slider {
    flex: 1;
    min-width: 0;
  }
  .input-num {
    flex-shrink: 0;
    min-height: 28px;
    text-align: center;
    padding: 3px 6px;
    border: 1px solid var(--ccw-border-contrast);
    border-radius: var(--ccw-radius-button);
    background: var(--ccw-bg-base);
    color: var(--ccw-text-primary);
    font-size: 0.8125rem;
    line-height: 1.35;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }
  .input-num:focus {
    border-color: var(--ccw-accent);
    outline: none;
    box-shadow: 0 0 0 1px var(--ccw-focus-ring);
  }
</style>
