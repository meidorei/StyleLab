// Run against a disposable feedback file, never against the reviewer's notes.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {fs,path,launch}=require('./common.cjs');
const {reviewPage,createPreview}=require('./instance-review.cjs');
const {categories,scenes}=require('./expected.cjs');
const qa=path.resolve(__dirname,'qa'),staged=path.resolve(__dirname,'source-bundle/StyleLab');
fs.mkdirSync(qa,{recursive:true});
const folder=fs.mkdtempSync(path.join(qa,'instance-test-'));
const html=path.join(folder,'index.html'),file=path.join(folder,'feedback.json');
const server=createPreview(folder,staged);
const read=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const errors=[];
let origin;
async function open(browser,address,options={}){
  const p=await browser.newPage({viewport:{width:1440,height:900},locale:'zh-CN',reducedMotion:'reduce',...options});
  p.setDefaultTimeout(6000);
  p.on('pageerror',err=>errors.push(err.stack));
  await p.route(/^https?:/,route=>{
    // Like skills-test.cjs, isolate the verified HTML from local HTTP injection.
    if(route.request().url().split('?')[0]===origin+'/')return route.fulfill({path:html,contentType:'text/html; charset=utf-8'});
    if(route.request().url().startsWith(origin+'/'))return route.continue();
    errors.push(new URL(route.request().url()).origin);return route.abort();
  });
  await p.goto(address);
  await p.waitForSelector('#workspace:not([hidden])');
  return p;
}
async function matrix(p,width){
  await p.setViewportSize({width,height:850});
  const result=await p.evaluate(()=>{
    const seen=new Set(),used=new Set(),issues=[];
    for(let n=0;n<labStyles.length;n++){
      const id=location.hash.slice(1),item=byId.get(id);
      const app=$('#detail .pd-app,#detail .task-page'),stage=$('#detail .study-stage');
      const cover=$('#gallery .sample.live');
      if(!app?.offsetWidth||!cover?.offsetWidth||cover.dataset.scene!==id||currentStyle()!==item||
         $('#name').textContent!==item.zh||$('#scene').textContent!==studyScene(item)[0]||
         $('#guide').hash!=='#demo/'+id||!$('.study-caption').textContent)issues.push([id,'wrong example']);
      for(const node of [document.documentElement,stage,app]){
        if(node.scrollWidth>node.clientWidth+2)issues.push([id,node.className,node.scrollWidth-node.clientWidth]);
      }
      seen.add(id);used.add(activeScene());
      $('#next').click();
    }
    return {styles:seen.size,scenes:used.size,issues};
  });
  assert.deepEqual(result,{styles:categories.visual,scenes,issues:[]});
  assert.deepEqual(errors,[]);
  console.log(width+'px',result.styles,'styles and',result.scenes,'scenes');
}
async function download(p,button){
  const [save]=await Promise.all([p.waitForEvent('download'),p.click(button)]);
  return read(await save.path());
}
async function review(browser){
  const p=await open(browser,origin+'/');
  const current=()=>p.locator('#gallery .sample').getAttribute('data-scene');
  const pick=async id=>{
    await p.click('#directory');
    await p.click('#entries [data-id="'+id+'"]');
    assert.equal(await current(),id);
  };
  for(const width of [1440,390,320])await matrix(p,width);
  await p.setViewportSize({width:1366,height:800});
  assert.equal(fs.existsSync(file),false);
  await p.click('#gallery .bank-card');
  assert.equal(await p.getAttribute('#gallery .sc','data-step'),'1');
  await p.click('#detail .pd-wallet');
  await p.click('[data-width=narrow]');
  assert.ok(await p.locator('#detail .product-shell').evaluate(el=>el.clientWidth<=390));
  assert.equal(await p.getAttribute('.pd-wallet','aria-pressed'),'true');
  await p.click('[data-width=wide]');
  await p.click('#expand');
  assert.ok(await p.isHidden('#panel'));
  await p.keyboard.press('Escape');
  assert.ok(await p.isVisible('#panel'));
  await p.click('[data-width=narrow]');
  await p.click('#expand');
  await p.setViewportSize({width:390,height:844});
  await p.waitForSelector('#panel');
  assert.equal(await p.locator('#detail .device').count(),0);
  assert.equal(await p.getAttribute('.pd-wallet','aria-pressed'),'true');
  await p.setViewportSize({width:1366,height:768});
  assert.ok(await p.locator('#pending').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
  await p.click('[data-filter=待评]');
  await p.click('[data-choice=重做]');
  assert.equal(await current(),'glass');
  await p.fill('#note','保留翻面，调整数字间距。');
  await p.click('#pending');
  assert.notEqual(await current(),'glass');
  await p.click('[data-filter=重做]');
  assert.equal(await current(),'glass');
  assert.equal(await p.inputValue('#note'),'保留翻面，调整数字间距。');
  assert.equal(await p.getAttribute('.pd-wallet','aria-pressed'),'true');
  await p.click('#restart');
  assert.equal(await p.getAttribute('.pd-wallet','aria-pressed'),'false');
  assert.equal(await p.innerText('#decision'),'重做');
  await p.click('[data-filter=全部]');
  await p.selectOption('#scene-filter','wallet');
  await p.click('#next');
  assert.equal(await current(),'bloom-glass');
  assert.equal(await p.innerText('#scene'),'旅行流量卡');
  assert.equal(await p.getAttribute('.roam-cities button','aria-pressed'),'true');
  const checkSeoul=async()=>{
    assert.equal(await p.getAttribute('[data-choice="route:1"]','aria-pressed'),'true');
    assert.equal(await p.innerText('.roam-pass .case-row span'),'上海　→　首尔');
    assert.equal(await p.innerText('.roam-pass h2'),'5 GB');
    assert.equal(await p.innerText('.roam-options [aria-live] span'),'套餐合计　¥38');
  };
  await p.click('[data-choice="route:1"]');
  await checkSeoul();
  await p.click('#prev');
  assert.equal(await p.getAttribute('.pd-wallet','aria-pressed'),'false');
  await p.click('#next');
  await checkSeoul();
  await p.selectOption('#family','brand');
  assert.ok(await p.isVisible('#empty'));
  await p.click('#clear-all');
  await p.keyboard.press('/');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'find');
  await p.keyboard.insertText('新拟态');
  assert.equal(await current(),'neo');
  await p.click('#clear-find');
  await p.locator('[data-field=volume]').press('ArrowRight');
  assert.equal(await current(),'neo');
  await pick('linear');
  await p.click('[data-task=add]');
  await p.fill('.task-form input','仅供测试的任务');
  await pick('primer');
  assert.equal(await p.locator('.task-form input').count(),0);
  await pick('linear');
  assert.equal(await p.inputValue('.task-form input'),'仅供测试的任务');
  await pick('soft-glow');
  await p.click('[data-op=room][data-key="2"]');
  await p.fill('[data-field=message]','会话草稿');
  await p.click('[data-op=share][data-key=journal]');
  assert.ok(await p.isVisible('#lab .pd-story'));
  await p.click('#conversation');
  assert.equal(await p.inputValue('[data-field=message]'),'会话草稿');
  await p.click('[data-choice=保留]');
  await p.fill('#note','备注一');
  await p.fill('#note','备注二');
  await p.click('#save');
  await p.waitForFunction(()=>document.querySelector('#sync').textContent==='已保存到本机');
  const saved=read(file);
  assert.equal(saved.schema,'stylelab.instance.review/1');
  assert.equal(saved.items.length,categories.visual);
  assert.deepEqual(saved.totals,{保留:1,重做:1,待评:categories.visual-2});
  assert.equal(saved.items.find(row=>row.id==='soft-glow').note,'备注二');
  assert.doesNotMatch(JSON.stringify(saved),/会话草稿|仅供测试的任务/);
  assert.deepEqual((await download(p,'#export')).items,saved.items);
  await p.reload();
  await p.waitForSelector('#workspace:not([hidden])');
  assert.equal(await current(),'soft-glow');
  assert.equal(await p.inputValue('#note'),'备注二');
  const stale=await open(browser,origin+'/#glass');
  await p.click('#reset');
  await p.click('#cancel');
  assert.deepEqual(read(file),saved);
  await p.click('#reset');await p.click('#confirm');
  await p.waitForFunction(()=>!document.querySelector('#reset-dialog').open);
  assert.equal(read(file).totals.待评,categories.visual);
  const backups=path.join(folder,'backups');
  assert.deepEqual(read(path.join(backups,fs.readdirSync(backups)[0])),saved);
  await stale.click('[data-choice=保留]');
  await stale.waitForSelector('#warning:not([hidden])');
  assert.equal(await stale.innerText('#sync'),'保存冲突');
  assert.equal(read(file).totals.待评,categories.visual);
  await stale.close();await p.close();
  console.log('Controls, filters, navigation, persistence, reset, backup and revision conflict OK');
}
async function offline(browser){
  const p=await open(browser,pathToFileURL(html).href+'#glass',{viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await p.tap('#jump-editor');
  await p.tap('[data-choice=保留]');
  await p.fill('#note','离线意见');
  await p.reload();
  await p.waitForSelector('#workspace:not([hidden])');
  assert.equal(await p.inputValue('#note'),'离线意见');
  assert.equal(await p.innerText('#decision'),'保留');
  const saved=await download(p,'#save');
  assert.equal(saved.items.find(row=>row.id==='glass').note,'离线意见');
  await p.tap('#reset');
  assert.deepEqual((await download(p,'#confirm')).items,saved.items);
  assert.equal(await p.inputValue('#note'),'离线意见');
  await p.tap('#confirm');
  assert.equal(await p.inputValue('#note'),'');
  assert.equal(await p.innerText('#decision'),'待评');
  assert.equal(read(file).totals.待评,categories.visual);
  await p.close();
  console.log('Offline touch, local draft, download and two-step reset OK');
}
async function reportView(browser){
  const personal=read(file),snapshot=path.join(qa,'instance-review/codex.json');
  // Also test a clean checkout, where no local opinions have been written yet.
  const report=fs.existsSync(snapshot)?read(snapshot):{...personal,reviewer:'Codex',criteria:'对照封面与实例',
    items:personal.items.map((row,i)=>({...row,choice:i%2?'重做':'保留',direction:'方案['+row.id+']',note:'意见 '+row.id}))};
  const edits=path.join(folder,'codex-edits.json');
  const original=path.join(folder,'codex.json');
  fs.writeFileSync(original,JSON.stringify(report));
  fs.writeFileSync(html,reviewPage(staged,report));
  const revisedPage=await open(browser,origin+'/?review=codex&group=revised#bloom-glass');
  assert.equal(await revisedPage.inputValue('#scene-filter'),'revised');
  const chosen=await revisedPage.evaluate(()=>{
    const seen=[];
    do{
      const id=location.hash.slice(1);
      if(seen.includes(id))break;
      if($('#editor h3').textContent!==(rechecks.has(id)?'改版后复评':'改版前评审'))throw Error(id+' missing original review heading');
      seen.push(id);$('#next').click();
    }while(seen.length<=labStyles.length);
    return seen.sort();
  });
  // A dedicated instance can also give its shared guide a title.
  const expectedIds=await revisedPage.evaluate(()=>[...new Set([...instances.keys(),...Object.keys(guideNames)])].sort());
  assert.deepEqual(chosen,expectedIds);
  assert.equal(await revisedPage.innerText('.roam-pass .case-row span'),'上海　→　东京');
  assert.equal(await revisedPage.innerText('.roam-pass h2'),'5 GB');
  await revisedPage.click('[data-choice="route:1"]');
  await revisedPage.click('[data-choice="plan:2"]');
  await revisedPage.click('[data-choice=ready]');
  assert.match(await revisedPage.innerText('.roam-pass'),/已生成/);
  assert.equal(await revisedPage.innerText('.roam-options [aria-live] span'),'首尔 · 12 GB 已就绪');
  await revisedPage.click('#next');
  assert.equal(await revisedPage.innerText('#scene'),'Air 01 耳机选购');
  await revisedPage.click('#prev');
  assert.equal(await revisedPage.getAttribute('[data-choice="route:1"]','aria-pressed'),'true');
  assert.equal(await revisedPage.innerText('.roam-pass h2'),'12 GB');
  await revisedPage.selectOption('#scene-filter','');
  await revisedPage.fill('#find','贴纸通行证');
  await revisedPage.click('[data-choice="event:0"]');
  await revisedPage.click('[data-choice="event:2"]');
  await revisedPage.click('[data-choice=issue]');
  assert.equal(await revisedPage.locator('.pass-slots .pass-flower').count(),2);
  await revisedPage.click('.pass-slots [data-choice="event:0"]');
  assert.equal(await revisedPage.locator('.pass-slots .pass-flower').count(),1);
  await revisedPage.fill('#find','国际设计论坛日程');
  for(const key of ['add:1','day:1','add:3','mine'])await revisedPage.click('[data-choice="'+key+'"]');
  assert.equal(await revisedPage.locator('.forum-talk').count(),2);
  assert.match(await revisedPage.innerText('.forum-talk:last-child'),/10\.09/);
  await revisedPage.close();
  const latest=await open(browser,origin+'/?review=codex&group=latest#minimal');
  assert.equal(await latest.inputValue('#scene-filter'),'latest');
  assert.equal(await latest.innerText('#position'),'1 / 24');
  const ids=await latest.evaluate(()=>{
    const visited=[];
    for(let i=0;i<24;i++){
      const id=location.hash.slice(1),app=$('.study-stage [data-case]');
      if(!app||app.dataset.case!==id||$('#editor h3').textContent!=='改版后复评'||
         $('#direction').value!==instances.get(id).title||!$('#note').value.trim())throw Error('Incomplete review '+id);
      visited.push(id);$('#next').click();
    }
    return visited.sort();
  });
  const source=fs.readFileSync(path.join(__dirname,'src/instances/individual.js'),'utf8');
  // The saved batch covers 24 applications. Later additions belong to the
  // revised directory, but must not inherit an earlier reviewer's decisions.
  const batch='minimal alipay clay ink terminal pop aurora isometric holo memphis luxury aero paper artdeco german liquid m3 noir-neon acid nouveau cyber-grid grey swiss-edit uber'.split(' ');
  const individual=[...source.matchAll(/defineInstance\('([^']+)'/g)].map(m=>m[1]);
  assert.deepEqual(ids,batch.sort());
  assert.deepEqual(individual.filter(id=>ids.includes(id)).sort(),ids);
  assert.deepEqual(chosen.filter(id=>individual.includes(id)),individual.sort());
  await latest.close();
  assert.equal(fs.existsSync(edits),false);
  console.log('Revised group, travel card, pass stickers and personal forum schedule passed');
  let requests=0;
  const observe=req=>{if(req.url==='/review-data')requests++};
  server.on('request',observe);
  const p=await open(browser,origin+'/?review=codex#glass');
  assert.equal(await p.innerText('#sync'),'本机自动保存');
  assert.ok(await p.isHidden('#reset'));
  for(const id of ['save','direction','choices','note'])assert.ok(await p.isVisible('#'+id));
  const actual=await p.evaluate(()=>{
    const rows=[];
    for(let i=0;i<labStyles.length;i++){
      rows.push({id:location.hash.slice(1),direction:$('#direction').value,
        choice:$('#choices [aria-pressed=true]').dataset.choice,note:$('#note').value});
      $('#next').click();
    }
    return rows;
  });
  const updates=await p.evaluate(()=>Object.fromEntries([...rechecks].map(([id,note])=>[id,{choice:'保留',note,direction:instances.get(id).title}])));
  assert.equal(Object.keys(updates).length,24);
  assert.equal(new Set(Object.values(updates).map(row=>row.note)).size,24);
  const expected=report.items.map(({id,choice,direction,note})=>({id,choice,direction,note,...updates[id]}));
  const byId=(a,b)=>a.id.localeCompare(b.id);
  assert.deepEqual(actual.sort(byId),expected.sort(byId));
  await p.click('#next');
  assert.equal(await p.getAttribute('#personal','href'),'/#bloom-glass');
  await p.click('#pending');
  assert.equal(await p.innerText('#scene'),'Air 01 耳机选购');
  await p.click('[data-filter=重做]');
  await p.click('#directory');
  assert.equal(await p.locator('#entries button').count(),expected.filter(row=>row.choice==='重做').length);
  assert.equal(await p.locator('#entries [data-status=保留]').count(),0);
  await p.click('#close-list');
  await p.click('[data-filter=全部]');
  await p.fill('#find',expected.find(row=>row.id==='neo').direction);
  assert.equal(await p.innerText('#name'),'新拟态');
  assert.equal(fs.existsSync(edits),false);
  const base=expected.find(row=>row.id==='neo');
  const change=base.choice==='保留'?'重做':'保留';
  await p.click('[data-choice="'+change+'"]');
  await p.click('[data-choice="'+change+'"]');
  assert.equal(await p.getAttribute('#choices [aria-pressed=true]','data-choice'),change);
  await p.fill('#direction','新方向');
  await p.fill('#note','保留原评以便对比');
  await p.waitForFunction(()=>$('#sync').textContent==='已保存到本机');
  const revised=read(edits);
  assert.equal(revised.items.find(row=>row.id==='neo').direction,'新方向');
  assert.equal(revised.items.find(row=>row.id==='neo').choice,change);
  assert.equal(revised.items.find(row=>row.id==='neo').note,'保留原评以便对比');
  assert.equal(revised.totals[change],expected.filter(row=>row.choice===change).length+1);
  assert.deepEqual((await download(p,'#export')).items,revised.items);
  await p.reload();
  await p.waitForSelector('#workspace:not([hidden])');
  assert.equal(await p.inputValue('#note'),'保留原评以便对比');
  assert.equal(await p.inputValue('#direction'),'新方向');
  assert.equal(await p.getAttribute('#choices [aria-pressed=true]','data-choice'),change);
  await p.click('[data-filter=已修改]');
  assert.equal(await p.innerText('#position'),'1 / 1');
  await p.click('#restore-review');
  assert.equal(await p.inputValue('#note'),base.note);
  assert.equal(await p.inputValue('#direction'),base.direction);
  assert.equal(await p.getAttribute('#choices [aria-pressed=true]','data-choice'),base.choice);
  await p.click('#restore-review');
  assert.equal(await p.inputValue('#note'),'保留原评以便对比');
  await p.click('[data-filter=全部]');
  await p.setViewportSize({width:320,height:740});
  await p.click('#jump-editor');
  assert.ok(await p.evaluate(()=>document.activeElement.matches('[data-choice]')));
  await p.click('#directory');
  assert.ok(await p.evaluate(()=>$('#entries').scrollWidth<=$('#entries').clientWidth+1));
  await p.selectOption('[data-edit=neo]',{label:base.choice});
  await p.click('#close-list');
  assert.equal(await p.getAttribute('#choices [aria-pressed=true]','data-choice'),base.choice);
  await p.click('#save');
  await p.waitForFunction(()=>$('#sync').textContent==='已保存到本机');
  assert.equal(read(edits).items.find(row=>row.id==='neo').choice,base.choice);
  assert.equal(read(edits).items.find(row=>row.id==='neo').note,'保留原评以便对比');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.close();
  const local=await open(browser,pathToFileURL(html).href+'?review=codex#neo',{viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await local.tap('#jump-editor');
  await local.tap('[data-choice="'+change+'"]');
  await local.fill('#note','离线修订');
  await local.reload();
  await local.waitForSelector('#workspace:not([hidden])');
  assert.equal(await local.inputValue('#note'),'离线修订');
  assert.equal(await local.getAttribute('#choices [aria-pressed=true]','data-choice'),change);
  await local.close();
  // Simulate a full saved pre-redesign snapshot. Only untouched opinions should migrate.
  const old=structuredClone(report);
  old.items.find(item=>item.id==='pop').note='已评，留给我复看';
  fs.writeFileSync(edits,JSON.stringify({...old,revision:20}));
  const fresh=await open(browser,origin+'/?review=codex&group=latest#minimal');
  assert.equal(await fresh.inputValue('#note'),updates.minimal.note);
  assert.equal(await fresh.getAttribute('#choices [aria-pressed=true]','data-choice'),'保留');
  await fresh.click('#choices [data-choice=重做]');
  await fresh.fill('#note','调整耳机位置');
  await fresh.click('#save');
  await fresh.waitForFunction(()=>$('#sync').textContent==='已保存到本机');
  await fresh.reload();await fresh.waitForSelector('#workspace:not([hidden])');
  assert.equal(await fresh.getAttribute('#choices [aria-pressed=true]','data-choice'),'重做');
  assert.equal(await fresh.inputValue('#note'),'调整耳机位置');
  assert.equal(read(edits).items.find(row=>row.id==='pop').note,'已评，留给我复看');
  await fresh.close();
  server.off('request',observe);
  assert.equal(requests,0);
  assert.deepEqual(read(file),personal);
  assert.deepEqual(read(original),report);
  console.log('Independent Codex edits, overview, filters, export, restore, undo and offline touch OK');
}
(async()=>{
  fs.writeFileSync(html,reviewPage(staged));
  assert.ok(fs.readFileSync(html,'utf8')===reviewPage(),'Review differs between staged and root pages');
  const browser=await launch();
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    origin='http://127.0.0.1:'+server.address().port;
    assert.ok(await (await fetch(origin+'/')).text()===fs.readFileSync(html,'utf8'),'Unexpected HTTP document');
    await review(browser);
    await offline(browser);
    await reportView(browser);
    assert.deepEqual(errors,[]);
  }finally{
    await browser.close();
    server.close();
  }
  assert.equal(path.dirname(fs.realpathSync(folder)),fs.realpathSync(qa));
  fs.rmSync(folder,{recursive:true});
})().catch(err=>{console.error(err,folder,errors);process.exitCode=1});
