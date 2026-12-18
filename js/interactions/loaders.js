// Each loader is built out of small CSS shapes. No timers or network jobs run on page load.
const loaderStudies=`
fold-sheet|纸张折叠|Paper Fold|用三角折角和明暗交替表现纸面翻折。|DCE7F9 214798 789DEA FFFFFF|4
signal-return|信号回转|Signal Return|三道弧线从外到内依次变亮，底点与半径保持不动。|1E2129 76E4C7 448378|3
tide-ring|潮环|Tide Ring|错开细环的缩放时间，形成向外传递的潮汐。|D9F6F6 176772 38AEB6|4
stack-blocks|叠块|Stack Blocks|三个等距的平面依次抬升，落下后重新对齐。|FCEADE BF4B25 FF8256|3
beat-bounce|节拍弹跳|Beat Bounce|落地时短暂压扁，弹起时沿运动方向拉伸。|FFDF66 312511 F8F1D5|3
floating-type|浮字|Floating Text|把延迟分配到每个字母，让阅读方向与波动方向一致。|F8DCED 752455 E04199|7
dot-field|点阵波|Dot Field|以横纵坐标之和决定起始时间，让光点沿对角线移动。|0C241B CDFB87 579D5D|25
sand-turn|翻转沙漏|Sand Turn|上半部分逐渐变空，翻转后的下半部分接续相同节奏。|F5EFE0 6C4F2F D8842C|2
draft-card|文稿骨架|Article Skeleton|预先占据标题和段落的空间，用微光提示内容正在读取。|E9EEF3 384F68 D3DCE9 FFFFFF|5
clock-hands|时针|Clock Hands|长短两针使用不同周期，让等待时间具有可辨认的节拍。|F4F4EC 282923 DE522C|2
orbit-pair|双星绕行|Orbit Pair|用两条倾斜轨道和不同颜色区分两个运动物体。|1A1433 FF8E96 9B99FE|2
level-bars|电平|Level Bars|变化的条形高度交错起伏，适合音频初始化。|E7E4FF 5036C5 987CFF|9
square-lap|绕方|Square Track|沿正方形的四条直边匀速移动，让转角成为节拍。|223347 E3F0FF FFA554|1
pendulum|摆锤|Pendulum|首尾小球分别摆出，中间小球保持位置，产生动量传递的错觉。|F0E4CD 443321 C86B35|5
nested-squares|回字|Nested Squares|多层方框依次旋转四分之一圈，留白随之改变。|182925 C2EDCC 80BCA2|4
gap-ring|缺环|Broken Ring|对称的缺口以不同速度旋转，让圆心保持安静。|FAE6D9 AB4019 E98447|2
pixel-snake|方阵蛇|Pixel Snake|边缘像素按顺序闪动，尾部通过透明度逐级减弱。|15161D 8FF4EF 6F83DA|9
flip-tile|翻块|Flip Tile|方片沿两条不同的轴交替翻转，侧面短暂收成一条线。|E9EAB3 263C2A 709154|1
`;

// The gallery isolates each loop. The expanded view also pairs it with a finished state.
const loaderUsage={
 'fold-sheet':['文档导出','FileText','纸上风景','12 页 · 8.4 MB','正在生成 PDF','已导出 PDF','12 页 · 适合双面打印',0,'paper','在导出文件时播放。暂停看纸角的阴影，再查看成品封面。'],
 'signal-return':['无线连接','Wifi','Studio Wi-Fi','加密网络 · 信号强','正在连接','连接成功','5 GHz · 信号强','Wifi','device','先看最外弧亮起，再看亮度如何传向内弧。查看连接后图标如何稳定下来。'],
 'tide-ring':['附近设备','Radio','寻找音箱','搜索附近的蓝牙设备','正在扫描','找到 1 台音箱','晨间电台 · 可连接',10,'device','播放扫描效果，留意最外圈消散的时机，再查看发现的设备。'],
 'stack-blocks':['图层合并','Layers','拱门与光','照片、色彩与文字','正在合并图层','图层已合并','2400 × 1600 · 1 张',2,'paper','把图层合并的等待过程放慢。观察三层重新对齐后，再查看海报。'],
 'beat-bounce':['消息回执','MessageCircle','小林','周末咖啡约定','对方正在输入','收到新消息','刚刚 · 1 条消息',13,'message','想象在等朋友回复。观察三个点落下时的间隔，再让消息出现。'],
 'floating-type':['画册加载','BookOpen','繁花时节','摄影计划 · 第 3 辑','正在载入画册','画册已就绪','花园散记 · 24 张',5,'paper','在画册打开前播放。试试半速，检查字母跳起时能否连贯阅读。'],
 'dot-field':['照片处理','Aperture','银盐底片','胶片颗粒 · 35 mm','正在显影','显影完成','街角夜色 · 03',14,'photo','在照片显影中播放，观察亮点从哪个角开始传递，再查看照片。'],
 'sand-turn':['排队取号','Ticket','周末工坊','手作教室 · 下午场','正在分配号码','取号成功','A018 · 14:30 入场','TicketCheck','ticket','在排队取号时播放。观察沙子流尽与翻面如何衔接，再查看号码。'],
 'draft-card':['文章阅读','BookOpenText','城市与庭院','京都手记 · 4 分钟','正在读取文章','文章已载入','京都手记 · 4 分钟',12,'story','切换到加载后的正文，对照头像、标题和段落的位置是否保持稳定。'],
 'clock-hands':['日程同步','CalendarDays','本周日程','工作室 · 6 月第三周','正在同步','同步完成','周三 · 10:30','CalendarCheck','schedule','先比较两根指针的转速，再查看同步后的会议时间。'],
 'orbit-pair':['协作空间','Users','工作室连线','等待另一位成员加入','正在匹配','已加入协作','你和小林 · 2 人在线',4,'portrait','在协作配对中观察两条轨道的交点，切换到成员加入后的界面。'],
 'level-bars':['音频载入','AudioLines','Midnight','山谷电台 · 03:24','正在缓冲','已缓冲','立体声 · 03:24',7,'music','播放缓冲动画，观察相邻柱子的错拍，再查看歌曲封面。这里只展示界面反馈。'],
 'square-lap':['路线规划','Navigation','沿海步道','松林入口 → 灯塔','正在规划路线','路线已生成','步行 · 42 分钟','MapPin','route','在规划路线时播放。观察方块每次转弯的节奏，再查看步行路线。'],
 'pendulum':['预约确认','Clock','展览预约','光的形状 · 2 人','正在核对名额','预约已确认','06.21 · 15:00',6,'ticket','留意首尾两颗球交换运动的瞬间，再查看预约凭证。'],
 'nested-squares':['图片排版','Grid2X2','色彩采集','四张照片 · 正方形','正在拼合','拼图已完成','四宫格 · 1600 × 1600',15,'grid','在照片拼合时看方框如何交替旋转，再查看拼好的四宫格。'],
 'gap-ring':['云端备份','Cloud','旅途相册','原片 32 张 · 128 MB','正在备份','备份完成','32 张 · 本地原片保留',0,'photo','在相册备份中放慢播放，比较内外圈的方向。完成时查看数量和封面。'],
 'pixel-snake':['复古相机','Camera','像素冲印','复古色彩 · 方形','正在渲染','渲染完成','青绿山丘 · 320 × 320',3,'pixel','用慢速观察亮格如何绕过中心，查看渲染后的像素照片。'],
 'flip-tile':['每日一签','Sparkles','今日灵感','自然色卡 · 春季','正在抽取','已抽到色卡','新芽 · 春季 08',3,'swatch','暂停观察横轴与纵轴切换的瞬间，再翻开今天的自然色卡。']
};
function loaderResult(kind,art,title){
 if(kind==='story')return `<span class="ml-story">${artwork(12)}<b>庭院随笔</b><span>拉开纸门，雨水沿着屋檐落下。院里的青苔又深了一层。</span></span>`;
 if(kind==='grid')return '<span class="ml-grid">'+[5,15,13,1].map(i=>artwork(i)).join('')+'</span>';
 if(kind==='schedule')return '<span class="ml-schedule"><b>18</b><span>设计评审</span><small>10:30 – 11:30</small></span>';
 if(kind==='message')return `<span class="ml-chat">${artwork(art)}<span>老地方见，咖啡我来点。</span></span>`;
 if(kind==='route')return sv('120 96','<path stroke="currentColor" opacity=".19" stroke-width="3" d="M0 54 76 0 M0 0 120 73 M28 96 97 0 M0 64 60 96 M38 0 120 50 M66 96 120 23"/><path d="M18 72 44 42 81 63 101 23" stroke="var(--highlight)" stroke-width="5" stroke-linejoin="round"/><circle cx="18" cy="72" r="6" fill="currentColor"/><circle cx="101" cy="23" r="7" fill="var(--highlight)" stroke="currentColor" stroke-width="2"/>','ml-route');
 if(kind==='pixel')return sv('24 24','<g shape-rendering="crispEdges"><path fill="#7fcfd6" d="M0 0h24v24H0z"/><path fill="#fff6be" d="M15 4h4v1h1v4h-1v1h-4V9h-1V5h1Z"/><path fill="#367479" d="M0 12h3v-2h3V8h2v2h2v2h3v2h5v-2h6v12H0z"/><path fill="#a1cd6a" d="M0 12h5v1h5v2h4v2h6v1h4v6H0z"/><path fill="#299177" d="M24 12h-5v2h-3v2h-5v2H6v2H0v4h24z"/><path fill="#124047" d="M0 16h3v2h5v2h5v2h5v2H0z"/></g>','ml-pixel');
 if(kind==='swatch')return `<span class="ml-swatch">${artwork(art)}<span>${['#243722','#5a722f','#92aa45','#d9d991'].map(c=>'<span style="background:'+c+'"></span>').join('')}</span></span>`;
 if(typeof art==='string')return '<span class="ml-symbol">'+ic(art)+'</span>';
 return `<span class="ml-art">${artwork(art)}${kind==='paper'?'<b>'+title+'</b>':''}</span>`;
}
function runStudy(a,start){
 const button=a.find('.ml-stage'),label=a.find('.ml-status');
 a.step(+start);button.setAttribute('aria-pressed',start);button.setAttribute('aria-label',start?'暂停动画':'播放动画');
 label.innerHTML=ic(start?'Pause':'Play')+(start?'暂停':'播放');
}
for(const row of loaderStudies.trim().split('\n')){
 const [id,zh,en,desc,palette,count]=row.split('|'),[ground,ink,accent]=palette.split(' ');
 const [use,icon,title,description,busy,done,receipt,art,kind,tip]=loaderUsage[id];
 add('motion',[id,zh,en,desc,tip,'加载反馈 '+use,palette,'loader loading 加载器 过渡动画'].join('|'));
 const colors=`background:#${ground};color:#${ink};--highlight:#${accent};--ml-bg:#${ground};--ml-ink:#${ink}`;
 const shape=`<span class="ml-object" aria-hidden="true">${fills(+count,i=>`<i style="--i:${i};--wave:${Math.floor(i/5)+i%5}">${id==='floating-type'?'LOADING'[i]:''}</i>`)}</span>`;
 demo(id,s=>{
  const play=s.n?'暂停':'播放';
  const stage=`<button class="ml-stage" type="button" data-act="play" aria-label="${play}动画" aria-pressed="${!!s.n}" style="${colors}">${shape}<span class="ml-status">${ic(s.n?'Pause':'Play')}${play}</span></button>`;
  if(!s.detail)return stage;
  const toggle=btn(ic(s.solo?'PanelsTopLeft':'Maximize2')+(s.solo?'应用实例':'单看动效'),'mode','','ml-mode');
  if(s.solo)return `<div class="ml-solo" style="${colors}">${stage}${toggle}</div>`;
  const outcome=!!s.done;
  return `<div class="ml-app" data-kind="${kind}" data-ready="${outcome}" style="${colors};--ml-deep:${overColor('#'+ground)}">
   <div class="between ml-head"><b>${ic(icon)}${use}</b>${toggle}</div>
   <div class="ml-job">
    <div class="ml-figure">${outcome?loaderResult(kind,art,title):stage}</div>
    <div class="ml-details"><div role="status"><small>${outcome?ic('CircleCheck')+done:busy}</small>
     <b>${outcome&&id==='tide-ring'?'桌面音箱':title}</b><span>${outcome?receipt:description}</span></div>
     ${btn(outcome?ic('RotateCcw')+'重播过程':'查看结果'+ic('ArrowRight'),'finish','','ml-end')}</div>
   </div>
  </div>`;
 },{
  mount(a){if(a.view.closest('#detail')){a.s.detail=true;a.redraw()}},
  action(a,act){
   if(act==='mode'){a.s.solo=!a.s.solo;a.s.done=false;a.redraw('mode');return}
   if(act==='finish'){
    a.s.done=!a.s.done;a.s.n=a.s.done?0:1;a.redraw('finish');return;
   }
   runStudy(a,!a.s.n);
  },
  play(a){
   if(a.s.done){a.s.done=false;a.s.n=1;a.redraw();return}
   if(a.s.n)a.find('.ml-object').getAnimations({subtree:true}).forEach(anim=>{anim.currentTime=0});
   else runStudy(a,true);
  }
 })
}
