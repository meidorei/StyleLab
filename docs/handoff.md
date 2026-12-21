# StyleLab 开发交接

[项目首页](../README.md) · [源码与产物](../AGENTS.md#源码与产物) · [维护 Skill](../AGENTS.md#维护-skill) · [测试清单](../AGENTS.md#测试选择)

直接打开仓库根目录的 [index.html](../index.html) 就能离线试用。改网页时编辑 [work/src/](../work/src/)，构建后先验收 `work/source-bundle/StyleLab/`，再把确认过的差异同步到根目录。GitHub Pages 从 `main` 分支根目录发布。

## 先判断要改哪一层

| 任务 | 从这里开始 | 一起核对 |
| --- | --- | --- |
| 改卡片、搜索、收藏或对比 | [app.js](../work/src/app.js) 的 `galleryCard`、`connectExample`、`filtered` 和 `renderCompare` | [筛选主题](../work/src/library/gallery.js)、[搜索别名与旧 ID](../work/src/library/aliases.js) |
| 改动效、布局或交互 | 用条目 ID 查 [catalog.js](../work/src/catalog.js)，再看 [motion.js](../work/src/motion.js)、[layout.js](../work/src/layout.js)、[ux.js](../work/src/ux.js) 或 [interactions/](../work/src/interactions/) | [缩略预览](../work/src/skills/thumbnails.txt)、[实现规范](../work/src/skills/patterns/)、[独立示例生成器](../work/patterns.cjs) |
| 改视觉风格、指南或实验室 | [风格和场景注册](../work/src/library/registry.js)、[封面](../work/src/library/covers.js)、[场景状态](../work/src/studio/shared.js) | 经典风格的[原有演示](../work/src/visual.js)、[指南标注](../work/src/library/annotations.js)、[视觉参考图](../work/src/skills/previews/) |
| 改 Skill 正文或阅读器 | [源稿和阅读器](../work/src/skills/)、[生成逻辑](../work/skills.cjs) | 离线正文 `js/skills/content.js`、单份 Markdown 和 ZIP、对应合集 |
| 只改项目说明或截图 | [README](../README.md)、[开发约定](../AGENTS.md) 和 [docs/](./) | 核对链接、截图和实际操作即可，跳过构建和打包 |

路由、示例实现、收藏和 Skill 共用条目 ID。例如 `#demo/shape-shift` 打开详情，`#skill/shape-shift` 打开阅读器。检查首页操作时回到「探索图鉴」搜索「轮廓变形」。合并或新增条目时，按[扩展示例](../AGENTS.md#扩展示例)维护旧地址、筛选和[数量断言](../work/expected.cjs)。

## 以轮廓变形为例

对照[桌面卡片](motion-cards.png)、[手机卡片](motion-cards-mobile.png)和[波纹翻板详情](motion-versions.jpg)，可以看到详情沿用卡片的构图，播放工具在画面外。

1. **定位图形**　在 [kinetics.js](../work/src/interactions/kinetics.js) 搜 `kinetic('shape-shift'`。总时长为 1600 毫秒，`.34` 让封面停在第 544 毫秒。形变比例由 `kAt(t,.03,.94)` 计算，画面只展示花瓣轮廓的变化。只改轮廓时看这里的 `contour` 路径，改上方共用的 `kinetic` 会影响全部 18 个双版本动效。
2. **跟踪事件**　[scenes.js](../work/src/scenes.js) 的 `sample` 生成结构，`connect` 给每个实例分配独立的 `api.s`，并将 `data-act` 交给示例处理。`dragStudy` 区分点按和拖动。`api.redraw()` 会替换画布内部节点，状态放在 `api.s`，动画和外部监听通过 `api.onCleanup` 清理。
3. **限定范围**　首页、收藏和动效详情共用 [app.js](../work/src/app.js) 的 `cardPreview`。把共用画面样式放在 `.motion-card` 下，挂载时用 `api.view.closest('.motion-card')` 判断。对比页也用 `.cover`，它和独立示例保留各自的版本按钮。具体规则见[封面交互](../AGENTS.md#封面交互)。
4. **核对说明**　操作方式变化时检查 [thumbnails.txt](../work/src/skills/thumbnails.txt)。改时长或形变曲线时，对照[动效实现规范](../work/src/skills/patterns/motion.txt)和[关键时刻](../work/src/skills/patterns/timing.txt)。打开[轮廓变形 Skill](../skills/shape-shift.md) 可核对上一次同步的「动效参数」。

### 手动验收

按[动效卡片设计](../AGENTS.md#动效卡片设计)检查新卡片。先在实际卡片尺寸下遮住下方标题和说明，看静帧能否认出主体。再慢放一遍，看最明显的变化是否正是要演示的效果。

| 在哪里试 | 操作与预期 |
| --- | --- |
| 桌面和手机构图 | 查看封面、动作幅度最大的一帧和结束帧。删字后检查有无偏移或大块空白，拖动路径是否仍贴合主体。在首页和详情以同宽对照静帧，确认主体、位置和留白一致。再检查收藏、对比和离线示例。 |
| 首页网格和列表 | 搜索 `双版本`。封面没有额外的版本按钮。点轮廓播放「星芒」，再点播放「方圆」。左右拖动后停在所选帧，松手不重播、不跳转。 |
| 键盘和触屏 | 聚焦轮廓后，按左右方向键每次前进或后退 80 毫秒，`Home` 和 `End` 到首尾。手机横拖调进度，竖滑可滚动页面。再试「笔锋描边」，沿笔迹拖过交叉处，笔尖应沿原笔画移动。 |
| 详情与对比 | 在「方圆」时点「用法」。详情沿用该版封面帧，无额外版本按钮。点画面播放，拖动定位，用「播放效果」重播同一版。打开「信号回转」，确认只有卡片图标，点按可播放和暂停。加入对比后检查各自的控件。 |
| 减少动态效果 | 开启后点按轮廓，直接看到对应的终态。拖动和键盘仍可定位中间帧。 |
| 离线示例 | 解压单份 Skill，打开 `assets/example.html`，切换版本并点「保存 SVG」。这 18 个动效的静帧导出入口在离线示例中。 |

## 从源码到根目录

以下 PowerShell 命令都在仓库根目录执行。先看已有修改和当前 Node.js 路径。构建脚本从 Node.js 可执行文件目录的 `../node_modules` 加载 Lucide 和 JSZip。浏览器测试还用到 Playwright 和 [common.cjs](../work/common.cjs) 指定的 Edge，像素比对需要 Sharp。

```powershell
git status --short --branch
node -p "process.execPath"
node -p "require('node:path').join(require('node:path').dirname(process.execPath), '..', 'node_modules')"
```

### 1. 构建并验证暂存站点

首次拉取仓库后，先构建出测试要读取的暂存站点。以下测试适用于双版本动效，其他改动按[测试清单](../AGENTS.md#测试选择)选择。若修改了共用函数，还要覆盖其他受影响的条目。

```powershell
node work/build.cjs
node work/gallery-test.cjs
node work/motion-test.cjs
node work/creative-test.cjs
node work/touch.cjs
node work/motion-player-test.cjs
node work/patterns-test.cjs --pixels shape-shift ink-trail
```

[构建脚本](../work/build.cjs)会写入并核对暂存站点。此时根目录和 `outputs/` 仍是原来的版本。要手动查看新页面，打开 `work/source-bundle/StyleLab/index.html`。如果新增的 JS 或 CSS 没有加载，检查 [parts.cjs](../work/parts.cjs) 的文件清单和加载顺序。

### 2. 比较并同步差异

下面的命令只读，逐项比较站点文件。`git diff --no-index` 返回 1 表示有差异，全部一致时没有差异摘要。

```powershell
foreach ($item in 'index.html', '.nojekyll', 'css', 'js', 'media', 'skills') {
  git diff --no-index --stat -- "work/source-bundle/StyleLab/$item" "./$item"
  if ($LASTEXITCODE -gt 1) { throw "Comparison failed for $item" }
}
```

先对照最初的 `git status`，保护已有修改。按相对路径逐文件同步确认过的差异。例如 `work/src/library/gallery.css` 会生成 `css/library-gallery.css`，JS 则保留子目录。构建会保留旧文件，删除或改名时另外检查两边有无残留，尤其是旧 ID 对应的 Markdown 和 ZIP。

同步后重跑上面的比较，再运行 `node work/package-test.cjs` 检查离线加载与基本操作。改了界面可用 `node work/equivalence.cjs` 对照两边的桌面和手机截图。

### 3. 有独立包变化时更新合集

[patterns.cjs](../work/patterns.cjs) 会从示例源码提取共用函数和样式。即使只打算改首页，也要查看 `skills/` 的实际差异。先执行 `node work/skills-test.cjs .` 验证根目录，再按变化的类别更新合集。

| 变化范围 | 更新命令 | 产物 |
| --- | --- | --- |
| 视觉风格 | `node work/skills.cjs --pack-visual` | [视觉风格合集](../outputs/StyleLab-visual-skills.zip) |
| 动效、布局或交互 | `node work/skills.cjs --pack-implementation` | [动效、布局与交互合集](../outputs/StyleLab-implementation-skills.zip) |

后者可用 `node work/patterns-test.cjs --bundle --pixels shape-shift ink-trail` 对照单份 ZIP 验收，省略 ID 可测全部。遇到 `preview differs from staging` 时，先比较报错条目的根目录 ZIP 和暂存 ZIP。

交接前用 `git status --short` 和 `git diff --check` 核对范围。说明改了哪些入口、同步了哪些产物、跑过哪些测试和还未验证的情况。`work/qa/` 与 `work/source-bundle/` 只在本机使用。
