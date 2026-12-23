// A style and a product are independent. A style’s catalog subject never overrides the user's studio scene.
const scenes = {
  journal:['旅行杂志','BookOpen','放大照片，查看局部取景。读完一篇手记，可以复制引文、收藏或翻到下一站。','文化出版 旅行指南'],
  shop:['设计商店','ShoppingBag','选一件产品加入购物袋，调整数量，试试本地结算。','品牌零售 生活方式'],
  sound:['音乐播放','Headphones','切换曲目、试听旋律，或拖动时间轴定位。','音乐平台 播客'],
  cinema:['影像放映','Film','拖动时间轴切换画面，试试字幕开关，或把短片加入片单。','影像平台 精选短片'],
  feed:['社区动态','MessageCircle','点开动态，从照片提取配色，回复评论，再到收藏里重读。','内容社区 灵感收集'],
  notes:['文档工作区','FileText','编辑图文手记，切换照片跨栏数，勾选拍摄清单，再预览整页。','笔记 协作文档'],
  chat:['会话窗口','MessagesSquare','选择一个会话，输入文字，查看本地模拟回复。','消息协作 对话助手'],
  canvas:['海报编辑','PenTool','调整图形、字体和配色，预览并导出 SVG。','创作工具 视觉编辑'],
  report:['数据看板','ChartSpline','切换时间与指标，查看趋势和明细。','数据分析 运营后台'],
  wallet:['个人钱包','Wallet','点击卡面查看本月结余，按类型筛选并展开每笔收支。','用户账户 消费记录'],
  guide:['城市出行','Map','选择目的地和出行方式，查看路线和预计到达时间。','城市指南 行程规划'],
  tickets:['展览预约','Ticket','挑选一场展览与时间，调整人数并生成模拟票。','展览 活动报名'],
  home:['设备控制','SlidersHorizontal','选择房间，开关灯具并改变灯光颜色与亮度。','智能家居 设备面板'],
  quiz:['设计练习','GraduationCap','选出你判断的答案，查看解释，继续下一道题。','教学 测验'],
  tasks:['项目任务','ListChecks','新增一条任务，切换状态后试试删除与撤销。','团队协作 任务管理'],
  books:['电子书架','Library','调节字号，给不同章节添加书签，挑一段摘录，再从上次读到的地方继续。','电子阅读 个人书架'],
  weather:['出行天气','CloudSun','翻看四天的天气，切换温标，挑选合适的日期加入出行计划。','云层 气温 出行计划'],
  breath:['呼吸练习','Wind','选择每段的秒数，跟着光圈吸气和呼气。可随时暂停，完成三轮后重新开始。','极光环 练习名 节奏选择'],
  aperture:['光圈实验','Aperture','切换光圈和快门，查看同一景物的曝光变化。设为基准后再调一档，对照进光量并匹配曝光。','光圈叶片 光圈值 快门 曝光对照'],
  radio:['调频收音机','Radio','轻点调谐盘或拖动频率滑杆找电台，保存频率，再从记忆键调回。','调谐刻度 电台名 记忆键'],
  optics:['折射实验','Aperture','横拖透镜，切换折射强度与底图，对照原图。','透镜边缘 放大倍率 折射对照'],
  fold:['纸花折作','Flower2','选择纸色，跟着折痕逐步折出花瓣。回退检查上一折，完成后展开整朵花。','叠纸花瓣 折法 纸样'],
  zine:['地下刊物','Newspaper','翻看独立刊物，点目录跳页，把喜欢的页夹进剪报，再切到剪报栏阅读。','错版刊头 文章名 剪报夹'],
  focus:['专注计时','Timer','选专注或休息时长，启动、暂停或提前结束一轮，查看本次记录。','计时盘 当前节奏 主操作'],
  garden:['日光温室','Sun','按时段安排灌溉和补光，核对电池收支。保存后可以修改或恢复计划。','日照弧线 发电功率 能源分配 灌溉 补光'],
  parts:['器物拆解','Settings','沿收音机的边缘选取部件，查看材料和加工方式，将两个部件并排比较。','部件特写 部件编号 材料对照'],
  sweets:['糖果礼盒','Gift','选择糖果口味，逐颗装进礼盒。点已放入的糖果可取出，装满后系上缎带。','糖衣 口味名 装盒进度'],
  alloy:['按键打样','Orbit','挑选播放按键，调整入射角，比较镜银和雾银，留样后可调回原来的设置。','按键图案 按键名称 布光'],
  press:['荧光制版','Layers','选一组错版距离，分看黑版与荧光版，再合印，比较边沿偏移。','花瓣边线 套印偏差 分色控制'],
  circuit:['信号接线','Route','依次点亮电路节点，切换分支，送达终点后回放完整路径。','电路节点 传输进度 分支开关'],
  neon:['巷口灯牌','Lightbulb','分别试亮招牌、侧灯和倒影，选择雨量，保存一套夜景并与原景对照。','湿地反射 夜景名称 灯组'],
  botany:['花历图鉴','Flower','翻看花历，打开花笺了解花期和形态，压入自己的标本册后按花期检索。','拱形花框 花名 标本册'],
  album:['银边相册','Camera','翻动照片，换相框和图钉，选中封面后进入整册浏览。','镀铬相框 照片标题 封面钉'],
  twilight:['暮色观测','Sunset','沿时间轴观察落日，记录喜欢的时刻，比较天空颜色和投影长度。','天际色带 观测时间 取样记录'],
  issue:['摄影专刊','BookOpen','浏览期刊目录，翻开一篇图文，标记阅读进度，从目录回到上次阅读处。','刊头 文章标题 篇目索引'],
  invoice:['在线结账','CreditCard','选择方案和计费周期，核对总价，模拟结账后查看收据并返回修改。','流光斜面 方案名称 结账摘要'],
  payment:['模拟收付款','Scan','切换收款和付款，选一个示例金额，确认后核对模拟凭证。','收付款码 业务状态 模拟凭证'],
  balance:['余额对照','Wallet','选择日、周或月，拖动曲线读数，固定一处后查看到另一处的差额。','余额变化 账户分析'],
  boarding:['航班选座','Plane','点航线换去返程，每段航班可独立选座和确认。','航线 座位号 座位图'],
  foil:['镭射通行证','Aperture','调整反光方向，为不同入场证模拟盖章，再查看核验记录。','镭射面 票号 核验记录'],
  tea:['茶叶冲泡','Leaf','点叶片换茶，选择杯量，按冲泡配方逐步完成一杯。','鲜叶 茶名 冲泡步骤'],
  perfume:['香氛试闻','Sparkles','选择香型，轻触打开瓶盖，逐层查看香调并存入试香单。','瓶身 香型名 试香单'],
  layers:['等距叠层','Layers','点击顶面叠放一层，改变间距和材质，检查展开后的结构。','立体组件 层数 材质'],
  valley:['剪纸灯箱','SunMoon','点山谷交替昼夜，移动纸层，调节投影并保存一幅构图。','纸层 光景名 灯箱控制'],
  blend:['渐变采样','Blend','拖动光点调节色彩中心，保存位置并还原配色。','色域 渐变名 光点坐标'],
  bang:['漫画分镜','Smile','换一声漫画拟声词，选择底纹，把三格对白排成一条连环画。','爆炸框 台词 分镜条'],
  workshop:['创意工坊','Shapes','按图案挑选工作坊和时段，生成或取消自己的入场凭条。','图案 课程名 场次'],
  register:['双色套印','Layers2','调节两版的错位，分开查看每一层油墨，再合版打样。','印样 色版 套准台'],
  sensor:['光谱扫描','ScanLine','在模拟扫描仪上选择标本，调整灵敏度，扫描并记录匹配结果。','扫描窗 目标编号 扫描记录'],
  scrolls:['远山画册','Mountain','展开四卷山水，阅读题跋，钤印后从藏卷中回看。','画心 卷名 藏印'],
  folders:['文件管理','Folders','切换媒体、文稿和下载，打开文件夹，在最近项目里固定文件。','导航栏 当前位置 文件区'],
  desktop:['桌面记事本','Monitor','从桌面切换两份文本，修改后保存，或撤销未保存的内容。','桌面图标 窗口栏 编辑菜单'],
  checklist:['手账清单','ListChecks','选择纸页，划掉已完成的事项，再添一件自己的小事。','手绘便签 页名 清单'],
  console:['本地预览日志','Terminal','选择模拟任务，运行预览或检查，展开输出，回看本次操作记录。','命令行 任务名 日志'],
  sky:['晴雨桌面','CloudSun','切换晴雨，调节透明气泡和云层，保存自己的桌面主题。','草坡 主题名 桌面工具']
};
const styleFamilies = {
  simple:'现代简约',type:'字体编排',object:'质感拟态',colour:'色彩实验',
  retro:'复古美学',tech:'数字科技',art:'艺术流派',brand:'产品语言'
};
const designs=new Map();
function stylesFor(family,text){
  if(!styleFamilies[family])throw Error('Unknown family '+family);
  for(const line of text.trim().split('\n')){
    const [id,zh,en,scene,treatment,colors,desc]=line.split('|');
    if(designs.has(id)||!scenes[scene]||!/^([a-f\d]{6} ){4}[a-f\d]{6}$/i.test(colors))throw Error('Invalid style '+id);
    const [label,,tip,tags]=scenes[scene];
    const original=byId.has(id);
    if(!original)add('visual',[id,zh,en,desc,tip,tags,colors].join('|'));
    const item=byId.get(id);
    if(item.category!=='visual')throw Error('Style ID conflicts with '+id);
    const design={family,scene,treatment,original,colors:colors.split(' ').map(v=>'#'+v.toUpperCase())};
    designs.set(id,design);
    item.design=design;
    item.search+=' '+[label,styleFamilies[family],scene,tags].join(' ');
  }
}
