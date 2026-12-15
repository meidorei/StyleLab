# StyleLab 项目开发约定

使用说明、场景入口和快捷键见 [README.md](README.md)。本项目使用原生 HTML、CSS 和 JavaScript，运行时可离线打开。以下命令都从项目根目录执行。

## 源码与产物

**在 [work/src/](work/src/) 修改网页。** 根目录预览和单文件版由同一份源码生成。只改根目录的文件会导致预览和测试版本不一致。

| 路径 | 用途 |
| --- | --- |
| [work/src/index.html](work/src/index.html) | HTML 模板。保留 `<!-- styles -->` 和 `<!-- scripts -->` 两个构建标记 |
| [work/parts.cjs](work/parts.cjs) | CSS、JS 的加载顺序。新增文件时写入相对 `work/src/` 的路径，省略扩展名 |
| [work/src/foundations.js](work/src/foundations.js)、[catalog.js](work/src/catalog.js)、[scenes.js](work/src/scenes.js) | 公共工具、基础条目、图鉴及详情中各示例的渲染和事件 |
| [work/src/app.js](work/src/app.js) | 搜索、导航、收藏、对比、详情与浏览器存储 |
| [work/src/library/](work/src/library/) | 风格和场景注册、来源映射、材质、封面、筛选与下拉菜单 |
| [work/src/studio/](work/src/studio/)、[work/src/lab.js](work/src/lab.js) | 组合实验室外壳、共享场景及状态。项目任务由 `lab.js` 和 `lab.css` 单独实现 |
| [work/src/interactions/](work/src/interactions/) | 控件、手势与加载动效示例 |
| [work/icons.txt](work/icons.txt)、[work/media.json](work/media.json)、[work/src/media/](work/src/media/) | 图标清单、素材元数据和构建时使用的 WebP 文件 |
| `outputs/index.html` | 内嵌 CSS、JS、图标和图片的独立页面 |
| `work/source-bundle/StyleLab/` | 分文件版的暂存目录。核对差异后同步至根目录 `index.html`、`css/`、`js/`、`media/` |
| `outputs/StyleLab-source.zip` | 分文件网页压缩包，顶层目录为 `StyleLab/`。开发脚本和测试留在项目内 |
| `work/qa/` | 测试截图与解压验收目录。README 使用的截图单独放在 `docs/` |

## 构建与同步

日常预览可双击根目录 [index.html](index.html)，或在 PowerShell 执行 `Start-Process .\index.html`。仅浏览页面时无需 Node.js。

构建使用 Node.js 和 Lucide，浏览器测试使用 Playwright 与 [work/common.cjs](work/common.cjs) 指定的 Edge。像素比对和素材转换还依赖 Sharp。脚本从 Node.js 可执行文件所在目录的 `../node_modules` 解析依赖。排查路径时可先执行 `node -p "process.execPath"`。

```powershell
node work/build.cjs
node work/source-bundle.cjs
```

1. [build.cjs](work/build.cjs) 按清单拼接并检查脚本语法，覆盖 `outputs/index.html`。它直接读取已提交的 WebP，无需原始 PNG。
2. [source-bundle.cjs](work/source-bundle.cjs) 核对当前 CSS、JS 和图片是否包含在单文件版中，写入分文件暂存目录。JS 保留子目录，CSS 平铺并把路径分隔符转为 `-`，例如 `library/selects.css` 对应 `css/library-selects.css`。这样各样式表能从相同位置引用图片。
3. 对照暂存目录与根目录，保护已有改动，只同步已检查的变更。检查生成的 `js/icons.js`、`css/media.css` 和入口文件。移除或重命名模块时也要检查遗留文件，构建脚本不会清空目录。
4. 根目录同步和更新 ZIP 都是独立步骤。修改文档时无需重新生成网页。修改网页时按下方测试范围验证对应版本。

如需重新生成 WebP，按 `work/media.json` 中的名称将原图放在 `work/originals/<name>.png`，或在 `work/media.local.json` 中用图片名映射本机原图绝对路径。两处均由 Git 忽略，路径映射优先。[assets.cjs](work/assets.cjs) 会先检查所有原图是否存在，再逐一覆盖 `work/src/media/` 中的 WebP。普通构建可跳过这一步。

## 扩展示例

- 采用 camelCase 函数名、kebab-case CSS 类名。沿用附近缩进，共享工具通常两空格，紧凑的示例处理函数通常一空格。当前没有统一的格式化或 lint 配置。
- 保持中文界面、图标按钮的可访问名称、可见焦点和减少动态效果支持。条目 ID 要稳定、唯一，收藏、对比和 `#demo/<id>` 链接都依赖它。
- **新增视觉风格**时，参考 [products.js](work/src/library/products.js) 等风格表，按 `stylesFor` 的格式填写 `id|中文名|英文名|默认场景|材质|五个色值|设计说明`。五色依次为背景、表面、文字、主色、辅助色，以空格分隔，使用不带 `#` 的六位十六进制值。场景与类别见 [registry.js](work/src/library/registry.js)。
- 以 `spotify` 为例，它属于 `brand` 类别，默认场景为 `sound`，材质为 `stage`。[materials.js](work/src/library/materials.js) 把材质写入 `data-look`，并把五色转换成 `--ground`、`--sheet`、`--pen`、`--signal`、`--second`。调整造型时查看 [materials.css](work/src/library/materials.css) 和 [studio/variants.css](work/src/studio/variants.css)。
- [classics.js](work/src/library/classics.js) 将原有 36 个视觉条目接入实验室，保留原来的小型演示。其余 135 个风格由 `stylesFor` 创建条目，[covers.js](work/src/library/covers.js) 按场景注册封面，无需在 `catalog.js` 重复添加。参考仓库和原名在 [sources.js](work/src/library/sources.js) 维护。当前矩阵测试检查非原有风格的来源映射及基础色板对比度。
- **新增场景**时，在 `registry.js` 登记名称、图标、提示和标签，参考 [studio/shared.js](work/src/studio/shared.js) 用 `product(key, definition)` 注册实现。在 [presets.js](work/src/library/presets.js) 和 `covers.js` 补齐预览状态及进入整页时的选择。`mount` 创建的定时器、动画或监听器由它返回的清理函数释放。
- **新增动效、布局或交互**时，将条目与实现、样式关联。例如 `catalog.js` 中的 `spring` 对应 `motion.js` 的 `motion('spring', …)` 和 `motion.css` 的 `.d-spring`。`interactions/` 的扩展示例随模块注册。动态引用的 Lucide 图标要列入 `work/icons.txt`。
- **修改下拉菜单**时，检查 [selects.js](work/src/library/selects.js) 和 [selects.css](work/src/library/selects.css)。`selectField` 在支持 `base-select` 的浏览器使用可定制的原生菜单，其他浏览器使用兼容列表。两条路径都通过 `select` 传递值与事件。验证菜单展开、键盘取消、触屏滚动、深浅主题及弹窗内焦点。

## 测试选择

先生成测试要读取的版本。功能测试命名为 `work/<feature>-test.cjs`，使用 Playwright 和 `node:assert/strict`。当前没有覆盖率阈值。

| 检查范围 | 从根目录运行 | 读取的版本 |
| --- | --- | --- |
| 交互、详情、收藏、对比、搜索 | `node work/smoke.cjs` | 单文件 |
| 全部 287 个示例的详情、控件名称、键盘、减少动效、异常存储及链接 | `node work/final-audit.cjs` | 单文件 |
| 视觉、动效、布局和交互专项 | `node work/visual-test.cjs`、`node work/motion-test.cjs`、`node work/layout-test.cjs`、`node work/ux-test.cjs` | 单文件 |
| 手势、控件、加载动效和触屏 | `node work/moments-test.cjs`、`node work/touch.cjs` | 单文件 |
| 16 个场景的交互流程、任务布局 | `node work/studio-test.cjs`、`node work/lab-test.cjs` | 单文件 |
| 下拉菜单的原生与兼容路径、快捷键和草稿保留 | `node work/selects-test.cjs` | 单文件及分文件暂存版 |
| 封面状态与整页联动、风格与场景组合的渲染 | `node work/covers-test.cjs`、`node work/studio-matrix.cjs` | 分文件暂存版 |
| 资源加载、基本交互和像素一致性 | `node work/package-test.cjs`、`node work/equivalence.cjs` | 根目录预览与单文件 |

[expected.cjs](work/expected.cjs) 独立记录分类数量、总数、场景数和图片数。增删内容后按实际变化同步断言与 README。另查 `covers-test.cjs` 的封面数量和状态数、`studio-matrix.cjs` 的来源映射、`studio-test.cjs` 与 `selects-test.cjs` 的筛选项断言。矩阵检查在 1440 和 390 像素下渲染全部 2,736 种组合，在 320 和 940 像素下补查默认场景。具体操作流程由场景专项测试覆盖。

## 压缩包验收

需要刷新交付包时，先确认暂存目录与根目录一致。以下 PowerShell 命令会覆盖同名 ZIP 和验收目录内的同名文件。两项 `ship-` 测试从 `work/qa/release-check/StyleLab/index.html` 读取解压后的页面，不会自动解压。

```powershell
Compress-Archive -LiteralPath .\work\source-bundle\StyleLab -DestinationPath .\outputs\StyleLab-source.zip -Force
Expand-Archive -LiteralPath .\outputs\StyleLab-source.zip -DestinationPath .\work\qa\release-check -Force
node work/ship-package-test.cjs
node work/ship-equivalence.cjs
```

`equivalence.cjs` 和 `ship-equivalence.cjs` 写入相同的 `work/qa/eq-*.png`，请依次运行。检查失败时对照两张截图及输出的差异区域，再核实入口、资源路径和构建版本。

## 提交与评审

默认分支为 `main`。提交标题宜简短并采用祈使句，例如 `Fix spring switch reset`。PR 中说明改动、相关问题和已运行的检查。涉及界面变化时附上桌面与手机截图。提交前检查暂存内容，避免带入本机路径、测试截图或暂存副本。
