/**
 * Play 商店图标生成 - 512×512、32 位 PNG（Google Play 列表图标）
 * 规范：sRGB、完整正方形、最大 1024KB。
 * 编码器不能写入 ICC，这里用浏览器把像素转到 sRGB，再插入 sRGB 块标记文件。
 */
import { fileToImageData, encodeImage } from './imageProcessor.js';

const PLAY_STORE_SIZE = 512;
/** Play 上限：1024KB = 1024×1024 字节 */
export const PLAY_ICON_MAX_BYTES = 1024 * 1024;
export const PLAY_ICON_TOO_LARGE = 'play-icon-too-large';

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
/** 与 sRGB 块冲突或重复的色彩块，写入前去掉 */
const COLOR_CHUNKS_TO_DROP = new Set(['sRGB', 'iCCP', 'gAMA', 'cHRM', 'cICP']);

/** 超出体积上限，页面不应提供下载 */
export class PlayStoreIconTooLargeError extends Error {
  /**
   * @param {number} size 最后一次编码的字节数
   */
  constructor(size) {
    super(PLAY_ICON_TOO_LARGE);
    this.name = 'PlayStoreIconTooLargeError';
    this.code = PLAY_ICON_TOO_LARGE;
    this.size = size;
  }
}

/** CRC-32（PNG 块校验） */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** 标准 sRGB 块：渲染意图 0（感知） */
function srgbChunk() {
  const typeAndData = new Uint8Array([115, 82, 71, 66, 0]);
  const crc = crc32(typeAndData);
  const out = new Uint8Array(13);
  const view = new DataView(out.buffer);
  view.setUint32(0, 1);
  out.set(typeAndData, 4);
  view.setUint32(9, crc);
  return out;
}

const SRGB_CHUNK = srgbChunk();

function toBytes(buffer) {
  if (buffer instanceof Uint8Array) {
    return buffer.byteOffset === 0 && buffer.byteLength === buffer.buffer.byteLength
      ? buffer
      : buffer.slice();
  }
  return new Uint8Array(buffer);
}

function readUint32(bytes, offset) {
  return new DataView(bytes.buffer, bytes.byteOffset + offset, 4).getUint32(0);
}

/**
 * 给 PNG 打上 sRGB 标记。浏览器 PNG 编码器不写 ICC，sRGB 块是文件级声明。
 * @param {Uint8Array|ArrayBuffer} buffer
 * @returns {Uint8Array}
 */
export function tagPngAsSrgb(buffer) {
  const src = toBytes(buffer);
  if (src.length < 8 || !PNG_SIGNATURE.every((b, i) => src[i] === b)) {
    throw new Error('PNG 编码结果无效');
  }
  /** @type {Uint8Array[]} */
  const chunks = [];
  let offset = 8;
  while (offset + 12 <= src.length) {
    const len = readUint32(src, offset);
    const end = offset + 12 + len;
    if (end > src.length) throw new Error('PNG 块被截断');
    const type = String.fromCharCode(src[offset + 4], src[offset + 5], src[offset + 6], src[offset + 7]);
    if (!COLOR_CHUNKS_TO_DROP.has(type)) chunks.push(src.subarray(offset, end));
    offset = end;
    if (type === 'IEND') break;
  }
  /** @type {Uint8Array[]} */
  const outChunks = [];
  let tagged = false;
  for (const chunk of chunks) {
    outChunks.push(chunk);
    const type = String.fromCharCode(chunk[4], chunk[5], chunk[6], chunk[7]);
    if (type === 'IHDR') {
      outChunks.push(SRGB_CHUNK);
      tagged = true;
    }
  }
  if (!tagged) throw new Error('PNG 缺少 IHDR');
  let total = PNG_SIGNATURE.length;
  for (const chunk of outChunks) total += chunk.length;
  const out = new Uint8Array(total);
  out.set(PNG_SIGNATURE, 0);
  let pos = PNG_SIGNATURE.length;
  for (const chunk of outChunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}

/**
 * 降低色阶后再做无损 RGBA 编码，使文件变小，同时保持 8 位 RGBA（32 位 PNG）。
 * @param {ImageData} imageData
 * @param {number} rgbBits
 * @param {number} alphaBits
 */
function quantizeChannels(imageData, rgbBits, alphaBits) {
  const src = imageData.data;
  const data = new Uint8ClampedArray(src.length);
  const rgbMax = (1 << rgbBits) - 1;
  const alphaMax = (1 << alphaBits) - 1;
  for (let i = 0; i < src.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      data[i + c] = Math.round(Math.round((src[i + c] / 255) * rgbMax) * (255 / rgbMax));
    }
    data[i + 3] =
      alphaBits >= 8
        ? src[i + 3]
        : Math.round(Math.round((src[i + 3] / 255) * alphaMax) * (255 / alphaMax));
  }
  return new ImageData(data, imageData.width, imageData.height);
}

/**
 * 先无损编码；超过 1024KB 则逐步降低色阶再编码。仍放不下就抛错，不返回文件。
 * @param {ImageData} imageData
 * @returns {Promise<Uint8Array>}
 */
export async function encodePlayPng(imageData) {
  /** @type {Array<() => ImageData>} */
  const attemptFactories = [
    () => imageData,
    () => quantizeChannels(imageData, 6, 8),
    () => quantizeChannels(imageData, 5, 8),
    () => quantizeChannels(imageData, 4, 8),
    () => quantizeChannels(imageData, 4, 4),
    () => quantizeChannels(imageData, 3, 2),
    () => quantizeChannels(imageData, 2, 1),
  ];
  let lastSize = 0;
  for (const makeFrame of attemptFactories) {
    const frame = makeFrame();
    const { buffer } = await encodeImage(frame, 'png');
    const tagged = tagPngAsSrgb(buffer);
    lastSize = tagged.byteLength;
    if (lastSize <= PLAY_ICON_MAX_BYTES) return tagged;
  }
  throw new PlayStoreIconTooLargeError(lastSize);
}

/** 从 ImageData 裁剪中心正方形 */
function cropCenterSquare(imageData) {
  const w = imageData.width;
  const h = imageData.height;
  const s = Math.min(w, h);
  const x0 = Math.floor((w - s) / 2);
  const y0 = Math.floor((h - s) / 2);
  const dst = new ImageData(s, s);
  const srcData = imageData.data;
  const dstData = dst.data;
  for (let dy = 0; dy < s; dy++) {
    const srcRow = (y0 + dy) * w * 4;
    const dstRow = dy * s * 4;
    for (let dx = 0; dx < s * 4; dx++) {
      dstData[dstRow + dx] = srcData[srcRow + x0 * 4 + dx];
    }
  }
  return dst;
}

/** 把已是 sRGB 的像素缩放到目标边长 */
function scaleImageData(imageData, newSize) {
  const w = imageData.width;
  const h = imageData.height;
  if (w === newSize && h === newSize) return imageData;
  const src = document.createElement('canvas');
  src.width = w;
  src.height = h;
  src.getContext('2d', { colorSpace: 'srgb' }).putImageData(imageData, 0, 0);
  const dst = document.createElement('canvas');
  dst.width = newSize;
  dst.height = newSize;
  const ctx = dst.getContext('2d', { colorSpace: 'srgb' });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, w, h, 0, 0, newSize, newSize);
  return ctx.getImageData(0, 0, newSize, newSize);
}

/**
 * 用浏览器解码并转到 sRGB。失败时退回字节解码，像素按 sRGB 使用。
 * @param {File} file
 */
export async function decodeToSrgbImageData(file) {
  try {
    const bitmap = await createImageBitmap(file, {
      colorSpace: 'srgb',
      colorSpaceConversion: 'default',
      imageOrientation: 'none',
      premultiplyAlpha: 'none',
    });
    try {
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true });
      ctx.drawImage(bitmap, 0, 0);
      return ctx.getImageData(0, 0, bitmap.width, bitmap.height);
    } finally {
      bitmap.close();
    }
  } catch {
    return fileToImageData(file);
  }
}

/**
 * 生成 Play 商店图标（512×512、sRGB、不超过 1024KB 的 PNG）
 * @param {File} file - 输入图片
 * @returns {Promise<{ blob: Blob, name: string }>}
 */
export async function generatePlayStoreIcon(file) {
  const imageData = await decodeToSrgbImageData(file);
  const square = cropCenterSquare(imageData);
  const scaled = scaleImageData(square, PLAY_STORE_SIZE);
  const bytes = await encodePlayPng(scaled);
  const blob = new Blob([bytes], { type: 'image/png' });
  const base = file.name.replace(/\.[^.]+$/, '') || 'icon';
  const name = `${base}-512.png`;
  return { blob, name };
}
