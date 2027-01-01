const {launch,prep,snap}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
for(const [w,h] of [[1300,900],[390,844]]){
 const p=await prep(b,w,h);p.setDefaultTimeout(1800);
 await p.click('[data-cat=layout]');
 const sc=id=>p.locator('.d-'+id), range=sc('split').locator('input');
 const btn=(id,act)=>sc(id).locator('[data-act="'+act+'"]');
 const albumColumns=()=>sc('cards').locator('.album-list').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
 assert.equal(await albumColumns(),2);
 const checkFold=async expanded=>{
  const rail=await sc('sidebar').locator('.sidebar-l').boundingBox(),handle=await btn('sidebar','fold').boundingBox();
  assert.ok(Math.abs(rail.x+rail.width-handle.x-handle.width/2)<1);
  assert.equal(await btn('sidebar','fold').getAttribute('aria-expanded'),String(expanded));
 };
 await checkFold(true);
 for(let [id,act] of [['bento','pick-1'],['sidebar','fold'],['sidebar','pick-1'],['master','pick-2'],['dashboard','pick-1'],['kanban','move-0'],['timeline','pick-1'],['carousel','pick-2'],['cards','dense'],['table','sort-1'],['holygrail','right'],['reading','next'],['accordion','pick-1'],['immersive','hide'],['newspaper','next'],['bottom','pick-1']]){
 await btn(id,act).first().click()
 }
 assert.equal(await albumColumns(),4);
 await checkFold(false);
 assert.equal(await sc('table').locator('th svg').count(),1);
 assert.equal(await sc('table').locator('th[aria-sort=ascending] svg').count(),1);
 const task=btn('kanban','move-0'),lanes=sc('kanban').locator('.k-board>div');
 const position=()=>task.evaluate(el=>[...el.parentElement.parentElement.children].indexOf(el.parentElement));
 const dragTask=async (destination,abort=false)=>{
  await task.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await task.waitFor();await task.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{}))));
  const b=await task.boundingBox(),d=await lanes.nth(destination).boundingBox();
  await p.mouse.move(b.x+b.width/2,b.y+b.height/2);
  await p.mouse.down();await p.mouse.move(d.x+d.width/2,b.y+b.height/2,{steps:6});
  assert.equal(await lanes.nth(destination).evaluate(el=>el.classList.contains('drop-here')),true);
  if(abort==='key')await p.keyboard.press('Escape');
  if(abort==='cancel')await task.dispatchEvent('pointercancel',{isPrimary:true,pointerId:1,bubbles:true});
  if(abort==='outside')await p.mouse.move(d.x+d.width/2,d.y-10);
  await p.mouse.up();
  assert.equal(await sc('kanban').locator('.lifted,.drop-here').count(),0);
 };
 await dragTask(2,'key');assert.equal(await position(),1);
 await dragTask(2,'cancel');assert.equal(await position(),1);
 await dragTask(2,'outside');assert.equal(await position(),1);
 await dragTask(2);assert.equal(await position(),2);
 assert.equal(await task.evaluate(el=>el===document.activeElement),true);
 await task.press('ArrowRight');assert.equal(await position(),2);
 await task.press('ArrowLeft');assert.equal(await position(),1);
 await dragTask(0);assert.equal(await position(),0);
 await task.press('ArrowRight');assert.equal(await position(),1);
 assert.equal(await sc('bento').locator('.bento-sun').count(),1);
 await btn('bento','pick-2').click();assert.equal(await sc('bento').locator('.bento-sleep i').count(),15);
 await btn('bento','pick-3').click();assert.match(await sc('bento').innerText(),/86%/);
 assert.deepEqual(await sc('bento').locator('.bento-label').evaluateAll(els=>els.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.textContent)),[]);
 const wall=()=>sc('masonry').locator('.masonry-wall button').evaluateAll(els=>els.map(el=>el.dataset.act).sort());
 const images=await wall();assert.equal(new Set(images).size,6);
 await btn('masonry','next').click();assert.deepEqual(await wall(),images);
 assert.ok(await sc('masonry').locator('.masonry-wall button').evaluateAll(btns=>btns.every(b=>b.offsetHeight>b.offsetWidth*.24)));
 await btn('masonry','photo-5').click();assert.match(await sc('masonry').innerText(),/橙色花事/);
 await btn('masonry','back').click();assert.deepEqual(await wall(),images);
 assert.equal(await sc('masonry').locator('.masonry-wall>div').count(),2);
 await btn('sidebar','pick-3').click();await btn('sidebar','pref-0').click();
 await btn('sidebar','fold').click();await btn('sidebar','pick-0').click();
 assert.equal(await sc('sidebar').locator('.workspace.night').count(),1);
 await btn('dashboard','bar-1').click();
 assert.match(await sc('dashboard').locator('output').innerText(),/第 2 周.*12,500/);
 await btn('dashboard','metric-2').click();assert.match(await sc('dashboard').locator('output').innerText(),/第 2 周.*7.3%/);
 await btn('dashboard','pick-0').click();assert.equal(await sc('dashboard').locator('.dash-bars button').count(),7);
 await btn('dashboard','bar-4').click();assert.match(await sc('dashboard').locator('output').innerText(),/周五.*8.8%/);
 await btn('cards','pick-2').click();assert.match(await sc('cards').locator('.album-summary').innerText(),/茶园 · 46 张/);
 await btn('holygrail','right').click();await btn('holygrail','layer-2').click();
 assert.match(await sc('holygrail').locator('.editor-styles').innerText(),/148/);
 const ink=()=>sc('holygrail').locator('.editor-center>div').evaluate(el=>getComputedStyle(el).backgroundColor);
 const before=await ink();await btn('holygrail','color').click();assert.notEqual(await ink(),before);
 assert.equal(await sc('bottom').locator('.travel-route').count(),1);
 await btn('bottom','pick-2').click();assert.equal(await sc('bottom').locator('.travel-saved>div').count(),2);
 for(let i=0;i<2;i++){
  assert.ok(await sc('newspaper').evaluate(el=>el.querySelector('p').getBoundingClientRect().bottom<el.querySelector('.news-foot').getBoundingClientRect().top));
  await btn('newspaper','next').click();
 }
 await range.press('Home');
 const grid=sc('responsive'),input=grid.locator('input');
 await input.press('Home');
 assert.equal(await grid.locator('.responsive-window').getAttribute('data-cols'),'1');
 const counts=await grid.evaluate(root=>{
  const input=root.querySelector('input'),cols=new Set();
  for(let v=Number(input.min);v<=Number(input.max);v++){
   input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}));
   const tiles=Array.from(root.querySelectorAll('.resp-tiles>div'));
   const count=tiles.filter(el=>el.offsetTop===tiles[0].offsetTop).length;
   if(String(count)!==root.querySelector('.responsive-window').dataset.cols)throw Error('Wrong column count at '+v);
   if(tiles.some(el=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))throw Error('Weather card overflow at '+v);
   cols.add(count);
  }
  return Array.from(cols);
 });
 assert.deepEqual(counts,[1,2,3]);
 await input.press('Home');
 assert.equal(await btn('master','pick-2').getAttribute('aria-pressed'),'true');
 assert.equal(await btn('accordion','pick-1').getAttribute('aria-expanded'),'true');
 for(const id of [0,1,1,2,3])await btn('kanban','move-'+id).click();
 assert.equal(await sc('kanban').locator('.k-vacant').count(),2);
 assert.match(await sc('kanban').locator('.k-status').innerText(),/5 \/ 5/);
 assert.equal(await range.inputValue(),'30')
 assert.ok((await sc('master').innerText()).includes('这一期'))
 assert.ok((await sc('table').locator('.file-row').nth(1).innerText()).includes('Notes.txt'))
 console.log(await sc('split').evaluate(el=>[el.clientWidth,el.querySelector('strong').clientWidth,el.querySelector('strong').scrollWidth]))
 await p.waitForTimeout(330);await p.mouse.move(1,1);await p.evaluate(()=>scrollTo(0,0));
 const o=await p.locator('.sc').evaluateAll(els=>els.map(el=>[el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]).filter(x=>x[1]>1||x[2]>1))
 console.log(w,o)
 if(w>800)await p.locator('#gallery').screenshot({path:'work/qa/layout-changed.png'})
 await p.close()
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
