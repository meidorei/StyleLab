# StyleLab · 界面设计图鉴

**[下载分文件版 ZIP](https://raw.githubusercontent.com/meidorei/StyleLab/main/outputs/StyleLab-source.zip)** · [保存单文件版 HTML](https://raw.githubusercontent.com/meidorei/StyleLab/main/outputs/index.html)

下载 ZIP 后完整解压，用浏览器打开 `StyleLab/index.html` 就能离线使用，无需启动服务器或安装依赖。只想保存一个文件时，右键点击上方的 HTML 链接，选择「链接另存为」，保存为 `index.html` 后打开。

图鉴收录 **287 个可交互示例**，其中有 171 种视觉风格、42 个动态效果、18 个页面布局和 56 个交互体验。每种视觉风格都能套用到 16 个共享场景，共有 **2,736 种风格与场景组合**。

| 你想做什么 | 使用哪个文件 |
| --- | --- |
| 在项目里浏览和体验 | 打开根目录的 [index.html](index.html)，保留旁边的 `css/`、`js/` 和 `media/` |
| 只带走一个文件 | 复制 [outputs/index.html](outputs/index.html)，样式、脚本、图标和图片都已内嵌 |
| 查看分开的 HTML、CSS 和 JS 文件 | 完整解压 [StyleLab-source.zip](outputs/StyleLab-source.zip)，打开 `StyleLab/index.html`。压缩包只包含网页及资源 |
| 修改项目或重新构建 | 编辑 [work/src/](work/src/)，按[开发与验证指南](AGENTS.md)中的步骤生成两个版本 |

## 用同一份内容比较风格

1. 在「探索风格」搜索「玻璃拟态」。手机上先点右上角的放大镜。在搜索结果中点「体验」进入个人钱包。
2. 切换到「旅行」账户，筛选支出。点击「跟随风格」，看到「已固定」后，用「上一个」「下一个」切换风格。账户和筛选条件会保留，方便比较同一组数据的呈现方式。
3. 打开「入场动效」。悬停或用方向键浏览时，小图标会演示动效。勾选表示当前选择。选定后可用右侧播放键重播。
4. 点击「已固定」恢复跟随风格。在「演示场景」菜单中，「推荐」标记当前风格的默认场景。手动切换场景会自动固定你的选择。

![组合实验室中的玻璃拟态个人钱包，已固定场景并展开入场动效菜单](docs/lab-preview.jpg)

桌面上可用预览区上方的电脑和手机图标切换宽屏、窄屏。点「重置当前演示」会恢复该场景的初始数据，点「重置组合」会回到玻璃拟态的项目任务清单。

在图鉴里，点示例标题可查看设计要点、色板和操作提示。例如打开[弹簧回弹](index.html#demo/spring)，调慢速度，观察开关滑块怎样越过终点再回落。想并排操作时，可将最多 3 个示例加入「风格对比」。

## 试试这些场景

下面的链接指向本地分文件版。GitHub 上点击 HTML 链接会看到源码。下载任一版本后，可在浏览器的文件地址末尾加上 `#lab/风格ID/场景ID`。例如 `index.html#lab/spotify/sound` 会直接打开音乐播放场景。

| 场景 | 可以试的操作 | 场景 | 可以试的操作 |
| --- | --- | --- | --- |
| [旅行杂志](index.html#lab/japan-edit/journal) | 翻阅目的地、收藏文章 | [电子书架](index.html#lab/ink/books) | 调整字号、标记进度 |
| [设计商店](index.html#lab/minimal/shop) | 加入购物袋、调整数量、模拟结算 | [展览预约](index.html#lab/brutal/tickets) | 选择场次、生成体验票 |
| [音乐播放](index.html#lab/spotify/sound) | 试听本地合成的旋律、拖动进度条 | [影像放映](index.html#lab/netflix/cinema) | 播放无声镜头序列、加入片单 |
| [社区动态](index.html#lab/red/feed) | 关注作者、评论动态 | [会话窗口](index.html#lab/claude/chat) | 输入配色问题、查看模拟回复 |
| [文档工作区](index.html#lab/notion/notes) | 编辑正文、预览排版 | [海报编辑](index.html#lab/figma/canvas) | 修改标题、配色并导出 SVG |
| [数据看板](index.html#lab/stripe-fin/report) | 切换指标、展开明细 | [个人钱包](index.html#lab/glass/wallet?lock=1) | 隐藏余额、筛选收支 |
| [城市出行](index.html#lab/uber/guide) | 比较不同出行方式 | [设备控制](index.html#lab/apple/home) | 切换房间、调节灯光 |
| [设计练习](index.html#lab/duo/quiz) | 答题、查看解析 | [项目任务](index.html#lab/linear/tasks?layout=board&lock=1) | 新增任务、改变阶段、撤销删除 |

## 保存与分享

- 「我的收藏」、对比列表、深浅主题和网格或列表偏好使用浏览器本地存储。更换设备、浏览器或文件位置后，原记录可能不可用。
- 演示中的草稿、订单、聊天和任务等只保留在当前页面会话中。刷新会恢复示例数据。支付、预约、聊天和设备控制均为本地演示。
- 「复制当前组合链接」记录风格、场景和相关选项，不包含你输入的内容。`file://` 链接指向本机路径。跨设备分享时，把单文件版和 `#lab/…` 片段一起发给对方。
- 「复制组合提示词」可带走当前设计说明。带「场景配色」的演示还可以复制单个色值或整组 CSS 变量。「项目任务」提供布局和删除交互选项。

## 键盘操作

| 快捷键 | 操作 |
| --- | --- |
| `/`、`Ctrl+K` 或 `⌘K` | 聚焦搜索框 |
| `←` / `→` | 在示例详情中切换上一个或下一个示例 |
| `Alt+↑` / `Alt+↓` | 在组合实验室切换上一个或下一个风格 |
| `Enter` 或空格 | 打开已聚焦的下拉菜单 |
| `↑` / `↓`，再按 `Enter` | 浏览菜单选项并确认选择 |
| `Esc` | 先收起已展开的菜单并保留原值，再按可关闭所在弹窗或退出全屏体验 |

输入框、菜单和示例内部控件优先处理自己的按键。页面遵循系统的「减少动态效果」偏好，可用页面提示栏临时开启完整动效。

## 查找设计参考

在「筛选」中选择参考来源、风格类别或默认场景。也可以直接搜索仓库名、中英文名称或别名。有外部参考的风格会在组合实验室下方显示「查看各仓库中的风格名称」，展开后可查看原名。

[来源索引](work/src/library/sources.js)记录了 [UI Style Gallery](https://github.com/blueicx/ui-style-gallery)、[Style Atlas](https://github.com/weepwood/style-atlas)、[wd-ui](https://github.com/itxd/wd-ui)、[Design Matrix](https://github.com/Carlsir/design-matrix)、[UI Explorer](https://github.com/Chinto-lgtm/ui-explorer) 和 [UI Moments](https://github.com/guanmo-ai/ui-moments) 的参考名称。多个名称可能指向同一示例，来源数量会有重叠。演示在本地实现，只有访问外部仓库链接时才需要联网。

图标使用 Lucide，许可文本保留在生成的 HTML 末尾。页面插图由内置 `image_gen` 工具生成，[素材清单](work/media.json)记录了图片名称和生成提示词。
