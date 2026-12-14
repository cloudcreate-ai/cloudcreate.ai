/**
 * Svelte 5 响应式语言状态容器。
 * 让 t(key) 读取 $state 字段，从而在浏览器切语言时自动驱动全站模板实时更新，
 * 同时在服务端同步 SSR 渲染阶段也能按当前路由 locale 正确输出中/英文 HTML。
 */
export const localeState = $state({ current: 'en' });
