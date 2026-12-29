# StyleLab 项目开发约定

## 项目简介

[StyleLab](https://meidorei.github.io/StyleLab/) 是面向设计师和前端开发者的中文交互式界面设计图鉴，帮助用户探索、对比和复用界面设计。

- **图鉴**　收录 246 个示例。分类筛选可找到 103 种视觉风格、88 个动效、18 种页面布局和 90 个交互示例，其中 53 个同时收录于动效和交互。可按类别筛选、直接操作卡片，或选取最多 3 个示例进行对比。
- **风格指南与组合实验室**　指南用适合各风格的应用实例讲解设计细节。实验室让所有风格共用同一场景，切换时保留数据与操作状态。
- **设计复用**　每个示例都配有中文 Skill。阅读器支持复制制作步骤、直接下载带源码的 ZIP 和复制安装提示词。

站点使用原生 HTML、CSS 和 JavaScript，须支持直接打开 [index.html](index.html) 离线使用。GitHub Pages 从 `main` 分支根目录发布。

## 开发入口

首次接手可按[开发交接](docs/handoff.md)从一张动效卡片追到源码，核对手势、详情和离线包，再比较暂存站点与根目录。以下命令都从项目根目录执行。

- **只改说明或截图**　编辑 [README.md](README.md)、本文件或 [docs/](docs/)，核对相对链接、示例地址和截图中的控件。无需构建或更新 ZIP。
- **修改网页或 Skill**　在 [work/src/](work/src/) 编辑，先[构建并核对暂存目录](#构建与同步)，再按改动范围[选择测试](#测试选择)，将核对过的变更同步到根目录预览。
- **新增条目**　除示例实现外，所有类别都要有[对应的 Skill](#维护-skill)。视觉风格还需补齐指南标注。构建前更新 [work/expected.cjs](work/expected.cjs) 中受影响的数量。

## 源码与产物

根目录站点来自构建暂存目录。只改根目录会使预览与测试版本不一致，下次同步时还会丢失修改。

| 路径 | 用途 |
| --- | --- |
| [work/src/index.html](work/src/index.html) | HTML 模板。保留 `<!-- styles -->` 和 `<!-- scripts -->` 两个构建标记 |
| [work/parts.cjs](work/parts.cjs) | CSS、JS 的加载顺序。新增文件时写入相对 `work/src/` 的路径，省略扩展名 |
| [work/src/foundations.js](work/src/foundations.js)、[catalog.js](work/src/catalog.js)、[scenes.js](work/src/scenes.js) | 公共工具、基础条目、图鉴及详情中各示例的渲染和事件 |
| [work/src/app.js](work/src/app.js) | 图鉴分组、排序、搜索、封面播放、路由、收藏、对比与详情导航 |
| [gallery.css](work/src/library/gallery.css)、[cover-features.css](work/src/library/cover-features.css) | 图鉴卡片的呈现、画面点击区域与控件层级 |
| [work/src/dialogs.css](work/src/dialogs.css) | 对比页布局、弹窗样式、风格指南与 Skill 阅读器的正文滚动区域 |
| [work/src/library/](work/src/library/) | 风格和场景注册、搜索别名、材质、封面、筛选与下拉菜单 |
| [annotations.js](work/src/library/annotations.js)、[study.js](work/src/library/study.js)、[study.css](work/src/library/study.css) | 风格指南的标注、实例定位、设计参数与片段复制 |
| [work/src/skills/](work/src/skills/)、[work/skills.cjs](work/skills.cjs) | 四类 Skill 源稿、共享技术说明、阅读器及构建逻辑 |
| [theme.cjs](work/theme.cjs)、[theme-page.cjs](work/theme-page.cjs)、[patterns.cjs](work/patterns.cjs) | 生成视觉主题、独立整页和动效、布局、交互的可运行示例 |
| [skills/](skills/) | 每个条目的 Markdown 原文和可单独下载的 Skill ZIP |
| [studio/shell.js](work/src/studio/shell.js)、[shell.css](work/src/studio/shell.css) | 组合实验室的地址、风格切换、选项布局与焦点管理 |
| [work/src/instances/](work/src/instances/) | 风格指南专属的应用实例与交互，独立 Skill 整页复用同一份实现 |
| [work/src/studio/](work/src/studio/)、[lab.js](work/src/lab.js)、[lab.css](work/src/lab.css) | 实验室共享场景及状态，部分指南复用这些场景。项目任务由 `lab.js` 和 `lab.css` 单独实现 |
| [motion.js](work/src/motion.js)、[layout.js](work/src/layout.js)、[ux.js](work/src/ux.js) | 基础动效、布局与交互示例，样式在同名 CSS 文件中 |
| [work/src/interactions/](work/src/interactions/) | 控件、手势与加载动效。[kinetics.js](work/src/interactions/kinetics.js) 负责双版本 SVG 动效，[tools.js](work/src/interactions/tools.js) 负责曲线、时间轴、节点等交互工具 |
| [work/icons.txt](work/icons.txt)、[work/media.json](work/media.json)、[work/src/media/](work/src/media/) | 图标清单、素材元数据和构建时使用的 WebP 文件 |
| `work/source-bundle/StyleLab/` | 网站暂存目录。对应根目录的 `index.html`、`css/`、`js/`、`media/`、`skills/` 和空文件 `.nojekyll` |
| `work/qa/` | 测试截图与解压验收目录。README 使用的截图单独放在 `docs/` |

图标使用 Lucide，许可文本保留在 `index.html` 末尾。图片由 `image_gen` 生成，提示词见[素材清单](work/media.json)。展览、练习等矢量插图见[插图源码](work/src/studio/illustrations.js)。

## 构建与同步

日常预览可双击根目录 [index.html](index.html)，或在 PowerShell 执行 `Start-Process .\index.html`。仅浏览页面时无需 Node.js。

构建使用 Node.js、Lucide 和 JSZip。浏览器测试使用 Playwright 与 [work/common.cjs](work/common.cjs) 指定的 Edge。像素比对、文字背景取样和素材转换还依赖 Sharp。脚本从 Node.js 可执行文件所在目录的 `../node_modules` 解析依赖。排查路径时可先执行 `node -p "process.execPath"`。

```powershell
node work/build.cjs
```

1. [build.cjs](work/build.cjs) 读取源码和已提交的 WebP，生成图标、素材引用和 Skill，检查脚本语法，写入并逐文件核对暂存目录。[source-bundle.cjs](work/source-bundle.cjs) 是兼容入口，任选其一。
2. JS 保留子目录，CSS 平铺并把路径分隔符转为 `-`，例如 `library/selects.css` 对应 `css/library-selects.css`。清单中的 `skills/content` 由构建生成，排在 `skills/reader` 和 `app` 之前。
3. [比较暂存目录与根目录](docs/handoff.md#2-比较并同步差异)，保护已有改动，只同步已检查的变更。检查入口、`js/icons.js`、`css/media.css`、`js/skills/`、`skills/` 和 `.nojekyll`。从分支发布 GitHub Pages 时保留 `.nojekyll`，以便直接提供 Markdown 原文。
4. 构建不会清空目录。移除或重命名模块、条目时，检查暂存目录和根目录有无旧文件，尤其是成对的 `.md` 与 `.zip`。

如需重新生成 WebP，按 `work/media.json` 中的名称将原图放在 `work/originals/<name>.png`，或在 `work/media.local.json` 中用图片名映射本机原图绝对路径。两处均由 Git 忽略，路径映射优先。[assets.cjs](work/assets.cjs) 会先检查所有原图是否存在，再逐一覆盖 `work/src/media/` 中的 WebP。普通构建可跳过这一步。

## 卡片设计

视觉风格、动态效果、页面布局和交互体验四类卡片都要做到**视觉简洁，细节精致**。在首页实际尺寸下，第一眼就能看清展示重点。判断是否简洁，看画面主次是否清楚，无需统一元素数量或表现手法。

去掉重复说明，弱化次要信息，保留能体现风格、交代情境或帮助理解操作与反馈的文字和细节。删减后重新调整比例、视觉重心和留白，确保构图完整，操作区域与画面一致。

### 视觉风格卡片设计

**首页和收藏里的风格卡片是可互动的封面。** 静止时是一张有鲜明个性的设计作品，操作时能进一步感受到这种风格的魅力。围绕最有辨识度的主体和细节独立构图，无需把整页缩进卡片或演示全部功能。

**风格指南的「应用实例」要像一个真实产品的核心页面。** 点卡片标题或「用法」进入指南。即使拿掉指南说明，用户也应看得出页面的用途，能独立完成一件事。封面与实例要传达同一种风格，可以采用不同构图。实例要让设计师看到这种风格如何组织更多内容、引导操作和反馈结果。验收时按[三个评审问题](docs/handoff.md#分开验收风格封面和应用实例)逐项对照。

**指南和 Skill 负责讲解与复现。** 指南标出实例中值得借鉴的细节，提供设计参数和代码片段。对应的 [Skill](#维护-skill) 说明如何把这些做法用到其他产品，附上源码和验收方法。

#### 风格与题材

先想清楚谁会在什么情况下使用这个页面、想得到什么结果，再选能体现风格的题材。风格要通过造型、配色、材质、排版和动作传达。比如「糖果流行」可以用鲜艳撞色、圆润厚字和亮面按键设计音乐节购票页，画面里没有糖果也应认得出这种风格。

风格名描述界面的设计语言。先确定用户要完成的任务，再用排版、造型、材质和反馈表达风格。以液态金属为例，节拍器的滑块、拍号选中键和播放键用银蓝反光表现曲率，速度读数放在平稳的暗面上。移去商品或装饰图，控件本身仍应让人认得出风格。

封面已有合适的题材时，默认实例沿用同一对象和情境。若题材只是在照着风格名配图，或很难支撑实际任务，可以重新选题，同时调整封面和实例。

把同批实例的主要操作列在一起看。如果多个风格都让人换配色、调参数、预览海报、导出文件，重新考虑各自适合的用途。把「导出」改成「保存」仍会留下相同的操作流程。

产品介绍和公司官网也可以成为完整的应用实例。先想清访客要了解什么，再给出合适的下一步。产品首页可以让访客直接试听，混音选项按需展开。公司首页可以用代表项目介绍业务，访客看完作品和事务所介绍后再预约开放日。

#### 应用实例的设计标准

- **简洁也要完整**　首屏要让人看懂正在处理什么、下一步能做什么。用完成任务所需的内容和反馈判断完整度，无需规定信息密度或控件数量。极简的耳机选购页可以只突出商品、颜色、价格和购买操作。选色后能核对商品外观，加入购物袋后能确认所选款式。
- **风格贯穿界面**　暂时遮住主图，看排版、控件和选中状态能否继续传达风格。比如「瑞士风格」把海报上的网格和对齐方式延伸到论坛日程，时间和地点各占一列，方便逐行比较。
- **按用途取舍工具**　普通应用实例不放「获取 CSS」「导出 SVG」「查看源码」等入口。只有制作和交付文件本身属于用户任务时，才保留必要的导出功能。Figma 画布要能直接操作选区和图层，孔版印刷要能对照单版与合印、校准套色、留样和恢复。导出前就应能在页面上判断成果。
- **保留主体**　把封面与实例截在一起，遮住风格名和标志。新拟态的圆形唱片、同色浮雕圆键和凹槽必须能在实例首屏找到。登机牌应接到选座和行程，文件夹应接到文件浏览。
- **操作有延续**　把封面上的主动作做成实例中的真实控件。金属旋钮要能拖动，指针、音量和电平同时变化。切换对象或调节后打开实例，尽量承接已有选择。
- **按主次补全任务**　首屏突出主体和主要操作，次要工具按需出现。至少能走完一次选择、操作、查看结果和修改。比如选座时，旅客能看清哪些座位可选、靠窗还是靠过道，确认后能在对应航段核对和改选座号。精简封面时保留实例里的完整流程。
- **操作自然、画面稳定**　去掉重复的导航、无关题头和多余的操作提示。图片有值得细看的内容时才提供放大。加入购物袋时在购买区反馈结果，翻页时保持阅读区宽度稳定，避免局部变化带动整页缩放或让主要控件跳位。保留可访问名称、键盘、触屏与减少动效支持。
- **品牌实例对照真实产品**　找同一设备类型、同一功能的实际页面，逐项对照布局、信息密度、字级、图标、组件和操作习惯。遮住品牌名和标志后仍应认得出产品。做支付宝账单时，具体看月份入口、收支汇总、交易分组和打开明细的方式。只给通用账本换成支付宝蓝，辨识度仍然不够。
- **单独评价视觉质量**　即使功能齐全、品牌可辨，也要看构图、比例、留白和细节是否值得借鉴。比如账单要让人看清收支层级，能沿着对齐的金额逐行比较。
- **同类并排验收**　比较同一用途的实例，先看轮廓、信息顺序和手势，再看颜色。样式名互换后依然成立的，继续调整。宽屏和窄屏都按真实尺寸检查，重点看主体大小、边缘、光影、字距和操作反馈。
- **保持交付一致**　核对指南「应用实例」与离线包 `assets/page.html` 的初始画面和操作。标注要指向真实的设计细节，Skill 的示例图、参数和复现说明随实例更新。实验室另按共享场景验收。

#### 组合实验室的共享场景

- `#demo/<id>` 展示各风格的具体应用，`#compare` 并排陈列最多三张封面。`#lab/<id>/<scene>` 用同一组内容和操作比较不同风格。首次从导航进入实验室时使用「项目任务」。
- 选择器、上一个、下一个、键盘切换和随机风格只改变视觉风格。保留所选场景、业务数据、草稿、选择、任务布局和动效。更换风格时不得按 `design.scene` 重选场景或按风格重置数据。旧链接带或不带 `lock=1` 都遵循此规则。
- 图鉴与对比页的普通「实验室」入口、指南首屏的「实验室对比」都沿用当前场景。用户明确选择场景筛选、打开具名场景、进入具体内容或重置组合时，按对应操作处理。
- 同一场景可以调整控件造型、构图与手势。保持任务、对象和主要操作一致。专属功能放入 `instances/`，或在复用场景时通过 `studyItem` 限定到指南及其离线整页。切换蒸汽波、磁带和纯黑风格后，实验室中的播放列表、当前曲目和进度都要一致。

#### 封面验收

新增或重做风格卡片时，在桌面和手机上按首页实际尺寸验收。先看静帧，再亲手操作。

- **静帧完整**　单独截出画面，主体、陪衬和留白应构成完整的作品。第一眼就能看到最有表现力的部分，无需等到悬停或点开后才出现。
- **风格一眼可辨**　遮住卡片标题和说明，看造型、配色、材质或排版能否传达风格。品牌卡片要对照产品的实际界面，遮住品牌名和标志后仍能认出产品。若只剩通用界面，先重做，仍难辨认的就不以该品牌收录。
- **主体明确**　信息可以密集，视线要有落点。「极繁主义」用大标题统领贴纸，「复古金融终端」突出主读数，把下方的日期、走势和涨跌幅逐列对齐。
- **细节精致**　打磨轮廓、边缘、光影、材质和字距。试着遮住一处文字或装饰，若不影响风格辨识、画面平衡和操作理解，就可以删掉。「瑞士风格」的大字和「工程蓝图」的尺寸线本身就能体现风格，精简时要留住。
- **交互自然**　让操作直接作用于主体，用即时反馈突出风格。轻点「孔版印刷」的海报，能看到油墨错位。多种操作也可以围绕同一主体展开。「软糖黏土」的灯罩按下时压扁，松手后回弹，还能横拖调光、轻点拉珠换色。
- **构图各有个性**　把相同题材的卡片并排看，检查风格是否影响了构图和操作方式，避免只换配色和圆角。同样是调光，「德式功能主义」突出旋钮和刻度，「软糖黏土」让蘑菇灯占据画面中心，「八位掌机」用像素灯罩、分段电平和方形按键。

#### 风格去重

**不能只凭封面相似就合并或删除风格。** 先打开各自的「应用实例」，再到组合实验室固定同一场景，切换风格，对照相同内容和操作状态下的排版、造型、材质与反馈。即使封面选用了不同图片或题材，也要看风格本身有何区别。

- 实例各有鲜明特点，封面却像同一个模板时，保留两种风格，提取实例中最有辨识度的差异重做封面。
- 实例也高度雷同，差异仅限于换色、改圆角等细节，且没有独立的设计方法值得展示时，才考虑[合并或移除](#扩展示例)。

### 动效卡片设计

**静止时是一张构图完整的设计作品，动起来能直观看懂一个效果。** 新增或重做动效时，先把卡片和「弹簧回弹」「触点涟漪」「字形揭幕」并排看。统一主体的清晰度、画面的信息密度和细节完成度。配色、材质与表现手法可以各有个性，拟物开关、平面海报和抽象几何都可以成立。

- **先确定视觉重心**　缩到首页卡片大小，第一眼就能认出主体。播放时，让人看清它从哪里开始、怎样变化、停在哪里。「多层视差」用三张相片的边缘和遮挡关系表现远近，横拖就能看出位移差。
- **把细节用在主体上**　「弹簧回弹」用凹槽、圆钮和接触阴影表现按压感。「潮环」用扬声孔和指示灯交代音箱的尺度，机身保持静止，四道浅浮雕波纹依次向外传。画面显得单薄时，先打磨轮廓、比例、边缘和光影。
- **让装饰有用**　「触点涟漪」的地图纹理呼应「收藏地点」，用低对比度衬托按钮。判断一处装饰是否值得保留，可以先遮住它，看看场景含义、空间层次或运动方向是否变得更难辨认。
- **让文字参与演示**　「字形揭幕」的大字就是动效主体，「翻牌时钟」的数字承载状态。保留这类内容和操作必需的标签。与卡片标题重复的题头、无关序号、时间码和操作说明优先移出画面，具体用法放在详情。
- **删减后重新构图**　移除文字、刻度或按钮后，重新调整主体尺寸、视觉重心和四周留白。声波和电平共用画面中线，逐词字幕按整句宽度在山景暗部居中。同步校准点击区域和拖动路径，给运动幅度留足空间。

## 封面交互

首页和收藏里的卡片要让人从静帧看出特点，直接点按或拖动画面里的元素就能试用。保留操作本身必需的控制柄、滑杆和选项，避免在画面上重复添加播放、切换版本或跳转按钮。点标题或「用法」打开详情。网格和列表遵循同一规则。

- **视觉风格卡片**　每张封面都要保留直接作用于主体的轻量互动，按[视觉风格卡片设计](#视觉风格卡片设计)验收。例如「多邻国练习」的封面点按即可点亮下一关，进入「应用实例」后再选答案、看解析、继续下一题。
- **作用范围**　[app.js](work/src/app.js) 的 `connectExample` 负责画面空白处的默认动作。原生控件和 `[data-act]` 优先响应，避免一次点按触发两次。图鉴专用的逻辑和样式以 `#gallery` 为界。对比页也使用 `.cover`，选择器内的 `.mini` 是静态缩略图。
- **动效详情**　带播放器的示例（`exampleType` 为 `motion`）在首页、收藏和详情通过 [app.js](work/src/app.js) 的 `cardPreview` 共用 `.motion-card`。放大后保持同一构图、静帧和直接操作，重置恢复卡片初始画面。按原时长播放，播放和重置控件留在画面外。加载动效直接展示主体，详情里不另做任务面板或结果页。
- **双版本动效**　`kinetic` 用 `.kx-play` 承载整个画面。点按播放，之后每次点按都从头播放另一版。用可访问名称说明下一次动作。详情沿用卡片选中的版本，点「播放效果」重播当前版本。首页、收藏与详情都不生成 `.kx-mode`。时长、曲线与关键帧写入 Skill 的「动效参数」。
- **交互工具**　`placeCoverAction` 将工具栏里的播放、试跑或镜像按钮移到绘图区域，保留原生键盘操作和可访问名称。`.cover-action` 的点击区域要避开控制柄和滑杆。像「节点连线」这样的多目标操作，把点击区域对准对应节点。
- **手势和焦点**　复用 [scenes.js](work/src/scenes.js) 的 `dragStudy` 区分轻点与拖动。移动超过 4px 后，松手产生的点击不能再次触发动作。处理取消和指针捕获丢失。检查键盘焦点、触屏竖向滚动和减少动态效果，详见[手动验收](docs/handoff.md#手动验收)。
- **循环播放**　`limitCoverPlayback` 管理的循环预览在最后一次点击 8 秒后自动暂停，离开视口、页面隐藏或打开详情时也会暂停。一次性动效和详情播放器不受此时限影响。

## 扩展示例

- 采用 camelCase 函数名、kebab-case CSS 类名。沿用附近缩进，共享工具通常两空格，紧凑的示例处理函数通常一空格。当前没有统一的格式化或 lint 配置。
- 保持中文界面、图标按钮的可访问名称、可见焦点和减少动态效果支持。条目 ID 要稳定、唯一，收藏、对比、`#demo/<id>`、`#skill/<id>` 和实验室地址都依赖它。
- **合并示例**时，在 [aliases.js](work/src/library/aliases.js) 的 `mergedExamples` 处维护旧 ID、保留 ID 和旧搜索词。旧链接、收藏和对比都指向保留项。实验室旧地址应保留原场景和操作选项。用 [merged-examples-test.cjs](work/merged-examples-test.cjs) 核对去重、回退导航和停用文件。
- **修改图鉴**时，类别顺序见 [foundations.js](work/src/foundations.js) 的 `categories`，分组与详情顺序见 [app.js](work/src/app.js) 的 `filtered`、`galleryMarkup` 和 `openDetail`。按类别浏览时，组间跳转应保留封面状态，详情前后切换限于当前组。
- **维护筛选**时，检查 [gallery.js](work/src/library/gallery.js) 的 `patternTopics`。「全部」和「视觉风格」共用浏览范围、风格类别和默认场景。动效、布局、交互各有 5 个主题，每个条目在每个所属类别中只归入一个主题。`main` 指定在「全部」中的主分类，`also` 让同一 ID 也能从另一类找到。动效看运动和时序，交互看操作和反馈。`category` 用于分组，`exampleType` 保留原有控件和 Skill 格式。调整收录范围时核对 `expected.cjs` 的 `groups`、`filters` 和 `shared`。[loaders.js](work/src/interactions/loaders.js) 中的 `loaderUsage` 会自动把加载器归入「加载与进度」。切入或离开这三类时重置筛选，点击空结果页的「清除搜索和筛选」时保留当前类别。
- **调整响应式布局**时，对比页选满 3 项后，在 671–900px 宽度下检查前两项和后两项的切换，在 670px 及以下检查「说明与 Skill」和「回到预览」。实验室的 `placeLabOptions` 在 900px 及以下将 `#lab-options` 移到预览后方，跨断点调整宽度时应保留场景和键盘焦点。
- **新增视觉风格**时，参考 [products.js](work/src/library/products.js) 等风格表，按 `stylesFor` 的格式填写 `id|中文名|英文名|默认场景|材质|五个色值|设计说明`。五色依次为背景、表面、文字、主色、辅助色，以空格分隔，使用不带 `#` 的六位十六进制值。场景与类别见 [registry.js](work/src/library/registry.js)。
- 以 `spotify` 为例，它属于 `brand` 类别，默认场景为 `sound`，材质为 `stage`。[materials.js](work/src/library/materials.js) 把材质写入 `data-look`，并把五色转换成 `--ground`、`--sheet`、`--pen`、`--signal`、`--second`。调整造型时查看 [materials.css](work/src/library/materials.css) 和 [studio/variants.css](work/src/studio/variants.css)。
- [classics.js](work/src/library/classics.js) 将原有 36 个视觉条目接入实验室，保留原来的小型演示。其余 67 个风格由 `stylesFor` 创建条目，[covers.js](work/src/library/covers.js) 注册封面，可在 [cover-art.js](work/src/library/cover-art.js) 中给风格单独设计主体和操作，无需在 `catalog.js` 重复添加。可在 [aliases.js](work/src/library/aliases.js) 中补充搜索别名。新增风格表文件时，同时登记到 [parts.cjs](work/parts.cjs) 的 `js` 和 [skills.cjs](work/skills.cjs) 的 `sources`，以便 Skill 读取色板。
- **编写风格指南**时，在 [annotations.js](work/src/library/annotations.js) 的默认场景下添加一行 `id|主旨|标注一|标注二|标注三|易错点与对策|另一场景键 用法`。场景键与用法之间留一个空格，第二场景须已注册且不同于默认场景。三条标注按 `annotate` 中的标签与选择器顺序填写。改动场景 DOM 后，在宽屏、窄屏和操作后检查标记能否定位到可见元素。
- **新增场景**时，在 `registry.js` 登记名称、图标、提示和标签，参考 [studio/shared.js](work/src/studio/shared.js) 用 `product(key, definition)` 注册实现。指南和实验室共享场景状态，`mount` 创建的定时器、动画或监听器由它返回的清理函数释放。同步更新 [presets.js](work/src/library/presets.js) 和 `covers.js` 中的封面与初始状态。用作指南默认场景时，在 `study.js` 的 `typeSamples` 和 `typeDetails` 中补齐排版取样选择器和固定示例文字。
- **调整场景背景**时，检查 [studio/backdrops.css](work/src/studio/backdrops.css) 与 `materials.css`、`lab.css` 中的 `--backdrop-*` 变量。启用独立背景层的场景按容器宽度确定图案尺寸，展开明细时图案应保持位置和比例。`theme.cjs` 和 `theme-page.cjs` 也会读取这份样式。
- **新增动效、布局或交互**时，将条目与实现、样式和筛选主题关联。例如 `catalog.js` 中的 `spring` 对应 `motion.js` 的 `motion('spring', …)`、`motion.css` 的 `.d-spring` 和 `patternTopics.motion` 的「操作反馈」。`interactions/` 的扩展示例随模块注册。动态引用的 Lucide 图标要列入 `work/icons.txt`。
- **修改下拉菜单**时，检查 [selects.js](work/src/library/selects.js) 和 [selects.css](work/src/library/selects.css)。`selectField` 在支持 `base-select` 的浏览器使用可定制的原生菜单，其他浏览器使用兼容列表。两条路径都通过 `select` 传递值与事件。验证菜单展开、键盘取消、触屏滚动、深浅主题及弹窗内焦点。

## 维护 Skill

每个条目对应一份中文 Skill。指南标注解释当前实例，Skill 描述可用于其他项目的设计方法和验收条件。保留复现效果所需的尺寸、时序和交互规则，把演示文案与业务数据留在示例中。

视觉风格 Skill 已吸收 `gemini-frontend-design` 的设计与评审方法，可独立使用。[skills.cjs](work/skills.cjs) 维护任务范围和实测要求，[theme.cjs](work/theme.cjs) 将首屏取舍、文案、素材和反馈规则写进相应章节。「场景与取舍」的迁移示例来自指南标注里的第二场景。写作时用另一个产品检验技法是否通用，例如把节拍器换成调光器，银蓝弧光仍能标出可调的部分。节拍、拍号等具体操作留在「交互反馈示例」和实例构图中。

1. 在 [visual.txt](work/src/skills/visual.txt)、[motion.txt](work/src/skills/motion.txt)、[layout.txt](work/src/skills/layout.txt) 或 [ux.txt](work/src/skills/ux.txt) 中按条目类别维护一行 `id|主题键|标题|意图|方法|行为|验收`。保留原 ID 的大小写，七个字段均非空且首尾无空格。标题、意图、方法、行为和验收分别需在全站唯一。在 [thumbnails.txt](work/src/skills/thumbnails.txt) 以 `id|缩略预览` 写清卡片的核心特征和一次有效操作。视觉风格还要在 [feedback.txt](work/src/skills/feedback.txt) 用 `id|交互反馈示例` 补充操作前后的变化。
2. 主题键可用单个空格分隔多个值，例如 `spring reduce`。在 [references.txt](work/src/skills/references.txt) 中按 `键|标题|要点一|要点二|…` 定义，每个键唯一，只用小写字母和短横线，至少写两条要点。修改共享要点会更新所有引用它的条目。
3. [skills.cjs](work/skills.cjs) 将 ID 中的大写字母转成短横线加小写字母，得到文件名中的 `slug`。例如 `#skill/compareSlider` 对应 `skills/compare-slider.md` 和 `skills/compare-slider.zip`。包名 `stylelab-<slug>` 须唯一且少于 64 个字符。类别说明与意图拼成的短描述须为 25–64 个字符。视觉风格的五色从风格表读取。
4. 按类别补齐数据，新增动效、布局或交互的主题键时，在 [patterns.cjs](work/patterns.cjs) 补齐参考资料用途。
   - **视觉风格**　按 ID 配对 [themes.txt](work/src/skills/themes.txt) 和 [composition.txt](work/src/skills/composition.txt)。默认场景或视觉参数变化后，运行 `node work/theme-previews.cjs glass` 更新指定风格的[参考图和测量数据](work/src/skills/previews/)，将 `glass` 换成目标 ID，省略 ID 可更新全部。
   - **动效、布局和交互**　在 [patterns/](work/src/skills/patterns/) 以 `id|构造与尺寸|行为与边界|迁移示例|验收|操作与预期` 填写实现规范。末字段供阅读器显示「复现检查」，写明一次输入和可观察的结果。布局和交互的离线示例也显示这段文字。这两类还需在 [boundaries.txt](work/src/skills/patterns/boundaries.txt) 补充迁移后的边界验证。
   - **动效时序**　在 [timing.txt](work/src/skills/patterns/timing.txt) 写 3 至 5 个关键时刻，从 0 毫秒递增到演示结束。每个时刻填 `毫秒数 标签 说明`，双版本在同一字段后用 ` ~ ` 追加第二组标签和说明。每个标签最多 4 个字。对照实际播放检查生成的「动效参数」。
5. [reader.js](work/src/skills/reader.js) 使用生成的 `js/skills/content.js` 离线显示正文。「复制提示词」应与 Markdown 原文一致。「下载 Skill」中的「直接下载」指向当前站点或本机的 `skills/<slug>.zip`。「复制安装提示词」始终使用 GitHub Pages 的公开 ZIP 地址，避免把本机路径发给其他设备。两种复制操作都支持失败后手动复制。
6. 独立 ZIP 在 `stylelab-<slug>/` 下保存 `SKILL.md`、`agents/openai.yaml`、按主题拆分的 `references/*.md` 和可运行的 `assets/example.html`。视觉风格包另含整页实例 `assets/page.html`。修改源稿后重新构建，避免手改这些产物。
7. Skill 只按单个条目提供下载。独立包有改动时，核对暂存目录后同步到根目录，运行 `node work/skills-test.cjs .` 验证正文、ZIP 和下载链接。

## 测试选择

先生成测试要读取的版本。功能测试命名为 `work/<feature>-test.cjs`，使用 Playwright 和 `node:assert/strict`。当前没有覆盖率阈值。改动共享样式、场景或条目 ID 时，按下表组合检查。

| 检查范围 | 从根目录运行 | 读取的版本 |
| --- | --- | --- |
| 交互、详情、收藏、对比、搜索 | `node work/smoke.cjs` | 暂存目录 |
| 点封面留在图鉴、标题和「用法」打开详情、键盘和触屏分组导航、网格与列表、收藏排序 | `node work/gallery-test.cjs` | 暂存目录 |
| 主题筛选与重置、对比页分栏与跳转、实验室窄屏操作及调整宽度后的焦点和场景 | `node work/responsive-test.cjs` | 暂存目录 |
| 实验室的场景与数据保持、切换入口、专属实例隔离和节拍器联动 | `node work/lab-comparison-test.cjs` | 暂存目录 |
| 全部 246 个示例的详情、控件名称、键盘、减少动效、异常存储及链接 | `node work/final-audit.cjs` | 暂存目录 |
| 全部 Skill 的原文、ZIP、引用，阅读器的直接下载、两种提示词复制、历史导航和手动复制回退 | `node work/skills-test.cjs` | 默认暂存目录，追加 `.` 检查根目录。每次都验证本机文件和本地模拟的 `/StyleLab/` 站点 |
| 视觉主题的组件、对比度和整页还原 | `node work/theme-test.cjs --contrast`、`node work/theme-page-test.cjs --pixels` | 暂存目录的独立 ZIP，可追加风格 ID |
| 动效、布局和交互的独立示例、画布调节、重置与动画时序 | `node work/patterns-test.cjs --pixels` | 暂存目录的独立 ZIP，可追加条目 ID。在 320px、640px 与图鉴比对，另用 [pattern-checks.cjs](work/pattern-checks.cjs) 逐项检查预期结果 |
| 103 份风格指南、309 处标注、参数复制、交易凭证、窄屏标记定位、正文滚动范围及从实验室返回时的阅读位置 | `node work/study-test.cjs` | 暂存目录 |
| 视觉卡片操作、动效封面自动暂停、布局和交互专项 | `node work/visual-test.cjs`、`node work/motion-test.cjs`、`node work/layout-test.cjs`、`node work/ux-test.cjs` | 暂存目录 |
| 手势、控件、加载动效、触屏横拖调进度与竖滑滚动 | `node work/moments-test.cjs`、`node work/touch.cjs` | 暂存目录 |
| 55 个场景的交互流程、风格专属工具、任务布局 | `node work/studio-test.cjs`、`node work/exhibits-test.cjs`、`node work/lab-test.cjs` | 暂存目录 |
| 宽窄屏下展开与收起钱包交易、项目任务时的背景稳定性，以及 1.5 倍像素比下的玻璃拟态指南 | `node work/backdrops-test.cjs` | 暂存目录，使用 Sharp 比对背景边缘像素 |
| 从指南连续操作场景，覆盖改签、撤销、书签、评论、海报导出、会话跳转等 | `node work/interaction-review-test.cjs` | 暂存目录 |
| 下拉菜单的原生与兼容路径、快捷键和草稿保留 | `node work/selects-test.cjs` | 桌面用暂存目录，触屏用根目录预览 |
| 封面交互、样式差异与整页联动 | `node work/cover-interactions-test.cjs`、`node work/cover-variants-test.cjs`、`node work/covers-test.cjs` | 暂存目录 |
| 双版本动效点按、拖动、键盘与详情联动，创作工具、文件操作和仓库搜索 | `node work/creative-test.cjs` | 暂存目录 |
| 动效播放、时序参数、重置和减少动态效果 | `node work/motion-player-test.cjs` | 暂存目录 |
| 合并条目的旧地址、搜索、收藏和对比 | `node work/merged-examples-test.cjs` | 暂存目录 |
| 风格分类、色板对比度、场景初始布局 | `node work/studio-matrix.cjs` | 暂存目录 |
| 交互后的溢出、选中态和纯色背景文字对比度 | `node work/states-test.cjs` 或 `node work/states-test.cjs --all-scenes` | 暂存目录 |
| 默认场景中渐变、图片和叠层上的文字对比度 | `node work/contrast-test.cjs`，操作后用 `node work/contrast-test.cjs --active` | 暂存目录 |
| 资源加载、基本交互和像素一致性 | `node work/package-test.cjs`、`node work/equivalence.cjs` | 根目录预览与暂存目录 |

- **区分测试范围**　`studio-matrix.cjs` 在 1440 和 390 像素下渲染全部 5,665 种组合，在 320 和 940 像素下补查默认场景。`states-test.cjs` 默认在 1000、672、345 和 280 像素的实例宽度下操作默认场景，加 `--all-scenes` 后在 900 和 341 像素下操作全部组合。`contrast-test.cjs` 保留排版并暂时隐藏字形，在文字范围内取样实际背景。
- **核对数量**　[expected.cjs](work/expected.cjs) 独立记录各类别、风格分类、经典风格、条目、场景和图片的数量。Skill 构建也会核对类别和条目总数。增删内容或切换默认场景后，检查 `covers-test.cjs` 和 `cover-interactions-test.cjs` 中的 67 个封面和 253 个状态，以及 `studio-test.cjs`、`selects-test.cjs` 中的筛选项。

## 整站离线包验收（仅按需）

根目录站点可以直接离线使用。仅在明确需要单独分发整站时临时打包，仓库不保留整站 ZIP。打包前先确认暂存目录与根目录一致，运行 `node work/skills-test.cjs .` 检查预览中的独立文件。以下 PowerShell 命令会覆盖同名 ZIP 和验收目录内的同名文件。先检查验收目录有无旧文件，避免旧副本掩盖缺失项。

```powershell
New-Item -ItemType Directory -Path .\outputs -Force | Out-Null
Compress-Archive -LiteralPath .\work\source-bundle\StyleLab -DestinationPath .\outputs\StyleLab-source.zip -Force
Expand-Archive -LiteralPath .\outputs\StyleLab-source.zip -DestinationPath .\work\qa\release-check -Force
node work/ship-package-test.cjs
node work/ship-equivalence.cjs
node work/skills-test.cjs work/qa/release-check/StyleLab
```

两项 `ship-` 测试读取已解压的 `work/qa/release-check/StyleLab/index.html`，与暂存页面对比，不会自动解压。最后一项单独核对解压版的 `.nojekyll`、Markdown、Skill ZIP 和下载链接。`equivalence.cjs` 和 `ship-equivalence.cjs` 写入相同的 `work/qa/eq-*.png`，请依次运行。检查失败时对照两张截图及输出的差异区域，再核实入口、资源路径和构建版本。

## 提交与评审

默认分支为 `main`。提交标题宜简短并采用祈使句，例如 `Fix spring switch reset`。PR 中说明改动、相关问题和已运行的检查。涉及界面变化时附上桌面与手机截图。提交前检查暂存内容，避免带入本机路径、测试截图或暂存副本。
