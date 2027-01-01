const {launch,prep,snap}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
 for(const w of [390,320]){
 const p=await prep(b,w,844,{hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(3400);
 const l=s=>p.locator(s).first(),tap=async s=>{
   const el=l(s),oldY=await p.evaluate(()=>scrollY);
   // A tap dispatched in the same frame as a long scroll may be consumed to stop scrolling.
   await el.scrollIntoViewIfNeeded();
   await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
   if(Math.abs(await p.evaluate(()=>scrollY)-oldY)>400)await p.waitForTimeout(200);
   await el.tap();
 };
 const c=await p.context().newCDPSession(p);
 async function swipe(sel,dx,dy,wait=0,holdAfterMove=0,startX=.5){
   const el=l(sel);await el.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(180);
   const r=await el.boundingBox(),x=Math.round(r.x+r.width*startX),y=Math.round(r.y+r.height/2);
   await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   if(wait)await p.waitForTimeout(wait)
   if(dx||dy)for(let k=1;k<=10;k++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*k/10,y:y+dy*k/10}]});
   if(holdAfterMove)await p.waitForTimeout(holdAfterMove);
   await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await p.waitForTimeout(480);
 }
 console.log('Screen '+w);
 await tap('.d-glass .bank-card');assert.equal(await l('.d-glass').getAttribute('data-step'),'1');
 await tap('.d-minimal .headset');await tap('.d-minimal [data-act=pick-2]');assert.match(await l('.sonic-type').innerText(),/Mist blue/);
 await tap('[data-cat=ux]');
 await swipe('.d-drag .grip',0,Math.floor(w*.245));
 assert.deepEqual(await p.locator('.drag-item span').allTextContents(),['Choose colors','Build layout','Sketch ideas']);
 await swipe('.d-swipe .swipe-card',-12,0);assert.equal(await l('.d-swipe').getAttribute('data-step'),'0');
 await swipe('.d-swipe .swipe-card',-65,0);
 assert.equal(await l('.d-swipe').getAttribute('data-step'),'1');
 await tap('.swipe-archive');await tap('.archived button');
 await swipe('.d-hold .hold-btn',0,Math.floor(w*.15),400,900);
 assert.equal(await l('.d-hold').getAttribute('data-step'),'0');
 assert.match(await l('.d-hold .hold-text').textContent(),/取消/);
 await swipe('.d-hold .hold-btn',0,0,1270);assert.equal(await l('.d-hold').getAttribute('data-step'),'2');
 await tap('.d-drawer button');await p.waitForTimeout(350);
 await swipe('.d-drawer .u-handle',0,12);assert.equal(await l('.d-drawer').getAttribute('data-step'),'1');
 await swipe('.d-drawer .u-handle',0,45);assert.equal(await l('.d-drawer').getAttribute('data-step'),'0');
 const threshold=(await l('.d-swipe-confirm').boundingBox()).width/2;
 await swipe('.d-swipe-confirm button',Math.floor(threshold)-2,0);
 assert.equal(await l('.d-swipe-confirm').getAttribute('data-step'),'0');
 await swipe('.d-swipe-confirm button',Math.ceil(threshold)+2,0);
 assert.equal(await l('.d-swipe-confirm').getAttribute('data-step'),'1');
 await swipe('.d-compareSlider input',65,0);
 assert.ok(Number(await l('.d-compareSlider input').inputValue())>60)
 await tap('[data-cat=layout]');
 const lane='.d-kanban .k-board>div',task='.d-kanban [data-act=move-0]';
 const dx=await l(lane).evaluate(el=>el.nextElementSibling.getBoundingClientRect().x-el.getBoundingClientRect().x);
 await swipe(task,Math.round(dx*2),0);
 assert.equal(await p.locator(lane+':nth-child(3) [data-act=move-0]').count(),1);
 assert.match(await l('.d-kanban .k-status').innerText(),/2\s*\/\s*5/);
 await swipe(task,-Math.round(dx*2),0);
 assert.equal(await p.locator(lane+':first-child [data-act=move-0]').count(),1);
 await swipe('.d-split input',40,0);
 console.log('split',await l('.d-split input').inputValue());assert.ok(Number(await l('.d-split input').inputValue())>50);
 await swipe('.d-carousel .travel-book:nth-child(2)',-24,0);assert.equal(await l('.d-carousel').getAttribute('data-step'),'0');
 await swipe('.d-carousel .travel-book:nth-child(2)',-65,0);assert.equal(await l('.d-carousel').getAttribute('data-step'),'1');
 await tap('[data-cat=motion]');
 const meter='#gallery .d-liquid-meter .kx-play',water=()=>l('#gallery .d-liquid-meter .kx-level').inputValue();
 await swipe(meter,0,-45);
 const raised=Number(await water()),stationary=await p.evaluate(()=>scrollY);
 assert.ok(raised>75&&raised<95,'drag inside the tank sets the water level');
 await swipe(meter,0,-80,0,0,.1);
 assert.ok(await p.evaluate(()=>scrollY)>stationary,'margins beside the tank allow scrolling');
 assert.equal(Number(await water()),raised);
 const split='#gallery .d-slide',track=split+' .slide-track',left=split+' [data-act=prev]',right=split+' [data-act=next]';
 const leftSide=await l(left).boundingBox(),rightSide=await l(right).boundingBox();
 assert.ok(Math.abs(leftSide.width/(leftSide.width+rightSide.width)-.7)<.01);
 await tap(left);
 assert.equal(await l(track).getAttribute('aria-label'),'海湾帆船');
 assert.equal(await l(split).getAttribute('data-step'),'0');
 assert.ok(Math.abs((await l(left).boundingBox()).width-(await l(right).boundingBox()).width)<1);
 await tap('#gallery .d-slide [data-act=prev]');assert.equal(await l('#gallery .d-slide').getAttribute('data-step'),'3');
 await tap('#gallery .d-slide [data-act=next]');assert.equal(await l('#gallery .d-slide').getAttribute('data-step'),'0');
 await swipe('#gallery .d-parallax .landscape',65,0);
 assert.equal(await l('#gallery .d-parallax').getAttribute('data-step'),'0','release does not replay the photo stack');
 const shape='#gallery .d-shape-shift .kx-play';
 const frame=()=>l(shape+' .kx-visual').getAttribute('data-position');
 await swipe(shape,60,0);
 const stopped=Number(await frame()),before=await p.evaluate(()=>scrollY);
 assert.ok(stopped>544&&stopped<1600,'horizontal swipe adjusts the contour');
 await swipe(shape,0,-95);
 assert.ok(await p.evaluate(()=>scrollY)>before,'vertical swipe scrolls the gallery');
 assert.equal(Number(await frame()),stopped);
 await tap(shape);assert.match(await l(shape).getAttribute('aria-label'),/方圆/);
 await tap(shape);assert.match(await l(shape).getAttribute('aria-label'),/星芒/);
 assert.equal(await p.locator('dialog[open]').count(),0);
 await tap('[data-open=spring]');await tap('[data-do=big]');await snap(p,'touch-big-'+w);
 await tap('[data-do=big]');await tap('#detail [data-pin]');await tap('#notice button');assert.equal(await p.locator('#comparison .choice').count(),1);
 await tap('[data-add]');await tap('[data-choose=brutal]');assert.equal(await p.locator('.choice').count(),2);
 await tap('[data-do=show-search]');await p.fill('#query','网格');await tap('[data-do=hide-search]');await snap(p,'touch-search-'+w);
 await tap('nav [data-route=lab]');await tap('.lab-choice>button');await tap('[data-use-theme=dark]');await tap('[data-value=board]');await tap('.task-done');await snap(p,'touch-lab-'+w,{fullPage:true});
 assert.equal(await p.locator('body').evaluate(el=>el.scrollWidth),w);
 assert.deepEqual(err,[]);console.log('Touch OK '+w);await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
