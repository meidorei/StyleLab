// Name index only. Multiple reference names may refer to the same interactive style.
// Public catalogs checked on 2026-12-15. No third-party templates or scripts are loaded.
const origins=new Map();
function indexSource(key,label,repo,rows){
  const entries=rows.trim().split('\n').map(row=>{
    const [id,...names]=row.split('|');
    const item=byId.get(id);
    if(!item)throw Error('Unknown reference '+key+'/'+id);
    (item.sources??=[]).push({key,names});
    item.search+=' '+[label,repo,...names].join(' ').toLowerCase();
    return id;
  });
  origins.set(key,{label,repo,entries});
}
indexSource('gallery','UI Style Gallery','blueicx/ui-style-gallery',`
swiss|瑞士国际主义|Swiss International Style
brutal|新粗野主义|Neo-Brutalism
glass|玻璃拟态|Glassmorphism
neo|新拟物化|Neumorphism / Soft UI
pro-dark|暗色专业|Dark Professional / SaaS Dark
terminal|终端极客|Terminal / Hacker Aesthetic
clay|黏土拟物|Claymorphism
edit-min|极简编辑|Minimal Editorial
outrun|复古未来主义|Retro-Futurism / Outrun
bento-ui|便当盒网格|Bento Grid
m3|材料设计 M3|Material Design 3
millennium|Y2K 千禧赛博|Y2K Cyber Millennium
wellness|有机柔和|Organic Soft / Wellness
memphis|孟菲斯设计|Memphis Design
pixel|像素风|Pixel Art / 8-bit
poly|拟声低多边形|Low-Poly Synthwave
craft|手工纸艺|Handcraft Paper
artdeco|装饰艺术奢华|Art Deco Luxury
soft-glow|渐变柔光|Soft Gradient Glow
hand|手绘涂鸦|Hand-drawn Doodle
skeuo-dark|拟真深色|Dark Skeuomorphism
notpretty|新丑风|Anti-Design / New Ugly
wabi|日式侘寂|Japandi / Wabi-Sabi
noir-neon|赛博朋克霓虹|Cyberpunk Neon Noir
riso|Riso 叠印|Risograph Print
bauhaus|包豪斯|Bauhaus
acid|酸性设计|Acid Graphics
blueprint|工程蓝图|Engineering Blueprint
corporate-flat|企业扁平 Alegria|Corporate Flat / Alegria
china|新中式|Neo-Chinese
liquid|新液态玻璃|Liquid Glass / Glass 2.0
vapor|蒸汽波|Vaporwave
aero|弗鲁特格航空|Frutiger Aero
academic|黑暗学院|Dark Academia
solar|太阳朋克|Solarpunk
nouveau|新艺术运动|Art Nouveau
apple|苹果 HIG|Apple Human Interface
carbon|IBM Carbon|IBM Carbon
ant|蚂蚁 Ant Design|Ant Design
weui|微信 WeUI|WeChat WeUI
spotify|Spotify 设计语言|Spotify Design
netflix|Netflix 暗幕|Netflix Dark Stage
linear|Linear 极速暗板|Linear App
geist|Vercel Geist|Vercel Geist
stripe|Stripe 渐变科技|Stripe Design
duo|多邻国 Duolingo|Duolingo Design
figma|Figma 协作画布|Figma Design
notion|Notion 文档块|Notion Workspace
arc|Arc 浏览器|Arc Browser
discord|Discord 社区夜|Discord App
tiktok|抖音 TikTok|TikTok Style
slack|Slack 工作频道|Slack Workspace
airbnb|Airbnb 旅行信|Airbnb Design
douban|豆瓣 文艺绿|Douban Culture
steam|Steam 游戏库|Steam Client
youtube|YouTube 观影台|YouTube Watch
bili|Bilibili 弹幕场|Bilibili Style
zhihu|知乎问答蓝|Zhihu Q&A
red|小红书 种草卡|RED Lifestyle
twitter|X 推文流|X (Twitter)
reddit|Reddit 论坛楼|Reddit App
twitch|Twitch 直播间|Twitch Live
pinterest|Pinterest 灵感板|Pinterest Grid
linkedin|LinkedIn 职场志|LinkedIn Feed
weread|微信读书 书架|WeRead Reader
pdd|拼多多 砍一刀|Pinduoduo Deal
jd|京东 自营快|JD.com Retail
taobao|淘宝 万能|Taobao Bazaar
weibo|微博 广场|Weibo Square
feishu|飞书 一体|Feishu / Lark Suite
xianyu|闲鱼 鱼塘|Xianyu Flea Market
ding|钉钉 到场|DingTalk Discipline
safari|Safari 浏览器|Safari Browser
raycast|Raycast 启动器|Raycast Launcher
claude|Claude 对话|Claude Chat
vzero|v0 生成器|v0 by Vercel
perplexity|Perplexity 答题卡|Perplexity Answer
ai-native|AI 原生对话流|AI-Native Conversation
linear-eng|Linear 暗色工程|Linear Dark Engineering
stripe-fin|Stripe 金融渐变|Stripe Fintech Gradient
japan-edit|日系杂志编辑|Japanese Editorial
finance-terminal|复古金融终端|Retro Terminal Finance
german|德式功能主义|German Functionalism
insta|Instagram 快拍墙|Instagram Stories
netease|网易云 乐评场|NetEase Cloud Music
vision|visionOS 空间玻璃|Apple visionOS
telegram|Telegram 极速蓝|Telegram Messenger
meituan|美团 · 袋鼠设计|Meituan Kangaroo
alipay|支付宝 · 普惠蓝紫|Alipay Universal Blue
polaris|Shopify · Polaris|Shopify Polaris
atlassian|Atlassian · Canvas|Atlassian Canvas
salesforce|Salesforce · Lightning|Salesforce Lightning
spectrum|Adobe · Spectrum|Adobe Spectrum
uber|Uber · 极简调度台|Uber Minimal Dispatch
revolut|Revolut · 暗夜金融|Revolut Dark Finance
jelly|Claymorphism · 黏土拟物|Claymorphism
risograph|Risograph · 孔版印刷|Risograph Print
pixel8|Pixel Art · 8-bit 像素|Pixel Art UI
cassette|Cassette Futurism · 磁带未来主义|Cassette Futurism
webcore|Webcore · 网络核心|Webcore / Glitch
`);
// All 30 themes, 14 client studies and 12 frame-lab styles.
indexSource('atlas','Style Atlas','weepwood/style-atlas',`
glass|玻璃拟态|Glassmorphism
bento-ui|便当网格|Bento Grid
brutal|新粗野主义|Neo Brutalism
aurora|极光界面|Aurora UI
clay|黏土拟态|Claymorphism
editorial|编辑排版|Editorial
swiss|瑞士国际主义|Swiss Style
cyber|赛博终端|Cyberpunk
y2k|Y2K 复古未来|Y2K Revival
organic|有机自然主义|Organic Design
terminal|开发者终端|Terminal UI
luxury|奢华极简|Luxury Minimalism
neo|新拟物柔光|Neumorphism
bauhaus|包豪斯几何|Bauhaus
m3|Material You|Material 3
vapor|蒸汽波|Vaporwave
pixel|像素复古|Pixel Retro
wabi|日式侘寂|Wabi-sabi
academic|暗黑学院|Dark Academia
memphis|孟菲斯|Memphis Design
mica|Fluent 云母|Fluent Mica
notion|文档工作台|Document Workspace
liquid|液态光学玻璃|Optical Liquid Glass
halftone|半调印刷|Halftone Print
command-ui|指挥仪表盘|Command Center
oled|OLED 深夜|OLED Noir
soft-glow|柔雾渐层|Soft Gradient UI
paper|纸雕层叠|Paper Cut Layers
ink|水墨留白|Ink Wash
isometric|等距科技空间|Isometric Systems
apple|Apple · Liquid Glass
fluent2|Windows · Fluent 2
m3|Google · Material 3
notion|Notion · 内容工作区
linear|Linear · 高效任务流
vscode|VS Code · Workbench
figma|Figma · 设计画布
ant|Ant Design · 企业应用
carbon|IBM · Carbon
atlassian|Atlassian · 协作应用
primer|GitHub · Primer
polaris|Shopify · Polaris
discord|Discord · 社区客户端
spotify|Spotify · 沉浸式媒体
minimal|Clean Minimal|干净极简
bento-ui|Bento Grid|便当网格
glass|Glassmorphism|玻璃拟态
brutal|Neo Brutalism|新粗野主义
darktech|Dark Tech|深色科技
swiss-edit|Swiss Editorial|瑞士编辑设计
neo|Soft UI|柔和拟态
acrylic|Fluent Acrylic|亚克力流畅
mesh|Gradient Aura|渐变光晕
mono|Monochrome|黑白理性
retro-digital|Retro Digital|复古数字
dense|Data Dense|高密度数据
`);
indexSource('wd','wd-ui','itxd/wd-ui',`
saas|现代 SaaS|Modern SaaS
flat|扁平化|Flat Design
skeuo|拟物化|Skeuomorphism
neo|新拟态|Neumorphism
glass|玻璃拟态|Glassmorphism
frost|浅色玻璃|Light Glassmorphism
clay|粘土拟态|Claymorphism
brutal|新野兽派|Neo-Brutalism
minimal|极简主义|Minimalism
swiss|瑞士国际主义|Swiss Style
bento-ui|便当盒布局|Bento Grid
darktech|暗黑科技|Dark Tech / Linear Style
cyber|赛博朋克|Cyberpunk
m3|Material Design 3|Material You
apple|Apple 平台风格|Apple HIG
fluent|Fluent 设计|Microsoft Fluent
memphis|孟菲斯|Memphis
y2k|千禧 Y2K|Y2K Aesthetic
pixel|像素复古|Pixel / 8-bit
aurora|极光渐变|Aurora Gradient
china|国潮 / 新中式|Chinese Chic
hand|手绘涂鸦|Hand-drawn
editorial|杂志编辑|Editorial
terminal|终端 / 代码风|Terminal
isometric|等距 3D|Isometric 3D
hud|科幻 HUD|Sci-fi HUD
luxury|轻奢|Luxury
blueprint|蓝图 / 线框|Blueprint
bauhaus|包豪斯|Bauhaus
`);
indexSource('matrix','Design Matrix','Carlsir/design-matrix',`
midnight|午夜终端|Midnight Terminal
swiss-grid|瑞士网格|Swiss Grid
serif|编辑衬线|Editorial Serif
brutal|新粗野派|Neo Brutalist
glass-dark|暗夜琉璃|Glass Dark
paper-warm|暖纸质感|Paper Warm
cyber|霓虹赛博|Cyber Neon
minimal-mono|极简等宽|Minimal Mono
pixel|像素复古|Retro 8-bit
earth|大地有机|Organic Earth
trust|企业信任|Corporate Trust
kyoto|京都禅意|Kyoto Zen
brutal-mono|粗野等宽|Brutalist Mono
aurora|极光渐变|Aurora Gradient
vintage|复古印刷|Vintage Print
metal|液态金属|Liquid Metal
botanical|植物标本|Botanical
filmnoir|黑色电影|Noir Cinema
candy|糖果流行|Candy Pop
blueprint|建筑蓝图|Architectural
sunset|日落暖调|Sunset Warm
frost|浅色磨砂|Frost Light
dense|数据密集|Data Dense
romance|浪漫手写|Romantic Script
grey|工业灰调|Industrial Grey
deepsea|深海静默|Ocean Deep
playful|圆润玩趣|Playful Rounded
muji|日式无印|Japanese Minimal
cyber-grid|赛博网格|Cyberpunk Grid
luxury|奢华金黑|Luxury Gold
`);
// The last three references are community themes by alex_designer, Chinto-lgtm and hacker_dev.
indexSource('explorer','UI Explorer','Chinto-lgtm/ui-explorer',`
neo|Neumorphism
glass|Glassmorphism
clay|Claymorphism
aurora|Auroramorphism
aero-glass|Windows Aero / Skeuomorphic Glass
bento-ui|Bento Grid
swiss|Swiss Style (International Typographic)
editorial|Editorial / High Magazine
flat|Flat Design 2.0
m3|Material Design 3 (Material You)
fluent|Fluent Design (Windows 11)
minwarm|Minimal Warm
brutal|Neo Brutalism
cyber|Cyberpunk 2077 / Neon High-Tech
vapor|Retrofuturism / Vaporwave
memphis|Memphis Design
y2k|Y2K Aesthetic / Metallic Futuristic
acid|Acid Graphics / Y2K Grunge
hud|Sci-Fi / FUI / HUD
oled|Dark Mode / OLED Pitch Black
metal|Chrome / Metallic Liquid
pixel|Pixel Art / 8-Bit Retro
skeuo|Classic Skeuomorphism (iOS 6 era)
analog|Analog Audio / Hardware Rack
bauhaus|Bauhaus Movement
organic|Organic / Biophilic
industrial|Industrial / Safety Caution
notepaper|Paper / Craft Notebook
contrast|High Contrast Accessibility (WCAG AAA)
mono|Monochrome Grayscale
bloom-glass|Aurora Glass
deep-bloom|Deep Bloom
neon-arcade|Neon Arcade
`);
// Two display modes, two component systems, 36 original interactions and 18 loading studies.
indexSource('moments','UI Moments','guanmo-ai/ui-moments',`
moments|深色展台
moments-light|浅色展台
fluent2|Fluent UI
astryx|Astryx
ink-switch|墨滴开关|Ink Switch
detent|刻度旋钮|Detent Dial
hold|长按确认|Hold to Confirm
odometer|滚轮步进器|Odometer Stepper
leaf-tabs|翻页标签|Leaf Tabs
tide-progress|潮汐进度|Tide Progress
strike|划线清单|Stroke Checklist
pebble|石子评分|Pebble Rating
notches|档位滑块|Notch Slider
strength|密码强度|Strength Meter
chips|标签输入|Chip Input
plans|方案卡片|Plan Picker
copy-morph|复制按钮|Copy Button
like|点赞爆发|Like Burst
plane-send|纸飞机发送|Paper Plane Send
download-ring|下载进度环|Download Ring
pin-shake|验证码输入|Code Shake
bell|通知铃|Bell Toggle
magnet-grid|磁吸点阵|Magnet Grid
jelly-pad|果冻方块|Jelly Cube
hue-orbit|色轮|Hue Orbit
merge-drops|融合水滴|Merge Drops
cord|拉绳灯|Pull Cord Lamp
coin|抛硬币|Flip Coin
ripple-pad|涟漪画板|Ripple Pad
bloom-toggle|花朵开关|Bloom Toggle
swipe-confirm|滑动确认|Swipe to Confirm
pull-refresh|下拉刷新|Pull to Refresh
elastic|弹弦|Elastic String
domino|多米诺|Domino Row
rocker|翘板开关|Rocker Switch
scrub|波形拖动|Scrub Wave
snap-grid|吸附网格|Snap Grid
radial-menu|扇形菜单|Radial Menu
step-track|步骤条|Step Track
breath-orb|呼吸球|Breath Orb
fold-sheet|Paper Fold|纸张折叠
signal-return|Signal Return|信号回转
tide-ring|Tide Ring|潮环
stack-blocks|Stack Blocks|叠块
beat-bounce|Beat Bounce|节拍弹跳
floating-type|Floating Text|浮字
dot-field|Dot Field|点阵波
sand-turn|Sand Turn|翻转沙漏
draft-card|Article Skeleton|文稿骨架
clock-hands|Clock Hands|时针
orbit-pair|Orbit Pair|双星绕行
level-bars|Level Bars|电平
square-lap|Square Track|绕方
pendulum|Pendulum|摆锤
nested-squares|Nested Squares|回字
gap-ring|Broken Ring|缺环
pixel-snake|Pixel Snake|方阵蛇
flip-tile|Flip Tile|翻块
`);
for(const item of samples){
  if(item.category==='visual'&&!item.design)throw Error('No full preview for '+item.id);
  item.sources??=[];
}
function referencesFor(item){
  const used=[...new Set(item.sources.map(r=>r.key))];
  return used.map(k=>origins.get(k));
}
function sourceLinks(item,showNames=false){
  const refs=referencesFor(item);
  if(!refs.length)return '';
  const labels=key=>item.sources.filter(row=>row.key===key).map(row=>row.names.join(' / ')).join('、');
  const links=refs.map(({key,label,repo})=>
    '<a href="https://github.com/'+repo+'" target="_blank" rel="noreferrer" title="'+esc(labels(key))+'">'+label+ic('ArrowUpRight')+'</a>'
  ).join('');
  const index=showNames?'<details class="ref-names"><summary>查看各仓库中的风格名称</summary><dl>'+refs.map(({key,label})=>
    '<div><dt>'+label+'</dt><dd>'+esc(labels(key))+'</dd></div>').join('')+'</dl></details>':'';
  return '<div class="ref-links"><span>设计参考</span>'+links+'</div>'+index;
}
