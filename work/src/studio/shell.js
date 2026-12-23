// URL describes the configuration only. Text, tasks and orders never leave the page.
let labPool=[],labOrigin=null,messageOrigin=null;
function labAddress(){
  const {theme,scene,mode,motion,deletion}=labState;
  const opts=new URLSearchParams();
  if(scene==='tasks'){
    if(mode!==labPreset.mode)opts.set('layout',mode);
    if(deletion!==labPreset.deletion)opts.set('delete',deletion);
  }
  if(motion!==labPreset.motion)opts.set('motion',motion);
  // Keep old shared addresses round-trippable. Every scene is now fixed.
  if(new URLSearchParams(location.hash.split('?')[1]).get('lock')==='1')opts.set('lock','1');
  return '#lab/'+theme+'/'+scene+(opts.size?'?'+opts:'');
}
function loadLabAddress(hash){
  const [path,search]=hash.split('?'),[,source,scene]=path.split('/');
  const id=exampleId(source);
  if(!designs.has(id))return false;
  const params=new URLSearchParams(search);
  const value=(fields,key,fallback)=>fields.some(([k])=>k===params.get(key))?params.get(key):fallback;
  Object.assign(labState,{
    theme:id,scene:Object.hasOwn(scenes,scene)?scene:labPreset.scene,
    mode:value(layoutModes,'layout','list'),
    motion:value(motionModes,'motion','spring'),deletion:value(deleteModes,'delete','undo'),pending:null
  });
  if(source!==id)history.replaceState(history.state,'',labAddress());
  return true;
}
function openExperience(id,button,scene=''){
  if(!designs.has(id))return;
  if(page!=='lab'){
    labPool=(page==='compare'?pins.map(i=>byId.get(i)):visible).filter(x=>x.design);
    if(labPool.length<2||!labPool.some(x=>x.id===id))labPool=labStyles;
    labOrigin={page,cat,q,sort,filters:{...libraryFilter},scroll:window.scrollY,refined:!$('#refine').hidden,id};
  }
  const state=labState;
  const fromStudy=studyItem?.id===id&&!button?.closest('.sample');
  const visit=button?.closest('[data-act=visit]');
  const guide=studyItem?.id===id?studyPosition():null;
  if(labOrigin){
    labOrigin.guide=guide;
    labOrigin.step=coverStep(button);
    if(visit){
      labOrigin.control=$$('[data-act=visit]',visit.closest('.sample')).indexOf(visit);
      if(guide)guide.coverTop=visit.closest('.study-cover').getBoundingClientRect().top;
    }
  }
  // A style by itself never chooses a different task. Only a named scene
  // link or a direct interaction with a guide's cover targets a new scene.
  const target=scene||button?.dataset.targetScene||(visit&&designs.get(id).scene);
  state.theme=id;
  if(target){
    state.scene=target;state.pending=null;state.compact=!!guide?.compact;
  }
  state.focusMode=false;
  if(target==='tasks'&&fromStudy&&activeScene()==='tasks')state.mode=taskLayout();
  if(button?.dataset.transfer==='tasks')state.mode=['retro','isometric'].includes(id)?'board':'list';
  if(!fromStudy&&target===designs.get(id).scene)useCoverSelection(byId.get(id),button);
  if(detail.open){closeDetail(false,state.scene===activeScene()&&(fromStudy||!!visit));if(!guide)history.replaceState(null,'','#'+page)}
  if(page!=='lab'){
    gotoPage('lab',false);
    history.pushState({fromGallery:true},'',labAddress());
  }else refreshLab(null,false);
  if(visit)revealSelection(visit.dataset.previewTask);
  else $('.lab-headline h1',labHost)?.focus({preventScroll:true});
}
// Skip over the settings when following a link to a specific piece of content.
function revealSelection(task){
  const target=task?$('#task-detail-'+task,labHost):$('.task-form',labHost)||$('.lab-topline',labHost);
  if(!target)return;
  const form=target.matches('.task-form'),topline=target.matches('.lab-topline');
  target.tabIndex=-1;
  target.setAttribute('aria-label',task?'任务详情':form?'新建任务':scenes[labState.scene][0]);
  target.focus({preventScroll:true});
  const box=target.getBoundingClientRect();
  if(box.bottom>innerHeight-24||box.top>innerHeight*.38){
    if(topline)window.scrollBy(0,box.top-$('.main-header').getBoundingClientRect().bottom-10);
    else target.scrollIntoView({block:'center',behavior:'instant'});
  }
}
// Follow a shared item without losing the conversation or its unfinished reply.
function followMessage(id,scene,button,name){
  messageOrigin={id,scene,name,theme:currentStyle().id,guide:!!studyItem,op:button.dataset.op,key:button.dataset.key};
  if(page==='lab'&&!studyItem){
    labState.theme=id;labState.scene=scene;
    refreshLab();
  }else openExperience(id,button,scene);
  revealSelection();
}
function focusMessage(origin){
  const line=$('.chat-scroll>.chat-line:last-child',productHost());
  const button=line&&$('[data-op="'+origin.op+'"][data-key="'+origin.key+'"]',line);
  (button||$('.chat-form textarea',productHost()))?.focus({preventScroll:true});
  revealProductChange(line);
}
function restoreLibrary(){
  const from=labOrigin,origin=messageOrigin;labOrigin=null;
  gotoPage(from?.page||'explore',false,from);
  if(!from)return;
  window.scrollTo(0,from.scroll);
  const target=$('[data-experience="'+from.id+'"]');
  const card=target?.closest('.demo-card,.choice'),sample=card&&$('.sample',card);
  if(sample&&!from.guide)restoreCoverStep(sample,from.step);
  if(from.guide){
    const title=$('[data-open="'+from.id+'"]');
    openDetail(from.id,title,false,from.guide);
    if(origin?.guide)focusMessage(origin);
  }
  const frame=from.guide?$('.study-cover .sample',detail):sample;
  const control=frame&&$$('[data-act=visit]',frame)[from.control];
  if(control)control.focus({preventScroll:true});
  else if(!from.guide&&target?.closest('#gallery,#comparison'))target.focus({preventScroll:true});
}
function leaveLab(){
  stopProduct();
  for(const key of ['sound','cinema'])if(sessions.has(key))sessions.get(key).run=false;
  labHost.replaceChildren();labState.focusMode=false;labState.pending=null;messageOrigin=null;
  document.body.classList.remove('lab-focus');
}
function labOptions(key,options){
  return options.map(([v,title,glyph])=>`<button data-lab-set="${key}" data-value="${v}" aria-pressed="${labState[key]===v}">${glyph?ic(glyph):''}${title}</button>`).join('');
}
function labSelectors(){
  const s=labState,item=currentStyle(),tasks=s.scene==='tasks';
  const options=Object.entries(scenes).map(([key,[label,icon]])=>[key,label,ic(icon)]);
  const motionOptions=motionModes.map(([key,label])=>[key,label,motionSymbol(key)]);
  return `<div class="lab-section lab-style-select">
    <div class="lab-label">视觉风格<button data-lab="picker">全部 ${labStyles.length} 种 ${ic('ChevronRight')}</button></div>
    <div class="lab-choice">${sample(item)}<button data-lab="picker" aria-label="更换视觉风格，当前${item.zh}"><b>${item.zh}</b><small lang="en">${item.en}</small></button>${ic('ChevronsUpDown')}</div>
    <div class="lab-cycle"><button data-lab="prev" aria-label="上一个风格">${ic('ArrowLeft')}上一个</button><button data-lab="next" aria-label="下一个风格">下一个${ic('ArrowRight')}</button></div>
  </div>
  <div class="lab-section lab-scene-select">
    <div class="lab-label"><label for="lab-scene">应用场景</label><span class="lab-fixed">${ic('Lock')}换风格时保留场景</span></div>
    ${selectField('应用场景','id="lab-scene"',options,s.scene,true)}
  </div>
  <div class="lab-section lab-fx-select"><label for="lab-effect" class="lab-label">入场动效</label><div class="lab-fx">${selectField('入场动效','id="lab-effect"',motionOptions,s.motion,true)}
    <button class="icon-button" data-lab="play" title="播放效果" aria-label="播放效果" ${s.motion==='none'?'disabled':''}>${ic('Play')}</button></div>
  </div>
  <div class="lab-options" id="lab-options">
  ${tasks?`<div class="lab-section studio-task-mode"><div class="lab-label">页面布局<button class="lab-jump" data-lab="preview">返回预览${ic('ArrowUp')}</button></div><div class="lab-chips l-modes">${labOptions('mode',layoutModes)}</div></div>`:''}
  ${tasks?`<div class="lab-section studio-delete"><div class="lab-label">删除交互</div><div class="lab-chips">${labOptions('deletion',deleteModes)}</div></div>`:
    `<div class="lab-section studio-palette"><div class="lab-label">场景配色<button data-lab="colors">${ic('Copy')}复制 CSS</button></div>
       <div>${item.design.colors.map(c=>`<button style="background:${c}" data-copy="${c}" title="复制 ${c}" aria-label="复制颜色 ${c}"></button>`).join('')}</div></div>`}
  ${skillActions(item.id,true)}</div>`;
}
function studioIcon(action,name,label,pressed){
  return iconAction(name,label,'data-lab="'+action+'"',pressed);
}
// Move only the secondary controls so resizing preserves the live scene and
// the order of keyboard navigation follows the two layouts.
const stackedLab=matchMedia('(max-width:900px)');
function placeLabOptions(){
  const panel=$('#lab-options',labHost);
  if(!panel)return;
  const focus=panel.contains(document.activeElement)&&document.activeElement;
  if(stackedLab.matches)$('.lab-right',labHost).after(panel);
  else $('.lab-side',labHost).append(panel);
  panel.classList.toggle('lab-side',stackedLab.matches);
  if(focus)focus.focus({preventScroll:true});
}
stackedLab.addEventListener('change',placeLabOptions);
function labBar(){
  const s=labState;
  if(messageOrigin&&(messageOrigin.id!==s.theme||messageOrigin.scene!==s.scene))messageOrigin=null;
  const title=messageOrigin?`<button class="lab-message-return" data-lab="conversation" aria-label="返回会话，${messageOrigin.name}">${ic('ArrowLeft')}${messageOrigin.name}${ic('MessageCircle')}</button>`:
    `<span><i></i>${scenes[s.scene][0]}</span>`;
  return `<div class="lab-topline">
   ${title}
   <div class="lab-devices">
    ${studioIcon('desktop','Monitor','宽屏预览',!s.compact)}
    ${studioIcon('mobile','Smartphone','窄屏预览',s.compact)}
   </div>
   <div class="lab-tools"><button class="lab-jump" data-lab="options" aria-controls="lab-options">${s.scene==='tasks'?'布局':'配色'}${ic('ArrowDown')}</button>
    ${studioIcon('restore','RotateCcw','重置当前场景')}
    ${studioIcon('link','Link','复制当前组合链接')}
    ${studioIcon('expand',s.focusMode?'Minimize2':'Maximize2',s.focusMode?'退出全屏':'全屏体验',s.focusMode)}
   </div></div>`;
}
function renderLab(animate=false){
  stopProduct();
  const s=labState,item=currentStyle();
  if(s.scene!=='sound'&&sessions.has('sound'))sessions.get('sound').run=false;
  if(s.scene!=='cinema'&&sessions.has('cinema'))sessions.get('cinema').run=false;
  document.body.classList.toggle('lab-focus',s.focusMode);
  document.title=item.zh+' · '+scenes[s.scene][0]+' · StyleLab';
  labHost.innerHTML=`<div class="lab-headline">
   <div class="lab-heading">${studioIcon('back','ArrowLeft',labOrigin?.guide?'返回风格指南':'返回图鉴')}<h1 tabindex="-1">组合实验室</h1></div>
   <div class="action-group">${fav(item.id)}${pin(item.id)}
    <button class="action" data-lab="preset" aria-label="重置组合" title="重置组合">${ic('RotateCcw')}<span>重置组合</span></button>
    <button class="action" data-lab="shuffle" aria-label="随机风格" title="随机风格">${ic('Shuffle')}<span>随机风格</span></button>
   </div></div>
  <div class="lab-shell">
   <aside class="lab-side" aria-label="调整组合">${labSelectors()}</aside>
   <div class="lab-right">
    ${labBar()}<div class="lab-window ${s.compact?'device':''}">${productHTML()}</div>
    <p class="lab-caption">${ic('MousePointerClick')}${s.scene==='tasks'?'切换组合时保留任务，刷新页面后恢复示例数据。':scenes[s.scene][2]}</p>
   </div>
   <section class="lab-notes"><div><h2>${item.zh}</h2><span>${styleFamilies[item.design.family]}</span></div>
    <p>${studyApplication(item,s.scene)}</p>${studySummary(item)}</section>
  </div>`;
  if(stackedLab.matches)placeLabOptions();
  mountProduct();
  if(animate){if(s.scene==='tasks')labAnim();else productMotion()}
}
function refreshLab(focus,animate=true){
  history.replaceState(history.state,'',labAddress());
  renderLab(animate);
  const target=focus&&$(focus,labHost);
  if(target)(target.closest('[role=combobox]')||target).focus({preventScroll:true});
}
function chooseStyle(id){
  if(!designs.has(id))return;
  labState.theme=id;
}
function cycleStyles(delta){
  // Leaving a filtered collection switches to the full sequence until the next visit.
  let index=labPool.findIndex(item=>item.id===labState.theme);
  if(index<0){
    labPool=labStyles;
    index=labPool.findIndex(item=>item.id===labState.theme);
  }
  chooseStyle(labPool[(index+labPool.length+delta)%labPool.length].id);
}
labHost.addEventListener('change',event=>{
  const el=event.target;
  if(el.id==='lab-effect'){labState.motion=el.value;refreshLab('#lab-effect')}
  if(el.id==='lab-scene'){
    labState.scene=el.value;labState.pending=null;refreshLab('#lab-scene');
  }
});
labHost.addEventListener('click',event=>{
  const el=event.target.closest('button');if(!el)return;
  const a=el.dataset,key=a.lab,s=labState;
  if(!key&&!a.labSet)return;
  if(key==='picker'){openPicker(null,'',true);return}
  if(key==='options'||key==='preview'){
    const preview=key==='preview',panel=$(preview?'.lab-right':'.lab-options',labHost);
    $(preview?'[data-lab=options]':'[data-lab-set=mode][aria-pressed=true],[data-lab=colors]',panel).focus({preventScroll:true});
    panel.scrollIntoView({block:preview?'start':'end',behavior:softMotion.matches?'instant':'smooth'});
    return;
  }
  if(key==='play'){
    // On short screens the animation can finish before the first task enters view.
    const target=$('.lab-window .task-entry,.lab-window .pd-app',labHost);
    if(target&&!softMotion.matches&&target.getBoundingClientRect().top>innerHeight-80){
      $('.lab-right',labHost).scrollIntoView({block:'start',behavior:'instant'});
    }
    if(s.scene==='tasks')labAnim();else productMotion();
    return;
  }
  if(key==='copy'){copySkill(s.theme);return}
  if(key==='colors'){
    copyText(colorVariables(currentStyle()),'CSS 色板');return;
  }
  if(key==='conversation'&&messageOrigin){
    const origin=messageOrigin;
    if(origin.guide){history.back();return}
    messageOrigin=null;
    Object.assign(s,{scene:'chat',theme:origin.theme});
    refreshLab();focusMessage(origin);
    return;
  }
  if(key==='back'){
    if(history.state?.fromGallery&&labOrigin){history.back();return}
    gotoPage('explore');return;
  }
  if(key==='link'){
    copyText(location.href.split('#')[0]+labAddress(),location.protocol==='file:'?'本机组合链接':'组合链接');return;
  }
  if(key==='preset')Object.assign(s,labPreset,{compact:false});
  if(key==='restore'){
    if(s.scene==='tasks')restoreTaskData();
    else{stopProduct();sessions.delete(s.scene)}
  }
  if(key==='prev'||key==='next')cycleStyles(key==='prev'?-1:1);
  if(key==='shuffle'){
    const others=labStyles.filter(item=>item.id!==s.theme);
    chooseStyle(others[Math.floor(Math.random()*others.length)].id);
  }
  if(key==='desktop'||key==='mobile')s.compact=key==='mobile';
  if(key==='expand'){s.focusMode=!s.focusMode;window.scrollTo(0,0)}
  if(a.labSet)s[a.labSet]=a.value;
  if(a.labSet||key==='preset')s.pending=null;
  refreshLab(a.labSet?'[data-lab-set="'+a.labSet+'"][data-value="'+a.value+'"]':'[data-lab="'+key+'"]',!['desktop','mobile','expand'].includes(key));
});
document.addEventListener('keydown',e=>{
  if(page!=='lab'||picker.open||detail.open||skillReader.open||e.defaultPrevented||e.isComposing)return;
  if(e.key==='Escape'&&labState.focusMode){e.preventDefault();$('[data-lab=expand]',labHost).click();return}
  if(e.target.closest('input,select,textarea,[contenteditable],.menu-field'))return;
  if(e.altKey&&(e.key==='ArrowDown'||e.key==='ArrowUp')){
    e.preventDefault();cycleStyles(e.key==='ArrowDown'?1:-1);refreshLab();
  }
});
