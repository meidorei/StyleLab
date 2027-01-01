// Changing the studio's visual style must not exchange the user's task or its data.
const assert=require('node:assert/strict');
const {launch,prep,url}=require('./common.cjs');
const {categories}=require('./expected.cjs');

async function compare(p){
 const lab=p.locator('#lab'),scene=lab.locator('#lab-scene');
 const change=key=>lab.locator('[data-lab="'+key+'"]').click();
 const choose=async id=>{
  await lab.locator('.lab-choice>button').click();
  await p.locator('#picker [data-use-theme="'+id+'"]').click();
 };
 const press=(op,key)=>lab.locator('.pd-app [data-op="'+op+'"]'+(key==null?'':'[data-key="'+key+'"]')).first().click();
 const current=()=>p.evaluate(()=>labState.theme);
 await press('account',1);await press('flip');await press('filter',2);await press('money',1);
 const receipt=await lab.locator('.pd-receipt').textContent();
 assert.match(receipt,/7306/);
 const check=async()=>{
  assert.equal(await scene.inputValue(),'wallet');
  assert.equal(await lab.locator('.pd-wallet').getAttribute('aria-pressed'),'true');
  assert.equal(await lab.locator('.pd-receipt').textContent(),receipt);
  assert.match(p.url(),/#lab\/[^/]+\/wallet(?:\?|$)/);
 };
 await change('next');assert.notEqual(await current(),'metal');await check();
 await change('prev');assert.equal(await current(),'metal');await check();
 await p.keyboard.press('Alt+ArrowDown');assert.notEqual(await current(),'metal');await check();
 await p.keyboard.press('Alt+ArrowUp');assert.equal(await current(),'metal');await check();
 await change('shuffle');assert.notEqual(await current(),'metal');await check();
 await choose('glass');await check();
 const count=await p.evaluate(text=>{
  const first=session('wallet');
  for(const {id} of labStyles){
   chooseStyle(id);renderLab();
   const receipt=$('#lab .pd-receipt');
   if(labState.scene!=='wallet'||currentStyle().id!==id||first!==session('wallet')||
    !$('#lab [data-op=account][data-key="1"][aria-pressed=true]')||!$('#lab .pd-wallet[aria-pressed=true]')||
    !$('#lab .pd-records [data-op=filter][data-key="2"][aria-pressed=true]')||
    receipt?.textContent!==text||!receipt.getBoundingClientRect().height)throw Error('Wallet changed in '+id);
  }
  return labStyles.length;
 },receipt);
 assert.equal(count,categories.visual);
 await scene.selectOption('sound');
 await choose('vapor');await press('track',1);await press('favorite');
 const field=name=>lab.locator('[data-field="'+name+'"]');
 await field('position').press('Home');await field('position').press('ArrowRight');
 const time=await field('position').inputValue();
 assert.equal(time,'1');
 assert.equal(await field('position').getAttribute('aria-valuetext'),'00:01');
 for(const id of ['neo','y2k','oled','cassette','spotify','vapor']){
  await choose(id);
  assert.equal(await scene.inputValue(),'sound');
  assert.equal(await lab.locator('.track-credit h2').textContent(),'Cosmos');
  assert.equal(await lab.locator('[data-op=track]').count(),4);
  assert.equal(await field('position').inputValue(),time);
  assert.equal(await lab.locator('[data-op=favorite]').getAttribute('aria-pressed'),'true');
  assert.equal(await lab.locator('.pd-app :is(.audio-sky,.pd-listen,[data-op=sleep],[data-op=wind])').count(),0);
 }
 await scene.selectOption('chat');await choose('claude');
 await field('message').fill('在书店门口见');
 for(const id of ['discord','soft-glow','claude']){
  await choose(id);
  assert.equal(await field('message').inputValue(),'在书店门口见');
  assert.doesNotMatch(await lab.locator('.chat-window .pd-name').textContent(),/设计助手/);
 }
 await scene.selectOption('journal');await press('page',4);await press('read');await press('save');
 const article=await lab.locator('.pd-story h3').textContent();
 for(const id of ['japan-edit','mono','romance','risograph']){
  await choose(id);
  assert.equal(await lab.locator('.pd-story h3').textContent(),article);
  assert.equal(await lab.locator('.pd-story [data-op=save]').getAttribute('aria-pressed'),'true');
  assert.equal(await lab.locator('.pd-journal.is-reading').count(),1);
  assert.equal(await lab.locator('[data-op=page][aria-pressed=true]').getAttribute('data-key'),'4');
 }
 await scene.selectOption('notes');await choose('vscode');
 await field('title').fill('旅行清单');await press('source');
 const source=await lab.locator('.doc-markdown').textContent();
 assert.match(source,/旅行清单/);
 for(const id of ['safari','glass','arc']){
  await choose(id);
  assert.equal(await lab.locator('.doc-markdown').textContent(),source);
 }
 await press('source');
 assert.equal(await field('title').inputValue(),'旅行清单');
 await scene.selectOption('home');await choose('jelly');await press('fan');
 await choose('apple');
 assert.equal(await lab.locator('[data-op=fan]').getAttribute('aria-pressed'),'true');
 await choose('jelly');
 assert.equal(await lab.locator('.jelly-fixture').count(),0);
 assert.equal(await lab.locator('[data-op=fan]').getAttribute('aria-pressed'),'true');
 await scene.selectOption('tasks');
 await lab.locator('[data-lab-set=mode][data-value=board]').click();
 await lab.locator('#lab-effect').selectOption('slide');
 await lab.locator('[data-task=add]').click();
 const draft=lab.locator('.task-form input');
 await draft.fill('检查窄屏');
 const titles=await lab.locator('.task-name').allTextContents();
 await change('shuffle');await choose('linear');
 assert.equal(await draft.inputValue(),'检查窄屏');
 assert.equal(await lab.locator('.task-product').getAttribute('data-mode'),'board');
 assert.equal(await lab.locator('#lab-effect').inputValue(),'slide');
 assert.deepEqual(await lab.locator('.task-name').allTextContents(),titles);
}

async function fromGallery(p){
 await p.goto(url);
 const card=p.locator('#gallery [data-card=metal]');
 await card.locator('[data-experience]').click();
 assert.equal(await p.inputValue('#lab-scene'),'tasks');
 await p.selectOption('#lab-scene','wallet');
 await p.click('#lab [data-op=flip]');
 await p.click('#lab [data-lab=back]');
 await card.locator('[data-act=pick-1]').click();
 assert.equal(await card.locator('.mc-tempo-value strong').textContent(),'120');
 await card.locator('.study-open').click();
 const view=p.locator('#detail [data-case=metal]');
 assert.equal(await view.locator('.tempo-readout output').textContent(),'120');
 assert.equal(await view.locator('.ex-drawing').count(),0);
 assert.equal(await view.locator('.tempo-panel > .tempo-actions:last-child').count(),1);
 assert.equal(await view.locator('[role=status]').textContent(),'');
 const action=key=>view.locator('[data-choice="'+key+'"]').click();
 await action('tap');assert.equal(await view.locator('.tempo-tap').textContent(),'再点一次');
 await action('tap');assert.equal(await view.locator('.tempo-tap').textContent(),'点按测速');
 await view.locator('[data-adjust=bpm]').press('End');
 await action('meter:2');await action('play');
 await p.waitForFunction(()=>instanceState('metal').bars>0);
 assert.equal(await view.locator('.tempo-beats .on').count(),1);
 await action('mute');await action('play');
 assert.match(await view.locator('[role=status]').textContent(),/已暂停/);
 assert.equal(await view.locator('.tempo-play').innerText(),'继续练习');
 // Chromium includes clipped screen-reader text in innerText. Check its placement separately.
 assert.equal(await view.locator('header [role=status]').evaluate(el=>getComputedStyle(el).clipPath),'inset(50%)');
 assert.doesNotMatch(await view.locator('.tempo-panel').innerText(),/已暂停|重音|静音练习/);
 await action('reset');assert.equal(await view.locator('.tempo-count').textContent(),'0 小节');
 await action('play');
 await p.click('#detail .study-tools [data-use-theme=metal]');
 await p.waitForURL(/#lab\/metal\/wallet/);
 assert.equal(await p.getAttribute('#lab .pd-wallet','aria-pressed'),'true');
 assert.equal(await p.evaluate(()=>instanceState('metal').running),false);
}

(async()=>{
 const browser=await launch();
 try{
  for(const width of [1440,390]){
   const p=await prep(browser,width,940,{hasTouch:width<500,reducedMotion:'reduce'},url+'#lab/metal/wallet');
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(12000);
   await compare(p);await fromGallery(p);
   assert.deepEqual(errors,[]);await p.close();
   console.log(width,categories.visual,'wallet styles, shared tasks, cover and guide passed');
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
