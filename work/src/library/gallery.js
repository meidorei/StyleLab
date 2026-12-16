const libraryFilter={source:'',family:'',scene:''};
function libraryMatch(item,filter){
  if(filter.source==='local'&&!item.design?.original)return false;
  if(filter.source==='saved'&&!saved.includes(item.id))return false;
  if(filter.source&&!['local','saved'].includes(filter.source)&&!item.sources.some(ref=>ref.key===filter.source))return false;
  if(filter.family&&item.design?.family!==filter.family)return false;
  if(filter.scene&&item.design?.scene!==filter.scene)return false;
  return true;
}
const libraryNames={
  source:{'':'全部来源',local:'StyleLab 原有风格',...Object.fromEntries([...origins].map(([id,o])=>[id,o.label]))},
  family:{'':'全部风格类别',...styleFamilies},
  scene:{'':'全部默认场景',...Object.fromEntries(Object.entries(scenes).map(([k,[name]])=>[k,name]))}
};
function filtersMarkup(values,pickerMode=false){
  const source=pickerMode?{...libraryNames.source,saved:'我的收藏'}:libraryNames.source;
  return [['source','参考来源',source],['family','风格类别',libraryNames.family],['scene','默认场景',libraryNames.scene]].map(([field,title,names])=>{
    const options=Object.entries(names).map(([key,label])=>[key,label,filterIcon(field,key)]);
    return `<label>${title}${selectField(title,`data-filter="${field}"`,options,values[field])}</label>`;
  }).join('');
}
function clearLibrary(){
  Object.keys(libraryFilter).forEach(k=>libraryFilter[k]='');
  $('#refine').hidden=true;$('[data-refine]').setAttribute('aria-expanded','false');
}
function renderLibraryFilters(size){
  const box=$('#refine'),summary=$('#refine-summary'),count=$('.refine-count');
  const active=Object.keys(libraryFilter).filter(k=>libraryFilter[k]);
  if(!box.childElementCount)box.innerHTML=filtersMarkup(libraryFilter)+
    '<button data-remove-filter="all">'+ic('RotateCcw')+'清空筛选</button>';
  $$('select[data-filter]',box).forEach(el=>{
    el.value=libraryFilter[el.dataset.filter];syncField(el);
  });
  count.hidden=active.length===0;count.textContent=active.length;
  summary.hidden=active.length===0;
  summary.innerHTML=active.map(k=>`<button data-remove-filter="${k}">${libraryNames[k][libraryFilter[k]]}${ic('X')}</button>`).join('')+
    '<span>找到 '+size+' 个示例</span>';
  const origin=origins.get(libraryFilter.source);
  if(origin&&active.length===1&&!q&&(cat==='all'||cat==='visual')&&page==='explore'&&origin.entries.length>size&&new Set(origin.entries).size===size){
    $('span',summary).textContent=origin.entries.length+' 个参考名称，合并为 '+size+' 个示例';
  }
  if(origin)summary.innerHTML+='<a href="https://github.com/'+origin.repo+'" target="_blank" rel="noreferrer">参考仓库 '+ic('ArrowUpRight')+'</a>';
}
function applyLibraryFilter(selector){
  const field=selector.dataset.filter;
  libraryFilter[field]=selector.value;
  if((libraryFilter.family||libraryFilter.scene||libraryFilter.source==='local')&&cat!=='all')cat='visual';
  renderGrid();
}
$('#refine').addEventListener('change',e=>applyLibraryFilter(e.target));
function featuredDemo(item,cls='action violet'){
  if(!item.design)return '';
  const name=scenes[item.design.scene][0];
  return `<button class="${cls}" data-experience="${item.id}" aria-label="在组合实验室打开${item.zh}的${name}">${name}${ic('ArrowUpRight')}</button>`;
}
function studioPicker(item,themePicker,replace){
  const selected=themePicker&&item.id===labState.theme;
  const kind=themePicker?scenes[item.design.scene][0]:catName(item.category);
  return `<div class="choice-button${selected?' is-current':''}">${sample(item)}
    <button data-${themePicker?'use-theme':'choose'}="${item.id}"><b>${item.zh}</b><small>${item.en} · ${kind}</small></button>
    ${ic(selected?'Check':themePicker?'ChevronRight':replace?'ArrowRightLeft':'Plus')}</div>`;
}
const pickerFilters={source:'',family:'',scene:''};
function pickerOptions(){
  Object.keys(pickerFilters).forEach(k=>pickerFilters[k]='');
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
  if(a.removeFilter){
    if(a.removeFilter==='all')Object.keys(libraryFilter).forEach(k=>libraryFilter[k]='');
    else libraryFilter[a.removeFilter]='';
    renderGrid();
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
