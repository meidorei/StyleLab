// A style and a product are independent. Each style chooses a suitable starting scene.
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
  books:['电子书架','Library','调节字号，给不同章节添加书签，挑一段摘录，再从上次读到的地方继续。','电子阅读 个人书架']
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
