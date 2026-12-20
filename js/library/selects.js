// The native select owns the value, label, focus and change events. Keep its
// plain text meaningful when the browser uses a platform picker.
const motionMarks={
  spring:'<path d="M2 16c3.4 0 3.4-12 6.4-12S11 19 14 19s2.4-9 5-9c1.7 0 1.8 2 3 2"/>',
  stagger:'<path d="M3 5h9"/><path d="M7.5 12h9"/><path d="M12 19h9"/>',
  ripple:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  slide:'<path d="M2 5v14" opacity=".55"/><path d="M6 12h15m-6-6 6 6-6 6"/>',
  fade:'<g stroke="none" fill="currentColor"><rect x="2" y="4" width="5" height="16" rx="2" opacity=".25"/><rect x="9.5" y="4" width="5" height="16" rx="2" opacity=".55"/><rect x="17" y="4" width="5" height="16" rx="2"/></g>',
  none:'<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>'
};
function motionSymbol(key){
  return sv('24 24',motionMarks[key],'ico motion-mark mark-'+key);
}
function filterIcon(field,key){
  if(!key)return ic('LayoutGrid');
  if(field==='scene')return ic(scenes[key][1]);
  if(field==='scope')return ic(key==='saved'?'Heart':'Layers');
  const families={simple:'Square',type:'Type',object:'Box',colour:'Palette',retro:'Radio',tech:'Terminal',art:'Paintbrush',brand:'Shapes'};
  return ic(families[key]);
}
const nativeMenus=CSS.supports('appearance:base-select')&&CSS.supports('selector(::picker(select))');
function selectField(title,attributes,options,current,leading=false){
  const mark=leading?options.find(([value])=>value===current)?.[2]:'';
  const rich=([,text,glyph='',recommended=false])=>glyph+esc(text)+
    (recommended?'<span class="menu-tag"><span> · </span>推荐</span>':'')+ic('Check','menu-tick');
  const list=options.map(row=>{
    const [value,text,,recommended]=row;
    const body=nativeMenus?rich(row):esc(text)+(recommended?' · 推荐':'');
    return `<option${nativeMenus?' class="menu-option"':''} value="${esc(value)}"${value===current?' selected':''}>${body}</option>`;
  }).join('');
  const select=`<select ${attributes} aria-label="${esc(title)}"${nativeMenus?'':' tabindex="-1" aria-hidden="true" inert'}>${list}</select>`;
  const cls='menu-field'+(leading?' with-mark':'');
  const field=(mark||'')+select+ic('ChevronDown','menu-arrow');
  if(nativeMenus)return `<span class="${cls}">${field}</span>`;
  return fallbackField(cls,title,field,options.map(rich),options.find(([v])=>v===current)[1]);
}

// Older engines cannot style option popups. Only there, use one listbox for
// the open field, keeping the select as the original source of form events.
let fieldSerial=0;
function fallbackField(cls,title,field,rows,value){
  const id='menu-list-'+(++fieldSerial);
  const items=rows.map((html,i)=>`<span class="menu-option" role="option" id="${id}-${i}" data-index="${i}">${html}</span>`).join('');
  return `<span class="${cls}" role="combobox" tabindex="0" aria-expanded="false" aria-label="${esc(title)}" aria-controls="${id}" aria-describedby="${id}-value">${field}<span class="sr" id="${id}-value">${esc(value)}</span><span class="menu-list" hidden role="listbox" aria-label="${esc(title)}" id="${id}">${items}</span></span>`;
}
function syncField(select){
  if(!nativeMenus)$('.sr',select.parentElement).textContent=select.selectedOptions[0]?.text||'';
}
if(!nativeMenus){
  let active=null,query='',typedAt=0;
  function closeList(){
    if(!active)return;
    const {field,list}=active;
    active=null;
    list.hidden=true;field.append(list);
    field.setAttribute('aria-expanded','false');
    field.removeAttribute('aria-activedescendant');
  }
  function highlight(index,center=false){
    const {field,list}=active;
    const rows=list.children;
    index=Math.max(0,Math.min(index,rows.length-1));
    const row=rows[index];
    rows[active.index]?.classList.remove('key-target');
    active.index=index;
    if(!center)row.classList.add('key-target');
    field.setAttribute('aria-activedescendant',row.id);
    const top=row.offsetTop,bottom=top+row.offsetHeight;
    if(center)list.scrollTop=top-(list.clientHeight-row.offsetHeight)/2;
    else if(top<list.scrollTop+6)list.scrollTop=top-6;
    else if(bottom>list.scrollTop+list.clientHeight-6)list.scrollTop=bottom-list.clientHeight+6;
  }
  function openList(field){
    closeList();
    const list=$('.menu-list',field),select=$('select',field);
    field.focus({preventScroll:true});
    field.setAttribute('aria-expanded','true');
    query='';active={field,list,select,index:select.selectedIndex};
    [...list.children].forEach((row,i)=>row.setAttribute('aria-selected',i===active.index));
    // A transformed dialog temporarily becomes the containing block of a fixed popup.
    // Settle just its entrance so the popup keeps the same viewport coordinates after a fast tap.
    const dialog=field.closest('dialog');
    for(const effect of dialog?.getAnimations?.()||[]){
      if(effect.animationName==='enter-dialog')effect.finish();
    }
    const anchor=field.closest('.lab-fx')||field;
    const rect=anchor.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=innerHeight;
    const min=select.hasAttribute('data-speed')?112:178;
    list.style.minWidth=Math.min(vw-20,Math.max(rect.width,min))+'px';
    list.style.maxHeight='';
    (dialog||document.body).append(list);
    list.hidden=false;
    const below=vh-rect.bottom-14,above=rect.top-14;
    const flip=below<list.offsetHeight&&above>below;
    if(list.offsetHeight>Math.max(above,below))list.style.maxHeight=Math.max(60,above,below)+'px';
    const left=anchor===field?rect.left:rect.right-list.offsetWidth;
    list.style.left=Math.max(10,Math.min(vw-list.offsetWidth-10,left))+'px';
    list.style.top=(flip?rect.top-list.offsetHeight-6:rect.bottom+6)+'px';
    highlight(active.index,true);
  }
  function commit(index){
    const {select}=active;
    closeList();
    if(index===select.selectedIndex)return;
    select.selectedIndex=index;
    syncField(select);
    for(const type of ['input','change'])select.dispatchEvent(new Event(type,{bubbles:true}));
  }
  document.addEventListener('pointerdown',e=>{
    if(!active)return;
    if(!active.list.contains(e.target)&&!active.field.contains(e.target))closeList();
  },true);
  // Keep focus on the field for both mouse and touch-generated mouse events.
  // Do not cancel touchstart, since the list itself needs to scroll.
  document.addEventListener('mousedown',e=>{if(active?.list.contains(e.target))e.preventDefault()});
  document.addEventListener('click',e=>{
    const item=e.target.closest('.menu-list [role=option]');
    if(active&&item){commit(Number(item.dataset.index));return}
    const field=e.target.closest('.menu-field')||e.target.closest('label')?.control?.closest('.menu-field');
    if(!field)return;
    e.preventDefault();
    if(active?.field===field)closeList();else openList(field);
  });
  document.addEventListener('keydown',e=>{
    const field=e.target.closest('.menu-field');
    if(!field||e.isComposing||e.metaKey||e.ctrlKey)return;
    const k=e.key;
    if(k==='Tab'){closeList();return}
    if(k==='Escape'&&!active)return;
    if(!['Enter',' ','ArrowDown','ArrowUp','Home','End','Escape'].includes(k)&&k.length!==1)return;
    e.preventDefault();
    if(k==='Escape'){closeList();return}
    if(!active){openList(field);if(k.length>1||k===' ')return}
    const {select,index}=active;
    if(k==='Enter'||k===' ')commit(index);
    else if(k==='Home'||k==='End')highlight(k==='Home'?0:select.length-1);
    else if(k==='ArrowUp'||k==='ArrowDown')highlight(index+(k==='ArrowUp'?-1:1));
    else{
      query=(e.timeStamp-typedAt>700?'':query)+k.toLowerCase();typedAt=e.timeStamp;
      const found=[...select.options].findIndex(o=>o.text.toLowerCase().startsWith(query));
      if(found>=0)highlight(found);
    }
  });
  document.addEventListener('focusin',e=>{if(active&&!active.field.contains(e.target))closeList()});
  document.addEventListener('scroll',e=>{if(active&&!active.list.contains(e.target))closeList()},true);
  window.addEventListener('resize',closeList);
  window.addEventListener('hashchange',closeList);
  document.addEventListener('close',closeList,true);
}
