/* Visual styles */
const waveMark=sv('36 26','<path d="M3 6v14M9 3v20M15 7v12M21 9v8M27 5v16M33 11v4" stroke="currentColor" stroke-width="3.8" stroke-linecap="round"/>','wave-mark');
const nfc=sv('24 24','<path d="M4 9a6 6 0 0 1 0 6M8 6q4 6 0 12m4-14q5 8 0 16m4-19q7 11 0 22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>','contact');
const chip=sv('44 33','<g fill="none" stroke="#766D9566" stroke-width="1"><path d="M0 10h14l2 3v7l-2 3H0M12 0v6l5 4h10l5-4V0M32 33v-6l-5-4H17l-5 4v6M44 10H30l-2 3v7l2 3h14M0 16.5h15M29 16.5h15"/></g>','chip');
demo('glass',()=>btn(`<span class="bank-side front"><span class="between bank-word"><span>Aurora</span>${nfc}</span>${chip}<span class="bank-no">•••• &nbsp;•••• &nbsp;•••• &nbsp;<span>4829</span></span><span class="bank-bottom">ALEX MORGAN<span class="twins"></span></span></span><span class="bank-side back"><span class="bank-stripe"></span>
 <span class="bank-sign"><i>Alex Morgan</i>${ic('Feather')}</span>
 <span class="bank-footer"><strong>Aurora</strong><small>VIRTUAL　/　4829</small></span></span>`,'next','翻转卡片','bank-card'),{stable:true,controls:'<label class="glass-control">模糊程度<input aria-label="模糊程度" data-adjust="blur" type="range" min="0" max="8" step=".25" value="3"><output>3%</output></label>'});
demo('minimal',s=>{
 const colors=['Silver','Graphite','Mist blue'];
 const tints=['none','brightness(.45) contrast(1.25)','sepia(.5) hue-rotate(175deg) saturate(.65) brightness(.95)'];
 const finish=['#d5d0c5','#47484d','#9daec0'].map((c,i)=>btn('<span class="round" style="background:'+c+'"></span>',
  'pick-'+i,['银色','石墨色','雾蓝色'][i],s.n===i?'picked':'',s.n===i)).join('');
 return `<div class="sonic-menu between"><b>${waveMark}Sono</b><span>0${s.n+1} &nbsp; / &nbsp; 03</span></div>
  <div class="sonic-type">${s.detail?
   `<strong class="fade-on">Air 01.</strong><p>${colors[s.n]}</p><div class="swabs">${finish}</div>${btn(ic('ArrowLeft')+' Back','detail','返回','back-txt')}`:
   `<strong>Pure<br>Sound.</strong>${btn('Explore '+ic('ArrowUpRight'),'detail','Explore 查看耳机','explore-ear')}`}</div>
  <div class="sonic-art"><span class="sonic-object" role="img" aria-label="头戴式耳机">
   <span class="headset" style="--tint:${tints[s.n]}"></span>
  </span></div>
  <div class="sonic-index">${fills(3,i=>'<i class="'+(s.n===i?'picked':'')+'"></i>')}</div>`;
},{count:3,action(a,act){
 if(act!=='detail')return false;
 a.s.detail=!a.s.detail;
 a.redraw();
},on:{click(a,e){
 if(a.s.detail&&e.target.closest('.sonic-object'))e.preventDefault();
}}
});
function burstPath(cx,cy,r1,r2,n,offset=0){return fills(n*2,i=>{let a=Math.PI*i/n+offset,r=i%2?r1:r2;return (i?' L':'M')+(cx+Math.cos(a)*r).toFixed(2)+' '+(cy+Math.sin(a)*r).toFixed(2)})+'Z'}
function smile(mood){
 const flower=Array.from({length:10},(_,i)=>{
  const a=(i*36-90)*Math.PI/180,an=a+Math.PI/10;
  return (i===0?'M'+(100+Math.cos(a)*65)+' '+(100+Math.sin(a)*65)+' ':'')+'Q'+(100+Math.cos(an)*120)+' '+(100+Math.sin(an)*120)+' '+(100+Math.cos(a+Math.PI/5)*65)+' '+(100+Math.sin(a+Math.PI/5)*65);
 }).join('')+'Z';
 return sv('210 210',`<g stroke="#141313" stroke-width="4.5" stroke-linejoin="round"><path d="${flower}" transform="translate(6,6)" fill="#191716"/><path d="${flower}" fill="var(--flwr)"/><circle cx="100" cy="100" r="56" fill="#fff9e9"/><g fill="#101010" stroke="none"><ellipse cx="82" cy="88" rx="6" ry="15"/><ellipse cx="116" cy="88" rx="6" ry="15"/></g><path d="${mood==='think'?'M85 126q18-21 34-6':'M70 113q28 37 59-1M65 116l9-7m51 0 9 6'}" stroke-linecap="round" stroke-width="4.5"/></g>`,'face');
}
const blackStar=sv('60 60','<path d="M30 0Q34 26 60 30Q34 34 30 60Q26 34 0 30Q26 26 30 0" fill="#131313"/>','black-star');
demo('brutal',()=>`<div class="poster-grid"></div>${btn(smile(),'mood','切换花朵表情','poster-sticker',false)}${blackStar}${blackStar}<b class="poster-type">Bold<br>Moves.</b>${btn('Next poster '+ic('ArrowRight'),'next','Next poster 切换海报','poster-cta')}${sv('70 30','<path d="M3 13 14 3l10 17 11-16 12 17L63 5" stroke-width="4.5" stroke="#111"/>','squiggle')}`,{stable:true,count:3,action(a,act,el){
 if(act==='next'){
  a.step((a.s.n+1)%3);
  a.find('.poster-type').innerHTML=['Bold<br>Moves.','Stay<br>Wild!','Make<br>Noise.'][a.s.n];
  move(a,'.poster-type',{scale:[.7,1.06,1]},300);
  return;
 }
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
function chart(s,points){
 const y=p=>89-p.height*81,end=y(points.at(-1)),gr='graph'+s.uid;
 const path='M'+points.map((p,j)=>340*j/(points.length-1)+' '+y(p)).join('L');
 return sv('350 100',`<defs><linearGradient id="${gr}" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="currentColor" stop-opacity=".28"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="M0 15H340M0 45H340M0 75H340" stroke="currentColor" stroke-dasharray="2 5" opacity=".22"/><path d="${path}V100H0Z" fill="url(#${gr})"/><path class="trend" d="${path}" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" vector-effect="none"/><circle cx="340" cy="${end}" fill="currentColor" r="4"/><circle cx="340" cy="${end}" fill="currentColor" opacity=".22" r="9"/>`,'money-plot');
}
const weekDays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function balanceTick(period,n){
 if(period===0)return String(Math.floor(n/4)).padStart(2,'0')+':'+['00','15','30','45'][n%4];
 return period===1?weekDays[n]:String(n+1).padStart(2,'0');
}
demo('dark',s=>{
 const model=instances.get('dark'),{points}=model.ledger(s.n),amount=points.at(-1).total,rate=((amount/points[0].total-1)*100).toFixed(1);
 const max=points.length-1,labels=[[0,3,6],[0,2,4,6],[0,7,14,21,29]][s.n];
 const reading=points[s.probe??max];
 return `<div class="market"><div class="between"><div class="row balance-title">${ic('Wallet')} Total balance</div>${segs(['1D','1W','1M'],s.n)}</div>
   <div class="row balance-number">$${model.money(amount)}<span>${ic('ArrowUpRight')}${rate}%</span></div>
   <div class="market-chart">${chart(s,points)}<input type="range" min="0" max="${max}" value="${s.probe??max}" aria-label="余额曲线读数" aria-valuetext="${balanceLabel(s.n,reading)} $${model.money(reading.total)}"></div>
   <div class="hours">${labels.map(i=>'<span style="left:'+i/max*100+'%">'+points[i].label+'</span>').join('')}</div>
 </div>`;
},{count:3,action(a){delete a.s.probe;return false}});
demo('clay',s=>{
 const days=cityOutlook.map(([day])=>day),[day,weather,c]=cityOutlook[s.n];
 return `<div class="weather-card"><div class="weather-town row">${ic('MapPin')}杭州</div>
  <div class="row temp"><span>${s.f?Math.round(c*1.8+32):c}°</span>${btn(s.f?'F':'C','temp',s.f?'切换为摄氏度':'切换为华氏度')}</div>
  <div class="weather-status">${weather}</div><div class="sunny" aria-hidden="true"></div>
  ${btn('','forecast','下一天的天气，当前为'+day+weather,'weather-sky')}${segs(days,s.n)}</div>`;
},{action(a,act){
 if(act==='temp')a.s.f=!a.s.f;
 else if(act==='forecast')a.s.n=(a.s.n+1)%4;
 else return false;
 a.redraw();
 if(act==='forecast')move(a,'.sunny',[{translate:'0 -2cqw',scale:.75},{translate:'0 1.5cqw',scale:1.06},{translate:'0 0',scale:1}],370);
}});
const journeys=['Alpine','Riviera','Oasis','Verdure'];
demo('editorial',s=>{
 const [title,headline]=fieldNotes[s.n];
 const link=!s.live||s.linked?btn('Read story '+ic('ArrowUpRight'),'visit','阅读《'+headline+'》','edit-link'):
   btn(s.reading?'Back':'Read story','read',s.reading?'返回封面':'试读《'+headline+'》','edit-link');
 return `<div class="edit-top between"><b>Fieldnotes<span>.</span></b><small>TRAVEL JOURNAL</small><span>VOL. 0${s.n+1}</span></div>
  <div class="edit-area">${btn(photo(s.n,'edit-image'),'next','下一个专题','edit-arrow')}<div class="edit-body"><em>N° 0${s.n+1} —</em>
   ${s.reading?`<p class="edit-quote">${journalQuotes[s.n]}</p>`:`<div class="edit-title">${title}</div><i class="edit-sub">${['The quiet heights','By the blue sea','The shape of light','Where tea grows'][s.n]}</i>`}
   ${link}</div>
  </div>`;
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
demo('swiss',()=>`<div class="sw-head between"><span>International<br>Design Forum</span><span>Zurich<br>09 — 11.09</span>
  ${btn('<span>'+swissCounter(0)+'</span>','next',swissEditionLabel(0))}</div>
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
  (a.s.shapes??={})[act.slice(6)]=n;
   shape.dataset.shape=n;
   el.setAttribute('aria-label',swissShapeLabel(Number(act.slice(6)),n));
  }else return false;
 }
});
function placeFlow(a,x,y){
 a.s.source=[x,y].map(v=>Math.max(0,Math.min(1,v)));
 a.root.style.setProperty('--flow-x',a.s.source[0]*100+'%');
 a.root.style.setProperty('--flow-y',a.s.source[1]*100+'%');
 a.find('.flow-wave path').setAttribute('d',instances.get('mesh').wave(a.s.source[0],1-a.s.source[1]));
}
const flowSource=i=>instances.get('mesh').levels[i].map(v=>v/100);
demo('mesh',s=>{
 const [x,y]=s.source||flowSource(s.n),mins=((s.duration??1)+1)*15;
 const wave='<svg class="flow-wave" viewBox="0 0 134 24" aria-hidden="true"><path d="'+instances.get('mesh').wave(x,1-y)+'"/></svg>';
 return btn('<i aria-hidden="true"><span>✦</span></i><b>flow.</b>'+wave,'next','切换睡眠声景，拖动光心或用方向键调节雨声与海浪','flow-field')+
  btn(ic('Moon')+'<span>'+mins+' 分</span>','duration','切换睡眠定时，当前 '+mins+' 分钟','flow-duration');
},{count:3,stable:true,...dragStudy({
 target:'.flow-field',press(a,e,key,el){
  if(key==='duration'){
   a.s.source??=flowSource(a.s.n);
   a.s.duration=((a.s.duration??1)+1)%3;
   const mins=(a.s.duration+1)*15;
   a.find('.flow-duration span').textContent=mins+' 分';
   el.setAttribute('aria-label','切换睡眠定时，当前 '+mins+' 分钟');
   return;
  }
  const n=(a.s.n+1)%3;
  placeFlow(a,...flowSource(n));
  a.step(n);
  move(a,'.flow-field i',{scale:[.45,1.15,1]},400);
 },
 move(a,d){d.origin??=a.s.source||flowSource(a.s.n);placeFlow(a,d.x,d.y)},
 finish(a,d,cancel){if(cancel&&d.origin)placeFlow(a,...d.origin)},
 keys(a,key){
  const [x,y]=a.s.source||flowSource(a.s.n);
  const dx=key==='Left'?-1:key==='Right'?1:0,dy=key==='Up'?-1:key==='Down'?1:0;
  placeFlow(a,x+dx*.1,y+dy*.1)
 }
})});
function pixelTown(){
 const tile=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
 return sv('100 62.5',`<g shape-rendering="crispEdges"><circle fill="var(--moon)" cx="76" cy="17" r="8"/><path d="M0 33h6v-5h5v-4h6v-4h5v3h6v5h5v4h5v4h7v-4h8v-4h6v-3h6v4h8v4h6v-4h7v-6h6v-3h8v36H0Z" fill="var(--ridge)"/><path d="M0 30h8v5h8v4h11v3h9v3h13v-4h10v-4h10v-4h9v6h10v-5h12v29H0Z" fill="var(--woods)"/>${fills(15,i=>{let x=(i*37)%103,h=10+(i%5)*3,y=49-h;return tile(x,y,2,h,'#1a1a46')+tile(x-2,y+4,6,h-6,'#201943')+tile(x-4,y+8,10,h-10,'#201943')})}${tile(0,47,100,16,'#171839')}${tile(39,31,26,18,'#843e67')}${tile(41,31,23,16,'#d27462')}${tile(43,35,7,12,'#46264a')}${tile(53,33,9,9,'#ffb36e')}${tile(54,34,7,7,'#341946')}${tile(55,35,5,5,'var(--window)')}${tile(57,35,1,5,'#61304d')}${tile(55,37,5,1,'#61304d')}${tile(53,42,9,1,'#8b4358')}${tile(58,19,4,8,'#502148')}${fills(6,i=>tile(35+i*2,30-i*2,34-i*4,2,i===0?'#301e42':'#592446'))}${fills(5,i=>tile(42-i,48+i*3,8+i*2,2,'#543260'))}${fills(18,i=>tile((i*67)%92+3,i*11%17+3,1,1,'var(--star)'))}</g>`,'full')
}
const campFire=sv('20 20',`<g shape-rendering="crispEdges">
 <path d="M1 15H19V19H1Z" fill="#5e3753"/><path d="M2 15H8V17H2ZM12 15H18V17H12Z" fill="#bd6952"/>
 <g class="camp-flame"><path d="M4 15V10H6V7H8V2H10V5H12V9H14V7H16V15Z" fill="#ff6842"/>
 <path d="M7 15V12H9V8H11V11H13V15Z" fill="#ffe37d"/><path d="M13 1h2v2h-2ZM3 5h2v2H3Z" fill="#fff4ae"/></g></g>`);
demo('pixel',()=>pixelTown()+btn(campFire,'fire','营火开关','camp-fire',false)+btn('<i></i><i></i><i></i>','cabin','小屋灯火与炊烟','camp-house',false)+'<b>PIXEL CAMP</b>'+btn('','next','点日月切换昼夜','camp-sky'),{stable:true,action(a,act,el){
 if(act==='fire'){
  a.s.fire=!a.s.fire;
  el.setAttribute('aria-pressed',a.s.fire);
  if(a.s.fire)move(a,'.camp-flame',{scale:[.3,1.2,1]},360,{easing:'steps(5)'});
  return;
 }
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
 const layers=fills(5,i=>{
  const curve=t=>25+i*5.6-(7+Math.sin(t*.14+i*2+s.n)*4)*Math.abs(Math.cos(t*.046+i*.71+s.n*.5))*1.75+Math.sin(t*.33+i)*1.18+Math.cos(t*.87+i)*.63+Math.sin(t*1.81)*.28;
  let d='M-1 57';
  for(let t=-1;t<102;t+=.36)d+='L'+t.toFixed(1)+' '+curve(t).toFixed(2);
  const strokes=fills(34,j=>{
   const a=(j*37+11*i)%100;
   return 'M'+a+' '+(curve(a)+.1).toFixed(2)+'q-.8 2 -2 3l-1 3m2-1 1-3';
  });
  return `<g opacity="${.32+i*.12}"><path d="${d}L102 59Z" fill="url(#${id})"/><path d="${strokes}" fill="none" stroke="#405c4a" stroke-width=".14" opacity=".38"/></g>`;
 });
 const bank=`<g fill="#253e39"><path d="M0 49 Q8 43 18 47 T32 51 L16 52 L28 52.4 L0 53Z"/>
  <path opacity=".77" d="M100 40 Q96 44 88 43 T69 48 L90 49 L62 50 L100 51Z"/>
  ${fills(22,j=>`<path transform="translate(${j<12?j*1.65:75+(j-12)*2.8} ${j<12?48:46}) scale(${(.4+j*17%13*.044).toFixed(2)})" d="M0 1l-.14-5 -2 .3 1.65-1.8 -1 .12L0-8l1.6 2.8 -1-.2 1.7 2.35L.2-4 .35 1Z"/>`)}
  <g transform="translate(16 43)"><path fill="${paper}" d="M0 0h7v4H0Z"/><path d="M-1 0Q2 .5 3-2h3q1.5 2 3 2L7 .5H0ZM1 1h.6v3H1zm2 0h1v3H3zm3 0h.5v3H6Z"/></g>
  <path d="M0 62Q4 55 12 57T29 61L48 63H0Zm100-12Q90 50 86 55T60 62L100 63Z"/>
  <path stroke="#344841" stroke-width=".14" opacity=".58" d="${fills(56,i=>'M'+(i*37%91)+' '+(51+(i*43%97)*.08).toFixed(2)+'h'+(1+i%8))}"/></g>`;
 const wash=`<filter id="${id}Grain"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100" height="63" filter="url(#${id}Grain)" style="mix-blend-mode:multiply" opacity=".24"/>`;
 return sv('100 62.5',`<defs><linearGradient id="${id}" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#273f3b"/><stop offset=".58" stop-color="#b7bfaf" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="100" height="63" fill="${paper}"/><circle cx="${x}" cy="${y}" r="5.8" fill="${sun}"/>${layers}${boat}${bank}${rain}${snow}${wash}<path d="M40 16q2-2 4 0 2-2 4-1 M48 12q1.5-1.5 3 0 1.5-1.5 3-.6" stroke="#263b38" stroke-width=".46"/>`,'full');
}
demo('ink',s=>inkMount(s)+`<div class="ink-letters"><b>${inkScrolls[s.n][0]}</b><span>远山集　卷${inkScrolls[s.n][1]}</span></div>${btn('','next','切换山水画卷')}`,{count:inkScrolls.length,after(a){move(a,'svg',{opacity:[.36,1]},550)}});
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
  <label class="v-leds">${fills(16,i=>'<i class="'+(i<10?'on':'')+'"></i>')}
   <input aria-label="模拟音量" aria-valuetext="64%" type="range" min="0" max="100" value="64"></label>
 </div></div>`,{
 mount(a){bindRotary(a.find('.big-knob'),a.find('.volume-deck input'))},
 on:{input(a,e){a.s.volume=+e.target.value;speakerLevel(a,a.s.volume)}}
});
demo('material',s=>{
 const done=s.done||[0],labels=instances.get('material').items;
 const total=s.total||3;
 return '<div class="md-project"><div class="between"><b>今天</b><small role="status"><i aria-hidden="true" style="--done:'+done.length/total*100+'%"></i>'+done.length+' / '+total+'</small></div><div class="md-list">'+labels.slice(0,total).map((v,i)=>btn(ic(done.includes(i)?'CircleCheck':'Circle')+v,'task-'+i,'',done.includes(i)?'checked':'',done.includes(i))).join('')+'</div>'+icoBtn(total===3?'Plus':'Minus','add',total===3?'增加任务':'移除新增任务','md-plus')+'</div>'
},{action(a,act){let list=a.s.done??=[0];if(act==='add'){a.s.total=a.s.total===4?3:4;a.s.done=list.filter(n=>n<a.s.total)}else{let i=+act.slice(5);a.s.done=list.includes(i)?list.filter(v=>v!==i):[...list,i]}a.redraw()}});
demo('bauhaus',s=>`<div class="bau-grid">${fills(6,i=>{
 const turn=s.turns?.[i]||0;
 return btn('<i><svg viewBox="0 0 100 100" aria-hidden="true">'+instances.get('bauhaus').tile(i,s.palette)+'</svg></i>','turn-'+i,'旋转票面第 '+(i+1)+' 格，当前 '+turn*90+' 度').replace('<button','<button data-turns="'+turn+'" style="--angle:'+turn*90+'deg"')
})}</div>
 <button class="bau-text" data-act="next" aria-label="方合建筑，旋转全部拼块"><small>工作室开放日</small><strong>方合建筑</strong><span>06.22—24</span></button>`,{stable:true,count:4,mount(api){restoreStudyCover(api)},action(a,act,el){
 if(act==='next')a.step((a.s.n+1)%4);
 else if(!act.startsWith('turn-'))return false;
 for(const block of act==='next'?a.all('.bau-grid button'):[el]){
  const turns=Number(block.dataset.turns||0)+1;
  (a.s.turns??={})[block.dataset.act.slice(5)]=turns%4;
  block.dataset.turns=turns;
  block.setAttribute('aria-label','旋转票面第 '+(+block.dataset.act.slice(5)+1)+' 格，当前 '+turns%4*90+' 度');
  block.style.setProperty('--angle',turns*90+'deg');
 }
}});
const flightSeats=['12A','15F'];
demo('flat',s=>{
 const cities=['<b>SHA<small>Shanghai</small></b>','<b>OSA<small>Osaka</small></b>'];
 const times=s.n?['16:10','17:40']:['09:30','13:00'];
 const seat=(s.seats||flightSeats)[s.n];
 const seats=[...'ABCDEF'].map(letter=>{
  const code=seat.slice(0,2)+letter;
  return btn(ic('Armchair')+letter,'seat-'+letter,'座位 '+code,'',seat===code);
 }).join('');
 const route=`<button class="fly-cities between" data-act="next" aria-label="交换出发地与目的地">${cities[s.n]}<i>${ic('Plane')}</i>${cities[1-s.n]}</button>`;
 return `<div class="boarding"><div class="between"><b class="row">${ic('Plane')} Airway</b>
   ${btn((s.choosing?'完成':'座位')+' '+seat+ic(s.choosing?'Check':'ChevronDown'),'seats','','fly-seat',!!s.choosing)}</div>
  ${s.choosing?'<div class="fly-seats">'+seats+'</div>':route}
  <div class="flight-bottom between" aria-label="当地起降时间"><b>${times[0]}</b><i></i><span>2h 30m</span><i></i><b>${times[1]}</b></div></div>`;
},{action(a,act){
 if(act==='seats'){
  a.s.choosing=!a.s.choosing;
  a.redraw(a.s.choosing?'seat-'+(a.s.seats||flightSeats)[a.s.n].at(-1):'seats');
 }else if(act.startsWith('seat-')){
  const seats=a.s.seats??=[...flightSeats];
  seats[a.s.n]=seats[a.s.n].slice(0,2)+act.at(-1);
  a.redraw();
 }else return false;
}});
demo('terminal',()=>`<div class="term-top between"><span class="row">${ic('Terminal')} console</span>${btn(ic('Play')+'运行','run')}</div>
 <div class="term-body"><div><i>$</i> preview --local</div>
   <div class="term-log" role="status" aria-atomic="true"><div>✓ Loaded components</div><div>✓ Rendered preview</div><div>✓ Ready in 0.8s</div></div>
   <span>❯ <b></b></span></div>`,{action(a){
 const log=a.find('.term-log'),key=a.find('button');
 function done(cancelled){
  a.cancel();a.s.running=false;key.innerHTML=ic('Play')+'运行';
  if(cancelled)log.lastElementChild.outerHTML='<div class="term-stop">■ Preview stopped</div>';
  else log.innerHTML='<div>✓ Loaded components</div><div>✓ Preview complete</div><div>✓ Ready in 0.8s</div>';
  log.removeAttribute('aria-busy');
 }
 if(a.s.running){done(true);return}
 a.s.running=true;key.innerHTML=ic('Square')+'停止';
 log.setAttribute('aria-busy','true');
 log.innerHTML='<div>Loading components…</div>';
 a.later(()=>log.innerHTML='<div>✓ Loaded components</div><div>Rendering UI…</div>',440);
 a.later(()=>done(false),810);
}});

// Taps choose a preset, keys allow fine adjustments.
function valueFromKey(e,value,min,max,step=1){
 const page=step*Math.max(1,Math.round((max-min)/10/step));
 switch(e.key){
  case 'ArrowLeft':case 'ArrowDown':value-=step;break;
  case 'ArrowRight':case 'ArrowUp':value+=step;break;
  case 'PageDown':value-=page;break;
  case 'PageUp':value+=page;break;
  case 'Home':value=min;break;
  case 'End':value=max;break;
  default:return null;
 }
 e.preventDefault();e.stopPropagation();
 return Math.min(max,Math.max(min,value));
}
function nextLevel(value,values){
 return values.find(n=>n>value)??values[0];
}
function tuneHorizon(a,value){
 a.s.tune=value;
 a.root.style.setProperty('--tune',value);
}
demo('vapor',s=>`<div class="v-sun"></div><span class="v-city"></span>
 <div class="v-type"><button data-act="next" aria-label="${waveStations[s.n][0]}，下一电台"><b>${waveStations[s.n][0]}</b></button>
  <button data-act="prev" aria-label="${radioLabel(s.n)}，上一电台"><span>${ic('ChevronLeft')}${radioLabel(s.n)}<i aria-hidden="true"></i></span></button></div>
 ${btn('<span class="v-grid"></span>','horizon','移动光源与网格透视中心','v-floor')}`,{count:3,
 action(a,act,el,e){
  if(act!=='horizon')return false;
  const old=a.s.tune??0;
  const pos=e.detail?Math.round(posOf(e,el)[0]*80)-40:nextLevel(old,[-25,0,25]);
  tuneHorizon(a,pos===old?(old?0:25):pos);
 },
 on:{keydown(a,e){
  if(e.target.dataset.act!=='horizon')return;
  const value=valueFromKey(e,a.s.tune??0,-40,40);
  if(value!=null)tuneHorizon(a,value);
 }}
});
function setMonoContrast(a,value){
 a.s.contrast=value;
 a.root.style.setProperty('--contrast',value+'%');
 a.find('output').textContent=value+'%';
}
demo('mono',s=>`<div class="mono-left"><small>STUDY　 /　 0${s.n+1}</small><b>Mono<br>form.</b>
 ${btn('Contrast <output>'+(s.contrast??130)+'%</output>','contrast','调整黑白照片对比度')}</div>
 ${btn(photo([2,0,3,1][s.n],'full'),'next','下一张黑白作品','mono-photo')}`,{count:4,
 action(a,act){
  if(act!=='contrast')return false;
  setMonoContrast(a,nextLevel(a.s.contrast??130,[60,100,130,165,200]));
 },
 on:{keydown(a,e){
  if(e.target.dataset.act!=='contrast')return;
  const value=valueFromKey(e,a.s.contrast??130,60,200,5);
  if(value!=null)setMonoContrast(a,value);
 }}
});
function herbBranch(){
 return sv('120 165',`<g stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><path d="M49 166Q44 103 74 28M57 107 32 78M65 63 40 48M53 129Q69 100 98 92"/>${[[65,54,-20,1],[64,57,52,1],[58,84,-58,1.1],[57,97,28,1],[48,129,-42,1.3],[67,112,67,1],[53,150,50,1.22],[43,151,-65,.84]].map(([x,y,r,k],i)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')"><path d="M0 2Q-26-13 0-50Q21-28 0 2" fill="currentColor" opacity="'+(.59+(i%3)*.18)+'"/><path d="M0 1Q-4-21 0-44M-1-11 7-24M-2-17 -11-28" stroke="#f6fad9" stroke-width=".9"/></g>').join('')}</g>`,'botanic')
}
demo('organic',s=>{
 const [title,cn,taste,,temp,seconds]=instances.get('organic').teas[s.n];
 const label=s.brew?(seconds?seconds+' 秒':'点茶'):cn;
 const art=s.brew?
  '<span class="tea-cup">'+leafBowl(s.n,!s.n).replaceAll('id="leaf-','id="'+s.uid+'-leaf-').replaceAll('#leaf-','#'+s.uid+'-leaf-')+'</span>':
  '<i class="herb-sun"></i>'+teaSprig(s.n).replace('leaf-shoot','botanic');
 return `<div class="tea-info"><span>${ic('Leaf')} Leaf &amp; Co.</span><strong>${title}</strong>
  <small>${label}　·　${temp}°C</small>${s.brew?`<div class="tea-notes">${taste}</div>`:''}
  <div class="swabs" role="group" aria-label="选茶">${['#35593b','#ac632c','#6b935b'].map((color,i)=>btn('<span style="background:'+color+'"></span>','pick-'+i,['抹茶','乌龙','煎茶'][i],i===s.n?'picked':'',i===s.n)).join('')}</div></div>
  ${btn(art,'brew',s.brew?'返回茶叶插画':'查看'+cn+'冲泡方式','tea-art',!!s.brew)}`;
},{mount(api){restoreStudyCover(api)},action(a,act){
 if(act!=='brew')return false;
 a.s.brew=!a.s.brew;a.redraw();
 move(a,'.tea-cup,.botanic',{opacity:[0,1],scale:[.88,1]},300);
}});
demo('pop',s=>btn(sv('360 216','<path d="'+burstPath(180,108,[68,59,77][s.n],106,[13,9,18][s.n],-.1)+'" transform="translate(-87,1) scale(1.48 1)" stroke="#14111f" stroke-width="4" stroke-linejoin="round" fill="var(--pop-color)"/>','pop-burst')+'<b>'+['WOW!','POP!','YAY!'][s.n]+'</b>','next','换一句漫画拟声词','full pop-cta'),{count:3,action(a,act,el,e){
 const [x,y]=e.detail?posOf(e,el):[.5,.5];
 a.cancel();a.s.n=(a.s.n+1)%3;a.redraw();
 if(softMotion.matches)return;
 const hit=a.find('.pop-cta');
 for(let i=0;i<8;i++){
  const spark=document.createElement('i'),angle=Math.PI*(i+.15)/4;
  spark.className='pop-spark';
  spark.style.left=x*100+'%';spark.style.top=y*100+'%';
  hit.append(spark);
  const dx=Math.cos(angle)*22,dy=Math.sin(angle)*22;
  move(a,spark,{translate:['0 0',dx+'cqw '+dy+'cqw'],scale:[.35,1,.25],opacity:[1,1,0]},450);
 }
 a.later(()=>a.all('.pop-spark').forEach(node=>node.remove()),480);
}});
demo('aurora',()=>'<div class="aur-sky"><div class="aur-light"></div></div>'+btn('<b>Breathe</b>','next','开始模拟呼吸节奏','',false),{action(a){
 a.cancel();a.step(1-a.s.n);a.find('button').setAttribute('aria-pressed',!!a.s.n);a.find('button').setAttribute('aria-label',a.s.n?'暂停节奏':'开始模拟呼吸节奏');
 if(a.s.n){a.s.started=Date.now();delete a.s.paused}
 else a.s.paused=Date.now()-a.s.started;
 let n=0;function breath(){a.find('b').textContent=['Inhale','Exhale'][n%2];n++;a.later(breath,3000)}
 if(a.s.n)breath();else a.find('b').textContent='Breathe'
}});
demo('retro',s=>{
 const pc=s.app==='pc',title=pc?'Computer':'Trip.txt — Notepad';
 const text=s.note??'WEEKEND PLAN\n08:15　Old town\n10:30　Photo walk';
 const windowBody=pc?`<div class="oscontent osfiles">
  <div>${ic('HardDrive')}<span>Notebook (C:)<i style="--used:${text.length/240*100}%"></i><small>1 file　·　${text.length} / 240 chars</small></span></div>
  ${btn(ic('FileText')+'Trip.txt','open','打开 Trip.txt')}</div>`:
  `<textarea class="oscontent" aria-label="旅行记事本" spellcheck="false" rows="3" maxlength="240" placeholder="Write a note…">${esc(text).replace(/^\n/,'\n\n')}</textarea>`;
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
},{mount(api){restoreStudyCover(api)},action(a,act){
 const s=a.s,field=a.find('textarea');
 if(field)s.caret=[field.selectionStart,field.selectionEnd,field.scrollTop];
 if(act==='open'||act==='computer'){s.app=act==='open'?'notes':'pc';s.n=0;s.closed=false}
 else if(act==='max')s.n=1-s.n;
 else if(act==='close'){s.closed=true;s.n=2}
 else if(s.n===2)s.n=s.previous??0;
 else{s.previous=s.n;s.n=2}
 a.redraw(s.n===2?(s.closed?'open':'restore'):'max');
 const next=a.find('textarea');
 if(next&&s.caret){next.setSelectionRange(s.caret[0],s.caret[1]);next.scrollTop=s.caret[2]}
},on:{input(a,e){if(e.target.matches('textarea'))a.s.note=e.target.value}}});
function galleryFloors(n,rooms=[0,1,2]){
 // Keep the centre of the full stack fixed as floors are added.
 return fills(n,i=>slab(i,i===n-1,-12.25+(n-1)*3.5,rooms[i]??0));
}
function slab(i,roof=false,offset=0,room){
 const trees=roof?`<path d="M23 42l5.5-2.7 4 2-5.5 2.8z" stroke="none" fill="#766ecd" opacity=".22"/>
   <path d="M25 42v-4m4.6 2v-5" stroke-width=".85"/>
   <path d="M22.8 38l2.2-5 2.2 5v1L25 40l-2.2-1zM27.2 36l2.4-5 2.4 5v1l-2.4 1-2.4-1z" fill="#62c9ad" stroke-width=".6"/>
   <path d="M25 34v5l1.6-.8zM29.6 32v5l1.8-.8z" fill="#268877" stroke="none"/>
   <path d="M40 46l5-2.5m-7 1.5 5-2.5m-7 1.5 5-2.5" transform="translate(3 -1)" stroke-width=".55"/>`:'';
 const furnishing=room===1?'<path d="M23 41v3m5-1v3m4-5v2M22 40l5-2.5 5 2.5-5 2.5Z" fill="#fff2c4"/><path d="M22 40v1l5 2.5 5-2.5v-1" fill="#f9a969"/>':
  '<path d="M22 44v-7l8-4v7Z" fill="#fff9dd"/><path d="M22 44l-1-.5v-7l1 .5" fill="#a9a4ec"/>'+
  (room===3?'<path d="M22 40.5l8-4M24 36v6m2-7v6m2-7v6" stroke-width=".5"/>':'<path d="M24 41v-3l4-2v3Z" fill="#f48454"/>');
 const feature=!roof?'':room===2||room==null?trees:furnishing;
 const windows=fills(4,j=>'<path d="M'+(39+j*4)+' '+(51.3-j*2)+'l2.2-1.1v1.5l-2.2 1.1z" fill="#c9fbef" stroke="none"/>');
 const color=room==null?['#a99afa','#95e6da','#fff','#a89cff','#ffa87c'][i]:['#bcaaff','#ffe0a9','#94e8d1','#ffb9b5'][room];
 return '<g stroke="#4a40a1" stroke-width=".7" stroke-linejoin="round" transform="translate(0 '+(offset-i*7)+')"><path d="M16 42L36 32 56 42 36 52Z" fill="'+color+'"/><path d="M16 42V46L36 56V52Z" fill="#9890e6"/><path d="M36 52V56L56 46V42Z" fill="#5e54bb"/><path d="M22 42 36 35 50 42 36 49Z" stroke-dasharray="1 1" fill="none" opacity=".55"/>'+windows+feature+'<path class="slab-add" d="M33 41h6M36 38v6" stroke-width="1.35" stroke-linecap="round"/></g>'
}
// The artwork advances one step, its number goes back. Arrow keys stop at the ends.
function artworkSteps(initial,min,max,render){
 function change(a,delta,wrap=false){
  let value=(a.s.value??initial)+delta;
  if(wrap)value=value>max?min:value<min?max:value;
  a.s.value=Math.min(max,Math.max(min,value));
  render(a,a.s.value);
 }
 return {
  action(a,act){change(a,['more','plus'].includes(act)?1:-1,true)},
  on:{keydown(a,e){
   const jump={Home:min,End:max}[e.key];
   if(!e.key.startsWith('Arrow')&&jump==null)return;
   e.stopPropagation();e.preventDefault();
   change(a,jump==null?['ArrowUp','ArrowRight'].includes(e.key)?1:-1:jump-(a.s.value??initial));
  }}
 };
}
demo('isometric',s=>{
 const n=s.value??3;
 return sv('100 62.5',galleryFloors(n,s.rooms),'full')+btn('','more',n===5?'已到五层，返回一层':'轻点屋顶加一层','iso-stack')+
  btn('<b>0'+n+'</b><small>'+(n===1?'Layer':'Layers')+'</small>','less',n===1?'已到一层，返回五层':'减少一层','iso-tools');
},{mount(api){restoreStudyCover(api)},...artworkSteps(3,1,5,(a,n)=>{
 a.find('svg').innerHTML=galleryFloors(n,a.s.rooms);
 a.find('small').textContent=n===1?'Layer':'Layers';
 a.find('b').textContent='0'+n;
 a.find('.iso-stack').setAttribute('aria-label',n===5?'已到五层，返回一层':'轻点屋顶加一层');
 a.find('.iso-tools').setAttribute('aria-label',n===1?'已到一层，返回五层':'减少一层');
 move(a,'svg g:last-child',{opacity:[.45,1]},150);
})});
demo('hand',s=>{
 const studio=instances.get('hand'),v=s.n?1:2;
 const note=sv('120 55','<path stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" d="M115 16Q92 66 6 6L28 5M6 6L13 25"/>');
 return btn(`<span class="wed-thumb">${studio.art(v)}</span><span class="wed-scribble">${studio.sign}<b>${s.n?'添个邮包':'红邮包！'}</b>${note}</span>`,
  'next',s.n?'《鲸鱼邮差》铅笔稿，翻到定稿':'《鲸鱼邮差》定稿，翻到铅笔稿','wed-flip');
},{action(a){
 a.step(1-a.s.n);a.redraw();
 move(a,'.wed-thumb',{transform:['perspective(500px) rotateY(-26deg)','perspective(500px) rotateY(0)']},260);
}});
const foilLabel=checked=>checked?'还原镭射票面':'模拟验票，切换镭射角度';
const foilGesture=dragStudy({
 target:'.foil-card',
 press(a,e,act,el){
  a.step(1-a.s.n);
  el.setAttribute('aria-pressed',!!a.s.n);
  el.setAttribute('aria-label',foilLabel(a.s.n));
 }
});
demo('holo',s=>btn(`<div class="between"><b>Holo Pass</b>${ic('Aperture')}</div>
 <span>ADMIT ONE / A–08</span><i></i><b class="foil-stamp">${ic('Check')} 已验票</b>
 <small>STUDIO 03　 /　ALL ACCESS</small>`,'next',foilLabel(s.n),'foil-card',!!s.n),{
 action:foilGesture.action,
 on:{
  ...foilGesture.on,
  pointermove(a,e){
   foilGesture.on.pointermove(a,e);
   if(softMotion.matches)return;
   const [x,y]=posOf(e,a.root);
   a.root.style.setProperty('--hx',x*100+'%');
   a.root.style.setProperty('--hy',y*100+'%');
  },
  pointerleave(a){
   a.root.style.removeProperty('--hx');
   a.root.style.removeProperty('--hy');
  }
 }
});
demo('cyber',()=>`<div class="cyber-box"><span class="between"><b>SYS / 004</b><i>ONLINE</i></span><div class="sensor" aria-hidden="true">
  <svg viewBox="0 0 320 150" preserveAspectRatio="none"><path d="M80 35 237 65 171 117Z" stroke="currentColor" fill="none" stroke-dasharray="4 5"/></svg>
  <span>01</span><span>02</span><span>03</span><i></i>
 </div><h3 role="status">3 DEVICES</h3>${btn('SCAN '+ic('ArrowRight'),'scan','开始模拟扫描')}</div>`,{action(a){
 a.s.scanned=true;
 a.cancel();a.root.classList.remove('scan-match','scanning');void a.root.offsetWidth;a.root.classList.add('scanning');a.find('h3').textContent='SCANNING…';
 const complete=()=>{a.root.classList.remove('scanning');a.root.classList.add('scan-match');a.find('h3').textContent='MATCH_100%'};
 if(softMotion.matches)complete();else a.later(complete,1150);
}});

demo('riso',s=>btn('<span>02—09<br>PRINT FAIR</span><strong>Riso<br>club.</strong><i></i><em></em>','plus','朱红版右移一毫米','riso-plate')+
 btn((s.value??1)+' mm','minus','朱红版左移一毫米','riso-offset'),artworkSteps(1,-8,8,(a,n)=>{
  a.root.style.setProperty('--mis',n+'cqw');
  a.find('.riso-offset').textContent=n+' mm';
 }));
demo('blueprint',()=>`<div class="blue-top between">${btn('TECH / FIG. 03','guides','显示尺寸标注','',true)}<output>ƒ/2.8</output></div>${sv('100 62.5','<g stroke="currentColor" stroke-width=".42" stroke-linejoin="round"><path d="M22 22h9l6-6h22l7 6h11a2 2 0 0 1 2 2v22H20V24q0-2 2-2M20 28h19M59 28h20M39 22h19"/><circle cx="49" cy="34" r="12"/><circle cx="49" cy="34" r="9"/><g transform="translate(49 34)"><g class="iris"><circle r="8.6" fill="#9dd6ff" opacity=".35"/><circle class="blue-stop" r="6" fill="#103373"/>'+fills(8,i=>'<path d="M0 -6L5 -7" transform="rotate('+i*45+')" />')+'</g></g><path d="M25 22v-3h7v3M65 32h9v5h-9z"/><g class="blue-guides" stroke="#9dd6ff" stroke-width=".3"><path d="M15 16H9M15 46H9M12 16V46M20 49V56M79 49V56M20 53H79M20 51l1.6 4M79 51l-1.6 4"/><path d="M14 34H91M49 10v41" stroke-dasharray="1 1"/><g fill="#cee7ff" stroke="none" font-size="3.5" font-family="monospace"><text x="43" y="59">118 mm</text><text transform="translate(8 36) rotate(-90)">60 mm</text></g></g></g>','blue-camera')}${btn('','next','调节光圈，当前 ƒ/2.8','blue-focus')}`,{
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
demo('memphis',s=>`<div class="mem-pattern"><i class="mem-dots"></i><i class="mem-cone"></i><i class="mem-ring"></i>${btn('','shape','星形装饰','mem-dot',!!s.star)}${sv('65 20','<path d="M0 10Q5-2 10 10T20 10T30 10T40 10T50 10T60 10" stroke="currentColor" stroke-width="3"/>','mem-curve')}</div><button class="mem-center" data-act="next" aria-label="在帆布袋上试印另一组图案">
 <svg viewBox="0 0 220 226" aria-hidden="true"><path d="M69 73V48C69 0 151 0 151 48V73" fill="none" stroke="#231a32" stroke-width="13"/>
 <path d="M69 73V48C69 0 151 0 151 48V73" fill="none" stroke="#fff7da" stroke-width="8"/>
 <path d="M26 60H194L203 209H17Z" fill="#fff4d3" stroke="#231a32" stroke-width="4"/>
 ${fills(9,j=>'<g transform="translate('+(58+(j%3)*52)+' '+(91+Math.floor(j/3)*44)+') rotate('+(j*19)+')">'+['<circle r="15" stroke="#ffa617" stroke-width="9" fill="none"/>','<path d="M-21 2q6-16 13 0t14 0t14 0" fill="none" stroke="#008891" stroke-width="8"/>','<path d="M0-21 6-7 21-6 10 4 14 20 0 11-14 20-10 4-21-6-6-7Z" fill="#ff608a" stroke="#21192e" stroke-width="2"/>'][(s.n+j*2+Math.floor(j/3))%3]+'</g>')}
 </svg></button>`,{count:3,action(a,act,el){
 if(act!=='shape')return false;
 a.s.star=!a.s.star;
 el.setAttribute('aria-pressed',a.s.star);
 move(a,el,{scale:[.6,1.24,1],rotate:['0deg','90deg']},290);
},after(a){
 a.all('i,.mem-curve').forEach((el,i)=>move(a,el,{transform:['rotate(-45deg) scale(.4)','none']},360,{delay:i*35,fill:'backwards'}))
}});
function placeSticker(a,el,x,y){
 const w=a.root.clientWidth,h=a.root.clientHeight;
 // Keep the rotated corners inside the card, including a little space for hover.
 const bounds=el.getBoundingClientRect();
 function position(v,origin,span,size,extent){
  const inset=Math.max(0,(extent*1.08-size)/2)+1;
  return Math.max(inset,Math.min(span-size-inset,origin+v*w/100));
 }
 const left=position(x,el.offsetLeft,w,el.offsetWidth,bounds.width);
 const top=position(y,el.offsetTop,h,el.offsetHeight,bounds.height);
 el.style.translate=`${(left-el.offsetLeft)/w*100}cqw ${(top-el.offsetTop)/w*100}cqw`;
}
function liftSticker(a,el){
 a.s.layer=(a.s.layer||3)+1;
 el.style.zIndex=a.s.layer;
}
demo('maximal',()=>`<b>OUT<br>LOUD!</b>`+['YES!',`<svg viewBox="-76 -76 152 152" aria-hidden="true" fill="#17151b" stroke="#17151b" stroke-width="5" paint-order="stroke fill">${instances.get('maximal').flower()}</svg>`,'FRESH'].map((label,i)=>
 btn(label,'pick-'+i,'置顶'+['YES','星花','FRESH'][i]+'贴纸，可拖动或用方向键移动','mx '+['one','two','three'][i])).join(''),dragStudy({
 target:'.mx',
 press(a,e,act,el){
  liftSticker(a,el);move(a,el,{scale:[1,1.2,1]},400);
 },
 move(a,d){
  if(!d.el){
   d.el=a.all('.mx').find(el=>el.hasPointerCapture(d.id));
   if(!d.el)return;
   liftSticker(a,d.el);
   const [x,y]=d.el.style.translate.split(' ').map(parseFloat);
   d.start=[x||0,y||0];
  }
  placeSticker(a,d.el,d.start[0]+d.dx,d.start[1]+d.dy);
 },
 finish(a,d,cancel){if(cancel&&d.el)placeSticker(a,d.el,...d.start)},
 keys(a,key){
  const el=document.activeElement;
  if(!el.matches('.mx'))return;
  const [x,y]=el.style.translate.split(' ').map(parseFloat);
  liftSticker(a,el);
  placeSticker(a,el,(x||0)+(key==='Left'?-4:key==='Right'?4:0),(y||0)+(key==='Up'?-4:key==='Down'?4:0));
 }
}));
demo('luxury',s=>{
 const scents=instances.get('luxury').scents,[name,,...notes]=scents[s.n];
 return `<div class="frag-text"><small>MAISON</small><b>${name}</b><span>${s.open?notes.join(' · '):'EAU DE PARFUM'}</span>
  <div class="swabs" role="group" aria-label="选择香水">${scents.map(([k,color],i)=>btn('<i style="--foil:'+color+'"></i>','pick-'+i,['金色','银色','玫瑰金'][i]+'，'+k,s.n===i?'picked':'',s.n===i)).join('')}</div></div>
  ${btn(`<i></i><b>${name[0]}</b><small>PARIS</small>`,'cap',s.open?'合上瓶盖':'打开瓶盖查看香调','bottle',!!s.open)}`;
},{mount(api){restoreStudyCover(api)},action(a,act){
 if(act!=='cap')return false;
 a.s.open=!a.s.open;a.redraw();
 const path=['none','translate(2cqw,-5cqw) rotate(5deg)','translate(10cqw,-4cqw) rotate(18deg)'];
 move(a,'.bottle i',{transform:a.s.open?path:path.reverse()},310);
}});
demo('nordic',()=>`<div class="lamp-words"><small>Studio　/　01</small><b>Luna.</b><span>Table Lamp</span>
 ${btn('<output>80%</output>','brightness','调节台灯亮度')}</div>
 <button class="tablelamp" data-act="next" aria-pressed="true" aria-label="台灯开关"><div class="lamp-floor"></div><div class="lamp-pole"></div><div class="lamp-top"></div></button>`,{
 action(a,act){
  if(act==='brightness')setLamp(a,nextLevel(a.s.level??80,[20,40,60,80,100]));
  else if(act==='next')setLamp(a,a.s.n?(a.s.lastLight||80):0);
  else return false;
 },
 on:{keydown(a,e){
  if(e.target.dataset.act!=='brightness')return;
  const value=valueFromKey(e,a.s.level??80,0,100);
  if(value!=null)setLamp(a,value);
 }}
});
function setLamp(a,level){
 a.s.level=level;
 if(level)a.s.lastLight=level;
 a.step(level?0:1);
 a.find('.tablelamp').setAttribute('aria-pressed',!!level);
 a.find('output').textContent=level+'%';
 a.root.style.setProperty('--light',level/100);
}
demo('aero',()=>`<div class="aero-land"><div class="aero-hill"></div><div class="aero-hill lower"></div><div class="aero-rays"></div><div class="aero-rain"></div></div>${btn(ic('CloudSun')+ic('CloudRain'),'next','切换晴雨','drop-button')}${fills(3,i=>btn('','bubble-'+i,'戳破第'+(i+1)+'个水泡','aero-bubble'))}`,{stable:true,action(a,act,el){
 if(!act.startsWith('bubble-'))return false;
 el.classList.toggle('drift');
 move(a,el,[{scale:1},{scale:1.28,opacity:0,offset:.23},{scale:0,opacity:0,offset:.24},{scale:1,opacity:1}],530);
}});
function paperForest(){
 // Silhouettes share a paper sheet. Local roots overlap the cut edge at every pan distance.
 const pines=[[2,44,13],[9,44,8],[14,46,15],[20,47,9],[25,49,11],[30,51,6],[73,54,8],[78,52,6],[96,49,11],[101,49,15]];
 const woods=pines.map(([x,y,h])=>`<path transform="translate(${x} ${y}) scale(${h/10})" d="M0 -10 -1.9 -6 -1 -6.3 -2.7 -3 -1.5 -3.4 -3.1 -.5 -.65 -1.1V3H.65V-1.1L3.1 -.5 1.5 -3.4 2.7 -3 1 -6.3 1.9 -6Z"/>`).join('');
 return `<g class="paper-grove" fill="var(--p4)">${woods}
  <path d="M81 52V43H79L86 37 89 39.6V37H91V41.2L93 43H91V52Z"/>
  <path d="M83 43h2.2v2.2H83ZM87 43h2.2v2.2H87ZM85 47h2v3h-2Z" fill="var(--lit)"/>
 </g>`
}
function paperValley(){
 const stars=fills(17,i=>`<path transform="translate(${6+i*47%89} ${3+i*13%16}) scale(${.4+i%4*.19})" d="M0 -2 .55 -.5 2 0 .55 .5 0 2 -.55 .5 -2 0 -.55 -.5Z"/>`);
 return sv('100 62.5',`<circle cx="55" cy="26" r="14" fill="var(--orb)"/>
  <g class="paper-night">${stars}<path class="paper-moon" d="M55 8a14 14 0 1 0 14 14 13 13 0 0 1-14-14Z"/></g>`+[
 'M-4 10Q18 9 40 35C56 49 63 14 104 13V65H-4Z',
 'M-3 17Q15 18 26 31T64 34Q87 22 103 18V65H-3Z',
 'M-2 31Q13 19 36 36T68 42Q86 31 101 32V65H-2Z',
 'M-3 36Q14 30 38 44T85 43Q96 36 103 40V65H-3Z',
 'M-4 42C29 37 36 65 73 52Q94 44 104 46V65H-4Z'
 ].map((d,i)=>(i===4?paperForest():'')+'<path fill="var(--p'+i+')" d="'+d+'"/>').join('')+'<path class="paper-birds" stroke="var(--p4)" stroke-width=".6" d="M30 11q2 -1 4 1 1 -2 4 -2M37 17q1.5 -.5 2.5 1 1-1.5 2.5-1.5"/>','full paper-layers')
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
demo('paper',()=>btn(paperValley(),'next','点击切换昼夜，左右拖动或按方向键移动纸层','full'),{stable:true,...slideArtwork('button',(a,x)=>{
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
   icoBtn('ArrowLeft','up','返回'+groups[s.n])+'<small>'+groups[s.n]+'　/</small><b>'+folder[0]+'</b><small>'+folder[1]+' 项</small>':
   '<b>'+groups[s.n]+'</b>'+icoBtn(s.list?'LayoutGrid':'List','list',s.list?'切换为网格':'切换为列表');
 const body=folder?
   `<div class="flu-recent"><small>最近项目</small>${folder.slice(3).map((name,j)=>'<div>'+btn(ic(folder[2])+name,'file-'+j,'选择'+name,'',s.selected===j)+'</div>').join('')}</div>`:
   `<div class="flu-folders ${s.list?'simple':''}">${files.map(([name,count],i)=>btn(ic('Folder')+name+(s.list?'<small>'+count+' 项</small>':''),'folder-'+i,'打开'+name+'，'+count+'项')).join('')}</div>`;
 return `<div class="fluent-screen"><div class="flu-left">${nav}</div><div class="flu-right"><div class="between">${heading}</div>${body}</div></div>`;
},{action(a,act){
 const s=a.s;
 if(act==='list')s.list=!s.list;
 else if(act.startsWith('file-'))s.selected=Number(act.slice(5));
 else if(act==='up'){const i=s.folder;delete s.folder;a.redraw('folder-'+i);return}
 else if(act.startsWith('folder-')){s.folder=Number(act.slice(7));s.selected=0;a.redraw('up');return}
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
const balanceLabel=(period,point)=>period===2?'Day '+point.label.slice(-2):point.label;
function showBalance(a,event,preview){
 const plot=a.find('.market-chart'),slider=a.find('input');
 const t=a.s.n,n=preview??+slider.value,x=n/slider.max*340;
 const model=instances.get('dark'),point=model.ledger(t).points[n],y=89-point.height*81;
 const value='$'+model.money(point.total),label=balanceLabel(t,point);
 if(event?.type==='input'||event?.type==='click')a.s.probe=n;
 if(!a.find('.price-probe'))plot.insertAdjacentHTML('beforeend','<span class="price-probe" aria-hidden="true"><b><small></small><span></span></b></span>');
 const probe=a.find('.price-probe');
 plot.style.setProperty('--at',x/350*100+'%');
 probe.style.top=y+'%';
 probe.dataset.align=x<85?'left':x>258?'right':'center';
 probe.classList.toggle('below',y<46);
 a.find('.price-probe small').textContent=label;
 a.find('.price-probe b span').textContent=value;
 if(preview==null)slider.setAttribute('aria-valuetext',label+' '+value);
}
function hideBalance(a){
 if(!a.find('.price-probe'))return;
 if(a.find('input').matches(':focus-visible'))showBalance(a);
 else a.find('.price-probe').remove();
}
demos.get('dark').on={
 input:showBalance,
 click(a,e){if(e.target.matches('input'))showBalance(a,e)},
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
  // Hover previews must not move the keyboard cursor or the guide's selected day.
  showBalance(a,e,Math.round((e.clientX-r.left)/r.width*slider.max));
 }
};

