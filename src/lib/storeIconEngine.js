/**
 * 商店图标与宣传图统一前端渲染引擎：
 * - 支持填充模式（cover / contain / blur）
 * - 支持自定义背景色 / 去透明通道（opaque）与安全区边距（paddingPercent）
 * - 支持 Google Play 512×512 sRGB ≤1024KB、App Store 1024×1024 不透明 PNG
 * - 支持一键打包 Xcode AppIcon.appiconset、Android mipmap + Adaptive Icon、Web/PWA 与全平台 ZIP
 * - 支持 Google Play 置顶图 (1024×500) 与 App Store / Play Store / Chrome 商店截图导出
 */
import JSZip from 'jszip';
import {
  ANDROID_MIPMAP_SPECS,
  IOS_APP_ICON_SIZES,
  STORE_GRAPHIC_PRESETS,
  WEB_APP_ICON_SPECS,
  buildAndroidAdaptiveXml,
  buildXcodeContentsJson,
  computeFramedDrawRect,
  normalizeHexColor,
} from '@cloudcreate/core/store-assets';
import { encodeImage } from './imageProcessor.js';
import { decodeToSrgbImageData, encodePlayPng, tagPngAsSrgb } from './playStoreIcon.js';

export { STORE_GRAPHIC_PRESETS };

export const BG_SWATCHES = Object.freeze([
  { id: 'white', hex: '#ffffff', labelEn: 'White', labelZh: '白色' },
  { id: 'black', hex: '#000000', labelEn: 'Black', labelZh: '纯黑' },
  { id: 'slate', hex: '#111827', labelEn: 'Dark Slate', labelZh: '深灰' },
  { id: 'blue', hex: '#0a84ff', labelEn: 'Blue', labelZh: '蓝色' },
  { id: 'indigo', hex: '#4f46e5', labelEn: 'Indigo', labelZh: '靛蓝' },
]);

/**
 * 将 File 解码为 sRGB HTMLCanvasElement，方便一次解码多次高效缩放导出。
 * @param {File} file
 */
export async function decodeFileToSrgbCanvas(file) {
  const imageData = await decodeToSrgbImageData(file);
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * 将源 Canvas 渲染为指定尺寸（支持 cover / contain / blur 模糊铺底、背景色与安全留白）。
 * @param {HTMLCanvasElement} srcCanvas
 * @param {number} targetW
 * @param {number} targetH
 * @param {{
 *   fitMode?: 'cover' | 'contain' | 'blur',
 *   paddingPercent?: number,
 *   bgColor?: string,
 *   opaque?: boolean
 * }} [options]
 */
export function renderFramedImageData(srcCanvas, targetW, targetH, options = {}) {
  const fitMode = options.fitMode || 'cover';
  const opaque = Boolean(options.opaque);
  const transparentAllowed = !opaque && options.bgColor === 'transparent';
  const safeBg = normalizeHexColor(options.bgColor, '#ffffff');
  const paddingPercent = Math.min(35, Math.max(0, Number(options.paddingPercent) || 0));

  const dst = document.createElement('canvas');
  dst.width = targetW;
  dst.height = targetH;
  const ctx = dst.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (fitMode === 'blur') {
    // 1) 先铺底色防透明穿透
    ctx.fillStyle = safeBg;
    ctx.fillRect(0, 0, targetW, targetH);
    // 2) 用 cover + 模糊绘制铺底背景
    const bgRect = computeFramedDrawRect(srcCanvas.width, srcCanvas.height, targetW, targetH, {
      fitMode: 'cover',
      paddingPercent: 0,
    });
    ctx.save();
    const blurPx = Math.max(16, Math.round(Math.min(targetW, targetH) * 0.045));
    ctx.filter = `blur(${blurPx}px) brightness(0.75)`;
    const bleed = blurPx * 2;
    ctx.drawImage(
      srcCanvas,
      bgRect.sx,
      bgRect.sy,
      bgRect.sw,
      bgRect.sh,
      -bleed,
      -bleed,
      targetW + bleed * 2,
      targetH + bleed * 2,
    );
    ctx.restore();
    // 3) 前景按 contain 完整居中绘制，带轻柔阴影
    const fgRect = computeFramedDrawRect(srcCanvas.width, srcCanvas.height, targetW, targetH, {
      fitMode: 'contain',
      paddingPercent,
    });
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = Math.max(12, Math.round(Math.min(targetW, targetH) * 0.03));
    ctx.shadowOffsetY = Math.max(4, Math.round(Math.min(targetW, targetH) * 0.01));
    ctx.drawImage(
      srcCanvas,
      fgRect.sx,
      fgRect.sy,
      fgRect.sw,
      fgRect.sh,
      fgRect.dx,
      fgRect.dy,
      fgRect.dw,
      fgRect.dh,
    );
    ctx.restore();
  } else {
    if (!transparentAllowed) {
      ctx.fillStyle = safeBg;
      ctx.fillRect(0, 0, targetW, targetH);
    }
    const rect = computeFramedDrawRect(srcCanvas.width, srcCanvas.height, targetW, targetH, {
      fitMode: fitMode === 'contain' ? 'contain' : 'cover',
      paddingPercent,
    });
    ctx.drawImage(
      srcCanvas,
      rect.sx,
      rect.sy,
      rect.sw,
      rect.sh,
      rect.dx,
      rect.dy,
      rect.dw,
      rect.dh,
    );
  }

  return ctx.getImageData(0, 0, targetW, targetH);
}

/**
 * 编码为带 sRGB 块的 PNG Uint8Array。
 * @param {ImageData} imageData
 * @param {{ enforcePlayLimit?: boolean }} [options]
 */
async function encodeSrgbPngBytes(imageData, options = {}) {
  if (options.enforcePlayLimit) {
    return encodePlayPng(imageData);
  }
  const { buffer } = await encodeImage(imageData, 'png');
  return tagPngAsSrgb(buffer);
}

/**
 * 生成 Google Play 512×512 图标（支持底色、边距、适配模式，严格 sRGB PNG ≤1024KB）。
 * @param {File} file
 * @param {{ fitMode?: 'cover'|'contain', paddingPercent?: number, bgColor?: string }} [options]
 */
export async function generateFramedPlayStoreIcon(file, options = {}) {
  const srcCanvas = await decodeFileToSrgbCanvas(file);
  const imageData = renderFramedImageData(srcCanvas, 512, 512, {
    fitMode: options.fitMode || 'cover',
    paddingPercent: options.paddingPercent ?? 0,
    bgColor: options.bgColor ?? 'transparent',
    opaque: false,
  });
  const bytes = await encodeSrgbPngBytes(imageData, { enforcePlayLimit: true });
  const blob = new Blob([bytes], { type: 'image/png' });
  const base = file.name.replace(/\.[^.]+$/, '') || 'icon';
  return { blob, name: `${base}-playstore-512.png`, width: 512, height: 512 };
}

/**
 * 生成 Apple App Store 1024×1024 图标（强制不透明 PNG、自定义底色、边距、适配模式）。
 * @param {File} file
 * @param {{ fitMode?: 'cover'|'contain', paddingPercent?: number, bgColor?: string }} [options]
 */
export async function generateFramedAppStoreIcon(file, options = {}) {
  const srcCanvas = await decodeFileToSrgbCanvas(file);
  const imageData = renderFramedImageData(srcCanvas, 1024, 1024, {
    fitMode: options.fitMode || 'cover',
    paddingPercent: options.paddingPercent ?? 0,
    bgColor: options.bgColor && options.bgColor !== 'transparent' ? options.bgColor : '#ffffff',
    opaque: true,
  });
  const bytes = await encodeSrgbPngBytes(imageData);
  const blob = new Blob([bytes], { type: 'image/png' });
  const base = file.name.replace(/\.[^.]+$/, '') || 'icon';
  return { blob, name: `${base}-appstore-1024.png`, width: 1024, height: 1024 };
}

/**
 * 生成 Xcode 可直接拖入的 AppIcon.appiconset ZIP 包。
 * @param {File} file
 * @param {{ fitMode?: 'cover'|'contain', paddingPercent?: number, bgColor?: string, includeLegacy?: boolean }} [options]
 */
export async function generateXcodeAppIconZip(file, options = {}) {
  const srcCanvas = await decodeFileToSrgbCanvas(file);
  const zip = new JSZip();
  const folder = zip.folder('AppIcon.appiconset');
  const includeLegacy = options.includeLegacy !== false;
  const opaqueBg = options.bgColor && options.bgColor !== 'transparent' ? options.bgColor : '#ffffff';
  const list = includeLegacy
    ? IOS_APP_ICON_SIZES
    : IOS_APP_ICON_SIZES.filter((x) => x.size === 1024);

  /** @type {Map<number, Uint8Array>} */
  const cache = new Map();
  for (const item of list) {
    let bytes = cache.get(item.size);
    if (!bytes) {
      const imageData = renderFramedImageData(srcCanvas, item.size, item.size, {
        fitMode: options.fitMode || 'cover',
        paddingPercent: options.paddingPercent ?? 0,
        bgColor: opaqueBg,
        opaque: true,
      });
      bytes = await encodeSrgbPngBytes(imageData);
      cache.set(item.size, bytes);
    }
    folder.file(item.filename, bytes);
  }
  folder.file('Contents.json', JSON.stringify(buildXcodeContentsJson({ includeLegacy }), null, 2));
  const blob = await zip.generateAsync({ type: 'blob' });
  const base = file.name.replace(/\.[^.]+$/, '') || 'app';
  return { blob, name: `${base}-xcode-appiconset.zip`, fileCount: list.length + 1 };
}

/**
 * 生成 Android Play Store + mipmap-* + Adaptive Icon ZIP 包。
 * @param {File} file
 * @param {{ fitMode?: 'cover'|'contain', paddingPercent?: number, bgColor?: string, includeAdaptive?: boolean }} [options]
 */
export async function generateAndroidIconZip(file, options = {}) {
  const srcCanvas = await decodeFileToSrgbCanvas(file);
  const zip = new JSZip();
  const includeAdaptive = options.includeAdaptive !== false;
  const bgColor = options.bgColor ?? 'transparent';
  const adaptiveBgHex = normalizeHexColor(bgColor === 'transparent' ? '#ffffff' : bgColor, '#ffffff');
  let fileCount = 0;

  // 1) Play Store 512×512
  const playData = renderFramedImageData(srcCanvas, 512, 512, {
    fitMode: options.fitMode || 'cover',
    paddingPercent: options.paddingPercent ?? 0,
    bgColor,
    opaque: false,
  });
  zip.file('playstore-icon-512.png', await encodeSrgbPngBytes(playData, { enforcePlayLimit: true }));
  fileCount++;

  // 2) mipmap legacy + adaptive foreground
  for (const spec of ANDROID_MIPMAP_SPECS) {
    const legacyData = renderFramedImageData(srcCanvas, spec.legacySize, spec.legacySize, {
      fitMode: options.fitMode || 'cover',
      paddingPercent: options.paddingPercent ?? 0,
      bgColor,
      opaque: false,
    });
    zip.file(`res/${spec.folder}/ic_launcher.png`, await encodeSrgbPngBytes(legacyData));
    fileCount++;

    if (includeAdaptive) {
      // Android Adaptive Icon 规范：总画布 108dp，可视区域为中心 72dp（每侧 18dp = 16.67% 动效出血）
      const adaptivePad = Math.min(38, 16.67 + (options.paddingPercent ?? 0) * (72 / 108));
      const fgData = renderFramedImageData(srcCanvas, spec.adaptiveSize, spec.adaptiveSize, {
        fitMode: options.fitMode || 'cover',
        paddingPercent: adaptivePad,
        bgColor: 'transparent',
        opaque: false,
      });
      zip.file(`res/${spec.folder}/ic_launcher_foreground.png`, await encodeSrgbPngBytes(fgData));
      fileCount++;
    }
  }

  if (includeAdaptive) {
    const { icLauncherXml, icLauncherBackgroundXml } = buildAndroidAdaptiveXml(adaptiveBgHex);
    zip.file('res/mipmap-anydpi-v26/ic_launcher.xml', icLauncherXml);
    zip.file('res/values/ic_launcher_background.xml', icLauncherBackgroundXml);
    fileCount += 2;
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const base = file.name.replace(/\.[^.]+$/, '') || 'app';
  return { blob, name: `${base}-android-icons.zip`, fileCount };
}

/**
 * 全平台 App Icon 一键打包（iOS AppIcon.appiconset + Google Play 512 + Android mipmap/Adaptive + Web/PWA）。
 * @param {File} file
 * @param {{
 *   fitMode?: 'cover'|'contain',
 *   paddingPercent?: number,
 *   bgColor?: string,
 *   includeIos?: boolean,
 *   includeIosLegacy?: boolean,
 *   includePlayStore?: boolean,
 *   includeAndroidMipmap?: boolean,
 *   includeAndroidAdaptive?: boolean,
 *   includeWeb?: boolean
 * }} [options]
 */
export async function generateAllPlatformAppIconZip(file, options = {}) {
  const srcCanvas = await decodeFileToSrgbCanvas(file);
  const zip = new JSZip();
  const fitMode = options.fitMode || 'cover';
  const paddingPercent = options.paddingPercent ?? 0;
  const bgColor = options.bgColor ?? '#ffffff';
  const opaqueBg = bgColor === 'transparent' ? '#ffffff' : bgColor;
  const adaptiveBgHex = normalizeHexColor(opaqueBg, '#ffffff');
  let fileCount = 0;

  if (options.includeIos !== false) {
    const includeLegacy = options.includeIosLegacy !== false;
    const list = includeLegacy
      ? IOS_APP_ICON_SIZES
      : IOS_APP_ICON_SIZES.filter((x) => x.size === 1024);
    /** @type {Map<number, Uint8Array>} */
    const cache = new Map();
    for (const item of list) {
      let bytes = cache.get(item.size);
      if (!bytes) {
        const imageData = renderFramedImageData(srcCanvas, item.size, item.size, {
          fitMode,
          paddingPercent,
          bgColor: opaqueBg,
          opaque: true,
        });
        bytes = await encodeSrgbPngBytes(imageData);
        cache.set(item.size, bytes);
      }
      zip.file(`ios/AppIcon.appiconset/${item.filename}`, bytes);
      fileCount++;
    }
    zip.file(
      'ios/AppIcon.appiconset/Contents.json',
      JSON.stringify(buildXcodeContentsJson({ includeLegacy }), null, 2),
    );
    fileCount++;
  }

  if (options.includePlayStore !== false) {
    const playData = renderFramedImageData(srcCanvas, 512, 512, {
      fitMode,
      paddingPercent,
      bgColor,
      opaque: false,
    });
    zip.file(
      'android/playstore-icon-512.png',
      await encodeSrgbPngBytes(playData, { enforcePlayLimit: true }),
    );
    fileCount++;
  }

  if (options.includeAndroidMipmap !== false) {
    for (const spec of ANDROID_MIPMAP_SPECS) {
      const legacyData = renderFramedImageData(srcCanvas, spec.legacySize, spec.legacySize, {
        fitMode,
        paddingPercent,
        bgColor,
        opaque: false,
      });
      zip.file(`android/res/${spec.folder}/ic_launcher.png`, await encodeSrgbPngBytes(legacyData));
      fileCount++;

      if (options.includeAndroidAdaptive !== false) {
        const adaptivePad = Math.min(38, 16.67 + paddingPercent * (72 / 108));
        const fgData = renderFramedImageData(srcCanvas, spec.adaptiveSize, spec.adaptiveSize, {
          fitMode,
          paddingPercent: adaptivePad,
          bgColor: 'transparent',
          opaque: false,
        });
        zip.file(
          `android/res/${spec.folder}/ic_launcher_foreground.png`,
          await encodeSrgbPngBytes(fgData),
        );
        fileCount++;
      }
    }
    if (options.includeAndroidAdaptive !== false) {
      const { icLauncherXml, icLauncherBackgroundXml } = buildAndroidAdaptiveXml(adaptiveBgHex);
      zip.file('android/res/mipmap-anydpi-v26/ic_launcher.xml', icLauncherXml);
      zip.file('android/res/values/ic_launcher_background.xml', icLauncherBackgroundXml);
      fileCount += 2;
    }
  }

  if (options.includeWeb !== false) {
    for (const spec of WEB_APP_ICON_SPECS) {
      const webData = renderFramedImageData(srcCanvas, spec.size, spec.size, {
        fitMode,
        paddingPercent,
        bgColor,
        opaque: spec.size === 180,
      });
      zip.file(`web/${spec.filename}`, await encodeSrgbPngBytes(webData));
      fileCount++;
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const base = file.name.replace(/\.[^.]+$/, '') || 'app';
  return { blob, name: `${base}-app-icons.zip`, fileCount };
}

/**
 * 生成 Android Adaptive Icon 真实 72dp 可视区预览图（由 108dp 背景层 + 前景层合成后截取中心 72dp）。
 * @param {File} file
 * @param {{ fitMode?: 'cover'|'contain', paddingPercent?: number, bgColor?: string }} [options]
 */
export async function generateAndroidAdaptivePreview(file, options = {}) {
  const srcCanvas = await decodeFileToSrgbCanvas(file);
  const fullSize = 324; // 108dp @ xxhdpi
  const viewportSize = 216; // center 72dp @ xxhdpi
  const offset = (fullSize - viewportSize) / 2; // 54px = 18dp bleed per side
  const bgColor = options.bgColor ?? 'transparent';
  const adaptiveBgHex = normalizeHexColor(bgColor === 'transparent' ? '#ffffff' : bgColor, '#ffffff');
  const adaptivePad = Math.min(38, 16.67 + (options.paddingPercent ?? 0) * (72 / 108));

  const fullData = renderFramedImageData(srcCanvas, fullSize, fullSize, {
    fitMode: options.fitMode || 'cover',
    paddingPercent: adaptivePad,
    bgColor: adaptiveBgHex,
    opaque: true,
  });

  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = fullSize;
  fullCanvas.height = fullSize;
  fullCanvas.getContext('2d', { colorSpace: 'srgb' }).putImageData(fullData, 0, 0);

  const viewCanvas = document.createElement('canvas');
  viewCanvas.width = viewportSize;
  viewCanvas.height = viewportSize;
  const vctx = viewCanvas.getContext('2d', { colorSpace: 'srgb' });
  vctx.drawImage(fullCanvas, offset, offset, viewportSize, viewportSize, 0, 0, viewportSize, viewportSize);
  const viewData = vctx.getImageData(0, 0, viewportSize, viewportSize);

  const bytes = await encodeSrgbPngBytes(viewData);
  return { blob: new Blob([bytes], { type: 'image/png' }), width: viewportSize, height: viewportSize };
}

/**
 * 导出单张商店宣传图 / 置顶图 / 截图（支持 Feature Graphic 1024×500 及各大商店预设）。
 * @param {File} file
 * @param {typeof STORE_GRAPHIC_PRESETS[number]} preset
 * @param {{
 *   fitMode?: 'cover'|'contain'|'blur',
 *   paddingPercent?: number,
 *   bgColor?: string,
 *   format?: 'png'|'jpeg',
 *   quality?: number,
 *   landscape?: boolean
 * }} [options]
 */
export async function generateStoreGraphic(file, preset, options = {}) {
  const srcCanvas = await decodeFileToSrgbCanvas(file);
  const swap = Boolean(options.landscape) && preset.height > preset.width;
  const width = swap ? preset.height : preset.width;
  const height = swap ? preset.width : preset.height;
  const format = options.format === 'jpeg' ? 'jpeg' : 'png';
  const quality = Math.min(100, Math.max(50, Number(options.quality) || 90));

  const imageData = renderFramedImageData(srcCanvas, width, height, {
    fitMode: options.fitMode || 'cover',
    paddingPercent: options.paddingPercent ?? 0,
    bgColor: options.bgColor && options.bgColor !== 'transparent' ? options.bgColor : '#111827',
    opaque: true,
  });

  let blob;
  if (format === 'jpeg') {
    const { buffer } = await encodeImage(imageData, 'jpeg', quality);
    blob = new Blob([buffer], { type: 'image/jpeg' });
  } else {
    const bytes = await encodeSrgbPngBytes(imageData);
    blob = new Blob([bytes], { type: 'image/png' });
  }

  const base = file.name.replace(/\.[^.]+$/, '') || 'store-graphic';
  const ext = format === 'jpeg' ? 'jpg' : 'png';
  const name = `${base}-${preset.id}-${width}x${height}.${ext}`;
  const sizeOk = !preset.maxSizeKb || blob.size <= preset.maxSizeKb * 1024;
  return { blob, name, width, height, format, sizeOk };
}
