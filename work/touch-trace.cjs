const {launch,prep,snap}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
 for(const w of [390,320]){
 const p=await prep(b,w,844,{hasTouch:true,isMobile:true,deviceScaleFactor:1});
 await p.evaluate(()=>window.addEventListener('click',e=>console.log('target',e.target.tagName,e.target.className?.baseVal||e.target.className,e.target.outerHTML.slice(0,55)),true));p.on('console',m=>{if(m.type()==='log')console.log(m.text())});const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(3400);
 const l=s=>p.locator(s).first(),tap=s=>l(s).tap();
 const c=await p.context().newCDPSession(p);
 async function swipe(sel,dx,dy,wait=0){
   const el=l(sel);await el.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(180);
   const r=await el.boundingBox(),x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2);
   await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   if(wait)await p.waitForTimeout(wait)
   if(dx||dy)for(let k=1;k<=10;k++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*k/10,y:y+dy*k/10}]});
   await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await p.waitForTimeout(480);
 }
 console.log('Screen '+w);
 await tap('.d-glass .bank-card');assert.equal(await l('.d-glass').getAttribute('data-step'),'1');
 await tap('.d-minimal .headset');await tap('.d-minimal [data-act=pick-2]');assert.match(await l('.sonic-type').innerText(),/Mist blue/);
 await tap('[data-cat=ux]');
 await swipe('.d-drag .grip',0,Math.floor(w*.245));
 assert.deepEqual(await p.locator('.drag-item span').allTextContents(),['Choose colors','Build layout','Sketch ideas']);
 await swipe('.d-swipe .swipe-card',-65,0);
 assert.equal(await l('.d-swipe').getAttribute('data-step'),'1');
 await tap('.swipe-archive');await tap('.archived button');
 await swipe('.d-hold .hold-btn',0,0,1270);assert.equal(await l('.d-hold').getAttribute('data-step'),'2');
 await tap('.d-drawer button');await p.waitForTimeout(350);
 await swipe('.d-drawer .u-handle',0,45);assert.equal(await l('.d-drawer').getAttribute('data-step'),'0');
 await swipe('.d-compareSlider input',65,0);
 assert.ok(Number(await l('.d-compareSlider input').inputValue())>60)
 await tap('[data-cat=layout]');
 await swipe('.d-split input',40,0);
 console.log('split',await l('.d-split input').inputValue());assert.ok(Number(await l('.d-split input').inputValue())>50);
 await swipe('.d-carousel .travel-book:nth-child(2)',-65,0);assert.equal(await l('.d-carousel').getAttribute('data-step'),'1');
 await snap(p,'touch-pre');await tap('[data-cat=motion]');await p.waitForTimeout(320);console.log(await p.evaluate(()=>[scrollY,document.querySelector('#detail').open,document.querySelector('[data-cat][aria-pressed=true]').dataset.cat]));await snap(p,'touch-post');await tap('[data-open=spring]');await tap('[data-do=big]');await snap(p,'touch-big-'+w);
 await tap('[data-do=big]');await tap('#detail [data-pin]');await tap('#notice button');assert.equal(await p.locator('#comparison .choice').count(),1);
 await tap('[data-add]');await tap('[data-choose=brutal]');assert.equal(await p.locator('.choice').count(),2);
 await tap('[data-do=show-search]');await p.fill('#query','网格');await tap('[data-do=hide-search]');await snap(p,'touch-search-'+w);
 await tap('nav [data-route=lab]');await tap('.lab-choice>button');await tap('[data-use-theme=dark]');await tap('[data-value=board]');await tap('.task-done');await snap(p,'touch-lab-'+w,{fullPage:true});
 assert.equal(await p.locator('body').evaluate(el=>el.scrollWidth),w);
 assert.deepEqual(err,[]);console.log('Touch OK '+w);await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})


