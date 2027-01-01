/* Interaction patterns. All sample data is in-memory. */
const panel=(body,cls='')=>'<div class="u-panel '+cls+'">'+body+'</div>';
const textButton=(text,act='next',cls='u-main')=>btn(text,act,'',cls);
const pressSwitch=(name,act,on,disabled=false)=>`<button class="u-switch" role="switch" aria-label="${name}" data-act="${act}" aria-checked="${!!on}" ${disabled?'disabled':''}><i></i></button>`;
const cmdItems=[['SunMoon','切换主题','theme dark light'],['Plus','新建笔记','new note'],['Star','查看星标','star favorites']];
function cmdList(filter,n){
 let matches=cmdItems.map((x,k)=>[...x,k]).filter(([,name,en])=>(name+en).toLowerCase().includes(filter.toLowerCase().trim()));
 return matches.map(([icon,title,en,k],i)=>btn('<span>'+ic(icon)+title+'</span>'+ic('CornerDownLeft'),'cmd-'+k,title,i===n?'picked':'')).join('')||'<span class="cmd-none">'+ic('SearchX')+'没有匹配的命令</span>';
}
function refreshCmd(a){
 a.find('.cmd-list').innerHTML=cmdList(a.find('input').value,a.s.n);
}
demo('command',s=>{
 const theme=s.light?'cmd-light':'';
 if(s.panel==='editor')return panel(`<div class="cmd-page">
  <div class="between"><b>${ic('FilePlus2')} ${s.notes[s.count-1]?'编辑':'已创建'}笔记 ${s.count}</b>${btn(ic('Star'),'star','星标这篇笔记','cmd-fav',!!s.star)}</div>
  <input type="text" autocomplete="off" maxlength="18" placeholder="输入笔记标题" aria-label="笔记标题" value="${esc(s.title||'')}">
  <div class="between"><small>仅本次打开时保留</small>${textButton('保存并返回','back')}</div></div>`,theme);
 if(s.panel==='stars'){
  const notes=s.notes||[],count=notes.filter(n=>n.star).length;
  const rows=notes.map((n,i)=>n.star||s.all?btn(ic(n.star?'Star':'NotebookPen')+'<span>'+esc(n.title)+'</span>'+ic('ChevronRight'),'edit-'+i,'编辑'+n.title,'cmd-note'+(n.star?' is-starred':'')):'').reverse().join('');
  const list=rows||`<div class="cmd-empty">${ic('Star')}<span>还没有星标笔记</span>${textButton('新建并加星','new-star','cmd-add')}</div>`;
  return panel(`<div class="cmd-page cmd-library"><div class="between">
   <div class="cmd-scope" role="group" aria-label="笔记范围">
    ${btn('星标 · '+count,'favorites','','',!s.all)}${btn('全部 · '+notes.length,'everything','','',!!s.all)}
   </div>${textButton('返回','back')}</div>
   <div class="cmd-stars" aria-label="${s.all?'全部':'星标'}笔记">${list}</div></div>`,theme);
 }
 return panel(`<label class="command-input row">${ic('Search')}<input aria-label="查找命令" type="search" maxlength="30" placeholder="输入命令…" autocomplete="off">${ic('Command')}</label><div class="cmd-list">${cmdList('',0)}</div><div class="cmd-info" role="status">${s.info?ic('CircleCheck')+esc(s.info):'↑ ↓  选择　　 ↵  执行'}</div>`,theme);
},{
 action(a,act){
  const {s}=a;
  if(act==='star'){
   s.star=!s.star;
   a.find('.cmd-fav').setAttribute('aria-pressed',s.star);
   return;
  }
  if(act==='everything'||act==='favorites'){
   s.all=act==='everything';a.redraw(act);return;
  }
  if(act==='cmd-0'){
   s.light=!s.light;s.info=s.light?'已切换到浅色主题':'已切换到深色主题';
  }else if(act==='cmd-1'||act==='new-star'||act.startsWith('edit-')){
   s.notes??=[];
   s.count=act.startsWith('edit-')?+act.slice(5)+1:s.notes.length+1;
   const prev=s.notes[s.count-1];
   s.title=prev?.title||'';s.star=prev?.star||act==='new-star';
   s.panel='editor';
  }else if(act==='cmd-2'){s.panel='stars';s.all=false}
  else if(act==='back'){
   if(s.panel==='editor'){
    s.title=a.find('input').value.trim()||'笔记 '+s.count;
    s.notes[s.count-1]={title:s.title,star:s.star};
    s.info='已保存「'+s.title+'」';
   }else s.info='';
   s.panel=null;
  }
  s.n=0;a.redraw(s.panel==='stars'?'back':null);a.find('input')?.focus({preventScroll:true});
 },on:{input(a){if(!a.s.panel){a.s.n=0;refreshCmd(a)}},keydown(a,e){
   if(e.isComposing)return;
   if(a.s.panel){
    if(e.key==='Escape'||(e.key==='Enter'&&e.target.tagName==='INPUT')){
     e.preventDefault();e.stopPropagation();a.find('[data-act=back]').click();
    }
    return;
   }
   const len=a.all('.cmd-list button').length;
   if(e.key==='Escape'&&a.find('input').value){e.stopPropagation();e.preventDefault();a.find('input').value='';a.s.n=0;refreshCmd(a);return}
   if(!len)return;
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();a.s.n=(a.s.n+(e.key==='ArrowUp'?-1:1)+len)%len;refreshCmd(a);a.find('input').focus({preventScroll:true})}
   if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();a.find('.cmd-list .picked')?.click()}
  }}
});
const wizardAnswers=[['海边','山间','城市'],['1 天','2 天','3 天'],['明信片','方形卡纸']];
const tripPhotos=['日照雪峰','海边白帆','光影街巷','春日田野'];
const tripRoutes=[['海岸步道','灯塔日出','渔港市集'],['山麓茶园','森林栈道','山顶观景'],['老城街巷','美术馆','城市夜游']];
function tripSteps(s){
 return `<div class="trip-steps">${['目的地','规格','预览','完成'].map((t,i)=>
  `<button data-act="pick-${i}" aria-label="第 ${i+1} 步，${t}" ${i===s.n?'aria-current="step"':''} ${i>(s.visited??0)?'disabled':''}><i>${i<s.n?ic('Check'):i+1}</i>${t}</button>`).join('')}</div>`;
}
demo('wizard',s=>{
 const [place,days,size]=s.answers||[0,1,0],index=s.cover??[1,0,2][place];
 const caption=tripPhotos[index],format=size?'10 × 10':'15 × 10';
 const picture=`<div class="wizard-print${size?' square':''}">${photo(index,'full')}</div>`;
 const options=(field,act)=>wizardAnswers[field].map((value,i)=>btn(value,act+'-'+i,'','',i===[place,days,size][field])).join('');
 const summary=wizardAnswers[0][place]+' · '+wizardAnswers[1][days];
 if(s.n===3){
  return `<div class="trip-done">
   <div class="between"><b>${ic('CircleCheck')}已生成旅行计划</b>${btn('重新开始','reset')}</div>
   <div>${picture}<section><b>${summary}</b><ol>${tripRoutes[place].slice(0,days+1).map((stop,i)=>`<li><small>DAY 0${i+1}</small>${stop}</li>`).join('')}</ol></section></div>
   <div class="between"><span>${caption} · ${format} cm</span>${btn('返回预览','prev')}</div>
  </div>`;
 }
 const choices=[
  `<strong>这次去哪里？</strong><div>${options(0,'ans')}</div>`,
  `<div role="group" aria-label="天数"><small>天数</small>${options(1,'ans')}</div><div role="group" aria-label="卡纸"><small>卡纸</small>${options(2,'paper')}</div>`,
  `<strong>${summary}</strong><span>${wizardAnswers[2][size]} · ${format} cm</span>`
 ];
 return `<div class="trip-plan">${tripSteps(s)}
  <div class="trip-content">${picture}<section>${choices[s.n]}</section></div>
  <div class="between wizard-nav">
   ${s.n?btn(ic('ChevronLeft')+'上一步','prev'):'<span>'+caption+'</span>'}
   ${s.n===2?btn(ic('Image')+caption,'photo','换一张照片，当前'+caption):''}
   ${textButton(s.n===2?'生成行程卡':'下一步 '+ic('ArrowRight'))}
  </div>
 </div>`
},{action(a,k){
 const s=a.s,[act,value]=k.split('-');
 s.answers??=[0,1,0];
 if(act==='reset'){a.reset();a.find('[data-act=ans-0]').focus({preventScroll:true});return}
 if(act==='ans'||act==='paper'){
  const field=act==='paper'?2:s.n;
  if(!field&&s.answers[field]!==+value)delete s.cover;
  s.answers[field]=+value;
 }else if(act==='photo')s.cover=((s.cover??[1,0,2][s.answers[0]])+1)%tripPhotos.length;
 else{
  if(act==='pick'&&+value>(s.visited??0))return;
  s.n=act==='pick'?+value:s.n+(act==='prev'?-1:1);
  s.visited=Math.max(s.visited??0,Math.min(2,s.n));
  a.redraw(s.n===3?'prev':'pick-'+s.n);return
 }
 a.redraw()
}});
const dragLabels=['Sketch ideas','Choose colors','Build layout'];
function cancelReorder(a,e){
 const grab=a.s.grab;
 if(!grab||(e&&grab.pointer!==e.pointerId))return;
 delete a.s.grab;
 a.redraw();
}
function moveItem(a,from,to){
 if(to<0||to>=3||from===to)return;
 const order=a.s.order??=[0,1,2],id=order[from];
 order.splice(to,0,order.splice(from,1)[0]);a.s.last=id;a.redraw('grip-'+id);
}
demo('drag',s=>`<div class="drag-board"><div class="between"><b>Priority</b><small>01 — 03</small></div>${(s.order||[0,1,2]).map((id,i)=>'<div class="drag-item '+(s.last===id?'just-moved':'')+'">'+icoBtn('GripVertical','grip-'+id,'拖动或按上下键调整'+dragLabels[id],'grip')+'<span>'+dragLabels[id]+'</span><div>'+[0,1].map(k=>'<button aria-label="'+(k?'下移':'上移')+dragLabels[id]+'" data-act="'+(k?'down':'up')+'-'+id+'" '+((k?i===2:i===0)?'disabled':'')+'>'+ic(k?'ChevronDown':'ChevronUp')+'</button>').join('')+'</div></div>').join('')}</div>`,{
 action(a,act){const [type,id]=act.split('-'),idx=(a.s.order||[0,1,2]).indexOf(+id);if(type==='grip')return;moveItem(a,idx,idx+(type==='up'?-1:1))},
 on:{
  pointerdown(a,e){
   const grip=e.target.closest('.grip');if(!grip||e.button!==0||a.s.grab||!e.isPrimary)return;
   const items=a.all('.drag-item'),index=items.indexOf(grip.parentElement);
   a.s.grab={pointer:e.pointerId,index,to:index,y:e.clientY,dy:items[1].getBoundingClientRect().y-items[0].getBoundingClientRect().y};
   grip.setPointerCapture(e.pointerId);items[index].classList.add('dragging')
  },
  pointermove(a,e){
   const g=a.s.grab;if(!g||g.pointer!==e.pointerId)return;
   const dy=e.clientY-g.y;
   const to=Math.max(0,Math.min(2,g.index+Math.round(dy/g.dy)));g.to=to;
   const board=a.find('.drag-board');
   board.classList.toggle('inserting',g.index!==to);
   board.style.setProperty('--drop',to);
   a.all('.drag-item').forEach((el,i)=>{
     el.style.translate='0 '+(i===g.index?Math.max(-g.index*g.dy,Math.min((2-g.index)*g.dy,dy)):i>g.index&&i<=to?-g.dy:i<g.index&&i>=to?g.dy:0)+'px';
   });
  },
  pointerup(a,e){const g=a.s.grab;if(!g||e.pointerId!==g.pointer)return;delete a.s.grab;if(g.index!==g.to)moveItem(a,g.index,g.to);else a.redraw()},
  pointercancel:cancelReorder,lostpointercapture:cancelReorder,
  keydown(a,e){
   if(a.s.grab){
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancelReorder(a)}
    return
   }
   if(!e.target.closest('.grip')||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const i=a.all('.grip').indexOf(e.target.closest('.grip'));moveItem(a,i,i+(e.key==='ArrowUp'?-1:1))}
 }
});
demo('undo',s=>{
 const labels=['项目简报','用户研究','设计规范'],hidden=s.stack||[];
 const body=labels.map((v,i)=>hidden.includes(i)?'':`<div class="between"><b>${ic(['FileText','Users','SwatchBook'][i])}${v}</b>${icoBtn('Archive','hide-'+i,'归档'+v)}</div>`).join('');
 const empty=`<div class="undo-cleared">${ic('Archive')}<b>已全部归档</b><small>3 份文档已移至归档区</small></div>`;
 return `<div class="undo-stack">${body||empty}</div>
 ${hidden.length?`<div class="snack between fade-on"><span role="status">已归档「${labels[hidden.at(-1)]}」</span>${textButton(ic('Undo2')+'撤销','undo','')}</div>`:'<div class="undo-caption">归档后可以逐项撤销</div>'}`;
},{action(a,act){
 const hidden=a.s.stack??=[];
 if(act==='undo')a.redraw('hide-'+hidden.pop());
 else{hidden.push(+act.slice(5));a.redraw('undo')}
}});
function handbookArt(){
 return sv('16 19',`<rect width="15" height="18" x=".5" y=".7" rx=".9" fill="#af6556"/><rect width="15" height="18" x=".5" y=".2" rx=".9" fill="#ffd7a0"/>
 <path d="M2 0V18" stroke="#d3885b" stroke-width=".55"/>
 <path fill="#284f42" d="M9 18 8.6 11Q4 10 4 8Q7 8 8.6 10V6H9V12Q11 10 14 10Q13 14 9 13V18Z"/>
 <g transform="translate(8.5 6)" fill="#d94538">${fills(6,i=>'<ellipse transform="rotate('+i*60+')" cy="-2" rx="1.3" ry="2"/>')}<circle r="1.3" fill="#ffebbc"/></g>
 <path d="M4 15H7M4 16H6" stroke="#9d4b37" stroke-width=".35"/>`,'draft-art')
}
demo('confirm',s=>{
 const name='春日展览手册';
 const draft=`<div class="between draft-file">${handbookArt()}<div><b>${name}</b><span>未发布的草稿　·　6 页</span></div></div>${textButton('移除草稿','confirm','u-danger')}`;
 const question=`<div class="between draft-file">${ic('CircleAlert')}<div><b>要移除这份草稿吗？</b><span>《${name}》</span></div></div><p>草稿将从当前列表移除，可在此恢复。</p><div class="between">${textButton('取消','cancel','u-secondary')}${textButton('确认移除','delete','u-danger')}</div>`;
 const removed=`<div class="between draft-file">${ic('Trash2')}<div><b>草稿已移除</b><span>《${name}》</span></div></div>${textButton(ic('Undo2')+'恢复草稿','reset','u-secondary')}`;
 return panel([draft,question,removed][s.n]);
},{action(a,act){
 a.s.n=act==='confirm'?1:act==='delete'?2:0;
 a.redraw(['confirm','cancel','reset'][a.s.n]);
},on:{keydown(a,e){if(a.s.n===1&&e.key==='Escape'){e.preventDefault();e.stopPropagation();a.s.n=0;a.redraw('confirm')}}}});
const places=[
 ['海边小镇','sea beach town',1,'沿海步道','3.2 公里','顺着石阶走下去，白帆就在松树背后。'],
 ['山间木屋','mountain cabin',0,'雪峰环线','5.6 公里','从林间小径出发，赶在日落前到木屋。'],
 ['山谷茶园','tea valley',3,'茶山小径','2.1 公里','晨雾散去时，山脊上的茶田最适合拍照。']
];
function locationResults(q){
 const list=places.map(([t,en,p,route,dist],k)=>((t+en).includes(q.toLowerCase().trim())?btn(photo(p)+'<b>'+t+'</b><span>'+dist+'</span>'+ic('ArrowUpRight'),'place-'+k):'')).filter(Boolean);
 const empty=`<div class="where-none">${ic('SearchX')}<b>没有匹配的地点</b>${btn('查看全部地点','restore')}</div>`;
 return `<small role="status">地点　·　${list.length} 个结果</small>${list.join('')||empty}`;
}
demo('searchbox',s=>{
 if(s.open!=null){
  const [name,,p,route,dist,note]=places[s.open];
  return panel(`<div class="where-open">${photo(p)}${btn(ic('ArrowLeft')+'返回','back')}<div class="between"><b>${name}</b><small>${ic('MapPin')}${route} · ${dist}</small></div><p>${note}</p></div>`);
 }
 return panel(`<div class="where-field row"><label class="row">${ic('Search')}<input type="search" autocomplete="off" aria-label="查找地点" maxlength="28" value="${esc(s.q??'')}" placeholder="搜索目的地"></label>${icoBtn('X','clear','清空输入')}</div><div class="where-matches">${locationResults(s.q||'')}</div>`);
},{action(a,act){
 if(act==='clear'||act==='restore')a.s.q='';
 const old=a.s.open;
 a.s.open=act.startsWith('place')?+act.slice(6):null;
 a.redraw(act==='back'?'place-'+old:'back');
 if(act==='clear'||act==='restore')a.find('input').focus({preventScroll:true});
},on:{input(a,e){a.s.q=e.target.value;a.find('.where-matches').innerHTML=locationResults(a.s.q)}}});
const toolsList=[['画板','Palette','111'],['笔记','BookText','110'],['配色','Pipette','101'],['图标','Shapes','011']];
demo('filter',s=>{
 const selected=s.selected||[],matches=toolsList.filter(([,,options])=>selected.every(k=>options[k]==='1'));
 const filters=['免费','中文','离线'];
 return `<div class="between"><b>设计工具</b>${btn(ic('RotateCcw')+'重置','reset')}</div>
 <div class="u-filter">${filters.map((v,i)=>btn((selected.includes(i)?ic('Check'):'')+v,'tag-'+i,'',selected.includes(i)?'picked':'',selected.includes(i))).join('')}</div>
 <small role="status">找到 ${matches.length} 款</small><div class="matched-tools" data-count="${matches.length}">
 ${matches.map(([name,icon,flags])=>`<div data-icon="${icon}">${ic(icon)}<b>${name}</b>${matches.length<3?'<span>'+filters.filter((v,i)=>flags[i]==='1').join(' · ')+'</span>':''}</div>`).join('')}</div>`
},{action(a,act){if(act==='reset')return false;const i=+act.slice(4),sel=a.s.selected||[];a.s.selected=sel.includes(i)?sel.filter(k=>k!==i):[...sel,i];a.redraw()}});
demo('toggle',s=>{
 const values=s.val||[true,true,false];
 return panel(['允许通知','提示音','振动'].map((title,i)=>`<label class="between setting-row ${i&&!values[0]?'dim':''}"><b>${ic(['Bell','Volume2','Smartphone'][i])}${title}</b>${pressSwitch(title,'sw-'+i,values[i],i&&!values[0])}</label>`).join(''))
},{action(a,act){a.s.val??=[true,true,false];const i=+act.slice(3);a.s.val[i]=!a.s.val[i];a.redraw()}});
const ratings=['请打分','很不满意','不太满意','一般','满意','非常满意'];
function ratingFace(score){
 const lips=['M7 13H13','M6 15Q10 8 14 15','M7 14Q10 11 13 14','M7 13H13','M6 12Q10 17 14 12','M6 12Q10 20 14 12Z'];
 const eyes=score===5?'M5 8q1 -3 3 0M12 8q2 -3 3 0':'M7 7v1M13 7v1';
 return sv('20 20',`<circle cx="10" cy="10" r="9" fill="${['#ede5d8','#ff9882','#ffc078','#ffdb78','#ffcf5e','#ffc441'][score]}"/>
  <path d="${eyes}" stroke="#533521" stroke-width="1.8" stroke-linecap="round"/>
  <path d="${lips[score]}" stroke="#533521" stroke-width="1.2" stroke-linecap="round" fill="${score===5?'#8f4432':'none'}"/>`,'rating-face')
}
function previewRating(a,k){
 a.all('.rate-stars button').forEach((b,i)=>{
  b.classList.toggle('lit',i<k);
  b.setAttribute('aria-pressed',i+1===(a.s.score??4));
 });
 a.find('.rating-text').textContent=ratings[k];
 a.find('.rating-face').outerHTML=ratingFace(k);
}
demo('rating',s=>{
 const score=s.score??4,label=s.stones?'换成星星评分':'换成石子评分';
 const face=ratingFace(score);
 return panel(`<div class="between">
  <b>${s.cover?btn(face,'surface',label,'rating-mood'):face}这次体验怎么样？</b>
  ${s.cover?'':btn(ic('ArrowRightLeft')+(s.stones?'星星':'石子'),'surface',label,'rating-surface')}
 </div><div class="rate-stars">${fills(5,i=>btn(s.stones?i+1:ic('Star'),'pick-'+(i+1),(i+1)+(s.stones?' 分':' 星'),i<score?'lit':'',i+1===score))}</div>
 <div class="between rating-foot"><span class="rating-text" role="status">${ratings[score]}</span>${btn('清空重选','clear')}</div>`,s.stones?'stone-score':'')
},{
 mount(a){if(a.view.closest('#gallery')){a.s.cover=true;a.redraw()}},
 action(a,act){
  if(act==='surface'){a.s.stones=!a.s.stones;a.redraw('surface');return}
  a.s.score=act==='clear'?0:+act.slice(5);previewRating(a,a.s.score)
 },
 on:{
  pointerover(a,e){const b=e.target.closest('.rate-stars button');if(b&&e.pointerType!=='touch')previewRating(a,+b.dataset.act.slice(5))},
  pointerout(a,e){if(e.target.closest('.rate-stars button'))previewRating(a,a.s.score??4)},
  keydown(a,e){
   const b=e.target.closest('.rate-stars button');if(!b)return;
   const v=+b.dataset.act.slice(5),score={ArrowRight:v+1,ArrowLeft:v-1,Home:1,End:5}[e.key];
   if(!Number.isInteger(score))return;
   e.preventDefault();e.stopPropagation();
   const next=a.find('[data-act="pick-'+Math.min(5,Math.max(1,score))+'"]');
   next.focus({preventScroll:true});next.click()
  }
 }
});
function validateCode(a,submit=false){
 const input=a.find('input'),v=input.value,issue=v.length<2?'至少输入 2 个字符':v.length>18?'最多输入 18 个字符':!/^[-a-z0-9]+$/i.test(v)?'只可使用英文字母、数字和短横线':'';
 a.find('.valid-field span').textContent=v.length+'/18';
 if(submit&&!issue){
  a.s.code=v;a.s.n=1;a.redraw('again');return;
 }
 a.find('.valid-msg').innerHTML=ic(issue?'CircleAlert':'CircleCheck')+(issue||'代号格式正确');
 input.setAttribute('aria-invalid',!!issue);
 if(submit)input.focus({preventScroll:true});
}
demo('validation',s=>s.n?panel(`<div class="valid-project" role="status">${ic('FolderPlus')}<span><b>项目已创建</b><small>${esc(s.code)}</small></span>${ic('CircleCheck')}</div>
 <div class="between">${textButton('修改代号','revise','u-secondary')}${textButton('再建一个','again')} </div>`):panel(`<div class="between valid-head">
  <label for="${s.uid}-code">项目代号</label>
  <div>${btn('含空格','bad-example','填入含空格的示例')}${btn('正确示例','valid-example','填入正确示例')}</div></div>
  <div class="valid-field">${ic('FolderPlus')}<input id="${s.uid}-code" type="text" autocomplete="off" value="${esc(s.code||'')}" placeholder="输入代号" maxlength="18" spellcheck="false" aria-describedby="${s.uid}-message"><span aria-hidden="true">${(s.code||'').length}/18</span></div>
 <small id="${s.uid}-message" class="valid-msg" aria-live="polite">2–18 个字符，支持字母、数字和短横线</small>${textButton('创建项目','submit')}`),{
 action(a,act){
  if(act==='bad-example'||act==='valid-example'){
   const input=a.find('input');
   input.value=act==='bad-example'?'studio 01':'studio-01';
   validateCode(a);input.focus({preventScroll:true});input.select();return;
  }
  if(act==='submit')return validateCode(a,true);
  if(act==='again')a.s.code='';
  a.s.n=0;a.redraw();a.find('input').focus({preventScroll:true});a.find('input').select();
 },
 on:{input:a=>validateCode(a),keydown(a,e){if(!e.isComposing&&e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();validateCode(a,true)}}}
});

function beginHold(a,source){
 if(a.s.pressing!=null||a.s.n!==0)return;
 a.s.pressing=source;a.root.classList.add('holding');
 a.find('.hold-text').textContent='保持按住…';
 a.later(()=>{
  delete a.s.pressing;a.root.classList.remove('holding');a.s.n=2;a.redraw('reset')
 },1200)
}
function cancelHold(a){
 if(a.s.pressing==null)return;
 delete a.s.pressing;a.cancel();a.root.classList.remove('holding');
 a.find('.hold-text').textContent='提前松开，已取消'
}
function endHoldPointer(a,e){if(a.s.pressing===e.pointerId)cancelHold(a)}
demo('hold',s=>`<div class="hold-box">${s.n===0?btn('<i></i><b>'+ic('Fingerprint')+'<span>长按确认<small class="hold-text" role="status">按住 1.2 秒</small></span></b>','hold','长按 1.2 秒确认','hold-btn')+btn('分步确认'+ic('ChevronRight'),'two'):s.n===1?'<b>确认完成任务？</b><small>本周清单　/　提交设计稿</small><div class="row">'+textButton('取消','reset','u-secondary')+textButton('确认','done')+'</div>':ic('CircleCheck')+'<b>已确认完成</b><small>提交设计稿　·　已勾选</small>'+btn('重新体验','reset')}</div>`,{
 mount(a){
  const stop=()=>cancelHold(a);
  window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
  a.onCleanup(()=>{window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',stop)})
 },
 action(a,act){if(act==='hold')return;cancelHold(a);if(act==='reset')return false;a.s.n=act==='two'?1:2;a.redraw(a.s.n===1?'done':'reset')},
 on:{
  pointerdown(a,e){
   const el=e.target.closest('.hold-btn');
   if(!el||!e.isPrimary||e.button!==0||a.s.pressing!=null)return;
   el.setPointerCapture(e.pointerId);beginHold(a,e.pointerId)
  },
  pointermove(a,e){
   if(a.s.pressing!==e.pointerId)return;
   // Capture keeps delivering moves to the button even outside its rounded edge.
   if(!a.find('.hold-btn').contains(document.elementFromPoint(e.clientX,e.clientY)))cancelHold(a)
  },
  pointerup:endHoldPointer,pointerleave:endHoldPointer,pointercancel:endHoldPointer,lostpointercapture:endHoldPointer,
  focusout(a,e){if(e.target.closest('.hold-btn'))cancelHold(a)},
  keydown(a,e){
   if(!e.target.closest('.hold-btn')||![' ','Enter'].includes(e.key))return;
   e.preventDefault();if(!e.repeat)beginHold(a,e.key)
  },
  keyup(a,e){if(a.s.pressing===e.key)cancelHold(a)}
 }
});
function setSwipe(a,progress){
 const card=a.find('.swipe-card');if(!card)return;card.style.transform='translateX('+(-2-progress*23)+'%)';
 card.querySelector('span').style.translate=(progress*8)+'cqw 0';
 card.querySelector(':scope > .ico').style.rotate=progress>.5?'180deg':'0deg';
 const hint=a.find('.swipe-help');if(hint)hint.innerHTML=progress>.6?ic('ArrowRight')+' 向右滑动收回':ic('ArrowLeft')+' 向左滑动';
}
function showSwipe(a,n){
 a.step(n);setSwipe(a,n);
 const card=a.find('.swipe-card');
 card.setAttribute('aria-expanded',!!n);
 card.setAttribute('aria-label',n?'向右滑动或点按收回':'向左滑动或点按显示归档');
 a.find('.swipe-archive').inert=!n
}
demo('swipe',s=>`<div class="swipe-panel"><div class="between"><b>收件箱</b><small>${s.n===2?'0 封':'1 封'}</small></div>${s.n===2?'<div class="archived row">'+ic('Archive')+'<span><b>作品集更新</b><small>已归档 · 收件箱已清空</small></span>'+btn(ic('Undo2')+'撤销','reset')+'</div>':'<div class="swipe-track">'+btn('归档','archive','','swipe-archive')+btn('<i>'+ic('Mail')+'</i><span><b>作品集更新</b><small>新的设计稿已就绪</small></span>'+ic('ChevronLeft'),'show','滑动或点按显示归档','swipe-card')+'</div><div class="swipe-help">'+ic('ArrowLeft')+' 向左滑动</div>'}</div>`,{
 mount(a){showSwipe(a,0)},
 ...dragStudy({
  target:'.swipe-card',
  move(a,d){setSwipe(a,Math.min(1,Math.max(0,a.s.n-d.dx/20)))},
  finish(a,d,cancel){showSwipe(a,!cancel&&Math.abs(d.px)>18?+(d.px<0):a.s.n)},
  press(a,e,act){
   if(act==='reset')return false;
   if(act==='archive'){a.s.n=2;a.redraw('reset');return}
   showSwipe(a,1-a.s.n)
  }
 })
});
demo('disclosure',s=>{
 const v=s.q??85,scale=s.scale??1;
 return panel(`<div class="between"><b>${photo(0,'export-thumb')}图片导出</b><small>JPG</small></div>
 <button type="button" data-act="next" class="advanced" aria-expanded="${!!s.n}">高级选项 ${ic(s.n?'ChevronUp':'ChevronDown')}</button>
 ${s.n?`<label class="between">画质${styledRange('quality','画质',v,30,100,'%')}<output>${v}%</output></label>
 <div class="between"><span>尺寸</span>${segs(['1×','2×','3×'],scale)}</div>`:`<p>画质 ${v}%　 · 　尺寸 ${scale+1}×</p>`}`)
},{action(a,act){if(!act.startsWith('pick-'))return false;a.s.scale=+act.slice(5);a.redraw()},on:{input(a,e){
 a.s.q=+e.target.value;syncRange(e.target);a.find('output').textContent=a.s.q+'%';
}}});
function emptyFolder(){
 return sv('42 16',`<ellipse cx="21" cy="14.8" rx="11.4" ry="1" fill="#d8e7fc"/>
 <path d="M12 13V4a1 1 0 0 1 1 -1h5l2 2h8q1 0 1 1v7Z" fill="#3964c5"/>
 <g transform="rotate(-10 21 7)"><rect x="16" y="1" width="11" height="12" rx=".7" fill="#f3f8ff" stroke="#729ce6" stroke-width=".4"/>
 <path d="M18 4H25M18 6H23" stroke="#6e91d0" stroke-width=".5"/></g>
 <path d="M12 13 14 7.5Q14.2 7 15 7H30Q31 7 30.5 8L29 13Q28.6 14 27 14H13Q11.8 14 12 13" fill="#83b5fc"/>
 <path d="M6 7h3M7.5 5.5v3M33 4h4M35 2v4" stroke="#e28d3e" stroke-width=".8" stroke-linecap="round"/>
 <circle cx="34" cy="12" r=".8" fill="#8faff3"/><circle cx="9" cy="3" r=".7" fill="#8faff3"/>`,'empty-folder')
}
demo('empty',s=>{
 if(!s.n)return panel('<div class="empty-list">'+emptyFolder()+'<b>还没有清单</b><p>创建清单，收集待办事项。</p>'+textButton(ic('Plus')+' 新建清单')+'</div>');
 return panel(`<div class="new-list">
  <div class="between"><b>${ic('ListChecks')}我的新清单</b>${icoBtn('Trash2','next','删除示例清单')}</div>
  ${s.entry?btn(ic(s.done?'CircleCheck':'Circle')+esc(s.entry),'check','','list-entry',!!s.done):`<div class="row"><input type="text" aria-label="第一项待办" placeholder="输入第一项待办" maxlength="12" autocomplete="off">
  <button type="button" data-act="add" aria-label="添加待办" disabled>${ic('Plus')}</button></div>`}
 </div>`)
},{action(a,act){
 if(act==='next'){a.s.n=1-a.s.n;a.s.entry='';a.s.done=false;a.redraw(a.s.n?'':'next');a.find('input')?.focus({preventScroll:true});return}
 if(act==='add')a.s.entry=a.find('input').value.trim();
 if(act==='check')a.s.done=!a.s.done;
 a.redraw('check');
},on:{input(a,e){a.find('[data-act=add]').disabled=!e.target.value.trim()},keydown(a,e){
 if(!e.isComposing&&e.target.tagName==='INPUT'&&e.key==='Enter'){e.preventDefault();a.find('[data-act=add]').click()}
}}});
const updates=['上架春季配色','更新设计规范','新增自适应网格','优化图标对齐','发布夜间主题','新增键盘快捷键','统一按钮样式','改进提示信息','完成易用性测试'];
demo('loadmore',s=>{
 const visible=(s.n+1)*3;
 const icons=['Palette','FileText','LayoutGrid','Image','Moon','Keyboard','Layers','MessageCircle','CircleCheck'];
 const list=updates.slice(0,visible).map((v,i)=>`<div class="between"><span>${ic(icons[i])}${v}</span><time>03.${29-i}</time></div>`);
 return `<div class="logbook">
  <div class="between"><b>更新记录</b><div class="log-batches">${fills(3,i=>`<button data-act="batch-${i}" aria-label="查看第 ${i+1} 批" ${i>s.n?'disabled':''} aria-pressed="${i===s.n}"><i></i></button>`)}</div><small role="status">${visible} / 9</small></div>
  <div class="log-rows" tabindex="0" aria-label="已加载的记录">${list.join('')}</div>${btn(s.n===2?'已全部显示 · 重新开始':ic('Plus')+'加载更多',s.n===2?'reset':'add')}</div>`
},{
 action(a,act,el){
  if(act==='reset')return false;
  if(act.startsWith('batch-')){
   const box=a.find('.log-rows');
   box.scrollTop=box.clientHeight*Number(act.slice(6));return
  }
  if(el.disabled||a.s.n>=2)return;
  const held=document.activeElement===el;
  el.textContent='正在加载…';el.disabled=true;
  a.find('.log-rows').setAttribute('aria-busy','true');
  a.later(()=>{
   const restore=a.root.contains(document.activeElement)||held&&document.activeElement===document.body;
   a.s.n++;a.redraw(restore?(a.s.n===2?'reset':'add'):'');
   const box=a.find('.log-rows'),first=box.children[a.s.n*3];
   box.scrollTop=box.scrollHeight;
   first.classList.add('log-new');
   a.later(()=>first.classList.remove('log-new'),1500)
  },530)
 },
 mount(a){this.after(a)},
 after(a){
  const box=a.find('.log-rows');
  box.onscroll=()=>{
   const pos=Math.round(box.scrollTop/box.clientHeight);
   a.all('.log-batches button').forEach((el,i)=>el.setAttribute('aria-pressed',pos===i))
  }
 }
});
const bulkNames=['整理本周任务','更新产品原型','记录用户反馈'];
demo('bulk',s=>{
 const done=s.done||[],picked=s.picked||[],all=done.length+picked.length===bulkNames.length;
 const toggle=done.length===3?btn('重置','reset'):
  `<button role="checkbox" aria-checked="${all?'true':picked.length?'mixed':'false'}" data-act="all"><i></i>${all?'取消全选':'全选'}</button>`;
 const count=picked.length?'已选 '+picked.length+' 项':done.length?'已完成 '+done.length+' 项':'';
 return panel(`<div class="between"><b>今日待办</b><span class="bulk-count" role="status">${count}</span>${toggle}</div>
  <div class="bulk-list">${bulkNames.map((t,i)=>`<button data-act="sel-${i}" aria-pressed="${picked.includes(i)}" ${done.includes(i)?'disabled':''}>${ic(done.includes(i)?'CircleCheck':picked.includes(i)?'SquareCheck':'Square')}${t}<small>${['计划','原型','调研'][i]}</small></button>`).join('')}</div>
  <button class="u-main" data-act="finish" ${picked.length?'':'disabled'}>${done.length===3?'全部已完成':'标记完成'}</button>`)
},{action(a,act,el,event){
 if(act==='reset')return false;
 const s=a.s,done=s.done??=[],p=s.picked??=[];
 const available=bulkNames.map((_,i)=>i).filter(i=>!done.includes(i));
 if(act==='finish'){
  s.done=[...done,...p];s.picked=[];delete s.anchor;
  a.redraw(s.done.length===3?'reset':'all');
  return;
 }
 if(act==='all'){
  s.picked=p.length===available.length?[]:available;
  delete s.anchor;
 }else{
  const k=+act.slice(4);
  if(event?.shiftKey&&s.anchor!=null){
   const [lo,hi]=[Math.min(s.anchor,k),Math.max(s.anchor,k)];
   s.picked=available.filter(i=>i>=lo&&i<=hi||p.includes(i));
  }else{
   s.picked=p.includes(k)?p.filter(i=>i!==k):[...p,k];
   s.anchor=k;
  }
 }
 a.redraw()
}});
function finishEdit(a,save){
 if(save){const value=a.find('input').value.trim();if(!value)return;a.s.name=value}
 a.s.n=0;a.redraw('edit')
}
demo('inline',s=>{
 const value=esc(s.name??'周末灵感清单');
 return panel('<small>LIST　/　01</small>'+(s.n?'<input type="text" maxlength="18" autocomplete="off" value="'+value+'" aria-label="编辑清单标题"><div class="row">'+textButton('取消','cancel','u-secondary')+textButton('保存','save')+'</div>':'<div class="between"><b>'+value+'</b>'+icoBtn('Pencil','edit','修改清单标题')+'</div><p>随时记下想到的新点子。</p>'))
},{action(a,act){if(act==='edit'){a.s.n=1;a.redraw();a.find('input').focus({preventScroll:true});a.find('input').select();return}finishEdit(a,act==='save')},on:{input(a,e){a.find('[data-act="save"]').disabled=!e.target.value.trim()},keydown(a,e){if(!e.isComposing&&e.target.tagName==='INPUT'&&['Escape','Enter'].includes(e.key)){e.preventDefault();e.stopPropagation();finishEdit(a,e.key==='Enter')}}}});
const tourSteps=[['FolderPlus','新建项目','把同一主题的内容放在一起。'],['Search','快速查找','输入关键词即可定位项目。'],['Star','常用收藏','加星后，下次从收藏里打开。']];
demo('tour',s=>{
 const end=s.n===3;
 const tools=tourSteps.map(([icon,label],i)=>btn(ic(icon),'pick-'+i,label,i===s.n?'current':'',i===s.n)).join('');
 const note=end?`<div class="tour-end"><b role="status">${ic('CircleCheck')} ${s.skipped?'已跳过引导':'已了解 3 个工具'}</b><p>点选任一图标可单独查看说明。</p>${textButton('重新观看','reset')}</div>`:
 `<div class="tour-note fade-on"><div role="status" aria-atomic="true"><b><span>${s.n+1}/3</span>${tourSteps[s.n][1]}</b><p>${tourSteps[s.n][2]}</p></div>
   <div class="between">${btn('跳过','end')}${s.n?btn('上一步','prev'):''}${textButton(s.n===2?'知道了':'下一步')}</div></div>`;
 return `<div class="tour-app"><div class="tour-actions"><strong>我的项目</strong>${tools}</div>
  <div class="tour-files" aria-hidden="true"><div>${ic('Folder')}画册设计</div><div>${ic('FileText')}拍摄清单</div></div>${note}</div>`
},{count:4,action(a,act){
 if(act==='reset'){a.s.skipped=false;a.s.n=0;a.redraw('next');return}
 if(act==='prev'){a.s.n--;a.redraw(a.s.n?'prev':'next');return}
 if(act!=='end'&&!(act==='next'&&a.s.n===2))return false;
 a.s.skipped=act==='end';a.s.n=3;a.redraw('reset')
}});
const tripsBy=[['Footprints','步行','18 分钟'],['Bike','骑行','6 分钟'],['Bus','公交','9 分钟']];
function townMap(){
 // Place all three itineraries on one street network and keep the landmarks fixed.
 const blocks=fills(28,i=>{
  const x=(i%7)*15-3,y=Math.floor(i/7)*16-3;
  return `<g transform="translate(${x} ${y})"><rect width="12" height="13" rx="1.3" fill="${['#e9ebdd','#e4ebe5','#eee8d9'][i%3]}"/><path d="M2 2h4v4H2zM7 2h3v9H7zM2 7h4v4H2z" fill="#d6dccf"/></g>`
 });
 return `<rect width="100" height="62.5" fill="#faf9ee"/>${blocks}
 <path d="M89 -4Q71 2 68 19T44 43T25 68" fill="none" stroke="#94d2e4" stroke-width="7"/>
 <g fill="#accfa9"><rect x="27" y="20" width="19" height="12" rx="2"/><path d="M79 0H100V15H88Z"/><rect x="60" y="47" width="9" height="16" rx="2"/></g>
 <g fill="#71a57c"><circle cx="31" cy="25" r="2"/><circle cx="35" cy="28" r="1.5"/><circle cx="40" cy="24" r="1.8"/><circle cx="87" cy="4" r="1.4"/><circle cx="94" cy="8" r="2"/></g>
 <path d="M5 8V16H61L87 42V45H66L27 6M5 6H50V25H75V45H87" stroke="#fff" stroke-width="3.6" stroke-linejoin="round"/>`
}
demo('drawer',s=>{
 const mode=s.mode??0,[icon,label,time]=tripsBy[mode];
 const route=['M5 6h45v19h25v20h12','M5 6h22l39 39h21','M5 6v10h56l26 26v3'][mode];
 return `<div class="route-art">${sv('100 62.5',townMap()+'<path d="'+route+'" stroke="white" stroke-width="3.2" stroke-linejoin="round"/><path d="'+route+'" stroke="#267052" stroke-width="1.7" stroke-linejoin="round"/><circle fill="#267052" cx="87" cy="45" r="2.5" stroke="white"/><circle fill="#267052" cx="5" cy="6" r="2.5" stroke="white"/>','full')}${ic('MapPin')}</div>
 ${s.n?'<div class="drawer-shade"></div><div class="u-sheet fade-on">'+btn('<i></i>','next','收起出行方式','u-handle')+tripsBy.map(([icn,l,t],i)=>btn(ic(icn)+l+'<span>'+t+'</span>'+ic(i===mode?'CircleCheck':'Circle'),'mode-'+i,'',i===mode?'picked':'',i===mode)).join('')+'</div>':'<div class="travel-ask"><div class="between"><b>'+ic(icon)+label+'</b><span>'+time+'</span></div>'+textButton('选择出行方式 '+ic('ChevronUp'))+'</div>'}`
},dragStudy({
 target:'.u-handle',
 move(a,d){a.find('.u-sheet').style.translate='0 '+Math.max(0,d.py)+'px'},
 finish(a,d,cancel){
  if(!a.find('.u-sheet'))return;
  if(!cancel&&d.py>20){a.s.n=0;a.redraw('next')}
  else a.find('.u-sheet').style.translate=''
 },
 press(a,e,act){
  if(!act.startsWith('mode-'))return false;
  a.s.mode=+act.slice(5);a.s.n=0;a.redraw('next')
 },
 on:{
  click(a,e){if(e.target.classList.contains('drawer-shade')){a.s.n=0;a.redraw('next')}},
  keydown(a,e){if(e.key==='Escape'&&a.s.n){e.stopPropagation();e.preventDefault();a.s.n=0;a.redraw('next')}}
 }
}));
function rgbFromHSL(h,s,l){
 const amount=s*Math.min(l,1-l);
 const channel=n=>{const k=(n+h/30)%12;return Math.round(255*(l-amount*Math.max(-1,Math.min(k-3,9-k,1))))};
 return [channel(0),channel(8),channel(4)]
}
function paintRGB(a){
 const [h,s,l]=a.all('input').map(i=>Number(i.value));
 const [r,g,b]=rgbFromHSL(h,s/100,l/100), hex='#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
 const {stroke,swatch}=a.s,prior=stroke?.start??swatch,back=a.find('.color-previous');
 const channels=[h,s,l];
 if(prior&&prior.channels.some((v,i)=>v!==channels[i]))a.s.previous=prior;
 else if(stroke)a.s.previous=stroke.previous;
 a.s.swatch={channels,hex};
 const previous=a.s.previous;
 back.hidden=!previous;
 if(previous){
  back.style.backgroundColor=previous.hex;
  back.title='换回 '+previous.hex;
  back.setAttribute('aria-label',back.title);
 }
 a.find('.color-block').style.background=hex;a.find('.color-block b').textContent=hex;
 a.root.style.setProperty('--hue',h);a.root.style.setProperty('--sat',s+'%');a.root.style.setProperty('--lightness',l+'%');a.root.style.setProperty('--swatch',hex);
 a.all('input').forEach(input=>{syncRange(input);input.closest('label').querySelector('output').textContent=input.getAttribute('aria-valuetext')});
}
demo('color',()=>panel('<div class="color-block"><button type="button" class="color-previous" data-act="previous" aria-label="换回上一颜色" hidden>'+ic('CornerUpLeft')+'</button>'+
 '<div class="color-caption"><b>#7A64E8</b>'+btn(ic('Shuffle')+' 换一组','other')+'</div></div>'+
 ['色相','饱和度','亮度'].map((label,i)=>'<label>'+label+styledRange(['hue','saturation','lightness'][i],label,[250,74,65][i],0,i?100:360,i?'%':'°')+'<output>'+[250,74,65][i]+(i?'%':'°')+'</output></label>').join('')),{
 mount:paintRGB,
 action(a,k){
  if(a.s.stroke)return;
  const next=k==='previous'?a.s.previous?.channels:[(a.s.swatch.channels[0]+91)%360,62,56];
  if(!next)return;
  a.all('input').forEach((b,i)=>b.value=next[i]);paintRGB(a)
 },
 on:{
  input:paintRGB,
  pointerdown(a,e){
   if(!e.isPrimary||e.button!==0)return;
   delete a.s.stroke;
   if(e.target.matches('input'))a.s.stroke={field:e.target,start:a.s.swatch,previous:a.s.previous}
  },
  pointerup(a,e){if(e.isPrimary)delete a.s.stroke},
  pointercancel(a){delete a.s.stroke},
  lostpointercapture(a){delete a.s.stroke},
  focusout(a,e){if(e.target===a.s.stroke?.field)delete a.s.stroke}
 }
});
demo('context',s=>`<div class="context-file">${ic('Folder')}<b>${s.fav?'★ ':''}研究笔记</b>${icoBtn('Ellipsis','menu','更多操作')}<span>${s.archive?'已移至归档':'我的项目'}　·　12 项</span></div>${s.n?'<div class="context-pop fade-on">'+btn(ic('Star')+(s.fav?'取消标星':'标星'),'star')+btn(ic('Archive')+(s.archive?'移回项目':'移至归档'),'move')+btn(ic('X')+'关闭','close')+'</div>':''}`,{
 action(a,act){if(act==='star')a.s.fav=!a.s.fav;if(act==='move')a.s.archive=!a.s.archive;a.s.n=act==='menu'?1-a.s.n:0;a.redraw(a.s.n?'star':'menu')},
 on:{
  contextmenu(a,e){if(!e.target.closest('.context-file'))return;e.preventDefault();a.s.n=1;a.redraw('star')},
  keydown(a,e){
   if(!a.s.n)return;
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();a.s.n=0;a.redraw('menu');return}
   const keys=['ArrowUp','ArrowDown','Home','End'],k=keys.indexOf(e.key);
   if(k<0||!e.target.closest('.context-pop'))return;
   e.preventDefault();e.stopPropagation();
   const buttons=a.all('.context-pop button'),n=buttons.length,i=buttons.indexOf(e.target);
   buttons[[(i+n-1)%n,(i+1)%n,0,n-1][k]].focus({preventScroll:true})
  },
  click(a,e){if(!e.target.closest('button')&&a.s.n){a.s.n=0;a.redraw('menu')}}
 }
});
demo('compareSlider',()=>photo(1,'full grey-shot')+photo(1,'full color-shot')+'<span class="split-line"><i>'+ic('ChevronsLeftRight')+'</i></span><small>彩色</small><small>黑白</small><input type="range" min="6" max="94" value="53" aria-label="彩色图像比例">',{on:{input(a,e){a.root.style.setProperty('--divide',e.target.value+'%')}}});
