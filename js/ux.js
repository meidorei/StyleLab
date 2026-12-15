/* Interaction patterns. All sample data is in-memory. */
const panel=(body,cls='')=>'<div class="u-panel '+cls+'">'+body+'</div>';
const textButton=(text,act='next',cls='u-main')=>btn(text,act,'',cls);
const pressSwitch=(name,act,on,disabled=false)=>`<button class="u-switch" role="switch" aria-label="${name}" data-act="${act}" aria-checked="${!!on}" ${disabled?'disabled':''}><i></i></button>`;
const cmdItems=[['SunMoon','切换主题','theme dark light'],['Plus','新建笔记','new note'],['Star','查看星标','star favorites']];
function cmdList(filter,n){
 let matches=cmdItems.map((x,k)=>[...x,k]).filter(([,name,en])=>(name+en).toLowerCase().includes(filter.toLowerCase().trim()));
 return matches.map(([icon,title,en,k],i)=>btn('<span>'+ic(icon)+title+'</span>'+ic('CornerDownLeft'),'cmd-'+k,title,i===n?'picked':'')).join('')||'<small class="cmd-none">没有匹配的命令</small>';
}
function refreshCmd(a){
 a.find('.cmd-list').innerHTML=cmdList(a.find('input').value,a.s.n);
}
demo('command',s=>panel(`<div class="command-input row">${ic('Search')}<input aria-label="查找命令" type="search" maxlength="30" placeholder="输入命令…" autocomplete="off">${ic('Command')}</div><div class="cmd-list">${cmdList('',0)}</div><div class="cmd-info">${s.info||'↑ ↓  选择　　 ↵  执行'}</div>`,s.light?'cmd-light':''),{
 action(a,act){
  let k=+act.slice(4);if(k===0)a.s.light=!a.s.light;
  if(k===1)a.s.count=(a.s.count||0)+1;
  a.s.info=k===0?(a.s.light?'已切换到浅色主题':'已切换到深色主题'):k===1?'已创建笔记 '+a.s.count:'星标　·　设计备忘录';
  a.s.n=0;a.redraw();a.find('input').focus({preventScroll:true})
 },on:{input(a){a.s.n=0;refreshCmd(a)},keydown(a,e){
   const len=a.all('.cmd-list button').length;
   if(e.key==='Escape'&&a.find('input').value){e.stopPropagation();e.preventDefault();a.find('input').value='';a.s.n=0;refreshCmd(a);return}
   if(!len||e.isComposing)return;
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();a.s.n=(a.s.n+(e.key==='ArrowUp'?-1:1)+len)%len;refreshCmd(a);a.find('input').focus({preventScroll:true})}
   if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();a.find('.cmd-list .picked')?.click()}
 }}
});
const wizardAnswers=[['海边','山间','城市'],['1 天','2 天','3 天']];
demo('wizard',s=>{
 let choices=s.answers||[0,1];
 if(s.n===3)return panel('<div class="trip-done">'+ic('CircleCheck')+'<b>已生成旅行计划</b><span>'+wizardAnswers[0][choices[0]]+' · '+wizardAnswers[1][choices[1]]+'</span>'+textButton('重新体验','reset')+'</div>');
 return panel(`<div class="wizard-dots row">${fills(3,i=>'<i class="'+(i<=s.n?'done':'')+'"></i>')}<small>${s.n+1} / 3</small></div><strong>${['想去哪里玩？','准备玩几天？','确认你的选择'][s.n]}</strong>
 ${s.n===2?'<div class="wizard-summary">'+ic('Map')+wizardAnswers[0][choices[0]]+'　'+wizardAnswers[1][choices[1]]+'</div>':'<div class="wizard-options">'+wizardAnswers[s.n].map((v,i)=>btn((s.n===0?ic(['Waves','Mountain','Building2'][i]):'')+v,'ans-'+i,'',choices[s.n]===i?'picked':'')).join('')+'</div>'}
 <div class="between wizard-nav">${s.n?btn(ic('ChevronLeft')+'上一步','prev'):'<span></span>'}${textButton(s.n===2?'完成':'下一步 '+ic('ArrowRight'))}</div>`)
},{count:4,action(a,act){if(!act.startsWith('ans-'))return false;a.s.answers??=[0,1];a.s.answers[a.s.n]=+act.slice(4);a.redraw()}});
const dragLabels=['Sketch ideas','Choose colors','Build layout'];
function moveItem(a,from,to){
 if(to<0||to>=3||from===to)return;
 const order=a.s.order??=[0,1,2],id=order[from];
 order.splice(to,0,order.splice(from,1)[0]);a.s.last=id;a.redraw('grip-'+id);
}
demo('drag',s=>`<div class="drag-board"><div class="between"><b>Priority</b><small>01 — 03</small></div>${(s.order||[0,1,2]).map((id,i)=>'<div class="drag-item '+(s.last===id?'just-moved':'')+'">'+icoBtn('GripVertical','grip-'+id,'拖动或按上下键调整'+dragLabels[id],'grip')+'<span>'+dragLabels[id]+'</span><div>'+[0,1].map(k=>'<button aria-label="'+(k?'下移':'上移')+dragLabels[id]+'" data-act="'+(k?'down':'up')+'-'+id+'" '+((k?i===2:i===0)?'disabled':'')+'>'+ic(k?'ChevronDown':'ChevronUp')+'</button>').join('')+'</div></div>').join('')}</div>`,{
 action(a,act){const [type,id]=act.split('-'),idx=(a.s.order||[0,1,2]).indexOf(+id);if(type==='grip')return;moveItem(a,idx,idx+(type==='up'?-1:1))},
 on:{
  pointerdown(a,e){
   const grip=e.target.closest('.grip');if(!grip||e.button!==0)return;
   const items=a.all('.drag-item'),index=items.indexOf(grip.parentElement);
   a.s.grab={index,to:index,y:e.clientY,dy:items[1].getBoundingClientRect().y-items[0].getBoundingClientRect().y};
   grip.setPointerCapture(e.pointerId);items[index].classList.add('dragging')
  },
  pointermove(a,e){
   const g=a.s.grab;if(!g)return;
   const dy=e.clientY-g.y;
   const to=Math.max(0,Math.min(2,g.index+Math.round(dy/g.dy)));g.to=to;
   a.all('.drag-item').forEach((el,i)=>{
     el.style.translate='0 '+(i===g.index?Math.max(-g.index*g.dy,Math.min((2-g.index)*g.dy,dy)):i>g.index&&i<=to?-g.dy:i<g.index&&i>=to?g.dy:0)+'px';
   });
  },
  pointerup(a){const g=a.s.grab;if(!g)return;delete a.s.grab;if(g.index!==g.to)moveItem(a,g.index,g.to);else a.redraw()},
  pointercancel(a){delete a.s.grab;a.redraw()},
  keydown(a,e){if(!e.target.closest('.grip')||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const i=a.all('.grip').indexOf(e.target.closest('.grip'));moveItem(a,i,i+(e.key==='ArrowUp'?-1:1))}
 }
});
demo('undo',s=>{
 const labels=['项目简报','用户研究','设计规范'],hidden=s.stack||[];
 return '<div class="undo-stack">'+labels.map((v,i)=>hidden.includes(i)?'':'<div class="between"><b>'+ic('FileText')+v+'</b>'+icoBtn('Archive','hide-'+i,'归档'+v)+'</div>').join('')+(hidden.length===3?'<p>已全部归档</p>':'')+'</div>'+(hidden.length?'<div class="snack between fade-on"><span>已归档「'+labels[hidden.at(-1)]+'」</span>'+textButton(ic('Undo2')+'撤销','undo','')+'</div>':'<div class="undo-caption">点击归档图标试试</div>')
},{action(a,act){a.s.stack??=[];if(act==='undo')a.s.stack.pop();else a.s.stack.push(+act.slice(5));a.redraw()}});
demo('confirm',s=>panel(s.n===0?`<div class="between draft-file">${ic('FileText')}<div><b>未发布的草稿</b><span>仅供体验的示例文件</span></div></div>${textButton('移除草稿','confirm','u-danger')}`:s.n===1?`<b>要移除这份草稿吗？</b><p>移除后，草稿会从示例列表中消失。</p><div class="between">${textButton('取消','cancel','u-secondary')}${textButton('确认移除','delete','u-danger')}</div>`:`<b>草稿已移除</b>${textButton('恢复示例','reset','u-secondary')}`),{action(a,act){if(act==='reset')return false;a.s.n=act==='confirm'?1:act==='delete'?2:0;a.redraw(act==='confirm'?'cancel':a.s.n===2?'reset':'confirm')},on:{keydown(a,e){if(a.s.n===1&&e.key==='Escape'){e.preventDefault();e.stopPropagation();a.s.n=0;a.redraw('confirm')}}}});
const places=[['海边小镇','sea beach town',1],['山间木屋','mountain cabin',0],['山谷茶园','tea valley',3]];
function locationResults(q){
 const list=places.map(([t,en,p],k)=>((t+en).includes(q.toLowerCase().trim())?btn(photo(p)+t+ic('ArrowUpRight'),'place-'+k):'')).filter(Boolean);
 return '<small>地点　·　'+list.length+' 个结果</small>'+(list.join('')||'<p>没有匹配的地点</p>')
}
demo('searchbox',s=>panel(s.open!=null?`<div class="where-open">${photo(places[s.open][2])}<b>${places[s.open][0]}</b>${textButton('返回','back','')}</div>`:`<div class="where-field row">${ic('Search')}<input type="search" autocomplete="off" aria-label="查找地点" maxlength="28" value="${esc(s.q??'')}" placeholder="搜索目的地">${icoBtn('X','clear','清空输入')}</div><div class="where-matches">${locationResults(s.q||'')}</div>`),{action(a,act){if(act==='clear')a.s.q='';a.s.open=act.startsWith('place')?+act.slice(6):null;a.redraw();a.find('input')?.focus({preventScroll:true})},on:{input(a,e){a.s.q=e.target.value;a.find('.where-matches').innerHTML=locationResults(a.s.q)}}});
const toolsList=[['画板','Palette','111'],['笔记','BookText','110'],['配色','Pipette','101'],['图标','Shapes','011']];
demo('filter',s=>{
 const selected=s.selected||[],matches=toolsList.filter(([t,icon,options])=>selected.every(k=>options[k]==='1'));
 return '<div class="between"><b>设计工具</b>'+btn('重置','reset')+'</div><div class="u-filter">'+['免费','中文','离线'].map((v,i)=>btn((selected.includes(i)?ic('Check'):'')+v,'tag-'+i,'',selected.includes(i)?'picked':'')).join('')+'</div><small>找到 '+matches.length+' 款</small><div class="matched-tools">'+matches.map(([v,icon])=>'<div>'+ic(icon)+'<b>'+v+'</b></div>').join('')+'</div>'
},{action(a,act){if(act==='reset')return false;const i=+act.slice(4),sel=a.s.selected||[];a.s.selected=sel.includes(i)?sel.filter(k=>k!==i):[...sel,i];a.redraw()}});
demo('toggle',s=>{
 const values=s.val||[true,true,false];
 return panel(['允许通知','提示音','振动'].map((title,i)=>`<div class="between setting-row ${i&&!values[0]?'dim':''}"><b>${ic(['Bell','Volume2','Smartphone'][i])}${title}</b>${pressSwitch(title,'sw-'+i,values[i],i&&!values[0])}</div>`).join(''))
},{action(a,act){a.s.val??=[true,true,false];const i=+act.slice(3);a.s.val[i]=!a.s.val[i];a.redraw()}});
const ratings=['请选择星级','很不满意','不太满意','一般','满意','非常满意'];
function previewRating(a,k){a.all('.rate-stars button').forEach((b,i)=>b.classList.toggle('lit',i<k));a.find('.rating-text').textContent=ratings[k]}
demo('rating',s=>panel(`<b>这次体验怎么样？</b><div class="rate-stars">${fills(5,i=>icoBtn('Star','pick-'+(i+1),(i+1)+' 星',i<(s.score??4)?'lit':''))}</div><div class="rating-text">${ratings[s.score??4]}</div>${btn('清空重选','clear')}`),{action(a,act){a.s.score=act==='clear'?0:+act.slice(5);previewRating(a,a.s.score)},on:{pointerover(a,e){const b=e.target.closest('.rate-stars button');if(b&&e.pointerType!=='touch')previewRating(a,+b.dataset.act.slice(5))},pointerout(a,e){if(e.target.closest('.rate-stars button'))previewRating(a,a.s.score??4)}}});
function validateCode(a,submit=false){
 const input=a.find('input'),v=input.value,issue=v.length<2?'至少输入 2 个字符':!/^[-a-z0-9]+$/i.test(v)?'只可使用英文字母、数字和短横线':'';
 a.find('.valid-msg').textContent=issue||(submit?'示例项目已创建':'代号格式正确');
 a.root.dataset.valid=issue?'no':'yes';input.setAttribute('aria-invalid',!!issue);
 if(submit&&issue)input.focus({preventScroll:true});
}
demo('validation',()=>panel('<label>项目代号<input type="text" autocomplete="off" placeholder="studio-01" maxlength="18" spellcheck="false"></label><small class="valid-msg" aria-live="polite">2–18 个字符，支持字母、数字和短横线</small>'+textButton('创建示例','submit')),{action:a=>validateCode(a,true),on:{input:a=>validateCode(a),keydown(a,e){if(e.key==='Enter'&&e.target.tagName==='INPUT')validateCode(a,true)}}});

function beginHold(a){
 if(a.s.pressing||a.s.n!==0)return;
 a.s.pressing=true;a.root.classList.add('holding');
 a.find('.hold-text').textContent='保持按住…';
 a.later(()=>{a.s.pressing=false;a.root.classList.remove('holding');a.s.n=2;a.redraw('reset')},1200)
}
function cancelHold(a){
 if(!a.s.pressing)return;
 a.s.pressing=false;a.cancel();a.root.classList.remove('holding');a.find('.hold-text').textContent='提前松开，已取消'
}
demo('hold',s=>`<div class="hold-box">${s.n===0?btn('<i></i><b>'+ic('Fingerprint')+'长按确认</b>','hold','长按 1.2 秒确认','hold-btn')+'<div class="hold-text" role="status">按住 1.2 秒</div>'+btn('分步确认','two'):s.n===1?'<b>确认完成任务？</b><div class="row">'+textButton('取消','reset','u-secondary')+textButton('确认','done')+'</div>':ic('CircleCheck')+'<b>已确认完成</b>'+btn('重新体验','reset')}</div>`,{
 action(a,act){if(act==='hold')return;if(act==='reset')return false;a.s.n=act==='two'?1:2;a.redraw(a.s.n===1?'done':'reset')},
 on:{pointerdown(a,e){if(e.button!==0||!e.target.closest('.hold-btn'))return;beginHold(a)},pointerup:cancelHold,pointerleave:cancelHold,pointercancel:cancelHold,focusout:cancelHold,
 keydown(a,e){if([' ','Enter'].includes(e.key)&&e.target.closest('.hold-btn')&&!e.repeat){e.preventDefault();beginHold(a)}},
 keyup(a,e){if([' ','Enter'].includes(e.key))cancelHold(a)}}
});
function setSwipe(a,progress){
 const card=a.find('.swipe-card');if(!card)return;card.style.transform='translateX('+(-progress*25)+'%)';
 card.querySelector('span').style.translate=(progress*8)+'cqw 0';
 card.querySelector(':scope > .ico').style.rotate=progress>.5?'180deg':'0deg';
 const hint=a.find('.swipe-help');if(hint)hint.innerHTML=ic('MoveHorizontal')+(progress>.6?' 点归档，或向右滑动收回':' 向左滑动试试');
}
function endSwipe(a,cancel=false){
 if(a.s.from==null)return;
 const x=a.s.x??a.s.from,dx=x-a.s.from;
 if(!cancel&&Math.abs(dx)>18){a.s.n=dx<0?1:0;a.s.moved=true;a.later(()=>a.s.moved=false,200)}
 delete a.s.from;delete a.s.x;
 a.root.classList.remove('swiping');a.step(a.s.n);setSwipe(a,a.s.n);
 a.find('.swipe-card').setAttribute('aria-expanded',!!a.s.n);a.find('.swipe-archive').inert=!a.s.n
}
demo('swipe',s=>`<div class="swipe-panel"><div class="between"><b>收件箱</b><small>${s.n===2?'0 封':'1 封'}</small></div>${s.n===2?'<div class="archived row">'+ic('Archive')+' 已归档 '+btn('撤销','reset')+'</div>':'<div class="swipe-track">'+btn('归档','archive','','swipe-archive')+btn('<i>'+ic('Mail')+'</i><span><b>作品集更新</b><small>新的设计稿已就绪</small></span>'+ic('ChevronLeft'),'show','滑动或点按显示归档','swipe-card')+'</div><div class="swipe-help">'+ic('MoveHorizontal')+' 向左滑动试试</div>'}</div>`,{
 mount(a){a.find('.swipe-archive').inert=true},
 action(a,act){if(act==='reset')return false;if(act==='archive'){a.s.n=2;a.redraw('reset');return}if(a.s.moved)return;
 a.step(1-a.s.n);setSwipe(a,a.s.n);a.find('.swipe-archive').inert=!a.s.n;a.find('.swipe-card').setAttribute('aria-expanded',!!a.s.n)},
 on:{
  pointerdown(a,e){const card=e.target.closest('.swipe-card');if(!card)return;a.s.from=e.clientX;a.s.moved=false;card.setPointerCapture(e.pointerId);a.root.classList.add('swiping')},
  pointermove(a,e){if(a.s.from==null)return;a.s.x=e.clientX;setSwipe(a,Math.min(1,Math.max(0,a.s.n+(a.s.from-a.s.x)/(a.root.clientWidth*.20))))},
  pointerup(a){endSwipe(a)},pointercancel(a){endSwipe(a,true)}
 }
});
demo('disclosure',s=>{
 const v=s.q??85,scale=s.scale??1;
 return panel(`<div class="between"><b>图片导出</b><small>JPG</small></div>${btn('高级选项 '+ic(s.n?'ChevronUp':'ChevronDown'),'next','切换高级选项','advanced')}${s.n?`<label class="between">画质<input type="range" min="30" max="100" value="${v}"><output>${v}%</output></label><div class="between"><span>尺寸</span>${segs(['1×','2×','3×'],scale)}</div>`:`<p>画质 ${v}%　 · 　尺寸 ${scale+1}×</p>`}`)
},{action(a,act){if(!act.startsWith('pick-'))return false;a.s.scale=+act.slice(5);a.redraw()},on:{input(a,e){a.s.q=+e.target.value;a.find('output').textContent=a.s.q+'%'}}});
demo('empty',s=>panel(s.n?'<div class="between new-list">'+ic('ListChecks')+'<b>我的新清单</b>'+icoBtn('Trash2','next','删除示例清单')+'</div>':'<div class="empty-list">'+ic('FolderPlus')+'<b>还没有清单</b><p>创建清单，收集待办事项。</p>'+textButton(ic('Plus')+' 新建清单')+'</div>'));
const updates=['上架春季配色','更新设计规范','新增自适应网格','优化图标对齐','发布夜间主题','新增键盘快捷键','统一按钮样式','改进提示信息','完成易用性测试'];
demo('loadmore',s=>`<div class="logbook"><div class="between"><b>更新记录</b><small>${3+s.n*3} / 9</small></div><div class="log-rows" tabindex="0">${updates.slice(0,3+s.n*3).map((v,i)=>'<div class="between"><span>'+ic('FileText')+v+'</span><time>03.'+(29-i)+'</time></div>').join('')}</div>${btn(s.n===2?'已全部显示 · 重新开始':ic('Plus')+'加载更多',s.n===2?'reset':'add')}</div>`,{action(a,act,el){
 if(act==='reset')return false;el.textContent='正在加载…';el.disabled=true;
 a.later(()=>{a.s.n++;a.redraw();const box=a.find('.log-rows');box.scrollTop=box.scrollHeight},530)
}});
const bulkNames=['整理本周任务','更新产品原型','记录用户反馈'];
demo('bulk',s=>{
 const done=s.done||[],picked=s.picked||[],all=done.length+picked.length===3;
 return panel(`<div class="between"><b>今日待办</b>${btn(done.length===3?'重置':all?'取消全选':'全选',done.length===3?'reset':'all')}</div>
 <div class="bulk-list">${bulkNames.map((t,i)=>`<button data-act="sel-${i}" aria-pressed="${picked.includes(i)}" ${done.includes(i)?'disabled':''}>${ic(done.includes(i)?'CircleCheck':picked.includes(i)?'SquareCheck':'Square')}${t}</button>`).join('')}</div>
 <button class="u-main" data-act="finish" ${picked.length?'':'disabled'}>${done.length===3?'全部已完成':'标记完成（'+picked.length+'）'}</button>`)
},{action(a,act){if(act==='reset')return false;const done=a.s.done??=[],p=a.s.picked??=[];
 if(act==='finish'){a.s.done=[...done,...p];a.s.picked=[]}
 else if(act==='all')a.s.picked=done.length+p.length===3?[]:[0,1,2].filter(i=>!done.includes(i));
 else{const k=+act.slice(4);a.s.picked=p.includes(k)?p.filter(i=>i!==k):[...p,k]}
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
const tourSteps=[['FolderPlus','新建项目','把同一主题的内容放在一起。'],['Search','快速查找','输入关键词即可定位项目。'],['Star','常用收藏','给常用项目加星，方便下次访问。']];
demo('tour',s=>`<div class="tour-app"><div class="tour-actions">${tourSteps.map(([icon,label],i)=>btn(ic(icon),'pick-'+i,label,i===s.n?'current':'')).join('')}</div>${s.n<3?`<div class="tour-note fade-on"><b>${s.n+1}/3　${tourSteps[s.n][1]}</b><p>${tourSteps[s.n][2]}</p><div class="between">${btn('跳过','end')}${textButton(s.n===2?'知道了':'下一步')}</div></div>`:textButton('重新观看','reset')}</div>`,{count:4,action(a,act){if(act!=='end')return false;a.s.n=3;a.redraw('reset')}});
const tripsBy=[['Footprints','步行','18 分钟'],['Bike','骑行','6 分钟'],['Bus','公交','9 分钟']];
demo('drawer',s=>{
 const [icon,label,time]=tripsBy[s.mode??0];
 return `<div class="route-art">${sv('100 62.5','<path d="M5 6h45v19h25v20h12" stroke="white" stroke-width="3.2" stroke-linejoin="round"/><path d="M5 6h45v19h25v20h12" stroke="#267052" stroke-width="1.7" stroke-linejoin="round"/><circle fill="#267052" cx="87" cy="45" r="2.5" stroke="white"/><circle fill="#267052" cx="5" cy="6" r="2.5" stroke="white"/>','full')}${ic('MapPin')}</div>
 ${s.n?'<div class="drawer-shade"></div><div class="u-sheet fade-on">'+btn('<i></i>','next','收起出行方式','u-handle')+tripsBy.map(([icn,l,t],i)=>btn(ic(icn)+l+'<span>'+t+'</span>'+(i===(s.mode??0)?ic('Check'):''),'mode-'+i)).join('')+'</div>':'<div class="travel-ask"><div class="between"><b>'+ic(icon)+label+'</b><span>'+time+'</span></div>'+textButton('选择出行方式 '+ic('ChevronUp'))+'</div>'}`
},{action(a,act){if(!act.startsWith('mode-'))return false;a.s.mode=+act.slice(5);a.s.n=0;a.redraw('next')},on:{
 pointerdown(a,e){if(!e.target.closest('.u-handle'))return;a.s.oy=e.clientY;e.target.closest('button').setPointerCapture(e.pointerId)},
 pointermove(a,e){if(a.s.oy==null||!a.find('.u-sheet'))return;a.find('.u-sheet').style.translate='0 '+Math.max(0,e.clientY-a.s.oy)+'px'},
 pointercancel(a){a.s.oy=null;if(a.find('.u-sheet'))a.find('.u-sheet').style.translate=''},
 pointerup(a,e){if(a.s.oy==null)return;const y=a.s.oy;a.s.oy=null;if(e.clientY-y>20){a.s.n=0;a.redraw('next')}else a.find('.u-sheet').style.translate=''},
 click(a,e){if(e.target.classList.contains('drawer-shade')){a.s.n=0;a.redraw('next')}},
 keydown(a,e){if(e.key==='Escape'&&a.s.n){e.stopPropagation();e.preventDefault();a.s.n=0;a.redraw('next')}}
}});
function rgbFromHSL(h,s,l){
 const amount=s*Math.min(l,1-l);
 const channel=n=>{const k=(n+h/30)%12;return Math.round(255*(l-amount*Math.max(-1,Math.min(k-3,9-k,1))))};
 return [channel(0),channel(8),channel(4)]
}
function paintRGB(a){
 const [h,s,l]=a.all('input').map(i=>Number(i.value));
 const [r,g,b]=rgbFromHSL(h,s/100,l/100), hex='#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
 const lum=[r,g,b].map(n=>n/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((t,v,i)=>t+v*[.2126,.7152,.0722][i],0);
 a.find('.color-block').style.background=hex;a.find('.color-block').style.color=lum>.179?'#000':'#fff';a.find('.color-block b').textContent=hex;
}
demo('color',s=>panel('<div class="color-block"><b>#7964E8</b>'+btn(ic('Shuffle')+' 换一组','other')+'</div>'+['色相','饱和度','亮度'].map((label,i)=>'<label>'+label+'<input type="range" min="0" max="'+[360,100,100][i]+'" value="'+[250,74,65][i]+'"></label>').join('')),{mount:paintRGB,action(a){a.all('input').forEach((b,i)=>b.value=[(+b.value+91)%360,62,56][i]);paintRGB(a)},on:{input:paintRGB}});
demo('context',s=>`<div class="context-file">${ic('Folder')}<b>${s.fav?'★ ':''}研究笔记</b>${icoBtn('Ellipsis','menu','更多操作')}<span>${s.archive?'已移至归档':'我的项目'}　·　12 项</span></div>${s.n?'<div class="context-pop fade-on">'+btn(ic('Star')+(s.fav?'取消标星':'标星'),'star')+btn(ic('Archive')+(s.archive?'移回项目':'移至归档'),'move')+btn(ic('X')+'关闭','close')+'</div>':''}`,{
 action(a,act){if(act==='star')a.s.fav=!a.s.fav;if(act==='move')a.s.archive=!a.s.archive;a.s.n=act==='menu'?1-a.s.n:0;a.redraw(a.s.n?'star':'menu')},
 on:{contextmenu(a,e){e.preventDefault();a.s.n=1;a.redraw('star')},keydown(a,e){if(e.key==='Escape'&&a.s.n){e.preventDefault();e.stopPropagation();a.s.n=0;a.redraw('menu')}},click(a,e){if(!e.target.closest('button')&&a.s.n){a.s.n=0;a.redraw('menu')}}}
});
demo('compareSlider',()=>photo(1,'full grey-shot')+photo(1,'full color-shot')+'<span class="split-line"><i>'+ic('ChevronsLeftRight')+'</i></span><small>彩色</small><small>黑白</small><input type="range" min="6" max="94" value="53" aria-label="彩色图像比例">',{on:{input(a,e){a.root.style.setProperty('--divide',e.target.value+'%')}}});
