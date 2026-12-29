const {launch,prep}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const browser=await launch();try{
 for(const width of [1380,390]){
  const p=await prep(browser,width,870);p.setDefaultTimeout(6000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.evaluate(()=>{window.copies=[];Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copies.push(t)}})});
  const box=id=>p.locator('#gallery .d-'+id);
  const button=(id,a)=>box(id).locator(a?'[data-act="'+a+'"]':'button').first();
  const click=(id,a)=>button(id,a).click();
  const step=async(id,n)=>assert.equal(await box(id).getAttribute('data-step'),String(n),id);
  const seen=async(id,pattern)=>assert.match(await box(id).innerText(),pattern,id);
  const input=id=>box(id).locator('input').first();
  const drag=async (id,from,to)=>{
   const el=button(id);await el.evaluate(e=>e.scrollIntoView({block:'center'}));
   const rect=await el.boundingBox();
   const pos=([x,y])=>[rect.x+x*rect.width,rect.y+y*rect.height];
   await p.mouse.move(...pos(from));await p.mouse.down();await p.mouse.move(...pos(to),{steps:8});await p.mouse.up();
  };
  await p.click('[data-cat=ux]');
  await click('ink-switch');await step('ink-switch',1);await seen('ink-switch',/开/);
  await input('detent').press('End');await seen('detent',/100/);
  const dial=box('detent').locator('.mc-knob');
  await dial.evaluate(el=>el.scrollIntoView({block:'center'}));
  const d=await dial.boundingBox();
  await p.mouse.click(d.x+d.width*.5,d.y+d.height*.1);
  await seen('detent',/50/);
  assert.equal(await dial.locator('i.lit').count(),6);
  assert.equal(await p.locator('#detail[open]').count(),0);
  assert.ok(await input('detent').evaluate(el=>el===document.activeElement));
  await input('detent').press('ArrowRight');await seen('detent',/60/);
  assert.equal(await input('detent').getAttribute('aria-valuetext'),'60%');
  await click('odometer','plus');await seen('odometer',/10/);await click('odometer','minus');await seen('odometer',/09/);
  await click('leaf-tabs','pick-2');await seen('leaf-tabs',/雨落京都/);
  await click('strike','1');await seen('strike',/2 \/ 3/);
  await click('rating','surface');await click('rating','pick-5');await seen('rating',/非常满意/);
  assert.ok(await box('rating').locator('.stone-score [data-act=pick-5][aria-pressed=true]').isVisible());
  await input('notches').press('Home');await seen('notches',/关闭/);
  const max=await box('notches').locator('.mc-scale span').last().boundingBox();
  await p.mouse.click(max.x+max.width/2,max.y+max.height/2);await seen('notches',/5 档/);
  await input('strength').fill('tiny');await step('strength',1);
  await click('strength');await seen('strength',/简单/);
  await input('chips').fill('<a>');await input('chips').press('Enter');await seen('chips',/<a>/);await click('chips','rm-2');
  await click('plans','pick-1');await seen('plans',/合计\s*¥69/);
  await click('copy-morph');assert.equal(await p.evaluate(()=>window.copies.at(-1)),'#285647');
  await input('plane-send').fill('今天天气真好');await input('plane-send').press('Enter');
  await box('plane-send').getByText(/已模拟发送/).waitFor();await seen('plane-send',/今天天气/);
  const msg='明天一起去看展吗？记得带上你说的那本画册。';
  await input('plane-send').fill(msg);await click('plane-send','go');
  await box('plane-send').getByText(msg,{exact:true}).waitFor();
  await click('download-ring');await click('download-ring');await seen('download-ring',/继续下载/);await click('download-ring');
  await input('pin-shake').fill('4321');await step('pin-shake',2);await input('pin-shake').fill('1234');await seen('pin-shake',/验证通过/);
  await click('bell');await seen('bell',/已开启/);
  await click('magnet-grid');await step('magnet-grid',1);
  const pole=button('magnet-grid'),hotspot=()=>pole.evaluate(el=>{
   const dots=[...el.children],hot=dots.filter(e=>e.classList.contains('hot'));
   return hot.reduce((n,dot)=>n+dots.indexOf(dot)%13,0)/hot.length
  });
  await drag('magnet-grid',[.2,.2],[.9,.7]);assert.ok(await hotspot()>9);
  await pole.press('Enter');assert.ok(await hotspot()<9);
  await drag('jelly-pad',[.4,.5],[1.2,.2]);assert.ok(!await box('jelly-pad').evaluate(e=>e.classList.contains('dragging')));
  await drag('hue-orbit',[.5,.05],[.96,.5]);await seen('hue-orbit',/89°|90°|91°/);await button('hue-orbit').press('ArrowRight');
  await input('merge-drops').press('End');assert.equal(await box('merge-drops').evaluate(e=>e.style.getPropertyValue('--gap')),'25cqw');
  await drag('cord',[.7,.6],[.7,.92]);await step('cord',1);await click('cord');await step('cord',0);
  await click('coin');await seen('coin',/第 1 次/);
  await click('ripple-pad');assert.ok(await box('ripple-pad').locator('i').count());
  await click('bloom-toggle');await step('bloom-toggle',1);
  await drag('swipe-confirm',[.12,.5],[.45,.5]);await step('swipe-confirm',0);
  await drag('swipe-confirm',[.12,.5],[.94,.5]);await step('swipe-confirm',1);
  await click('swipe-confirm');await step('swipe-confirm',0);await button('swipe-confirm').press('Enter');await step('swipe-confirm',1);
  await drag('pull-refresh',[.4,.16],[.4,.85]);await box('pull-refresh').getByText('已更新 1 次').waitFor();
  await drag('elastic',[.5,.5],[.4,.2]);
  await click('domino','3');assert.equal(await box('domino').locator('.fallen').count(),5);
  await p.waitForTimeout(770);
  assert.ok(await box('domino').evaluate(el=>el.querySelector('button:last-child i').getBoundingClientRect().right<=el.getBoundingClientRect().right));
  await click('domino','2');await step('domino',0);
  await click('rocker');await step('rocker',1);
  await input('scrub').press('End');await seen('scrub',/01:00\s*\/\s*01:00/);
  await drag('snap-grid',[.5,.5],[.92,.1]);await seen('snap-grid',/第 1 行\s*·\s*第 5 列/);
  await button('snap-grid').press('ArrowDown');await seen('snap-grid',/第 2 行/);
  await click('radial-menu','open');await click('radial-menu','1');await seen('radial-menu',/文字/);
  await click('wizard','ans-1');await click('wizard','next');await click('wizard','paper-1');await click('wizard','next');
  await seen('wizard',/日照雪峰/);await seen('wizard',/10 × 10/);
  assert.ok(await button('wizard','pick-3').isDisabled());
  await click('wizard','next');await seen('wizard',/重新开始/);
  await click('breath-orb');await seen('breath-orb',/展开/);await click('breath-orb');await seen('breath-orb',/已暂停/);
  await box('download-ring').getByText(/已完成/).waitFor();
  console.log(width,'Controls and gestures, shared ratings and trip steps passed');
  await p.click('[data-cat=motion]');
  const meter=input('liquid-meter');
  for(const [key,value] of [['End',100],['ArrowDown',99],['Home',0]]){
   await meter.press(key);
   assert.equal(await meter.inputValue(),String(value));
   assert.deepEqual(await box('liquid-meter').locator('svg text').allTextContents(),Array(2).fill(value+'%'));
   const depth=await box('liquid-meter').locator('path[fill="#047663"]').evaluate(el=>el.getBBox().height);
   if(value!==99)assert.equal(depth,value===100?326:26);
  }
  const loaderIDs=await p.locator('#gallery .ml-stage').evaluateAll(es=>es.map(el=>el.closest('.sample').dataset.scene));
  assert.equal(loaderIDs.length,13);
  for(const id of loaderIDs){
   await click(id);await step(id,1);
   const playing=await box(id).evaluate(el=>el.querySelector('.ml-object').getAnimations({subtree:true}).filter(m=>m.playState==='running').length);
   assert.ok(playing,id+' should animate');
   await click(id);await step(id,0);
   assert.ok(await box(id).evaluate(el=>el.querySelector('.ml-object').getAnimations({subtree:true}).every(m=>m.playState!=='running')),id+' should pause')
  }
  for(const id of loaderIDs){
   await p.locator('#gallery [data-open="'+id+'"]').last().click();
   const scope=p.locator('#detail .detail-box');
   const stage=scope.locator('.ml-stage');
   assert.equal(await scope.locator('.ml-app,.ml-solo,.ml-mode,.ml-end,.ml-status:visible').count(),0,id);
   assert.ok(await stage.evaluate(el=>el.parentElement.matches('.sc')&&
    el.offsetWidth===el.parentElement.offsetWidth&&el.offsetHeight===el.parentElement.offsetHeight),id);
   await stage.click();assert.equal(await stage.getAttribute('aria-pressed'),'true',id);
   assert.ok(await stage.evaluate(el=>el.getAnimations({subtree:true}).some(m=>m.playState==='running')),id);
   await stage.click();assert.equal(await stage.getAttribute('aria-pressed'),'false',id);
   assert.ok(await stage.evaluate(el=>el.getAnimations({subtree:true}).every(m=>m.playState!=='running')),id);
   await p.click('#detail [data-run]');assert.equal(await stage.getAttribute('aria-pressed'),'true',id);
   await p.click('#detail [data-reset-scene]');assert.equal(await stage.getAttribute('aria-pressed'),'false',id);
   await p.click('#detail [data-do=close]');
  }
  console.log(width,'All 13 loader cards in detail: full canvas, play, pause, replay and reset passed');
  await p.locator('[data-open=tide-ring]').first().click();
  assert.equal(await p.locator('#detail [data-speed]').count(),0);
  await p.click('#detail [data-run]');
  assert.deepEqual(await p.locator('#detail .ml-object').evaluate(el=>el.getAnimations({subtree:true}).map(m=>{
   const {duration,delay}=m.effect.getTiming();return [duration,delay||0]
  })),[[1500,0],[1500,-375],[1500,-750],[1500,-1125]]);
  await p.click('#detail [data-reset-scene]');assert.equal(await p.getAttribute('#detail .ml-stage','aria-pressed'),'false');
  await p.emulateMedia({reducedMotion:'reduce'});await p.click('#detail [data-run]');
  assert.equal(await p.locator('#detail .ml-object').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  await p.keyboard.press('Escape');
  assert.deepEqual(errors,[]);console.log(width,'13 loaders, timing, reset and reduced motion passed');
  await p.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
