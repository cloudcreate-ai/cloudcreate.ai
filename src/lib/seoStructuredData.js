/**
 * 页面级结构化数据（HowTo / FAQPage）与页面底部可见指南（使用步骤 / 参数说明 / FAQ）单一数据源。
 * 保证 JSON-LD 与页面上用户可见文案 100% 一致，符合搜索引擎规范且真正帮助非专业用户理解参数。
 */

/**
 * @typedef {{ question: string, answer: string }} FaqItem
 * @typedef {{ name: string, steps: string[] }} HowToGuide
 * @typedef {{ label: string, desc: string }} ParamGuideItem
 */

/** @type {Record<string, (lang: 'en'|'zh') => HowToGuide>} */
const ROUTE_HOWTO = {
  '/image/resize': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线缩放图片尺寸',
          steps: [
            '拖入或选择一张或多张图片（支持 JPEG、PNG、WebP、AVIF）。',
            '在选项中选择缩放模式（按比例、限制宽高、按宽/高/长边或指定尺寸）及输出格式与质量。',
            '点击「缩放」，查看目标尺寸与体积变化后，单张下载或打包 ZIP 导出。',
          ],
        }
      : {
          name: 'How to scale and resize images online',
          steps: [
            'Drop or select one or more images (JPEG, PNG, WebP, or AVIF).',
            'Pick a scaling mode (percentage, max width/height, width, height, long edge, or exact pixels), output format, and quality.',
            'Click Resize, review the output dimensions and size, then download individually or as a ZIP.',
          ],
        },

  '/image/rotate': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线旋转或镜像翻转图片',
          steps: [
            '拖入或选择一张或多张需要修正方向的图片。',
            '点击快捷按钮选择旋转角度（左转 90°、右转 90°、180°）或开启水平/垂直镜像，缩略图会实时预览方向。',
            '确认方向无误后点击「旋转」，完成后单张下载或打包导出。',
          ],
        }
      : {
          name: 'How to rotate or flip images online',
          steps: [
            'Drop or select one or more images that need orientation fixes.',
            'Click the quick rotation (90° left/right, 180°) or horizontal/vertical flip buttons while checking the live thumbnail preview.',
            'Click Rotate to process locally and download individual images or a ZIP archive.',
          ],
        },

  '/image/app-icon': (lang) =>
    lang === 'zh'
      ? {
          name: '如何一键生成 iOS 与 Android 全平台 App 图标包',
          steps: [
            '上传一张高清源图（建议 ≥1024×1024 PNG/JPEG/WebP），页面会立即展示 iOS 圆角、Google Play、Android 圆形安全区与桌面 60px 实时预览。',
            '按需切换填满裁方（Cover）或完整保留（Contain），设置背景填充色与安全区留白百分比，避免 Logo 被系统蒙版裁边。',
            '勾选目标平台（Xcode AppIcon.appiconset、Google Play 512×512、Android mipmap/Adaptive、Web/PWA），点击一键打包 ZIP 下载。',
          ],
        }
      : {
          name: 'How to generate iOS and Android app icons from one image',
          steps: [
            'Upload one high-resolution master image (1024×1024+ recommended) to preview iOS squircle, Google Play, Android adaptive circle, and 60px home-screen masks live.',
            'Choose Cover or Contain fit, set your background color (automatically opaque for Apple App Store), and adjust safe padding so corners never clip.',
            'Select your target bundles (Xcode AppIcon.appiconset, Google Play 512×512, Android mipmap/Adaptive, Web/PWA) and download one ready-to-use ZIP.',
          ],
        },

  '/image/store-graphics': (lang) =>
    lang === 'zh'
      ? {
          name: '如何制作 Google Play 1024×500 置顶大图与应用商店截图',
          steps: [
            '上传一张或多张宣传素材或原始截图。',
            '选择官方商店尺寸预设（如 Google Play Feature Graphic 1024×500、App Store iPhone 6.9"/6.7"/6.5"、iPad Pro 13" 或 Chrome 商店横幅）。',
            '选择适配模式（模糊铺底不裁切、铺满裁切 Cover 或纯色留边 Contain）及 PNG/JPEG 格式，点击生成并单张或打包 ZIP 下载。',
          ],
        }
      : {
          name: 'How to create a 1024×500 Google Play Feature Graphic and store screenshots',
          steps: [
            'Upload one or more promo artworks or raw device screenshots.',
            'Pick an official store preset (Google Play 1024×500 Feature Graphic, App Store iPhone 6.9"/6.7"/6.5", iPad Pro 13", or Chrome Web Store tiles).',
            'Choose a fit mode (Blur backdrop, Fill & crop, or Solid background) and PNG/JPEG format, then export individually or as a ZIP.',
          ],
        },

  '/image/playstore': (lang) =>
    lang === 'zh'
      ? {
          name: '如何生成 Google Play 512×512 应用图标',
          steps: [
            '上传应用图标源图（支持 PNG、JPEG、WebP、AVIF），页面会自动立即生成。',
            '查看 512×512 方形输出、Google Play 圆角蒙版模拟效果与合规校验（sRGB PNG、≤1024 KB）。',
            '点击「下载」获得可直接上传至 Google Play Console 的应用图标。',
          ],
        }
      : {
          name: 'How to generate a Google Play 512×512 app icon',
          steps: [
            'Upload your source app icon artwork (PNG, JPEG, WebP, or AVIF) — export runs automatically.',
            'Inspect the 512×512 square output, simulated Play Store rounded-corner mask, and compliance checks (sRGB PNG, ≤1024 KB).',
            'Click Download to save the icon ready for Google Play Console.',
          ],
        },

  '/image/appstore': (lang) =>
    lang === 'zh'
      ? {
          name: '如何生成 Apple App Store 1024×1024 应用图标',
          steps: [
            '上传高分辨率源图（建议 ≥1024×1024），页面会自动生成合规图标。',
            '检查 1024×1024 方形无透明通道 PNG 结果与 iOS 圆角视觉预览。',
            '点击「下载」直接用于 Xcode / App Store Connect 提交。',
          ],
        }
      : {
          name: 'How to generate an Apple App Store 1024×1024 app icon',
          steps: [
            'Upload high-resolution artwork (1024×1024 or larger recommended) — export runs automatically.',
            'Inspect the 1024×1024 opaque PNG output and simulated iOS rounded-square mask.',
            'Click Download for Xcode or App Store Connect submission.',
          ],
        },

  '/image/gif': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线压缩动图 GIF',
          steps: [
            '上传一个 .gif 文件，查看当前分辨率、帧数与帧率。',
            '按需调节目标帧率（FPS）、缩放比例、调色板颜色数、抖动或背景优化开关。',
            '点击生成预览对比压缩效果与体积变化，满意后下载压缩后的 GIF 或逐帧 PNG。',
          ],
        }
      : {
          name: 'How to compress an animated GIF online',
          steps: [
            'Upload a .gif file to inspect its resolution, frame count, and frame rate.',
            'Adjust target FPS, scale percentage, palette colors, dithering, or background optimization.',
            'Generate a preview to compare playback and file size, then download the compressed GIF or PNG frames.',
          ],
        },

  '/image/compress': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线批量压缩图片体积',
          steps: [
            '拖入或选择一张或多张图片（支持 JPEG、PNG、WebP、AVIF）。',
            '在选项中选择输出格式（默认同原图，也可切换为 WebP/AVIF 进一步瘦身）并设置质量（1–100）。',
            '点击「压缩」，通过滑块对比原图与压缩后画质，满意后单张下载或一键打包 ZIP。',
          ],
        }
      : {
          name: 'How to compress images online without uploading',
          steps: [
            'Drop or select one or more images (JPEG, PNG, WebP, or AVIF).',
            'Choose the output format (keep original or switch to WebP/AVIF for extra savings) and set quality (1–100).',
            'Click Compress, inspect before/after clarity with the slider preview, then download individually or as a ZIP.',
          ],
        },

  '/image/convert': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线批量转换图片格式',
          steps: [
            '拖入或选择一张或多张待转换的图片。',
            '选择目标格式（JPEG、PNG、WebP 或 AVIF）并按需调整编码质量。',
            '点击「转换」，查看体积变化并预览效果，完成后单张下载或打包 ZIP 导出。',
          ],
        }
      : {
          name: 'How to convert image formats online',
          steps: [
            'Drop or select one or more images to convert.',
            'Pick the target format (JPEG, PNG, WebP, or AVIF) and adjust encoding quality if needed.',
            'Click Convert, verify output size and preview, then download individual files or a ZIP archive.',
          ],
        },

  '/image/crop': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线按比例裁剪图片',
          steps: [
            '拖入或选择一张或多张图片。',
            '选择裁剪宽高比（自由、1:1、4:3、16:9、9:16、3:2 或自定义比例）以及导出格式和质量。',
            '点击「选择裁剪区域」在弹窗中拖动裁切框确认范围，完成后预览对比并下载或打包导出。',
          ],
        }
      : {
          name: 'How to crop images online',
          steps: [
            'Drop or select one or more images.',
            'Choose an aspect ratio (free, 1:1, 4:3, 16:9, 9:16, 3:2, or custom) along with output format and quality.',
            'Click Select crop area, adjust the frame for each image, then preview and download individually or as a ZIP.',
          ],
        },

  '/image/favicon': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线生成网站 Favicon 图标包',
          steps: [
            '上传一张清晰 Logo 或正方形源图（建议 ≥512×512）。',
            '勾选需要导出的 PNG 尺寸（如 16、32、48、180 Apple Touch、192/512 PWA）以及是否生成 favicon.ico。',
            '点击「生成」，复制每项对应的 HTML <link> 代码，或一键打包下载全部图标与示例配置。',
          ],
        }
      : {
          name: 'How to generate website favicons online',
          steps: [
            'Upload a crisp logo or square source image (512×512 or larger recommended).',
            'Select the PNG sizes you need (16, 32, 48, 180 Apple Touch, 192/512 PWA) and whether to include favicon.ico.',
            'Click Generate, copy the ready-to-paste HTML <link> tags, or download everything together as a ZIP.',
          ],
        },

  '/image/batch': (lang) =>
    lang === 'zh'
      ? {
          name: '如何按规格表批量导出多渠道图片素材',
          steps: [
            '选择一个内置规格表（如多渠道预设或 Chrome 商店），或导入/在线编辑自定义 JSON 规格表。',
            '拖入一批原始素材图片，工具会按宽高比和分辨率自动为每一条规格匹配最合适的输入图（也可手动替换）。',
            '设置可选文件前缀与渠道命名规则后点击执行，核对尺寸/体积达标状态并一键打包下载 ZIP。',
          ],
        }
      : {
          name: 'How to batch export images from a spec sheet',
          steps: [
            'Choose a built-in spec profile (or import / edit your own JSON specification table).',
            'Drop your source images — each row is automatically matched to the best-fit image by aspect ratio and size, with manual overrides available.',
            'Set optional filename prefix rules, run the batch, verify dimension and KB checks, and download all outputs as a ZIP.',
          ],
        },

  '/image/preview': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在浏览器本地预览多张图片并查看信息',
          steps: [
            '拖入或选择一张或多张图片（支持 PNG、JPEG、WebP、GIF、AVIF、BMP、SVG）。',
            '在左侧缩略图列表中切换图片，在顶部查看文件格式、像素分辨率和体积。',
            '使用缩放控件（25%–300%）放大检查画面细节或一键重置为 100%。',
          ],
        }
      : {
          name: 'How to preview multiple images locally',
          steps: [
            'Drop or select one or more images (PNG, JPEG, WebP, GIF, AVIF, BMP, or SVG).',
            'Click thumbnails in the sidebar to switch images and inspect format, resolution, and file size.',
            'Use the zoom controls (25%–300%) to inspect fine details or reset to 100%.',
          ],
        },

  '/pdf': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在浏览器本地阅读与检查 PDF',
          steps: [
            '拖入或选择一个本地 .pdf 文件，文件不会上传至服务器。',
            '通过左侧缩略图栏、翻页按钮、页码输入框或键盘左右方向键快速跳转页面。',
            '使用「适应页面」「适应宽度」「实际大小」或缩放控件（25%–400%）调节阅读比例，并查看标题、作者与首页尺寸等元数据。',
          ],
        }
      : {
          name: 'How to view and inspect a PDF locally',
          steps: [
            'Drop or select a local .pdf file — rendering runs completely in your browser.',
            'Navigate using the thumbnail sidebar, prev/next buttons, page number input, or Left/Right arrow keys.',
            'Switch between Fit page, Fit width, Actual size, or custom zoom (25%–400%), and inspect document metadata.',
          ],
        },

  '/pdf/merge': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线合并多个 PDF 文件',
          steps: [
            '拖入或选择两个或多个 PDF 文件，页面会读取每个文件的页数与体积。',
            '通过拖动列表行或点击上下箭头调整合并顺序，也可以移除不需要的文件。',
            '点击「合并 PDF」，处理完成后立即下载合并后的单个 PDF 文件。',
          ],
        }
      : {
          name: 'How to merge multiple PDF files online',
          steps: [
            'Drop or select two or more PDF files to inspect their page counts and sizes.',
            'Drag rows or use the up/down controls to arrange the exact merge order and remove unwanted files.',
            'Click Merge PDF to combine all pages locally and download the merged PDF.',
          ],
        },

  '/pdf/split': (lang) =>
    lang === 'zh'
      ? {
          name: '如何将 PDF 按页拆分为多个单页 PDF',
          steps: [
            '上传一个 PDF 文件，加载所有页面的可视化缩略图。',
            '默认拆分全部页面；也可直接点击缩略图、使用快捷选择（全选/奇数页/偶数页），或在高级选项中输入页码范围（如 1-3, 5）。',
            '点击「拆分 PDF」，将选中的每一页导出为独立单页 PDF 并打包为一个 ZIP 下载。',
          ],
        }
      : {
          name: 'How to split a PDF into individual pages',
          steps: [
            'Upload a PDF file to load visual page thumbnails.',
            'Split all pages by default, or click thumbnails, use quick presets (all / odd / even), or enter a range like 1-3, 5 in Advanced.',
            'Click Split PDF to export each selected page as its own PDF inside a single ZIP archive.',
          ],
        },

  '/pdf/extract': (lang) =>
    lang === 'zh'
      ? {
          name: '如何从 PDF 中提取指定页面为新文件',
          steps: [
            '上传源 PDF 文件并查看每页缩略图。',
            '点击缩略图勾选需要保留的页面，或展开高级页码输入框填写页码范围（例如 1, 3-5, 8）。',
            '点击「提取页面」，把所选页面合并导出为一个新的精简 PDF 文件。',
          ],
        }
      : {
          name: 'How to extract specific pages from a PDF',
          steps: [
            'Upload your source PDF and browse its page thumbnails.',
            'Click thumbnails to pick the pages you want, or enter a page range (such as 1, 3-5, 8) in the advanced input.',
            'Click Extract pages to save only the selected pages into a new PDF file.',
          ],
        },

  '/pdf/compress': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线压缩 PDF 文件体积',
          steps: [
            '上传需要瘦身的 PDF 文件（特别适合扫描件、PPT 导出件或内含高分辨率大图的 PDF）。',
            '根据清晰度与体积需求设置栅格倍率（约 1×–3×）、位图格式（JPEG 或 PNG）与 JPEG 质量。',
            '点击「压缩」，通过第 1 页滑块对比检查清晰度并核对压缩比例，满意后下载压缩后的 PDF。',
          ],
        }
      : {
          name: 'How to compress PDF files online',
          steps: [
            'Upload a PDF file (works best on scanned documents, slide decks, and image-heavy PDFs).',
            'Configure raster scale (approx. 1×–3×), bitmap format (JPEG or PNG), and JPEG quality.',
            'Click Compress, inspect the Page 1 before/after slider comparison and size ratio, then download the compressed PDF.',
          ],
        },

  '/table': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线预览与转换表格文件（CSV / TSV / XLSX / JSON）',
          steps: [
            '拖入或选择一个 CSV、TSV、XLSX、XLS 或 JSON 表格文件。',
            '在预览区切换工作表（Sheet）、翻页浏览行列数据，必要时拖动列头分隔线调整列宽。',
            '选择目标导出格式（CSV、TSV、XLSX 或 JSON）并点击导出，立即在本地生成并下载转换后的文件。',
          ],
        }
      : {
          name: 'How to preview and convert table files online',
          steps: [
            'Drop or select a CSV, TSV, XLSX, XLS, or JSON table file.',
            'Switch sheets, paginate through large row/column datasets, and drag column dividers to adjust widths.',
            'Pick a target export format (CSV, TSV, XLSX, or JSON) and download the converted file locally.',
          ],
        },

  '/markdown': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在浏览器本地编辑与实时预览 Markdown',
          steps: [
            '拖入一个 .md / .markdown / .txt 文件，或直接在左侧编辑区粘贴/输入 Markdown 内容。',
            '右侧预览区会实时渲染标题、列表、引用、代码块与表格排版。',
            '需要专注阅读时可点击折叠编辑区按钮，将右侧预览全宽展开。',
          ],
        }
      : {
          name: 'How to preview Markdown files online',
          steps: [
            'Drop a .md, .markdown, or .txt file, or type/paste Markdown directly in the editor pane.',
            'Review the live-rendered headings, lists, blockquotes, code blocks, and tables on the right.',
            'Collapse the editor pane whenever you want a full-width reading view.',
          ],
        },

  '/css/minify': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线压缩 CSS 样式代码',
          steps: [
            '选择压缩级别：「基础」模式去除注释与多余空白，「激进」模式额外做更紧凑的规则优化。',
            '上传 .css 文件或在文本框中直接粘贴 CSS 代码。',
            '点击「压缩」，查看压缩后的字符数与体积并下载 .min.css 文件。',
          ],
        }
      : {
          name: 'How to minify CSS online',
          steps: [
            'Pick a minification level: Basic removes comments and whitespace, while Aggressive applies tighter size reductions.',
            'Upload a .css file or paste your CSS directly into the editor.',
            'Click Minify, check the resulting character count and KB size, and download the .min.css file.',
          ],
        },

  '/css/beautify': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线格式化与美化压缩过的 CSS',
          steps: [
            '上传压缩过的 .min.css / .css 文件，或直接粘贴单行 CSS 代码。',
            '点击「美化」，工具会自动恢复缩进、换行与清晰的属性排版。',
            '在结果区预览格式化后的代码，或一键下载为 .css 文件。',
          ],
        }
      : {
          name: 'How to beautify and format CSS online',
          steps: [
            'Upload a minified .min.css / .css file or paste single-line CSS code.',
            'Click Beautify to restore readable indentation, line breaks, and rule formatting.',
            'Inspect the formatted CSS in the preview box or download it as a .css file.',
          ],
        },

  '/archive/compress': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在浏览器本地打包压缩文件',
          steps: [
            '选择目标压缩格式：多文件/文件夹选 ZIP 或 TAR.GZ，单文件流压缩选 GZIP 或 BROTLI。',
            '拖入文件或整个文件夹（ZIP / TAR.GZ 支持保留目录层级），检查列表中的文件与总大小。',
            '点击「压缩」，浏览器本地打包完成后自动触发下载。',
          ],
        }
      : {
          name: 'How to compress files into an archive online',
          steps: [
            'Pick an archive format: ZIP or TAR.GZ for multiple files and folders, or GZIP / BROTLI for single-file compression.',
            'Drop files or folders (directory paths are preserved for ZIP and TAR.GZ) and review the file list.',
            'Click Compress to build and download the archive directly in your browser.',
          ],
        },

  '/archive/decompress': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在线解压 ZIP / GZIP / TAR.GZ / BROTLI / RAR 压缩包',
          steps: [
            '拖入或选择一个压缩包文件（自动根据后缀识别 .zip、.gz、.tgz/.tar.gz、.br、.rar）。',
            '点击「解压」，在浏览器本地解包并列出所有包含的文件名与大小。',
            '按需下载单个文件，或点击「全部下载」将其统一保存。',
          ],
        }
      : {
          name: 'How to extract archives online',
          steps: [
            'Drop or select an archive (.zip, .gz, .tgz / .tar.gz, .br, or .rar) — the format is detected automatically.',
            'Click Decompress to unpack the archive locally and list every file with its size.',
            'Download individual files or use Download all to save everything at once.',
          ],
        },

  '/archive/rar': (lang) =>
    lang === 'zh'
      ? {
          name: '如何在浏览器本地解压 RAR 文件',
          steps: [
            '拖入或选择一个未加密的单个 .rar 压缩包（不上传服务器）。',
            '点击「解压」，内置 WebAssembly 引擎会在本地解出包内全部文件。',
            '在结果列表中逐个下载所需文件，或一键打包为通用 .zip 全部保存。',
          ],
        }
      : {
          name: 'How to extract a RAR archive online',
          steps: [
            'Drop or select a single unencrypted .rar archive — it stays completely on your device.',
            'Click Decompress to unpack the files locally in your browser.',
            'Download individual extracted files or save all of them together as a standard .zip.',
          ],
        },

  '/workflow': (lang) =>
    lang === 'zh'
      ? {
          name: '如何用可视化图片工作流串联多步批处理',
          steps: [
            '在步骤栏点击「+」按顺序插入「缩放（Resize）」或「裁剪（Crop）」节点，并点击每个节点配置参数。',
            '选中「输入」节点添加待处理图片，选中「输出」节点配置最终导出格式与压缩质量。',
            '点击「运行」依次执行整条流水线；常用流程可导出为 JSON 随时重新导入复用。',
          ],
        }
      : {
          name: 'How to build and run an image processing workflow',
          steps: [
            'Click + in the step bar to insert Resize or Crop steps in order, then click each step to configure its parameters.',
            'Select the Input step to add images and the Output step to choose final format and quality.',
            'Click Run to execute the full pipeline locally, and export or import the workflow JSON to reuse it anytime.',
          ],
        },
};

/** @type {Record<string, (lang: 'en'|'zh') => ParamGuideItem[]>} */
const ROUTE_PARAM_GUIDES = {
  '/image/resize': (lang) =>
    lang === 'zh'
      ? [
          { label: '按比例（Percent）', desc: '按原图宽高百分比等比缩放（1%–200%），例如 50% 会让宽高各减半、像素总量变为 1/4。' },
          { label: '限制宽高（Max W×H）', desc: '等比缩放使图片同时不超过最大宽和最大高，适合网页大图与社媒封面（不会拉变形）。' },
          { label: '按宽 / 按高 / 按长边', desc: '只固定一条边，另一条边自动按原比例计算，适合批量统一商品图或横竖混排照片。' },
          { label: '指定尺寸（宽×高）', desc: '强制输出精确目标像素；若目标比例与原图不同会拉伸画面，需要保比例请用裁剪工具。' },
          { label: '输出格式与质量', desc: '默认保持原格式；JPEG/WebP/AVIF 质量建议 75–85，在清晰度与体积间最均衡。' },
        ]
      : [
          { label: 'By percent', desc: 'Scales width and height proportionally (1%–200%). At 50%, both dimensions halve and total pixels drop to one quarter.' },
          { label: 'Max width & height', desc: 'Fits each image inside a bounding box while preserving aspect ratio — ideal for web and social assets.' },
          { label: 'By width / height / long edge', desc: 'Locks one dimension and computes the other proportionally, great for mixed portrait and landscape batches.' },
          { label: 'Exact dimensions (W×H)', desc: 'Outputs exact pixel dimensions; may stretch if the target aspect ratio differs from the source.' },
          { label: 'Format & quality', desc: 'Keep original format by default, or convert to JPEG/WebP/AVIF. Quality 75–85 balances sharpness and size.' },
        ],

  '/image/rotate': (lang) =>
    lang === 'zh'
      ? [
          { label: '旋转角度（90° / 180° / 270°）', desc: '顺时针旋转 90°（右转）、180°（倒置）或 270°（左转 90°），自动互换宽高像素。' },
          { label: '水平 / 垂直镜像', desc: '水平镜像常用于纠正自拍左右颠倒；垂直镜像用于上下翻转，可与旋转自由叠加。' },
          { label: '输出格式与质量', desc: '默认沿用每张图的原始格式；有损格式（JPEG/WebP/AVIF）可调高质量（85–95）减少二次编码损失。' },
        ]
      : [
          { label: 'Rotation (90° / 180° / 270°)', desc: 'Rotates clockwise by 90° (right), 180° (upside down), or 270° (90° left) and swaps dimensions cleanly.' },
          { label: 'Flip horizontal / vertical', desc: 'Mirrors left-to-right (great for selfies) or top-to-bottom; can be combined with any rotation.' },
          { label: 'Output format & quality', desc: 'Keeps the source format by default. For lossy formats (JPEG/WebP/AVIF), use quality 85–95 to preserve detail.' },
        ],

  '/image/app-icon': (lang) =>
    lang === 'zh'
      ? [
          { label: '裁切与适配（Cover / Contain）', desc: 'Cover 居中填满正方形；Contain 完整保留非正方形或宽幅 Logo，并用所选背景色补齐四周。' },
          { label: '背景底色与去透明通道', desc: 'iOS AppIcon.appiconset 会自动使用不透明底色去除 Alpha 通道，防止 App Store Connect 审核报错。' },
          { label: '安全区留白（0%–30%）', desc: '为图标四周增加视觉呼吸空间，防止 Android 圆形蒙版或 iOS 圆角切掉 Logo 边角。' },
          { label: 'Xcode 与 Android 目录结构', desc: 'ZIP 内直接包含可直接拖入 Xcode 的 AppIcon.appiconset（含 Contents.json）以及 Android res/mipmap-* 与 Adaptive XML。' },
        ]
      : [
          { label: 'Fit mode (Cover / Contain)', desc: 'Cover fills the square edge-to-edge; Contain keeps non-square logos intact on top of your chosen background color.' },
          { label: 'Opaque background & alpha removal', desc: 'iOS AppIcon.appiconset exports always flatten transparency onto your chosen background to prevent App Store Connect alpha errors.' },
          { label: 'Safe padding (0%–30%)', desc: 'Adds breathing room around your logo so circular Android masks and iOS squircles never clip key artwork.' },
          { label: 'Drop-in Xcode & Android folders', desc: 'Outputs a ready-to-drop AppIcon.appiconset (with Contents.json) alongside Android res/mipmap-* and Adaptive Icon XML.' },
        ],

  '/image/store-graphics': (lang) =>
    lang === 'zh'
      ? [
          { label: 'Google Play 置顶大图（1024×500）', desc: 'Google Play Console 上架必填的 1024×500 横幅（无透明通道 24 位 PNG 或 JPEG），用于商店页顶部与推荐位展示。' },
          { label: 'App Store iPhone / iPad 官方尺寸', desc: '覆盖最新 iPhone 6.9"（1320×2868）、6.7"（1290×2796）、6.5"（1242×2688）及 iPad Pro 13"（2064×2752），支持竖屏/横屏切换。' },
          { label: '模糊铺底（Blur backdrop）', desc: '将原图完整居中保留，同时用同色系高斯模糊原图铺满背景，避免比例不同时画面被裁切或产生突兀黑边。' },
          { label: '铺满裁切（Cover）与纯色留边（Contain）', desc: 'Cover 按目标比例居中裁剪填满；Contain 配合自定义背景色和内边距，适合带文字的宣传图。' },
        ]
      : [
          { label: 'Google Play Feature Graphic (1024×500)', desc: 'Required 1024×500 opaque PNG or JPEG banner displayed at the top of your Google Play listing and promotional placements.' },
          { label: 'App Store iPhone & iPad presets', desc: 'Includes official iPhone 6.9" (1320×2868), 6.7" (1290×2796), 6.5" (1242×2688), and iPad Pro 13" (2064×2752) sizes with portrait/landscape toggle.' },
          { label: 'Blur backdrop fit', desc: 'Keeps your entire screenshot or artwork uncropped in the center while filling sidebars with a soft blurred ambient version of the image.' },
          { label: 'Fill & crop (Cover) / Solid background', desc: 'Cover fills edge-to-edge by center cropping; Solid background pairs with custom color and padding for clean branded framing.' },
        ],

  '/image/playstore': (lang) =>
    lang === 'zh'
      ? [
          { label: '尺寸与裁方（512×512）', desc: '支持 Cover 居中裁方或 Contain 完整保留非正方形 Logo，再高质量缩放到 512×512 像素。' },
          { label: '背景色与安全区留白', desc: '支持保留透明或填充自定义背景色，并调节 0%–30% 安全边距，配合圆形/圆角蒙版预览检查防裁边。' },
          { label: '色彩空间与体积上限（sRGB PNG ≤1024 KB）', desc: '像素统一转换到 sRGB 并写入 PNG sRGB 块；超出 1024 KB 时自动按需微调色深确保 Play Console 校验通过。' },
          { label: 'Android mipmap + Adaptive 打包', desc: '除单张 512×512 图标外，还可一键导出包含 mdpi–xxxhdpi 与 Adaptive Foreground/XML 的 Android 资源压缩包。' },
        ]
      : [
          { label: 'Dimensions & fit (512×512)', desc: 'Use Cover for edge-to-edge center crop or Contain to preserve non-square logos cleanly at 512×512 px.' },
          { label: 'Background & safe padding', desc: 'Keep transparent or pick a solid background color, then tune 0%–30% safe padding while checking rounded and circular mask previews.' },
          { label: 'Color space & size cap (sRGB PNG ≤1024 KB)', desc: 'Converts pixels to sRGB, writes a PNG sRGB chunk, and keeps files under Google Play’s 1024 KB limit automatically.' },
          { label: 'Android mipmap + Adaptive ZIP', desc: 'Download either the single 512×512 PNG or a complete Android res/mipmap-* + Adaptive Icon ZIP.' },
        ],

  '/image/appstore': (lang) =>
    lang === 'zh'
      ? [
          { label: '尺寸与适配（1024×1024）', desc: '支持 Cover 填满或 Contain 完整保留 Logo，并导出标准 1024×1024 App Store 营销图标。' },
          { label: '去除透明通道（自定义不透明底色）', desc: '自由选择白/黑/深灰或任意自定义底色合并透明像素，彻底解决 App Store Connect 上传透明通道报错。' },
          { label: '安全区留白与 60px 预览', desc: '调节 0%–30% 内边距并通过 iOS 超椭圆圆角与 60px 主屏幕缩略预览检查细节可读性。' },
          { label: 'Xcode AppIcon.appiconset 打包', desc: '可一键下载含全套 iPhone/iPad 多倍图与 Contents.json 的 AppIcon.appiconset 压缩包，直接拖入 Xcode。' },
        ]
      : [
          { label: 'Dimensions & fit (1024×1024)', desc: 'Choose Cover or Contain framing and export an official 1024×1024 App Store marketing icon.' },
          { label: 'Remove alpha channel (custom opaque fill)', desc: 'Flattens transparent pixels onto your chosen solid color so App Store Connect validation passes without transparency errors.' },
          { label: 'Safe padding & 60px check', desc: 'Tune 0%–30% padding while previewing the iOS squircle mask and 60px Home Screen legibility.' },
          { label: 'Xcode AppIcon.appiconset ZIP', desc: 'Export a complete AppIcon.appiconset bundle with Contents.json ready to drag straight into Xcode.' },
        ],

  '/image/gif': (lang) =>
    lang === 'zh'
      ? [
          { label: '目标帧率（FPS）', desc: '适当降低帧率（如 10–15 FPS）能明显减少帧数与体积，适合屏幕录屏和 UI 演示。' },
          { label: '缩放比例（Scale %）', desc: '缩小分辨率是最直接的瘦身方式，宽和高缩小到 70% 时每帧像素面积减半。' },
          { label: '调色板颜色数（Palette）', desc: 'GIF 每帧最多 256 色；界面/扁平图标降到 64–128 色通常几乎无肉眼画质损失。' },
          { label: '抖动（Dither）与背景优化', desc: '开启抖动可平滑渐变色带（略增体积）；背景优化能复用静止区域像素，显著减小录屏类 GIF。' },
        ]
      : [
          { label: 'Target FPS', desc: 'Lowering frame rate (e.g. 10–15 FPS) drops redundant frames and cuts file size — ideal for UI demos and screencasts.' },
          { label: 'Scale (%)', desc: 'Reducing resolution is the biggest lever for smaller GIFs; 70% width/height halves total pixels per frame.' },
          { label: 'Palette colors', desc: 'GIF supports up to 256 colors; 64–128 colors often looks nearly identical for UI graphics while saving size.' },
          { label: 'Dithering & background merge', desc: 'Dithering smooths color gradients (slightly larger file); background optimization reuses static pixels to shrink screen recordings.' },
        ],

  '/image/compress': (lang) =>
    lang === 'zh'
      ? [
          { label: '输出格式（同原图 / JPEG / PNG / WebP / AVIF）', desc: '默认保持原格式压缩；网页发布推荐改用 WebP 或 AVIF，通常可比 JPEG/PNG 再省 30%–60% 体积。' },
          { label: '质量（Quality 1–100）', desc: '控制有损压缩强度，75–85 是清晰度与体积的黄金区间；低于 60 容易出现涂抹或块状伪影。' },
          { label: '滑块对比预览', desc: '每张压缩完成后可打开左右滑块对比，直观检查文字边缘与细节是否清晰。' },
        ]
      : [
          { label: 'Output format (Original / JPEG / PNG / WebP / AVIF)', desc: 'Keeps the source format by default. Switching web images to WebP or AVIF often saves another 30%–60% in size.' },
          { label: 'Quality (1–100)', desc: 'Controls lossy compression strength. 75–85 is the sweet spot for sharpness vs. size; below 60 artifacts become noticeable.' },
          { label: 'Slider comparison', desc: 'Inspect any processed image side by side with a split slider before downloading.' },
        ],

  '/image/convert': (lang) =>
    lang === 'zh'
      ? [
          { label: '目标格式选型', desc: 'WebP 兼容性好且支持透明；AVIF 压缩率最高；JPEG 适合不含透明通道的照片；PNG 适合无损线条与图标。' },
          { label: '编码质量（1–100）', desc: '转换至 JPEG/WebP/AVIF 时生效，默认 75 适合通用网页，对画质要求高可设 85–92。' },
          { label: '批量导出', desc: '支持一次拖入多张混合格式图片统一转为目标格式，并打包为一个 ZIP 下载。' },
        ]
      : [
          { label: 'Choosing a target format', desc: 'WebP balances broad browser support and transparency; AVIF achieves the smallest files; JPEG fits opaque photos; PNG preserves lossless edges.' },
          { label: 'Quality (1–100)', desc: 'Applies to lossy outputs (JPEG, WebP, AVIF). Use 75 for general web delivery or 85–92 for high-detail artwork.' },
          { label: 'Batch ZIP export', desc: 'Convert a mixed batch of images to one consistent format and download them all in one ZIP.' },
        ],

  '/image/crop': (lang) =>
    lang === 'zh'
      ? [
          { label: '宽高比预设（自由 / 1:1 / 4:3 / 16:9 / 9:16 等）', desc: '锁定比例可快速裁出头像（1:1）、视频封面（16:9）或竖屏海报（9:16）；选「自由」可任意拖动四边。' },
          { label: '自定义比例（宽:高）', desc: '输入任意正整数比例（如 21:9 或 1200:630 社媒分享图），裁切框会自动按该比例约束。' },
          { label: '输出格式与质量', desc: '裁剪完成后可直接导出为原格式或 WebP/JPEG/PNG/AVIF，一步完成裁切与压缩。' },
        ]
      : [
          { label: 'Aspect ratio presets', desc: 'Lock to 1:1 for avatars, 16:9 for thumbnails, or 9:16 for vertical stories; choose Free for unconstrained cropping.' },
          { label: 'Custom ratio (W:H)', desc: 'Enter any custom width-to-height ratio (e.g. 1200:630 for social Open Graph cards) to constrain the crop frame.' },
          { label: 'Output format & quality', desc: 'Export cropped results in their original format or convert to JPEG, PNG, WebP, or AVIF in one pass.' },
        ],

  '/image/favicon': (lang) =>
    lang === 'zh'
      ? [
          { label: 'favicon.ico（16×16）', desc: '兼容传统浏览器、RSS 阅读器与书签栏的根目录兜底图标。' },
          { label: '16×16 / 32×32 / 48×48 PNG', desc: '用于现代桌面浏览器标签页与高分屏展示。' },
          { label: '180×180（Apple Touch Icon）', desc: 'iOS Safari 添加到主屏幕时使用的图标尺寸。' },
          { label: '192×192 / 512×512 PNG', desc: 'Android Chrome 与 PWA Web App Manifest 所需的标准应用图标尺寸。' },
        ]
      : [
          { label: 'favicon.ico (16×16)', desc: 'Legacy fallback icon expected at your site root by older browsers and bookmark tools.' },
          { label: '16×16 / 32×32 / 48×48 PNG', desc: 'Crisp modern browser tab and taskbar icons across standard and HiDPI displays.' },
          { label: '180×180 (Apple Touch Icon)', desc: 'Used when iOS Safari users save your site to their Home Screen.' },
          { label: '192×192 / 512×512 PNG', desc: 'Standard icon sizes referenced in Android Chrome and PWA manifest.json files.' },
        ],

  '/image/batch': (lang) =>
    lang === 'zh'
      ? [
          { label: '规格配置（内置 / 自定义 JSON）', desc: '每一行定义目标宽高、格式、质量、数量与体积上限（maxSizeKb）；支持在线编辑并保存多套本地自定义规则。' },
          { label: '智能匹配与颜色提示', desc: '绿色表示比例接近且无需放大，黄色为轻度缩放，红色表示比例差异较大或素材复用，可随时手动换图或设为「无输入」。' },
          { label: '文件前缀与渠道名', desc: '自动规范为小写 slug 命名（如 prefix_channel_name.webp），适合直接交付给研发或上架后台。' },
          { label: '隐藏不支持格式', desc: '开启后自动隐藏规格表中的 GIF/视频占位行，只保留可生成的静态图片任务。' },
        ]
      : [
          { label: 'Spec profile (Built-in / Custom JSON)', desc: 'Each row defines target dimensions, format, quality, quantity, and optional maxSizeKb cap. Edit inline and save reusable presets locally.' },
          { label: 'Smart matching indicators', desc: 'Green means close aspect ratio without upscaling, yellow indicates mild adjustment, and red flags ratio mismatch or reused inputs — override any row manually.' },
          { label: 'Filename prefix & channel tag', desc: 'Generates clean lowercase slug filenames (e.g. prefix_channel_slot.webp) ready for store uploads or engineering handoff.' },
          { label: 'Hide unsupported rows', desc: 'Filters out non-static placeholders (such as GIF or video rows) so you only focus on image slots.' },
        ],

  '/image/preview': (lang) =>
    lang === 'zh'
      ? [
          { label: '缩放控件（25%–300%）', desc: '支持步进增减、直接输入百分比或一键复位 100%，便于核对像素清晰度与透明边缘。' },
          { label: '元信息栏', desc: '实时展示当前选中图片的 MIME 格式、原始像素宽高与文件体积。' },
        ]
      : [
          { label: 'Zoom controls (25%–300%)', desc: 'Step in/out, type a custom zoom percentage, or reset to 100% to inspect sharpness and edges.' },
          { label: 'Image metadata bar', desc: 'Displays the active image’s format, natural pixel resolution, and file size.' },
        ],

  '/pdf': (lang) =>
    lang === 'zh'
      ? [
          { label: '适应页面 / 适应宽度 / 实际大小', desc: '「适应页面」一屏完整显示整页；「适应宽度」适合阅读宽排版论文或报表；「实际大小」按 100% 原始点尺寸显示。' },
          { label: '缩略图导航与快捷键', desc: '左侧按需懒渲染页面缩略图，键盘 ← / → 可快速翻页，页码与缩放比例也会同步到当前 URL。' },
          { label: '文档元信息', desc: '自动读取并展示 PDF 标题、作者、创建工具及首页物理尺寸（毫米）。' },
        ]
      : [
          { label: 'Fit page / Fit width / Actual size', desc: 'Fit page shows the entire page at once; Fit width maximizes text readability; Actual size renders at 100% native scale.' },
          { label: 'Thumbnails & keyboard shortcuts', desc: 'Lazy-loaded sidebar thumbnails plus Left/Right arrow keys for fast page navigation.' },
          { label: 'Document metadata', desc: 'Displays PDF title, author, creator/producer info, and first-page physical size in millimeters.' },
        ],

  '/pdf/merge': (lang) =>
    lang === 'zh'
      ? [
          { label: '拖拽排序与上下移动', desc: '合并后的文档严格按列表从上到下的顺序拼接，可直接拖放或用按钮微调。' },
          { label: '原样无损拼接', desc: '直接拷贝原始 PDF 页面对象，不重新栅格化，保留文字可选中性与矢量清晰度。' },
        ]
      : [
          { label: 'Drag-and-drop ordering', desc: 'Pages are merged strictly from top to bottom; drag rows or click up/down arrows to reorder before merging.' },
          { label: 'Lossless page merging', desc: 'Copies original PDF page objects directly without rasterizing, keeping text selectable and vectors crisp.' },
        ],

  '/pdf/split': (lang) =>
    lang === 'zh'
      ? [
          { label: '可视化选页与快捷按钮', desc: '可直接点选缩略图，或使用「全选 / 奇数页 / 偶数页 / 反选」快速批量勾选。' },
          { label: '页码范围语法（高级）', desc: '支持单页与区间混合写法，例如 1, 3-5, 8；留空时默认拆分全部页面。' },
          { label: '输出方式', desc: '每个选中的页面会生成一个独立单页 PDF，统一打包为 .zip 文件下载。' },
        ]
      : [
          { label: 'Visual picker & presets', desc: 'Click page thumbnails directly or use All, Odd, Even, and Clear shortcuts.' },
          { label: 'Page range syntax (Advanced)', desc: 'Supports single pages and ranges such as 1, 3-5, 8; leave blank to split every page.' },
          { label: 'ZIP output', desc: 'Each selected page becomes its own single-page PDF bundled inside one .zip archive.' },
        ],

  '/pdf/extract': (lang) =>
    lang === 'zh'
      ? [
          { label: '提取 vs 拆分的区别', desc: '「提取」把选中的多页合并成一个新的 PDF 文件；若需要每页单独保存一个文件，请使用「拆分 PDF」。' },
          { label: '页码范围语法', desc: '支持如 1-3, 6, 9-12 的范围写法，并与上方缩略图勾选状态双向同步。' },
        ]
      : [
          { label: 'Extract vs. Split', desc: 'Extract combines your chosen pages into a single new PDF. Use Split PDF instead if you want one PDF file per page.' },
          { label: 'Page range syntax', desc: 'Enter ranges like 1-3, 6, 9-12 — input stays two-way synced with the visual thumbnail selector.' },
        ],

  '/pdf/compress': (lang) =>
    lang === 'zh'
      ? [
          { label: '栅格倍率（Render Scale）', desc: '1× 约 72 dpi（体积最小但文字较糊），2× 约 144 dpi（屏幕阅读推荐默认），3× 约 216 dpi（更清晰但体积更大）。' },
          { label: '页面位图格式（JPEG / PNG）', desc: '绝大多数文档建议选 JPEG 以获得明显瘦身；PNG 为无损编码，通常体积会显著变大。' },
          { label: 'JPEG 质量（%）', desc: '仅在 JPEG 模式下生效；75%–85% 压缩明显，85%–92% 文字锐度更高。' },
          { label: '重要提示（栅格化）', desc: '纯前端压缩会将每页重绘为位图再封装回 PDF，因此输出后文字不再支持直接选中复制；纯矢量小文件可能压缩后反而变大。' },
        ]
      : [
          { label: 'Raster scale (1×–3×)', desc: '1× ≈ 72 dpi (smallest, softer text), 2× ≈ 144 dpi (recommended default for screen reading), 3× ≈ 216 dpi (sharper, larger file).' },
          { label: 'Page bitmap format (JPEG / PNG)', desc: 'Use JPEG for real size reduction; PNG is lossless and usually produces much larger files.' },
          { label: 'JPEG quality (%)', desc: 'Applies when JPEG is selected. Try 75–85% for strong savings or 85–92% for sharper small text.' },
          { label: 'Rasterization trade-off', desc: 'Pages are rendered as bitmaps and re-packed into PDF, so text becomes non-selectable. Already-tiny vector PDFs may grow in size.' },
        ],

  '/table': (lang) =>
    lang === 'zh'
      ? [
          { label: '分页浏览（200 行 × 30 列/页）', desc: '大表自动按行、列分页渲染，避免浏览器卡顿，可随时切换多 Sheet 与拖动调整列宽。' },
          { label: '导出格式（CSV / TSV / XLSX / JSON）', desc: 'CSV/TSV 适合通用数据导入与脚本处理；XLSX 保留 Excel 表格格式；JSON 适合前端与接口开发调试。' },
        ]
      : [
          { label: 'Paginated preview (200 rows × 30 cols)', desc: 'Large spreadsheets stay responsive via row/column pagination, sheet switching, and draggable column widths.' },
          { label: 'Export formats (CSV / TSV / XLSX / JSON)', desc: 'Export to CSV/TSV for analytics pipelines, XLSX for Excel, or JSON for web and API workflows.' },
        ],

  '/markdown': (lang) =>
    lang === 'zh'
      ? [
          { label: '支持语法', desc: '支持标准 Markdown 标题、粗体/斜体、列表、引用、代码块、分隔线、链接以及 GFM 表格。' },
          { label: '折叠编辑区', desc: '点击编辑区右上角折叠按钮可隐藏源码，专注全宽阅读渲染结果。' },
        ]
      : [
          { label: 'Supported syntax', desc: 'Renders headings, emphasis, lists, blockquotes, fenced code blocks, horizontal rules, links, and GFM tables.' },
          { label: 'Collapsible editor', desc: 'Collapse the left source pane to expand the rendered preview across the full workspace width.' },
        ],

  '/css/minify': (lang) =>
    lang === 'zh'
      ? [
          { label: '基础模式（Basic）', desc: '安全移除注释、换行和多余空格，不改动选择器或属性值语义，兼容性最稳妥。' },
          { label: '激进模式（Aggressive）', desc: '在基础压缩之上进一步精简冗余分号、零值单位与颜色写法，追求更小的传输体积。' },
        ]
      : [
          { label: 'Basic mode', desc: 'Safely strips comments, line breaks, and unnecessary whitespace without altering declarations.' },
          { label: 'Aggressive mode', desc: 'Applies deeper optimizations on top of basic minification for smaller production payloads.' },
        ],

  '/css/beautify': (lang) =>
    lang === 'zh'
      ? [
          { label: '格式化输出', desc: '将压缩成一行的 .min.css 还原为带标准缩进、分号换行与空行分隔的可读样式表，便于排查与二次修改。' },
        ]
      : [
          { label: 'Readable formatting', desc: 'Expands minified single-line .min.css back into cleanly indented rules and declarations for debugging or editing.' },
        ],

  '/archive/compress': (lang) =>
    lang === 'zh'
      ? [
          { label: 'ZIP', desc: '最通用的多文件与文件夹打包格式，Windows、macOS 和手机均原生支持直接打开。' },
          { label: 'TAR.GZ', desc: 'Linux / macOS 服务器部署与代码打包常用格式，支持多文件及目录层级并具备较高压缩率。' },
          { label: 'GZIP（.gz）', desc: '仅压缩单个文件（如日志、SQL、JSON 导出文件），体积小且广泛支持流式解压。' },
          { label: 'BROTLI（.br）', desc: '面向单文件（尤其是文本、JS/CSS/HTML 静态资源）的高压缩比现代算法，通常比 GZIP 更小。' },
        ]
      : [
          { label: 'ZIP', desc: 'Universal multi-file and folder archive format supported natively on Windows, macOS, and mobile.' },
          { label: 'TAR.GZ', desc: 'Common Unix/Linux archive format preserving multi-file directory trees with strong compression.' },
          { label: 'GZIP (.gz)', desc: 'Single-file stream compression ideal for logs, SQL dumps, or JSON payloads.' },
          { label: 'BROTLI (.br)', desc: 'Modern single-file compression delivering higher ratios than GZIP, especially for web text assets.' },
        ],

  '/archive/decompress': (lang) =>
    lang === 'zh'
      ? [
          { label: '自动格式识别', desc: '根据文件扩展名自动匹配 ZIP、GZIP、TAR.GZ / TGZ、BROTLI 与未加密 RAR 解压器。' },
          { label: '单文件下载 / 全部下载', desc: '支持从压缩包里只挑选需要的文件单独下载，或一键将全部解压结果打包保存。' },
        ]
      : [
          { label: 'Automatic format detection', desc: 'Automatically detects ZIP, GZIP, TAR.GZ / TGZ, BROTLI, and unencrypted RAR archives by filename.' },
          { label: 'Selective or full download', desc: 'Inspect all contents first, download individual files, or save everything at once.' },
        ],

  '/archive/rar': (lang) =>
    lang === 'zh'
      ? [
          { label: '支持范围', desc: '支持常见未加密的单个 .rar（含 RAR4 / RAR5）本地解压，可直接单文件导出或转为 .zip 全部下载。' },
          { label: '暂不支持的场景', desc: '出于纯前端引擎限制，暂不支持带密码加密的 RAR 与多卷分卷压缩包（如 .part1.rar / .r00）。' },
        ]
      : [
          { label: 'Supported archives', desc: 'Extracts standard unencrypted single-file .rar archives (including RAR4/RAR5) locally, with single-file or ZIP export.' },
          { label: 'Current limitations', desc: 'Password-protected (encrypted) RAR files and multi-part split volumes (.part1.rar, .r00) are not supported in-browser.' },
        ],

  '/workflow': (lang) =>
    lang === 'zh'
      ? [
          { label: '线性步骤节点（输入 → 缩放/裁剪 → 输出）', desc: '按从左到右顺序串联多个图片操作，例如先裁剪 16:9、再限制最大宽 1280px、最后统一导出为 WebP。' },
          { label: 'JSON 导入与导出', desc: '将配置好的流水线保存为 .json 模板分享给团队，或下次直接粘贴/导入恢复全部步骤。' },
          { label: '高级模式', desc: '右上角可切换到节点画布高级模式，适合更复杂的多分支与精细化流程编排。' },
        ]
      : [
          { label: 'Sequential pipeline steps', desc: 'Chain operations left-to-right — for example Crop to 16:9, Resize to 1280px wide, and Output as WebP in one run.' },
          { label: 'JSON import & export', desc: 'Save any configured pipeline as a portable .json template to share with teammates or reuse later.' },
          { label: 'Advanced mode', desc: 'Switch to the node-graph editor when you need more complex multi-step visual wiring.' },
        ],
};

/** @type {Record<string, (lang: 'en'|'zh') => FaqItem[]>} */
const ROUTE_FAQS = {
  '/image/resize': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '支持哪些图片缩放（Image Scaling）模式？',
            answer:
              '支持按百分比缩放、限制最大宽/高、按宽、按高、按长边、以及精确指定目标宽高，并可同时批量处理多张图片。',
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
              'You can scale images by percentage, cap max width or height, fit width/height/long edge, or set exact pixel dimensions — individually or in a batch.',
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
              '支持左转 90°、右转 90°、180° 旋转，以及水平镜像翻转和垂直镜像翻转，并可自由组合、实时预览方向。',
          },
          {
            question: '可以一次批量旋转多张图片吗？',
            answer:
              '可以。拖入多张 JPG、PNG、WebP 或 AVIF 图片后统一设置方向，按顺序逐张本地处理并打包下载，不上传服务器。',
          },
          {
            question: '旋转图片时可以保持原格式吗？',
            answer:
              '可以。默认保持每张图的原始格式，也可以在导出时切换格式并调节压缩质量。',
          },
        ]
      : [
          {
            question: 'What rotation angles and flip options are available?',
            answer:
              'You can rotate images 90° left, 90° right, or 180°, flip horizontally or vertically, or combine them with live thumbnail preview.',
          },
          {
            question: 'Can I batch rotate multiple pictures without uploading?',
            answer:
              'Yes. Drop multiple JPG, PNG, WebP, or AVIF files to rotate or flip them sequentially in your browser and download them individually or as a ZIP.',
          },
          {
            question: 'Can I keep the original format when rotating?',
            answer:
              'Yes. By default the tool keeps each image’s original format, or you can convert to JPEG, PNG, WebP, or AVIF and adjust output quality.',
          },
        ],

  '/image/app-icon': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '生成的 ZIP 里包含哪些 iOS 和 Android 文件？',
            answer:
              '可按需包含 Xcode AppIcon.appiconset（含 1024×1024 与可选全套 18 张多倍图 + Contents.json）、Google Play 512×512 sRGB PNG、Android res/mipmap-mdpi 到 xxxhdpi 图标及 Adaptive Icon 前景层与 XML，以及 Web/PWA 图标。',
          },
          {
            question: '源图带透明背景，同时导出 iOS 和 Android 会冲突吗？',
            answer:
              '不会。iOS App Store 图标会自动铺上所选不透明底色去除 Alpha 通道，而 Android Adaptive 前景层会自动保留透明并按安全区缩放，同时生成对应背景色 XML。',
          },
          {
            question: '我的应用图标设计稿会上传到服务器吗？',
            answer: '不会。所有缩放、sRGB 标记、XML 生成和 ZIP 打包全部在你的浏览器本地完成。',
          },
        ]
      : [
          {
            question: 'What files are included in the all-in-one App Icon ZIP?',
            answer:
              'Depending on your toggles, it includes Xcode AppIcon.appiconset (1024×1024 + optional 18 legacy PNGs + Contents.json), Google Play 512×512 sRGB PNG, Android res/mipmap-mdpi through xxxhdpi + Adaptive foreground/XML, and Web/PWA icons.',
          },
          {
            question: 'Can I upload a transparent PNG for both iOS and Android?',
            answer:
              'Yes. iOS icons are automatically flattened onto your selected solid background to remove alpha channels, while Android Adaptive foreground layers keep transparency inside the safe zone.',
          },
          {
            question: 'Is my app icon artwork uploaded to any server?',
            answer: 'No. Every resize, sRGB tag, manifest file, and ZIP archive is created 100% locally in your browser.',
          },
        ],

  '/image/store-graphics': (lang) =>
    lang === 'zh'
      ? [
          {
            question: 'Google Play 置顶大图（Feature Graphic）有什么硬性规格？',
            answer:
              'Google Play 要求置顶大图精确为 1024×500 像素，格式为 JPEG 或无透明通道的 24 位 PNG，体积不超过 15 MB。本工具会自动输出不透明 1024×500 图片确保直接过审。',
          },
          {
            question: '原图比例和商店要求不一致（比如 16:9 或竖屏截图）怎么办？',
            answer:
              '推荐使用「模糊铺底（Blur backdrop）」模式，既能完整保留主体画面不被裁切，又能用柔化背景自然填满 1024×500 或 6.9" iPhone 目标尺寸。',
          },
          {
            question: '支持批量调整多张 App Store 截图并打包下载吗？',
            answer: '支持。一次拖入多张截图，选好目标设备尺寸与适配模式后一键批量生成，完成后可单张下载或一键打包 ZIP。',
          },
        ]
      : [
          {
            question: 'What are the exact Google Play Feature Graphic requirements?',
            answer:
              'Google Play requires an exact 1024×500 px JPEG or opaque 24-bit PNG (no alpha channel) under 15 MB. This tool exports opaque 1024×500 assets ready for Play Console.',
          },
          {
            question: 'What if my screenshot or banner has a different aspect ratio?',
            answer:
              'Use Blur backdrop mode to keep your full image uncropped in the center while filling the extra space with a matching blurred background — or switch to Fill & crop (Cover) or Solid background (Contain).',
          },
          {
            question: 'Can I batch resize multiple App Store or Google Play screenshots?',
            answer: 'Yes. Drop multiple screenshots at once, pick your target store preset, preview each result, and download them all as a ZIP locally in your browser.',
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
              '工具会自动按居中裁方并缩放到 512×512，转为标准 sRGB PNG，并在超过 1024 KB 时自动按需优化体积确保可通过 Play Console 校验。',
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
              'The generator automatically center-crops your image to a 1:1 square, resizes it to 512×512, outputs sRGB PNG, and keeps the exported file under 1024 KB.',
          },
          {
            question: 'Does this Google Play icon generator upload my design?',
            answer:
              'No. Everything runs locally in your browser — your source PNG, JPEG, WebP, or AVIF artwork never leaves your device.',
          },
        ],

  '/image/appstore': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '为什么 App Store 图标不能带透明通道？',
            answer:
              'Apple 审核规则要求 1024×1024 App Store 营销图标必须为不透明方形图（无 Alpha 透明区域），否则在 App Store Connect 上传时会直接报错。',
          },
          {
            question: '需要自己提前切圆角吗？',
            answer:
              '不需要。请直接提交直角正方形图标，iOS / App Store 系统会自动应用官方超椭圆圆角蒙版；本页提供的圆角预览仅用于检查主体是否贴边。',
          },
        ]
      : [
          {
            question: 'Why must App Store icons have no transparency?',
            answer:
              'Apple requires 1024×1024 App Store icons to be fully opaque (no alpha transparency). Uploading transparent PNGs triggers an App Store Connect validation error.',
          },
          {
            question: 'Should I pre-round the corners before exporting?',
            answer:
              'No. Always submit a full square icon — iOS automatically applies the system squircle mask. The rounded preview on this page helps you verify safe margins.',
          },
        ],

  '/image/gif': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '压缩 GIF 时最先调整哪个参数效果最明显？',
            answer:
              '通常先适当降低「缩放比例」和「目标帧率（FPS）」，再把颜色数降到 64–128 并开启背景优化，往往能减少 50%–80% 体积。',
          },
          {
            question: 'GIF 会上传到服务器处理吗？',
            answer: '不会。解帧、缩放、量化和重新编码全部在你的浏览器本地完成。',
          },
        ]
      : [
          {
            question: 'Which settings reduce GIF file size the most?',
            answer:
              'Lowering resolution scale and target FPS first, then tuning palette colors to 64–128 with background optimization enabled, typically cuts size by 50%–80%.',
          },
          {
            question: 'Are my GIF files uploaded to a server?',
            answer: 'No. Decoding, frame scaling, palette quantization, and re-encoding all run locally in your browser.',
          },
        ],

  '/image/compress': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '图片压缩会上传到服务器吗？',
            answer: '不会。图片解码、压缩与重新编码全部在你的浏览器本地完成，不会上传任何文件。',
          },
          {
            question: '为什么有些 PNG 保持原格式压缩后体积变化不大？',
            answer:
              'PNG 本身是无损格式；如果想大幅减小体积，建议将输出格式切换为 WebP 或 AVIF（支持透明通道且体积通常缩小 50% 以上）。',
          },
          {
            question: '支持批量压缩和预览对比吗？',
            answer: '支持一次拖入多张图片批量压缩，每张均可打开滑块对比原图画质，并支持一键打包 ZIP 下载。',
          },
        ]
      : [
          {
            question: 'Are my images uploaded to a server during compression?',
            answer: 'No. All decoding, compression, and encoding happen locally inside your browser.',
          },
          {
            question: 'Why does keeping PNG format sometimes show little size reduction?',
            answer:
              'PNG is lossless by design. For much smaller files (even with transparency), switch the output format to WebP or AVIF.',
          },
          {
            question: 'Can I batch compress images and inspect quality before downloading?',
            answer: 'Yes. Drop multiple images at once, inspect any file with the before/after slider, and download individually or as a ZIP.',
          },
        ],

  '/image/convert': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '支持哪些图片格式互转？',
            answer: '支持将常见的 PNG、JPEG、WebP、AVIF 等图片批量转换为 JPEG、PNG、WebP 或 AVIF。',
          },
          {
            question: '带透明背景的 PNG 转成 JPEG 会怎样？',
            answer: 'JPEG 不支持透明通道，透明区域会自动填充底色；如需保留透明背景，请选择 WebP、AVIF 或 PNG。',
          },
          {
            question: '批量转换的图片会上传云端吗？',
            answer: '不会，所有格式转换均在浏览器本地执行，转换后可单张保存或打包 ZIP 下载。',
          },
        ]
      : [
          {
            question: 'Which image formats can be converted?',
            answer: 'You can batch convert PNG, JPEG, WebP, AVIF, and other browser-readable images into JPEG, PNG, WebP, or AVIF.',
          },
          {
            question: 'What happens to transparency when converting PNG to JPEG?',
            answer: 'JPEG does not support alpha transparency, so transparent areas are flattened. Choose WebP, AVIF, or PNG to keep transparency.',
          },
          {
            question: 'Are converted files uploaded anywhere?',
            answer: 'No. Conversion runs 100% locally in your browser with single-file or ZIP download.',
          },
        ],

  '/image/crop': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '可以一次上传多张图片并分别裁剪吗？',
            answer: '可以。点击开始裁剪后会按队列依次弹出裁切框，每张图都可独立微调取景区域，全部完成后可一键打包下载。',
          },
          {
            question: '裁剪会降低图片分辨率吗？',
            answer: '裁剪按原图像素直接截取选区，不会缩小未裁掉的区域；若选择有损输出格式，可将质量调高至 85–95 保持细节。',
          },
        ]
      : [
          {
            question: 'Can I crop multiple images in one batch?',
            answer: 'Yes. Upload multiple images and the crop modal walks through each image so you can frame every shot before downloading as a ZIP.',
          },
          {
            question: 'Does cropping reduce resolution?',
            answer: 'Cropping preserves native pixels inside your selected region. For lossy formats, set quality to 85–95 to retain maximum detail.',
          },
        ],

  '/image/favicon': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '源图不是正方形也能生成 Favicon 吗？',
            answer: '可以。工具会自动按中心裁切为 1:1 正方形并缩放到所选的各个尺寸，建议上传 ≥512×512 的清晰源图以获得最佳锐度。',
          },
          {
            question: '下载的 ZIP 包里包含哪些内容？',
            answer: '包含你勾选的所有 PNG 图标、可选的 favicon.ico，以及一份可直接粘贴进网页 <head> 的 favicon-html-example.txt。',
          },
        ]
      : [
          {
            question: 'Can I generate favicons from a non-square image?',
            answer: 'Yes. Non-square artwork is automatically center-cropped to 1:1 before scaling. Starting from 512×512 or larger keeps every size sharp.',
          },
          {
            question: 'What is included in the downloaded ZIP package?',
            answer: 'All selected PNG sizes, the optional favicon.ico, and a favicon-html-example.txt snippet ready to paste into your <head>.',
          },
        ],

  '/image/batch': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '批处理规格表适合什么场景？',
            answer: '特别适合 App 上架、Chrome 扩展商店、广告投放或运营活动需要一次性把几张源图导出成几十种不同尺寸、格式与体积限制素材的场景。',
          },
          {
            question: '自定义 JSON 规格表会保存在哪里？',
            answer: '保存在你当前浏览器的本地存储（localStorage）中，不会上传服务器；你也可以随时导出 JSON 文件备份或分享给团队。',
          },
        ]
      : [
          {
            question: 'When should I use the spec-driven batch image tool?',
            answer: 'It is built for app launches, Chrome Web Store assets, and multi-channel campaigns where a few source images must be exported into many exact sizes, formats, and KB limits.',
          },
          {
            question: 'Where are custom JSON presets stored?',
            answer: 'Custom presets are stored locally in your browser’s localStorage and can be exported or imported as JSON files anytime.',
          },
        ],

  '/image/preview': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '图片预览工具支持哪些格式？',
            answer: '支持 PNG、JPEG、WebP、GIF、AVIF、BMP 与 SVG，全部在本地直接读取渲染，不上传服务器。',
          },
          {
            question: '一次最多可以加载多少张图片？',
            answer: '没有硬性上传数量限制，具体取决于设备内存；切换页面或点击清空后会自动释放本地对象 URL 内存。',
          },
        ]
      : [
          {
            question: 'Which image formats can be previewed?',
            answer: 'PNG, JPEG, WebP, GIF, AVIF, BMP, and SVG are all rendered locally in your browser with zero uploads.',
          },
          {
            question: 'Does the previewer upload my local images?',
            answer: 'No. Files are read directly in memory via local object URLs and revoked automatically when you clear or leave the page.',
          },
        ],

  '/pdf': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '在线查看 PDF 时文件会上传到服务器吗？',
            answer: '不会。PDF 解析与页面渲染完全在浏览器本地完成，适合快速打开合同、发票、手册等敏感文档。',
          },
          {
            question: '支持查看多页长文档和键盘翻页吗？',
            answer: '支持。左侧缩略图按可视区域懒加载以节省内存，同时支持页码跳转、缩放适配与键盘 ← / → 快捷翻页。',
          },
        ]
      : [
          {
            question: 'Are PDF files uploaded when opened in this viewer?',
            answer: 'No. Parsing and rendering run entirely inside your browser, making it safe for private contracts, invoices, and reports.',
          },
          {
            question: 'Can I navigate long PDFs with thumbnails and keyboard shortcuts?',
            answer: 'Yes. The thumbnail sidebar lazy-loads visible pages, and you can jump to any page or press Left/Right arrow keys.',
          },
        ],

  '/pdf/merge': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '合并 PDF 会压缩画质或丢失文字选中能力吗？',
            answer: '不会。合并直接组合原文档页面结构，完整保留矢量文字、超链接与原始清晰度。',
          },
          {
            question: '合并后的 PDF 顺序可以自由调整吗？',
            answer: '可以。添加文件后可随时拖拽列表项或点击上下箭头调整顺序，确认后再点击合并。',
          },
        ]
      : [
          {
            question: 'Does merging PDFs reduce quality or rasterize text?',
            answer: 'No. Pages are copied losslessly from the source PDFs, preserving selectable text and original vector quality.',
          },
          {
            question: 'Can I reorder files before merging?',
            answer: 'Yes. Drag items or use the up/down arrows to set the exact order before clicking Merge PDF.',
          },
        ],

  '/pdf/split': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '拆分 PDF 和提取 PDF 页面有什么区别？',
            answer: '拆分 PDF 会把每个选中的页面分别导出为单独的 PDF 文件（打包在 ZIP 里）；提取页面则会把选中的多页合成一个新的 PDF。',
          },
          {
            question: '不填写页码范围直接拆分会怎样？',
            answer: '默认会拆分文档中的所有页面，每一页生成一个独立的单页 PDF。',
          },
        ]
      : [
          {
            question: 'What is the difference between Split PDF and Extract PDF pages?',
            answer: 'Split exports each selected page as its own individual PDF file inside a ZIP, whereas Extract combines your selected pages into one new PDF.',
          },
          {
            question: 'What happens if I leave the page range blank?',
            answer: 'Every page in the document is split into individual single-page PDFs by default.',
          },
        ],

  '/pdf/extract': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '如何快速提取不连续的多个页面？',
            answer: '可以直接点击多个缩略图卡片，或在高级页码框中输入类似 1, 4-6, 10 的组合范围，工具会按顺序提取并生成单个新 PDF。',
          },
          {
            question: '提取出的页面会保留原来的排版和可选文字吗？',
            answer: '会。提取直接复制原始 PDF 页面对象，不经过转图或重压缩，画质与文字完全无损。',
          },
        ]
      : [
          {
            question: 'How do I extract non-contiguous pages?',
            answer: 'Click multiple page thumbnails or enter a combined range like 1, 4-6, 10 to output a single new PDF containing only those pages.',
          },
          {
            question: 'Does extracting pages preserve selectable text and layout?',
            answer: 'Yes. Original PDF page objects are copied directly without rasterization or quality loss.',
          },
        ],

  '/pdf/compress': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '为什么压缩后的 PDF 无法复制文字了？',
            answer: '因为纯前端压缩通过将每页按设定倍率栅格化为位图（JPEG/PNG）再写回 PDF 实现瘦身，最适合扫描件或图片密集型 PDF。',
          },
          {
            question: '为什么有些纯文字 PDF 压缩后反而变大？',
            answer: '纯矢量文字 PDF 本身已经极小，转为高倍率位图后体积可能超过原文件。此时建议降低栅格倍率（如 1.5×）或 JPEG 质量，或直接保留原件。',
          },
        ]
      : [
          {
            question: 'Why is text no longer selectable after compressing a PDF?',
            answer: 'Browser-side compression re-renders each page as a JPEG/PNG bitmap before writing a new PDF, which works best for scans and image-heavy decks.',
          },
          {
            question: 'Why did a small text-only PDF become larger after compression?',
            answer: 'Pure vector text PDFs are already very compact, so rasterizing them at high scale can increase size. Try lower scale/quality or keep the original file.',
          },
        ],

  '/table': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '支持哪些表格格式的预览与互转？',
            answer: '支持上传 CSV、TSV、XLSX、XLS 与 JSON 文件在线分页预览，并可互相转换为 CSV、TSV、XLSX 或 JSON 导出。',
          },
          {
            question: 'Excel 有多个工作表（Sheet）怎么办？',
            answer: '上传多 Sheet 工作簿后，顶部会出现工作表切换栏，你可以切换预览任意工作表并按当前工作表导出。',
          },
          {
            question: '敏感财务或业务表格会上传到服务器吗？',
            answer: '不会。所有解析、分页渲染和格式转换均在浏览器本地内存中完成。',
          },
        ]
      : [
          {
            question: 'Which table formats can I preview and convert?',
            answer: 'You can open CSV, TSV, XLSX, XLS, and JSON files for paginated viewing and export them to CSV, TSV, XLSX, or JSON.',
          },
          {
            question: 'Does it support multi-sheet Excel workbooks?',
            answer: 'Yes. You can switch between sheets in the preview bar and export the active sheet to your chosen format.',
          },
          {
            question: 'Are my spreadsheets uploaded to a server?',
            answer: 'No. Parsing, previewing, and conversion all run locally in your browser.',
          },
        ],

  '/markdown': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '粘贴或打开的 Markdown 文档会上传吗？',
            answer: '不会。Markdown 解析和 HTML 渲染完全在你的浏览器本地即时执行，刷新或清空后不会留在服务器上。',
          },
          {
            question: '支持 GitHub 风格的表格和代码块吗？',
            answer: '支持。常见标题、任务/普通列表、表格、引用与围栏代码块均可即时渲染预览。',
          },
        ]
      : [
          {
            question: 'Is my Markdown content sent to any server?',
            answer: 'No. Markdown parsing and HTML rendering run instantly and locally inside your browser.',
          },
          {
            question: 'Does it support GitHub-style tables and code blocks?',
            answer: 'Yes. Headings, lists, blockquotes, fenced code blocks, and GFM tables render live as you type.',
          },
        ],

  '/css/minify': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '基础压缩和激进压缩应该怎么选？',
            answer: '日常上线若担心影响复杂 CSS Hack，推荐先用「基础」模式；追求极致体积且有视觉回归测试时可使用「激进」模式。',
          },
          {
            question: 'CSS 代码会上传服务器处理吗？',
            answer: '不会，所有压缩计算均在浏览器本地完成，支持直接下载 .min.css 文件。',
          },
        ]
      : [
          {
            question: 'Should I choose Basic or Aggressive CSS minification?',
            answer: 'Basic is the safest default for any stylesheet. Use Aggressive when you want maximum byte savings and can verify the rendered UI.',
          },
          {
            question: 'Is my CSS uploaded anywhere?',
            answer: 'No. Minification runs completely locally in your browser and outputs a downloadable .min.css file.',
          },
        ],

  '/css/beautify': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '美化 CSS 会改变原有的样式渲染效果吗？',
            answer: '不会。美化工具仅插入缩进与换行以提高可读性，不修改选择器、属性名与属性值。',
          },
          {
            question: '支持多大的 CSS 文件？',
            answer: '处理全程在浏览器本地执行，常见项目构建出的数百 KB 压缩样式表均可秒级格式化。',
          },
        ]
      : [
          {
            question: 'Does beautifying CSS change how styles render?',
            answer: 'No. Formatting only adds readable indentation and line breaks without altering selectors or property values.',
          },
          {
            question: 'Does CSS formatting happen locally?',
            answer: 'Yes. Everything runs in your browser with no server upload required.',
          },
        ],

  '/archive/compress': (lang) =>
    lang === 'zh'
      ? [
          {
            question: 'ZIP、TAR.GZ、GZIP 和 BROTLI 怎么选择？',
            answer: '多文件或整个文件夹打包优先选 ZIP（全平台通用）或 TAR.GZ（Linux/服务器常用）；单文件压缩可选 GZIP 或压缩率更高的 BROTLI。',
          },
          {
            question: '压缩大文件时数据会上传到云端吗？',
            answer: '不会。全部打包压缩都在浏览器本地内存执行，完成后直接生成本地下载文件。',
          },
        ]
      : [
          {
            question: 'Which format should I pick: ZIP, TAR.GZ, GZIP, or BROTLI?',
            answer: 'Use ZIP (universal) or TAR.GZ (Unix/Linux) for multiple files and folders; use GZIP or higher-ratio BROTLI for compressing a single file.',
          },
          {
            question: 'Are my files uploaded when creating an archive?',
            answer: 'No. Compression runs completely inside your browser and saves the output directly to your device.',
          },
        ],

  '/archive/decompress': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '支持解压哪些压缩包格式？',
            answer: '支持 .zip、.gz（GZIP）、.tar.gz / .tgz、.br（BROTLI）以及未加密的单个 .rar 文件。',
          },
          {
            question: '点击「全部下载」为什么有时会生成一个 ZIP？',
            answer: '当压缩包内包含多个文件时，浏览器无法一次性静默写入多个本地文件，因此会重新打包为一个通用 ZIP 方便一键保存；若只想取某几个文件可直接单点下载。',
          },
        ]
      : [
          {
            question: 'Which archive formats can be extracted here?',
            answer: 'ZIP, GZIP (.gz), TAR.GZ / TGZ, BROTLI (.br), and single unencrypted RAR files are supported.',
          },
          {
            question: 'Why does Download all create a ZIP for multi-file archives?',
            answer: 'Browsers restrict saving many files at once, so multi-file extractions are bundled into a universal ZIP — or you can download any single file directly.',
          },
        ],

  '/archive/rar': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '在线解压 RAR 需要安装软件或上传文件吗？',
            answer: '不需要安装任何客户端，也不会上传文件。工具在浏览器本地通过 WebAssembly 解压 .rar 并列出全部文件。',
          },
          {
            question: '支持带密码的 RAR 或分卷 RAR 吗？',
            answer: '暂不支持加密 RAR 以及 .part1.rar / .r00 等多卷分卷压缩包；若遇到这类文件，建议使用本地解压软件（如 WinRAR、7-Zip 或 Keka）。',
          },
        ]
      : [
          {
            question: 'Does extracting a RAR file upload it to a server?',
            answer: 'No. Extraction runs locally inside your browser using WebAssembly — your archive never leaves your computer.',
          },
          {
            question: 'Are password-protected or split RAR archives supported?',
            answer: 'Not currently. Encrypted RARs and multi-volume split archives (.part1.rar / .r00) require a desktop extractor such as 7-Zip, WinRAR, or Keka.',
          },
        ],

  '/workflow': (lang) =>
    lang === 'zh'
      ? [
          {
            question: '图片工作流和单个工具页面有什么区别？',
            answer: '工作流可以把缩放、裁剪、格式转换和质量压缩串成一条流水线，一次点击对整批图片按顺序执行，避免反复下载再重新上传。',
          },
          {
            question: '工作流配置可以保存复用吗？',
            answer: '可以。点击顶部「下载 JSON」可将当前步骤导出为配置文件，下次通过「导入 JSON」一键还原所有节点与参数。',
          },
        ]
      : [
          {
            question: 'How is Image Workflow different from individual image tools?',
            answer: 'Workflow chains Resize, Crop, format conversion, and compression into a single local pipeline so you never have to download and re-upload between steps.',
          },
          {
            question: 'Can I save and reuse a workflow later?',
            answer: 'Yes. Click Download JSON to save your pipeline and Import JSON anytime to restore every step and setting.',
          },
        ],
};

/**
 * @param {string} logicalPath
 * @param {'en'|'zh'} lang
 * @returns {HowToGuide | null}
 */
export function getRouteHowTo(logicalPath, lang) {
  const fn = ROUTE_HOWTO[logicalPath];
  return fn ? fn(lang) : null;
}

/**
 * @param {string} logicalPath
 * @param {'en'|'zh'} lang
 * @returns {ParamGuideItem[]}
 */
export function getRouteParamGuides(logicalPath, lang) {
  const fn = ROUTE_PARAM_GUIDES[logicalPath];
  return fn ? fn(lang) : [];
}

/**
 * @param {string} logicalPath
 * @param {'en'|'zh'} lang
 * @returns {FaqItem[]}
 */
export function getRouteFaqs(logicalPath, lang) {
  const fn = ROUTE_FAQS[logicalPath];
  return fn ? fn(lang) : [];
}

/**
 * @param {string} logicalPath
 * @param {'en'|'zh'} lang
 * @returns {Array<Record<string, unknown>>}
 */
export function getRouteStructuredData(logicalPath, lang) {
  /** @type {Array<Record<string, unknown>>} */
  const schemas = [];
  const inLanguage = lang === 'zh' ? 'zh-CN' : 'en';

  const howTo = getRouteHowTo(logicalPath, lang);
  if (howTo?.steps?.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: howTo.name,
      inLanguage,
      step: howTo.steps.map((text) => ({ '@type': 'HowToStep', text })),
    });
  }

  const faqs = getRouteFaqs(logicalPath, lang);
  if (faqs.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return schemas;
}
