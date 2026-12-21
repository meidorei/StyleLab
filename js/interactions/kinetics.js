function saveArtwork(blob,name){
 const a=document.createElement('a'),url=URL.createObjectURL(blob);
 a.href=url;a.download=name;
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),10000);
}

// Each drawing uses local progress and the current variant.
const kClamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const kPhase=(t,start=0,end=1)=>kClamp((t-start)/(end-start));
const kEase=x=>x*x*(3-2*x);
const kAt=(t,start,end)=>kEase(kPhase(t,start,end));
const kMix=(a,b,p)=>a+(b-a)*p;
const kTau=2*Math.PI;
const kRect=(x,y,w,h,fill,r=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const kCircle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const kPath=(d,fill,stroke='none',width=1,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const kGroup=(transform,body,extra='')=>`<g transform="${transform}" ${extra}>${body}</g>`;
const kText=(value,x,y,size,fill,weight=600,anchor='start',extra='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${value}</text>`;
const kShade=(id,a,b,vertical=true)=>`<defs><linearGradient id="__${id}" x2="${vertical?0:1}" y2="${vertical?1:0}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
const kClip=(id,mask,body)=>`<defs><clipPath id="__${id}">${mask}</clipPath></defs><g clip-path="url(#__${id})">${body}</g>`;
const kDotField=(color,step=28,r=1.5)=>`<defs><pattern id="__dots" patternUnits="userSpaceOnUse" width="${step}" height="${step}">${kCircle(step/2,step/2,r,color)}</pattern></defs>`+kRect(0,0,640,400,'url(#__dots)');
const kGrid=(color,step=40)=>kPath(fills(Math.ceil(640/step),i=>'M'+i*step+' 0v400')+fills(Math.ceil(400/step),i=>'M0 '+i*step+'h640'),'none',color);
function kScene(body,uid){
 return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400" aria-hidden="true" font-family="Arial,Microsoft YaHei,PingFang SC,sans-serif" fill="none" stroke-linecap="round" stroke-linejoin="round">${body.replaceAll('__',uid+'-')}</svg>`;
}
function kinetic(id,ms,poster,modes,draw,{levelAt,trace}={}){
 const picture=(progress,mode=0,uid='frame',manual)=>kScene(draw(kClamp(progress),mode,manual),uid);
 const view=s=>`<div class="kx-piece">
   ${btn('<span class="kx-visual">'+picture(poster,0,s.uid)+'</span>','play','播放动效','kx-play')}
   ${levelAt?'<input class="kx-level" type="range" aria-label="水位百分比" min="0" max="100" value="'+Math.round(levelAt(poster,0))+'">':''}
  </div>`;
 function labelCover(a){
  const next=a.s.played?1-a.s.variant:a.s.variant;
  a.find('.kx-play').setAttribute('aria-label','播放「'+modes[next]+'」，再次点按切换效果');
 }
 function mount(a){
  a.s.variant=0;
  a.s.cover=!!a.view.closest('.motion-card');
  const surface=a.find('.kx-play');
  if(levelAt)surface.setAttribute('aria-description','上下拖动水面调节水位，点按播放充填');
  if(a.s.cover){
   labelCover(a);
   if(!levelAt)surface.setAttribute('aria-description',(trace?'沿笔迹拖动':'左右拖动')+'或按左右方向键调整进度');
  }else{
   surface.insertAdjacentHTML('afterend',`<button type="button" class="kx-mode" data-act="variation" aria-label="当前${modes[0]}，切换为${modes[1]}">${ic('ArrowRightLeft')}<span>${modes[0]}</span></button>`);
  }
  a.onCleanup(()=>stop(a));
 }
 function paint(a,t,manual){
  a.s.progress=t;
  a.s.manual=manual;
  const face=a.find('.kx-visual');
  face.innerHTML=picture(t,a.s.variant,a.s.uid,manual);
  if(levelAt){
   const range=a.find('.kx-level');
   range.value=manual??Math.round(levelAt(t,a.s.variant));
   range.setAttribute('aria-valuetext',range.value+'%');
  }
  face.dataset.position=String(Math.round(t*ms));
 }
 function stop(a){
  cancelAnimationFrame(a.s.raf);
  delete a.s.finishInterpolation;
 }
 function play(a){
  stop(a);
  if(a.s.cover){a.s.played=true;labelCover(a)}
  const length=ms*speed(a);
  a.step(1);
  const finish=()=>{
   stop(a);paint(a,1);a.step(2);
  };
  if(softMotion.matches)return finish();
  a.s.finishInterpolation=finish;
  const start=performance.now();
  const tick=now=>{
   if(!a.root.isConnected)return stop(a);
   if(now-start>=length||softMotion.matches||document.hidden||a.view.hidden)return finish();
   paint(a,kClamp((now-start)/length));a.s.raf=requestAnimationFrame(tick);
  };
  tick(start);
 }
 function setVariant(a,index,t=poster){
  stop(a);
  a.s.variant=index;
  if(a.s.cover)labelCover(a);
  const el=a.find('[data-act=variation]');
  if(el){
   $('span',el).textContent=modes[index];
   el.setAttribute('aria-label','当前'+modes[index]+'，切换为'+modes[1-index]);
  }
  paint(a,t);
 }
 function seek(a,t,manual){
  stop(a);a.step(0);paint(a,kClamp(t),manual);
 }
 const gestures=dragStudy({
  target:levelAt?'.kx-play':'.motion-card .kx-play',
  press(a,e,act){
   if(a.s.cover&&a.s.played)a.s.variant=1-a.s.variant;
   else if(act==='variation')setVariant(a,1-a.s.variant,0);
   play(a);
  },
  move(a,d){
   if(d.start==null){
    d.vertical=Math.abs(d.px)<Math.abs(d.py);
    if(!trace&&d.vertical&&!levelAt)return;
    d.start=a.s.progress??poster;
    d.manual=a.s.manual;
   }
   // Relative travel keeps the first dragged frame close to the current one.
   if(levelAt&&d.vertical)return seek(a,1,Math.round(kClamp((350-d.y*400)/300)*100));
   const t=trace?trace(d.x*640,d.y*400,a.s.progress??poster):d.start+d.dx/60;
   seek(a,t);
  },
  finish(a,d,cancel){
   if(cancel&&d.start!=null)seek(a,d.start,d.manual);
  },
  on:{
   input(a,e){
    if(e.target.matches('.kx-level'))seek(a,1,e.target.valueAsNumber);
   },
   keydown(a,e){
    if(!a.s.cover||a.s.drag||!e.target.matches('.kx-play'))return;
    const t=a.s.progress??poster;
    const next={ArrowLeft:t-.05,ArrowRight:t+.05,Home:0,End:1}[e.key];
    if(next==null)return;
    e.preventDefault();seek(a,next);
   }
  }
 });
 demo(id,view,{mount,play,picture,ms,modes,setVariant,...gestures});
}
kinetic('word-cascade',1600,.89,['从左侧','从中间'],(t,m)=>{
 const ink='#161c2e',red='#e75230',blue='#2e50b0';
 const text='字有节奏';
 const print=(line,y,ndx)=>kClip('row'+ndx,kRect(0,y-102,640,116,'white'),Array.from(line).map((ch,i)=>{
  const order=m?Math.abs(1.5-i)-.5:i;
  const f=kAt(t,.12*order+.18*ndx,.12*order+.18*ndx+.43);
  return kText(ch,42+i*126,y+121*(1-f),114,i===3?red:ink,900,'start','letter-spacing="-3"');
 }).join(''));
 return kRect(0,0,640,400,'#f5efdc')+kPath('M43 77H596 M43 317H596','none',ink,2)+
  kText('TYPE IN MOTION',44,56,20,ink,700,'start','letter-spacing="3"')+
  kGroup('translate(566 42) rotate('+360*t+')',fills(8,i=>kPath('M0 -11V-25','none',blue,7,'transform="rotate('+i*45+')"')))+
  print(text,186,0)+print('动在瞬间',297,1)+kText('01  /  04',45,361,20,blue)+kRect(166,350,180*t,6,blue);
});
function kFlightMap(){
 const shore='M-320 534 Q20 425 38 367T119 322Q166 324 182 261T270 222Q306 241 330 209T377 172Q419 188 446 147T523 146Q560 153 586 94T733 86L1090 -250H-320Z';
 return kRect(-600,-450,1800,1400,'#123755')+
  kPath(shore,'none','#184b68',85)+kPath(shore,'none','#23637a',37)+
  kPath(shore,'#23766f','#6db9a4',2)+
  kPath('M-60 316Q48 220 76 243T177 185T263 168T345 123T445 98T567 31L779 -200H-60Z','#216962')+
  kPath('M-35 149Q166 106 223 55T443 -18V-220H-35Z','#205e5a')+
  kPath('M446 301q31 -45 46 -21t-3 62q-4 33 -33 27t-10 -68M521 257q-4 -22 18 -18t-1 27q-13 8 -17 -9','#23766f','#6db9a4',2)+
  fills(9,i=>kPath('M-250 '+(i*87-90)+'H940M'+(i*105-97)+' -90V580','none','#b2ddce',1,'opacity=".12"'));
}
function kTerrain(){
 const ground='#225259',coast='#428479';
 return kRect(-600,-450,1800,1400,'#122e39')+
  kPath('M-500 -150H800V61L657 83 606 67 565 109 535 91 469 144 478 175 431 201 403 184 362 232 292 223 271 279 217 262 192 322 155 307 100 375 41 361 -100 458H-500Z',ground,coast,2)+
  kPath('M-90 364L37 299 104 321 146 258 228 232 261 190 348 190 437 102 504 87 559 47 746 56M-28 220 L116 197 159 136 237 141 291 98 332 94 366 46 591 12','none',coast,1.2)+
  kPath('M532 410L454 354 421 311 437 258 461 236 478 259 469 308 518 348Z M567 159L599 148 626 162 603 183 587 174Z',ground,coast,2)+
  fills(9,i=>kPath('M-250 '+(i*87-90)+'H940M'+(i*105-97)+' -90V580','none','#b2ddce',.9,'opacity=".16"'))+
  fills(42,i=>kCircle((71*i)%602,24+((135*i)%279),i%6===0?2.8:1.3,'#baddcd','opacity=".42"'));
}
// The lookup table stores accumulated lengths; interpolate within one small segment.
function kSamplePath(points){
 let sum=0;
 const lengths=points.map(([x,y],i)=>{
  if(i)sum+=Math.hypot(x-points[i-1][0],y-points[i-1][1]);
  return sum;
 });
 const at=t=>{
  const length=sum*kClamp(t);
  const i=Math.max(1,lengths.findIndex(n=>n>=length));
  const f=(length-lengths[i-1])/(lengths[i]-lengths[i-1]||1);
  const [x,y]=points[i-1],[u,v]=points[i];
  return [kMix(x,u,f),kMix(y,v,f),Math.atan2(v-y,u-x)*180/Math.PI];
 };
 // At a crossing, prefer the branch near the last pen position.
 const nearest=(x,y,previous)=>{
  let best=Infinity,index=0;
  for(let i=0;i<points.length;i++){
   const [u,v]=points[i];
   const distance=(u-x)**2+(v-y)**2+Math.min(16**2,((lengths[i]-previous*sum)*.1)**2);
   if(distance<best){best=distance;index=i}
  }
  return lengths[index]/sum;
 };
 return {at,nearest,path:'M'+points.join('L')};
}
function kBezierLine(points){
 const array=[];
 for(let i=0;i<points.length-1;i+=3){
  for(let j=i?1:0;j<=64;j++){
   const u=j/64,v=1-u;
   array.push([0,1].map(k=>v*v*v*points[i][k]+3*v*v*u*points[i+1][k]+3*v*u*u*points[i+2][k]+u*u*u*points[i+3][k]));
  }
 }
 return kSamplePath(array);
}
const kAirline=kBezierLine([[104,292],[167,41],[394,42],[522,113]]);
const kReturnFlight=kBezierLine([[522,113],[394,42],[167,41],[104,292]]);
kinetic('route-flight',2400,.52,['跟随','全景返航'],(t,m)=>{
 const route=m?kReturnFlight:kAirline;
 const p=kAt(t,.03,.94),[x,y,angle]=route.at(p);
 const zoom=m?1:1+.22*Math.sin(t*Math.PI)**2;
 const marker=(x,y,text)=>kCircle(x,y,20,'#ffe29a44')+kCircle(x,y,10,'#122e39','stroke="#ffdc79" stroke-width="5"')+
  kText(text,x,y+46,20,'#fff',700,'middle','stroke="#123755" stroke-width="4" paint-order="stroke"');
 const plane='M34 0Q33 -4 23 -5L8 -6 -12 -32 -19 -32 -10 -5 -26 -3 -33 -12 -37 -12 -34 0 -37 12 -33 12 -26 3 -10 5 -19 32 -12 32 8 6 23 5Q33 4 34 0Z';
 return kGroup('translate('+(320+(320-x)*(zoom-1))+' '+(200+(128-y)*(zoom-1))+') scale('+zoom+') translate(-320 -200)',
  kFlightMap()+kPath(route.path,'none','#dbf8f1',3,'stroke-dasharray="5 9"')+
  kPath(route.path,'none','#ffda6e',5,'pathLength="1" stroke-dasharray="'+p+' 1"')+
  marker(104,292,'南湾')+marker(522,113,'东岛')+
  kGroup('translate('+x+' '+y+') rotate('+angle+')',kPath(plane,'#0d254877','none',1,'transform="translate(-2 7)"')+kPath(plane,'#ffdd74')+kPath('M34 0H-34L-37 12 -33 12 -26 3 -10 5 -19 32 -12 32 8 6 23 5Q33 4 34 0','#ffb544')));
});
function kHills(t){
 const disc=kCircle(427-34*t,116+18*t,73,'#ffedb2');
 return kShade('hSky','#67639e','#ff9569')+kRect(0,0,640,400,'url(#__hSky)')+disc+
  kGroup('translate('+(-10*t)+' 0)',kPath('M-30 209L123 118 160 143 217 117 249 143 291 134 354 185 448 155 502 159 696 87V430H-30Z','#a76070'))+
  kGroup('translate('+(-29*t)+' 0)',kPath('M-30 158L19 152 115 204 162 198 300 247 474 175 578 194 683 142V430H-30Z','#533e62'))+
  kGroup('translate('+(-75*t)+' 0)',kPath('M-30 242Q135 155 326 258T735 178V412H-30Z','#192744')+
   fills(18,i=>{
    const u=.28+i*.032;
    return kPath('M-10 0L0 -'+(26+i%5*7)+' 10 0Z','#192744','none',1,'transform="translate('+(326+382*u+27*u*u)+' '+(262+206*u-286*u*u)+')"');
   }))+
  kGroup('translate('+(45+95*t)+' '+(75-15*t)+')',kPath('M0 0q10 -1 13 6q6 -8 14 -8M34 18q7 -1 10 4q4 -7 11 -6M53 -12q7 -2 9 4q5 -6 11 -6','none','#232338',3));
}
kinetic('caption-track',3000,.52,['高亮','划线'],(t,m)=>{
 const frame=Math.min(74,Math.floor(t*75)),starts=[0,15,32,48,63];
 const words=['在','群山','之间','听见','风'],current=starts.findLastIndex(n=>frame>=n);
 const size=41,gap=6;
 let x=(640-words.join('').length*size-words.length*16-(words.length-1)*gap)/2;
 return kHills(t)+words.map((word,i)=>{
  const w=word.length*size+16,active=i===current;
  const item=(active?(m?kRect(x,335,w,6,'#ffde87',3):kRect(x,272,w,64,'#ffde87',11)):'')+
   kText(word,x+w/2,319,size,active&&!m?'#192744':'#fffbeb',700,'middle');
  x+=w+gap;return item;
 }).join('');
});
kinetic('tile-wave',1800,.56,['中心','左上角'],(t,m)=>{
 const tones=[['#fff6d9','#ffe6a7'],['#ffcb83','#ff9b5d'],['#ff9076','#f45858'],['#e26e98','#bc437f'],['#9675dc','#634ca9'],['#514f7d','#363756']];
 return kShade('bed','#292740','#161628')+kRect(0,0,640,400,'url(#__bed)')+
  kShade('off','#4d4d69','#373851')+tones.map(([a,b],i)=>kShade('tone'+i,a,b)).join('')+
  fills(77,i=>{
   const x=i%11,y=i/11|0,r=Math.hypot(x-5,y-3);
   const dist=m?Math.hypot(x,y)/Math.sqrt(136):r/Math.sqrt(34);
   const p=kAt(t,.57*dist,.57*dist+.43),z=Math.sin(p*Math.PI);
   const color=p<.5?'off':'tone'+Math.floor(r);
   const block=kRect(-21,-17,42,42,'#0e0e20',10)+kRect(-21,-19,42,42,'url(#__'+color+')',10)+
    kRect(-21,-19,42,42,'#231a4144',10)+kRect(-21,-22,42,41,'url(#__'+color+')',10)+
    kPath('M-19 -15Q-17 -21 -10 -21H10Q16 -21 19 -15','none',p<.5?'#ffffff1f':'#ffffff80',2);
   return kGroup('translate('+(75+x*49)+' '+(55+y*48-z*7)+') rotate('+(z*11)+') scale('+Math.max(.015,Math.abs(Math.cos(p*Math.PI)))+' 1)',block);
  });
});
const kInkLine=kBezierLine([[79,232],[210,8],[289,40],[156,187],[10,351],[371,108],[256,168],[166,220],[188,304],[253,253],[320,200],[302,160],[321,194],[353,250],[379,98],[421,144],[452,179],[340,316],[408,270],[469,229],[547,127],[559,158]].map(([x,y])=>[x,y+26]));
kinetic('ink-trail',2200,.72,['留墨','追光'],(t,m)=>{
 const p=kPhase(t,0,.89),tail=m?kPhase(t,.28,1):0,[x,y,angle]=kInkLine.at(p);
 return kRect(0,0,640,400,'#142d25')+kDotField('#39604b',25,1.3)+
  kPath('M50 140H590M50 282H590','none','#a4c69c',1.3,'stroke-dasharray="6 10" opacity=".6"')+
  kPath(kInkLine.path,'none','#34584c',8)+
  kPath(kInkLine.path,'none','#d4fd94',10,'pathLength="1" stroke-dasharray="'+(p-tail)+' 2" stroke-dashoffset="'+(-tail)+'"')+
  kGroup('translate('+x+' '+y+') rotate('+angle+')',kCircle(0,0,14,'#f8f3dc')+kPath('M-6 -5L9 0 -6 5Z','#142d25'));
},{trace:(x,y,t)=>.89*kInkLine.nearest(x,y,kPhase(t,0,.89))});
kinetic('shape-shift',1600,.34,['星芒','方圆'],(t,m)=>{
 const f=kAt(t,.03,.94);
 // Interpolate matching polar samples. Successive insets turn with the silhouette.
 const contour='M'+fills(144,i=>{
  const a=i*kTau/144,c=Math.cos(a),v=Math.sin(a);
  const from=133+20*Math.cos(6*a);
  const to=m?126/Math.pow(c**6+v**6,1/6):113+38*Math.cos(8*a);
  const r=kMix(from,to,f);
  return (i?'L':'')+(r*c).toFixed(2)+' '+(r*v).toFixed(2);
 })+'Z';
 return kShade('silk','#fff6ed','#f9dfeb')+kRect(0,0,640,400,'url(#__silk)')+
  kShade('petal','#ff9b53','#d42771')+kShade('rose','#ffbd72','#f85a76')+
  kShade('bud','#fff6be','#ffad64')+
  kGroup('translate(320 200) rotate('+(f*90)+')',
   ['petal','rose','bud'].map((name,i)=>kPath(contour,'url(#__'+name+')','none',1,
    'transform="rotate('+(i*(24-8*f))+') scale('+(1-.244*i)+')"')).join('')+
   kCircle(0,0,30,'#fff7e4'));
});
kinetic('split-flap',1400,0,['逐位','同时'],(t,m)=>{
 const cream='#fff2d9';
 return kShade('case','#292c36','#12141b')+kRect(0,0,640,400,'url(#__case)')+
  kShade('upper','#4c505b','#343841')+kShade('lower','#252933','#343843')+
  fills(4,i=>{
   const lag=m?.24:(3-i)*.155,p=kAt(t,lag,lag+.5);
   const old='0959'[i],now='1000'[i],v=Math.abs(1-2*p);
   const face=(digit,top)=>kClip('fl'+i+top+digit,kRect(0,top?0:88,125,88,'white'),
    kRect(0,0,125,176,top?'url(#__upper)':'url(#__lower)',15)+kText(digit,62.5,137,145,cream,700,'middle'));
   const half=p<.5;
   return kGroup('translate('+(43+i*132+(i>1?33:0))+' 109)',
    kRect(0,6,125,176,'#080e15',15)+face(now,true)+face(old,false)+
    kGroup('translate(0 88) scale(1 '+v+') translate(0 -88)',face(half?old:now,half)+
     kRect(0,half?0:88,125,88,'#121820',9,'opacity="'+.56*(1-v)+'"'))+
    kRect(0,86,125,5,'#151921')+kRect(0,79,6,19,'#10141b')+kRect(119,79,6,19,'#10141b'));
  })+kCircle(320,172,8,'#ff8650')+kCircle(320,225,8,'#ff8650');
});
function kAlbum(i){
 const [a,b,c]=[['#f3633e','#282425','#ffc883'],['#164a4b','#ece1ba','#93d8bf'],['#2845b3','#ffbcbc','#ee5652']][i];
 const cover=kRect(0,0,184,184,a,6)+kClip('album'+i,kRect(0,0,184,184,'white',6),
  [fills(7,j=>kCircle(125,125,117-15*j,j%2?b:c))+kCircle(125,125,10,a),
   fills(7,j=>kPath('M-8 '+(29*j)+'q66 -28 112 9t90 -3','none',j%2?b:c,21)),
   fills(9,j=>kGroup('rotate('+j*40+' 92 92)',kRect(76,9,33,82,j%2?c:b,16)))][i]);
 return cover+kRect(6,0,4,184,'#0808201c')+kRect(10,0,2,184,'#ffffff38');
}
kinetic('layout-flip',1350,.93,['首张','次张'],(t,m)=>{
 const p=kAt(t,.02,.92);
 return kShade('paper','#fff7e6','#ecdfc6')+kRect(0,0,640,400,'url(#__paper)')+
  [2,1-m,m].map(i=>{
   const chosen=i===m,n=i<m?i:i-1,x=kMix(59+180*i,chosen?92:425,p),y=kMix(119,chosen?69:69+n*140,p);
   const size=kMix(162,chosen?262:122,p);
   const disc=kCircle(92,92,89,'#242324')+fills(5,j=>kCircle(92,92,45+j*8,'none','stroke="#45403e" stroke-width="1.4"'))+
    kCircle(92,92,31,'#f7be71')+kCircle(92,92,6,'#18181a');
   return kGroup('translate('+x+' '+y+') scale('+size/184+')',
    kRect(1,5,184,184,'#492b1929',7)+(chosen?kGroup('translate('+(43*p)+' 0)',disc):'')+kAlbum(i));
  }).join('');
});
function kPlayingCard(i,side){
 const ink=i===1?'#162138':'#df3c36';
 const suit=[
  'M0 46C-5 35 -52 1 -46 -23C-40 -48 -13 -49 0 -27C13 -49 40 -48 46 -23C52 1 5 35 0 46Z',
  'M0 -49C9 -30 47 -12 46 12C45 38 14 39 5 22Q6 36 18 46H-18Q-6 36 -5 22C-14 39 -45 38 -46 12C-47 -12 -9 -30 0 -49Z',
  'M0 -51L39 0 0 51 -39 0Z'
 ][i];
 const edge=side>0?65:-65;
 const corner=kText('A',edge,-193,31,ink,700,'middle')+kPath(suit,ink,'none',1,'transform="translate('+edge+' -175) scale(.21)"');
 return kRect(-94,-226,188,265,'#031c2336',17)+kRect(-91,-232,182,261,'url(#__card)',14,'stroke="#dcd8cb" stroke-width="2"')+
  corner+kGroup('translate(0 -203) rotate(180)',corner)+kPath(suit,ink,'none',1,'transform="translate(0 -102)"');
}
kinetic('sheet-stack',1550,.93,['向右','向左'],(t,m)=>{
 const side=m?-1:1;
 return kShade('felt','#256554','#0f413d')+kRect(0,0,640,400,'url(#__felt)')+kShade('card','#fffef7','#f7f3e6')+
  [0,2,1].map(i=>{
   const a=1-i,p=kAt(t,i*.14,.71+i*.14);
   return kGroup('translate('+(320+side*a*(4+94*p))+' '+(301-15*kAt(t,0,.8)+Math.abs(a)*19*p-24*Math.sin(p*Math.PI))+') rotate('+(side*a*(2+22*p))+')',kPlayingCard(i,side*a));
  }).join('');
});
// Evaluate all links at a fixed simulation step, independent of the display frame rate.
function kLinks(t,m){
 const pos=Array(10).fill(0),v=pos.slice(),n=Math.round(480*t);
 for(let j=0;j<=n;j++){
  pos[0]=kAt(j,0,90)-.74*kAt(j,164,262)+.45*kAt(j,297,357);
  for(let i=1;i<10;i++){
   v[i]+=((pos[i-1]-pos[i])*(m?3000:2030)-v[i]*(m?92:55))/240;
   pos[i]+=v[i]/240;
  }
 }
 return pos;
}
kinetic('spring-chain',2000,.14,['柔软','紧实'],(t,m)=>{
 const pos=kLinks(t,m),points=pos.map((p,i)=>[77+i*54,295-p*202]);
 const enamel=['#f46b46','#fa8153','#ff965e','#ffac68','#ffc47d','#ffd790','#96d8c9','#64c6bd','#3ba7ae','#237e93'];
 return kShade('well','#fff9ed','#f6e6d0')+kRect(0,0,640,400,'url(#__well)')+
  '<defs><radialGradient id="__gloss" cx=".31" cy=".22" r=".79"><stop stop-color="#fff" stop-opacity=".7"/><stop offset=".44" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#542137" stop-opacity=".22"/></radialGradient></defs>'+
  kPath('M'+points.join('L'),'none','#985f3e',9)+
  points.map(([x,y],i)=>{
   const r=i?25:30;
   return kCircle(x,y+7,r,'#76401926')+kCircle(x,y,r,enamel[i])+kCircle(x,y,r,'url(#__gloss)')+
    kCircle(x,y,6,'#4c271951','stroke="#ffffff66" stroke-width="2"');
  }).join('');
});
const fluidLevel=(t,m)=>12+(m?83:60)*kAt(t,0,.88);
kinetic('liquid-meter',2000,.61,['72%','95%'],(t,m,value)=>{
 const percent=value??fluidLevel(t,m),level=percent/100,y=350-300*level;
 const amplitude=value==null?(1-t)*21:Math.min(7,300*level,300*(1-level));
 const wave=(phase,base)=>'M153 376'+fills(73,i=>'L'+(153+i*4.6)+' '+(y+base+amplitude*Math.sin(i*.154+t*kTau*2+phase)))+'V376Z';
 const back=wave(3,-amplitude*2/7),front=wave(0,0);
 const label=color=>kText(Math.round(percent)+'%',320,226,79,color,750,'middle');
 return kShade('mint','#e6faf1','#bde7df')+kRect(0,0,640,400,'url(#__mint)')+
  kCircle(320,207,161,'#13605320')+kCircle(320,200,161,'#fff')+
  kClip('tank',kCircle(320,200,150,'white'),kRect(150,0,340,400,'#e6f9ef')+kPath(back,'#9af1c4')+label('#134c45')+
   kPath(front,'#047663')+kClip('level',kPath(front,'white'),label('#fff'))+
   fills(9,i=>kCircle(211+i*25,333-((i*63+t*98)%82),3+i%4,'#bbffe4','opacity="'+(1-t)*kPhase(333-((i*63+t*98)%82),y+12,y+39)+'"')));
},{levelAt:fluidLevel});
kinetic('line-race',2100,.83,['动态排名','固定行位'],(t,m)=>{
 const names=['海岸','山谷','城市','森林'],values=[84,66,47,32].map((v,i)=>kMix(v,[47,82,94,59][i],kAt(t,.05,.92)));
 const colors=['#f68158','#a4e5cc','#b4c2ff','#f2d783'];
 const ranks=values.map((v,i)=>m?i:values.reduce((sum,n,j)=>i===j?sum:sum+kAt(n-v,-3.7,3.7),0));
 // At crossings the incoming label and value ride inside the bar. Keep the
 // outgoing pair just outside and paint the incoming one last.
 const inset=ranks.map((r,i)=>kAt(Math.min(...ranks.slice(0,i).map(n=>Math.abs(r-n))),.85,.51));
 return kRect(0,0,640,400,'#172538')+
  fills(5,i=>kPath('M'+(126+100*i)+' 83v234','none','#364961',1.2,'stroke-dasharray="4 6"'))+
  [0,1,2,3].sort((a,b)=>inset[a]-inset[b]).map(i=>{
   const v=values[i],w=v*4.23,p=inset[i];
   const outside=kText(names[i],45,29,23,'#fff')+kText(Math.round(v),139+w,28,23,colors[i],700);
   const inside=kText(names[i],140,29,23,'#172538')+kText(Math.round(v),113+w,28,23,'#172538',700,'end');
   return kGroup('translate(0 '+(90+ranks[i]*60)+')',kRect(126,0,w,41,colors[i],5)+
    kGroup('translate(0 0)',outside,'opacity="'+(1-p)+'"')+kGroup('translate(0 0)',inside,'opacity="'+p+'"'));
  }).join('');
});
kinetic('ring-proof',2700,.23,['12 等分','24 等分'],(t,m)=>{
 const count=m?24:12,r=128,angle=Math.PI/count,dx=r*Math.sin(angle),dy=r*Math.cos(angle);
 const split=kAt(t,.04,.26),expand=kAt(t,.23,.79),f=kAt(t,.76,.96);
 const sector='M0 0L'+(-dx)+' '+(-dy)+' A'+r+' '+r+' 0 0 1 '+dx+' '+(-dy)+' Z';
 const left=320-(count-1)*dx/2;
 return kShade('cream','#fffaeb','#f7ebce')+kRect(0,0,640,400,'url(#__cream)')+
  kShade('sea','#198879','#0b504c')+kShade('sun','#ffb642','#f26337')+
  fills(count,i=>{
   const initial=2*angle*i,rotation=i%2?180:0,spin=(rotation-initial*180/Math.PI+540)%360-180;
   const d=split*23*(1-expand),x=320+Math.sin(initial)*d+((left+i*dx)-320)*expand;
   const y=200-31*f-Math.cos(initial)*d+(i%2?-1:1)*dy/2*expand;
   return kGroup('translate('+x+' '+y+') rotate('+(initial*180/Math.PI+spin*expand)+')',
    kPath(sector,i%2?'url(#__sun)':'url(#__sea)','#fff7e5',2)+
    kPath('M'+(-dx*.9)+' '+(-dy*.9)+'A115.2 115.2 0 0 1 '+dx*.9+' '+(-dy*.9),'none','#fff',3,'opacity=".36"'));
  })+kText('πr²',320,318,50,'#104942',700,'middle','opacity="'+f+'" font-family="Georgia,serif" font-style="italic"');
});
function kStreetMap(wire){
 const roads=wire?kRect(0,0,480,240,'#164458')+
  fills(13,i=>kPath('M'+i*40+' 0v240','none','#8cc6d1',1.5))+fills(7,i=>kPath('M0 '+i*40+'h480','none','#8cc6d1',1.5)):
  kRect(0,0,480,240,'#ffe8bd')+
  kPath('M0 0H165L134 73 53 47 22 113H0Z M295 240L336 177 459 122 480 153V240Z','#89cda0')+
  kGroup('rotate(23 240 120)',fills(10,i=>kPath('M'+(i*57)+' -165v550','none','#fffaf0',7))+
   fills(8,i=>kPath('M-100 '+(i*57-115)+'h700','none','#fffaf0',7)))+
  kPath('M-27 173C114 140 115 243 234 144S356 63 514 128','none','#69c4dc',40)+
  kPath('M18 0L181 88 123 240M337 0L281 135 480 213','none','#fffdf6',13);
 const ink=wire?'#ffd05e':'#ea4836';
 return roads+kPath('M61 148L98 61 181 96 154 160 273 210 303 143 363 168 393 97','none',ink,8)+
  kCircle(61,148,12,'#145664','stroke="white" stroke-width="6"')+
  kPath('M393 104Q362 73 362 54A31 31 0 0 1 424 54Q424 73 393 104Z',ink,'white',4)+kCircle(393,54,11,'white');
}
kinetic('vector-fold',1800,.56,['街区','线框'],(t,m)=>{
 const p=kAt(t,0,.95),width=39+81*p,lift=54*Math.sqrt(1-(width/120)**2),x=320-2*width;
 return kShade('sky','#e0f6f1','#a9dfd7')+kRect(0,0,640,400,'url(#__sky)')+
  kShade('valley','#14334202','#1e3c54b8',false)+kShade('ridge','#163952c4','#1839501a',false)+
  '<defs><g id="__streets">'+kStreetMap(m)+'</g></defs>'+
  fills(4,i=>{
   const dir=i%2?1:-1,y=80-dir*lift/2;
   return kGroup('matrix('+(width/120)+' '+(dir*lift/120)+' 0 1 '+(x+i*width)+' '+y+')',
    kRect(1,13,120,240,'#0b545826')+kRect(0,5,120,240,'#13515626')+
    kClip('street'+i,kRect(0,0,120.4,240,'white'),'<use href="#__streets" x="'+(-i*120)+'"/>')+
    kPath('M0 5H120M0 235H120'+(i===0?'M5 0V240':i===3?'M115 0V240':''),'none','#fffef6',10,'stroke-linecap="butt"')+
    kRect(0,0,120,240,dir===1?'url(#__valley)':'url(#__ridge)',0,'opacity="'+(1-p)*(dir===1?1:.55)+'"')+
    kPath('M0 0V240','none','#ffffff',2,'opacity="'+(1-p)+'"'));
  });
});
kinetic('signal-path',2400,.49,['并行','接力'],(t,m)=>{
 const y=[95,197,299],colors=['#b9a8ff','#ff9b83','#92e5bf'],start=m?[.09,.29,.49]:[.09,.09,.09],end=m?[.29,.49,.79]:[.45,.79,.61];
 const p=kPhase(t,0,.09),q=kPhase(t,.79,1);
 const line=(d,f,color='#faf3e4')=>kPath(d,'none','#414254',6)+kPath(d,'none',color,5,'pathLength="1" stroke-dasharray="'+f+' 1"');
 return kRect(0,0,640,400,'#17182b')+kDotField('#3b3d59',24,1.3)+
  line('M86 197H145',p)+line('M497 197H564',q)+
  y.map((v,i)=>{
   const f=kPhase(t,start[i],end[i]),color=colors[i];
   return line('M145 197C189 197 168 '+v+' 238 '+v+'H406C472 '+v+' 453 197 497 197',f,color)+
    kRect(253,v-32,135,64,'#23263d',19,'stroke="'+color+'" stroke-width="2"')+
    kText(['字形','图像','配色'][i],274,v+8,23,'#fff')+
    kCircle(356,v,12,'none','stroke="'+color+'" stroke-width="3.8" pathLength="1" stroke-dasharray="'+f+' 1" transform="rotate(-90 356 '+v+')"');
  }).join('')+
  kCircle(78,197,27,'#fff3df')+kPath('M70 184L90 197 70 210Z','#17182b')+
  kCircle(564,197,32,t>=.999?'#92e5bf':'#393955')+kPath('M551 198l8 8 18 -20','none',t>=.999?'#143832':'#d3d5e4',5);
});
kinetic('icon-scene',1800,.42,['投递','退回'],(t,m)=>{
 const p=kAt(t,0,.28),q=kAt(t,.25,.58),f=kAt(t,.56,.96),blue='#2c50c6';
 return kShade('bg','#edf1ff','#c7d6ff')+kRect(0,0,640,400,'url(#__bg)')+
  kCircle(320,196,163,'#d1dfff')+kCircle(320,196,185,'none','stroke="#f8fbff" stroke-width="2" stroke-dasharray="3 15"')+
  kGroup('translate(0 '+(22-14*q)+')',kRect(187,136,266,161,blue,21)+
  kPath('M191 146L320 '+(217-167*p)+' 449 146Z','#466ad6')+
  kClip('letter',kRect(210,53,220,235,'white'),kGroup('translate(0 '+(56-105*q)+')',kRect(215,130,210,126,'#fff',14)+
   kRect(239,151,102,11,blue,6)+kRect(239,177,164,9,'#a0b7fa',6)+kRect(239,199,134,9,'#c1d4f9',6)))+
  kPath('M187 143L320 226 453 143V278Q453 297 432 297H207Q187 297 187 277Z','#819ff9')+
  kPath('M190 287L320 199 451 287Q445 298 432 298H206Q194 298 190 287Z','#a3bcff')+
  kPath('M189 142L320 '+(228-89*p)+' 451 142Z','#567eec','none',1,'opacity="'+(1-p)+'"'))+
  kGroup('translate(444 268) scale('+(f+.13*Math.sin(f*Math.PI))+')',kCircle(0,0,51,blue,'stroke="white" stroke-width="6"')+
   kPath(m?'M23 20V5Q23 -8 9 -8H-20M-5 -23L-20 -8 -5 7':'M-22 0L-7 16 23 -18','none','white',9,'pathLength="1" stroke-dasharray="'+f+' 1"'));
});
kinetic('palette-wipe',1800,.09,['横向','纵向'],(t,m)=>{
 const alt=t>=.5;
 const poster=alt?kRect(0,0,640,400,'#c7c8f2')+kCircle(491,200,110,'#183635')+
  fills(12,i=>kGroup('rotate('+i*30+' 491 200)',kRect(478,118,26,83,'#f6c45e',13)))+
  kText('LUNA',199,240,112,'#183635',900,'middle','letter-spacing="-5"'):
  kRect(0,0,640,400,'#f0bb4c')+kCircle(478,200,118,'#eb5b3e')+
  fills(7,i=>kPath('M352 '+(202+i*16)+'h246','none','#f0bb4c',4+i*1.85))+
  kText('SOL',194,250,142,'#183635',900,'middle','letter-spacing="-6"');
 return poster+fills(7,i=>{
   const d=kAt(t,i*.031,.295+i*.031)+kAt(t,.51+i*.031,.81+i*.031)-1;
   const fill=['#255b51','#f9e9c5','#e85844','#bbc0f0'][i%4];
   return m?kRect(i*640/7,400*d,93,400,fill):kRect(640*d,i*400/7,640,58,fill);
  });
});
function kBlock(x,y,w,h,colors){
 const d=w*.5,[top,l,r]=colors;
 return kGroup('translate('+x+' '+y+')',
  kPath('M0 '+(-d)+'L'+w+' 0 0 '+d+' '+(-w)+' 0Z',top)+
  kPath('M'+(-w)+' 0L0 '+d+'v'+h+'L'+(-w)+' '+h+'Z',l)+
  kPath('M'+w+' 0L0 '+d+'v'+h+'L'+w+' '+h+'Z',r)+
  kPath('M'+(-w)+' 0L0 '+d+' '+w+' 0M0 '+d+'v'+h,'none','#ffffff70',1.5));
}
kinetic('iso-blocks',2400,.76,['分层','螺旋'],(t,m)=>{
 const cubes=[];
 for(let z=0;z<3;z++)for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const ring=[0,1,2,7,8,3,6,5,4][i*3+j],index=m?ring*3+z:z*9+i*3+j;
  const phase=kAt(t,index*.025,.35+index*.025);
  const colors=[['#82b0fa','#3669c7','#183786'],['#ffab82','#ed603b','#ae382c'],['#ffe8a3','#f5b64a','#b86622']][(i+2*j+z)%3];
  const x=320+(i-j)*51+(1-phase)*((i-j)*53),y=189+(i+j)*25.5-51*z+(1-phase)*((i+j-2)*6-(z-1)*40);
  cubes.push({depth:i+j+z,index,piece:kBlock(x,y,49,48,colors)});
 }
 cubes.sort((a,b)=>a.depth-b.depth||a.index-b.index);
 return kRect(0,0,640,400,'#f2e7d5')+kDotField('#cebeac',25)+
  kPath('M160 238L320 158 490 243 330 323Z','#d5c4ae')+cubes.map(c=>c.piece).join('');
});
