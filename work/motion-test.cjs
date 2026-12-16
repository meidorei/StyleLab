const {launch,prep,snap}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
 for(const w of [1440,390]){
 const p=await prep(b,w,860);p.setDefaultTimeout(2800);
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.click('[data-cat=motion]');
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
 await testAnimation('indicator','pick-2');await testAnimation('tilt');await testAnimation('progress');await testAnimation('bounce');await testAnimation('slide','next');await testAnimation('easing');await testAnimation('wave');
 await click('wave');await testAnimation('loader');
 await has('counter',/7,360/);
 await has('progress',/85%/);
 assert.equal(await sc('reveal').locator('.reveal-base .photo-1').count(),1);
 assert.equal(await sc('reveal').locator('.reveal-label').count(),1);
 await click('path');assert.deepEqual(await sc('path').locator('.route-cities b').allTextContents(),['TYO','SHA']);
 await sel('loader').getByText('Done').waitFor({timeout:3000});
 await p.locator('[data-open=spring]').last().click();
 await p.locator('#detail [data-speed]').selectOption('0.25');
 await p.locator('[data-run]').click();const dur=await p.locator('#detail .spring-handle').evaluate(el=>el.getAnimations().map(a=>a.effect.getTiming().duration));assert.ok(dur.includes(3680));
 await p.locator('[data-reset-scene]').click();assert.equal(await p.locator('#detail .spring-state').innerText(),'ON');
 await p.keyboard.press('Escape');
 console.log('Motion OK',w,errors);
 assert.deepEqual(errors,[]);await p.close()
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})


