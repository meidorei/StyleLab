# StyleLab · 界面设计图鉴

**[在线体验 StyleLab](https://meidorei.github.io/StyleLab/)** · [下载 171 份视觉风格 Skill](https://meidorei.github.io/StyleLab/outputs/StyleLab-visual-skills.zip) · [下载 116 份动效、布局与交互 Skill](https://meidorei.github.io/StyleLab/outputs/StyleLab-implementation-skills.zip)

StyleLab 是面向设计师和前端开发者的中文界面设计图鉴。你可以动手试用 **287 个示例**，并排比较最多 3 个设计，再复制中文提示词或下载带源码的 Skill。**171 份风格指南**在完整页面中标出 **513 处设计细节**，每种风格都能换到 16 个场景里试用。

第一次来，可以从[个人钱包](https://meidorei.github.io/StyleLab/#lab/glass/wallet?lock=1)开始。展开「咖啡与面包」，点「下一个」切换风格，看看哪种排版最容易读清扣款前后的余额。也可以试试[弹簧回弹](https://meidorei.github.io/StyleLab/#demo/spring)、[响应式网格](https://meidorei.github.io/StyleLab/#demo/responsive)或[滑动确认](https://meidorei.github.io/StyleLab/#demo/swipe-confirm)。

**离线使用**　下载并解压仓库，或将仓库克隆到本地。用浏览器打开根目录的 [index.html](index.html)，无需安装依赖或启动服务器。移动网站时请一起保留同级的 `css/`、`js/`、`media/` 和 `skills/`。

[浏览图鉴](#从一张卡片开始) · [复制提示词或下载 Skill](#复制设计提示词或下载-skill) · [阅读风格指南](#读一份风格指南) · [体验 16 个场景](#在组合实验室里切换风格) · [收藏与对比](#并排比较收藏喜欢的设计) · [开发与验证](AGENTS.md)

![首页按类别分组，视觉风格下方展示玻璃拟态、极简主义等实例，右侧可跳到动效、布局和交互](docs/gallery-preview.jpg)

## 复制设计提示词或下载 Skill

点卡片名称打开详情，再点「Skill」即可阅读和下载，见[阅读器截图](docs/skill-reader.jpg)。「风格对比」中每列都有自己的 Skill。组合实验室提供当前视觉风格的 Skill，切换场景、预览宽度或入场动效不会改变提示词。

- **复制提示词**　把包含参考要点的完整 Markdown 粘贴到 AI 对话里，加上自己的目标和范围。例如复制玻璃拟态后，补充「只调整现有工具栏，保留按钮布局与操作逻辑」。浏览器无法自动复制时，阅读器会选中全文，按 `Ctrl+C` 或 `⌘C` 即可。
- **下载 Skill**　以玻璃拟态为例，解压[独立技能包](skills/glass.zip)后保留整个 `stylelab-glass/` 文件夹。`SKILL.md` 是入口，`agents/openai.yaml` 提供显示信息，`references/` 保存按需查阅的技术细节。下载不会自动安装。
- **分享原文或文件**　在线打开时，可复制 [Markdown 原文](skills/glass.md)的链接或 ZIP 下载链接。离线打开时，带「本机」的链接只在原路径有效。分享给别人时请发送对应文件。

### 用一个视觉 Skill 做完整主题

[下载全部 171 份视觉 Skill](outputs/StyleLab-visual-skills.zip)，解压后每个 `stylelab-<名称>/` 文件夹都能单独使用。也可以只取图鉴中选定的那一份。让模型读取对应文件夹中的 `SKILL.md`，保留旁边的参考文档和素材。可以这样提要求。

> 请用 `$stylelab-glass` 为现有列表、详情和设置页实现统一的玻璃拟态主题。保留业务内容和交互，在桌面、手机上检查表单、弹窗、选中、错误与键盘焦点。

- **直接操作整页**　打开 `assets/page.html`，可以离线操作该风格在指南中的默认页面。布局和交互源码在旁边的 `page.css`、`page.js`，连同所用的 WebP 一起保留。页面使用本地示例数据，会话中的跨页内容通过本地对话框查看。
- **对照原图和组件**　打开 `assets/example.html`，切换宽屏与窄屏，对照图鉴原图、三处标注和实测字阶。下方可以选择分组、改名、触发错误、打开对话框或切换明暗配色。
- **移植到项目**　`assets/theme.css` 内含局部作用域的变量和组件样式。按目标组件映射类名。默认配色与参数来自图鉴，另一套明暗配色是可选的延伸方案。产品风格参考图鉴中的实现。
- **只发文字**　「复制提示词」或 [Markdown 原文](skills/glass.md) 包含整页构图、窄屏重排、字阶、间距、材质、状态与验收方法。换业务时说明需要的内容和操作，让模型按视觉角色重新组织页面。原图、可运行页面和样式表随 ZIP 提供。

### 用一个 Skill 复现动效、布局或交互

[下载 116 份实现类 Skill](outputs/StyleLab-implementation-skills.zip)，或只下载需要的那一份。解压后把对应的 `stylelab-<名称>/` 文件夹交给模型，从 `SKILL.md` 开始。每份都给出图鉴中的关键参数、一个换用业务内容的例子和可操作的验收方法。

| 类别 | 单独下载 | 可以这样提要求 |
| --- | --- | --- |
| 42 个动效 | [弹簧回弹](skills/spring.zip) | 用 `$stylelab-spring` 做专注计时器的自动休息开关，保留图鉴中的回弹节奏，检查快速反向。 |
| 18 个布局 | [响应式网格](skills/responsive.zip) | 用 `$stylelab-responsive` 做六个仓库的库存概览，保留宽度滑杆和每次换列时的信息取舍。 |
| 56 个交互 | [滑动确认](skills/swipe-confirm.zip) | 用 `$stylelab-swipe-confirm` 做工作坊签到，检查临界距离、取消、键盘确认和复位。 |

打开包内的 `assets/example.html` 即可离线操作原效果。动效可以调速，所有示例都可以重置。`assets/effect.css` 提供具体样式，`assets/effect.js` 包含结构、状态和事件处理，图片随包提供。移植时将演示数据换成项目内容，保留已有的业务逻辑。

只能传文字时，直接用「复制提示词」或 [Markdown 原文](skills/swipe-confirm.md)。两者都包含实现规范、示例和技术要点。文中的无单位长度按图鉴画布宽度换算，例如画布宽 400px 时，滑动确认的 50 个单位对应 200px。

### 直接打开指定内容

点击下表第一列可以在线打开玻璃拟态的三个入口。离线使用时，把第二列的地址片段接在本地 `index.html` 后面。

| 在线体验 | 地址片段 | 打开后可以做什么 |
| --- | --- | --- |
| [风格指南](https://meidorei.github.io/StyleLab/#demo/glass) | `#demo/glass` | 在钱包实例中定位标注、查看设计参数 |
| [Skill 阅读器](https://meidorei.github.io/StyleLab/#skill/glass) | `#skill/glass` | 阅读、复制提示词或下载独立技能包 |
| [组合实验室](https://meidorei.github.io/StyleLab/#lab/glass/wallet?lock=1) | `#lab/glass/wallet?lock=1` | 固定个人钱包，切换风格对照同一笔交易 |

所有条目都有详情和 Skill，视觉风格还能进入实验室。地址片段保留条目 ID 的大小写。比如 `#skill/compareSlider` 对应的文件是 [compare-slider.md](skills/compare-slider.md) 和 [compare-slider.zip](skills/compare-slider.zip)。

## 从一张卡片开始

首页默认按类别分组，卡片标题旁会标明「风格」「动效」「布局」或「交互」。试着点「玻璃拟态」封面翻转银行卡，再点分组标题右侧的「动效 ↓」跳到动态效果。点「风格 ↑」返回，银行卡仍会显示背面。

在顶部选择类别就能单独浏览这一类。用「筛选」限定浏览范围、风格类别和默认场景。按 `/` 或点手机右上角的放大镜，搜索名称、别名、设计主旨或标注标题。用空格分开多个关键词，结果会同时匹配这些词。试试 `玻璃拟态 余额卡面`。

按类别浏览时，在详情中按 `←` 或 `→` 会在当前组内循环。点「按类别」可换成精选排序、英文名称 A–Z 或随机排列。「我的收藏」默认按收藏时间从新到旧排列，也能切换到「按类别」。

| 类别 | 数量 | 试试这些操作 | 提示词原文 |
| --- | ---: | --- | --- |
| 视觉风格 | 171 | 点「玻璃拟态」旁的「用法」，对照余额卡面和明细列表，看看哪些位置适合透出背景。 | [玻璃拟态](skills/glass.md) |
| 动态效果 | 42 | 把「弹簧回弹」的播放速度调到 0.5×，观察开关圆钮怎样越过终点再回落。 | [弹簧回弹](skills/spring.md) |
| 页面布局 | 18 | 拖动「响应式网格」的宽度滑块，对照一列、两列和三列下天气卡的信息取舍。 | [响应式网格](skills/responsive.md) |
| 交互体验 | 56 | 在「组合筛选」中叠加免费、中文和离线条件，观察筛选项和结果卡片如何变化。 | [组合筛选](skills/filter.md) |

在「动态效果」里展开「纸张折叠」等 18 个加载示例，点「单看动效」查看运动轨迹，或点「查看结果」对照等待与完成时的内容。「重播过程」可以返回等待状态。加载示例中的导出、连接和预约均为离线模拟。

## 读一份风格指南

点「阅读风格指南」会打开当前结果中的第一种风格。要查看特定风格，点卡片上的名称或「用法」。也可以直接打开 `index.html#demo/brutal`，看看新粗野主义在展览预约页里如何处理海报、时间选择和预约按钮。

![新粗野主义风格指南，左侧是两人预约成功后的体验票，右侧选中对应的票根说明](docs/style-guide.jpg)

1. **应用实例**　选「平面展」的 16:30 场，把人数加到 2 人，点「预约入场」生成上图的体验票。点「参观路线」看参观顺序，或点「修改预约」换场次。桌面可点手机图标检查窄屏排版。
2. **设计拆解**　点「预约与票根」，四角标记会框出票根，再点一次即可收起。换到「玻璃拟态」后，先展开一笔收支，再选「收支明细」，就能对照[手机上的交易凭证和说明](docs/style-guide-mobile.jpg)。
3. **设计参数**　查看当前宽度下的内边距、区块间距和圆角，按用途复制五种配色。「字体与层级」用三行字样展示当前元素的字体顺序、字号、字重和行高，点「复制排版 CSS」即可复用。换设备时，实际字形取决于本机字体。对比度按纯色计算，照片、渐变和透明背景需要结合画面判断。
4. **换个场景用**　打开建议的第二个场景，保留同一种风格。也可复制说明卡的 CSS，或复制自带样式、能独立展开的 HTML 片段。引用本机图片的背景会转成渐变，便于在其他项目里试用。
5. **封面细节**　回看图鉴里的小尺寸设计。在文档封面点文件名切换预览，点「编辑」进入对应文档。在照片墙和任务清单中可直接打开某张照片或某条任务，返回后仍能看到原来的选择。拟物音量旋钮可以沿圆弧拖动，也可聚焦滑杆用方向键调节。

### 对照操作前后的细节

商店里的商品图可以放大后拖动，键盘方向键也能移动查看位置。音乐播放器里，收藏一首歌后打开「喜欢」，可以继续添加其他曲目。设计练习答完四题后可以单独重练错题。电子书架里可以给不同章节各留一个段落书签，复制摘录会带上书名和章节。返回「全部」后仍能从上次读到的位置继续。

![极简商店的商品规格、音乐播放器的当前曲目、像素风答题反馈与水墨书架的书签](docs/interaction-states.jpg)

在「新拟态」的「换个场景用」中进入设备控制。沿旋钮外圈转动，或从中心向上拖动，再用滑杆微调亮度。试着换到「经典拟物」和「像素风」，比较数字、灯罩和开关的处理。也可以在展览预约里选「出版展」，对照新中式、包豪斯与双色孔版的海报和票根。

在「小红书笔记」或「Pinterest 灵感板」里切到「关注」。列表里有两篇时，两张照片下方会并排显示配色。点任一色块就能看它在原图中的位置，返回时会标出刚才选中的颜色。

在「小红书笔记」中打开《海岸线上的色卡》，点照片上的「看配色」。点选海蓝、松叶或粉墙，照片上的圆圈会标出取色位置，下面可以复制颜色编号。切换到黑白风格后，取色时仍会显示原图。点「回复」可以接着别人的评论写，点自己留言旁的铅笔可以修改或删除，刚删除的评论可以撤销。

打开 `index.html#demo/weui`，选「莫凡」，在输入框里留一句没发出的回复。点「顺路看展」，从消息卡片进入预约页。预约 16:30 场后从预览区返回会话。卡片会显示 17:05 出馆，刚才的草稿也还在。

## 在组合实验室里切换风格

**171 种视觉风格 × 16 个应用场景，共 2,736 种组合。** 你可以翻阅旅行杂志、编辑海报，或在项目看板里试用「允许撤销」和「二次确认」两种删除方式。

以「个人钱包」为例，试试哪种设计最方便查账。

1. 在首页的「视觉风格」分组中找到「玻璃拟态」，点卡片下方的「个人钱包」。也可以在指南中点「在实验室中打开」，再用返回箭头回到之前阅读的位置。
2. 在「日常」账户里点开「咖啡与面包」，核对[这笔 38 元支出的交易前后余额](docs/wallet-detail.jpg)。切换至「支出」，再展开同一笔记录，余额仍按完整流水计算。点眼睛图标可以一起隐藏金额和走势图。
3. 点「跟随风格」固定钱包，再点「下一个」依次试用极简主义和新粗野主义。切换时账户、筛选条件和展开的记录会保留，便于比较同一笔交易在不同风格中的呈现。

![组合实验室里的玻璃拟态钱包，展开咖啡与面包后可以核对交易状态和余额变化](docs/lab-preview.jpg)

手动选择「应用场景」也会固定场景。点「已固定」可恢复当前风格的推荐场景。桌面上可以用预览区上方的电脑和手机图标切换宽屏与窄屏，或在「入场动效」里选择一种效果，点播放键重看。

<details>
<summary>直接体验全部 16 个场景</summary>

点场景名在线体验。离线打开时，把地址片段接在 `index.html` 后面。例如 `index.html#lab/spotify/sound` 会直接打开音乐播放器。

| 场景 | 可以做什么 | 地址片段 |
| --- | --- | --- |
| [旅行杂志](https://meidorei.github.io/StyleLab/#lab/japan-edit/journal) | 翻阅照片、放大局部，展开文章、收藏或复制引文 | `#lab/japan-edit/journal` |
| [电子书架](https://meidorei.github.io/StyleLab/#lab/ink/books) | 调字号、按段落做书签、续读或复制摘录 | `#lab/ink/books` |
| [设计商店](https://meidorei.github.io/StyleLab/#lab/minimal/shop) | 查看规格、选礼盒、填写赠言，核对模拟结算清单 | `#lab/minimal/shop` |
| [展览预约](https://meidorei.github.io/StyleLab/#lab/brutal/tickets) | 生成体验票、复制行程、查看参观路线，改签时可保留原票 | `#lab/brutal/tickets` |
| [音乐播放](https://meidorei.github.io/StyleLab/#lab/spotify/sound) | 试听旋律、单曲循环，在「喜欢」中编辑歌单 | `#lab/spotify/sound` |
| [影像放映](https://meidorei.github.io/StyleLab/#lab/netflix/cinema) | 拖动时间轴、切换字幕，收藏无声短片 | `#lab/netflix/cinema` |
| [社区动态](https://meidorei.github.io/StyleLab/#lab/red/feed) | 从照片取色、回复和编辑评论、收藏动态 | `#lab/red/feed` |
| [会话窗口](https://meidorei.github.io/StyleLab/#lab/claude/chat) | 询问配色与字体，展开历史问答，复制色板和排版 CSS | `#lab/claude/chat` |
| [文档工作区](https://meidorei.github.io/StyleLab/#lab/notion/notes) | 新建图文手记、调整照片跨栏、勾选清单、预览 | `#lab/notion/notes` |
| [海报编辑](https://meidorei.github.io/StyleLab/#lab/figma/canvas) | 拖动图形旋转、拖动边角缩放，修改配色后导出 SVG | `#lab/figma/canvas` |
| [数据看板](https://meidorei.github.io/StyleLab/#lab/stripe-fin/report) | 点选峰谷日期，联动查看图表与明细行 | `#lab/stripe-fin/report` |
| [个人钱包](https://meidorei.github.io/StyleLab/#lab/glass/wallet?lock=1) | 翻转卡面，核对每笔收支前后的余额与走势 | `#lab/glass/wallet?lock=1` |
| [城市出行](https://meidorei.github.io/StyleLab/#lab/uber/guide) | 选择出行方式，逐段看地图，确认到达 | `#lab/uber/guide` |
| [设备控制](https://meidorei.github.io/StyleLab/#lab/apple/home) | 切换房间，调节灯光、循环扇与睡眠定时 | `#lab/apple/home` |
| [设计练习](https://meidorei.github.io/StyleLab/#lab/duo/quiz) | 查看答案和解析，只重练答错的题目 | `#lab/duo/quiz` |
| [项目任务](https://meidorei.github.io/StyleLab/#lab/linear/tasks?layout=board&lock=1) | 展开任务、记录备注，切换四种布局或撤销删除 | `#lab/linear/tasks?layout=board&lock=1` |

</details>

## 并排比较，收藏喜欢的设计

点击卡片上的「加入对比」，就能在「风格对比」中并排操作最多 **3 个示例**，每个都能单独重置。选满后再添加，可以指定要替换的示例。也可以直接选预设「页面布局」，试着放大便当盒中的一个模块、拖动分屏线、收起侧栏，看看三种布局怎样为主要内容腾出空间。

![深色模式下的风格对比，便当盒布局、分屏布局和侧栏导航并排显示，附有操作提示和色板](docs/compare-preview.jpg)

- **收藏示例**　点爱心后，可以在「我的收藏」里找到它。浏览器允许本地存储时，会记住收藏、对比列表、深浅主题和网格或列表视图。
- **复用配色和排版**　在示例详情里复制单个色值或整套色板。实验室除「项目任务」外的场景还可在「场景配色」里复制 CSS 变量。需要当前实例的字体、字重和行距时，使用风格指南中的「复制排版 CSS」。
- **分享组合**　「复制当前组合链接」会记录风格、场景、固定状态和入场动效。「项目任务」还会记录布局和删除方式。离线打开时，把链接中从 `#lab/` 开始的部分发给同样有网站副本的人，对方可将它接在自己的 `index.html` 后面。

支付、预约、聊天和设备控制均为本地模拟。设计助手按本地规则和当前风格说明回复。草稿、阅读进度、任务和订单等场景数据只在本次打开期间保留，刷新后重置，分享链接不包含这些内容。

<details>
<summary>常用快捷键与动效设置</summary>

| 快捷键 | 操作 |
| --- | --- |
| `/`、`Ctrl+K` 或 `⌘K` | 聚焦搜索框 |
| `←` / `→` | 在详情中切换示例 |
| `Alt+↑` / `Alt+↓` | 在组合实验室切换风格 |
| `Enter` 或空格 | 打开已聚焦的下拉菜单 |
| `↑` / `↓`，再按 `Enter` | 浏览并选择菜单项 |
| `Enter` / `Shift+Enter` | 在会话或动态评论中发送或换行 |
| `Esc` | 取消菜单选择、关闭弹窗或退出全屏体验 |

输入框、菜单和示例内部控件优先处理自己的按键。网站遵循系统的「减少动态效果」偏好，可以通过页面提示栏临时开启完整动效。

</details>

## 素材与开发

图标使用 Lucide，许可文本保留在 `index.html` 末尾。图片素材由 `image_gen` 生成，提示词见[素材清单](work/media.json)。展览、练习和作者头像等矢量插图见[插图源码](work/src/studio/illustrations.js)。

网页源码在 [work/src/](work/src/)。[风格标注](work/src/library/annotations.js)按场景分组，[Skill 源稿](work/src/skills/)按类别和条目 ID 编写。修改提示词前请先看 [Skill 编写规则](AGENTS.md#维护-skill)。

在仓库根目录运行 `node work/build.cjs`，用 Node.js、Lucide 和 JSZip 生成 `work/source-bundle/StyleLab/`。打开该目录的 `index.html` 检查新版本，按改动范围[选择测试](AGENTS.md#测试选择)，再将核对过的文件[同步到根目录](AGENTS.md#构建与同步)。

视觉主题的导航、控件、窄屏、明暗变化和跨页例子在 [themes.txt](work/src/skills/themes.txt)，与 [visual.txt](work/src/skills/visual.txt) 按 ID 配对。最后一列是可选明暗配色，五个色值的顺序与原色板相同。[theme.cjs](work/theme.cjs) 从图鉴的材质规则提取面板、按钮和文字参数，填入 [样式模板](work/src/skills/theme.css) 和 [示例模板](work/src/skills/example.html)。

[composition.txt](work/src/skills/composition.txt) 每行按 `id|整页构图|窄屏构图` 描述默认页面。构建时用同一风格的实测数据补齐字号和间距。[theme-page.cjs](work/theme-page.cjs) 从场景源码提取独立页面及本地资源。修改场景结构或默认布局时，请同步核对构图说明、取样和独立页面。

- 日常构建直接读取 [已保存的参考图与测量数据](work/src/skills/previews/)。图鉴场景或视觉参数变化后，运行 `node work/theme-previews.cjs glass` 刷新指定主题，省略 ID 可刷新全部。脚本从源码生成独立的 `work/qa/theme-source/StyleLab/` 页面，不要求已有截图。随后重新构建以写入独立包。
- 运行 `node work/theme-test.cjs --contrast`，用本机 Edge 从暂存 ZIP 打开所有离线示例，比对组件参数、检查宽窄屏重排并取样文字背景。只测单项时在命令末尾追加 ID。示例解压在 `work/qa/skill-examples/`。
- 运行 `node work/theme-page-test.cjs --pixels`，在三种宽度下将每个独立页面与指南的默认场景对照，比较截图、操作前后的布局和状态，检查资源是否全部来自本包。省略 `--pixels` 可跳过截图比对，命令末尾可追加风格 ID。
- 按项目约定同步并核对根目录的独立 ZIP 后，运行 `node work/skills.cjs --pack-visual` 更新视觉 Skill 合集。

动效、布局和交互的[实现规范](work/src/skills/patterns/)按 ID 与各类别源稿配对。每行依次填写 ID、构造与画面、行为、迁移示例、验收方法，字段之间用竖线分隔。[patterns.cjs](work/patterns.cjs) 从图鉴的示例注册、样式和素材提取单项实现，再填入[独立示例模板](work/src/skills/patterns/example.html)。调整图鉴的共享函数或选择器时，一并检查提取范围。

- 构建后运行 `node work/patterns-test.cjs --pixels`，从暂存 ZIP 解压到 `work/qa/implementation-examples/`，与图鉴对照画面、操作、重置和动画时序。可在末尾追加条目 ID，例如 `spring responsive swipe-confirm`。省略 `--pixels` 时跳过逐像素比较。
- 同步到根目录并运行 `node work/skills-test.cjs .` 后，执行 `node work/skills.cjs --pack-implementation` 更新 116 份 Skill 合集。
