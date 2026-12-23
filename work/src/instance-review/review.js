let noticeTimer;
function notify(message){
  clearTimeout(noticeTimer);
  const tip=$('#notice');
  tip.innerHTML=ic('Check')+'<span>'+esc(message)+'</span>';
  tip.hidden=false;
  noticeTimer=setTimeout(()=>tip.hidden=true,2200);
}

// A conversation can open an attachment without moving the review to another style.
function followMessage(id,scene){
  endStudy();
  Object.assign(labState,{theme:id,scene});
  detail.hidden=true;labHost.hidden=false;
  $('.lab-window',labHost).innerHTML=productHTML();
  mountProduct();
  $('#conversation').focus();
}

(() => {
  'use strict';
  const rows=labStyles.map(({id,zh,design:{scene}})=>({
    id,name:zh,scene,sceneName:studyScene(byId.get(id))[0],choice:'待评',note:''
  }));
  const search=$('#find'),workspace=$('#workspace'),note=$('#note'),list=$('#list-dialog');
  const progress=$('progress'),stage=$('.study-stage',detail),caption=$('.study-caption',detail);
  const editor=$('#editor'),pending=$('#pending');
  const report=new URLSearchParams(location.search).get('review')==='codex'&&codexReport;
  const originals=new Map(report?report.items.map(row=>[row.id,latestAssessment(row)]):[]);
  const revised=id=>instances.has(id)||!!styleNotes.get(id).title;
  const revisedCount=rows.filter(row=>revised(row.id)).length;
  const direction=$('#direction'),restore=$('#restore-review');
  const feedback=reviewFeedback(rows,()=>{clearAll();if(current)note.value=''},report);
  let undoRestore=null;
  let current=null,status='全部',pool=[],results=[];
  const initial=structuredClone(labState),states=new Map();

  if(report){
    const order=[...new Set(rows.map(row=>row.scene))];
    for(const row of rows){
      const {choice,direction,note}=originals.get(row.id);
      Object.assign(row,{choice,direction,note});
    }
    // Keep related applications together without forcing them into the same scene.
    rows.sort((a,b)=>order.indexOf(a.scene)-order.indexOf(b.scene));
    document.body.classList.add('codex-report');
    for(const el of $$('#reset,#lead,[data-filter=待评]'))el.hidden=true;
    for(const el of $$('#personal,#direction,#criteria,#report-head,[data-filter=已修改]'))el.hidden=false;
    $('#save').textContent='保存修改';
    $('#export').title='导出修订后的 Codex 评审';
    $('#export').setAttribute('aria-label',$('#export').title);
    $('#editor h3').textContent='Codex 评审';
    $('#list-title').textContent='评审总览';
    $('#criteria').textContent=report.criteria;
    $('#directory span+span').textContent='评审总览';
    $('#directory').title='按场景查看评审总览';
    $('#directory').setAttribute('aria-label',$('#directory').title);
    search.placeholder='搜索风格、场景或方向';
    search.setAttribute('aria-label',search.placeholder);
    pending.innerHTML='下一组'+ic('ArrowRight');
    $('#jump-editor').textContent='改意见';
  }else if(codexReport){
    $('#read-report').hidden=false;
  }

  function setTheme(theme){
    const dark=theme==='dark',button=$('#theme');
    document.documentElement.dataset.theme=theme;
    $('meta[name=theme-color]').content=dark?'#141419':'#ffffff';
    button.innerHTML=ic(dark?'Sun':'Moon');
    button.title=dark?'切换浅色模式':'切换深色模式';
    button.setAttribute('aria-label',button.title);
  }
  setTheme(document.documentElement.dataset.theme);
  $('#theme').onclick=()=>{
    const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
    setTheme(theme);
    try{localStorage.setItem('stylelab-instance-theme',theme)}catch{}
  };

  // The guide shares sessions by scene. Here each style keeps its own in-memory edits.
  function leave(){
    if(!current)return;
    if(studyItem)endStudy();else stopProduct();
    if(sessions.has('sound'))sessions.get('sound').run=false;
    if(sessions.has('cinema'))sessions.get('cinema').run=false;
    states.set(current.id,{data:new Map(sessions),layout:studyLayout,tasks:{...labState}});
    sessions.clear();disconnect($gallery);
    stage.replaceChildren();$('.lab-window',labHost).replaceChildren();
    $gallery.replaceChildren();
    current=null;
  }
  function showProduct(item,resume){
    labHost.hidden=true;detail.hidden=false;
    beginStudy(item,null,resume);
    stage.innerHTML=studyHTML();
    delete caption.dataset.currentPoint;
    mountStudy();syncAnnotations();
  }
  function show(row,reset=false){
    if(row===current&&!reset)return;
    leave();
    if(!row)return;
    current=row;
    const {id,name,scene,sceneName}=row,item=byId.get(id);
    if(reset)states.delete(id);
    const resume=states.get(id);
    if(resume)for(const [key,state] of resume.data)sessions.set(key,state);
    for(const key in labState)delete labState[key];
    Object.assign(labState,resume?.tasks||structuredClone(initial));
    $('#name').textContent=name;
    $('#scene').innerHTML=ic(studyScene(item)[1])+esc(sceneName);
    if(report)$('#editor h3').textContent=rechecks.has(id)?'改版后复评':revised(id)?'改版前评审':'Codex 评审';
    $('#lead').textContent=styleNotes.get(id).lead;
    $('#guide').href='../../../index.html#demo/'+id;
    $('#guide').setAttribute('aria-label','在新标签页打开'+name+'风格指南');
    $gallery.innerHTML='<article class="demo-card" data-card="'+id+'" aria-label="'+esc(name)+'封面"><div class="cover">'+sample(item,true)+'</div></article>';
    connectExample($('.sample',$gallery));
    showProduct(item,resume);
    note.value=row.note;
    note.setAttribute('aria-label',name+'应用实例的评审意见');
    if(report){
      undoRestore=null;
      direction.value=row.direction;
      $('#personal').href=location.pathname+'#'+id;
    }else if(codexReport)$('#read-report').href='?review=codex#'+id;
    document.title=name+(report?' · Codex 评审':' · 应用实例评审')+' · StyleLab';
    history.replaceState(null,'','#'+id);
  }
  $('#conversation').onclick=()=>{
    stopProduct();$('.lab-window',labHost).replaceChildren();
    showProduct(byId.get(current.id),{});
    $('.chat-form textarea',stage)?.focus({preventScroll:true});
  };
  $('#restart').onclick=()=>{
    show(current,true);notify('已重置当前实例和封面，评审意见不变');
  };
  for(const button of $$('[data-width]'))button.onclick=()=>{
    for(const other of $$('[data-width]'))other.setAttribute('aria-pressed',String(button===other));
    for(const view of $$('.study-stage'))view.classList.toggle('device',button.dataset.width==='narrow');
  };
  function expand(active){
    const button=$('#expand');
    workspace.classList.toggle('expanded',active);
    button.setAttribute('aria-pressed',String(active));
    button.title=active?'返回评审 (Esc)':'放大实例';
    button.setAttribute('aria-label',button.title);
    button.innerHTML=ic(active?'Minimize2':'Maximize2');
  }
  $('#expand').onclick=()=>expand(!workspace.classList.contains('expanded'));
  // Restore the editor before the width and expand controls disappear on a phone.
  matchMedia('(max-width:490px)').addEventListener('change',event=>{
    if(!event.matches)return;
    expand(false);
    $('[data-width=wide]').click();
  });

  const groups=Object.entries(styleFamilies).map(([k,title])=>[k,title,filterIcon('family',k)]);
  const groupNames={wallet:'卡片服务',shop:'日常好物',tickets:'文化活动',sound:'音乐与音响',journal:'旅行与影像',
    home:'灯光与家居',canvas:'图形创作',feed:'社区交流',quiz:'学习与互动',tasks:'任务管理',notes:'浏览与写作',
    report:'数据与监控',books:'图书阅读',chat:'对话',cinema:'影像播放'};
  const scenesUsed=Object.entries(scenes).filter(([k])=>rows.some(row=>row.scene===k))
    .map(([k,[title,icon]])=>[k,groupNames[k]||title,ic(icon)]);
  $('#selects').innerHTML=selectField('风格类别','id="family"',[['','全部类别'],...groups],'')+
    selectField('应用分组','id="scene-filter"',[['','全部分组'],['latest','本轮重做 · '+rechecks.size],['revised','新版实例 · '+revisedCount],...scenesUsed],'');
  const family=$('#family'),sceneFilter=$('#scene-filter');
  const tabs=$$('[data-filter]');
  function changed(row){
    const source=originals.get(row.id);
    return source&&(row.choice!==source.choice||row.direction!==source.direction||row.note!==source.note);
  }
  function included(row,key){
    return key==='已修改'?changed(row):key==='全部'||row.choice===key;
  }
  function count(){
    const total=rows.filter(r=>r.choice!=='待评').length;
    progress.max=rows.length;progress.value=total;
    $('#progress').textContent='已评 '+total+' / '+rows.length;
    for(const button of tabs){
      const key=button.dataset.filter;
      $('span',button).textContent=pool.filter(r=>included(r,key)).length;
      button.setAttribute('aria-pressed',String(key===status));
    }
  }
  function update(){
    count();
    $('#directory').disabled=!results.length;
    if(!current)return;
    for(const button of $$('#choices [data-choice]')){
      const selected=button.dataset.choice===current.choice;
      button.setAttribute('aria-pressed',String(selected));
      button.title=selected&&!report?'再次点击恢复待评':button.dataset.choice;
    }
    if(report){
      restore.hidden=!changed(current)&&!undoRestore;
      restore.textContent=undoRestore?'撤销恢复':'恢复原评';
      restore.title=undoRestore?'撤销本次恢复':'恢复原评「'+originals.get(current.id).choice+'」、方向和评语';
    }
    $('#decision').textContent=report?(changed(current)?'已修改':'建议'+current.choice):current.choice;
    $('#decision').dataset.status=current.choice;
    const pos=results.indexOf(current)+1;
    $('#position').textContent=pos+' / '+results.length;
    $('#position').setAttribute('aria-label','打开目录，当前第 '+pos+' 个，共 '+results.length+' 个实例');
    $('#prev').disabled=$('#next').disabled=results.length<2;
    pending.disabled=report?!results.some(row=>row.scene!==current.scene):!pool.some(row=>row!==current&&row.choice==='待评');
    $('#result').textContent=current.name+'，'+current.sceneName+'，'+current.choice+'，第 '+pos+' 个，共 '+results.length+' 个实例';
  }
  // Retain the just-rated item until navigation so a reviewer can finish the note.
  function filter(preferred=current,keep=false){
    const hasQuery=!!search.value;
    $('#clear-find').hidden=!hasQuery;$('.review-search kbd').hidden=hasQuery;
    pool=rows.filter(row=>{
      if(keep&&row===preferred)return true;
      const {id,scene,direction}=row;
      const item=byId.get(id);
      const group=sceneFilter.value;
      return (!family.value||family.value===item.design.family)&&(group==='latest'?rechecks.has(id):group==='revised'?revised(id):!group||group===scene)&&
        matches({...item,search:[item.search,row.sceneName,groupNames[scene],direction].join(' ')},search.value);
    });
    results=pool.filter(row=>included(row,status)||(keep&&row===preferred));
    workspace.hidden=!results.length;
    $('#empty').hidden=!!results.length;
    if(!results.length){
      $('#result').textContent='没有符合条件的实例';
      expand(false);
    }
    show(results.includes(preferred)?preferred:results[0]||null);
    update();
  }
  function clearAll(){
    for(const el of [family,sceneFilter]){el.value='';syncField(el)}
    status='全部';search.value='';filter();
  }
  function go(row){
    filter(row);
    window.scrollTo({top:0,behavior:'instant'});
  }
  function step(delta){
    if(results.length<2)return;
    go(results[(results.indexOf(current)+delta+results.length)%results.length]);
  }
  $('#prev').onclick=()=>step(-1);
  $('#next').onclick=()=>step(1);
  pending.onclick=()=>{
    if(report){
      const next=results.slice(results.indexOf(current)+1).find(r=>r.scene!==current.scene);
      go(next||results[0]);
      return;
    }
    const index=pool.indexOf(current);
    const row=pool.slice(index+1).concat(pool.slice(0,index)).find(r=>r.choice==='待评');
    if(!row)return;
    if(status!=='待评')status='全部';
    go(row);
  };
  for(const button of tabs)button.onclick=()=>{status=button.dataset.filter;filter()};
  $('#selects').onchange=()=>filter();
  search.oninput=()=>filter();
  $('#clear-find').onclick=()=>{search.value='';search.focus();filter()};
  $('#clear-all').onclick=()=>{clearAll();tabs[0].focus()};
  function choose(row,value){
    if(row.choice===value&&report)return;
    if(row===current)undoRestore=null;
    row.choice=row.choice===value?'待评':value;
    filter(current,true);feedback.dirty();
  }
  for(const button of $$('#choices [data-choice]'))button.onclick=()=>choose(current,button.dataset.choice);
  function editText(){
    current.note=note.value;
    if(report){
      current.direction=direction.value;
      undoRestore=null;
      update();
    }
    feedback.dirty(260);
  }
  note.oninput=editText;
  note.onblur=feedback.commit;
  if(report){
    direction.oninput=editText;
    direction.onblur=feedback.commit;
    restore.onclick=()=>{
      const source=undoRestore||originals.get(current.id);
      undoRestore=undoRestore?null:{...current};
      current.choice=source.choice;
      current.note=note.value=source.note;
      current.direction=direction.value=source.direction;
      filter(current,true);feedback.dirty();
    };
  }
  $('#jump-editor').onclick=()=>{
    $('#choices button').focus({preventScroll:true});
    editor.scrollIntoView({block:'center',behavior:softMotion.matches?'instant':'smooth'});
  };

  function directory(){
    $('#list-count').textContent=results.length+' 个实例';
    if(report)$('#list-count').textContent+=' · '+new Set(results.map(row=>row.scene)).size+' 组';
    $('#entries').innerHTML=results.map((row,index)=>{
      const colors=designs.get(row.id).colors.map(c=>'<i style="background:'+c+'"></i>').join('');
      const entry='<button data-id="'+row.id+'"'+(row===current?' aria-current="true"':'')+'><span>'+padNumber(index+1)+'</span>'+
        '<span class="review-swatches" aria-hidden="true">'+colors+'</span><b>'+esc(row.name)+'</b><span>'+esc(row.sceneName)+'</span>';
      if(!report)return entry+'<span data-status="'+row.choice+'">'+row.choice+'</span></button>';
      const choices=['保留','重做'].map(value=>'<option'+(row.choice===value?' selected':'')+'>'+value+'</option>').join('');
      return '<div class="report-entry">'+entry+'<span class="review-direction">'+esc(row.direction)+'</span></button>'+
        '<select data-edit="'+row.id+'" data-status="'+row.choice+'" aria-label="'+esc(row.name)+'的评审结论">'+choices+'</select></div>';
    }).join('');
    list.showModal();
    const active=$('[aria-current]',list);
    active.focus({preventScroll:true});active.scrollIntoView({block:'center'});
  }
  $('#directory').onclick=$('#position').onclick=directory;
  $('#close-list').onclick=()=>list.close();
  $('#entries').onchange=e=>{
    const select=e.target.closest('[data-edit]');
    if(!select)return;
    select.dataset.status=select.value;
    choose(rows.find(row=>row.id===select.dataset.edit),select.value);
  };
  $('#entries').onclick=e=>{
    const button=e.target.closest('[data-id]');
    if(!button)return;
    const row=rows.find(row=>row.id===button.dataset.id);
    if(!included(row,status))status='全部';
    list.close();go(row);
  };
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.defaultPrevented||$('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.target.closest('input,select,textarea,.menu-field,.sample,.study-stage,[contenteditable]'))return;
    if(e.key==='/'){e.preventDefault();search.focus();search.select()}
    if(e.key==='Escape'&&workspace.classList.contains('expanded'))expand(false);
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  });
  function fromHash(){
    const id=location.hash.slice(1).replace(/^demo\//,'');
    return rows.find(r=>r.id===id);
  }
  async function start(){
    await feedback.load();
    const group=new URLSearchParams(location.search).get('group');
    if(['latest','revised'].includes(group)){
      sceneFilter.value=group;syncField(sceneFilter);
    }
    filter(fromHash()||rows.find(r=>r.choice==='待评'));
    $('.review-tools').inert=false;
    window.addEventListener('hashchange',()=>{
      const row=fromHash();
      if(row){if(!results.includes(row))clearAll();go(row)}
    });
  }
  start();
})();
