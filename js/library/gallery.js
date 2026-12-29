// “main” places the card once in 全部. “also” adds a second way to find the same ID.
// Use motion for timing and movement, ux for a meaningful action, choice or gesture.
const patternTopics={
  motion:{
    '操作反馈':{
      main:'spring ripple magnetic confetti like indicator tilt icon-scene ink-switch bloom-toggle bell plane-send ripple-pad domino',
      also:'reaction-dock strike pin-shake cord snap-grid'
    },
    '入场与转场':{
      main:'stagger flip reveal shared slide layout-flip tile-wave palette-wipe vector-fold sheet-stack scrub-story compare-tween',
      also:'radial-menu notice-stack drag-fling'
    },
    '形变与轨迹':{
      main:'morph parallax bounce easing wave route-flight ink-trail shape-shift ring-proof iso-blocks spring-chain magnet-grid jelly-pad merge-drops coin elastic breath-orb follow',
      also:'curve-lab spring-lab orbit-view layers-3d vector-player sprite-loop'
    },
    '文字与数字':{
      main:'typing counter marquee word-cascade caption-track split-flap line-race odometer',
      also:'frame-cut'
    },
    '加载与进度':{
      main:'shimmer progress loader signal-path liquid-meter '+Object.keys(loaderUsage).join(' '),
      also:'hold pull-refresh download-ring'
    }
  },
  layout:{
    '网格与卡片':{main:'bento masonry cards responsive'},
    '分栏与面板':{main:'split master holygrail'},
    '阅读与媒体':{main:'reading immersive newspaper carousel'},
    '导航与展开':{main:'sidebar accordion bottom'},
    '数据与进度':{main:'dashboard kanban timeline table'}
  },
  ux:{
    '选择与开关':{
      main:'filter toggle rating color detent notches plans hue-orbit cord rocker reaction-dock palette-lab',
      also:'spring ink-switch bloom-toggle indicator odometer counter bell'
    },
    '输入与编辑':{
      main:'searchbox validation bulk inline strength chips pin-shake path-editor curve-lab frame-cut sprite-loop spring-lab',
      also:'compare-tween'
    },
    '流程与导航':{
      main:'command wizard disclosure tour drawer context leaf-tabs radial-menu vector-player connector',
      also:'flip reveal shared slide typing scrub-story'
    },
    '手势与拖拽':{
      main:'drag hold swipe compareSlider swipe-confirm pull-refresh scrub snap-grid snap-board orbit-view layers-3d drag-fling',
      also:'magnetic parallax tilt liquid-meter ink-trail magnet-grid jelly-pad merge-drops ripple-pad elastic follow'
    },
    '状态反馈':{
      main:'undo confirm empty loadmore strike copy-morph download-ring notice-stack function-trace',
      also:'ripple like shimmer confetti progress loader plane-send coin domino breath-orb'
    }
  }
};
const patternIndex=new Map();
for(const [category,topics] of Object.entries(patternTopics)){
  for(const [name,groups] of Object.entries(topics)){
    for(const [role,ids] of Object.entries(groups)){
      for(const id of ids.split(' ')){
        const entry=patternIndex.get(id)??{topics:{}};
        if(role!=='main'&&role!=='also')throw Error('Invalid gallery role '+role);
        if(entry.topics[category]||(role==='main'?entry.category:entry.secondary))throw Error('Duplicate gallery entry '+id);
        entry.topics[category]=name;
        if(role==='main')entry.category=category;
        else entry.secondary=category;
        patternIndex.set(id,entry);
      }
    }
  }
}
for(const [id,entry] of patternIndex){
  const item=byId.get(id);
  if(!item||!entry.category||!entry.topics[item.exampleType])throw Error('Invalid gallery entry '+id);
  Object.assign(item,entry);
}
const inCategory=(item,key)=>key==='all'||key===item.category||key===item.secondary;
const galleryCategory=(item,scope=cat)=>scope===item.secondary?scope:item.category;
const categoryLabel=item=>catName(item.category)+(item.secondary?' · '+catName(item.secondary):'');
const libraryFilter={scope:'',family:'',scene:'',topic:''};
function libraryMatch(item,filter){
  if(filter.topic&&item.topics?.[cat]!==filter.topic)return false;
  if(filter.scope==='classic'&&!item.design?.original)return false;
  if(filter.scope==='saved'&&!saved.includes(item.id))return false;
  if(filter.family&&item.design?.family!==filter.family)return false;
  if(filter.scene&&item.design?.scene!==filter.scene)return false;
  return true;
}
const libraryNames={
  scope:{'':'全部示例',classic:'经典风格'},
  family:{'':'全部风格类别',...styleFamilies},
  scene:{'':'全部默认场景',...Object.fromEntries(Object.entries(scenes).map(([k,[name]])=>[k,name]))}
};
function filtersMarkup(values,pickerMode=false){
  const scope=pickerMode?{...libraryNames.scope,'':'全部风格',saved:'我的收藏'}:libraryNames.scope;
  return [['scope','浏览范围',scope],['family','风格类别',libraryNames.family],['scene','默认场景',libraryNames.scene]].map(([field,title,names])=>{
    const options=Object.entries(names).map(([key,label])=>[key,label,filterIcon(field,key)]);
    return `<label>${title}${selectField(title,`data-filter="${field}"`,options,values[field])}</label>`;
  }).join('');
}
function resetLibraryFilters(filters=libraryFilter){
  Object.keys(filters).forEach(k=>filters[k]='');
}
function clearLibrary(){
  resetLibraryFilters();
  $('#refine').hidden=true;$('[data-refine]').setAttribute('aria-expanded','false');
}
function renderLibraryFilters(size){
  const box=$('#refine'),summary=$('#refine-summary'),count=$('.refine-count');
  const active=Object.keys(libraryFilter).filter(k=>libraryFilter[k]);
  const topics=patternTopics[cat],mode=topics?cat:'visual';
  if(box.dataset.category!==mode){
    box.dataset.category=mode;
    box.innerHTML=topics?
      `<div class="topic-options" role="group" aria-label="${shortCategory[cat]}类型">${['',...Object.keys(topics)].map(name=>
        `<button data-topic="${name}">${name||'全部'+shortCategory[cat]}</button>`).join('')}</div>`:
      filtersMarkup(libraryFilter)+'<button data-remove-filter="all">'+ic('RotateCcw')+'清空筛选</button>';
  }
  $$('[data-topic]',box).forEach(button=>button.setAttribute('aria-pressed',button.dataset.topic===libraryFilter.topic));
  $$('select[data-filter]',box).forEach(el=>{
    el.value=libraryFilter[el.dataset.filter];syncField(el);
  });
  count.hidden=active.length===0;count.textContent=active.length;
  summary.hidden=active.length===0;
  summary.innerHTML=active.map(k=>{
    const name=k==='topic'?libraryFilter.topic:libraryNames[k][libraryFilter[k]];
    return `<button data-remove-filter="${k}" aria-label="移除筛选条件${name}">${name}${ic('X')}</button>`;
  }).join('')+(q.trim()?'':'<span>找到 '+size+' 个示例</span>');
}
function applyLibraryFilter(selector){
  const field=selector.dataset.filter;
  libraryFilter[field]=selector.value;
  renderGrid();
}
$('#refine').addEventListener('change',e=>applyLibraryFilter(e.target));
function featuredDemo(item,cls='action violet'){
  if(!item.design)return '';
  const scene=libraryFilter.scene||labState.scene;
  return `<button class="${cls}" data-experience="${item.id}"${libraryFilter.scene?' data-target-scene="'+scene+'"':''} aria-label="在组合实验室用${scenes[scene][0]}对比${item.zh}">实验室${ic('ArrowUpRight')}</button>`;
}
function studioPicker(item,themePicker,replace){
  const selected=themePicker&&item.id===labState.theme;
  const kind=themePicker?styleFamilies[item.design.family]:categoryLabel(item);
  return `<div class="choice-button${selected?' is-current':''}">${sample(item)}
    <button data-${themePicker?'use-theme':'choose'}="${item.id}"><b>${item.zh}</b><small>${item.en} · ${kind}</small></button>
    ${ic(selected?'Check':themePicker?'ChevronRight':replace?'ArrowRightLeft':'Plus')}</div>`;
}
const pickerFilters={...libraryFilter};
function pickerOptions(){
  resetLibraryFilters(pickerFilters);
  return '<div class="picker-selects">'+filtersMarkup(pickerFilters,true)+'</div>';
}
$('#picker').addEventListener('change',e=>{
  if(e.target.dataset.filter){
    pickerFilters[e.target.dataset.filter]=e.target.value;
    updatePicker($('#picker input').value);
  }
});
document.addEventListener('click',event=>{
  const el=event.target.closest('button');if(!el)return;
  const a=el.dataset;
  if('refine' in a){
    const box=$('#refine');box.hidden=!box.hidden;el.setAttribute('aria-expanded',String(!box.hidden));
    if(!box.hidden)box.scrollIntoView({block:'nearest'});
  }
  if('topic' in a&&libraryFilter.topic!==a.topic){
    libraryFilter.topic=a.topic;
    renderGrid();
  }
  if(a.removeFilter){
    if(a.removeFilter==='all')resetLibraryFilters();
    else libraryFilter[a.removeFilter]='';
    renderGrid();
    if(!el.isConnected)$('[data-refine]').focus({preventScroll:true});
  }
  if(a.start==='guide'){
    const first=visible.find(v=>v.design)||visible[0];
    if(first)openDetail(first.id,el);
    else notify('请先清除筛选或更改搜索词');
  }
  if(a.start==='lab')gotoPage('lab');
  if(a.start==='random'){
    const options=visible.filter(v=>v.design);
    if(options.length)openExperience(options[Math.floor(Math.random()*options.length)].id,el);
    else if(visible.length)openDetail(visible[Math.floor(Math.random()*visible.length)].id,el);
    else notify('请先清除筛选或更改搜索词');
  }
  if(a.experience)openExperience(a.experience,el);
});
