/* Interactive motion studies. Playback starts with a user action. */
const speed=a=>Number(a.view.style.getPropertyValue('--speed'))||1;
function move(a,el,frames,ms=650,opts={}){
 if(typeof el==='string')el=a.find(el);
 if(!el||softMotion.matches&&!a.inspect)return;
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
function savedPlaceMap(){
 // The same contour interval wraps both hilltops. The marker stays clear of the saved state.
 const hill=fills(11,i=>'<path transform="scale('+(1+i*.34).toFixed(2)+')" d="M-7 0C-7 -6 -2 -8 4 -5S8 0 8 4 1 6 -3 5 -7 4 -7 0Z" vector-effect="non-scaling-stroke"/>');
 return sv('100 62.5','<g stroke="#0f886d" stroke-width="1" opacity=".16"><g transform="translate(15 6) rotate(32)">'+hill+'</g><g transform="translate(95 57) rotate(147)">'+hill+'</g></g><path d="M-5 52Q14 39 29 48T52 42L59 29Q66 9 80 12" stroke="#087864" stroke-opacity=".4" stroke-width=".7" stroke-dasharray="1.5 1.5"/><circle cx="80" cy="12" r="3.2" fill="#eafff6" stroke="#118868" stroke-width=".6"/><circle cx="80" cy="12" r="1.3" fill="#118868"/>','full saved-map')
}
motion('ripple',()=>savedPlaceMap()+btn(ic('Bookmark')+'<b>收藏地点</b>','play','点击产生涟漪并收藏地点','water-btn',false),(a,act,el,e)=>{
 const b=a.find('.water-btn'),[x,y]=e?.detail?posOf(e,b):[.5,.5],r=document.createElement('span');
 r.style.left=x*100+'%';r.style.top=y*100+'%';r.className='water-disc';b.append(r);
 a.step(1-a.s.n);
 b.setAttribute('aria-pressed',!!a.s.n);
 b.setAttribute('aria-label',a.s.n?'取消收藏地点':'点击产生涟漪并收藏地点');
 b.querySelector('b').textContent=a.s.n?'已收藏':'收藏地点';
 if(softMotion.matches&&!a.inspect){r.remove();return}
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
motion('stagger',()=>`<div class="between in-head"><b>团队动态</b>${playButton('重播消息入场','RotateCcw')}</div><div class="in-stack">${['陆宁接受了邀请','配色方案等待评审','修改已自动保存'].map((label,i)=>'<div class="in-item"><i>'+ic(['Users','Palette','Check'][i])+'</i><b>'+label+'</b><small>'+[1,3,6][i]+' 分钟前</small></div>').join('')}</div>`,a=>{
 a.all('.in-item').forEach((el,i)=>{
  el.getAnimations().forEach(anim=>anim.cancel());
  move(a,el,[{opacity:0,transform:'translate(12cqw,4cqw) scale(.86)'},{opacity:1,transform:'translate(0) scale(1)'}],570,{delay:i*155*speed(a),fill:'backwards'})
 })
});
motion('morph',()=>{
 const choices=['圆角方块','水滴','圆形'].map((label,i)=>btn('<i></i>'+label,'shape-'+i,'','morph-'+i,i===0));
 const shape=btn('<span></span>'+ic('Sparkles'),'play','切换图形','morph-shape');
 return `<div class="morph-grid">${shape}<i></i><i></i><i></i><i></i></div>
  <div class="morph-options" role="group" aria-label="目标轮廓">${choices.join('')}</div>`;
},(a,act)=>{
 const next=act.startsWith('shape-')?+act.slice(6):(a.s.n+1)%3;
 if(next===a.s.n)return;
 const el=a.find('.morph-shape'),style=getComputedStyle(el);
 const old=style.borderRadius,rotate=style.rotate==='none'?'0deg':style.rotate;
 a.s.morph?.cancel();
 a.step(next);
 a.all('.morph-options button').forEach((button,i)=>button.setAttribute('aria-pressed',i===next));
 const turn=el.classList.toggle('turned');
 // A half turn swaps opposite corners. Keep the pointed corner at top right.
 const end=turn?'180deg':'360deg';
 const start=(parseFloat(rotate)%360)+'deg';
 a.s.morph=move(a,el,[{borderRadius:old,rotate:start},{borderRadius:style.borderRadius,rotate:end}],850,{easing:'cubic-bezier(.65,-.16,.28,1.25)'});
});
function landscape(){
 // Viewport x=20…120. All three layers bleed past both ends of the longest drag.
 const city=fills(27,i=>{
  const x=i*5.5,h=6+(i*13%11)+(i>11&&i<17?7:0);
  const lights=fills(Math.floor(h/3),j=>
   `<path d="M${x+.8} ${40-3*j}h1.2m.55 0h1.2" stroke="${(i+j)%3?'#ffe497':'#b97783'}" stroke-width=".8"/>`);
  return `<path d="M${x} 44v-${h}h5.1v${h}Z" fill="${i%2?'#c3706d':'#ab6272'}"/>${lights}`;
 });
 const far=`<path d="M0 44 23 30 32 32 55 24 66 32 79 23 84 28 102 21 112 28 128 18 140 27V63H0Z" fill="#e78c6a"/>
  <path d="M70 45 71 16 72 45M68 21h6l-1 3h-4Z"/>${city}
  <path d="M0 42H140V64H0Z" fill="#d0817b"/>
  <path d="M0 45H140M11 48H46M81 46h43M91 48h27M66 50h37" fill="none" stroke="#ffc684" stroke-width="1.2"/>`;
 const viaduct=fills(6,i=>`<path d="M${i*24} 62V40h24V62h-3V55a9 9 0 0 0-18 0V62Z"/>`);
 const wire=`<path d="M-4 16q20 4 40 0 27 6 54 2 29 5 54 0M0 19q20 4 36 0 27 6 54 2 29 5 54 0" stroke="#623f59" stroke-width=".38" fill="none"/>`;
 const windows=fills(7,i=>`<rect x="${i*5.4+3}" y="3.5" width="4.4" height="5.8" rx=".4" fill="${i%3?'#ffd492':'#ffedbc'}"/><path d="M${i*5.4+3} 5h4.4" stroke="#6a565a" stroke-width=".3"/>`);
 const car=`<g transform="translate(47 26)">
   <path d="M13 0l5-4h-6L7 0M10 -4h10" fill="none" stroke="#4b3a54" stroke-width=".45"/>
   <rect x=".8" width="42" height="3" rx="1.2" fill="#432f43"/><rect y="1.5" width="44" height="11.5" rx="1.4" fill="#fbe5ae"/>
   <rect y="3" width="44" height="7" fill="#53425b"/>${windows}
   <path d="M0 10h44v2.4Q44 13 43 13H1q-1 0-1-1Z" fill="#ce3e2b"/>
   <path d="M9 13v-3m26 0v3" stroke="#481f33" stroke-width=".4"/>
   <path d="M6 13h5m23 0h5" stroke="#362137" stroke-width="1.5"/><circle cx="43" cy="11.5" r=".65" fill="#fffcd3"/>
  </g>`;
 const mid=wire+viaduct+'<path d="M0 39.6H140V41H0ZM35 15h1v25h-1ZM90 16h1v24h-1Z"/>'+car;
 const near=fills(18,i=>`<path d="M${i*8} 49h.85v9H${i*8}Z"/>`)+
   '<path d="M0 48h140v1.5H0ZM0 54H140V64H0ZM18 55V23H16V21H23V23H21V55ZM115 55V17H117V55Z"/>'+
   '<path d="M106 19q1-6 10-6v6M106 19h3" stroke="currentColor" fill="none" stroke-width=".85"/>'+
   '<path fill="#fff5b1" d="M104 19h5l-1.4 2h-2Z"/>';
 return '<span class="land-sun"></span>'+[far,mid,near]
  .map((art,i)=>sv('140 63','<g fill="currentColor">'+art+'</g>','range range'+i)).join('')
}
function panTram(a,f){
 a.all('.land-sun,.range').forEach((el,i)=>{el.style.translate=(Math.max(-1,Math.min(1,f))*[1,3,6,10][i])+'cqw 0'})
}
motion('parallax',()=>btn(landscape()+'<span class="land-text">夕照电车</span><span class="land-hint">'+ic('MoveHorizontal')+' 左右拖动</span>','play','横向拖动电车与城市或点按往返','full landscape'),a=>{
 if(a.s.dragged){a.s.dragged=false;return}
 a.step(1-a.s.n);
 a.all('.land-sun,.range').forEach((el,i)=>{
  const d=[1.5,4,8,13][i];
  el.getAnimations().forEach(anim=>anim.cancel());
  move(a,el,[{translate:'0cqw'},{translate:d+'cqw'},{translate:-d+'cqw'},{translate:'0cqw'}],1850,{easing:'ease-in-out'})
 })
},{
 pointerdown(a,e){
  if(!e.isPrimary||e.button!==0)return;
  a.all('.land-sun,.range').forEach(el=>el.getAnimations().forEach(anim=>anim.cancel()));
  a.s.x=e.clientX;a.s.pointer=e.pointerId;a.s.dragged=false;a.view.setPointerCapture(e.pointerId)
 },
 pointermove(a,e){
  if(a.s.x==null||a.s.pointer!==e.pointerId)return;
  const delta=(e.clientX-a.s.x)/a.root.clientWidth;
  if(Math.abs(delta)>.03)a.s.dragged=true;
  if(!softMotion.matches)panTram(a,delta*1.7)
 },
 pointerup(a,e){if(a.s.pointer===e.pointerId){a.s.x=null;panTram(a,0)}},
 pointercancel(a,e){if(a.s.pointer===e.pointerId){a.s.x=null;a.s.dragged=false;panTram(a,0)}}
});
motion('flip',()=>btn('<span lang="en"><small>ENGLISH　/　01</small><b>Serenity</b><em>/səˈrenəti/</em>'+ic('RotateCw')+'</span><span><small>释义　/　01</small><b>宁静</b><em>平和而安宁的状态</em>'+ic('RotateCw')+'</span>','play','Serenity，翻转查看释义','wordcard',false),a=>{
 a.step(1-a.s.n);
 const card=a.find('.wordcard');
 card.setAttribute('aria-pressed',!!a.s.n);
 card.setAttribute('aria-label',a.s.n?'宁静，平和而安宁的状态，翻转查看英文':'Serenity，翻转查看释义');
});
const revealFrame=i=>photo(i,'full')+'<b class="reveal-label" data-index="0'+(i+1)+'  /  04">'+journeys[i]+'</b>';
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
 a.step((a.s.n+1)%lines.length);if(softMotion.matches&&!a.inspect)return stop();
 a.s.busy=true;control.innerHTML=ic('SkipForward');control.setAttribute('aria-label','立即显示');line.textContent='';
 Array.from(lines[a.s.n]).forEach((c,i)=>a.later(()=>line.textContent+=c,i*90*speed(a)));
 a.later(stop,lines[a.s.n].length*90*speed(a))
});
function interpolate(a,from,to,el,format,ms=800){
 a.cancel();
 const draw=progress=>{el.textContent=format(Math.round(from+(to-from)*(1-(1-progress)**3)))};
 if(a.inspect){a.inspect.draw=t=>draw(Math.min(t/ms,1));return}
 const start=performance.now(),duration=ms*speed(a);
 a.s.finishInterpolation=()=>{a.cancel();draw(1);delete a.s.finishInterpolation};
 function frame(){
   const progress=softMotion.matches?1:Math.min(1,(performance.now()-start)/duration);
   draw(progress);
   if(progress<1)a.later(frame,16);
   else delete a.s.finishInterpolation;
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
const skStories=[
 ['山间的清晨','薄雾沿着茶垄慢慢散开。','一束光落在山腰。',3,'林舟'],
 ['海边来信','白帆掠过礁石旁的树影。','风从港口吹来。',1,'阿棠'],
 ['门洞里的光','墙面在午后浮出金色。','转角藏着一小片天。',2,'白榆'],
 ['雪线之上','山顶的一抹橙色慢慢退去。','营地刚刚醒来。',0,'陈夏']
];
motion('shimmer',s=>{
 const [title,lead,tail,index,author]=skStories[s.n];
 return `<article class="sk-card">
   <div class="between"><b>旅途札记</b>${playButton('重新加载','RefreshCw')}</div>
   <div class="sk-body">
    <div class="sk-pic">${photo(index,'full')}</div>
    <div class="sk-info">
     <div class="sk-author"><i>${author[0]}</i><span>${author} · ${[5,4,3,6][s.n]} 分钟</span></div>
     <b>${title}</b><span>${lead}</span><span>${tail}</span>
    </div>
   </div>
 </article>`
},a=>{
 a.cancel();a.root.classList.add('loading');a.find('.sk-body').setAttribute('aria-busy','true');
 a.later(()=>{a.root.classList.remove('loading');a.s.n=(a.s.n+1)%4;a.redraw()},1300*speed(a))
});

function particles(a,count,hearts){
 if(softMotion.matches&&!a.inspect)return;
 const random=a.inspect?.random||Math.random;
 const colors=['#ff9526','#f36382','#6542ef','#2bba90','#5dacfb','#ffe862'];
 for(let i=0;i<count;i++){
  const span=document.createElement('i'),dir=i/count*Math.PI*2,r=12+random()*12;
  span.className='particle';span.style.backgroundColor=colors[i%colors.length];a.root.append(span);
  let fn=hearts
    ?[{translate:'0 0',rotate:dir+'rad',scale:0},{translate:Math.cos(dir)*r+'cqw '+Math.sin(dir)*r+'cqw',scale:1.3,opacity:1,offset:.58},{translate:Math.cos(dir)*r*1.3+'cqw '+Math.sin(dir)*r*1.3+'cqw',scale:.12,opacity:0}]
    :Array.from({length:21},(_,k)=>{const u=k/20;return{translate:u*r*2.6*Math.cos(dir)+'cqw '+(54*u*u-(.54+Math.abs(Math.sin(dir)))*u*55)+'cqw',rotate:(dir*2+k*.52)+'rad',opacity:Math.min(1,4-4*u)}});
  const d=hearts?600:850+random()*580;
  move(a,span,fn,d,{easing:hearts?'ease-out':'linear'});a.later(()=>span.remove(),d*speed(a)+12);
 }
}
function clearBurst(a,target){
 a.cancel();
 a.all('.particle').forEach(p=>p.remove());
 a.find(target).getAnimations().forEach(track=>track.cancel());
}
function awardRays(){
 const burst=fills(14,i=>{
  const a=i/14*Math.PI*2,x=50+34*Math.cos(a),y=31.25+20*Math.sin(a);
  return `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${Math.round(i*360/14)})" d="M0 0h${i%2?3:5}"/>`
 });
 return sv('100 62.5','<g stroke-linecap="round" stroke="#eda343" stroke-width="1.2">'+burst+'</g><g fill="#e18228"><path d="m22 11 1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1ZM77 45l.75 2 2 .75 -2 .75 -.75 2 -.75 -2 -2 -.75 2 -.75Z"/></g>','full award-rays')
}
motion('confetti',()=>awardRays()+btn(ic('Trophy')+'<b>Complete</b>','play','完成并庆祝','finish-btn'),a=>{
 clearBurst(a,'button');
 a.step(1-a.s.n);a.find('b').textContent=a.s.n?'You did it!':'Complete';particles(a,44,false);
 move(a,'button',[{scale:.91},{scale:1.14},{scale:1}],470)
});
motion('like',()=>btn(ic('Heart')+'<span>128</span>','play','点赞或取消','heart-button',false),a=>{
 clearBurst(a,'svg');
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
 if(softMotion.matches&&!a.inspect)a.all('.ribbon').forEach((r,i)=>r.style.transform='translateX('+(a.s.n?-12:0)+'%)');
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
function resetTilt(a){a.find('.tilt-pass').style.cssText=''}
motion('tilt',()=>btn('<span class="between"><b>Studio</b>'+ic('Sparkles')+'</span><strong>MEMBER</strong><span class="between mono">No. 0088 <i>∞</i></span>','play','倾斜会员卡','tilt-pass'),a=>{
 const card=a.find('.tilt-pass'),from=getComputedStyle(card).transform;
 a.s.tilt?.cancel();
 a.step(1-a.s.n);
 // An implicit endpoint follows the current pointer pose, or the CSS rest angle.
 a.s.tilt=move(a,card,[{transform:from},{transform:'rotateX(-14deg) rotateY(22deg)'},{transform:'rotateX(18deg) rotateY(-18deg)'},{}],1350,{easing:'ease-in-out'})
},{pointermove:tiltMotion,pointerleave:resetTilt,pointercancel:resetTilt,focusout:resetTilt,pointerup(a,e){if(e.pointerType==='touch')resetTilt(a)}});
const goalNames=['阅读','练习','笔记'];
const goalStart=[65,42,80];
motion('progress',()=>{
 const tracks=goalStart.map((value,i)=>{
  const circle=`cx="50" cy="50" r="${45-i*10}" stroke-width="7"`;
  return `<g class="ring-goal goal-${i}"><circle ${circle} stroke="currentColor" opacity=".15"/>
    <circle class="progress-arc" ${circle} stroke="currentColor" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100-value}"/></g>`
 });
 const options=goalNames.map((name,i)=>btn(`<i></i>${name}<em>${goalStart[i]}%</em>`,'goal-'+i,'','goal-'+i,i===0));
 return btn(sv('100 100',tracks.join(''),'full')+'<b>65%</b><small>阅读</small>','play','增加阅读完成进度','ring-btn')+
  `<div class="ring-values" role="group" aria-label="选择目标">${options.join('')}</div>`;
},(a,act)=>{
 const values=a.s.values??=goalStart.slice(),index=a.s.goal??0;
 const number=a.find('b'),ring=a.find('.ring-btn');
 if(act.startsWith('goal-')){
  const selected=+act.slice(5);
  if(index===selected)return;
  a.s.finishInterpolation?.();
  a.s.goal=selected;
  a.all('.ring-values button').forEach((el,i)=>el.setAttribute('aria-pressed',i===selected));
  number.textContent=values[selected]+'%';
  ring.querySelector('small').textContent=goalNames[selected];
  ring.setAttribute('aria-label','增加'+goalNames[selected]+'完成进度');
  return;
 }
 const from=Number.parseInt(number.textContent),target=values[index]===100?0:Math.min(100,values[index]+20);
 values[index]=target;
 a.all('.ring-goal')[index].classList.toggle('is-empty',target===0);
 a.all('.progress-arc')[index].style.strokeDashoffset=100-target;
 const label=a.all('.ring-values em')[index];
 interpolate(a,from,target,number,x=>label.textContent=x+'%',780);
});
motion('bounce',()=>btn(sv('320 200',`<circle fill="#fff7cf" cx="84" cy="65" r="33"/>
    <path fill="#e39d59" opacity=".44" d="M0 157V99H22V82H45V120H68V116H89V139H126V157ZM209 157V133H233V127H252V136H306V109H320V157Z"/>
    <g stroke="#ba652d" fill="none" opacity=".46"><path d="M0 156H320M0 134H320M0 141H320M0 148H320M0 132V156M22 132V156M44 132V156M66 132V156M88 132V156M110 132V156M132 132V156M154 132V156M176 132V156M198 132V156M220 132V156M242 132V156M264 132V156M286 132V156M308 132V156"/></g>
    <path fill="#e6a256" d="M0 155H320V162H0z"/>
    <path d="M268 159V78" stroke="#884329" stroke-width="5"/>
    <path d="M251 159H285" stroke="#884329" stroke-width="6"/>
    <rect x="236" y="46" width="64" height="47" rx="4" fill="#fff1cb" stroke="#a9502a" stroke-width="3"/>
    <path d="M255 87V68H281V87" stroke="#d97733" stroke-width="2.3"/>
    <g stroke="#fff5d9" stroke-width="1.6"><path d="M253 90L260 112H276L283 90M258 90L275 111M268 90L279 104M277 90L260 111M268 90L257 104M256 100H280"/></g>
    <ellipse cx="268" cy="89" rx="16" ry="3.2" fill="#c65126" stroke="#8d331a" stroke-width="1.5"/>
    <path d="M0 190H320M123 161L82 200M197 161L238 200M18 162H302M67 162C58 170 60 177 71 183M253 162C262 170 260 177 249 183" stroke="#fff0bd" stroke-width="2"/>`,'bounce-court')+'<span class="ball-shadow"></span><span class="rubber-ball"></span>','play','让小球弹跳','full bounce-board'),a=>{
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
const posterTitles=['巡游','回响','折线','潮汐'];
function slidePrint(i){
 const ink=['#171928','#18392b','#faf4df','#d3e7ff'][i],stock=['#ffb637','#c3e283','#3533ac','#00645c'][i];
 const shape=[
  ()=>fills(6,j=>`<path d="M${-22+j*22} 64l${24-j} -67h13L${-2+j*22} 64Z"/>`)+'<circle cx="75" cy="22" r="17" fill="#ff5032"/>',
  ()=>fills(9,j=>`<ellipse cx="57" cy="${30+j*1.1}" rx="${44-j*4}" ry="${38-j*3.6}" stroke-width="1.9" stroke="currentColor" fill="none"/>`),
  ()=>fills(8,j=>`<path d="M${j*14} -4v12l-10 9 10 10-10 10 10 11-10 9" stroke="currentColor" stroke-width="4.5" fill="none"/>`),
  ()=>fills(8,j=>`<path d="M-4 ${j*7}q18-14 36 0t36 0 36 0" stroke="currentColor" stroke-width="2" fill="none"/>`)+'<circle fill="#ff7859" cx="36" cy="19" r="13"/>'
 ][i]();
 return `<span class="photo full" aria-hidden="true" style="background:${stock};color:${ink}">${sv('100 48',shape,'full')}<em>0${i+1}</em></span>`;
}
motion('slide',s=>`<div class="slide-track">${slidePrint(s.n)}</div><div class="between slide-arrows"><b>版画 · ${posterTitles[s.n]}</b><span>${arrowPair()}</span></div>`,(a,act)=>{
 const dir=act==='prev'?-1:1,old=a.s.n;
 a.s.n=(old+dir+4)%4;a.redraw();
 a.find('.slide-track').insertAdjacentHTML('afterbegin',slidePrint(old));
 const [first,second]=a.all('.photo');
 move(a,first,[{translate:'0'},{translate:-dir*100+'%'}],620,{easing:'ease-in-out'});
 move(a,second,[{translate:dir*100+'%'},{translate:'0'}],620,{easing:'ease-in-out'});
});
motion('easing',()=>{
 const labels=['匀速','加速','减速','缓入缓出'];
 const paths=['M1 26 58 2','M1 26C25 26 58 2 58 2','M1 26C1 26 34 2 58 2','M1 26C25 26 34 2 58 2'];
 const lines=labels.map((name,i)=>{
  const curve=sv('60 28',`<path d="${paths[i]}" fill="none" stroke-width="3" stroke="currentColor"/>`);
  return `<div class="row ease-line" style="--dot:${['#b698ff','#63e5d7','#f6cd68','#ffa2c3'][i]}"><span>${curve}${name}</span><div><b></b></div></div>`
 });
 return `<div class="between ease-top"><b>缓动曲线</b><small>1.45 s</small>${playButton()}</div>${lines.join('')}`;
},a=>{
 const end=a.s.n?'0%':'100%',from=a.s.n?'100%':'0%';a.step(1-a.s.n);
 a.all('.ease-line b').forEach((el,i)=>{el.style.left=end;move(a,el,[{left:from},{left:end}],1450,{easing:['linear','ease-in','ease-out','ease-in-out'][i]})})
});
motion('wave',()=>`<div class="wave-rack">
 <section><div class="wave-bars">${fills(37,i=>'<span style="--h:'+(7+Math.abs(Math.sin(i*.45))*10+Math.cos(i*7.1)*4)+'cqw;--i:'+i+';--c:hsl('+(260+i*3)+' 99% 77%)"></span>')}</div><b>波形</b></section>
 <section><div class="wave-level">${fills(9,i=>'<i style="--i:'+i+';--rest:'+(.22+.73*Math.abs(Math.cos(i*.81)))+'"></i>')}</div><b>电平</b></section>
 </div>${playButton('播放波形')}`,a=>{
 a.step(1-a.s.n);
 const toggle=a.find('[data-act=play]');
 toggle.innerHTML=ic(a.s.n?'Pause':'Play');
 toggle.setAttribute('aria-label',a.s.n?'暂停波形':'播放波形');
 toggle.setAttribute('aria-pressed',!!a.s.n);
});
function chatCup(){
 return sv('64 64',`<circle cx="32" cy="32" r="31" fill="#ee9650"/>
  <g stroke="#392711" stroke-width="2.4" stroke-linecap="round">
   <path fill="#fff2dc" d="M41 27Q59 24 55 35Q54 42 43 43L43 38Q54 35 49 32H42Z"/>
   <path fill="#fffaf0" d="M11 24Q12 54 28 54Q46 55 46 24Z"/>
   <ellipse fill="#643d27" cx="28.5" cy="24" rx="17.5" ry="5.5"/>
   <path stroke="#ffdbab" d="M19 24C20 20 36 21 37 24Q36 27 27 24"/>
   <path stroke="#fff3de" d="M24 15Q19 13 23 9M33 15Q28 13 32 8"/>
   <path d="M21 36v2m14-2v2m-10 3q3 4 6 0"/>
  </g>`,'cup-face')
}
motion('loader',()=>`<div class="chat-wait">
 <span>周六一起去喝咖啡？</span>
 <div>${chatCup()}${btn('<span class="load-dots" aria-hidden="true"><i></i><i></i><i></i></span><b>查看回复</b>','play','模拟接收回复','load-button')}</div>
 <small role="status">点气泡，试试接收消息</small>
 </div>`,a=>{
 a.cancel();
 const button=a.find('button'),status=a.find('small');
 a.step(1);a.find('b').textContent='正在输入';
 button.setAttribute('aria-busy','true');
 status.textContent='等待对方回复…';
 a.later(()=>{
  a.step(2);a.find('b').textContent='十点，老地方见！';
  button.setAttribute('aria-busy','false');
  status.textContent='已收到回复，点气泡重播';
 },1900*speed(a))
});
