# 14 个动画仓库在 StyleLab 里的用法

打开[在线图鉴](https://meidorei.github.io/StyleLab/)或本地的 [index.html](../index.html)，在「全部」里粘贴 GitHub 链接，或输入下表的仓库全名。也可以组合关键词，例如 `konvajs/konva 曲线` 会找到「钢笔曲线」和「节点连线」。搜索在本机完成。

14 个仓库的[搜索结果](../work/src/library/aliases.js)有重叠，去重后共 38 个示例，包含 18 个动效、19 个交互和 1 个布局。示例用原生 JavaScript、CSS 和 SVG 实现，均可离线运行。下表按 [Max 的仓库清单](https://x.com/maxinspo/status/2133856551832093171)排序，链接到研究时参考的实现。

- **在首页试操作**　直接拖动钢笔曲线的控制柄，或点节点连线右侧的输出节点。搜索 `双版本` 后，点画面播放，再点换一版。左右拖动画面可以定位进度，「笔锋描边」沿笔迹拖动。
- **在详情里核对**　点标题或「用法」进入详情。详情直接放大首页卡片，点按和拖动的方式相同。用画面外的「播放效果」可反复看当前效果。下表的示例链接指向本地详情，也可将 `#demo/` 开头的片段附在在线图鉴地址后。

| 参考仓库和实现 | 采用的做法 | 在图鉴里试一试 |
| --- | --- | --- |
| [flohoeller/affectui](https://github.com/flohoeller/affectui)<br>[逐字显示](https://github.com/flohoeller/affectui/blob/HEAD/motion/text-reveal.tsx)、[数位滚动](https://github.com/flohoeller/affectui/blob/HEAD/motion/number-ticker.tsx)、[通知移除](https://github.com/flohoeller/affectui/blob/HEAD/components/notification-stack.tsx) | 给每个字、每位数字和每条通知保留独立位置，状态更新时只移动受影响的元素。 | [字形揭幕](../index.html#demo/word-cascade)　比较从左侧和从中间展开。再试通知叠栈的连续已读与撤销，或让滚轮步进器从 09 进位到 10。 |
| [remotion-dev/skills](https://github.com/remotion-dev/skills)<br>[时间轴结构](https://github.com/remotion-dev/skills/blob/HEAD/skills/remotion-interactivity/timeline-structure.md)、[字幕显示](https://github.com/remotion-dev/skills/blob/HEAD/skills/remotion-captions/display-captions.md) | 从同一帧号计算播放头、分轨范围和字幕高亮。区间包含起点，结束帧交给后一段。 | [分轨剪辑](../index.html#demo/frame-cut)　移动字幕入点，逐帧越过边界。再对照逐词字幕、航线追踪、滚动分镜和色带换景的时间定位。 |
| [motiondivision/motion](https://github.com/motiondivision/motion)<br>[惯性](https://github.com/motiondivision/motion/blob/HEAD/packages/motion-dom/src/animation/generators/inertia.ts)、[弹簧](https://github.com/motiondivision/motion/blob/HEAD/packages/motion-dom/src/animation/generators/spring.ts) | 根据松手速度推算落点，给边界和静止设置明确条件。重排时按对象身份配对新旧位置。 | [惯性胶片](../index.html#demo/drag-fling)　轻拖和快速甩动同一张胶片，比较最终落点。唱片重排、看板布局、弹性传递和阻尼调校展示重排与回弹。 |
| [airbnb/lottie-web](https://github.com/airbnb/lottie-web)<br>[片段播放](https://github.com/airbnb/lottie-web/blob/HEAD/player/js/animation/AnimationItem.js)、[属性插值](https://github.com/airbnb/lottie-web/blob/HEAD/player/js/utils/PropertyFactory.js) | 把入点、出点、标记和关键帧换算成可检查的帧区间，区分保持帧和插值。 | [矢量片段](../index.html#demo/vector-player)　下载示例 JSON 再载入，切换到回旋段，倒播到 30 帧并导出 SVG。信封投递也可在关键姿态之间定位。 |
| [juliangarnier/anime](https://github.com/juliangarnier/anime)<br>[交错延迟](https://github.com/juliangarnier/anime/blob/HEAD/src/utils/stagger.js) | 按序号、与波源的距离或起始方向分配延迟，使最后一个对象也能在总时长内完成。 | [波纹翻板](../index.html#demo/tile-wave)　先从中心播放，再切到左上角从头播放。观察最后翻完的是四角还是右下角。字形揭幕、扇形发牌和轮廓变形也可切换顺序或目标。 |
| [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas)<br>[顺序调度](https://github.com/motion-canvas/motion-canvas/blob/HEAD/packages/core/src/flow/sequence.ts)、[并行等待](https://github.com/motion-canvas/motion-canvas/blob/HEAD/packages/core/src/flow/all.ts) | 将多个局部进度放在同一条时间轴上，接力按起点偏移，并行汇合等待最后一条分支。 | [并行汇流](../index.html#demo/signal-path)　对照并行和接力的汇合时间，再用节奏编排逐段拖动。节点连线改变端口时保留连线关系。 |
| [ManimCommunity/manim](https://github.com/ManimCommunity/manim)<br>[数值跟踪](https://github.com/ManimCommunity/manim/blob/HEAD/manim/mobject/value_tracker.py)、[对象变换](https://github.com/ManimCommunity/manim/blob/HEAD/manim/animation/transform.py) | 用一个自变量同时驱动几何对象、投影和读数。形变前先让采样点一一对应。 | [单位圆投影](../index.html#demo/function-trace)　调到 90°，在正弦和余弦之间切换，核对投影。圆面积推演和轮廓变形可以检查分割数量与对应点。 |
| [jonobr1/two.js](https://github.com/jonobr1/two.js)<br>[控制点](https://github.com/jonobr1/two.js/blob/HEAD/src/anchor.js)、[路径长度](https://github.com/jonobr1/two.js/blob/HEAD/src/path.js) | 分开保存端点和控制柄，沿路径移动时按累计长度取点，避免弯道意外加速。 | [钢笔曲线](../index.html#demo/path-editor)　选中第一柄按右方向键，复制路径，核对 x 从 180 变为 181。笔锋描边和航线追踪使用路径上的位置。 |
| [konvajs/konva](https://github.com/konvajs/konva)<br>[变换边界](https://github.com/konvajs/konva/blob/HEAD/src/shapes/Transformer.ts)、[拖放生命周期](https://github.com/konvajs/konva/blob/HEAD/src/DragAndDrop.ts) | 把抓取点换成画布局部坐标，对边线和中心线比较距离。预览、松手确认和取消分别处理。 | [海报吸附](../index.html#demo/snap-board)　贴近画布中心观察辅助线，松开后撤回。也可试节点连线、钢笔曲线的拖动和方向键微调。 |
| [CreateJS/TweenJS](https://github.com/CreateJS/TweenJS)<br>[补间与等待](https://github.com/CreateJS/TweenJS/blob/HEAD/src/tweenjs/Tween.js) | 给变化和停顿分别留出时间，同时发生的动作共用进度。重播时撤销旧任务，避免相互覆盖。 | [节奏编排](../index.html#demo/compare-tween)　暂停在中段，比较三个对象在并行、接力和依次播放时的进度。再检查翻牌时钟的进位与信封投递的停顿。 |
| [lume/lume](https://github.com/lume/lume)<br>[相机支架](https://github.com/lume/lume/blob/HEAD/src/cameras/CameraRig.ts)、[旋转惯性](https://github.com/lume/lume/blob/HEAD/src/interaction/FlingRotation.ts) | 分开计算物体与观察位置。限制俯仰和距离，将顶点投影到画面，再按深度确定遮挡。 | [轨道相机](../index.html#demo/orbit-view)　旋转、拉近、复位，检查物体中心。零件拆解、积木装配、折页地图展示部件间距、层序和折痕。 |
| [mattdesl/gifenc](https://github.com/mattdesl/gifenc)<br>[帧写入](https://github.com/mattdesl/gifenc/blob/HEAD/src/index.js)、[LZW 编码](https://github.com/mattdesl/gifenc/blob/HEAD/src/lzwEncode.js) | 从帧写入和压缩流程中提取固定色板、颜色索引和帧间隔的设计。不同帧可共用一张色表，每一帧单独保存格子。 | [像素动画](../index.html#demo/sprite-loop)　给第一帧涂色，换帧后检查笔画是否独立，再点「预览」连续播放三轮。 |
| [jeremyckahn/shifty](https://github.com/jeremyckahn/shifty)<br>[插值函数](https://github.com/jeremyckahn/shifty/blob/HEAD/src/interpolate.ts)、[复合值拆分](https://github.com/jeremyckahn/shifty/blob/HEAD/src/token.ts) | 把复合值分成数值通道，在同一时间点分别求值。颜色还需明确插值空间。 | [色阶插值](../index.html#demo/palette-lab)　把取样点停在一半，切换 sRGB 和 OKLab，比较色值。缓动编辑、排名交替和液面计量同步更新位置与读数。 |
| [franciscop/ola](https://github.com/franciscop/ola)<br>[连续换向](https://github.com/franciscop/ola/blob/HEAD/ola.js)、[用法示例](https://github.com/franciscop/ola/blob/HEAD/readme.md) | 改变目标前采样当前位置和速度，使下一段从旧轨迹接续。到达目标后停止刷新。 | [动量跟随](../index.html#demo/follow)　在还没追上时反向移动指针，比较快慢两档。再给弹性传递的前端换向，观察尾端延迟。 |

## 复用与核对

- **复现动效**　打开对应的 Skill，跳到「动效参数」。54 个带播放器的示例可整节复制时长、缓动和关键帧说明。双版本示例将同一时刻的两种画面写在一起，方便核对。各阶段的数据见[参数源稿](../work/src/skills/patterns/timing.txt)。
- **保存静帧**　在图鉴搜索 `双版本`，从所选示例的 Skill 下载源码包。解压并打开 `assets/example.html`，切换版本后点「保存 SVG」，即可取得当前的 640×400 矢量画面。
- **检查矢量文件**　矢量片段只读取本地的简化 Lottie 形状 JSON，文件上限 1 MB，最多 60 层、3600 帧。可试矩形、椭圆、路径、纯色填充、描边和基础二维变换。表达式、外部图片、文字层、蒙版、三维与预合成需交给完整播放器。点 SVG 只保存源画布内的当前帧。
- **复制参数**　打开钢笔曲线详情复制路径，打开缓动编辑详情复制 CSS 缓动值。色阶插值可以复制当前色值，对照 sRGB 和 [OKLab 的转换公式](https://bottosson.github.io/posts/oklab/)。
- **检查离线版本**　用浏览器打开 Skill 包里的 `assets/example.html`，按「试一试」操作，再对照 `SKILL.md` 检查结果。示例的[动画绘制](../work/src/interactions/kinetics.js)、[交互工具](../work/src/interactions/tools.js)和[播放逻辑](../work/src/app.js)与图鉴共用源码。具体要求见[动效实现规范](../work/src/skills/patterns/motion.txt)和[交互实现规范](../work/src/skills/patterns/ux.txt)。

维护仓库映射时，同步检查 [aliases.js](../work/src/library/aliases.js) 的 `motionSources` 和 [creative-test.cjs](../work/creative-test.cjs) 的 `repositories`。构建、选测和同步步骤见[开发交接](handoff.md)。
