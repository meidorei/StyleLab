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
  liquid:'照片选片 原图对照 局部放大',craft:'周末市集 摊位地图 逛摊路线',
  notpretty:'城市夜游 地点小刊 剪报夹',sunset:'拍摄计划 光线预览 机位选择',
  'noir-neon':'分镜剪辑 镜头预览 时间线',acid:'演出排期 舞台阵容 个人行程',
  'brutal-mono':'参会胸牌 签到信息 字体排印'
})){
  const item=byId.get(id);
  item.tags=tags.split(' ');
  item.search+=' '+tags;
}

// Alternate names extend search without changing the displayed titles or IDs.
for(const row of `
academic|黑暗学院
acid|酸性设计 Acid Graphics / Y2K Grunge
aero|弗鲁特格航空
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
cassette|Cassette Futurism · 磁带未来主义
china|国潮 / 新中式 Chinese Chic
claude|Claude 对话 Claude Chat
clay|黏土拟物 粘土拟态
contrast|High Contrast Accessibility (WCAG AAA)
copy-morph|Copy Button
corporate-flat|企业扁平 Alegria Corporate Flat / Alegria
craft|河岸周末市集 市集导览 摊位清单 到访
cyber|赛博终端 霓虹赛博 Cyber Neon Cyberpunk 2077 / Neon High-Tech
discord|Discord 社区夜 Discord App Discord · 社区客户端
duo|多邻国 Duolingo Duolingo Design
editorial|杂志编辑 Editorial / High Magazine
figma|Figma 协作画布 Figma Design Figma · 设计画布
filmnoir|Noir Cinema
finance-terminal|Retro Terminal Finance
flat|Flat Design 2.0
fluent|Fluent 设计 Microsoft Fluent Fluent Design (Windows 11)
hand|手绘涂鸦 Hand-drawn Doodle
ink|水墨留白
isometric|等距科技空间 Isometric Systems 等距 3D Isometric 3D
japan-edit|日系杂志编辑
jelly|Claymorphism · 黏土拟物
like|点赞爆发
linear-eng|暗色仪表盘 点阵趋势 Dark Engineering
linear|Linear 极速暗板 Linear App Linear · 高效任务流
liquid|新液态玻璃 Liquid Glass / Glass 2.0 液态光学玻璃 Optical Liquid Glass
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
notepaper|Paper / Craft Notebook
notion|Notion Workspace 文档工作台 Document Workspace Notion · 内容工作区
notpretty|Anti-Design / New Ugly / 城市夜游小刊 夜游指南
oled|OLED 深夜 Dark Mode / OLED Pitch Black
organic|有机自然主义 Organic Design Organic / Biophilic
paper|纸雕层叠 Paper Cut Layers
pin-shake|验证码输入
pixel8|Pixel Art · 8-bit 像素 Pixel Art UI
pixel|像素复古 Pixel Retro Pixel / 8-bit Retro 8-bit Pixel Art / 8-Bit Retro
plans|方案卡片
primer|GitHub · Primer
reddit|Reddit 论坛楼 Reddit App
red|小红书 种草卡 RED Lifestyle
risograph|Risograph · 孔版印刷 Risograph Print
riso|Riso 叠印 Risograph Print
safari|Safari 浏览器 Safari Browser
skeuo-dark|拟真深色
skeuo|Classic Skeuomorphism (iOS 6 era)
soft-glow|柔雾渐层 Soft Gradient UI
spectrum|Adobe · Spectrum Adobe Spectrum
spotify|Spotify 设计语言 Spotify Design Spotify · 沉浸式媒体
strength|密码强度
stripe|Stripe 渐变科技 Stripe Design
swiss|Swiss International Style Swiss Style (International Typographic)
terminal|终端极客 Terminal / Hacker Aesthetic 开发者终端 Terminal UI 终端 / 代码风
twitch|Twitch Live
uber|Uber · 极简调度台 Uber Minimal Dispatch
vapor|Retrofuturism / Vaporwave
vision|visionOS 空间玻璃 Apple visionOS
vscode|VS Code · Workbench
webcore|Webcore · 网络核心 Webcore / Glitch
weibo|Weibo Square
wellness|Organic Soft / Wellness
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
