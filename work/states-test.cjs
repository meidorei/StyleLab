// Exercise the states people see after clicking. The scene matrix separately checks all starting views.
const {launch,prep,readArtwork,url}=require('./common.cjs');
const expected=require('./expected.cjs');
const assert=require('node:assert/strict');

function exercise({width,sceneOverride}){
 const target=$('.lab-window',labHost),issues=[],palette=new Map(),scanned=new Set();
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 let count=0,readings=0,design,scene,step;
 const fault=(kind,...details)=>issues.push([design,scene,step,kind,...details]);
 const label=el=>el.className||el.dataset.op||el.dataset.task||el.tagName;
 const rgb=value=>{
  if(!palette.has(value)){
   ctx.clearRect(0,0,1,1);ctx.fillStyle=value;ctx.fillRect(0,0,1,1);
   palette.set(value,Array.from(ctx.getImageData(0,0,1,1).data));
  }
  return palette.get(value);
 };
 const mix=(a,b,t)=>a.map((n,i)=>i===3?255:Math.round(n*t+b[i]*(1-t)));
 const light=c=>luminance('#'+c.slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join(''))+.05;
 // Composite solid surfaces only. Image, mask and gradient backgrounds need a rendered visual check.
 function textContrast(el){
  if(el.closest('svg,:disabled,[aria-hidden=true]')||![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;
  const css=getComputedStyle(el),layers=[];
  let bg,opacity=1;
  for(let parent=el;parent&&parent!==target;parent=parent.parentElement){
   const style=getComputedStyle(parent);
   if(style.backgroundImage!=='none'||style.textShadow!=='none'||style.maskImage!=='none')return;
   const col=rgb(style.backgroundColor);
   opacity*=Number(style.opacity);
   if(col[3]===255){bg=col;break}
   if(col[3])layers.push(col);
  }
  if(!bg)return;
  for(const c of layers.reverse())bg=mix(c,bg,c[3]/255);
  const fg=rgb(css.color),a=light(mix(fg,bg,opacity*fg[3]/255)),b=light(bg);
  const ratio=Math.max(a/b,b/a),large=parseFloat(css.fontSize)>=(Number(css.fontWeight)>=700?18.66:24);
  readings++;
  if(ratio<(large?3:4.5))fault('contrast',label(el),el.textContent.trim().slice(0,22),ratio.toFixed(2),fg.slice(0,3),bg.slice(0,3));
 }
 // A small weight or text color change by itself is easy to miss. Check for a
 // surface, outline, shadow or marker on the actual rendered selector.
 function tabAppearance(el){
  const s=getComputedStyle(el);
  const marker=pseudo=>{
   const p=getComputedStyle(el,pseudo);
   return p.display==='none'||p.content==='none'?'':[p.content,p.background,p.border,p.boxShadow];
  };
  const frame=['borderTop','borderRight','borderBottom','borderLeft','outline'].map(side=>
   s[side+'Style']==='none'||!parseFloat(s[side+'Width'])?'':s[side]);
  return JSON.stringify([s.background,frame,s.boxShadow,s.textDecorationLine,marker('::before'),marker('::after')]);
 }
 function checkTabs(host){
  for(const group of $$('.pd-tabs[data-switch]',host)){
   if(!group.getClientRects().length)continue;
   const pressed=$$('button[aria-pressed=true]',group);
   if(pressed.length!==1){fault('selected tab count',group.dataset.switch,pressed.length);continue}
   const face=tabAppearance(pressed[0]);
   if($$('button[aria-pressed=false]',group).some(el=>tabAppearance(el)===face)){
    fault('selected tab has no visual marker',group.dataset.switch);
   }
  }
 }
 function check(name,selector){
  step=name;count++;
  const host=target.firstElementChild;
  checkTabs(host);
  if(selector&&!$(selector,host))fault('missing',selector);
  if(scene==='books')for(const cover of $$('.pd-cover[data-jacket=figure]',host)){
   const photo=$('.lab-art',cover).getBoundingClientRect(),title=$('strong',cover).getBoundingClientRect();
   if(title.top<photo.bottom+4)fault('book title touches photo',cover.dataset.volume);
  }
  if(Math.abs(host.getBoundingClientRect().width-width)>1)fault('width',host.clientWidth);
  if(/undefined|NaN|\[object Object\]/.test(host.textContent))fault('invalid content');
  for(const el of $$('button,input,textarea,summary',host)){
   if(!el.getAttribute('aria-label')&&!el.title&&!el.labels?.length&&!el.textContent.trim())fault('name',label(el));
   if(el.hasAttribute('aria-controls')&&!document.getElementById(el.getAttribute('aria-controls')))fault('missing controlled element',el.outerHTML.slice(0,120));
  }
  for(const el of $$('*',host)){
   if(el.namespaceURI!=='http://www.w3.org/1999/xhtml'||!el.getClientRects().length)continue;
   const css=getComputedStyle(el);
   // Images crop sprite sheets and zoomed photos. The lamp drawing and checkbox hit area
   // extend beyond their decorative primitives. Their enclosing rows must still fit.
   const art=el.matches('.lab-art,.shop-image.is-zoomed,.task-done')||el.closest('.lamp-model');
   if(!art&&el.clientWidth&&el.scrollWidth>el.clientWidth+2&&!el.matches('input,textarea')&&css.overflowX!=='auto'&&css.textOverflow!=='ellipsis'){
    fault('overflow',label(el),el.clientWidth,el.scrollWidth,el.innerText.slice(0,24));
   }
   textContrast(el);
  }
 }
 const action=(op,key,attribute='op')=>{
  const selector=`[data-${attribute}="${op}"]${key==null?'':`[data-${attribute==='task'?'id':'key'}="${key}"]`}`;
  const button=$(selector,target);
  if(!button||button.disabled)throw Error([design,scene,step,'missing action',selector].join(' '));
  button.click();
 };
 const field=(name,value)=>{
  const el=$(`[data-field="${name}"]`,target);
  el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));
 };
 const task=(op,id)=>action(op,id,'task');
 const long='旅途 & <笔记> '+ '计划'.repeat(12);
 target.style.cssText=`width:${width}px;max-width:none;min-width:${width}px;flex:none`;
 for(const [id,style]of designs){
  stopProduct();sessions.clear();
  design=id;scene=sceneOverride||style.scene;step='initial';scanned.add(id);
  Object.assign(labState,{theme:id,scene,mode:'list',view:'all',tasks:initialTasks.map(t=>({...t})),expanded:null,selected:1,add:false,draft:'',removed:null,pending:null,deletion:'undo'});
  target.innerHTML=productHTML();mountProduct();
  switch(scene){
   case 'wallet':
    action('account',0);action('money',0);check('expense','.pd-transaction[data-expanded=true] .pd-receipt');
    if($$('.pd-balance-change b',target).map(el=>el.textContent).join('/')!=='¥5,646/¥5,608')fault('balance');
    action('filter',1);action('money',1);check('income','.pd-transaction[data-flow=in] .pd-receipt');
    action('flip');check('reverse','.pd-ledger-basis');
    action('hide');check('private','.pd-balance-change');
    if(/¥[\d,]+/.test(target.innerText)||target.innerHTML.includes('3,200'))fault('exposed balance');
    action('account',2);action('filter',2);check('empty','.pd-ledger .pd-empty');
    action('reveal');action('outgoing',0);check('other account','.pd-transaction[data-flow=out]');break;
   case 'journal':
    action('shelf');check('reading suggestion','.pd-saved');action('shelf');
    action('page',5);action('save');action('read');check('reading','.pd-story blockquote');
    action('photo');check('enlarged photo','.pd-contact figcaption');action('photo');
    action('shelf');check('single article','.pd-saved .pd-index-text');action('shelf');
    action('page',2);action('save');action('shelf');check('saved','.pd-saved .pd-index-text');break;
   case 'books':
    action('filter',1);check('empty','.pd-first-book [data-op=resume]');
    action('resume',0);action('goto',2);action('back');action('resume',0);
    if(session().at[0]!==2)fault('lost place');action('back');action('filter',0);
    action('book',0);action('goto',1);action('mark');action('size',19);
    check('reader','[data-op=goto][aria-pressed=true] .filled');
    action('back');check('resume','.pd-resume');action('filter',1);check('bookmarks','.pd-book-ref');
    action('book',0);if(session().at[0]!==1)fault('bookmark');
    action('goto',2);action('finish');check('finish','.pd-finish [data-op=excerpt]');
    if(!$('.pd-finish [data-op=goto][data-key="1"]',target))fault('lost mark at end');break;
   case 'tickets':
    action('show',2);action('time',2);action('count',2);check('time','[data-op=time][aria-pressed=true]');
    action('reserve');check('reservation','.pd-stub .pd-admit');
    if(!/16:30.*2 人.*¥96/s.test($('.pd-admit',target).textContent))fault('ticket total');
    action('reverse');check('route','.pd-visit');if(!$('.pd-visit li',target).textContent.includes('16:30'))fault('admission time');
    action('edit');if(!$('[data-op=time][data-key="2"][aria-pressed=true]',target))fault('time changed');
    action('time',0);check('editing ticket','[data-op=cancel]');action('cancel');
    if(!$('.pd-admit',target).textContent.includes('16:30'))fault('original ticket');break;
   case 'shop':
    action('catalog');action('group',4);check('empty likes','.shop-empty .shop-picks');
    action('group',0);action('item',0);
    action('cart');check('suggestions','.shop-picks');
    action('back');action('item',0);action('spec');action('zoom');action('heart');check('specification','#shop-material');
    action('add');action('catalog');action('group',4);check('likes','.shop-thumb');
    action('item',0);action('cart');action('more',0);check('cart','.shop-total');
    action('wrap',1);field('wish',long);check('gift','.shop-message');
    action('pay');check('paid','.shop-confirm .shop-purchased');
    if($('.shop-note',target)?.textContent!==long)fault('gift note');
    if(!$('.shop-confirm',target).textContent.includes('738'))fault('cart total');break;
   case 'sound':case 'cinema':{
    action('filter',1);check('picks','.pd-pick-list');
    action('collect',2);check('one favorite','[data-op=track][data-key="2"] .pd-picked');
    action('collect',1);action('collect',3);check('several favorites','.pd-saved-set [data-op=track]');
    action('filter',0);action('track',2);field('position',12);check('selected','.pd-now');
    if(scene==='sound'){
     action('parts');check('passages','.pd-passages [aria-pressed=true]');
     field('volume',34);action('mute');check('mute','[data-op=mute][aria-pressed=true]');
     action('mute');if(session().volume!==34)fault('volume');
    }
    if(scene==='cinema'&&!$('.pd-chapters',target)){
     action('frames');check('chapters','.pd-chapters [aria-pressed=true]');
    }
    if(scene==='cinema'&&$('[data-field=caption]',target)){
     field('caption','这是一条本地留言');$('[data-form=comment]',target).requestSubmit();
     field('position',0);action('replay');check('replay','.pd-film-line');
     if(session().at!==12)fault('timestamp');
    }
    break;
   }
   case 'feed':
    if($('.post-tiles',target)){
     for(let n=0;n<6;n++)action('mark',n);
     action('filter',2);
     for(let n=6;n>=2;n--){
      check('saved tiles '+n,n===2?'.post-compare':'.post-wall');
      const wall=$('.post-tiles',target),edges=wall.getBoundingClientRect();
      const cards=Array.from(wall.children,el=>el.getBoundingClientRect());
      if(cards.length!==n)fault('tile count',cards.length);
      // A short masonry list used to leave an entire column or its lower half empty.
      for(const x of [edges.left+2,edges.right-2])for(const y of [edges.top+2,edges.bottom-2]){
       if(!cards.some(r=>r.left<=x&&r.right>=x&&r.top<=y&&r.bottom>=y))fault('empty corner',x,y);
      }
      if(n===2&&$$('.post-ribbon button',target).length!==10)fault('swatches');
      action('mark',n-1);
     }
     action('mark',0);
    }
    action('filter',2);check('empty','.post-discover');
    action('mark',0);action('post',0);action('heart',0);action('follow',0);
    field('reply',long);$('[data-form=reply]',target).requestSubmit();
    check('comments','.post-reply.is-mine');
    if(!$('.post-reply.is-mine',target).textContent.includes(long))fault('literal comment');
    field('reply','保留的草稿');action('editComment',1);check('edit comment','.post-reply.is-editing');
    if($('[data-field=reply]',target).value!==long)fault('editor text');
    action('removeComment',1);action('restoreComment');
    if($('[data-field=reply]',target).value!=='保留的草稿')fault('unsent draft');
    action('photo');action('tone',4);check('sampled photo','.post-lightbox .post-sample');
    if($('.post-swatch code',target).textContent!=='#BAA18C')fault('sample value');
    if(getComputedStyle($('.post-lightbox .lab-art',target)).filter!=='none')fault('filtered swatch source');
    action('back');check('saved','[data-op=mark][aria-pressed=true]');
    if($('.post-single .post-extract p',target)?.textContent!==long)fault('missing saved comment');break;
   case 'chat':
    if($('.bot',target)){
     action('seed',0);check('palette','.chat-palette.is-named');
     action('seed',1);check('response','.chat-source');
     action('seed',3);check('typography','.chat-types [style]');
     if($$('.chat-types>span',target).length!==3)fault('type samples');
    }else{
     action('room',0);field('message',long);action('room',2);check('draft','.has-draft');
     action('room',0);if($('[data-field=message]',target).value!==long)fault('lost draft');
     $('[data-form=chat]',target).requestSubmit();check('reply','.chat-line.mine');
    }
    break;
   case 'notes':
    action('doc',0);action('bold');action('number');check('numbered','.doc-readable p i');
    action('new');action('preview');check('empty','.doc-empty');
    action('write');field('title',long);field('body',long+'\n第二段');
    action('preview');check('preview','.doc-readable h2');
    if($('.heavy-text,.line-numbers',target))fault('format leak');
    action('doc',0);if(!$('.heavy-text.line-numbers',target))fault('lost format');
    action('new');action('template',2);check('template','.doc-numbering p i');
    if($$('.doc-numbering i',target).length!==3)fault('template numbering');break;
   case 'canvas':
    action('shape',3);action('color',2);field('turn',180);field('scale',45);
    check('palette','[data-op=color][aria-pressed=true] .ico');
    if($$('.poster-inks button',target).length!==4)fault('palette roles');
    action('visible');check('hidden','[data-op=visible][aria-pressed=false]');
    action('restore');check('restored','[data-transform=turn]');break;
   case 'report':
    action('metric',1);action('period',2);field('point',1);
    check('chart tracking','.pd-rows [data-op=row][aria-pressed=true]');
    if($('.pd-dateband b',target).textContent!=='06.02'||!$('.pd-rows [aria-pressed=true][data-op=row]',target)?.textContent.includes('06.02'))fault('day mismatch');
    action('peak');check('low','[data-op=peak][aria-pressed=true]');
    if($('[data-op=peak]',target).dataset.key!==$('[data-field=point]',target).value)fault('extreme day mismatch');
    action('graph',1);action('rows');action('column',2);action('date');action('row',3);
    check('bar selection','.pd-rows [aria-pressed=true] .pd-cell');
    if($$('[data-op=row]',target).length!==30||!$('.pd-chart rect.is-point',target))fault('series');break;
   case 'guide':
    action('to',0);action('mode',2);check('route','.pd-stops [aria-pressed=true] .stop-distance');
    action('trip');check('steps','.pd-route-steps');action('leg',2);check('last turn','.pd-turns [aria-pressed=true]');
    if($('.pd-leg-mark',target).textContent!=='03')fault('map leg');
    action('trip');check('arrived','.pd-itinerary');break;
   case 'home':
    action('room',2);check('off','.lamp-toggle[aria-pressed=false]');
    action('hue',1);field('level',100);
    if($('.jelly-fixture',target)){action('duration',15);check('duration','[data-op=duration][data-key="15"][aria-pressed=true]')}
    else action('fan');
    action('auto');check('timer','[data-op=auto][aria-pressed=true]');
    if($('.pd-level',target).textContent!=='100%')fault('brightness');break;
   case 'quiz':
    for(let j=0;j<4;j++){
     action('answer',j%3);check('answer'+j,'.quiz-why');
     action('next');
    }
    check('score','.pd-review[open]');
    if($$('.pd-review',target).length!==4)fault('review');
    $('.pd-review:not([open]) summary',target).click();check('rationale','.pd-review[open]>div');
    action('retry');check('practice mistakes','[data-op=answer]');break;
   case 'tasks':
    for(const mode of ['list','grid','board','split']){
     Object.assign(labState,{mode,expanded:null,view:'all'});
     replaceLabProduct(null,false);
     task(mode==='split'?'select':'inspect',2);check(mode,'#task-detail-2 .task-stages');
     const note=$('[data-note="2"]',target);
     if(mode==='list'){note.value=long;note.dispatchEvent(new Event('input',{bubbles:true}))}
     if(note.value!==long)fault('lost task note');
    }
    labState.deletion='confirm';task('delete',2);check('confirm','.task-alert');
    task('cancel-del');labState.deletion='undo';task('delete',2);check('undo','.task-snack');task('restore');
    if(labState.tasks[1].note!==long)fault('restore note');
    if(!document.activeElement.matches('[data-task=select][data-id="2"]'))fault('restore focus');
    task('add');task('group',2);check('new task','.task-groups [aria-pressed=true]');break;
   default:{
    const model=exhibits.get(scene);
    if(!model)throw Error('Untested scene '+scene);
    const start=session(scene).i;
    for(let i=0;i<model.count;i++){
     action('cycle');check('edition '+i,'.ex-picture');
     if(session(scene).i!==(start+i+1)%model.count)fault('edition selection');
    }
    const tool=$('.ex-tools [data-op]:not([aria-pressed=true])',target);
    if(!tool)fault('missing main action');else{tool.click();check('operate','.ex-tools')}
    for(const range of $$('input[type=range]',target)){field(range.dataset.field,range.max);check('range max','.ex-picture')}
    break;
   }
  }
 }
 stopProduct();
 return {count,readings,styles:scanned.size,issues};
}

(async()=>{
 const browser=await launch(),errors=[];
 try{
  const p=await prep(browser,1440,1000,{reducedMotion:'reduce'});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('requestfailed',r=>errors.push([r.url().slice(0,150),r.failure()?.errorText]));
  await p.goto(url+'#lab');await p.waitForSelector('#lab .lab-window');
  assert.equal((await readArtwork(p)).length,expected.media);
  const all=process.argv.includes('--all-scenes');
  const sceneIds=all?await p.evaluate(()=>Object.keys(scenes)):[null];
  const widths=all?[900,341]:[1000,672,345,280];
  if(all)assert.equal(sceneIds.length,expected.scenes);
  let checked=0;
  for(const sceneOverride of sceneIds)for(const width of widths){
   const {count,readings,styles,issues}=await p.evaluate(exercise,{width,sceneOverride});
   console.log(sceneOverride||'default',width,{styles,count,readings,failures:issues.length});
   assert.equal(styles,expected.categories.visual);
   checked+=count;
   if(issues.length)errors.push([sceneOverride,width,issues.slice(0,24)]);
  }
  console.log(checked,'interactive views checked across',widths.length,'widths');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
