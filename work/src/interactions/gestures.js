add('ux',`
magnet-grid|磁吸点阵|Magnet Grid|以距离控制点的偏移，指针附近的点聚拢，远处保持网格。|移动指针或用手指拖动，点阵会跟随落点聚拢。用回车键可在左右两侧切换。|指针反馈 互动背景|101825 84C3FF DBFF7A
jelly-pad|果冻方块|Jelly Cube|让弹性的方块跟随手指，松开时形变回落到静止状态。|按住方块拖动，再放手。也可以直接点按。|玩具界面 触摸反馈|FFD4DE F988B0 E55993 FDF5FA
hue-orbit|色轮|Hue Orbit|用圆周角度表示色相，中心预览当前颜色。|沿圆环拖动，也可按方向键选择色相。|取色器 创意工具|FAF8F5 FC4763 61C4EB 75D894
merge-drops|融合水滴|Merge Drops|借用轮廓的黏连来表现元素靠近、合并和分离。|拖动滑杆，把两滴水推到一起再分开。|装饰动画 形状实验|E9FAFC 1988C4 47C8DE 123F65
cord|拉绳灯|Pull Cord Lamp|下拉时灯绳跟手伸长，松开达到阈值才切换灯光。|向下拉动灯绳或点一下灯具。|智能家居 开关|152137 F7BC5F FFECC4 35291B
coin|抛硬币|Flip Coin|通过透视翻面区分硬币的正反两侧，最终结果用文字保留。|点按硬币随机投掷，观察翻转与落地。|趣味交互 随机选择|1B432C F1C353 FFEB8F 88601D
ripple-pad|涟漪画板|Ripple Pad|多处点击各自保留波纹，能看出前后两次输入的位置。|在画板上连续点按或拖动，试试交叠的波纹。|手势反馈 互动背景|0F3A47 287884 93EBDE
bloom-toggle|花朵开关|Bloom Toggle|闭合时九片花瓣围成一枚花苞，开启时依次展开，露出花心。茎叶保持原位。|轻点花苞让它盛开，再点花朵合拢。开到一半也可以随时反向。|状态切换 习惯养成|E8E8BE F76B34 F9CA3B 3B4318
swipe-confirm|滑动确认|Swipe to Confirm|在轨道内向右拖动，松手时位移达到画布宽度的一半才确认。中途退回或取消会复位。|从箭头或轨道起拖，向右滑到提示确认后松手。键盘可按回车确认，再次点按复位。|滑动手势 确认操作|E3EEE8 174E3D CDEA76 FFFFFF
pull-refresh|下拉刷新|Pull to Refresh|用图标旋转表示拉动距离，松手后替换列表内容。|往下拖动列表并松开，或点按刷新。|内容列表 手势|E7EBF6 FFFFFF 405FDA 223261
elastic|弹弦|Elastic String|拖动改变曲线的控制点，释放时弦线往复回弹。|拖动横线后松手，也可以直接点按。|互动装置 形变反馈|1E192B D3A5F9 FDE48C
domino|多米诺|Domino Row|从被点到的位置开始依次倒下，时间差形成方向感。|任选一块推倒，再点一下让它们站起来。|级联反馈 顺序动画|F8EBD4 175C46 EE743C
rocker|翘板开关|Rocker Switch|用侧面的投影和受光面呈现物理按键的行程。|按下翘板切换电源，留意指示灯。|硬件模拟 电源|F0EBE2 DED7C8 3B3A34 FF6C30
scrub|波形拖动|Scrub Wave|振幅提示片段分布，已选区间以高亮显示。|在波形上拖动定位，或用方向键逐秒调整。|音频剪辑 时间轴|202025 D2E876 66666F FFFFFF
snap-grid|吸附网格|Snap Grid|移动时保留连续反馈，松手后吸附在最近的网格中心。|把方块拖到任意格子。点按或方向键也能移动。|画布 布局编辑|EBEBFF 9189E3 5544D0 FFFFFF
radial-menu|扇形菜单|Radial Menu|将一组动作等距排在触点周围，选中后收回。|展开菜单，选择一种工具，观察中心图标的变化。|快捷工具 画板|E5EDF1 263C51 FFC454 FFFFFF
breath-orb|呼吸球|Breath Orb|用连续的收缩和扩张表达节奏，暂停时保留进度。|点击开始，跟随文字观察四秒一段的节拍。|计时器 节奏|133D44 A2E7DB 90C4EF F4FDFB
`);
const dragTarget=(body,name)=>btn(body,'push',name,'mg-drag');
function focusGrid(a,x,y){
 a.all('.mg-field i').forEach((el,i)=>{
  const dx=x*13-(i%13+.5),dy=y*7-(Math.floor(i/13)+.5),dist=Math.hypot(dx,dy);
  const ratio=Math.max(0,1-dist/3.8),pull=ratio*(145+95*ratio),turn=30*ratio*ratio;
  el.style.transform='translate('+(dx*pull-dy*turn)+'%,'+(dy*pull+dx*turn)+'%) scale('+(1+ratio*1.4)+')';
  el.classList.toggle('hot',ratio>.47)
 })
}
function pointMagnet(a,e){
 if(!e.isPrimary)return;
 const b=a.find('.mg-field').getBoundingClientRect();
 const unit=v=>Math.max(0,Math.min(1,v));
 focusGrid(a,unit((e.clientX-b.left)/b.width),unit((e.clientY-b.top)/b.height))
}
demo('magnet-grid',()=>controlFrame(btn(fills(91,()=>'<i></i>'),'magnet','移动点阵磁极','mg-field')),{
 mount(a){focusGrid(a,.57,.42)},
 action(a,k,el,e){
  a.step(1-a.s.n);
  if(!e.detail)focusGrid(a,a.s.n?.3:.7,.5)
 },
 on:{
  pointerdown(a,e){
   const el=e.target.closest('.mg-field');
   if(!el||!e.isPrimary||e.button!==0)return;
   el.setPointerCapture(e.pointerId);pointMagnet(a,e)
  },
  pointermove:pointMagnet,
  pointerleave(a,e){if(e.pointerType==='mouse')focusGrid(a,-1,-1)},
  pointercancel(a){focusGrid(a,-1,-1)}
 }
});
function jiggle(a){
 a.root.style.cssText='';
 a.s.bounce?.cancel();
 if(!softMotion.matches)a.s.bounce=a.find('button').animate([{scale:'1'},{scale:'1.28 .66'},{scale:'.86 1.19'},{scale:'1.1 .95'},{scale:'1.06 .94'}],{duration:520})
}
demo('jelly-pad',()=>controlFrame(dragTarget('<i></i><i></i><b></b>','拖动果冻方块'),'拖动后松手'),dragStudy({
 move(a,d){a.root.style.setProperty('--x',Math.min(30,Math.max(-30,d.dx))+'cqw');a.root.style.setProperty('--y',Math.min(14,Math.max(-14,d.dy))+'cqw')},finish:jiggle,press:jiggle
}));
function huePick(a,v){
 const n=(Math.round(v)+360)%360;a.step(n);a.root.style.setProperty('--h',n);liveValue(a,n+'°')
}
function hueStep(a,delta){
 const value=a.root.style.getPropertyValue('--h');
 huePick(a,(value===''?216:Number(value))+delta)
}
demo('hue-orbit',()=>controlFrame(dragTarget('<b></b><i></i><output>216°</output>','选择色相')),dragStudy({
 free:true,move(a,d){huePick(a,Math.atan2(d.y-.5,d.x-.5)*180/Math.PI+90)},press(a){hueStep(a,30)},keys(a,key){hueStep(a,['Left','Down'].includes(key)?-1:1)}
}));
demo('merge-drops',s=>controlFrame(`<div class="mg-drops"><svg width="0" height="0" aria-hidden="true"><filter id="${s.uid}-goo"><feGaussianBlur stdDeviation="5"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"/></filter></svg><div style="filter:url(#${s.uid}-goo)"><i></i><i></i></div></div>${styledRange('distance','水滴间隔',32,0,100,'%')}`),{
 on:{input(a,e){syncRange(e.target);a.root.style.setProperty('--gap',e.target.value*.25+'cqw')}}
});
function lampRoom(){
 // Keep the same view out of the window when the room light changes.
 return sv('100 62.5',`<g fill="currentColor" opacity=".18"><rect x="4" y="8" width="23" height="33" rx="1.2"/>
  <rect x=".5" y="41" width="30" height="1.6" rx=".8"/></g>
 <path fill="#213b66" d="M6 10H25V39H6Z"/><path fill="#ffedb8" d="M16 14a5 5 0 1 0 4.8 5.4A5.5 5.5 0 0 1 16 14Z"/>
 <path d="M6 33l5 -1 3 2 4 -1 7 -6V39H6Z" fill="#2c5285"/><path d="M6 36l9 -3 5 2 5 -2V39H6Z" fill="#13284a"/>
 <g fill="#ebdbaf"><circle cx="9" cy="13" r=".4"/><circle cx="22" cy="23" r=".45"/><circle cx="19" cy="13" r=".45"/><circle cx="10" cy="27" r=".3"/></g>
 <path d="M5 29H26M15 29V40" stroke="#506389" stroke-width="1.1"/>
 <g fill="currentColor" opacity=".5"><path d="M77 48H99V49H77Z"/><path d="M84 48Q86 35 80 20M84 39Q88 30 93 27" stroke="currentColor" stroke-width=".6"/>
  <path d="M83 30Q72 29 72 21Q82 21 83 30M83 36Q76 37 74 31Q79 29 83 36M81 24Q85 15 88 15Q89 21 81 24M87 34Q89 24 97 25Q93 34 87 34"/>
  <path d="M78 38H91L89 48H80Z"/></g>`,'full mg-room')
}
function pullLight(a){a.step(1-a.s.n);a.find('button').setAttribute('aria-pressed',!!a.s.n);a.find('small').textContent=a.s.n?'灯已亮　·　轻拉关闭':'向下拉绳开灯'}
demo('cord',()=>lampRoom()+controlFrame('<button class="mg-drag" data-act="pull" aria-label="拉绳灯" aria-pressed="false"><i></i><b></b></button>','向下拉绳开灯'),dragStudy({
 move(a,d){a.root.style.setProperty('--pull',Math.min(Math.max(d.dy,0),11)+'cqw')},
 finish(a,d,cancel){a.root.style.removeProperty('--pull');if(!cancel&&d.dy>5)pullLight(a)},press:pullLight
}));
demo('coin',s=>controlFrame(btn(s.n?ic('Moon'):ic('Sun'),'flip','投掷硬币'),(s.thrown?'第 '+s.thrown+' 次　·　':'点按投掷　·　')+(s.n?'月亮':'太阳')),{
 action(a){a.s.n=Math.random()<.5?0:1;a.s.thrown=(a.s.thrown||0)+1;a.redraw();
  if(!softMotion.matches)a.find('button').animate([{transform:'rotateY(0)'},{transform:'translateY(-8cqw) rotateY(540deg) scale(1.12)'},{transform:'rotateY(1080deg)'}],{duration:740,easing:'ease-out'})
 }
});
function pondLife(){
 const fish=(x,y,angle,scale,base,fin)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
  <path d="M-13 4C-7 -3 7 -8 11 -2S3 5 -2 3Q-9 2 -13 4Z" fill="#022c38" opacity=".5" transform="translate(.5 2)"/>
  <path d="M-8 1Q-15 6 -18 1Q-17 5 -12 6Q-15 7 -15 10Q-11 9 -8 1M5 1Q5 8 0 7L2 1M4 -3Q5 -8 -1 -7L2 -2" fill="${fin}"/>
  <path d="M-12 5C-8 -2 -2 -4 4 -4Q11 -4 11 0Q10 4 3 3Q-6 1 -12 5" fill="${base}"/>
  <path d="M5 -4 3 -2 4 1 2 2.8 -1 2 -3 0 -2 -3Q1 -4 5 -4M-5 -1Q-4 0 -5 2L-8 3 -8 1Z" fill="${fin}"/>
  <path d="M1 -2Q-2 -2 -6 1M6 -2Q9 -1 9 0" stroke="#fff" stroke-width=".55" opacity=".8"/>
  <circle cx="8" cy="-2.4" r=".57" fill="#402530"/><circle cx="8" cy="1.6" r=".57" fill="#402530"/>
 </g>`;
 const pad=(x,y,s,a)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
  <path d="M9 -2A9.3 8.7 0 1 0 9 2L0 0Z" fill="#072e3c" opacity=".35" transform="translate(0 1.5)"/>
  <path d="M9 -2A9.3 8.7 0 1 0 9 2L0 0Z" fill="#499b79"/>
  <path d="M9 -2A9.3 8.7 0 0 0 -9.5 0Q-4 -4 0 0Z" fill="#89dba4" opacity=".5"/>
  <path d="M-1 0 -6 -4M-1 0 2 -6M-1 0 -6 4M-1 0 3 5" stroke="#a2e6ad" stroke-width=".45"/>
  <circle cx="-3" cy="-4" r=".8" fill="#e8fff6"/>
 </g>`;
 return sv('100 62.5',`<g stroke="#88e3e1" opacity=".28" stroke-width=".36">
  <path d="M-1 38Q10 33 24 37T54 42M48 46Q62 48 69 45T97 43M68 8Q77 4 91 8M0 16Q12 20 19 17"/>
  <ellipse cx="37" cy="15" rx="9" ry="3.5"/><ellipse cx="37" cy="15" rx="6" ry="2.1"/>
  <ellipse cx="61" cy="53" rx="7" ry="2.4"/><circle cx="34" cy="43" r="1"/><circle cx="37" cy="40" r=".48"/>
 </g>${fish(23,39,-38,.9,'#fff4d7','#f47940')}${fish(76,18,142,.76,'#ffd59d','#ef5537')}
 ${pad(5,8,1.15,24)}${pad(17,11,.6,-10)}${pad(94,49,1.1,-150)}${pad(82,57,.65,-35)}`,'full mg-pond')
}
function makeRipple(a,x,y){
 const node=document.createElement('i');node.style.left=x*100+'%';node.style.top=y*100+'%';a.find('button').append(node);
 a.later(()=>node.remove(),softMotion.matches?260:1200)
}
demo('ripple-pad',()=>controlFrame(dragTarget(pondLife()+'<b>轻触水面</b>','在水面上绘制涟漪')),dragStudy({
 free:true,move(a,d){const now=performance.now();if(d.last!=null&&now-d.last<80)return;d.last=now;makeRipple(a,d.x,d.y)},press(a){makeRipple(a,.5,.5)}
}));
demo('bloom-toggle',s=>controlFrame(momentSwitch(s,'花朵开关',
 '<span class="bloom-stem"></span><span class="bloom-rays"></span>'+
 fills(9,i=>`<i style="--i:${i}"></i>`)+'<b></b>')),{
 action(a){a.step(1-a.s.n);a.find('button').setAttribute('aria-checked',!!a.s.n)}
});
function slideCommit(a,done){
 a.root.classList.remove('release-ready');
 a.find('output').style.removeProperty('translate');
 a.step(+done);a.root.style.setProperty('--slide',done?1:0);a.find('b').innerHTML=ic(done?'Check':'ArrowRight');liveValue(a,done?'已确认　·　复位':'向右滑动确认');
 a.find('button').setAttribute('aria-label',done?'复位':'向右滑动或按回车确认')
}
demo('swipe-confirm',()=>controlFrame(dragTarget('<output>向右滑动确认</output><b>'+ic('ArrowRight')+'</b><i aria-hidden="true"></i>','向右滑动或按回车确认')),dragStudy({
 move(a,d){
  if(a.s.n)return;
  const travel=Math.max(0,Math.min(57,d.dx));
  a.root.style.setProperty('--slide',travel/57);
  // Center the hint in the larger free area on either side of the handle.
  a.find('output').style.translate=(travel/2+(travel<28.5?10:-38.5))+'cqw';
  const ready=d.dx>=50;
  if(a.root.classList.contains('release-ready')!==ready){
   a.root.classList.toggle('release-ready',ready);
   a.find('b').innerHTML=ic(ready?'CircleCheck':'ArrowRight')
  }
  liveValue(a,ready?'松手确认':'向右滑动确认')
 },
 finish(a,d,cancel){slideCommit(a,!!a.s.n||(!cancel&&d.dx>=50))},press(a,e){if(!e.detail||a.s.n)slideCommit(a,!a.s.n);else liveValue(a,'按住箭头向右滑')}
}));
function refreshList(a){
 if(a.s.refreshing)return;
 a.s.refreshing=true;
 a.step((a.s.completed||0)+1);
 a.find('button').setAttribute('aria-disabled','true');
  a.root.style.setProperty('--pull',9);liveValue(a,'正在刷新…');
 a.later(()=>{
  a.s.completed=a.s.n;a.s.refreshing=false;
  a.root.style.removeProperty('--pull');a.redraw();
  const newest=a.find('button b');
  newest.classList.add('just-in');a.later(()=>newest.classList.remove('just-in'),1400)
 },500)
}
const refreshEntries=[
 ['CloudSun','周末天气','多云 · 21°'],['Music','今日歌单','8 首新歌'],
 ['Coffee','手冲记录','浅烘 · 15 g'],['BookOpen','阅读笔记','3 条摘录']
];
demo('pull-refresh',s=>controlFrame(dragTarget(`<span><i aria-hidden="true">${ic('RefreshCw')}</i><output>${s.completed?'已更新 '+s.completed+' 次':'下拉刷新'}</output></span>${fills(2,i=>{
 const [icon,name,desc]=refreshEntries[(i+refreshEntries.length-(s.completed||0)%refreshEntries.length)%refreshEntries.length];
 return `<b>${ic(icon)}${name}<small>${desc}</small></b>`;
})}`,'下拉或点击刷新列表')),dragStudy({
 move(a,d){a.root.style.setProperty('--pull',Math.min(14,Math.max(0,d.dy)));liveValue(a,d.dy>=8?'松开刷新':'下拉刷新')},
 finish(a,d,cancel){if(!cancel&&d.dy>=8)refreshList(a);else{a.root.style.removeProperty('--pull');liveValue(a,a.s.completed?'已更新 '+a.s.completed+' 次':'下拉刷新')}},press:refreshList
}));
function stringBoard(){
 const posts=[4,96].map(x=>`<g transform="translate(${x} 25)">
  <rect x="-2.7" y="-11" width="5.4" height="22" rx="2.7" fill="#483e5c"/>
  <circle r="2.3" fill="#eccee8"/><circle r=".95" fill="#563c78"/>
 </g>`).join('');
 const marks=fills(17,i=>`<path d="M${10+5*i} 4v${i%4?1:2.4}M${10+5*i} 46v-${i%4?1:2.4}"/>`);
 return sv('100 50',`<g stroke-linecap="round">
 <g stroke="#675983" stroke-width=".5">${marks}<path d="M4 25H96" stroke-dasharray="1 2"/></g>
 <path d="M47 15 50 12 53 15M47 35 50 38 53 35" stroke="#bc9edc" stroke-width=".9" stroke-linejoin="round"/>
 <path class="mg-string" d="M4 25 Q50 25 96 25" stroke="currentColor" stroke-width="1"/>
 <circle cx="50" cy="25" r="3" fill="#fde48c" stroke="#ffeebe" stroke-width=".45"/>
 ${posts}</g>`)
}
function bend(a,x,y){a.find('.mg-string').setAttribute('d','M4 25 Q'+x+' '+y+' 96 25');a.find('circle').setAttribute('cy',12.5+y/2);a.find('circle').setAttribute('cx',25+x/2)}
function pluck(a,d,cancel){
 a.cancel();const offset=(d?.y??.9)*100-50;
 if(cancel||softMotion.matches){bend(a,50,25);return}
 let step=0;
 function frame(){bend(a,50,25+offset*Math.cos(step*.55)*Math.exp(-step*.12));if(++step<42)a.later(frame,16);else bend(a,50,25)}
 frame()
}
demo('elastic',()=>controlFrame(dragTarget(stringBoard(),'拨动弦线')),dragStudy({
 move(a,d){a.cancel();bend(a,d.x*100,d.y*100-25)},finish:pluck,press:a=>pluck(a)
}));
demo('domino',()=>controlFrame('<div class="mg-row">'+fills(8,i=>btn('<i></i>',String(i),'推倒第 '+(i+1)+' 块'))+'</div>','<span aria-live="polite"></span>'),{
 action(a,k){a.step(1-a.s.n);a.all('button').forEach((b,i)=>{b.classList.toggle('fallen',a.s.n&&i>=+k);b.setAttribute('aria-label',a.s.n?'复原多米诺':'推倒第 '+(i+1)+' 块');b.style.setProperty('--wait',a.s.n?Math.max(i-k,0)*75+'ms':'0ms')});a.find('small span').textContent=a.s.n?'点按复原':''}
});
demo('rocker',s=>controlFrame(momentSwitch(s,'电源','<i></i><b>I</b><b>O</b>')),{
 action(a){a.step(1-a.s.n);a.find('button').setAttribute('aria-checked',!!a.s.n)}
});
demo('scrub',()=>controlFrame(`<div class="mg-wave">${fills(53,i=>`<i class="${i<21?'lit':''}" style="height:${15+80*Math.abs(Math.sin(i*.29)*Math.cos(i*2.2))}%"></i>`)}${controlRange('定位波形时间',24,60)}</div>`,'<output>00:24</output>　/　01:00'),{
 on:{input(a,e){const v=+e.target.value;liveValue(a,v===60?'01:00':'00:'+padNumber(v));a.find('.mg-wave').style.setProperty('--played',v/60*100+'%');e.target.setAttribute('aria-valuetext',v+' 秒');a.all('i').forEach((el,i)=>el.classList.toggle('lit',i<Math.round(53*v/60)))}}
});
function putTile(a,x,y,commit=true){
 const pos=[Math.max(0,Math.min(4,x)),Math.max(0,Math.min(2,y))];
 if(commit)a.s.pos=pos;
 const cell=Math.round(pos[1])*5+Math.round(pos[0]);
 a.all('i').forEach((slot,i)=>slot.classList.toggle('landing',i===cell));
 a.root.style.setProperty('--x',pos[0]);a.root.style.setProperty('--y',pos[1]);liveValue(a,'第 '+(Math.round(pos[1])+1)+' 行　·　第 '+(Math.round(pos[0])+1)+' 列')
}
demo('snap-grid',()=>controlFrame(dragTarget(fills(15,i=>i===7?'<i class="landing"></i>':'<i></i>')+'<b>'+ic('Move')+'</b>','移动方块'),'<output>第 2 行　·　第 3 列</output>'),dragStudy({
 free:true,move(a,d){putTile(a,d.x*5-.5,d.y*3-.5,false)},
 finish(a,d,cancel){
  if(cancel)putTile(a,...(a.s.pos??[2,1]));
  else putTile(a,Math.floor(d.x*5),Math.floor(d.y*3))
 },
 press(a){const [x,y]=a.s.pos??[2,1];putTile(a,(x+1)%5,x===4?(y+1)%3:y)},
 keys(a,k){const [x,y]=a.s.pos??[2,1];putTile(a,x+(k==='Left'?-1:k==='Right'?1:0),y+(k==='Up'?-1:k==='Down'?1:0))}
}));
const radialItems=[['Pencil','画笔'],['Type','文字'],['Image','图片'],['Eraser','橡皮擦'],['Pipette','取色器']];
function sketchTools(tool){
 const blue='<path d="M-4 40Q13 8 22 13T17 33Q10 39 14 31T38 20" stroke="#578db5" stroke-width="3.8"/>';
 const yellow='<g transform="translate(82 40) rotate(18)"><rect x="-10" y="-8" width="20" height="16" rx="1.5" fill="#f9c064"/><circle cx="-4" cy="-3" r="2.2" fill="#fff1cf"/><path d="M-10 6 -4 1 -1 3 4 -3 10 2V8H-10Z" fill="#dd723f"/></g>';
 const previews=[
  '<path d="M2 52q10 -18 18 -8T36 38" stroke="#ec7343" stroke-width="2.2"/>',
  '<text x="7" y="56" font-family="Georgia,serif" font-size="14" font-style="italic" fill="#305f78">Aa</text>',
  '<g transform="translate(-55 6) rotate(-13 82 40)">'+yellow+'</g>',
  '<path d="M14 25l6 -8m3 6 4 -5" stroke="#edf3f6" stroke-width="6"/>',
  '<g fill="#578db5" stroke="#fff" stroke-width="1"><circle cx="12" cy="49" r="4"/><circle cx="22" cy="49" r="4" fill="#dd723f"/><circle cx="32" cy="49" r="4" fill="#f9c064"/></g>'
 ];
 return sv('100 62.5',`<g stroke-linecap="round" stroke-linejoin="round"><g opacity=".38">${blue}
 <path d="M68 12L98 4 103 21 73 29Z" stroke="#78ae98" stroke-width="1.2" stroke-dasharray="2 2" />
 ${yellow}</g>${previews[tool]||''}</g>`,'full mg-paper')
}
demo('radial-menu',s=>sketchTools(s.choice)+controlFrame(`<div class="mg-fan"><button data-act="open" aria-label="${s.n?'收起':'展开'}工具" aria-expanded="${!!s.n}">${ic(s.n?'X':radialItems[s.choice]?.[0]||'Plus')}</button>${s.n?radialItems.map(([icon,t],i)=>`<button style="--i:${i}" data-act="${i}" aria-label="${t}">${ic(icon)}</button>`).join(''):''}</div>`,s.n?'选择工具':radialItems[s.choice]?.[1]||'展开工具'),{
 action(a,k){if(k!=='open')a.s.choice=+k;a.s.n=1-a.s.n;a.redraw('open')},
 on:{keydown(a,e){
  if(!a.s.n)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();a.s.n=0;a.redraw('open');return}
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  const buttons=a.all('.mg-fan button:not(:first-child)'),index=buttons.indexOf(e.target);
  buttons[(index<0?2:index+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length].focus({preventScroll:true})
 }}
});
demo('breath-orb',()=>controlFrame(btn('<i></i><output>开始</output>','breath','播放呼吸节奏'),'4 秒展开　·　4 秒收拢'),{
 action(a,k,el){
  const s=a.s,now=performance.now();
  a.cancel();
  s.elapsed=s.running?s.elapsed+now-s.started:s.elapsed??0;
  s.started=now;s.running=!s.running;
  el.setAttribute('aria-label',s.running?'暂停呼吸节奏':'继续呼吸节奏');
  a.find('small').textContent=s.running?'点按暂停':'已暂停　·　点按继续';
  const orb=a.find('i');
  orb.style.animationPlayState=s.running?'running':'paused';
  const anim=orb.getAnimations().find(x=>x.animationName==='mg-breathe');
  if(anim)anim.currentTime=s.elapsed%8000;
  function beat(){
   const elapsed=s.elapsed+(s.running?performance.now()-s.started:0);
   a.step(Math.floor(elapsed/1000));
   const n=s.n%8;
   liveValue(a,(n<4?'展开 ':'收拢 ')+(4-n%4));
   if(s.running)a.later(beat,Math.ceil(1000-elapsed%1000))
  }
  beat()
 }
});
