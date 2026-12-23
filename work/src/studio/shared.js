// Each product owns its model. Rebuilding the presentation never duplicates its listeners.
const products=new Map(), sessions=new Map();
// Exactly one working page is mounted, either in the style guide or in the studio.
// They share user edits, but opening a guide never changes the studio's selectors.
let studyItem=null;
const productHost=()=>studyItem?$('#detail'):labHost;
const activeScene=()=>studyItem?.design.scene??labState.scene;
const currentStyle=()=>studyItem||byId.get(labState.theme);
function product(key,definition){
  if(!scenes[key]||products.has(key))throw Error('Unexpected product '+key);
  products.set(key,definition);
}
function session(key=activeScene()){
  if(!sessions.has(key))sessions.set(key,initialProduct(key));
  return sessions.get(key);
}
const control=(name,value,content,cls='',label='',state=null,disabled=false)=>
  `<button type="button" class="${cls}" data-op="${name}" data-key="${esc(value)}"${label?' title="'+esc(label)+'" aria-label="'+esc(label)+'"':''}${state==null?'':' aria-pressed="'+state+'"'}${disabled?' disabled':''}>${content}</button>`;
const glyphKey=(name,value,icon,label,pressed=null,cls='')=>control(name,value,ic(icon,pressed===true&&['Heart','Bookmark','Star'].includes(icon)?'filled':''),'pd-icon '+cls,label,pressed);
function tabs(name,labels,index,ariaLabel,cls=''){
  return `<div class="pd-tabs ${cls}" data-switch="${name}" role="group" aria-label="${ariaLabel}">${labels.map((label,i)=>control(name,i,label,'','',index===i)).join('')}</div>`;
}
const headbar=(name,icon,right='',kicker='')=>`<div class="pd-bar"><div class="pd-name">${ic(icon)}<b>${name}</b>${kicker?'<small>'+kicker+'</small>':''}</div><div class="pd-actions">${right}</div></div>`;
const lockedStep=(op,n,min,max,label)=>`<div class="pd-step">${control(op,n-1,ic('Minus'),'pd-icon','减少'+label,null,n<=min)}<output>${n}</output>${control(op,n+1,ic('Plus'),'pd-icon','增加'+label,null,n>=max)}</div>`;
const padNumber=n=>String(n).padStart(2,'0');
const numeric=n=>n.toLocaleString('zh-CN');
function toggleIn(list,key){
  if(list.includes(key))list.splice(list.indexOf(key),1);else list.push(key);
}
function fieldRange(field,label,value,min=0,max=100,step=1,readout=''){
  return `<input type="range" data-field="${field}" aria-label="${label}" value="${value}" min="${min}" max="${max}" step="${step}"${readout?' aria-valuetext="'+esc(readout)+'"':''}>`;
}
function styledRange(key,label,value,min,max,unit){
  return `<span class="pd-range" data-unit="${unit}" style="--percent:${(value-min)*100/(max-min)}%">
    ${fieldRange(key,label,value,min,max,1,value+unit)}</span>`;
}
function syncRange(input){
  const track=input.parentElement;
  track.style.setProperty('--percent',(input.value-input.min)*100/(input.max-input.min)+'%');
  input.setAttribute('aria-valuetext',input.value+track.dataset.unit);
}
function productHTML(){
  const key=activeScene(),item=currentStyle();
  if(key==='tasks')return taskPreview();
  const content=products.get(key).render(session(key),item);
  return `<div class="product-shell skin" ${paintStyle(item)} data-product="${key}" role="region" aria-label="${item.zh} · ${scenes[key][0]}">
    <div class="pd-frame"><div class="pd-app${key==='report'&&splitReports.has(item.id)?' split-report':''}">${content}</div></div></div>`;
}
let disposeProduct=null;
function stopProduct(){
  disposeProduct?.();
  disposeProduct=null;
}
function mountProduct(){
  const scene=activeScene();
  if(scene==='tasks')return;
  const app=products.get(scene);
  disposeProduct=app.mount?.(session(),$('.pd-app',productHost()),currentStyle());
}
function updateProduct(focusKey='',animate=false){
  const scene=activeScene(),root=$('.pd-app',productHost());
  if(!root||scene==='tasks')return;
  stopProduct();
  root.innerHTML=products.get(scene).render(session(),currentStyle());
  mountProduct();
  if(studyItem)syncAnnotations();
  if(animate)productMotion(root);
  const el=(focusKey&&$$(focusKey.startsWith('field:')?'[data-field]':'[data-op]',root).find(b=>
    focusKey===('field:'+b.dataset.field)||focusKey===(b.dataset.op+'/'+b.dataset.key)))||$('[data-focus]',root);
  if(el&&el.isConnected)el.focus({preventScroll:true});
}
function productMotion(node=$('.pd-app',productHost())){
  const mode=labState.motion;
  if(softMotion.matches||!node||mode==='none')return;
  const frames={
    slide:[{opacity:.3,transform:'translateX(18px)'},{opacity:1,transform:'none'}],
    spring:[{transform:'scale(.975)'},{transform:'scale(1.005)',offset:.7},{transform:'scale(1)'}],
    ripple:[{clipPath:'circle(4% at 45% 45%)'},{clipPath:'circle(105% at 45% 45%)'}],
    fade:[{opacity:.25},{opacity:1}],
    stagger:[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}]
  };
  const elements=mode==='stagger'?[...node.children]:[node];
  elements.forEach((el,i)=>el.animate(frames[mode],{duration:mode==='spring'?430:300,delay:Math.min(i,5)*45,easing:'ease-out',fill:'backwards'}));
}
// Only move when the new content escapes the visible area of the guide or the lab.
function revealProductChange(target){
  if(!target)return;
  const guide=target.closest('.study-body');
  const frame=guide?.getBoundingClientRect();
  const note=guide&&$('.study-caption.is-marked',guide);
  const top=(frame?.top??$(labState.focusMode?'.lab-topline':'.main-header')?.getBoundingClientRect().bottom??0)+14;
  let bottom=frame?.bottom??innerHeight;
  if(note&&getComputedStyle(note).position==='sticky')bottom=Math.min(bottom,note.getBoundingClientRect().top);
  bottom-=16;
  const box=target.getBoundingClientRect();
  if(!box.height||bottom<=top)return;
  const shift=box.top<top||box.height>bottom-top?box.top-top:Math.max(0,box.bottom-bottom);
  if(Math.abs(shift)>1)(guide||window).scrollBy({top:shift,behavior:softMotion.matches?'instant':'smooth'});
}
const productResults={
  notes:{image:'.doc-picture',pictures:'.doc-picture',span:'.doc-picture',pickPhoto:'.doc-picture',checklist:'.doc-pack',lines:'.doc-entry',preview:'.doc-pad',new:'.doc-title',template:'.doc-editor'},
  canvas:{proof:'.pd-bar',sample:'.pd-bar',adjust:'.pd-inspector',edit:'.pd-board',restore:'.pd-board'},
  sound:{listen:'.pd-player'},
  chat:{seed:'.chat-scroll>.chat-line.theirs:last-child',museum:'.chat-plan',headline:'.chat-headline',overprint:'.chat-print',recover:'.chat-scroll>.chat-line.theirs:last-child'},
  cinema:{replay:'.pd-viewfinder'},
  feed:{matchTone:'.post-lightbox',photo:'.post-lightbox,.post-picture[data-op=photo]',tone:'.post-lightbox',
    editComment:'.post-compose',replyTo:'.post-compose',cancelComment:'.post-compose',removeComment:'.post-compose',restoreComment:'.post-comments'},
  wallet:{money:'.pd-transaction[data-expanded=true]'},
  shop:{previous:'.shop-confirm',wrap:'.shop-gift,.shop-summary',paper:'.shop-gift',cart:'.shop-basket,.shop-empty',likes:'.shop-catalog,.shop-spotlight,.shop-empty',catalog:'.shop-catalog,.shop-spotlight,.shop-empty,.shop-feature',item:'.shop-feature',bag:'.shop-basket',spec:'.shop-feature .pd-stack:has(.shop-material)',pay:'.shop-confirm'},
  quiz:{retry:'.pd-quiz',answer:'.pd-quiz [data-op=next]',next:'.pd-quiz,.pd-results',restart:'.pd-quiz'},
  journal:{frame:'.journal-lens',lens:'.journal-lens',page:'.pd-story',feature:'.pd-story',flip:'.pd-story',photo:'.pd-contact,.pd-journal',read:'.pd-story',shelf:'.pd-index-head,.pd-story'},
  books:{reopen:'.pd-contents',mark:'.pd-quote-tools',passage:'.pd-reader p:has(mark)',resume:'.pd-contents',book:'.pd-contents',chapter:'.pd-contents',goto:'.pd-contents',back:'.pd-shelf',finish:'.pd-finish'},
  tickets:{reserve:'.pd-tickets .pd-stack',edit:'.pd-tickets .pd-stack',cancel:'.pd-stub',reverse:'.pd-stub',stop:'.pd-visit li[data-open=true]'},
  guide:{trip:'.pd-guide .pd-stack',leg:'.pd-mapbox .pd-trip',restart:'.pd-guide .pd-stack'}
};
function handleProductEvent(event){
  const root=event.target.closest('.pd-app');
  if(!root||root.dataset.case)return;
  const app=products.get(activeScene()),state=session(),item=currentStyle();
  if(event.type==='click'){
    const button=event.target.closest('button[data-op]');
    if(!button||button.disabled)return;
    const {op,key}=button.dataset;
    const redraw=app.act(state,op,key,item,root,event);
    if(redraw!==false){
      updateProduct(typeof redraw==='string'?redraw:op+'/'+key);
      const selector=productResults[activeScene()]?.[op];
      const result=selector?$(selector,root):app.result?.(root,op);
      if(result)revealProductChange(result);
    }
  }else if(event.type==='submit'){
    event.preventDefault();
    const form=event.target;
    const target=app.submit?.(state,form.dataset.form,new FormData(form),item);
    if(target!==false){
      updateProduct(target||'');
      if(form.dataset.form==='reply')revealProductChange($('.post-comments',root));
      if(form.dataset.form==='list')revealProductChange($('.doc-entry',root));
      if(form.dataset.form==='chat')revealProductChange($('.chat-scroll>.chat-line.theirs:last-child',root));
    }
  }else{
    const el=event.target;
    if(el.dataset.field)app.input?.(state,el.dataset.field,el.value,root,item,el);
  }
}
for(const host of $$('#lab,#detail'))for(const type of ['click','input','submit'])host.addEventListener(type,handleProductEvent);
window.addEventListener('pagehide',stopProduct);
window.addEventListener('pageshow',event=>{if(event.persisted){if(studyItem)mountStudy();else if(page==='lab')mountProduct()}});
