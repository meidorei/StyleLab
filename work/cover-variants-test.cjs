const {launch,prep,readArtwork}=require('./common.cjs');
const assert=require('node:assert/strict');
const {groups}=require('./expected.cjs');

async function checkOrdering(p){
 const result=await p.evaluate(()=>{
  const order=arrangeCovers(featured);
  const visuals=order.filter(item=>item.design);
  const motions=order.filter(item=>item.category==='motion');
  const problems=[];
  const opening=highlights.map(id=>byId.get(id)).filter(item=>item.design);
  const tail=visuals.filter(item=>!item.design.original&&!opening.includes(item));
  const topics=new Set(tail.map(item=>item.design.scene));
  // Common subjects should span the gallery, even if they were registered together.
  for(const topic of topics){
   const rows=tail.map((item,i)=>item.design.scene===topic?i:-1).filter(i=>i>=0);
   if(rows.length>1&&(rows[0]>=tail.length/2||rows.at(-1)<tail.length/2))problems.push(['cluster',topic]);
  }
  for(const [a,b] of [['filmnoir','twitch'],['cassette','oled']]){
   if(previewIndex(byId.get(a))===previewIndex(byId.get(b)))problems.push(['same artwork',a,b]);
  }
  const original=samples.filter(x=>x.design?.original&&!highlights.includes(x.id));
  const start=arrangeCovers([...opening,...original]).map(x=>x.id);
  if(visuals.slice(0,start.length).some((x,i)=>x.id!==start[i]))problems.push(['opening']);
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
 assert.deepEqual(result,{visual:groups.visual,motion:groups.motion,problems:[],unique:true,slots:true,single:true});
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
 hit('clay','forecast');expect(text('clay','.weather-status')==='晴间多云'&&text('clay','.weather-town').trim()==='杭州','next forecast');
 hit('pixel','fire','cabin');expect(on('pixel','fire')&&on('pixel','cabin'),'independent fire and window');
 hit('memphis','shape','next');expect(on('memphis','shape'),'sticker shape');
 hit('flat','seats','seat-C','seats','next');
 expect(text('flat','.fly-seat').includes('15F'),'return seat');
 hit('flat','next');expect(text('flat','.fly-seat').includes('12C'),'outbound seat');

 hit('m3','pick-1');expect(text('m3','.ex-art').includes('05:00'),'short break');
 expect(find('m3','.ex-art').querySelectorAll('rect[y="221"]').length===5,'five minute marks');
 hit('m3','pick-2');expect(text('m3','.ex-art').includes('15:00'),'long break');
 expect(find('m3','.ex-art').querySelectorAll('rect[y="221"]').length===15,'fifteen minute marks');
 hit('german','next');expect(text('german','.ex-art').includes('90.3'),'station tuning');
 hit('german','next','next');expect(text('german','.ex-art').includes('98.7'),'wrap station');
 hit('solar','next');expect(text('solar','.ex-art').includes('18 W'),'evening solar power');
 hit('solar','next');expect(text('solar','.ex-art').includes('145 W'),'sunrise solar power');
 hit('liquid','next');expect(text('liquid','.ferry-port')==='白沙码头'&&!find('liquid','input,.mc-lamp'),'cross the bay');
 hit('liquid','next');expect(text('liquid','.ferry-port')==='南湾码头','reverse the crossing');

 expect(text('skeuo-dark','.mc-change').includes('02 进站'),'stage cue for the arriving train');
 hit('skeuo-dark','next','preview');
 expect(text('skeuo-dark','.mc-change').includes('03 告别'),'advance the lighting preview');
 expect(text('skeuo-dark','.mc-bright strong')==='0%','black out the third cue');
 hit('skeuo-dark','preview');
 expect(text('skeuo-dark','.mc-bright strong')==='60%','power memory');
 const initialPath=find('cyber-grid','polyline.ex-wire').getAttribute('points');
 hit('cyber-grid','next');
 expect(find('cyber-grid','polyline.ex-wire').getAttribute('points').startsWith(initialPath+' '),'route extends along the grid');
 expect($$('.wire-wait',card('cyber-grid')).length===1,'one more open port');
 hit('cyber-grid','next');expect(!find('cyber-grid','.wire-wait'),'all ports connected');

 const quotes=$$('.mc-quotes button',card('finance-terminal'));
 expect(quotes.length===3&&quotes.every(e=>e.querySelector('.pd-spark')),'a trend line for each date');
 hit('finance-terminal','day-4');
 expect(text('finance-terminal','.mc-data span').includes('06.28'),'select a recent reading');
 hit('finance-terminal','day-4');
 expect(text('finance-terminal','.mc-data span').includes('近 7 天'),'return to period after selecting the same day');
 for(const [day,code,time,peak] of [[4,'MQ','23:49','684'],[5,'IDX','23:54','918'],[6,'IMG','23:44','832']]){
  hit('midnight','next');
  expect(on('midnight','day-'+day)&&text('midnight','.mc-data strong')===peak+' ms','advance heartbeat '+code);
  expect(text('midnight','.mc-data span').includes('06.'+(24+day)+' '+time+' · '+code),'selected event '+code);
 }
 hit('midnight','preview','day-11');
 expect(text('midnight','.mc-data span').includes('06.28 23:49 · MQ'),'fixed alert across the fortnight');
 hit('midnight','preview');
 expect(on('midnight','day-4')&&text('midnight','.mc-data strong')==='684 ms','same alert after shortening period');
 hit('midnight','earlier');
 expect(text('midnight','.mc-quotes button').includes('06.25'),'previous three days');
 hit('finance-terminal','units');
 expect(!text('finance-terminal','.mc-quotes').includes('%'),'absolute daily changes');
 hit('midnight','day-2');
 expect(text('midnight','.mc-data span').includes('06.26'),'select one of the earlier days');
 hit('midnight','earlier');
 expect(text('midnight','.mc-data span').includes('近 7 天'),'reset the selection on changing dates');
 const dots=find('linear-eng','[data-adjust-cover=day]');
 dots.value=dots.max-2;
 dots.dispatchEvent(new Event('input',{bubbles:true}));
 expect(text('linear-eng','.build-cover .mc-change span').includes('06.28')&&
   text('linear-eng','.build-column.selected b')==='#416'&&text('linear-eng','.build-cover output').includes('320px'),'day stepping to sidebar failure');
 expect(!find('swiss-grid','.mc-change')&&find('swiss-grid','.mc-top .mc-metrics'),'single selector in header');
 hit('swiss-grid','grid');
 expect(find('swiss-grid','.mc-chart.show-grid'),'alignment grid');
 hit('swiss-grid','preview');
 expect(text('swiss-grid','.mc-data span').includes('14 天'),'extend the reporting period');
 for(const action of ['next','pick-0','pick-2']){
  const label=act('swiss-grid',action).textContent;
  act('swiss-grid',action).focus({preventScroll:true});
  hit('swiss-grid',action);
  const current=find('swiss-grid','.mc-metrics [aria-pressed=true]');
  expect(current===document.activeElement&&current.textContent===label,'keep focus on '+label);
  expect(find('swiss-grid','.mc-chart.show-grid')&&text('swiss-grid','.mc-data span').includes('14 天'),'preserve the period and grid');
 }
 const last=find('linear-eng','[data-adjust-cover=day]');last.value=last.max;
 last.dispatchEvent(new Event('input',{bubbles:true}));
 expect(text('linear-eng','.build-cover .mc-change span').includes('06.30')&&text('linear-eng','.build-cover em')==='构建通过','latest figures');
 const daily=find('linear-eng','[data-adjust-cover=day]');
 expect(daily.getAttribute('aria-valuetext').startsWith('06.30'),'initial reporting date announced');
 daily.value=daily.max-1;
 daily.dispatchEvent(new Event('input',{bubbles:true}));
 expect(text('linear-eng','.build-cover .mc-change span').includes('06.29')&&daily.getAttribute('aria-valuetext').includes('06.29 #417')&&text('linear-eng','.build-cover output').includes('焦点色'),'scrub date and label');
 expect(act('linear-eng','preview').getAttribute('aria-label')==='回到区间汇总','return to summary after scrubbing');
 hit('linear-eng','preview');
 expect(text('linear-eng','.build-cover .mc-change span').includes('近 5 次')&&!find('linear-eng','.mc-metrics')&&text('linear-eng','.build-cover em')==='2 次失败','restore period summary');
 const originalInk=find('acid','.ex-imprint').getAttribute('transform');
 expect(text('acid','.live-bill time')==='16:30'&&text('acid','.live-bill').includes('空弦'),'opening act');
 hit('acid','next');
 expect(find('acid','.ex-imprint').getAttribute('transform')!==originalInk&&!act('acid','preview'),'artist lettering offset');
 expect(text('acid','.live-bill time')==='18:00'&&text('acid','.live-bill').includes('雾岛')&&text('acid','.live-bill text')==='B','change act and stage');

 for(let done=1;done<=4;done++){
  expect($$('.mc-level.done',card('duo')).length===done&&$$('.mc-level.current',card('duo')).length===Number(done<4),'one next lesson or a completed path');
  hit('duo','next');
 }
 expect($$('.mc-level.done',card('duo')).length===1&&!find('duo','[data-act^=answer-]'),'restart path without an answer sheet');
 const phases=()=>$$('.mc-cycle [data-phase]',card('linear')).map(node=>node.dataset.phase).join('');
 expect(phases()==='210','show completed, active and pending issues together');
 hit('linear','phase-2');
 expect(phases()==='220','only the chosen issue advances');
 hit('linear','next','next','next');
 expect(phases()==='220','keep the issue state across cycles');
 for(const [i,stall] of ['面包','咖啡','唱片','花植'].entries()){
  expect(on('craft','pick-'+i)&&text('craft','.market-current text').includes(stall),'map highlights '+stall);
  hit('craft','next');
 }
 expect(on('craft','pick-0'),'wrap the market map');
 hit('craft','pick-2');
 expect(on('craft','pick-2')&&text('craft','.market-current text').includes('唱片'),'pick a stall directly');
 for(const place of ['码头书局','站前唱片','屋顶剧场','桥下面摊']){
  expect(act('notpretty','next').getAttribute('aria-label').includes(place)&&text('notpretty','.ex-art').replace(/\s/g,'').includes(place),'turn to '+place);
  hit('notpretty','next');
 }
 expect(text('notpretty','.ex-art').includes('码头'),'wrap the night zine');

 const issue=find('primer','[data-phase="0"]').dataset.act;
 hit('primer',issue);
 expect(act('primer',issue).dataset.phase==='2'&&text('primer','.mc-change').includes('1 Closed'),'close issue and update count');
 hit('primer',issue);
 expect(act('primer',issue).dataset.phase==='0','reopen issue');
 hit('atlassian','phase-1','phase-1');
 expect(text('atlassian','.mc-board .current')==='进行中'&&act('atlassian','phase-1').dataset.phase==='1','move one task to current lane');
 hit('atlassian','phase-1');expect(text('atlassian','.mc-board .current')==='已完成','last lane');
 hit('atlassian','phase-2','phase-3','phase-3');
 const doneLane=find('atlassian','.mc-board>div:last-child');
 expect(doneLane.querySelectorAll('[data-phase="2"]').length===3&&find('atlassian','.mc-board .current').dataset.total==='3','all three issues in last lane');
 expect(doneLane.scrollHeight<=doneLane.clientHeight+1,'completed issues fit the lane');
 hit('atlassian','phase-2','phase-3');
 expect(act('atlassian','phase-1').dataset.phase==='2'&&$$('[data-phase="0"]',card('atlassian')).length===2,'reopen independently');
 const cost=text('stripe','.ex-stripe');hit('stripe','next');
 expect(text('stripe','.ex-stripe')!==cost&&text('stripe','.ex-stripe').includes('36'),'plan price');
 expect(text('alipay','.bill-face').includes('150.50'),'month expenses');hit('alipay','next');
 expect(text('alipay','.bill-face').includes('2,001.50')&&text('alipay','.bill-face').includes('设计稿酬'),'income and first transaction');
 hit('alipay','next','pick-1');
 expect(on('alipay','pick-1')&&text('alipay','.bill-face').includes('五月')&&text('alipay','.bill-face').includes('1,071.00'),'keep month when switching ledger');
 const header=find('bloom-glass','.mc-wallet strong').getBoundingClientRect();
 expect(header.right<act('bloom-glass','hide').getBoundingClientRect().left,'privacy fits');
 hit('bloom-glass','hide','preview','entry');
 expect(!/[0-9]/.test(text('bloom-glass','.mc-ledger strong')),'mask transaction');
 hit('filmnoir','frame','frame','frame','frame');
 expect(parseFloat(find('filmnoir','.mc-cinema').style.getPropertyValue('--played'))>83,'progress follows shot');

 hit('filmnoir','shot-4');expect(text('filmnoir','time')==='00:12 / 00:18','filmstrip');
 expect(find('twitch','.mc-live')&&$$('.mc-live-chat>span',card('twitch')).length===2,'channel and audience');
 const wideShot=find('noir-neon','.alley-angle').getAttribute('transform');
 expect(text('noir-neon','.alley-film').includes('24 mm'),'wide framing');
 hit('noir-neon','next');
 expect(wideShot!==find('noir-neon','.alley-angle').getAttribute('transform')&&text('noir-neon','.alley-film').includes('35 mm'),'closer framing and focal length');

 hit('twitch','cheer');expect(text('twitch','.mc-shout').includes('好镜头'),'post local comment');
 hit('twitch','cheer');expect(!find('twitch','.mc-shout'),'undo comment');
 hit('cassette','ahead-five','ahead-five','back-five');
 expect(text('cassette','time')==='00:05','physical tape controls');
 const tempo=()=>text('metal','.mc-tempo-value strong');
 hit('metal','next');expect(tempo()==='120'&&text('metal','.mc-tempo-steps [aria-pressed=true]')==='120','next tempo');
 hit('metal','pick-3');expect(tempo()==='72'&&!find('metal','.ex-drawing'),'choose 72 BPM');

 hit('spotify','heart','next');expect(!on('spotify','heart'),'independent music likes');
 hit('spotify','next','next','next');expect(on('spotify','heart'),'restore music like');

 for(const id of ["poly","weui","zhihu","hud","netflix","airbnb","twitter","feishu","tiktok","analog","darktech","aero-glass","slack","steam","acrylic","youtube","halftone","douban","pinterest","raycast","bili","netease","insta","telegram","outrun",'pdd','taobao','jd','xianyu','meituan','ant','geist','polaris','salesforce','ding','weread','linkedin','perplexity','revolut','fluent2','stripe-fin','vzero','astryx','carbon']){
  expect(!byId.has(id)&&!document.querySelector('[data-card="'+id+'"]'),'retired style '+id);
 }
 for(let i=0;i<5;i++){
  hit('grey','next');
  const part=(i+1)%5;
  expect(text('grey','.ex-serial')==='GX–01　/　0'+(part+1)&&find('grey','.ex-machine.part-'+part),'fixed model and selected part');
 }
 const frame=find('millennium','.ex-pin').style.cssText,photo=find('millennium','.lab-art').style.cssText;
 hit('millennium','pin');
 expect(find('millennium','.ex-pin').style.cssText!==frame&&find('millennium','.lab-art').style.cssText===photo,'change pin only');

 const desk=find('vision','.vision-pin').style.left;
 hit('vision','next','lighting-1');
 expect(find('vision','.vision-pin').style.left!==desk&&text('vision','.mc-bright strong')==='95%','active lamp and preset');
 hit('vision','brightness','hue');
 expect(text('vision','.mc-bright strong')==='100%'&&on('vision','lighting-2'),'lamp color and level remain independent');
 hit('apple','level-3','fan');
 expect(text('apple','.mc-bright strong')==='100%'&&on('apple','level-3'),'vertical dimmer and fan');
 const candy=find('candy','.festival-star path').getAttribute('fill');hit('candy','next');
 expect(candy!==find('candy','.festival-star path').getAttribute('fill')&&!find('candy','.lab-art'),'change concert date');
 const garden=text('japan-edit','.mc-spread strong');expect(!act('japan-edit','save')&&!act('japan-edit','zoom'),'unobstructed photography');
 hit('romance','postcard');expect(find('romance','.mc-address')&&!act('romance','zoom'),'flip the same postcard');
 hit('romance','postcard');expect(!find('romance','.mc-address')&&find('romance','.journal-lens'),'return to the picture');
 find('japan-edit','.mc-expand').click();expect(text('japan-edit','.mc-spread strong')!==garden,'photo turns page');
 for(let i=1;i<fieldNotes.length;i++)hit('japan-edit','next');
 expect(text('japan-edit','.mc-spread strong')===garden,'return to the first story');
 hit('reddit','upvote','downvote');expect(text('reddit','.mc-votes b')==='125'&&!on('reddit','upvote'),'mutually exclusive votes');
 expect($$('.mc-tile',card('red')).length===2&&$$('.mc-tile svg',card('red')).length===2,'two credited notes');
 expect($$('.mc-triptych .lab-art',card('weibo')).length===3,'three photos');
 expect(find('weibo','.mc-triptych .lab-art:nth-child(2)').style.getPropertyValue('--art')==='var(--media-rain)','wheel detail');
 expect(Math.abs(find('reddit','.mc-go strong').getBoundingClientRect().left-find('reddit','.mc-expand').getBoundingClientRect().left)<1,'align the photo and title');
 expect(find('reddit','.mc-votes').nextElementSibling.matches('.mc-comments'),'votes and comments are adjacent');
 const petalTone=()=>getComputedStyle(find('playful','.mc-mood-dot')).backgroundColor;
 const happy=petalTone();hit('playful','next');expect(happy!==petalTone(),'record dot follows mood');
 expect(act('weibo','heart').getBoundingClientRect().top>=find('weibo','.mc-triptych').getBoundingClientRect().bottom,'reactions under photos');
 hit('weibo','heart','repost','comments');
 expect(find('weibo','.mc-replies')&&on('weibo','repost')&&on('weibo','heart'),'all actions');
 hit('weibo','next');expect(!on('weibo','heart')&&!on('weibo','repost'),'per post');
 for(let i=1;i<postFeed.length;i++)hit('weibo','next');
 expect(on('weibo','heart')&&on('weibo','repost'),'restore actions');
 for(const tile of $$('.mc-tile',card('red')).map(e=>e.dataset.act)){
  hit('red',tile);
  const r=find('red','.mc-photo-dots').getBoundingClientRect(),img=act('red',tile).querySelector('.lab-art').getBoundingClientRect();
  expect(r.bottom<=img.bottom&&r.left>=img.left&&r.right<=img.right&&$$('.mc-tile em',card('red')).every(e=>e.getBoundingClientRect().width),'swatches stay in photo');
  hit('red',tile);expect(!find('red','.mc-photo-dots'),'return to notes');
 }

 hit('notion','tick-0','next','next','next');
 expect(on('notion','tick-0')&&find('notion','progress').value===1,'restore checklist');
 hit('arc','save');expect(find('arc','.mc-doc button').getAttribute('aria-pressed')==='true','move pinned document to top');
 const fileStatus=act('vscode','format').getBoundingClientRect();
 expect(fileStatus.top>=find('vscode','.mc-editor-files').getBoundingClientRect().bottom-1,'status bar under editor panes');
 expect(!act('soft-glow','preview')&&find('soft-glow','.mc-static-reply'),'static reply');
 hit('vscode','format');expect(!find('vscode','.is-raw'),'Markdown preview');
 hit('claude','preview');
 expect(text('claude','.mc-welcome strong').includes('一起看场电影')&&on('claude','preview'),'first line of the invitation');
 hit('claude','prompt-1');expect(on('claude','preview')&&text('claude','.mc-welcome strong').includes('等你来'),'switch to the shorter invitation');
 hit('claude','prompt-2');expect(on('claude','preview')&&text('claude','.mc-welcome strong').includes('小板凳'),'switch to the friendly invitation');
 hit('soft-glow','heart');expect(on('soft-glow','heart'),'like a message');
 expect(!act('china','resume')&&!act('china','section-0'),'read directly');
 hit('china','read-book','chapter','bookmark','preview','next','next','next','next','resume');
 expect(text('china','.mc-chapter>div:last-child small')==='02 / 03'&&on('china','bookmark'),'resume saved chapter');
 hit('swiss-edit','next');
 expect(text('swiss-edit','.ex-editorial').includes('Ridge')&&!act('swiss-edit','zoom')&&!act('swiss-edit','grid'),'direct spread');
 expect(!act('notpretty','effect')&&!find('notpretty','.mc-print'),'no poster tools');

 hit('artdeco','admit');expect(find('artdeco','.mc-admitted'),'exhibition stamp');
 for(const i of [1,2,0]){
  hit('nouveau','next');expect(find('nouveau','.flora-cover[data-house="'+i+'"] .flora-map'),'cycle conservatories '+i);
 }
 for(const id of ['uber']){

  hit(id,'leg','leg');
  const leg=routeLegs[previewIndex(byId.get(id))][1];
  expect(find(id,'.pd-map>path[stroke-width="8"]').getAttribute('d')===leg[1]&&!find(id,'.mc-route-options'),'highlight second leg');
 }
 hit('uber','preview');expect(text('uber','.mc-mode').includes('24 分')&&act('uber','leg').querySelector('path[stroke-dasharray="3 10"]'),'walking estimate');
 hit('neon-arcade','next');
 expect(text('neon-arcade','output')==='↓→↑'&&on('neon-arcade','arrow-2')&&card('neon-arcade').dataset.step==='1','rehearse without awarding points');
 hit('neon-arcade','arrow-3');
 expect(text('neon-arcade','output')==='→↑←'&&on('neon-arcade','arrow-3'),'first beat follows the selected direction');
 hit('spectrum','pick-1');
 expect(on('spectrum','pick-1')&&$$('.mc-ai-art svg',card('spectrum')).length===2&&
  $$('.mc-ai-art [data-ink="0"]',card('spectrum')).every(el=>el.getAttribute('fill')==='#6724BA'),'recolored logo and social cover');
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
  await p.click('[data-cat=visual]');
  assert.equal(await control('claude','prompt-1').count(),0);
  const grid=p.locator('#gallery [data-card=swiss-grid]'),day=grid.locator('[data-adjust-cover=day]');
  await control('swiss-grid','preview').tap();
  await day.press('Home');
  assert.match(await day.getAttribute('aria-valuetext'),/06\.17/);
  await grid.locator('.mc-metrics button').last().tap();
  for(const [key,name] of [['Home','访问量'],['End','回访率'],['ArrowRight','访问量'],['ArrowLeft','回访率'],['ArrowLeft','订单数']]){
   await grid.locator('.mc-metrics [aria-pressed=true]').press(key);
   assert.equal(await grid.locator('.mc-metrics [aria-pressed=true]:focus').innerText(),name);
   assert.match(await day.getAttribute('aria-valuetext'),/06\.17/);
   assert.equal(await day.inputValue(),'0');
  }
  assert.ok(await grid.locator('.mc-metrics button:focus').evaluate(tab=>{
   const style=getComputedStyle(tab),gap=tab.nextElementSibling.getBoundingClientRect().left-tab.getBoundingClientRect().right;
   return gap>parseFloat(style.outlineWidth)+parseFloat(style.outlineOffset);
  }),'metric focus ring clears the next label');
  await grid.locator('.study-open').first().click();
  assert.equal(await p.locator('#detail [data-op=period][aria-pressed=true]').getAttribute('data-key'),'1');
  assert.equal(await p.locator('#detail [data-op=metric][aria-pressed=true]').getAttribute('data-key'),'1');
  assert.equal(await p.locator('#detail [data-op=graph][aria-pressed=true]').getAttribute('data-key'),'0');
  assert.match(await p.locator('#detail .pd-day').innerText(),/06\.17/);
  await p.keyboard.press('Escape');
  await control('claude','preview').press('Enter');
  assert.equal(await control('claude','preview').getAttribute('aria-pressed'),'true');
  await control('claude','preview').press('ArrowDown');
  assert.ok(await control('claude','prompt-1').evaluate(el=>el===document.activeElement));
  await p.keyboard.press('Enter');
  assert.equal(await control('claude','preview').getAttribute('aria-pressed'),'true');
  assert.ok(await control('claude','preview').evaluate(el=>el===document.activeElement));
  await control('flat','seats').tap();
  await control('flat','seat-F').tap();
  await control('flat','seats').tap();
  assert.match(await control('flat','seats').innerText(),/12F/);
  const film=control('filmnoir','frame'),start=await film.getAttribute('aria-label');
  await film.tap();
  assert.notEqual(await film.getAttribute('aria-label'),start);
  await film.press('ArrowLeft');
  assert.equal(await film.getAttribute('aria-label'),start);
  await control('filmnoir','next').press('Enter');
  assert.ok(await control('filmnoir','next').evaluate(el=>el===document.activeElement));
  assert.notEqual(await film.getAttribute('aria-label'),start);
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
