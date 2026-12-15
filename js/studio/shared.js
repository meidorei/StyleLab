// Each product owns its model. Rebuilding the presentation never duplicates its listeners.
const products=new Map(), sessions=new Map();
function product(key,definition){
  if(!scenes[key]||products.has(key))throw Error('Unexpected product '+key);
  products.set(key,definition);
}
function session(key=labState.scene){
  if(!sessions.has(key))sessions.set(key,initialProduct(key));
  return sessions.get(key);
}
const control=(name,value,content,cls='',label='',state=null,disabled=false)=>
  `<button type="button" class="${cls}" data-op="${name}" data-key="${esc(value)}"${label?' title="'+esc(label)+'" aria-label="'+esc(label)+'"':''}${state==null?'':' aria-pressed="'+state+'"'}${disabled?' disabled':''}>${content}</button>`;
const glyphKey=(name,value,icon,label,pressed=null,cls='')=>control(name,value,ic(icon,pressed===true&&['Heart','Bookmark','Star'].includes(icon)?'filled':''),'pd-icon '+cls,label,pressed);
function tabs(name,labels,index,ariaLabel,cls=''){
  return `<div class="pd-tabs ${cls}" role="group" aria-label="${ariaLabel}">${labels.map((label,i)=>control(name,i,label,'','',index===i)).join('')}</div>`;
}
const headbar=(name,icon,right='',kicker='')=>`<div class="pd-bar"><div class="pd-name">${ic(icon)}<b>${name}</b>${kicker?'<small>'+kicker+'</small>':''}</div><div class="pd-actions">${right}</div></div>`;
const lockedStep=(op,n,min,max,label)=>`<div class="pd-step">${control(op,n-1,ic('Minus'),'pd-icon','减少'+label,null,n<=min)}<output>${n}</output>${control(op,n+1,ic('Plus'),'pd-icon','增加'+label,null,n>=max)}</div>`;
const padNumber=n=>String(n).padStart(2,'0');
const numeric=n=>n.toLocaleString('zh-CN');
function toggleIn(list,key){
  if(list.includes(key))list.splice(list.indexOf(key),1);else list.push(key);
}
function fieldRange(field,label,value,min=0,max=100,step=1){
  return `<input type="range" data-field="${field}" aria-label="${label}" value="${value}" min="${min}" max="${max}" step="${step}">`;
}
const currentStyle=()=>byId.get(labState.theme);
function productHTML(){
  const key=labState.scene, item=currentStyle();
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
  if(labState.scene==='tasks')return;
  const app=products.get(labState.scene);
  disposeProduct=app.mount?.(session(),$('.pd-app',labHost),currentStyle());
}
function updateProduct(focusKey='',animate=false){
  const scene=labState.scene,root=$('.pd-app',labHost);
  if(!root||scene==='tasks')return;
  stopProduct();
  root.innerHTML=products.get(scene).render(session(),currentStyle());
  mountProduct();
  if(animate)productMotion(root);
  const el=(focusKey&&$$(focusKey.startsWith('field:')?'[data-field]':'[data-op]',root).find(b=>
    focusKey===('field:'+b.dataset.field)||focusKey===(b.dataset.op+'/'+b.dataset.key)))||$('[data-focus]',root);
  if(el&&el.isConnected)el.focus({preventScroll:true});
}
function productMotion(node=$('.pd-app',labHost)){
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
function handleProductEvent(event){
  const root=event.target.closest('.pd-app');
  if(!root)return;
  const app=products.get(labState.scene),state=session(),item=currentStyle();
  if(event.type==='click'){
    const button=event.target.closest('button[data-op]');
    if(!button||button.disabled)return;
    const {op,key}=button.dataset;
    const redraw=app.act(state,op,key,item,root,event);
    if(redraw!==false)updateProduct(typeof redraw==='string'?redraw:op+'/'+key);
  }else if(event.type==='submit'){
    event.preventDefault();
    const form=event.target;
    const target=app.submit?.(state,form.dataset.form,new FormData(form),item);
    if(target!==false)updateProduct(target||'');
  }else{
    const el=event.target;
    if(el.dataset.field)app.input?.(state,el.dataset.field,el.value,root,item,el);
  }
}
for(const type of ['click','input','submit'])$('#lab').addEventListener(type,handleProductEvent);
window.addEventListener('pagehide',stopProduct);
window.addEventListener('pageshow',event=>{if(event.persisted&&page==='lab')mountProduct()});
