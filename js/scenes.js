// 首页、详情与对比共用模板，各自有独立状态。仅选择器中的静态缩略图使用 inert。
const demos=new Map(), activity=new WeakMap();
let instanceIndex=0;
function demo(id,view,options={}){ demos.set(id,{view,...options}) }
function sample(item,live=false){
  const impl=demos.get(item.id);
  if(!impl)throw new Error('Missing demo: '+item.id);
  const s={n:0,uid:'scene'+(++instanceIndex),live};
  return `<div class="sample ${live?'live':'mini'}" data-scene="${item.id}" ${live?'role="group" aria-label="'+item.zh+'互动实例"':'aria-hidden="true" inert'}><div class="sc d-${item.id}" data-step="0" id="${s.uid}">${impl.view(s)}</div></div>`;
}
function connect(view){
  const id=view.dataset.scene, impl=demos.get(id), root=$('.sc',view);
  const s={n:0,live:true,uid:root.id};
  let pending=new Set(), disposers=[];
  const api={
    s,root,view,
    find:q=>$(q,root), all:q=>$$(q,root),
    later(fn,duration){const ref=setTimeout(()=>{pending.delete(ref);if(view.isConnected)fn()},duration);pending.add(ref);return ref},
    cancel(){pending.forEach(clearTimeout);pending.clear()},
    onCleanup(fn){disposers.push(fn)},
    redraw(focus){
      // A redraw can remove the pointer's capture target before pointerup.
      if(s.drag){delete s.drag;s.swallow=true;root.classList.remove('dragging')}
      const act=focus??(root.contains(document.activeElement)?document.activeElement.dataset.act:null);
      root.dataset.step=s.n;
      root.innerHTML=impl.view(s);
      if(act)$$('[data-act]',root).find(b=>b.dataset.act===act)?.focus({preventScroll:true});
      impl.after?.(api);
    },
    step(n){s.n=n;root.dataset.step=String(n)},
    replay(){
      root.classList.remove('playing','explicit');
      void root.offsetWidth;
      root.classList.add('playing','explicit');
    },
    reset(){
      api.destroy();
      for(const k of Object.keys(s))if(k!=='uid'&&k!=='live')delete s[k];
      s.n=0;root.style.cssText='';root.className='sc d-'+id;
      api.redraw();impl.mount?.(api);
    },
    destroy(){api.cancel();disposers.forEach(f=>f());disposers=[]}
  };
  activity.set(view,api);

  view.addEventListener('click',e=>{
    const el=e.target.closest('[data-act]');
    if(!el || el.disabled) return;
    const act=el.dataset.act;
    if(impl.action && impl.action(api,act,el,e)!==false)return;
    if(act==='reset')return api.reset();
    if(act==='play')return api.replay();
    const steps=impl.count||2;
    if(act.startsWith('pick-'))s.n=Number(act.slice(5));
    else s.n=(s.n+(act==='prev'?-1:1)+steps)%steps;
    if(impl.stable)api.step(s.n);else api.redraw();
  });
  for(const [name,fn] of Object.entries(impl.on||{}))view.addEventListener(name,e=>fn(api,e));
  impl.mount?.(api);
  return api;
}
const disconnect=base=>$$('.sample.live',base).forEach(v=>activity.get(v)?.destroy());
const sceneControls=(id)=>demos.get(id).controls||'';
// Only the guide and comparison have links inside the interactive example.
function mountCoverLinks(api){
  if(!api.view.closest('#detail,#comparison'))return;
  api.s.linked=true;api.redraw();
}
const arrowPair=(left='上一个',right='下一个')=>icoBtn('ArrowLeft','prev',left)+icoBtn('ArrowRight','next',right);
const segs=(arr,n,cls='')=>'<div class="seg '+cls+'">'+arr.map((str,i)=>btn(str,'pick-'+i,'',n===i?'picked':'',n===i)).join('')+'</div>';

// A drag and the click dispatched after release are one gesture. Keep the
// movement threshold independent of each control's commit distance.
function dragStudy({move,finish,press,keys,free=false,target='.mg-drag',on={}}){
 function track(a,e){
  const d=a.s.drag;
  if(!d||e.pointerId!==d.id)return;
  d.px=e.clientX-d.left;d.py=e.clientY-d.top;
  d.x=Math.max(0,Math.min(1,(e.clientX-d.rect.left)/d.rect.width));
  d.y=Math.max(0,Math.min(1,(e.clientY-d.rect.top)/d.rect.height));
  d.dx=100*d.px/d.unit;d.dy=100*d.py/d.unit;
  if(Math.hypot(d.px,d.py)>4)d.moved=true;
  if(d.moved||free)move?.(a,d)
 }
 function release(a,e,cancel=false){
  const d=a.s.drag;if(!d||d.id!==e.pointerId)return;
  if(!cancel)track(a,e);
  delete a.s.drag;a.s.swallow=cancel||d.moved||free;
  a.root.classList.remove('dragging');
  if(a.s.swallow)finish?.(a,d,cancel)
 }
 return {
  action(a,k,el,e){
   if(a.s.drag)return;
   if(e.detail&&a.s.swallow){a.s.swallow=false;return}
   return press?.(a,e,k,el)
  },
  on:{
   pointerdown(a,e){
    if(!e.isPrimary||e.button!==0||a.s.drag)return;
    a.s.swallow=false;
    const el=e.target.closest(target);
    if(!el||el.getAttribute('aria-disabled')==='true')return;
    a.s.drag={id:e.pointerId,left:e.clientX,top:e.clientY,rect:el.getBoundingClientRect(),unit:a.root.getBoundingClientRect().width};
    el.setPointerCapture(e.pointerId);a.root.classList.add('dragging');track(a,e)
   },
   pointermove:track,pointerup:(a,e)=>release(a,e),pointercancel:(a,e)=>release(a,e,true),
   lostpointercapture:(a,e)=>release(a,e,true),
   keydown(a,e){if(keys&&!a.s.drag&&e.key.startsWith('Arrow')){e.stopPropagation();e.preventDefault();keys(a,e.key.slice(5))}},
   ...on
  }
 }
}
