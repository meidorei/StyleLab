/* Apply different approaches to one working task board. */
const layoutModes=[['list','清单','ListChecks'],['board','看板','Columns3'],['grid','卡片','LayoutGrid'],['split','主从','PanelLeft']];
const motionModes=[['spring','弹簧回弹'],['stagger','交错入场'],['ripple','触点涟漪'],['slide','滑动转场'],['fade','淡入过渡'],['none','无动效']];
const deleteModes=[['undo','允许撤销'],['confirm','二次确认']];
const labPreset={theme:'glass',mode:'list',motion:'spring',deletion:'undo'};
const labState={...labPreset,scene:'tasks',locked:true,focusMode:false,view:'all',selected:1,compact:false,serial:6,tasks:[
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
  Object.assign(s,{tasks:initialTasks.map(t=>({...t})),view:'all',selected:1,serial:6,add:false,draft:'',pending:null,removed:null});
}
const statusNames=['待办','进行中','已完成'];
const labModeName=(m,x)=>m.find(k=>k[0]===x)?.[1];
function taskDescription(){
 const s=labState,w=byId.get(s.theme);
 const layout={list:'将任务按行对齐，保留可直接切换的完成状态和快速操作。',board:'按待办、进行中、已完成三个阶段分列，支持改变任务阶段。',grid:'将任务分配到等宽卡片，卡片内部展示状态与类别。',split:'在左侧选择任务，右侧始终显示所选任务的属性和相关操作。'}[s.mode];
 return '设计一个适配桌面和手机的任务工作台。采用「'+w.zh+'（'+w.en+'）」风格，'+w.desc+'参考色板为 '+w.palette.join('、')+'。\n使用'+labModeName(layoutModes,s.mode)+'布局。'+layout+'\n支持新增、筛选、完成与删除任务，删除时'+(s.deletion==='undo'?'允许原位撤销。':'先展示二次确认。')+'动效选择「'+labModeName(motionModes,s.motion)+'」。确保键盘和触屏可操作，并为减少动态效果偏好保留静态反馈。';
}
function taskButton(a,label,ico,id,cls='',content=''){
 return `<button type="button" class="${cls}" data-task="${a}" data-id="${id??''}" title="${esc(label)}" aria-label="${esc(label)}">${ico?ic(ico):''}${content}</button>`
}
function taskTemplate(t,kind){
 const title=esc(t.title),done=t.status===2;
 const chk=taskButton('toggle',(done?'恢复 ':'完成 ')+t.title,done?'Check':'',t.id,'task-done');
 const del=taskButton('delete','删除 '+t.title,'Trash2',t.id,'task-delete');
 const next=taskButton('step','移到'+statusNames[(t.status+1)%3],done?'Undo2':'ArrowRight',t.id,'task-step');
 const tag='<small class="task-tag">'+t.group+'</small>';
 const status='<span class="task-state"><i></i>'+statusNames[t.status]+'</span>';
 const state='data-progress="'+t.status+'" data-item="'+t.id+'"';
 const label='<span class="task-name">'+title+'</span>';
 if(kind==='split')return '<button class="task-entry" '+state+' data-task="select" data-id="'+t.id+'" aria-pressed="'+(t.id===labState.selected)+'">'+ic(done?'CircleCheck':'Circle')+label+ic('ChevronRight')+'</button>';
 if(kind==='info')return '<section class="task-info" '+state+'>'+tag+'<h4>'+title+'</h4>'+status+'<div class="info-act">'+taskButton('toggle',done?'重新打开':'标为完成',done?'Undo2':'Check',t.id,'primary-task',done?'重新打开':'标为完成')+next+del+'</div></section>';
 return '<div class="task-entry" '+state+'>'+chk+label+(kind==='list'?tag+status:'<div class="task-aux">'+tag+(kind==='board'?'':status)+'</div>')+'<div class="task-opt">'+next+del+'</div></div>'
}
function taskEntries(items,s){
 if(!items.length)return '<div class="task-empty">'+ic('CircleCheck')+(s.tasks.length?'这个分组暂时没有任务':'任务已清空，可以新建一条')+'</div>';
 if(s.mode==='board')return statusNames.map((v,i)=>{
   const list=items.filter(t=>t.status===i);
   return '<div class="task-lane"><h4><i></i>'+v+'<span>'+list.length+'</span></h4>'+list.map(t=>taskTemplate(t,'board')).join('')+(!list.length?'<div class="lane-void">暂无任务</div>':'')+'</div>'
 }).join('');
 if(s.mode==='split'){
  if(!items.some(t=>t.id===s.selected))s.selected=items[0].id;
  return '<div class="task-index">'+items.map(t=>taskTemplate(t,'split')).join('')+'</div>'+taskTemplate(items.find(t=>t.id===s.selected),'info');
 }
 return items.map(t=>taskTemplate(t,s.mode)).join('');
}
function taskPreview(){
 const s=labState,items=s.tasks.filter(t=>s.view==='all'||(s.view==='done'?t.status===2:t.status!==2));
 const complete=s.tasks.filter(t=>t.status===2).length;
 return `<div class="task-product${currentStyle().design.original?'':' skin extended-task'}" ${currentStyle().design.original?'':paintStyle(currentStyle())} data-skin="${s.theme}" data-mode="${s.mode}" data-fx="${s.motion}">
   <div class="task-page">
    <div class="task-top"><div>${ic('Layers')}<strong>项目工作台</strong></div><span>已完成 ${complete} / ${s.tasks.length}</span></div>
    <div class="task-heading"><h3>产品设计计划</h3><button class="primary-task" data-task="add">${ic('Plus')}新建任务</button></div>
    <div class="task-filters">${[['all','全部'],['open','未完成'],['done','已完成']].map(([key,label])=>`<button data-task="filter" data-kind="${key}" aria-pressed="${s.view===key}">${label}</button>`).join('')}</div>
    ${s.add?`<form class="task-form"><input type="text" aria-label="新任务名称" maxlength="36" placeholder="输入任务名称" value="${esc(s.draft||'')}" required autocomplete="off">${taskButton('cancel-add','取消新建','X',0,'task-delete')}<button class="primary-task" type="submit" ${(s.draft||'').trim()?'':'disabled'}>添加</button></form>`:''}
    <div class="task-items">${taskEntries(items,s)}</div>
    ${s.pending!=null?`<div class="task-mask"><div class="task-alert" role="alertdialog" aria-label="确认删除任务"><b>删除这条任务？</b><p>${esc(s.tasks.find(t=>t.id===s.pending)?.title||'')}</p><div>${taskButton('cancel-del','取消删除','',0,'task-no','取消')}${taskButton('confirm-del','确认删除','',s.pending,'task-yes','确认删除')}</div></div></div>`:''}
    ${s.removed?`<div class="task-snack" role="status"><span>已移除「${esc(s.removed.item.title)}」</span>${taskButton('restore','撤销删除','Undo2',null,'','撤销')}</div>`:''}
   </div>
 </div>`;
}
function labAnim(target=null){
 const s=labState;if(softMotion.matches||s.motion==='none')return;
 const host=$('#lab .task-page');if(!host)return;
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
 const container=$('#lab .lab-window');if(!container)return;
 container.innerHTML=taskPreview();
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
 s.tasks.unshift({id,title,group:'新建',status:0});s.selected=id;s.view='all';s.add=false;s.draft='';s.removed=null;
 replaceLabProduct(id);$('#lab [data-task=add]').focus({preventScroll:true});
}
const labHost=$('#lab');
labHost.addEventListener('submit',e=>{if(e.target.matches('.task-form')){e.preventDefault();addTask()}});
labHost.addEventListener('input',e=>{
 if(e.target.matches('.task-form input')){
  labState.draft=e.target.value;$('.task-form [type=submit]',labHost).disabled=!labState.draft.trim();
 }
});

labHost.addEventListener('keydown',e=>{
 if(labState.scene!=='tasks'||e.target.closest('.menu-field'))return;
 const s=labState;
 if(e.key==='Escape'&&(s.pending!=null||s.add)){
  e.stopPropagation();e.preventDefault();if(s.pending!=null)s.pending=null;else{s.add=false;s.draft=''}
  replaceLabProduct(null,false);$('[data-task=add]',labHost).focus({preventScroll:true})
 }
 if(s.pending!=null&&e.key==='Tab'){
  e.preventDefault();$(e.target.dataset.task==='cancel-del'?'[data-task=confirm-del]':'[data-task=cancel-del]',labHost).focus()
 }
});
labHost.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 const a=button.dataset,s=labState;
 if(!a.task)return;
 const id=Number(a.id),t=s.tasks.find(t=>t.id===id);
 if(a.task==='add'){s.add=true;s.removed=null}
 if(a.task==='cancel-add'){s.add=false;s.draft=''}
 if(a.task==='filter')s.view=a.kind;
 if(a.task==='toggle'&&t)t.status=t.status===2?0:2;
 if(a.task==='step'&&t)t.status=(t.status+1)%3;
 if(a.task==='select')s.selected=id;
 if(a.task==='delete'&&t){
  if(s.deletion==='confirm')s.pending=id;else removeTask(id)
 }
 if(a.task==='restore'&&s.removed){s.tasks.splice(s.removed.index,0,s.removed.item);s.selected=s.removed.item.id;s.removed=null;s.view='all'}
 if(a.task==='cancel-del')s.pending=null;
 if(a.task==='confirm-del')removeTask(id);
 replaceLabProduct(id||null,!['delete','cancel-add','cancel-del'].includes(a.task));
 if(a.task==='add')$('.task-form input',labHost).focus();
 else if(s.pending==null){
  const f=a.task==='filter'?'[data-task=filter][data-kind="'+s.view+'"]':'[data-task="'+a.task+'"][data-id="'+id+'"]';
  ($(f,labHost)||$('[data-task=add]',labHost)).focus({preventScroll:true})
 }
});
