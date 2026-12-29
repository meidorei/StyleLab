// Resolve retired IDs at the boundary. They never create additional cards or Skill packages.
const mergedExamples=new Map();
for(const [oldId,id,keywords] of [
  ['outrun','vapor','复古未来 Outrun 复古未来主义 Retro-Futurism / Outrun'],
  ['poly','vapor','低多边形合成波 Low Poly Synthwave 拟声低多边形'],
  ['weui','soft-glow','微信界面 WeUI 微信 WeUI WeChat WeUI'],
  ['netflix','filmnoir','Netflix 暗幕 Netflix Netflix Dark Stage'],
  ['tiktok','twitch','抖音全屏流 TikTok 抖音 TikTok TikTok Style'],
  ['slack','discord','Slack 频道 Slack Slack 工作频道 Slack Workspace'],
  ['airbnb','japan-edit','Airbnb 旅行 Airbnb Airbnb 旅行信 Airbnb Design'],
  ['douban','china','豆瓣文艺绿 Douban Douban Culture'],
  ['steam','twitch','Steam 媒体库 Steam Steam 游戏库 Steam Client'],
  ['youtube','twitch','YouTube 观影台 YouTube YouTube Watch'],
  ['bili','twitch','哔哩哔哩弹幕场 Bilibili Bilibili 弹幕场 Bilibili Style'],
  ['zhihu','reddit','知乎问答 Zhihu 知乎问答蓝 Zhihu Q&A'],
  ['twitter','weibo','X 短帖 X / Twitter X 推文流 X (Twitter)'],
  ['pinterest','red','Pinterest 灵感板 Pinterest Pinterest Grid'],
  ['feishu','atlassian','飞书协作 Feishu / Lark 飞书 一体 Feishu / Lark Suite'],
  ['acrylic','fluent','亚克力流畅 Fluent Acrylic'],
  ['aero-glass','aero','桌面透明窗 Windows Aero Windows Aero / Skeuomorphic Glass'],
  ['analog','cassette','模拟音频机架 Analog Audio Rack Analog Audio / Hardware Rack'],
  ['hud','cyber','科幻仪表 Sci-Fi HUD 科幻 HUD Sci-Fi / FUI / HUD'],
  ['darktech','linear-eng','暗黑科技 Dark Tech 深色科技 Dark Tech / Linear Style'],
  ['halftone','risograph','半调印刷 Halftone Halftone Print'],
  ['raycast','claude','Raycast 启动器 Raycast Raycast Launcher'],
  ['insta','millennium','Instagram 快拍 Instagram Instagram 快拍墙 Instagram Stories'],
  ['netease','spotify','网易云乐评 NetEase Music 网易云 乐评场 NetEase Cloud Music'],
  ['telegram','soft-glow','Telegram 会话 Telegram Telegram 极速蓝 Telegram Messenger'],
  ['path','route-flight','路径运动 Motion Path 飞行路径'],
  ['draft-card','shimmer','文稿骨架 文本骨架 Article Skeleton'],
  ['level-bars','wave','电平 节奏柱 Level Bars 音频载入'],
  ['beat-bounce','loader','节拍弹跳 Beat Bounce 对方正在输入'],
  ['tide-progress','liquid-meter','潮汐进度 Tide Progress 水位百分比'],
  ['pebble','rating','石子评分 Pebble Rating 满意度'],
  ['step-track','wizard','步骤条 Step Track 选款 规格'],
  ['wabi','japan-edit','日式侘寂 Wabi-Sabi Japandi'],
  ['kyoto','japan-edit','京都禅意 Kyoto Zen'],
  ['edit-min','editorial','极简编辑 Minimal Editorial'],
  ['minwarm','romance','暖调极简 Minimal Warm'],
  ['botanical','organic','植物标本 Botanical'],
  ['earth','organic','大地有机 Organic Earth'],
  ['serif','china','编辑衬线 Editorial Serif'],
  ['frost','minimal','浅色磨砂 Frost Light 浅色玻璃 Light Glassmorphism'],
  ['mica','fluent','云母材质 Fluent Mica 云母'],
  ['minimal-mono','brutal-mono','极简等宽 Minimal Mono'],
  ['paper-warm','notepaper','暖纸质感 Paper Warm'],
  ['glass-dark','bloom-glass','暗夜琉璃 Glass Dark'],
  ['deepsea','cyber-grid','深海静默 Ocean Deep'],
  ['deep-bloom','spotify','深色繁花 Deep Bloom'],
  ['pro-dark','dark','专业暗色 Professional Dark 暗色专业 Dark Professional / SaaS Dark'],
  ['command-ui','finance-terminal','指挥仪表盘 Command Center'],
  ['dense','finance-terminal','高密度数据 Data Dense 数据密集'],
  ['trust','swiss-grid','企业信任 Corporate Trust'],
  ['saas','atlassian','现代 SaaS Modern SaaS'],
  ['ai-native','claude','原生对话流 AI-native Chat AI 原生对话流 AI-Native Conversation'],
  ['industrial','german','工业警示 Industrial Caution Industrial / Safety Caution'],
  ['retro-digital','skeuo-dark','复古数字 Retro Digital'],
  ['moments','liquid','墨色交互展台 Dark Control Showcase 深色展台'],
  ['moments-light','m3','浅色交互展台 Light Control Showcase 浅色展台']
]){
  const item=byId.get(id);
  if(!item||byId.has(oldId)||mergedExamples.has(oldId))throw Error('Invalid example alias '+oldId);
  mergedExamples.set(oldId,id);
  item.search+=' '+oldId+' '+keywords.toLowerCase();
}
const exampleId=id=>mergedExamples.get(id)??id;

// The list describes the guide's application. The lab keeps its shared scene tags.
for(const [id,tags] of Object.entries({
  'swiss-edit':'建筑摄影 作品集 拍摄委托',academic:'自然史图谱 馆藏检索 馆内调阅',
  risograph:'茶园景观 摄影图解 双色叠印',wellness:'温泉旅馆 庭院私汤 客房预订',
  pixel8:'掌机卡带 关卡进度 断点续玩','skeuo-dark':'剧场灯光 幕次预演 切幕控制',
  claude:'写作对话 放映邀请 稿件修订',vscode:'Markdown 摄影手记 实时预览',
  twitch:'摄影直播 同步放映 频道聊天',
  hand:'插画作品 项目手稿 委托档期',notepaper:'烘焙配方 份量换算 试做记录',
  pop:'漫画连载 三格分镜 继续阅读',aero:'桌面天气 小窗体验 版本对比',
  nordic:'桌灯试光 灯具尺寸 摆放指南',organic:'茶量换算 冲泡指南 抹茶点拂',
  spectrum:'品牌资产 批量配色 色彩映射',figma:'海报编排 图层编辑 画布选区',
  grey:'部件图鉴 表面工艺 样本对照',
  liquid:'海湾渡轮 班次查询 登船口',craft:'周末市集 摊位地图 逛摊路线',
  nouveau:'植物园导览 温室花期 游览路线',duo:'看图学英语 水果与颜色 组句练习',
  notpretty:'城市夜游 地点小刊 剪报夹',sunset:'拍摄计划 光线预览 机位选择',
  'noir-neon':'分镜剪辑 镜头预览 时间线',acid:'演出排期 舞台阵容 个人行程',
  'brutal-mono':'参会胸牌 名单制证 翻面校对'
})){
  const item=byId.get(id);
  item.tags=tags.split(' ');
  item.search+=' '+tags.toLowerCase();
}

// Alternate names extend search without changing the displayed titles or IDs.
for(const row of `
academic|黑暗学院 夜读室特藏馆 自然史图谱 图版 书脊 索书号 调阅单
acid|酸性设计 Acid Graphics / Y2K Grunge
aero|弗鲁特格航空 晴窗 桌面天气软件 常驻小窗 整屏模式
alipay|支付宝 · 普惠蓝紫 Alipay Universal Blue
apple|苹果 HIG Apple Human Interface Apple · Liquid Glass Apple 平台风格
arc|Arc Browser
artdeco|装饰艺术奢华 Art Deco Luxury
atlassian|Atlassian · Canvas Atlassian · 协作应用
aurora|极光界面 Aurora Gradient Auroramorphism
bauhaus|包豪斯几何 Bauhaus Movement
bento-ui|便当盒网格 便当盒布局
blueprint|Engineering Blueprint 蓝图 / 线框 建筑蓝图 Architectural
brutal|新粗野派 Neo Brutalist
brutal-mono|HACK / 24 黑客松 会务胸牌 签到信息 字体排印
cassette|Cassette Futurism · 磁带未来主义
china|国潮 / 新中式 Chinese Chic
claude|Claude 对话 Claude Chat 社区放映会 邀请函 拟稿 缩写 修改语气 追问 版本
clay|黏土拟物 粘土拟态
contrast|High Contrast Accessibility (WCAG AAA)
copy-morph|Copy Button
corporate-flat|企业扁平 Alegria Corporate Flat / Alegria
craft|河岸周末市集 市集导览 摊位清单 到访
cyber|赛博终端 霓虹赛博 Cyber Neon Cyberpunk 2077 / Neon High-Tech
discord|Discord 社区夜 Discord App Discord · 社区客户端
duo|多邻国 Duolingo Duolingo Design 单词组句 青苹果 看图学英语·水果与颜色
editorial|杂志编辑 Editorial / High Magazine
figma|Figma 协作画布 Figma Design Figma · 设计画布 海报图层 选框控制点
filmnoir|Noir Cinema
finance-terminal|Retro Terminal Finance
flat|Flat Design 2.0
fluent|Fluent 设计 Microsoft Fluent Fluent Design (Windows 11)
grey|GX 收音机 拆解图鉴 扬声网 滚花旋钮
hand|手绘涂鸦 Hand-drawn Doodle 周三画室·插画作品与委托 绘本委托与档期 鲸鱼邮差 早安面包 月下独奏 书封设计 插画师作品集 画室作品集 绘本插画 品牌插画 演出海报 样书
ink|水墨留白
isometric|等距科技空间 Isometric Systems 等距 3D Isometric 3D
japan-edit|日系杂志编辑
jelly|Claymorphism · 黏土拟物
like|点赞爆发
linear-eng|暗色仪表盘 点阵趋势 Dark Engineering
linear|Linear 极速暗板 Linear App Linear · 高效任务流
liquid|新液态玻璃 Liquid Glass / Glass 2.0 液态光学玻璃 Optical Liquid Glass 海湾渡轮班次查询 南湾码头 白沙码头 航线 行程 时刻表
luxury|奢华极简 Luxury Minimalism 奢华金黑 Luxury Gold
m3|材料设计 M3 Google · Material 3 Material Design 3 (Material You)
memphis|孟菲斯设计 Memphis Design
mesh|Gradient Aura 渐变光晕
metal|Chrome / Metallic Liquid / 节拍器 / BPM / 跟拍测速
millennium|Y2K 千禧赛博 Y2K Cyber Millennium
minimal|Clean Minimal 干净极简
mono|黑白理性 Monochrome Grayscale
neo|新拟物化 Neumorphism / Soft UI 新拟物柔光 柔和拟态
noir-neon|赛博朋克霓虹 Cyberpunk Neon Noir
nordic|Luna 桌灯 台灯 灯光体验 床头柜
notepaper|Paper / Craft Notebook 烘焙手账 家用烘焙 柠檬磅蛋糕 食谱
notion|Notion Workspace 文档工作台 Document Workspace Notion · 内容工作区
notpretty|Anti-Design / New Ugly / 城市夜游小刊 夜游指南
nouveau|云汀植物园·温室导览 睡莲馆 兰花馆 沙生馆 园区地图 月历 赏花 花期查询 路线规划
oled|OLED 深夜 Dark Mode / OLED Pitch Black
organic|有机自然主义 Organic Design Organic / Biophilic Leaf & Co. 按人数备茶 茶叶冲泡 抹茶 乌龙 煎茶
paper|纸雕层叠 Paper Cut Layers
pin-shake|验证码输入
pixel8|Pixel Art · 8-bit 像素 Pixel Art UI Pocket 8 掌机游戏 游戏库 卡带库 断点续玩 自动存档 灯塔来信 云间邮航 松林夜车
pixel|像素复古 Pixel Retro Pixel / 8-bit Retro 8-bit Pixel Art / 8-Bit Retro
plans|方案卡片
pop|汽水失重日 漫画目录 连环画
primer|GitHub · Primer
reddit|Reddit 论坛楼 Reddit App
red|小红书 种草卡 RED Lifestyle
risograph|Risograph · 孔版印刷 Risograph Print 山形 茶垄 步道 蓝版 红版
riso|Riso 叠印 Risograph Print
safari|Safari 浏览器 Safari Browser
skeuo-dark|拟真深色 幕间 末班车 小剧场 灯光排练台 切幕 调光 预演
skeuo|Classic Skeuomorphism (iOS 6 era)
soft-glow|柔雾渐层 Soft Gradient UI
spectrum|Adobe · Spectrum Adobe Spectrum 品牌配色 批量换色 重新着色
spotify|Spotify 设计语言 Spotify Design Spotify · 沉浸式媒体
strength|密码强度
stripe|Stripe 渐变科技 Stripe Design
swiss|Swiss International Style Swiss Style (International Typographic)
swiss-edit|Fotografie 瑞士编辑设计 建筑摄影师 林序 拍摄委托 用图申请
terminal|终端极客 Terminal / Hacker Aesthetic 开发者终端 Terminal UI 终端 / 代码风
twitch|Twitch Live 雨夜 骑行 放映室 喝彩 弹幕 节目单 短片 直播聊天
uber|Uber · 极简调度台 Uber Minimal Dispatch
vapor|Retrofuturism / Vaporwave
vision|visionOS 空间玻璃 Apple visionOS
vscode|VS Code · Workbench Markdown MD 文件树 分屏 预览 编辑器 行号 源码
webcore|Webcore · 网络核心 Webcore / Glitch
weibo|Weibo Square
wellness|Organic Soft / Wellness 栖庭 温泉旅馆 庭院私汤 客房 住宿 预订 住期 改期 房价 纸灯 采光 和室 榻榻米 ryokan onsen
y2k|Y2K 复古未来 Y2K Revival 千禧 Y2K Y2K Aesthetic / Metallic Futuristic
`.trim().split('\n')){
  const [id,aliases]=row.split('|');
  const item=byId.get(id);
  if(!item)throw Error('Unknown search alias ID '+id);
  item.search+=' '+aliases.toLowerCase();
}

// A pasted repository path selects the related examples. Plain names stay searchable
// with other words, such as “Konva 曲线”. No request leaves the page.
const motionSources=new Map();
for(const row of `
flohoeller/affectui|Affect UI AffectUI|word-cascade split-flap notice-stack reaction-dock odometer
remotion-dev/skills|Remotion|route-flight caption-track frame-cut palette-wipe scrub-story
motiondivision/motion|Motion Framer Motion|layout-flip spring-lab drag-fling spring-chain kanban
airbnb/lottie-web|Lottie Web Lottie-web|vector-player icon-scene
juliangarnier/anime|Anime.js AnimeJS|tile-wave word-cascade sheet-stack shape-shift
motion-canvas/motion-canvas|Motion Canvas|signal-path compare-tween connector
ManimCommunity/manim|Manim Community|ring-proof function-trace shape-shift
jonobr1/two.js|Two.js|ink-trail path-editor route-flight
konvajs/konva|Konva|snap-board connector path-editor
CreateJS/TweenJS|CreateJS TweenJS|split-flap compare-tween icon-scene
lume/lume|LUME|orbit-view layers-3d iso-blocks vector-fold
mattdesl/gifenc|gifenc|sprite-loop
jeremyckahn/shifty|Shifty|curve-lab palette-lab line-race liquid-meter
franciscop/ola|Ola|follow spring-chain
`.trim().split('\n')){
  const [path,aliases,values]=row.split('|');
  const ids=new Set(values.split(' '));
  motionSources.set(path.toLowerCase(),ids);
  for(const id of ids){
    const item=byId.get(id);
    if(!item)throw Error('Unknown motion source ID '+id);
    item.search+=' '+aliases.toLowerCase();
  }
}
function fromRepository(token){
  if(!token.includes('/'))return;
  const path=token.replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i,'').split(/[?#]/)[0];
  return motionSources.get(path.split('/').slice(0,2).join('/').replace(/\.git$/,'').toLowerCase());
}
