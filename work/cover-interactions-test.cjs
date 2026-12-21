const {launch,prep,readArtwork}=require('./common.cjs');
const assert=require('node:assert/strict');

// Exercise the controls in each edition, including the panels opened by the first action.
function exerciseCovers(){
 const cards=$$('#gallery .sample:has(.mc)');
 const issues=[];
 let count=0;
 function check(frames,step){
  for(const card of frames){
   const id=card.dataset.scene,win=$('.mc-window',card),r=win.getBoundingClientRect();
   if($('.mc-expand .ico,.mc-change .ico,.mc-print input,.mc-tile .ico',card))issues.push([id,step,'utility overlay']);
   if(/NaN|undefined|\[object Object\]/.test(win.innerHTML))issues.push([id,step,'bad data']);
   for(const el of $$('button,input,strong,small,p,output,code,time',win)){
    const b=el.getBoundingClientRect();
    if(!b.width)continue;
    if(b.top<r.top-1||b.bottom>r.bottom+1||b.left<r.left-1||b.right>r.right+1)
     issues.push([id,step,el.dataset.act||el.textContent.slice(0,10),'clipped']);
   }
  }
 }
 const max=Math.max(...Object.values(sceneSamples).map(s=>s.count));
 for(let i=0;i<max;i++){
  const frames=cards.filter(card=>i<sceneSamples[byId.get(card.dataset.scene).design.scene].count);
  if(i)for(const card of frames)$('[data-act=next]',card).click();
  for(const card of frames){
   const id=card.dataset.scene,scene=byId.get(id).design.scene;
   const click=act=>$(`[data-act="${act}"]`,card).click();
   const press=(act,key)=>$(`[data-act="${act}"]`,card).dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
   const slide=(key,value)=>{
    const range=$(`[data-adjust-cover="${key}"]`,card);
    range.value=value;
    range.dispatchEvent(new Event('input',{bubbles:true}));
    if(!range.isConnected||+range.value!==value)issues.push([id,i,'lost range',key]);
   };
   const expected=(ok,what)=>{if(!ok)issues.push([id,i,what])};
   count++;
   switch(scene){
    case 'home':
     if($('.lamp-dimmer',card))slide('light',24);
     else{
      press('brightness','Home');click('brightness');press('brightness','ArrowLeft');
      expected(!$('input',card),'unexpected light track');
     }
     expected($('.mc-bright strong',card).textContent==='24%'&&$('.mc-lamp',card).style.getPropertyValue('--power')==='0.24','brightness');
     click('preview');click('preview');click('hue');
     expected($('.mc-lamp',card).dataset.lit==='true'&&$('.mc-bright strong',card).textContent==='24%'&&(!$('input',card)||$('input',card).value==='24'),'restore light');
     break;
    case 'cinema':
     expected(!$('input',card),'unexpected film track');
     click('rewind');
     expected($('time',card).textContent==='00:15 / 00:18','previous frame wraps');
     press('frame','ArrowLeft');press('frame','ArrowLeft');
     expected($('time',card).textContent==='00:09 / 00:18','seek back two frames');
     click('frame');
     expected($('time',card).textContent==='00:12 / 00:18','seek frame');
     break;
    case 'sound':
     slide('seek',12);
     expected($('time',card).textContent==='00:12','seek audio');
     click('preview');click('preview');
     break;
    case 'canvas':
     for(const key of ['Home','ArrowRight','ArrowRight','ArrowDown'])
      $('.mc-print',card).dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
     expected(!!$('g[transform*="rotate(30)"]',card)&&!!$('g[transform*="scale(0.9)"]',card),'poster transform');
     break;
    case 'report':
     click('preview');
     if($('.mc-plot',card))slide('day',4);else click('day-11');
     expected($('.mc-data span',card).textContent.includes($('.mc-plot',card)?'06.21':'06.28'),'selected day');
     break;
    case 'feed':
     if($('.mc-tile',card))$('.mc-tile',card).click();
     click('palette');click('tone-3');
     expected($('code',card).textContent===postColors[previewIndex(byId.get(id),i)][3][3],'swatch');
     break;
    case 'notes':
     click('preview');click('layout');
     expected($('.mc-document',card).dataset.wide==='true','wide article');
     break;
    case 'journal':case 'shop':
     click('zoom');break;
    case 'books':
     click('preview');click('chapter');break;
    case 'wallet':
     click('preview');click('entry');break;
    case 'tickets':
     click('preview');click('time');click('more');
     expected($('.mc-go',card).textContent.includes('¥'+2*exhibitions[previewIndex(byId.get(id),i)][6]),'ticket total');
     break;
    case 'guide':
     click('leg');click('leg');
     expected($('.mc-travel strong',card).textContent===routeSteps[previewIndex(byId.get(id),i)][1],'route step');
     break;
    case 'quiz':click('preview');break;
    case 'chat':click('preview');click('variant');break;
    case 'tasks':
     for(const el of $$('[data-phase]',card))el.click();
     expected($('progress',card).value===$$('[data-phase="2"]',card).length,'task count');
     break;
    default:throw Error(scene);
   }
  }
  check(frames,i+' opened');
  for(const card of frames){
   const click=act=>$(`[data-act="${act}"]`,card).click();
   switch($('.mc',card).dataset.mini){
    case 'journal':click('zoom');click('preview');break;
    case 'shop':
     click('zoom');click('preview');click('more');
     if(!$('.mc-go',card).textContent.includes(numeric(shopGoods[previewIndex(byId.get(card.dataset.scene),i)][3]*2)))issues.push([card.dataset.scene,i,'subtotal']);
     break;
    case 'guide':click('leg');break;
    case 'quiz':click('answer-1');break;
    case 'books':click('chapter');break;
    case 'feed':click('close-palette');break;
    case 'wallet':
     click('preview');
     if(i===0)click('hide');
     if($('.mc-wallet strong',card).textContent!=='¥••••')issues.push([card.dataset.scene,i,'account privacy']);
     click('preview');
     if(/\d/.test($('.mc-ledger strong',card).textContent+$('.mc-ledger small',card).textContent))issues.push([card.dataset.scene,'hidden amounts']);
     break;
    case 'report':click('preview');break;
   }
  }
  check(frames,i+' detail');
 }
 return {cards:cards.length,count,issues:issues.slice(0,30)};
}
async function checkGestures(p){
 p.setDefaultTimeout(6000);
 const card=id=>p.locator('#gallery [data-card="'+id+'"]');
 const act=(id,key)=>card(id).locator('[data-act="'+key+'"]');
 const drag=async(target,start,end)=>{
  await target.evaluate(e=>e.scrollIntoView({block:'center'}));
  const box=await target.boundingBox();
  const at=(x,y)=>[box.x+box.width*x,box.y+box.height*y];
  await p.mouse.move(...at(...start));await p.mouse.down();
  await p.mouse.move(...at(...end),{steps:8});
  await p.mouse.up();
 };
 await p.setViewportSize({width:1366,height:880});
 await p.click('[data-cat=visual]');
 const url=p.url();
 const print=card('figma').locator('.mc-print');
 const geometry=()=>card('figma').locator('.mc-geometry').textContent();
 await print.press('Home');
 await print.click();
 await act('figma','size').click();
 assert.match(await geometry(),/^45°\s*\/\s*75%$/);
 await act('figma','size').press('Enter');
 assert.match(await geometry(),/^45°\s*\/\s*55%$/);
 await print.press('ArrowRight');
 assert.equal(parseFloat(await geometry()),60);
 await print.press('Home');
 assert.match(await geometry(),/^0°\s*\/\s*95%$/);
 await print.click();
 assert.equal(parseFloat(await geometry()),45);
 await act('figma','next').click();
 assert.match(await card('figma').locator('.mc-change').innerText(),/阶梯/);
 const corner=print.locator('[data-transform=scale]').first();
 await drag(corner,[.5,.5],[1.5,1.5]);
 assert.ok(parseFloat((await geometry()).split('/')[1])<85);
 assert.equal(parseFloat(await geometry()),12);
 const stock=()=>card('figma').locator('.mc-canvas').evaluate(el=>el.style.getPropertyValue('--stock'));
 const beforeInk=await stock(),beforeSize=await geometry();
 await act('figma','ink').click();
 assert.notEqual(await stock(),beforeInk);
 assert.equal(await geometry(),beforeSize);
 await act('figma','origin').click();
 assert.match(await geometry(),/^12°\s*\/\s*95%$/);
 const photo=act('candy','zoom');
 await act('candy','next').click();
 await photo.hover();
 assert.equal(await photo.locator('.lab-art').evaluate(el=>getComputedStyle(el).scale),'none');
 assert.ok(await card('candy').locator('.mc-goods').isVisible());
 await photo.click();
 assert.ok(await card('candy').locator('.mc-full-photo').isVisible());
 await photo.click();
 assert.ok(await card('candy').locator('.mc-goods').isVisible());
 const gradient=act('mesh','next');
 const step=id=>card(id).locator('.sc').getAttribute('data-step');
 await drag(gradient,[.2,.55],[.67,.33]);
 assert.equal(await step('mesh'),'0');
 assert.ok(Math.abs(await gradient.evaluate(el=>parseFloat(el.parentElement.style.getPropertyValue('--flow-x')))-67)<2);
 await gradient.click();
 assert.equal(await step('mesh'),'1');
 const stack=act('isometric','more');
 await stack.click();await stack.click();
 assert.equal(await stack.locator('..').locator('svg g').count(),5);
 await stack.press('ArrowDown');
 assert.match(await card('isometric').locator('.iso-tools').textContent(),/04/);
 await act('riso','plus').click();
 assert.equal(await act('riso','minus').textContent(),'2 mm');
 await act('riso','minus').click();
 assert.equal(await act('riso','minus').textContent(),'1 mm');
 await act('riso','plus').press('ArrowLeft');
 assert.equal(await act('riso','minus').textContent(),'0 mm');
 const lamp=card('skeuo-dark');
 await drag(lamp.locator('.lamp-dimmer'),[.5,.18],[.83,.5]);
 assert.ok(Math.abs(+await lamp.locator('input').inputValue()-82)<=2);
 await lamp.locator('input').press('Home');
 assert.equal(await lamp.locator('.mc-lamp').getAttribute('data-lit'),'false');
 await act('skeuo-dark','brightness').click();
 assert.equal(await lamp.locator('input').inputValue(),'25');
 await act('skeuo-dark','brightness').click();
 assert.equal(await lamp.locator('input').inputValue(),'50');
 const jelly=card('jelly'),shade=act('jelly','preview');
 const light=()=>jelly.locator('.mc-bright strong').innerText();
 const hue=()=>jelly.locator('.mc-lamp').evaluate(el=>el.style.getPropertyValue('--lamp'));
 assert.equal(await jelly.locator('.mc').getAttribute('data-mini'),'home');
 assert.doesNotMatch(await jelly.innerText(),/设计练习|答题|设计小课/);
 assert.equal(await light(),'68%');
 await drag(shade,[.55,.45],[.25,.45]);
 assert.ok(Math.abs(parseInt(await light())-39)<=1);
 assert.equal(await shade.getAttribute('aria-pressed'),'true');
 await shade.press('End');await shade.press('ArrowLeft');
 assert.equal(await light(),'95%');
 await shade.press('Space');assert.equal(await light(),'0%');
 await shade.press('Enter');assert.equal(await light(),'95%');
 const warm=await hue();
 await act('jelly','hue').click();
 assert.notEqual(await hue(),warm);
 const tint=await hue();
 for(let i=0;i<3;i++)await act('jelly','next').click();
 assert.equal(await light(),'95%');assert.equal(await hue(),tint);
 const wallet=card('stripe');
 await wallet.locator('.mc-wallet strong').click();
 assert.ok(await wallet.locator('.mc-ledger').isVisible());
 assert.equal(await wallet.locator('.sc').getAttribute('data-step'),'0');
 await act('stripe','preview').click();
 await act('stripe','hide').click();
 assert.equal(await wallet.locator('.mc-wallet strong').textContent(),'¥••••');
 const sticker=act('maximal','pick-0');
 await drag(sticker,[.5,.5],[.12,.6]);
 const offset=()=>sticker.evaluate(el=>parseFloat(el.style.translate));
 const x=await offset();
 assert.ok(x<0);
 await sticker.press('ArrowLeft');
 assert.ok(await offset()<x);
 await act('organic','brew').press('Enter');
 assert.ok(await card('organic').locator('.tea-cup').isVisible());
 await act('luxury','cap').press('Space');
 assert.equal(await act('luxury','cap').getAttribute('aria-pressed'),'true');
 await p.setViewportSize({width:390,height:844});
 const touch=await p.context().newCDPSession(p);
 async function swipe(el,dx,dy){
  await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  await p.waitForTimeout(180);
  const box=await el.boundingBox();
  const point=i=>[{x:box.x+box.width/2+dx*i/8,y:box.y+box.height/2+dy*i/8}];
  const send=(type,touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints});
  await send('touchStart',point(0));
  for(let i=1;i<=8;i++)await send('touchMove',point(i));
  await send('touchEnd',[]);
  // Chromium can consume the next tap as a fling cancel after a touch swipe.
  await p.waitForTimeout(480);
 }
 await print.press('Home');
 await tapCard(print);
 await act('figma','size').tap();
 assert.match(await geometry(),/^45°\s*\/\s*75%$/);
 await swipe(gradient,60,0);
 assert.equal(await step('mesh'),'1');
 await tapCard(photo);
 assert.ok(await card('candy').locator('.mc-full-photo').isVisible());
 await photo.tap();
 assert.ok(await card('candy').locator('.mc-goods').isVisible());
 await tapCard(act('netflix','frame'));
 assert.match(await card('netflix').locator('time').textContent(),/^00:03/);
 await act('netflix','rewind').tap();
 assert.match(await card('netflix').locator('time').textContent(),/^00:00/);
 await tapCard(act('apple','brightness'));
 assert.equal(await card('apple').locator('.mc-bright strong').textContent(),'75%');
 await tapCard(card('spotify').locator('.mc-music strong'));
 assert.equal(await step('spotify'),'1');
 assert.equal(await act('spotify','preview').getAttribute('aria-pressed'),'false');
 await act('spotify','next').tap();
 assert.equal(await step('spotify'),'2');
 // Let the scroll settle before tapping the next group on a small viewport.
 async function tapCard(target){
  await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await p.waitForTimeout(200);
  await target.tap();
 }
 await tapCard(act('red','tile-1'));
 await act('red','palette').tap();
 await act('red','tone-4').tap();
 assert.equal(await card('red').locator('code').textContent(),'#DEC2B3');
 await tapCard(act('duo','preview'));
 await act('duo','answer-0').tap();
 await act('duo','preview').tap();
 await act('duo','answer-1').tap();
 assert.match(await card('duo').locator('.mc-learn').innerText(),/答对了/);
 await swipe(shade,-60,0);
 const dim=await light();
 assert.ok(Math.abs(parseInt(dim)-61)<=1);
 await swipe(shade,0,-90);
 assert.equal(await light(),dim);
 await tapCard(shade);assert.equal(await light(),'0%');
 await shade.tap();assert.equal(await light(),dim);
 assert.equal(await hue(),tint);
 await tapCard(card('spotify').locator('.mc-wave input'));
 assert.ok(+await card('spotify').locator('input').inputValue()>10);
 await act('spotify','preview').tap();
 await p.waitForFunction(()=>document.querySelector('.d-spotify .mc-go').getAttribute('aria-pressed')==='true');
 await act('spotify','preview').tap();
 await touch.detach();
 assert.equal(p.url(),url);
 assert.equal(await p.locator('#detail[open]').count(),0);
 console.log('Pointer drag, keyboard and touch previews OK');
}
// Check an actual mouse pass with motion enabled. Sample the rendered object
// separately from the button that owns the hit area.
async function checkMouseFeedback(b){
 const p=await prep(b,1366,870,{reducedMotion:'no-preference'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addStyleTag({content:'#gallery .cover{content-visibility:visible!important}'});
 const checks=[
  ['candy','.mc-expand','.mc-expand .lab-art','scale'],
  ['mesh','.flow-field','.flow-field','opacity','::before'],
  ['figma','.mc-print','svg g:has(>[data-transform=turn])>g:first-child','animationName'],
  ['figma','[data-act=size]','svg g:has(>[data-transform=turn])>g:first-child','animationName'],
  ['spotify','.mc-hit','.mc-music .lab-art','scale'],
  ['stripe','.mc-wallet .mc-go','.mc-wallet','opacity','::before'],
  ['luxury','.bottle','.bottle i','translate'],
  ['china','.mc-hit','.mc-book>div:first-child','transform'],
  ['apple','.mc-hit','.lamp-model span','translate'],
  ['duo','.mc-learn','.mc-learn>svg','rotate'],
  ['jelly','.mc-hit','.lamp-model span','translate'],
  ['isometric','.iso-stack','svg g:last-child','translate'],
  ['pixel','.camp-sky','svg circle','scale']
 ];
 const settle=async root=>root.evaluate(async el=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  for(const animation of el.getAnimations({subtree:true}))if(animation instanceof CSSTransition)animation.finish();
 });
 for(const [id,control,art,prop,pseudo] of checks){
  const root=p.locator('#gallery .d-'+id);
  const target=root.locator(control);
  const state=()=>root.evaluate(el=>[el.dataset.step,el.textContent,...Array.from(el.querySelectorAll('input'),i=>i.value)]);
  const value=()=>root.locator(art).evaluate((el,[prop,pseudo])=>getComputedStyle(el,pseudo)[prop],[prop,pseudo]);
  await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const before=await value(),initial=await state();
  await target.hover();await settle(root);
  assert.notEqual(await value(),before,id+' hover '+prop);
  assert.deepEqual(await state(),initial,id+' hover changed the demo');
  await p.mouse.move(1,1);await settle(root);
  assert.equal(await value(),before,id+' hover did not clear');
 }
 const wave=p.locator('#gallery .d-spotify .mc-wave');
 await wave.hover();
 assert.equal(await wave.locator('.near-beat').count(),1);
 await p.mouse.move(1,1);
 assert.equal(await wave.locator('.near-beat').count(),0);
 const vapor=p.locator('#gallery [data-card=vapor]');
 await vapor.locator('.v-type [data-act=prev]').click();
 await vapor.locator('.card-name button').hover();
 await settle(vapor);
 assert.equal(await vapor.locator('.v-type b').textContent(),'Mirage');
 assert.equal(await vapor.locator('.cover input[type=range]').count(),0);
 assert.equal(await vapor.locator('.cover').evaluate(el=>el.scrollWidth-el.clientWidth),0);
 const material=p.locator('#gallery .d-material');
 await material.locator('.md-plus').click();
 await settle(material);
 assert.equal(await material.locator('.md-list button').count(),4);
 assert.ok(await material.evaluate(el=>{
  const button=el.querySelector('.md-plus');
  const row=el.querySelector('.md-list button:last-child').getBoundingClientRect();
  const minus=button.querySelector('.ico path').getBoundingClientRect();
  return row.right<button.getBoundingClientRect().left&&minus.width>minus.height;
 }),'The last row must clear the horizontal remove control');
 const paper=p.locator('#gallery .d-paper');
 await paper.locator('button').click();
 for(const [key,count] of [['ArrowRight',7],['ArrowLeft',14]]){
  for(let i=0;i<count;i++)await p.keyboard.press(key);
  await settle(paper);
  assert.ok(await paper.evaluate(el=>{
   const box=el.getBoundingClientRect();
   // Only the five paper sheets span the canvas. The nested cabin windows move
   // with the forest. Test both celestial bodies, including the actual crescent.
   const layers=Array.from(el.querySelectorAll('.paper-layers > path[fill]'));
   const inside=Array.from(el.querySelectorAll('.paper-layers > circle,.paper-moon,.paper-grove path[fill]'));
   return Math.abs(parseFloat(el.style.getPropertyValue('--pan')))===1&&layers.length===5&&
    inside.length===3&&inside.every(shape=>{
     const rect=shape.getBoundingClientRect();
     return rect.width>0&&rect.left>=box.left&&rect.right<=box.right&&rect.top>=box.top&&rect.bottom<=box.bottom;
    })&&layers.every(path=>{
     const layer=path.getBoundingClientRect();
     return layer.left<=box.left+.5&&layer.right>=box.right-.5;
    });
  }),key+' exposed a sheet edge or cropped the sun, crescent or cabin lights');
 }
 const lamp=p.locator('#gallery .d-bento-ui .mc-lamp');
 await lamp.locator('.mc-hit').click();
 await settle(lamp);
 assert.equal(await lamp.getAttribute('data-lit'),'false');
 assert.doesNotMatch(await lamp.locator('.lamp-model span').evaluate(e=>getComputedStyle(e).filter),/drop-shadow/);
 const stickers=p.locator('#gallery .d-maximal');
 await stickers.locator('.mx.three').click();
 await settle(stickers);
 assert.ok(await stickers.evaluate(el=>Array.from(el.querySelectorAll('.mx')).every(sticker=>{
  const box=sticker.getBoundingClientRect();
  return sticker.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
 })),'Raising the strip covered the center of another sticker');
 const book=p.locator('#gallery .d-weread');
 await book.locator('[data-act=read-book]').click();
 await book.locator('[data-act=chapter]').click();
 await book.locator('.mc-chapter').evaluate(async el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)));
 assert.equal(await book.locator('.mc-chapter>div:last-child').evaluate(el=>getComputedStyle(el).transform),'none');
 assert.match(await book.locator('.mc-chapter small').last().textContent(),/02 \/ 03/);
 await p.emulateMedia({reducedMotion:'reduce'});
 const flow=p.locator('#gallery .flow-field');
 await flow.hover();
 assert.equal(await flow.evaluate(el=>el.style.getPropertyValue('--aim-x')),'');
 assert.deepEqual(errors,[]);
 await p.close();
 console.log('Mouse feedback, state preservation and reduced motion OK');
}
(async()=>{
 const b=await launch();
 try{
  const errors=[];
  const p=await prep(b,1366,870,{reducedMotion:'reduce',hasTouch:true});
  p.on('pageerror',e=>errors.push(e.message));
  await readArtwork(p);
  await p.addStyleTag({content:'#gallery .cover{content-visibility:visible!important}'});
  for(const width of [1366,390,320]){
   await p.setViewportSize({width,height:870});
   await p.click('[data-cat=visual]');
   const result=await p.evaluate(exerciseCovers);
   console.log(width,result);
   assert.equal(result.cards,135);
   assert.equal(result.count,518);
   assert.deepEqual(result.issues,[]);
   assert.deepEqual(errors,[]);
  }
  await checkGestures(p);
  assert.deepEqual(errors,[]);
  await p.close();
  await checkMouseFeedback(b);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
