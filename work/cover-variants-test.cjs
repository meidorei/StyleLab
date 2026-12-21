const {launch,prep,readArtwork}=require('./common.cjs');
const assert=require('node:assert/strict');
const {categories}=require('./expected.cjs');

async function checkOrdering(p){
 const result=await p.evaluate(()=>{
  const order=arrangeCovers(featured);
  const visuals=order.filter(item=>item.design);
  const motions=order.filter(item=>item.category==='motion');
  const problems=[];
  for(const list of [visible,order]){
   const seen=list.filter(item=>item.design).map(item=>item.design.original?item.id:item.design.scene);
   seen.forEach((scene,i)=>{
    if(seen.slice(Math.max(0,i-4),i).includes(scene))problems.push([scene,i]);
   });
   const motion=list.filter(item=>item.category==='motion');
   motion.slice(1).forEach((item,i)=>{
    if(loaderUsage[item.id]&&loaderUsage[motion[i].id])problems.push(['loader',i]);
   });
  }
  // A narrowly filtered gallery can have only one kind of card.
  const lamps=visuals.filter(x=>!x.design.original&&x.design.scene==='home');
  const single=arrangeCovers(lamps);
  const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
  return {visual:visuals.length,motion:motions.length,problems,
   unique:new Set(order).size===featured.length&&same(order,arrangeCovers(featured)),
   slots:order.every((x,i)=>x.category===featured[i].category),
   single:same(lamps,single)};
 });
 assert.deepEqual(result,{visual:categories.visual,motion:categories.motion,problems:[],unique:true,slots:true,single:true});
}

// Click real rendered controls and re-query after each redraw. State belongs to its card and edition.
function checkVariants(){
 const url=location.href,length=history.length;
 const card=id=>$('#gallery [data-card="'+id+'"] .sc');
 const find=(id,q)=>$(q,card(id));
 const text=(id,q)=>find(id,q).textContent;
 const act=(id,action)=>find(id,'[data-act="'+action+'"]');
 const on=(id,action)=>act(id,action).getAttribute('aria-pressed')==='true';
 let clicks=0;
 function hit(id,...keys){
  for(const key of keys){
   const button=act(id,key);
   if(!button||button.disabled||!button.getBoundingClientRect().width)throw Error(id+' unavailable '+key);
   button.click();clicks++;
  }
 }
 function expect(ok,why){if(!ok)throw Error(why)}
 hit('minimal','detail','pick-1');
 find('minimal','.headset').click();
 expect(!act('minimal','inspect')&&getComputedStyle(find('minimal','.headset')).backgroundSize==='contain','show the whole headset without zoom controls');
 expect(on('minimal','pick-1'),'clicking the headset keeps the selected finish visible');
 hit('minimal','detail','detail');
 expect(on('minimal','pick-1')&&text('minimal','.sonic-type p')==='Graphite','preserve finish after returning');
 hit('clay','forecast');expect(text('clay','.weather-status')==='Partly cloudy','next forecast');
 hit('pixel','fire','cabin');expect(on('pixel','fire')&&on('pixel','cabin'),'independent fire and window');
 hit('memphis','shape','next');expect(on('memphis','shape'),'sticker shape');
 hit('flat','seats','seat-C','seats','next');
 expect(text('flat','.fly-seat').includes('15F'),'return seat');
 hit('flat','next');expect(text('flat','.fly-seat').includes('12C'),'outbound seat');

 hit('m3','lighting-1','preview','preview');
 expect(text('m3','.mc-bright strong')==='15%','night preset and power restore');
 hit('german','brightness','reset-dial');
 expect(text('german','.mc-bright strong')==='68%','restore room default');
 hit('industrial','boost');
 expect(text('industrial','.mc-bright strong')==='100%','full power');
 hit('industrial','boost');
 expect(text('industrial','.mc-bright strong')==='60%','restore previous power');
 hit('retro-digital','preview','night','night');
 expect(text('retro-digital','.mc-bright strong')==='0%','return to powered off');
 hit('retro-digital','preview');
 expect(text('retro-digital','.mc-bright strong')==='60%','power memory');
 hit('ant','mean');expect(find('ant','.pd-mean-line'),'mean line');
 const plot=find('ant','.pd-graph').outerHTML;
 hit('ant','chart');expect(find('ant','.pd-graph').outerHTML!==plot,'chart type');
 hit('dense','rank');
 const amounts=$$('.mc-quotes b',card('dense')).map(el=>Number(el.textContent.replaceAll(',','')));
 expect(amounts.length===3&&amounts.every((v,i)=>!i||v<=amounts[i-1]),'recent days ranked by value');
 hit('carbon','table');
 expect($$('.mc-quotes button',card('carbon')).length===3,'table view');
 hit('carbon','day-4','table');
 expect(find('carbon','.mc-plot')&&text('carbon','.mc-data span').includes('合计'),'return to chart');
 hit('midnight','earlier');
 expect(text('midnight','.mc-quotes button').includes('06.25'),'previous three days');
 hit('finance-terminal','units');
 expect(!text('finance-terminal','.mc-quotes').includes('%'),'absolute daily changes');
 hit('command-ui','largest-change');
 expect(text('command-ui','.mc-data span').includes('06.29'),'largest change in recent three days');
 hit('linear-eng','previous-day','previous-day');
 expect(text('linear-eng','.mc-data span').includes('06.28'),'day stepping');
 hit('swiss-grid','grid');
 expect(find('swiss-grid','.mc-chart.show-grid'),'alignment grid');
 hit('salesforce','latest');
 expect(text('salesforce','.mc-data span').includes('06.30'),'latest figures');
 const daily=find('salesforce','[data-adjust-cover=day]');
 expect(daily.getAttribute('aria-valuetext').startsWith('06.30'),'initial reporting date announced');
 daily.value=daily.max-1;
 daily.dispatchEvent(new Event('input',{bubbles:true}));
 expect(text('salesforce','.mc-data span').includes('06.29')&&daily.getAttribute('aria-valuetext').includes('06.29'),'scrub date and label');
 expect(text('salesforce','[data-act=latest]')==='区间汇总','return to summary after scrubbing');
 hit('salesforce','latest');
 expect(text('salesforce','.mc-data span').includes('近 ')&&text('salesforce','[data-act=latest]')==='最新一天','restore period summary');
 for(const [id,chart] of [['geist','棒棒糖图'],['darktech','阶梯图']]){
  const before=text(id,'[data-act=chart]');
  hit(id,'chart');
  const after=text(id,'[data-act=chart]');
  expect(before!==after&&[before,after].includes(chart)&&[before,after].includes('柱状图'),id+' chart labels');
  expect(act(id,'chart').getAttribute('aria-label')==='切换为'+before,id+' next graph');
 }
 const issue=find('primer','[data-phase="0"]').dataset.act;
 hit('primer',issue);
 expect(act('primer',issue).dataset.phase==='2','close issue');
 hit('primer',issue);
 expect(act('primer',issue).dataset.phase==='0','reopen issue');
 hit('ding','finish-tasks');expect(find('ding','progress').value===3,'complete group');
 hit('ding','finish-tasks');expect(find('ding','progress').value===1,'undo group');
 hit('atlassian','phase-3','phase-3','phase-2');
 expect($$('.mc-lanes>div:last-child button',card('atlassian')).length===3&&find('atlassian','progress').value===3,'move all tasks to done');
 hit('fluent2','select-task-1');expect(text('fluent2','.mc-task-split>div+div>b')===act('fluent2','select-task-1').textContent,'task detail');
 hit('stripe','hide');
 const bill=find('stripe','.mc-bill:last-child');
 const entry=bill.querySelector('span').textContent;
 hit('stripe',bill.dataset.act);
 expect(text('stripe','.mc-ledger b').includes(entry)&&!/[0-9]/.test(text('stripe','.mc-ledger strong')),'selected masked bill');

 hit('netflix','shot-4');expect(text('netflix','time')==='00:12 / 00:18','filmstrip');
 hit('bili','caption');expect(!find('bili','.mc-comment'),'hide comment');
 hit('twitch','cheer');expect(text('twitch','.mc-live').includes('撤回'),'post local comment');
 hit('twitch','cheer');expect(!text('twitch','.mc-live').includes('撤回'),'undo comment');
 hit('cassette','ahead-five','ahead-five','back-five');
 expect(text('cassette','time')==='00:05','physical tape controls');
 hit('metal','speed');expect(text('metal','.mc-speed').includes('1.5'),'wave speed');
 hit('netease','song-note','note-cue');expect(text('netease','time')==='00:14','music comment cue');
 hit('spotify','heart','next');expect(!on('spotify','heart'),'independent music likes');
 hit('spotify','next','next','next');expect(on('spotify','heart'),'restore music like');

 hit('taobao','bag','next');expect(!on('taobao','bag'),'independent bag entries');
 hit('jd','prices','pick-1');
 const prices=$$('.mc-price-rail button>span:last-child',card('jd'));
 expect(prices.length===shopGoods.length&&prices.every((el,i)=>el.textContent==='¥'+shopGoods[i][3]&&
   el.previousElementSibling.getBoundingClientRect().right<=el.getBoundingClientRect().left),'visible prices beside thumbnails');
 hit('wabi','inscribe');expect(text('wabi','.mc-inscription').includes('京都'),'photo inscription');
 hit('pdd','pair');expect(text('pdd','.mc-go').includes('738'),'pair subtotal');
 hit('candy','gift');expect(find('candy','.mc-ribbon'),'gift wrapping');
 hit('reddit','upvote','downvote');expect(text('reddit','.mc-votes b')==='125'&&!on('reddit','upvote'),'mutually exclusive votes');
 hit('pinterest','tile-1','save','tile-1','tile-2');expect(!on('pinterest','save'),'save by photo');
 hit('pinterest','tile-2','tile-1');expect(on('pinterest','save'),'restore board selection');
 hit('notion','tick-0','next','next','next');
 expect(on('notion','tick-0')&&find('notion','progress').value===1,'restore checklist');
 hit('arc','save');expect(find('arc','.mc-doc button').getAttribute('aria-pressed')==='true','move pinned document to top');
 hit('vscode','format');expect(!find('vscode','.is-raw'),'Markdown preview');
 hit('claude','preview','variant');expect(text('claude','.mc-draft').includes('还原'),'shortened suggestion');
 hit('vzero','preview','variant');expect(text('vzero','.mc-reply').includes('02'),'version two');

 hit('weread','read-book','chapter','bookmark','preview','next','next','next','next','resume');
 expect(text('weread','.mc-chapter>div:last-child small')==='02 / 03'&&on('weread','bookmark'),'resume saved chapter');
 hit('douban','stars-4');expect($$('.mc-stars .filled',card('douban')).length===4,'set rating');
 hit('kyoto','focus-photo','zoom','lens-2');expect(text('kyoto','.mc-full-photo').includes('石头'),'second lens caption');
 hit('swiss-edit','grid');expect(find('swiss-edit','.show-grid'),'show grid');
 hit('artdeco','admit');expect(find('artdeco','.mc-admitted'),'exhibition stamp');
 hit('nouveau','ticket-tool');expect(text('nouveau','.mc-blurb').includes('声场'),'exhibition introduction');
 hit('deepsea','labels');expect(find('deepsea','.map-labels text').getBoundingClientRect().width>0,'street names visible');
 hit('uber','travel-0');expect(text('uber','.mc-travel small').includes('步行 24 分钟'),'walking estimate');
 hit('cyber-grid','leg-1');expect(text('cyber-grid','.mc-travel strong')==='转入春日巷','specific leg');
 hit('neon-arcade','preview','answer-1','preview');
 expect(text('neon-arcade','.mc-top b').includes('100')&&card('neon-arcade').dataset.step==='1','score and advance');
 hit('spectrum','effect');expect(find('spectrum','.mc-canvas.with-effect'),'poster outline');
 expect(location.href===url&&history.length===length&&!detail.open&&page==='explore','unwanted navigation');
 return clicks;
}

(async()=>{
 const browser=await launch();
 try{
  const p=await prep(browser,1366,870,{hasTouch:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await readArtwork(p);
  await checkOrdering(p);
  await p.addStyleTag({content:'#gallery .cover{content-visibility:visible!important}'});
  for(const width of [1366,390,320]){
   await p.setViewportSize({width,height:870});
   await p.click('[data-cat=visual]');
   console.log(width,await p.evaluate(checkVariants),'local actions passed');
  }
  const control=(id,act)=>p.locator('#gallery [data-card="'+id+'"] [data-act="'+act+'"]');
  await control('raycast','preview').press('ArrowDown');
  assert.ok(await control('raycast','prompt-1').evaluate(el=>el===document.activeElement));
  await p.keyboard.press('Enter');
  assert.ok(await control('raycast','variant').isVisible());
  await control('flat','seats').tap();
  await control('flat','seat-F').tap();
  await control('flat','seats').tap();
  assert.match(await control('flat','seats').innerText(),/12F/);
  await control('youtube','frame').tap();
  assert.match(await control('youtube','rewind').textContent(),/00:03/);
  await control('youtube','pick-3').press('Enter');
  assert.ok(await control('youtube','frame').evaluate(el=>el===document.activeElement));
  await control('academic','pick-1').press('Enter');
  assert.ok(await control('academic','preview').evaluate(el=>el===document.activeElement));
  await control('vintage','admit').tap();
  assert.equal(await control('vintage','admit').getAttribute('aria-pressed'),'true');
  await p.click('[data-view=list]');
  const row=p.locator('#gallery [data-card=flat]'),size=row.locator('.preview-size');
  const width=async()=>Math.round((await row.locator('.cover').boundingBox()).width);
  const compact=await width();
  await size.tap();
  assert.ok(await width()>compact*2);
  assert.match(await control('flat','seats').innerText(),/12F/);
  await control('flat','seats').tap();
  await control('flat','seat-B').tap();
  await control('flat','seats').tap();
  await size.tap();
  assert.equal(await width(),compact);
  assert.match(await control('flat','seats').innerText(),/12B/);
  await p.click('[data-view=grid]');
  assert.equal(await size.isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('Cover spacing, mobile taps and keyboard commands passed');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
