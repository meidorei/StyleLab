// Exercise visible popups (not just selectOption), including menus inside modal dialogs.
const {path,launch,url}=require('./common.cjs');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const expected=require('./expected.cjs');
const preview=pathToFileURL(path.join(__dirname,'..','index.html')).href;
(async()=>{const browser=await launch();try{
 for(const [width,height,compat] of [[1280,850,false],[390,844,false],[320,680,true],[1366,768,true]]){
  const touch=width<600;
  const file=touch?preview:url;
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,locale:'zh-CN'});
  p.setDefaultTimeout(4400);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130))});
  await p.route(/^https?:/,r=>{errors.push(r.request().url());r.abort()});
  if(compat)await p.addInitScript(()=>{
   const supports=CSS.supports.bind(CSS);
   CSS.supports=(...args)=>args[0]==='appearance:base-select'?false:supports(...args);
  });
  await p.goto(file+'#lab/glass/wallet');
  const first=s=>p.locator(s).first();
  const act=async loc=>touch?loc.tap():loc.click();
  const use=async s=>act(first(s));
  const field=sel=>compat?first(sel).locator('..'):first(sel);
  const openMenus=compat?'.menu-list:not([hidden])':'select:open';
  const entries=p.locator(openMenus+' .menu-option');
  const closed=async()=>assert.equal(await p.locator(openMenus).count(),0,'Popup still open');
  const press=key=>p.keyboard.press(key);
  async function open(sel,count){
   await act(field(sel));
   await first(openMenus).waitFor({state:'attached'});
   if(count)assert.equal(await entries.count(),count,sel);
   const current=entries.and(p.locator(':is(:checked,[aria-selected=true])'));
   assert.equal(await current.count(),1);
   const info=await current.evaluate(e=>{
    const r=e.getBoundingClientRect(),s=getComputedStyle(e);
    return {
     x:r.x,y:r.y,right:r.right,bottom:r.bottom,h:r.height,
     styled:parseFloat(s.borderRadius)>0&&s.backgroundColor!=='rgba(0, 0, 0, 0)',
     tick:getComputedStyle(e.querySelector('.menu-tick')).visibility,
     clipped:e.scrollWidth>e.clientWidth+1
    }
   });
   assert.ok(info.x>0&&info.y>0&&info.right<=width&&info.bottom<=height,JSON.stringify([sel,info]));
   assert.ok(info.styled&&!info.clipped&&info.h>=(touch?44:40),JSON.stringify([sel,info]));
   assert.equal(info.tick,'visible');
  }
  async function choose(i){
   const option=entries.nth(i);
   // Short viewports show only five rows. Bring the option inside the list before tapping its center.
   if(compat){
    await option.scrollIntoViewIfNeeded();
    assert.ok(await option.evaluate(row=>{
     const box=row.getBoundingClientRect();
     return row.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
    }),'List item must receive the tap');
   }
   const box=await option.boundingBox();
   const x=box.x+box.width/2,y=box.y+box.height/2;
   if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
   await closed();
  }
  await open('#lab-effect',6);
  assert.equal(await entries.locator('.motion-mark').count(),6);
  if(!touch){
   for(const [i,mark] of ['spring','stagger','ripple','slide','fade','none'].entries()){
    const row=entries.nth(i),r=await row.boundingBox();
    await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
    const names=await row.evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.animationName));
    assert.ok(mark==='none'?names.length===0:names.includes('menu-'+mark),mark);
   }
   assert.equal(await first('#lab-effect').inputValue(),'spring');
  }
  await press('ArrowDown');await press('Escape');await closed();
  assert.equal(await first('#lab-effect').inputValue(),'spring');
  await field('#lab-effect').focus();await press('Space');await press('ArrowDown');await press('Enter');
  assert.equal(await first('#lab-effect').inputValue(),'stagger');
  assert.ok(p.url().includes('motion=stagger'));
  assert.ok(await field('#lab-effect').evaluate(el=>el===document.activeElement));
  await open('#lab-effect',6);
  await choose(2);
  assert.equal(await first('#lab-effect').inputValue(),'ripple');
  await open('#lab-effect',6);await press('End');await press('Enter');await closed();
  assert.ok(await first('[data-lab=play]').isDisabled());
  await use('[data-do=theme]');
  await open('#lab-scene',expected.scenes);assert.equal(await entries.locator('.menu-tag').count(),0);
  await press('Home');await press('Enter');
  assert.equal(await first('#lab-scene').inputValue(),'journal');
  await use('[data-lab=next]');assert.equal(await first('#lab-scene').inputValue(),'journal');
  await open('#lab-effect');await p.mouse.click(2,2);await closed();
  await p.goto(file+'#lab/glass/tasks');await use('[data-task=add]');
  await p.fill('.task-form input','未提交的任务');
  await open('#lab-effect',6);await press('Escape');
  assert.equal(await first('.task-form input').inputValue(),'未提交的任务');
  await use('.lab-choice>button');
  await open('#picker [data-filter=scene]',expected.scenes+1);await press('Escape');await closed();
  assert.equal(await p.locator('#picker[open]').count(),1);
  await open('#picker [data-filter=scope]',3);await choose(1);
  assert.equal(await p.locator('#picker [data-use-theme]').count(),expected.classic);
  await press('Escape');
  await use('nav [data-route=explore]');await use('[data-refine]');
  await open('#refine [data-filter=family]',9);await choose(1);
  assert.equal(await first('#refine [data-filter=family]').inputValue(),'simple');
  await use('#refine [data-remove-filter=all]');
  assert.equal(await first('#refine [data-filter=family]').inputValue(),'');
  await use('[data-cat=motion]');await use('[data-open=spring]');
  assert.equal(await p.locator('#detail .menu-field,#detail [data-speed]').count(),0);
  assert.equal(await p.locator('#detail[open]').count(),1);
  await first('#detail [data-run]').focus();await press('Tab');
  assert.ok(await first('#detail [data-reset-scene]').evaluate(el=>el===document.activeElement));
  assert.equal(await first('#detail .sample').evaluate(el=>el.style.getPropertyValue('--speed')),'');
  await use('#detail [data-skill=spring]');
  // Reproduce a fast tap during dialog entry even when the test driver waits for stable bounds.
  if(compat)await first('#skill-reader').evaluate(dialog=>{
   const opening=dialog.getAnimations().find(a=>a.animationName==='enter-dialog');
   if(opening){opening.pause();opening.currentTime=48}
  });
  await open('[data-skill-jump]');await press('Escape');await closed();
  assert.equal(await p.locator('#skill-reader[open]').count(),1);
  await open('[data-skill-jump]');
  const index=await entries.evaluateAll(rows=>rows.findIndex(row=>row.textContent==='动效参数'));
  assert.ok(index>0);
  await choose(index);
  const heading=first('#skill-reader .skill-chapter h3:focus');
  await heading.waitFor();
  assert.equal(await heading.innerText(),'动效参数');
  assert.ok(await heading.evaluate(el=>{
   const frame=el.getBoundingClientRect(),body=el.closest('.skill-content').getBoundingClientRect();
   return frame.top>=body.top&&frame.bottom<=body.bottom&&el.closest('.skill-chapter').innerText.includes('331 ms');
  }),'Chapter selection scrolls to the motion parameters');
  assert.equal(await first('[data-skill-jump]').inputValue(),'');
  await open('[data-skill-jump]');await choose(1);
  await first('#skill-reader .skill-content:focus').waitFor();
  assert.equal(await first('.skill-content').evaluate(el=>el.scrollTop),0);
  if(!touch){
   await open('[data-skill-jump]');
   await press('Home');
   for(let i=0;i<index;i++)await press('ArrowDown');
   await press('Enter');await closed();
   await heading.waitFor();
   assert.equal(await heading.innerText(),'动效参数');
   await press('Tab');
   assert.equal(await p.locator('#skill-reader [data-skill-section]:focus').getAttribute('aria-label'),'复制动效参数');
  }
  await use('[data-skill-close]');
  await p.waitForURL(file+'#demo/spring');
  if(!touch){
   await press('Escape');
   await p.emulateMedia({reducedMotion:'reduce'});
   await p.goto(file+'#lab/glass/wallet');
   await open('#lab-effect',6);
   const row=entries.nth(2),r=await row.boundingBox();
   await p.mouse.move(r.x+22,r.y+20);
   assert.equal(await row.evaluate(el=>el.getAnimations({subtree:true}).length),0);
  }
  assert.deepEqual(errors,[]);
  console.log(width,compat?'compatibility':'native','menu styling, selection, keyboard, dialogs, focus and draft preservation OK');
  await p.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
