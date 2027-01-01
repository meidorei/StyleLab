// Gesture coordinates are relative to the live artwork, including after a resize.
function caseLimit(x,min=0,max=100){return Math.max(min,Math.min(max,x))}
function caseDrag(root,selector,handlers){
 let drag,block;
 root.addEventListener('pointerdown',e=>{
  const node=e.target.closest(selector);
  if(!node||drag||!e.isPrimary||e.button!==0)return;
  block=null;
  const box=node.getBoundingClientRect();
  drag={id:e.pointerId,node,box,x:e.clientX,y:e.clientY};
  handlers.start?.(drag,e);
  // Capture a tap on its button. Transfer to the canvas only once dragging starts.
  const button=e.target.closest('button');
  drag.target=button&&node.contains(button)?button:node;
  drag.target.setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointermove',e=>{
  const d=drag;
  if(!d||e.pointerId!==d.id)return;
  d.dx=e.clientX-d.x;d.dy=e.clientY-d.y;
  if(!d.moved&&Math.hypot(d.dx,d.dy)<=4)return;
  if(!d.moved&&d.target!==d.node)d.node.setPointerCapture(e.pointerId);
  d.moved=true;
  d.u=caseLimit((e.clientX-d.box.x)/d.box.width*100);
  d.v=caseLimit((e.clientY-d.box.y)/d.box.height*100);
  handlers.move(d,e);
 });
 function end(e){
  const d=drag;
  if(!d||d.id!==e.pointerId)return;
  if(e.type==='lostpointercapture'&&e.target!==d.node&&d.node.hasPointerCapture(e.pointerId))return;
  drag=null;
  if(d.moved)block=d.node;
  handlers.end?.(d,e.type!=='pointerup',e);
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(name,end);
 root.addEventListener('click',e=>{
  if(e.detail&&block?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}
  block=null;
 },true);
}
function caseRedraw(root,view,s,key){
 root.innerHTML=view.render(s);
 if(typeof syncAnnotations==='function')syncAnnotations();
 if(key)$('[data-choice="'+key+'"]',root)?.focus({preventScroll:true});
}
function caseArrows(e,fn){
 if(e.altKey||e.ctrlKey||e.metaKey)return false;
 const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:-1,ArrowUp:1}[e.key];
 if(!step)return false;
 e.preventDefault();e.stopPropagation();fn(step);return true;
}
function caseDrawing(html){return html.replaceAll('XID','instanceArt')}

// Instance: figma
defineInstance('figma',{
 title:'海报图层编排',icon:'Layers',tip:'在图层或画布上选择标题与图形，拖动移位，拖白角柄缩放。选择旋转工具后拖动图形，方向键可微调。预览与 SVG 只保留可见图层。',
 typeSamples:['.fg-tree>strong,[data-choice="pane:1"]','.fg-board-name'],
 names:['花瓣','四色圆','风车','花环'],
 fonts:['Arial, Microsoft YaHei, sans-serif','Consolas, Microsoft YaHei, monospace','Georgia, SimSun, serif'],
 papers:['#ffffff','#2455bc','#ffd4e0','#20212c'],
 colors:[
  ['#ff6041','#ff9e35','#ffce57','#34cb83','#09b0ec','#1676f3','#9748fc','#f34aa2'],
  ['#ff868d','#ff8993','#fb4d54','#ef143d','#a60133','#e22861','#fb588e','#ff67af'],
  ['#24ebc5','#99ee56','#e9fa49','#6bbbe2','#3673ff','#4858ee','#7a55ee','#497cfc'],
  ['#ffb950','#ffa12b','#f77613','#d62920','#ec3f6c','#e547a9','#f8207a','#fe7862']
 ],
 start(){
  return {doc:{shape:0,turn:0,w:288,x:56,y:72,title:'FORMA',type:0,size:78,tx:24,ty:403,
   fill:0,paper:0,ink:0,visible:[true,true],front:1},
   layer:0,pane:0,proof:false,rotate:false,undo:[],redo:[]};
 },
 adopt(s,m,view,index){
  const {size=40,x=0,y=0}=m.local||{},w=caseLimit(Math.round(size*7.2),56,352);
  const d={...s.doc,shape:index,turn:0,w,x:Math.round(200+x*4-w/2),y:Math.round(216+y*4-w/2),fill:0,visible:[true,s.doc.visible[1]]};
  this.constrain(d);
  if(JSON.stringify(d)!==JSON.stringify(s.doc))this.record(s,s.doc);
  Object.assign(s,{doc:d,layer:0,rotate:false,proof:false,pane:0});
 },
 record(s,doc){
  s.undo.push({doc:structuredClone(doc),layer:s.layer});
  if(s.undo.length>64)s.undo.shift();
  s.redo=[];
 },
 vector(n,palette=0){
  const path=['M50 50C-1 3 82-21 65 24Q61 36 50 50','M50 50V0A50 50 0 0 1 100 50Z',
   'M50 50V0Q100 0 50 50','M50 50Q0 0 50 0A25 25 0 0 1 50 50'][n];
  const count=n===1?4:8,colors=this.colors[palette];
  return Array.from({length:count},(_,i)=>`<path transform="rotate(${i*360/count} 50 50)" d="${path}" fill="${colors[i*8/count]}" fill-opacity=".94"/>`).join('');
 },
 // The canvas and exported SVG share line breaks, including mixed CJK and Latin titles.
 lettering(d){
  const font=this.fonts[d.type],ctx=document.createElement('canvas').getContext('2d');
  const title=d.title.trim()||'FORMA';
  // Keep closing marks with the preceding word and opening marks with the next.
  const group=parts=>{
   const chunks=[];
   for(const {segment} of parts){
    const j=chunks.length-1;
    if(j>=0&&(/^[\s\p{Pe}\p{Pf}、。，：；！？…％,.!?%:;]/u.test(segment)||/[\p{Ps}\p{Pi}]\s*$/u.test(chunks[j])))chunks[j]+=segment;
    else chunks.push(segment);
   }
   return chunks;
  };
  this.words??=new Intl.Segmenter('zh',{granularity:'word'});
  this.glyphs??=new Intl.Segmenter('zh',{granularity:'grapheme'});
  const words=group(this.words.segment(title));
  const width=str=>ctx.measureText(str.trimEnd()).width;
  for(let px=d.size;px>=8;px--){
   ctx.font=`bold ${px}px ${font}`;
   const lines=[''];
   for(const word of words){
    const parts=width(word)>346?group(this.glyphs.segment(word)):[word];
    for(const part of parts){
     const j=lines.length-1,text=lines[j]+part;
     if(lines[j]&&width(text)>346)lines.push(part.trimStart());
     else lines[j]=text;
    }
   }
   const h=Math.ceil(px*1.14*lines.length);
   if(h<=100||px===8){
    const w=Math.ceil(Math.max(...lines.map(width)))+4;
    if(w>350&&px>8)continue;
    return {lines,w,h,px,font};
   }
  }
 },
 constrain(d,t=this.lettering(d)){
  d.x=caseLimit(Math.round(d.x),0,400-d.w);
  d.y=caseLimit(Math.round(d.y),0,510-d.w);
  d.tx=caseLimit(Math.round(d.tx),0,400-t.w);
  d.ty=caseLimit(Math.round(d.ty),0,510-t.h);
 },
 boxes(d,t){
  return [[d.x,d.y,d.w,d.w],[d.tx,d.ty,t.w,t.h],[0,0,400,510]];
 },
 bounds([x,y,w,h]){
  return `left:${x/4}%;top:${y/5.1}%;width:${w/4}%;height:${h/5.1}%`;
 },
 name(d,i){
  return [this.names[d.shape],d.title.trim()||'FORMA','海报'][i];
 },
 artwork(d,t){
  const base=[1,3].includes(d.paper)?'#ffffff':'#17171e',ink=[base,'#db1743','#443bea','#15151c','#ffffff'][d.ink];
  const shape=`<g transform="translate(${d.x+d.w/2} ${d.y+d.w/2}) rotate(${d.turn}) scale(${d.w/100}) translate(-50 -50)">${this.vector(d.shape,d.fill)}</g>`;
  const title=`<g font-family="${t.font}" font-size="${t.px}" font-weight="700" fill="${ink}">${t.lines.map((line,i)=>
   `<text x="${d.tx}" y="${d.ty+(i*1.14+.9)*t.px}">${esc(line.trimEnd())}</text>`).join('')}</g>`;
  const layers=[shape,title];
  return `<svg xmlns="http://www.w3.org/2000/svg" data-print="" width="400" height="510" viewBox="0 0 400 510" role="img" aria-label="${esc(this.name(d,1))} 海报">
   <rect width="400" height="510" fill="${this.papers[d.paper]}"/>
   <g fill="${base}" font-family="Consolas,monospace" font-size="14" font-weight="700"><text x="24" y="38">VECTOR STUDIES</text>
    <text x="376" y="38" text-anchor="end">Nº 0${d.shape+1}</text><path d="M24 52H376M24 400H376" stroke="${base}" stroke-width="2"/></g>
   ${[1-d.front,d.front].map(i=>d.visible[i]?layers[i]:'').join('')}</svg>`;
 },
 layers(s){
  const d=s.doc;
  return [2,d.front,1-d.front].map(i=>{
   const name=this.name(d,i),show=d.visible[i];
   return `<div class="fg-layer" data-current="${s.layer===i}" data-hidden="${show===false}">
    ${action('layer:'+i,ic(['Shapes','Type','Hash'][i])+`<span class="fg-layer-name">${esc(name)}</span>`,s.layer===i,'','选择'+['图形','文字','画框'][i]+'图层，'+name)}
    ${i<2?action('visible:'+i,ic(show?'Eye':'EyeOff'),show,'',(show?'隐藏':'显示')+name):''}</div>`;
  }).join('');
 },
 fields(s,t){
  const {doc:d,layer:i}=s;
  const group=(title,content)=>`<section><strong>${title}</strong>${content}</section>`;
  const number=(key,name,label,value,min,max)=>`<label><span>${name}</span><input type="number" aria-label="${label}" data-adjust="${key}" value="${value}" min="${min}" max="${max}"></label>`;
  const paints=(key,colors,names)=>`<div class="fg-fills">${colors.map((c,j)=>action(key+':'+j,`<i style="background:${c}"></i>`,d[key]===j,'',names[j])).join('')}</div>`;
  const name=this.name(d,i),box=this.boxes(d,t)[i];
  if(i===2)return group('画框','<p>400 × 510 px</p>')+group('填充',paints('paper',this.papers,['白纸','蓝纸','粉纸','黑纸']));
  if(!d.visible[i])return group('此图层已隐藏',action('restore',ic('Eye')+'显示图层',null,'fg-restore','重新显示'+name));
  const type=i?group('文字',`<input type="text" aria-label="海报标题" data-adjust="title" placeholder="FORMA" maxlength="96" value="${esc(d.title)}">
    <div class="fg-types">${choices(['黑体','等宽','宋体'],d.type,'type')}</div>
    <div class="fg-duo">${number('size','T','最大字号',d.size,12,86)}<output class="fg-size">${t.px} px</output></div>`):'';
  const position=group('位置',`<div class="fg-duo">${number(i?'tx':'x','X','横坐标',box[0],0,400-box[2])}${number(i?'ty':'y','Y','纵坐标',box[1],0,510-box[3])}</div>
   <div class="fg-align">${['居左','水平居中','居右','顶对齐','垂直居中','底对齐'].map((a,n)=>action('align:'+n,`<svg viewBox="0 0 20 20" aria-hidden="true"><g transform="rotate(${n>=3?90:0} 10 10)"><path d="M${[3,10,17][n%3]} 2v16" stroke="currentColor"/><path d="M${[3,4,5][n%3]} 6h12m-${[12,10,8][n%3]} 7h8" fill="none" stroke="currentColor" stroke-width="3.5"/></g></svg>`,null,'',a)).join('')}</div>`);
  const size=i?'':group('尺寸与旋转',`<div class="fg-duo">${number('w','W','等比缩放边长',d.w,56,352)}${number('turn','∠','旋转角度',d.turn,-180,180)}</div>`);
  const shape=i?'':group('图形',`<div class="fg-shapes">${this.names.map((a,j)=>action('shape:'+j,`<svg aria-hidden="true" viewBox="0 0 100 100">${this.vector(j,d.fill)}</svg>`,d.shape===j,'',a)).join('')}</div>`);
  const fill=i?paints('ink',[[1,3].includes(d.paper)?'#fff':'#17171e','#db1743','#443bea','#15151c','#fff'],['跟随纸色','红色','紫色','黑色','白色']):
   paints('fill',this.colors.map(c=>'linear-gradient(115deg,'+c[0]+' 33%,'+c[3]+' 33% 66%,'+c[6]+' 66%)'),['原色','玫瑰','湖水','晚霞']);
  return type+position+size+shape+group('填充',fill);
 },
 render(s){
  const d=s.doc,t=this.lettering(d);
  const logo=`<svg class="fg-logo" aria-hidden="true" viewBox="0 0 20 30"><path fill="#f24e1e" d="M10 0H5a5 5 0 0 0 0 10h5Z"/><path fill="#ff7262" d="M10 0h5a5 5 0 0 1 0 10h-5Z"/><path fill="#a259ff" d="M10 10H5a5 5 0 1 0 0 10h5Z"/><path fill="#0acf83" d="M10 20H5a5 5 0 1 0 5 5Z"/><circle cx="15" cy="15" r="5" fill="#1abcfe"/></svg>`;
  return `<header>${logo}<h2>Forma <span> / </span> 海报</h2>
    ${action('undo',ic('Undo2'),null,'','撤销',!s.undo.length)}
    ${action('redo',ic('Redo2'),null,'','重做',!s.redo.length)}
    ${action('proof',ic('Play'),s.proof,'','预览成品')}
    ${action('export',ic('Download')+'<span>导出 SVG</span>',null,'fg-export','导出 SVG')}</header>
   <aside class="fg-tree" aria-label="海报图层"><strong>图层</strong><div>${this.layers(s)}</div></aside>
   <div class="fg-work">
    <div class="fg-stage"><div class="fg-paper" role="group" tabindex="0" aria-label="海报画板，方向键移动选区，Shift 加速，加减键缩放">
     <span class="fg-board-name">海报</span>${this.artwork(d,t)}
     <span class="fg-objects">${[0,1].map(i=>action('object:'+i,'',s.layer===i,'','选择'+this.name(d,i))).join('')}</span>
     <span class="fg-selection" aria-hidden="true"></span>
    </div></div>
    <div class="fg-dock" role="group" aria-label="编排工具">
     ${action('move',ic('MousePointer2','filled'),true,'','移动 V')}
     ${action('rotate',ic('RotateCw'),s.rotate,'','旋转图形 R')}
     ${action('text',ic('Type'),null,'','编辑标题 T')}
     ${action('order',ic('ArrowUpDown'),null,'','切换图层前后顺序')}
     ${action('pane:1',ic('Layers')+'图层',s.pane===1,'fg-tab')}
     ${action('pane:2',ic('SlidersHorizontal')+'属性',s.pane===2,'fg-tab')}
     ${action('edit',ic('ArrowLeft')+'返回编辑')}
    </div>
   </div>
   <aside class="fg-properties" aria-label="设计属性"><div class="fg-heading"><strong>设计</strong><span></span></div><div class="fg-fields">${this.fields(s,t)}</div></aside>`;
 },
 bind(s,r){
  const find=q=>$(q,r),button=key=>find('[data-choice="'+key+'"]'),field=key=>find('[data-adjust="'+key+'"]');
  const board=find('.fg-paper'),selection=find('.fg-selection'),fields=find('.fg-fields');
  const compact=()=>!!button('pane:1').getClientRects().length;
  const pressed=(key,on)=>button(key).setAttribute('aria-pressed',on);
  const label=(key,name)=>{button(key).title=name;button(key).setAttribute('aria-label',name)};
  const focus=node=>{
   if(!node?.getClientRects().length)return;
   node.focus({preventScroll:true});
   if(node.dataset.adjust==='title'&&!compact())selection.scrollIntoView({block:'nearest',behavior:'instant'});
   node.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  };
  const snap=()=>structuredClone(s.doc);
  let editing=null;
  const record=before=>{
   if(JSON.stringify(before)!==JSON.stringify(s.doc))this.record(s,before);
  };
  const draw=()=>{
   const d=s.doc,t=this.lettering(d),i=s.layer;
   this.constrain(d,t);
   const boxes=this.boxes(d,t),[x,y,w,h]=boxes[i];
   r.dataset.proof=s.proof;r.dataset.pane=s.pane;r.dataset.rotate=s.rotate;
   find('svg[data-print]').outerHTML=this.artwork(d,t);
   find('.fg-board-name').textContent=s.proof?'成品预览':'海报';
   for(const k of [0,1]){
    const hit=button('object:'+k);
    hit.style.cssText=this.bounds(boxes[k])+';z-index:'+(d.front===k?2:1);
    hit.hidden=s.proof||!d.visible[k];hit.tabIndex=-1;
    pressed('object:'+k,i===k);label('object:'+k,'选择'+this.name(d,k));
   }
   selection.hidden=s.proof||d.visible[i]===false;
   selection.style.cssText=this.bounds(boxes[i])+';--fg-tag:'+((caseLimit(x+w/2,63,337)-x)*100/w)+'%';
   selection.classList.toggle('fg-above',y+h>444);
   const corners=i===0?Array.from({length:4},(_,j)=>`<i data-transform="scale" data-corner="${j}"></i>`).join(''):'';
   selection.innerHTML=selection.hidden?'':corners+`<b>${s.rotate?d.turn+'°':w+' × '+h}</b>`;
   const title=this.name(d,i);
   find('.fg-heading span').textContent=title;
   find('.fg-heading span').title=title;
   for(const k of ['undo','redo'])button(k).disabled=s.proof||!s[k].length;
   button('rotate').disabled=!d.visible[0];
   button('order').disabled=i===2;
   label('order',d.front===i?'下移一层':'上移一层');
   pressed('move',!s.rotate);pressed('rotate',s.rotate);pressed('proof',s.proof);
   label('proof',s.proof?'退出预览':'预览成品');
   button('proof').innerHTML=ic(s.proof?'X':'Play');
   for(const j of [1,2])pressed('pane:'+j,j===s.pane);
   for(const el of $$('[data-adjust]',fields)){
    const k=el.dataset.adjust;
    if(k==='title')continue;
    if(el!==editing)el.value=d[k];
    if(k==='x'||k==='tx')el.max=400-w;
    if(k==='y'||k==='ty')el.max=510-h;
   }
   if(find('.fg-size'))find('.fg-size').textContent=t.px+' px';
   if(button('layer:1')){
    find('[data-choice="layer:1"] .fg-layer-name').textContent=this.name(d,1);
    label('layer:1','选择文字图层，'+this.name(d,1));
    label('visible:1',(d.visible[1]?'隐藏':'显示')+this.name(d,1));
   }
  };
  const refresh=(key,keyboard=false)=>{
   const d=s.doc;
   editing=null;
   find('.fg-tree>div').innerHTML=this.layers(s);
   fields.innerHTML=this.fields(s,this.lettering(d));
   draw();
   for(const el of $$('button[aria-label]',r))el.title=el.getAttribute('aria-label');
   if(typeof syncAnnotations==='function')syncAnnotations();
   if(!key)return;
   let next=button(key)||field(key);
   if(!next?.getClientRects().length||next.disabled)next=board;
   if(key==='title'||keyboard)focus(next);
   else next.focus({preventScroll:true});
  };
  const select=i=>{s.layer=i;s.rotate=false};
  const move=(dx,dy)=>{
   const d=s.doc;
   if(s.layer){d.tx+=dx;d.ty+=dy}else{d.x+=dx;d.y+=dy}
  };
  const scale=(from,w)=>{
   const d=s.doc;
   d.w=caseLimit(Math.round(w),56,352);
   d.x=from.x+(from.w-d.w)/2;
   d.y=from.y+(from.w-d.w)/2;
  };
  const degrees=n=>Math.round((n+540)%360)-180;
  const undo=k=>{
   const other=k==='undo'?'redo':'undo',prev=s[k].pop();
   if(!prev)return;
   s[other].push({doc:s.doc,layer:s.layer});
   s.doc=prev.doc;select(prev.layer);
   refresh(s[k].length?k:other,true);
  };
  // After a resize drag, a browser can dispatch a complete tap without a click.
  // Consume only a single-finger release on the same tool, leaving panning native.
  const dock=find('.fg-dock');
  let tap=null;
  dock.addEventListener('touchstart',e=>{
   const target=e.target.closest('button:enabled'),t=e.touches[0];
   tap=target&&e.touches.length===1?{target,id:t.identifier,x:t.clientX,y:t.clientY,start:e.timeStamp}:null;
  },{passive:true});
  const moved=t=>t.identifier!==tap.id||Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>4;
  dock.addEventListener('touchmove',e=>{
   if(tap&&(e.touches.length!==1||moved(e.touches[0])))tap.moved=true;
  },{passive:true});
  dock.addEventListener('touchcancel',()=>{tap=null});
  dock.addEventListener('touchend',e=>{
   if(!tap||!e.cancelable){tap=null;return}
   e.preventDefault();
   const t=e.changedTouches[0];
   if(!e.touches.length&&!tap.moved&&!moved(t)&&e.timeStamp-tap.start<500&&
    tap.target.contains(document.elementFromPoint(t.clientX,t.clientY)))tap.target.click();
   tap=null;
  },{passive:false});
  r.onclick=e=>{
   const target=e.target.closest('button[data-choice]');
   if(!target||target.disabled)return;
   const key=target.dataset.choice,[op,val]=key.split(':'),n=Number(val),d=s.doc;
   const keyboard=!e.detail&&target!==tap?.target;
   let next=key;
   if(op==='export'){savePrint(r);return}
   if(op==='undo'||op==='redo'){undo(op);return}
   if(op==='object'&&e.detail)return;
   if(op==='object'||op==='layer')select(n);
   if(op==='pane')s.pane=s.pane===n?0:n;
   if(op==='proof'||op==='edit'){
    s.proof=!s.proof;
    if(op==='edit')next='proof';
   }
   if(op==='text'){
    select(1);
    s.pane=2;
    next='title';
   }
   if(op==='move')s.rotate=false;
   if(op==='rotate'){select(0);s.rotate=true}
   const before=snap();
   if(op==='text')d.visible[1]=true;
   if(op==='visible'||op==='restore'){
    if(op==='visible')select(n);
    d.visible[s.layer]=!d.visible[s.layer];s.rotate=false;
    if(op==='restore')next='visible:'+s.layer;
   }
   if(op==='order')d.front=1-d.front;
   if(['type','shape','paper','fill','ink'].includes(op))d[op]=n;
   if(op==='align'){
    const [x,y,w,h]=this.boxes(d,this.lettering(d))[s.layer];
    move(n<3?(400-w)*n/2-x:0,n>=3?(510-h)*(n-3)/2-y:0);
   }
   this.constrain(d);record(before);
   refresh(next,keyboard);
   if(op==='pane'&&s.pane&&compact()){
    const panel=find(s.pane===1?'.fg-tree':'.fg-properties');
    if(keyboard)focus(s.pane===1?button('layer:'+s.layer):$('input,button',fields));
    else panel.scrollIntoView({block:'nearest',behavior:'instant'});
   }
   if(op==='proof'&&s.proof&&keyboard)focus(button('edit'));
  };
  r.oninput=e=>{
   const el=e.target,k=el.dataset.adjust;
   if(!k||s.proof)return;
   const before=snap();
   if(k==='title')s.doc.title=el.value;
   else if(Number.isFinite(el.valueAsNumber))s.doc[k]=caseLimit(Math.round(el.valueAsNumber),+el.min,+el.max);
   else return;
   this.constrain(s.doc);
   if(editing!==el){record(before);editing=el}
   draw();
   if(k==='title'&&!compact())focus(el);
  };
  r.addEventListener('focusout',e=>{
   const el=e.target;
   if(el.dataset.adjust)el.value=s.doc[el.dataset.adjust];
   editing=null;
  });
  r.onkeydown=e=>{
   const el=e.target,d=s.doc,i=s.layer;
   if(e.isComposing||e.altKey)return;
   if(e.key==='Escape'&&(s.proof||(s.pane&&compact())||s.rotate||el.dataset.adjust)){
    e.preventDefault();e.stopPropagation();
    if(s.proof){s.proof=false;refresh('proof',true)}
    else if(s.pane&&compact()){const tab=s.pane;s.pane=0;refresh('pane:'+tab,true)}
    else{s.rotate=false;refresh('board',true)}
    return;
   }
   if(s.proof)return;
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault();e.stopPropagation();undo(e.shiftKey?'redo':'undo');return;
   }
   if(el.dataset.adjust){
    if(e.key==='Enter'){e.preventDefault();focus(board)}
    return;
   }
   if(e.ctrlKey||e.metaKey)return;
   const tool={v:'move',r:'rotate',t:'text'}[e.key.toLowerCase()];
   if(tool){e.preventDefault();button(tool).click();return}
   if(el!==board&&!el.closest('.fg-layer')&&!el.closest('.fg-dock'))return;
   if(el===board&&e.key==='Enter'){e.preventDefault();select((i+1)%3);refresh('board',true);return}
   const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
   const offset=arrows[e.key],z={'+':1,'=':1,'-':-1}[e.key];
   if(!d.visible[i]||(!offset&&!z))return;
   e.stopPropagation();e.preventDefault();
   const before=snap(),step=e.shiftKey?10:1;
   if(z&&i)d.size=caseLimit(d.size+step*z,12,86);
   else if(z)scale(before,d.w+step*z*2);
   else if(s.rotate)d.turn=degrees(d.turn+(offset[0]||offset[1])*step);
   else move(offset[0]*step,offset[1]*step);
   this.constrain(d);record(before);draw();
  };
  caseDrag(r,'.fg-paper',{
   start:(g,e)=>{
    if(s.proof)return;
    const hit=e.target.closest('[data-choice^="object:"]');
    g.scale=!!e.target.closest('[data-transform=scale]');
    const i=hit?Number(hit.dataset.choice.split(':')[1]):g.scale?0:2;
    if(s.layer!==i){select(i);refresh()}
    board.focus({preventScroll:true});
    if(i===2)return;
    const d=g.before=snap(),unit=g.box.width/400;
    g.cx=g.box.left+(d.x+d.w/2)*unit;
    g.cy=g.box.top+(d.y+d.w/2)*unit;
    g.angle=Math.atan2(g.y-g.cy,g.x-g.cx);
    g.radius=Math.max(1,Math.hypot(g.x-g.cx,g.y-g.cy));
   },
   move:(g,e)=>{
    if(!g.before)return;
    const d=g.before,unit=400/g.box.width;
    Object.assign(s.doc,d);
    if(g.scale)scale(d,d.w*Math.hypot(e.clientX-g.cx,e.clientY-g.cy)/g.radius);
    else if(s.rotate)s.doc.turn=degrees(d.turn+(Math.atan2(e.clientY-g.cy,e.clientX-g.cx)-g.angle)*180/Math.PI);
    else move(g.dx*unit,g.dy*unit);
    draw();
   },
   end:(g,cancel)=>{
    if(!g.before||!g.moved)return;
    if(cancel)s.doc=g.before;
    else record(g.before);
    draw();
    if(typeof syncAnnotations==='function')syncAnnotations();
   }
  });
  refresh();
  const reveal=()=>{
   const el=document.activeElement;
   if(!r.contains(el))return;
   if(!el.getClientRects().length)focus(board);
   else if(el.dataset.adjust)focus(el);
  };
  const resize=new ResizeObserver(reveal);
  resize.observe(r);
  window.addEventListener('resize',reveal);
  window.visualViewport?.addEventListener('resize',reveal);
  return ()=>{
   resize.disconnect();
   window.removeEventListener('resize',reveal);
   window.visualViewport?.removeEventListener('resize',reveal);
  };
 }
});

// Instance: minimal|headphones
defineInstance('minimal',{
 title:'Air 01 耳机选购',icon:'Headphones',tip:'切换颜色，核对整机和规格。加入后可更换款式或移出购物袋。',
 start:()=>({i:0,spec:false,bag:-1}),
 adopt(s,m){if(m.n!=null)s.i=m.n%3},
 render(s){
  const names=['银白','石墨黑','雾蓝'],tint=['none','brightness(.43) contrast(1.28)','sepia(.5) hue-rotate(175deg) saturate(.65)'][s.i];
  return `<header class="case-row"><b>◖◗　Sono</b><small>头戴耳机　 /　 01</small></header>
   <div class="sono-air"><div><h2>Air 01<span>.</span></h2><p>无线降噪耳机</p></div>
    <div class="sono-hero" role="img" aria-label="${names[s.i]}头戴耳机"><span style="--coat:${tint}"></span></div>
    <div class="sono-finish"><b>0${s.i+1}　/　03</b>${names.map((name,i)=>action('color:'+i,'<i style="background:'+['#c5c4bf','#36383c','#9cabb9'][i]+'"></i>',s.i===i,'',name)).join('')}<output>${names[s.i]}</output></div>
   </div><div class="sono-buy case-row">${action('spec',s.spec?'收起规格 −':'佩戴与规格 ＋',s.spec)}
    <b>¥ 1,299</b>${action('bag',s.bag===s.i?'已加入 · 移出':s.bag<0?'加入购物袋':'更换袋中款式',s.bag===s.i)}</div>
    ${s.spec?'<p class="sono-spec">包耳式记忆海绵　 /　 整机 245 g　 /　 续航约 36 小时</p>':''}
    <p role="status">${s.bag<0?'':'购物袋　 Air 01 · '+names[s.bag]+'　× 1'}</p>`;
 },
 act(s,op,n,r){
  if(op==='color')s.i=n;
  if(op==='spec')s.spec=!s.spec;
  if(op==='bag')s.bag=s.bag===s.i?-1:s.i;
  if(r.closest('.study-body')&&(op==='spec'||op==='bag'))
   queueMicrotask(()=>revealProductChange($(op==='spec'?'.sono-spec':'[role=status]',r)));
 }
});

// Instance: alipay
defineInstance('alipay',{
 title:'账单与交易详情',icon:'Wallet',tip:'搜索商户，按月份、收支和分类筛选账单。点交易核对付款方式、更改分类，也可以查看当月统计。',
 start:()=>({i:0,month:0,row:-1,filter:0,labels:{},q:'',stats:false}),
 adopt(s,m){s.i=m.n%2;s.month=Math.floor(m.n/2);s.row=-1;s.filter=0;s.q='';s.stats=false},
 bills:[
  [['云间咖啡',28,0],['地铁乘车',4,1],['青禾书店',86.5,2],['周末市集',32,0]],
  [['设计稿酬',1800,3],['朋友转账',128.5,3],['骑行退款',8,1],['闲置转卖',65,2]],
  [['园区食堂',18.5,0],['公交出行',2,1],['鲜花小铺',72,2],['河岸面馆',26,0]],
  [['照片授权',860,3],['分摊餐费',45,0],['退回票款',130,1],['闲置书款',36,2]]
 ],
 kinds:['餐饮','出行','购物','其他'],
 cash(v){return v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})},
 visible(s){
  const ledger=s.month*2+s.i,query=s.q.trim().replaceAll(',','');
  return this.bills[ledger].map(([name,sum,kind],j)=>[name,sum,s.labels[ledger+'-'+j]??kind,j])
   .filter(([name,sum,k])=>(!s.filter||k===s.filter-1)&&(!query||[name,sum.toFixed(2),this.kinds[k]].join(' ').includes(query)));
 },
 scope(s){return [s.filter?this.kinds[s.filter-1]:'',s.q.trim()?'搜索结果':''].filter(Boolean).join(' · ')||'全月'},
 count(s){return (s.i?'收入':'支出')+' '+this.visible(s).length+' 笔'},
 rows(s){
  const m=6-s.month,kinds=this.kinds,rows=this.visible(s);
  const all=rows.reduce((t,a)=>t+a[1],0);
  if(s.stats)return `<section class="bill-analysis"><b>${m} 月${s.i?'收入':'支出'}分类</b>${kinds.map((name,k)=>{
   const v=rows.reduce((t,a)=>t+(a[2]===k?a[1]:0),0);
   return action('type:'+k,`<b>${name}</b><i><em style="width:${100*v/all}%"></em></i><span>${this.cash(v)}</span>`,null,'','查看'+name+'记录',!v);
  }).join('')}</section>`;
  return rows.map(([name,sum,k,j])=>{
   const time=['09:42','08:16','15:29','18:13'][j],price=(s.i?'+':'−')+this.cash(sum);
   return action('row:'+j,`<i data-kind="${k}">${ic(['Coffee','TrainFront','ShoppingBag','Wallet'][k])}</i><span>${name}<small>${kinds[k]}　${m}月${23-3*j}日 ${time}</small></span><strong>${price}</strong>`,s.row===j,'bill-line'+(s.i?' bill-income':''))+
    (s.row===j?`<section class="bill-details"><b>${s.i?'收款':'交易'}成功</b>
      <div class="case-row"><span>${s.i?'收款账户':'付款方式'}</span>${s.i?'账户余额':['余额宝','交通卡','银行卡 (0892)','账户余额'][j]}</div>
      <div class="case-row"><span>交易时间</span>0${m}-${23-3*j} ${time}:00</div>
      <div class="case-wrap"><span>账单分类</span>${choices(kinds,k,'category')}</div></section>`:'');
  }).join('')||`<p class="bill-empty">没有符合条件的交易。${action('reset','清除筛选')}</p>`;
 },
 render(s){
  return `<header class="case-row"><h2>账单</h2>
   <label>${ic('Search')}<input type="search" aria-label="搜索账单" placeholder="搜索商家、金额" data-adjust="q" value="${esc(s.q)}"></label>
   ${action('stats',ic(s.stats?'List':'ChartColumn')+(s.stats?'明细':'统计'),s.stats)}</header>
   <section class="bill-totals"><div class="case-row"><div>${choices(['6 月','5 月'],s.month,'month')}</div><small role="status"><span class="bill-summary">${this.scope(s)}</span> · <span class="bill-count">${this.count(s)}</span></small></div>
    <div>${['支出','收入'].map((txt,i)=>action('mode:'+i,txt+' <strong>'+this.cash(this.bills[s.month*2+i].reduce((t,a)=>t+a[1],0))+'</strong>',s.i===i)).join('')}</div></section>
   <section class="bill-book"><div class="bill-scope">${choices(['全部',...this.kinds],s.filter,'filter')}</div>
   <div class="bill-results" aria-live="polite">${this.rows(s)}</div></section>`;
 },
 adjust(s,k,v,r){
  s.q=v;s.stats=false;s.row=-1;
  $('.bill-results',r).innerHTML=this.rows(s);$('.bill-count',r).textContent=this.count(s);$('.bill-summary',r).textContent=this.scope(s);
  const btn=$('[data-choice=stats]',r);btn.innerHTML=ic('ChartColumn')+'统计';btn.setAttribute('aria-pressed','false');
 },
 act(s,op,n){
  if(op==='stats'){s.stats=!s.stats;s.row=-1;s.q='';s.filter=0;return}
  if(op==='category'){s.labels[(s.month*2+s.i)+'-'+s.row]=n;s.filter=0;s.q='';return}
  if(op==='row'){s.row=s.row===n?-1:n;return}
  s.row=-1;s.stats=false;
  if(op==='mode')s.i=n;
  if(op==='month')s.month=n;
  s.filter=op==='filter'?n:op==='type'?n+1:0;
  if(op!=='filter')s.q='';
  if(op==='type'||op==='reset')return 'filter:'+s.filter;
 }
});

// Instance: clay
defineInstance('clay',{
 title:'云朵出行日历',icon:'CloudSun',tip:'按下一朵云查看分时降雨，选入出行日历。再次点日历里的日期可以改计划。',
 start:()=>({i:0,f:false,plans:[]}),
 adopt(s,m){s.i=m.n%4;s.f=!!m.f},
 render(s){
  const i=s.i,[day,,,chance,note]=cityOutlook[i];
  const tones=['#6745c3','#3061ae','#266a95','#72518d'];
  const rain=[[13,34,48,15],[2,12,6,2],[86,62,41,28],[21,27,28,18]][i];
  return `<div class="case-row puff-heading"><h2>哪天去玩？</h2><span>杭州</span><div class="puff-units" role="group" aria-label="温度单位">${choices(['°C','°F'],+s.f,'unit')}</div></div>
   <div class="puff-days">${cityOutlook.map(([d,t,v],j)=>action('day:'+j,`<b style="--day-ink:${tones[j]}">${d}</b>${caseDrawing(forecastArt({i:j})).replaceAll('instanceArt','puff'+j)}<strong>${s.f?Math.round(v*1.8+32):v}°</strong><span>${t}</span>${s.plans.includes(j)?'<i class="puff-saved" aria-label="已加入日历">✓</i>':''}`,i===j)).join('')}</div>
   <div class="puff-plan" style="--day-ink:${tones[i]}"><section><b>${day}降雨　${chance}%</b><div>${rain.map((v,k)=>`<span><i style="--wet:${v}%"></i>${[8,12,16,20][k]} 时　${v}%</span>`).join('')}</div><small>${note}</small></section>
   <div>${action('plan',s.plans.includes(i)?'移出日历':'＋ 加入日历',s.plans.includes(i))}
    <div class="case-wrap">${s.plans.length?s.plans.map(j=>action('saved:'+j,cityOutlook[j][0]+' ✓')).join(''):'还没有出行计划'}</div></div></div>`;
 },
 act(s,op,n){if(op==='day'||op==='saved')s.i=n;if(op==='unit')s.f=!!n;if(op==='plan')toggleChoice(s.plans,s.i)}
});

// Instance: ink
defineInstance('ink',{
 title:'云岫馆 · 四时山水',icon:'BookOpen',tip:'从四卷馆藏中选画，点读画主题看局部。横拖移卷，展开题跋后留印，回看时还原取景与笔记。',
 start:()=>({i:0,x:20,focus:-1,read:false,marks:{},notes:[]}),
 adopt(s,m){if(m.n!=null)s.i=m.n%4},
 view(s){
  const width=s.focus<0?96:44;
  return `${s.x*(100-width)/100} ${s.focus<0?2:[31,6,29][s.focus]} ${width} ${width*.625}`;
 },
 render(s){
  const i=s.i,stamp=s.marks[i],part=s.focus;
  const notes=[
   '树梢上方压着一笔屋檐。墙面只留一小方纸白，和近处松林的浓墨分开。',
   ['山脊边的短线顺坡向下收笔。朱日下方的空白把两层山隔开。','斜雨穿过远山的浅墨，近山的轮廓更深。沿山脊看，雨丝的方向始终一致。','橙红的日轮落在两道山脊之间，山坳的淡墨让出一线天光。','山顶浅色的雪点散入纸白，落在山腰的几笔深墨上才看得清。'][i],
   i===2?'帆尖从水面挑起，舟下的倒影只有三笔。沿着短线看过去，能读出水面的宽度。':'水面只留几笔横线。和上方密集的山纹相比，河道显得格外开阔。'
  ];
  return `<header class="case-row"><b>云岫馆</b><span>四时山水　／　数字展厅</span><small>纸本设色 · 习作</small></header>
   <nav aria-label="展卷目录">${inkScrolls.map(([title],j)=>action('vol:'+j,title,i===j)).join('')}</nav>
   <div class="scroll-window canvas-graphic">
    <button class="drag-x" data-choice="pan" aria-label="横拖展卷，点按移到下一段">${inkMount({n:i,uid:'Reader'}).replace('0 0 100 62.5',this.view(s))}</button>
    <h2>${inkScrolls[i][0]}</h2>
    ${s.read?`<p>${['泉声在林外，隔岸一人家。','隔江山色浅，细雨入松间。','一叶归帆远，江心落照长。','风停天欲暮，初雪满空山。'][i]}</p>`:''}
    ${[0,1,2].map(v=>s.read||stamp?.spot===v?action('seal:'+v,stamp?.spot===v?'藏':'＋',stamp?.spot===v,'scroll-seal mark-'+v,'留印位置 '+(v+1)):'' ).join('')}</div>
   <div class="ink-desk"><div class="case-wrap">${choices(['林间屋舍','远山笔法',i===2?'归舟倒影':'江面留白'],part,'focus')}
    ${action('full','全卷',part<0)}${action('read',s.read?'合上题跋':'展开题跋',s.read)}</div>
    <p>${part<0?'近看屋舍与松林，远看层叠的山。选取一处细节，循着笔触的方向读这幅画。':notes[part]}</p></div>
   <div class="scroll-archive case-wrap"><small>留印回看</small>${Object.keys(s.marks).map(k=>action('return:'+k,inkScrolls[k][0])).join('')||'<small>展开题跋，点画中的加号留印</small>'}
    <textarea rows="2" maxlength="150" data-adjust="note" aria-label="本卷笔记" placeholder="写下本卷的观画笔记…">${esc(s.notes[i]||'')}</textarea></div>`;
 },
 act(s,op,n){
  if(op==='vol'||op==='return'){s.i=n;s.x=s.marks[n]?.x??20;s.focus=s.marks[n]?.focus??-1;s.read=false}
  if(op==='pan')s.x=s.x>=100?0:Math.min(100,s.x+25);
  if(op==='focus'||op==='full'){s.focus=op==='full'?-1:n;s.x=[0,28,45][s.focus]??20;s.read=false}
  if(op==='read')s.read=!s.read;
  if(op==='seal'){if(s.marks[s.i]?.spot===n)delete s.marks[s.i];else s.marks[s.i]={x:s.x,spot:n,focus:s.focus};return 'read'}
 },
 adjust(s,k,v){s.notes[s.i]=v},
 pan(s,r,x){s.x=caseLimit(x);$('.scroll-window svg',r).setAttribute('viewBox',this.view(s))},
 key(s,e,r){if(e.target.dataset.choice==='pan')return caseArrows(e,d=>this.pan(s,r,s.x+10*d))},
 bind(s,r){caseDrag(r,'.drag-x',{start:d=>d.base=s.x,move:d=>this.pan(s,r,d.base-d.dx/d.box.width*(s.focus<0?320:79)),end:(d,c)=>{if(c)this.pan(s,r,d.base)}})}
});

// Instance: terminal
defineInstance('terminal',{
 title:'主题发布自检',icon:'Terminal',tip:'先检查配色，修复低对比度文字后重新检查，再生成交付清单。只在本页模拟，不执行系统命令。',
 jobs:[['preview --local','Loaded 12 components','Ready in 0.8s'],['check --styles','12 tokens · 4 themes','All checks passed'],['build --demo','Rendered 6 pages','Done in 1.2s']],
 start:()=>({log:['preview --local'],draft:'',at:1,fixed:false,checked:false,built:false,results:[{text:'已载入主题 · 待检查辅助文字'}]}),
 render(s){
  const fg=s.fixed?'#a6e7bf':'#526059';
  return `<header class="case-row"><h2>${ic('Terminal')} 主题自检</h2><small>LOCAL　●　模拟环境</small></header>
   <div class="case-row shell-sample"><div class="shell-colors"><span><i style="background:${fg}"></i>辅助文字 ${fg}</span><span><i style="background:#091410"></i>背景 #091410</span></div>${action('fix',s.fixed?'撤销修复':'修复对比度',s.fixed)}</div>
   <section class="shell-log" role="log">${s.log.slice(-4).map((cmd,i)=>{
    const line=s.results.slice(-4)[i];
    return '<p><b>$</b> '+esc(cmd)+'</p><output class="'+(line.failed?'shell-error':'')+'">'+line.text+(line.sample?this.swatches(line.sample):'')+'</output>';
   }).join('')}</section>
   <label class="shell-entry"><b>❯</b><input aria-label="模拟命令" data-adjust="draft" value="${esc(s.draft)}" maxlength="64" autocomplete="off" spellcheck="false" placeholder="输入命令…">${action('run','运行 ↵')}</label>
   <div class="shell-samples case-wrap">${this.jobs.map(([cmd],i)=>action('sample:'+i,cmd)).join('')}${action('clear','清屏')}</div>`;
 },
 swatches(fg){
  return `<span class="shell-proof"><i style="background:${fg}"></i>${fg}<i style="background:#091410"></i>#091410</span>`;
 },
 act(s,op,n,r){
  if(op==='clear'){s.log=[];s.results=[]}
  if(op==='fix'){s.fixed=!s.fixed;s.checked=s.built=false;s.draft=this.jobs[1][0]}
  if(op==='sample')s.draft=this.jobs[n][0];
  if(op==='run'&&s.draft.trim()){
   const cmd=s.draft.trim(),j=this.jobs.findIndex(v=>v[0]===cmd);
   if(j===1)s.checked=s.fixed;
   if(j===2)s.built=s.checked;
   s.log.push(cmd);s.draft='';
   const text=['预览已刷新 · 12 个组件',s.checked?'✓ All checks passed · 可以构建':'✕ 辅助文字对比不足，修复后复查',s.built?'✓ 已生成 index.html、theme.css 和预览图':'构建暂停，请先通过 check --styles'][j]||'未识别，请选择下方命令';
   s.results.push({text,failed:j<0||j===1&&!s.checked||j===2&&!s.built,sample:j===1?(s.fixed?'#a6e7bf':'#526059'):null});
  }
  s.at=s.log.length;
 },
 bind(s,r){r.addEventListener('click',e=>{if(e.target.closest('button'))$('input',r)?.focus({preventScroll:true})})},
 key(s,e){
  if(!e.target.matches('input')||e.isComposing||e.shiftKey)return false;
  if(e.key==='Tab'){
   const cmd=this.jobs.find(j=>s.draft&&j[0].startsWith(s.draft)&&j[0]!==s.draft);
   if(!cmd)return false;
   s.draft=cmd[0];
  }else if(['ArrowUp','ArrowDown'].includes(e.key)){
   s.at=caseLimit(s.at+(e.key==='ArrowUp'?-1:1),0,s.log.length);s.draft=s.log[s.at]||'';
  }else return false;
  e.preventDefault();e.stopPropagation();e.target.value=s.draft;return true;
 }
});

// Instance: pop
function popPlate(scene,frame){
 // Two small cuts (480 × 300) and a full-height reveal (536 × 620).
 // Each frame owns its inks so the index, the strip and one-up views can use the same drawings.
 const ink='#171327',paper='#fffbe9',red='#ff3f5a',wine='#bc134b',gold='#ffe53f',pink='#ff8bc4',sky='#4bc3ff',blue='#1462d9',mint='#59f6da';
 const id='soda-'+scene+'-'+frame+'-',dots=`url(#${id}dots)`;
 const path=(d,fill=ink,width=0,stroke=ink)=>`<path fill="${fill}" d="${d}"${width?` stroke="${stroke}" stroke-width="${width}"`:''}/>`;
 const ring=(x,y,r,c=paper,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${w?` stroke="${ink}" stroke-width="${w}"`:''}/>`;
 const group=(x,y,s,deg,html)=>`<g transform="translate(${x} ${y}) rotate(${deg}) scale(${s})">${html}</g>`;
 const pen=(d,w=4,c=ink)=>path(d,'none',w,c);
 const spot=(x,y,s,c=paper)=>group(x,y,s,0,path('M0 -29 Q3 -4 19 0 Q4 3 0 27 Q-4 4 -20 0 Q-3 -5 0 -29Z',c,2.5));
 const bolt=path('M-5 -30H19L3 -6L19 -9L-18 33L-5 6L-21 10Z',gold,4);
 const soap=(x,y,r)=>group(x,y,r/30,0,ring(0,0,30,'none',3)+pen('M-22 -6Q-17 -20 -5 -21',6,paper)+ring(16,16,3,paper,0));
 const cloud=(x,y,s)=>group(x,y,s,0,path('M0 0Q0 -33 30 -32C28 -77 107 -86 113 -43Q163 -64 177 -28Q200 -38 212 -9L243 -4L148 2L180 7L-40 9Z',paper,4)+path('M3 -2Q19 -25 50 -20Q48 -42 78 -45Q57 -30 64 -18Q87 -22 101 -10L167 -7Z',dots));
 function talk(x,y,w,h,lines,tail,sz){
  // Cut a small arc facing the speaker so the tail never crosses the text.
  const [dx,dy]=tail.split(' ').map(Number),angle=Math.atan2(dy/h,dx/w);
  const point=a=>[w*Math.cos(a),h*Math.sin(a)].join(' ');
  return group(x,y,1,0,path(`M${point(angle+.19)}A${w} ${h} 0 1 1 ${point(angle-.19)}L${tail}Z`,paper,5)+
   lines.map((line,i)=>`<text x="0" y="${sz*(.34+(i-(lines.length-1)*.5)*1.18)}" text-anchor="middle" fill="${ink}" font-size="${sz}" font-weight="900">${line}</text>`).join(''));
 }
 // Draw the letters as outlines to keep the notches, lean and counters at every size.
 const glyphs={
  W:'M0 1L20 -2L22 37L35 5L50 3L50 36L66 0L84 -2L56 64L35 68L36 41L22 67L5 70Z',
  O:'M34 -4C81 -11 69 62 28 67C-14 72 -3 2 34 -4ZM32 16C18 22 15 52 29 47C42 43 49 10 32 16Z',
  P:'M7 0Q66 -14 57 21Q53 44 25 43L21 67L-2 69ZM27 14L25 29Q37 29 38 19Q39 13 27 14Z',
  A:'M-6 69L28 1L51 -3L60 65L38 69L37 56L20 59L15 67ZM26 42L37 41L35 19Z',
  Y:'M-6 1L17 -2L24 22L45 -4L66 -3L33 40L28 67L6 70L14 40Z',
  K:'M4 1L27 -3L24 25L46 -2L70 -3L38 32L54 63L30 69L20 42L16 66L-4 68Z',
  '!':'M9 1L32 -4L16 40L3 42ZM7 48Q28 46 18 62Q14 70 0 66L0 56Z'
 };
 function shout(word,x,y,scale,deg,fill=paper){
  let u=0;
  const art=[...word].map(ch=>{
   const tx=u;
   u+=({W:82,O:64,P:56,A:60,Y:58,K:61,'!':30})[ch];
   return `<path transform="translate(${tx} 0)" d="${glyphs[ch]}"/>`;
  }).join('');
  return group(x,y,scale,deg,`<g fill-rule="evenodd" stroke="${ink}" stroke-width="7" stroke-linejoin="miter"><g fill="${ink}" transform="translate(2 6)">${art}</g><g fill="${fill}" style="paint-order:stroke">${art}</g></g>`);
 }
 const cap=path('M-54 -3L-48 21L-37 18L-28 25L-18 20L-9 27L1 22L10 26L20 19L30 23L38 17L47 18L54 -2Z',red,5)+
  pen('M-43 3L-37 18M-27 9L-24 21M-11 12L-9 25M7 11L8 24M24 8L23 20M40 3L38 15',3)+
  path('M-54 -3C-52 -29 47 -35 54 -2C54 21 -52 23 -54 -3Z',gold,5)+
  path('M-45 -5C-41 -25 42 -22 45 -3C40 13 -40 16 -45 -5Z',red,2.5)+group(0,-3,'.95 .36',20,bolt);
 const bottle=(open=false)=>path('M-35 3Q-50 -9 -40 -19L40 -19Q51 -9 36 2L43 91C46 126 84 127 85 183L87 328Q83 367 0 366Q-79 366 -86 331L-83 181C-83 132 -48 127 -43 91Z',mint,7)+
   path('M-35 71Q-18 57 0 72T37 69C33 127 74 125 75 177V326Q64 356 0 355Q-67 355 -75 326L-74 166C-69 133 -31 121 -35 71Z',sky,4)+
   path('M25 -2L35 94C37 123 77 131 77 177V323Q69 346 17 351C78 258 67 166 35 134Q21 124 25 -2Z',blue)+
   path('M-83 163Q6 192 84 152V285Q12 323 -85 293Z',red,6)+path('M48 166L80 158V284L44 297Z',dots)+
   group(0,233,1.8,9,ring(0,0,35,gold,3)+ring(0,0,29,wine,2)+bolt)+
   pen('M-21 12L-24 77M-32 111Q-54 140 -55 151M-61 185V243M-57 312L-52 326',10,paper)+
   pen('M-33 7Q1 15 36 3M-27 21Q0 24 33 16M-62 166Q-12 185 54 168',3)+
   soap(-3,123,12)+soap(12,94,7)+soap(-26,140,6)+soap(1,55,9)+soap(15,33,5)+
   (open?path('M-41 -17C-46 -33 42 -33 42 -17C43 -4 -37 -4 -41 -17Z',ink,5):group(0,-20,1,0,cap));
 const cat=(mood=0)=>{
  const eye=(x,flip)=>group(x,0,flip+' 1',0,
   ring(0,-8,57,red,6)+ring(0,-9,51,gold,4)+ring(0,-9,41,paper,5)+
   path('M-39 -19Q-18 -58 38 -23Q23 -56 -10 -49Q-34 -44 -39 -19Z',mint)+
   (mood===2?pen('M-24 -5Q-5 -34 20 -6',9):group(mood===0?-11*flip:-3,-8,1,0,
    path('M-17 3C-17 -37 16 -37 18 -4C20 29 -16 37 -17 3Z')+ring(-5,-10,6,paper,0)+ring(5,7,3,paper,0)))+
   pen('M-40 -32L-32 -41M-23 -48L-18 -50',4,paper));
  return path('M-118 -37L-125 -125L-73 -97L-44 -79Q-11 -91 15 -83L5 -102L39 -85L60 -91L58 -77L117 -128Q126 -107 117 -31Q147 19 122 47L133 51L103 61L116 67Q-14 142 -115 65L-100 60L-135 49L-120 43Q-146 5 -118 -37Z',ink,5)+
   path('M-113 -102L-67 -71L-110 -56ZM104 -99L99 -53L72 -69Z',pink)+
   path('M-102 -80L-87 -70L-102 -65ZM97 -84L93 -62L86 -67Z',wine)+
   path('M-126 26L-114 -24L-99 19L-107 40L-79 66L-112 51L-104 49Z M-58 -74Q-27 -85 -9 -80L-31 -71Z M79 71L111 44L117 18L120 37L107 51L115 49Z',blue)+
   path('M-126 -25L125 -30L131 -4L-132 3Z',red,4)+
   path('M-9 36Q-57 28 -49 57Q-40 91 2 86Q39 86 45 56Q50 27 -9 36Z',paper)+
   path('M-15 -16Q-1 -32 16 -19L17 -4H-16Z',gold,3)+eye(-61,1)+eye(60,-1)+
   path('M-9 34Q-9 28 8 32Q13 34 0 42Q-9 37 -9 34Z')+
   (mood===1?ring(0,60,12,ink,2)+path('M-8 66Q-4 58 8 63Q3 72 -8 66Z',red):
    pen('M-21 48Q-7 58 0 43Q7 58 20 47',5)+(mood===2?path('M-13 54Q-1 82 14 53Z',red,4):''))+
   pen('M-136 44L-158 37M-128 60L-157 67M126 37L151 32M119 53L153 62',5)+
   pen('M-84 54L-77 47M-73 56L-66 49M65 53L71 46M76 54L82 47',4,pink);
 };

 const scarf=path('M57 96C108 70 145 107 191 74L173 104L203 112Q146 141 73 113Z',red,6)+
   path('M130 98Q151 97 168 91Q149 104 130 98Z',paper)+
   path('M-90 65Q-15 101 85 68Q120 79 85 100Q19 143 -89 105Q-105 83 -90 65Z',red,6)+
   path('M-87 76Q-43 97 43 89Q12 107 -67 93L-44 105L-83 98Z',wine)+pen('M5 113Q52 109 77 93',4,paper);
 const paw=path('M-43 19Q-43 -26 -20 -21Q-2 -42 14 -24Q42 -29 39 15Q27 38 1 34Q-33 37 -43 19Z',ink,3)+pen('M-15 -7L-13 -16M14 -6L15 -14',4,sky);
 const flight=path('M-83 79Q-148 107 -136 155Q-123 171 -109 156L-89 137L-87 169L-123 196Q-131 230 -91 221L-40 205L-7 216L4 260Q32 278 42 247L47 196Q88 164 73 130L113 146Q150 144 137 107L78 80Z',ink,5)+
  pen('M-77 171Q-172 200 -179 148Q-181 112 -210 117',23)+
  pen('M-120 185Q-169 185 -174 153M-106 127L-97 117M15 239L13 211',4,blue)+
  path('M-69 143Q-64 114 -7 118Q37 123 30 161Q20 209 -44 187Q-76 181 -69 143Z',paper)+
  group(0,0,1,0,scarf+cat(1));
 function block(x,y,w,h,color,rows,cols){
  const windows=fills(rows,j=>fills(cols,i=>`<rect x="${5+i*(w-7)/cols}" y="${7+j*(h-9)/rows}" width="${(w-9)/cols*.59}" height="${(h-9)/rows*.55}" fill="${(i+2*j)%4===1?paper:ink}"/>`));
  return group(x,y,1,0,`<rect width="${w}" height="${h}" fill="${color}" stroke="${ink}" stroke-width="4"/>`+
   path(`M${w} 0l12 10v${h}l-12 -10Z`,blue,4)+windows);
 }
 const tram=path('M-83 -44Q-88 -61 -46 -61H65Q107 -61 109 -38V31Q109 55 71 55H-68Q-96 55 -95 38V-30Z',red,6)+
  path('M-91 -37Q-87 -48 -75 -47H95Q106 -44 107 -33V9H-93Z',gold,4)+
  path('M-78 -36H-56V-2H-81ZM-46 -36H-21V-2H-46ZM-10 -36H16V-2H-10ZM26 -36H48V-2H26ZM60 -36H94L97 -2H60Z',sky,4)+
  path('M63 -33H76L65 -9H63ZM-43 -32H-34L-43 -11Z',paper)+
  pen('M51 -51V48M-95 37H43M-66 -62L-34 -84L-9 -62M-59 -84H-21',5)+
  ring(77,29,12,paper)+ring(-60,56,9,ink)+ring(26,56,9,ink)+group(-8,25,.44,10,bolt);
 // A city lifted on a crown cap. The checkered red tower and the little tram recur in episode one.
 const city=path('M-185 7L-151 75L-129 62L-93 119L-75 97L-48 143L-24 125L0 172L36 102L55 123L97 77L112 84L161 44L190 4Z',ink,6)+
  path('M-149 42L-99 63L-92 96ZM-67 82L-25 63L-42 118ZM-10 101L20 88L-3 145ZM50 66L94 56L58 102ZM111 57L150 29L122 58Z',blue)+
  path('M-198 4Q-163 -73 21 -67Q183 -63 201 -7L194 24L165 23L150 47L121 43L96 63L69 56L42 75L16 65L-15 76L-43 65L-72 68L-93 53L-121 57L-135 39L-167 41L-172 27L-192 26Z',red,6)+
  path('M-195 1C-193 -68 188 -90 200 -6C196 57 -162 86 -195 1Z',gold,6)+
  pen('M-157 26L-153 40M-130 36L-121 52M-95 45L-89 56M-55 50L-46 63M-25 51L-17 71M12 49L18 63M38 48L43 70M67 44L74 57M97 37L97 56M124 29L122 41M152 20L153 39M174 11L172 21',4)+
  block(-153,-87,37,80,pink,4,2)+block(-108,-127,45,122,gold,7,3)+block(-73,-102,69,97,red,5,4)+block(23,-145,48,139,mint,7,3)+block(69,-100,42,92,sky,5,3)+block(110,-115,24,110,paper,6,1)+
  pen('M-99 -133V-150H-85V-133M124 -116V-135M-139 -88V-104M44 -145V-165M70 -119V-137',4)+
  path('M-64 4Q-24 -85 -16 -196H6Q14 -96 50 5H17Q-10 -67 -37 6Z',red,5)+
  path('M-56 -30L38 -31L29 -56H-47ZM-32 -101H16L10 -125H-26ZM-22 -164H9V-180H-20Z',paper,4)+
  pen('M-4 -192V-227M-33 -147H21M-42 -73H32',5)+ring(-4,-223,8,red)+
  path('M-24 -204H14L21 -185H-30Z',gold,4)+
  block(-109,-58,44,65,paper,3,3)+block(44,-83,38,89,gold,5,2)+block(81,-47,49,57,red,3,3)+
  cloud(-119,-17,.28)+cloud(141,-31,.22)+
  group(13,1,.52,5,tram);
 const burst='M-198 -14L-121 -34L-155 -86L-68 -62L-63 -109L-17 -73L13 -122L43 -69L119 -106L105 -49L178 -61L142 -16L209 3L134 26L161 67L87 53L93 100L27 64L-7 118L-39 74L-98 108L-101 58L-181 79L-144 30L-214 17L-144 -4Z';
 const blast=(word,color)=>group(3,7,1,0,path(burst,ink,7))+path(burst,color,7)+shout(word,word==='WOW!'?-117:-98,-31,1,0);
 const sun=(x,y,count)=>group(x,y,1,0,fills(count,i=>group(0,0,1,i*360/count,path('M-8 -76L-70 -900H67Z',gold))));

 const cloudbank=cloud(-66,255,1.13)+cloud(322,388,1.24)+cloud(16,410,.53);
 const coin=ring(0,0,51,ink,5)+ring(-6,-6,50,gold,5)+ring(-6,-6,39,red,4)+group(-6,-6,1,8,bolt);
 const tray=path('M-102 37V-79Q-102 -92 -87 -92H91Q104 -92 104 -79V37Z',red,7)+
   path('M-86 -68H87V19H-86Z',ink,4)+path('M-76 -59H76L60 -28H-76Z',blue)+
   pen('M-106 29H107',6)+pen('M-91 -82H41',4,paper);
 const strip=[
  [
   // 03. A wish, a release, a very literal answer.
   ()=>base(gold)+group(400,27,1,-13,path('M-127 -51H159V333H-156Z',pink)+path('M-127 -51H159V333H-156Z',dots))+
    group(367,194,1.11,-9,scarf+cat(0))+group(126,145,1.14,-12,bottle())+
    group(299,288,.94,1,paw)+group(435,289,1,0,paw)+
    pen('M49 126L29 115M45 139L18 141M208 93L218 74M221 106L238 94',6)+
    talk(119,49,100,34,['捎我一程？'],'104 54',29)+soap(49,177,17)+soap(82,164,8)+soap(85,272,12)+spot(222,180,.86)+
    group(18,285,.7,-66,path('M0 3L34 0L29 11L12 12V18L24 17L20 25L11 26L8 39L-3 40ZM39 2L49 1L43 39H32ZM56 3L86 1L83 10L64 30L81 28L79 37L47 39L48 31L69 12L53 13ZM93 3L121 1L120 9L100 29L115 28L114 37L83 39L84 31L105 11L89 13Z'))+ring(81,203,4,ink,0)+ring(89,193,3,ink,0),
   ()=>base(red)+sun(148,231,17)+group(224,156,1,-33,
    path('M-93 100Q-129 52 -72 57Q-111 -7 -51 -5L-41 -39L-21 -19Q15 -128 17 -38Q55 -88 53 -31L44 29Q98 -6 77 36Q120 13 106 62Q89 82 96 99Z',paper,5)+
    path('M-60 80Q-98 65 -53 62L-41 25L-25 46L11 -38L21 19Q55 -10 37 48L62 39L68 81Z',sky)+
    group(0,104,1.38,-4,bottle(true)))+
    pen('M239 63L275 30M276 88L310 62M308 132L399 91M356 122L422 96',5)+
    group(354,61,1.53,-25,cap)+group(32,57,.88,-9,shout('PAK!',0,0,1,0))+
    spot(399,157,.94)+spot(94,181,1.2)+soap(223,58,13)+soap(432,198,18)+soap(104,153,8)+soap(365,230,9),
   ()=>base(sky)+path('M-15 349L268 199L551 347V636H-15Z',blue)+cloudbank+
    group(305,310,.98,-8,city)+
    pen('M175 415l-12 63M190 410L186 444M398 401L385 481M415 392L410 429M273 503L268 523',4)+
    group(146,106,.61,-12,blast('WOW!',gold))+cloud(-112,582,.93)+cloud(362,602,.93)+
    group(144,451,.56,15,flight)+group(53,506,.21,19,bottle(true))+
    soap(417,67,39)+soap(485,107,15)+soap(61,365,22)+soap(253,569,9)+soap(480,446,23)+
    spot(357,93,1.1,gold)+spot(56,173,.64)+spot(225,445,.67)+
    talk(393,534,120,66,['只捎我','就行啊！'],'-165 -39',31)
  ],
  [
   // 02. The machine sells miniature weather.
   ()=>base(sky)+group(121,215,1.14,9,scarf+cat(0))+
    group(408,172,1,6,path('M-94 -194H155V174H-94Z',red,6)+path('M-73 -137H52V-17H-73Z',gold,5)+group(-11,-75,1.49,0,bolt)+
     path('M-72 13H59V99H-72Z',paper,5)+path('M-54 39H45V68H-54Z',ink))+
    group(306,208,.85,-7,coin)+group(252,242,.82,-26,paw)+talk(144,50,126,36,['一块钱的风！'],'53 59',28),
   ()=>base(gold)+sun(229,108,14)+group(239,100,1.69,0,tray)+
    group(365,113,.78,78,bottle())+group(132,208,.95,-8,shout('POP!',0,0,1.08,0,red))+spot(61,200,1.14)+spot(415,234,1),
   ()=>base(pink)+cloud(-42,447,1.7)+cloud(392,212,1)+
    group(144,113,1.61,8,bottle())+group(124,290,.99,0,
     path('M-40 0Q-56 -28 -21 -28Q-12 -59 14 -33Q47 -36 42 -4Z',ink)+group(3,23,.77,4,bolt))+
    group(380,449,1.25,-10,scarf+cat(1))+group(226,529,1.36,0,paw)+
    talk(374,121,129,82,['这瓶里……','在打雷？'],'51 147',32)+soap(37,135,22)+soap(45,172,9)+spot(42,349,1.1)+spot(318,240,1)
  ],
  [
   // 01. A missed tram. A fare from the sky.
   ()=>base(sky)+cloud(-30,118,1)+cloud(315,202,1)+pen('M176 165L241 148M209 130L241 122M208 182L231 176M139 274L498 189',5)+
    group(76,254,1.08,-7,cat(1))+group(338,128,1.13,-14,tram)+
    talk(111,51,92,36,['等等我！'],'16 67',28),
   ()=>base(pink)+path('M11 294H482V325H11Z')+group(238,186,1.05,6,scarf+cat(1))+
    group(215,51,.73,-8,coin)+pen('M167 25L149 4M155 50L134 47M261 39L294 22M265 62L312 58',6)+
    spot(390,80,1,gold)+spot(72,104,1.23,gold)+group(19,207,.56,-15,shout('PAK!',0,0,1,0,gold)),
   ()=>base(red)+sun(246,240,21)+group(144,228,1.76,-19,coin)+group(167,108,.7,-14,blast('YAY!',sky))+
    group(362,431,1.26,9,scarf+cat(2))+pen('M292 555Q120 562 130 331',74)+pen('M162 462Q135 427 130 363',5,blue)+group(126,321,1.34,-9,paw)+
    spot(441,148,1.51)+spot(352,171,.72)+spot(50,289,.7)+
    talk(117,518,104,71,['天上掉','车费啦！'],'147 23',30)
  ],
  [
   ()=>base(sky)+cloud(-87,172,1.11)+cloud(239,117,1.42)+cloud(258,264,1.25)+
    group(309,165,1.29,-11,tram)+group(91,279,.81,7,scarf+cat(1))+
    talk(116,70,104,55,['请投币，','一片云。'],'123 75',28)+spot(400,225,.79)
  ]
 ];
 function base(color){
  return `<rect width="100%" height="100%" fill="${color}"/><rect width="100%" height="100%" fill="${dots}"/>`;
 }
 return sv(frame===2?'536 620':'480 300',`<defs><pattern id="${id}dots" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="4.5" cy="4.5" r="2.19" fill="${ink}" opacity=".35"/></pattern></defs><g stroke-linejoin="round" stroke-linecap="round">${strip[scene][frame]()}</g>`);
}

const popRest=new WeakMap();
defineInstance('pop',{
 title:'汽水失重日 · 三格漫画连载',icon:'Shapes',tip:'点画格单独读，用左右方向键翻格。打开目录，接着读上次那一格。',
 typeSamples:['.pop-mast button','.pop-mast small'],
 stories:[
  ['汽水失重日','WOW!','乌豆盯着咕嘟冒泡的汽水，问它“捎我一程？”','嘭！瓶盖从喷出的汽水里斜冲上天。','哇！整座城市连同电车都飘了起来。乌豆大喊“只捎我就行啊！”'],
  ['一瓶雷雨','POP!','乌豆把金币投进贩卖机。“一块钱的风！”','咚！取货口滚出一瓶蓝色汽水。','小黑猫把瓶子举过头顶。“这瓶里……在打雷？”'],
  ['天降零钱','YAY!','乌豆在街边喊“等等我！”末班电车开走了。','啪！一枚金币砸在风镜上。','乌豆捧起这枚闪电金币。“天上掉车费啦！”']
 ],
 start:()=>({i:0,last:[-1,-1,-1],finished:[false,false,false],zoom:[false,false,false],menu:false,preview:false}),
 adopt(s,m){
  if(m.n==null)return;
  s.i=m.n%3;s.last[s.i]=0;s.zoom[s.i]=false;s.menu=s.preview=false;
 },
 mark(s,n){
  s.last[s.i]=n;
  if(n===2)s.finished[s.i]=true;
 },
 overview(s){
  const i=s.i;
  const panels=[0,1,2].map(j=>action('panel:'+j,popPlate(i,j),null,'pop-cell','第 '+(j+1)+' 格，'+this.stories[i][j+2]+' 点按单格阅读。'));
  return `<div class="pop-strip">${panels.join('')}</div>
   <div class="pop-nav">
    ${i<2?action('chapter:'+(i+1),ic('ArrowLeft')+'上一话<span>'+this.stories[i+1][0]+'</span>'):''}
    ${i?action('chapter:'+(i-1),'下一话<span>'+this.stories[i-1][0]+'</span>'+ic('ArrowRight')):action('preview','下期预告<span>云上末班车</span>'+ic('ArrowRight'))}
   </div>`;
 },
 render(s){
  const i=s.i,at=s.last[i],zoom=s.zoom[i],title=s.preview?'云上末班车':this.stories[i][0];
  const head=`<header class="pop-mast">
   <small>${s.preview?'下期预告':'第 <b>0'+(3-i)+'</b> 话'}</small>
   <h2>${title}</h2>
   <button type="button" data-choice="index" aria-expanded="${s.menu}">${s.menu?ic('X')+'收起':ic('List')+'目录'}</button>
  </header>`;
  if(s.menu)return head+`<section class="pop-index" aria-label="连载目录">
   ${this.stories.map(([name,word],j)=>{
    const last=s.last[j],status=last<0?'未读':last===2?'已读':'读到第 '+(last+1)+' 格';
    return `<button type="button" data-choice="chapter:${j}"${i===j&&!s.preview?' aria-current="page"':''}>
     <span>${popPlate(j,0)}</span><span><small>第 0${3-j} 话　${word}</small><b>${name}</b></span>
     <span>${s.finished[j]&&last<2?ic('Check')+'<span class="sr">已读，</span>':''}${status}</span>${ic('ChevronRight')}
    </button>`;
   }).join('')}
  </section>`;
  if(s.preview)return head+`<div class="pop-future">
   <div role="img" aria-label="云上的电车终于来了。司机告诉乌豆，请投币，一片云。">${popPlate(3,0)}</div>
   <p>乌豆翻遍口袋。能用瓶盖补票吗？</p>
  </div><div class="pop-nav">${action('back',ic('ArrowLeft')+'返回本话')}</div>`;
  if(!zoom)return head+this.overview(s);
  const prev=action('step:'+(at-1),ic('ArrowLeft')+'上一格',null,'','',at===0);
  const next=at===2?(i?action('chapter:'+(i-1),'下一话'+ic('ArrowRight')):action('preview','下期预告'+ic('ArrowRight'))):action('step:'+(at+1),'下一格'+ic('ArrowRight'));
  return head+`<div class="pop-one" data-shot="${at}">${action('whole',popPlate(i,at),null,'pop-cell',this.stories[i][at+2]+' 点按回到整话。')}</div>
   <div class="pop-nav">${prev}<button type="button" data-choice="spread" aria-label="回到整话，第 ${at+1} 格，共 3 格">${ic('Grid2X2')} ${at+1} / 3</button>${next}</div>`;
 },
 act(s,op,n,r){
  if(op==='step'||op==='panel'){this.mark(s,n);s.zoom[s.i]=true}
  if(op==='whole'||op==='spread')s.zoom[s.i]=false;
  if(op==='index')s.menu=!s.menu;
  if(op==='chapter'){
   if(!s.menu)this.mark(s,2);
   s.i=n;s.menu=s.preview=false;
   if(s.last[n]===-1)this.mark(s,0);
  }
  if(op==='preview'){this.mark(s,2);s.preview=true}
  if(op==='back')s.preview=false;
  const focus=s.menu?'chapter:'+s.i:s.preview?'index':s.zoom[s.i]?'whole':'panel:'+s.last[s.i];
  queueMicrotask(()=>this.reveal(r,$('[data-choice="'+focus+'"]',r)));
  return focus;
 },
 reveal(r,target){
  if(!r.isConnected||!target)return;
  const body=r.closest('.study-body'),view=body?.getBoundingClientRect()||{top:0,height:innerHeight};
  const head=$('.pop-mast',r),pos=target.getBoundingClientRect(),frame=r.getBoundingClientRect();
  // On a very short phone the page can fit the drawing or the sticky title, but not both.
  head.classList.toggle('pop-inline',target.matches('.pop-cell:focus-visible')&&pos.height+head.offsetHeight>view.height&&pos.height<=view.height);
  const inset=8;
  const pinned=getComputedStyle(head).position==='sticky'&&!head.contains(target)?head.offsetHeight:0;
  const room=view.height-2*inset-pinned;
  // Keep the masthead when it fits. A short viewport may only fit the selected drawing.
  let y=frame.top;
  if(pos.height>room)y=pos.top-pinned+(pos.height-room)/2;
  else if(pinned&&target.closest('.pop-strip'))y=pos.top-pinned;
  else if(pos.bottom-y>room+pinned)y=pos.bottom-room-pinned;
  (body||window).scrollBy({top:y-view.top-inset,behavior:'instant'});
  popRest.set(r,body?.scrollTop??scrollY);
 },
 key(s,e,r){
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const hit=key=>$('[data-choice="'+key+'"]',r)?.click(),delta={ArrowRight:1,ArrowLeft:-1}[e.key];
  const i=s.i;
  if(e.key==='Escape'&&(s.menu||s.preview||s.zoom[i]))hit(s.menu?'index':s.preview?'back':'whole');
  else if(s.menu&&['ArrowDown','ArrowUp'].includes(e.key)){
   const k=Number(e.target.dataset.choice.split(':')[1]??i);
   const row=$$('[data-choice^="chapter:"]',r)[(k+(e.key==='ArrowUp'?2:1))%3];
   row.focus({preventScroll:true});this.reveal(r,row);
  }else if(!s.preview&&!s.menu&&delta&&e.target.matches('.pop-cell')){
   const n=s.zoom[i]?s.last[i]:Number(e.target.dataset.choice.split(':')[1]);
   const next=caseLimit(n+delta,0,2);
   if(s.zoom[i]&&next!==n)hit('step:'+next);
   else if(!s.zoom[i]){
    const cell=$$('.pop-cell',r)[next];
    this.mark(s,next);cell.focus({preventScroll:true});this.reveal(r,cell);
   }
  }else return;
  e.preventDefault();e.stopPropagation();return true;
 },
 bind(s,r){
  // The selected cover may have replaced the default chapter before the first mount.
  if(s.last[s.i]===-1)this.mark(s,0);
  // The guide and the portable page have different scroll hosts. Never scroll while tracking.
  const body=r.closest('.study-body'),host=body||window;
  const track=()=>{
   const y=body?.scrollTop??scrollY;
   if(popRest.get(r)===y)return;
   popRest.delete(r);
   const strip=$('.pop-strip',r);
   if(!strip||strip.children[0].offsetWidth<.8*r.clientWidth)return;
   const rect=body?.getBoundingClientRect()||{top:0,bottom:innerHeight};
   const top=rect.top+$('.pop-mast',r).offsetHeight;
   const boxes=[...strip.children].map(el=>el.getBoundingClientRect());
   if(boxes[0].top>top+12||boxes[2].bottom<top)return;
   if(boxes[0].top>=top-3&&boxes[2].bottom<=rect.bottom)return;
   const at=boxes.findIndex(b=>b.bottom>top+(rect.bottom-top)*.35);
   this.mark(s,boxes[0].top>=top-3?0:boxes[2].bottom<=rect.bottom||at<0?2:at);
  };
  host.addEventListener('scroll',track,{passive:true});
  if(!s.menu&&!s.preview&&!s.zoom[s.i]&&s.last[s.i]>0)
   queueMicrotask(()=>{
    if(!r.isConnected||body?.scrollTop)return;
    this.reveal(r,$$('.pop-cell',r)[s.last[s.i]]);
   });
  return ()=>host.removeEventListener('scroll',track);
 }
});

// Instance: aurora
defineInstance('aurora',{
 title:'极光呼吸练习',icon:'Wind',tip:'点圆心开始或暂停。三轮结束后可以换一组节奏再来。',
 start:()=>({seconds:4,elapsed:0,since:0}),
 adopt(s,m){
  if(m.started==null)return;
  s.seconds=3;
  s.elapsed=(m.paused??Date.now()-m.started)%18000;
  s.since=m.n?Date.now()-s.elapsed:0;
 },
 render(s){
  const done=s.elapsed>=s.seconds*6000;
  return `<header class="case-row"><h2>Breathe</h2></header>
   <button class="aura-core" data-choice="go" aria-label="${s.since?'暂停':done?'再来一组':'开始呼吸'}">
    ${sv('320 320','<circle cx="160" cy="160" r="153" pathLength="100" stroke="#ffffff40"/><circle class="aura-count" cx="160" cy="160" r="153" pathLength="100" stroke="#acfff1" stroke-width="3" stroke-dasharray="'+(s.elapsed/s.seconds/60)+' 100" transform="rotate(-90 160 160)"/>')}
    <i></i><b>${done?'练习完成':s.since?'吸气':s.elapsed?'继续':'开始'}</b><span>${done?'再来一组':(1+Math.floor(s.elapsed/s.seconds/2000))+' / 3'}</span>
   </button><div class="aura-pace case-wrap">${s.since?'点圆心暂停':choices(['3 秒','4 秒','5 秒'],s.seconds-3,'pace')+action('reset','重置')}</div>`;
 },
 act(s,op,n){
  if(op==='pace'||op==='reset'){if(op==='pace')s.seconds=n+3;s.elapsed=0;s.since=0;return}
  if(s.since){s.elapsed=Math.min(s.seconds*6000,Date.now()-s.since);s.since=0}
  else{if(s.elapsed>=s.seconds*6000)s.elapsed=0;s.since=Date.now()-s.elapsed}
 },
 bind(s,r){
  const tick=()=>{
   if(!s.since)return;
   s.elapsed=Math.min(s.seconds*6000,Date.now()-s.since);
   const t=s.elapsed/s.seconds/1000,p=t%2;
   if(t>=6){s.since=0;caseRedraw(r,this,s,'go');return}
   const ring=$('.aura-core',r);
   ring.style.setProperty('--air',.73+.27*(1-Math.abs(1-p)));
   $('b',ring).textContent=p<1?'吸气':'呼气';
   $('span',ring).textContent=Math.floor(t/2)+1+' / 3　·　'+Math.ceil((1-t%1)*s.seconds)+' 秒';
   $('.aura-count',r).setAttribute('stroke-dasharray',t/6*100+' 100');
  };
  const timer=setInterval(tick,100);
  return ()=>{clearInterval(timer);s.since=0};
 }
});

// Instance: isometric
defineInstance('isometric',{
 title:'展馆楼层规划',icon:'Layers',tip:'点楼板或层号选择楼层，再安排展区。加减层数后，预览从 10:00 出发的路线，逐站核对到达时间和停留时长。',
 start:()=>({floors:[0,1,2],i:2,open:true,guide:false,reserve:[]}),
 resize(s,n){
  while(s.floors.length>n)s.reserve.push(s.floors.pop());
  while(s.floors.length<n)s.floors.push(s.reserve.pop()??0);
 },
 adopt(s,m){
  if(!m.value)return;
  this.resize(s,m.value);
  s.i=s.floors.length-1;s.open=true;s.guide=false;
 },
 exhibit(v){
  // The four rooms use the same 2:1 diagonals and vertical edges as the slabs.
  const box=(x,y,w,d,h,top,left,right)=>`<g transform="translate(${x} ${y})">
   <path d="M0 0l-${w} -${w/2}v-${h}l${w} ${w/2}Z" fill="${left}"/>
   <path d="M0 0l${d} -${d/2}v-${h}l-${d} ${d/2}Z" fill="${right}"/>
   <path d="M0 -${h}l-${w} -${w/2} ${d} -${d/2} ${w} ${w/2}Z" fill="${top}"/></g>`;
  const wood=(x,y,w,d,h)=>box(x,y,w,d,h,'#fff9de','#ffc780','#e79362');
  if(v===2){
   const tree=(x,y,h)=>`<g transform="translate(${x} ${y})">
    <ellipse cx="8" cy="0" rx="19" ry="6" fill="#18458b" opacity=".17" stroke="none"/>
    <path d="M0 0V-22" stroke-width="4"/>
    <path d="M-15 -20L0 -${h} 15 -20V-13L0 -5 -15 -13Z" fill="#6ad8a2"/>
    <path d="M0 -${h-3}L13 -20v6L0 -7Z" fill="#239986" stroke="none"/>
   </g>`;
   return tree(-56,2,55)+tree(-26,-13,57)+tree(58,8,48)+
    wood(-11,31,31,9,5)+wood(7,21,9,28,5)+
    '<path d="M-4 42l42 -21m-30 22 34 -17" stroke="#247977" stroke-width="2.4"/>';
  }
  if(v===0)return box(-45,18,8,47,49,'#fff','#e5dcff','#fff8ea')+
    '<path d="M-37 4v-27l30-15v27Z" fill="#6554c4"/><path d="M-37 4l10-17 6 2 14-17v17Z" fill="#ffb171"/>'+
    box(18,34,26,26,22,'#fff','#fff9eb','#d2c4ff')+box(18,12,12,12,14,'#ffc297','#ff9872','#da6e55')+
    box(63,6,16,17,24,'#fff','#fff9eb','#d2c4ff');
  if(v===1)return wood(-46,28,10,10,28)+wood(22,7,10,10,28)+wood(0,12,44,44,20)+
    box(0,16,64,66,7,'#fff6c5','#ffcf90','#ec9851')+
    '<path d="M-32-13l20-10 12 6-20 10Z" fill="#8773ef"/><path d="M10-21l13-7 10 5-13 7Z" fill="#ff8869"/>'+
    wood(-6,45,16,16,12)+wood(38,23,16,16,12);
  const shelf=(x,y)=>`<g transform="translate(${x} ${y})">${wood(0,0,14,58,40)}
   <path d="M0-5l58-29M0-22l58-29" stroke-width="3"/>
   ${fills(8,k=>'<path d="M'+(6+k*6)+' '+(-7-k*3)+'v-11m0-6v-11" stroke="'+['#6753aa','#ffc46c','#356767','#fff7de'][k%4]+'" stroke-width="4"/>')}
   </g>`;
  return shelf(-47,17)+shelf(13,38)+wood(-16,40,16,16,12);
 },
 render(s){
  const rooms=['展厅','工坊','花园','书房'],colors=['#bcaaff','#ffe0a9','#94e8d1','#ffb9b5'],n=s.floors.length;
  const rise=s.open?Math.min(82,216/Math.max(1,n-1)):31;
  let lines='',tower='',buttons='',route='',minutes=0;
  const clock=t=>String(10+Math.floor(t/60))+':'+String(t%60).padStart(2,'0');
  s.floors.forEach((v,j)=>{
   const selected=s.i===j,k=(n-1)/2-j,y=192+rise*k,tag=200+Math.max(54,rise)*k;
   lines+=`<path d="M42 ${tag}H56L76 ${y+8}" fill="none" stroke="${selected?'#5744c0':'#9d98d2'}" stroke-width="1.5"/>`;
   tower+=`<g transform="translate(212 ${y})" stroke="#3f3884" stroke-width="2" stroke-linejoin="round">
    <path d="M-136 0L0 68 136 0V16L0 84 -136 16Z" fill="${selected?'#9381f8':'#9897d9'}"/>
    <path d="M0 68L136 0V16L0 84Z" fill="${selected?'#4836bd':'#5c53ab'}"/>
    ${fills(5,h=>'<path d="M'+(17+h*23)+' '+(64-h*11.5)+'l12-6v7l-12 6z" stroke="none" fill="'+(selected?'#9dffe5':'#cbcfea')+'"/>')}
    <path class="iso-slab" d="M-136 0L0 -68 136 0 0 68Z" fill="${colors[v]}" stroke-width="${selected?4:2}"/>
    <path d="M-107 0L0 -53.5 107 0 0 53.5Z" stroke-dasharray="5 4" opacity=".56" fill="none"/>
    ${this.exhibit(v)}</g>`;
   // The clipped extension of each button follows its own projected slab, even when folded.
   const pos='top:'+tag/4+'%;--slab-top:'+(y-tag-68)/4+'cqw';
   buttons+=`<button data-choice="floor:${j}" aria-label="第 ${j+1} 层，${rooms[v]}" aria-pressed="${selected}" style="${pos}">${j+1}F</button>`;
   const stay=[25,45,15,20][v];
   route+=action('stop:'+j,`<time>${clock(minutes)}</time><b>${j+1}F</b><span>${rooms[v]}</span><small>${stay} 分钟</small>`,selected);
   minutes+=stay;
  });
  const controls=action('expand',ic('Layers')+(s.open?'合拢楼板':'展开剖面'),s.open);
  const edit=action('remove',ic('Minus'),null,'','减少顶层',n===1)+'<b>'+n+' 层</b>'+action('add',ic('Plus'),null,'','增加一层',n===5);
  return `<div class="iso-view">
    <div class="iso-tools-row">${controls}${s.guide?'<b>访客导览</b>':'<div>'+edit+'</div>'}</div>
    <div class="iso-model canvas-graphic">${sv('400 400',lines+tower)}${buttons}</div>
   </div>
   <div class="iso-legend"><h2><b>0${s.i+1}F</b> <span>${rooms[s.floors[s.i]]}</span></h2>
    <p>${['海报与装帧展，入口右转。','版画体验，电梯左侧。','露台装置，从南门进入。','艺术图书，沿窗向北。'][s.floors[s.i]]}</p>
    ${s.guide?'':'<div role="group" aria-label="本层用途">'+choices(rooms,s.floors[s.i],'room')+'</div>'}
    <section class="iso-path"><b>参观路线 <span>${minutes} 分钟</span></b>${route}<div class="iso-end">预计结束 <time>${clock(minutes)}</time></div></section>
    ${action('guide',s.guide?'返回布展':'预览导览',s.guide)}</div>`;
 },
 act(s,op,n){
  if((op==='add'||op==='remove')&&!s.guide){
   const count=Math.min(5,Math.max(1,s.floors.length+(op==='add'?1:-1)));
   this.resize(s,count);
   s.i=op==='add'?count-1:Math.min(s.i,count-1);s.open=true;
   if(count===1||count===5)return op==='add'?'remove':'add';
  }
  if(op==='guide')s.guide=!s.guide;
  if(op==='floor'||op==='stop'){s.i=n;s.open=true}
  if(op==='room'&&!s.guide)s.floors[s.i]=n;
  if(op==='expand')s.open=!s.open;
 },
 key(s,e,r){
  const key=e.target.dataset.choice;
  if(!key?.startsWith('floor:')||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  const i=Number(key.slice(6)),last=s.floors.length-1;
  const to={ArrowUp:Math.min(i+1,last),ArrowDown:Math.max(i-1,0),Home:0,End:last}[e.key];
  e.preventDefault();e.stopPropagation();
  $('[data-choice="floor:'+to+'"]',r).click();return true
 }
});

// Instance: holo
defineInstance('holo',{
 title:'Holo Pass 南门入场核验台',icon:'Ticket',tip:'对照场次、票号和持票人确认入场。再次核验会拦截重复放行，撤销只影响当前票。',
 typeSamples:['.foil-info p','.foil-log small'],
 tickets:[['主场','16:00','A–08','林同学'],['夜场','20:30','B–16','江同学']],
 start:()=>({i:0,shine:24,found:[false,false],used:[false,false],duplicate:false,revoked:false}),
 adopt(s,m){if(m.n===1){s.i=0;s.found[0]=s.used[0]=true;s.duplicate=s.revoked=false}},
 render(s){
  const i=s.i,used=s.used[i],[gate,time,code,name]=this.tickets[i];
  const log=this.tickets.filter((_,j)=>s.used[j]).map(t=>t[2]).join('　');
  const result=used?s.duplicate?'重复核验 · 已拦截':'已入场 · 请勿重复放行':s.revoked?'误记已撤销 · 尚未入场':'场次匹配 · 尚未入场';
  return `<div class="pass-stack"><button class="foil-live drag-x" data-choice="tilt" aria-label="${gate} ${code}，倾斜票面，寻找核验纹样" style="--glint:${s.shine}%;--lean:${(s.shine-50)*.21}deg">
   <span class="case-row"><b>Holo Pass</b>${ic('Aperture')}</span><span class="foil-orbit">${fills(16,j=>'<i style="rotate:'+j*11.25+'deg"></i>')}<strong>${used?'已入场':s.found[i]?'✓':'✦'}</strong></span>
   <span class="case-row foil-serial"><small>STUDIO 03 / ${gate}</small><span class="foil-number" data-pass="${i}"><i aria-hidden="true"></i><b>${code}</b></span></span></button></div>
   <div class="foil-desk"><h2>南门入场核验</h2><div class="case-row foil-gates" role="group" aria-label="演出场次">${choices(this.tickets.map(t=>t[0]),i,'gate')}</div>
   <div class="foil-info"><b>镜像现场　·　${time}</b><p>${code}　${name}</p></div>
   <div class="foil-result"><p role="status">${result}</p>
    ${action('admit',used?'再次核验':'确认入场')}
    <div class="case-row foil-log"><small>记录　${log||'暂无'}</small>${used?action('undo','撤销误记',null,'','撤销误记 '+code):''}</div>
   </div></div>`;
 },
 tilt(s,x){const a=s.shine;s.shine=caseLimit(x);if(Math.min(a,x)<=69&&Math.max(a,x)>=61)s.found[s.i]=true},
 act(s,op,n){
  if(op==='gate'&&n!==s.i){s.i=n;s.shine=24;s.duplicate=s.revoked=false}
  if(op==='tilt')this.tilt(s,s.shine<80?s.shine+21:0);
  if(op==='admit'){s.duplicate=s.used[s.i];s.used[s.i]=true;s.revoked=false}
  if(op==='undo'){s.used[s.i]=s.duplicate=false;s.revoked=true;return 'admit'}
 },
 key(s,e,r){if(e.target.dataset.choice==='tilt')return caseArrows(e,d=>{this.tilt(s,s.shine+d*8);caseRedraw(r,this,s,'tilt')})},
 bind(s,r){caseDrag(r,'.foil-live',{start:d=>{d.x0=s.shine;d.found=s.found[s.i]},move:d=>{this.tilt(s,d.u);d.node.style.setProperty('--glint',s.shine+'%');d.node.style.setProperty('--lean',(s.shine-50)*.21+'deg');if(s.found[s.i]&&!s.used[s.i])$('strong',d.node).textContent='✓'},end:(d,c)=>{if(!d.moved)return;if(c){s.shine=d.x0;s.found[s.i]=d.found}caseRedraw(r,this,s,'tilt')}})}
});

// Instance: memphis
defineInstance('memphis',{
 title:'印花帆布袋工坊',icon:'Shapes',tip:'选一种印章，在格子上点按或拖出连续纹样。套到帆布袋上看效果，再选工作坊时间。',
 start:()=>({tool:0,cells:[1,0,-1,2,-1,2,1,-1,0,1,-1,2,2,-1,0,1],bag:false,time:-1}),
 adopt(s,m){if(m.star)s.tool=2},
 render(s){
  const stamp=i=>i<0?'':sv('80 80',[
   '<circle cx="40" cy="40" r="26" stroke="#201837" stroke-width="17"/><circle cx="40" cy="40" r="26" stroke="#ffbe16" stroke-width="12"/>',
   '<path d="M6 48Q13 16 23 40T41 40T59 40T75 33" stroke="#181427" stroke-width="8"/>',
   '<path d="M40 3L48 26 71 12 62 36 79 49 54 51 45 77 31 54 4 62 16 41 4 19 29 27Z" stroke="#211329" stroke-width="3" fill="#ff5d81"/>'
  ][i]);
  return `<div class="print-frame"><div class="print-cloth ${s.bag?'on-tote':''}"><div class="print-patch">${s.cells.map((k,j)=>action('press:'+j,stamp(k),null,'','第 '+(j+1)+' 格，'+(['圆环','波浪','星星'][k]||'空白'),s.bag)).join('')}</div></div></div>
    <div class="stamp-store"><small>PLAY　/　印花工作坊</small><h2>Print<br>Club.</h2>
    <div class="stamp-options">${s.bag?'<b>周六开课时间</b><div class="case-wrap">'+choices(['10:30','14:00','16:30'],s.time,'time')+'</div>':`<div class="stamp-kit">${['圆环','波浪','星星'].map((v,i)=>action('tool:'+i,stamp(i),s.tool===i,'',v)).join('')}</div><p>再点同款可擦除</p>`}</div>
    ${action('bag',s.bag?'继续改花纹':'试印帆布袋',s.bag,'stamp-proof')}
    <output>${s.time>=0?'已选　周六 '+['10:30','14:00','16:30'][s.time]:''}</output></div>`;
 },
 act(s,op,n){if(op==='press')s.cells[n]=s.cells[n]===s.tool?-1:s.tool;if(op==='tool')s.tool=n;if(op==='bag')s.bag=!s.bag;if(op==='time')s.time=n},
 bind(s,r){caseDrag(r,'.print-patch:not(:has(:disabled))',{
  start:d=>{d.before=s.cells.slice();d.last=+eventIndex(d.node,d.x,d.y)},
  move:(d,e)=>{
   // The paper is rotated. Prefer the painted cell to its axis-aligned bounding box.
   const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-choice^="press:"]');
   const n=hit&&d.node.contains(hit)?Number(hit.dataset.choice.slice(6)):Math.min(3,Math.floor(d.v/25))*4+Math.min(3,Math.floor(d.u/25)),a=d.last;
   const x=n%4-a%4,y=Math.floor(n/4)-Math.floor(a/4),steps=Math.max(1,Math.abs(x),Math.abs(y));
   for(let j=0;j<=steps;j++)s.cells[a+Math.round(x*j/steps)+4*Math.round(y*j/steps)]=s.tool;
   d.last=n;d.node.innerHTML=$('.stamp-kit button[aria-pressed=true]',r)?s.cells.map((k,i)=>action('press:'+i,k<0?'':$('.stamp-kit',r).children[k].innerHTML,null,'','第 '+(i+1)+' 格')).join(''):'';
  },
  end:(d,c)=>{if(d.moved){if(c)s.cells=d.before;caseRedraw(r,this,s)}}
 });
 function eventIndex(el,x,y){return document.elementFromPoint(x,y)?.closest('button')?.dataset.choice?.split(':')[1]||0}
 }
});

// Instance: luxury
defineInstance('luxury',{
 title:'香氛试香沙龙',icon:'Flower2',tip:'点金属样片选香水，揭盖后抽取试香纸，对照前、中、后调。点纸条重温香气，点右端的叉号移除。',
 scents:[['Éclat','#eac280','佛手柑','鸢尾','雪松'],['Brume','#cfdae2','青柠','白茶','海盐'],['Rosée','#e3a392','荔枝','玫瑰','琥珀']],
 start:()=>({i:0,open:false,notes:[]}),
 adopt(s,m){s.open=!!m.open;if(m.n!=null)s.i=m.n%3},
 strips(s){
  if(!s.notes.length)return '';
  return `<section class="scent-paper" aria-label="试香纸对照">
   <div class="scent-key"><b>试香纸</b><span>前调</span><span>中调</span><span>后调</span></div>
   ${s.notes.map(i=>{
    const [name,color,...notes]=this.scents[i];
    const row='<b>'+name+'</b>'+notes.map(note=>'<span>'+note+'</span>').join('');
    return `<div class="scent-row" style="--foil:${color}">
     ${action('recall:'+i,row,s.i===i,'scent-sample','试闻 '+name+'，'+notes.join('、'))}
     ${action('remove:'+i,ic('X'),null,'scent-remove','移除 '+name+' 试香纸')}
    </div>`;
   }).join('')}
  </section>`;
 },
 render(s){
  const [name,metal,...notes]=this.scents[s.i];
  return `<div class="scent-light" data-scent="${s.i}" style="--gold:${metal}">
    <small>MAISON　/　PARIS</small><h2>${name}</h2>
    <button class="scent-flacon" data-choice="cap" aria-label="${s.open?'盖上香水瓶':'揭盖试香'}" aria-pressed="${s.open}"><i></i><b>${name[0]}</b><small>EAU DE PARFUM</small></button>
    <div class="scent-metals" role="group" aria-label="选择香水">${this.scents.map(([k,c],i)=>action('pick:'+i,'<i style="--metal:'+c+'"></i>',s.i===i,'',k)).join('')}</div>
    <div class="scent-layers" aria-live="polite">${s.open?`<div class="scent-notes">${notes.map((n,j)=>'<span><small>'+['前调','中调','后调'][j]+'</small>'+n+'</span>').join('')}</div>
      ${action('strip',s.notes.includes(s.i)?'移除试香纸':'抽取试香纸',s.notes.includes(s.i),'scent-take')}`:
      action('capOpen','<i></i><b>'+name+'</b><span>揭盖试香 '+ic('ArrowUpRight')+'</span>',null,'scent-slip','揭盖试香 '+name)}</div>
    </div>${this.strips(s)}`;
 },
 act(s,op,n,r){
  if(op==='pick')s.i=n;
  if(op==='recall'){
   s.i=n;s.open=true;
   queueMicrotask(()=>$('.scent-layers',r)?.scrollIntoView({block:'nearest',behavior:'instant'}));
  }
  if(op.startsWith('cap')){
   s.open=!s.open;
   queueMicrotask(()=>{
    if(!r.isConnected)return;
    const layers=$('.scent-layers',r);
    layers.scrollIntoView({block:'nearest',behavior:'instant'});
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const cap=$('.scent-flacon i',r),frames=['translate(0,0) rotate(0deg)','translate(36%,-57%) rotate(6deg)','translate(124%,-15%) rotate(24deg)'];
    cap.animate({transform:s.open?frames:frames.reverse()},{duration:350,easing:'cubic-bezier(.2,.74,.2,1)'});
    layers.animate({opacity:[0,1],transform:['translateY(6px)','none']},{duration:210,easing:'ease-out'});
   });
   return op==='capOpen'?'strip':'cap';
  }
  if(op==='strip'){
   toggleChoice(s.notes,s.i);
   queueMicrotask(()=>$('.scent-paper',r)?.scrollIntoView({block:'nearest',behavior:'instant'}));
  }
  if(op==='remove'){
   const index=s.notes.indexOf(n);
   if(index>=0)s.notes.splice(index,1);
   return s.notes.length?'remove:'+(s.notes[index]??s.notes.at(-1)):s.open?'strip':'cap';
  }
 }
});

// Instance: aero|meadow
defineInstance('aero',{
 title:'晴窗 · 桌面天气',icon:'CloudSun',tip:'轻点天气球切换晴雨，拖动小窗或用方向键摆放。切换时刻和显示模式，再比较两个版本。',
 typeSamples:['.sky-version-name','.sky-brand small'],
 hours:[
  ['08:00','morning','CloudSun',23,'晴间多云',10,'东风 2 级',68],
  ['12:00','noon','Sun',27,'晴',5,'东南风 2 级',51],
  ['15:00','rain','CloudRain',21,'阵雨',80,'北风 3 级',89],
  ['18:00','dusk','Sunset',24,'雨后转晴',20,'西风 2 级',72],
  ['21:00','night','Moon',19,'晴',5,'微风 1 级',64]
 ],
 start:()=>({hour:0,clear:0,full:false,x:94,y:16}),
 adopt(s,m){
  if(m.n!=null){s.hour=m.n?2:0;s.clear=0;s.full=false}
 },
 weatherLayer(sky){
  if(sky!=='rain'&&sky!=='night')return '';
  const rain=sky==='rain';
  const marks=fills(23,i=>{
   const x=(i*67+22)%217+15,y=(i*37+23)%163+4,dy=9+i%5*5;
   return rain?`<path d="M${x} ${y}l-${dy/3} ${dy}" opacity="${.18+i%4*.09}"/>`:
    `<circle cx="${x}" cy="${y}" r="${.5+i%3*.22}" opacity="${.25+i%4*.15}"/>`;
  });
  return `<svg class="sky-air" width="100%" height="100%"><defs><pattern id="sky-${sky}" width="237" height="197" patternUnits="userSpaceOnUse">
   <g ${rain?'stroke="white" stroke-linecap="round"':'fill="white"'}>${marks}</g>
   </pattern></defs><rect width="100%" height="100%" fill="url(#sky-${sky})"/></svg>`;
 },
 render(s){
  const [time,sky,icon,temp,weather,rain,wind,humidity]=this.hours[s.hour];
  const next=this.hours[sky==='rain'?s.clear:2];
  const ball=action('sky',ic(icon),null,'sky-ball','切换到'+next[0]+'的'+next[4]);
  const readout=`<span class="sky-place">杭州<time>${time}</time></span>
   <span class="sky-number">${temp}°</span><span class="sky-weather">${weather}</span>`;
  return `<header class="sky-header"><div class="sky-brand"><span>${ic('CloudSun')}</span><h2>晴窗</h2><small>桌面天气</small></div>
   <button type="button" data-sky-compare>版本对比${ic('ChevronDown')}</button></header>
   <section class="sky-demo" aria-label="杭州天气桌面演示" data-sky="${sky}">
    <div class="sky-wall">
     <div class="sky-land" aria-hidden="true">${this.weatherLayer(sky)}<i></i><i></i><i></i></div>
     ${s.full?`<div class="sky-full">${ball}<div class="sky-report">${readout}</div>
      <div class="sky-conditions"><span>降雨概率 ${rain}%</span><span>${wind}</span><span>湿度 ${humidity}%</span></div></div>`:
     `<div class="sky-agenda" role="img" aria-label="工作窗口示例，显示三项日程">
       <div>${ic('CalendarDays')}今日日程<time>6 月 18 日</time></div>
       <section>${[['09:30','设计组晨会'],['14:00','样册校对'],['17:30','去印厂取样']].map(([t,label])=>`<span><time>${t}</time>${label}</span>`).join('')}</section>
      </div>
      <div class="sky-field"><div class="sky-window drag-plane" style="--x:${s.x}%;--y:${s.y}%">
       ${ball}${action('move',readout+'<span class="sky-chance">降雨 '+rain+'%</span>'+ic('Move'),null,'sky-move','杭州 '+time+'，'+temp+' 度，'+weather+'，降雨概率 '+rain+'%。拖动或用方向键移动小窗，点按切换角落')}
      </div></div>`}
    </div>
    <div class="sky-panel">
     <div class="sky-modes" role="group" aria-label="显示模式">
      ${action('mode:0',ic('PanelsTopLeft')+'常驻小窗',!s.full)}${action('mode:1',ic('Maximize')+'整屏模式',s.full)}
     </div>
     <div class="sky-hours" role="group" aria-label="选择预报时刻">${this.hours.map(([t,,sym,deg,desc],i)=>
      action('hour:'+i,ic(sym)+'<time>'+t+'</time>',s.hour===i,'',t+' '+desc+' '+deg+' 度')).join('')}</div>
    </div>
   </section>
   <div class="sky-guide" role="status">${this.hint(s)}</div>
   <section class="sky-versions"><h3 tabindex="-1">版本对比</h3>
    <div class="sky-lineup">${['轻巧版','全景版'].map((name,i)=>`<button type="button" data-choice="try:${i}" class="sky-edition" aria-pressed="${Number(s.full)===i}" aria-label="试用${name}，${i?'整屏风力与湿度，Windows 11':'常驻气温与降雨，Windows 10 或 11'}">
     <span class="sky-screen" aria-hidden="true"><span>${i?ic('Moon')+'<b>19°</b>':'<i></i><span>'+ic('CloudSun')+'23°</span>'}</span></span>
     <span class="sky-version-name">${name}${Number(s.full)===i?ic('Check'):''}</span>
     <small>Windows ${i?'11':'10 / 11'}</small>
    </button>`).join('')}</div>
   </section>`;
 },
 act(s,op,n,r){
  if(op==='sky'||op==='hour'){
   s.hour=op==='hour'?n:s.hour===2?s.clear:2;
   if(s.hour!==2)s.clear=s.hour;
  }
  if(op==='move'){
   // Clockwise from the nearest corner, including after free placement.
   const right=s.x>=50,bottom=s.y>=50;
   s.x=bottom?0:100;s.y=right?100:0;
  }
  if(op==='mode'||op==='try'){
   s.full=!!n;
   if(op==='try'){
    queueMicrotask(()=>{
     if(!r.isConnected)return;
     // In a short viewport keep the selected mode and its preview together.
     const body=r.closest('.study-body'),frame=body?.getBoundingClientRect()||{top:0,bottom:innerHeight};
     const panel=$('.sky-modes [aria-pressed=true]',r).getBoundingClientRect();
     const start=r.getBoundingClientRect().top-frame.top-(body?8:0);
     (body||window).scrollBy({top:Math.max(start,panel.bottom-frame.bottom+6),behavior:'instant'});
    });
    return 'mode:'+n;
   }
  }
 },
 hint(s){
  return s.full?ic('Maximize')+'整屏查看风力和湿度，切回小窗保留原位。':ic('Move')+'拖动天气窗调整位置，轻点读数可换角落。';
 },
 reveal(s,r,target){
  if(target!==document.activeElement||!target.matches(':focus-visible'))return;
  const body=r.closest('.study-body'),frame=body?.getBoundingClientRect()||{top:0,bottom:innerHeight};
  const min=frame.top+8,max=frame.bottom-8,room=max-min;
  let {top,bottom}=target.getBoundingClientRect();
  const hint=$('.sky-guide',r);
  const panel=target.closest('.sky-panel');
  if(panel)top=$('.sky-window,.sky-report',r).getBoundingClientRect().top;
  const summary=panel&&bottom-top>room;
  if(summary){
   // Preserve the user's window position when the controls and readout cannot fit together.
   bottom=hint.getBoundingClientRect().bottom;
   top=bottom-room;
  }
  const dy=bottom>max?bottom-max:top<min?top-min:0;
  if(Math.abs(dy)>.5)(body||window).scrollBy({top:dy,behavior:'instant'});
  if(!summary){hint.innerHTML=this.hint(s);return}
  const [time,,icon,temp,weather,rain,wind,humidity]=this.hours[s.hour];
  // Check the text after scrolling. The glass rim can be clipped while the row is still legible.
  const row=$('.sky-conditions span',r);
  let clipped=false;
  if(row){
   const range=document.createRange();
   range.selectNodeContents(row);
   const line=range.getBoundingClientRect();
   clipped=line.top<frame.top-.5||line.bottom>frame.bottom+.5;
  }
  const reading=weather+' '+temp+'°',chance='降雨 '+rain+'%';
  const fields=clipped?[reading,chance,wind,'湿度 '+humidity+'%']:[time,reading];
  if(!row)fields.push(chance);
  hint.innerHTML=ic(icon)+fields.map(text=>'<span>'+text+'</span>').join(' ');
  const overflow=hint.getBoundingClientRect().bottom-max;
  if(overflow>.5)(body||window).scrollBy({top:overflow,behavior:'instant'});
 },
 place(s,r,x,y){
  const node=$('.sky-window',r);
  if(!node)return;
  s.x=caseLimit(x);s.y=caseLimit(y);
  node.style.setProperty('--x',s.x+'%');node.style.setProperty('--y',s.y+'%');
  if(typeof positionMarker==='function'&&node.querySelector('[data-marked]'))positionMarker(r.closest('.study-stage'));
 },
 key(s,e,r){
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const key=e.target.dataset.choice;
  if(key==='move'){
   const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!delta)return;
   const step=e.shiftKey?20:5;
   this.place(s,r,s.x+delta[0]*step,s.y+delta[1]*step);
   this.reveal(s,r,e.target);
  }else if(key?.startsWith('hour:')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   const count=this.hours.length;
   const next=e.key==='Home'?0:e.key==='End'?count-1:(s.hour+(e.key==='ArrowRight'?1:-1)+count)%count;
   $('[data-choice="hour:'+next+'"]',r).click();
  }else return;
  e.preventDefault();e.stopPropagation();return true;
 },
 bind(s,r){
  r.addEventListener('focusin',e=>{
   if(e.target.closest('.sky-window,.sky-panel'))queueMicrotask(()=>this.reveal(s,r,e.target));
  });
  r.addEventListener('click',e=>{
   if(!e.target.closest('[data-sky-compare]'))return;
   $('.sky-versions h3',r).focus({preventScroll:true});
   $('.sky-versions',r).scrollIntoView({block:'start'});
  });
  // A quick touch after a drag may lose its native click. Handle the tap on release instead.
  r.addEventListener('touchstart',e=>{
   if(e.cancelable&&e.target.closest('.sky-window'))e.preventDefault();
  },{passive:false});
  caseDrag(r,'.sky-window',{
   start:(d,e)=>{
    d.started=e.timeStamp;
    const field=d.node.parentElement.getBoundingClientRect();
    d.base=[s.x,s.y];d.w=Math.max(1,field.width-d.box.width);d.h=Math.max(1,field.height-d.box.height);
   },
   move:d=>this.place(s,r,d.base[0]+100*d.dx/d.w,d.base[1]+100*d.dy/d.h),
   end:(d,cancelled,e)=>{
    if(cancelled){this.place(s,r,...d.base);return}
    if(d.moved||e.pointerType!=='touch'||e.timeStamp-d.started>=500)return;
    if(d.target.matches('button')&&d.target.contains(document.elementFromPoint(e.clientX,e.clientY)))d.target.click();
   }
  });
 }
});

// Instance: paper
defineInstance('paper',{
 title:'山谷灯箱定制与双版比照',icon:'Layers',tip:'横拖纸层，轻点屋窗试灯。日暮和星夜各自保留草稿，切换纸签可对照构图、规格和报价。',
 modes:['日暮','星夜'],layers:['远山','山腰','松林'],hues:['暖光','冷光'],prices:[129,189,259],
 frame:()=>({x:[0,0,0],lit:true,size:1,hue:0}),
 start(){
  const drafts=[this.frame(),this.frame()];
  return {i:0,j:0,frame:drafts[0],drafts,layer:[0,0],saved:[]};
 },
 select(s,n){
  if(s.i===n)return;
  s.layer[s.i]=s.j;s.i=n;s.frame=s.drafts[n];s.j=s.layer[n];
 },
 adopt(s,m){
  if(m.n!=null)this.select(s,m.n%2);
  if(m.shift!=null&&s.shift!==m.shift){
   s.shift=m.shift;
   s.frame.x=[-2,2,4].map(d=>Math.round(m.shift/35*d*5)/5);
  }
 },
 scene(f,i,mini=false){
  const props='--lit:'+(f.lit?['#fff69d','#a7f8ff'][f.hue]:'var(--p4)')+';'+f.x.map((v,k)=>'--x'+k+':'+v+'%').join(';');
  return `<span class="cut-land canvas-graphic ${mini?'cut-thumb':'cut-box drag-x'}" data-dark="${i}" style="${props}">${paperValley()}${mini?'':action('lit','',f.lit,'cut-window','屋窗灯光')}</span>`;
 },
 saved(s,n){return s.saved[n]===JSON.stringify(s.drafts[n])},
 status(s,n){return this.saved(s,n)?'已保存':s.saved[n]?'已修改':'草稿'},
 spec(f){return 20+f.size*10+' cm · '+this.hues[f.hue]+(f.lit?'':' · 灯灭')},
 comparison(s,n){
  const f=s.drafts[n];
  return action('mode:'+n,`${this.scene(f,n,true)}<span><b>${this.modes[n]}</b><small>${this.status(s,n)}</small><span>${this.spec(f)}</span></span><strong>¥${this.prices[f.size]}</strong>`,n===s.i,'cut-mode');
 },
 saveLabel(s){return this.saved(s,s.i)?this.modes[s.i]+'已保存':(s.saved[s.i]?'更新':'保存')+this.modes[s.i]},
 render(s){
  const f=s.frame,last=s.saved[s.i]&&JSON.parse(s.saved[s.i]);
  return `<header class="case-row"><h2>山谷灯箱</h2><small>五层剪纸　·　<strong>¥ ${this.prices[f.size]}</strong></small></header>
   <div class="cut-view">${this.scene(f,s.i)}
    <div class="cut-depth">
     <div role="group" aria-label="横移纸层">${choices(this.layers,s.j,'layer')}</div>
     ${slider('pan','横移'+this.layers[s.j],f.x[s.j],-5,5,.2)}
     ${action('reset','居中',null,'','将'+this.layers[s.j]+'居中')}${action('litKey',f.lit?'熄灯':'点灯')}
    </div>
   </div>
   <div class="cut-controls">
    <div class="cut-compare" role="group" aria-label="比照两版灯箱">${this.comparison(s,0)}${this.comparison(s,1)}</div>
    <div class="cut-config">
     <div role="group" aria-label="尺寸">${choices(['20 cm','30 cm','40 cm'],f.size,'size')}</div>
     <div role="group" aria-label="灯色">${choices(this.hues,f.hue,'hue')}</div>
    </div>
    <div class="cut-save" role="status" data-saved="${this.saved(s,s.i)}">
     ${last?action('restore','还原',null,'','还原已保存的'+this.modes[s.i]+'，'+this.spec(last)+'，¥'+this.prices[last.size]):''}
     <button type="button" data-choice="save" aria-disabled="${this.saved(s,s.i)}">${this.saveLabel(s)}</button>
    </div>
   </div>`;
 },
 act(s,op,n){
  if(op==='mode')this.select(s,n);
  if(op==='layer')s.j=n;
  if(op==='size'||op==='hue'){s.frame[op]=n;if(op==='hue')s.frame.lit=true}
  if(op==='lit'||op==='litKey')s.frame.lit=!s.frame.lit;
  if(op==='save'&&!this.saved(s,s.i))s.saved[s.i]=JSON.stringify(s.frame);
  if(op==='reset')s.frame.x[s.j]=0;
  if(op==='restore'&&s.saved[s.i]){s.frame=s.drafts[s.i]=JSON.parse(s.saved[s.i]);return 'mode:'+s.i}
 },
 adjust(s,k,x,r){
  const value=Math.round(x*5)/5;
  s.frame.x[s.j]=value;
  const mode=$('.cut-mode[aria-pressed=true]',r);
  for(const box of [$('.cut-box',r),$('.cut-thumb',mode)])box.style.setProperty('--x'+s.j,value+'%');
  $('small',mode).textContent=this.status(s,s.i);
  const save=$('[data-choice=save]',r);
  save.textContent=this.saveLabel(s);
  save.parentElement.dataset.saved=this.saved(s,s.i);
  save.setAttribute('aria-disabled',this.saved(s,s.i));
  $('[data-adjust=pan]',r).value=value;
 },
 bind(s,r){caseDrag(r,'.cut-box',{
  start:d=>{d.j=s.j;d.i=caseLimit(Math.floor(((d.y-d.box.y)/d.box.height-.26)*5),0,2);d.base=s.frame.x[d.i]},
  move:d=>{
   s.j=d.i;
   $$('.cut-depth [data-choice^="layer:"]',r).forEach((button,i)=>button.setAttribute('aria-pressed',s.j===i));
   this.adjust(s,'pan',caseLimit(d.base+d.dx/d.box.width*100,-5,5),r);
  },
  end:(d,c)=>{if(d.moved){if(c){s.frame.x[d.i]=d.base;s.j=d.j}caseRedraw(r,this,s)}}
 })}
});

// Instance: artdeco
defineInstance('artdeco',{
 title:'剧院选座与金箔请柬',icon:'Ticket',tip:'沿扇形座席选一至两座，生成请柬后可以改座，也可以盖章模拟入场。',
 shows:[['03.28','夜色协奏曲','Nocturne',68],['04.12','弦乐四重奏','Quartet',88],['05.16','春日小夜曲','Serenade',48]],
 times:['14:00','19:30','21:00'],
 start:()=>({show:0,slot:1,seats:[4],issued:false,stamp:false,plans:[]}),
 select(s,index){
  if(index===s.show)return;
  const {seats,slot,issued,stamp}=s;
  s.plans[s.show]={seats,slot,issued,stamp};
  Object.assign(s,{show:index},s.plans[index]||{seats:[4],slot:1,issued:false,stamp:false});
 },
 adopt(s,m){
  this.select(s,m.n);
  const {time,qty,admit}=m.local||{};
  if(time!=null||qty!=null){
   if(time!=null)s.slot=time;
   if(qty!=null)s.seats=[...new Set([...s.seats,4,5])].slice(0,qty);
   s.issued=s.stamp=false;
  }
  if(admit!=null){
   if(admit){if(!s.seats.length)s.seats=[4];s.issued=true}
   s.stamp=admit;
  }
 },
 render(s){
  const label=n=>'ABC'[Math.floor(n/9)]+'–0'+(n%9+1);
  const places=s.seats.map(label).join('　')||'尚未选座';
  const seatPosition=(row,col,offset=0)=>{
   const x=col*(34+row*9);
   const y=162-row*59+col*col*(3.25+row*1.3);
   return `--seat-x:${50+x/6-offset}%;--seat-y:${y/3.35}%`;
  };
  const [date,title,,price]=this.shows[s.show];
  return `<header><small>GRAND　THEATRE　·　${date}</small><h2>${title}</h2>
   <div class="gold-times">${s.issued?this.times[s.slot]+'　正厅':choices(this.times,s.slot,'slot')}</div></header>
   <div class="gold-fan ${s.issued?'as-ticket':''}">
    ${sv('600 335',`<g stroke="#e0b974" opacity=".65">${fills(23,i=>'<path d="M300 309V28" transform="rotate('+(i*5-55)+' 300 309)"/>')}
    ${[85,116,180,242,292].map(radius=>'<circle cx="300" cy="309" r="'+radius+'"/>').join('')}</g>`)}
    ${s.issued?`<div class="gold-invite"><small>凭此入席　/　ADMIT ${s.seats.length}</small><strong>${places}</strong><span>大剧院　·　正厅入口</span>${s.stamp?'<i>已入场</i>':''}</div>`:
     ['A','B','C'].map((row,i)=>{
      return `<span class="gold-row" style="${seatPosition(i,-4,5.5)};--row-y:${70.8-i*22}%">${row}</span>`;
     }).join('')+Array.from({length:27},(_,j)=>{
      return `<button style="${seatPosition(Math.floor(j/9),j%9-4)};--row-x:${11.5+j%9*10.25}%;--row-y:${54-Math.floor(j/9)*22+(j%9-4)**2*1.05}%" data-choice="seat:${j}" aria-label="座位 ${label(j)}" aria-pressed="${s.seats.includes(j)}" ${[7,12,21].includes(j)?'disabled':''}>${j%9+1}</button>`;
     }).join('')+'<b>舞　台</b>'}</div>
   ${s.issued?'':'<div class="gold-key"><span>可选</span><span>已选</span><span>已占</span></div>'}
   <div class="gold-confirm case-wrap"><span aria-live="polite">${s.issued?'金箔请柬':places}${s.seats.length?'　¥'+price*s.seats.length:''}</span>
   ${s.issued?action('edit','改座')+action('stamp',s.stamp?'撤销盖章':'盖章入场',s.stamp):action('issue','生成请柬',null,'','',!s.seats.length)}</div>`;
 },
 act(s,op,n){
  if(op==='slot')s.slot=n;
  if(op==='seat'){if(!s.seats.includes(n)&&s.seats.length===2)s.seats.shift();toggleChoice(s.seats,n)}
  if(op==='issue'){s.issued=true;return 'stamp'}if(op==='edit'){s.issued=s.stamp=false;return 'seat:'+s.seats[0]}
  if(op==='stamp')s.stamp=!s.stamp;
 }
});

// Instance: german
defineInstance('german',{
 title:'FM 机械调谐台',icon:'Radio',tip:'旋转右侧大旋钮，点刻度或用方向键精调。按下存台再选预置键，之后按同一键即可调回。',
 start:()=>({f:987,presets:[903,987,1046],write:false}),
 adopt(s,m){if(m.n!=null)s.f=radioStations[m.n%3][0]},
 render(s){
  return `<div class="fm-unit"><header class="case-row"><h2>FM　101</h2><small>${s.write?'选择存储位置':radioName(s.f)}　·　${(s.f/10).toFixed(1)} MHz</small></header>
   <div class="fm-front canvas-graphic"><div>${caseDrawing(radioFace(s))}</div>
    ${action('tune','',null,'fm-rotor drag-plane','调谐旋钮，当前 '+s.f/10+' MHz')}
    <input type="range" min="880" max="1080" aria-label="频率刻度" data-adjust="f" value="${s.f}"></div>
   <div class="fm-keys">${action('store','存台',s.write)}${s.presets.map((v,i)=>action('slot:'+i,'<small>M'+(i+1)+'</small>'+(v/10).toFixed(1),s.f===v&&!s.write)).join('')}</div>
   </div>`;
 },
 act(s,op,n){if(op==='store')s.write=!s.write;if(op==='slot'){if(s.write)s.presets[n]=s.f;else s.f=s.presets[n];s.write=false}if(op==='tune')s.f=s.f===1080?880:s.f+1},
 adjust(s,k,x,r){
  s.f=caseLimit(Math.round(x),880,1080);
  $('.fm-front>div',r).innerHTML=caseDrawing(radioFace(s));$('input',r).value=s.f;
  $('.fm-rotor',r).setAttribute('aria-label','调谐旋钮，当前 '+s.f/10+' MHz');
  $('header small',r).textContent=(s.write?'选择存储位置':radioName(s.f))+'　·　'+(s.f/10).toFixed(1)+' MHz';
  $$('[data-choice^="slot:"]',r).forEach((el,i)=>el.setAttribute('aria-pressed',s.f===s.presets[i]&&!s.write));
 },
 key(s,e,r){if(e.target.matches('.fm-rotor'))return caseArrows(e,k=>this.adjust(s,'f',s.f+k,r))},
 bind(s,r){caseDrag(r,'.fm-rotor',{start:d=>d.old=s.f,move:d=>{
  const a=Math.atan2(d.u-50,50-d.v)*180/Math.PI;this.adjust(s,'f',980+a/1.4,r);
 },end:(d,c)=>{if(c)this.adjust(s,'f',d.old,r)}})}
});

// Instance: liquid|travel
defineInstance('liquid',{
 title:'海湾渡轮班次查询',icon:'Ship',tip:'轻点、横滑或按左右键翻转船票换向。班次为示例时刻，行程仅在本页保留，不会购票。',
 typeSamples:['.ferry-port','.ferry-caption'],
 ports:['南湾码头','白沙码头'],
 periods:['上午','下午','傍晚'],
 start:()=>({i:0,at:[0,0],saved:null,mode:''}),
 adopt(s,m){s.i=m.n;s.mode=''},
 sailing(i,n){
  const time=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  const minutes=[570,750,1050][Math.floor(n/4)]+n%4*30+i*10;
  return {from:time(minutes),to:time(minutes+25),cutoff:time(minutes-5),gate:(i?'B':'A')+(i===n%2?2:1)};
 },
 coast(){return artwork(1,'ferry-coast',false,'',[34,50])},
 // Encode the inward normal of the glass lip in the red and green channels.
 // The field is computed once, independently of the photograph or ticket size.
 refraction(){
  if(this.field)return this.field;
  const canvas=document.createElement('canvas');
  canvas.width=300;canvas.height=150;
  const ctx=canvas.getContext('2d');
  if(!ctx)return '';
  const map=ctx.createImageData(300,150);
  for(let y=0,k=0;y<150;y++)for(let x=0;x<300;x++){
   const u=x-150,v=y-75;
   let dx=Math.sign(u)*Math.max(0,Math.abs(u)-124),dy=Math.sign(v)*Math.max(0,Math.abs(v)-49);
   let depth=26-Math.hypot(dx,dy);
   const a=x-220,b=y<75?y:y-150,notch=Math.hypot(a,b)-9;
   if(notch<depth){dx=-a;dy=-b;depth=notch}
   const bend=Math.pow(caseLimit(1-depth/13,0,1),2)*24/Math.max(1,Math.hypot(dx,dy));
   map.data[k++]=128-255*dx*bend/120;
   map.data[k++]=128-255*dy*bend/60;
   map.data[k++]=0;map.data[k++]=255;
  }
  ctx.putImageData(map,0,0);
  this.field=canvas.toDataURL();
  return this.field;
 },
 boat(){
  return `<svg class="ferry-boat" viewBox="0 0 140 76" fill="currentColor" aria-hidden="true">
   <path d="M64 3v16H49l-11 14H18v16h63l17-5 17-2-6-9H96L84 19H70v-6l14-4zM54 24h10v7H48zm16 0h11l6 7H70zM26 38h7v6h-7zm12 0h7v6h-7zm12 0h7v6h-7zm12 0h7v6h-7zm12 0h7v6h-7zm12 0h7v5h-7z" fill-rule="evenodd"/>
   <path d="M6 54h76l18-5 36-4-14 15q-4 5-15 5H23q-6 0-10-4zM1 69h59v4H1zm66 0h38v4H67z"/>
  </svg>`;
 },
 route(i,n=0){
  const {from,gate}=this.sailing(i,n),map=this.refraction();
  return `<span class="ferry-route">
   <span class="ferry-pane" aria-hidden="true">
    <span class="ferry-lens"${map?' style="filter:url(#XID-bend)"':''}></span>
    <svg class="ferry-edge" viewBox="0 0 300 150" fill="none">
     <defs>
      <filter id="XID-bend" x="0" y="0" width="100%" height="100%" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB">
       <feImage width="1" height="1" href="${map}" preserveAspectRatio="none" result="bend"/>
       <feDisplacementMap xChannelSelector="R" yChannelSelector="G" in="SourceGraphic" in2="bend" scale=".4"/>
      </filter>
      <linearGradient id="XID-rim" gradientTransform="rotate(57,.5,.5)">
       <stop stop-color="white"/><stop offset=".2" stop-color="white"/><stop offset=".44" stop-color="#c5eaf9" stop-opacity=".36"/>
       <stop offset=".54" stop-color="#072352" stop-opacity=".48"/><stop offset=".72" stop-color="#bfedff"/><stop offset="1" stop-color="white"/>
      </linearGradient>
     </defs>
     <path d="M29 1.5H211a9 9 0 0 0 18 0H271Q298.5 1.5 298.5 29V121Q298.5 148.5 271 148.5H229a9 9 0 0 0-18 0H29Q1.5 148.5 1.5 121V29Q1.5 1.5 29 1.5Z" stroke="url(#XID-rim)" stroke-width="2.4"/>
     <path d="M220 20V130" stroke="#f8feffb8" stroke-width="1.6" stroke-dasharray="3 5" stroke-linecap="round"/>
    </svg>
   </span>
   <span class="ferry-face">
    <span class="ferry-ports"><span class="ferry-port">${this.ports[i]}</span>
     <span class="ferry-switch">${ic('MoveRight')}</span><span class="ferry-port">${this.ports[1-i]}</span></span>
    <span class="ferry-number"><time>${from}</time>${this.boat()}</span>
   </span>
   <span class="ferry-gate"><b>${gate}</b></span>
  </span>`;
 },
 label(i,n=0){
  const {from,gate}=this.sailing(i,n);
  return `${this.ports[i]}到${this.ports[1-i]}，${from} 出发，${gate} 登船口，切换方向`;
 },
 cover(i){return {html:`<span class="ferry-cover">${this.coast()}${this.route(i)}</span>`,label:this.label(i)}},
 schedule(s,i,n){
  const period=Math.floor(n/4),{cutoff}=this.sailing(i,n),saved=s.saved?.i===i&&s.saved.n===n;
  const rows=Array.from({length:4},(_,idx)=>{
   const k=period*4+idx,{from,to,gate}=this.sailing(i,k);
   const next=k?'':'下一班';
   return action('sail:'+k,`<time>${from}</time><time>${to}</time><b>${gate}</b><span>${next}${k===n?ic('Check'):''}</span>`,
    k===n,'ferry-row',`${next}${from} 出发，${to} 到达，${gate} 登船口`);
  }).join('');
  const primary=saved?action('trip',ic('CalendarCheck')+'查看行程',null,'ferry-primary'):
   action('save',s.saved?'更新行程':ic('Plus')+'加入行程',null,'ferry-primary');
  const extra=s.saved&&!saved?action('trip',ic('CalendarCheck')+'我的行程'):`<span class="ferry-caption">${ic('Clock')}航程 25 分钟</span>`;
  return `<div class="ferry-top"><h3>今日班次</h3>${extra}</div>
   <div class="ferry-periods" role="group" aria-label="出发时段">${choices(this.periods,period,'period')}</div>
   <div class="ferry-sailing" role="group" aria-label="${this.periods[period]}班次">
    <div class="ferry-head"><span>出发</span><span>到达</span><span>登船口</span></div>${rows}
   </div>
   <div class="ferry-actions"><span class="ferry-caption" role="status"><time>${cutoff}</time> 停止登船</span>${primary}</div>`;
 },
 trip(s,i,n){
  const {from,to,gate,cutoff}=this.sailing(i,n);
  return `<div class="ferry-top"><h3 role="status">${ic('CircleCheck')}${s.receipt||'我的行程'}</h3>${action('close',ic('X'),null,'','返回班次查询')}</div>
   <div class="ferry-sailing ferry-itinerary">
    <div><time>${cutoff}</time><strong>停止登船</strong></div>
    <div><time>${from}</time><strong>${this.ports[i]}出发</strong><span class="ferry-caption">${gate} 登船口</span></div>
    <div><time>${to}</time><strong>抵达${this.ports[1-i]}</strong><span class="ferry-caption">${ic('Ship')}航程 25 分钟</span></div>
   </div>
   <div class="ferry-actions">${action('remove','移出行程')}${action('schedule','改选班次',null,'ferry-primary')}</div>`;
 },
 render(s){
  const trip=s.mode==='trip',i=trip?s.saved.i:s.i,n=trip?s.saved.n:s.at[i];
  return `<div class="ferry-board">${this.coast()}
   <header><h2>${ic('Waves')}海湾渡轮</h2></header>
   <div class="ferry-dock">
    ${action('reverse',caseDrawing(this.route(i,n))+'<span class="ferry-flip">'+ic('ArrowRightLeft')+'换向</span>',null,'drag-x',this.label(i,n))}
   </div>
   <div class="ferry-panel">${trip?this.trip(s,i,n):this.schedule(s,i,n)}</div>
  </div>`;
 },
 reveal(r){
  const active=document.activeElement;
  if(!r.contains(active))return;
  const body=r.closest('.study-body');
  const frame=body?.getBoundingClientRect()||{top:0,bottom:innerHeight};
  const box=(active.closest('.ferry-top')||active).getBoundingClientRect();
  const top=box.top-frame.top-8,bottom=box.bottom-frame.bottom+8;
  if(top<0||bottom>0)(body||window).scrollBy({top:top<0?top:bottom,behavior:'instant'});
 },
 act(s,op,n,r){
  // Let mountInstance restore focus before checking the bounds of the new control.
  if(['save','trip','schedule','close','remove'].includes(op))queueMicrotask(()=>this.reveal(r));
  if(op==='reverse'){
   s.i=1-(s.mode==='trip'?s.saved.i:s.i);
   if(!softMotion.matches)queueMicrotask(()=>$('.ferry-route',r)?.animate({transform:['rotateY(-68deg)','rotateY(4deg)','none']},{duration:350,easing:'ease-out'}));
   s.mode='';return 'reverse';
  }
  if(op==='period'){
   if(Math.floor(s.at[s.i]/4)!==n)s.at[s.i]=4*n;
   return;
  }
  if(op==='schedule'){
   s.i=s.saved.i;s.at[s.i]=s.saved.n;
   s.mode='';return 'sail:'+s.at[s.i];
  }
  if(op==='sail'){s.at[s.i]=n;return}
  if(op==='close'){s.mode='';return 'trip'}
  if(op==='remove'){s.mode='';s.saved=null;return 'save'}
  if(op==='save'||op==='trip'){
   s.receipt=op==='trip'?'':s.saved?'行程已更新':'已加入行程';
   if(op==='save')s.saved={i:s.i,n:s.at[s.i]};
   s.mode='trip';return 'close';
  }
 },
 pull(r,dx,dy){
  if(softMotion.matches)return;
  const delta=Math.abs(dx)>Math.abs(dy)?caseLimit(dx*.35,-24,24):0;
  $('.ferry-route',r).style.setProperty('--pull',delta+'px');
 },
 release(r,dx,dy,cancel){
  $('.ferry-route',r).style.removeProperty('--pull');
  return !cancel&&Math.abs(dx)>=20&&Math.abs(dx)>Math.abs(dy);
 },
 key(s,e,r){
  if(e.altKey||e.ctrlKey||e.metaKey)return false;
  const k=e.target.dataset.choice;
  if(k==='reverse'&&['ArrowLeft','ArrowRight'].includes(e.key))e.target.click();
  else if(e.key==='Escape'&&s.mode)$('[data-choice="close"]',r).click();
  else if(k?.startsWith('period:')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   const period=(+k.slice(7)+(e.key==='ArrowLeft'?2:1))%3;
   $('[data-choice="period:'+period+'"]',r).click();
  }else if(k?.startsWith('sail:')&&['ArrowUp','ArrowDown'].includes(e.key)){
   const rows=$$('.ferry-row',r);
   rows[caseLimit(rows.indexOf(e.target)+(e.key==='ArrowUp'?-1:1),0,rows.length-1)].focus();
  }else return false;
  e.preventDefault();e.stopPropagation();return true;
 },
 bind(s,r){
  caseDrag(r,'[data-choice="reverse"]',{
   move:d=>this.pull(r,d.dx,d.dy),
   end:(d,c)=>{if(d.moved&&this.release(r,d.dx,d.dy,c))d.node.click()}
  });
 }
});

// Instance: m3
defineInstance('m3',{
 title:'花瓣专注钟',icon:'Timer',tip:'选专注或休息，开始倒计时。暂停后可以调时、继续或结束。点最近记录，按原定时长再做一轮。',
 names:['专注','短休','长休'],
 start:()=>({i:0,durations:[25,5,15],left:1500,until:0,fraction:0,paused:false,done:false,tune:false,log:[]}),
 adopt(s,m){if(m.n!=null&&!s.paused&&!s.until)this.prepare(s,m.n%3)},
 prepare(s,i){
  s.i=i;s.left=s.durations[i]*60;s.fraction=0;s.tune=false;s.done=false;
 },
 clock(t){return [Math.floor(t/60),t%60].map(v=>String(v).padStart(2,'0')).join(':')},
 dial(s){
  const shape=s.i===0?fills(12,k=>`<circle cx="160" cy="57" r="47" transform="rotate(${k*30} 160 160)"/>`)+'<circle cx="160" cy="160" r="108"/>':
   s.i===1?'<rect x="17" y="20" width="286" height="280" rx="79"/>':'<ellipse cx="160" cy="160" rx="158" ry="100"/>';
  const route=['M160 46a114 114 0 1 1 0 228a114 114 0 1 1 0-228',
   'M160 42h64a57 57 0 0 1 57 57v122a57 57 0 0 1-57 57H96a57 57 0 0 1-57-57V99a57 57 0 0 1 57-57Z',
   'M160 80a136 80 0 1 1 0 160a136 80 0 1 1 0-160'][s.i];
  return sv('320 320',`<g fill="var(--petal)">${shape}</g>${s.until||s.paused||s.done?`<g stroke="currentColor" stroke-width="5" stroke-linecap="round">
   <path d="${route}" opacity=".12"/><path class="petal-track" d="${route}" pathLength="100" stroke-dasharray="${this.progress(s)} 100"/></g>`:''}`);
 },
 progress(s){return 100-100*s.left/(s.durations[s.i]*60)},
 render(s){
  const m=s.durations[s.i],active=s.until>0,busy=active||s.paused,latest=s.log[0];
  const status=active?'计时中':s.paused?'已暂停':s.done?(latest.elapsed===m*60?'已完成':'提前结束')+' · 实际用时':'准备开始';
  const label=active?'暂停':s.paused?'继续':s.done?'再做 '+m+' 分钟':'开始';
  const records=s.log.map(({i,elapsed,minutes},j)=>{
   const text=this.names[i]+' '+this.clock(elapsed);
   return action('again:'+j,text+ic('RotateCcw'),null,'',text+'，按原定 '+minutes+' 分钟再做一轮');
  }).join('');
  return `<div class="petal-clock" data-mode="${s.i}"><div class="petal-modes">${this.names.map((v,i)=>action('mode:'+i,(i===s.i?ic('Check'):'')+v,i===s.i,'','',busy)).join('')}</div>
   <div class="petal-face">${this.dial(s)}<h2 role="timer">${this.clock(s.done?latest.elapsed:s.left)}</h2><small role="status">${status}</small></div>
   <div class="petal-actions case-wrap">${action('start',(active?ic('Pause','filled'):ic('Play','filled'))+label)}
    ${active?'':action('tune','调时',s.tune)+(s.paused?action('finish','结束'):'')}</div>
   <div class="petal-extra">${s.tune?`<div class="case-row">${action('less',ic('Minus'),null,'','减一分钟',s.left<=60)}<b>本轮 ${m} 分钟</b>${action('more',ic('Plus'),null,'','加一分钟',m===60)}</div>`:
    !busy&&records?`<output aria-label="最近计时"><span>最近计时</span>${records}</output>`:''}</div></div>`;
 },
 // Keep subsecond progress through pauses. Only the display rounds up.
 sync(s){
  const remaining=Math.max(0,s.until-Date.now());
  s.left=Math.ceil(remaining/1000);s.fraction=s.left*1000-remaining;
  if(!remaining)this.finish(s);
 },
 finish(s){
  const minutes=s.durations[s.i];
  s.log.unshift({i:s.i,minutes,elapsed:minutes*60-s.left});
  s.log.length=Math.min(3,s.log.length);
  s.until=0;s.paused=false;s.tune=false;s.done=true;
 },
 act(s,op,n){
  if(op==='mode')this.prepare(s,n);
  if(op==='again'){
   const {i,minutes}=s.log[n];
   s.durations[i]=minutes;this.prepare(s,i);op='start';
  }
  if(op==='start'){
   if(s.until){
    this.sync(s);s.until=0;s.paused=!s.done;
   }else{
    if(s.done)this.prepare(s,s.i);
    s.tune=false;s.paused=false;s.until=Date.now()+s.left*1000-s.fraction;
   }
   return 'start';
  }
  if(op==='tune'){
   if(s.done)this.prepare(s,s.i);
   s.tune=!s.tune;
  }
  if(op==='less'||op==='more'){
   const change=op==='less'?-1:1;
   s.durations[s.i]+=change;s.left+=60*change;
   if(s.left<=60&&op==='less')return 'more';
   if(s.durations[s.i]===60&&op==='more')return 'less';
  }
  if(op==='finish'){this.finish(s);return 'start'}
 },
 bind(s,r){
  const timer=setInterval(()=>{
   if(!s.until)return;
   const before=s.left;
   this.sync(s);
   if(s.done){caseRedraw(r,this,s,r.contains(document.activeElement)?'start':'');return}
   if(s.left===before)return;
   $('h2',r).textContent=this.clock(s.left);
   $('.petal-track',r).setAttribute('stroke-dasharray',this.progress(s)+' 100');
  },200);
  return ()=>{
   clearInterval(timer);
   if(s.until){this.sync(s);s.until=0;s.paused=!s.done}
  };
 }
});

// Instance: noir-neon
const alleyFocal=[24,35,50,85];
const alleyFraming=['全景','中景','近景','特写'];
function nightFrame({i,rain,lens},id,cover=false){
 const magenta=i&1?'#503147':'#ff3ca9',cyan=i&2?'#24404e':'#24f6e9';
 const [scale,x,y]=[[1,0,0],[1.54,-210,-114],[2.34,-435,-299],[3.9,-990,-571]][lens];
 const left=i&1?'#181028':'#b31e80',right=i&2?'#132331':'#04899c';
 const strips=side=>fills(28,j=>{
  const w=6+(j%8)*4+(j/28)**3*30;
  const u=side<0?205-j*4.72:428+j*4.1;
  return `M${u+Math.sin(j*17.85)*34-w/2} ${265+j*4.82}h${w}`;
 });
 const line=(color,body)=>`<g color="${color}" stroke="currentColor" stroke-linejoin="round"><path d="${body}" stroke-width="11" opacity=".65" filter="url(#XIDglow)"/><path d="${body}" stroke-width="4"/></g>`;
 const buildings=fills(12,j=>{
  const side=j%2?1:-1,k=1+Math.floor(j/2);
  const edge=333+side*34*1.44**k,top=165-20*k-(17*j)%53;
  return `<g transform="translate(${edge} ${top}) scale(${side} 1)">
   <path d="M0 0l92-52V${257+4*k-top}L0 ${250+2*k-top}Z" fill="${k<3?'#150e29':'#090817'}"/>
   <path d="M6 0V${251+2*k-top}M19-8V${251+2*k-top}" stroke="${side<0?magenta:cyan}" opacity=".14" stroke-width="2"/>
   ${fills(4,row=>`<path d="M12 ${row*19+8}l41 -14" stroke="${side<0?magenta:cyan}" stroke-dasharray="7 4" stroke-width="8" opacity="${.08+((row+j*3)%4)*.055}"/>`)}
  </g>`;
 });
 const portrait=`<g transform="translate(335 0)">
  <path d="M-19 280l7 36-3 6H-3l-1-15 2-28H3l2 17 8 19 13-2-6-5-4-14 3-14" fill="#070715"/>
  <path d="M-16 294l4 20m-2 8h7" stroke="${magenta}" stroke-width="1.8"/>
  <path d="M16 293l4 15 5 4" stroke="${cyan}" stroke-width="1.6"/>
  <path d="M-11 209v12l-11 6-9 33 3 9 5-1-2 21 49-1-3-30 9-9-4-19-15-9v-12" fill="#100b1e"/>
  <path d="M-11 221l-11 6-9 33 3 9 6-2 2-12-5 34 17-2-8-9 3-27-4-20 7-6" fill="${left}"/>
  <path d="M12 222l13 8 4 18-8 10 3 30-7-2-4-23 5-11-2-21" fill="${right}"/>
  <path d="M-10 221l-12 6-9 33 3 8M-20 255l-5 34h10" stroke="${magenta}" stroke-width="2"/>
  <path d="M9 220l16 10 4 17-8 11M20 267l4 21" stroke="${cyan}" stroke-width="2"/>
  <path d="M-9 199l-3 6 1 9 3 7 5 2 11-2 4-9-2-11M-14 220l3 7 10 4 13-6 2-8-9 4-9-1Z" fill="#070617"/>
  <path d="M-11 205l-1 4 2 6m-4 4 1 5 4 2" stroke="${magenta}" stroke-width="1.3"/>
  <path d="M12 208l-1 6-2 2m5 2-2 6-5 2M19 198v32" stroke="${cyan}" stroke-width="1.4"/>
  <path d="M-11 227l7 9 11-9-10 5" fill="#48304b"/>
  <path d="M0 152v12" stroke="#100919" stroke-width="3"/>
  <path d="M-71 207Q-54 161 0 159Q58 162 72 207Q55 200 40 206Q22 199 0 205Q-17 199-39 206Q-55 199-71 207Z" fill="url(#XIDcanopy)"/>
  <path d="M-71 207Q-54 161 0 159Q58 162 72 207M-39 205Q-30 170 0 159Q25 168 40 205" stroke="url(#XIDrim)" stroke-width="2"/>
  <path d="M-66 200Q-46 197-39 205Q-24 199 0 204Q17 199 38 205Q50 200 71 206" stroke="url(#XIDrim)" stroke-width="1.6"/>
  <path d="M-41 191Q-31 171-9 164M-50 190l2-4M48 190l-3-6M45 194l-1-2M51 193l-1-2" stroke="#fff" stroke-width="1" opacity=".49"/>
 </g>`;
 const street=`<defs>
  <linearGradient id="XIDsky" x2="0" y2="1"><stop stop-color="#080617"/><stop offset=".6" stop-color="#32163e"/><stop offset="1" stop-color="#8ebcce"/></linearGradient>
  <linearGradient id="XIDrim"><stop stop-color="${magenta}"/><stop offset="1" stop-color="${cyan}"/></linearGradient>
  <linearGradient id="XIDcanopy"><stop stop-color="${magenta}"/><stop offset=".42" stop-color="#361238"/><stop offset=".58" stop-color="#190b26"/><stop offset="1" stop-color="${cyan}"/></linearGradient>
  <linearGradient id="XIDreflection"><stop stop-color="#090917"/><stop offset=".25" stop-color="${left}"/><stop offset=".44" stop-color="#20102d"/><stop offset=".54" stop-color="#635780"/><stop offset=".66" stop-color="#091225"/><stop offset=".8" stop-color="${right}"/><stop offset="1" stop-color="#060619"/></linearGradient>
  <radialGradient id="XIDfog"><stop stop-color="#adcae7" stop-opacity=".82"/><stop offset="1" stop-color="#af45d4" stop-opacity="0"/></radialGradient>
  <filter id="XIDglow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
 </defs>
 <rect width="640" height="400" fill="#090619"/>
 <g transform="translate(${x} ${y}) scale(${scale})" class="alley-angle">
  <rect width="640" height="259" fill="url(#XIDsky)"/>
  ${buildings}<ellipse cx="337" cy="226" rx="145" ry="115" fill="url(#XIDfog)" opacity=".76"/>
  <path d="M23-12Q330 169 546 12M64 0Q266 195 537 17M162 33Q450 176 681-18" stroke="#060713" stroke-width="2"/>
  <path d="M-4 187L106 206V324H0M449 201L640 154V311H449Z" fill="#050716"/>
  <path d="M445 197L640 156V272L445 257M0 159L163 202V268L0 281Z" fill="url(#XIDreflection)" opacity=".5"/>
  ${fills(6,j=>`<path d="M${450+j*34} ${200-j*7}V302M${j*32} ${154+j*8}V302" stroke="#080a16" stroke-width="9"/>`)}
  ${line(cyan,'M410 131L629 41L634 134L410 183ZM481 203L642 174M624 182V302')}
  ${line(magenta,'M0 152L98 180M0 159L98 185M216 151L250 164V246L216 251')}
  <g transform="translate(108 19) skewY(10)" color="${magenta}">
   <rect x="-7" y="-7" width="95" height="191" fill="#14101f"/>
   ${line(magenta,'M0 0H80V177H0Z')}
   <text x="40" y="78" font-family="serif" font-size="64" font-weight="bold" text-anchor="middle" fill="currentColor">夜<tspan x="40" y="153">雨</tspan></text>
  </g>
  <text transform="translate(428 160) skewY(-17)" fill="${cyan}" font-size="41" font-weight="bold" font-family="Arial" letter-spacing="6">OPEN</text>
  <path d="M0 302L313 247H367L640 293V400H0Z" fill="url(#XIDreflection)"/>
  <path d="M0 302L313 247H367L640 293V400H0Z" fill="#070616" opacity="${.69-rain*.0048}"/>
  <path d="M0 307L285 257M640 300L400 257" stroke="url(#XIDrim)" stroke-width="2"/>
  <g opacity="${.25+rain*.0065}" stroke-width="2.3">
   <path d="${strips(-1)}" stroke="${magenta}"/><path d="${strips(1)}" stroke="${cyan}"/>
   ${fills(37,j=>`<path d="M${270+(j*127)%118} ${257+j*3.86}h${6+(j%6)*6}" stroke="#ded3fb" opacity=".52"/>`)}
  </g>
  <path d="M317 321H344L372 400H300L316 366L306 365Z" fill="#080616" opacity=".78"/>
  <path d="M306 355h14m-17 28h10m48 7h30m-46-52h10" stroke="url(#XIDrim)" stroke-width="2" opacity=".54"/>
  ${portrait}
 </g>
 <path d="${fills(Math.round(rain*1.65),j=>`M${j*113%655} ${j*51%394}l-4 ${7+j%13}`)}" stroke="#d4dbf7" stroke-width="1.3" opacity=".38"/>
 ${cover?`<path d="M26 59V26H59M26 342V374H59" stroke="${magenta}" stroke-width="4"/>
 <path d="M581 26H614V59M581 374H614V342" stroke="${cyan}" stroke-width="4"/>
 <rect x="261" y="338" width="118" height="44" rx="6" fill="#0b091ce0"/><text x="320" y="370" fill="#fff7fc" font-family="Consolas,monospace" text-anchor="middle" font-size="28" font-weight="bold">${alleyFocal[lens]} mm</text>`:''}`;
 const picture=sv('640 400',street,'alley-film').replaceAll('XID',id);
 return id.startsWith('take')?picture.replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" '):picture;
}
defineInstance('noir-neon',{
 title:'夜雨分镜剪辑',icon:'Film',tip:'选焦距、调灯光和雨量，设定镜头时长。把取景加入时间线，播放后可点选片段替换或删除。',
 start(){
  const first={i:0,rain:42,lens:0,seconds:3},last={i:1,rain:80,lens:3,seconds:2};
  return {...first,slot:0,bank:[{...first},{...last}],reel:[first,{i:2,rain:65,lens:1,seconds:2},last],at:0,t:0,playing:false};
 },
 cover(lens){
  return {label:`切换取景，当前 ${alleyFocal[lens]} 毫米${alleyFraming[lens]}`,
   html:nightFrame({lens,i:0,rain:42},'XID',true)};
 },
 adopt(s,m){if(m.n!=null){s.lens=m.n;s.saved=false}},
 frame({i,rain,lens,seconds}){return {i,rain,lens,seconds}},
 load(s,at,t=0){Object.assign(s,s.reel[at],{at,t,saved:false})},
 clock(s){
  const stamp=n=>'0:'+String(Math.floor(n)).padStart(2,'0');
  const time=s.reel.reduce((sum,v,j)=>sum+(j<s.at?v.seconds:0),s.t);
  return stamp(time)+' / '+stamp(s.reel.reduce((sum,v)=>sum+v.seconds,0));
 },
 render(s){
  const empty=!s.reel.length,full=s.reel.length>=5;
  const clips=s.reel.map((v,j)=>action('view:'+j,`${nightFrame(v,'take'+j)}
    <span>${alleyFocal[v.lens]} mm</span><b>${v.seconds}s</b>${s.at===j?`<i style="--played:${s.t/v.seconds}"></i>`:''}`,s.at===j,'','镜头 '+(j+1)+'，'+alleyFraming[v.lens]+'，'+v.seconds+' 秒')).join('');
  return `<div class="alley-window"><div class="alley-picture">${nightFrame(s,'viewfinder')}</div>
     <small>${alleyFocal[s.lens]} mm　${alleyFraming[s.lens]}</small></div>
    <section class="alley-console">
     <header><h2>夜雨巷</h2><div>${choices(['A','B'],s.slot,'slot')+action('save',s.saved?'已存':'存预设',null,'','保存到预设 '+(s.slot?'B':'A'))}</div></header>
     <div class="alley-lens" role="group" aria-label="焦距">${choices(alleyFocal.map(f=>f+' mm'),s.lens,'lens')}</div>
     <div class="alley-lights">${action('pink','招牌',!(s.i&1),'alley-pink','夜雨招牌')+action('blue','侧灯',!(s.i&2),'alley-blue','OPEN 侧灯')}</div>
     <label>雨量${slider('rain','雨量',s.rain)}<output>${s.rain}%</output></label>
     <label>时长${slider('seconds','镜头时长，秒',s.seconds,1,6)}<output>${s.seconds} 秒</output></label>
     <div class="alley-edit">${action('update','替换',null,'','替换当前镜头',empty)+action('cut',full?'已满 5 格':ic('Plus')+' 加镜头',null,'','',full)}</div>
    </section>
    <div class="night-reel">
     <header>${action('play',ic(s.playing?'Pause':'Play','filled'),null,'night-play',s.playing?'暂停分镜':'播放分镜',empty)}
      <time>${this.clock(s)}</time><span class="night-added" role="status">${s.added?'+'+s.added+' 秒':''}</span>
      ${action('remove',ic('Trash2')+' 删除',null,'','删除当前镜头',empty)}</header>
     <div class="night-clips">${clips||'<span>时间线为空，先加入一个镜头</span>'}</div>
    </div>`;
 },
 act(s,op,n,r){
  s.added=0;
  if(op==='play'){
   if(s.playing){r.reelClock(false);return}
   if(s.t>=s.reel[s.at].seconds)this.load(s,0);
   else this.load(s,s.at,s.t);
   r.reelClock(true);return;
  }
  r.reelClock(false);
  s.saved=false;
  if(op==='cut'&&s.reel.length<5){
   s.at=s.reel.length;s.t=0;s.reel.push(this.frame(s));s.added=s.seconds;
   queueMicrotask(()=>{
    if(!r.isConnected)return;
    const reel=$('.night-reel',r);
    reel.scrollIntoView({block:'nearest',behavior:'instant'});
    const stage=r.closest('.study-body')?.getBoundingClientRect()||{top:0,bottom:innerHeight};
    const focus=document.activeElement;
    if(focus?.dataset.choice==='cut'){
     const rect=focus.getBoundingClientRect();
     if(rect.bottom>stage.bottom||rect.top<stage.top)$('.night-clips [aria-pressed=true]',r).focus({preventScroll:true});
    }
   });
   if(s.reel.length===5)return 'view:'+s.at;
  }
  if(op==='view')this.load(s,n);
  if(op==='update'){s.reel[s.at]=this.frame(s);s.t=0}
  if(op==='remove'){
   s.reel.splice(s.at,1);
   if(s.reel.length)this.load(s,Math.min(s.at,s.reel.length-1));
   else{s.at=0;s.t=0;return 'cut'}
  }
  if(op==='lens')s.lens=n;
  if(op==='pink'||op==='blue')s.i^=op==='pink'?1:2;
  if(op==='slot'){s.slot=n;Object.assign(s,s.bank[n])}
  if(op==='save'){s.saved=true;s.bank[s.slot]=this.frame(s)}
 },
 adjust(s,k,v,r){
  r.reelClock(false);s[k]=v;s.saved=false;s.added=0;
  $('.night-added',r).textContent='';
  if(k==='rain')$('.alley-picture',r).innerHTML=nightFrame(s,'viewfinder');
  $('input[data-adjust='+k+']',r).nextElementSibling.textContent=v+(k==='rain'?'%':' 秒');
  $('[data-choice=save]',r).textContent='存预设';
 },
 bind(s,r){
  let timer,prev;
  const render=()=>{
   const focused=r.contains(document.activeElement)?document.activeElement.dataset:null;
   caseRedraw(r,this,s,focused?.choice);
   if(focused?.adjust)$('[data-adjust='+focused.adjust+']',r)?.focus({preventScroll:true});
  };
  const run=now=>{
   s.t+=Math.max(0,now-prev)/1000;prev=now;
   if(s.t>=s.reel[s.at].seconds){
    if(s.at+1===s.reel.length){s.playing=false;s.t=s.reel[s.at].seconds;render();return}
    this.load(s,s.at+1,Math.min(s.t-s.reel[s.at].seconds,s.reel[s.at+1].seconds));
    render();
   }else{
    $('.night-clips i',r).style.setProperty('--played',s.t/s.reel[s.at].seconds);
    const clock=$('.night-reel time',r),text=this.clock(s);
    if(clock.textContent!==text)clock.textContent=text;
   }
   timer=requestAnimationFrame(run);
  };
  r.reelClock=on=>{
   if(s.playing===on)return;
   s.playing=on;
   if(on){prev=performance.now();timer=requestAnimationFrame(run)}
   else{
    cancelAnimationFrame(timer);
    const play=$('.night-play',r);
    play.innerHTML=ic('Play','filled');play.setAttribute('aria-label','播放分镜');
   }
  };
  const pause=()=>{if(document.hidden)r.reelClock(false)};
  document.addEventListener('visibilitychange',pause);
  return ()=>{cancelAnimationFrame(timer);s.playing=false;document.removeEventListener('visibilitychange',pause)};
 }
});

// Instance: acid
// Each stage name is drawn on the same four-letter grid so changing sets never moves the schedule.
const liveActs=[
 ['空弦','ECHO','16:30','17:20','A'],['雾岛','MIST','18:00','18:50','B'],
 ['无界列车','RAIL','19:20','20:10','A'],['夜行生物','LUNA','21:00','22:00','B']
];
const liveGlyphs={
 E:'M0 0H100V34H41V72H91L83 105H41V146H100L92 180H0Z',
 C:'M100 66H61V39Q61 29 50 29T39 39V141Q39 151 50 151T61 141V106H100V139Q100 181 50 181T0 139V42Q0 -1 50 -1T100 42Z',
 H:'M0 0H40V70H60V0H100V180H60V105H40V180H0Z',
 O:'M0 40Q0 -1 50 -1T100 40V140Q100 181 50 181T0 140ZM40 39V141Q40 150 50 150T60 141V39Q60 30 50 30T40 39Z',
 M:'M0 180V0H41L50 81L59 0H100V180H69L71 78L58 180H42L29 78L31 180Z',
 I:'M0 0H100L91 33H72V147H100L91 180H0L9 147H28V33H0Z',
 S:'M0 114H40V141Q40 151 50 151T60 141V129C60 110 0 90 0 55V38Q0 -1 50 -1T100 38V61H60V39Q60 29 50 29T40 39V45C40 62 100 86 100 118V141Q100 181 50 181T0 141Z',
 T:'M0 0H100V35H71V180H29V35H0Z',
 R:'M0 180V0H55Q100 0 100 35V63Q100 82 81 90Q100 97 100 117V180H60V118Q60 105 46 105H40V180ZM40 33V74H48Q60 74 60 63V44Q60 33 48 33Z',
 A:'M0 180L19 0H81L100 180H61L59 145H41L39 180ZM43 116H57L50 32Z',
 L:'M0 0H42V146H100L91 180H0Z',
 U:'M0 0H40V140Q40 151 50 151T60 140V0H100V140Q100 181 50 181T0 140Z',
 N:'M0 0H40L68 97L66 0H100V180H61L32 83L34 180H0Z'
};
defineInstance('acid',{
 title:'现场演出排期',icon:'Music',tip:'点艺人名切换演出，按时间和舞台安排行程。点已加入的场次可以回看或移出。',
 start:()=>({x:64,y:36,beat:0,shots:[]}),
 adopt(s,m){if(m.n!=null)s.beat=m.n%liveActs.length},
 word(beat){
  const paths=[...liveActs[beat][1]].map((letter,i)=>`<path transform="translate(${i*106} 0)" d="${liveGlyphs[letter]}"/>`).join('');
  return sv('600 274',`<g transform="translate(72 14) skewX(-13) scale(1.22 1.31)" fill-rule="evenodd">
   <g fill="#c682f9" class="ex-imprint" transform="translate(${beat%2?-7:7} 7)">${paths}</g>
   <g fill="#c5ff19">${paths}</g></g>`,'live-word');
 },
 flower({x,y,beat}){
  const letter=liveActs[beat][4],n=letter==='A'?12:8;
  const petals=fills(n,j=>`<ellipse transform="rotate(${360*j/n})" cx="0" cy="-25" rx="${letter==='A'?9:13}" ry="21"/>`);
  return sv('110 110',`<g transform="translate(55 55)"><g transform="rotate(${y/3})">
   <g fill="#c5ff19" transform="translate(${(x-50)*.18} 4)">${petals}</g>
   <g fill="#c682f9">${petals}</g><circle r="27" fill="#c682f9"/></g>
   <text text-anchor="middle" x="0" y="15" font-family="Arial Black,Arial" font-size="43" font-weight="1000" fill="#151613">${letter}</text></g>`);
 },
 cover(beat){
  const [name,alias,time,,stage]=liveActs[beat];
  return {label:`下一场演出，当前 ${time} ${name} ${alias}，舞台 ${stage}`,
   html:`<span class="live-bill">${this.word(beat)}<span>${this.flower({...this.start(),beat})}${name}<time>${time}</time></span></span>`};
 },
 render(s){
  const [name,alias,time,end,stage]=liveActs[s.beat];
  const booked=beat=>s.shots.some(v=>v.beat===beat);
  const rows=liveActs.map(([artist,,at,,zone],j)=>{
   const saved=booked(j);
   return action('set:'+j,`<time>${at}</time><b>${artist}</b><span>${zone} 台</span><i>${saved?ic('Check'):''}</i>`,s.beat===j,'',at+' '+artist+'，'+zone+' 舞台'+(saved?'，已加入行程':''));
  }).join('');
  const stops=s.shots.map(({beat},i)=>action('cue:'+i,liveActs[beat][2]+' '+liveActs[beat][0],beat===s.beat)).join('');
  return `<section class="rave-poster">
    <div class="rave-head">${action('target',this.flower(s),null,'rave-flower drag-plane',stage+' 舞台，查看同台下一场')}<h2>${name}</h2><time>${time} – ${end}</time></div>
    ${action('beat',this.word(s.beat),null,'rave-name',alias+'，切换到下一场演出')}
   </section>
   <section class="rave-controls">
    <div class="rave-top"><h3>演出时间表</h3><small>08 / 17</small></div>
    <div class="rave-rows">${rows}</div>
    ${action('record',booked(s.beat)?'移出行程':ic('Plus')+' 加入行程',null,'rave-record',booked(s.beat)?'将'+name+'移出行程':'将'+name+'加入行程')}
   </section>
   <div class="rave-stops"><b>我的行程 <output>${s.shots.length}</output></b><div>${stops||'<span>还未选择演出</span>'}</div></div>`;
 },
 act(s,op,n){
  if(op==='beat')s.beat=(s.beat+1)%liveActs.length;
  if(op==='target'){
   s.x=100-s.x;s.y=100-s.y;
   for(let j=1;j<liveActs.length;j++){
    const next=(s.beat+j)%liveActs.length;
    if(liveActs[next][4]===liveActs[s.beat][4]){s.beat=next;break}
   }
  }
  if(op==='set')s.beat=n;
  if(op==='record'){
   const j=s.shots.findIndex(v=>v.beat===s.beat);
   if(j>=0)s.shots.splice(j,1);else s.shots.push({x:s.x,y:s.y,beat:s.beat});
   s.shots.sort((a,b)=>a.beat-b.beat);
  }
  if(op==='cue')Object.assign(s,s.shots[n]);
 },
 set(s,r,x,y){
  s.x=Math.round(caseLimit(x,8,92));s.y=Math.round(caseLimit(y,8,92));
  $('.rave-flower',r).innerHTML=this.flower(s);
 },
 key(s,e,r){if(e.target.dataset.choice==='target')return caseArrows(e,d=>{const horiz=/Right|Left/.test(e.key);this.set(s,r,s.x+(horiz?d*4:0),s.y-(horiz?0:d*4))})},
 bind(s,r){caseDrag(r,'.rave-flower',{start:d=>d.old=[s.x,s.y],move:d=>this.set(s,r,d.u,d.v),end:(d,c)=>{if(c)this.set(s,r,...d.old)}})}
});

// Instance: nouveau
// The same ironwork, panes and plant portraits appear on the map and the cover.
function floraPaint(){
 const colors={
  water:'98e0cd 60c6b4 2d9386 28746b',sky:'fef2bc a8ebd5 59bcab 326d64',
  orchid:'fff0c5 f2bfa3 d3818f 86415b',sand:'fff1ac f6c66d e7984e b7523e',
  gold:'ffeba3 e7b560 ac6e34',patina:'7da87b 418465 134f48',lawn:'f3edc5 e3e5b7 c2d598',
  petal:'fff2b6 ffcc95 f8746a c44557',iris:'fff6ce f8d8c2 ea8e94 b45176',
  pad:'c9d783 85b664 398263',reed:'91c76f 438866 205748'
 };
 return `<defs>${Object.entries(colors).map(([name,c])=>{
   const stops=c.split(' ').map((v,k,all)=>`<stop offset="${k/(all.length-1)}" stop-color="#${v}"/>`).join('');
   return `<linearGradient id="XID-${name}" x2=".16" y2="1">${stops}</linearGradient>`;
  }).join('')}
  <pattern id="XID-glint" patternUnits="userSpaceOnUse" width="81" height="80" patternTransform="rotate(32)">
   <path fill="#fffae1" opacity=".29" d="M6 0H17V80H6ZM22 0H25V80H22Z"/>
  </pattern>
  <pattern id="XID-hatch" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(27)">
   <path stroke="#385b43" stroke-width=".85" opacity=".19" d="M1 0V5"/>
  </pattern>
  <pattern id="XID-ripple" patternUnits="userSpaceOnUse" width="92" height="41">
   <path fill="none" stroke="#f4f4c9" stroke-width="2" opacity=".74" d="M4 4H48M52 17H84M19 27H35M9 33H53"/>
  </pattern>
  <radialGradient id="XID-light"><stop stop-color="#ffea86"/><stop offset="1" stop-color="#ffec97" stop-opacity="0"/></radialGradient>
 </defs>`;
}
function floraPair(fragment,width=0){
 return fragment+`<g transform="translate(${width}) scale(-1 1)">${fragment}</g>`;
}
// Distinct silhouettes matter at both thumbnail and specimen scale.
function floraBloom(i){
 if(i===0){
  const outside=`<path fill="url(#XID-petal)" d="M0 1C-22 1-44-10-71-33C-31-34-17-29 0 1Z"/>
   <path fill="#f38171" d="M-1-2Q-46-6-51-55Q-11-37-1-2Z"/>
   <path fill="url(#XID-petal)" d="M1-7Q-38-21-27-70Q8-41 1-7Z"/>`;
  const inside=`<path fill="url(#XID-petal)" d="M1-3Q-34-10-33-45Q-11-33 1-3Z"/>
   <path d="M-9-10Q-43-15-55-27M-6-10Q-21-20-29-37M-13-37L-24-61" fill="none" stroke="#bc5352" stroke-width="1.3"/>
   <path fill="url(#XID-petal)" d="M0 3Q-39 9-62-15Q-30-19 0 3Z"/>`;
  return `<g stroke="#783638" stroke-width="2.2" stroke-linejoin="round">
   ${floraPair(outside)}<path fill="url(#XID-petal)" d="M0-1C-24-35-12-56 0-83C12-56 24-35 0-1Z"/>
   <path d="M0-12V-60" stroke-width="1.3"/>${floraPair(inside)}
   ${fills(7,n=>`<path transform="rotate(${(n-3)*17})" stroke="#9f562b" fill="#ffda54" stroke-width="1.5" d="M0 0Q-9-22 0-27Q9-22 0 0Z"/>`)}
   ${floraPair('<path fill="#f6ad83" d="M2 4Q-20 10-36-16Q-15-17 2 4Z"/>')}
   <path fill="url(#XID-petal)" d="M0 10Q-20 4 0-21Q20 4 0 10Z"/>
  </g>`;
 }
 if(i===1){
  const petal=`<path fill="url(#XID-iris)" d="M-2 1C-29-6-74-51-54-65C-41-76-26-73-16-68C0-59 3-40-2 1Z"/>
   <path fill="#efac94" d="M0-2Q-3 19-33 29C-54 36-66 18-50 8Q-30-6 0-2Z"/>
   <path fill="url(#XID-iris)" d="M0-1C-14 16-45 20-60 5C-85-19-63-59-35-52Q-5-49 0-1Z"/>
   <path stroke="#ba5b76" stroke-width="1.5" fill="none" d="M-4-4Q-22-24-54-30M-5-4Q-17-28-45-43M-5-5Q-33-8-57-17M-18-49L-34-65"/>
   <path fill="#b43e65" stroke-width="1.2" d="M-2-2C-18-15-28 1-19 12Q-7 23-2-2Z"/>`;
  return `<g stroke="#6e354a" stroke-width="2.3">
   ${floraPair(petal)}
   <path fill="url(#XID-iris)" d="M0-5Q-38-51-4-64C13-69 34-43 0-5Z"/>
   <path fill="#cf4e6b" d="M0 1C-6 15-21 9-16 28Q-12 41 0 34Q15 41 17 24Q20 12 0 1Z"/>
   <path fill="#ffd05e" d="M-11-4Q0-21 11-4Q3 3 6 19Q0 13-6 19Q-2 4-11-4Z"/>
   ${floraPair(fills(4,n=>`<circle cx="${17+n*5}" cy="${-7-n*n*.9}" r="1.7" fill="#aa385c" stroke="none"/>`))}
  </g>`;
 }
 return `<g stroke="#8e4326" stroke-width="2">
  ${fills(11,j=>`<path transform="rotate(${(j-5)*15}) scale(${j%2?.88:1})" fill="url(#XID-sand)" d="M0 4C-17-4-22-54-8-56Q-5-67 5-61Q17-62 14-40Q11-13 0 4Z"/>`)}
  <path fill="#de6f33" d="M-38-11Q2 26 38-11Q26 21 0 23Q-28 20-38-11Z"/>
  ${fills(9,j=>`<g transform="rotate(${(j-4)*15})"><path stroke="#9c4120" fill="none" d="M0 0V-25"/><circle fill="#ffe57b" cy="-26" r="4.3"/></g>`)}
 </g>`;
}
function floraPads(){
 const pad=`<path fill="url(#XID-pad)" d="M8-7C30-16 80-22 94 4S19 36 7 11L40 1Z"/>
  <path fill="none" stroke="#f0e49c" stroke-width="1.4" d="M90 2L43 1L70-10M38 18L43 1L81 13M54 17L43 1"/>`;
 return `<g stroke="#205647" stroke-width="2.6" stroke-linejoin="round">
  ${floraPair(pad)}
  <path fill="url(#XID-reed)" d="M-76 12C-32 2-17 19 9 12L-2 20L24 13Q49 32 1 34Q-74 33-76 12Z"/>
  <path fill="none" stroke="#decb72" d="M-64 16Q-39 22-23 19M-22 25H3"/>
 </g>`;
}
function floraCactus(){
 return `<g stroke="#29563f" stroke-width="2.4">
  ${[[-53,-13,-34,20,36],[-73,-67,-26,17,28],[-3,-30,-5,28,58],[39,-6,42,29,49],[65,-69,12,21,35]].map(([x,y,r,w,h])=>`<g transform="translate(${x} ${y}) rotate(${r})">
    <ellipse rx="${w}" ry="${h}" fill="url(#XID-pad)"/>
    <path d="M0 ${-h*.86}Q${-1.36*w} 0 0 ${h*.94}" stroke="#e5eb99" fill="none"/>
    ${fills(8,n=>`<path d="M0 1l-3-3m3 3 3-4M0 1V5" transform="translate(${(n%3-1)*w*.45} ${(Math.floor(n/3)-1)*h*.44})" stroke-width="1.6" stroke-linecap="round"/>`)}
   </g>`).join('')}
 </g>`;
}
function floraBotanical(i){
 const orchid=`<g fill="url(#XID-reed)" stroke="#194f40" stroke-width="3">
  <path d="M-19 39Q-26-19-98-6Q-55 4-60 18Q-34 20-19 39ZM-19 39Q-65-4-106 33Q-74 16-19 39ZM-12 43Q15-17 105 13Q65 6 43 27Q24 40-12 43Z"/>
  <path d="M-21 42C-99-11-40-143 69-73" stroke="#28644b" fill="none" stroke-width="5"/>
  <path d="M-19 43Q-3-42 94-37Q44 5-19 43Z"/>
  <path stroke="#9eac5f" fill="none" d="M-18 43Q10-8 75-30M-17 39Q-56 7-82 27"/>
  <path fill="#e7818a" d="M67-73Q94-78 89-57Q67-51 67-73Z"/>
 </g>`;
 const bloom=floraBloom(i);
 if(i===1)return `${orchid}<g transform="translate(-56 -53) rotate(-28) scale(.62)">${bloom}</g><g transform="translate(16 -51) rotate(7) scale(.96)">${bloom}</g>`;
 if(i===2)return `${floraCactus()}<g transform="translate(-76 -88) rotate(-18) scale(.37)">${bloom}</g><g transform="translate(-5 -92) rotate(4) scale(.69)">${bloom}</g><g transform="translate(71 -103) rotate(14) scale(.44)">${bloom}</g>`;
 return `<g stroke="#225e43" stroke-width="3" fill="url(#XID-pad)">
  <path d="M-10 12Q-68 2-89-88Q-26-60-10 12ZM-3 23C-40-12 37-86 101-56Q51-50-3 23Z"/>
  <path d="M-11 17Q-90-6-104-62M8 22Q42-17 80-46" fill="none" stroke="#869448"/>
  <path d="M59 7Q84-21 78-64" fill="none"/><path fill="#f99778" d="M78-61Q52-82 74-103Q96-84 78-61Z"/>
 </g>${floraPads()}<g transform="translate(-9 -5) scale(1.14)">${bloom}</g>`;
}
function floraHouse(i){
 const glass='url(#XID-'+['sky','orchid','sand'][i]+')';
 const front=`<path fill="url(#XID-gold)" d="M20 196H340V207H20Z"/><path fill="#e6cb86" d="M159 202H201L223 216H137Z"/>
  <path d="M149 208H211M146 212H215" stroke="#946735" stroke-width="1.6"/>`;
 const doors=`<path fill="url(#XID-gold)" d="M151 202V164Q151 143 180 129Q209 143 209 164V202Z"/>
  <path fill="#19564e" d="M157 202V166Q157 147 180 137Q203 147 203 166V202Z"/>
  <path fill="${glass}" stroke="#eac376" stroke-width="2.3" d="M162 196V167Q162 154 180 143Q198 154 198 167V196ZM180 144V197M163 167H198"/>
  <path stroke="#206354" d="M164 167Q176 163 180 151Q184 163 196 167M172 170V193M188 170V193"/>
  <path d="M175 179V185M185 179V185" stroke="#ffe28d" stroke-linecap="round"/>`;
 const spire=`<path d="M180 3V42" stroke="#153e34" stroke-width="3.8"/>
  <path fill="#f3b249" d="M180 1Q195 15 180 24Q165 15 180 1ZM163 30Q180 25 180 18Q180 25 197 30Z"/>`;
 const panes=floraPair(`<path fill="${glass}" d="M23 119H146V197H23Z"/>
   ${fills(5,k=>`<path fill="none" stroke-width="2.3" d="M${24+k*24} 194V150q12-29 24 0v44"/>`)}
   <path fill="url(#XID-patina)" d="M23 194V171Q31 162 42 183Q44 162 32 145Q54 149 60 176Q58 154 77 142Q76 164 66 178Q83 168 86 175Q79 151 104 144Q93 169 98 178Q120 147 137 158Q124 169 132 192Z"/>
   <path fill="url(#XID-glint)" stroke="none" d="M25 119H146V197H25Z"/>
   <path stroke-width="2" d="M21 160H141M21 181H141M21 190H141"/>
   ${fills(6,k=>`<path fill="#4a9071" d="M${21+k*24} 124h6v71h-6Z"/>`)}
   <path fill="url(#XID-gold)" d="M18 192H146V199H18Z"/>`,360);
 const roof0=`<path fill="url(#XID-sky)" d="M17 120Q61 79 84 60H276L343 120Z"/>
   ${floraPair('<path d="M37 118L83 76M59 120L107 72M71 99H43M49 86H87M30 106H77"/>',360)}
   <path fill="${glass}" d="M56 117C56 63 119 27 180 27S304 63 304 117Z"/>
   <path fill="url(#XID-glint)" stroke="none" d="M57 117C57 63 119 27 180 27S303 63 303 117Z"/>
   ${floraPair(fills(5,n=>`<path d="M${61+n*24} 116C${62+n*24} 63 ${126+n*10} 27 180 27" stroke-width="${n%2?2:4}"/>`),360)}
   <path stroke-width="2" d="M74 74Q180 50 286 74M92 56Q180 35 268 56M61 96Q180 73 299 96M180 31V108"/>
   ${floraPair(`<path fill="url(#XID-patina)" d="M14 114H66Q108 121 146 89L151 99Q117 128 64 127H14Z"/>
    <path stroke="#ffdd80" stroke-width="2" d="M16 118H67Q116 125 148 94"/>
    ${fills(5,j=>`<circle cx="${26+j*22}" cy="${120-Math.max(0,j-3)*4}" r="4" fill="#ffdc75"/>`)}`,360)}
   ${spire}`;
 const roof1=`${floraPair(`<path fill="url(#XID-orchid)" d="M12 126L77 56L136 119Z"/>
    <path d="M33 120L77 57L58 119M77 57L102 117M77 57V121M42 96H107M30 107H113"/>
    <path fill="url(#XID-patina)" d="M9 119H136V129H9ZM62 70Q77 57 77 36Q77 57 92 70Z"/>
    <circle cx="77" cy="47" r="5" fill="#e2bb61"/>
    <path stroke="#f6d884" d="M14 123H129"/>`,360)}
   <path fill="url(#XID-orchid)" d="M85 127L180 24L275 127Z"/>
   <path fill="url(#XID-glint)" d="M85 127L180 24L275 127Z"/>
   ${floraPair(`<path d="M110 124L180 26L142 120M127 85H179M108 104H179M146 65H180M180 25V123"/>
    <path fill="#78a576" d="M79 126L180 19V29L91 128ZM95 120H128V130H95Z"/>
    <path fill="url(#XID-patina)" d="M110 195V117Q115 90 134 83Q153 111 153 124V195Z"/>
    <path fill="#ffd89b" d="M118 177V119Q118 103 132 94Q143 105 144 121V177Z"/>
    <path d="M131 95V174M116 143H145M116 162H145"/>`,360)}
   ${spire}`;
 const roof2=`<path fill="url(#XID-sand)" d="M8 121L58 72L102 76L132 48L180 30L228 48L258 76L302 72L352 121Z"/>
   <path fill="url(#XID-glint)" d="M8 121L58 72L102 76L132 48L180 30L228 48L258 76L302 72L352 121Z"/>
   ${floraPair(`<path fill="#ffc765" d="M17 121L57 74L66 121ZM65 121L102 75L111 121ZM107 77L133 49L154 70Z"/>
    <path d="M132 49L115 123M58 73L32 122M137 50L159 113M180 31L139 123M96 79L149 96M180 33L134 60M58 73L112 121M32 100H101M102 76H178"/>
    <path fill="url(#XID-patina)" d="M9 117H130V127H9Z"/>
    <path d="M14 122H125" stroke="#f9d178" stroke-width="2"/>`,360)}
   <path d="M180 11V85M136 51L122 33M224 51L238 33M157 39L148 13M203 39L212 13" stroke="#89572b"/>
   <circle cx="180" cy="39" r="19" fill="#fddd7b" stroke="#884d27"/>
   <path fill="#bd6a3d" stroke-width="2" d="M180 20L184 34L198 39L184 44L180 58L176 44L162 39L176 34Z"/>`;
 const porch=[
  'M118 199V128C118 105 164 100 180 66C196 100 242 105 242 128V199Z',
  'M130 198V101L180 51L230 101V198Z',
  'M123 199V119L180 68L237 119V199Z'
 ][i];
 return `<g stroke="#184e44" stroke-width="3" stroke-linejoin="round" fill="none">
  <ellipse cx="184" cy="207" rx="181" ry="15" fill="#346340" opacity=".33" stroke="none"/>
  ${front}${panes}${[roof0,roof1,roof2][i]}
  ${floraPair('<path fill="#aac978" stroke-width="2" d="M13 132Q35 132 38 152Q28 137 13 139Z"/><path stroke="#d8ae5f" stroke-width="1.6" d="M23 132V170M72 129V170M96 129V170"/>',360)}
  <path fill="url(#XID-patina)" d="${porch}"/>
  <path fill="${glass}" d="${porch}" transform="translate(14.4 18) scale(.92 .89)" stroke="#efd484" stroke-width="2"/>
  <path d="M136 121H224M136 152H224M136 171H224M142 114V195M218 114V195"/>
  <circle cx="180" cy="${i===1?102:113}" r="${i===1?27:23}" fill="#fff1b3" stroke-width="4"/>
  <g transform="translate(180 ${i===1?110:121}) scale(.27)">${floraBloom(i)}</g>
  ${doors}
  ${floraPair(`<path fill="#e2bc6a" d="M122 125H130V197H122ZM113 198H140V203H113ZM115 122H136V129H115Z"/>
   <path fill="#19664d" d="M13 201Q6 180 33 177Q38 152 58 180Q69 161 83 184Q89 172 102 183Q119 176 119 201Z"/>
   <path fill="#70a365" stroke-width="1.5" d="M16 191Q15 174 38 181Q30 162 48 170Q50 181 52 185Q73 160 77 183Q68 185 60 192ZM80 185Q115 173 109 191Z"/>
   <path d="M57 197Q51 175 71 171M21 194Q14 180 4 188" stroke="#eac772"/>
   ${fills(6,n=>`<circle cx="${13+16*n}" cy="${187+(n%4)*3}" r="${n%2?3.6:4.5}" fill="${i===2?'#ffc848':'#ff9980'}" stroke="#773c30" stroke-width="1.2"/>`)}`,360)}
 </g>`;
}
function floraFoliage(){
 return `<g fill="none" stroke="#164b42" stroke-width="3" stroke-linejoin="round">
  <path fill="#17584c" d="M-20 430C137 347 129 276 40 229C-14 199 58 102 17 59C112 139-32 202 140 241C194 267 191 332 122 410Z"/>
  <path fill="url(#XID-pad)" d="M64 362C-22 295-16 256 15 225Q55 250 64 362ZM51 199Q75 149 53 101Q121 142 51 199ZM74 184Q72 120 126 103Q115 156 74 184ZM105 380Q94 273 24 248Q108 246 105 380Z"/>
  <path fill="url(#XID-patina)" d="M29 237Q22 185 99 179Q105 227 29 237ZM45 215C-13 206-15 146 9 124Q43 134 45 215ZM95 356Q165 270 145 232C192 256 172 353 95 356Z"/>
  <path stroke="#e7c163" stroke-width="2.7" d="M-8 386C183 218-20 268 70 143Q112 86 81 57M3 388Q14 281 91 185M17 343Q17 280 12 263M111 341Q162 281 147 235"/>
  <path fill="#ebc266" d="M36 222Q10 179 24 156Q53 185 36 222ZM72 144Q43 119 68 89Q80 112 72 144ZM39 297Q30 260 67 255Q63 282 39 297Z"/>
  <path d="M-11 326C65 232 23 148 15 95Q14 65 47 46M32 219Q95 152 114 99M37 267Q56 233 135 227M84 196Q117 169 129 127"/>
 </g>`;
}
function floraCover(i){
 const water='M-12 358Q178 280 319 299T651 351V405H-12Z';
 const sky=['#c4e5ce','#efd5bd','#f8d8a3'][i];
 const garden=`<path fill="#318562" d="M0 305V159C19 118 75 118 91 157Q116 135 133 175C139 155 159 158 169 176Q193 139 243 185L321 332Z"/>
  <path fill="#8dbd73" d="M0 293V197Q34 140 78 192Q133 171 138 221Q193 195 236 283Z"/>
  <path fill="#517c58" d="M107 224Q83 179 114 135Q131 160 121 176Q137 149 148 169Q123 193 126 224Z"/>
  <path fill="#ebf5c2" d="M-30 113Q29 101 47 115Q83 101 118 118Q156 113 179 126Q108 124-24 129Z"/>`;
 const sprig=floraBotanical(i);
 const leaves=floraPair(floraFoliage(),640);
 return `<svg class="flora-map" viewBox="0 0 640 400" aria-hidden="true">
  ${floraPaint()}<path fill="${sky}" d="M0 0H640V400H0Z"/>
  <circle cx="320" cy="185" r="167" fill="#fdf1ba" stroke="#c99455" stroke-width="3"/>
  <circle cx="320" cy="185" r="158" fill="none" stroke="#d49250" stroke-width="1.5"/>
  ${floraPair(garden,640)}
  <path fill="url(#XID-lawn)" d="M0 270Q180 244 320 271Q460 247 640 267V400H0Z"/>
  ${i===0?`<path fill="url(#XID-water)" d="${water}"/><path fill="url(#XID-ripple)" d="${water}"/>`:
   '<path fill="#a6bc69" d="M0 280Q206 365 320 328Q477 280 640 289V400H0Z"/><path fill="#e1bb77" d="M276 280Q387 341 170 401H462Q363 324 364 280Z"/>'}
  <g transform="translate(91 28) scale(1.27)">${floraHouse(i)}</g>
  ${leaves}
  <path fill="#114d42" stroke="#d7ae65" stroke-width="3" d="M-10 357Q98 304 202 353T419 353Q563 295 650 357V414H-10Z"/>
  <g transform="translate(97 352) rotate(-6) scale(.82)">${sprig}</g>
  <g transform="translate(545 357) rotate(10) scale(-.72 .72)">${sprig}</g>
  ${floraPair('<path d="M13 395Q103 391 179 357T293 327M47 410C163 369 156 338 260 353" stroke="#cd9b48" fill="none" stroke-width="2"/><path fill="#f7cb6c" d="M146 364Q175 327 205 334Q179 361 146 364Z"/>',640)}
 </svg>`;
}
function floraTree(n){
 const dark=['#366e51','#639458','#2e735f'][n%3],light=['#98bf6c','#d2d974','#78b988'][n%3];
 return `<g stroke="#386844" stroke-width="2" stroke-linejoin="round">
   <ellipse fill="#447546" opacity=".32" stroke="none" rx="42" ry="11" cy="34" cx="10"/>
   <path fill="#806a37" d="M-5 3L-6 36H6L3 6Z"/>
   <path fill="${dark}" d="M-24 24C-53 20-45-13-31-15Q-37-37-12-36C0-56 30-36 27-24Q57-8 36 15C29 31-4 31-24 24Z"/>
   <path fill="${light}" d="M-36 6Q-52-10-26-19Q-30-38-9-33Q11-49 21-26Q38-25 34-9Q18-22 14-5Q-7-21-12-1Q-26-7-36 6Z"/>
   <path stroke="#c5d781" stroke-width="1.9" fill="none" d="M1 27L-5-20M-1 15L24-5M0 18L-18 6"/>
  </g>`;
}
// One season table controls both the plant beds and the visitor's month picker.
function floraInSeason(site,month){return month>=site.start&&month<=site.end}
function floraFrond(){
 return `<g stroke="#245743" stroke-width="2" fill="url(#XID-pad)" stroke-linejoin="round">
  <path fill="none" stroke-width="4" d="M0 0Q-3-83-58-116"/>
  ${fills(6,n=>`<path transform="translate(${-12-n*n*1.48} ${-25-14*n}) rotate(${-n*4}) scale(${1.2-n*.1})" d="M7 5Q15-17 34-21Q30-3 7 5ZM7 5Q-14 10-29-9Q-10-15 7 5Z"/>`)}
 </g>`;
}
function floraAgave(){
 const blade='<path d="M0 22C-20 6-19-55 0-124Q22-21 0 22Z" fill="url(#XID-reed)" stroke="#30583f" stroke-width="3"/><path d="M0 20V-110" stroke="#d9ce77" stroke-width="2"/>';
 return [-75,69,-51,44,-25,19,0].map((a,i)=>`<g transform="rotate(${a}) scale(${.76+i*.045})">${blade}</g>`).join('');
}
function floraGrove(month){
 const [lotus,orchid,cactus]=floraSites.map(site=>floraInSeason(site,month));
 const bank=`<path d="M-1000-1600H420V-67C369 27 297 86 209 147S7 237-37 362L-1000 494Z" fill="url(#XID-pad)" stroke="#538954" stroke-width="4"/>
  <path d="M-240-32C-20-195 355-105 331-21C310 54 224 0 133 103Q42 151-241 192Z" fill="#659a64"/>
  <path d="M-190-1330H421V-64Q309-92 239-65C129-28 78 76 4 62Z" fill="#3e7453"/>
  <path fill="#1e5541" d="M-200-860H421V-296C333-99 224-222 157-113Q81-54 28-33Z"/>
  <path fill="#709653" d="M-70-95C115-246 226-204 276-144Q91-108-70-95ZM121-182Q282-312 396-162Q241-240 121-182Z"/>
  <path stroke="#ddb65e" fill="none" stroke-width="3" d="M77-108Q240-223 345-171Q399-122 350-112Q317-119 354-147"/>
  <path fill="#164d3e" d="M-179 1178C65 784 218 823 332 865Q127 894 42 1184Z"/>
  <path fill="#6d9d52" d="M-40 781Q176 781 228 847Q39 850-40 781Z"/>
  <g transform="translate(201 37) scale(.85)">${floraTree(1)}</g>
  <g transform="translate(79 -4) scale(1.24)">${floraTree(2)}</g>
  <g transform="translate(134 61) scale(.85)">${floraTree(0)}</g>
  <path d="M-660 362C-335 98 7 365 115 507C165 580 257 552 316 599Q454 727 327 1205H-660Z" fill="url(#XID-pad)" stroke="#648850" stroke-width="4"/>
  <path d="M-140 292C-19 353 14 554 195 581Q373 610 298 784L-165 957Z" fill="#528e5a"/>
  <path d="M-208 433Q0 478 117 586Q228 687 322 663C254 735 32 634-12 611Z" fill="#396e56"/>
  <path d="M-180 1755V564Q96 528 226 681Q392 828 353 976T301 1775Z" fill="url(#XID-patina)"/>
  <path d="M-60 201C165 122 223 289 355 230Q257 308 158 254Q59 201-60 259Z" fill="#9bbc6e"/>
  <path d="M51 229C120 175 192 268 312 238Q250 265 216 251M-34 410Q26 508 113 487Q-9 532-34 410Z" fill="none" stroke="#678d50" stroke-width="3"/>
  <path d="M254 506Q338 541 384 499Q373 516 369 543C337 508 294 568 254 506Z" fill="#98bc66" stroke="#749e53" stroke-width="2"/>
  <path d="M302 436C330 396 324 324 361 324Q375 334 365 357Q339 431 302 436Z" fill="#719e53"/>
  <path d="M306 428Q345 388 350 349M288 543Q349 498 371 532" fill="none" stroke="#f4d979" stroke-width="3"/>
  <g transform="translate(35 512) scale(.86)">${floraTree(0)}</g>
  <g transform="translate(29 585) scale(.58)">${floraTree(1)}</g>
  <g transform="translate(256 615) scale(.61)">${floraTree(2)}</g>
  <path d="M322 674C378 729 293 833 85 756M-68 87C-53 178 35 264 211 243Q308 233 322 157" stroke="#e6c880" stroke-width="3.5" fill="none"/>
  <g transform="translate(-23 205) rotate(-20) scale(.78)">${floraFrond()}</g>`;
 const pond='M64 134C74 75 232 103 292 63Q414 27 564 80C631 104 729 68 778 136C817 208 742 244 623 212C520 184 466 169 357 190Q239 238 139 226C78 214 28 174 64 134Z';
 const bridge=`<g transform="translate(600 144)" stroke="#854e29" stroke-width="3" stroke-linejoin="round" fill="none">
  <path fill="#e5ad59" d="M3 47Q88-9 169 47V58Q88 12 3 58Z"/>
  <path d="M0 25Q84-30 172 25M0 36Q84-16 172 36M3 58V66M169 58V65"/>
  ${fills(7,i=>`<path d="M${3+27*i} ${19-i*(6-i)*3}v27" stroke-width="5" stroke-linecap="round"/>`)}
 </g>`;
 return `<path d="M-600-600H1440V1280H-600Z" fill="#ecedc2"/>
  <path d="M-600-600H1440V1280H-600Z" fill="url(#XID-hatch)" opacity=".5"/>
  ${floraPair(bank,840)}
  <path fill="url(#XID-water)" d="${pond}" stroke="#b5ad66" stroke-width="8"/>
  <path fill="url(#XID-ripple)" d="${pond}"/>
  <g transform="translate(162 174) scale(.78)">${floraPads()}${lotus?'<g transform="scale(.69)">'+floraBloom(0)+'</g>':''}</g>
  <g transform="translate(127 205) scale(.34)">${floraPads()}</g>
  <g transform="translate(664 196) scale(.54)">${floraPads()}</g>
  ${bridge}
  <g transform="translate(130 643) scale(.62)">${orchid?floraBotanical(1):[-56,-8,36,81].map((a,n)=>`<g transform="rotate(${a}) scale(${.73+n*.07})">${floraFrond()}</g>`).join('')}</g>
  <g transform="translate(706 644) scale(.59)">${cactus?floraBotanical(2):floraAgave()}</g>`;
}
function floraEdges(){
 const corner=`<g stroke-linejoin="round" fill="#205843" stroke="#174e41" stroke-width="3">
   <path d="M-135-51C115-164 218-177 332-1Q224-74 112-8C71 18 6 72 26 194C-24 115-167 148-135-51Z"/>
   <path fill="#629452" d="M96-30Q160-160 288-43C203-79 164-19 96-30ZM-9 71Q24-34 93-8Q56 50-9 71Z"/>
   <path d="M-71-44C59 52 178-113 284-52Q106-77 76 41Q88-13-71-44ZM-76 53Q-19 151-47 314Q95 36-76 53Z"/>
   <path fill="#92ad61" d="M-2-41Q48-29 58 85Q17 57-2-41ZM42-22Q78-18 119 27Q66 28 42-22Z"/>
   <path fill="none" stroke="#ddb963" d="M-2 235C-37 76 1 7 110-53Q230-123 334-1M-14 127Q27 54 41-15Q90-45 242-11M18 53Q80-61 160-61M23 118Q74 58 119 72Q156 93 122 101C65 95 93 31 169 46"/>
   <path fill="#eab963" d="M8 113Q22 66 68 65Q45 93 8 113ZM82-37Q112-8 160-22Q133-45 82-37ZM126 96Q96 84 128 79L136 90Z"/>
  </g>`;
 const ferns=`<path d="M-198 610C-48 474 1 658 192 686C276 694 275 780 321 841Q201 736 108 745Q-89 749-198 610Z" fill="#174f3d"/>
  <path d="M-2 626C86 753 212 538 343 715Q225 611 116 695Q20 765-26 690ZM91 710Q211 796 364 749Q295 845 91 710Z" fill="#659358" stroke="#2f6442" stroke-width="4"/>
  <path d="M-32 669C172 774 285 611 289 698Q279 734 251 706" stroke="#ebbc60" stroke-width="3" fill="none"/>
  <g transform="translate(9 684) rotate(-18) scale(1.3)">${floraFrond()}</g>`;
 const surrounds=`<path fill="#245d47" d="M-1550-1300H-45C-171-676-215-62-47 162C-22 211-131 291-46 395C8 466-84 555-55 653L-91 1571H-1550Z"/>
  <path fill="#35755b" d="M-499-42C-493 160-141 103-198 470Q-186 526-76 540C-95 441-61 255-81 237Q-211 3-499-42Z"/>
  <g fill="#154d40" stroke="#174937" stroke-width="3">
   <path d="M-842 355C-519 89-109 306-226 610Q-280 285-842 355ZM-145 542C-300 338-113 22-213-52Q-67 10-149 322T-145 542Z"/>
   <path d="M-628 897C-591 565-225 384-150 504Q-363 519-313 728Q-501 705-628 897ZM-130 734Q-145 443-10 384C-31 503-123 574-130 734Z"/>
   <path fill="#73a05f" d="M-265 186Q-192 185-173 276Q-247 253-265 186ZM-171 430Q-110 350-132 286Q-196 316-171 430ZM-384 608Q-399 470-256 412Q-299 538-384 608Z"/>
  </g>
  <g stroke="#deb65d" stroke-width="3" fill="none">
   <path d="M-682 306C-148 207-279 588-139 604M-180 105C-57 308-307 420-131 560M-363 39C-159 160-24 400-229 438Q-266 448-278 405Q-273 357-229 399"/>
   <path fill="#e8ba65" d="M-75 338Q-126 232-57 169Q-91 253-75 338ZM-223 325Q-200 272-155 259Q-172 309-223 325Z"/>
  </g>`;
 return floraPair(surrounds+corner+ferns,840);
}
// Each walk has one geometry and one duration in either direction. Vertex 3 is the south gate.
const floraWalks=[
 [0,1,3,'M420 236C391 307 319 266 309 348S279 426 148 433'],
 [0,2,4,'M420 236C466 316 516 261 528 350S566 422 692 433'],
 [1,2,5,'M148 433Q273 466 315 479C379 498 482 463 542 458Q604 454 692 433'],
 [0,3,6,'M420 236C370 309 405 324 426 367C470 448 372 494 420 597'],
 [1,3,4,'M148 433C101 481 179 533 224 545C315 569 359 505 420 597'],
 [2,3,5,'M692 433C758 496 666 537 612 545C505 561 478 518 420 597']
];
const floraSites=[
 {name:'睡莲馆',flower:'睡莲',start:6,end:9,x:420,y:236,scale:1.05,
  bloom:'从东侧木桥望向池心，看粉色睡莲浮在一圈圆叶间。',rest:'睡莲不在花期，沿池边木栈道看王莲的巨型浮叶。'},
 {name:'兰花馆',flower:'蝴蝶兰',start:2,end:5,x:148,y:433,scale:.79,
  bloom:'穿过尖拱花廊，粉白色蝴蝶兰沿树干垂下。',rest:'蝴蝶兰不在花期，可到雾林步道看附生蕨。'},
 {name:'沙生馆',flower:'仙人掌花',start:5,end:7,x:692,y:433,scale:.79,
  bloom:'沿岩石坡道上行，看橙黄小花开在扁平的掌片边缘。',rest:'仙人掌不在花期，西侧岩坡可近看龙舌兰的莲座。'}
];
function floraRoute(plan){
 let from=3;
 return plan.map(to=>{
  const line=floraWalks.find(([a,b])=>a===from&&b===to||b===from&&a===to);
  const leg={from,to,time:line[2],d:line[3],reverse:from>to};
  from=to;
  return leg;
 });
}
function floraMap(s,legs){
 const trails=floraWalks.map(([,,,d])=>`<path d="${d}"/>`).join('');
 // Draw the east-west crossing above the north-south walk, with a pale edge on each side.
 const arrows=['ahead','back'].map((name,n)=>`<marker id="XID-${name}" markerWidth="28" markerHeight="28" refX="14" refY="14" markerUnits="userSpaceOnUse" orient="auto">
   <circle cx="14" cy="14" r="13" fill="#07533f"/><path transform="rotate(${n*180} 14 14)" d="M10 6L19 14L10 22" fill="none" stroke="#ffdf83" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></marker>`).join('');
 const ink=legs.map(({d,reverse,from,to})=>`<g data-leg="${from}-${to}">
   <path d="${d}" stroke="#fff5c5" stroke-width="30"/>
   <path d="${d}" stroke="#076447" stroke-width="15" marker-mid="url(#XID-${reverse?'back':'ahead'})"/>
  </g>`).join('');
 const arch=floraPair(`<path fill="#174e40" d="M-54 25V-40H-39V25Z"/>
   <path fill="#fcda76" d="M-61-39L-47-60L-32-39ZM-60 24H-33V33H-60Z"/>
   <path d="M-41-28Q-27-47 0-47V-34Q-20-35-41-17Z" fill="#518858"/>
   <path stroke-width="4" d="M-36 15V-21M-24 15V-27M-12 15V-33M-34-9L-12-19"/>`);
 const buildings=floraSites.map(({x,y,scale},i)=>
  `<g transform="translate(${x} ${y-12}) scale(${scale}) translate(-180 -204)" data-house="${i}">
    ${i===s.i?'<ellipse cx="180" cy="117" rx="238" ry="173" fill="url(#XID-light)"/>':''}
    ${floraHouse(i)}
   </g>`).join('');
 return `<svg class="flora-map" viewBox="0 0 840 680" aria-hidden="true">
  ${floraPaint()}<defs>${arrows}</defs>${floraGrove(s.month)}
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
   <g stroke="#b59454" stroke-width="34">${trails}</g><g stroke="#fff1c3" stroke-width="27">${trails}</g>
   <g stroke="#c7ac71" stroke-width="3" stroke-dasharray="4 10">${trails}</g>
   <g class="flora-trail">${ink}</g>
  </g>
  ${buildings}${floraEdges()}
  <g transform="translate(420 594)" stroke="#194b37" stroke-width="3" fill="none" stroke-linejoin="round">${arch}</g>
 </svg>`.replaceAll('XID','flora-park');
}
function floraCrest(){
 const side=`<path d="M1 46C26 41 31 9 8 16Q-1 19 6 25" fill="none"/>
  <path fill="#78a059" d="M26 44Q5 45 3 30Q26 28 26 44Z"/>
  <path fill="#fbe6a6" d="M27 34Q13 27 15 7Q30 20 27 34Z"/>`;
 return `<svg viewBox="0 0 54 52" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
  ${floraPair(side,54)}<path fill="#e89952" d="M27 3Q11 24 27 34Q43 24 27 3Z"/><path d="M27 27V50"/>
 </svg>`;
}
function floraRule(){
 const side=`<path d="M1 16C40 11 66 19 96 16Q125 5 132 25C119 15 109 11 98 19T77 25"/>
  <path fill="currentColor" d="M36 14Q60-3 81 15Q48 6 36 14ZM102 14Q110 1 125 4Q112 6 102 14Z"/><circle fill="currentColor" cx="76" cy="24" r="2"/>`;
 return `<svg class="flora-rule" viewBox="0 0 280 30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
  ${floraPair(side,280)}<path fill="#d8a051" d="M140 1Q129 15 140 25Q151 15 140 1Z"/>
 </svg>`;
}
defineInstance('nouveau',{
 title:'云汀植物园 · 温室导览',icon:'Flower2',tip:'点温室看花期，按月份找当季花木。把想去的馆加入路线，再调整顺序。园区、花历与步行时间均为示例。',
 typeSamples:['.flora-description,.flora-stop b','.flora-season,.flora-total'],
 start:()=>({i:0,month:6,plan:[],panel:'visit'}),
 adopt(s,m){s.i=m.n;s.panel='visit'},
 cover(i){
  const name=floraSites[i].name;
  return {html:`<span class="flora-cover" data-house="${i}">${floraCover(i)}<span>${name}</span></span>`,
   label:`云汀植物园，当前${name}，查看${floraSites[(i+1)%3].name}`};
 },
 season(site){return `${site.flower} · ${site.start}–${site.end} 月`},
 scene(s,legs){
  return `<div class="flora-scene"><div class="flora-plot" role="group" aria-label="点选温室">
   ${floraMap(s,legs)}
   ${floraSites.map(({name,x,y,scale},i)=>{
    const n=s.plan.indexOf(i)+1;
    return `<button type="button" class="flora-house" data-choice="house:${i}" aria-pressed="${s.i===i}" aria-label="${name}${floraInSeason(floraSites[i],s.month)?'，正值花期':''}${n?'，路线第 '+n+' 站':''}" style="left:${x/8.4}%;top:${y/6.8}%;width:${scale*41}%;height:${scale*30}%">
     <span>${n?'<b>'+n+'</b>':''}${name}</span></button>`;
   }).join('')}
   <span class="flora-gate">南门入口</span>
  </div></div>`;
 },
 visit(s,total){
  const site=floraSites[s.i],bloom=floraInSeason(site,s.month),n=s.plan.indexOf(s.i)+1;
  const plant=`<svg viewBox="-115 -141 230 192" class="flora-plant" aria-hidden="true">${floraPaint()}${floraBotanical(s.i)}</svg>`.replaceAll('XID','flora-plant');
  return `<div class="flora-info" aria-live="polite">
    ${plant}
    <div class="flora-name"><h2>${site.name}</h2>
     <p class="flora-season">${this.season(site)}</p>
    </div>
    ${floraRule()}
    <p class="flora-description"><b>${bloom?'正值花期':'本月看点'}</b>${bloom?site.bloom:site.rest}</p>
   </div>
   <div class="flora-actions">
    ${action('toggle',n?ic('Check')+'第 '+n+' 站 · 移出':ic('Plus')+'加入路线',!!n,'flora-primary',n?'从路线移出'+site.name:'将'+site.name+'加入路线')}
    ${action('route',ic('Route')+(total?'路线 · '+total+' 分钟':'我的路线'),null,'flora-link')}
   </div>`;
 },
 back(primary=false){
  return `<div class="flora-actions">${action('back',ic('ArrowLeft')+'<span>返回温室</span>',null,primary?'flora-primary':'flora-link','返回温室')}</div>`;
 },
 calendar(s){
  const site=floraSites[s.i];
  return `<div class="flora-info"><h2>观赏月历</h2>
    <p class="flora-season">${site.name} · ${this.season(site)}</p>
    <div class="flora-months" role="group" aria-label="选择月份">${fills(12,i=>{
     const m=i+1,active=floraInSeason(site,m);
     return action('month:'+m,m+'月',s.month===m,active?'in-bloom':'',m+' 月'+(active?'，'+site.flower+'观赏期':''));
    })}</div>
   </div>
   ${this.back()}`;
 },
 route(legs,total){
  const rows=legs.map(({to,time},n)=>{
   const {name}=floraSites[to];
   return `<li class="flora-stop">
    <span>${n+1}</span><b>${name}</b><small>${time} 分</small>
    ${action('up:'+n,ic('ArrowUp'),null,'','前移'+name,n===0)}
    ${action('down:'+n,ic('ArrowDown'),null,'','后移'+name,n===legs.length-1)}
    ${action('remove:'+n,ic('X'),null,'','移除'+name)}
   </li>`;
  }).join('');
  return `<div class="flora-info">
    <h2>游览路线</h2>
    <p class="flora-total" role="status">南门出发 · 步行约 ${total} 分钟</p>
    ${rows?'<ol class="flora-stops">'+rows+'</ol>':'<p class="flora-description">还没有安排停靠点。点地图上的温室，加入想去的地方。</p>'}
   </div>
   ${this.back(true)}`;
 },
 render(s){
  const legs=floraRoute(s.plan),total=legs.reduce((sum,l)=>sum+l.time,0);
  return `<header class="flora-header">
    <b>${floraCrest()}云汀植物园</b>${floraRule()}
    <div class="flora-date" role="group" aria-label="观赏月份">
     ${action('prev',ic('ChevronLeft'),null,'','上个月')}
     ${action('calendar',s.month+' 月'+ic('ChevronDown'),null,'','查看观赏月历，当前 '+s.month+' 月')}
     ${action('next',ic('ChevronRight'),null,'','下个月')}
    </div>
   </header>
   ${this.scene(s,legs)}
   <section class="flora-panel" data-view="${s.panel}">
    ${s.panel==='calendar'?this.calendar(s):s.panel==='route'?this.route(legs,total):this.visit(s,total)}
   </section>`;
 },
 act(s,op,n,root){
  if(op==='house'){s.i=n;s.panel='visit';return}
  if(op==='prev'||op==='next'){s.month=(s.month+(op==='prev'?10:0))%12+1;return}
  if(op==='calendar'||op==='route'){
   if(op===s.panel){s.panel='visit';return}
   s.panel=op;
   // In landscape the month grid can open entirely below the map.
   if(op==='calendar')queueMicrotask(()=>$('.flora-months',root)?.scrollIntoView({block:'nearest',behavior:'instant'}));
   return op==='calendar'?'month:'+s.month:'back';
  }
  if(op==='month'||op==='back'){
   if(op==='month'){
    s.month=n;
    // Touch users need the new reading. Keyboard users return to the month button.
    queueMicrotask(()=>{
     if($('.flora-date [data-choice=calendar]:focus:not(:focus-visible)',root))
      $('.flora-description',root)?.scrollIntoView({block:'nearest',behavior:'instant'});
    });
   }
   const focus=s.panel;
   s.panel='visit';return focus;
  }
  if(op==='toggle')toggleChoice(s.plan,s.i);
  if(op==='remove'){
   s.plan.splice(n,1);
   return s.plan.length?'remove:'+Math.min(n,s.plan.length-1):'back';
  }
  if(op==='up'||op==='down'){
   const target=n+(op==='up'?-1:1);
   [s.plan[n],s.plan[target]]=[s.plan[target],s.plan[n]];
   return (target===0?'down':target===s.plan.length-1?'up':op)+':'+target;
  }
 },
 key(s,e,root){
  if(s.panel!=='visit'&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();$('[data-choice=back]',root).click();return true;
  }
 },
 bind(s,root){
  // The house's focus ring follows its nameplate. A tap should leave the map in place.
  const reveal=({target})=>queueMicrotask(()=>{
   if(target!==document.activeElement||!target.matches(':focus-visible'))return;
   const pane=root.closest('.study-body');
   const frame=pane?.getBoundingClientRect()||{top:0,bottom:innerHeight};
   const ring=target.matches('.flora-house')?target.firstElementChild:target;
   const {top,bottom}=ring.getBoundingClientRect();
   const dy=Math.min(0,top-frame.top-8)||Math.max(0,bottom-frame.bottom+8);
   if(dy)(pane||window).scrollBy({top:Math.sign(dy)*Math.ceil(Math.abs(dy)),behavior:'instant'});
  });
  root.addEventListener('focusin',reveal);
  return ()=>root.removeEventListener('focusin',reveal);
 }
});

// Instance: cyber-grid
defineInstance('cyber-grid',{
 title:'舞台音频接线',icon:'AudioLines',tip:'从话筒连接前级和效果器，再接到音箱。切换旁路对照信号电平与路径。',
 nodes:[[10,50],[36,23],[36,77],[64,23],[64,77],[90,50]],
 names:['MIC','+6','−3','REV','DLY','OUT'],
 start:()=>({route:[0],hint:'',bypass:false}),
 adopt(s,m){s.route=m.n===2?[0,1,3,5]:m.n===1?[0,1]:[0];s.hint='';s.bypass=false},
 patch(from,to){
  const [x,y]=this.nodes[from],[u,v]=to,mid=(x+u)*3;
  return y===v?[[u*6,v*3.4]]:[[mid,y*3.4],[mid,v*3.4],[u*6,v*3.4]];
 },
 render(s){
  const route=s.bypass?[0,5]:s.route;
  const path=[[60,170],...route.slice(1).flatMap((j,k)=>this.patch(route[k],this.nodes[j]))].join(' ');
  const connected=s.route.at(-1)===5,level=-12+(s.bypass?0:(s.route[1]===1?6:-3)+(s.route[2]===3?-2:-1));
  return `<header class="case-row"><h2>PATCH<span> / </span>06</h2><small>${connected?'● ONLINE':'○ STANDBY'}</small></header>
   <div class="neon-patch drag-plane">${sv('600 340',`<path d="M60 170H138V78H462V262H138V170M300 78V262M462 170H540" stroke="#a694d7" opacity=".5" stroke-width="3" stroke-dasharray="6 8"/>
    <polyline class="patch-live" points="${path}" stroke="#40ffe3" stroke-width="6" stroke-linejoin="round"/>
    <path class="patch-ghost" stroke="#ff66df" stroke-width="4" stroke-dasharray="8 5"/>
    ${connected?`<circle r="8" fill="white"><animateMotion dur="1.35s" repeatCount="1" fill="freeze" path="M${path.replaceAll(' ','L')}"/></circle>`:''}`)}
    ${this.nodes.map(([x,y],j)=>`<button data-choice="link:${j}" style="left:${x}%;top:${y}%" aria-pressed="${route.includes(j)}" class="${!s.bypass&&[0,1,1,2,2,3][j]===route.length?'patch-next':''}">${this.names[j]}</button>`).join('')}</div>
   <div class="patch-bus case-wrap"><span>话筒 −12 dB</span><span>${s.bypass?'直通':s.route[2]===3?'混响 −2 dB':s.route[2]===4?'延迟 −1 dB':'选择混响或延迟'}</span>
   <meter aria-label="模拟输出" min="-30" max="0" value="${connected?level:-30}"></meter><b>${connected?level+' dB':'未接通'}</b>
   ${action('bypass',s.bypass?'恢复效果':'旁路',s.bypass,'','',!connected)}</div>
   <div class="case-row patch-read"><output role="status">${s.hint||(connected?'已送达　':'接线中　')+route.map(j=>this.names[j]).join(' → ')}</output>
   ${action('undo','拆一段',null,'','',s.route.length===1)}${action('reset','重置')}</div>`;
 },
 act(s,op,n){
  s.hint='';
  if(op==='bypass'){s.bypass=!s.bypass;return}
  s.bypass=false;
  if(op==='reset')s.route=[0];
  if(op==='undo'&&s.route.length>1)s.route.pop();
  if(op!=='link')return;
  const level=[0,1,1,2,2,3][n];
  if(level>s.route.length){s.hint='先接相邻的一列';return}
  if(s.route.at(-1)===n&&n){s.route.pop();return}
  s.route=s.route.slice(0,level).concat(n);
 },
 bind(s,r){caseDrag(r,'.neon-patch',{
  start:d=>{const hit=document.elementFromPoint(d.x,d.y)?.closest('[data-choice]');d.from=hit?Number(hit.dataset.choice.split(':')[1]):-1},
  move:d=>{
    if(!s.route.includes(d.from))return;
    const [x,y]=this.nodes[d.from];
    $('.patch-ghost',r).setAttribute('d','M'+x*6+' '+y*3.4+'L'+this.patch(d.from,[d.u,d.v]).join('L'));
   },
  end:(d,c)=>{
   if(!d.moved)return;
   const nearest=this.nodes.findIndex(([x,y])=>Math.hypot((x-d.u)*d.box.width/100,(y-d.v)*d.box.height/100)<Math.max(26,d.box.width*.075));
   if(!c&&nearest>=0&&s.route.includes(d.from)&&nearest!==d.from){
    if([0,1,1,2,2,3][nearest]===s.route.indexOf(d.from)+1)this.act(s,'link',nearest);
    else s.hint='请接到右侧相邻节点';
   }
   caseRedraw(r,this,s);
  }
 })}
});

// Instance: grey
defineInstance('grey',{
 title:'GX 收音机 · 部件与表面工艺对照图鉴',icon:'Layers',tip:'点整机上的部件或编号看近景。固定两处并排比较，加入第三件时可选要替换的一件。',
 typeSamples:['.gx-detail p','.gx-detail small'],
 // The last two coordinates place a 68-unit sample on the full-size front elevation.
 parts:[
  ['外壳','铝合金','喷砂氧化','细砂打散反光，折边留下一道亮线。',301,22],
  ['扬声网','不锈钢','微孔冲压','密孔通声，实边用来压合网罩。',421,98],
  ['音量旋钮','铝合金','滚花车削','外圈直纹增加摩擦，指尖不易打滑。',634,153],
  ['指示槽','树脂','哑光注塑','槽壁少反光，橙色指针更显眼。',552,70],
  ['固定螺钉','碳钢','表面发黑','暗面减弱反光，方便对准一字槽。',36,34]
 ],
 start:()=>({i:1,pins:[],replacing:false}),
 cover(i){
  const label='查看收音机下一处材质，当前为 0'+(i+1)+' '+this.parts[i][0];
  // The cover and the magnifier use the very same metalwork. Scope definition IDs per cover.
  const crops=['272 22 464 290','321 56 144 90','516 104 184 115','473 4 248 155','7.2 16 57.6 36'];
  const photo=this.plate(crops[i],i===0).replaceAll('id="gx-','id="XID-gx-').replaceAll('#gx-','#XID-gx-');
  const html=`<span class="ex-machine part-${i}">${photo}
   <span class="ex-serial">GX–01　/　<b class="gx-unit">0${i+1}</b></span></span>`;
  return {html,label};
 },
 adopt(s,m){if(m.n!=null){s.i=m.n%5;s.replacing=false}},
 // Reuse the plate itself in every loupe, without the orange selection outlines.
 plate(crop,tilt=false){
  const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
  const gradient=(id,palette,axis='x2="0" y2="1"')=>`<linearGradient id="gx-${id}" ${axis}>${palette.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')}</linearGradient>`;
  const tooth=`<g id="gx-tooth"><path fill="#161818" d="M-2.15-83L-1.8-69H1.8L2.15-83Z"/><path fill="#f9f9f5" d="M-2.1-82.8L-1.7-69H.6L.75-82.8Z"/><path fill="#8c8e88" d="M.7-83L.55-69H1.7L2-83Z"/></g>`;
  return `<svg aria-hidden="true" viewBox="${crop||'0 0 760 340'}" class="${crop?'gx-macro':'gx-plate'}" preserveAspectRatio="xMidYMid slice">
   <defs>
    ${gradient('base','bebfbc 92938f 72736f 646662')}
    ${gradient('edge','ffffff ebece7 bbbcb9 82847f')}
    ${gradient('skin','e3e4df cdcec9 c2c3be cfd0cb bbbcb8','x2="1" y2=".62"')}
    ${gradient('mesh','a7a8a4 d4d5d0 b1b3ae c0c1bd','x2="1" y2=".55"')}
    ${gradient('black','060706 181817 262725 323430')}
    ${gradient('slot','3b3d39 252725 111211')}
    ${gradient('bolt','5a5b57 444641 2b2d2a 191918','x2=".72" y2="1"')}
    ${gradient('rim','50514d ecece6 656863 b4b5b0 383935','x2="1" y2=".3"')}
    ${gradient('dial','edecea ddded9 babdb8 a6a8a4','x2=".67" y2="1"')}
    ${gradient('needle','ff994c fa6115 dc3d00','x2=".66" y2="1"')}
    <filter id="gx-depth" x="-40%" y="-40%" width="180%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <clipPath id="gx-disc"><circle r="66.8"/></clipPath>
    <pattern id="gx-grain" patternUnits="userSpaceOnUse" width="65" height="65">
     <filter id="gx-sand" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".88" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
     <path fill="#fff" filter="url(#gx-sand)" d="M0 0h65v65H0z"/>
    </pattern>
    <pattern id="gx-holes" x="48" y="84" width="10" height="10" patternUnits="userSpaceOnUse">
     <circle cx="5" cy="5.25" r="3.75" fill="#eee"/>
     <circle cx="5" cy="4.85" r="3.62" fill="#767871"/>
     <circle cx="5" cy="5" r="3.12" fill="#090a09"/>
     <path d="M2.25 6A2.78 2.78 0 0 1 7.75 6" fill="none" stroke="#353734" stroke-width=".7"/>
    </pattern>
    ${tooth}
    <g id="gx-panel">
     <rect y="7" width="760" height="333" rx="31" fill="url(#gx-base)"/>
     <rect y="4" width="760" height="326" rx="31" fill="#5c5e59"/>
     <rect width="760" height="328" rx="31" fill="url(#gx-edge)" stroke="#a8a9a4"/>
     <rect x="2.5" y="3" width="755" height="321.5" rx="29" fill="url(#gx-skin)"/>
     <rect x="3" y="3" width="754" height="320" rx="28" fill="url(#gx-grain)" opacity=".24"/>
     <path d="M17 5.5Q24 1.5 32 1.5H728Q741 1.5 747 9" stroke="#fffffc" fill="none" stroke-width="1.7"/>
     <g transform="translate(36 34)">
      <circle cy=".9" r="12.8" fill="#ebede8"/><circle r="12.8" fill="#131412"/>
      <circle r="11.2" fill="url(#gx-bolt)" stroke="#6c6e69" stroke-width=".7"/>
      <g transform="rotate(32)"><rect x="-10" y="-1.2" width="20" height="4.2" rx=".6" fill="#767872"/>
       <rect x="-10" y="-2.2" width="20" height="4.15" rx=".5" fill="#101110"/><path d="M-10-1.7H10" stroke="#000"/></g>
     </g>
     <g font-family="Consolas,monospace" fill="#343633" font-weight="700">
      <text x="77" y="45" font-size="23" letter-spacing="-1">GX</text>
      <text x="121" y="44" font-size="13" letter-spacing="1.6">FM RECEIVER</text>
     </g>
     <rect x="39.5" y="76.5" width="407" height="219" rx="15" fill="#ecede8"/>
     <rect x="39.5" y="74" width="407" height="219" rx="15" fill="#595b57"/>
     <rect x="41" y="76" width="404" height="216" rx="14" fill="url(#gx-mesh)"/>
     <rect x="41" y="76" width="404" height="216" rx="14" fill="url(#gx-grain)" opacity=".2"/>
     <rect x="48" y="84" width="390" height="200" rx="9" fill="url(#gx-holes)"/>
     <g transform="translate(491 46)">
      <rect y="1.5" width="212" height="52" rx="9" fill="#f3f4ef"/>
      <rect y="-1" width="212" height="52" rx="9" fill="#5d5e5a"/>
      <rect x="1" y="1" width="210" height="49" rx="8" fill="url(#gx-black)"/>
      <rect x="5" y="4" width="202" height="43" rx="6" fill="url(#gx-grain)" opacity=".11"/>
      <g transform="translate(16 11)">
       ${repeat(41,j=>'<path d="M'+(j*4.5)+' 0v'+(j%8?j%2?4:6:9)+'" stroke="#dcddd8" stroke-width="1"/>')}
       ${repeat(6,j=>'<text x="'+j*36+'" y="27" font-family="Consolas,monospace" text-anchor="middle" font-weight="bold" font-size="12" fill="#dedfd9">'+(88+4*j)+'</text>')}
      </g>
      <rect x="60" y="1" width="6" height="49" fill="url(#gx-needle)"/><path stroke="#ffa36c" d="M60 2v47"/>
      <path d="M7 3H205Q210 3 210 8V14L2 28V8Q2 3 7 3" fill="#fff" opacity=".06"/>
     </g>
     <g transform="translate(597 211)">
      ${repeat(41,j=>'<path d="M0-101v'+(j%5?4:9)+'" transform="rotate('+(j*6.5-130)+')" stroke="#393b38" stroke-width="'+(j%5?1:1.8)+'"/>')}
      <path d="M-72 79h12M60 79h12m-6-6v12" fill="none" stroke="#383a35" stroke-width="2"/>
      <circle r="83" cx="3" cy="9" fill="#151612" opacity=".61" filter="url(#gx-depth)"/>
      <circle cy="4" r="85.5" fill="url(#gx-slot)"/><circle r="85" fill="#252722"/>
      <circle r="83" fill="#686b67"/>
      ${repeat(120,j=>'<use href="#gx-tooth" transform="rotate('+j*3+')"/>')}
      <circle r="83.5" fill="none" stroke="url(#gx-rim)" stroke-width="1.1"/>
      <circle r="69.8" fill="url(#gx-rim)" stroke="#656762"/>
      <circle r="67.5" fill="url(#gx-dial)" stroke="#fcfcf8"/>
      <g clip-path="url(#gx-disc)"><g filter="url(#gx-depth)" transform="rotate(15)">
       <path fill="#313531" opacity=".46" d="M0 0L-99-40L-45-100L-16-92ZM0 0L100 30L72 80L54 94Z"/>
       <path fill="#fff" d="M0 0L5-89L36-85ZM0 0L-42 94L-87 63Z"/>
       <path fill="#fff" opacity=".52" d="M0 0L84-27L90-2ZM0 0L21 90L-14 90Z"/>
      </g></g>
      ${repeat(53,j=>'<circle r="'+(j*1.25+1)+'" fill="none" stroke="#5e615c" stroke-width=".34" opacity=".33"/>')}
      <circle r="66.5" fill="url(#gx-grain)" opacity=".09"/>
      <rect x="-3.35" y="-66.8" width="6.7" height="28" rx=".8" fill="url(#gx-needle)" transform="rotate(31)"/>
     </g>
    </g>
   </defs>
   <use href="#gx-panel"${tilt?' transform="rotate(-4 504 167)"':''}/>
  </svg>`;
 },
 sample(s,j){
  const [name,metal,process,note,x,y]=this.parts[j],fixed=s.pins.includes(j),active=j===s.i;
  const key=fixed&&!active?(s.replacing?'replace:':'remove:')+j:'pin';
  const label=fixed?s.replacing?'替换此件':'取消固定':s.replacing?'取消替换':'＋ 固定比较';
  return `<article class="gx-detail" data-active="${active}" data-part="${j}">
   <div class="gx-loupe"><svg viewBox="${x-34} ${y-34} 68 68" role="img" aria-label="${name}的${process}近景"><use href="#gx-panel"/></svg></div>
   <div class="gx-caption"><h3><span>0${j+1}</span>${name}</h3><small>${metal} · ${process}</small><p>${note}</p></div>
   ${action(key,label,null,'',label.replace('＋ ','')+'，'+name)}
  </article>`;
 },
 render(s){
  const samples=s.pins.includes(s.i)?s.pins:s.pins.length===2?[s.i,...s.pins]:[...s.pins,s.i];
  return `<header class="gx-head"><h2>GX–01</h2><span>收音机　/　部件与表面工艺</span></header>
   <div class="gx-cut"><div class="gx-case">
    ${this.plate()}
    ${this.parts.map(([name],j)=>{
     const fixed=s.pins.includes(j);
     return action('part:'+j,'<i></i><b>0'+(j+1)+(fixed?ic('Check'):'')+'</b>',s.i===j,'gx-zone z-'+j,'0'+(j+1)+' '+name+(fixed?'，已固定':''));
    }).join('')}
   </div></div>
   <section class="gx-samples" data-count="${samples.length}" data-replacing="${s.replacing}" aria-label="工艺近景" aria-live="polite">
    ${samples.map(j=>this.sample(s,j)).join('')}
   </section>`;
 },
 act(s,op,n,r){
  if(op==='part'){s.i=n;s.replacing=false}
  if(op==='pin'){
   if(s.pins.length===2&&!s.pins.includes(s.i))s.replacing=!s.replacing;
   else toggleChoice(s.pins,s.i);
  }
  if(op==='replace'){s.pins[s.pins.indexOf(n)]=s.i;s.replacing=false}
  if(op==='remove')toggleChoice(s.pins,n);
  if(op!=='part'){
   requestAnimationFrame(()=>{if(r.contains(document.activeElement))document.activeElement.scrollIntoView({block:'nearest'})});
   return s.replacing?'replace:'+s.pins[0]:'pin';
  }
 },
 key(s,e,r){
  if(e.key==='Escape'&&s.replacing){
   e.stopPropagation();e.preventDefault();$('[data-choice=pin]',r).click();return true;
  }
  if(!e.target.matches('.gx-zone'))return false;
  const k={ArrowDown:1,ArrowUp:-1,ArrowRight:1,ArrowLeft:-1}[e.key];
  if(k&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault();e.stopPropagation();
   const next=(Number(e.target.dataset.choice.split(':')[1])+k+5)%5;
   $('[data-choice="part:'+next+'"]',r).click();
   document.activeElement.scrollIntoView({block:'nearest'});return true;
  }
 }
});

// Instance: swiss-edit|travel habitat form ridge tide line still city
defineInstance('swiss-edit',{
 title:'Fotografie 建筑摄影作品集',icon:'Camera',tip:'从项目索引按建筑类型或地点选一组作品，向下读到室内。委托和用图草稿按项目分别保留在本页。',
 typeSamples:['.foto-shot p','.foto-meta small'],
 // In cover order. Each contact sheet follows the walk from site to interior.
 projects:[
  ['马拉喀什','美术馆',2025,
   ['退到荒坡上，才看得清圆厅比围墙高出多少。','沙色长墙横跨荒野，圆厅从右侧升起'],
   ['斜影划过墙角','仰拍一座厚重的拱门，弧形外墙衬着蓝天'],
   ['拱洞里的方门','透过阴影下的拱门望向中庭尽头的方形门洞'],
   ['等到天光落上长凳，墙面的弧度也显了出来。','圆厅顶部开口，斜射的阳光照亮木凳的一端']],
  ['采尔马特','山舍',2025,
   ['日出时，山谷还在阴影里。木屋的方窗先亮了起来。','雪峰与雾谷前，深色木屋立在山坡上'],
   ['映着雪峰的山墙','山墙的方窗倒映远处金色雪峰'],
   ['岩石旁的门廊','浅木门内收，门廊靠着一块巨石'],
   ['从窗外移到桌边，玻璃上的倒影成了眼前的雪山。','方窗框住雪峰，窗下的木桌上摆着两只杯子']],
  ['芒通','海滨别墅',2024,
   ['从高处向下拍，海平线退出了画面。白帆正驶过岬角。','橙色别墅坐落在岬角的伞松下，远处一叶白帆'],
   ['伞松投下的影子','深绿色百叶窗嵌在有树影的赭色外墙上'],
   ['石阶尽头的拱门','沿着海边石阶走向绿色木门'],
   ['推开露台的门，等海风把白纱吹进客厅，再按快门。','白色窗纱在皮椅旁扬起，远处可见伞松与海面']],
  ['杭州','茶厂',2024,
   ['沿着茶垄绕到对面，整条屋脊才从山坡后露出来。','狭长的木结构茶厂横卧在晨雾下的茶园里'],
   ['沿坡伸展的长檐','茶垄上方，木格移门沿着长檐一字排开'],
   ['山墙下的移门','石径通向山墙正中敞开的木门'],
   ['把机位降到竹匾的高度。桌上摊开的新茶背后，正是采茶的山坡。','盛着茶叶的竹匾摆满两排长桌，木格窗外是茶园']],
  ['京都','庭院客舍',2023,
   ['从树荫下望过去，落地窗里的一盏纸灯格外清楚。','苔庭深处，整面玻璃后亮着一盏纸灯'],
   ['清水混凝土墙','树影洒在混凝土上，玻璃映着树冠'],
   ['穿过苔庭','石板路沿混凝土墙通向窄木门'],
   ['坐在沙发上回望，第一张照片里的树干刚好贴着窗框。','纸灯旁的沙发和矮桌面向铺满青苔的庭院']],
  ['上海','独立影院',2023,
   ['雨停后我留在路口，等一辆单车骑进玻璃窗的倒影。','黄衣骑手掠过雨后的街口，旧厂房底层透出青绿灯光'],
   ['沿街的玻璃转角','红砖建筑转角处的雨棚下是一整面玻璃窗'],
   ['红雨棚下','两扇玻璃门向外敞开，里面是弧形接待台'],
   ['试映时只开了壁灯。从银幕这一侧看，放映窗的一束光落在最后一排上方。','空放映厅里，光束从成排的红色座椅上方穿过']]
 ],
 start:()=>({i:0,letter:-1,drafts:{}}),
 adopt(s,m){if(m.n!=null){s.i=m.n%spreads.length;s.letter=-1}},
 draft(s){
  const title=spreads[s.i][1],key=s.i+'-'+s.letter;
  return s.drafts[key]??(s.letter===0?
   '林序，你好！\n\n我们想邀请你拍摄位于＿＿的＿＿，计划在＿＿拍摄，照片用于＿＿。参考你的《'+title+'》，这次希望重点记录＿＿。请问档期和报价如何？':
   '林序，你好！\n\n我们想在＿＿刊登《'+title+'》中的第＿＿幅作品。预计于＿＿发布，使用范围为＿＿。请告知授权条件、费用和署名方式。');
 },
 render(s){
  const [name,title]=spreads[s.i],[city,type,year,...notes]=this.projects[s.i];
  const shot=j=>{
   const place=['场址','立面','入口','室内'][j],[note,description]=notes[j];
   return `<figure class="foto-shot foto-shot-${j}">
     <figcaption><b>0${j+1}</b><strong>${place}</strong><p>${note}</p></figcaption>
     <span class="foto-print" style="background-position:${j%2*100}% ${j>1?100:0}%" role="img" aria-label="${description}"></span></figure>`;
  };
  const rows=spreads.map(([label,,image],j)=>{
   const [location,kind,date]=this.projects[j];
   return `<button type="button" data-choice="project:${j}"${j===s.i?' aria-current="true"':''}>
    <b>0${j+1}</b>${scenePhoto(image)}<strong>${label}.</strong><span>${kind}</span><span>${location}</span><time>${date}</time>${ic('ArrowUpRight')}</button>`;
  }).join('');
  const draft=s.letter>=0?this.draft(s):'';
  return `<header class="foto-head"><b>Fotografie</b><span>林序　建筑摄影</span>
    <button type="button" data-foto="index">项目索引 ${ic('ArrowDown')}</button>
    <button type="button" data-foto="contact">委托联系 ${ic('ArrowDown')}</button></header>
   <article class="foto-series" style="--photo:var(--media-${name.toLowerCase()})">
    <div class="foto-title"><h2 tabindex="-1">${name}.</h2>
      <div class="foto-meta"><strong>${title}</strong><small>${city}　/　${type}　/　${year}</small></div></div>
    ${shot(0)}<div class="foto-pair">${shot(1)}${shot(2)}</div>${shot(3)}
    <div class="foto-end"><div><b>${name}.</b><strong>${title}</strong></div>
     <button type="button" data-foto="inquiry" aria-label="就《${title}》联系林序">联系林序 ${ic('ArrowDown')}</button></div>
   </article>
   <section class="foto-index"><h3 tabindex="-1">项目索引</h3>${rows}</section>
   <section class="foto-contact"><h3 tabindex="-1">委托联系</h3>
    <div><strong>林序　建筑摄影师</strong><p>承接竣工摄影和建筑专题拍摄，也可洽谈单幅作品的刊载授权。</p>
     <p>studio@linxu.example <small>示例邮箱</small></p>
     <div class="foto-letters">${choices(['拟拍摄委托信','拟用图申请'],s.letter,'letter')}</div>
     ${s.letter<0?'':`<div class="foto-draft"><label>以《${title}》为参考 · 本地草稿<textarea data-adjust="draft" rows="5">${esc(draft)}</textarea></label>
      <div><button type="button" data-foto="copy"${draft.trim()?'':' disabled'}>复制正文</button>
      ${action('hide','收起')}<output></output></div></div>`}</div></section>`;
 },
 adjust(s,k,v,r){
  s.drafts[s.i+'-'+s.letter]=v;
  $('[data-foto=copy]',r).disabled=!v.trim();
  $('output',r).textContent='';
 },
 act(s,op,n,r){
  if(op==='project'){s.i=n;s.letter=-1}
  if(op==='letter')s.letter=n;
  if(op==='hide'){const previous=s.letter;s.letter=-1;return 'letter:'+previous}
  queueMicrotask(()=>{
   if(!r.isConnected)return;
   const first=op==='project';
   const target=$(first?'h2':'textarea',r);
   if(!target)return;
   target.focus({preventScroll:true});
   $(first?'.foto-head':'.foto-contact',r).scrollIntoView({block:'start'});
  });
 },
 bind(s,r){
  r.addEventListener('click',async event=>{
   const target=event.target.closest('[data-foto]')?.dataset.foto;
   if(!target)return;
   if(target==='copy'){
    const text=$('textarea',r),status=$('output',r),value=text.value;
    try{
     await navigator.clipboard.writeText(value);
     if(text.value===value)status.textContent='正文已复制';
    }catch{
     if(!text.isConnected||text.value!==value)return;
     text.select();status.textContent='已选中正文，请手动复制';
    }
    return;
   }
   const heading=$('.foto-'+(target==='inquiry'?'contact':target)+' h3',r);
   heading.focus({preventScroll:true});
   heading.scrollIntoView({block:'start'});
  });
 }
});

// Instance: uber
defineInstance('uber',{
 title:'地图叫车与接驾',icon:'Map',tip:'选目的地、上车点和车型，模拟叫车。跟踪车辆接近上车点，随时可以改点或取消。',
 stops:['青园站','青园路口'],
 cars:['经济型','舒适型'],
 start:()=>({to:0,mode:2,pickup:0,car:0,step:-1,panel:''}),
 adopt(s,m){if(m.n!=null)s.to=m.n%3;s.mode=m.local?.mode??2;s.step=-1;s.panel=''},
 route(s){
  const [name,address,distance,minutes,pin,path]=guides[s.to];
  const base=[16,22,11][s.to];
  if(!s.pickup)return {name,address,distance,minutes,pin,base,origin:[88,245],route:path};
  const [meters,times,price,route]=[
   ['1.4 km',[18,7,5],14,'M154 212V143L252 116L332 151L407 69'],
   ['2.1 km',[28,11,8],19,'M154 212L237 247L344 213L435 236'],
   ['800 m',[11,5,3],10,'M154 212L154 143L153 80']
  ][s.to];
  return {name,address,distance:meters,minutes:times,pin,base:price,origin:[154,212],route};
 },
 map(s,trip){
  const {to,mode,pickup,step}=s,on=step>=0;
  const position=([x,y])=>'left:'+x/5.2+'%;top:'+y/3.2+'%';
  const marker=(key,text,cls,coords)=>on||s.panel?
    '<span class="'+cls+'" style="'+position(coords)+'">'+text+'</span>':
    '<button type="button" class="'+cls+'" style="'+position(coords)+'" data-choice="map-'+key+'" aria-label="更换'+(key==='to'?'目的地':mode===2?'上车点':'出发点')+'，当前为'+text+'">'+text+'</button>';
  const [x,y]=trip.pin;
  const approach=pickup?[[237,247],[194,229],trip.origin]:[[54,159],[71,202],trip.origin];
  const prev=approach[Math.max(0,step-1)];
  return `<div class="ride-map canvas-graphic" data-to="${to}" data-pickup="${pickup}" data-active="${on}">
    ${routeMap(to,mode,-1,'mono',false,trip)}
    ${marker('pickup',this.stops[pickup],'ride-spot',trip.origin)}
    ${marker('to',trip.name,'ride-destination',[x,y-34])}
    ${on?`<span class="ride-car" aria-hidden="true" style="${position(approach[step])};--from-x:${prev[0]/5.2}%;--from-y:${prev[1]/3.2}%"></span>`:''}
  </div>`;
 },
 picker(s,trip){
  const kind=s.panel,heading={to:'目的地',pickup:s.mode===2?'上车点':'出发点',car:'车型'}[kind];
  const options=kind==='to'?guides.map(row=>row.slice(0,2)):
    kind==='pickup'?this.stops.map((v,i)=>[v,i?'青园路与小河街交叉口':'地铁站东口']):
    this.cars.map((v,i)=>[v,'¥'+(trip.base+i*9)]);
  return `<div class="ride-picker"><header class="case-row"><h2>选择${heading}</h2>${action('dismiss','返回')}</header>
   ${options.map(([label,detail],i)=>action('pick-'+kind+':'+i,'<b>'+label+'</b><span>'+detail+'</span>'+(s[kind]===i?ic('Check'):''),s[kind]===i)).join('')}
  </div>`;
 },
 render(s){
  const {mode,pickup,car,step}=s,trip=this.route(s),{name,minutes,distance,base}=trip;
  const start=this.stops[pickup],fare='¥'+(base+car*9),ride=mode===2,chevron=ic('ChevronDown');
  const via=ride?'上车点':'出发点';
  const field=(key,label,value)=>action(key,'<small>'+label+'</small><b>'+value+chevron+'</b>',null,'','更换'+label+'，当前为'+value);
  const drawer=s.panel?this.picker(s,trip):step>=0?
    `<header class="case-row" role="status"><h2>${['正在接驾','即将到达','车辆已到'][step]}</h2><small>${['约 3 分钟','约 1 分钟',start][step]}</small></header>
     <div class="ride-receipt"><p>${this.cars[car]}　·　${start} → ${name}</p><b>预估 ${fare}</b></div>
     <div class="ride-action">${action('cancel','取消并修改')}${action('step',step===2?'结束模拟':'查看接驾进度')}</div>`:
    `<header class="case-row"><h2>${action('to',name+chevron,null,'','更换目的地，当前为'+name)}</h2>
     <small role="status">${distance} · ${transit[mode]} ${minutes[mode]} 分钟</small></header>
     <div class="ride-modes" role="group" aria-label="出行方式">${choices(transit,mode,'mode')}</div>
     <div class="ride-select">${field('pickup',via,start)}${ride?field('car','车型与预估费用',this.cars[car]+'　'+fare):''}</div>
     <div class="ride-action">${ride?action('step','确认模拟叫车'):action('ride','切换到叫车')}</div>`;
  return this.map(s,trip)+'<div class="ride-drawer">'+drawer+'</div>';
 },
 act(s,op,n){
  const from=op.replace(/^map-/,'');
  if(['pickup','car','to'].includes(from)){
   s.panel=from;
   return 'pick-'+from+':'+s[from];
  }
  if(op==='dismiss'||op.startsWith('pick-')){
   const key=s.panel;
   if(op!=='dismiss')s[key]=n;
   s.panel='';return key;
  }
  if(op==='mode')s.mode=n;
  if(op==='ride'){s.mode=2;return 'car'}
  if(op==='step')s.step=s.step===2?-1:s.step+1;
  if(op==='cancel'){s.step=-1;return 'pickup'}
 },
 key(s,e,root){
  if(!s.panel||e.key!=='Escape')return false;
  e.stopPropagation();e.preventDefault();$('[data-choice=dismiss]',root).click();return true;
 }
});

// Instance: candy
defineInstance('candy',{
 title:'夏日音乐节选票',icon:'Music',tip:'按日期查看乐队和演出时间，选择人数生成入场卡预览。返回可以改场次和人数。',
 start:()=>({i:0,n:1,issued:false}),
 adopt(s,m){s.i=m.n%5;s.issued=false},
 render(s){
  const i=s.i,cost=[168,198,188,158,208][i],groups=[['泡泡宇宙','汽水乐团','霓虹巴士'],['夏日放映','桃子电台','纸飞机'],['小岛漫游','宇航员','海盐公路'],['流星小队','向晚','蓝莓之夜'],['阳光跳水台','踢踏雨','云朵船']][i];
  return `<section class="soda-art">${festivalStar(i)}<h2>POP<br>WAVE!</h2><b>滨水公园　夏日音乐节</b></section>
    <section class="soda-desk case-stack">
     <div class="case-row"><h3>${s.issued?'入场卡预览':'选场次'}</h3><small>08 / ${16+i}　露天舞台</small></div>
     ${s.issued?'':`<div class="soda-days">${choices(['16 日','17 日','18 日','19 日','20 日'],i,'day')}</div>`}
     <ol>${groups.map((v,j)=>`<li class="case-row"><b>${v}</b><time>${17+j*2}:30</time></li>`).join('')}</ol>
     <div class="case-row"><strong>¥ ${cost*s.n}</strong>${s.issued?'<span>'+s.n+' 人 · 仅供预览</span>':`<div class="case-wrap">${action('less','−',null,'','减少人数',s.n===1)}<b>${s.n} 人</b>${action('more','＋',null,'','增加人数',s.n===4)}</div>`}</div>
     ${action(s.issued?'edit':'issue',s.issued?'修改选票':'预览入场卡　→',null,'soda-go')}</section>`;
 },
 act(s,op,n){
  if(op==='day')s.i=n;
  if(op==='more'||op==='less')s.n+=op==='more'?1:-1;
  if(op==='issue'||op==='edit'){s.issued=op==='issue';return s.issued?'edit':'issue'}
 }
});

// Instance: riso
defineInstance('riso',{
 title:'印刷市集海报打样',icon:'Printer',tip:'对照单版和合印，校准红版。留样后可继续调整，恢复满意的版本并导出 SVG。',
 start:()=>({x:1,i:0,proof:null}),
 adopt(s,m){s.x=m.value??1},
 render(s){
  const marks='<path d="M312 26h16m-8-8v16M28 427h16m-8-8v16" stroke-width="2.3" fill="none"/>';
  const print=`<svg data-print="" viewBox="0 0 360 440" xmlns="http://www.w3.org/2000/svg" aria-label="市集印稿" role="img">
    <rect width="360" height="440" fill="#f7ecd2"/>
    <defs><pattern id="riso-weave" patternUnits="userSpaceOnUse" width="4" height="4"><circle r=".9" cx="1" cy="1" fill="#273784"/></pattern></defs>
    <g fill="#f45842" style="mix-blend-mode:multiply" transform="translate(${s.x*3} 0)" opacity="${s.i===1?0:1}"><g stroke="#f45842">${marks}</g><circle cx="219" cy="239" r="107"/><path d="M29 46h118v9H29zM29 376h300v10H29z"/></g>
    <g fill="#243a86" style="mix-blend-mode:multiply" opacity="${s.i===2?0:1}"><g stroke="#243a86">${marks}</g><circle cx="125" cy="239" r="102" fill="url(#riso-weave)"/>
    <text x="29" y="37" font-family="Arial" font-weight="bold" font-size="16">02—09　 PRINT FAIR</text><text font-family="Arial" font-weight="900" font-size="115" letter-spacing="-9"><tspan x="20" y="160">Riso</tspan><tspan x="20" y="341">club.</tspan></text>
    <text x="28" y="413" font-size="15">独立印刷市集　／　二号仓库</text></g></svg>`;
  return `<div class="proof-paper">${print}</div><section class="case-stack"><small>02 / 09　独立印刷市集</small><h2>海报打样</h2>
   <div class="case-wrap">${choices(['合印','靛蓝','朱红'],s.i,'layer')}</div>
   <div class="case-row">红版偏移 ${action('minus','−',null,'','红版左移',s.x<=-8)}<output aria-live="polite">${s.x} mm</output>${action('plus','＋',null,'','红版右移',s.x>=8)}</div>
   <div class="case-wrap">${action('proof','留样')}${action('restore',s.proof===null?'尚无留样':'恢复 '+s.proof+' mm',null,'','恢复留样',s.proof===null)}</div>
   ${action('export','导出'+['合印','靛蓝版','朱红版'][s.i]+' SVG',null,'press-save')}</section>`;
 },
 act(s,op,n,r){
  if(op==='layer')s.i=n;
  if(op==='minus'||op==='plus'){s.x+=op==='minus'?-1:1;s.i=0}
  if(op==='proof')s.proof=s.x;
  if(op==='restore'){s.x=s.proof;s.i=0}
  if(op==='export')savePrint(r);
 }
});

// Instance: mesh
defineInstance('mesh',{
 title:'Flow 睡眠声景 · 产品首页',icon:'Moon',tip:'选择一种声景试听。拖动光心混合雨声与海浪，也可以打开「混音与定时」分别调节。倒计时结束或离开页面会停止播放。',
 typeSamples:['.flow-lead p,.flow-mix label span','.flow-top button'],
 levels:[[76,24],[84,74],[21,58]],
 start(){
  const [x,y]=this.levels[0];
  return {i:0,x,y,time:1,left:1800,until:0,silent:false,mixer:false};
 },
 adopt(s,m){
  s.i=m.n;
  [s.x,s.y]=m.source?m.source.map(n=>Math.round(n*100)):this.levels[m.n];
  if(m.duration!=null){s.time=m.duration;s.left=(s.time+1)*900}
 },
 clock(t){return [Math.floor(t/60),t%60].map(v=>String(v).padStart(2,'0')).join(':')},
 // The short peaks and the broad swell follow the two independent levels.
 wave(x,y){
  return Array.from({length:45},(_,i)=>{
   const t=i/44,h=1+Math.sin(Math.PI*t)*(y*(.5+Math.sin(i*2.2)*.38)*Math.sin(t*7)**2+x*(.75+.25*Math.cos(i*2.7))*Math.sin(t*4)**4)*10;
   return 'M'+(i*3+1)+' '+(12-h).toFixed(1)+'V'+(12+h).toFixed(1);
  }).join('');
 },
 render(s){
  const names=['暮色','潮汐','深夜'];
  const intro='<h2>枕着雨声和海浪<br>慢慢入睡</h2><p>自由混合两种自然声，定时自动关闭。</p>';
  const mix=`<h2>混音与定时</h2>
    ${['雨声','海浪'].map((label,j)=>`<label><span>${label}</span>${slider(j?'sea':'rain',label,j?s.x:100-s.y)}<output>${j?s.x:100-s.y}%</output></label>`).join('')}
    <div class="flow-time" role="group" aria-label="定时关闭">${choices(['15 分','30 分','45 分'],s.time,'timer')}${action('reset','重置')}</div>`;
  const orbits=`<svg class="flow-orbits" viewBox="0 0 320 260" aria-hidden="true">${fills(15,i=>`<ellipse cx="160" cy="130" rx="${108+i*3.5}" ry="${45+i*3.1}" transform="rotate(${i*5-56} 160 130)"/>`)}</svg>`;
  return `<div class="flow-space" data-sky="${s.i}" style="--x:${s.x}%;--y:${s.y}%;--spin:${(s.x-s.y)/2}">
    <header class="flow-top"><strong>flow.</strong><div role="group" aria-label="选择声景">${choices(names,s.i,'preset')}</div></header>
    <div class="flow-intro">
     <section class="${s.mixer?'flow-mix':'flow-lead'}">${s.mixer?mix:intro}</section>
     <div class="flow-actions">${action('play',ic(s.until?'Pause':'Play','filled')+(s.until?'暂停试听':'开始试听'),!!s.until,'flow-play')}
      ${action('mixer',ic(s.mixer?'Check':'SlidersHorizontal')+(s.mixer?'完成':'混音与定时'),s.mixer)}</div>
     ${s.silent?'<p role="status">无法播放声音，请允许音频后重试。</p>':''}
    </div>
    <div class="flow-visual"><div class="flow-field-area">${orbits}${action('point','<i aria-hidden="true">✦</i>',null,'flow-art drag-plane','拖动光心调节声景，方向键微调')}</div>
     <div class="flow-dial"><svg viewBox="0 0 134 24" aria-hidden="true"><path d="${this.wave(s.x/100,1-s.y/100)}"/></svg><output role="timer" aria-label="剩余时间">${this.clock(s.left)}</output></div>
    </div>
   </div>`;
 },
 act(s,k,n,r){
  if(k==='preset'){s.i=n;[s.x,s.y]=this.levels[n]}
  if(k==='mixer')s.mixer=!s.mixer;
  if(k==='timer'||k==='reset'){
   if(k==='timer')s.time=n;
   s.left=(s.time+1)*900;
   s.until=k==='timer'&&s.until?Date.now()+s.left*1000:0;
  }
  if(k==='point')s.x=s.x>70?20:s.x+20;
  if(k==='play'){
   s.silent=false;
   if(!s.left)s.left=(s.time+1)*900;
   s.until=s.until?0:Date.now()+s.left*1000;
  }
  r.updateMix?.();
 },
 move(s,r,x,y){
  s.x=Math.round(caseLimit(x));s.y=Math.round(caseLimit(y));
  const t=$('.flow-space',r).style;t.setProperty('--x',s.x+'%');t.setProperty('--y',s.y+'%');t.setProperty('--spin',(s.x-s.y)/2);
  $('.flow-dial path',r).setAttribute('d',this.wave(s.x/100,1-s.y/100));
  $$('label',r).forEach((el,i)=>{const v=i?s.x:100-s.y;$('input',el).value=v;$('output',el).textContent=v+'%'});
  r.updateMix?.();
 },
 adjust(s,k,v,r){this.move(s,r,k==='sea'?v:s.x,k==='rain'?100-v:s.y)},
 key(s,e,r){if(e.target.closest('.flow-art'))return caseArrows(e,k=>this.move(s,r,s.x+(/Left|Right/.test(e.key)?k*2:0),s.y+(/Up|Down/.test(e.key)?-k*2:0)))},
 bind(s,r){
  let ctx,gains;
  const stop=()=>{if(ctx){ctx.close().catch(()=>{});ctx=null}gains=null};
  const failed=()=>{s.until=0;s.silent=true;stop();caseRedraw(r,this,s,'play')};
  r.updateMix=()=>{
   if(!s.until){stop();return}
   try{
    if(!ctx){
     const audio=ctx=new AudioContext();
     audio.resume().catch(()=>{if(ctx===audio)failed()});
     gains=[3000,330].map((hz,i)=>{
      const buffer=audio.createBuffer(1,audio.sampleRate*8,audio.sampleRate),wave=buffer.getChannelData(0);
      for(let j=0;j<wave.length;j++)wave[j]=(Math.random()*2-1)*(i?.62+.37*Math.cos(j*Math.PI*2/wave.length):1);
      const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
      source.buffer=buffer;source.loop=true;filter.frequency.value=hz;gain.gain.value=0;
      source.connect(filter).connect(gain).connect(audio.destination);source.start();return gain;
     });
    }
    gains.forEach((g,i)=>g.gain.setTargetAtTime(i?s.x*.003:(100-s.y)*.0013,ctx.currentTime,.06));
   }catch{failed()}
  };
  caseDrag(r,'.flow-art',{start:d=>d.old=[s.x,s.y],move:d=>this.move(s,r,d.u,d.v),end:(d,c)=>{if(c)this.move(s,r,...d.old)}});
  const timer=setInterval(()=>{
   if(!s.until)return;
   s.left=Math.max(0,Math.ceil((s.until-Date.now())/1000));
   if(!s.left){stop();s.until=0;caseRedraw(r,this,s);return}
   $('.flow-dial output',r).textContent=this.clock(s.left);
  },250);
  const pause=()=>{stop();s.until=0;caseRedraw(r,this,s)};
  window.addEventListener('pagehide',pause);
  return ()=>{window.removeEventListener('pagehide',pause);clearInterval(timer);s.until=0;stop();delete r.updateMix};
 }
});

// Instance: flat
defineInstance('flat',{
 title:'往返航班选座',icon:'Plane',tip:'按航段选座，查看靠窗或靠过道的位置。确认后可以回到原航段改座。',
 blocked:[[6,8,11,15,19],[1,3,8,9,15]],
 start:()=>({leg:0,seats:[0,23],saved:[0,23],fromCard:[]}),
 adopt(s,m){
  s.leg=m.n;
  m.seats?.forEach((code,j)=>{
   if(code===(s.fromCard[j]??['12A','15F'][j]))return;
   const place=(Number(code.slice(0,-1))-12)*6+'ABCDEF'.indexOf(code.at(-1));
   if(!this.blocked[j].includes(place)){s.seats[j]=place;s.fromCard[j]=code}
  });
 },
 render(s){
  const i=s.leg,place=s.seats[i],code=n=>(12+Math.floor(n/6))+'ABCDEF'[n%6],blocked=this.blocked[i],info=['靠窗','中间','靠过道','靠过道','中间','靠窗'];
  return `<section class="leg-info"><div class="case-wrap">${choices(['去程','回程'],i,'leg')}</div><small>Airway　/　${i?'06.28　16:10 – 17:40':'06.22　09:30 – 13:00'}</small>
   <h2>${i?'OSA':'SHA'} ${ic('Plane')} ${i?'SHA':'OSA'}</h2><p>${i?'大阪　→　上海':'上海　→　大阪'}　 ·　经济舱</p>
   <div role="status">已确认　<b>${code(s.saved[i])}</b></div></section>
   <section class="seat-plan case-stack"><div class="case-row"><h3>选择座位</h3><small>× 已占用</small></div>
   <div class="seat-cabin"><div class="seat-edges"><span>靠窗</span><span>过道</span><span>靠窗</span></div>
   <div class="seat-grid">${Array.from({length:24},(_,j)=>(j%6===3?'<span>'+(12+Math.floor(j/6))+'</span>':'')+action('pick:'+j,blocked.includes(j)?'×':j===place?'✓':'ABCDEF'[j%6],place===j,'',code(j)+info[j%6]+(blocked.includes(j)?'，已占用':''),blocked.includes(j))).join('')}</div></div>
   <div class="case-row"><b>${code(place)}　${info[place%6]}</b>${action('confirm',place===s.saved[i]?'已确认':'确认改座',null,'leg-save','',place===s.saved[i])}</div></section>`;
 },
 act(s,op,n){
  if(op==='leg')s.leg=n;
  if(op==='pick')s.seats[s.leg]=n;
  if(op==='confirm'){s.saved[s.leg]=s.seats[s.leg];return 'pick:'+s.saved[s.leg]}
 }
});

// Instance: dark
defineInstance('dark',{
 title:'工作室资产与区间对账',icon:'Wallet',tip:'点选曲线查看三个账户的合计。固定基准再选另一点，展开区间流水，逐笔核对收支与交易后的余额。',
 // June opening balances and postings are integer cents. Each point is an inclusive cutoff.
 accounts:['经营账户','项目专款','备用金'],
 opening:[1322500,803625,331500],
 postings:[
  [2,'09:25',2,-82000,'设备租赁','光影器材'],
  [4,'11:20',0,75600,'销售入账','线上商店'],
  [6,'15:40',1,104000,'项目预付款','山野书店'],
  [8,'10:35',0,-148000,'工作室租金','河岸空间'],
  [10,'14:50',1,-64000,'打样费用','新页印务'],
  [11,'16:10',0,82000,'版权许可','旅行月刊'],
  [13,'10:05',1,96000,'项目预付款','夏日音乐节'],
  [15,'09:20',0,-24000,'快递费用','工作室月结'],
  [16,'13:55',1,-178000,'制作费用','山野书店 · 夏季展陈'],
  [19,'17:20',1,60000,'设计稿酬','湖畔剧场'],
  [20,'10:15',0,-81583,'材料采购','彩纸仓库'],
  [21,'14:30',2,20000,'押金退回','光影器材'],
  [23,'11:10',0,-190800,'印刷费用','新页印务'],
  [24,'16:40',0,52000,'销售入账','线上商店'],
  [25,'10:40',1,68000,'设计稿酬','山野书店'],
  [26,'12:30',0,-75000,'场地费用','河岸影棚'],
  [27,'14:25',1,38000,'项目尾款','湖畔剧场'],
  [28,'09:10',0,-69000,'软件订阅','工作室许可'],
  [29,'11:35',0,119000,'照片授权','旅行月刊'],
  [30,'03:20',0,-42100,'云存储费','工作室年度续费'],
  [30,'06:10',1,126000,'插画结款','山野书店'],
  [30,'09:45',2,-31600,'设备租赁','光影器材'],
  [30,'14:38',1,426283,'项目尾款','夏日音乐节'],
  [30,'18:20',0,-45200,'场地费用','河岸影棚'],
  [30,'20:50',0,112000,'照片授权','山川画报'],
  [30,'23:45',1,62000,'设计稿酬','湖畔剧场']
 ],
 money(cents){return (cents/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})},
 ledger(period){
  const date=d=>'06.'+String(d).padStart(2,'0'),pockets=this.opening.slice(),sum=()=>pockets.reduce((a,b)=>a+b,0);
  const rows=this.postings.map(([day,time,account,amount,name,payer],id)=>{
   pockets[account]+=amount;
   return {id,day,time,date:date(day),account,amount,name,payer,pockets:pockets.slice(),total:sum()};
  });
  const points=Array.from({length:period===2?30:7},(_,j)=>{
   const day=period===0?30:j+(period===1?24:1),time=period===0?String(j*4).padStart(2,'0')+':00':'24:00';
   const count=rows.filter(row=>row.day<day||row.day===day&&row.time<=time).length;
   const balances=rows[count-1]?.pockets||this.opening;
   return {label:period===0?time:date(day),count,balances,total:balances.reduce((a,b)=>a+b,0)};
  });
  const low=Math.min(...points.map(p=>p.total)),span=Math.max(...points.map(p=>p.total))-low||1;
  for(const p of points)p.height=(p.total-low)/span;
  return {points,rows};
 },
 start:()=>({i:0,p:6,anchor:null,detail:-1,all:false}),
 adopt(s,m){this.act(s,'period',m.n);if(m.probe!=null)s.p=m.probe},
 render(s){
  const {points,rows}=this.ledger(s.i),last=points.length-1,ref=s.anchor??0,p=points[s.p],base=points[ref];
  const reverse=s.p<ref,change=p.total-base.total,first=reverse?p:base,end=reverse?base:p;
  const entries=rows.slice(first.count,end.count).reverse(),colors=['#5be1b7','#879bff','#e7ba73'];
  const money=v=>this.money(v),sign=v=>(v<0?'−':v>0?'+':'')+money(Math.abs(v));
  const dots=points.map(({height},i)=>[6+i*348/last,124-height*104]);
  const axis=j=>j===s.p?`<b>${points[j].label}</b>`:`<small>${points[j].label}</small>`;
  return `<header class="case-row"><h2>工作室资产</h2><div role="group" aria-label="统计周期">${choices(['1 天','1 周','1 月'],s.i,'period')}</div></header>
   <div class="track-main"><section>
    <small>账户总额　/　USD　·　${s.i===0?'06.30 ':''}${p.label}</small><strong class="track-money">$${money(p.total)}</strong>
    <div class="track-foot case-row"><span role="status">${base.label} → ${p.label} <b class="${change<0?'debit':''}">${sign(change)}</b></span>${action('hold',s.anchor===null?'固定基准':'取消对照',s.anchor!==null)}</div>
    <div class="track-line${s.i===2?' track-month':''}" role="group" aria-label="余额曲线，使用方向键逐点查看">
     <svg viewBox="0 0 360 145" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="accountFog" x2="0" y2="1"><stop stop-color="#4be7b8" stop-opacity=".32"/><stop offset="1" stop-color="#4be7b8" stop-opacity="0"/></linearGradient></defs>
      <path d="M0 26H360M0 71H360M0 116H360" stroke="#364044" stroke-dasharray="2 3"/>
      <path d="M${dots.join(' L')}V145H6Z" fill="url(#accountFog)"/>
      <polyline points="${dots.join(' ')}" fill="none" stroke="#57e5bb" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      ${s.anchor!==null?`<path d="M${dots[ref][0]} 0V145" stroke="#b1a5ff" stroke-dasharray="4 3"/>`:''}
      <path d="M${dots[s.p][0]} 0V145" stroke="#90f3d9" stroke-opacity=".6" stroke-dasharray="2 2"/></svg>
     ${dots.map(([x,y],j)=>`<button style="left:${x/3.6}%;width:${348/last/3.6}%;--y:${y/1.45}%" class="${j===s.anchor?'track-anchor':''}" data-choice="point:${j}" tabindex="${j===s.p?0:-1}" aria-pressed="${j===s.p}" aria-label="${points[j].label} 余额 ${money(points[j].total)}${j===s.anchor?'，基准':''}"><i></i></button>`).join('')}</div>
     <div class="case-row track-time">${axis(0)}${s.i===2?`<div>${action('prev',ic('ChevronLeft')+'前一天',null,'','前一天',!s.p)}${action('next','后一天'+ic('ChevronRight'),null,'','后一天',s.p===last)}</div>`:axis(3)}${axis(last)}</div></section>
    <aside><b>资金分布</b><div class="track-bar">${p.balances.map((v,i)=>`<i style="width:${v/p.total*100}%;background:${colors[i]}"></i>`).join('')}</div>
     ${p.balances.map((v,i)=>`<div class="case-row"><span style="--dot:${colors[i]}">${this.accounts[i]}</span><b>${money(v)}</b></div>`).join('')}</aside></div>
   <section class="track-history"><div class="case-row"><b>区间流水 · ${entries.length} 笔</b><small>${reverse?'按时间正序合计':'净额'} ${sign(end.total-first.total)}</small></div>
    ${entries.slice(0,s.all?entries.length:3).map(({id,date,time,account,amount,name,payer,pockets,total})=>{
      const open=s.detail===id;
      return action('entry:'+id,`<small>${s.i===0?time:date}</small><b>${name}</b><span>${this.accounts[account]}</span><strong>${sign(amount)}</strong>${ic(open?'ChevronUp':'ChevronDown')}`,open,amount>0?'credit':'')+
       (open?`<p><time>${date} ${time}</time><span>${payer} · ${this.accounts[account]}${amount>0?'入账':'支付'}</span><span>账户余额 $${money(pockets[account])}</span><span>交易后总额 $${money(total)}</span></p>`:'');
    }).join('')}
    ${!entries.length?`<p>${s.p===ref?'请选择另一个时间点查看区间收支。':'这段时间没有收支，账户总额未变。'}</p>`:''}
    ${entries.length>3?action('more',s.all?'收起流水':'查看全部 '+entries.length+' 笔',s.all,'track-more'):''}</section>`;
 },
 act(s,k,n,root){
  if(k==='period'){s.i=n;s.p=s.i===2?29:6;s.anchor=null}
  if(k==='point')s.p=n;
  if(k==='prev'||k==='next')s.p+=k==='prev'?-1:1;
  if(k==='hold')s.anchor=s.anchor==null?s.p:null;
  if(k==='more')s.all=!s.all;
  else if(k!=='entry')s.all=false;
  s.detail=k==='entry'&&s.detail!==n?n:-1;
  if(k==='more'&&s.all){
   const {points}=this.ledger(s.i);
   return 'entry:'+(points[Math.max(s.p,s.anchor??0)].count-4);
  }
  if(k==='more'||s.detail!==-1)requestAnimationFrame(()=>{
   root.querySelector(k==='more'?'.track-more':'.track-history p')?.scrollIntoView({block:'nearest'});
  });
  if(k==='prev'&&!s.p||k==='next'&&s.p===29)return 'point:'+s.p;
 },
 key(s,event,root){
  if(!event.target.closest('.track-line'))return;
  const last=s.i===2?29:6,index={ArrowLeft:s.p-1,ArrowRight:s.p+1,Home:0,End:last}[event.key];
  if(index==null)return;
  event.preventDefault();
  root.querySelector('[data-choice="point:'+caseLimit(index,0,last)+'"]').click();
 }
});

// Instance: retro
defineInstance('retro',{
 title:'桌面记事本',icon:'Monitor',tip:'打开文稿，在光标处插入日期，用保存键或 Ctrl + S 暂存到本页。双击标题栏放大窗口，最小化后从任务栏恢复。关闭窗口也能从桌面重开草稿。',
 start:()=>({i:0,down:false,closed:false,max:false,draft:['WEEKEND PLAN\n08:15　Old town\n10:30　Photo walk','PACKING LIST\nCamera\nNotebook'],files:null,message:'',caret:[],reverted:[]}),
 adopt(s,m){
  if(m.app==='pc')return;
  s.max=m.n===1||m.n===2&&m.previous===1;
  if(m.n<2)s.down=s.closed=false;
  if(m.note==null||m.note===s.draft[0])return;
  s.files??=s.draft.slice();
  s.i=0;s.down=false;s.closed=false;s.message='';
  if(s.draft[0]!==s.files[0]&&s.draft[0]!==s.imported&&s.draft[0]!==m.note)s.previous=s.draft[0];
  s.draft[0]=s.imported=m.note;
  s.caret[0]=null;s.reverted[0]=null;
 },
 position(text,at){
  const lines=text.slice(0,at).split('\n');
  return '第 '+lines.length+' 行 · 第 '+(Array.from(lines.at(-1)).length+1)+' 列';
 },
 status(s){
  const i=s.i;
  return s.message||(s.files&&s.files[i]!==s.draft[i]?'未保存':'');
 },
 render(s){
  const names=['Trip.txt','Pack.txt'],i=s.i,large=s.max&&!s.down;
  return `<div class="desk-files" ${large?'hidden':''}>${names.map((v,j)=>action('file:'+j,ic('FileText')+'<span>'+v+'</span>',!s.down&&i===j)).join('')}</div>
    <section class="desk-note" ${s.down?'hidden':''} data-max="${large}">
     <div class="desk-title case-row"><h2>${names[i]}<span> — Notepad</span></h2>
      <div>${action('minimize',ic('Minus'),null,'','最小化')}${action('maximize',ic(s.max?'Minimize2':'Square'),s.max,'',s.max?'还原窗口':'最大化')}${action('dismiss',ic('X'),null,'','关闭窗口，保留草稿')}</div>
     </div>
     <div class="desk-tools">${action('save','保存')+action('undo',s.reverted[i]!=null?'撤回恢复':'恢复',null,'',s.reverted[i]!=null?'找回恢复前的草稿':'恢复到上次保存的文本')+action('stamp','插入日期')+action('cycle','切换文稿')+(i===0&&s.previous!=null?action('swap','切换草稿'):'')}</div>
     <textarea rows="6" data-adjust="text" maxlength="240" spellcheck="false" aria-label="文稿内容">${esc(s.draft[i]).replace(/^\n/,'\n\n')}</textarea>
     <div class="desk-status"><span role="status">${this.status(s)}</span><span class="desk-position">${this.position(s.draft[i],s.caret[i]?.[0]??0)}</span><small>${s.draft[i].length} / 240</small></div>
    </section>
    <div class="desk-bar">${action('home',ic('Monitor')+' 桌面',s.down)}${s.closed?'':action('resume',ic('FileText')+names[i],!s.down)}<time>${ic('Volume2')}10:24 AM</time></div>`;
 },
 adjust(s,k,v,r){
  s.files??=s.draft.slice();s.draft[s.i]=v;s.message='';
  $('.desk-status small',r).textContent=v.length+' / 240';
  const status=$('[role=status]',r),msg=this.status(s);
  if(status.textContent!==msg)status.textContent=msg;
  if(s.reverted[s.i]!=null){
   s.reverted[s.i]=null;
   const undo=$('[data-choice=undo]',r);
   undo.textContent='恢复';undo.setAttribute('aria-label','恢复到上次保存的文本');
  }
 },
 act(s,k,n,r){
  const field=$('textarea',r),wasTyping=document.activeElement===field;
  if(!s.down&&(field.dataset.visited||field.selectionEnd||s.caret[s.i]))s.caret[s.i]=[field.selectionStart,field.selectionEnd,field.scrollTop];
  s.files??=s.draft.slice();s.message='';
  if(k==='file')s.i=n;
  if(k==='cycle')s.i=1-s.i;
  if(k==='swap'){
   [s.draft[0],s.previous]=[s.previous,s.draft[0]];
   s.caret[0]=null;s.reverted[0]=null;
  }
  if(k==='maximize')s.max=!s.max;
  if(k==='dismiss')s.closed=true;
  s.down=k==='minimize'||k==='home'||k==='dismiss';
  if(s.down)return s.closed?'file:'+s.i:'resume';
  s.closed=false;
  const i=s.i;
  if(k==='save'){
   s.files[i]=s.draft[i];s.reverted[i]=null;s.message='已保存到本页';
  }
  if(k==='stamp'){
   const value=s.draft[i],untouched=!s.caret[i];
   const date=(untouched&&value&&!value.endsWith('\n')?'\n':'')+new Date().toLocaleDateString('zh-CN');
   const [from,to,top]=s.caret[i]||[value.length,value.length,field.scrollHeight];
   if(value.length+date.length-(to-from)>field.maxLength)s.message='空间不足，未插入日期';
   else{
    s.draft[i]=value.slice(0,from)+date+value.slice(to);
    s.caret[i]=[from+date.length,from+date.length,top];
    s.reverted[i]=null;
   }
  }
  if(k==='undo'){
   if(s.reverted[i]!=null){
    s.draft[i]=s.reverted[i];s.reverted[i]=null;s.message='已找回草稿';
   }else if(s.draft[i]!==s.files[i]){
    s.reverted[i]=s.draft[i];s.draft[i]=s.files[i];s.message='已恢复上次保存';
   }else s.message='与保存内容一致';
   s.caret[i]=null;
  }
  const [from,to,top]=s.caret[i]||[0,0,0];
  queueMicrotask(()=>{
   const next=$('textarea',r);
   if(!next||!r.isConnected)return;
   next.setSelectionRange(from,to);
   next.scrollTop=top;
  });
  if(wasTyping||['file','stamp','resume'].includes(k))return 'text';
 },
 key(s,e,r){
  if(e.isComposing||s.down||!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||e.key.toLowerCase()!=='s')return;
  e.preventDefault();e.stopPropagation();
  $('[data-choice=save]',r).click();return true;
 },
 bind(s,r){
  function position(e){
   const field=e.target;
   if(!field.matches('textarea')||field!==document.activeElement)return;
   field.dataset.visited='1';
   const at=field.selectionDirection==='backward'?field.selectionStart:field.selectionEnd;
   $('.desk-position',r).textContent=this.position(field.value,at);
  }
  const track=position.bind(this);
  for(const type of ['focusin','selectionchange','keyup','pointerup'])r.addEventListener(type,track,true);
  r.ondblclick=e=>{
   if(e.target.closest('.desk-title')&&!e.target.closest('button'))$('[data-choice=maximize]',r).click();
  };
  return ()=>{
   r.ondblclick=null;
   for(const type of ['focusin','selectionchange','keyup','pointerup'])r.removeEventListener(type,track,true);
  };
 }
});

// Instance: cyber
defineInstance('cyber',{
 title:'设备诊断台',icon:'Scan',tip:'扫描舞台设备，选择故障检查原因。执行模拟修复后复测，核对各通道。',
 start:()=>({i:0,ran:false,done:[],pending:[]}),
 adopt(s,m){if(m.scanned)this.act(s,'scan')},
 render(s){
  const rows=[['主屏同步','帧率不一致','同步至 60 Hz'],['灯控总线','地址冲突','分配新地址'],['监听输出','信号稳定','无需处理']],i=s.i,good=i===2||s.done.includes(i);
  const status=j=>!s.ran?'待扫描':j===2||s.done.includes(j)?'正常':s.pending.includes(j)?'待复测':'异常';
  const tone=j=>({'异常':'fault','待复测':'pending','正常':'good'})[status(j)]||'';
  return `<header class="case-row"><h2>舞台诊断</h2><small>SYS　/　STAGE 04</small></header>
   <div class="rig-radar"><svg viewBox="0 0 320 240" aria-hidden="true">${[49,76,108].map(v=>`<circle fill="none" cx="160" cy="120" r="${v}" stroke="#255359"/>`).join('')}<path d="M0 120H320M160 0V240M82 59L235 95 183 193Z" stroke="#55e9e1" stroke-dasharray="4 6" fill="none"/></svg>
   ${rows.map(([name],j)=>action('fault:'+j,'0'+(j+1),i===j,'rig-node n'+j+' '+tone(j),name+'，'+status(j))).join('')}</div>
   <section class="case-stack"><div class="rig-list">${rows.map(([v],j)=>action('fault:'+j,'<span>0'+(j+1)+'</span>'+v+'<b>'+status(j)+'</b>',i===j,tone(j))).join('')}</div>
    <p role="status" class="${tone(i)}">${!s.ran?'连接了 3 台设备':good?rows[i][0]+' · 信号稳定':s.pending.includes(i)?'已调整，等待复测':rows[i][1]}</p>
    <div class="case-wrap">${action('scan',s.ran?'重新扫描':'扫描设备')}${s.ran&&!good&&!s.pending.includes(i)?action('fix',rows[i][2]):''}</div></section>`;
 },
 act(s,k,n){if(k==='fault')s.i=n;if(k==='scan'){s.ran=true;s.done.push(...s.pending);s.pending=[]}if(k==='fix')s.pending.push(s.i)}
});

// Instance: craft
defineInstance('craft',{
 title:'河岸周末市集',icon:'Map',tip:'在纸地图上选摊位，加入或移出路线。调整先后顺序，逛过的摊位打勾，再点可撤销到访。',
 typeSamples:['.market-tag p','header small'],
 stalls:[
  [176,112,'面包','麦田面包房','海盐卷 · 黑麦酸种','#bd4b32',10],
  [440,104,'咖啡','桥边咖啡','手冲单品 · 冰拿铁','#28695e',15],
  [470,280,'唱片','半拍唱片行','爵士黑胶 · 二手唱片','#55517a',25],
  [212,282,'花植','小满花铺','香草盆栽 · 季节花束','#ac4f51',15]
 ],
 start:()=>({i:0,route:[1,2],visited:[]}),
 adopt(s,m){s.i=m.n},
 cover(i){
  return {html:this.map({i},'XID'),label:this.stalls[i][3]+'，查看下一摊',
    controls:this.hits({i},(k,name,active)=>`<button type="button" data-act="pick-${k}" aria-pressed="${active}" aria-label="选择${name}"></button>`)};
 },
 // Both sizes share a 640×400 cutting pattern. The hit targets use the same stall centres.
 map(s,uid){
  const route=s.route||[],visited=s.visited||[];
  const goods=[
   '<g fill="#eb9d41" stroke="#8a4819" stroke-width="2"><path d="M-34 15q-14-8-8-19 10-21 28-21T15-4Q23 7 11 15Z"/><path fill="#ffd782" d="M-34-16l11 11m2-18 11 11M-6-24 3-14" stroke="#ffda8c" stroke-width="6"/></g>',
   '<path d="M25-20h12a13 13 0 0 1 0 26H19" fill="none" stroke="#d3843c" stroke-width="7"/><path fill="#eeaa52" d="M-30-24H26Q25 16 4 16H-10Q-30 16-30-24"/><path fill="#ffde81" d="M-30-24H0V16h-10q-20 0-20-40"/><ellipse cx="-2" cy="-24" rx="27" ry="6" fill="#563524" stroke="#efad4a" stroke-width="3"/>',
   '<circle cy="-6" r="29" fill="#272337"/><path d="M-26-14A27 27 0 0 1-10-31L11 17A25 25 0 0 1-4 21Z" fill="#56536a"/><circle cy="-6" r="12" fill="#f6a245"/><circle cy="-6" r="3" fill="#272337"/>',
   '<path fill="#3b7661" d="M0 0Q-45 0-38-32Q-6-37 0 0M-1 0Q0-45 31-39Q34-1-1 0"/><path fill="#80a158" d="M-3 0Q-28-26-3-43Q17-20-3 0"/><path fill="#e86b44" d="M-23-8H22L17 16H-18Z"/><path fill="#f99454" d="M-23-8H0V16H-18Z"/>'
  ];
  const trees=[[40,35,1.4],[89,31,.85],[68,202,1.03],[551,371,1.5],[607,315,1.28],[280,59,.76],[353,333,1.3],[311,362,.8]];
  const path=route.map(k=>this.stalls[k].slice(0,2).join(',')).join(' ');
  return `<svg aria-hidden="true" viewBox="0 0 640 400">
   <defs>
    <filter id="${uid}cut" x="-25%" y="-30%" width="160%" height="180%"><feDropShadow dx="4" dy="6" stdDeviation="3" flood-color="#592c15" flood-opacity=".32"/></filter>
    <filter id="${uid}grain"><feTurbulence type="fractalNoise" baseFrequency=".44" numOctaves="3"/></filter>
   </defs>
   <path fill="#d2b27c" d="M0 0H640V400H0Z"/>
   <g filter="url(#${uid}cut)">
    <path fill="#f8e7ba" d="M-4 245L35 207 77 184 33 122-8 14V-8H640V124L567 168 604 299 581 410H46Z"/>
    <path fill="#7aab99" d="M-9 8L47 97 83 171 37 217Q17 237 41 275L135 406H-10Z"/>
    <path fill="#428579" d="M-6 77L26 142 50 171 4 218Q-9 235 1 276L98 408H-10Z"/>
    <path fill="#98b878" d="M-4 0H103L119 52 56 94 0 78ZM646 159L597 181 566 267 546 269 526 404H646Z"/>
    <path fill="#e5cd95" d="M133 1L285 0 304 143 128 175 76 118ZM345 135L345 0H612L514 116ZM104 248L297 209 308 352 148 377ZM343 205L525 173 553 342 373 363Z"/>
   </g>
   <path fill="#fffbdf" d="M0 217L641 112 644 143 0 251Z M286 0H319L390 400H355Z"/>
   <path d="M0 223L101 206M0 247L104 231" stroke="#b97947" stroke-width="5"/>
   <g fill="#6a8844" filter="url(#${uid}cut)">${trees.map(([x,y,size])=>`<g transform="translate(${x} ${y}) scale(${size})"><path d="M0-26L24-6 12 16-8 22-22-2Z"/><path d="M0-26L-22-2-8 22Z" fill="#b0c96b"/></g>`).join('')}</g>
   ${path?`<polyline points="12,233 ${route[0]===1||route[0]===2?'323,184':'141,211'} ${path}" fill="none" stroke="#973019" stroke-width="7" stroke-linecap="round" stroke-dasharray="7 14"/>`:''}
   <g font-family="Microsoft YaHei, sans-serif" font-weight="700" text-anchor="middle" font-size="31">
   ${this.stalls.map(([x,y,name,,,color],k)=>{
    const current=s.i===k,order=route.indexOf(k),done=visited.includes(k);
    const number=s.route?(order<0?'':order+1+' '):'0'+(k+1)+' ';
    return `<g transform="translate(${x} ${y})" filter="url(#${uid}cut)">
     <g class="${current?'market-current':''}" transform="rotate(${[-4,4,-3,3][k]}) translate(0 ${current?-7:0})">
       ${current?'<path d="M-87-29L-68-84 69-84 87-29 73 49 3 82-78 45Z" fill="#fff9e7"/>':''}
       <path fill="#855632" d="M-59-43H59V27H-59Z"/><path fill="#ffe5b0" d="M-51-40H51V15H-51Z"/>
       <g transform="scale(.86)">${goods[k]}</g><path fill="#80411f" d="M-66 11H66V27H-66Z"/><path fill="#c6904d" d="M-66 11H66V18H-66Z"/>
       <g transform="translate(0 -8)"><path fill="#fff5d6" d="M-52-67H52L70-35H-70Z"/>
       ${fills(7,j=>{
        const a=(j-3.5)*20,b=(j-3.5)*15;
        return `<path fill="${j%2?'#fff5d6':color}" d="M${a}-35L${b}-67h15L${a+20}-35v6q-10 15-20 0Z"/>`;
       })}</g>
       <path fill="${current?'#93321a':'#fff7df'}" d="M-82 21L${done?'48 18 79 48':'79 17 75 46'} 82 67-72 68-77 57Z"/>
       <text class="market-place" x="${done?-10:0}" y="55" fill="${current?'#fff9e9':'#432c1b'}">${number}${name}</text>
       ${done?'<g class="market-fold"><path fill="#4c281c55" d="M49 20L43 54 79 48Z"/><path fill="#23725d" d="M48 18L48 48 79 48Z"/><path d="M52 38l4 4 6-8" stroke="#fffde7" stroke-width="3.7" stroke-linecap="round" fill="none"/></g>':''}
     </g>
    </g>`;
   }).join('')}</g>
   <rect width="640" height="400" filter="url(#${uid}grain)" opacity=".26" style="mix-blend-mode:multiply"/>
  </svg>`;
 },
 hits(s,button){
  return this.stalls.map(([x,y,,name],k)=>`<span class="market-hit" style="left:${x/6.4}%;top:${y/4}%">${button(k,name,s.i===k)}</span>`).join('');
 },
 render(s){
  const [,,,name,wares]=this.stalls[s.i],added=s.route.includes(s.i);
  const remaining=s.route.reduce((total,k)=>total+(s.visited.includes(k)?0:this.stalls[k][6]),0);
  const stops=s.route.map((k,index)=>{
   const place=this.stalls[k][3],done=s.visited.includes(k);
   return `<li>
    ${action('visit:'+k,'<b>'+(index+1)+'</b>'+(done?ic('Check'):''),done,'market-stamp','第 '+(index+1)+' 站，'+(done?'撤销到访':'标记到访')+place)}
    ${action('stall:'+k,`<span>${place}</span><small>${this.stalls[k][6]} 分钟</small>`,k===s.i,'market-label','查看'+place)}
    ${action('up:'+k,ic('ArrowUp'),null,'','上移'+place,index===0)}
    ${action('down:'+k,ic('ArrowDown'),null,'','下移'+place,index===s.route.length-1)}
   </li>`;
  }).join('');
  return `<header class="case-row"><h2>河岸周末市集</h2><small>周六、日　10:00 – 18:00</small></header>
   <div class="market-bill">
    <div class="market-map" role="group" aria-label="摊位地图">${this.map(s,'market')+this.hits(s,(k,name,active)=>{
      const n=s.route.indexOf(k);
      return action('map:'+k,'',active,'','选择'+name+(n<0?'，未加入路线':'，第 '+(n+1)+' 站'+(s.visited.includes(k)?'，已到访':'')));
     })}</div>
    <div class="market-tag"><div><h3>${name}</h3><p>${wares}</p></div>
    ${action('route',ic(added?'Minus':'Plus')+(added?'移出路线':'加入路线'),added)}</div>
   </div>
   <section class="market-route"><div class="case-row"><h3>逛摊路线</h3><output>已到 ${s.visited.length} / ${s.route.length}</output></div>
    <ol>${stops}</ol>${stops?`<output class="market-time">${remaining?'还需约 '+remaining+' 分钟':'路线已走完'}</output>`:action('suggest','使用推荐路线',null,'market-suggest')}</section>`;
 },
 act(s,k,n){
  if(k==='map'||k==='stall')s.i=n;
  if(k==='route'){
   toggleChoice(s.route,s.i);
   if(s.visited.includes(s.i))toggleChoice(s.visited,s.i);
  }
  if(k==='visit')toggleChoice(s.visited,n);
  if(k==='suggest'){s.i=1;s.route=[1,2];return 'stall:1'}
  if(k==='up'||k==='down'){
   const from=s.route.indexOf(n),to=from+(k==='up'?-1:1);
   s.route.splice(from,1);s.route.splice(to,0,n);
   if(!to||to===s.route.length-1)return 'stall:'+n;
  }
 }
});

// Instance: notpretty
defineInstance('notpretty',{
 title:'城市夜游小刊',icon:'Newspaper',tip:'翻看四处夜游地点，把想去的地方剪进夹子。打开剪报夹，给地点加备注或取出剪报。地址与营业时间为示例。',
 typeSamples:['.night-read p','time'],
 pages:[
  ['码头','书局','BOOKS','等船，先读两页','沿江路 17 号','14:00 – 23:30','旧船票夹在二手书里，拿去柜台就能换一张明信片。靠窗只有四个位子，等船时可以坐在门边的长凳上。'],
  ['站前','唱片','VINYL','在末班车前听完一面','车站街 6 号','16:00 – 00:30','从旧车站东侧上二楼。楼梯口的木箱每周换一批唱片，选好后把封套带到吧台，借一副耳机听听。'],
  ['屋顶','剧场','SHOW','抬头看一场短片','西埠里 23 号','19:00 – 23:00','穿过里弄，沿蓝色铁梯上天台。每晚八点和十点各放一场短片，开场前半小时入座，雨天改在三楼。'],
  ['桥下','面摊','EATS','一碗面等到天亮','北桥巷 8 号','21:00 – 05:00','过桥后沿右手边的石阶往下走。窗口只卖葱油拌面和小馄饨，凌晨两点后还可以加一份现炸的荷包蛋。']
 ],
 start:()=>({i:0,saved:[],shelf:false,drafts:[]}),
 adopt(s,m){s.i=m.n;s.shelf=false},
 cover(i){return {html:this.art(i),label:this.pages[i][0]+this.pages[i][1]+'，翻到下一页'}},
 art(i){
  const [street,place,tag]=this.pages[i],left=i%2===0;
  return `<svg viewBox="0 0 640 400" aria-hidden="true">
   <rect width="640" height="400" fill="${['#c5ff13','#ff73b8','#fcec47','#80efcd'][i]}"/>
   <path d="${left?'M-30 354L665 25':'M-30 45L665 363'}" stroke="#3046ff" stroke-width="116"/>
   <g font-family="Microsoft YaHei, Noto Sans SC, sans-serif" font-weight="900" font-size="173" stroke-linejoin="round" paint-order="stroke fill">
    <text transform="translate(${left?13:238} 174) rotate(${left?-4:3} 192 -75)" fill="#160e1f" stroke="#160e1f" stroke-width="3" textLength="386" lengthAdjust="spacingAndGlyphs">${street}</text>
    <text transform="translate(${left?195:22} 350) rotate(${left?3:-4} 200 -75)" fill="#fff8ea" stroke="#160e1f" stroke-width="13" textLength="416" lengthAdjust="spacingAndGlyphs">${place}</text>
   </g>
   <g transform="translate(${left?513:128} 119) rotate(${left?12:-9}) scale(.89)">
    <path d="M-112-38H115L103-12 116 3 99 22 108 41H-116L-101 12-121-10Z" fill="#ff4da8" stroke="#160e1f" stroke-width="5"/>
    <text y="18" text-anchor="middle" font-family="Arial Black, Arial" font-weight="1000" font-size="52" font-style="italic" fill="#160e1f">${tag}</text>
   </g>
  </svg>`;
 },
 render(s){
  const [street,place,,name,addr,hours,brief]=this.pages[s.i],clipped=s.saved.includes(s.i);
  const items=s.shelf?s.saved:this.pages.map((_,j)=>j);
  const index=items.map(k=>action('index:'+k,'0'+(k+1)+'　'+this.pages[k][0]+this.pages[k][1],k===s.i)).join('');
  return `<header class="case-row"><b>夜游小刊</b><div>${action('prev',ic('ArrowLeft'),null,'','上一页')}<output>0${s.i+1} / 04</output>${action('next',ic('ArrowRight'),null,'','下一页')}</div></header>
   ${action('flip',this.art(s.i),null,'night-cover',street+place+'，翻到下一页')}
   <article class="night-read">
    <h2>${name}</h2><p>${brief}</p>
    <div class="night-where"><b>地址</b><span>${addr}</span><b>营业</b><time>${hours}</time></div>
    <div class="night-actions">${action('clip',ic(clipped?'Check':'Scissors')+(clipped?'取出剪报':'剪下本页'),clipped)}
     ${action('shelf',ic('Paperclip')+(s.shelf?'返回目录':'剪报夹 · '+s.saved.length),s.shelf)}</div>
   </article>
   <section class="night-index" aria-label="${s.shelf?'剪报夹':'目录'}">
    <div>${index||'<p>剪报夹里还没有地点。</p>'}</div>
    ${s.shelf&&clipped?`<label>${street}${place}<input type="text" data-adjust="draft" maxlength="70" placeholder="记下想做的事" aria-label="${street}${place}的备注" value="${esc(s.drafts[s.i]||'')}"></label>`:''}
   </section>`;
 },
 act(s,k,n){
  if(k==='clip')toggleChoice(s.saved,s.i);
  if(k==='shelf'){
   s.shelf=!s.shelf;
   if(s.shelf&&s.saved.length&&!s.saved.includes(s.i))s.i=s.saved[0];
  }
  if(k==='index')s.i=n;
  if(k==='next'||k==='flip'||k==='prev')s.i=(s.i+(k==='prev'?3:1))%4;
 },
 adjust(s,k,v){s.drafts[s.i]=v}
});

// Instance: sunset
defineInstance('sunset',{
 title:'晚霞拍摄计划',icon:'Sun',tip:'沿时间轴选光线，切换机位看构图。每个机位可保存一个拍摄时刻，点计划回看、调整或移除。日期与天色均为示例。',
 times:['17:40','17:55','18:10','18:25','18:40','18:55'],
 light:['斜阳','金色时刻','逆光','日落','蓝调时刻','入夜'],
 places:['北岸','桥头','西堤'],
 start:()=>({i:0,place:0,plan:{}}),
 adopt(s,m){s.i=m.n%this.times.length},
 cover(i){
  const html='<span class="mc-twilight-view">'+this.landscape({i})+'</span><time>'+this.times[i]+'</time>';
  const controls='<span class="mc-twilight-hours">'+this.times.map((t,j)=>btn('','pick-'+j,t+' '+this.light[j],'',i===j)).join('')+'</span>';
  return {html,controls,label:this.times[i]+' '+this.light[i]+'，查看下一刻天色'};
 },
 landscape({i,place=0}){
  const [high,low,water,far,near,ink]=[
   ['#ef907c','#ffe7b3','#ee9069','#ed936d','#b84f46','#6b2a39'],
   ['#ec7d79','#ffdb88','#ea7052','#e5845f','#aa4a4c','#642432'],
   ['#cc7082','#ffb360','#e07062','#cf746a','#973e4f','#52213a'],
   ['#914a79','#ffaf69','#c86976','#b15e6d','#81385a','#3c1e3e'],
   ['#553c79','#eb9e91','#775282','#946182','#593e69','#2e1c46'],
   ['#252759','#a37fa5','#4a416c','#655782','#393455','#171b3a']
  ][i];
  const sun=[580,552,647][place]+i*4;
  const bridge=['translate(0 0)','translate(-48 -43) scale(1.2)','translate(208 35) scale(.84)'][place];
  const glow='<stop stop-color="#ffecac" stop-opacity=".94"/><stop offset="1" stop-color="#ffda95" stop-opacity="0"/>';
  const ramp=(id,a,b)=>`<linearGradient id="XID${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const city=fills(42,j=>{
   const h=4+(j*17)%19+(j%6===0?19:0);
   return `<rect x="${20*j}" y="${232-h}" width="${16+j%8}" height="${h}"/>${i<3||j%2?'':`<path stroke="#ffcb83" stroke-width="2" d="M${j*20+4} ${236-h}h7"/>`}`;
  });
  const ropes=fills(41,j=>{
   const x=270+14*j,y=x<420?184-100*((x-260)/160)**2:x>690?184-100*((850-x)/160)**2:84+82*(1-((x-555)/135)**2);
   return `M${x} 184V${y}`;
  });
  return `<svg class="sun-illustration" viewBox="0 0 840 350" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <defs>${ramp('sky',high,low)}${ramp('water',low,water)}<radialGradient id="XIDglow">${glow}</radialGradient></defs>
   <rect width="840" height="242" fill="url(#XIDsky)"/>
   <g transform="translate(${sun} ${94+i*35})"><circle r="167" fill="url(#XIDglow)" opacity="${Math.max(0,1-i*.21)}"/><circle class="ex-sun" r="39" fill="#fff7cf"/></g>
   <path d="M0 178Q61 165 112 184Q148 191 211 181Q237 179 279 193L376 164Q438 179 480 192Q545 198 639 182T840 139V250H0Z" fill="${far}"/>
   <g fill="${near}">${city}</g>
   <rect y="231" width="840" height="119" fill="url(#XIDwater)"/>
   <path d="M0 227H840v9H0z" fill="${near}"/>
   <g fill="none" stroke-linecap="round">
    <path stroke="${far}" opacity=".7" stroke-width="2" d="${fills(65,j=>'M'+((j*77)%840)+' '+(241+(j*13)%108)+'h'+(14+j%27))}"/>
    <path stroke="#fff4c0" stroke-width="3" opacity="${Math.max(.12,.92-.16*i)}" d="${fills(29,j=>'M'+(sun-57+(j*17)%64)+' '+(239+3.8*j)+'h'+(15+(j*47)%72))}"/>
   </g>
   <g transform="${bridge}" stroke="${ink}" fill="none">
    <path d="M-280 201H1030" stroke-width="3"/><path d="M-280 189H1030" stroke-width="8"/>
    <path d="M260 184Q340 184 420 84Q555 248 690 84Q770 184 850 184" stroke-width="3"/>
    <path d="${ropes}" stroke-width="1.2"/>
    ${[420,690].map(x=>`<path d="M${x} 71V247m-12 1h24" stroke-width="8"/><path d="M${x-3} 72V188" stroke="${low}" stroke-width="1.6"/><path d="M${x} 67v-4" stroke="#fff3c4" stroke-width="3"/>`).join('')}
    <path d="M42 189v50m83-50v50m83-50v50m83-50v50m527-50v50" stroke-width="5"/>
    ${i>=3?'<path stroke="#ffdc80" stroke-width="3" stroke-dasharray="3 14" d="M-140 184H960"/>':''}
   </g>
   <path fill="${near}" d="M0 257Q102 256 152 283T325 306L473 350H0Z"/>
   <path fill="${ink}" d="M0 276Q120 301 173 333L267 350H0ZM840 274Q739 306 711 327L660 350H840Z"/>
   <path class="sun-birds" d="M318 77q11 0 15 7q3-9 14-11M351 59q6-1 11 5q6-7 10-6" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
 },
 render(s){
  const {i,place,plan}=s,now=plan[place]===i,order=Object.keys(plan).sort((a,b)=>plan[a]-plan[b]);
  const guidance=this.light[i]+' · '+['长焦压缩桥影','拉近桥塔细节','留出水面倒影'][place];
  return `<section class="sun-frame" data-late="${i>2}">${caseDrawing(this.landscape(s))}
    <div class="sun-data"><small>南湾大桥　9 月 18 日</small><h2>${this.times[i]}</h2></div>
   </section>
   <div class="sun-plan">
    <div class="sun-times" role="group" aria-label="拍摄时刻">${this.times.map((t,j)=>action('time:'+j,t,i===j,'',t+' '+this.light[j])).join('')}</div>
    <div class="sun-options"><div class="sun-sites">${choices(this.places,place,'site')}</div>
     <p>${guidance}</p>${action('pin',ic(now?'Check':'Plus')+(now?'移出计划':plan[place]!=null?'更新时刻':'加入计划'),now)}</div>
    <div class="sun-footer">
     <div class="sun-itinerary">${order.length?order.map(j=>action('return:'+j,this.places[j]+' '+this.times[plan[j]],now&&+j===place)).join(''):'尚未记录机位'}</div>
     <small>日落 18:25 · 模拟天色</small>
    </div>
   </div>`;
 },
 act(s,k,n){if(k==='site')s.place=n;if(k==='time')s.i=n;if(k==='pin'){if(s.plan[s.place]===s.i)delete s.plan[s.place];else s.plan[s.place]=s.i}if(k==='return'){s.place=n;s.i=s.plan[n]}},
 key(s,e,r){
  const key=e.target.dataset.choice?.split(':')[0];
  if(key==='time'||key==='site')return caseArrows(e,step=>{
   const current=key==='time'?s.i:s.place,max=key==='time'?this.times.length:this.places.length;
   $('[data-choice="'+key+':'+caseLimit(current+step,0,max-1)+'"]',r).click();
  });
 }
});

// Instance: metal
defineInstance('metal',{
 title:'练习节拍器',icon:'Activity',tip:'跟着旋律连续点按「点按测速」，选好拍号后开始练习。指示灯标记当前拍，第一拍有重音。',
 start:()=>({bpm:96,meter:4,taps:[],muted:false,running:false,beat:-1,bars:0}),
 adopt(s,mini){s.bpm=coverTempos[mini.n];s.taps=[]},
 render(s){
  const tap=s.taps.length===1?'再点一次':'点按测速';
  const count=s.bars+' 小节';
  const paused=!s.running&&s.beat>=0;
  const status=s.silent?'声音不可用，请跟随节拍灯练习':paused?'已暂停 · 第 '+(s.beat+1)+' 拍':s.muted?'静音练习':'';
  return `<header class="case-row"><h2>节拍器</h2><div class="case-row">
    <span class="sr" role="status">${status}</span>
    <output class="tempo-count">${count}</output>${action('reset',ic('RotateCcw'),null,'','重置小节数')}
    ${action('mute',ic(s.muted||s.silent?'VolumeX':'Volume2'),!s.muted,'',s.silent?status:'节拍声')}</div></header>
   <section class="tempo-panel">
    <div class="tempo-readout"><output>${s.bpm}</output><b>BPM</b></div>
    <div class="tempo-beats" aria-hidden="true">${fills(s.meter,i=>'<i class="'+(s.beat===i?'on':'')+'"></i>')}</div>
    <div class="tempo-speed">${action('slower',ic('Minus'),null,'','每分钟减一拍',s.bpm===40)}
     ${slider('bpm','每分钟拍数',s.bpm,40,208)}${action('faster',ic('Plus'),null,'','每分钟加一拍',s.bpm===208)}</div>
    <div class="tempo-meter" role="group" aria-label="拍号">${[2,3,4,6].map(n=>action('meter:'+n,n+'/'+(n===6?8:4),n===s.meter)).join('')}</div>
    <div class="tempo-actions">
     ${action('tap','<span>'+tap+'</span>',null,'tempo-tap','点按测速')}
     ${action('play',ic(s.running?'Pause':'Play','filled')+(s.running?'暂停':paused?'继续练习':'开始练习'),s.running,'tempo-play')}
    </div>
   </section>`;
 },
 act(s,key,n,root){
  if(key==='tap'){
   const now=performance.now(),last=s.taps.at(-1);
   if(now-last>1800)s.taps=[];
   s.taps.push(now);if(s.taps.length>5)s.taps.shift();
   if(s.taps.length>1)s.bpm=Math.round(caseLimit(60000*(s.taps.length-1)/(now-s.taps[0]),40,208));
  }else s.taps=[];
  if(key==='slower'||key==='faster')s.bpm=caseLimit(s.bpm+(key==='faster'?1:-1),40,208);
  if(key==='meter'){s.meter=n;s.beat=-1}
  if(key==='reset'){s.bars=0;s.beat=-1}
  if(key==='mute')s.muted=!s.muted;
  if(key==='play')s.running=!s.running;
  root.tempoClock?.(key);
  if(key==='slower'&&s.bpm===40||key==='faster'&&s.bpm===208)return 'bpm';
 },
 adjust(s,key,v,root){
  s.bpm=v;s.taps=[];
  $('.tempo-readout output',root).textContent=v;
  $('.tempo-tap span',root).textContent='点按测速';
  $('[data-choice=slower]',root).disabled=v===40;
  $('[data-choice=faster]',root).disabled=v===208;
  root.tempoClock?.(key);
 },
 bind(s,root){
  let timer,next=0,sound;
  const stop=()=>{
   clearTimeout(timer);next=0;
   if(sound){sound.close().catch(()=>{});sound=null}
  };
  const unavailable=()=>{
   s.silent=true;
   caseRedraw(root,this,s,document.activeElement?.dataset.choice);
  };
  const tick=()=>{
   if(!s.running)return;
   s.beat=(s.beat+1)%s.meter;
   if(s.beat===s.meter-1)s.bars++;
   $$('.tempo-beats i',root).forEach((el,i)=>el.classList.toggle('on',i===s.beat));
   $('.tempo-count',root).textContent=s.bars+' 小节';
   if(sound&&!s.muted){
    const osc=sound.createOscillator(),gain=sound.createGain(),t=sound.currentTime;
    osc.frequency.value=s.beat===0?1320:s.meter===6&&s.beat===3?990:740;
    gain.gain.setValueAtTime(s.beat===0?.15:.09,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.045);
    osc.connect(gain).connect(sound.destination);osc.start(t);osc.stop(t+.05);
   }
   const now=performance.now(),interval=60000/s.bpm;
   next=next&&next+interval>now?next+interval:now+interval;
   timer=setTimeout(tick,next-now);
  };
  root.tempoClock=key=>{
   if(!s.running){stop();return}
   if(!sound&&!s.muted){
    try{
     const ctx=sound=new AudioContext();
     s.silent=false;ctx.resume().catch(()=>{if(ctx===sound)unavailable()});
    }catch{unavailable()}
   }
   if(key==='mute')return;
   clearTimeout(timer);next=performance.now();
   const restart=['play','reset','meter','tap'].includes(key);
   if(!restart)next+=60000/s.bpm;
   timer=setTimeout(tick,Math.max(0,next-performance.now()));
  };
  const pause=()=>{if(s.running){stop();s.running=false;caseRedraw(root,this,s)}};
  const visibility=()=>{if(document.hidden)pause()};
  window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',visibility);
  return ()=>{
   window.removeEventListener('pagehide',pause);
   document.removeEventListener('visibilitychange',visibility);
   stop();s.running=false;s.taps=[];delete root.tempoClock;
  };
 }
});

// Instance: skeuo-dark
const cueTitles=['候车','进站','告别','落幕'];
const cueLabel=i=>'0'+(i+1)+' '+cueTitles[i];
const cueLevel=c=>c.power?c.level:0;
const cueText=c=>c.power?lampNames[c.hue]+' '+c.level+'%':'黑场 0%';
const cueDiff=(a,b)=>a.hue!==b.hue||a.level!==b.level||a.power!==b.power;
const cueOnStage=(c,live)=>c.i===live.i&&cueLevel(c)===cueLevel(live)&&(!c.power||c.hue===live.hue);
const cueTakeLabel=(same,i)=>same?'已在舞台':'切至 0'+(i+1)+' 幕 '+ic('Play','filled');
const cueStoreLabel=(s,dirty)=>dirty?'待写入 0'+(s.i+1):s.message||'幕次记忆';

// The two monitors use the same stage, but independent lighting and SVG resources.
function cueStage(i,screen){
 const rail=i===1||i===2,clock=14+i*5;
 const halo=(x,y,r,fill='halo')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#mj-${fill})"/>`;
 const wing=`<path d="M0 0H152Q113 111 55 204Q71 247 97 336L0 354Z" fill="url(#mj-velvet)"/>
   ${fills(5,n=>`<path d="M${n*29-5} 0Q${n*19+3} 122 ${n*10+7} 201L${n*19+16} 345L${n*19-5} 345L${n*10} 201Q${n*18-18} 106 ${n*29-37} 0" fill="url(#mj-fold)" opacity="${.65-n*.055}"/>`)}
   <path d="M0 190Q25 201 57 196L55 204Q22 210 0 199Z" fill="#8f6036"/>
   <path d="M0 191Q25 201 57 197M54 202Q67 208 68 223" fill="none" stroke="#e1aa65" stroke-width="2"/>
   <path d="M69 215l6 21-8 2-1-22Z" fill="#93623c"/>
   <path d="M152 0Q116 108 56 197M55 204L97 336" fill="none" stroke="#dc7351" stroke-opacity=".4" stroke-width="3"/>`;
 const truss=`<path d="M0 266H13V100Q62 34 154 8H104Q28 25 0 72Z" fill="#0b111d"/>
   <path d="M9 94Q60 24 156 7M5 113Q49 44 173 12" fill="none" stroke="#070d16" stroke-width="5"/>
   <path d="M13 265V123L39 59L59 56L66 35L88 39L99 21L123 26L133 11M5 55V265" fill="none" stroke="#0b111d" stroke-width="4"/>
   <path d="M16 108Q68 35 164 13M14 256V109" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".5"/>
   <path d="M-5 137h25v8H-5zM-3 240h21v28H-3z" fill="#0c0f16"/>`;
 const coach=`<g transform="translate(${i===1?283:66} 0)">
   <path d="M0 262V164Q0 139 34 138H618V267H21Z" fill="#171623"/>
   <path d="M0 166Q9 140 34 140H618V154H22Z" fill="url(#mj-body)"/>
   <path d="M0 166H618V249H0Z" fill="url(#mj-body)"/>
   <path d="M0 165H618M0 219H618M0 224H618M0 244H618" fill="none" stroke="#f5e1b4" opacity=".72" stroke-width="2"/>
   ${fills(9,n=>`<g transform="translate(${22+n*65} 173)">
     <rect x="-2" y="-2" width="48" height="42" rx="5" fill="#0b1118"/>
     <rect width="44" height="38" rx="4" fill="url(#mj-pane)"/>
     <path d="M0 8H44M22 0V38" stroke="#6d3f28" fill="none" stroke-width="2"/>
     ${n%3?'<path d="M0 38V31L12 27Q6 15 14 15Q22 14 18 26L27 32V38" fill="#2c1e1f" opacity=".82"/>':''}
     <path d="M-7 -5V70" stroke="#121218" opacity=".6"/>
    </g>`)}
   <path d="M301 261V165H372V261" stroke="#1c1015" stroke-width="7" fill="url(#mj-pane)"/>
   <path d="M302 243H373M302 252H373" stroke="#22131a" stroke-width="4"/>
   ${i===1?halo(23,236,89)+'<circle cx="23" cy="236" r="7" fill="#fff5cc"/>':''}
  </g>`;
 const traveller=`<g transform="translate(${[377,349,322][i]} 0)" fill="#090d17">
   <path d="M-13 243L-15 305L-18 312L-6 312L-1 264L10 306L10 312L28 312Q25 307 18 306L9 250Z"/>
   <path d="M-6 184L-6 191L-15 196Q-21 198-22 206L-27 243L-23 248L-17 245L-14 219L-11 228L-21 271Q-7 276 22 268L13 230Q24 197 8 194L5 187L10 188L11 181L15 180L11 172Q12 164 4 161Q-12 160-12 176Z"/>
   <path d="M-23 174Q-21 171-13 169L-11 157Q-3 153 8 156L12 168L22 170Q17 174-23 174"/>
   <path d="M-23 170L-12 168L-11 157Q0 153 8 156M15 179L12 181L11 188L6 188L8 194L13 197Q20 201 16 220M14 231L22 268L16 269L19 304" fill="none" stroke="currentColor" stroke-width="2" opacity=".96"/>
   <path d="M-14 196L-4 220L-5 266L-10 221L-15 242Z" fill="#343541"/>
   <path d="M-6 190L9 192L6 196L-10 195L-23 209L-39 211L-24 204Z" fill="#ae3926"/>
   <path d="${i===2?'M9 201L19 223L38 220L40 227L16 234L4 210Z':'M9 201L13 215L20 238L15 246L6 224Z'}"/>
  </g>`;
 const suitcase=`<g transform="translate(${[299,267,249][i]} 279)" stroke="#120f15">
    <path d="M20 0V-6H32V0" fill="none" stroke-width="3"/>
    <rect width="53" height="32" rx="3" fill="#362323" stroke-width="3"/>
    <path d="M2 1H51V30M0 8H53" stroke="#a17146" fill="none" stroke-width="2"/>
    <path d="M10 0V31M42 0V31" stroke-width="5"/>
    <path d="M8 9H12M40 9H44" stroke="#e2ae6c" stroke-width="3"/>
   </g>`;
 const farewell=`<g transform="translate(397 0)" fill="#12121c" stroke="#11121b">
   <path d="M-12 264L-8 307L-17 312H-3L0 264L9 307L6 312H17L14 304L13 264Z"/>
   <path d="M-5 186L-4 191L-13 192L-13 183L-17 181L-13 174Q-13 162 1 163Q13 165 12 182L16 190L5 194L12 199L20 235L15 241L9 222L25 280Q2 284-22 279L-10 224L-16 230L-39 227L-39 221L-22 221L-14 199L-5 195Z"/>
   <path d="M-17 181L-13 175Q-12 163 0 164M-14 200L-22 221H-39M-10 227L-22 279" fill="none" stroke="currentColor" stroke-width="2"/>
   <path d="M3 191L-11 196L-6 216L-11 238L8 227Z" fill="#8f4039"/>
  </g>`;
 const scene=`<svg viewBox="0 0 720 364" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <linearGradient id="mj-sky" x2="0" y2="1">
     <stop stop-color="#020511"/><stop offset=".32" stop-color="currentColor" stop-opacity=".18"/>
     <stop offset=".72" stop-color="currentColor"/><stop offset=".74" stop-color="#11111b"/>
    </linearGradient>
    <linearGradient id="mj-body" x2="0" y2="1">
     <stop stop-color="currentColor" stop-opacity=".48"/><stop offset=".19" stop-color="#2d2630"/><stop offset=".8" stop-color="#4c2b22"/><stop offset="1" stop-color="#14111a"/>
    </linearGradient>
    <linearGradient id="mj-pane" x2="0" y2="1">
     <stop stop-color="#ffd086"/><stop offset=".4" stop-color="#fff6d3"/><stop offset="1" stop-color="#f99542"/>
    </linearGradient>
    <linearGradient id="mj-floor" x2="0" y2="1">
     <stop stop-color="currentColor" stop-opacity=".32"/><stop offset=".18" stop-color="currentColor" stop-opacity=".59"/>
     <stop offset=".9" stop-color="#080712"/><stop offset="1" stop-color="#04030a"/>
    </linearGradient>
    <linearGradient id="mj-velvet">
     <stop stop-color="#16071a"/><stop offset=".29" stop-color="#41111b"/><stop offset=".71" stop-color="#8e2924"/><stop offset="1" stop-color="#080716"/>
    </linearGradient>
    <linearGradient id="mj-fold">
     <stop stop-color="#070513"/><stop offset=".5" stop-color="#09040a"/><stop offset=".95" stop-color="#c44a31"/>
    </linearGradient>
    <linearGradient id="mj-beam" x2="0" y2="1">
     <stop stop-color="white" stop-opacity=".85"/><stop offset=".3" stop-color="currentColor" stop-opacity=".36"/>
     <stop offset="1" stop-color="currentColor" stop-opacity=".06"/>
    </linearGradient>
    <radialGradient id="mj-haze"><stop stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
    <radialGradient id="mj-halo">
     <stop stop-color="#ffffcf"/><stop offset=".14" stop-color="#ffd36d" stop-opacity=".88"/><stop offset=".49" stop-color="#ff8d34" stop-opacity=".24"/><stop offset="1" stop-color="#da5123" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="mj-foot">
     <stop stop-color="#fff7de"/><stop offset=".53" stop-color="currentColor" stop-opacity=".85"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="mj-edge" r="64%"><stop offset=".52" stop-color="#03010a" stop-opacity="0"/><stop offset="1" stop-color="#03010a" stop-opacity=".68"/></radialGradient>
   </defs>
   <rect width="720" height="364" fill="#06081b"/>
   <rect width="720" height="364" fill="url(#mj-sky)"/>
   ${halo(420,194,226,'haze')}
   ${rail?'':`<circle cx="478" cy="138" r="27" fill="#f1f3ed"/>${halo(478,132,92,'foot')}`}
   <path d="M34 215L53 209L131 202L157 183L180 191L206 165L238 191L269 180L288 206L355 177L403 179L431 169L481 196L518 182L557 205L612 166L679 182V255H34Z" fill="#0a1a2c" opacity=".31"/>
   ${fills(19,n=>`<path d="M${59+32*n} 257v-${48+n*13%39}h18v${n%2?12:-4}h18V257Z" fill="#09091a" opacity=".48"/>`)}
   <path d="M70 252H650M70 262H650" stroke="#13101d" stroke-width="5"/>
   ${fills(26,n=>`<path d="M${68+n*24} ${217+n*9%25}h${n%4+3}" stroke="#ffd092" stroke-width="3" opacity="${n%3?.8:.4}"/>`)}
   ${rail?coach:''}
   <rect y="267" width="720" height="97" fill="url(#mj-floor)"/>
   <ellipse cx="363" cy="302" rx="262" ry="35" fill="url(#mj-foot)"/>
   <ellipse cx="364" cy="305" rx="150" ry="16" fill="currentColor" opacity=".27"/>
   <path d="M0 275H720M0 284H720M0 296H720M0 312H720M0 332H720M0 356H720" fill="none" stroke="#0c0c24" opacity=".3" stroke-width="2"/>
   ${fills(16,n=>`<path d="M${45*n} 267L${87*n-332} 364" stroke="#090a1b" stroke-opacity=".45"/>`)}
   <g transform="translate(112 0)">${truss}</g>
   <g transform="translate(608 0) scale(-1 1)">${truss}</g>
   <path d="M52 112Q361 -54 668 112M54 131Q361 -35 666 131" fill="none" stroke="#070d19" stroke-width="7"/>
   <path d="M102 97L122 78L145 82L165 60L190 67L207 46L231 55L250 33L276 45L301 26L322 40L348 22L365 39L392 23L409 41L434 27L448 45L475 35L495 56L519 46L538 68L555 62L576 80L601 76L620 104" fill="none" stroke="#070c16" stroke-width="4"/>
   <g transform="translate(220 119)">
    <path d="M-9 -43V-90H9V-43" fill="none" stroke="#121020" stroke-width="5"/>
    ${halo(0,0,82)}
    <circle r="45" fill="#0d1018" stroke="#977045" stroke-width="3"/>
    <circle r="38" fill="url(#mj-pane)" stroke="#9e7747" stroke-width="2"/>
    ${fills(12,n=>`<path d="M0 -35v7" transform="rotate(${n*30})" stroke="#271321" stroke-width="3"/>`)}
    <path d="M0 0V-25" transform="rotate(${clock*6})" stroke="#2c1621" stroke-width="3"/>
    <path d="M0 0V-20" transform="rotate(${-46+i*3})" stroke="#1a1021" stroke-width="5"/>
    <circle r="4" fill="#271321"/>
   </g>
   <g fill="#110f19">
    <path d="M552 292h45l-3-4-9-3-2-19-5-6V164h-7v96l-5 6-2 19-9 3Z"/>
    <path d="M556 128L572 115L575 103L578 115L593 128H599L594 134H555L550 128ZM559 162H590L580 174H570Z"/>
    ${halo(574,147,76)}
    <path d="M556 132H593L587 162H562Z" fill="url(#mj-pane)" stroke="#16131c" stroke-width="3"/>
    <path d="M566 132L569 162M582 132L580 162" fill="none" stroke="#2c1c1e" stroke-width="2"/>
    <path d="M571 178V256M565 267L564 284" stroke="#eca35b" stroke-width="2"/>
   </g>
   <g style="mix-blend-mode:screen" opacity=".86">
    <path d="M200 19L220 9L465 311H282Z" fill="url(#mj-beam)"/>
    <path d="M490 15L512 20L436 307H235Z" fill="url(#mj-beam)"/>
    <path d="M350 15H364L575 304H464Z" fill="url(#mj-beam)" opacity=".38"/>
    <ellipse cx="441" cy="257" rx="228" ry="59" fill="url(#mj-haze)" opacity=".69"/>
   </g>
   <g fill="#111019" stroke="#0b0c14" stroke-width="3">
    <ellipse cx="219" cy="300" rx="90" ry="7" opacity=".56"/>
    <path d="M164 227L170 267L166 299H173L182 272L185 300H192L191 266L175 227ZM256 227L262 267L258 299H265L274 272L277 300H284L283 266L267 227Z"/>
    <path d="M151 264H276L291 271H161Z" fill="#855034"/>
    ${fills(3,n=>`<path d="M${148+n*2} ${229+n*10}h128v7H${148+n*2}Z" fill="#432a23" stroke="#180f19" stroke-width="2"/><path d="M${148+n*2} ${229+n*10}h128" stroke="#bd8c5c" stroke-width="1.6"/>`)}
    <path d="M158 266V254Q177 249 177 269M265 266V254Q284 249 284 269" fill="none" stroke-width="5"/>
   </g>
   ${i===3?'':`<path d="M${[376,349,322][i]} 309L275 352L376 355L410 312Z" fill="#0d081c" opacity=".39"/>
    <ellipse cx="355" cy="311" rx="99" ry="4" fill="#0f0817" opacity=".72"/>${traveller}${suitcase}${i===2?farewell:''}`}
   ${wing}<g transform="translate(720 0) scale(-1 1)">${wing}</g>
   <path d="M0 0H720V38Q631 68 534 25Q451 58 355 21Q268 55 185 25Q97 75 0 38Z" fill="#360e19"/>
   <path d="M0 38Q97 75 185 25Q268 55 355 21Q451 58 534 25Q631 68 720 38" fill="none" stroke="#ae6539" stroke-width="3"/>
   <rect width="720" height="364" fill="url(#mj-edge)"/>
   ${i===3?'':fills(2,n=>`<ellipse cx="${n?501:208}" cy="35" rx="39" ry="25" fill="url(#mj-foot)" opacity=".66"/><ellipse cx="${n?501:208}" cy="37" rx="12" ry="4" fill="#fff5d8"/>`)}
  </svg>`;
 return scene.replaceAll('mj-','mj-'+screen+'-');
}
function cueMonitor(c,screen){
 const live=screen==='live',where=live?'当前舞台':'预演';
 return `<section class="cue-monitor cue-${screen}" data-index="${c.i}" aria-label="${where}">
   <div class="cue-caption"><span>${live?'<em>当前</em>舞台':where}</span><b>${cueLabel(c.i)}</b><small>${c.power?cueText(c):'0%'}</small></div>
   <div class="cue-picture" role="img" aria-label="${cueLabel(c.i)}，${cueText(c)}" style="--gel:${lighting[c.hue]};--power:${cueLevel(c)/100}">
    ${c.power?cueStage(c.i,screen):'<span class="cue-blackout">'+ic('Moon')+'黑场</span>'}
   </div>
  </section>`;
}
function bindCueDial(root){
 const range=$('[data-adjust=level]',root);
 if(!range||range.hasAttribute('aria-valuetext'))return;
 range.setAttribute('aria-valuetext',range.value+'%');
 bindRotary($('.lamp-dimmer',root),range);
}
defineInstance('skeuo-dark',{
 title:'幕间 · 小剧场灯光排练台',icon:'Lightbulb',
 tip:'选幕次，转动旋钮、换灯色，在预演窗核对。写入可记住这一幕的灯光，调回可恢复记忆。切幕后自动预演下一幕，退回可还原上次舞台。',
 typeSamples:['.cue-caption b','.cue-caption small'],
 start(){
  const bank=[[82,2,true],[68,0,true],[60,1,true],[52,2,false]].map(([level,hue,power],i)=>({i,level,hue,power}));
  return {i:1,bank,drafts:bank.map(c=>({...c})),live:{...bank[0]},history:[],message:''};
 },
 adopt(s,m,view,index){
  s.i=index+1;
  const room=m.rooms?.[index];
  if(room)Object.assign(s.drafts[s.i],{level:room.level,hue:room.hue,power:room.power});
  s.message='';
 },
 render(s){
  const c=s.drafts[s.i],dirty=cueDiff(c,s.bank[s.i]),same=cueOnStage(c,s.live);
  const gels=lighting.map((color,j)=>action('hue:'+j,`<i style="--gel:${color}">${c.hue===j?ic('Check'):''}</i>${lampNames[j]}`,c.hue===j)).join('');
  const memory=s.bank.map((m,j)=>action('cue:'+j,`<b>${cueLabel(j)}</b><span><i style="--gel:${m.power?lighting[m.hue]:'#73777f'}"></i>${m.power?m.level+'%':'黑场'}</span>`,
    c.i===j,'','预演 '+cueLabel(j)+'，记忆值 '+cueText(m))).join('');
  return `<header class="cue-brand"><h2>${ic('Lightbulb')}幕间</h2><span>灯光排练台</span><b>《末班车》</b></header>
   <div class="cue-screens">
    ${cueMonitor(s.live,'live')}${cueMonitor(c,'preview')}
    <div class="cue-take">
     ${action('back',ic('Undo2')+'退回',null,'',s.history.length?'退回上次舞台 '+cueLabel(s.history.at(-1).i):'尚未切幕，暂无可退回的舞台',!s.history.length)}
     ${action('go',cueTakeLabel(same,s.i),null,'','',same)}
    </div>
   </div>
   <div class="cue-board">
    <div class="cue-instrument" style="--power:${cueLevel(c)/100}">
     ${lightMeter()}
     <span class="cue-dial"><span class="lamp-dimmer" aria-hidden="true" style="--turn:${(c.level-1)/99*280}deg"><i></i><b></b></span>${slider('level',cueLabel(s.i)+'预演亮度',c.level,1,100)}</span>
     <div class="cue-readout"><span>${c.power?'预演亮度':'开灯亮度'}</span><strong>${c.level}%</strong></div>
    </div>
    <div class="cue-gels" role="group" aria-label="预演灯色">
     ${action('power',ic('Power')+(c.power?'关灯':'开灯'),c.power,'','预演灯光开关')}${gels}
    </div>
   </div>
   <div class="cue-bank">
    <div class="cue-memory" role="group" aria-label="幕次记忆">${memory}</div>
    <div class="cue-store">
     <span role="status">${cueStoreLabel(s,dirty)}</span>
     ${action('recall','调回',null,'','调回 '+cueLabel(s.i)+' 的记忆值',!dirty)}
     ${action('save','写入',null,'','把当前预演写入 '+cueLabel(s.i),!dirty)}
    </div>
   </div>`;
 },
 act(s,k,n,root){
  const c=s.drafts[s.i];
  s.message='';
  if(k==='cue')s.i=n;
  if(k==='hue'){c.hue=n;c.power=true}
  if(k==='power')c.power=!c.power;
  if(k==='save'){s.bank[s.i]={...c};s.message='已写入 0'+(s.i+1)}
  if(k==='recall'){s.drafts[s.i]={...s.bank[s.i]};s.message='已调回 0'+(s.i+1)}
  if(k==='go'){
   s.history.push(s.live);
   s.live={...c};s.i=(s.i+1)%s.bank.length;
  }
  if(k==='back'&&s.history.length){s.i=s.live.i;s.live=s.history.pop()}
  // Instance actions replace the keypad, including the dial's pointer target.
  queueMicrotask(()=>{if(root.isConnected)bindCueDial(root)});
  if(k==='save'||k==='recall')return 'cue:'+s.i;
  if(k==='back'&&!s.history.length)return 'go';
 },
 adjust(s,key,value,root){
  const c=s.drafts[s.i],range=$('[data-adjust=level]',root);
  c.level=value;s.message='';
  $('.cue-preview small',root).textContent=c.power?cueText(c):'0%';
  const scene=$('.cue-preview .cue-picture',root);
  scene.setAttribute('aria-label',cueLabel(s.i)+'，'+cueText(c));
  for(const el of [scene,$('.cue-instrument',root)])el.style.setProperty('--power',cueLevel(c)/100);
  $('.cue-readout strong',root).textContent=value+'%';
  $('.lamp-dimmer',root).style.setProperty('--turn',(value-1)/99*280+'deg');
  range.setAttribute('aria-valuetext',value+'%');
  const dirty=cueDiff(c,s.bank[s.i]),status=$('.cue-store span',root),label=cueStoreLabel(s,dirty);
  if(status.textContent!==label)status.textContent=label;
  for(const button of $$('.cue-store button',root))button.disabled=!dirty;
  const go=$('[data-choice=go]',root),same=cueOnStage(c,s.live);
  if(go.disabled!==same){
   go.disabled=same;
   go.innerHTML=cueTakeLabel(same,s.i);
  }
 },
 bind(s,root){bindCueDial(root)}
});

// Instance: claude
const invitePrompts=['把这份笔记写成一封社区放映会邀请函。','缩短篇幅，方便发到邻居群。','语气亲切些，像在跟邻居聊天。'];
const inviteNames=['初稿','精简稿','亲切稿'];
const inviteOpenings=['一起看场电影吧！','有场电影，等你来！','带上小板凳来呀！'];
function inviteMark(){
 return sv('48 48',fills(18,i=>`<path transform="rotate(${20*i+(i%2?3:0)} 24 24)" d="M22 25L${21+i%3} ${1+i%4}h${3+i%3}L26 24Z"/>`),'invite-mark');
}
function inviteText(s){
 const [time,place,film,guests]=s.notes;
 const body=[
  [`${time}，我们会在${place}挂起一块白幕，放映《${film}》。欢迎${guests}一起来看。`,
   '散场后，想请大家再坐一会儿。还记得你看的第一场电影吗？那天坐在你身边的是谁？我们想听听你的故事。',
   '免费入场，请自带小板凳。','社区放映小组'],
  [`${time}，${place}放映《${film}》，欢迎${guests}参加。免费入场，请自带小板凳。`],
  [`${guests}，来一起看《${film}》吧！${time}，咱们在${place}碰头。`,
   '不用买票，拎把小板凳来就行。电影放完，咱们围坐一圈，聊聊小时候看电影的趣事。',
   '到时候见！','社区放映小组']
 ];
 return [inviteOpenings[s.current],...body[s.current]];
}
function inviteMode(q,again){
 if(/翻译|英文|英语|日语|正式|严肃|不要|别用|\d+\s*字/.test(q))return -1;
 if(!again)return /邀请|请柬|拟稿/.test(q)?0:-1;
 const short=/缩短|精简|简短|简洁|简练|短些|短点|短一|压缩|群发|缩写/.test(q);
 const warm=/亲切|轻松|随和|口语|聊天|温暖|友好|温柔|随意|活泼|亲和|温和|自然|换个语气|换一种语气|改语气|调整语气/.test(q);
 return short===warm?-1:short?1:2;
}
// The guide scrolls in a dialog. The extracted page scrolls in the window.
function showInvite(root,selector,focus=false){
 queueMicrotask(()=>{
  if(!root.isConnected)return;
  const el=$(selector,root);
  if(!el)return;
  if(focus)el.focus({preventScroll:true});
  const thread=el.closest('.invite-thread'),height=root.closest('.study-body')?.clientHeight||innerHeight;
  const area=thread&&thread.offsetHeight<height-24?thread:el;
  area.scrollIntoView({block:'nearest',behavior:'instant'});
 });
}
defineInstance('claude',{
 title:'社区放映会邀请函',icon:'MessagesSquare',tip:'编辑放映笔记，点箭头拟稿。第二轮可以缩短篇幅或调整语气，再切换版本复制正文。两轮都在本地完成。',
 typeSamples:['.invite-letter p,.invite-summary span,.invite-fields label','small'],
 start:()=>({notes:['本周六 19:30','梧桐里社区小院','巷口的夏天','邻居和孩子们'],questions:[],current:0,prompt:invitePrompts[0]}),
 adopt(s,m,view,n){
  if(!m.active&&!n&&!m.local)return;
  s.current=m.active?n:0;
  s.questions=m.active||n?[invitePrompts[0]]:[];
  if(m.active&&n)s.questions[n]=invitePrompts[n];
  s.prompt=m.active?'':invitePrompts[n];
  s.editing=null;s.error='';
 },
 render(s){
  const ready=!!s.questions[0],i=s.current;
  const head=`<header class="invite-head"><b lang="en">Claude</b><small>两轮离线范例 · 不会外发</small></header>`;
  if(s.editing){
   return head+`<div class="invite-editor">
    <h2>${inviteMark()}放映笔记</h2>
    <div class="invite-fields">${['时间','地点','片名','观众'].map((title,n)=>`<label>${title}<input type="text" data-adjust="note${n}" maxlength="42" value="${esc(s.editing[n])}" required></label>`).join('')}</div>
    <div class="case-row">${action('cancel','取消')}${action('save',ready?'更新各稿':'保存笔记',null,'invite-primary','',s.editing.some(v=>!v.trim()))}</div>
   </div>`;
  }
  const [time,place,film,guests]=s.notes.map(esc);
  const note=`<div class="invite-note">
    <div class="case-row"><button type="button" data-choice="details" aria-expanded="${!!s.details}" class="invite-summary">
      ${ic('FileText')}<span>${time} · ${place}</span>${ic('ChevronDown')}</button>
     ${action('edit',ic('Pencil'),null,'invite-edit','编辑放映笔记')}</div>
    ${s.details?`<p>在${place}放映《${film}》。邀请${guests}，免费入场，自带小板凳。散场后聊聊第一次看电影的经历。</p>`:''}
   </div>`;
  const composer=`<div class="invite-compose">
    <textarea rows="1" data-adjust="prompt" aria-label="${ready?'改写要求':'写作要求'}" placeholder="${ready?'回复 Claude…':'请写一封邀请函…'}" maxlength="240" ${s.error?'aria-describedby="invite-error" aria-invalid="true"':''}>${esc(s.prompt)}</textarea>
    ${ready?'':note}
    <div class="invite-send">
     ${ready?['缩短篇幅','语气亲切些'].map((v,n)=>s.questions[n+1]?'':action('suggest:'+(n+1),v)).join(''):'<small>拟稿后可缩短篇幅或改语气</small>'}
     ${action('send',ic('ArrowUp'),null,'invite-primary',ready?'按要求改写邀请函':'拟写邀请函',!s.prompt.trim())}
    </div>
    ${s.error?'<p id="invite-error" role="alert">'+s.error+'</p>':''}
   </div>`;
  if(!ready)return head+`<div class="invite-start"><h2>${inviteMark()}今天想写点什么？</h2>${composer}</div>`;
  const [title,...body]=inviteText(s).map(esc);
  const versions=s.questions.length>1?`<div class="invite-versions" role="group" aria-label="查看稿件">${s.questions.map((v,n)=>v?action('version:'+n,inviteNames[n],i===n):'').join('')}</div>`:'';
  return head+`<div class="invite-thread">
    <div class="invite-request">${action('edit',ic('FileText')+'放映笔记',null,'','编辑放映笔记')}<p>${esc(s.questions[i])}</p></div>
    <article class="invite-letter" aria-label="${inviteNames[i]}" tabindex="-1">
     <h2>${inviteMark()}${title}</h2>${body.map((line,n)=>'<p>'+(i===1&&n===0||i===2&&n===1?'<mark>'+line+'</mark>':line)+'</p>').join('')}
    </article>
    <div class="invite-tools">${action('copy',ic('Copy')+'复制'+inviteNames[i])}${versions}</div>
    <div class="invite-manual" role="status"></div>${composer}
   </div>`;
 },
 act(s,k,n,root){
  if(k==='details'){s.details=!s.details;return 'details'}
  if(k==='edit'){s.editing=s.notes.slice();showInvite(root,'.invite-editor');return 'note0'}
  if(k==='cancel'||k==='save'){
   if(k==='save')s.notes=s.editing.map(v=>v.trim());
   s.editing=null;
   showInvite(root,'[data-choice=edit]');
   return 'edit';
  }
  if(k==='copy'){
   const letter=inviteText(s).join('\n\n'),version=s.current;
   // copyText may fall back synchronously, before the new markup is mounted.
   copyText(letter,inviteNames[version],()=>queueMicrotask(()=>{
    const box=$('.invite-manual',root);
    if(!box||!root.isConnected||version!==s.current||inviteText(s).join('\n\n')!==letter)return;
    box.innerHTML='<label>未能自动复制，请手动复制'+inviteNames[version]+'<textarea readonly rows="4">'+esc(letter)+'</textarea></label>';
    const text=$('textarea',box);
    text.focus();text.select();
    showInvite(root,'.invite-manual');
   }));
   return 'copy';
  }
  if(k==='version'){s.current=n;showInvite(root,'.invite-letter');return}
  if(k==='suggest'){s.prompt=invitePrompts[n];s.error='';showInvite(root,'.invite-compose');return 'prompt'}
  if(k!=='send'||!s.prompt.trim())return;
  const q=s.prompt.trim(),again=!!s.questions[0];
  const mode=inviteMode(q,again);
  if(mode===-1){
   s.error=again?'离线范例支持缩短篇幅或改成亲切的语气。':'离线范例仅支持按放映笔记写邀请函。';
   showInvite(root,'.invite-compose');
   return 'prompt';
  }
  s.questions[mode]=q;s.current=mode;s.prompt='';s.error='';
  showInvite(root,'.invite-letter',true);
  return 'copy';
 },
 adjust(s,key,value,root){
  if(key==='prompt'){
   s.prompt=value;s.error='';
   $('#invite-error',root)?.remove();
   const input=$('[data-adjust=prompt]',root);
   input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
   $('[data-choice=send]',root).disabled=!value.trim();
  }else{
   s.editing[Number(key.slice(4))]=value;
   $('[data-choice=save]',root).disabled=s.editing.some(v=>!v.trim());
  }
 },
 key(s,e,root){
  if(e.isComposing)return;
  if(e.key==='Escape'&&s.editing){e.preventDefault();e.stopPropagation();$('[data-choice=cancel]',root).click();return true}
  if(e.key!=='Enter'||e.shiftKey||!e.target.matches('[data-adjust]'))return;
  e.preventDefault();e.stopPropagation();
  $(s.editing?'[data-choice=save]':'[data-choice=send]',root).click();
  return true;
 }
});

// Instance: linear-eng
defineInstance('linear-eng',{
 title:'构建失败排查',icon:'Terminal',tip:'选择一轮构建，对照失败步骤和日志。在示例中应用修复并重试，回到该分支核对结果。',
 runs:['main','design/search','fix/sidebar','main','docs/gallery'],
 failure(n,done){
  if(done.includes(n))return null;
  if(n===1)return {phase:1,issue:'搜索框缺少焦点色变量'};
  if(n===2)return {phase:2,issue:'侧栏在 320px 下溢出 18px'};
  return null;
 },
 start:()=>({i:1,step:1,done:[]}),
 adopt(s,m){s.i=(m.n+1)%this.runs.length;s.step=this.failure(s.i,s.done)?.phase??2},
 render(s){
  const j=s.i,runs=this.runs,failed=n=>this.failure(n,s.done),bad=failed(j);
  const phase=bad?.phase,steps=['准备','编译','布局检查'],logs=['依赖校验通过','18 个组件样式已生成','全部页面通过布局检查'];
  const failedStep=bad&&s.step===phase,blocked=bad&&s.step>phase;
  const result=failedStep?bad.issue:blocked?'上一步失败，等待重试':logs[s.step];
  return `<header class="case-row"><h2>构建记录</h2><small>studio / web<span>　·　最近 5 次</span></small></header>
    <div class="ci-dots">${runs.map((branch,n)=>action('build:'+n,'<i style="--n:'+[62,44,80,72,50][n]+'%"></i><b>#'+(418-n)+'</b><span>'+(failed(n)?'失败':'通过')+'</span>',n===j,failed(n)?'bad':'',branch)).join('')}</div>
    <section class="ci-log"><h3>#${418-j}　${runs[j]}</h3>
    <div class="ci-steps">${steps.map((v,n)=>action('step:'+n,(n===phase?'× ':n>phase?'– ':'✓ ')+v,n===s.step,n===phase?'bad':n>phase?'blocked':'')).join('')}</div>
    <output class="${failedStep?'bad':''}"><strong>0${s.step+1}　${steps[s.step]} · ${failedStep?'失败':blocked?'未执行':'通过'}</strong>${result}</output>
    ${bad?action('rerun',j===2?'允许侧栏换行并重试':'补充焦点色并重试'):'<b>✓ '+(s.done.includes(j)?'重试成功':'构建通过')+'</b>'}</section>`;
 },
 act(s,k,n){if(k==='build'){s.i=n;s.step=this.failure(n,s.done)?.phase??2}if(k==='step')s.step=n;if(k==='rerun'){s.step=this.failure(s.i,s.done).phase;s.done.push(s.i);return 'build:'+s.i}}
});
