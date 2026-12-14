/**
 * 页面级结构化数据配置（FAQ / HowTo）与对应可见 FAQ 数据源。
 * 页面底部的可见 FAQ 与 JSON-LD 共用同一份数据，保证与页面真实能力 100% 一致。
 */

/**
 * @typedef {{ question: string, answer: string }} FaqItem
 */

/** @type {Record<string, (lang: 'en'|'zh') => FaqItem[]>} */
const ROUTE_FAQS = {
  '/image/resize': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '支持哪些图片缩放（Image Scaling）模式？',
            answer:
              '支持按百分比缩放、限制最大宽/高、限制长边、以及精确指定目标宽高，保持纵横比或按需裁定尺寸，并可同时批量处理多张图片。',
          },
          {
            question: '缩放后的图片会上传到服务器吗？',
            answer:
              '不会。所有图片解码、缩放和重新编码都在你的浏览器本地完成，支持导出为原格式或转换为 JPEG、PNG、WebP、AVIF。',
          },
          {
            question: '如何批量缩放并一次性下载所有结果？',
            answer:
              '一次拖入多张图片、选好缩放模式与质量后点击处理，完成后可单张下载或一键打包为 ZIP 下载全部图片。',
          },
        ]
      : [
          {
            question: 'Which image scaling and resize modes are supported?',
            answer:
              'You can scale images by percentage, cap max width or height, fit the long edge, or set exact pixel dimensions—individually or in a batch.',
          },
          {
            question: 'Are my images uploaded to a server when scaling?',
            answer:
              'No. Image decoding, scaling, and encoding run 100% locally in your browser. You can keep the original format or export to JPEG, PNG, WebP, or AVIF.',
          },
          {
            question: 'Can I batch scale multiple images at once?',
            answer:
              'Yes. Drop multiple images, apply the same scaling rule across the queue, preview each result, and download all resized images together as a ZIP.',
          },
        ],

  '/image/rotate': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '支持哪些旋转角度和翻转方式？',
            answer:
              '支持 90°、180°、270° 旋转，以及水平镜像翻转（Flip H）和垂直镜像翻转（Flip V），并可组合使用。',
          },
          {
            question: '可以一次批量旋转多张图片吗？',
            answer:
              '可以。拖入多张 JPG、PNG、WebP 或 AVIF 图片后统一设置旋转与镜像方向，一次处理并打包下载，全程本地执行不上传。',
          },
          {
            question: '旋转图片时可以顺便转换格式或调节质量吗？',
            answer:
              '可以。默认保持原格式，也可以在导出时切换输出格式并调节压缩质量。',
          },
        ]
      : [
          {
            question: 'What rotation angles and flip options are available?',
            answer:
              'You can rotate images by 90°, 180°, or 270°, flip horizontally or vertically, or combine rotation and mirroring in a single pass.',
          },
          {
            question: 'Can I batch rotate multiple pictures without uploading?',
            answer:
              'Yes. Drop multiple JPG, PNG, WebP, or AVIF files to rotate or flip them all at once directly in your browser and download them individually or as a ZIP.',
          },
          {
            question: 'Can I keep the original format when rotating?',
            answer:
              'Yes. By default the tool keeps each image’s original format, or you can convert to JPEG, PNG, WebP, or AVIF and adjust output quality.',
          },
        ],

  '/image/playstore': (lang) =>
    lang === 'zh'
      ? [
          {
            question: 'Google Play Console 应用图标有什么硬性要求？',
            answer:
              'Google Play 要求高分辨率应用图标为 512×512 像素的 32 位 PNG，使用 sRGB 色彩空间，且文件体积不超过 1024 KB。',
          },
          {
            question: '原图不是正方形或体积太大怎么办？',
            answer:
              '工具会自动按居中裁方并缩放到 512×512，转为标准 sRGB PNG，并在超过 1024 KB 时自动优化色深/压缩确保可直接通过 Play Console 上传。',
          },
          {
            question: '图标会在本地生成吗？支持哪些输入格式？',
            answer:
              '全部在浏览器本地生成，不上传任何设计稿。支持 JPEG、PNG、WebP、AVIF 等常见图片格式作为源图。',
          },
        ]
      : [
          {
            question: 'What are the Google Play Console app icon requirements?',
            answer:
              'Google Play requires a 512×512 px 32-bit PNG icon in the sRGB color space with a maximum file size of 1024 KB.',
          },
          {
            question: 'What if my source artwork is non-square or larger than 1024 KB?',
            answer:
              'The generator automatically center-crops your image to a 1:1 square, resizes it to 512×512, outputs sRGB PNG, and ensures the exported file stays under 1024 KB.',
          },
          {
            question: 'Does this Google Play icon generator upload my design?',
            answer:
              'No. Everything runs locally in your browser—your source PNG, JPEG, WebP, or AVIF artwork never leaves your device.',
          },
        ],

  '/image/compress': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '图片会上传到服务器吗？',
            answer: '该工具优先在浏览器本地处理文件。',
          },
          {
            question: '压缩后可以保持清晰度吗？',
            answer: '可以通过质量和格式参数平衡体积与清晰度。',
          },
        ]
      : [
          {
            question: 'Are images uploaded to a server?',
            answer: 'This tool processes files in the browser first.',
          },
          {
            question: 'Can I keep good quality after compression?',
            answer: 'You can balance file size and clarity with quality and format settings.',
          },
        ],

  '/image/convert': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '支持哪些图片格式互转？',
            answer: '常见格式如 PNG、JPEG、WebP、AVIF 可互相转换。',
          },
          {
            question: '批量转换是否可用？',
            answer: '可一次处理多张图片并统一导出。',
          },
        ]
      : [
          {
            question: 'Which image formats can be converted?',
            answer: 'Common formats such as PNG, JPEG, WebP, and AVIF are supported.',
          },
          {
            question: 'Is batch conversion available?',
            answer: 'You can process multiple images in one run and export together.',
          },
        ],

  '/table': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '表格工具支持哪些场景？',
            answer: '支持表格预览、格式转换（CSV/TSV/XLSX/JSON）和基础数据处理。',
          },
        ]
      : [
          {
            question: 'What can the table tools do?',
            answer: 'It supports table preview, format conversion (CSV/TSV/XLSX/JSON), and basic data processing.',
          },
        ],
};

/**
 * 获取某路由的可见 FAQ 列表（供页面底部说明区与 JSON-LD 共用）
 * @param {string} logicalPath
 * @param {'en'|'zh'} lang
 * @returns {FaqItem[]}
 */
export function getRouteFaqs(logicalPath, lang) {
  const fn = ROUTE_FAQS[logicalPath];
  return fn ? fn(lang) : [];
}

/**
 * @param {FaqItem[]} items
 * @param {'en'|'zh'} lang
 */
function buildFaqSchema(items, lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

/**
 * @param {string} name
 * @param {string[]} steps
 * @param {'en'|'zh'} lang
 */
function buildHowToSchema(name, steps, lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    inLanguage: lang === 'zh' ? 'zh-CN' : 'en',
    step: steps.map((text) => ({ '@type': 'HowToStep', text })),
  };
}

/** @type {Record<string, (lang: 'en'|'zh') => Array<Record<string, unknown>>>} */
const ROUTE_HOWTO_FACTORIES = {
  '/image/resize': (lang) => [
    buildHowToSchema(
      lang === 'zh' ? '如何在线缩放图片尺寸' : 'How to scale and resize images online',
      lang === 'zh'
        ? [
            '拖入或选择一张或多张图片（JPEG、PNG、WebP、AVIF）。',
            '选择缩放模式（百分比、最大宽高、长边或精确像素）与输出格式。',
            '点击开始处理，预览结果后单张或打包 ZIP 下载。',
          ]
        : [
            'Drop or select one or more images (JPEG, PNG, WebP, AVIF).',
            'Pick a scaling mode (percentage, max dimensions, long edge, or exact pixels) and output format.',
            'Run local processing, inspect the result, and download individual files or a ZIP archive.',
          ],
      lang,
    ),
  ],
  '/image/rotate': (lang) => [
    buildHowToSchema(
      lang === 'zh' ? '如何在线旋转或镜像翻转图片' : 'How to rotate or flip images online',
      lang === 'zh'
        ? [
            '上传一张或多张需要修正方向的图片。',
            '选择旋转角度（90°/180°/270°）以及是否水平/垂直翻转。',
            '点击执行，预览无误后直接下载或打包导出。',
          ]
        : [
            'Add one or more images that need orientation fixes.',
            'Choose the rotation angle (90°/180°/270°) and optional horizontal or vertical flip.',
            'Apply locally in your browser and download the rotated images individually or as a ZIP.',
          ],
      lang,
    ),
  ],
  '/image/playstore': (lang) => [
    buildHowToSchema(
      lang === 'zh' ? '如何生成 Google Play 512×512 应用图标' : 'How to generate a Google Play 512×512 app icon',
      lang === 'zh'
        ? [
            '上传应用主图标源图（支持 PNG、JPEG、WebP、AVIF）。',
            '工具自动居中裁方并导出为小于 1024 KB 的 512×512 sRGB PNG。',
            '预览前后对比效果并下载，直接上传到 Google Play Console。',
          ]
        : [
            'Upload your source app icon artwork (PNG, JPEG, WebP, or AVIF).',
            'Click generate to center-crop and export a 512×512 sRGB PNG under 1024 KB.',
            'Verify the preview and download the icon ready for Google Play Console.',
          ],
      lang,
    ),
  ],
  '/image/compress': (lang) => [
    buildHowToSchema(
      lang === 'zh' ? '如何在线压缩图片' : 'How to compress images online',
      lang === 'zh'
        ? [
            '上传一张或多张图片。',
            '选择压缩质量与输出格式（如 WebP/JPEG）。',
            '预览结果并下载文件。',
          ]
        : [
            'Upload one or multiple images.',
            'Choose quality and output format (for example WebP/JPEG).',
            'Preview the result and download files.',
          ],
      lang,
    ),
  ],
  '/pdf/compress': (lang) => [
    buildHowToSchema(
      lang === 'zh' ? '如何压缩 PDF 文件' : 'How to compress PDF files',
      lang === 'zh'
        ? ['上传 PDF 文件。', '选择压缩等级并开始处理。', '下载压缩后的 PDF。']
        : ['Upload a PDF file.', 'Select compression level and start processing.', 'Download the compressed PDF.'],
      lang,
    ),
  ],
};

/**
 * @param {string} logicalPath
 * @param {'en'|'zh'} lang
 * @returns {Array<Record<string, unknown>>}
 */
export function getRouteStructuredData(logicalPath, lang) {
  /** @type {Array<Record<string, unknown>>} */
  const schemas = [];
  const howToFactory = ROUTE_HOWTO_FACTORIES[logicalPath];
  if (howToFactory) {
    schemas.push(...howToFactory(lang));
  }
  const faqs = getRouteFaqs(logicalPath, lang);
  if (faqs.length) {
    schemas.push(buildFaqSchema(faqs, lang));
  }
  return schemas;
}
