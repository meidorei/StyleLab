const {launch,prep,url}=require('./common.cjs');
const assert=require('node:assert/strict');
const expected=require('./expected.cjs');
async function checkMotionDetails(p){
 assert.equal(await p.locator('#gallery .motion-card .sample.live').count(),expected.categories.motion);
 const differences=await p.evaluate(()=>{
  const errors=[];
  // Reset clears cssText, leaving an empty style attribute. SVG instance IDs are local.
  const frame=el=>el.querySelector('.sc').outerHTML.replace(' style=""','').replaceAll(/scene\d+/g,'scene');
  for(const card of document.querySelectorAll('#gallery .motion-card .sample.live')){
   const id=card.dataset.scene;
   openDetail(id,null,false);
   const preview=document.querySelector('#detail .detail-box');
   if(frame(card)!==frame(preview))errors.push(id+' initial artwork');
   if(preview.querySelector('.kx-mode,.ml-app,.ml-solo'))errors.push(id+' extra controls');
   const play=preview.querySelector('.motion-play');
   if(play&&getComputedStyle(play).backgroundColor!=='rgba(0, 0, 0, 0)')errors.push(id+' play overlay');
   if(preview.querySelector('.motion-still')){
    for(const trigger of ['.motion-play','[data-run]']){
     document.querySelector('#detail '+trigger).click();
     if(preview.querySelector('.motion-still'))errors.push(id+' still blocks playback');
     document.querySelector('#detail [data-reset-scene]').click();
     if(frame(card)!==frame(preview))errors.push(id+' restored still');
    }
   }
  }
  closeDetail(false);
  return errors;
 });
 assert.deepEqual(differences,[],'detail opens with the gallery artwork and resets to the same still');
}
async function checkPreviewLimit(b){
 // Keep every loop visible together without sizing the viewport to the full gallery.
 const p=await b.newPage({viewport:{width:1440,height:3300}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install({time:new Date('2026-01-01T12:00:00Z')});
 await p.clock.pauseAt(new Date('2026-01-01T12:00:10Z'));
 await p.goto(url);
 const isolateLoops=await p.addStyleTag({content:'#gallery .demo-card:not(:has(.d-marquee,.d-wave,.ml-stage)){display:none}'});
 await p.locator('[data-cat=motion]').evaluate(e=>e.click());
 const loops=p.locator('#gallery :is(.d-marquee,.d-wave) button,#gallery .ml-stage');
 const countPlaying=()=>loops.evaluateAll(els=>els.filter(e=>e.closest('.sc').dataset.step==='1').length);
 const wave=p.locator('#gallery .d-wave button'),toggle=()=>wave.evaluate(e=>e.click());
 assert.equal(await loops.count(),15);
 assert.deepEqual(await loops.evaluateAll(els=>els.filter(e=>{
  const rect=e.getBoundingClientRect();
  return rect.top<0||rect.bottom>innerHeight;
 }).map(e=>e.closest('.sample').dataset.scene)),[],'all loops start inside the viewport');
 await loops.evaluateAll(els=>els.forEach(e=>e.click()));
 await p.clock.runFor(2000);
 assert.equal(await countPlaying(),15);
 await toggle();assert.equal(await countPlaying(),14);
 await toggle();
 await p.clock.runFor(5999);assert.equal(await countPlaying(),15);
 await p.clock.runFor(1);assert.equal(await countPlaying(),1);
 assert.equal(await wave.getAttribute('aria-label'),'暂停波形');
 assert.equal(await p.locator('#gallery .ml-stage[aria-pressed=true]').count(),0);
 await p.clock.runFor(2000);assert.equal(await countPlaying(),0);
 assert.equal(await wave.getAttribute('aria-label'),'播放波形');
 assert.equal(await p.locator('#gallery').evaluate(el=>el.getAnimations({subtree:true})
  .filter(a=>a.effect.getTiming().iterations===Infinity&&a.playState==='running').length),0);
 // Restore the entire category before testing viewport exit on desktop and phone.
 await p.clock.resume();
 await isolateLoops.evaluate(el=>el.remove());
 await p.setViewportSize({width:1440,height:860});
 await wave.scrollIntoViewIfNeeded();
 assert.ok(await wave.evaluate(e=>{
  const rect=e.getBoundingClientRect();
  return rect.top>=0&&rect.bottom<=innerHeight;
 }),'wave is on screen before playback');
 await toggle();assert.equal(await countPlaying(),1);
 const started=await p.evaluate(()=>performance.now());
 await p.setViewportSize({width:390,height:844});
 await p.evaluate(()=>scrollTo(0,0));
 assert.ok(await wave.evaluate(e=>e.getBoundingClientRect().top>innerHeight),'wave left the viewport');
 await p.locator('#gallery .d-wave[data-step="0"]').waitFor({state:'attached',timeout:3000});
 assert.ok(await p.evaluate(t=>performance.now()-t<8000,started),'viewport exit beat the timer');
 assert.equal(await wave.getAttribute('aria-label'),'播放波形');
 assert.deepEqual(errors,[]);await p.close();
 console.log('15 looping covers: timeout, manual pause, restart and viewport exit OK');
}
(async()=>{const b=await launch();try{
 await checkPreviewLimit(b);
 for(const w of [1440,390]){
 const p=await prep(b,w,860);p.setDefaultTimeout(2800);
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.click('[data-cat=motion]');
 await checkMotionDetails(p);
 assert.equal(await p.locator('#gallery .ml-status:visible').count(),0);
 const stills=p.locator('#gallery .motion-still');
 assert.equal(await stills.count(),3);
 const dots=await p.locator('#gallery .d-easing .ease-line b').evaluateAll(list=>list.map(el=>el.offsetLeft));
 assert.ok(dots[1]<dots[3]&&dots[3]<dots[0]&&dots[0]<dots[2],'relative speeds in the still');
 assert.equal(await p.locator('#gallery .d-reveal .mask-unit .photo-1').count(),1);
 assert.equal(await p.locator('#gallery .d-shimmer [aria-busy=true]').count(),0);
 await p.locator('#gallery .d-shimmer').scrollIntoViewIfNeeded();
 await p.waitForFunction(()=>document.querySelector('#gallery .d-shimmer .sk-info b').checkVisibility({contentVisibilityAuto:true}));
 assert.equal(await p.locator('#gallery .d-shimmer .sk-info b').innerText(),'山间的清晨');
 const article=p.locator('#gallery .d-shimmer .sk-info');
 assert.equal(await article.getAttribute('aria-hidden'),'true');
 assert.equal(await article.locator('b').evaluate(el=>getComputedStyle(el).color),'rgba(0, 0, 0, 0)');
 assert.equal(await p.locator('#gallery .d-shimmer .photo-3:visible').count(),1);
 assert.equal(await article.evaluate(el=>el.getAnimations({subtree:true}).length),0);
 assert.equal(await p.locator('.reveal-label[data-index],.wave-rack b,.slide-arrows,.in-head').count(),0);
 for(const id of ['typing','marquee','easing','wave','stagger','reveal','shimmer']){
  const card=p.locator('#gallery .d-'+id),target=card.locator('[data-act=play]');
  await target.scrollIntoViewIfNeeded();
  assert.equal(await target.locator('svg:visible').count(),0,id+' no play badge');
  assert.ok(await target.getAttribute('aria-label'));
  const area=await (id==='shimmer'?card.locator('.sk-card'):card).boundingBox(),hit=await target.boundingBox();
  assert.ok(hit.width>=area.width-1&&hit.height>=area.height-1,id+' whole card target');
 }
 const loop=p.locator('#gallery .d-wave [data-act=play]');
 await loop.press('Enter');assert.equal(await loop.getAttribute('aria-label'),'暂停波形');
 assert.equal(await loop.locator('svg:visible').count(),0);
 await loop.press('Space');assert.equal(await loop.getAttribute('aria-label'),'播放波形');
 const sc=id=>p.locator('.d-'+id), sel=(id,act='play')=>sc(id).locator('[data-act='+act+']').first(),click=async (id,act='play')=>sel(id,act).click(),has=async(id,pat)=>assert.match(await sc(id).innerText(),pat,id);
 const testAnimation=async(id,act='play')=>{
  await sc(id).evaluate(el=>{ el.parentNode.addEventListener('click',()=>{el._startAnim=el.getAnimations({subtree:true}).map(anim=>[anim.effect.target.tagName,anim.effect.target.className,anim.effect.getTiming().duration])},{once:true}) }); await click(id,act);
  const a=await sc(id).evaluate(el=>el._startAnim)
  assert.ok(a.length,id+' animated');
 }
 await testAnimation('spring');await has('spring',/OFF/);
 await testAnimation('ripple');
 assert.equal(await sel('ripple').getAttribute('aria-pressed'),'true');await has('ripple',/已收藏/);
 await testAnimation('magnetic');
 await testAnimation('stagger');
 assert.equal(await sc('morph').locator('button:visible').count(),1);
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
 await testAnimation('counter','more');await testAnimation('shimmer');
 await p.waitForSelector('#gallery .d-shimmer .sk-info[aria-hidden=false]');
 assert.equal(await article.locator('b').innerText(),'山间的清晨');
 assert.notEqual(await article.locator('b').evaluate(el=>getComputedStyle(el).color),'rgba(0, 0, 0, 0)');
 const route=sc('route-flight');
 assert.equal(await p.locator('#gallery .kx-play > :not(.kx-visual),#gallery .kx-pace').count(),0);
 await route.evaluate(el=>el.parentNode.addEventListener('click',()=>{
  const drawing=el.querySelector('.kx-visual');
  el._firstFrame=[drawing.dataset.position,drawing.innerHTML];
 },{once:true}));
 await click('route-flight');
 await p.waitForFunction(()=>{
  const el=document.querySelector('#gallery .d-route-flight'),drawing=el.querySelector('.kx-visual');
  return +drawing.dataset.position>0&&el._firstFrame[1]!==drawing.innerHTML;
 });
 assert.equal(await route.evaluate(el=>el._firstFrame[0]),'0');
 assert.equal(await route.evaluate(el=>el.getAnimations({subtree:true}).length),0);
 await testAnimation('confetti');await has('confetti',/You did it/);
 await testAnimation('like');await has('like',/129/);
 await testAnimation('marquee');await click('marquee');
 await testAnimation('shared','pic-2');
 await p.waitForTimeout(550);
 assert.equal(await sc('shared').locator('.expanded').count(),1);
 await sc('shared').locator('.expanded').click();
 await testAnimation('indicator','pick-2');await testAnimation('tilt');await testAnimation('progress');await testAnimation('bounce');await testAnimation('slide','next');await testAnimation('easing');await testAnimation('wave');
 assert.equal(await stills.count(),0,'stills do not override the end of playback');
 await click('wave');await testAnimation('loader');
 await has('counter',/7,360/);
 await has('progress',/85%/);
 assert.equal(await sc('reveal').locator('.reveal-base .photo-1').count(),1);
 assert.equal(await sc('reveal').locator('.reveal-label').count(),1);
 assert.equal(await p.locator('#gallery .kx-mode,#gallery [data-act=variation]').count(),0);
 assert.match(await sel('route-flight').getAttribute('aria-label'),/全景返航/);
 await click('route-flight');
 assert.deepEqual(await sc('route-flight').locator('.kx-visual svg text').allTextContents(),['南湾','东岛']);
 assert.match(await sc('route-flight').locator('path[pathLength]').getAttribute('d'),/^M522[ ,]113L/);
 assert.match(await sel('route-flight').getAttribute('aria-label'),/跟随/);
 await sel('loader').getByText('十点，老地方见！').waitFor({timeout:3000});
 await p.locator('[data-open=spring]').last().click();
 assert.equal(await p.locator('#detail [data-speed],#detail .d-meta select').count(),0);
 await p.locator('[data-run]').click();const dur=await p.locator('#detail .spring-handle').evaluate(el=>el.getAnimations().map(a=>a.effect.getTiming().duration));assert.ok(dur.includes(920));
 await p.locator('[data-reset-scene]').click();assert.equal(await p.locator('#detail .spring-state').innerText(),'ON');
 await p.keyboard.press('Escape');
 console.log('Motion OK',w,errors);
 assert.deepEqual(errors,[]);await p.close()
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})


