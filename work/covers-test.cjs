const {launch,path}=require('./common.cjs');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await launch();
 try{
  const p=await browser.newPage({viewport:{width:1366,height:870},locale:'zh-CN',reducedMotion:'reduce'});
  const failures=[];
  p.on('pageerror',e=>failures.push(e.message));p.on('requestfailed',r=>failures.push(r.url().slice(0,200)));
  await p.route(/^https?:/,r=>r.abort());
  p.setDefaultTimeout(5500);
  await p.goto(pathToFileURL(path.join(__dirname,'source-bundle','StyleLab','index.html')).href);
  // Include off-screen cards in the layout pass. The gallery normally defers their paint.
  await p.addStyleTag({content:'#gallery .cover{content-visibility:visible!important}'});
  for(const width of [1366,390,320]){
   await p.setViewportSize({width,height:870});
   await p.click('[data-cat=visual]');
   const report=await p.evaluate(()=>{
    let count=0;const issues=[];
    const entries=$$('#gallery [data-card]:has(.mc)');
    const steps=e=>demos.get(e.dataset.card).count;
    const max=Math.max(...entries.map(steps));
    const composer=$('#gallery [data-card="claude"]');
    if(!$('.mc-go[aria-pressed=false]',composer)||$('[data-act^="prompt-"]',composer))issues.push(['claude','unexpected drafts']);
    // The first click writes the initial version before cycling through revisions.
    $('[data-act=next]',composer).click();
    for(let n=0;n<max;n++){
     const frames=entries.filter(e=>n<steps(e));
     if(n)for(const e of frames)$('[data-act=next]',e).click();
     for(const e of frames){
      const id=e.dataset.card,win=$('.mc-window',e),rect=win.getBoundingClientRect();
      count++;
      if(+$('.sc',e).dataset.step!==n||/undefined|NaN|\[object Object\]/.test(win.innerHTML))issues.push([id,n,'bad step or content']);
      // The grid's three metric labels replace the separate cycling control.
      const change=id==='swiss-grid'?'.mc-top .mc-metrics button[data-act=next]':'.mc-change';
      if(!$('.mc-go',win)||!$(change,win))issues.push([id,n,'missing control']);
      if(id==='swiss-grid'){
       const tabs=$$('.mc-metrics button',win);
       if(tabs.length!==3||tabs.some((tab,i)=>tab.textContent!==['访问量','订单数','回访率'][i]||
          tab.getAttribute('aria-pressed')!==String(n===i)||!tab.getBoundingClientRect().width)||
          tabs[(n+1)%3]!==$(change,win))issues.push([id,n,'metric selection or order']);
      }
      if($('[data-act=visit],[data-open],[data-experience]',win))issues.push([id,n,'navigation inside preview']);
      const route=$('.mc-travel',win);
      if(route){
       const dock=route.getBoundingClientRect();
       const occlusion=$$('.mc-top>*',win).map(el=>el.getBoundingClientRect());
       for(const marker of $$('.map-origin,.map-pin',win)){
        const r=marker.getBoundingClientRect();
        if(!r.width||r.top<rect.top||r.bottom+1>dock.top||occlusion.some(b=>r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top))issues.push([id,n,'obscured route marker']);
       }
      }
      if(id==='claude'&&($('.mc-welcome strong',win).textContent!==inviteOpenings[n]||
         !$('.mc-go[aria-pressed=true]',win)||$$('[data-act^="prompt-"]',win).length!==2))issues.push([id,n,'wrong draft']);
      if(id==='wellness'){
       const active=$$('.mc-ryokan-hours [aria-pressed=true]',win);
       if(active.length!==1||active[0].textContent!==['晨光','午后','入夜'][n]||
        +$('.mc-ryokan-view .ryokan-photo',win).dataset.view!==n)issues.push([id,n,'wrong time slot']);
      }
      const lamp=$('.mc-lamp',win);
      if(lamp){
       const room=id==='vision'?{power:true,level:[60,90,40][n]}:roomPreset(previewIndex(byId.get(id),n));
       if(id==='vision'&&(!$('.mc-change',win).textContent.includes(['书桌','窗边','沙发'][n])||
         $('.mc-presets [aria-pressed=true]',win)?.textContent!==['观影','专注','会客'][n]))issues.push([id,n,'wrong light position or mode']);
       const power=room.power?room.level/100:0;
       if(lamp.dataset.lit!==String(room.power)||+lamp.style.getPropertyValue('--power')!==power)issues.push([id,n,'wrong light']);
       if(id==='skeuo-dark'){
        const angle=parseFloat(getComputedStyle($('.meter-needle',lamp)).rotate);
        if(!Number.isFinite(angle)||Math.abs(angle-(power*106-53))>.01)issues.push([id,n,'wrong needle',angle]);
       }else{
        const point=id==='vision'?$('.vision-pin',lamp):$('.lamp-model span',lamp);
        const light=Number(getComputedStyle(point,id==='vision'?'::before':'::after').opacity);
        if(id==='vision'&&Math.abs(light-.8*power)>.001)issues.push([id,n,'wrong pin intensity']);
        if((light>0)!==room.power)issues.push([id,n,'wrong lamp glow']);
       }
      }
      for(const sub of $$('button,strong,small',win)){
       const r=sub.getBoundingClientRect();if(!r.width)continue;
       if(r.left<rect.left-1||r.top<rect.top-1||r.right>rect.right+1||r.bottom>rect.bottom+1)issues.push([id,n,sub.textContent.slice(0,20),'outside frame']);
      }
     }
    }
    return {styles:entries.length,count,issues:issues.slice(0,25)}
   });
   console.log(width,report);assert.equal(report.styles,67);assert.equal(report.count,253);assert.deepEqual(report.issues,[]);
  }
  await p.click('[data-cat=visual]');
  const cover=id=>p.locator('#gallery [data-card="'+id+'"]');
  // The same primary control is local in the gallery and opens the product in the guide.
  async function visitFromGuide(id){
   const card=cover(id),frame=p.locator('#detail .study-cover');
   const step=await card.locator('.sc').getAttribute('data-step');
   await card.locator('.card-name button').click();
   await p.click('#detail [data-jump=cover]');
   assert.equal(await frame.locator('.sc').getAttribute('data-step'),step);
   await frame.locator('[data-act=visit]').first().click();
  }
  async function returnFromGuide(){
   await p.click('[data-lab=back]');
   await p.waitForSelector('#detail[open]');
   await p.keyboard.press('Escape');
  }
  await p.click('[data-refine]');
  await p.selectOption('#refine [data-filter=scene]','parts');
  await cover('grey').locator('.mc-change').click();
  assert.equal(await cover('grey').locator('.ex-serial').textContent(),'GX–01　/　02');
  await cover('grey').locator('.mc-go').click();
  assert.equal(await cover('grey').locator('.ex-serial').textContent(),'GX–01　/　03');
  await cover('grey').locator('.card-name button').click();
  assert.equal(await p.textContent('#detail .gx-head h2'),'GX–01');
  assert.equal(await p.textContent('#detail .gx-zone[aria-pressed=true] b'),'03');
  assert.match(await p.textContent('#detail .gx-detail h3'),/音量旋钮/);
  await p.keyboard.press('Escape');
  await p.locator('#detail').waitFor({state:'hidden'});
  await cover('grey').locator('.visit-button').click();
  assert.equal(await p.textContent('#lab .ex-parts .ex-title'),'GX–03');
  assert.equal(await p.textContent('#lab .ex-parts [data-op=index][aria-pressed=true]'),'旋钮');
  await p.click('[data-lab=back]');await p.selectOption('#refine [data-filter=scene]','');
  await cover('japan-edit').locator('.mc-change').click();
  const headline=await cover('japan-edit').locator('.mc-spread strong').textContent();
  await cover('japan-edit').locator('.mc-go').click();
  assert.ok(await cover('japan-edit').locator('.mc-quote').isVisible());
  await visitFromGuide('japan-edit');
  const story=p.locator('.pd-story');
  assert.equal(await story.locator('h2').textContent(),headline);
  const paragraphs=await story.locator('p').allTextContents();
  assert.equal(paragraphs.length,3);
  assert.ok(paragraphs.every(t=>t.trim().length>12));
  assert.equal(new Set(paragraphs).size,3);
  assert.ok(await story.locator('blockquote').isVisible());
  await story.locator('[data-op=read]').click();
  assert.deepEqual(await story.locator('p').allTextContents(),[paragraphs[0]]);
  assert.equal(await story.locator('blockquote').count(),0);
  await p.locator('#lab .lab-choice>button').click();
  await p.locator('#picker [data-use-theme=red]').click();
  assert.equal(await story.locator('h2').textContent(),headline);
  assert.deepEqual(await story.locator('p').allTextContents(),[paragraphs[0]]);
  await story.locator('[data-op=read]').click();
  assert.deepEqual(await story.locator('p').allTextContents(),paragraphs);
  await returnFromGuide();await cover('spotify').locator('.mc-change').click();
  const song=await cover('spotify').locator('.mc-music strong').textContent();
  await cover('spotify').locator('.mc-go').click();
  assert.equal(await cover('spotify').locator('.mc-go').getAttribute('aria-pressed'),'true');
  await visitFromGuide('spotify');
  assert.equal(await p.textContent('.pd-player h2'),song);
  await p.waitForFunction(()=>Number(document.querySelector('[data-field=position]').value)>.1);
  await p.click('[data-op=play]');
  await returnFromGuide();await cover('filmnoir').locator('.visit-button').click();
  assert.equal(await p.locator('#lab-scene').inputValue(),'sound');
  await p.selectOption('#lab-scene','cinema');
  const screen=p.locator('.pd-viewfinder');
  const first=await screen.locator('strong').textContent();
  await screen.evaluate(el=>el.scrollIntoView({block:'center'}));
  const r=await screen.boundingBox();await p.mouse.move(r.x+r.width*.5,r.y+r.height*.7);await p.mouse.down();
  await p.mouse.move(r.x+r.width*.5,r.y+r.height*.25,{steps:7});await p.mouse.up();
  assert.notEqual(await screen.locator('strong').textContent(),first);
  await p.click('[data-op=skip][data-key="-1"]');
  assert.equal(await screen.locator('strong').textContent(),first);
  await p.click('[data-lab=back]');await cover('twitch').locator('.visit-button').click();
  await p.fill('[data-field=caption]','下一站，山海');await p.press('[data-field=caption]','Enter');
  assert.equal(await screen.locator('.pd-bullet').textContent(),'下一站，山海');
  console.log('Linked selections, direct playback, reel and comments passed');
  for(const width of [1366,390]){
   await p.setViewportSize({width,height:840});
   for(const [id,selector,match] of [
    ['editorial','.edit-link','#lab .pd-story h3'],
    ['red','.mc-tile:last-child','#lab .post-focus h3'],
    ['red','.mc-tile:first-child','#lab .post-focus h3'],
    ['vscode','.mc-go','#lab .doc-title'],
    ['atlassian','[data-preview-task]:nth-child(2)','#lab .task-detail'],
    ['primer','[data-preview-task]:nth-child(3)','#lab .task-detail'],
    ['linear','[data-preview-task]:first-child','#lab .task-detail']
   ]){
    await p.goto(pathToFileURL(path.join(__dirname,'source-bundle','StyleLab','index.html')).href);
    await cover(id).locator('.study-open').click();
    await p.click('#detail [data-jump=cover]');
    const frame=p.locator('#detail .study-cover');
    await frame.locator(id==='editorial'?'.edit-arrow':'.mc-change').click();
    if(id==='vscode'){
     const doc=frame.locator('.mc-doc button').nth(1);
     await doc.click();
     assert.equal(await doc.getAttribute('aria-pressed'),'true');
     assert.equal(await frame.locator('.mc-doc strong').textContent(),'出发之前');
    }
    const action=frame.locator(selector);
    await action.evaluate(el=>el.scrollIntoView({block:'center'}));
    const pos=(await action.boundingBox()).y;
    const step=await frame.locator('.sc').getAttribute('data-step');
    const tile=await action.getAttribute('data-tile'),task=await action.getAttribute('data-preview-task');
    await action.click();
    const result=p.locator(match);
    await result.waitFor({state:'visible'});
    if(id==='editorial'){
     assert.equal(await result.textContent(),'一艘白帆的距离');
     assert.equal(await p.locator('#lab .pd-story p').count(),3);
    }
    else if(tile)assert.equal(await result.textContent(),await p.evaluate(i=>postFeed[i][3],tile));
    else if(task)assert.equal(await result.getAttribute('id'),'task-detail-'+task);
    else assert.equal(await result.inputValue(),'出发之前');
    const box=await result.boundingBox();
    assert.ok(box.y>=0&&box.y<840,id+' landing position');
    await p.goBack();await action.waitFor();
    assert.equal(await frame.locator('.sc').getAttribute('data-step'),step);
    assert.ok(await action.evaluate(el=>el===document.activeElement),id+' return focus');
    assert.ok(Math.abs((await action.boundingBox()).y-pos)<5,id+' return position');
    await p.keyboard.press('Escape');
   }
   console.log('Photos, documents, tasks and linked return passed',width);
  }
  assert.deepEqual(failures,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
