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
      api.cancel();
      for(const k of Object.keys(s))if(k!=='uid'&&k!=='live')delete s[k];
      s.n=0;root.style.cssText='';root.className='sc d-'+id;
      api.redraw();impl.mount?.(api);
    },
    destroy(){api.cancel();disposers.forEach(f=>f());disposers=[]}
  };
  activity.set(view,api);
  if(['glass','minimal','brutal','clay','editorial','swiss','mesh','pixel','ink','bauhaus','flat','vapor','mono','aurora','holo','cyber','blueprint','memphis','nordic','aero','paper','y2k'].includes(id)||byId.get(id).category==='motion')view.style.cursor='pointer';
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
const arrowPair=(left='上一个',right='下一个')=>icoBtn('ArrowLeft','prev',left)+icoBtn('ArrowRight','next',right);
const segs=(arr,n,cls='')=>'<div class="seg '+cls+'">'+arr.map((str,i)=>btn(str,'pick-'+i,'',n===i?'picked':'',n===i)).join('')+'</div>';
