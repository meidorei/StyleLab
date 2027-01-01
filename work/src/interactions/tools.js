// Local-only editors. Pointer motion and keyboard nudges feed the same model.
function txBar(content){return '<div class="tx-bar">'+content+'</div>'}
function txBtn(act,title,icon='',pressed=null,cls=''){
 return btn((icon?ic(icon):'')+title,act,'','tx-btn '+cls,pressed);
}
function txIcon(act,label,icon){
 return btn(ic(icon),act,label,'tx-btn tx-icon');
}
function txRange(label,value,max=100,min=0,step=1,key='value'){
 return `<input type="range" aria-label="${label}" data-value="${key}" value="${value}" min="${min}" max="${max}" step="${step}">`;
}
function txSurface(body,label,action='pad',cls=''){
 return btn(body,action,label,'tx-plane '+cls);
}
function txPicture(a,body,selector='.tx-drawing'){
 const holder=a.find(selector);
 holder.innerHTML=kScene(body,a.s.uid);
}
function txButtons(a,key){
 for(const b of a.all('.tx-btn[aria-pressed]'))b.setAttribute('aria-pressed',b.dataset.act===key);
}
function txDrag({move,start,end,key,target='.tx-plane',input,on={}}){
 const point=(e,d)=>[640*(e.clientX-d.box.left)/d.box.width,400*(e.clientY-d.box.top)/d.box.height];
 function release(a,e,cancel){
  const d=a.s.pointer;
  if(!d||d.id!==e.pointerId)return;
  delete a.s.pointer;a.root.classList.remove('tx-drag');
  end?.(a,d,cancel,e);
 }
 return {
  pointerdown(a,e){
   const el=e.target.closest(target);
   if(!el||e.button!==0||!e.isPrimary||a.s.pointer)return;
   const d={id:e.pointerId,act:el.dataset.act,el,box:a.root.getBoundingClientRect()};
   [d.x,d.y]=point(e,d);
   if(start?.(a,d,e)===false)return;
   el.setPointerCapture(e.pointerId);
   a.s.pointer=d;a.root.classList.add('tx-drag');
  },
  pointermove(a,e){
   const d=a.s.pointer;
   if(!d||d.id!==e.pointerId)return;
   const [x,y]=point(e,d);
   move?.(a,d,x,y,e);
  },
  pointerup:(a,e)=>release(a,e,false),pointercancel:(a,e)=>release(a,e,true),lostpointercapture:(a,e)=>release(a,e,true),
  keydown(a,e){
   const el=e.target.closest(target);
   if(!el||!key||a.s.pointer||!e.key.startsWith('Arrow'))return;
   e.stopPropagation();e.preventDefault();
   const n=e.shiftKey?10:1;
   key(a,el.dataset.act,e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0,e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0,e);
  },
  input(a,e){input?.(a,e)},...on
 };
}
function txCancel(a){
 cancelAnimationFrame(a.s.animation);
 a.s.animation=null;a.s.run=null;
}
function txAnimate(a,ms,paint,done){
 txCancel(a);
 const start=performance.now(),run={};a.s.run=run;
 if(!a.s.timerRegistered){
  a.onCleanup(()=>txCancel(a));
  a.s.timerRegistered=true;
 }
 const tick=now=>{
  if(!a.root.isConnected)return txCancel(a);
  const t=softMotion.matches||document.hidden?1:kPhase(now-start,0,ms);
  paint(t);
  if(a.s.run!==run)return;
  if(t<1)a.s.animation=requestAnimationFrame(tick);
  else{txCancel(a);done?.()}
 };
 tick(start);
}
async function txCopy(a,el,source){
 if(el.disabled)return;
 try{
  el.disabled=true;
  await navigator.clipboard.writeText(source);
  if(!el.isConnected)return;
  const status=document.createElement('span');
  status.className='tx-copied';status.role='status';status.textContent='已复制';
  el.append(status);
  a.later(()=>{status.remove();el.disabled=false},1200);
 }catch{
  el.disabled=false;
  const entry=document.createElement('div');
  entry.className='tx-manual';
  entry.innerHTML='<label>请手动复制<input readonly aria-label="待复制内容"></label>'+txIcon('close-copy','关闭手动复制','X');
  a.root.append(entry);
  const field=$('input',entry);
  field.value=source;field.focus();field.select();
  const close=()=>{entry.remove();el.focus()};
  entry.addEventListener('click',e=>{if(e.target.closest('button')){e.stopPropagation();close()}});
  entry.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close()}});
 }
}
const txNotices=[['Image','相册已整理','12 张照片已归入「海边」。','#3564ad'],['MessageCircle','小雨回复了你','周六下午三点，在东门见。','#116f60'],['CalendarDays','展览预约成功','已保留两张周末入场券。','#99462b']];
demo('notice-stack',s=>{
 const [icon,title,desc,color]=txNotices[s.n]||['CheckCheck','处理完了','所有通知都已读。','#116f60'];
 return `<div class="tx-notices">
  <div class="between"><strong>通知</strong><span>${3-s.n} 条未读</span></div>
  <div class="tx-pack">${fills(Math.max(0,2-s.n),i=>`<i style="--level:${2-s.n-i}"></i>`)}
   <div class="tx-message"><b style="background:${color}">${ic(icon)}</b>
    <span role="status"><strong>${title}</strong>${desc}</span>${s.n<3?txBtn('read','已读'):''}</div></div>
  <button type="button" data-act="undo" ${s.n?'':'disabled'}>${ic('Undo2')}撤销</button></div>`;
},{action(a,k){
 if(k==='read'&&a.s.n<3)a.s.n++;
 else if(k==='undo'&&a.s.n)a.s.n--;
 else return;
 a.redraw(a.s.n===3?'undo':'read');
 if(!softMotion.matches)a.find('.tx-message').animate([{translate:k==='read'?'0 12%':'-35% 0',opacity:.55},{translate:'0 0',opacity:1}],{duration:310,easing:'cubic-bezier(.19,.85,.4,1)'});
}});
function txEmote(i){
 const eye=(x,y)=>kCircle(x,y,4.4,'#362029');
 const ink='#362029',heart=kPath('M0 4C-14 -11 -25 7 0 21C25 7 14 -11 0 4Z','#d4344b');
 const eyes=i===1?[-15,15].map(x=>kGroup('translate('+x+' -13) scale(.75)',heart)).join(''):
  i===2?kPath('M-23 -5q8 -10 15 0M8 -5q8 -10 15 0','none',ink,4):eye(-15,-7)+eye(15,-7);
 const mouth=[kPath('M-15 10Q0 30 15 10','none',ink,5),kPath('M-14 10Q0 29 14 10Z',ink),
  kPath('M-20 6Q0 43 20 6Z',ink),kCircle(0,15,9,ink),kPath('M-15 21Q0 4 15 21','none',ink,5)][i];
 const body=kGroup('translate(50 50)',kCircle(0,2,44,'#e3932e')+kCircle(0,-1,44,'#ffcd4f')+
  kPath('M-31 -20Q-22 -35 -6 -36','none','#fff2a8',5)+eyes+mouth+
  (i===4?kPath('M-22 0Q-38 20 -22 20Q-6 20 -22 0','#62b8f0'):''));
 return sv('100 100',body);
}
demo('reaction-dock',s=>`<div class="tx-reactions">
 <strong>周六一起去看展吗？</strong>
 <div>${['喜欢','心动','好笑','惊喜','难过'].map((v,i)=>{
  const selected=s.n===i+1,total=[19,8,14,3,2][i]+Number(selected);
  return btn(txEmote(i)+'<span>'+total+'</span>'+(selected?'<em>'+v+' +1</em>':''),'react-'+i,v+'回应，'+total+' 次','',selected)
 }).join('')}</div></div>`,
 {action(a,k){const v=Number(k.slice(6))+1;a.s.n=a.s.n===v?0:v;a.redraw(k)}});
function txPoster(a,align=true){
 const s=a.s,r=65*s.zoom;
 const axis=(val,mid,lo,hi)=>[lo,mid,hi].find(n=>Math.abs(n-val)<=9)??val;
 s.x=kClamp(Math.round(s.x),48+r,592-r);s.y=kClamp(Math.round(s.y),26+r,300-r);
 if(align&&s.snap){s.x=axis(s.x,320,64+r,576-r);s.y=axis(s.y,163,42+r,284-r)}
 const cross=(x,y,dx,dy)=>kPath('M'+x+' '+y+'l'+dx+' '+dy,'none','#00616c',2.5,'stroke-dasharray="7 6"');
 const lines=s.snap?([64+r,320,576-r].includes(s.x)?cross(s.x===320?320:s.x<320?64:576,9,0,305):'')+
  ([42+r,163,284-r].includes(s.y)?cross(31,s.y===163?163:s.y<163?42:284,578,0):''):'';
 const shape=kGroup('translate('+s.x+' '+s.y+') scale('+s.zoom+')',
  fills(12,i=>kGroup('rotate('+30*i+')',kRect(-12,-65,24,70,'#f45738',12)))+kCircle(0,0,22,'#f5e5c7'));
 txPicture(a,kRect(0,0,640,400,'#d9d4c8')+kRect(32,10,576,306,'#f5e5c7',8)+
  kText('Forma',60,167,106,'#142943',900)+kPath('M65 203H576','none','#142943',3)+
  kText('春季海报展',66,262,27,'#142943')+kText('04.18',570,262,26,'#142943',700,'end')+shape+
  kRect(s.x-r,s.y-r,r*2,r*2,'none',0,'stroke="#185bba" stroke-width="2"')+
  [-1,1].map(dx=>[-1,1].map(dy=>kRect(s.x+dx*r-5,s.y+dy*r-5,10,10,'#fff',0,'stroke="#185bba" stroke-width="2"')).join('')).join('')+lines);
 a.find('output').textContent=Math.round(100*s.zoom)+'%';
 a.find('[data-act=snap]').setAttribute('aria-pressed',s.snap);
 a.find('[data-act=undo]').disabled=!s.history.length;
 a.find('[data-act=plus]').disabled=s.zoom>=1.4;a.find('[data-act=minus]').disabled=s.zoom<=.6;
 a.find('.tx-plane').setAttribute('aria-label','图案中心 '+s.x+'，'+s.y+'，方向键移动');
 a.step(s.history.length);
}
const txRemember=s=>({x:s.x,y:s.y,zoom:s.zoom});
function txRecord(s,before){
 if(s.x===before.x&&s.y===before.y&&s.zoom===before.zoom)return;
 s.history.push(before);if(s.history.length>32)s.history.shift();
}
demo('snap-board',()=>txSurface('<span class="tx-drawing"></span>','移动海报上的花形')+
 txBar(txBtn('snap','吸附','Target',true)+txIcon('minus','缩小','Minus')+'<output></output>'+txIcon('plus','放大','Plus')+txIcon('undo','撤销变换','Undo2')),{
 mount(a){Object.assign(a.s,{x:495,y:116,zoom:1,history:[],snap:true});txPoster(a)},
 action(a,k){
  const s=a.s,prev=txRemember(s);
  if(k==='undo'){const step=s.history.pop();if(step)Object.assign(s,step)}
  else if(k==='snap')s.snap=!s.snap;
  else if(k==='plus'||k==='minus')s.zoom=kClamp(Math.round((s.zoom+(k==='plus'?.2:-.2))*10)/10,.6,1.4);
  else return;
  txPoster(a,k!=='undo');
  if(k!=='undo'){txRecord(s,prev);txPoster(a,false)}
 },
 on:txDrag({
  start(a,d){d.before=txRemember(a.s)},
  move(a,d,x,y){a.s.x=d.before.x+x-d.x;a.s.y=d.before.y+y-d.y;txPoster(a)},
  end(a,d,cancel){if(cancel)Object.assign(a.s,d.before);else txRecord(a.s,d.before);txPoster(a,false)},
  key(a,k,dx,dy){
   const s=a.s,prev=txRemember(s);
   s.x+=dx;s.y+=dy;txPoster(a,false);txRecord(s,prev);txPoster(a,false);
  }
 })
});
function txCurveUI(ease){
 return '<div class="tx-drawing"></div>'+[1,2].map(i=>btn('','arm-'+i,'控制点 '+i+'，拖动或按方向键','tx-grip')).join('')+
 txBar((ease?txBtn('run','试跑','Play'):txBtn('flip','镜像','ArrowRightLeft'))+txBtn('copy',ease?'复制缓动':'复制路径','Copy',null,'tx-main'));
}
function txCurveModel(ease){
 const start=ease?[60,270]:[63,227],stop=ease?[368,64]:[574,84];
 const ink=ease?'#472bac':'#98f4c5',muted=ease?'#7b72af':'#9dbecb';
 const num=x=>+x.toFixed(2);
 function css(s){
  return 'cubic-bezier('+s.pts.flatMap(([x,y])=>[num((x-60)/308),num((270-y)/206)]).join(', ')+')';
 }
 function draw(a){
  const s=a.s,[l,r]=s.pts,d='M'+start+' C'+l+' '+r+' '+stop;
  const guide=(u,v)=>kPath('M'+u+'L'+v,'none',muted,2.6)+kCircle(...u,8,ink);
  const base=ease?kRect(0,0,640,400,'#f4f2ff')+kRect(60,64,308,206,'#e4defc',3)+
   fills(5,i=>kPath('M60 '+(64+i*51.5)+'H368M'+(60+i*77)+' 64V270','none','#c3b8f1',1.4))+
   kPath('M60 270L368 64','none',muted,2,'stroke-dasharray="6 8"')+
   kText('进',22,82,22,ink,600,'middle')+kText('度',22,108,22,ink,600,'middle')+kText('时间',385,277,22,ink)+
   kRect(428,148,161,9,'#d6cbff',5)+kCircle(433,152,19,'#ef593c','class="tx-runner"')+
   kText(css(s),320,315,22,'#382682',600,'middle'):
   kRect(0,0,640,400,'#152936')+kDotField('#365161',23)+'<g class="tx-path-code">'+kText(d,320,310,21,'#cdf5e9',500,'middle')+'</g>';
  txPicture(a,base+'<g class="tx-handle-curve">'+guide(start,l)+guide(stop,r)+kPath(d,'none',ink,7)+'</g>');
  s.pts.forEach(([x,y],i)=>{
   const handle=a.find('[data-act=arm-'+(i+1)+']');
   handle.style.left=x/6.4+'%';handle.style.top=y/4+'%';
   handle.setAttribute('aria-label','控制点 '+(i+1)+'，坐标 '+x+'，'+y+'。方向键调整');
  });
  s.source=ease?css(s):d;
 }
 function set(a,i,x,y){
  a.s.pts[i]=[kClamp(Math.round(x),ease?60:26,ease?368:614),kClamp(Math.round(y),29,266)];
  draw(a);a.step(1);
 }
 return {
  mount(a){a.s.pts=ease?[[132,120],[252,64]]:[[180,37],[414,260]];draw(a)},
  action(a,k,el){
   if(k==='copy')return txCopy(a,el,a.s.source);
   if(k==='flip'){a.s.pts=a.s.pts.map(([x,y])=>[x,300-y]);draw(a);a.step(1-a.s.n)}
   if(k==='run'){
    const dot=a.find('.tx-runner');dot.getAnimations().forEach(t=>t.cancel());
    dot.setAttribute('cx',584);
    if(!softMotion.matches)dot.animate([{transform:'translateX(-151px)'},{transform:'translateX(0)'}],{duration:1050,easing:css(a.s)});
    a.step(1);
   }
  },
  on:txDrag({target:'.tx-grip',
   start(a,d){d.i=Number(d.act.slice(-1))-1;d.before=a.s.pts[d.i];d.step=a.s.n},
   move(a,d,x,y){set(a,d.i,d.before[0]+x-d.x,d.before[1]+y-d.y)},
   end(a,d,cancel){if(cancel){a.s.pts[d.i]=d.before;draw(a);a.step(d.step)}},
   key(a,k,dx,dy){const i=Number(k.slice(-1))-1,[x,y]=a.s.pts[i];set(a,i,x+dx,y+dy)}
  })
 };
}
demo('path-editor',()=>txCurveUI(false),txCurveModel(false));
demo('curve-lab',()=>txCurveUI(true),txCurveModel(true));
// Orbit a real three-dimensional model. Project every vertex from the current camera.
function txIsland(yaw,tilt,zoom){
 const rad=Math.PI/180,co=Math.cos(yaw*rad),si=Math.sin(yaw*rad),ct=Math.cos(tilt*rad),st=Math.sin(tilt*rad);
 const faces=[],sea=[];
 // Leave room for the flag even at maximum zoom, without making the camera
 // bounce vertically as the flag crosses the viewing axis.
 const top=(x,y)=>580*(y*ct-x*st)/(580-x*ct-y*st);
 const center=Math.max(164,10+zoom*Math.max(top(-19,121),top(19,121),top(-40,117)));
 function project([x,y,z]){
  const h=x*si+z*co,depth=h*ct+(y-58)*st,k=zoom*580/(580-depth);
  return [320+k*(x*co-z*si),center-k*((y-58)*ct-h*st),depth];
 }
 function face(points,fill,group=faces){
  const verts=points.map(project),depth=verts.reduce((v,p)=>v+p[2],0)/points.length;
  const d='M'+verts.map(v=>v[0].toFixed(2)+' '+v[1].toFixed(2)).join('L')+'Z';
  group.push({depth,svg:kPath(d,fill,fill,.85)});
 }
 function solid(x,y,z,bottom,top,h,colors,n=4,rotation=Math.PI/4,group=faces){
  const rim=(r,e)=>Array.from({length:n},(_,i)=>[x+Math.sin(rotation+i*kTau/n)*r,e,z+Math.cos(rotation+i*kTau/n)*r]);
  const lo=rim(bottom,y),hi=rim(top,y+h);
  for(let i=0;i<n;i++){
   const j=(i+1)%n,angle=rotation+(i+.5)*kTau/n-yaw*rad;
   if(Math.cos(angle)<-.25&&top===bottom)continue;
   const c=Math.cos(angle+.9)>.38?1:2;
   face([lo[i],lo[j],hi[j],hi[i]],colors[c],group);
  }
  if(top>0)face(hi,colors[0],group);
 }
 // The water, shoreline and trail occupy successive planes. Sort side faces
 // within each layer before drawing the marks that rest on its top face.
 const shore=[],ground=[],ripples=[],trail=[];
 function line(points,color,width,group=faces){
  const v=points.map(project),depth=v.reduce((d,p)=>d+p[2],0)/v.length;
  group.push({depth,svg:kPath('M'+v.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L'),'none',color,width*zoom)});
 }
 function surface(x,z,rx,rz,y,fill,group=trail){
  const pts=Array.from({length:10},(_,i)=>[x+rx*Math.sin(i*kTau/10),y,z+rz*Math.cos(i*kTau/10)]);
  face(pts,fill,group);
 }
 const chalk=['#fff7db','#fff1c6','#dccaa7'],red=['#ffbd76','#f2613e','#ae382d'],wood=['#8a6945','#674426','#462b25'],slate=['#364755','#334653','#19333e'];
 solid(0,-17,0,169,169,17,['#308996','#236674','#174b5c'],40,0,sea);
 surface(0,0,145,145,0,'#49a9aa',ripples);
 surface(0,0,135,135,0,'#9bddc9',ripples);
 for(let i=0;i<22;i++){
  const width=.04+(i%5)*.034,r=137+(i*13%28),theta=i*2.4;
  const arc=[0,.5,1].map(t=>[r*Math.sin(theta+t*width),1,r*Math.cos(theta+t*width)]);
  line(arc,i%3?'#ace6da':'#6acac2',1.6,ripples);
 }
 solid(0,0,0,130,118,17,['#90af62','#dfb579','#bb8756'],10,0,shore);
 // A shallow jetty and three pairs of bollards sit above the waves.
 for(let i=0;i<7;i++){
  const z=114+i*6;
  face([[-54,7,z],[-31,7,z],[-31,7,z+5],[-54,7,z+5]],i%2?'#eeaf64':'#ffcb85',ground);
  if(i%3===0)for(const x of [-54,-31])solid(x,-1,z,2,2,13,wood,6,0,ground);
 }
 surface(-33,-6,45,38,17,'#689459');
 surface(26,-9,39,30,17,'#699357');
 // Stepping stones lead from the cabin to the water. Their spacing is in world units.
 for(let i=0;i<7;i++)surface(-42+7*Math.sin(i*.8),40+10*i,8,4,17.3,i%2?'#f9db9d':'#f9e1af');
 for(const [x,z,size] of [[-85,-40,1.1],[-78,41,.71],[-7,-81,.97],[79,12,.84],[63,60,.7]]){
  surface(x+4,z-2,22*size,17*size,17,'#5a8e5a');
  solid(x,15,z,4,4,18,wood);
  for(let j=0;j<2;j++)solid(x,26+j*16*size,z,(24-j*5)*size,0,44*size,j?['#4a7555','#367352','#23503e']:['#386644','#27563f','#163e36'],7);
 }
 for(const [x,z,r] of [[-52,-79,8],[-39,-84,5],[94,-22,9],[86,-35,6],[38,81,7],[28,79,5]]){
  solid(x,16,z,r,r*.67,r*.92,['#dbd9b1','#bfc1a1','#9e9c84'],5);
 }
 solid(-41,17,3,38,38,34,chalk);
 solid(-41,51,3,49,0,32,red);
 solid(-43,18,31,7,7,20,wood);
 // Windows, roof chimney and railings are model geometry, not screen overlays.
 for(const [x,z] of [[-58,30],[-27,30],[-68,-10],[-68,13],[-41,-24]])solid(x,32,z,6,6,10,slate);
 solid(-60,52,-6,6,6,22,red);
 solid(-60,74,-6,7,7,3,slate);
 for(let i=0;i<4;i++)solid(18,16+i*26,-4,31-i*3,28-i*3,26,i%2?red:chalk,16);
 // The windows follow the taper. Skip the openings facing away from the camera.
 for(const angle of [0,Math.PI,Math.PI/2,-Math.PI/2]){
  if(580*ct*Math.cos(yaw*rad-angle)<52)continue;
  const wall=(u,y)=>{
   const r=32.4-(y-16)*3/26;
   return [18+r*Math.sin(angle+u),y,-4+r*Math.cos(angle+u)];
  };
  for(let i=0;i<3;i++){
   const y=24+28*i;
   face([wall(-.115,y),wall(.115,y),wall(.115,y+9),wall(0,y+11),wall(-.115,y+9)],'#244555');
  }
 }
 solid(18,120,-4,29,29,6,slate,16);
 solid(18,126,-4,17,17,19,['#f8b34a','#ffe584','#f6ad3c'],12);
 for(let i=0;i<12;i++){
  const rim=(k,y,r)=>[18+r*Math.sin(k*kTau/12),y,-4+r*Math.cos(k*kTau/12)];
  line([rim(i,126,28),rim(i,135,28),rim(i+1,135,28)],'#364755',1.65);
  if(i%2===0)line([rim(i,126,17.6),rim(i,145,17.6)],'#8f5527',1.9);
 }
 solid(18,145,-4,27,0,23,red,12);
 solid(18,167,-4,1.6,1.6,12,slate);
 face([[18,179,-4],[39,175,-4],[18,171,-4]],'#ee6935');
 const order=list=>list.sort((a,b)=>a.depth-b.depth).map(f=>f.svg).join('');
 const sky=kShade('sky','#b1e2e6','#f9eac9')+kRect(0,0,640,400,'url(#__sky)')+
  kCircle(492,79,54,'#fff7cb55')+kCircle(492,79,42,'#fff4bf')+
  kPath('M74 130H168C163 116 153 115 146 118C141 94 105 93 102 118C87 114 78 120 74 130M451 105H566C561 89 545 89 538 93C526 71 493 78 489 95Q464 88 451 105','#fffcf3bb')+
  kPath('M159 62q8-2 12 5 3-9 14-11M192 80q7-1 10 3 3-6 10-8M398 44q6-1 10 5 2-6 10-7','none','#316073',2.8);
 const bottom=project([169*si,-17,169*co])[1];
 const shadow='<ellipse cx="326" cy="'+(bottom-14*zoom)+'" rx="'+(142*zoom)+'" ry="'+(20*zoom)+'" fill="#2951601f"/>';
 const coast=134*co-43*si<0?[ground,shore]:[shore,ground];
 return sky+shadow+[sea,ripples,...coast,trail,faces].map(order).join('');
}
function txCamera(a,reset=false){
 const s=a.s;
 if(reset)Object.assign(s,{yaw:-28,tilt:22,zoom:1});
 s.tilt=kClamp(Math.round(s.tilt),12,52);s.yaw=((Math.round(s.yaw)+180)%360+360)%360-180;
 s.zoom=kClamp(Math.round(s.zoom*10)/10,.7,1.3);
 txPicture(a,txIsland(s.yaw,s.tilt,s.zoom));
 a.find('output').textContent=s.yaw+'°  /  '+s.tilt+'°';
 a.find('.tx-plane').setAttribute('aria-label','灯塔水平 '+s.yaw+' 度，仰角 '+s.tilt+' 度，缩放 '+Math.round(100*s.zoom)+'%。拖动或按方向键旋转');
 a.find('[data-act=plus]').disabled=s.zoom>=1.3;a.find('[data-act=minus]').disabled=s.zoom<=.7;
 a.step(reset?0:1);
}
demo('orbit-view',()=>txSurface('<span class="tx-drawing"></span>','旋转灯塔模型')+
 txBar(txIcon('minus','拉远','Minus')+'<output></output>'+txIcon('plus','拉近','Plus')+txIcon('home','复位相机','RotateCcw')),{
 mount:a=>txCamera(a,true),
 action(a,k){
  if(k==='home')return txCamera(a,true);
  if(k==='plus'||k==='minus'){a.s.zoom+=k==='plus'?.1:-.1;txCamera(a)}
 },
 on:txDrag({
  start(a,d){d.yaw=a.s.yaw;d.tilt=a.s.tilt},
  move(a,d,x,y){a.s.yaw=d.yaw-(x-d.x)*.55;a.s.tilt=d.tilt+(y-d.y)*.21;txCamera(a)},
  end(a,d,cancel){if(cancel){a.s.yaw=d.yaw;a.s.tilt=d.tilt;txCamera(a)}},
  key(a,k,x,y){a.s.yaw+=5*x;a.s.tilt-=3*y;txCamera(a)},
  on:{dblclick(a,e){if(e.target.closest('.tx-plane'))txCamera(a,true)}}
 })
});
function txParts(a,value){
 const t=value/100,x=278,base=225+56*t;
 const points=[base-52-126*t,base-26-64*t,base];
 const pedal=kBlock(x,base,101,17,['#459d86','#287463','#215a52'])+
  kGroup('matrix(1 .5 -1 .5 '+x+' '+base+')',
   fills(5,i=>kRect(-43,-39+i*18,82,7,'#e6bf74',2))+kRect(-30,-30,60,60,'#2d5361',6));
 const housing=kBlock(x,points[1],76,22,['#e4e7fc','#8b99dc','#5666bc'])+
  kGroup('translate('+x+' '+(points[1]-18)+')',kBlock(0,0,38,16,['#31365b','#45507f','#31375a'])+
   kBlock(0,-17,20,16,['#ffc897','#fa9669','#ed7642']));
 const top=kBlock(x,points[0]-17,95,39,['#ccc8ff','#9b95ee','#6a68bf'])+
  kPath('M183 '+(points[0]-17)+'l95 47.5 95 -47.5','none','#e4eaff',3)+
  kGroup('translate('+x+' '+(points[0]-14)+') skewY(26) rotate(-27)',kText('Esc',0,7,34,'#343770',700,'middle'));
 txPicture(a,kRect(0,0,640,400,'#101d32')+kDotField('#354365',25,1.4)+
  kPath('M278 49V312','none','#647389',2,'stroke-dasharray="5 7"')+pedal+housing+top+
  kGroup('translate(0 0)',points.map((y,i)=>kPath('M376 '+(y-8)+'l24 -11h72','none','#a5bdec',2)+
   kCircle(376,y-8,4,'#ffd2ae')+kText(['键帽','轴体','电路板'][i],483,y-11,21,'#e3ecff',500)).join(''),'opacity="'+kPhase(t,.15,.6)+'"'));
 a.step(Math.round(value));a.find('input').value=value;a.find('output').textContent=Math.round(value)+'%';
}
demo('layers-3d',()=>txSurface('<span class="tx-drawing"></span>','展开或合拢按键零件')+txBar('层距'+txRange('零件分离程度',78)+'<output></output>'),{
 mount:a=>txParts(a,78),
 action(a,k){
  if(k!=='pad')return;
  const from=a.s.n,to=from>50?0:100;
  txAnimate(a,650,t=>txParts(a,kMix(from,to,kEase(t))));
 },
 on:{input(a,e){txCancel(a);txParts(a,e.target.valueAsNumber)}}
});
// The first shot tracks a balloon over terraced hills. At frame 38 the edit
// cuts to open water, keeping the independent caption in screen coordinates.
function txBalloonScene(time){
 const balloon=`<g transform="translate(${257+time*134} ${141-12*Math.sin(time*3)})">
  <path d="M-13 48h26l-6 18H-7Z" fill="none" stroke="#623936" stroke-width="3"/>
  <rect x="-9" y="62" rx="2" width="18" height="13" fill="#573034"/>
  <path d="M-14 51C-31 29-53 19-51-11C-48-68 48-68 51-11C53 19 31 29 14 51Z" fill="#d74027"/>
  <path d="M-10 51C-17 23-33 18-32-12C-31-67 31-67 32-12C33 18 17 23 10 51Z" fill="#fff1bd"/>
  <path d="M-4 51C-5 21-13 25-12-14C-11-66 11-66 12-14C13 25 5 21 4 51Z" fill="#e34b22"/>
  </g>`;
 const field=kPath('M0 164Q154 127 314 189T679 135V292H0Z','#a2b675')+
  kPath('M0 207Q143 154 323 209T686 165V300H0Z','#688956')+
  kPath('M-16 251Q136 191 325 239T670 193V320H-16Z','#355e47');
 return kShade('morning','#62b5cf','#fff4a7')+kRect(0,32,640,235,'url(#__morning)')+
  kCircle(489,122,32,'#fff2ac')+kPath('M58 152a26 22 0 0 1 44 -13 29 28 0 0 1 55 -1 22 18 0 0 1 28 14Z','#fffcdd')+
  field+fills(8,i=>kGroup('translate('+(39+i*83-time*24)+' '+(211+25*Math.cos(4.2+i*.81))+')',
   kRect(-3,0,6,23,'#344a2b')+kCircle(0,-3,12,'#27503e')+kCircle(-4,-9,8,'#416c46')))+balloon;
}
function txFrame(a){
 const s=a.s,t=s.n/74,caption=s.n>=s.in&&s.n<62;
 const art=s.n<38?txBalloonScene(t):kTerrain();
 txPicture(a,kClip('frame',kRect(27,18,586,192,'white',12),kGroup('translate(0 -56)',art))+
  kRect(45,33,123,37,'#12131de6',9)+kText('F '+String(s.n).padStart(2,'0')+' / 75',58,59,21,'white')+
  (caption?kRect(207,143,226,45,'#111525da',8)+kText('去海边的路上',320,174,25,'#fff',600,'middle'):'')+
  kText('镜头',28,262,20,'#fff')+kRect(101,235,259,35,'#8174d0',7)+kRect(363,235,243,35,'#467f85',7)+
  kText('田野',113,259,19,'#fff')+kText('海湾',376,259,19,'#fff')+kText('字幕',28,309,20,'#fff')+
  kRect(101+s.in*6.8,282,(62-s.in)*6.8,34,'#f1c36b',6)+kText(s.in+' – 61',121+s.in*6.8,306,18,'#26202d')+
  kRect(99+s.n*6.8,224,4,99,'#fff',2,'class="tx-frame-head"')+kCircle(101+s.n*6.8,224,6,'#fff'));
 const trim=a.find('[data-act=trim]');
 trim.style.left=(101+s.in*6.8)/6.4+'%';
 trim.setAttribute('aria-label','字幕从第 '+s.in+' 帧开始，拖动或按方向键调整');
 a.root.style.setProperty('--frame',s.n/74);
 a.find('input').value=s.n;a.find('input').setAttribute('aria-valuetext','第 '+s.n+' 帧');
 a.find('[data-act=prev]').disabled=!s.n;a.find('[data-act=next]').disabled=s.n===74;
}
demo('frame-cut',()=>'<div class="tx-drawing"></div>'+btn('','trim','拖动字幕入点','tx-grip')+
 txBar(txIcon('play','从当前帧播放','Play')+txIcon('prev','前一帧','ChevronLeft')+txRange('剪辑播放头',28,74)+txIcon('next','后一帧','ChevronRight')),{
 mount(a){a.s.in=15;a.step(28);txFrame(a)},
 action(a,k){
  const s=a.s;
  if(k==='play'){
   const b=a.find('[data-act=play]');
   if(s.animation!=null)return txFramePause(a);
   const start=s.n===74?0:s.n;
   b.innerHTML=ic('Pause');b.setAttribute('aria-label','暂停');
   txAnimate(a,(75-start)*40,t=>{a.step(Math.min(74,Math.floor(start+(75-start)*t)));txFrame(a)},()=>txFramePause(a));
  }else if(k==='next'||k==='prev'){
   txFramePause(a);a.step(kClamp(s.n+(k==='next'?1:-1),0,74));txFrame(a);
  }
 },
 on:txDrag({target:'.tx-grip',
  start(a,d){txFramePause(a);d.from=a.s.in},
  move(a,d,x){a.s.in=kClamp(d.from+Math.round((x-d.x)/6.8),0,48);txFrame(a)},
  end(a,d,cancel){if(cancel){a.s.in=d.from;txFrame(a)}},
  key(a,k,x,y){txFramePause(a);a.s.in=kClamp(a.s.in+x-y,0,48);txFrame(a)},
  input(a,e){txFramePause(a);a.step(e.target.valueAsNumber);txFrame(a)}
 })
});
function txFramePause(a){
 txCancel(a);const b=a.find('[data-act=play]');
 b.innerHTML=ic('Play');b.setAttribute('aria-label','从当前帧播放');
}
// Bounded shape-only Lottie reader. Never insert JSON as markup, run expressions,
// use imported assets or follow references. Convert supported numeric fields only.
function txVector(doc){
 const bad=(hint='请检查形状、路径和变换参数。')=>{throw Object.assign(Error(hint),{shapeIssue:true})};
 if(!doc||typeof doc!=='object'||Array.isArray(doc))bad('请载入形状动画 JSON。');
 // Reject excessively nested data and unsupported expressions before interpolation.
 const stack=[[doc,0]];
 let count=0;
 while(stack.length){
  const [item,depth]=stack.pop();
  if(++count>120000||depth>48)bad('请减少嵌套层级或关键帧数量。');
  if(item&&typeof item==='object'){
   if(item.k!==undefined&&item.x!=null)bad('不支持表达式，请先转为关键帧。');
   if(Array.isArray(item.k)&&item.k[0]?.t!=null){
    let previous=-Infinity;
    for(const key of item.k){
     if(!Number.isFinite(key?.t)||key.t<=previous)bad('关键帧时间 t 须严格递增。');
     if(key.to||key.ti)bad('请将空间曲线烘焙为位置关键帧。');
     previous=key.t;
    }
   }
   for(const part of Object.values(item))stack.push([part,depth+1]);
  }
 }
 const finite=(x,lo=-1e5,hi=1e5)=>typeof x==='number'&&Number.isFinite(x)&&x>=lo&&x<=hi?x:bad();
 if(![doc.w,doc.h].every(x=>Number.isInteger(x)&&x>0&&x<=8192))bad('画布宽高 w、h 须为 1～8192 的整数。');
 if(!Number.isFinite(doc.fr)||doc.fr<1||doc.fr>120)bad('帧率 fr 须在 1～120 之间。');
 if(!Number.isFinite(doc.op)||!Number.isFinite(doc.ip??0))bad('请检查入点 ip 与出点 op。');
 const {w:width,h:height,fr:fps}=doc;
 const first=Math.floor(finite(doc.ip??0)),last=Math.ceil(finite(doc.op))-1;
 if(last<=first||last-first>=3600)bad('入点 ip 与出点 op 应覆盖 2～3600 帧。');
 if(!Array.isArray(doc.layers)||!doc.layers.length||doc.layers.length>60)bad('请保留 1～60 个形状层。');
 if(doc.markers!=null&&!Array.isArray(doc.markers))bad('片段标记 markers 须为列表。');
 function curve(p,a,b){
  const bez=(t,x,y)=>3*(1-t)*(1-t)*t*x+3*(1-t)*t*t*y+t**3;
  const num=v=>finite(Array.isArray(v)?v[0]:v,-10,10);
  const x=num(a.x),y=num(a.y),u=num(b.x),v=num(b.y);
  if(x<0||x>1||u<0||u>1)bad();
  let lo=0,hi=1;
  for(let j=0;j<13;j++){const mid=(lo+hi)*.5;if(bez(mid,x,u)<p)lo=mid;else hi=mid}
  return bez((lo+hi)*.5,y,v);
 }
 function tween(a,b,t,path){
  if(path){
   a=Array.isArray(a)?a[0]:a;b=Array.isArray(b)?b[0]:b;
   if(a.c!==b.c)bad();
   return {v:tween(a.v,b.v,t),i:tween(a.i,b.i,t),o:tween(a.o,b.o,t),c:a.c};
  }
  if(Array.isArray(a)){
   if(!Array.isArray(b)||a.length!==b.length||a.length>512)bad();
   return a.map((x,i)=>tween(x,b[i],t));
  }
  return kMix(finite(a),finite(b),t);
 }
 function value(prop,frame,fallback,path=false){
  if(prop==null)return fallback;
  if(prop.x!=null||prop.s)bad();
  const keys=prop.k;
  if(!Array.isArray(keys)||!keys[0]||keys[0].t==null)return keys??bad();
  if(keys.length>3601)bad();
  const n=Math.max(0,keys.findLastIndex(k=>finite(k.t)<=frame)),a=keys[n],b=keys[n+1];
  const from=a.s??keys[n-1]?.e??keys[n-1]?.s;
  if(!b||a.h===1||frame<=a.t)return path&&Array.isArray(from)?from[0]:from;
  if(b.t<=a.t)bad();
  let f=kPhase(frame,a.t,b.t);
  if(a.o&&a.i)f=curve(f,a.o,a.i);
  if(a.to||a.ti)bad();
  return tween(from,b.s??a.e??from,f,path);
 }
 const scalar=(p,f,d=0)=>{const x=value(p,f,d);return finite(Array.isArray(x)?x[0]:x)};
 const vec=(p,f,d=[0,0])=>{const x=value(p,f,d);return [finite(x[0]),finite(x[1])]};
 function color(prop,f){
  const c=value(prop,f,[0,0,0]);
  return 'rgb('+[0,1,2].map(i=>Math.round(kClamp(finite(c[i]))*255)).join(',')+')';
 }
 function transform(ks,f,body){
  if(!ks)return body;
  if(ks.rx||ks.ry||ks.or||scalar(ks.sk,f))bad();
  const [x,y]=vec(ks.p,f),[ax,ay]=vec(ks.a,f),[sx,sy]=vec(ks.s,f,[100,100]);
  return kGroup('translate('+x+' '+y+') rotate('+scalar(ks.r,f)+') scale('+sx/100+' '+sy/100+') translate('+(-ax)+' '+(-ay)+')',
   body,'opacity="'+kClamp(scalar(ks.o,f,100)/100)+'"');
 }
 function shapePath(shape){
  const ps=shape.v;
  if(!Array.isArray(ps)||ps.length<2||ps.length>512)bad();
  const pos=(i,h)=>[0,1].map(k=>finite(ps[i][k])+(h?finite(h[i][k]):0));
  let d='M'+pos(0);
  for(let j=1;j<(shape.c?ps.length+1:ps.length);j++){
   const i=j%ps.length;
   d+='C'+pos(j-1,shape.o)+' '+pos(i,shape.i)+' '+pos(i);
  }
  return d+(shape.c?'Z':'');
 }
 let cost=0;
 function paint(items,f,depth=0){
  if(!Array.isArray(items)||depth>12||(cost+=items.length)>900)bad();
  const visible=items.filter(it=>!it.hd);
  if(['fl','st','tm','tr'].some(type=>visible.filter(it=>it.ty===type).length>1))bad();
  const fill=visible.find(it=>it.ty==='fl'),stroke=visible.find(it=>it.ty==='st');
  const ink=fill?color(fill.c,f):'none',pen=stroke?color(stroke.c,f):'none';
  const line=stroke?Math.max(0,scalar(stroke.w,f,1)):0;
  const trim=visible.find(it=>it.ty==='tm');
  let attrs='fill-opacity="'+kClamp(scalar(fill?.o,f,100)/100)+'" stroke-opacity="'+kClamp(scalar(stroke?.o,f,100)/100)+'"';
  if(trim){
   if(fill)bad();
   const a=kClamp(scalar(trim.s,f)/100),b=kClamp(scalar(trim.e,f,100)/100);
   attrs+=' pathLength="1" stroke-dasharray="'+Math.abs(b-a)+' '+(1-Math.abs(b-a))+'" stroke-dashoffset="'+(-Math.min(a,b)-scalar(trim.o,f)/360)+'"';
  }
  const body=visible.slice().reverse().map(it=>{
   if(it.ty==='gr')return paint(it.it,f,depth+1);
   if(['tr','fl','st','tm'].includes(it.ty))return '';
   if(it.ty==='sh')return kPath(shapePath(value(it.ks,f,null,true)),ink,pen,line,attrs);
   if(it.ty!=='el'&&it.ty!=='rc')bad();
   const [x,y]=vec(it.p,f),[w,h]=vec(it.s,f);
   const style=attrs+' stroke="'+pen+'" stroke-width="'+line+'"';
   if(it.ty==='rc')return kRect(x-w/2,y-h/2,Math.max(w,0),Math.max(h,0),ink,Math.max(0,scalar(it.r,f)),style);
   return `<ellipse cx="${x}" cy="${y}" rx="${Math.abs(w)/2}" ry="${Math.abs(h)/2}" fill="${ink}" ${style}/>`;
  }).join('');
  return transform(visible.find(it=>it.ty==='tr'),f,body);
 }
 for(const [i,l] of doc.layers.entries()){
  if(l?.hd)continue;
  if(l?.ty!==4)bad('第 '+(i+1)+' 层不是形状层，请先转成矢量形状。');
  if(l.ddd||l.parent!=null||l.masksProperties?.length||l.ef?.length||l.tt||l.td||l.bm)bad('第 '+(i+1)+' 层包含不支持的合成效果。');
  if(!Array.isArray(l.shapes)||!l.shapes.length)bad('第 '+(i+1)+' 层缺少形状 shapes。');
 }
 const layers=doc.layers.filter(layer=>!layer.hd).reverse();
 if(!layers.length)bad('请至少保留一个可见形状层。');
 function picture(frame){
  cost=0;
  return layers.map(l=>{
   if(frame<finite(l.ip??first)||frame>=finite(l.op??last+1))return '';
   const f=(frame-finite(l.st??0))/finite(l.sr??1,.01,100);
   return transform(l.ks,f,paint(l.shapes,f));
  }).join('');
 }
 // Never export the editor's grid, frame counters, user strings or external resources.
 function svg(frame){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" stroke-linecap="round" stroke-linejoin="round">${picture(frame)}</svg>`;
 }
 function render(frame){
  const scale=Math.min(552/width,244/height);
  return kGroup('translate(320 149) scale('+scale+') translate('+(-width/2)+' '+(-height/2)+')',svg(frame));
 }
 const ranges=[[first,last,'全段']];
 for(const m of (doc.markers||[]).slice(0,15)){
  if(!Number.isFinite(m?.tm)||!Number.isFinite(m.dr??0)||(m.dr??0)<0)bad('请检查片段的起始帧 tm 和时长 dr。');
  const start=Math.floor(finite(m.tm)),from=Math.max(first,start),to=Math.min(last,start+Math.floor(finite(m.dr??0))-1);
  if(to>=from)ranges.push([from,to,String(m.cm||'片段 '+ranges.length).slice(0,6)]);
 }
 // Validate even temporarily hidden layers before replacing a working preview.
 cost=0;
 for(const layer of layers)transform(layer.ks,0,paint(layer.shapes,0));
 for(const frame of [first,(last+first)>>1,last])render(frame);
 return {first,last,fps,ranges,render,svg};
}
function txVectorSample(){
 const colors=[[.12,.31,.28],[1,.61,.24],[.96,.33,.2]];
 const spin=(a,b)=>({a:1,k:[{t:0,s:[a]},{t:30,s:[b]},{t:60,s:[a]}]});
 const layers=colors.map((c,i)=>({ty:4,ip:0,op:60,ks:{p:{k:[128,128]},r:spin(30*i,30*i+(i%2?-154:154))},
  shapes:[{ty:'rc',s:{k:[112+i*35,112+i*35]},p:{k:[0,0]},r:{k:27}},{ty:'fl',c:{k:c}}]}));
 layers.unshift({ty:4,shapes:[{ty:'el',p:{k:[128,128]},s:{k:[47,47]}},{ty:'fl',c:{k:[.99,.94,.82]}}]});
 return {v:'5.12.2',fr:30,w:256,h:256,ip:0,op:60,layers,markers:[{tm:0,dr:30,cm:'展开'},{tm:30,dr:30,cm:'回旋'}]};
}
function txVectorDraw(a,frame){
 const s=a.s,[lo,hi,title]=s.movie.ranges[s.segment];
 const n=kClamp(Math.round(frame),lo,hi);
 const ink=s.movie.render(n);
 txPicture(a,kDotField('#d6d1bd',27)+ink+kText(s.movie.fps+' fps',600,52,20,'#234641',500,'end'));
 a.step(n);
 const slider=a.find('input[type=range]');
 slider.min=lo;slider.max=hi;slider.value=n;
 slider.setAttribute('aria-valuetext',title+'，第 '+n+' 帧');
 const track=a.find('.tx-vector-track');
 track.querySelector('output').textContent=n+' f';
 if(s.drawnMovie!==s.movie||s.drawnSegment!==s.segment){
  const marks=new Set(s.movie.ranges.slice(1).map(([from])=>from).filter(f=>f>=lo&&f<=hi));
  track.querySelector('.tx-marks').innerHTML=[...marks].map(f=>'<i style="left:'+100*(f-lo)/Math.max(1,hi-lo)+'%"></i>').join('');
  s.drawnMovie=s.movie;s.drawnSegment=s.segment
 }
 a.find('[data-act=segment]').textContent=title;a.find('[data-act=segment]').disabled=s.movie.ranges.length<2;
}
function txVectorPause(a){
 txCancel(a);
 const b=a.find('[data-act=play]');b.innerHTML=ic('Play');b.setAttribute('aria-label','播放当前片段');
}
function txVectorError(a,message){
 const status=a.find('[role=status]');
 status.hidden=!message;status.textContent=message;
}
function txVectorPlay(a){
 const s=a.s;
 if(s.animation!=null)return txVectorPause(a);
 const [lo,hi]=s.movie.ranges[s.segment],reverse=s.reverse;
 const from=reverse?(s.n<=lo?hi:s.n):(s.n>=hi?lo:s.n),to=reverse?lo:hi;
 const b=a.find('[data-act=play]');b.innerHTML=ic('Pause');b.setAttribute('aria-label','暂停片段');
 txAnimate(a,(Math.abs(to-from)+1)*1000/s.movie.fps,t=>{
  try{txVectorDraw(a,from+(reverse?-1:1)*Math.floor(t*(Math.abs(to-from)+1)))}
  catch{txVectorPause(a);txVectorError(a,'这一帧不受支持，请换一个形状动画。')}
 },()=>txVectorPause(a));
}
async function txImport(a,file){
 if(!file)return;
 const s=a.s,request={};
 s.request=request;
 txVectorPause(a);
 if(file.size>1024*1024)return txVectorError(a,'文件超过 1 MB，请选择较小的 JSON。');
 try{
  const raw=await file.text();
  if(s.request!==request||!a.view.isConnected)return;
  const movie=txVector(JSON.parse(raw));
  s.movie=movie;s.segment=0;txVectorDraw(a,movie.first);
  txVectorError(a,'');
 }catch(error){
  const hint=error.shapeIssue?error.message:error instanceof SyntaxError?'请检查 JSON 格式。':'请选用只含基础形状层的 Lottie JSON。';
  if(s.request===request)txVectorError(a,'无法读取。'+hint);
 }
}
demo('vector-player',()=>'<div class="tx-drawing"></div><span role="status" hidden></span>'+
 '<input type="file" accept=".json,application/json" hidden aria-label="载入形状动画">'+
 '<div class="tx-vector-track"><div>'+txRange('动画帧',0,59)+'<b class="tx-marks" aria-hidden="true"></b></div><output aria-hidden="true"></output></div>'+
 txBar(txIcon('play','播放当前片段','Play')+txBtn('reverse','反向','ArrowRightLeft',false)+txBtn('segment','全段')+
  txBtn('load','载入','Upload',null,'tx-main')+btn('SVG','save-svg','导出当前帧 SVG','tx-btn')+txIcon('sample','下载示例 JSON','Download')),{
 mount(a){
  Object.assign(a.s,{movie:txVector(txVectorSample()),segment:0,reverse:false});
  txVectorDraw(a,0);a.onCleanup(()=>{a.s.request=null});
 },
 action(a,k){
  const s=a.s;
  if(k==='load')return a.find('input[type=file]').click();
  if(k==='save-svg'){
   txVectorPause(a);
   return saveArtwork(new Blob([s.movie.svg(s.n)],{type:'image/svg+xml'}),'stylelab-frame-'+s.n+'.svg');
  }
  if(k==='sample')return saveArtwork(new Blob([JSON.stringify(txVectorSample())],{type:'application/json'}),'stylelab-shapes.json');
  if(k==='play')return txVectorPlay(a);
  txVectorPause(a);
  if(k==='reverse'){
   s.reverse=!s.reverse;a.find('[data-act=reverse]').setAttribute('aria-pressed',s.reverse);
  }else if(k==='segment'){
   s.segment=(s.segment+1)%s.movie.ranges.length;
   try{txVectorDraw(a,s.movie.ranges[s.segment][+s.reverse]);txVectorError(a,'')}
   catch{s.segment=(s.segment+s.movie.ranges.length-1)%s.movie.ranges.length;txVectorError(a,'这个片段不受支持。')}
  }
 },
 on:{
  change(a,e){if(e.target.type==='file'){txImport(a,e.target.files[0]);e.target.value=''}},
  input(a,e){
   if(e.target.type!=='range')return;
   txVectorPause(a);
   try{txVectorDraw(a,e.target.valueAsNumber);txVectorError(a,'')}
   catch{e.target.value=a.s.n;txVectorError(a,'当前帧结构不受支持。')}
  }
 }
});
const txPixelColors=['#292640','#ffae5b','#bc9cff','#84eab4','#fff5dd'];
function txPixelFrames(){
 return Array.from({length:4},(_,f)=>{
  const image=new Uint8Array(144);
  const [dx,dy]=[[0,0],[1,-1],[1,0],[0,1]][f];
  const face=['1......1','11....11','14111141','11111111','1.1111.1','14144141','114..411','.144441.',f%2?'.11..11.':'11....11'];
  face.forEach((row,y)=>{
   Array.from(row).forEach((c,x)=>{if(c!=='.')image[(y+2+dy)*12+x+dx+1]=Number(c)});
  });
  image[(1+f)*12+10]=3;image[(8-f)*12+10]=2;
  return image;
 });
}
function txPixelRemember(s,index,before){
 if(!before.some((color,i)=>color!==s.frames[index][i]))return;
 const stack=s.history[index];
 stack.push(before);
 if(stack.length>16)stack.shift();
}
function txPixelPaint(a){
 const s=a.s;
 const html=values=>Array.from(values,(c,i)=>c?kRect(i%12*10,(i/12|0)*10,10,10,txPixelColors[c]):'').join('');
 a.find('.tx-pixel-art').innerHTML=sv('120 120',html(s.frames[s.n]));
 for(const [i,b] of a.all('.tx-film button').entries()){
  b.setAttribute('aria-pressed',i===s.n);b.innerHTML=sv('120 120',html(s.frames[i]));
 }
 a.all('[data-act^="ink-"]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.act.slice(-1))===s.pen));
 a.find('.tx-sprite output').textContent=(s.n+1)+' / 4';
 a.find('[data-act=undo]').disabled=!s.history[s.n].length;
 const field=a.find('.tx-pixel-grid');
 field.style.setProperty('--col',s.cell%12);field.style.setProperty('--row',s.cell/12|0);
 field.setAttribute('aria-label','第 '+(s.n+1)+' 帧，第 '+((s.cell/12|0)+1)+' 行第 '+(s.cell%12+1)+' 列，方向键移动，空格绘制');
}
function txPixelPoint(a,d,x,y){
 const col=kClamp(Math.floor((x-d.left)/d.side*12),0,11),row=kClamp(Math.floor((y-d.top)/d.side*12),0,11);
 const s=a.s;
 if(d.visited===row*12+col)return;
 const old=d.visited??(row*12+col),dx=col-old%12,dy=row-(old/12|0);
 const steps=Math.max(1,Math.abs(dx),Math.abs(dy));
 for(let j=1;j<=steps;j++){
  const i=old+Math.round(dx*j/steps)+12*Math.round(dy*j/steps);
  s.frames[s.n][i]=s.pen;
 }
 s.cell=d.visited=row*12+col;txPixelPaint(a);
}
function txPixelStop(a){
 txCancel(a);
 a.find('[data-act=preview]').textContent='预览';
}
function txPixelPlay(a){
 const s=a.s,from=s.n;
 a.find('[data-act=preview]').textContent='暂停';
 txAnimate(a,12*160,t=>{
  const n=(from+Math.floor(t*12))%4;
  if(n!==s.n){a.step(n);txPixelPaint(a)}
 },()=>txPixelStop(a));
}
demo('sprite-loop',()=>btn('<span class="tx-pixel-art"></span><i></i>','paint','像素网格','tx-pixel-grid')+
 `<div class="tx-sprite"><div class="between"><strong>12 × 12</strong><output aria-live="off" aria-label="当前帧">1 / 4</output></div>
 <div class="tx-film">${fills(4,i=>btn('','frame-'+i,'第 '+(i+1)+' 帧','',i===0))}</div>
 <div class="tx-colors">${[1,2,3,4].map(i=>btn('<i style="background:'+txPixelColors[i]+'">'+ic('Check')+'</i>','ink-'+i,['','杏橙','浅紫','薄荷','米白'][i],'',i===2)).join('')}</div>
  <div class="tx-brushes">${btn(ic('Eraser'),'ink-0','橡皮擦','tx-btn tx-icon',false)}${txIcon('undo','撤销当前帧的上一笔','CornerUpLeft')}${txBtn('preview','预览','',null,'tx-main')}</div></div>`,{
 mount(a){Object.assign(a.s,{frames:txPixelFrames(),history:Array.from({length:4},()=>[]),pen:2,cell:0});txPixelPaint(a)},
 action(a,k,el,e){
  const s=a.s;
  if(s.pointer)return;
  if(k==='preview'){
   if(s.animation!=null)return txPixelStop(a);
   if(softMotion.matches){a.step((s.n+1)%4);txPixelPaint(a);return}
   txPixelPlay(a);
   return;
  }
  txPixelStop(a);
  if(k.startsWith('frame-'))a.step(Number(k.at(-1)));
  else if(k.startsWith('ink-'))s.pen=Number(k.at(-1));
  else if(k==='undo'){
   s.frames[s.n]=s.history[s.n].pop()||s.frames[s.n];
   if(!s.history[s.n].length&&document.activeElement===el)a.find('.tx-pixel-grid').focus({preventScroll:true})
  }else if(k==='paint'&&!e.detail){
   const before=s.frames[s.n].slice();
   s.frames[s.n][s.cell]=s.pen;
   txPixelRemember(s,s.n,before)
  }
  txPixelPaint(a);
 },
 on:txDrag({target:'.tx-pixel-grid',
  start(a,d){
   txPixelStop(a);const b=d.el.getBoundingClientRect(),u=640/d.box.width;
   Object.assign(d,{left:(b.left-d.box.left)*u,top:(b.top-d.box.top)*u,side:b.width*u,before:a.s.frames[a.s.n].slice(),index:a.s.n});
   txPixelPoint(a,d,d.x,d.y);
  },
  move:txPixelPoint,end(a,d,cancel){
   if(cancel)a.s.frames[d.index]=d.before;
   else txPixelRemember(a.s,d.index,d.before);
   txPixelPaint(a)
  },
  key(a,k,x,y){
   txPixelStop(a);const i=a.s.cell;a.s.cell=kClamp(i%12+x,0,11)+12*kClamp((i/12|0)+y,0,11);txPixelPaint(a);
  }
 })
});
// Interpolation commutes with the linear part of Björn Ottosson's OKLab
// conversion, so adjacent forward/inverse transforms cancel in cube-root LMS.
function txColorValue(stops,t,lab){
 const toLinear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
 const encode=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;
 const convert=hex=>{
  const rgb=hex.slice(1).match(/../g).map(s=>parseInt(s,16));
  if(!lab)return rgb;
  const [r,g,b]=rgb.map(x=>toLinear(x/255));
  return [.4122214708*r+.5363325363*g+.0514459929*b,
   .2119034982*r+.6806995451*g+.1073969566*b,
   .0883024619*r+.2817188376*g+.6299787005*b].map(Math.cbrt);
 };
 const [from,to]=stops.map(convert);
 let channels=from.map((v,i)=>(v*(100-t)+to[i]*t)/100);
 if(lab){
  const [l,m,s]=channels.map(x=>x**3);
  channels=[4.0767416621*l-3.3077115913*m+.2309699292*s,
   -1.2684380046*l+2.6097574011*m-.3413193965*s,
   -.0041960863*l-.7034186147*m+1.707614701*s].map(x=>255*encode(kClamp(x)));
 }
 return '#'+channels.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('').toUpperCase();
}
function txPalette(a,t){
 const s=a.s,stops=['#e44439','#334ccd'];
 const track=a.find('.tx-spectrum'),mode=s.lab?'oklab':'srgb';
 track.style.background='linear-gradient(to right in '+mode+','+stops.join(',')+')';
 track.style.setProperty('--at',t+'%');
 s.hex=txColorValue(stops,t,s.lab);
 a.step(t);
 a.find('[data-act=copy] span').textContent=s.hex;
 a.find('.tx-spectrum i').style.background=s.hex;
 a.find('.tx-chip').style.background=s.hex;
 a.find('output').textContent=t+'%';txButtons(a,mode);
}
demo('palette-lab',()=>`<div class="tx-sampler">
 <div class="between"><div class="tx-chip"></div>${txBtn('copy','<span></span>','Copy')}<output></output></div>
 <div class="tx-spectrum">${txRange('色阶取样',50)}<i></i></div>
 <div class="between mono"><b>#E44439</b><b>#334CCD</b></div></div>`+txBar(txBtn('srgb','sRGB','',true)+txBtn('oklab','OKLab','',false)),{
 mount(a){txPalette(a,50)},
 action(a,k,el){if(k==='copy')return txCopy(a,el,a.s.hex);a.s.lab=k==='oklab';txPalette(a,a.s.n)},
 on:{input(a,e){txPalette(a,e.target.valueAsNumber)}}
});
// A cubic Hermite segment carries the actual velocity through every retarget.
function txFollowAt(node,now){
 const t=kPhase(now-node.start,0,node.ms);
 const at=[0,1].map(i=>{
  const d=node.to[i]-node.from[i],v=node.speed[i]*node.ms;
  return [node.from[i]+kEase(t)*d+(t**3-2*t*t+t)*v,(6*t*(1-t)*d+(3*t*t-4*t+1)*v)/node.ms];
 });
 return {point:at.map(v=>v[0]),speed:at.map(v=>v[1])};
}
function txFollowDraw(a,now){
 const s=a.s,[x,y]=s.target;
 const balls=s.trail.map(n=>txFollowAt(n,now).point);
 const body=kRect(0,0,640,400,'#141a28')+kDotField('#354666',31)+
  kPath('M'+balls.join('L')+'L'+x+' '+y,'none','#536967',2,'stroke-dasharray="4 8"')+
  balls.map(([px,py],i)=>kCircle(kClamp(px,21,619),kClamp(py,24,293),11+2.1*i,['#f69bbc','#c793f1','#a198ff','#90b7ff','#8ddcff','#8ce7cb','#c2f187','#e2f98b'][i])).join('')+
  kCircle(x,y,32,'none','stroke="#fff" stroke-width="2"')+kPath('M'+x+' '+(y-9)+'v18m-9 -9h18','none','#fff',3);
 txPicture(a,body);
}
function txFollowTo(a,x,y){
 const s=a.s,now=performance.now(),target=[kClamp(x,36,604),kClamp(y,36,275)];
 s.target=target;
 s.trail=s.trail.map((node,i)=>{
  const {point,speed}=txFollowAt(node,now);
  return {from:point,to:target,speed,start:now,ms:(s.fast?250:570)+(7-i)*57};
 });
 a.step(1);
 txAnimate(a,s.trail[0].ms,t=>txFollowDraw(a,now+t*s.trail[0].ms));
}
demo('follow',()=>txSurface('<span class="tx-drawing"></span>','移动跟随目标，支持方向键')+txBar(txBtn('fast','轻快','',true)+txBtn('slow','舒缓','',false)),{
 mount(a){
  a.s.fast=true;a.s.target=[500,116];
  a.s.trail=Array.from({length:8},(_,i)=>({from:[0,0],to:[103+45*i,172+68*Math.sin(.7*i)],speed:[0,0],start:-1,ms:1}));
  txFollowDraw(a,1);
 },
 action(a,k,el,e){
  if(k==='pad'){if(!e.detail)txFollowTo(a,a.s.target[0]>320?125:520,158);return}
  a.s.fast=k==='fast';txButtons(a,k);txFollowTo(a,...a.s.target);
 },
 on:txDrag({
  start(a,d){d.old=a.s.target;txFollowTo(a,d.x,d.y)},
  move(a,d,x,y){txFollowTo(a,x,y)},
  end(a,d,cancel){if(cancel)txFollowTo(a,...d.old)},
  key(a,k,x,y){txFollowTo(a,a.s.target[0]+22*x,a.s.target[1]+22*y)},
  on:{pointermove(a,e){
   if(a.s.pointer&&e.pointerId!==a.s.pointer.id)return;
   if(!a.s.pointer&&(e.pointerType!=='mouse'||!e.target.closest('.tx-plane')||softMotion.matches))return;
   const b=a.root.getBoundingClientRect();txFollowTo(a,640*(e.clientX-b.x)/b.width,400*(e.clientY-b.y)/b.height);
  }}
 })
});

// All three planes use absolute positions. Seeking backward is lossless.
function txCoast(a,n){
 n=kClamp(Math.round(n),0,200);
 const t=n/200,night=kAt(t,.56,1);
 const trees=fills(21,i=>{
  const x=i*29,y=x<460?182+x*.21:278-(x-460)*.44,h=50+((i*19)%65);
  return kPath(`M${x-28} ${y+23}l28 -${h} 31 ${h}Z`,'#164651');
 });
 const land=kGroup('translate('+(-1120*t)+' 0)',
  kPath('M-10 174L148 211 257 222 460 277 580 223 811 308 879 268 1002 232 1096 222 1213 276 1285 284V410H-10Z','#164651')+trees+
  kGroup('translate(237 214)',kRect(-35,-20,70,42,'#f0ae67')+
   kPath('M-45 -18L-2 -51 48 -18Z','#a4412f')+kRect(-23,-7,15,18,'#ffea98')+kRect(9,-7,13,29,'#222e43')+
   kRect(-20,-46,7,19,'#703635')+kPath('M-17 -49q-16 -9 1 -22t-6 -23','none','#fff4cd',4,'opacity=".68"'))+
  kPath('M913 255l24 -127h29l16 108Z','#f5ebcf')+kPath('M927 181h48l5 27h-58ZM937 128h29l5 27h-38Z','#cc5643')+
  kRect(936,94,31,36,'#ffe39d',0,'stroke="#213748" stroke-width="6"')+kRect(923,125,56,7,'#213748')+
  kPath('M921 95L951 72 981 95Z','#c7453d')+kPath('M951 61v16M943 223v24','none','#213748',6)+
  kPath('M860 213h54v39h-54Z','#ffce8c')+kPath('M851 214l36 -28 36 28Z','#be513b')+kRect(875,228,12,24,'#143746')+
  kPath('M1300 347Q1359 292 1410 317L1562 333 1760 174V410H1300Z','#164651'));
 const body=kShade('coast','#99ced2','#fff0be')+kRect(0,0,640,400,'url(#__coast)')+
  kShade('sunset','#504577','#fb8f5f')+kRect(0,0,640,400,'url(#__sunset)',0,'opacity="'+t+'"')+
  kCircle(465-299*t,79+110*t,58,'#fff4c2')+
  kGroup('translate('+(-380*t)+' 0)',kPath('M-10 119L80 147 153 84 292 181 377 128 461 178 602 114 767 204 827 145 957 196 1050 134V275H-10Z','#527988','none',1,'opacity=".72"')+
  kPath('M-10 176L235 150 316 187 532 149 620 187 724 144 845 184 933 196 1060 171V240H-10Z','#326673'))+
  kShade('water','#72b4aa','#10394e')+kRect(0,204,640,196,'url(#__water)')+
  fills(16,i=>kRect(435-299*t+17*Math.sin(i*4),210+5*i,48+18*Math.cos(i*2),2.5,'#fee4a3',1))+
  kGroup('translate('+(789-364*t)+' '+(259-8*t)+')',kPath('M-59 0H59L43 17H-40Z','#122f42')+
   kPath('M-5 -101V-7H-50Z','#ffefa9')+kPath('M4 -74L48 -7H4Z','#f77a4c')+kPath('M-1 -104V0','none','#163743',3))+
  land+kGroup('translate('+(304+152*t)+' 58)',kPath('M0 0q12 -2 17 7q6 -10 18 -11M52 16q8 -2 13 5q5 -9 15 -10M82 -6q8 -2 12 4q4 -8 14 -10','none','#123744',3))+
  kRect(0,0,640,400,'#301742',0,'opacity="'+night*.17+'"')+
  kRect(29,28,143,48,'#11394ce8',24)+kText(['01　山林','02　灯塔','03　归帆'][Math.round(2*t)],100,60,22,'#ffefc5',600,'middle');
 txPicture(a,body);a.step(n);
 a.find('input').value=n;a.find('[data-act=prev]').disabled=n===0;a.find('[data-act=next]').disabled=n===200;
}
function txNextShot(a,dx){
 txCancel(a);
 const from=a.s.n,to=kClamp(dx>0?(Math.floor(from/100)+1)*100:(Math.ceil(from/100)-1)*100,0,200);
 txAnimate(a,640,t=>txCoast(a,kMix(from,to,kEase(t))));
}
demo('scrub-story',()=>txSurface('<span class="tx-drawing"></span>','横向拖动风景，用方向键逐步浏览')+
 txBar(txIcon('prev','上一幕','ChevronLeft')+txRange('分镜进度',0,200)+txIcon('next','下一幕','ChevronRight')),{
 mount(a){txCoast(a,0)},
 action(a,k,el,e){
  if(k==='pad'&&e.detail)return;
  txNextShot(a,k==='prev'||(k==='pad'&&a.s.n===200)?-1:1);
 },
 on:txDrag({
  start(a,d){txCancel(a);d.n=a.s.n},
  move(a,d,x){txCoast(a,d.n+(d.x-x)/3.2)},
  end(a,d,cancel){if(cancel)txCoast(a,d.n)},
  key(a,k,x,y){txCancel(a);txCoast(a,a.s.n+(x+y)*5)},
  input(a,e){txCancel(a);txCoast(a,e.target.valueAsNumber)}
 })
});
function txGraph(a,angle){
 const alt=a.s.cos,fn=alt?Math.cos:Math.sin,rad=angle*kTau/360,r=88;
 const x=126+r*Math.cos(rad),y=158-r*Math.sin(rad),value=fn(rad),gx=268+320*angle/360,gy=158-r*value;
 const curve=n=>Array.from({length:n+1},(_,i)=>(268+i*320/360)+','+(158-r*fn(i*kTau/360))).join('L');
 const mint='#8ce5ca',amber='#f8c35c',muted='#577780';
 const body=kRect(0,0,640,400,'#102b36')+
  kText((alt?'cos':'sin')+' ('+angle+'°) = '+(Math.round(value*1000)/1000).toFixed(3),31,43,24,'#edf9fc')+
  kCircle(126,158,r,'none','stroke="'+muted+'" stroke-width="3"')+
  kPath('M24 158H232M126 58V258M243 158H608M268 61V256','none',muted,2)+
  fills(5,i=>kPath('M'+(268+i*80)+' 70v176','none',muted,1.5,'stroke-dasharray="3 6"')+kText((i*90)+'°',268+i*80,281,18,'#c2d9de',500,'middle'))+
  kPath('M268 70H588M268 246H588','none',muted,1.5,'stroke-dasharray="3 6"')+
  kPath('M126 158L'+x+' '+y,'none',amber,4)+
  kPath('M'+curve(360),'none',muted,4)+kPath('M'+curve(angle),'none',mint,5)+
  kPath('M'+x+' '+y+(alt?'V158':'H126')+'M'+gx+' 158V'+gy,'none',mint,5)+
  kPath(alt?'M'+x+' 158v102M'+gx+' '+gy+'H268':'M'+x+' '+y+'H'+gx,'none',amber,2,'stroke-dasharray="4 7"')+
  kCircle(x,y,8,amber)+kCircle(gx,gy,8,amber)+kCircle(126,158,4,'#fafcf6');
 txPicture(a,body);a.step(angle);
 a.find('output').textContent=angle+'°';a.find('input').value=angle;txButtons(a,alt?'cos':'sin');
}
demo('function-trace',()=>'<span class="tx-drawing"></span>'+txBar(txBtn('sin','正弦','',true)+txBtn('cos','余弦','',false)+txRange('角度',120,360)+'<output></output>'),{
 mount(a){txGraph(a,120)},
 action(a,k){a.s.cos=k==='cos';txGraph(a,a.s.n)},
 on:{input(a,e){txGraph(a,e.target.valueAsNumber)}}
});
function txReel(a,p){
 const n=Math.round(kClamp(p,0,3));
 a.s.pos=p;a.step(n);
 a.find('.tx-strip').style.transform='translateX('+(-55*p)+'cqw)';
 a.find('output').textContent='0'+(n+1)+'  /  04';
 a.find('strong').textContent=journeys[n];
 a.find('[data-act=prev]').disabled=n===0;a.find('[data-act=next]').disabled=n===3;
 a.all('.tx-shot').forEach((el,i)=>el.classList.toggle('tx-centered',i===n));
}
function txFling(a,next,speed=0){
 const from=a.s.pos,to=kClamp(next,0,3);
 // Velocity is in frames/ms. The critically damped return also absorbs overdrag.
 const d=from-to,velocity=kClamp(speed,-.008,.008);
 txAnimate(a,540,t=>{
  const x=t*540;
  txReel(a,t===1?to:kClamp(to+(d+(velocity+.018*d)*x)*Math.exp(-.018*x),-.16,3.16));
 });
}
demo('drag-fling',()=>'<div class="tx-reel-caption"><strong></strong><output></output></div>'+
 txSurface('<span class="tx-strip">'+fills(4,i=>'<span class="tx-shot">'+photo(i,'full')+'</span>')+'</span>','横向甩动胶片，方向键逐张浏览')+
 txBar(txIcon('prev','上一张','ArrowLeft')+'<span>35 mm</span>'+txIcon('next','下一张','ArrowRight')),{
 mount(a){txReel(a,1)},
 action(a,k,el,e){
  if(k==='pad'&&e.detail)return;
  txFling(a,a.s.n+(k==='prev'||(k==='pad'&&a.s.n===3)?-1:1));
 },
 on:txDrag({
  start(a,d,e){txCancel(a);Object.assign(d,{from:a.s.pos,n:a.s.n,time:e.timeStamp,v:0})},
  move(a,d,x,y,e){
   const raw=d.from+(d.x-x)/352;
   const p=raw<0?Math.max(-.16,raw/5):raw>3?Math.min(3.16,3+(raw-3)/5):raw;
   const dt=Math.max(4,e.timeStamp-d.time),weight=1-Math.exp(-dt/32);
   d.v=kMix(d.v,(p-a.s.pos)/dt,weight);d.time=e.timeStamp;
   txReel(a,p);
  },
  end(a,d,cancel,e){
   const v=cancel||e.timeStamp-d.time>90?0:d.v;
   txFling(a,cancel?d.n:Math.round(a.s.pos+v*145),v);
  },
  key(a,k,x,y){txFling(a,a.s.n+Math.sign(x+y))}
 })
});
function txScore(a,ms){
 const s=a.s,delay=[0,420,900][s.mode],duration=900+2*delay;
 a.step(ms);
 const slider=a.find('input');
 slider.max=duration;slider.value=ms;slider.setAttribute('aria-valuetext',(ms/1000).toFixed(2)+' 秒，共 '+(duration/1000).toFixed(2)+' 秒');
 a.find('output').textContent=(ms/1000).toFixed(2)+' / '+(duration/1000).toFixed(2)+' s';
 const colors=['#27634f','#b6442c','#474fcd'];
 const body=kRect(0,0,640,400,'#f4f0ea')+
  fills(3,i=>{
   const y=134+i*57,x=48+540*kEase(kPhase(ms,delay*i,delay*i+900)),c=colors[i];
   const icon=i===0?kCircle(x,y,21,c):i===1?kRect(x-20,y-20,40,40,c,6):kPath('M'+x+' '+(y-25)+'l24 44h-48Z',c);
   return kPath('M48 '+y+'H588','none','#d4cfc7',4)+kPath('M48 '+y+'H'+x,'none',c,4)+icon;
  })+
  fills(3,i=>kRect(41+558*i*delay/duration,311+18*i,558*900/duration,12,colors[i],6))+
  kRect(38.5+ms/duration*558,294,5,77,'#1e2320',2.5)+kCircle(41+ms/duration*558,294,10,'#1e2320','stroke="#f4f0ea" stroke-width="3"');
 txPicture(a,body);
}
function txScoreStop(a){
 txCancel(a);const b=a.find('[data-act=play]');
 b.innerHTML=ic('Play');b.setAttribute('aria-label','播放');
}
demo('compare-tween',()=>'<span class="tx-drawing"></span><div class="tx-parts">'+['并行','接力','依次'].map((t,i)=>txBtn('mode-'+i,t,'',i===1)).join('')+'<output></output></div>'+
 txBar(txIcon('play','播放','Play')+txRange('编排进度',690,1740)),{
 mount(a){a.s.mode=1;txScore(a,690)},
 action(a,k,el){
  const s=a.s,duration=Number(a.find('input').max);
  const running=s.animation!=null;
  txScoreStop(a);
  if(k!=='play'){
   s.mode=Number(k.at(-1));txButtons(a,k);
   return txScore(a,Math.round(s.n/duration*[900,1740,2700][s.mode]));
  }
  if(running)return;
  const from=s.n===duration?0:s.n;
  el.innerHTML=ic('Pause');el.setAttribute('aria-label','暂停');
  txAnimate(a,duration-from,t=>txScore(a,Math.round(kMix(from,duration,t))),()=>txScoreStop(a));
 },
 on:{input(a,e){txScoreStop(a);txScore(a,e.target.valueAsNumber)}}
});
function txRoute(a,x,y){
 const end=a.s.alt?235:90;
 a.s.x=kClamp(x,244,396);a.s.y=kClamp(y,64,266);
 const node=a.find('.tx-node');
 node.style.left=a.s.x/6.4+'%';node.style.top=a.s.y/4+'%';
 const wire=(x1,y1,x2,y2,c)=>{
  const offset=Math.max(22,(x2-x1)*.55);
  return kPath(`M${x1} ${y1}C${x1+offset} ${y1} ${x2-offset} ${y2} ${x2} ${y2}`,'none',c,5)+kCircle(x1,y1,7,c)+kCircle(x2,y2,7,c);
 };
 const blue='#3652c7',ink='#20334f';
 const label=(cx,cy,title,active)=>kRect(cx-65,cy-36,130,82,'#cdd7ea',14)+kRect(cx-65,cy-41,130,82,'#ffffff',14,'stroke="'+(active?blue:'#c2cce1')+'" stroke-width="2"')+
  kText(title,cx,cy+9,24,active?ink:'#63728c',600,'middle');
 const body=kRect(0,0,640,400,'#e4ebf6')+kDotField('#bac8d9')+
  label(91,162,'素材',true)+label(549,90,'预览',!a.s.alt)+label(549,235,'导出',a.s.alt)+
  wire(a.s.x+59,a.s.y,484,325-end,'#aabbd5')+wire(a.s.x+59,a.s.y,484,end,blue)+wire(156,162,a.s.x-59,a.s.y,blue);
 txPicture(a,body);a.step(a.s.alt?1:0);
 node.setAttribute('aria-label','拖动滤镜节点，坐标 '+a.s.x+'、'+a.s.y+'，方向键微调');
}
demo('connector',()=>'<span class="tx-drawing"></span>'+txSurface(ic('GripVertical')+'滤镜','移动滤镜节点','node','tx-node')+
 txBar(txBtn('preview','连到预览','Eye',true)+txBtn('export','连到导出','Download',false)),{
 mount(a){txRoute(a,299,126)},
 action(a,k,el,e){
  if(k==='node'){if(!e.detail)txRoute(a,320,162);return}
  a.s.alt=k==='export';txButtons(a,k);txRoute(a,a.s.x,a.s.y);
 },
 on:txDrag({
  start(a,d){d.tx=a.s.x;d.ty=a.s.y},
  move(a,d,x,y){txRoute(a,Math.round(d.tx+x-d.x),Math.round(d.ty+y-d.y))},
  end(a,d,cancel){if(cancel)txRoute(a,d.tx,d.ty)},
  key(a,k,x,y){txRoute(a,a.s.x+5*x,a.s.y+5*y)}
 })
});
// Unit mass, unit step, zero initial velocity. Use the repeated root near critical damping.
function txResponse(stiffness,damping,time){
 const a=damping/2,delta=a*a-stiffness,b=Math.sqrt(Math.abs(delta));
 if(b<1e-6)return 1-(1+a*time)*Math.exp(-a*time);
 if(delta<0)return 1-(Math.cos(b*time)+a/b*Math.sin(b*time))*Math.exp(-a*time);
 return 1-((a+b)*Math.exp((-a+b)*time)-(a-b)*Math.exp((-a-b)*time))/(2*b);
}
function txSpring(a,preview=false){
 const c=a.find('[data-value=damping]').valueAsNumber,k=a.find('[data-value=stiffness]').valueAsNumber;
 a.find('[data-read=damping]').textContent=c;a.find('[data-read=stiffness]').textContent=k;
 const ink='#165545',red='#bb4627',unit=2.4;
 const curve=Array.from({length:337},(_,i)=>(44+i)+','+(239-99*txResponse(k,c,i/336*unit))).join('L');
 const title=c*c===4*k?'临界阻尼':c*c>4*k?'过阻尼':'欠阻尼';
 const body=kRect(0,0,640,400,'#f5ecd7')+
  kPath('M44 42V239H384M445 239V45','none','#b3b7a4',2)+
  kPath('M44 140H592','none','#bd8363',2.5,'stroke-dasharray="5 7"')+
  kText('0',44,270,20,ink)+kText('2.4 s',380,270,20,ink,600,'end')+
  kText(title,588,269,22,ink,600,'end')+kText('1',25,147,18,red)+
  kPath('M'+curve,'none',ink,5)+
  kRect(508,41,8,184,'#ded2b9',4)+kCircle(512,140,29,'none','stroke="#be9167" stroke-width="2" stroke-dasharray="4 6"');
 txPicture(a,body);
 const draw=t=>{
  const response=txResponse(k,c,t*unit),y=239-99*response;
  const x=44+336*t;
  a.find('.tx-marker').style.transform='translate('+x/6.4+'cqw,'+y/6.4+'cqw)';
  a.find('.tx-weight').style.transform='translateY('+y/6.4+'cqw)';
  if(preview!==true)a.step(Math.round(1000*response));
 };
 if(preview===true)draw(.22);else txAnimate(a,unit*1000,draw);
}
demo('spring-lab',()=>'<span class="tx-drawing"></span><i class="tx-marker"></i><i class="tx-weight"></i>'+
 txBar('<div class="tx-rates"><label>阻尼<output data-read="damping"></output>'+txRange('阻尼',9,48,4,1,'damping')+'</label><label>刚度<output data-read="stiffness"></output>'+txRange('刚度',144,400,36,1,'stiffness')+'</label></div>'+txBtn('play','试跑','Play',null,'tx-main')),{
 mount(a){txSpring(a,true)},
 action:txSpring,on:{input:txSpring}
});
