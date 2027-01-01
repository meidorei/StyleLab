/* Apply different approaches to one working task board. */
const layoutModes=[['list','清单','ListChecks'],['board','看板','Columns3'],['grid','卡片','LayoutGrid'],['split','主从','PanelLeft']];
const motionModes=[['spring','弹簧回弹'],['stagger','交错入场'],['ripple','触点涟漪'],['slide','滑动转场'],['fade','淡入过渡'],['none','无动效']];
const deleteModes=[['undo','允许撤销'],['confirm','二次确认']];
const labPreset={theme:'glass',scene:'tasks',mode:'list',motion:'spring',deletion:'undo'};
const labState={...labPreset,focusMode:false,view:'all',selected:1,expanded:null,compact:false,serial:6,tasks:[
 {id:1,title:'梳理首页信息层级',group:'调研',status:2},
 {id:2,title:'绘制导航与搜索原型',group:'交互',status:1},
 {id:3,title:'对比两套主题配色',group:'视觉',status:0},
 {id:4,title:'补齐移动端交互',group:'交互',status:1},
 {id:5,title:'整理设计评审记录',group:'协作',status:0}
]};
const initialTasks=labState.tasks.map(t=>({...t}));
function restoreTaskData(){
  const s=labState;
  if((s.draft||JSON.stringify(s.tasks)!==JSON.stringify(initialTasks))&&!window.confirm('重置会丢弃本次对示例任务的修改。确定重置吗？'))return;
  Object.assign(s,{tasks:initialTasks.map(t=>({...t})),view:'all',selected:1,expanded:null,serial:6,add:false,draft:'',pending:null,removed:null,compareButton:false});
}
const statusNames=['待办','进行中','已完成'];
const labModeName=(m,x)=>m.find(k=>k[0]===x)?.[1];
function taskButton(a,label,ico,id,cls='',content=''){
 return `<button type="button" class="${cls}" data-task="${a}" data-id="${id??''}" title="${esc(label)}" aria-label="${esc(label)}">${ico?ic(ico):''}${content}</button>`
}
const taskBriefs=[
 '按首页访问路径整理信息，区分首次进入时的关键操作和后续内容。',
 '串联导航、输入关键词、筛选结果和返回，补上找不到内容时的入口。',
 null, // Task 103 shows its actual palette comparison in place of a text brief.
 '检查手机上的点按范围和键盘弹出后的输入位置，补全收起与返回的动作。',
 '按页面归纳评审意见，记录已经确认的方案和下一轮需要核对的问题。'
];
const taskGroups=['调研','交互','视觉','协作'];
const phaseViews=['todo','doing','done'];
function taskMemo(t){
 return t.note?.trim()?ic('MessageCircle')+'<span>'+esc(t.note.trim())+'</span>':'';
}
function taskCategories(t){
 const selected=t?taskGroups.indexOf(t.group):labState.group;
 const options=taskGroups.map((group,i)=>{
   const data=t?`data-task="category" data-id="${t.id}" data-category="${i}"`:`data-task="group" data-id="${i}"`;
   return `<button type="button" ${data} aria-pressed="${selected===i}">${group}</button>`;
 }).join('');
 return `<div class="task-groups" role="group" aria-label="设置任务类别">${ic('Tag')}${options}</div>`;
}
// A visual review task carries its own two samples. Use the base palettes from the guide.
function taskPalette(t){
 const item=currentStyle(),button=labState.compareButton;
 const partner={
  glass:'vision',vision:'glass',material:'dark',m3:'dark',linear:'atlassian',
  feishu:'linear-eng',notion:'dark',primer:'atlassian',
  atlassian:'primer',vscode:'primer',luxury:'notepaper',vintage:'filmnoir',
  filmnoir:'vintage',contrast:'mono',terminal:'solar',retro:'webcore',
  cyber:'blueprint',pixel8:'neon-arcade',pixel:'vapor'
 }[item.id];
 const dark=luminance(item.design.colors[1])<.18;
 const compare=byId.get(partner|| (dark?'minimal':'dark'));
 const pair=which=>{
  const [,surface,text,accent]=which.design.colors;
  const bg=button?accent:surface,ink=button?overColor(accent):text;
  const ratio=contrastRatio(ink,bg);
  return `<div class="task-pair"><span style="color:${ink};background:${bg}" title="文字 ${ink} · 底色 ${bg}">Aa</span>
   <span>${esc(which.zh)}</span><b>${ratio}∶1</b></div>`;
 };
 return `<div class="task-palette">
  <div><strong>${button?'主按钮':'正文'}对比度</strong>
   ${taskButton('compare-ink',button?'切换到正文对比度':'切换到主按钮对比度','Repeat2',t.id,'',button?'看正文':'看主按钮')}</div>
  <div aria-live="polite">${pair(item)}${pair(compare)}</div>
 </div>`;
}
function taskStages(t){
 return `<div class="task-stages" role="group" aria-label="任务阶段">${statusNames.map((stage,i)=>
     `<button type="button" data-task="phase" data-id="${t.id}" data-phase="${i}" aria-pressed="${t.status===i}">${ic(i===2?'CircleCheck':i?'Clock':'Circle')}${stage}</button>`).join('')}</div>`;
}
function taskDetails(t,kind){
 const brief=taskBriefs[t.id-1],full=kind==='info'||kind==='grid';
 const number=['linear','atlassian'].includes(studyItem?.id)?'DES-'+(38+t.id):ic('Hash')+(100+t.id);
 const ref=kind==='board'?'':`<div class="task-reference"><b>${number}</b>${full?'<span>'+t.group+'</span>':''}</div>`;
 return `<div class="task-detail" id="task-detail-${t.id}">
   <div class="task-facts">${ref}${t.id===3?taskPalette(t):brief?'<p>'+brief+'</p>':taskCategories(t)}
    ${taskStages(t)}
   </div>
   <label><span>备注<small>${(t.note||'').length} / 200</small></span><textarea data-note="${t.id}" aria-label="${esc(t.title)}的备注" rows="2" maxlength="200" placeholder="添加进展或下一步…">${esc(t.note||'')}</textarea></label>
 </div>`;
}
const issueOwners=['林','叶','言','乔'];
const issueOwner=t=>t.owner??t.id%issueOwners.length;
const issueLevel=t=>t.priority??t.id%3;
function taskTemplate(t,kind){
 const title=esc(t.title),done=t.status===2,expanded=labState.expanded===t.id;
 const chk=taskButton('toggle',(done?'恢复 ':'完成 ')+t.title,done?'Check':'',t.id,'task-done');
 const del=taskButton('delete','删除 '+t.title,'Trash2',t.id,'task-delete');
 const next=taskButton('step','移到'+statusNames[(t.status+1)%3],done?'Undo2':'ArrowRight',t.id,'task-step');
 const tag='<small class="task-tag">'+t.group+'</small>';
 const status='<span class="task-state"><i></i>'+statusNames[t.status]+'</span>';
 const state='data-progress="'+t.status+'" data-item="'+t.id+'"';
 const label=`<span class="task-subject" data-number="${100+t.id}" data-issue="DES-${38+t.id}"><span class="task-name">${title}</span>
    <small class="task-memo">${taskMemo(t)}</small></span>`;
 if(studyItem?.id==='linear'&&kind==='split'){
  const owner=issueOwner(t),priority=issueLevel(t);
  return `<button class="task-entry issue-row" ${state} data-task="select" data-id="${t.id}" aria-pressed="${t.id===labState.selected}">
   <small>DES-${38+t.id}　·　P${priority+1}　·　${statusNames[t.status]}</small>
   <span class="issue-owner" data-owner="${owner}">${issueOwners[owner]}</span>${label}</button>`;
 }
 if(kind==='split')return '<button class="task-entry" '+state+' data-task="select" data-id="'+t.id+'" aria-pressed="'+(t.id===labState.selected)+'">'+ic(done?'CircleCheck':'Circle')+label+ic('ChevronRight')+'</button>';
 const assignment=kind==='info'&&studyItem?.id==='linear'?`<div class="issue-assign">
  ${taskButton('priority','切换优先级，当前 P'+(issueLevel(t)+1),'',t.id,'','优先级　P'+(issueLevel(t)+1))}
  ${taskButton('owner','切换负责人，当前为'+issueOwners[issueOwner(t)],'',t.id,'','指派给　'+issueOwners[issueOwner(t)])}</div>`:'';
 if(kind==='info')return `<section class="task-info" ${state}><h4>${title}</h4>${assignment}${taskDetails(t,kind)}
    <div class="info-act">${taskButton('toggle',done?'重新打开':'标为完成',done?'Undo2':'Check',t.id,'primary-task',done?'重新打开':'标为完成')}${del}</div></section>`;
 const link=`<button type="button" class="task-inspect" data-task="inspect" data-id="${t.id}" aria-expanded="${expanded}"${expanded?' aria-controls="task-detail-'+t.id+'"':''}>${label}${ic('ChevronDown')}</button>`;
 return `<div class="task-entry" ${state} data-open="${expanded}">${chk}${link}
   ${kind==='list'?tag+status:'<div class="task-aux">'+tag+(kind==='board'?'<small class="task-code">#'+(100+t.id)+'</small>':status)+'</div>'}
   <div class="task-opt">${next}${del}</div>${expanded&&kind!=='grid'?taskDetails(t,kind):''}</div>
   ${expanded&&kind==='grid'?`<section class="task-panel"><h4>${title}</h4>${taskDetails(t,kind)}</section>`:''}`;
}
// Guide-specific boards share the task data. The lab always uses the common layout.
const guideBoards=new Map();
const taskBoard=()=>taskLayout()==='board'?guideBoards.get(studyItem?.id):null;
const taskLayouts={atlassian:'board',linear:'split'};
let studyLayout='';
function taskLayout(){
 return studyItem?.design.scene==='tasks'?studyLayout||taskLayouts[studyItem.id]||'list':labState.mode;
}
function taskEntries(items,s,mode){
 if(!items.length)return `<div class="task-empty">${ic(s.view==='open'?'CircleCheck':'ListChecks')}
    <b>${s.tasks.length?s.view==='done'?'还没有已完成的任务':s.view==='open'?'所有任务都已完成':'没有'+statusNames[phaseViews.indexOf(s.view)]+'的任务':'还没有任务'}</b>
    ${s.tasks.length?'<button data-task="filter" data-kind="all">查看全部任务</button>':taskButton('add','新建任务','Plus','','primary-task','新建任务')}
   </div>`;
 if(mode==='board')return statusNames.map((v,i)=>{
   const list=items.filter(t=>t.status===i);
   return '<div class="task-lane"><h4><i></i>'+v+'<span>'+list.length+'</span></h4>'+list.map(t=>taskTemplate(t,'board')).join('')+(!list.length?'<div class="lane-void">'+(s.view==='all'?['待办已清空','还没有开始的任务','完成的任务会移到这里'][i]:'没有匹配的任务')+'</div>':'')+'</div>'
 }).join('');
 if(mode==='split'){
  if(!items.some(t=>t.id===s.selected))s.selected=items[0].id;
  return '<div class="task-index">'+items.map(t=>taskTemplate(t,'split')).join('')+'</div>'+taskTemplate(items.find(t=>t.id===s.selected),'info');
 }
 return items.map(t=>taskTemplate(t,mode)).join('');
}
function visibleTasks(s){
 return s.tasks.filter(t=>s.view==='all'||(s.view==='open'?t.status!==2:phaseViews[t.status]===s.view));
}
function taskPreview(){
 const s=labState,items=visibleTasks(s),board=taskBoard();
 const complete=s.tasks.filter(t=>t.status===2).length,mode=taskLayout(),style=studyItem?.id;
 const phases=style==='feishu'||['todo','doing'].includes(s.view)?`<div class="task-phases" role="group" aria-label="按任务阶段查看">${statusNames.map((v,i)=>{
  const n=s.tasks.filter(t=>t.status===i).length;
  return `<button data-task="view-stage" data-id="${i}" data-progress="${i}" aria-pressed="${s.view===phaseViews[i]}" style="--portion:${100*n/Math.max(1,s.tasks.length)}%">
    <span class="task-state"><i></i>${v}</span><b>${n}</b></button>`
 }).join('')}</div>`:'';
 const project=({material:'今日任务',atlassian:'设计看板',primer:'议题列表',linear:'本轮任务'})[style]||'产品设计计划';
 const tracker=style==='primer'?(s.tasks.length-complete)+' Open　'+complete+' Closed':style==='linear'?'Cycle 7　·　'+complete+' / '+s.tasks.length:'已完成 '+complete+' / '+s.tasks.length;
 const progress=`<span class="task-progress" role="status"><i style="--done:${complete/Math.max(1,s.tasks.length)*100}%" aria-hidden="true"></i>${tracker}</span>`;
 const picker=studyItem?`<div class="task-layouts" role="group" aria-label="切换任务布局">${layoutModes.map(([key,label,icon])=>`<button type="button" data-task="layout" data-id="${key}" title="${label}" aria-label="${label}布局" aria-pressed="${mode===key}">${ic(icon)}</button>`).join('')}</div>`:'';
 return `<div class="task-product${currentStyle().design.original?'':' skin extended-task'}" ${currentStyle().design.original?'':paintStyle(currentStyle())} data-skin="${currentStyle().id}" data-mode="${mode}" data-fx="${s.motion}">
   <div class="task-page${board?' project-board':''}">
    <div class="task-top"><div>${ic('Layers')}<strong>项目工作台</strong>${board?'<span>设计组</span>':''}</div>${board?picker:style==='retro'?'':progress}</div>
    <div class="task-heading"><h3>${project}</h3><button class="primary-task" data-task="add" aria-expanded="${!!s.add}">${ic(s.add?'Pencil':'Plus')}${s.add?'正在新建':'新建任务'}</button></div>
    ${board?board.toolbar(progress):phases+`<div class="task-toolbar"><div class="task-filters">${[['all','全部'],['open','未完成'],['done','已完成']].map(([key,label])=>`<button data-task="filter" data-kind="${key}" aria-pressed="${s.view===key}">${label}</button>`).join('')}</div>${picker}</div>`}
    ${s.add?`<form class="task-form">${ic('ListPlus')}<input type="text" aria-label="新任务名称" maxlength="36" placeholder="输入任务名称" value="${esc(s.draft||'')}" required autocomplete="off">${taskButton('cancel-add','取消新建','X',0,'task-delete')}<button class="primary-task" type="submit" ${(s.draft||'').trim()?'':'disabled'}>添加</button>
      ${taskCategories()}
    </form>`:''}
    <div class="task-items">${board?board.results(items):taskEntries(items,s,mode)}</div>
    ${style==='retro'?`<div class="task-statusbar"><span>${labModeName(layoutModes,mode)} · ${items.length} 条任务</span>${progress}</div>`:''}
    ${s.pending!=null?`<div class="task-mask"><div class="task-alert" role="alertdialog" aria-label="确认删除任务" aria-describedby="task-delete-name"><b>${ic('Trash2')}删除这条任务？</b><p id="task-delete-name">${esc(s.tasks.find(t=>t.id===s.pending)?.title||'')}</p><div>${taskButton('cancel-del','取消删除','',0,'task-no','取消')}${taskButton('confirm-del','确认删除','',s.pending,'task-yes','确认删除')}</div></div></div>`:''}
    ${s.removed?`<div class="task-snack" role="status">${ic('Trash2')}<span>已移除「${esc(s.removed.item.title)}」</span>${taskButton('restore','撤销删除','Undo2',null,'','撤销')}</div>`:''}
   </div>
 </div>`;
}
function labAnim(target=null){
 const s=labState;if(softMotion.matches||s.motion==='none')return;
 const host=$('.task-page',productHost());if(!host)return;
 const nodes=target?[...host.querySelectorAll('[data-item="'+target+'"]')]:$$('.task-entry',host);
 let delay=0;
 const selected=nodes.length?nodes:[$('.task-heading',host)];
 for(const el of selected){
  if(s.motion==='ripple'){
    const ring=document.createElement('i');ring.className='task-ripple';el.append(ring);
    ring.animate([{scale:'0',opacity:.35},{scale:'1',opacity:0}],{duration:720,easing:'ease-out'}).onfinish=()=>ring.remove();
    continue;
  }
  const frames={spring:[{transform:'scale(.93)'},{transform:'scale(1.018)',offset:.5},{transform:'scale(.996)',offset:.8},{transform:'scale(1)'}],stagger:[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],slide:[{opacity:0,transform:'translateX(24px)'},{opacity:1,transform:'none'}],fade:[{opacity:.15},{opacity:1}]}[s.motion];
  el.animate(frames,{duration:s.motion==='spring'?540:410,delay,easing:'ease-out',fill:'backwards'});
  if(s.motion==='stagger')delay+=65;
 }
}
function replaceLabProduct(target=null,play=true){
 const container=$('.lab-window',productHost());if(!container)return;
 container.innerHTML=taskPreview();
 guideBoards.get(studyItem?.id)?.mount(container);
 if(studyItem)syncAnnotations();
 if(play)labAnim(target);
 if(labState.pending!=null){
  $$(':scope > *:not(.task-mask)',$('.task-page',container)).forEach(el=>el.inert=true);
  $('[data-task=cancel-del]',container).focus({preventScroll:true})
 }
}
function removeTask(id){
 const s=labState,index=s.tasks.findIndex(t=>t.id===id);
 if(index<0)return;
 const item=s.tasks.splice(index,1)[0];s.pending=null;
 if(s.deletion==='undo')s.removed={item,index};else s.removed=null
}
function addTask(){
 const s=labState,title=(s.draft||'').trim();if(!title)return;
 const id=s.serial++;
 s.tasks.unshift({id,title,group:taskGroups[s.group]||'新建',status:0});s.selected=id;s.expanded=null;s.view='all';s.add=false;s.draft='';s.group=null;s.removed=null;
 taskBoard()?.follow(s.tasks[0],true);
 replaceLabProduct(id);$('[data-task=add]',productHost()).focus({preventScroll:true});
}
const labHost=$('#lab');
for(const host of [labHost,$('#detail')]){
host.addEventListener('submit',e=>{if(e.target.matches('.task-form')){e.preventDefault();addTask()}});
host.addEventListener('input',e=>{
 if(e.target.matches('.task-detail [data-note]')){
   const item=labState.tasks.find(task=>task.id===Number(e.target.dataset.note));
   if(item){
     if(e.target.value)item.note=e.target.value;else delete item.note;
     $('small',e.target.parentElement).textContent=e.target.value.length+' / 200';
     const memo=$('[data-item="'+item.id+'"] .task-memo',host);
     if(memo)memo.innerHTML=taskMemo(item);
   }
 }
 if(e.target.matches('.task-form input')){
  labState.draft=e.target.value;$('.task-form [type=submit]',host).disabled=!labState.draft.trim();
 }
});

host.addEventListener('keydown',e=>{
 if(activeScene()!=='tasks'||!e.target.closest('.task-product'))return;
 const s=labState;
 if(e.target.matches('.issue-row')&&['ArrowUp','ArrowDown'].includes(e.key)){
  e.stopPropagation();e.preventDefault();
  const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;
  if(next)next.click();
  return;
 }
 if(e.key==='Escape'&&(s.pending!=null||s.add)){
  e.stopPropagation();e.preventDefault();
  const pending=s.pending;
  if(pending!=null)s.pending=null;else{s.add=false;s.draft=''}
  replaceLabProduct(null,false);
  ($('[data-task=delete][data-id="'+pending+'"]',host)||$('[data-task=add]',host)).focus({preventScroll:true})
 }
 if(s.pending!=null&&e.key==='Tab'){
  e.preventDefault();$(e.target.dataset.task==='cancel-del'?'[data-task=confirm-del]':'[data-task=cancel-del]',host).focus()
 }
});
host.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 const a=button.dataset,s=labState;
 if(!a.task)return;
 const id=Number(a.id),t=s.tasks.find(t=>t.id===id),pending=s.pending;
 if(a.task==='add'){if(!s.add)s.group=null;s.add=true;s.removed=null}
 if(a.task==='group')s.group=s.group===id?null:id;
 if(a.task==='category'&&t)t.group=taskGroups[+a.category];
 if(a.task==='compare-ink')s.compareButton=!s.compareButton;
 if(a.task==='priority'&&t)t.priority=(issueLevel(t)+1)%3;
 if(a.task==='owner'&&t)t.owner=(issueOwner(t)+1)%issueOwners.length;
 if(a.task==='view-stage')s.view=s.view===phaseViews[id]?'all':phaseViews[id];
 if(a.task==='cancel-add'){s.add=false;s.draft=''}
 if(a.task==='filter')s.view=a.kind;
 if(a.task==='layout')studyLayout=a.id;
 if(a.task==='toggle'&&t)t.status=t.status===2?0:2;
 if(a.task==='step'&&t)t.status=(t.status+1)%3;
 if(a.task==='select')s.selected=id;
 if(a.task==='inspect'&&t){s.expanded=s.expanded===id?null:id;s.selected=id}
 if(a.task==='phase'&&t)t.status=Number(a.phase);
 if(a.task==='delete'&&t){
  if(s.deletion==='confirm')s.pending=id;else removeTask(id)
 }
 if(a.task==='restore'&&s.removed){s.tasks.splice(s.removed.index,0,s.removed.item);s.selected=s.removed.item.id;s.removed=null;s.view='all'}
 if(a.task==='cancel-del')s.pending=null;
 if(a.task==='confirm-del')removeTask(id);
 const restored=a.task==='restore'?s.selected:null;
 taskBoard()?.onTask(a,restored?s.tasks.find(task=>task.id===restored):t);
 replaceLabProduct(restored||id||null,!['delete','cancel-add','cancel-del','compare-ink'].includes(a.task));
 if(restored){
  const entry=$('.task-entry[data-item="'+restored+'"]',host);
  if(entry){
   ($('[data-task=inspect]',entry)||entry).focus({preventScroll:true});
   revealProductChange(entry);
  }
 }
 else if(a.task==='add')$('.task-form input',host).focus();
 else if(s.pending==null){
  const f=a.task==='filter'?'[data-task=filter][data-kind="'+s.view+'"]':'[data-task="'+a.task+'"][data-id="'+a.id+'"]';
  const same=a.task==='cancel-del'?'[data-task=delete][data-id="'+pending+'"]':
    a.task==='phase'?f+'[data-phase="'+a.phase+'"]':
    a.task==='category'?f+'[data-category="'+a.category+'"]':f;
   ($(same,host)||$('[data-item="'+id+'"] [data-board=status]',host)||$('[data-task=add]',host)).focus({preventScroll:true});
   if(a.task==='inspect'||a.task==='select')revealProductChange($('#task-detail-'+id,host));
   if(taskLayout()==='board'&&['step','toggle','phase'].includes(a.task))revealProductChange($('.task-entry[data-item="'+id+'"]',host));
   if(a.task==='delete'&&s.removed){
     $('[data-task=restore]',host).focus({preventScroll:true});
     revealProductChange($('.task-snack',host));
   }
 }
});
}
