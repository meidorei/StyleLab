add('ux',`
magnet-grid|磁吸点阵|Magnet Grid|以距离控制点的偏移，指针附近的点聚拢，远处保持网格。|移动指针或用手指拖动，点阵会跟随落点聚拢。用回车键可在左右两侧切换。|指针反馈 互动背景|101825 84C3FF DBFF7A
jelly-pad|果冻方块|Jelly Cube|让弹性的方块跟随手指，松开时形变回落到静止状态。|按住方块拖动，再放手。也可以直接点按。|玩具界面 触摸反馈|FFD4DE F988B0 E55993 FDF5FA
hue-orbit|色轮|Hue Orbit|用圆周角度表示色相，中心预览当前颜色。|沿圆环拖动，也可按方向键选择色相。|取色器 创意工具|FAF8F5 FC4763 61C4EB 75D894
merge-drops|融合水滴|Merge Drops|借用轮廓的黏连来表现元素靠近、合并和分离。|拖动滑杆，把两滴水推到一起再分开。|装饰动画 形状实验|E9FAFC 1988C4 47C8DE 123F65
cord|拉绳灯|Pull Cord Lamp|下拉时灯绳跟手伸长，松开达到阈值才切换灯光。|向下拉动灯绳或点一下灯具。|智能家居 开关|152137 F7BC5F FFECC4 35291B
coin|抛硬币|Flip Coin|通过透视翻面区分硬币的正反两侧，最终结果用文字保留。|点按硬币随机投掷，观察翻转与落地。|趣味交互 随机选择|1B432C F1C353 FFEB8F 88601D
ripple-pad|涟漪画板|Ripple Pad|多处点击各自保留波纹，能看出前后两次输入的位置。|在画板上连续点按或拖动，试试交叠的波纹。|手势反馈 互动背景|0F3A47 287884 93EBDE
bloom-toggle|花朵开关|Bloom Toggle|通过花瓣的展开面积区分状态，文字同步说明开关结果。|点按花心，收起或展开花瓣。|状态切换 习惯养成|E8E8BE F76B34 F9CA3B 3B4318
swipe-confirm|滑动确认|Swipe to Confirm|拖动手柄越过终点后才执行，途中松手会退回原位。|把箭头滑到最右端，键盘可按回车确认。再次点按复位。|滑动手势 确认操作|E3EEE8 174E3D CDEA76 FFFFFF
pull-refresh|下拉刷新|Pull to Refresh|用图标旋转表示拉动距离，松手后替换列表内容。|往下拖动列表并松开，或点按刷新。|内容列表 手势|E7EBF6 FFFFFF 405FDA 223261
elastic|弹弦|Elastic String|拖动改变曲线的控制点，释放时弦线往复回弹。|拖动横线后松手，也可以直接点按。|互动装置 形变反馈|1E192B D3A5F9 FDE48C
domino|多米诺|Domino Row|从被点到的位置开始依次倒下，时间差形成方向感。|任选一块推倒，再点一下让它们站起来。|级联反馈 顺序动画|F8EBD4 175C46 EE743C
rocker|翘板开关|Rocker Switch|用侧面的投影和受光面呈现物理按键的行程。|按下翘板切换电源，留意指示灯。|硬件模拟 电源|F0EBE2 DED7C8 3B3A34 FF6C30
scrub|波形拖动|Scrub Wave|振幅提示片段分布，已选区间以高亮显示。|在波形上拖动定位，或用方向键逐秒调整。|音频剪辑 时间轴|202025 D2E876 66666F FFFFFF
snap-grid|吸附网格|Snap Grid|移动时保留连续反馈，松手后吸附在最近的网格中心。|把方块拖到任意格子。点按或方向键也能移动。|画布 布局编辑|EBEBFF 9189E3 5544D0 FFFFFF
radial-menu|扇形菜单|Radial Menu|将一组动作等距排在触点周围，选中后收回。|展开菜单，选择一种工具，观察中心图标的变化。|快捷工具 画板|E5EDF1 263C51 FFC454 FFFFFF
step-track|步骤条|Step Track|把已完成和正在进行的步骤分开标注，方便返回上一环节。|给旅行卡片选照片和规格，再点预览。回到上一步修改，完成后可重新开始。|引导 订单流程|F2EAD9 5F432A C45329 FFFFFF
breath-orb|呼吸球|Breath Orb|用连续的收缩和扩张表达节奏，暂停时保留进度。|点击开始，跟随文字观察四秒一段的节拍。|计时器 节奏|133D44 A2E7DB 90C4EF F4FDFB
`);
// A pointer gesture owns its capture only until release. A following synthetic click
// is ignored, while keyboard activation remains available on every drag target.
function dragStudy({move,finish,press,keys,free=false}){
 function track(a,e){
  const d=a.s.drag;
  if(!d||e.pointerId!==d.id)return;
  const dx=e.clientX-d.left,dy=e.clientY-d.top;
  d.x=Math.max(0,Math.min(1,(e.clientX-d.rect.left)/d.rect.width));
  d.y=Math.max(0,Math.min(1,(e.clientY-d.rect.top)/d.rect.height));
  d.dx=100*dx/d.unit;d.dy=100*dy/d.unit;
  if(Math.hypot(dx,dy)>4)d.moved=true;
  if(d.moved||free)move?.(a,d)
 }
 function release(a,e,cancel=false){
  const d=a.s.drag;if(!d||d.id!==e.pointerId)return;
  if(!cancel)track(a,e);
  delete a.s.drag;a.s.swallow=d.moved||free;
  a.root.classList.remove('dragging');
  if(cancel||d.moved||free)finish?.(a,d,cancel)
 }
 return {
  action(a,k,el,e){if(e.detail&&a.s.swallow){a.s.swallow=false;return}press?.(a,e)},
  on:{
   pointerdown(a,e){
    const el=e.target.closest('.mg-drag');
    if(!el||!e.isPrimary||e.button!==0)return;
    a.s.swallow=false;
    a.s.drag={id:e.pointerId,left:e.clientX,top:e.clientY,rect:el.getBoundingClientRect(),unit:a.root.clientWidth};
    el.setPointerCapture(e.pointerId);a.root.classList.add('dragging');track(a,e)
   },
   pointermove:track,pointerup:(a,e)=>release(a,e),pointercancel:(a,e)=>release(a,e,true),
   lostpointercapture:(a,e)=>release(a,e,true),
   keydown(a,e){if(keys&&e.key.startsWith('Arrow')){e.stopPropagation();e.preventDefault();keys(a,e.key.slice(5))}}
  }
 }
}
const dragTarget=(body,name)=>btn(body,'push',name,'mg-drag');
function focusGrid(a,x,y){
 a.all('.mg-field i').forEach((el,i)=>{
  const dx=x*13-(i%13+.5),dy=y*7-(Math.floor(i/13)+.5),dist=Math.hypot(dx,dy);
  const ratio=Math.max(0,1-dist/3.8);
  el.style.transform='translate('+dx*ratio*145+'%,'+dy*ratio*145+'%) scale('+(1+ratio*1.4)+')';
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
 if(!softMotion.matches)a.find('button').animate([{scale:'1'},{scale:'1.28 .66'},{scale:'.86 1.19'},{scale:'1.1 .95'},{scale:'1'}],{duration:520})
}
demo('jelly-pad',()=>controlFrame(dragTarget('<i></i><i></i><b></b>','拖动果冻方块'),'拖一拖　·　松手回弹'),dragStudy({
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
function pullLight(a){a.step(1-a.s.n);a.find('button').setAttribute('aria-pressed',!!a.s.n);a.find('small').textContent=a.s.n?'灯已亮　·　轻拉关闭':'向下拉绳开灯'}
demo('cord',()=>controlFrame('<button class="mg-drag" data-act="pull" aria-label="拉绳灯" aria-pressed="false"><i></i><b></b></button>','向下拉绳开灯'),dragStudy({
 move(a,d){a.root.style.setProperty('--pull',Math.min(Math.max(d.dy,0),11)+'cqw')},
 finish(a,d,cancel){a.root.style.removeProperty('--pull');if(!cancel&&d.dy>5)pullLight(a)},press:pullLight
}));
demo('coin',s=>controlFrame(btn(s.n?ic('Moon'):ic('Sun'),'flip','投掷硬币'),(s.thrown?'第 '+s.thrown+' 次　·　':'点按投掷　·　')+(s.n?'月亮':'太阳')),{
 action(a){a.s.n=Math.random()<.5?0:1;a.s.thrown=(a.s.thrown||0)+1;a.redraw();
  if(!softMotion.matches)a.find('button').animate([{transform:'rotateY(0)'},{transform:'translateY(-8cqw) rotateY(540deg) scale(1.12)'},{transform:'rotateY(1080deg)'}],{duration:740,easing:'ease-out'})
 }
});
function makeRipple(a,x,y){
 const node=document.createElement('i');node.style.left=x*100+'%';node.style.top=y*100+'%';a.find('button').append(node);
 a.later(()=>node.remove(),softMotion.matches?260:1200)
}
demo('ripple-pad',()=>controlFrame(dragTarget('<b>轻触水面</b>','在水面上绘制涟漪')),dragStudy({
 free:true,move(a,d){if(d.last&&performance.now()-d.last<80)return;d.last=performance.now();makeRipple(a,d.x,d.y)},press(a){makeRipple(a,.5,.5)}
}));
demo('bloom-toggle',s=>controlFrame(momentSwitch(s,'花朵开关',fills(9,i=>`<i style="--i:${i}"></i>`)+'<b></b>'),s.n?'点按收起':'点按开花'),{
 action(a){a.step(1-a.s.n);a.find('button').setAttribute('aria-checked',!!a.s.n);a.find('small').textContent=a.s.n?'点按收起':'点按开花'}
});
function slideCommit(a,done){
 a.step(+done);a.root.style.setProperty('--slide',done?1:0);a.find('b').innerHTML=ic(done?'Check':'ArrowRight');liveValue(a,done?'已确认　·　复位':'向右滑动确认');
 a.find('button').setAttribute('aria-label',done?'复位':'向右滑动或按回车确认')
}
demo('swipe-confirm',()=>controlFrame(dragTarget('<output>向右滑动确认</output><b>'+ic('ArrowRight')+'</b>','向右滑动或按回车确认')),dragStudy({
 move(a,d){if(!a.s.n)a.root.style.setProperty('--slide',Math.max(0,Math.min(1,d.dx/57)))},
 finish(a,d,cancel){slideCommit(a,!!a.s.n||(!cancel&&d.dx>=50))},press(a,e){if(!e.detail||a.s.n)slideCommit(a,!a.s.n);else liveValue(a,'按住箭头向右滑')}
}));
function refreshList(a){
 a.cancel();a.step(a.s.n+1);a.root.style.setProperty('--pull','9cqw');liveValue(a,'正在刷新…');
 a.later(()=>{a.root.style.removeProperty('--pull');a.redraw()},500)
}
const refreshEntries=[
 ['CloudSun','周末天气','多云 · 21°'],['Music','今日歌单','8 首新歌'],
 ['Coffee','手冲记录','浅烘 · 15 g'],['BookOpen','阅读笔记','3 条摘录']
];
demo('pull-refresh',s=>controlFrame(dragTarget(`<span>${ic('RefreshCw')} <output>${s.n?'已更新 '+s.n+' 次':'下拉刷新'}</output></span>${fills(2,i=>{
 const [icon,name,desc]=refreshEntries[(s.n+i)%refreshEntries.length];
 return `<b>${ic(icon)}${name}<small>${desc}</small></b>`;
})}`,'下拉或点击刷新列表')),dragStudy({
 move(a,d){a.root.style.setProperty('--pull',Math.min(14,Math.max(0,d.dy))+'cqw');liveValue(a,d.dy>=8?'松开刷新':'下拉刷新')},
 finish(a,d,cancel){if(!cancel&&d.dy>=8)refreshList(a);else{a.root.style.removeProperty('--pull');liveValue(a,a.s.n?'已更新 '+a.s.n+' 次':'下拉刷新')}},press:refreshList
}));
function bend(a,x,y){a.find('path').setAttribute('d','M4 25 Q'+x+' '+y+' 96 25');a.find('circle').setAttribute('cy',12.5+y/2);a.find('circle').setAttribute('cx',25+x/2)}
function pluck(a,d,cancel){
 a.cancel();const offset=(d?.y??.9)*100-50;
 if(cancel||softMotion.matches){bend(a,50,25);return}
 let step=0;
 function frame(){bend(a,50,25+offset*Math.cos(step*.55)*Math.exp(-step*.12));if(++step<42)a.later(frame,16);else bend(a,50,25)}
 frame()
}
demo('elastic',()=>controlFrame(dragTarget(sv('100 50','<path d="M4 25 Q50 25 96 25" stroke="currentColor" stroke-width="1"/><circle cx="50" cy="25" r="3" fill="#fde48c"/>'),'拨动弦线')),dragStudy({
 move(a,d){a.cancel();bend(a,d.x*100,d.y*100-25)},finish:pluck,press:a=>pluck(a)
}));
demo('domino',()=>controlFrame('<div class="mg-row">'+fills(8,i=>btn('<i></i>',String(i),'推倒第 '+(i+1)+' 块'))+'</div>','点一块试试'),{
 action(a,k){a.step(1-a.s.n);a.all('button').forEach((b,i)=>{b.classList.toggle('fallen',a.s.n&&i>=+k);b.setAttribute('aria-label',a.s.n?'复原多米诺':'推倒第 '+(i+1)+' 块');b.style.setProperty('--wait',a.s.n?Math.max(i-k,0)*75+'ms':'0ms')});a.find('small').textContent=a.s.n?'点按复原':'点一块试试'}
});
demo('rocker',s=>controlFrame(momentSwitch(s,'电源','<i></i><b>I</b><b>O</b>')),{
 action(a){a.step(1-a.s.n);a.find('button').setAttribute('aria-checked',!!a.s.n)}
});
demo('scrub',()=>controlFrame(`<div class="mg-wave">${fills(53,i=>`<i class="${i<21?'lit':''}" style="height:${15+80*Math.abs(Math.sin(i*.29)*Math.cos(i*2.2))}%"></i>`)}${controlRange('定位波形时间',24,60)}</div>`,'<output>00:24</output>　/　01:00'),{
 on:{input(a,e){const v=+e.target.value;liveValue(a,v===60?'01:00':'00:'+padNumber(v));a.find('.mg-wave').style.setProperty('--played',v/60*100+'%');e.target.setAttribute('aria-valuetext',v+' 秒');a.all('i').forEach((el,i)=>el.classList.toggle('lit',i<Math.round(53*v/60)))}}
});
function putTile(a,x,y){
 const pos=a.s.pos=[Math.max(0,Math.min(4,x)),Math.max(0,Math.min(2,y))];
 a.root.style.setProperty('--x',pos[0]);a.root.style.setProperty('--y',pos[1]);liveValue(a,'第 '+(Math.round(pos[1])+1)+' 行　·　第 '+(Math.round(pos[0])+1)+' 列')
}
demo('snap-grid',()=>controlFrame(dragTarget(fills(15,()=>'<i></i>')+'<b>'+ic('Move')+'</b>','移动方块'),'<output>第 2 行　·　第 3 列</output>'),dragStudy({
 free:true,move(a,d){putTile(a,d.x*5-.5,d.y*3-.5)},finish(a,d){putTile(a,Math.floor(d.x*5),Math.floor(d.y*3))},
 press(a){const [x,y]=a.s.pos??[2,1];putTile(a,(x+1)%5,x===4?(y+1)%3:y)},
 keys(a,k){const [x,y]=a.s.pos??[2,1];putTile(a,x+(k==='Left'?-1:k==='Right'?1:0),y+(k==='Up'?-1:k==='Down'?1:0))}
}));
const radialItems=[['Pencil','画笔'],['Type','文字'],['Image','图片'],['Eraser','橡皮擦'],['Pipette','取色器']];
demo('radial-menu',s=>controlFrame(`<div class="mg-fan"><button data-act="open" aria-label="${s.n?'收起':'展开'}工具" aria-expanded="${!!s.n}">${ic(s.n?'X':radialItems[s.choice]?.[0]||'Plus')}</button>${s.n?radialItems.map(([icon,t],i)=>`<button style="--i:${i}" data-act="${i}" aria-label="${t}">${ic(icon)}</button>`).join(''):''}</div>`,s.n?'选择工具':radialItems[s.choice]?.[1]||'展开工具'),{
 action(a,k){if(k!=='open')a.s.choice=+k;a.s.n=1-a.s.n;a.redraw('open')}
});
const printChoices=[['日照雪峰',0],['海边白帆',1],['春日田野',3]];
demo('step-track',s=>{
 const size=s.size??0,style=s.style??1,paper=['明信片','方形卡纸'];
 const [name,art]=printChoices[style];
 const text=[name,paper[size],'预览 · '+name,'卡片已排好'][s.n];
 const options=s.n===0?printChoices.map(([n])=>n):paper;
 const controls=s.n<2?options.map((n,i)=>btn(n,'option-'+i,'','',i===(s.n?size:style))).join(''):
  `<span>${s.n===3?ic('CircleCheck'):''}${s.n===3?name+' · ':''}${paper[size]} · ${size?'10 × 10':'15 × 10'} cm</span>`;
 return controlFrame(`<div class="mg-track">${['选款','规格','预览','完成'].map((t,i)=>`<button data-act="pick-${i}" class="${i<=s.n?'lit':''}" ${i===s.n?'aria-current="step"':''}><i>${i<s.n?ic('Check'):i+1}</i>${t}</button>`).join('')}</div>
 <div class="mg-print">${artwork(art,size?'square':'')}<div><b>${text}</b><div>${controls}</div></div></div>
 ${btn(s.n===3?'重新开始':s.n===2?'完成排版':'下一步')}`);
},{count:4,action(a,k){
 if(k.startsWith('option-')){a.s[a.s.n?'size':'style']=+k.slice(7);a.redraw();return}
 if(k==='next'&&a.s.n===3){delete a.s.size;delete a.s.style}
 return false;
}});
demo('breath-orb',()=>controlFrame(btn('<i></i><output>开始</output>','breath','播放呼吸节奏'),'4 秒展开　·　4 秒收拢'),{
 action(a,k,el){
  const s=a.s;a.cancel();s.running=!s.running;
  el.setAttribute('aria-label',s.running?'暂停呼吸节奏':'继续呼吸节奏');
  a.find('small').textContent=s.running?'点按暂停':'已暂停　·　点按继续';
  a.find('i').style.animationPlayState=s.running?'running':'paused';
  function beat(){const n=s.n%8;liveValue(a,(n<4?'展开 ':'收拢 ')+(4-n%4));a.later(()=>{a.step(s.n+1);beat()},1000)}
  if(s.running)beat()
 }
});
