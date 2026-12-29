// Each loader is built out of small CSS shapes. No timers or network jobs run on page load.
const loaderStudies=`
fold-sheet|纸张折叠|Paper Fold|用三角折角和明暗交替表现纸面翻折。|DCE7F9 214798 789DEA FFFFFF|4
signal-return|信号回转|Signal Return|三道弧线从外到内依次变亮，底点与半径保持不动。|C6E2FF 0F438B 247CFC|3
tide-ring|潮环|Tide Ring|四道浅浮雕波纹从音箱边缘依次向外扩散，越远越轻。|F6E5D2 663F28 F28A3A|4
stack-blocks|叠块|Stack Blocks|三个等距的平面依次抬升，落下后重新对齐。|FCEADE BF4B25 FF8256|3
floating-type|浮字|Floating Text|把延迟分配到每个字母，让阅读方向与波动方向一致。|F8DCED 752455 E04199|7
dot-field|点阵波|Dot Field|以横纵坐标之和决定起始时间，让光点沿对角线移动。|0C241B CDFB87 579D5D|25
sand-turn|翻转沙漏|Sand Turn|上半部分逐渐变空，翻转后的下半部分接续相同节奏。|F5EFE0 6C4F2F D8842C|2
clock-hands|时针|Clock Hands|长短两针使用不同周期，让等待时间具有可辨认的节拍。|F4F4EC 282923 DE522C|2
square-lap|绕方|Square Track|沿正方形的四条直边匀速移动，让转角成为节拍。|223347 E3F0FF FFA554|1
pendulum|摆锤|Pendulum|首尾小球分别摆出，中间小球保持位置，产生动量传递的错觉。|F0E4CD 443321 C86B35|5
nested-squares|回字|Nested Squares|多层方框依次旋转四分之一圈，留白随之改变。|182925 C2EDCC 80BCA2|4
pixel-snake|方阵蛇|Pixel Snake|边缘像素按顺序闪动，尾部通过透明度逐级减弱。|15161D 8FF4EF 6F83DA|9
flip-tile|翻块|Flip Tile|方片沿两条不同的轴交替翻转，侧面短暂收成一条线。|E9EAB3 263C2A 709154|1
`;

// The gallery and detail share the loop. Only the standalone Skill example adds the job and its result.
const loaderUsage={
 'fold-sheet':['文档导出','FileText','纸上风景','12 页 · 8.4 MB','正在生成 PDF','已导出 PDF','12 页 · 适合双面打印',0,'paper','轻点纸张开始折叠。折到一半时再点一下，看看阴影落在哪一面。'],
 'signal-return':['无线连接','Wifi','Studio Wi-Fi','加密网络 · 信号强','正在连接','连接成功','5 GHz · 信号强','Wifi','device','轻点图标播放，再点一下暂停。看看哪道弧线最先亮起。'],
 'tide-ring':['附近设备','Radio','寻找音箱','搜索附近的蓝牙设备','正在扫描','找到 1 台音箱','晨间电台 · 可连接',10,'device','轻点音箱，跟着一道波纹看到它消失，再点一下暂停。'],
 'stack-blocks':['图层合并','Layers','拱门与光','照片、色彩与文字','正在合并图层','图层已合并','2400 × 1600 · 1 张',2,'paper','轻点图层，留意最上层落下时，下面两层是否已经对齐。'],
 'floating-type':['画册加载','BookOpen','繁花时节','摄影计划 · 第 3 辑','正在载入画册','画册已就绪','花园散记 · 24 张',5,'paper','轻点字母，看看波峰如何从左向右移动。再点一次，观察相邻字母的高度差。'],
 'dot-field':['照片处理','Aperture','银盐底片','胶片颗粒 · 35 mm','正在显影','显影完成','街角夜色 · 03',14,'photo','轻点点阵，跟着最亮的光点看一遍，再点一下让波纹停住。'],
 'sand-turn':['排队取号','Ticket','周末工坊','手作教室 · 下午场','正在分配号码','取号成功','A018 · 14:30 入场','TicketCheck','ticket','轻点沙漏，观察最后一粒沙落下后，沙漏什么时候开始翻转。'],
 'clock-hands':['日程同步','CalendarDays','本周日程','工作室 · 6 月第三周','正在同步','同步完成','周三 · 10:30','CalendarCheck','schedule','轻点表盘。等长针转完一圈再点一下，看看短针走了多远。'],
 'square-lap':['路线规划','Navigation','沿海步道','松林入口 → 灯塔','正在规划路线','路线已生成','步行 · 42 分钟','MapPin','route','轻点方块，跟着它转过四个角，比较每条边用时是否相同。'],
 'pendulum':['预约确认','Clock','展览预约','光的形状 · 2 人','正在核对名额','预约已确认','06.21 · 15:00',6,'ticket','轻点摆锤。盯住中间的球，观察两端的小球如何交替摆出。'],
 'nested-squares':['图片排版','Grid2X2','色彩采集','四张照片 · 正方形','正在拼合','拼图已完成','四宫格 · 1600 × 1600',15,'grid','轻点方框，先看最外层，再看转动如何一层层传到里面。'],
 'pixel-snake':['复古相机','Camera','像素冲印','复古色彩 · 方形','正在渲染','渲染完成','青绿山丘 · 320 × 320',3,'pixel','轻点方阵，沿着最亮的一格追踪一圈，再点一下看看尾部的明暗变化。'],
 'flip-tile':['每日一签','Sparkles','今日灵感','自然色卡 · 春季','正在抽取','已抽到色卡','新芽 · 春季 08',3,'swatch','轻点方片，等它收成一条线时暂停。再点一下，看下一次沿哪个方向翻转。']
};
function loaderResult(kind,art,title){
 if(kind==='grid')return '<span class="ml-grid">'+[5,15,13,1].map(i=>artwork(i)).join('')+'</span>';
 if(kind==='schedule')return '<span class="ml-schedule"><b>18</b><span>设计评审</span><small>10:30 – 11:30</small></span>';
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
  mount(a){if(a.view.closest('#mount')){a.s.detail=true;a.redraw()}},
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
