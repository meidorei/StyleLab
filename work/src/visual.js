/* Visual styles */
const waveMark=sv('36 26','<path d="M3 6v14M9 3v20M15 7v12M21 9v8M27 5v16M33 11v4" stroke="currentColor" stroke-width="3.8" stroke-linecap="round"/>','wave-mark');
const nfc=sv('24 24','<path d="M4 9a6 6 0 0 1 0 6M8 6q4 6 0 12m4-14q5 8 0 16m4-19q7 11 0 22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>','contact');
const chip=sv('44 33','<g fill="none" stroke="#766D9566" stroke-width="1"><path d="M0 10h14l2 3v7l-2 3H0M12 0v6l5 4h10l5-4V0M32 33v-6l-5-4H17l-5 4v6M44 10H30l-2 3v7l2 3h14M0 16.5h15M29 16.5h15"/></g>','chip');
demo('glass',()=>btn(`<span class="bank-side front"><span class="between bank-word"><span>Aurora</span>${nfc}</span>${chip}<span class="bank-no">•••• &nbsp;•••• &nbsp;•••• &nbsp;<span>4829</span></span><span class="bank-bottom">ALEX MORGAN<span class="twins"></span></span></span><span class="bank-side back"><span class="bank-stripe"></span>
 <span class="bank-sign"><i>Alex Morgan</i>${ic('Feather')}</span>
 <span class="bank-footer"><strong>Aurora</strong><small>VIRTUAL　/　4829</small></span></span>`,'next','翻转卡片','bank-card'),{stable:true,controls:'<label class="glass-control">模糊程度<input aria-label="模糊程度" data-adjust="blur" type="range" min="0" max="8" step=".25" value="3"><output>3%</output></label>'});
demo('minimal',s=>`<div class="sonic-menu between"><b>${waveMark}Sono</b><span>0${s.n+1} &nbsp; / &nbsp; 03</span></div><div class="headset" style="--tint:${['none','brightness(.45) contrast(1.25)','sepia(.5) hue-rotate(175deg) saturate(.65) brightness(.95)'][s.n]}"></div><div class="sonic-type">${s.detail?`<strong class="fade-on">Air 01.</strong><p>${['Silver','Graphite','Mist blue'][s.n]}</p><div class="swabs">${['#d5d0c5','#47484d','#9daec0'].map((c,i)=>btn('<span class="round" style="background:'+c+'"></span>','pick-'+i,['银色','石墨色','雾蓝色'][i],s.n===i?'picked':'',s.n===i)).join('')}</div>${btn(ic('ArrowLeft')+' Back','detail','返回','back-txt')}`:`<strong>Pure<br>Sound.</strong>${btn('Explore '+ic('ArrowUpRight'),'detail','Explore 查看耳机','explore-ear')}`}</div><div class="sonic-index">${fills(3,i=>'<i class="'+(s.n===i?'picked':'')+'"></i>')}</div>`,{count:3,action(api,act){if(act!=='detail')return false;api.s.detail=!api.s.detail;api.redraw('detail')}});
function burstPath(cx,cy,r1,r2,n,offset=0){return fills(n*2,i=>{let a=Math.PI*i/n+offset,r=i%2?r1:r2;return (i?' L':'M')+(cx+Math.cos(a)*r).toFixed(2)+' '+(cy+Math.sin(a)*r).toFixed(2)})+'Z'}
function smile(mood){
 const flower=Array.from({length:10},(_,i)=>{
  const a=(i*36-90)*Math.PI/180,an=a+Math.PI/10;
  return (i===0?'M'+(100+Math.cos(a)*65)+' '+(100+Math.sin(a)*65)+' ':'')+'Q'+(100+Math.cos(an)*120)+' '+(100+Math.sin(an)*120)+' '+(100+Math.cos(a+Math.PI/5)*65)+' '+(100+Math.sin(a+Math.PI/5)*65);
 }).join('')+'Z';
 return sv('210 210',`<g stroke="#141313" stroke-width="4.5" stroke-linejoin="round"><path d="${flower}" transform="translate(6,6)" fill="#191716"/><path d="${flower}" fill="var(--flwr)"/><circle cx="100" cy="100" r="56" fill="#fff9e9"/><g fill="#101010" stroke="none"><ellipse cx="82" cy="88" rx="6" ry="15"/><ellipse cx="116" cy="88" rx="6" ry="15"/></g><path d="${mood==='think'?'M85 126q18-21 34-6':'M70 113q28 37 59-1M65 116l9-7m51 0 9 6'}" stroke-linecap="round" stroke-width="4.5"/></g>`,'face');
}
const blackStar=sv('60 60','<path d="M30 0Q34 26 60 30Q34 34 30 60Q26 34 0 30Q26 26 30 0" fill="#131313"/>','black-star');
demo('brutal',()=>`<div class="poster-grid"></div>${btn(smile(),'mood','切换花朵表情','poster-sticker',false)}${blackStar}${blackStar}<b class="poster-type">Bold<br>Moves.</b>${btn('Get started '+ic('ArrowUpRight'),'next','Get started 切换海报','poster-cta')}${sv('70 30','<path d="M3 13 14 3l10 17 11-16 12 17L63 5" stroke-width="4.5" stroke="#111"/>','squiggle')}`,{stable:true,count:3,action(a,act,el){
 if(act!=='mood')return false;
 a.s.thinking=!a.s.thinking;
 el.innerHTML=smile(a.s.thinking?'think':'smile');
 el.setAttribute('aria-pressed',a.s.thinking);
}});
const trendPaths=[
'M0 81L8 77 15 82 24 71 33 73 41 59 50 60 60 51 68 53 73 43 83 48 90 47 98 60 107 63 115 55 123 58 130 52 138 55 144 46 153 49 162 41 171 40 179 24 188 31 198 29 206 42 213 38 220 51 229 53 238 45 246 46 255 36 264 39 273 28 279 29 289 19 298 22 307 13 318 16 327 7 336 11 340 5',
'M0 56L18 67 31 61 50 73 66 69 80 75 92 65 102 44 114 48 132 33 148 42 156 38 166 54 180 49 193 46 209 33 218 36 228 18 241 14 256 27 269 19 282 31 293 33 311 26 324 28 340 14',
'M0 88L18 70 34 76 49 55 65 60 80 50 90 54 108 68 126 74 152 55 164 44 175 29 190 33 203 54 215 52 235 30 249 36 264 22 280 30 293 27 307 18 319 23 340 8'];
const balanceSeries=[
 {amount:24860.50,rate:12.8,start:81,end:5},
 {amount:23218.42,rate:6.1,start:56,end:14},
 {amount:28672.25,rate:18.2,start:88,end:8}
];
const formatBalance=v=>v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function chart(s){
 const path=trendPaths[s.n],gr='graph'+s.uid;
 return sv('350 100',`<defs><linearGradient id="${gr}" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="currentColor" stop-opacity=".28"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="M0 15H340M0 45H340M0 75H340" stroke="currentColor" stroke-dasharray="2 5" opacity=".22"/><path d="${path}V100H0Z" fill="url(#${gr})"/><path class="trend" d="${path}" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" vector-effect="none"/><circle cx="340" cy="${balanceSeries[s.n].end}" fill="currentColor" r="4"/><circle cx="340" cy="${balanceSeries[s.n].end}" fill="currentColor" opacity=".22" r="9"/>`,'money-plot');
}
const weekDays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function balanceTick(period,n){
 if(period===0)return String(Math.floor(n/4)).padStart(2,'0')+':'+['00','15','30','45'][n%4];
 return period===1?weekDays[n]:String(n+1).padStart(2,'0');
}
demo('dark',s=>{
 const max=[96,6,29][s.n],labels=[[0,24,48,72,96],[0,2,4,6],[0,7,14,21,29]][s.n];
 return `<div class="market"><div class="between"><div class="row balance-title">${ic('Wallet')} Total balance</div>${segs(['1D','1W','1M'],s.n)}</div>
   <div class="row balance-number">$${formatBalance(balanceSeries[s.n].amount)}<span>${ic('ArrowUpRight')}${balanceSeries[s.n].rate}%</span></div>
   <div class="market-chart">${chart(s)}<input type="range" min="0" max="${max}" value="${max}" aria-label="余额曲线读数"></div>
   <div class="between hours">${labels.map(i=>'<span>'+balanceTick(s.n,i)+'</span>').join('')}</div>
 </div>`;
});
demo('clay',s=>`<div class="weather-card"><div class="weather-town row">${ic('MapPin')}Tokyo</div><div class="row temp"><span>${s.f?Math.round([24,26,22,23][s.n]*1.8+32):[24,26,22,23][s.n]}°</span>${btn(s.f?'F':'C','temp','切换温度单位')}</div><div class="weather-status">${['Sun showers','Partly cloudy','Light rain','Cloudy'][s.n]}</div><div class="sunny" aria-hidden="true"></div>${segs(['Today','Tue','Wed','Thu'],s.n)}</div>`,{action(api,act){if(act!=='temp')return false;api.s.f=!api.s.f;api.redraw()}});
const journeys=['Alpine','Riviera','Oasis','Verdure'];
demo('editorial',s=>{
 const [title,headline]=fieldNotes[s.n];
 const link=!s.live||s.linked?btn('Read story '+ic('ArrowUpRight'),'visit','阅读《'+headline+'》','edit-link'):
   btn(s.reading?ic('ArrowLeft')+' Back':'Read story '+ic('ArrowRight'),'read',s.reading?'返回封面':'试读《'+headline+'》','edit-link');
 return `<div class="edit-top between"><b>Fieldnotes<span>.</span></b><small>TRAVEL JOURNAL</small><span>VOL. 0${s.n+1}</span></div>
  <div class="edit-area">${photo(s.n,'edit-image')}<div class="edit-body"><em>N° 0${s.n+1} —</em>
   ${s.reading?`<p class="edit-quote">${journalQuotes[s.n]}</p>`:`<div class="edit-title">${title}</div><i class="edit-sub">${['The quiet heights','By the blue sea','The shape of light','Where tea grows'][s.n]}</i>`}
   ${link}</div>
   ${icoBtn('ArrowRight','next','下一个专题','edit-arrow round')}</div>`;
},{count:4,mount:mountCoverLinks,action(a,act,el){
 if(act==='visit')return openExperience('editorial',el);
 if(act==='read'){a.s.reading=!a.s.reading;a.redraw();return}
 a.s.reading=false;return false;
}});

demo('neo',s=>`<div class="neo-console"><div class="between neo-title"><div class="neo-pic">${photo(s.n)}</div><div><b>${['Blue hour','High tide','Golden sun'][s.n]}</b><small>Studio Echo</small></div>${ic('AudioLines')}</div><div class="neo-line"><i style="width:${s.progress??32}%"></i></div><div class="neo-actions center">${icoBtn('SkipBack','prev','上一首')}${icoBtn(s.running?'Pause':'Play','play',s.running?'暂停':'播放模拟进度')}${icoBtn('SkipForward','next','下一首')}</div></div>`,{
 action(a,act){
   a.cancel();if(act==='play')a.s.running=!a.s.running;
   else{a.s.n=(a.s.n+(act==='next'?1:2))%3;a.s.progress=0}
   a.redraw();
   const tick=()=>{a.s.progress=(a.s.progress??32)+.5;if(a.s.progress>100){a.s.progress=0;a.s.n=(a.s.n+1)%3;a.redraw()}
   a.find('.neo-line i').style.width=a.s.progress+'%';a.later(tick,130)};
   if(a.s.running)tick()
 }
});
const swissEditions=['米白横排','朱红分栏','黑底反白'];
const swissShapes=['圆形','四分之一圆','半圆','偏心圆环'];
const swissShapeLabel=(i,n)=>`变换第${i+1}个图形，当前为${swissShapes[n]}`;
const swissEditionLabel=n=>`切换海报版式，当前为第${n+1}张，${swissEditions[n]}`;
const swissCounter=n=>`${padNumber(n+1)} / ${padNumber(swissEditions.length)}`;
demo('swiss',()=>`<div class="sw-head between"><span>International<br>Design Forum</span><span>Zurich<br>09 — 12.09</span>
  ${btn('<span>'+swissCounter(0)+'</span>'+ic('ArrowRight'),'next',swissEditionLabel(0))}</div>
  <strong>Helve<span>tica.</span></strong>
  <div class="swiss-blocks">${[0,1,1,3].map((n,i)=>btn(`<i data-shape="${n}"></i>`,'shape-'+i,swissShapeLabel(i,n))).join('')}</div>`,{
 action(a,act,el){
  if(act==='next'){
   a.step((a.s.n+1)%swissEditions.length);
   $('span',el).textContent=swissCounter(a.s.n);
   el.setAttribute('aria-label',swissEditionLabel(a.s.n));
   if(softMotion.matches)return;
   a.find('strong').animate({clipPath:['inset(0 100% 0 0)','inset(0)']},{duration:300,easing:'ease-out'});
   a.all('.swiss-blocks i').forEach((piece,i)=>piece.animate(
    {transform:['scale(.5) rotate(-45deg)','none']},
    {duration:320,delay:i*35,easing:'cubic-bezier(.22,.75,.16,1)',fill:'backwards'}
   ));
  }else if(act.startsWith('shape-')){
   const shape=$('i',el),n=(Number(shape.dataset.shape)+1)%swissShapes.length;
   shape.dataset.shape=n;
   el.setAttribute('aria-label',swissShapeLabel(Number(act.slice(6)),n));
  }else return false;
 }
});
function placeFlow(a,x,y){
 a.s.source=[x,y].map(v=>Math.max(0,Math.min(1,v)));
 a.root.style.setProperty('--flow-x',a.s.source[0]*100+'%');
 a.root.style.setProperty('--flow-y',a.s.source[1]*100+'%');
}
demo('mesh',s=>btn('<b>flow.</b>','flow','拖动或用方向键移动色彩中心，点击切换配色','flow-field')+`${icoBtn('Shuffle','next','切换渐变色','flow-shuffle')}<div class="flow-dots">${fills(3,i=>btn('','pick-'+i,'第'+(i+1)+'组渐变',i===s.n?'picked':'',i===s.n))}</div>`,{count:3,...dragStudy({
 target:'.flow-field',press:()=>false,
 move(a,d){d.origin??=a.s.source||[0,0];placeFlow(a,d.x,d.y)},
 finish(a,d,cancel){if(cancel)placeFlow(a,...(d.origin||[0,0]))},
 keys(a,key){
  const [x,y]=a.s.source||[0,0];
  const dx=key==='Left'?-1:key==='Right'?1:0,dy=key==='Up'?-1:key==='Down'?1:0;
  placeFlow(a,x+dx*.1,y+dy*.1)
 }
})});
function pixelTown(){
 const tile=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
 return sv('100 62.5',`<g shape-rendering="crispEdges"><circle fill="var(--moon)" cx="76" cy="17" r="8"/><path d="M0 33h6v-5h5v-4h6v-4h5v3h6v5h5v4h5v4h7v-4h8v-4h6v-3h6v4h8v4h6v-4h7v-6h6v-3h8v36H0Z" fill="var(--ridge)"/><path d="M0 30h8v5h8v4h11v3h9v3h13v-4h10v-4h10v-4h9v6h10v-5h12v29H0Z" fill="var(--woods)"/>${fills(15,i=>{let x=(i*37)%103,h=10+(i%5)*3,y=49-h;return tile(x,y,2,h,'#1a1a46')+tile(x-2,y+4,6,h-6,'#201943')+tile(x-4,y+8,10,h-10,'#201943')})}${tile(0,47,100,16,'#171839')}${tile(39,31,26,18,'#843e67')}${tile(41,31,23,16,'#d27462')}${tile(43,35,7,12,'#46264a')}${tile(54,34,7,7,'#341946')}${tile(55,35,5,5,'var(--window)')}${tile(58,19,4,8,'#502148')}${fills(6,i=>tile(35+i*2,30-i*2,34-i*4,2,i===0?'#301e42':'#592446'))}${fills(5,i=>tile(42-i,48+i*3,8+i*2,2,'#543260'))}${fills(18,i=>tile((i*67)%92+3,i*11%17+3,1,1,'var(--star)'))}</g>`,'full')
}
demo('pixel',()=>pixelTown()+btn('<i></i><i></i><i></i>','cabin','小屋灯火与炊烟','camp-house',false)+'<b>PIXEL CAMP</b>'+btn(ic('Moon')+ic('Sun'),'next','切换昼夜'),{stable:true,action(a,act,el){
 if(act!=='cabin')return false;
 a.s.lit=!a.s.lit;
 el.setAttribute('aria-pressed',a.s.lit);
}});
const inkScrolls=[
 ['山居听泉','一','#f4f2e9','#bf5240',28,15],
 ['烟雨江南','二','#dae4e1','#f6fbf7',44,20],
 ['落日归舟','三','#f4dec4','#d96235',34,23],
 ['寒江初雪','四','#e2e7ef','#fff',20,12]
];
function inkMount(s){
 const id='wash'+s.uid;
 const [,,paper,sun,x,y]=inkScrolls[s.n];
 const rain=s.n===1?fills(54,i=>`<path d="M${i*37%100} ${i*13%45}l-1.1 4" stroke="#445e62" opacity=".23" stroke-width=".19"/>`):'';
 const snow=s.n===3?fills(85,i=>`<circle cx="${i*53%100}" cy="${i*37%62}" r="${.15+i%4*.09}" fill="white"/>`):'';
 const boat=s.n===2?`<path fill="#f4dec4" d="M0 45Q33 48 100 44V63H0Z"/>
  <g stroke="#9f7c69" stroke-width=".18">${fills(31,i=>'<path d="M'+(i*27%93)+' '+(46+i*7%16)+'h'+(2+i%8)+'"/>')}</g>
  <g transform="translate(12 14) scale(.76)" fill="#38302b">
   <path d="M31 49q10 1 20-1l-3 3H34zm9 0V35h.4v14zm-1-3h-7l7-10zm2 0V36l6 10z"/>
   <path opacity=".4" d="M34 52h14l-2 1H35zm3 2h7v.6h-7zm2 2h4v.5h-4z"/>
  </g>`:'';
 let layers=fills(7,i=>{
   let base=23+i*5.65,d='M-2 64 ';
   for(let x=-2;x<104;x+=.65){const y=base-Math.abs(Math.cos(x*.048+i*.88+s.n))*((Math.sin(x*.15+i*.4)*4+10))+Math.sin(.35*x+.9*i)*1.4+Math.sin(x*6+i)*.54;
    d+='L'+x.toFixed(1)+' '+y.toFixed(1)}
   return '<path d="'+d+'L104 68Z" fill="url(#'+id+')" opacity="'+(.25+i*.11)+'"/>'
 });
 return sv('100 62.5',`<defs><linearGradient id="${id}" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#273f3b"/><stop offset=".58" stop-color="#b7bfaf" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="100" height="63" fill="${paper}"/><circle cx="${x}" cy="${y}" r="5.8" fill="${sun}"/>${layers}${boat}${rain}${snow}<path d="M40 16q2-2 4 0 2-2 4-1 M48 12q1.5-1.5 3 0 1.5-1.5 3-.6" stroke="#263b38" stroke-width=".46"/>`,'full');
}
demo('ink',s=>inkMount(s)+`<div class="ink-letters"><b>${inkScrolls[s.n][0]}</b><span>远山集　卷${inkScrolls[s.n][1]}</span></div>${btn('换景','next','切换山水画卷')}`,{count:inkScrolls.length,after(a){move(a,'svg',{opacity:[.36,1]},550)}});
function speakerLevel(api,level){
 const n=Math.round(Math.max(0,Math.min(100,level)));
 const range=api.find('.volume-deck input');
 range.value=n;
 range.setAttribute('aria-valuetext',n+'%');
 range.style.setProperty('--level',n+'%');
 api.find('.volume-deck b').textContent=n;
 api.all('.v-leds i').forEach((k,i)=>k.classList.toggle('on',i<Math.round(n*.16)));
 api.find('.big-knob i').style.rotate=(-140+n*2.8)+'deg';
}
demo('skeuo',()=>`<div class="speaker">
 <div class="big-knob" aria-hidden="true"><i></i></div>
 <div class="volume-deck"><div class="between"><small>VOLUME</small><b>64</b></div>
  <div class="v-leds">${fills(16,i=>'<i class="'+(i<10?'on':'')+'"></i>')}</div>
  <label class="row">${ic('VolumeX')}<input aria-label="模拟音量" aria-valuetext="64%" type="range" min="0" max="100" value="64">${ic('Volume2')}</label>
 </div></div>`,{
 mount(a){bindRotary(a.find('.big-knob'),a.find('.volume-deck input'))},
 on:{input(a,e){speakerLevel(a,+e.target.value)}}
});
demo('material',s=>{
 const done=s.done||[0],labels=['整理参考资料','绘制图标','检查移动布局','完成设计评审'];
 const total=s.total||3;
 return '<div class="md-project"><div class="between"><b>今天</b><small>'+done.length+' / '+total+'</small></div><div class="md-list">'+labels.slice(0,total).map((v,i)=>btn(ic(done.includes(i)?'CircleCheck':'Circle')+v,'task-'+i,'',done.includes(i)?'checked':'',done.includes(i))).join('')+'</div>'+icoBtn(total===3?'Plus':'Minus','add',total===3?'增加任务':'移除新增任务','md-plus')+'</div>'
},{action(a,act){let list=a.s.done??=[0];if(act==='add'){a.s.total=a.s.total===4?3:4;a.s.done=list.filter(n=>n<a.s.total)}else{let i=+act.slice(5);a.s.done=list.includes(i)?list.filter(v=>v!==i):[...list,i]}a.redraw()}});
demo('bauhaus',()=>`<div class="bau-grid">${fills(6,i=>btn('<i></i>','turn-'+i,'旋转第'+(i+1)+'块积木'))}</div><div class="bau-text"><strong>Bau<br>haus</strong><small>ARCHIV<br>Weimar · 1919</small>${icoBtn('RotateCw','next','旋转构图')}</div>`,{stable:true,count:4,action(a,act,el){
 if(act==='next')a.step((a.s.n+1)%4);
 else if(!act.startsWith('turn-'))return false;
 for(const block of act==='next'?a.all('.bau-grid button'):[el]){
  const turns=Number(block.dataset.turns||0)+1;
  block.dataset.turns=turns;
  block.style.setProperty('--angle',turns*90+'deg');
 }
}});
demo('flat',s=>{
 const cities=['<b>SHA<small>Shanghai</small></b>','<b>OSA<small>Osaka</small></b>'];
 const times=s.n?['16:10','17:40']:['09:30','13:00'];
 return `<div class="boarding"><div class="between"><b class="row">${ic('Plane')} Airway</b><span>TRIP　0${s.n+1}</span></div>
  <div class="fly-cities between">${cities[s.n]}${icoBtn('ArrowRightLeft','next','交换出发地与目的地')}${cities[1-s.n]}</div>
  <div class="flight-bottom between" aria-label="当地起降时间"><b>${times[0]}</b><i></i><span>2h 30m</span><i></i><b>${times[1]}</b></div></div>`;
});
demo('terminal',()=>`<div class="term-top between"><span class="row">${ic('Terminal')} console</span>${btn(ic('Play')+'运行','run')}</div>
 <div class="term-body"><div><i>$</i> preview --local</div>
   <div class="term-log" role="status"><div>✓ Loaded components</div><div>✓ Ready in 0.8s</div></div>
   <span>❯ <b>_</b></span></div>`,{action(a){
 const log=a.find('.term-log'),key=a.find('button');
 function done(cancelled){
  a.cancel();a.s.running=false;key.innerHTML=ic('Play')+'运行';
  log.removeAttribute('aria-busy');
  log.innerHTML=cancelled?'<div class="term-stop">■ Preview stopped</div>':
   '<div>✓ Loaded components</div><div>✓ Preview complete</div><div>✓ Ready in 0.8s</div>';
 }
 if(a.s.running){done(true);return}
 a.s.running=true;key.innerHTML=ic('Square')+'停止';
 log.setAttribute('aria-busy','true');
 log.innerHTML='<div>Loading components…</div>';
 a.later(()=>log.innerHTML='<div>✓ Loaded components</div><div>Rendering UI…</div>',440);
 a.later(()=>done(false),810);
}});

demo('vapor',s=>`<div class="v-sun"></div><div class="v-floor"><div class="v-grid"></div></div><span class="v-city"></span><div class="v-type"><b>${['Sunset','Midnight','Mirage'][s.n]}</b><span>W A V E　 /　 FM 0${s.n+1}</span></div><div class="v-buttons">${arrowPair('上一主题','下一主题')}</div>`,{count:3});
demo('mono',s=>`<div class="mono-left"><small>STUDY　 /　 0${s.n+1}</small><b>Mono<br>form.</b><label>Contrast <output>${s.contrast??130}%</output><input type="range" min="60" max="200" step="5" value="${s.contrast??130}" aria-label="黑白照片对比度"></label></div>${btn(photo([2,0,3,1][s.n],'full')+'<b>0'+(s.n+1)+' '+ic('ArrowUpRight')+'</b>','next','下一张黑白作品','mono-photo')}`,{count:4,on:{input(a,e){
 a.s.contrast=Number(e.target.value);
 a.root.style.setProperty('--contrast',a.s.contrast+'%');
 a.find('output').textContent=a.s.contrast+'%';
}}});
function herbBranch(){
 return sv('120 165',`<g stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><path d="M49 166Q44 103 74 28M57 107 32 78M65 63 40 48M53 129Q69 100 98 92"/>${[[65,54,-20,1],[64,57,52,1],[58,84,-58,1.1],[57,97,28,1],[48,129,-42,1.3],[67,112,67,1],[53,150,50,1.22],[43,151,-65,.84]].map(([x,y,r,k],i)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')"><path d="M0 2Q-26-13 0-50Q21-28 0 2" fill="currentColor" opacity="'+(.59+(i%3)*.18)+'"/><path d="M0 1Q-4-21 0-44M-1-11 7-24M-2-17 -11-28" stroke="#f6fad9" stroke-width=".9"/></g>').join('')}</g>`,'botanic')
}
demo('organic',s=>`<div class="tea-info"><span>${ic('Leaf')} Leaf & Co.</span><strong>${['Matcha','Oolong','Sencha'][s.n]}</strong><small>Single origin · 50 g</small><div class="swabs">${['#35593b','#ac632c','#6b935b'].map((color,i)=>btn('<span style="background:'+color+'"></span>','pick-'+i,['抹茶','乌龙','煎茶'][i],i===s.n?'picked':'',i===s.n)).join('')}</div></div><i class="herb-sun"></i>${herbBranch()}`);
demo('pop',s=>btn(sv('360 216','<path d="'+burstPath(180,108,[68,59,77][s.n],106,[13,9,18][s.n],-.1)+'" transform="translate(-87,1) scale(1.48 1)" stroke="#14111f" stroke-width="4" stroke-linejoin="round" fill="var(--pop-color)"/>','pop-burst')+'<b>'+['WOW!','POP!','YAY!'][s.n]+'</b>','next','换一句漫画拟声词','full pop-cta'),{count:3});
demo('aurora',()=>`<div class="aur-light"></div><b>Breathe</b><small>A MINDFUL MOMENT</small>${icoBtn('Play','next','开始模拟呼吸节奏')}`,{action(a){
 a.cancel();a.step(1-a.s.n);a.find('button').innerHTML=ic(a.s.n?'Pause':'Play');a.find('button').setAttribute('aria-label',a.s.n?'暂停节奏':'开始模拟呼吸节奏');
 let n=0;function breath(){a.find('b').textContent=['Inhale','Exhale'][n%2];n++;a.later(breath,3000)}
 if(a.s.n)breath();else a.find('b').textContent='Breathe'
}});
demo('retro',s=>{
 const pc=s.app==='pc',title=pc?'Computer':'Trip.txt — Notepad';
 const text=s.note??'WEEKEND PLAN\n08:15　Old town\n10:30　Photo walk';
 const windowBody=pc?`<div class="oscontent osfiles">
  <div>${ic('HardDrive')}<span>Notebook (C:)<i style="--used:${text.length/180*100}%"></i><small>1 file　·　${text.length} / 180 chars</small></span></div>
  ${btn(ic('FileText')+'Trip.txt','open','打开 Trip.txt')}</div>`:
  `<textarea class="oscontent" aria-label="旅行记事本" spellcheck="false" rows="3" maxlength="180" placeholder="Write a note…">${esc(text).replace(/^\n/,'\n\n')}</textarea>`;
 return `<div class="desktop-art"${s.n===1?' inert':''}>
    ${btn(ic('Monitor')+'<span>Computer</span>','computer','打开我的电脑')}
    ${btn(ic('NotebookPen')+'<span>Notes</span>','open','打开记事本')}
  </div>
  ${s.n<2?`<div class="oswin ${s.n?'max-os':''}">
    <div class="oshead between"><b>${title}</b><span>${icoBtn('Minus','min','最小化')}${icoBtn(s.n?'Minimize2':'Square','max',s.n?'还原':'最大化')}${icoBtn('X','close','关闭窗口')}</span></div>
    ${windowBody}
  </div>`:''}
  <div class="osbar between">${s.closed?btn(ic('Monitor')+'Start','computer','浏览电脑文件'):
    btn(ic(pc?'Monitor':'FileText')+(pc?'Computer':'Notepad'),'restore',s.n===2?'恢复窗口':'最小化当前窗口',s.n===2?'':'current')}
   <time>${ic('Volume2')}10:24 AM</time>
  </div>`;
},{action(a,act){
 const s=a.s;
 if(act==='open'||act==='computer'){s.app=act==='open'?'notes':'pc';s.n=0;s.closed=false}
 else if(act==='max')s.n=1-s.n;
 else if(act==='close'){s.closed=true;s.n=2}
 else if(s.n===2)s.n=s.previous??0;
 else{s.previous=s.n;s.n=2}
 a.redraw(s.n===2?(s.closed?'open':'restore'):'max');
},on:{input(a,e){if(e.target.matches('textarea'))a.s.note=e.target.value}}});
function slab(i){
 const color=['#a99afa','#95e6da','#fff','#a89cff','#ffa87c'][i];
 return '<g stroke="#4a40a1" stroke-width=".7" stroke-linejoin="round" transform="translate(0 '+(-i*7)+')"><path d="M16 42L36 32 56 42 36 52Z" fill="'+color+'"/><path d="M16 42V46L36 56V52Z" fill="#9890e6"/><path d="M36 52V56L56 46V42Z" fill="#5e54bb"/><path d="M22 42 36 35 50 42 36 49Z" stroke-dasharray="1 1" fill="none" opacity=".55"/></g>'
}
demo('isometric',s=>{const n=s.level??3;return sv('100 62.5',fills(n,i=>slab(i)),'full')+`<div class="iso-tools"><b>0${n}</b><small>Layers</small><div>${icoBtn('Minus','less','减少一层')}${icoBtn('Plus','more','增加一层')}</div></div>`},{action(a,act){a.s.level=Math.max(1,Math.min(5,(a.s.level??3)+(act==='less'?-1:1)));a.redraw()},after(a){a.find('[data-act=less]').disabled=a.s.level===1;a.find('[data-act=more]').disabled=a.s.level===5}});
demo('hand',s=>`<div class="sketch-wrap"><b>✳ 今日小事</b>${['画一张速写','喝杯热咖啡','出门走走'].map((t,i)=>btn('<i>'+((s.done||[0]).includes(i)?ic('Check'):'')+'</i><span>'+t+'</span>','task-'+i,'',(s.done||[0]).includes(i)?'marked':'',(s.done||[0]).includes(i))).join('')}${sv('60 60','<g stroke="#345eae" stroke-width="2.6" stroke-linecap="round"><path d="M25 12Q6 12 12 33C21 61 57 40 47 19Q36 3 22 15M20 30Q27 42 40 25M22 22v3M35 18l1 4M49 7l5-6M54 12l5-2"/></g>','sketch-smile')}</div>`,{action(a,act){const list=a.s.done??=[0],i=+act.slice(5);a.s.done=list.includes(i)?list.filter(k=>k!==i):[...list,i];a.redraw()}});
demo('holo',()=>btn('<div class="between"><b>Holo Pass</b>'+ic('Aperture')+'</div><span>ADMIT ONE / A–08</span><i></i><small>STUDIO 03　 /　ALL ACCESS</small>','next','切换镭射方向','foil-card'),{stable:true,on:{pointermove(a,e){if(softMotion.matches)return;const [x,y]=posOf(e,a.root);a.root.style.setProperty('--hx',x*100+'%');a.root.style.setProperty('--hy',y*100+'%')},pointerleave(a){a.root.style.cssText=''}}});
demo('cyber',()=>`<div class="cyber-box"><span class="between"><b>SYS / 004</b><i>ONLINE</i></span><div class="sensor">${ic('ScanLine')}<i></i></div><h3>TARGET_01</h3>${btn('SCAN '+ic('ArrowRight'),'scan','开始模拟扫描')}</div>`,{action(a){
 a.cancel();a.root.classList.remove('scanning');void a.root.offsetWidth;a.root.classList.add('scanning');a.find('h3').textContent='SCANNING…';
 a.later(()=>{a.root.classList.remove('scanning');a.find('h3').textContent='MATCH_100%'},1150);
}});

demo('riso',s=>`<div class="riso-plate" style="--mis:${s.offset??1}cqw"><span>02—09<br>PRINT FAIR</span><strong>Riso<br>club.</strong><i></i><em></em></div><div class="riso-controls">${icoBtn('Minus','minus','减少错位')}<small>${s.offset??1} mm</small>${icoBtn('Plus','plus','增加错位')}</div>`,{action(a,act){a.s.offset=Math.min(8,Math.max(-8,(a.s.offset??1)+(act==='minus'?-1:1)));a.redraw();a.find('[data-act=plus]').disabled=a.s.offset===8;a.find('[data-act=minus]').disabled=a.s.offset===-8}});
demo('blueprint',()=>`<div class="blue-top between"><span>TECH / FIG. 03　<output>ƒ/2.8</output></span>${btn(ic('Ruler'),'guides','显示尺寸标注','',true)}</div>${sv('100 62.5','<g stroke="currentColor" stroke-width=".42" stroke-linejoin="round"><path d="M22 22h9l6-6h22l7 6h11a2 2 0 0 1 2 2v22H20V24q0-2 2-2M20 28h19M59 28h20M39 22h19"/><circle cx="49" cy="34" r="12"/><circle cx="49" cy="34" r="9"/><g transform="translate(49 34)"><g class="iris"><circle r="8.6" fill="#9dd6ff" opacity=".35"/><circle class="blue-stop" r="6" fill="#103373"/>'+fills(8,i=>'<path d="M0 -6L5 -7" transform="rotate('+i*45+')" />')+'</g></g><path d="M25 22v-3h7v3M65 32h9v5h-9z"/><g class="blue-guides" stroke="#9dd6ff" stroke-width=".3"><path d="M15 16H9M15 46H9M12 16V46M20 49V56M79 49V56M20 53H79M20 51l1.6 4M79 51l-1.6 4"/><path d="M14 34H91M49 10v41" stroke-dasharray="1 1"/><g fill="#cee7ff" stroke="none" font-size="3.5" font-family="monospace"><text x="43" y="59">118 mm</text><text transform="translate(8 36) rotate(-90)">60 mm</text></g></g></g>','blue-camera')}${btn('','next','调节光圈，当前 ƒ/2.8','blue-focus')}`,{
 action(a,act,el){
  if(act==='guides'){
   a.s.hidden=!a.s.hidden;
   a.find('.blue-guides').style.display=a.s.hidden?'none':'';
   el.setAttribute('aria-pressed',!a.s.hidden);
  }else if(act==='next'){
   a.step((a.s.n+1)%3);
   const radius=[6,3.6,1.7][a.s.n],label=['ƒ/2.8','ƒ/5.6','ƒ/11'][a.s.n];
   a.find('.blue-stop').setAttribute('r',radius);
   a.all('.iris path').forEach(path=>path.setAttribute('d','M0 -'+radius+'L5 -7'));
   a.find('output').textContent=label;
   el.setAttribute('aria-label','调节光圈，当前 '+label);
  }else return false;
 }
});
demo('memphis',s=>`<div class="mem-pattern"><i class="mem-dots"></i><i class="mem-cone"></i><i class="mem-ring"></i><i class="mem-dot"></i>${sv('65 20','<path d="M0 10Q5-2 10 10T20 10T30 10T40 10T50 10T60 10" stroke="currentColor" stroke-width="3"/>','mem-curve')}</div><div class="mem-center"><b>${['PLAY','FORM','MAKE'][s.n]}</b><small>CREATIVE WORKSHOP</small></div>${icoBtn('Shuffle','next','重排图案')}`,{count:3,after(a){
 a.all('i,.mem-curve').forEach((el,i)=>move(a,el,{transform:['rotate(-45deg) scale(.4)','none']},360,{delay:i*35,fill:'backwards'}))
}});
demo('maximal',()=>`<b>OUT<br>LOUD!</b>${btn('YES!','pick-0','置顶 YES 贴纸','mx one')}${btn('✳','pick-1','置顶星形贴纸','mx two')}${btn('FRESH','pick-2','置顶 FRESH 贴纸','mx three')}`,{action(a,act,el){a.s.layer=(a.s.layer||3)+1;el.style.zIndex=a.s.layer;move(a,el,[{scale:1},{scale:1.2},{scale:1}],400)}});
demo('luxury',s=>`<div class="frag-text"><small>MAISON</small><b>Éclat</b><span>EAU DE PARFUM</span><div class="swabs">${['#ddbb7d','#ccced2','#dc9888'].map((color,i)=>btn('<i class="round" style="background:'+color+'"></i>','pick-'+i,['金色','银色','玫瑰金'][i],s.n===i?'picked':'',s.n===i)).join('')}</div></div><div class="bottle"><i></i><b>É</b><small>PARIS</small></div>`);
demo('nordic',()=>`<div class="lamp-words"><small>Studio　/　01</small><b>Luna.</b><span>Table Lamp</span>${btn(ic('Lightbulb')+'<span>On</span><span>Off</span>','next','台灯开关','',true)}<input type="range" min="0" max="100" value="80" aria-valuetext="80%" aria-label="台灯亮度"></div><div class="tablelamp"><div class="lamp-floor"></div><div class="lamp-pole"></div><div class="lamp-top"></div></div>`,{
 action(a,act){
  if(act!=='next')return false;
  const slider=a.find('input');
  slider.value=a.s.n?(a.s.lastLight||80):0;
  setLamp(a,slider);
 },on:{input(a,e){setLamp(a,e.target)}}
});
function setLamp(a,slider){
 const level=Number(slider.value);
 if(level)a.s.lastLight=level;
 a.step(level?0:1);
 a.find('button').setAttribute('aria-pressed',!!level);
 slider.setAttribute('aria-valuetext',level+'%');
 a.root.style.setProperty('--light',level/100);
}
demo('aero',()=>`<div class="aero-land"><div class="aero-hill"></div><div class="aero-hill lower"></div><div class="aero-rays"></div><div class="aero-rain"></div></div>${btn(ic('CloudSun')+ic('CloudRain'),'next','切换晴雨','drop-button')}${fills(3,i=>btn('','bubble-'+i,'戳破第'+(i+1)+'个水泡','aero-bubble'))}`,{stable:true,action(a,act,el){
 if(!act.startsWith('bubble-'))return false;
 el.classList.toggle('drift');
 move(a,el,[{scale:1},{scale:1.28,opacity:0,offset:.23},{scale:0,opacity:0,offset:.24},{scale:1,opacity:1}],530);
}});
function paperValley(){
 return sv('100 62.5','<circle cx="55" cy="26" r="14" fill="var(--orb)"/>'+[
 'M-2 10Q18 9 40 35C56 49 63 14 102 13V65H-2Z',
 'M-1 17Q15 18 26 31T64 34Q87 22 101 18V65H-1Z',
 'M-2 31Q13 19 36 36T68 42Q86 31 101 32V65H-2Z',
 'M-1 36Q14 30 38 44T85 43Q96 36 101 40V65H-1Z',
 'M-2 42C29 37 36 65 73 52Q94 44 102 46V65H-1Z'
 ].map((d,i)=>'<path fill="var(--p'+i+')" d="'+d+'"/>').join('')+'<path stroke="var(--p4)" stroke-width=".6" d="M30 11q2 -1 4 1 1 -2 4 -2M37 17q1.5 -.5 2.5 1 1-1.5 2.5-1.5"/>','full paper-layers')
}
// Drag changes the composition without consuming a tap or a keyboard activation.
function slideArtwork(target,update){
 const adjust=(a,amount)=>{a.s.shift=update(a,amount)};
 return dragStudy({target,press:()=>false,
  move(a,d){d.start??=a.s.shift||0;adjust(a,d.start+d.dx)},
  finish(a,d,cancel){if(cancel)adjust(a,d.start)},
  keys(a,key){adjust(a,(a.s.shift||0)+(['Left','Down'].includes(key)?-5:5))}
 });
}
demo('paper',()=>btn(paperValley()+ic('SunMoon'),'next','点击切换昼夜，左右拖动或按方向键移动纸层','full'),{stable:true,...slideArtwork('button',(a,x)=>{
 const position=Math.max(-35,Math.min(35,x));
 a.root.style.setProperty('--pan',position/35);
 return position;
})});
const folderSets=[
 [['相机',26,'Image','海风.jpg','清晨.jpg','夜雨.jpg'],['剪辑',8,'Film','雨后.mp4','短片.mov','片头.mp4'],['音乐',12,'Music','回声.wav','山眠.mp3','晚风.mp3'],['海报',6,'Layers','展览.pdf','山风.svg','潮汐.png']],
 [['文章',13,'FileText','旅行手记.md','序言.md','旧城.md'],['设计',7,'Layers','配色.pdf','封面.svg','版式.pdf'],['清单',4,'ListChecks','待办.txt','出行.txt','灵感.txt'],['草稿',9,'NotebookPen','日记.md','备忘.md','提纲.md']],
 [['应用',6,'LayoutGrid','绘图板','日历','录音机'],['压缩包',3,'Archive','素材.zip','字样.zip','归档.zip'],['图标',18,'Shapes','灯光.svg','箭头.svg','相机.svg'],['模板',11,'File','月历.pdf','图鉴.svg','日程.pdf']]
];
demo('fluent',s=>{
 const groups=['媒体','文稿','下载'],files=folderSets[s.n],folder=files[s.folder];
 const nav=groups.map((label,i)=>btn(ic(['Image','FileText','Download'][i])+label,'pick-'+i,'',s.n===i?'picked':'',s.n===i)).join('');
 const heading=folder?
   icoBtn('ArrowLeft','up','返回'+groups[s.n])+'<b>'+folder[0]+'</b><small>'+folder[1]+' 项</small>':
   '<b>'+groups[s.n]+'</b>'+icoBtn(s.list?'LayoutGrid':'List','list',s.list?'切换为网格':'切换为列表');
 const body=folder?
   `<div class="flu-recent"><small>最近项目</small>${folder.slice(3).map(name=>'<div>'+ic(folder[2])+name+'</div>').join('')}</div>`:
   `<div class="flu-folders ${s.list?'simple':''}">${files.map(([name,count],i)=>btn(ic('Folder')+name+(s.list?'<small>'+count+' 项</small>':''),'folder-'+i,'打开'+name+'，'+count+'项')).join('')}</div>`;
 return `<div class="fluent-screen"><div class="flu-left">${nav}</div><div class="flu-right"><div class="between">${heading}</div>${body}</div></div>`;
},{action(a,act){
 const s=a.s;
 if(act==='list')s.list=!s.list;
 else if(act==='up'){const i=s.folder;delete s.folder;a.redraw('folder-'+i);return}
 else if(act.startsWith('folder-')){s.folder=Number(act.slice(7));a.redraw('up');return}
 else{delete s.folder;return false}
 a.redraw();
}});
demo('y2k',s=>`<i>✧</i><div class="chrome-words"><small>TRACK _ 0${s.n+1}</small><strong>${['Nova','Haze','Aura'][s.n]}</strong><span>★ STAR MIX ★</span></div>${btn('<span>✦</span>','next','点击换曲，左右拖动或按方向键转动唱片','y-disc')}<em>✧</em>`,{count:3,...slideArtwork('.y-disc',(a,x)=>{
 a.root.style.setProperty('--spin',x*6+'deg');
 return x;
})});

// Pointer-responsive highlights. The same operations are available by keyboard and tap.
demos.get('glass').on={
 pointermove(a,e){
  if(softMotion.matches||e.pointerType==='touch')return;
  const [x,y]=posOf(e,a.root);
  a.root.style.setProperty('--light-x',Math.round(100*x)+'%');
  a.root.style.setProperty('--light-y',Math.round(100*y)+'%');
  a.root.style.setProperty('--drag-angle',(((x-.5)*12-(y-.5)*9).toFixed(2))+'deg');
 },
 pointerleave(a){for(const k of ['--light-x','--light-y','--drag-angle'])a.root.style.removeProperty(k)}
};
demos.get('minimal').on={click(a,e){if(e.target.closest('.headset')){e.preventDefault();a.s.detail=!a.s.detail;a.redraw()}}};
function showBalance(a){
 const plot=a.find('.market-chart'),line=a.find('.trend'),slider=a.find('input');
 const t=a.s.n,n=+slider.value,x=n/slider.max*340;
 let lo=0,hi=line.getTotalLength();
 for(let i=0;i<14;i++){const mid=(lo+hi)/2;if(line.getPointAtLength(mid).x<x)lo=mid;else hi=mid}
 const point=line.getPointAtLength(x===340?line.getTotalLength():lo);
 const {amount,rate,start,end}=balanceSeries[t];
 const initial=amount/(1+rate/100);
 const price=amount-(amount-initial)*(point.y-end)/(start-end);
 const value='$'+formatBalance(price);
 const label=(t===2?'Day ':'')+balanceTick(t,n);
 if(!a.find('.price-probe'))plot.insertAdjacentHTML('beforeend','<span class="price-probe" aria-hidden="true"><b><small></small><span></span></b></span>');
 const probe=a.find('.price-probe');
 plot.style.setProperty('--at',x/350*100+'%');
 probe.style.top=point.y+'%';
 probe.dataset.align=x<85?'left':x>258?'right':'center';
 probe.classList.toggle('below',point.y<46);
 a.find('.price-probe small').textContent=label;
 a.find('.price-probe b span').textContent=value;
 slider.setAttribute('aria-valuetext',label+' '+value);
}
function hideBalance(a){
 if(!a.find('input').matches(':focus-visible'))a.find('.price-probe')?.remove();
}
demos.get('dark').on={
 input:showBalance,
 focusin(a,e){if(e.target.matches('input'))showBalance(a)},
 focusout(a){a.find('.price-probe')?.remove()},
 pointerdown(a,e){
  if(!e.target.matches('.market-chart input')){a.find('.price-probe')?.remove();return}
  if(e.pointerType==='touch'){e.target.focus({preventScroll:true});showBalance(a)}
 },
 pointerleave(a,e){if(e.pointerType!=='touch')hideBalance(a)},
 pointermove(a,e){
  if(e.pointerType==='touch'||e.buttons)return;
  const slider=a.find('input'),r=slider.getBoundingClientRect();
  if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right){hideBalance(a);return}
  slider.value=Math.round((e.clientX-r.left)/r.width*slider.max);
  showBalance(a);
 }
};

