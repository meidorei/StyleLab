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
    const max=Math.max(...Object.values(sceneSamples).map(v=>v.count));
    for(let n=0;n<max;n++){
     const frames=entries.filter(e=>n<sceneSamples[byId.get(e.dataset.card).design.scene].count);
     if(n)for(const e of frames)$('[data-act=next]',e).click();
     for(const e of frames){
      const id=e.dataset.card,win=$('.mc-window',e),rect=win.getBoundingClientRect();
      count++;
      if(+$('.sc',e).dataset.step!==n||/undefined|NaN|\[object Object\]/.test(win.innerHTML))issues.push([id,n,'bad step or content']);
      if(!$('.mc-go',win)||!$('.mc-change',win))issues.push([id,n,'missing control']);
      for(const sub of $$('button,strong,small',win)){
       const r=sub.getBoundingClientRect();if(!r.width)continue;
       if(r.left<rect.left-1||r.top<rect.top-1||r.right>rect.right+1||r.bottom>rect.bottom+1)issues.push([id,n,sub.textContent.slice(0,20),'outside frame']);
      }
     }
    }
    return {styles:entries.length,count,issues:issues.slice(0,25)}
   });
   console.log(width,report);assert.equal(report.styles,135);assert.equal(report.count,519);assert.deepEqual(report.issues,[]);
  }
  await p.click('[data-cat=visual]');
  const cover=id=>p.locator('#gallery [data-card="'+id+'"]');
  await cover('taobao').locator('.mc-change').click();
  const itemName=await cover('taobao').locator('.mc-goods strong').textContent();
  await cover('taobao').locator('.mc-go').click();
  assert.equal(await p.textContent('.shop-feature h2'),itemName);
  await p.click('[data-lab=back]');await cover('japan-edit').locator('.mc-change').click();
  const headline=await cover('japan-edit').locator('.mc-spread strong').textContent();
  await cover('japan-edit').locator('.mc-go').click();
  assert.equal(await p.textContent('.pd-story h2'),headline);assert.equal(await p.locator('.pd-story p').count(),2);
  await p.click('[data-lab=back]');await cover('spotify').locator('.mc-change').click();
  const song=await cover('spotify').locator('.mc-music strong').textContent();
  await cover('spotify').locator('.mc-go').click();
  assert.equal(await p.textContent('.pd-player h2'),song);
  await p.waitForFunction(()=>Number(document.querySelector('[data-field=position]').value)>.1);
  await p.click('[data-op=play]');
  await p.click('[data-lab=back]');await cover('tiktok').locator('.visit-button').click();
  const screen=p.locator('.pd-viewfinder');
  const first=await screen.locator('strong').textContent();
  await screen.evaluate(el=>el.scrollIntoView({block:'center'}));
  const r=await screen.boundingBox();await p.mouse.move(r.x+r.width*.5,r.y+r.height*.7);await p.mouse.down();
  await p.mouse.move(r.x+r.width*.5,r.y+r.height*.25,{steps:7});await p.mouse.up();
  assert.notEqual(await screen.locator('strong').textContent(),first);
  await p.click('[data-op=skip][data-key="-1"]');
  assert.equal(await screen.locator('strong').textContent(),first);
  await p.click('[data-lab=back]');await cover('bili').locator('.visit-button').click();
  await p.fill('[data-field=caption]','下一站，山海');await p.press('[data-field=caption]','Enter');
  assert.equal(await screen.locator('.pd-bullet').textContent(),'下一站，山海');
  console.log('Linked selections, direct playback, reel and comments passed');
  assert.deepEqual(failures,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
