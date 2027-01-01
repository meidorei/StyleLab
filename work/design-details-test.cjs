// Actual cover hit targets, guide round trips and narrow-screen task changes.
const assert=require('node:assert/strict');
const {prep,launch,path,url,readArtwork}=require('./common.cjs');
const start=process.argv.includes('--root')?require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href:url;
const cover=(p,id)=>p.locator('#gallery [data-scene="'+id+'"]');
const open=async(p,id)=>{
 await p.locator('#card-title-'+id).click();
 await p.waitForSelector('#detail[open] .study-stage');
};
const close=p=>p.locator('#detail [data-do=close]').click();
const choice=(p,key)=>p.locator('#detail [data-choice="'+key+'"]');
const choose=async(p,...keys)=>{for(const key of keys)await choice(p,key).click()};
const center=async locator=>locator.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));

async function roundTrips(p){
 const handbook=cover(p,'corporate-flat'),check=handbook.locator('.join-check');
 await handbook.locator('.mc-figure').click();
 assert.equal(await check.getAttribute('aria-pressed'),'true');
 await open(p,'corporate-flat');
 assert.equal(await p.locator('#detail .join-progress output').textContent(),'1 / 3');
 await choose(p,'mode:1','check:1','check:0');await close(p);
 assert.equal(await check.getAttribute('aria-pressed'),'false');
 await check.press('Space');await open(p,'corporate-flat');
 assert.equal(await p.locator('#detail .join-progress output').textContent(),'2 / 3');
 await close(p);
 const letter=cover(p,'romance');
 await letter.locator('.mc-change').click();await letter.locator('.mc-expand').click();
 assert.match(await letter.innerText(),/沙漠之城/);
 const ink=letter.locator('textarea');
 assert.match(await ink.inputValue(),/日落之前/);
 await ink.fill('风吹过沙丘。');await ink.press('Escape');
 for(let i=0;i<6;i++)await letter.locator('.mc-change').click();
 assert.match(await letter.innerText(),/风吹过沙丘/);
 await letter.locator('.mc-go').click();await open(p,'romance');
 const editor=p.locator('#detail [data-adjust=ink]');
 assert.equal(await editor.inputValue(),'风吹过沙丘。');
 const draft='给另一座城的你写一封信\n<i>雨后 & 晴</i>';
 await editor.fill(draft);await choose(p,'seal');await close(p);
 assert.match(await letter.innerText(),/一封信/);
 assert.equal(await letter.locator('.mc-go i').count(),0);
 assert.match(await letter.locator('.postmark').textContent(),/已盖戳/);
 await letter.locator('.mc-go').click();await open(p,'romance');
 assert.equal(await editor.inputValue(),draft);
 await editor.fill('');await close(p);
 assert.equal(await ink.inputValue(),'');
 assert.equal(await ink.getAttribute('placeholder'),'写一张明信片');
 await open(p,'romance');assert.equal(await editor.inputValue(),'');await close(p);
 await ink.fill('长'.repeat(80));
 await letter.locator('.mc-expand').click();
 assert.match(await letter.locator('.mc-go b').textContent(),/^长{15}…$/);
 await letter.locator('.mc-go').click();assert.equal(await ink.inputValue(),'长'.repeat(80));

 const runs=cover(p,'linear-eng'),range=runs.locator('input'),selected=runs.locator('.build-column.selected b');
 await center(range);
 for(let i=0;i<5;i++){
  const box=await range.boundingBox();
  for(const edge of [.07,.5,.93]){
   await range.click({position:{x:(i+edge)*box.width/5,y:box.height*.52}});
   assert.equal(await selected.textContent(),'#'+(418-i));
  }
 }
 await range.press('End');assert.equal(await selected.textContent(),'#418');
 await range.press('ArrowRight');assert.equal(await selected.textContent(),'#417');
 await range.press('Home');assert.equal(await selected.textContent(),'#414');
 const box=await range.boundingBox();
 await p.mouse.move(box.x+box.width*.9,box.y+box.height*.6);await p.mouse.down();
 await p.mouse.move(box.x+box.width*.5,box.y+box.height*.6,{steps:8});await p.mouse.up();
 assert.equal(await selected.textContent(),'#416');
 await open(p,'linear-eng');
 assert.match(await p.locator('#detail .ci-log output').textContent(),/320px/);
 await choose(p,'rerun');await close(p);
 assert.equal(await selected.textContent(),'#416');
 assert.match(await runs.locator('output').textContent(),/重试成功/);
 await runs.locator('.mc-go').click();assert.match(await runs.innerText(),/4 \/ 5 通过/);
 await runs.locator('.mc-go').click();
 await open(p,'linear-eng');assert.match(await p.locator('#detail .ci-log').innerText(),/重试成功/);
 await close(p);
}
async function compactList(p){
 await p.locator('[data-view=list]').first().click();
 for(const id of ['corporate-flat','linear-eng','romance']){
  const frame=cover(p,id),toggle=p.locator('[data-preview-size="'+id+'"]');
  const sample=()=>frame.evaluate(n=>[n.querySelector('.sc').dataset.step,n.querySelector('textarea')?.value,
   n.querySelector('.join-check')?.getAttribute('aria-pressed'),n.querySelector('.build-column.selected b')?.textContent]);
  const initial=await sample(),width=(await frame.boundingBox()).width;
  assert.ok(width<220);
  await toggle.tap();
  assert.ok((await frame.boundingBox()).width>width*1.7);assert.deepEqual(await sample(),initial);
  await toggle.tap();assert.deepEqual(await sample(),initial);
  assert.ok(await frame.evaluate(n=>{
   const outer=n.getBoundingClientRect();
   return [...n.querySelectorAll('button,textarea,input,output')].every(el=>{
    const r=el.getBoundingClientRect();
    return !r.width||(r.left>=outer.left-1&&r.right<=outer.right+1&&r.top>=outer.top-1&&r.bottom<=outer.bottom+1);
   });
  }),id+' compact bounds');
 }
}
async function comparison(p){
 for(const id of ['corporate-flat','linear-eng'])await p.locator('#gallery [data-card="'+id+'"] [data-pin]').click();
 await p.evaluate(()=>gotoPage('compare',false));
 for(const [id,size] of [['corporate-flat',4],['linear-eng',3]]){
  const sample=p.locator('#comparison [data-scene="'+id+'"]');
  const pages=[];
  for(let i=0;i<size;i++){
   pages.push(await sample.innerText());
   await sample.locator('[data-act=next]').click();
  }
  assert.equal(new Set(pages).size,size);
  assert.equal(await sample.innerText(),pages[0]);
 }
}
async function swipe(p,track,direction){
 await center(track);
 const box=await track.boundingBox(),cdp=await p.context().newCDPSession(p);
 const y=box.y+Math.min(box.height*.32,115),dx=box.width*direction;
 const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,id:5}]});
 try{
  const x=box.x+box.width*.5-dx*.34;
  await touch('touchStart',x);
  for(let i=1;i<=12;i++){await touch('touchMove',x+dx*.68*i/12);await p.waitForTimeout(18)}
  await touch('touchEnd');
 }finally{await cdp.detach()}
}
async function board(p,mobile){
 await open(p,'atlassian');
 const page=p.locator('#detail .project-board'),track=page.locator('.board-lanes');
 const row=i=>page.locator('[data-item="'+i+'"]'),find=s=>page.locator(s);
 const input=find('[type=search]'),counts=()=>find('.board-tabs span').allTextContents();
 const activeLane=async i=>{
  await p.waitForFunction(i=>{
   const track=document.querySelector('.project-board .board-lanes');
   const at=track?.children[i],bounds=track?.getBoundingClientRect(),r=at?.getBoundingClientRect();
   return document.querySelector('.board-tabs [aria-pressed=true]')?.dataset.id===String(i)&&
    r.left>=bounds.left-1&&r.right<=bounds.right+1;
  },i,{timeout:3000});
 };
 assert.deepEqual(await counts(),['2','2','1']);
 assert.equal(await row(2).getAttribute('data-active'),'true');
 if(mobile){
  await activeLane(1);
  await swipe(p,track,-1);await activeLane(2);
  await swipe(p,track,1);await activeLane(1);
  await find('[data-board=lane][data-id="1"]').press('ArrowLeft');await activeLane(0);
  await find('[data-board=lane][data-id="0"]').press('ArrowRight');await activeLane(1);
 }
 await row(2).locator('[data-task=step]').click();
 assert.deepEqual(await counts(),['2','1','2']);
 assert.equal(await row(2).getAttribute('data-progress'),'2');
 if(mobile)await activeLane(2);
 assert.ok(await row(2).evaluate(n=>n.contains(document.activeElement)));
 await row(2).locator('[data-board=status]').click();
 await row(2).locator('[data-phase="1"]').click();
 if(mobile)await activeLane(1);
 assert.ok(await row(2).evaluate(n=>n.contains(document.activeElement)));
 await input.fill('主题配色');assert.deepEqual(await counts(),['1','0','0']);
 if(mobile)await activeLane(0);
 await input.fill('des-40');assert.deepEqual(await counts(),['0','1','0']);
 const occupied=await page.evaluate(n=>n.clientHeight);
 await find('[data-board=person][data-id="3"]').click();
 assert.match(await page.innerText(),/没有匹配/);
 assert.equal(await page.evaluate(n=>n.clientHeight),occupied,'empty search should not shift the guide');
 await find('[data-board=clear]').click();assert.deepEqual(await counts(),['2','2','1']);
 await find('[data-board=person][data-id="2"]').click();
 assert.deepEqual(await counts(),['0','1','0']);
 await row(2).locator('[data-task=inspect]').click();
 await row(2).locator('textarea').fill('交互检查');
 await row(2).locator('[data-task=owner]').click();
 assert.equal(await row(2).locator('textarea').inputValue(),'交互检查');
 assert.equal(await find('[data-board=person][aria-pressed=true]').count(),0);
 await p.keyboard.press('Escape');assert.equal(await row(2).locator('textarea').count(),0);
 await find('[data-task=add]').click();
 await find('.task-form input').fill('检查操作范围');await find('.task-form input').press('Enter');
 const added=page.locator('.board-card').filter({hasText:'检查操作范围'});
 if(mobile)await activeLane(0);
 await added.locator('[data-task=inspect]').click();
 await added.locator('[data-task=delete]').click();assert.equal(await added.count(),0);
 await find('[data-task=restore]').click();assert.equal(await added.count(),1);
 await added.locator('[data-task=step]').click();
 if(mobile){
  await activeLane(1);
  const viewport=p.viewportSize();
  await p.setViewportSize({width:1366,height:960});
  await p.waitForFunction(()=>document.querySelector('.board-lanes').clientWidth>680);
  await p.setViewportSize(viewport);await activeLane(1);
 }
 await close(p);
 const issue=cover(p,'atlassian').locator('[data-preview-task="2"]');
 await issue.click();assert.equal(await issue.getAttribute('data-phase'),'2');
 await open(p,'atlassian');
 if(mobile)await activeLane(2);
 assert.equal(await row(2).getAttribute('data-active'),'true');
 await row(2).locator('[data-task=step]').click();
 await close(p);assert.equal(await issue.getAttribute('data-phase'),'0');
}
async function routes(p){
 await open(p,'uber');
 const app=p.locator('#detail [data-case=uber]');
 await choose(p,'map-to');await p.keyboard.press('Escape');
 assert.equal(await app.locator('.ride-picker').count(),0);
 assert.equal(await app.locator('[data-choice=to]').evaluate(n=>n===document.activeElement),true);
 await choose(p,'map-pickup','pick-pickup:1','car','pick-car:1');
 assert.match(await app.innerText(),/¥23/);
 await choose(p,'mode:0');assert.equal(await choice(p,'car').count(),0);
 await choose(p,'mode:1','ride');assert.match(await app.innerText(),/舒适型/);
 const conflicts=await app.evaluate(root=>{
  const issues=[];
  const click=key=>root.querySelector('[data-choice="'+key+'"]').click();
  const rect=el=>el.getBoundingClientRect();
  for(let to=0;to<3;to++)for(let pickup=0;pickup<2;pickup++){
   click('to');click('pick-to:'+to);click('pickup');click('pick-pickup:'+pickup);
   const selected=root.querySelector('.ride-select').innerText;
   for(let step=-1;step<3;step++){
    if(step>=0)click('step');
    const map=root.querySelector('.ride-map'),bounds=rect(map),bottom=rect(root.querySelector('.ride-drawer')).top;
    const labels=[...map.querySelectorAll('.ride-spot,.ride-destination')];
    const parts=[...labels,...map.querySelectorAll('.map-pin,.map-origin,.ride-car,.map-labels text')];
    const path=map.querySelector('path[stroke-width="7"]'),matrix=path.getScreenCTM(),length=path.getTotalLength();
    const points=Array.from({length:101},(_,j)=>path.getPointAtLength(length*j/100).matrixTransform(matrix));
    for(const [i,label] of labels.entries()){
     const a=rect(label),issue=reason=>issues.push([to,pickup,step,label.innerText,reason]);
     if(Math.min(a.left-bounds.left,a.top-bounds.top,bounds.right-a.right,bottom-a.bottom)<0)issue('outside map');
     for(const other of parts.slice(i+1)){
      const b=rect(other);
      if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)issue(other.textContent||other.getAttribute('class'));
     }
     if(points.some(t=>t.x>a.left-1&&t.x<a.right+1&&t.y>a.top-1&&t.y<a.bottom+1))issue('route covered');
    }
   }
   if(!root.querySelector('.ride-drawer h2').textContent.includes('车辆已到'))issues.push('not arrived');
   click('cancel');
   if(root.querySelector('.ride-select').innerText!==selected)issues.push('lost trip');
  }
  return issues;
 });
 assert.deepEqual(conflicts,[]);await close(p);
}
async function reading(p){
 await open(p,'contrast');
 const app=p.locator('#detail [data-case=contrast]');
 await choose(p,'shelf','book:0','format','size:2','lines');
 await p.keyboard.press('Escape');
 assert.equal(await choice(p,'format').getAttribute('aria-expanded'),'false');
 await choice(p,'format').press('ArrowDown');
 await choose(p,'mark');
 const marked=await app.locator('.focus-paragraph').innerText();
 await choice(p,'mark').press('ArrowRight');
 assert.match(await app.innerText(),/木桥的声音/);
 for(const i of [1,2,3]){
  await choose(p,'shelf','book:'+i);
  assert.equal(await choice(p,'resume').count(),0);
  await choose(p,'mark','next','resume');
  assert.match(await app.locator('.focus-index').innerText(),/第 1 .*已标记/);
 }
 await choose(p,'shelf','book:0','resume');
 assert.equal(await app.locator('.focus-paragraph').innerText(),marked);
 assert.deepEqual(await app.locator('.focus-paragraph p').evaluate(n=>{
  const c=getComputedStyle(n),b=n.closest('.study-body').getBoundingClientRect();
  return [c.fontSize,c.lineHeight,n.getBoundingClientRect().top+parseFloat(c.lineHeight)<=b.bottom,n.scrollWidth<=n.clientWidth+1];
 }),['30px','60px',true,true]);
 await close(p);
}
async function rapidInput(p){
 const bloom=cover(p,'bloom-toggle'),flower=bloom.locator('[role=switch]');
 await center(flower);
 const pose=()=>bloom.locator('.bloom-stem').evaluate(n=>{
  const a=n.getBoundingClientRect(),b=n.closest('button').getBoundingClientRect();
  return [a.x-b.x,a.y-b.y,a.width,a.height,b.width,b.height].map(Math.round);
 });
 const initial=await pose();
 await flower.click();await p.waitForTimeout(120);await flower.press('Space');
 assert.equal(await flower.getAttribute('aria-checked'),'false');assert.deepEqual(await pose(),initial);
 await flower.press('Enter');assert.equal(await flower.getAttribute('aria-checked'),'true');
 await p.waitForTimeout(800);assert.deepEqual(await pose(),initial);
 const skeleton=cover(p,'shimmer'),chat=cover(p,'loader');
 for(const [frame,button,busy,done] of [[skeleton,'.motion-play','.sk-body[aria-busy=true]','.sk-info[aria-hidden=false]'],[chat,'.load-button','.load-button[aria-busy=true]','.load-button[aria-busy=false]']]){
  await center(frame);
  const play=frame.locator(button);
  await play.click();await p.waitForTimeout(400);await play.click();
  assert.equal(await frame.locator(busy).count(),1);
  await frame.locator(done).waitFor({state:'attached',timeout:3500});
  assert.ok(await play.evaluate(el=>document.activeElement===el));
 }
 assert.match(await chat.innerText(),/老地方见/);
 assert.equal(await skeleton.locator('.sk-info b').textContent(),'山间的清晨');
 await skeleton.locator('.motion-play').click();
 await skeleton.locator('.sk-info[aria-hidden=false]').waitFor({state:'attached'});
 assert.equal(await skeleton.locator('.sk-info b').textContent(),'海边来信');
}
(async()=>{
 const b=await launch();
 try{
  for(const w of [390,1440,320]){
   const mobile=w<600;
   const p=await prep(b,w,mobile?842:960,{reducedMotion:mobile?'reduce':'no-preference',hasTouch:mobile},start);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(5500);await readArtwork(p);
   await roundTrips(p);console.log(w,'cover actions and return state');
   await board(p,mobile);console.log(w,'search, swipe, move and restore');
   await routes(p);await reading(p);console.log(w,'map positions and independent bookmarks');
   await rapidInput(p);console.log(w,'reversible toggle and repeated loading');
   if(mobile)await compactList(p);else await comparison(p);
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await b.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
