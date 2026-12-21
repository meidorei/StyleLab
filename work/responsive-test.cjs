const assert=require('node:assert/strict');
const {launch,prep,url}=require('./common.cjs');
const {categories}=require('./expected.cjs');

async function checkTopics(p){
 const cards=()=>p.locator('#gallery [data-card]').evaluateAll(rows=>rows.map(el=>el.dataset.card));
 const active=()=>p.getAttribute('.filters [aria-pressed=true]','data-cat');
 await p.click('[data-refine]');
 for(const cat of ['motion','layout','ux']){
  await p.click('[data-cat='+cat+']');
  const topics=p.locator('#refine [data-topic]'),all=await cards(),seen=[];
  assert.equal(all.length,categories[cat]);
  assert.equal(await topics.count(),6);
  for(let i=1;i<6;i++){
   await topics.nth(i).click();
   const ids=await cards();
   assert.equal(await active(),cat);
   assert.ok(ids.length>0);
   seen.push(...ids);
  }
  assert.deepEqual(seen.sort(),all.sort(),cat+' topics must partition the category');
  await p.click('[data-remove-filter=topic]');
  assert.deepEqual((await cards()).sort(),all);
 }
 await p.click('#refine [data-topic="手势与拖拽"]');
 await p.fill('#query','does-not-match-any-example');
 assert.ok(await p.isDisabled('[data-start=random]'));
 await p.click('#no-result [data-do=reset]');
 assert.equal(await active(),'ux');
 assert.equal((await cards()).length,categories.ux);
 await p.click('[data-cat=visual]');
 assert.equal(await p.locator('#refine [data-filter]').count(),3);
}

async function checkColumns(p){
 await p.click('nav [data-route=compare]');
 await p.evaluate(()=>setPins(['spotify','millennium','stripe']));
 for(const width of [1366,1100,901,768,671]){
  await p.setViewportSize({width,height:900});
  const boxes=await p.locator('.choice .cover').evaluateAll(rows=>rows.map(el=>el.getBoundingClientRect()));
  assert.equal(boxes.length,3);
  assert.ok(boxes.every(r=>r.top===boxes[0].top&&Math.abs(r.width/r.height-1.6)<.01),width+'px covers');
  assert.ok(await p.locator('.choice-edit .change').evaluateAll(rows=>
   rows.every(el=>el.scrollWidth<=el.clientWidth&&el.clientHeight<=40)));
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(width<=900){
   assert.ok(boxes[1].right<=width&&boxes[2].right>width);
   await p.click('[data-pair=last]');
   await p.waitForFunction(()=>document.querySelector('.choice:last-child .cover').getBoundingClientRect().right<=innerWidth);
   await p.click('[data-pair=first]');
   await p.waitForFunction(()=>document.querySelector('.choice .cover').getBoundingClientRect().left>=0);
  }else assert.ok(boxes[2].right<=width);
 }
}

async function checkPhone(p){
 const firstTask=()=>p.locator('#lab .task-entry').first().evaluate(el=>el.getBoundingClientRect().bottom);
 assert.ok(await firstTask()<=667);
 await p.focus('[data-lab=play]');
 await p.keyboard.press('Tab');
 assert.equal(await p.getAttribute(':focus','data-lab'),'options');
 await p.setViewportSize({width:320,height:568});
 await p.tap('[data-lab=play]');
 await p.waitForFunction(()=>scrollY>0);
 assert.ok(await firstTask()<=568);
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.tap('[data-lab=options]');
 assert.ok(await p.locator('#lab-options [data-lab-set=mode]:focus').count());
 await p.locator('#lab-options [data-skill]').tap({trial:true});
 await p.tap('[data-lab-set=mode][data-value=board]');
 const scene=await p.locator('.lab-window').elementHandle();
 await p.setViewportSize({width:1024,height:768});
 await p.waitForSelector('.lab-side>#lab-options [data-value=board]:focus');
 await p.setViewportSize({width:375,height:667});
 await p.waitForSelector('.lab-right+#lab-options [data-value=board]:focus');
 assert.ok(await scene.evaluate(el=>el.isConnected));
 await p.tap('[data-lab=preview]');
 assert.equal(await p.getAttribute(':focus','data-lab'),'options');

 await p.tap('nav [data-route=compare]');
 await p.locator('[data-preset]').first().tap();
 const boxes=await p.locator('.choice .cover').evaluateAll(rows=>rows.map(el=>el.getBoundingClientRect()));
 const height=await p.evaluate(()=>innerHeight-document.querySelector('.main-header').offsetHeight);
 assert.ok(boxes[1].bottom-boxes[0].top<=height);
 assert.ok((await p.locator('.choice-details').first().boundingBox()).y>=boxes[2].bottom);
 const glass=p.locator('.choice').first();
 await glass.locator('.bank-card').tap();
 await glass.locator('[data-compare-jump=info]').tap();
 assert.ok(await glass.locator('h2:focus').count());
 await glass.locator('[data-compare-jump=preview]').tap();
 assert.ok(await glass.locator('.choice-title:focus').count());
 assert.equal(await glass.locator('.d-glass').getAttribute('data-step'),'1');
 await glass.locator('[data-reset-scene]').tap();
 assert.equal(await glass.locator('.d-glass').getAttribute('data-step'),'0');
}

(async()=>{
 const b=await launch();
 try{
  const desktop=await prep(b,1366,900,{reducedMotion:'reduce'});
  desktop.setDefaultTimeout(5000);
  await checkTopics(desktop);
  await checkColumns(desktop);
  const phone=await prep(b,375,667,{hasTouch:true,isMobile:true},url+'#lab');
  phone.setDefaultTimeout(5000);
  await checkPhone(phone);
  for(const p of [desktop,phone])assert.deepEqual(await p.pageErrors(),[]);
  console.log('Category filters, desktop and tablet comparisons, phone lab and preview navigation passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
