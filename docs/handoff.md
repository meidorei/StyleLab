# StyleLab 开发交接

[项目首页](../README.md) · [源码与产物](../AGENTS.md#源码与产物) · [维护 Skill](../AGENTS.md#维护-skill) · [测试清单](../AGENTS.md#测试选择)

直接打开仓库根目录的 [index.html](../index.html) 就能离线试用。改网页时编辑 [work/src/](../work/src/)，构建后先验收 `work/source-bundle/StyleLab/`，再把确认过的差异同步到根目录。GitHub Pages 从 `main` 分支根目录发布。

## 先判断要改哪一层

| 任务 | 从这里开始 | 一起核对 |
| --- | --- | --- |
| 改卡片、搜索、收藏或对比 | [app.js](../work/src/app.js) 的 `galleryCard`、`connectExample`、`filtered` 和 `renderCompare` | [筛选主题](../work/src/library/gallery.js)、[搜索别名与旧 ID](../work/src/library/aliases.js) |
| 改动效、布局或交互 | 用条目 ID 查 [catalog.js](../work/src/catalog.js)，再看 [motion.js](../work/src/motion.js)、[layout.js](../work/src/layout.js)、[ux.js](../work/src/ux.js) 或 [interactions/](../work/src/interactions/) | [缩略预览](../work/src/skills/thumbnails.txt)、[实现规范](../work/src/skills/patterns/)、[独立示例生成器](../work/patterns.cjs) |
| 改视觉风格、指南或实验室 | [风格和场景注册](../work/src/library/registry.js)、[封面](../work/src/library/covers.js)、[场景状态](../work/src/studio/shared.js) | [视觉风格卡片设计](../AGENTS.md#视觉风格卡片设计)、经典风格的[原有演示](../work/src/visual.js)、[指南标注](../work/src/library/annotations.js)、[视觉参考图](../work/src/skills/previews/) |
| 改 Skill 正文或阅读器 | [源稿和阅读器](../work/src/skills/)、[生成逻辑](../work/skills.cjs) | 离线正文 `js/skills/content.js`、每个条目的 Markdown 和独立 ZIP |
| 只改项目说明或截图 | [README](../README.md)、[开发约定](../AGENTS.md) 和 [docs/](./) | 核对链接、截图和实际操作即可，跳过构建和打包 |

路由、示例实现、收藏和 Skill 共用条目 ID。例如 `#demo/shape-shift` 打开详情，`#skill/shape-shift` 打开阅读器。检查首页操作时回到「探索图鉴」搜索「轮廓变形」。合并或新增条目时，按[扩展示例](../AGENTS.md#扩展示例)维护旧地址、筛选和[数量断言](../work/expected.cjs)。

## 分开验收风格封面和应用实例

按[视觉风格卡片设计](../AGENTS.md#视觉风格卡片设计)在桌面和手机上分别看封面、操作实例，再把两者放在一起比较。评审时回答三个问题。

1. **遮住标题，还认得出风格吗？** 在首页实际尺寸下看静帧，再直接操作主体。换个题材，哪些造型、排版、材质和动作仍能传达这种风格？
2. **离开图鉴，这个页面能帮谁完成什么事？** 点标题或「用法」打开实例，先不读指南，试着完成一次选择、操作、查看结果和修改。以「多邻国练习」为例，封面上点亮关卡后仍留在图鉴。进入实例应能认出同一条路径，接着答题、看解析、继续练习。
3. **哪些设计值得带到另一个产品里？** 对照首屏和操作后的画面，指出一处具体做法及其作用。比如账单把金额按小数点对齐，便于逐行比较。若实例只是放大封面或多放几个按钮，回到[应用实例的设计标准](../AGENTS.md#应用实例的设计标准)检查还缺哪些内容和状态。

例如[液态金属节拍器](../index.html#demo/metal)通过滑块、选中的拍号和播放键表现镜面反光。先在封面选择 120 BPM，再进实例核对读数、点按测速、开始练习并暂停。去掉题材相关的装饰后，速度、当前拍和主要操作都应容易辨认。

验收介绍型首页时，先看首屏能否回答访客最关心的问题，再从首页走到下一步。

- [Flow 睡眠声景](../index.html#demo/mesh)让访客先听产品能提供什么。在封面拖动光心、点月亮换时长，进首页核对波形和倒计时。开始试听后打开「混音与定时」，调整雨声再点「完成」，试听应继续。
- [方合建筑事务所](../index.html#demo/bauhaus)用两件作品介绍业务。切到住宅，读完项目说明后去「关于」了解事务所，再进入开放日预约。核对封面转过的六格、日期和人数，改期后检查来访券。

### 在同一场景对照风格

图鉴的 [风格对比](../index.html#compare) 并排展示所选封面。[组合实验室](../index.html#lab) 则让所有风格共用一个场景。`#lab/<风格 ID>/<场景键>` 只记录配置。未指定场景时以项目任务开始，旧链接中的 `lock=1` 可省略。

1. 打开[个人钱包](../index.html#lab/metal/wallet)，换账户、翻面，再用上一个、下一个、风格选择器、随机风格和 `Alt + ↑ / ↓` 切换。账户、卡面、数字、筛选和选中的记录应保持不变。窄屏重复一次。
2. 从指南首屏点「实验室对比」，确认仍在刚才的场景。只有明确指定目标时才应跳转，例如「封面细节」中的「打开个人钱包场景」和「换个场景用」里的具名按钮。指南有独立应用时，下载的 `assets/page.html` 应与该应用一致。
3. 在[音乐播放](../index.html#lab/vapor/sound)里选第二首歌、拖动进度，再切换磁带、纯黑和蒸汽波。检查歌名、队列、时间和音量。去[蒸汽波指南](../index.html#demo/vapor)才会用到调频与存台。

在 [shell.js](../work/src/studio/shell.js) 查看 `openExperience`、`chooseStyle` 与地址处理。[shared.js](../work/src/studio/shared.js) 的 `session` 按场景存放数据，`productHTML` 渲染共享任务。指南的专属功能放在 [instances/](../work/src/instances/) 或用 `studyItem` 限定。先运行 `node work/lab-comparison-test.cjs` 检查入口与状态，再用 `node work/studio-matrix.cjs` 查看全部风格与场景的组合。

### 怎样判断实例是否太简单

先看一次操作对用户有什么用。在[耳机选购](../index.html#demo/minimal)里换色、加入购物袋，再换一种颜色，能分清正在看的款式和已加入的款式。在[今日待办](../index.html#demo/material)里勾掉一项，进度环与剩余数量一起更新。这两页控件很少，用户仍能核对结果、改变决定。

遇到「太简单，找个具体应用」的反馈，先找出缺少的内容或操作。下表给出可选的改法，选题可以随设计调整。

| 风格 | 评审时追问 | 可选的场景与操作 |
| --- | --- | --- |
| 日系杂志 | 翻过几张照片后，读者能读到什么？ | 做一期京都旅行专题，从目录选一篇，读到一半去看目的地介绍，返回后接着读。 |
| 网格渐变 | 访客在首屏能听出产品的特点吗？ | 把试听放在产品介绍旁，拖动光心调节雨声与海浪声，波形跟随变化。 |
| 暗黑模式 | 曲线出现突变时，能查清原因吗？ | 在资产页选中变动点，查看对应账户和收支明细，返回时保留时间范围。 |
| 像素风 | 清单里的物资在营地里有什么用？ | 在营地地图上选址、搭帐篷，查看消耗了哪些物资、增加了几个床位。 |
| 东方水墨 | 观众能在画中找到解读提到的笔法吗？ | 从数字博物馆的藏品目录进入长卷，点一段解读，定位到对应局部，再回看全卷。 |

### 复查导出功能和品牌还原

**检查导出的用途。** 暂时遮住源码、复制样式和导出入口，看用户能否在页面内完成任务。若只剩调色和预览，回到[风格与题材](../AGENTS.md#风格与题材)重新选题。复用界面所需的资料放在指南的「设计参数」和 Skill 里。专业工具要能在导出前检验作品，例如在[孔版印刷](../index.html#demo/riso)里留样、移动红版、恢复留样，核对合印位置。

**品牌实例单独核对。** 把实例与真实产品的同一功能页并排，遮住名称和标志，分别比较首屏和操作后的状态。以支付宝账单为例，沿着切换月份、查找交易、打开明细的顺序，记录入口位置、列表密度、图标和金额排版的具体差异。

### 记录评审意见

写清问题出在首页卡片、应用实例还是两者的衔接，并说明操作、看到的结果和期望的变化。若同屏评审时发现整页忽大忽小，在风格指南里以固定窗口宽度重复同一操作。耳机加入购物袋、杂志展开正文后翻页都可能改变内容高度。若只有评审页连文字和控件一起缩放，先检查预览框的缩放逻辑，避免误判为实例布局问题。

遇到相似封面时，先按[风格去重](../AGENTS.md#风格去重)对照实例。只改封面时，把改动限制在卡片的渲染和交互范围内，复查指南与实验室里的完整流程。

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

[构建脚本](../work/build.cjs)会写入并核对暂存站点。此时根目录仍是原来的版本。要手动查看新页面，打开 `work/source-bundle/StyleLab/index.html`。如果新增的 JS 或 CSS 没有加载，检查 [parts.cjs](../work/parts.cjs) 的文件清单和加载顺序。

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

### 3. 验证单个条目的 Skill 下载

[patterns.cjs](../work/patterns.cjs) 会从示例源码提取共用函数和样式。即使只打算改首页，也要查看 `skills/` 的实际差异。同步后运行 `node work/skills-test.cjs .`，核对根目录中每份 Skill 的正文、独立 ZIP 和下载链接。

动效、布局和交互的离线示例可用 `node work/patterns-test.cjs --pixels shape-shift ink-trail` 解压暂存目录中的独立 ZIP，与图鉴对照。省略 ID 可测全部，追加 `--details` 可查看逐项检查结果。

交接前用 `git status --short` 和 `git diff --check` 核对范围。说明改了哪些入口、同步了哪些产物、跑过哪些测试和还未验证的情况。`work/qa/` 与 `work/source-bundle/` 只在本机使用。
