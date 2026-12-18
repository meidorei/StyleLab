/* Interactive motion studies. Playback starts with a user action. */
const speed=a=>Number(a.view.style.getPropertyValue('--speed'))||1;
function move(a,el,frames,ms=650,opts={}){
 if(typeof el==='string')el=a.find(el);
 if(!el||softMotion.matches)return;
 return el.animate(frames,{duration:ms*speed(a),easing:'cubic-bezier(.22,.75,.25,1)',...opts});
}
function motion(id,view,perform,on={}){
 const play=(a,act='play',el=null,e=null)=>perform(a,act,el,e);
 demo(id,view,{action:play,play:a=>play(a),on});
}
function posOf(e,node){
 const box=node.getBoundingClientRect();
 return [Math.min(1,Math.max(0,(e.clientX-box.x)/box.width)),Math.min(1,Math.max(0,(e.clientY-box.y)/box.height))];
}
const playButton=(label='播放效果',icon='Play',cls='motion-play')=>icoBtn(icon,'play',label,cls);
motion('spring',()=>`<div class="spring-wrap">${btn('<span class="spring-handle">'+ic('Check')+'</span>','play','切换弹簧开关','spring-track',true)}<span class="spring-state">ON</span></div>`,a=>{
 const ball=a.find('.spring-handle'),off=a.s.n===0,previous=a.s.spring;
 let from=off?153:0,scale=1;
 if(previous&&previous.playState!=='finished'){
  const style=getComputedStyle(ball),matrix=new DOMMatrixReadOnly(style.transform);
  const width=parseFloat(style.width);
  if(width){from=100*matrix.m41/width;scale=matrix.a}
  previous.cancel()
 }
 a.step(+off);a.find('.spring-state').textContent=off?'OFF':'ON';
 a.find('button').setAttribute('aria-pressed',!off);
 const target=off?0:153;
 a.s.spring=move(a,ball,[0,1.13,.94,1.026,.991,1].map((p,i)=>({
  transform:'translateX('+(from+(target-from)*p)+'%) scaleX('+[scale,1.04,.97,1.015,.99,1][i]+')',
  offset:[0,.36,.56,.72,.87,1][i],easing:'cubic-bezier(.24,.72,.45,1)'
 })),920,{easing:'linear'});
});
motion('ripple',()=>btn(ic('Bookmark')+'<b>收藏地点</b>','play','点击产生涟漪并收藏地点','water-btn',false),(a,act,el,e)=>{
 const b=a.find('.water-btn'),[x,y]=e?.detail?posOf(e,b):[.5,.5],r=document.createElement('span');
 r.style.left=x*100+'%';r.style.top=y*100+'%';r.className='water-disc';b.append(r);
 a.step(1-a.s.n);
 b.setAttribute('aria-pressed',!!a.s.n);
 b.setAttribute('aria-label',a.s.n?'取消收藏地点':'点击产生涟漪并收藏地点');
 b.querySelector('b').textContent=a.s.n?'已收藏':'收藏地点';
 if(softMotion.matches){r.remove();return}
 move(a,r,[{transform:'translate(-50%,-50%) scale(0)',opacity:.6},{transform:'translate(-50%,-50%) scale(1)',opacity:0}],920,{easing:'ease-out'});
 a.later(()=>r.remove(),930*speed(a))
});
function magnet(a,e){
 if(softMotion.matches)return;
 let [x,y]=posOf(e,a.root);
 a.find('.mag-unit').style.transform='translate('+((x-.5)*66)+'%, '+((y-.5)*62)+'%)';
}
function centerMagnet(a){a.find('.mag-unit').style.transform=''}
motion('magnetic',()=>btn('<span class="mag-unit">'+ic('ArrowUpRight')+'<b>Pull me</b></span>','play','磁吸与回弹','mag-field'),a=>{
 centerMagnet(a);a.step(1-a.s.n);
 move(a,'.mag-unit',[{transform:'translate(0)'},{transform:'translate(42%,-22%) rotate(9deg)',offset:.32},{transform:'translate(-14%,8%) rotate(-4deg)',offset:.61},{transform:'translate(6%,-3%)',offset:.82},{transform:'translate(0)'}],950,{easing:'ease-in-out'})
},{pointermove:magnet,pointerleave:centerMagnet});
motion('stagger',()=>`<div class="between in-head"><b>Updates</b>${playButton('重播消息入场','RotateCcw')}</div><div class="in-stack">${['Invite accepted','Design review','All changes saved'].map((label,i)=>'<div class="in-item"><i>'+ic(['Users','Palette','Check'][i])+'</i><b>'+label+'</b><small>'+[1,3,6][i]+'m</small></div>').join('')}</div>`,a=>{
 a.all('.in-item').forEach((el,i)=>{
  el.getAnimations().forEach(anim=>anim.cancel());
  move(a,el,[{opacity:0,transform:'translate(12cqw,4cqw) scale(.86)'},{opacity:1,transform:'translate(0) scale(1)'}],570,{delay:i*155*speed(a),fill:'backwards'})
 })
});
motion('morph',()=>btn('<span></span>'+ic('Sparkles'),'play','切换图形','morph-shape'),a=>{
 const el=a.find('.morph-shape'),style=getComputedStyle(el);
 const old=style.borderRadius,rotate=style.rotate==='none'?'0deg':style.rotate;
 a.s.morph?.cancel();
 a.step((a.s.n+1)%3);
 const turn=el.classList.toggle('turned');
 // A half turn swaps opposite corners. Keep the pointed corner at top right.
 const end=turn?'180deg':'360deg';
 const start=(parseFloat(rotate)%360)+'deg';
 a.s.morph=move(a,el,[{borderRadius:old,rotate:start},{borderRadius:style.borderRadius,rotate:end}],850,{easing:'cubic-bezier(.65,-.16,.28,1.25)'});
});
function landscape(){
 return '<span class="land-sun"></span>'+[
  'M-12 40 14 25 24 32 51 13 73 31 82 23 103 41 134 22 172 43V70H-12Z',
  'M-10 55 17 32 39 44 74 27 99 45 117 39 148 45 160 66V70H-10Z',
  'M-10 42Q15 33 41 49T90 46L113 34 137 47 155 39V70H-10Z'
 ].map((path,i)=>sv('140 63','<path d="'+path+'" fill="currentColor"/>','range range'+i)).join('')
}
function panMountain(a,f){a.all('.land-sun,.range').forEach((el,i)=>{el.style.translate=(f*[1,3,6,10][i])+'cqw 0'})}
motion('parallax',()=>btn(landscape()+'<span class="land-text">Horizon</span><span class="land-hint">'+ic('MoveHorizontal')+' DRAG</span>','play','拖动山景','full landscape'),a=>{
 if(a.s.dragged){a.s.dragged=false;return}
 a.step(1-a.s.n);a.all('.land-sun,.range').forEach((el,i)=>{const d=[1.5,4,8,13][i];move(a,el,[{translate:'0cqw'},{translate:d+'cqw'},{translate:-d+'cqw'},{translate:'0cqw'}],1850,{easing:'ease-in-out'})})
},{pointerdown(a,e){a.s.x=e.clientX;a.s.dragged=false;a.view.setPointerCapture(e.pointerId)},pointermove(a,e){if(a.s.x==null||softMotion.matches)return;const delta=(e.clientX-a.s.x)/a.root.clientWidth;if(Math.abs(delta)>.03)a.s.dragged=true;panMountain(a,delta*1.7)},pointerup(a){a.s.x=null;panMountain(a,0)},pointercancel(a){a.s.x=null;a.s.dragged=false;panMountain(a,0)}});
motion('flip',()=>btn('<span lang="en"><small>ENGLISH　/　01</small><b>Serenity</b><em>/səˈrenəti/</em>'+ic('RotateCw')+'</span><span><small>释义　/　01</small><b>宁静</b><em>平和而安宁的状态</em>'+ic('RotateCw')+'</span>','play','Serenity，翻转查看释义','wordcard',false),a=>{
 a.step(1-a.s.n);
 const card=a.find('.wordcard');
 card.setAttribute('aria-pressed',!!a.s.n);
 card.setAttribute('aria-label',a.s.n?'宁静，平和而安宁的状态，翻转查看英文':'Serenity，翻转查看释义');
});
const revealFrame=i=>photo(i,'full')+'<b class="reveal-label">'+journeys[i]+'</b>';
motion('reveal',s=>`<div class="reveal-base">${revealFrame(s.n)}</div><div class="mask-unit" aria-hidden="true"></div>${playButton('切换图片','ArrowRight')}`,a=>{
 const current=a.s.n,next=(current+1)%4,top=a.find('.mask-unit'),base=a.find('.reveal-base');
 a.cancel();
 top.getAnimations().forEach(t=>t.cancel());
 base.innerHTML=revealFrame(current);top.innerHTML=revealFrame(next);
 const anim=move(a,top,[{clipPath:'circle(0% at 88% 80%)'},{clipPath:'circle(130% at 88% 80%)'}],960,{fill:'forwards',easing:'cubic-bezier(.7,0,.18,1)'});
 a.step(next);
 const done=()=>{base.innerHTML=revealFrame(next);top.replaceChildren();anim?.cancel()};
 if(anim)a.later(done,970*speed(a));else done();
});
const lines=['Hello, World!','Design in motion.','试试逐字呈现。','Less, but better.'];
motion('typing',()=>`<div class="type-card"><div class="between"><span class="type-lamps"></span>${playButton('开始打字')}</div><div class="console-line"><i>›</i> <span>Hello, World!</span><b></b></div></div>`,a=>{
 const line=a.find('.console-line span'),control=a.find('button');
 const stop=()=>{a.s.busy=false;line.textContent=lines[a.s.n];control.innerHTML=ic('Play');control.setAttribute('aria-label','开始打字')};
 a.cancel();if(a.s.busy)return stop();
 a.step((a.s.n+1)%lines.length);if(softMotion.matches)return stop();
 a.s.busy=true;control.innerHTML=ic('SkipForward');control.setAttribute('aria-label','立即显示');line.textContent='';
 Array.from(lines[a.s.n]).forEach((c,i)=>a.later(()=>line.textContent+=c,i*90*speed(a)));
 a.later(stop,lines[a.s.n].length*90*speed(a))
});
function interpolate(a,from,to,el,format,ms=800){
 a.cancel();let start=performance.now();
 function frame(){
   const progress=softMotion.matches?1:Math.min(1,(performance.now()-start)/(ms*speed(a)));
   el.textContent=format(Math.round(from+(to-from)*(1-(1-progress)**3)));
   if(progress<1)a.later(frame,16);
 }
 frame();
}
motion('counter',()=>`<div class="step-box"><div class="between"><b>${ic('Activity')} Steps</b><span>10,000</span></div><div class="between counter-val">${icoBtn('Minus','less','减少步数')}<strong>6,240</strong>${icoBtn('Plus','more','增加步数')}</div><div class="step-line"><div></div></div></div>`,(a,act)=>{
 const el=a.find('strong'),from=Number(el.textContent.replaceAll(',','')),target=a.s.total??6240;
 a.s.total=act==='less'?Math.max(0,target-1120):Math.min(10000,target+1120);
 if(act==='play'&&target===10000)a.s.total=0;
 a.find('.step-line div').style.width=(a.s.total/100)+'%';
 a.find('[data-act="less"]').disabled=a.s.total===0;a.find('[data-act="more"]').disabled=a.s.total===10000;
 interpolate(a,from,a.s.total,el,n=>n.toLocaleString('en-US'));
});
motion('shimmer',s=>`<div class="sk-card"><div class="between"><b>Discover</b>${playButton('重新加载','RefreshCw')}</div><div class="sk-body"><div class="sk-pic">${photo(s.n,'full')}</div><div class="sk-info"><b>${journeys[s.n]}</b><span>${['雪线上的第一束光','沿着海岸遇见帆影','阳光经过拱门','茶园深处的清晨'][s.n]}</span><span>旅途札记 · ${[5,4,3,6][s.n]} 分钟</span></div></div></div>`,a=>{
 a.cancel();a.root.classList.add('loading');a.find('.sk-body').setAttribute('aria-busy','true');
 a.later(()=>{a.root.classList.remove('loading');a.s.n=(a.s.n+1)%4;a.redraw()},1300*speed(a))
});
const arcPath='M10 44 C20 20 45 54 51 25 S75 9 90 16';
motion('path',()=>btn(sv('100 62.5','<path d="'+arcPath+'" fill="none" stroke="#7698d8" stroke-dasharray="1.4 2" stroke-width=".55"/><circle cx="10" cy="44" r="2" fill="#4164de"/><circle cx="90" cy="16" r="2.2" fill="#4164de"/>','full')+'<span class="plane-dot">'+ic('Plane')+'</span><span class="route-cities between"><b>SHA</b>'+ic('MoveRight')+'<b>TYO</b></span>','play','飞行路径','full flight'),a=>{
 let path=a.find('svg path'),len=path.getTotalLength(),d=a.s.n;
 const frames=Array.from({length:101},(_,i)=>{
   const s=(d?100-i:i)*len/100,p=path.getPointAtLength(s),q=path.getPointAtLength(Math.min(s+.5,len)),r=path.getPointAtLength(Math.max(0,s-.5));
   return{left:p.x+'%',top:p.y/62.5*100+'%',rotate:(45+Math.atan2(q.y-r.y,q.x-r.x)*180/Math.PI+(d?180:0))+'deg'}
 });
 const cities=a.all('.route-cities b');
 cities[0].textContent=d?'TYO':'SHA';cities[1].textContent=d?'SHA':'TYO';
 a.step(1-d);move(a,'.plane-dot',frames,1750,{easing:'ease-in-out'});
});

function particles(a,count,hearts){
 if(softMotion.matches)return;
 const colors=['#ff9526','#f36382','#6542ef','#2bba90','#5dacfb','#ffe862'];
 for(let i=0;i<count;i++){
  const span=document.createElement('i'),dir=i/count*Math.PI*2,r=12+Math.random()*12;
  span.className='particle';span.style.backgroundColor=colors[i%colors.length];a.root.append(span);
  let fn=hearts
    ?[{translate:'0 0',rotate:dir+'rad',scale:0},{translate:Math.cos(dir)*r+'cqw '+Math.sin(dir)*r+'cqw',scale:1.3,opacity:1,offset:.58},{translate:Math.cos(dir)*r*1.3+'cqw '+Math.sin(dir)*r*1.3+'cqw',scale:.12,opacity:0}]
    :Array.from({length:21},(_,k)=>{const u=k/20;return{translate:u*r*2.6*Math.cos(dir)+'cqw '+(54*u*u-(.54+Math.abs(Math.sin(dir)))*u*55)+'cqw',rotate:(dir*2+k*.52)+'rad',opacity:Math.min(1,4-4*u)}});
  const d=hearts?600:850+Math.random()*580;
  move(a,span,fn,d,{easing:hearts?'ease-out':'linear'});a.later(()=>span.remove(),d*speed(a)+12);
 }
}
motion('confetti',()=>btn(ic('Trophy')+'<b>Complete</b>','play','完成并庆祝','finish-btn'),a=>{
 a.step(1-a.s.n);a.find('b').textContent=a.s.n?'You did it!':'Complete';particles(a,44,false);
 move(a,'button',[{scale:.91},{scale:1.14},{scale:1}],470)
});
motion('like',()=>btn(ic('Heart')+'<span>128</span>','play','点赞或取消','heart-button',false),a=>{
 a.step(1-a.s.n);a.find('button').setAttribute('aria-pressed',!!a.s.n);
 a.find('span').textContent=128+a.s.n;
 if(a.s.n)particles(a,14,true);
 move(a,'svg',a.s.n?[{scale:.68},{scale:1.28},{scale:.94},{scale:1}]:[{scale:1},{scale:.87},{scale:1}],a.s.n?520:280)
});
function ribbon(str){
 const text=str+'　✳　'+str+'　✳　';
 return '<div class="ribbon"><span>'+text+'</span><span aria-hidden="true">'+text+'</span></div>'
}
motion('marquee',()=>ribbon('MOTION')+ribbon('STUDIO')+playButton('播放文字滚动'),a=>{
 a.step(1-a.s.n);a.root.classList.add('started');
 a.find('button').innerHTML=ic(a.s.n?'Pause':'Play');a.find('button').setAttribute('aria-label',a.s.n?'暂停滚动':'播放文字滚动');
 if(softMotion.matches)a.all('.ribbon').forEach((r,i)=>r.style.transform='translateX('+(a.s.n?-12:0)+'%)');
});
motion('shared',()=>fills(4,i=>btn(photo(i,'full'),'pic-'+i,'查看'+journeys[i],'shared-item')), (a,act,el)=>{
 if(a.s.current!=null)el=a.all('button')[a.s.current];else if(!el)el=a.find('button');
 const opening=a.s.current==null;
 el.getAnimations().forEach(m=>m.cancel());
 const frame=el.getBoundingClientRect(),bounds=a.root.getBoundingClientRect();
 const index=a.all('button').indexOf(el);
 a.s.current=opening?index:null;
 el.classList.toggle('expanded',opening);
 if(opening)el.insertAdjacentHTML('beforeend','<span class="shared-caption">'+journeys[index]+ic('Minimize2')+'</span>');
 else el.querySelector('.shared-caption')?.remove();
 el.setAttribute('aria-label',opening?'缩小图片':'查看'+journeys[index]);
 a.all('button').forEach(b=>b.inert=opening&&b!==el);
 const dest=el.getBoundingClientRect();
 const spec={transformOrigin:'top left',transform:'translate('+(frame.left-dest.left)+'px,'+(frame.top-dest.top)+'px) scale('+(frame.width/dest.width)+','+(frame.height/dest.height)+')',zIndex:3};
 move(a,el,[spec,{transformOrigin:'top left',transform:'none',zIndex:3}],530,{easing:'cubic-bezier(.3,.78,.25,1)'});
});
motion('indicator',()=>`<div class="mode-tabs"><span class="sliding-tab"></span>${['Sun','Sunset','Moon'].map((name,i)=>btn(ic(name),'pick-'+i,['日间','傍晚','夜间'][i],i===0?'picked':'',i===0)).join('')}</div>`,(a,act)=>{
 const n=act==='play'?(a.s.n+1)%3:Number(act.slice(5));
 a.step(n);a.all('button').forEach((b,i)=>{b.classList.toggle('picked',i===n);b.setAttribute('aria-pressed',i===n)})
});
function tiltMotion(a,e){
 if(softMotion.matches)return;
 const [x,y]=posOf(e,a.root),card=a.find('.tilt-pass');
 card.style.transform='rotateX('+((.5-y)*36)+'deg) rotateY('+((x-.5)*39)+'deg)';
 card.style.setProperty('--sx',x*100+'%');card.style.setProperty('--sy',y*100+'%')
}
motion('tilt',()=>btn('<span class="between"><b>Studio</b>'+ic('Sparkles')+'</span><strong>MEMBER</strong><span class="between mono">No. 0088 <i>∞</i></span>','play','倾斜会员卡','tilt-pass'),a=>{
 a.step(1-a.s.n);
 move(a,'.tilt-pass',['rotateY(0deg)','rotateX(-14deg) rotateY(22deg)','rotateX(18deg) rotateY(-18deg)','rotateX(0deg) rotateY(0deg)'].map(transform=>({transform})),1350,{easing:'ease-in-out'})
},{pointermove:tiltMotion,pointerleave(a){a.find('.tilt-pass').style.cssText=''},pointerup(a,e){if(e.pointerType==='touch')a.find('.tilt-pass').style.cssText=''}});
motion('progress',()=>btn(sv('100 100','<circle cx="50" cy="50" r="42" stroke="#d3ece5" stroke-width="8"/><circle class="progress-arc" cx="50" cy="50" r="42" stroke="#189f84" stroke-width="8" pathLength="100" stroke-linecap="round" stroke-dasharray="100" stroke-dashoffset="35"/>','full')+'<b>65%</b>','play','增加完成进度','ring-btn'),a=>{
 const from=Number.parseInt(a.find('b').textContent),v=a.s.p??65;a.s.p=v===100?0:Math.min(100,v+20);
 a.find('.progress-arc').style.strokeDashoffset=(100-a.s.p);
 interpolate(a,from,a.s.p,a.find('b'),x=>x+'%',780)
});
motion('bounce',()=>btn('<span class="ball-shadow"></span><span class="rubber-ball"></span>','play','让小球弹跳','full bounce-board'),a=>{
 const el=a.find('.rubber-ball');
 a.step(1-a.s.n);
 el.getAnimations().forEach(m=>m.cancel());
 let frames=[],shadow=[];
 const heights=[30,15,6,2,0],times=[0,.31,.64,.86,1];
 for(let i=0;i<4;i++){
   let end=times[i+1],start=times[i],h=heights[i];
   if(i===0){frames.push({offset:0,transform:'translateY(-30cqw)',easing:'ease-in'});shadow.push({offset:0,scale:.68,opacity:.3})}
   else{
    frames.push({offset:start+(end-start)*.48,transform:'translateY(-'+h+'cqw) scale(.96,1.05)',easing:'ease-in'});
    shadow.push({offset:start+(end-start)*.48,scale:1-h/50,opacity:1-h/38})
   }
   frames.push({offset:end-.03,transform:'translateY(0) scale('+(1+h/95)+','+(1-h/105)+')'});
   frames.push({offset:end,transform:'translateY(0) scale(1)',easing:'ease-out'});
   shadow.push({offset:end,scale:1,opacity:1})
 }
 move(a,el,frames,1620,{easing:'linear'});move(a,'.ball-shadow',shadow,1620,{easing:'linear'});
});
motion('slide',s=>`<div class="slide-track">${photo(s.n,'full')}</div><div class="between slide-arrows"><b>${journeys[s.n]}</b><span>${arrowPair()}</span></div>`,(a,act)=>{
 const dir=act==='prev'?-1:1,old=a.s.n;
 a.s.n=(old+dir+4)%4;a.redraw();
 a.find('.slide-track').insertAdjacentHTML('afterbegin',photo(old,'full'));
 const [first,second]=a.all('.photo');
 move(a,first,[{translate:'0'},{translate:-dir*100+'%'}],620,{easing:'ease-in-out'});
 move(a,second,[{translate:dir*100+'%'},{translate:'0'}],620,{easing:'ease-in-out'});
});
motion('easing',()=>`<div class="between ease-top"><b>Timing functions</b>${playButton()}</div>${['Linear','Ease in','Ease out','Ease in-out'].map((n,i)=>'<div class="row ease-line"><span>'+n+'</span><div><b style="--dot:'+['#986df9','#63e5d7','#f6cd68','#ffa2c3'][i]+'"></b></div></div>').join('')}`,a=>{
 const end=a.s.n?'0%':'100%',from=a.s.n?'100%':'0%';a.step(1-a.s.n);
 a.all('.ease-line b').forEach((el,i)=>{el.style.left=end;move(a,el,[{left:from},{left:end}],1450,{easing:['linear','ease-in','ease-out','ease-in-out'][i]})})
});
motion('wave',()=>`<div class="wave-bars">${fills(37,i=>'<span style="--h:'+(3+Math.abs(Math.sin(i*.45))*12+Math.cos(i*7.1)*5+6)+'cqw;--i:'+i+';--c:hsl('+(260+i*4)+' 98% 77%)"></span>')}</div>${playButton('播放波形')}`,a=>{
 a.step(1-a.s.n);a.find('button').innerHTML=ic(a.s.n?'Pause':'Play');a.find('button').setAttribute('aria-label',a.s.n?'暂停波形':'播放波形');
});
motion('loader',()=>btn('<span class="load-dots"><i></i><i></i><i></i></span><b>Load</b>','play','模拟加载','load-button'),a=>{
 a.cancel();a.step(1);a.find('b').textContent='Loading';a.find('button').setAttribute('aria-busy','true');
 a.later(()=>{a.step(2);a.find('b').innerHTML=ic('CircleCheck')+' Done';a.find('button').setAttribute('aria-busy','false')},1900*speed(a))
});
