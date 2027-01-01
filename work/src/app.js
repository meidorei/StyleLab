// Gallery, search, favourites and comparison
const $gallery=$('#gallery'), detail=$('#detail'), picker=$('#picker'), query=$('#query');
// Hover only previews a surface. Keep the selected values and the click target fixed.
function followCoverPointer(gallery){
 const mouse=matchMedia('(hover:hover) and (pointer:fine)');
 const surfaces='.flow-field,.v-floor,.mc-expand[data-act=zoom],.mc-full-photo,.mc-wallet,.mc-wave';
 let surface,beat;
 function leave(){
  if(!surface)return;
  surface.style.removeProperty('--aim-x');
  surface.style.removeProperty('--aim-y');
  beat?.classList.remove('near-beat');
  surface=beat=null;
 }
 gallery.addEventListener('pointermove',e=>{
  if(e.buttons||e.pointerType==='touch'||!mouse.matches||softMotion.matches)return;
  const target=e.target.closest(surfaces);
  if(surface!==target)leave();
  if(!target)return;
  surface=target;
  const [x,y]=posOf(e,target);
  if(target.matches('.mc-wave')){
   const bars=target.querySelectorAll('i');
   const next=bars[Math.round(x*(bars.length-1))];
   if(next===beat)return;
   beat?.classList.remove('near-beat');
   beat=next;
   beat?.classList.add('near-beat');
  }else{
   target.style.setProperty('--aim-x',Math.round(x*100)+'%');
   target.style.setProperty('--aim-y',Math.round(y*100)+'%');
  }
 });
 gallery.addEventListener('pointerout',e=>{
  if(surface&&!surface.contains(e.relatedTarget))leave();
 });
 gallery.addEventListener('pointerdown',leave);
}
followCoverPointer($gallery);
// Keep the state of interacted cards when the browser skips offscreen content.
function keepExampleActive(event){
 const cover=event.target.closest('.cover');
 if(cover)cover.classList.add('engaged');
}
for(const type of ['pointerdown','click','input','keydown','focusin'])$gallery.addEventListener(type,keepExampleActive,true);
// A tap on the artwork can repeat a control, but never opens the detail dialog.
// Forms, gestures and actions such as copy or delete require their own controls.
const wholeExampleActions={
  glass:'next',minimal:'detail',brutal:'next',clay:'forecast',swiss:'next',mesh:'next',
  pixel:'next',ink:'next',bauhaus:'next',flat:'next',vapor:'next',mono:'next',aurora:'next',holo:'next',
  cyber:'scan',blueprint:'next',memphis:'next',nordic:'next',aero:'next',paper:'next',y2k:'next'
};
const galleryActions={
  neo:'next',dark:'pick',skeuo:'range',material:'add',terminal:'run',organic:'brew',pop:'next',
  retro:'restore',hand:'next',isometric:'more',riso:'plus',maximal:'pick',luxury:'cap',fluent:'pick',
  bento:'pick',split:'range',masonry:'next',sidebar:'fold',master:'pick',dashboard:'pick',kanban:'move-0',
  timeline:'pick',carousel:'next',cards:'dense',table:'sort-0',holygrail:'left',reading:'next',responsive:'range',
  accordion:'pick',immersive:'hide',newspaper:'next',bottom:'pick',
  disclosure:'next',color:'other',compareSlider:'range','ink-switch':'toggle',
  detent:'range',odometer:'plus','leaf-tabs':'pick',notches:'range',plans:'pick',
  'download-ring':'go',bell:'toggle','magnet-grid':'magnet','jelly-pad':'push','hue-orbit':'push',
  'merge-drops':'range',cord:'pull',coin:'flip','ripple-pad':'push','bloom-toggle':'toggle',
  'pull-refresh':'push',elastic:'push',domino:'0',rocker:'toggle',scrub:'range','snap-grid':'push',
  'radial-menu':'open','breath-orb':'breath'
};
// Limit looping previews, leaving one-shot effects and the detail player alone.
const previewDuration=8000;
const playingCovers=new Map();
const coverVisibility=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
 for(const entry of entries)if(!entry.isIntersecting)playingCovers.get(entry.target)?.();
});
function pauseCovers(){
 for(const pause of playingCovers.values())pause();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseCovers()});
window.addEventListener('pagehide',pauseCovers);
function limitCoverPlayback(api,item){
 const {id}=item,{s,view}=api;
 let control;
 if(id==='marquee'||id==='wave'||loaderUsage[id])control=()=>s.n&&api.find('[data-act=play]');
 else if(id==='aurora')control=()=>s.n&&api.find('[data-act=next]');
 else if(id==='neo')control=()=>s.running&&api.find('[data-act=play]');
 else if(id==='breath-orb')control=()=>s.running&&api.find('[data-act=breath]');
 else if(item.design?.scene==='sound'&&!item.design.original)control=()=>s.active&&api.find('[data-act=preview]');
 else return;
 let timer,registered=false;
 function stopWatching(){
  clearTimeout(timer);
  playingCovers.delete(view);
  coverVisibility?.unobserve(view);
 }
 function pause(){
  stopWatching();
  // Use the example's own pause action to keep its progress and controls in sync.
  const button=control();
  if(button)demos.get(id).action(api,button.dataset.act,button);
 }
 view.addEventListener('click',()=>{
  if(!control()){stopWatching();return}
  if(!registered){
   api.onCleanup(()=>{stopWatching();registered=false});
   registered=true;
  }
  clearTimeout(timer);
  timer=setTimeout(pause,previewDuration);
  playingCovers.set(view,pause);
  coverVisibility?.observe(view);
 });
}
// Let the drawing take over the toolbar action. Keep the native button in
// front of the artwork and behind the draggable handles and range controls.
function placeCoverAction(api){
 const drawing=api.find(':scope > .tx-drawing');
 if(!drawing)return;
 const control=api.find('.tx-bar > :is([data-act=play],[data-act=run],[data-act=flip])');
 if(!control)return;
 if(!control.hasAttribute('aria-label'))control.setAttribute('aria-label',control.textContent);
 control.className='cover-action';
 control.replaceChildren();
 drawing.after(control);
}
// The editor handles the drag itself. Only a tap on the artwork should step
// the preview. Keep the editor's arrow keys and its own button actions.
function connectCoverTap(api,id){
 const plane=api.find('.tx-plane');
 const orbit=id==='orbit-view';
 plane.setAttribute('aria-description',orbit?'轻点左右两侧或按回车键转动 60 度':'点按画面两侧可前后切换，按回车键逐步浏览');
 if(orbit){
  plane.insertAdjacentHTML('beforeend',sv('640 400','<path d="M115 298Q144 361 320 364Q496 361 525 298M111 321L115 298L137 308M503 308L525 298L529 321" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>','orbit-track'));
  // Stop a turn before a drag, keyboard nudge or double-click resets the view.
  const stop=()=>txCancel(api);
  plane.addEventListener('pointerdown',stop);
  plane.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))stop()});
  plane.addEventListener('dblclick',stop);
  api.find('[data-act=home]').addEventListener('click',stop);
 }
 const tap=dragStudy({target:'.tx-plane',press(a,e){
  if(!e.detail&&!orbit)return;
  const [x]=e.detail?posOf(e,plane):[.5];
  if(orbit){
   const start=a.s.yaw,delta=x<.5?-60:60;
   txAnimate(a,460,t=>{a.s.yaw=start+delta*kEase(t);txCamera(a)});
  }else{
   const last=id==='drag-fling'?3:200;
   const dir=x<.25?-1:x>.75?1:a.s.n===last?-1:1;
   if(id==='drag-fling')txFling(a,a.s.n+dir);
   else txNextShot(a,dir);
  }
 }});
 for(const [name,fn] of Object.entries(tap.on))plane.addEventListener(name,e=>fn(api,e));
 plane.addEventListener('click',e=>tap.action(api,'pad',plane,e));
}
function prepareMotionCover(api,id){
 // A still can sample the middle of an effect without autoplaying it.
 if(!['stagger','reveal','easing'].includes(id))return;
 if(id==='reveal')api.find('.mask-unit').innerHTML=photo(1,'full');
 api.root.classList.add('motion-still');
}
function connectExample(view){
 const api=connect(view),item=byId.get(view.dataset.scene);
 const motion=item.exampleType==='motion';
 if(view.closest('.motion-card')){
  prepareMotionCover(api,item.id);
  if(api.root.classList.contains('motion-still'))view.addEventListener('click',()=>api.root.classList.remove('motion-still'),true);
 }
 if($gallery.contains(view)){
  // A freshly rendered card must not reset edits made in its application.
  if(item.design)changedCover(api.s);
  if(item.exampleType==='ux')placeCoverAction(api);
  if(['orbit-view','scrub-story','drag-fling'].includes(item.id))connectCoverTap(api,item.id);
 }
 const action=wholeExampleActions[item.id]||($gallery.contains(view)&&
   (item.design&&!item.design.original?'next':galleryActions[item.id]));
 if(!motion&&!action)return;
 view.style.cursor='pointer';
 view.addEventListener('click',e=>{
  if(e.defaultPrevented||!e.target.isConnected||e.target.closest('button,input,textarea,select,label,a,[data-act],[data-static-reply],[tabindex],.price-probe'))return;
  if(motion){playMotion(api);return}
  if(action==='range'){
   const input=api.find('input[type=range]');
   const min=Number(input.min),span=Number(input.max)-min;
   const fraction=Number(input.value)>min+span/2 ? .25 : .75;
   input.value=min+span*fraction;
   input.dispatchEvent(new Event('input',{bubbles:true}));
   return;
  }
  if(action==='pick'){
   const count=api.all('[data-act^="pick-"]').length;
   const current=item.id==='maximal'?api.s.layer||0:api.s.n;
   api.find('[data-act="pick-'+((current+1)%count)+'"]')?.click();
   return;
  }
  const control=api.find('[data-act="'+action+'"]');
  if(control?.disabled&&action==='more')api.find('[data-act=less]').click();
  else if(control?.disabled&&action==='plus')api.find('[data-act=minus]').click();
  else control?.click();
 });
 if(view.closest('.cover'))limitCoverPlayback(api,item);
}
// Keep the full scroll range while the browser skips cards outside the viewport.
// Measure once per layout. In list view, borders and padding stay outside the reserved space.
function measureCards(){
 if(!$gallery.childElementCount||!CSS.supports('contain-intrinsic-block-size','1px'))return;
 $gallery.classList.remove('measured');
 const cards=$$('.demo-card',$gallery);
 const heights=cards.map(card=>{
  const height=card.getBoundingClientRect().height;
  if(display!=='list')return height;
  const style=getComputedStyle(card);
  return height-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-parseFloat(style.borderBottomWidth);
 });
 cards.forEach((card,i)=>card.style.containIntrinsicBlockSize=heights[i]+'px');
 $gallery.classList.add('measured');
}
// Reflowing hundreds of rows can move a focused control several screens away.
// Only follow it if it was still in view before the column change.
let galleryFocusVisible=false;
const galleryFocusObserver=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.target===document.activeElement)galleryFocusVisible=entry.isIntersecting;
});
$gallery.addEventListener('focusin',e=>{
 if(!e.target.closest('.demo-card'))return;
 galleryFocusVisible=true;
 galleryFocusObserver?.observe(e.target);
});
$gallery.addEventListener('focusout',()=>{
 galleryFocusObserver?.disconnect();
 galleryFocusVisible=false;
});
let galleryViewport=innerWidth;
window.addEventListener('resize',()=>{
 if(galleryViewport===innerWidth)return;
 galleryViewport=innerWidth;
 const control=galleryFocusVisible&&$gallery.contains(document.activeElement)?document.activeElement:null;
 measureCards();
 if(control){
  const bounds=control.getBoundingClientRect();
  const top=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)+parseFloat(getComputedStyle(control).scrollMarginTop);
  if(bounds.top<top||bounds.bottom>innerHeight)control.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 }
});
const readList=key=>{
  const v=storage.get(key,[]);return Array.isArray(v)?[...new Set(v.map(exampleId).filter(id=>byId.has(id)))]:[]
};
let saved=readList('saved'),pins=readList('compare').slice(0,3);
let page='explore',cat='all',display=storage.get('view','grid')==='list'?'list':'grid',sort='category',q='',visible=[],randomOrder=[],dialogItems=[],dialogScope='all',activeId='',focusOrigin;
const sortLabels={category:'按类别',featured:'精选排序',alpha:'名称 A–Z',random:'随机排列'};
const groupOrder=Object.keys(categories).filter(key=>key!=='all');
const shortCategory={all:'全部',visual:'风格',motion:'动效',layout:'布局',ux:'交互'};
const highlights='glass minimal brutal spotify japan-edit bento-ui spring bento command ink-switch apple riso candy neo swiss mesh alipay stripe figma red clay editorial dark ripple split wizard word-cascade orbit-view pixel ink skeuo reveal masonry drag vector-fold sprite-loop ring-proof path-editor tile-wave snap-board caption-track curve-lab'.split(' ');
// Spread each scene across the remaining visual slots. Keep the opening
// selection, classic illustrations and non-visual examples in place.
function featuredOrder(){
 const rest=samples.filter(item=>!highlights.includes(item.id));
 const movable=item=>item.design&&!item.design.original;
 const groups=new Map();
 for(const item of rest.filter(movable)){
  const {scene}=item.design;
  if(!groups.has(scene))groups.set(scene,[]);
  groups.get(scene).push(item);
 }
 const order=[...groups.values()].flatMap(group=>
  group.map((item,i)=>({item,position:(i+.5)/group.length})));
 order.sort((a,b)=>a.position-b.position);
 let next=0;
 return [...highlights.map(id=>byId.get(id)),...rest.map(item=>movable(item)?order[next++].item:item)];
}
const featured=featuredOrder();
// The default picker and the laboratory arrows follow the gallery's spaced order.
const pickerOrder=arrangeCovers(featured);
const labStyles=pickerOrder.filter(item=>item.design);
const applyIcons=base=>$$('[data-icon]',base).forEach(el=>{el.innerHTML=ic(el.dataset.icon)});
applyIcons(document);
let noticeTimer;
const notice=$('#notice');
function hideNotice(){
 clearTimeout(noticeTimer);
 if(notice.hidePopover&&notice.matches(':popover-open'))notice.hidePopover();
 notice.hidden=true;
 if(notice.parentNode!==document.body)document.body.append(notice)
}
function notify(text,route=''){
  hideNotice();const tip=notice;
  if(skillReader.open)skillReader.append(tip);
  else if(detail.open)detail.append(tip);
  clearTimeout(noticeTimer);
  tip.innerHTML=ic('Check')+'<span>'+esc(text)+'</span>'+(route?'<button data-go="'+route+'">查看</button>':'');
  tip.hidden=false;if(tip.showPopover){tip.popover='manual';tip.showPopover()}
  noticeTimer=setTimeout(hideNotice,2600);
}
function setTheme(theme){
  document.documentElement.dataset.theme=theme;
  const dark=theme==='dark',t=$('#theme');
  t.innerHTML=ic(dark?'Sun':'Moon');t.title=dark?'切换浅色模式':'切换深色模式';t.setAttribute('aria-label',t.title);
  $('meta[name=theme-color]').content=dark?'#141419':'#ffffff';
}
// The OS preference is the default. An explicit exception lasts only for the current page.
function updateMotionPreference(){
  for(const bar of $$('.motion-preference')){
    bar.hidden=!systemMotion.matches;
    if(bar.hidden)continue;
    let text=$('span',bar),button=$('button',bar);
    if(!text){bar.innerHTML='<span></span><button type="button" data-do="toggle-motion"></button>';text=$('span',bar);button=$('button',bar)}
    text.textContent=softMotion.matches?'已跟随系统减少动态效果':'本页已开启完整动效';
    button.textContent=softMotion.matches?'开启完整动效':'恢复系统设置';
  }
}
systemMotion.addEventListener('change',()=>{delete document.documentElement.dataset.motion;updateMotionPreference()});
updateMotionPreference();
function updateNav(){
  $$('nav a').forEach(a=>{if(page===a.dataset.route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  for(const [k,v] of [['saved',saved],['compare',pins]]){
    const node=$('#'+k+'-count');node.textContent=v.length;node.hidden=!v.length;
  }
}
function renderHeader(){
  updateNav();
  const comparing=page==='compare',saving=page==='saved',labPage=page==='lab';
  $('.intro').hidden=labPage;$('.start-tools').hidden=page!=='explore';$('#lab').hidden=!labPage;
  $('#headline').innerHTML=(saving?'我的收藏':comparing?'风格对比':'界面设计图鉴')+titleStar;
  $('#summary').textContent=saving?(saved.length?'已收藏 '+saved.length+' 个示例，保存在此浏览器中。':'点击示例旁的爱心，把喜欢的设计留在这里。'):'点击或拖动控件，体验 '+featured.length+' 个设计示例。';
  $('#explorer').hidden=comparing||labPage;$('#comparison').hidden=!comparing;
  $('.intro').classList.toggle('compact',saving||comparing);
  $('.intro').classList.toggle('comparing',comparing);
  updateSearchHint();
  document.title='StyleLab · '+(page==='lab'?'组合实验室':$('#headline').textContent);
}
function updateSearchHint(){
 query.placeholder=page==='saved'?'搜索收藏…':innerWidth<1040?'搜索示例…':'搜索风格、动效、布局…';
}
function iconAction(icon,text,attr,pressed,extra=''){
 return `<button type="button" class="icon-button ${extra}" ${attr} title="${text}" aria-label="${text}" ${pressed==null?'':'aria-pressed="'+pressed+'"'}>${ic(icon)}</button>`
}
function fav(id,large=false){
 const on=saved.includes(id),txt=on?'取消收藏':'收藏';
 return large?`<button class="action" data-collect="${id}" aria-pressed="${on}">${ic('Heart')}<span>${on?'已收藏':'收藏'}</span></button>`:iconAction('Heart',txt+byId.get(id).zh,'data-collect="'+id+'"',on);
}
function pin(id,large=false){
 const on=pins.includes(id),txt=on?'移出对比':'加入对比';
 return large?`<button class="action" data-pin="${id}" aria-pressed="${on}">${ic('Columns2')}<span>${txt}</span></button>`:iconAction('Columns2',byId.get(id).zh+' · '+txt,'data-pin="'+id+'"',on);
}
function updateButtons(id){
  for(const [sel,fun] of [['collect',fav],['pin',pin]]){
    $$('[data-'+sel+'="'+id+'"]').forEach(b=>{
      if(sel==='pin'&&b.closest('.choice-edit'))return; // The remove button always shows an X.
      const focused=b===document.activeElement;
      const e=document.createElement('template');e.innerHTML=fun(id,b.classList.contains('action'));
      const next=e.content.firstElementChild;b.replaceWith(next);
      if(focused)next.focus({preventScroll:true});
    });
  }
  updateNav();
}
function toggleSave(id){
  const on=!saved.includes(id);saved=on?[id,...saved]:saved.filter(i=>i!==id);
  const local=storage.set('saved',saved);
  updateButtons(id);
  if(page==='saved'){renderHeader();renderGrid()}
  notify((on?'已加入收藏':'已取消收藏')+(local?'':'，仅本次有效'),on&&page!=='saved'?'saved':'');
}
function togglePin(id){
  if(!pins.includes(id)&&pins.length>=3){openPicker(null,id);return}
  const on=!pins.includes(id);pins=on?[...pins,id]:pins.filter(v=>v!==id);
  storage.set('compare',pins);updateButtons(id);
  if(page==='compare')renderCompare();
  notify(on?'已加入对比 · '+pins.length+'/3':'已移出对比',on&&page!=='compare'?'compare':'');
}
function previewSizeLabel(id,expanded){
 return byId.get(id).zh+' · '+(expanded?'缩小预览':'放大预览');
}
// Apply card styles before the dialog opens so hidden play buttons never flash over the artwork.
function cardPreview(item,frame){
 return `<div class="${frame}${item.exampleType==='motion'?' motion-card':''}">${sample(item,true)}</div>`;
}
function galleryCard(item){
  const {id,zh,en,desc,tags}=item,category=galleryCategory(item);
  const guide=styleNotes.get(id);
  const lead=guide?.lead??desc.replace(/。.*$/,'。');
  const enlarge=iconAction('Maximize2',previewSizeLabel(id,false),'data-preview-size="'+id+'" aria-expanded="false"',null,'preview-size');
  const label=`<span class="card-kind" data-card-type="${category}" title="${categoryLabel(item)}">${ic(categories[category][1])}${shortCategory[category]}</span>`;
  return `<article class="demo-card" data-card="${id}" aria-label="${categoryLabel(item)} · ${zh}">
    ${cardPreview(item,'cover')}
    <div class="card-info"><div class="card-text">
      <div class="card-title"><div class="card-name"><h2><button id="card-title-${id}" data-open="${id}" aria-label="查看${zh}${guide?'风格指南':'示例'}">${zh}</button></h2>${label}</div><label class="card-en" for="card-title-${id}" lang="en">${en}</label></div>
      <div class="list-desc">${desc}<p>${tags.join(' / ')}</p></div></div>
      <div class="card-buttons"><button class="study-open" data-open="${id}" aria-label="查看${zh}用法">${ic('BookOpen')}用法</button>${enlarge}${pin(id)}${fav(id)}</div>
    </div>
    <div class="card-application">${featuredDemo(item,'visit-button')}<span>${lead}</span></div>
  </article>`;
}
// Keep the grouped view in the same order as its detail navigation.
function galleryMarkup(items){
  if(sort!=='category')return items.map(galleryCard).join('');
  const groups=groupOrder.map(key=>({key,items:items.filter(item=>galleryCategory(item)===key)})).filter(group=>group.items.length);
  return groups.map(({key,items},index)=>{
    const links=groups.map(({key:other,items:results},i)=>{
      if(i===index)return '';
      return `<button type="button" data-group-jump="${other}" aria-label="跳至${catName(other)}，${results.length} 个示例">
        ${shortCategory[other]}<span>${results.length}</span>${ic(i>index?'ArrowDown':'ArrowUp')}
      </button>`;
    }).join('');
    return `<section class="gallery-group" data-group="${key}" aria-labelledby="group-${key}">
      <div class="group-bar">
        <h2 id="group-${key}" tabindex="-1">${ic(categories[key][1])}${catName(key)}<span>${items.length}</span></h2>
        <div class="group-rule"></div>
        ${links?`<div class="group-jumps" role="group" aria-label="跳至其他类别">${links}</div>`:''}
        <button type="button" class="group-top" data-do="top" aria-label="回到顶部" title="回到顶部">${ic('ArrowUp')}</button>
      </div>
      <div class="group-cards">${items.map(galleryCard).join('')}</div>
    </section>`;
  }).join('');
}
const categoryTokens=new Map(['motion','ux'].flatMap(key=>[[catName(key),key],[shortCategory[key],key]]));
function matches(item,value){
 if(!value.trim())return true;
 const kinds=key=>[catName(key),shortCategory[key],key].join(' ');
 const haystack=item.search+' '+kinds(item.category)+(item.secondary?' '+kinds(item.secondary):'')+(item.design?' '+styleNotes.get(item.id).keywords:'');
 const normalized=haystack.toLowerCase().replace(/[-\s]/g,'');
 return value.trim().toLowerCase().split(/\s+/).every(token=>{
  if(categoryTokens.has(token))return inCategory(item,categoryTokens.get(token));
  const ids=fromRepository(token);
  return ids?ids.has(item.id):normalized.includes(token.replace(/[-\s]/g,''));
 });
}
// Keep the curated order where possible. A second pass from the end spreads
// the last run of similar covers when there are no more candidates ahead.
function spaceCovers(items,key,gap){
 function pass(queue){
  const result=[],recent=[];
  while(queue.length){
   const index=queue.findIndex(item=>!recent.includes(key(item)));
   const [item]=queue.splice(Math.max(index,0),1);
   result.push(item);
   recent.push(key(item));
   if(recent.length>gap)recent.shift();
  }
  return result;
 }
 return pass(pass(items).reverse()).reverse();
}
function arrangeCovers(list,scope='all'){
 const styles=spaceCovers(list.filter(item=>item.design),
   item=>item.design.original?item.id:item.design.scene,4);
 const motion=spaceCovers(list.filter(item=>galleryCategory(item,scope)==='motion'),
   item=>loaderUsage[item.id]?'loader':item.id,1);
 // Preserve the slots of the other categories in the mixed featured view.
 let v=0,m=0;
 return list.map(item=>item.design?styles[v++]:galleryCategory(item,scope)==='motion'?motion[m++]:item);
}
function filtered(){
 let pool=page==='saved'?saved.map(id=>byId.get(id)):featured;
 let list=pool.filter(x=>inCategory(x,cat)&&matches(x,q)&&libraryMatch(x,libraryFilter));
 if(sort==='alpha')list.sort((a,b)=>a.en.localeCompare(b.en,'en'));
 if(sort==='category'&&cat==='all')list.sort((a,b)=>groupOrder.indexOf(a.category)-groupOrder.indexOf(b.category));
 if(sort==='random')list.sort((a,b)=>randomOrder.indexOf(a.id)-randomOrder.indexOf(b.id));
 return page==='explore'&&(sort==='category'||sort==='featured')?arrangeCovers(list,cat):list;
}
function renderFilters(){
  if(!$('.filters').children.length)$('.filters').innerHTML=Object.entries(categories).map(([key,[label,icon]])=>`<button data-cat="${key}" aria-label="${label}">${ic(icon)}<span class="long-cat">${label}</span><span class="short-cat">${shortCategory[key]}</span></button>`).join('');
  $$('[data-cat]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.cat===cat));
  $$('.view-controls [data-view]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.view===display));
  const labels=page==='saved'?{...sortLabels,featured:'最近收藏'}:sortLabels;
  $('#sort-trigger').innerHTML=labels[sort]+ic('ChevronDown');
  $('#sort-menu').innerHTML=Object.entries(labels).map(([key,text])=>`<button data-sort="${key}" aria-pressed="${key===sort}">${text}${key===sort?ic('Check'):''}</button>`).join('');
}
function emptyState(){
 const isSaved=page==='saved'&&!saved.length;
 const searching=!!q.trim(),refined=Object.values(libraryFilter).some(Boolean);
 const label=searching?(refined?'清除搜索和筛选':'清除搜索'):refined?'清除筛选':'查看全部收藏';
 return `<div class="empty-art">${ic(isSaved?'Heart':'SearchX')}</div><h2>${isSaved?'还没有收藏':'没有找到匹配的示例'}</h2><p>${isSaved?'在示例旁点亮爱心，随时回来试用。':searching?'试试其他关键词，或清除搜索后再浏览。':'试试其他筛选条件，或切换示例类别。'}</p><button class="action solid" ${isSaved?'data-go="explore"':'data-do="reset"'}>${isSaved?'去探索':label} ${ic('ArrowRight')}</button>`;
}
function renderGrid(){
  renderFilters();
  visible=filtered();
  renderLibraryFilters(visible.length);
  if(page==='explore'){
   for(const action of $$('[data-start=guide],[data-start=random]'))action.disabled=!visible.length;
   $('[data-start=guide] span:last-child').textContent=visible.some(v=>v.design)?'阅读风格指南':'查看设计示例';
   const kind=shortCategory[cat];
   const entries=samples.filter(v=>inCategory(v,cat)),count=entries.length;
   const summary=$('#summary');
   if(cat==='all')summary.innerHTML='<span>'+samples.length+' 个可操作的设计示例，</span><span>每个都附源码和中文 Skill。</span>';
   else if(cat==='visual')summary.innerHTML='<span>'+count+' 种视觉风格，'+Object.keys(scenes).length+' 个场景。</span><span>解析配色、排版和交互。</span>';
   else if(cat==='motion'||cat==='ux'){
    const shared=entries.filter(item=>item.secondary).length;
    const other=catName(cat==='motion'?'ux':'motion');
    summary.innerHTML='<span>'+count+' 个'+kind+'示例，</span><span>其中 '+shared+' 个也收录在「'+other+'」。</span>';
   }
   else summary.textContent=count+' 个'+kind+'示例，点击或拖动控件来体验。';
  }
  const message=$('#search-feedback'),clear=$('.search-clear');
  message.hidden=!q.trim();message.innerHTML='“'+esc(q.trim())+'”　找到 '+visible.length+' 个示例 <button data-do="clear-query">清除搜索</button>';
  clear.hidden=!q;$('#search-key').hidden=!!q;
  $('#status').textContent=catName(cat)+'，共 '+visible.length+' 个示例';
  $gallery.classList.toggle('as-list',display==='list');
  disconnect($gallery);
  $gallery.classList.remove('measured');
  $gallery.innerHTML=galleryMarkup(visible);
  $$('.sample.live',$gallery).forEach(connectExample);
  measureCards();
  $('#no-result').hidden=visible.length!==0;
  if(!visible.length)$('#no-result').innerHTML=emptyState();
}
function setSort(value){
 sort=value;
 if(value==='random'){
  randomOrder=samples.map(i=>i.id);
  for(let i=randomOrder.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[randomOrder[i],randomOrder[j]]=[randomOrder[j],randomOrder[i]]}
 }
 renderGrid();
}
function menu(open){
 $('#sort-trigger').setAttribute('aria-expanded',open);$('#sort-menu').hidden=!open;
}
function resetFilters(){clearLibrary();query.value=q='';$('.search-clear').hidden=true;$('#search-key').hidden=false;cat='all';sort=page==='saved'?'featured':'category';$('.filter-scroll').scrollLeft=0}
function gotoPage(name,historyChange=true,from=null){
 const labLink=name.startsWith('lab/')&&loadLabAddress(name);
 if(labLink)name='lab';
 if(page==='lab'&&name!=='lab')leaveLab();
 if(name==='lab'&&historyChange){labPool=labStyles;labOrigin=null}
 if(!['saved','explore','compare','lab'].includes(name))name='explore';
 hideNotice();if(picker.open)picker.close();
 if(detail.open)closeDetail(false);
 page=name;resetFilters();hideSearch();
 if(from&&page!=='compare'){
   Object.assign(libraryFilter,from.filters);
   cat=from.cat;q=query.value=from.q;sort=from.sort;
   $('#refine').hidden=!from.refined;
   $('[data-refine]').setAttribute('aria-expanded',from.refined);
 }
 if(historyChange && location.hash!=='#'+name)history.pushState(null,'','#'+name);
 renderHeader();
 disconnect($('#comparison'));$('#comparison').replaceChildren();
 if(page==='compare'||page==='lab'){
  disconnect($gallery);$gallery.replaceChildren();
  if(page==='compare')renderCompare();else renderLab()
 }
 else renderGrid();
 window.scrollTo(0,0);
}
function showSearch(){
 if(page==='compare'||page==='lab')gotoPage('explore');
 $('.utilities').classList.add('searching');$('[data-do="show-search"]').setAttribute('aria-expanded',true);query.focus();query.select();
}
function hideSearch(){
 $('.utilities').classList.remove('searching');$('[data-do="show-search"]').setAttribute('aria-expanded',false);query.blur()
}
function onSearch(){
 if(page==='compare'||page==='lab'){const v=query.value;gotoPage('explore');query.value=v;query.focus()}
 q=query.value;renderGrid();
 if(window.scrollY>$('.intro').offsetHeight)window.scrollTo(0,$('.intro').offsetHeight);
}
query.addEventListener('input',onSearch);
document.addEventListener('click',e=>{
 const target=e.target.closest('button,a');
 if(!e.target.closest('.sort'))menu(false);
 if(!target)return;
 const a=target.dataset;
 if(a.route||a.go){e.preventDefault();gotoPage(a.route||a.go);hideNotice();return}
 if(a.groupJump){
  const heading=$('#group-'+a.groupJump,$gallery);
  if(heading){
    heading.focus({preventScroll:true});
    heading.closest('.gallery-group').scrollIntoView({block:'start',behavior:'instant'});
  }
  return;
 }
 if(a.previewSize){
  // Keep the same live sample, including its controls and any unfinished interaction.
  const card=target.closest('.demo-card'),expanded=card.classList.toggle('large-preview');
  target.setAttribute('aria-expanded',expanded);
  target.title=previewSizeLabel(a.previewSize,expanded);
  target.setAttribute('aria-label',target.title);
  target.innerHTML=ic(expanded?'Minimize2':'Maximize2');
  $('.cover',card).classList.add('engaged');
  card.scrollIntoView({block:'nearest',behavior:'instant'});
  return;
 }
 if(a.cat){
  if(cat!==a.cat&&(patternTopics[cat]||patternTopics[a.cat]))resetLibraryFilters();
  cat=a.cat;renderGrid();target.scrollIntoView({block:'nearest',inline:'nearest'});return
 }
 if(a.view){display=a.view;storage.set('view',display);$gallery.classList.toggle('as-list',display==='list');measureCards();renderFilters();return}
 if(a.sort){setSort(a.sort);menu(false);$('#sort-trigger').focus({preventScroll:true});return}
 if(target.id==='sort-trigger'){menu($('#sort-menu').hidden);return}
 if(a.collect){toggleSave(a.collect);return}
 if(a.pin){togglePin(a.pin);return}
 if(a.open){openDetail(a.open,target);return}
 if(a.do==='toggle-motion'){
   if(softMotion.matches)document.documentElement.dataset.motion='allow';else delete document.documentElement.dataset.motion;
   updateMotionPreference();
 }
 if(a.do==='theme'){
   const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
   setTheme(theme);try{localStorage.setItem('stylelab-theme',theme)}catch{}
 }
 if(a.do==='reset'){
  if(!q.trim()&&!Object.values(libraryFilter).some(Boolean))cat='all';
  resetLibraryFilters();query.value=q='';renderGrid();
  $('.filters [aria-pressed=true]').focus();
 }
 if(a.do==='top'){
  $('.brand').focus({preventScroll:true});
  window.scrollTo({top:0,behavior:softMotion.matches?'instant':'smooth'});
 }
 if(a.do==='show-search')showSearch();
 if(a.do==='hide-search')hideSearch();
 if(a.do==='clear-query'){query.value='';onSearch();if(innerWidth>760||$('.searching'))query.focus()}
});
document.addEventListener('keydown',e=>{
 if(picker.open||detail.open||skillReader.open||e.defaultPrevented||e.isComposing||e.target.closest('.menu-field'))return;
 if(e.key==='Escape'){
  if(!$('#sort-menu').hidden){menu(false);$('#sort-trigger').focus();return}
  if(document.activeElement===query&&query.value){query.value='';onSearch();e.preventDefault();return}
  hideSearch();return
 }
 if(e.target.matches('input,textarea,select,[contenteditable]'))return;
 if(e.key==='/'||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))){e.preventDefault();showSearch()}
});
window.addEventListener('scroll',()=>{$('.to-top').hidden=scrollY<800},{passive:true});
setTheme(document.documentElement.dataset.theme||'light');
gotoPage(location.hash.slice(1),false);

// Expanded playground. Each instance, including comparisons, has separate local state.
function showTags(item){return '<div><div class="meta-title">适用场景</div><div class="tag-line">'+item.tags.map(x=>'<span>'+x+'</span>').join('')+'</div></div>'}
function tipBlock(item){
 return `<div class="try-tip"><b>${ic('MousePointerClick')}动手试试</b>${item.tip}</div>`;
}
function showPalette(item){
 return `<div class="palette-row"><div class="meta-title">${item.design?'封面配色':'配色参考'}<button data-copy="${item.palette.join(' ')}">${ic('Copy')}复制色板</button></div><div class="color-set">${item.palette.map(c=>`<button type="button" data-copy="${c}" style="background:${c}" aria-label="复制颜色 ${c}"><span>${c}</span></button>`).join('')}</div></div>`;
}
function demoTools(item){
 const tools=item.exampleType==='motion'?`<button data-run>${ic('Play')}播放效果</button>`:
   sceneControls(item.id)||'<span>'+(item.design?'封面交互':item.category==='layout'?'布局实例':'直接操作画面')+'</span>';
 return `<div class="d-meta">${tools}<button data-reset-scene>${ic('RotateCcw')}重置</button></div>`
}
function designBrief(item){return skillArticles[item.id].markdown}
async function copyText(value,label,manual){
 try{
   if(!navigator.clipboard?.writeText)throw Error('clipboard');
   await navigator.clipboard.writeText(value)
 }catch{
   const el=document.createElement('textarea');el.value=value;el.style.cssText='position:absolute;opacity:0;inset:0;width:1px;height:1px';
   (skillReader.open?skillReader:detail.open?detail:document.body).append(el);el.select();
   let ok=false;try{ok=document.execCommand('copy')}catch{}el.remove();
   if(!ok){if(manual)manual();else window.prompt('请复制以下内容',value);return false}
 }
 notify(label+'已复制');return true;
}
// Record the guide that remains open after the current action. A transient
// open-and-close should not create a second copy of the gallery in browser history.
let pendingDetailLink=false;
function rememberDetail(){
  if(pendingDetailLink)return;
  pendingDetailLink=true;
  queueMicrotask(()=>{
    pendingDetailLink=false;
    if(detail.open)history.pushState({demo:true},'','#demo/'+activeId);
  });
}
function openDetail(id,origin,push=true,resume=null){
  const item=byId.get(id);if(!item)return;
  // A pasted address outside the current results starts a new queue in the full gallery.
  if(!detail.open||!dialogItems.includes(item)){
    dialogScope=cat;
    dialogItems=page==='compare'?pins.map(i=>byId.get(i)):visible.slice();
    if(!dialogItems.includes(item)){
      dialogScope='all';
      dialogItems=featured.slice();
    }
    if(item.design||(sort==='category'&&page!=='compare'&&dialogScope==='all'))dialogItems=dialogItems.filter(i=>i.category===item.category);
  }
  const category=galleryCategory(item,dialogScope);
  const other=item.secondary&&(category===item.category?item.secondary:item.category);
  if(!detail.open){
    pauseCovers();
    focusOrigin=origin||null;
    if(push)rememberDetail();
  }else if(push&&!pendingDetailLink)history.replaceState(history.state,'','#demo/'+id);
  activeId=id;
  const pos=dialogItems.indexOf(item),disable=dialogItems.length===1?'disabled':'';
  const kind=item.design?'风格':'示例';
  hideNotice();endStudy();disconnect(detail);
  detail.classList.toggle('study',!!item.design);
  if(item.design)beginStudy(item,origin,resume);
  detail.innerHTML=`<div class="dialog-top"><div class="dialog-cat">${ic(categories[category][1])}<span>${item.design?'风格指南':catName(category)}</span>${item.design?'<small>'+styleFamilies[item.design.family]+'</small>':other?'<small>也收录于'+catName(other)+'</small>':''}</div>
  ${item.design?studyNav(item):''}
  <div class="dialog-tools"><button class="icon-button" data-prev aria-label="上一个${kind}" title="上一个${kind} (←)" ${disable}>${ic('ChevronLeft')}</button>
   <span class="index">${pos+1} / ${dialogItems.length}</span>
   <button class="icon-button" data-next aria-label="下一个${kind}" title="下一个${kind} (→)" ${disable}>${ic('ChevronRight')}</button><span class="sep"></span>
   ${iconAction(detail.classList.contains('large')?'Minimize2':'Maximize2',detail.classList.contains('large')?'还原窗口':item.design?'放大应用实例':'放大演示','data-do="big"')}
   <button class="icon-button"${item.design?'':' autofocus'} data-do="close" aria-label="关闭${item.design?'风格指南':'示例'}" title="关闭 (Esc)">${ic('X')}</button></div></div>
  `+(item.design?studyPage(item):`<div class="detail-content"><section class="demo-area${item.exampleType==='motion'?' motion-demo':''}" aria-label="互动区域"><div class="motion-preference" hidden></div>${cardPreview(item,'detail-box')}${demoTools(item)}</section>
  <section class="detail-panel"><div class="detail-heading"><h2 id="example-title">${item.zh}</h2><span class="english" lang="en">${item.en}</span></div>
  <p class="explanation">${item.desc}</p>${tipBlock(item)}${showTags(item)}${showPalette(item)}
  <div class="panel-actions"><div class="action-group">${fav(id,true)}${pin(id,true)}</div>${skillActions(id)}</div></section></div>`);
  updateMotionPreference();
  if(!detail.open)detail.showModal();
  const live=$('.sample.live',detail);
  connectExample(live);
  if(demos.get(id)?.setVariant){
   const source=origin?.closest?.('.demo-card')?.querySelector('.sample.live');
   if(source?.dataset.scene===id&&activity.get(source)?.s.variant===1)demos.get(id).setVariant(activity.get(live),1);
  }
  resetDetailView();
  if(item.design)initStudy(resume,origin);
  document.title=item.zh+' · StyleLab';
}
function resetDetailView(){
  (studyBody()||detail).scrollTop=0;
  const box=$('.detail-box',detail);
  if(!box)return;
  box.scrollLeft=(box.scrollWidth-box.clientWidth)/2
}
function closeDetail(write=true,keepPlaying=false){
 if(!detail.open)return;
 hideNotice();endStudy(keepPlaying);disconnect(detail);detail.close();detail.replaceChildren();detail.classList.remove('large','study');activeId='';
 if(write&&!pendingDetailLink)history.replaceState(null,'','#'+page);
 document.title='StyleLab · '+(page==='lab'?'组合实验室':$('#headline').textContent);
 // Native dialogs normally restore focus. Avoid activating another card far outside the viewport.
 if(focusOrigin?.isConnected&&document.activeElement!==focusOrigin){
   const card=focusOrigin.closest('.demo-card')?.getBoundingClientRect();
   if(!card||card.bottom>0&&card.top<innerHeight)focusOrigin.focus({preventScroll:true});
 }
 focusOrigin=null;
}
function nextDetail(step){
 const idx=dialogItems.findIndex(i=>i.id===activeId);
 if(dialogItems.length<2)return;
 const next=dialogItems[(idx+step+dialogItems.length)%dialogItems.length];
 openDetail(next.id);
 $(step>0?'[data-next]':'[data-prev]',detail).focus({preventScroll:true});
}
detail.addEventListener('cancel',e=>{e.preventDefault();closeDetail()});
detail.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.target.closest('.sample,.study-stage,.menu-field,select,input,textarea,[contenteditable]'))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();nextDetail(e.key==='ArrowRight'?1:-1)}
});
function clickBackdrop(dlg,close){
 let outside=false;
 const isOutside=e=>{const box=dlg.getBoundingClientRect();return e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom};
 dlg.addEventListener('pointerdown',e=>outside=e.target===dlg&&isOutside(e));
 dlg.addEventListener('click',e=>{if(outside&&e.target===dlg&&isOutside(e))close();outside=false});
}
clickBackdrop(detail,()=>closeDetail());clickBackdrop(picker,()=>picker.close());
clickBackdrop(skillReader,()=>closeSkill());
detail.addEventListener('input',e=>{
 const a=e.target.dataset;
 if(a.adjust==='blur'){
  $('.d-glass',detail).style.setProperty('--blur',e.target.value+'cqw');
  $('.glass-control output',detail).textContent=e.target.value+'%';
 }
});
function syncMotionPlayback(){
 // Settle active animations when reduced motion is enabled. Preserve pending task timers.
 if(!softMotion.matches)return;
 for(const view of $$('.sample.live')){
  const id=view.dataset.scene,api=activity.get(view),impl=demos.get(id);
  if(!api||!impl?.play)continue;
  if(api.s.n&&(api.find('.ml-stage')||id==='wave'||id==='marquee'))api.find('[data-act=play]')?.click();
  if(id==='typing'&&api.s.busy)impl.play(api);
  api.s.finishInterpolation?.();
  for(const track of api.root.getAnimations({subtree:true})){
   if(track.playState==='running'&&Number.isFinite(track.effect.getComputedTiming().endTime))track.finish();
  }
 }
}
systemMotion.addEventListener('change',syncMotionPlayback);
new MutationObserver(syncMotionPlayback).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
function playMotion(api){
 if(!api)return;
 const impl=demos.get(api.view.dataset.scene);
 if(impl.play){impl.play(api);return}
 const b=api.find('[data-act="play"]')||api.find('[data-act]');
 if(b)b.click();else api.replay()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const a=el.dataset;
 if(a.do==='close')closeDetail();
 if('next'in a)nextDetail(1);
 if('prev'in a)nextDetail(-1);
 if(a.do==='big'){
  const large=detail.classList.toggle('large');resetDetailView();
  if(studyItem){syncStudyChapter();syncAnnotations();measureScene()}
  el.innerHTML=ic(large?'Minimize2':'Maximize2');el.title=large?'还原窗口':studyItem?'放大应用实例':'放大演示';el.setAttribute('aria-label',el.title);
 }
 if(a.copy)copyText(a.copy,a.copy.includes(' ')?'色板':'颜色 '+a.copy);
 if(a.brief)copySkill(a.brief);
 if('run'in a){
  const api=activity.get($('.sample',detail));
  api.root.classList.remove('motion-still');
  playMotion(api);
 }
 if('resetScene'in a){
  const host=el.closest('.demo-area,.choice'),box=$('.sample',host);
  const api=activity.get(box);
  api?.reset();
  if(box.closest('.motion-card'))prepareMotionCover(api,box.dataset.scene);
  if(host.classList.contains('demo-area')){
   const item=byId.get(box.dataset.scene),focused=document.activeElement===el;
   $('.d-meta',host).outerHTML=demoTools(item);
   if(focused)$('[data-reset-scene]',host).focus({preventScroll:true});
  }
 }
});
function renderCompare(){
 const base=$('#comparison');
 const origin=document.activeElement;
 const index=$$('.choice',base).indexOf(origin.closest('.choice'));
 disconnect(base);base.classList.toggle('triple',pins.length===3);base.style.setProperty('--n',Math.max(pins.length,2));
 $('#summary').textContent=pins.length?'已选 '+pins.length+' / 3 个示例':'最多选择 3 个示例，对比设计手法与适用场景。';
 const ids=pins.slice();while(ids.length<2)ids.push(null);
 const presets=[['glass neo clay','三种拟态'],['bento split sidebar','页面布局'],['spring ripple magnetic','按钮动效']]
  .filter(([ids])=>ids.split(' ').every(id=>byId.has(id)));
 base.innerHTML=`<div class="compare-tools">
  <div role="group" aria-label="预设组合"><span>试试这些组合</span>${presets.map(([ids,label])=>`<button class="shortlink" data-preset="${ids}" aria-pressed="${pins.join(' ')===ids}">${label}</button>`).join('')}</div>
  <div>
   ${pins.length===3?`<div class="compare-scroll">${iconAction('ChevronLeft','查看前两项','data-pair="first"')}${iconAction('ChevronRight','查看后两项','data-pair="last"')}</div>`:''}
   ${pins.length?'<button class="action" data-do="clear-pins">'+ic('X')+'清空对比</button>':''}
   ${pins.length<3?'<button class="action solid" data-add="">'+ic('Plus')+'添加示例</button>':''}
  </div>
 </div><div class="comparison-grid">${ids.map((id,i)=>{
   if(!id)return `<div class="empty-slot"><button data-add="">${ic('Plus')}选择示例</button><p>从风格库添加第 ${i+1} 个示例</p></div>`;
   const item=byId.get(id);
   return `<section class="choice" aria-label="${item.zh}">
    <div class="choice-top"><div><button class="choice-title" data-open="${id}">${item.zh}${ic('ArrowUpRight')}</button><div class="choice-en" lang="en">${item.en}</div></div>
     <div class="choice-edit"><button class="change" data-add="${i}" aria-label="更换${item.zh}">${ic('ArrowRightLeft')}更换</button>${fav(id)}${iconAction('X','移除'+item.zh,'data-pin="'+id+'"')}</div>
    </div>
    <div class="cover">${sample(item,true)}</div>
    <div class="detail-row">${item.design?featuredDemo(item,'visit-button'):categoryLabel(item)}
     <button class="compare-jump" data-compare-jump="info" aria-label="查看${item.zh}的说明与 Skill">说明与 Skill${ic('ArrowDown')}</button>
     <button class="reset-link" data-reset-scene aria-label="重置${item.zh}">${ic('RotateCcw')}重置</button>
    </div>
    <div class="choice-details">
     <div class="choice-heading"><div><h2 tabindex="-1">${item.zh}</h2><span class="choice-en" lang="en">${item.en}</span></div>
      <button class="compare-jump" data-compare-jump="preview" aria-label="回到${item.zh}预览">回到预览${ic('ArrowUp')}</button>
     </div>
     <p class="explanation">${item.design?styleNotes.get(id).lead:item.desc}</p>${item.design?studySummary(item):tipBlock(item)}${showTags(item)}${showPalette(item)}${skillActions(id)}
    </div>
   </section>`;
 }).join('')}</div>`;
 $$('.sample.live',base).forEach(connectExample);
 if(origin.dataset.preset)$('[data-preset][aria-pressed=true]',base)?.focus({preventScroll:true});
 else if(index>=0||origin.hasAttribute('data-add')||origin.dataset.do==='clear-pins'){
   const added=index<0?pins.length-1:Math.min(index,pins.length-1);
   ($$('.choice-title',base)[added]||$('[data-add]',base))?.focus();
 }
}
let swapIndex=null,waitingId='';
function openPicker(index=null,replaceId='',themePicker=false){
 picker.dataset.mode=themePicker?'theme':'compare';
 swapIndex=index;waitingId=replaceId;
 picker.innerHTML=`<div class="dialog-top"><h2 id="picker-title">${themePicker?'选择视觉风格':waitingId?'已选满 3 项，选择要替换的示例':index===null?'添加对比示例':'更换对比示例'}</h2>${iconAction('X','关闭选择','data-do="close-picker"')}</div>
 <div class="picker-body">${waitingId?'':'<div class="picker-search">'+ic('Search')+'<input type="search" aria-label="搜索设计示例" autocomplete="off" placeholder="搜索名称、类别或关键词" autofocus maxlength="80"></div>'}<div class="picker-results"></div></div>`;
 if(themePicker)$('.picker-results',picker).insertAdjacentHTML('beforebegin',pickerOptions());
 updatePicker('');picker.showModal();
}
function updatePicker(value){
 const themePicker=picker.dataset.mode==='theme';
 const items=themePicker?labStyles.filter(item=>matches(item,value)&&libraryMatch(item,pickerFilters)):
   waitingId?pins.map(id=>byId.get(id)):pickerOrder.filter(item=>!pins.includes(item.id)&&matches(item,value));
 $('.picker-results',picker).innerHTML=items.map(item=>studioPicker(item,themePicker,waitingId)).join('')||'<p>没有找到可添加的示例</p>';
 if(themePicker)$('#picker-title').textContent='选择视觉风格 · '+items.length;
 // These thumbnails draw their initial picture from the editor model on mount.
 for(const preview of $$('.mini:has(.tx-bar,.tx-pixel-grid)',picker))connect(preview).destroy();
 $('.picker-results',picker).scrollTop=0;
}
picker.addEventListener('input',e=>{if(e.target.type==='search')updatePicker(e.target.value)});
function setPins(list){
 const old=pins;pins=[...new Set(list)].slice(0,3);storage.set('compare',pins);
 [...new Set([...pins,...old])].forEach(updateButtons);updateNav();
 if(page==='compare')renderCompare();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const a=b.dataset;
 if(a.pair){
   const grid=$('.comparison-grid');
   grid.scrollTo({left:a.pair==='first'?0:grid.scrollWidth,behavior:softMotion.matches?'instant':'smooth'});
   return;
 }
 if(a.compareJump){
   const choice=b.closest('.choice'),target=$(a.compareJump==='info'?'.choice-heading h2':'.choice-title',choice);
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'start',behavior:softMotion.matches?'instant':'smooth'});
   return;
 }
 if('add'in a)openPicker(a.add===''?null:Number(a.add));
 if(a.do==='close-picker')picker.close();
 if(a.preset)setPins(a.preset.split(' '));
 if(a.do==='clear-pins')setPins([]);
 if(a.useTheme){
   if(picker.open)picker.close();
   if(page!=='lab'||studyItem)openExperience(a.useTheme,b);
   else{chooseStyle(a.useTheme);refreshLab('.lab-choice>button')}
   return
 }
 if(a.choose){
  const list=pins.slice();
  if(waitingId)list[list.indexOf(a.choose)]=waitingId;
  else if(swapIndex===null)list.push(a.choose);
  else list[swapIndex]=a.choose;
  picker.close();setPins(list);notify('对比已更新',page!=='compare'?'compare':'');
 }
});
function onHash(event){
 let hash=location.hash.slice(1);
 const match=/^(demo|skill)\/([^/]+)$/.exec(hash);
 if(match&&mergedExamples.has(match[2])){
  hash=match[1]+'/'+exampleId(match[2]);
  history.replaceState(history.state,'','#'+hash);
 }
 if(skillRoute(hash,event?.oldURL))return;
 if(page==='lab'&&labOrigin&&(labOrigin.guide?hash==='demo/'+labOrigin.id:(hash||'explore')===labOrigin.page)){restoreLibrary();return}
 if(hash.startsWith('demo/')&&byId.has(hash.slice(5))){
   if(page==='lab')gotoPage('explore',false);
   openDetail(hash.slice(5),null,false);return
 }
 if(hash==='catalog'){if(page!=='explore')gotoPage('explore',false);$('#catalog').scrollIntoView();return}
 if(detail.open&&(!hash||hash===page)){closeDetail(false);return}
 gotoPage(hash,false);
}
window.addEventListener('hashchange',onHash);
if(/^#(demo|skill)\//.test(location.hash))onHash();

const screenNarrow=matchMedia('(max-width:1040px)');
screenNarrow.addEventListener('change',updateSearchHint);
