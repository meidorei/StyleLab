<h1 align="center">
  <img src="docs/stylelab.svg" width="30" height="30" alt=""> StyleLab
</h1>

<p align="center">
  <strong>交互式界面设计图鉴</strong><br>
  316 个示例 · 16 个场景 · 中文 Skill
</p>

<p align="center">
  <a href="https://meidorei.github.io/StyleLab/"><strong>在线体验 ↗</strong></a>&ensp;·&ensp;<a href="https://meidorei.github.io/StyleLab/#lab">组合实验室</a>&ensp;·&ensp;<a href="#下载-skill">下载 Skill</a>
</p>

[![StyleLab 图鉴精选，展示玻璃拟态、极简主义、新粗野主义、沉浸式播放器、东方水墨和瑞士风格](docs/gallery.webp)](https://meidorei.github.io/StyleLab/)

## 同一个钱包，三种风格

选中「日常」时，[玻璃拟态](https://meidorei.github.io/StyleLab/#lab/glass/wallet?lock=1)用半透明底色，[极简主义](https://meidorei.github.io/StyleLab/#lab/minimal/wallet?lock=1)用下划线，[新粗野主义](https://meidorei.github.io/StyleLab/#lab/brutal/wallet?lock=1)用黑边和硬阴影。

[![个人钱包的三种设计，分别用浅色底、下划线和立体按键标出当前账户](docs/wallet-styles.webp)](https://meidorei.github.io/StyleLab/#lab/glass/wallet?lock=1)

在[组合实验室](https://meidorei.github.io/StyleLab/#lab/glass/wallet?lock=1)里点「看结余」，再连按两次「下一个」。场景已固定，切换风格时卡片会停在背面，方便你对照同一组数字的排版。

## 探索图鉴

图鉴收录 171 种视觉风格、56 个动效、18 种布局和 71 个交互示例。首页提供网格和列表两种视图。按用途筛选，或选取最多 3 个示例进行[风格对比](https://meidorei.github.io/StyleLab/#compare)。

卡片突出一个设计特点，可以直接操作。点标题或「用法」再看完整示例。例如在[环形进度](https://meidorei.github.io/StyleLab/#demo/progress)里，先选一项目标，再点圆环推进，打开详情还能慢放核对读数。

- **[风格指南](https://meidorei.github.io/StyleLab/#demo/brutal)**　选中「预约与票根」，再点「预约入场」。标注会从按钮移到票根上。
- **[弹簧回弹](https://meidorei.github.io/StyleLab/#demo/spring)**　把播放速度调到 0.25×，点一下开关，看圆钮如何越过终点再回落。
- **[分屏布局](https://meidorei.github.io/StyleLab/#demo/split)**　把分隔线拖到最左侧，标题字号随之缩小，仍然排成两行。
- **[滑动确认](https://meidorei.github.io/StyleLab/#demo/swipe-confirm)**　右滑至「松手确认」，再往回拖。松手时位移不足画布宽度的一半，滑块就会复位。

## 试用动效

点[点赞反馈](https://meidorei.github.io/StyleLab/#demo/like)里的爱心，观察心形回弹和彩粒散开。再点一次取消，看看两次操作的反馈有何不同。

在图鉴搜索 `双版本` 可以找到 18 个动效。点画面播放，再点一次换个版本。左右拖动[轮廓变形](https://meidorei.github.io/StyleLab/#demo/shape-shift)的图形能让尖角伸缩，在[笔锋描边](https://meidorei.github.io/StyleLab/#demo/ink-trail)上沿着底稿拖动就能控制笔尖。键盘聚焦画面后，按左右方向键也能调整进度。

点标题或「用法」打开详情，可以单独选定一个版本反复播放。例如在[波纹翻板](https://meidorei.github.io/StyleLab/#demo/tile-wave)的详情里，点右下角的版本名切换「中心」和「左上角」，比较翻板从哪里开始、最后在哪里合拢。

[![波纹翻板从左上角展开，画面下方可调速、播放和重置](docs/motion-versions.jpg)](https://meidorei.github.io/StyleLab/#demo/tile-wave)

## 直接操作的设计工具

首页可以直接试用交互工具，打开详情可使用精细调节、导入和导出。在首页搜索仓库全名或粘贴 GitHub 链接也能定位相关示例，详见[14 个动画仓库的研究与应用](docs/motion-sources.md)。

- **[钢笔曲线](https://meidorei.github.io/StyleLab/#demo/path-editor)**　拖动控制柄，或用方向键微调，然后复制 SVG 路径。用[缓动编辑](https://meidorei.github.io/StyleLab/#demo/curve-lab)可以试跑并复制 CSS 缓动值。
- **[轨道相机](https://meidorei.github.io/StyleLab/#demo/orbit-view)**　拖动旋转、缩放查看部件。打开[零件拆解](https://meidorei.github.io/StyleLab/#demo/layers-3d)，拖动滑杆把键帽、轴体和底座分开。
- **[矢量片段](https://meidorei.github.io/StyleLab/#demo/vector-player)**　下载内置 JSON 再载入，按标记截取静帧。只支持基础 Lottie 形状层和二维变换，文件在本机读取。可用范围见[矢量片段 Skill](skills/vector-player.md)。
- **[像素动画](https://meidorei.github.io/StyleLab/#demo/sprite-loop)**　在四帧里画出不同图案。用半速逐格检查，也可以在播放中切到双速。

[![轨道相机里的灯塔和海岛，底部显示水平角、仰角、缩放和复位控件](docs/orbit-view.jpg)](https://meidorei.github.io/StyleLab/#demo/orbit-view)

## 下载 Skill

从卡片的「用法」进入「Skill」，用「章节目录」跳到需要的部分。比如在[弹簧回弹](https://meidorei.github.io/StyleLab/#skill/spring)里找到「动效参数」，点「复制本节」就能同时取用时长、缓动曲线和关键帧说明。每份 Skill 都有「缩略预览」，说明在小卡片上保留什么、如何试操作。视觉风格还提供交互反馈示例，布局和交互列出了迁移后要复测的操作。

「复制提示词」会复制完整的制作步骤与验收条件。点「下载 Skill」可以下载单个源码包，或复制安装提示词发给 AI 助手。也可以按类别下载合集。

- [视觉风格](https://meidorei.github.io/StyleLab/outputs/StyleLab-visual-skills.zip) · 171 份 · 76.6 MB
- [动效、布局与交互](https://meidorei.github.io/StyleLab/outputs/StyleLab-implementation-skills.zip) · 145 份 · 12.4 MB

解压后，用浏览器打开对应 Skill 目录下的 `assets/example.html`，即可离线操作。18 个双版本动效的离线示例还可保存当前 SVG 画面。视觉风格包另附 `assets/page.html`，可体验完整页面。

**找回合并前的示例**　旧版收藏、对比和 `#demo/`、`#skill/` 链接会自动打开合并后的条目。也可以搜旧名称，例如输入「石子评分」后，在「星级评价」里切换到石子模式。旧版 Markdown 和 ZIP 直链已更换，请从当前条目重新获取。

**离线浏览图鉴**　下载并解压仓库，直接打开根目录的 [index.html](index.html)，无需安装依赖。

<details>
<summary>查看完整截图</summary>

[图鉴首页](docs/gallery-preview.jpg) · [动效参数](docs/motion-parameters.jpg) · [手机端动效](docs/motion-mobile.jpg) · [轨道相机](docs/orbit-view.jpg) · [Skill 阅读器](docs/skill-reader.jpg)

[风格指南](docs/style-guide.jpg) · [手机端指南](docs/style-guide-mobile.jpg) · [风格对比](docs/compare-preview.jpg) · [组合实验室](docs/lab-preview.jpg)

</details>

<details>
<summary>维护示例和 Skill</summary>

按[开发约定](AGENTS.md#维护-skill)填写 Skill 源稿，再用同一个条目 ID 补充对应的操作说明。

- 所有示例在 [thumbnails.txt](work/src/skills/thumbnails.txt) 中各写一条缩略预览建议，写清可辨认的特征和能直接试用的动作。
- 视觉风格在 [feedback.txt](work/src/skills/feedback.txt) 中写一次操作，指出哪些元素随之变化、哪些应保持原位。
- 动效在 [timing.txt](work/src/skills/patterns/timing.txt) 中写 3 至 5 个关键时刻，从 0 毫秒递增到演示结束。双版本动效在同一时刻后用 ` ~ ` 加上第二组标签和说明。构建时将这些数据与运动轨迹、缓动规则合并到 Skill 的「动效参数」一节。
- 布局和交互在 [boundaries.txt](work/src/skills/patterns/boundaries.txt) 中写一个迁移后的边界情况，给出操作和预期结果。

构建后运行 `node work/motion-player-test.cjs`，对照 Skill 检查实际播放、调速、重置和减少动效。运行 `node work/creative-test.cjs` 检查创作控件、文件导入与导出。

</details>
