const {launch,prep,url}=require('./common.cjs');
const assert=require('node:assert/strict');
async function checkPreviewLimit(b){
 // Keep every motion card on screen so leaving the viewport cannot mask a broken timeout.
 const p=await b.newPage({viewport:{width:1440,height:7600}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install({time:new Date('2026-01-01T12:00:00Z')});
 await p.clock.pauseAt(new Date('2026-01-01T12:00:10Z'));
 await p.goto(url);
 await p.locator('[data-cat=motion]').evaluate(e=>e.click());
 const loops=p.locator('#gallery :is(.d-marquee,.d-wave) button,#gallery .ml-stage');
 const countPlaying=()=>loops.evaluateAll(els=>els.filter(e=>e.closest('.sc').dataset.step==='1').length);
 const wave=p.locator('#gallery .d-wave button'),toggle=()=>wave.evaluate(e=>e.click());
 assert.equal(await loops.count(),20);
 await loops.evaluateAll(els=>els.forEach(e=>e.click()));
 await p.clock.runFor(2000);
 assert.equal(await countPlaying(),20);
 await toggle();assert.equal(await countPlaying(),20,'second activation does not pause');
 await p.clock.runFor(2199);assert.equal(await countPlaying(),20);
 await p.clock.runFor(1);assert.equal(await countPlaying(),0);
 assert.equal(await wave.getAttribute('aria-label'),'体验声波律动');
 assert.equal(await p.locator('#gallery .ml-stage[aria-pressed=true]').count(),0);
 assert.equal(await p.locator('#gallery').evaluate(el=>el.getAnimations({subtree:true})
  .filter(a=>a.effect.getTiming().iterations===Infinity&&a.playState==='running').length),0);
 await toggle();assert.equal(await countPlaying(),1);
 await p.setViewportSize({width:390,height:844});
 await p.evaluate(()=>scrollTo(0,0));
 await p.locator('#gallery .d-wave[data-step="0"]').waitFor({state:'attached',timeout:3000});
 assert.deepEqual(errors,[]);await p.close();
 console.log('20 looping covers: single-run replay, timeout and viewport exit OK');
}
(async()=>{const b=await launch();try{
 await checkPreviewLimit(b);
 for(const w of [1440,390]){
 const p=await prep(b,w,860);p.setDefaultTimeout(2800);
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.click('[data-cat=motion]');
 assert.equal(await p.locator('#gallery .ml-status:visible').count(),0);
 for(const id of ['typing','marquee','easing','wave','stagger']){
  const card=p.locator('#gallery .d-'+id),target=card.locator('[data-act=play]');
  await target.scrollIntoViewIfNeeded();
  assert.equal(await target.locator('svg:visible').count(),0,id+' no play badge');
  assert.ok(await target.getAttribute('aria-label'));
  const area=await card.boundingBox(),hit=await target.boundingBox();
  assert.ok(hit.width>=area.width-1&&hit.height>=area.height-1,id+' whole card target');
 }
 const loop=p.locator('#gallery .d-wave [data-act=play]');
 await loop.press('Enter');assert.equal(await loop.getAttribute('aria-label'),'体验声波律动');
 assert.equal(await loop.locator('..').getAttribute('data-step'),'1');
 assert.equal(await loop.locator('svg:visible').count(),0);
 await loop.press('Space');assert.equal(await loop.locator('..').getAttribute('data-step'),'1');
 const sc=id=>p.locator('.d-'+id), sel=(id,act='play')=>sc(id).locator('[data-act='+act+']').first(),click=async (id,act='play')=>sel(id,act).click(),has=async(id,pat)=>assert.match(await sc(id).innerText(),pat,id);
 const testAnimation=async(id,act='play')=>{
  await click(id,act);
  const a=await sc(id).evaluate(el=>el.getAnimations({subtree:true}).map(anim=>[anim.effect.target.tagName,anim.effect.target.className,anim.effect.getTiming().duration]));
  assert.ok(a.length,id+' animated');
 }
 await testAnimation('spring');await has('spring',/OFF/);
 await testAnimation('ripple');
 assert.equal(await sel('ripple').getAttribute('aria-pressed'),'true');await has('ripple',/已收藏/);
 await testAnimation('magnetic');
 await testAnimation('stagger');
 await testAnimation('morph');
 await testAnimation('parallax');
 await testAnimation('flip');
 // The hover filter used to flatten the 3D card into mirrored English text.
 await sel('flip').hover();
 await sel('flip').evaluate(el=>Promise.all(el.getAnimations().map(anim=>anim.finished)));
 assert.deepEqual(await sel('flip').evaluate(el=>{
  const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  return [getComputedStyle(el).filter,el.lastElementChild.contains(hit),el.getAttribute('aria-pressed')];
 }),['none',true,'true']);
 await testAnimation('reveal');
 assert.deepEqual(await sc('reveal').locator('.reveal-label').allTextContents(),['Alpine','Riviera']);
 assert.equal(await sc('reveal').locator('.reveal-base').evaluate(el=>getComputedStyle(el).isolation),'isolate');
 await click('typing');await click('typing');await has('typing',/Design in motion/);
 await testAnimation('counter','more');await testAnimation('shimmer');await testAnimation('path');
 await testAnimation('confetti');await has('confetti',/You did it/);
 await testAnimation('like');await has('like',/129/);
 await testAnimation('marquee');await click('marquee');
 await testAnimation('shared','pic-2');
 await p.waitForTimeout(550);
 assert.equal(await sc('shared').locator('.expanded').count(),1);
 await sc('shared').locator('.expanded').click();
 await testAnimation('indicator','pick-2');await testAnimation('tilt');await testAnimation('progress');await testAnimation('bounce');await testAnimation('slide','next');await testAnimation('easing');await p.locator('#gallery .d-wave[data-step="0"]').waitFor({state:'attached',timeout:5000});await testAnimation('wave');
 await click('wave');await testAnimation('loader');
 await has('counter',/7,360/);
 await has('progress',/85%/);
 assert.equal(await sc('reveal').locator('.reveal-base .photo-1').count(),1);
 assert.equal(await sc('reveal').locator('.reveal-label').count(),1);
 await click('path');assert.deepEqual(await sc('path').locator('.route-cities b').allTextContents(),['TYO','SHA']);
 await sel('loader').getByText('Done').waitFor({timeout:3000});
 await p.locator('[data-open=spring]').last().click();
 await p.locator('#detail [data-speed]').selectOption('0.25');
 assert.equal(await p.locator('#detail [data-run]').count(),0);
 await p.locator('#detail .spring-track').click();const dur=await p.locator('#detail .spring-handle').evaluate(el=>el.getAnimations().map(a=>a.effect.getTiming().duration));assert.ok(dur.includes(3680));
 await p.locator('[data-reset-scene]').click();assert.equal(await p.locator('#detail .spring-state').innerText(),'ON');
 await p.keyboard.press('Escape');
 console.log('Motion OK',w,errors);
 assert.deepEqual(errors,[]);await p.close()
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})


