// Resolve retired IDs at the boundary. They never create additional cards or Skill packages.
const mergedExamples=new Map();
for(const [oldId,id,keywords] of [
  ['path','route-flight','路径运动 Motion Path 飞行路径'],
  ['draft-card','shimmer','文稿骨架 文本骨架 Article Skeleton'],
  ['level-bars','wave','电平 节奏柱 Level Bars 音频载入'],
  ['beat-bounce','loader','节拍弹跳 Beat Bounce 对方正在输入'],
  ['tide-progress','liquid-meter','潮汐进度 Tide Progress 水位百分比'],
  ['pebble','rating','石子评分 Pebble Rating 满意度'],
  ['step-track','wizard','步骤条 Step Track 选款 规格']
]){
  const item=byId.get(id);
  if(!item||byId.has(oldId)||mergedExamples.has(oldId))throw Error('Invalid example alias '+oldId);
  mergedExamples.set(oldId,id);
  item.search+=' '+oldId+' '+keywords.toLowerCase();
}
const exampleId=id=>mergedExamples.get(id)??id;

// Alternate names extend search without changing the displayed titles or IDs.
for(const row of `
academic|黑暗学院
acid|酸性设计 Acid Graphics / Y2K Grunge
aero-glass|Windows Aero / Skeuomorphic Glass
aero|弗鲁特格航空
ai-native|AI 原生对话流 AI-Native Conversation
airbnb|Airbnb 旅行信 Airbnb Design
alipay|支付宝 · 普惠蓝紫 Alipay Universal Blue
analog|Analog Audio / Hardware Rack
ant|蚂蚁 Ant Design Ant Design · 企业应用
apple|苹果 HIG Apple Human Interface Apple · Liquid Glass Apple 平台风格
arc|Arc Browser
artdeco|装饰艺术奢华 Art Deco Luxury
atlassian|Atlassian · Canvas Atlassian · 协作应用
aurora|极光界面 Aurora Gradient Auroramorphism
bauhaus|包豪斯几何 Bauhaus Movement
bento-ui|便当盒网格 便当盒布局
bili|Bilibili 弹幕场 Bilibili Style
blueprint|Engineering Blueprint 蓝图 / 线框 建筑蓝图 Architectural
brutal|新粗野派 Neo Brutalist
carbon|IBM · Carbon
cassette|Cassette Futurism · 磁带未来主义
china|国潮 / 新中式 Chinese Chic
claude|Claude 对话 Claude Chat
clay|黏土拟物 粘土拟态
contrast|High Contrast Accessibility (WCAG AAA)
copy-morph|Copy Button
corporate-flat|企业扁平 Alegria Corporate Flat / Alegria
cyber|赛博终端 霓虹赛博 Cyber Neon Cyberpunk 2077 / Neon High-Tech
darktech|深色科技 Dark Tech / Linear Style
dense|数据密集
ding|钉钉 到场 DingTalk Discipline
discord|Discord 社区夜 Discord App Discord · 社区客户端
douban|Douban Culture
duo|多邻国 Duolingo Duolingo Design
editorial|杂志编辑 Editorial / High Magazine
feishu|飞书 一体 Feishu / Lark Suite
figma|Figma 协作画布 Figma Design Figma · 设计画布
filmnoir|Noir Cinema
finance-terminal|Retro Terminal Finance
flat|Flat Design 2.0
fluent2|Windows · Fluent 2 Fluent UI
fluent|Fluent 设计 Microsoft Fluent Fluent Design (Windows 11)
frost|浅色玻璃 Light Glassmorphism
geist|Vercel Geist
halftone|Halftone Print
hand|手绘涂鸦 Hand-drawn Doodle
hud|科幻 HUD Sci-Fi / FUI / HUD
industrial|Industrial / Safety Caution
ink|水墨留白
insta|Instagram 快拍墙 Instagram Stories
isometric|等距科技空间 Isometric Systems 等距 3D Isometric 3D
japan-edit|日系杂志编辑
jd|京东 自营快 JD.com Retail
jelly|Claymorphism · 黏土拟物
like|点赞爆发
linear-eng|Linear Dark Engineering
linear|Linear 极速暗板 Linear App Linear · 高效任务流
linkedin|LinkedIn 职场志 LinkedIn Feed
liquid|新液态玻璃 Liquid Glass / Glass 2.0 液态光学玻璃 Optical Liquid Glass
luxury|奢华极简 Luxury Minimalism 奢华金黑 Luxury Gold
m3|材料设计 M3 Google · Material 3 Material Design 3 (Material You)
meituan|美团 · 袋鼠设计 Meituan Kangaroo
memphis|孟菲斯设计 Memphis Design
mesh|Gradient Aura 渐变光晕
metal|Chrome / Metallic Liquid
mica|Fluent 云母
millennium|Y2K 千禧赛博 Y2K Cyber Millennium
minimal|Clean Minimal 干净极简
moments-light|浅色展台
moments|深色展台
mono|黑白理性 Monochrome Grayscale
neo|新拟物化 Neumorphism / Soft UI 新拟物柔光 柔和拟态
netease|网易云 乐评场 NetEase Cloud Music
netflix|Netflix Dark Stage
noir-neon|赛博朋克霓虹 Cyberpunk Neon Noir
notepaper|Paper / Craft Notebook
notion|Notion Workspace 文档工作台 Document Workspace Notion · 内容工作区
notpretty|Anti-Design / New Ugly
oled|OLED 深夜 Dark Mode / OLED Pitch Black
organic|有机自然主义 Organic Design Organic / Biophilic
outrun|复古未来主义 Retro-Futurism / Outrun
paper|纸雕层叠 Paper Cut Layers
pdd|拼多多 砍一刀 Pinduoduo Deal
perplexity|Perplexity 答题卡 Perplexity Answer
pin-shake|验证码输入
pinterest|Pinterest Grid
pixel8|Pixel Art · 8-bit 像素 Pixel Art UI
pixel|像素复古 Pixel Retro Pixel / 8-bit Retro 8-bit Pixel Art / 8-Bit Retro
plans|方案卡片
polaris|Shopify · Polaris Shopify Polaris
poly|拟声低多边形
primer|GitHub · Primer
pro-dark|暗色专业 Dark Professional / SaaS Dark
raycast|Raycast Launcher
reddit|Reddit 论坛楼 Reddit App
red|小红书 种草卡 RED Lifestyle
revolut|Revolut · 暗夜金融 Revolut Dark Finance
risograph|Risograph · 孔版印刷 Risograph Print
riso|Riso 叠印 Risograph Print
safari|Safari 浏览器 Safari Browser
salesforce|Salesforce · Lightning Salesforce Lightning
skeuo-dark|拟真深色
skeuo|Classic Skeuomorphism (iOS 6 era)
slack|Slack 工作频道 Slack Workspace
soft-glow|柔雾渐层 Soft Gradient UI
spectrum|Adobe · Spectrum Adobe Spectrum
spotify|Spotify 设计语言 Spotify Design Spotify · 沉浸式媒体
steam|Steam 游戏库 Steam Client
strength|密码强度
stripe-fin|Stripe Fintech Gradient
stripe|Stripe 渐变科技 Stripe Design
swiss|Swiss International Style Swiss Style (International Typographic)
taobao|淘宝 万能 Taobao Bazaar
telegram|Telegram 极速蓝 Telegram Messenger
terminal|终端极客 Terminal / Hacker Aesthetic 开发者终端 Terminal UI 终端 / 代码风
tiktok|抖音 TikTok TikTok Style
twitch|Twitch Live
twitter|X 推文流 X (Twitter)
uber|Uber · 极简调度台 Uber Minimal Dispatch
vapor|Retrofuturism / Vaporwave
vision|visionOS 空间玻璃 Apple visionOS
vscode|VS Code · Workbench
vzero|v0 生成器 v0 by Vercel
wabi|Japandi / Wabi-Sabi
webcore|Webcore · 网络核心 Webcore / Glitch
weibo|Weibo Square
wellness|Organic Soft / Wellness
weread|微信读书 书架 WeRead Reader
weui|微信 WeUI WeChat WeUI
xianyu|闲鱼 鱼塘 Xianyu Flea Market
y2k|Y2K 复古未来 Y2K Revival 千禧 Y2K Y2K Aesthetic / Metallic Futuristic
youtube|YouTube Watch
zhihu|知乎问答蓝 Zhihu Q&A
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
