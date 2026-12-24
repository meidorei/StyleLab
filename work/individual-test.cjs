// Real pointer and key events catch hits that a programmatic button.click() cannot.
const assert=require('node:assert/strict');
const {launch,prep}=require('./common.cjs');
const steps=require('./instance-steps.cjs');

const checks={
 craft:s=>s.i===1&&s.route.join()==='3,2'&&s.visited.join()==='2',
 notpretty:s=>s.i===0&&s.shelf&&s.saved.join()==='0',
 metal:s=>s.bpm===97&&s.meter===3&&s.muted&&!s.running&&s.beat===-1&&!s.bars,
 flat:s=>s.seats.join()==='7,10'&&s.saved.join()==='7,10',
 arc:s=>s.split&&s.tab===0&&s.pin.join()==='1'&&s.packed.join()==='2,1',
 safari:s=>s.reader&&s.night&&s.size===2&&s.i===0&&s.at[0]===1&&s.saved[0]===1&&!s.list,
 swiss:s=>s.mine&&s.saved.join()==='0,4',
 vintage:s=>s.film===1&&s.stubs.join()==='2',
 weibo:s=>s.posts[4].liked&&s.posts[4].text==='转发微博'&&s.frame===1,
 'neon-arcade':s=>s.mode==='won'&&s.score===300,
 cyber:s=>s.done.join()==='1,0'&&!s.pending.length,
 'japan-edit':s=>s.i===1&&s.pages[1]===1&&s.saved.join()==='1'&&!s.guide,
 mesh:s=>s.i===2&&s.x===21&&s.y===58&&s.time===2&&s.left===2700&&!s.until&&!s.mixer,
 pixel:s=>s.night&&!s.fire&&s.lit&&s.sites.join()==='0,-1,0'&&s.plan===2,
 dark:s=>s.i===2&&s.p===6&&s.anchor===null&&s.detail===6,
 bauhaus:s=>s.project===1&&s.page==='visit'&&s.booked&&s.day===2&&s.slot===0&&s.count===2&&s.turns.join(',')==='0,0,1,0,1,0',
 maximal:s=>s.fit&&s.bag&&s.size===2&&s.black&&s.i===1,
 'brutal-mono':s=>s.team===1&&s.weight===2&&s.gap===2&&s.back,
 minimal:s=>s.i===2&&s.bag===2&&s.spec&&!("detail" in s),
 alipay:s=>s.labels['1-1']===1&&s.month===1&&s.row===0&&s.i===0,
 clay:s=>s.plans.join()==='2'&&s.i===2,
 ink:s=>s.i===1&&s.marks[1].spot===2&&s.x===s.marks[1].x,
 terminal:s=>s.built&&s.log.join()==='preview --local,check --styles,check --styles,build --demo',
 pop:s=>s.words.join()==='1,2,2'&&!s.read,
 aurora:s=>s.seconds===5&&!s.since&&!s.elapsed,
 isometric:s=>s.floors.join()==='0,3,2,0'&&!s.open,
 holo:s=>s.used[0]&&!s.used[1]&&s.i===1,
 memphis:s=>s.cells[2]===2&&s.time===1&&s.bag,
 luxury:s=>s.notes.join()==='1'&&s.open,
 aero:s=>s.wet&&s.popped.join()==='0'&&!s.clean&&s.x===46,
 paper:s=>s.saved.length===2&&s.saved[0]===JSON.stringify(s.frame)&&!s.frame.lit,
 artdeco:s=>s.seats.join()==='4,11'&&!s.issued&&!s.stamp,
 german:s=>s.f===988&&s.presets[2]===988,
 liquid:s=>s.x===69&&s.zoom===2&&s.i===1&&s.selected.join()==='3,1',
 sunset:s=>s.i===2&&s.place===1&&s.plan[1]===2&&s.plan[2]===4,
 m3:s=>s.i===1&&s.durations.join()==='25,6,15'&&s.left<=360&&s.left>355&&!s.until,
 'noir-neon':s=>s.i===1&&s.bank[1].i===3&&s.rain===42&&s.reel.length===5&&s.reel[3].i===1&&s.reel[4].i===3,
 acid:s=>s.shots.length===1&&s.beat===1&&s.shots[0].x===s.x&&s.x===36,
 nouveau:s=>s.open&&s.i===3&&s.pressed.join()==='3',
 'cyber-grid':s=>s.route.join()==='0,1,4,5',
 grey:s=>s.pins.join()==='1,2',
 'swiss-edit':s=>s.select.join()==='0,1'&&s.proof&&s.frames[0].crop===1,
 uber:s=>s.step===-1&&s.to===1&&s.pickup===1&&s.car===1
};

async function checkCovers(p){
 await p.click('[data-cat=visual]');
 const result=await p.evaluate(()=>{
  const selections={};
  for(const [id,ops] of Object.entries({
   craft:['pick-2'],notpretty:['next'],
   'corporate-flat':['check'],primer:['phase-2'],reddit:['upvote'],safari:['preview'],webcore:['next'],
   flat:['seats','seat-B','seats','next','seats','seat-A'],mono:['next','contrast'],
   liquid:['next'],sunset:['pick-4'],
   arc:['save','next'],material:['task-1','add','task-3'],notepaper:['tick-0','next','tick-1'],
   romance:['next','postcard'],'japan-edit':['next'],swiss:['shape-0','next'],bauhaus:['turn-1'],
   vintage:['admit','next'],cyber:['scan'],playful:['next'],weibo:['next','heart','comments','repost'],
   spectrum:['next','ink','preview','size','effect'],
   'noir-neon':['next','next'],acid:['next','next','next'],
   'finance-terminal':['day-5'],midnight:['day-4'],wellness:['lighting-2'],contrast:['preview'],'brutal-mono':['preview','layout','next'],mesh:['next','duration'],
   'linear-eng':['next'],candy:['next','next','next','next'],uber:['preview','preview'],nouveau:['next'],'cyber-grid':['next'],artdeco:['admit'],alipay:['pick-1'],german:['next'],isometric:['more'],minimal:['detail','pick-2']})){
   sessions.clear();
   const card=$('#gallery [data-card="'+id+'"]');
   for(const op of ops)card.querySelector('[data-act="'+op+'"]').click();
   const origin=card.querySelector('.study-open');
   openDetail(id,origin,false);
   selections[id]=structuredClone(instanceState(id));
   closeDetail(false);
   if(id==='minimal'){
    instanceState(id).i=1;
    openDetail(id,origin,false);
    selections.reopen=instanceState(id).i;
    closeDetail(false);
   }
  }
  return selections;
 });
 assert.deepEqual(result['corporate-flat'].done,['阅读团队手册']);
 assert.equal(result.craft.i,2);
 assert.equal(result.notpretty.i,1);
 assert.deepEqual(result.primer.closed,[1]);
 assert.equal(result.primer.open,1);
 assert.equal(result.reddit.vote,1);
 assert.equal(result.safari.reader,true);
 assert.deepEqual(result.flat.seats,[1,18]);
 assert.deepEqual(result.flat.saved,[0,23]);
 assert.equal(result.flat.leg,1);
 assert.equal(result.mono.i,1);
 assert.equal(result.liquid.i,1);
 assert.equal(result.sunset.i,4);
 assert.equal(result.mono.c,165);
 assert.deepEqual(result.arc.pin,[1]);
 assert.equal(result.arc.tab,2);
 assert.deepEqual(result.material.done,[0,1,3]);
 assert.equal(result.material.tasks.length,4);
 assert.deepEqual(result.notepaper.done,['0/0','1/1']);
 assert.equal(result.notepaper.page,1);
 assert.ok(result.romance.i===1&&result.romance.back);
 assert.equal(result['japan-edit'].i,1);
 assert.equal(result.swiss.day,1);
 assert.notEqual(result.swiss.shapes[0],0);
 assert.deepEqual(result.bauhaus.turns,[0,1,0,0,0,0]);
 assert.deepEqual(result.vintage.stubs,[1]);
 assert.equal(result.vintage.film,1);
 assert.ok(result.cyber.ran);
 assert.equal(result.playful.mood,1);
 assert.ok(result.weibo.i===5&&result.weibo.posts[5].liked&&result.weibo.posts[5].text&&result.weibo.comments);
 assert.deepEqual(result.spectrum,{shape:2,i:3,angle:69,scale:75,wire:true});
 assert.equal(result.webcore.tab,1);
 assert.equal(result['noir-neon'].lens,2);
 assert.equal(result.acid.beat,3);
 assert.equal(result['finance-terminal'].i,1);
 assert.equal(result.midnight.day,4);
 assert.equal(result.midnight.node,1);
 assert.equal(result.wellness.part,2);
 assert.equal(result.wellness.draft,20);
 assert.deepEqual(result.contrast.at[2],[0,1]);
 assert.equal(result['brutal-mono'].weight,2);
 assert.equal(result['brutal-mono'].gap,2);
 assert.equal(result['brutal-mono'].value,'KAI / 02');
 assert.equal(result['brutal-mono'].team,1);
 assert.deepEqual([result.mesh.x,result.mesh.y,result.mesh.time,result.mesh.left],[84,74,2,2700]);
 assert.equal(result['linear-eng'].i,2);
 assert.equal(result.candy.i,4);
 assert.equal(result.uber.mode,1);
 assert.ok(result.nouveau.i===1&&result.nouveau.open);
 assert.deepEqual(result['cyber-grid'].route,[0,1]);
 assert.ok(result.artdeco.issued&&result.artdeco.stamp);
 assert.equal(result.alipay.i,1);
 assert.equal(result.german.f,903);
 assert.equal(result.isometric.floors.length,4);
 assert.equal(result.minimal.i,2);
 assert.equal(result.reopen,1);
 console.log('Cover selections and guide re-entry passed');
}

async function check(browser,width){
 const touch=width<500,errors=[];
 const p=await prep(browser,width,touch?844:950,{reducedMotion:'reduce',hasTouch:touch});
 p.setDefaultTimeout(5500);
 p.on('pageerror',err=>errors.push(err.message));
 if(!touch)await checkCovers(p);
 const stage=p.locator('#detail .study-stage');
 const find=sel=>stage.locator(sel).first();
 const choice=key=>find('[data-choice="'+key+'"]');
 const hit=key=>touch?choice(key).tap():choice(key).click();
 const state=()=>p.evaluate(()=>instanceState(studyItem.id));
 async function open(id){
  await p.evaluate(id=>{sessions.clear();openDetail(id,null,false)},id);
  assert.equal(await find('.pd-app').getAttribute('data-case'),id);
 }
 for(const [id,accept] of Object.entries(checks)){
  await open(id);
  if(id==='grey')assert.ok(await stage.locator('.gx-zone i').evaluateAll(list=>list.length===5&&list.every(el=>el.clientWidth>0&&el.clientHeight>0)));
  for(const key of steps[id].split(' '))await hit(key);
  const current=await state();
  assert.ok(accept(current),width+' '+id+' '+JSON.stringify(current));
  assert.ok(await find('.pd-app').evaluate(el=>el.scrollWidth<=el.clientWidth+2),id+' overflow');
 }
 // Exercise results that a count of visible controls cannot verify.
 await open('craft');
 const path=()=>find('.market-map polyline').getAttribute('points');
 const firstPath=await path();
 await hit('down:1');assert.notEqual(await path(),firstPath);
 await hit('up:1');assert.equal(await path(),firstPath);
 await choice('visit:2').press('Space');
 assert.match(await find('.market-time').innerText(),/15 分钟/);
 await hit('visit:1');assert.equal(await find('.market-time').innerText(),'路线已走完');
 await hit('visit:1');assert.match(await find('.market-time').innerText(),/15 分钟/);
 await hit('stall:2');await hit('route');
 assert.deepEqual((await state()).visited,[]);
 await hit('map:1');await hit('route');
 assert.deepEqual((await state()).route,[]);
 assert.equal(await stage.locator('.market-map polyline').count(),0);
 await hit('suggest');assert.equal(await path(),firstPath);
 await open('notpretty');
 await hit('clip');await hit('shelf');
 const memo=find('.night-index input');
 await memo.fill('靠窗见，带上旧船票。');await hit('next');await hit('clip');
 assert.equal(await memo.inputValue(),'');
 await memo.fill('听 A 面');await hit('index:0');
 assert.equal(await memo.inputValue(),'靠窗见，带上旧船票。');
 await memo.fill('改在门口见');await choice('index:1').press('Enter');
 assert.equal(await memo.inputValue(),'听 A 面');await hit('clip');
 assert.equal(await choice('index:1').count(),0);
 await hit('index:0');assert.equal(await memo.inputValue(),'改在门口见');
 assert.equal(await find('.night-where time').innerText(),'14:00 – 23:30');
 await open('noir-neon');
 const rim=()=>stage.locator('.alley-picture linearGradient[id$=rim] stop').evaluateAll(list=>list.map(el=>el.getAttribute('stop-color')));
 const both=await rim();assert.equal(both.length,2);
 await hit('pink');const side=await rim();
 assert.notEqual(side[0],both[0]);assert.equal(side[1],both[1]);
 await hit('blue');assert.notEqual((await rim())[1],side[1]);
 await hit('lens:3');await find('[data-adjust=seconds]').fill('1');
 assert.equal((await state()).reel[0].lens,0);
 await hit('update');assert.equal((await state()).reel[0].lens,3);
 assert.equal(await find('.night-reel time').innerText(),'0:00 / 0:05');
 await hit('play');
 await p.waitForFunction(()=>instanceState('noir-neon').at===1);
 await hit('play');assert.ok(!(await state()).playing);
 assert.equal(await choice('view:1').getAttribute('aria-pressed'),'true');
 assert.equal(await choice('view:1').locator('i').count(),1);
 assert.equal((await state()).lens,1);
 await hit('remove');assert.equal(await find('.night-reel time').innerText(),'0:01 / 0:03');
 await hit('remove');await hit('remove');assert.ok(await choice('play').isDisabled());
 await hit('cut');assert.ok(await choice('play').isEnabled());
 await open('acid');
 await hit('target');assert.equal((await state()).beat,2);
 assert.equal(await find('.rave-head time').innerText(),'19:20 – 20:10');
 await hit('set:3');await hit('record');await hit('set:1');await hit('record');
 assert.deepEqual((await state()).shots.map(v=>v.beat),[1,3]);
 assert.equal(await stage.locator('.rave-rows i svg').count(),2);
 await hit('cue:1');assert.equal(await find('.rave-head h2').innerText(),'夜行生物');
 await hit('record');assert.equal(await choice('set:3').locator('i svg').count(),0);
 assert.equal(await choice('set:1').locator('i svg').count(),1);
 assert.deepEqual((await state()).shots.map(v=>v.beat),[1]);
 await open('notepaper');
 const draft=find('[data-adjust=draft]');
 await draft.fill('清洁镜头');await hit('tab:1');assert.equal(await draft.inputValue(),'');
 await hit('tick:1');await hit('tab:0');assert.equal(await draft.inputValue(),'清洁镜头');
 await draft.press('Enter');await hit('tick:3');assert.match(await find('output').innerText(),/1 \/ 4/);
 await open('material');await hit('entry');
 assert.ok(await draft.evaluate(el=>el===document.activeElement));
 await draft.fill('导出参考图');await draft.press('Enter');await hit('task:3');await hit('hide');
 assert.equal(await choice('task:3').count(),0);
 await hit('hide');assert.match(await choice('task:3').innerText(),/导出参考图/);
 await open('romance');await hit('next');await hit('flip');
 await find('textarea').fill('窗台见。');await hit('seal');await hit('next');await hit('flip');
 assert.equal(await find('textarea').inputValue(),'');
 await hit('prev');await hit('flip');assert.equal(await find('textarea').inputValue(),'窗台见。');
 assert.equal(await choice('seal').getAttribute('aria-pressed'),'true');
 await find('textarea').fill('窗台再见。');assert.equal(await choice('seal').getAttribute('aria-pressed'),'false');
 await open('mono');
 const contrast=find('[data-adjust=contrast]');
 await contrast.fill('175');await hit('proof');await contrast.fill('75');await hit('compare');
 assert.equal(await find('.darkroom-shot').evaluate(el=>el.style.getPropertyValue('--c')),'100%');
 await hit('compare');assert.equal(await contrast.inputValue(),'75');
 await hit('frame:1');assert.equal(await choice('restore').count(),0);
 await hit('frame:0');await hit('restore');assert.equal(await contrast.inputValue(),'175');
 await open('weibo');await hit('share');await draft.fill('喜欢这束光');await hit('post');
 await hit('topic:0');assert.equal(await choice('remove').count(),0);
 await hit('topic:4');assert.match(await find('.topic-side').innerText(),/喜欢这束光.*阿岑/);
 await hit('remove');assert.equal(await choice('remove').count(),0);
 await open('neon-arcade');await hit('go');
 for(const key of ['ArrowLeft','ArrowDown','ArrowRight'])await p.keyboard.press(key);
 assert.equal((await state()).mode,'won');
 await open('alipay');
 const search=find('[data-adjust=q]');
 await hit('mode:1');
 for(const amount of ['1800','1,800.00']){
  await search.fill(amount);
  assert.equal(await find('.bill-count').innerText(),'收入 1 笔');
  assert.match(await find('.bill-line').innerText(),/设计稿酬/);
 }
 await hit('mode:0');
 await search.fill('咖啡');assert.equal(await stage.locator('.bill-line').count(),1);
 assert.equal(await find('.bill-count').innerText(),'支出 1 笔');
 await hit('row:0');await hit('category:1');
 await hit('stats');assert.match(await choice('type:1').innerText(),/32\.00/);
 await hit('type:1');assert.equal(await stage.locator('.bill-line').count(),2);
 await search.fill('缺少商户');await hit('reset');assert.equal(await stage.locator('.bill-line').count(),4);
 await open('pixel');
 await hit('pack:2');await hit('plan:2');await hit('pack:2');
 assert.deepEqual((await state()).sites,[0,2,-1]);
 assert.match(await find('.camp-list p').innerText(),/材料不足/);
 await hit('plan:1');await hit('pack:2');
 assert.deepEqual((await state()).sites,[0,-1,-1]);
 await open('dark');
 assert.deepEqual(await stage.locator('.track-time > *').allTextContents(),['00:00','12:00','24:00']);
 await hit('point:1');await hit('hold');await hit('point:2');
 assert.match(await find('.track-foot').innerText(),/\+1,260\.00/);
 await hit('entry:2');assert.match(await find('.track-history p').innerText(),/山野书店/);
 await open('ink');await hit('focus:0');
 const frame=await find('.scroll-window svg').getAttribute('viewBox');
 await find('[data-adjust=note]').fill('近岸松林');
 await hit('read');await hit('seal:0');await hit('vol:2');await hit('return:0');
 assert.equal(await find('.scroll-window svg').getAttribute('viewBox'),frame);
 assert.equal(await find('[data-adjust=note]').inputValue(),'近岸松林');
 await open('mesh');await choice('point').press('ArrowRight');
 assert.equal((await state()).x,78);
 await hit('mixer');
 await find('[data-adjust=rain]').fill('0');
 assert.ok(await find('.flow-space').evaluate(el=>el.querySelector('.flow-art i').getBoundingClientRect().bottom<=el.querySelector('.flow-dial').getBoundingClientRect().top));
 await find('[data-adjust=rain]').fill('52');assert.equal((await state()).y,48);
 if(!touch){
  await hit('play');assert.ok((await state()).until>0);
  await hit('play');assert.equal((await state()).until,0);
  await hit('play');
  await p.evaluate(()=>{instanceState('mesh').until=Date.now()-1000});
  await p.waitForFunction(()=>instanceState('mesh').until===0);
  assert.equal(await find('.flow-dial output').innerText(),'00:00');
  await hit('play');await p.evaluate(()=>openDetail('minimal',null,false));
  assert.equal(await p.evaluate(()=>instanceState('mesh').until),0);
 }
 console.log(width,Object.keys(checks).length,'application flows passed');
 if(!touch){
  async function drag(from,to){
   await from.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   const a=await from.boundingBox(),b=await to.boundingBox();
   await p.mouse.move(a.x+a.width/2,a.y+a.height/2);
   await p.mouse.down();await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:9});await p.mouse.up();
  }
  await open('cyber-grid');
  await drag(choice('link:0'),choice('link:2'));await drag(choice('link:2'),choice('link:3'));
  await drag(choice('link:3'),choice('link:5'));
  assert.deepEqual((await state()).route,[0,2,3,5]);
  assert.match(await find('.patch-read').innerText(),/已送达/);
  await open('memphis');await hit('tool:2');
  await drag(choice('press:0'),choice('press:3'));
  assert.deepEqual((await state()).cells.slice(0,4),[2,2,2,2]);
  await open('terminal');
  const entry=find('.shell-entry input');
  await entry.fill('ch');await entry.press('Tab');assert.equal(await entry.inputValue(),'check --styles');
  await entry.press('Enter');assert.match(await find('.shell-log').innerText(),/对比不足/);await hit('fix');await entry.press('Enter');await entry.press('ArrowUp');
  assert.equal(await entry.inputValue(),'check --styles');assert.match(await find('.shell-log').innerText(),/All checks passed/);
  await open('liquid');
  await choice('slide').press('ArrowRight');assert.equal((await state()).x,56);
  await find('[data-adjust=zoom]').press('End');
  assert.equal((await state()).zoom,2.4);
  assert.equal(await choice('zoom').innerText(),'2.4×');
  await choice('hold').focus();await p.keyboard.down('Space');
  assert.ok(await choice('zoom').isHidden());await p.keyboard.up('Space');assert.ok(await choice('zoom').isVisible());
  assert.deepEqual(await find('.focus-lens .lab-art').evaluate(el=>[new DOMMatrix(getComputedStyle(el).transform).a,getComputedStyle(el).visibility]),[2.4,'visible']);
  await open('sunset');
  await choice('time:0').press('ArrowRight');await hit('pin');
  await hit('site:1');await hit('time:3');await hit('pin');
  await hit('return:0');assert.equal(await find('.sun-data h2').innerText(),'17:55');
  await hit('time:2');await hit('pin');assert.deepEqual((await state()).plan,{0:2,1:3});
  await hit('pin');assert.deepEqual((await state()).plan,{1:3});
  await open('m3');await hit('start');
  await p.waitForFunction(()=>instanceState('m3').left<1500);
  await hit('start');await hit('finish');assert.match(await find('output').innerText(),/最近完成.*专注/);
  await open('aurora');await hit('go');
  await p.waitForFunction(()=>instanceState('aurora').elapsed>200);
  await hit('go');assert.equal((await state()).since,0);assert.match(await choice('go').innerText(),/继续/);
  console.log('Dragging, command history, hold-to-compare and timers passed');
 }
 assert.deepEqual(errors,[]);await p.close();
}
(async()=>{
 const browser=await launch();
 try{for(const width of [1440,390,320])await check(browser,width)}
 finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
