// Real pointer and key events catch hits that a programmatic button.click() cannot.
const assert=require('node:assert/strict');
const {launch,prep}=require('./common.cjs');
const steps=require('./instance-steps.cjs');

const checks={
 figma:s=>s.layer===1&&s.doc.type===2&&s.doc.front===0&&!s.proof&&s.undo.length===2&&!s.redo.length,
 spectrum:s=>s.map.join()==='#EE8E17,#FC4982,#FFEDE0,#1C1D27'&&s.lock.join()==='true,false,false,true'&&!s.compare&&!s.locate&&s.undo.length===3,
 twitch:s=>s.at===16&&!s.running&&s.program&&s.log.filter(line=>line.cheer).map(line=>line.at).join()==='0,16',
 vscode:s=>s.i===1&&!s.preview&&s.files[1].text.match(/- \[x\]/g)?.length===3&&s.files[2].text.includes('](terra.webp)'),
 claude:s=>s.current===1&&s.questions.length===3&&s.questions.every(Boolean)&&s.prompt===''&&s.notes[0]==='本周六 19:30',
 pixel8:s=>s.i===0&&!s.playing&&s.cards.map(r=>r.done).join()==='4,1,1'&&s.cards[1].step===1&&s.cards[1].cursor===0,
 'skeuo-dark':s=>s.i===2&&s.live.i===1&&s.live.hue===3&&s.live.level===68&&s.bank[1].hue===3&&s.history.length===1&&s.history[0].i===0,
 wellness:s=>s.part===2&&s.guests===3&&s.arrival===29&&s.leave===31&&s.month===7&&s.saved.arrival===29&&s.saved.leave===31&&s.saved.guests===3&&!s.editing,
 academic:s=>s.i===0&&s.slip===0&&s.spot===0&&s.query==='',
 craft:s=>s.i===1&&s.route.join()==='3,2'&&s.visited.join()==='2',
 notpretty:s=>s.i===0&&s.shelf&&s.saved.join()==='0',
 metal:s=>s.bpm===97&&s.meter===3&&s.muted&&!s.running&&s.beat===-1&&!s.bars,
 flat:s=>s.seats.join()==='7,10'&&s.saved.join()==='7,10',
 arc:s=>s.split&&s.tab===0&&s.pin.join()==='1'&&s.packed.join()==='2,1',
 safari:s=>s.reader&&s.night&&s.size===2&&s.i===0&&s.at[0]===1&&s.saved[0]===1&&!s.list,
 hand:s=>s.project===0&&s.version===1&&!s.proof&&!s.contact&&s.job===1&&s.slot===1,
 notepaper:s=>s.page===1&&s.tins===2&&!Object.keys(s.edits).length&&s.drafts.length===4&&s.records[0].tins===1,
 swiss:s=>s.mine&&s.saved.join()==='0,4',
 nordic:s=>s.place===1&&s.settings[1]===22&&s.light===0&&s.last[1]===22,
 organic:s=>s.i===0&&s.stage==='done'&&s.cup===1&&!s.until,
 vintage:s=>s.film===1&&s.stubs.join()==='2',
 weibo:s=>s.posts[4].liked&&s.posts[4].text==='转发微博'&&s.frame===1,
 'neon-arcade':s=>s.mode==='won'&&s.score===300,
 cyber:s=>s.done.join()==='1,0'&&!s.pending.length,
 'japan-edit':s=>s.i===1&&s.pages[1]===1&&s.saved.join()==='1'&&!s.guide,
 risograph:s=>s.spot===1&&s.plate===2&&s.saved.join()==='6,9'&&!s.shelf,
 mesh:s=>s.i===2&&s.x===21&&s.y===58&&s.time===2&&s.left===2700&&!s.until&&!s.mixer,
 pixel:s=>s.night&&!s.fire&&s.lit&&s.sites.join()==='0,-1,0'&&s.plan===2,
 dark:s=>s.i===2&&s.p===29&&s.anchor===null&&s.all&&s.detail===25,
 midnight:s=>s.day===6&&s.node===3&&s.checked.join()==='06.30/IMG/23:44',
 bauhaus:s=>s.project===1&&s.page==='visit'&&s.booked&&s.day===2&&s.slot===0&&s.count===2&&s.turns.join(',')==='0,0,1,0,1,0',
 maximal:s=>s.fit&&s.bag?.size===2&&s.bag.black&&s.bag.paper===1&&s.bag.pieces[1].join()==='156,250,5'&&s.size===2&&s.black&&s.i===1,
 'brutal-mono':s=>s.i===0&&s.people[0].team===1&&s.people[0].weight===2&&s.people[0].gap===2&&s.people[0].back&&s.people[0].ready&&!s.people[1].ready,
 minimal:s=>s.i===2&&s.bag===2&&s.spec&&!("detail" in s),
 alipay:s=>s.labels['1-1']===1&&s.month===1&&s.row===0&&s.i===0,
 clay:s=>s.plans.join()==='2'&&s.i===2,
 ink:s=>s.i===1&&s.marks[1].spot===2&&s.x===s.marks[1].x,
 terminal:s=>s.built&&s.log.join()==='preview --local,check --styles,check --styles,build --demo',
 pop:s=>s.i===0&&s.last.join()==='1,2,-1'&&s.finished.join()==='true,true,false'&&s.zoom[0]&&!s.menu&&!s.preview,
 aurora:s=>s.seconds===5&&!s.since&&!s.elapsed,
 isometric:s=>s.floors.join()==='0,3,2,0'&&!s.open,
 holo:s=>s.used[0]&&!s.used[1]&&s.i===1,
 memphis:s=>s.cells[2]===2&&s.time===1&&s.bag,
 luxury:s=>s.notes.join()==='1'&&s.open,
 aero:s=>s.hour===2&&s.clear===4&&!s.full&&s.x===100&&s.y===100,
 paper:s=>s.saved.length===2&&s.saved[0]===JSON.stringify(s.frame)&&!s.frame.lit&&s.frame.size===2&&s.frame.hue===1&&s.j===2&&s.saved[1]===JSON.stringify(s.drafts[1]),
 artdeco:s=>s.seats.join()==='4,11'&&!s.issued&&!s.stamp,
 german:s=>s.f===988&&s.presets[2]===988,
 liquid:s=>s.i===1&&s.at.join()==='2,6'&&s.mode==='trip'&&s.saved.i===1&&s.saved.n===6,
 duo:s=>s.checked&&s.results.join()==='true'&&s.picked.join()==='3,1,4,5,0',
 sunset:s=>s.i===2&&s.place===1&&s.plan[1]===2&&s.plan[2]===4,
 m3:s=>s.i===1&&s.durations.join()==='25,6,15'&&s.left<=360&&s.left>355&&!s.until&&s.paused,
 playful:s=>s.day===1&&s.week[2].mood===2&&s.week.filter(Boolean).length===3,
 'noir-neon':s=>s.i===1&&s.bank[1].i===3&&s.rain===42&&s.reel.length===5&&s.reel[3].i===1&&s.reel[4].i===3,
 acid:s=>s.shots.length===1&&s.beat===1&&s.shots[0].x===s.x&&s.x===36,
 nouveau:s=>s.i===2&&s.month===4&&s.panel==='route'&&s.plan.join()==='1,2',
 'cyber-grid':s=>s.route.join()==='0,1,4,5',
 grey:s=>s.pins.join()==='1,2'&&s.i===2&&!s.replacing,
 'swiss-edit':s=>s.i===3&&s.letter===1,
 uber:s=>s.step===-1&&s.to===1&&s.pickup===1&&s.car===1
};

async function checkCovers(p){
 await p.click('[data-cat=visual]');
 const result=await p.evaluate(()=>{
  const selections={};
  for(const [id,ops] of Object.entries({
   twitch:['next','cheer'],pop:['next'],organic:['pick-1'],nordic:['brightness'],
   maximal:['pick-1'],paper:['next'],aero:['next'],
   vscode:['next','format'],
   pixel8:['sleeve','next','prev'],
   academic:['pick-3','preview','chapter'],
   'skeuo-dark':['next','hue','brightness'],
   craft:['pick-2'],notpretty:['next'],
   'corporate-flat':['check'],primer:['phase-2'],reddit:['upvote'],safari:['preview'],webcore:['next'],
   flat:['seats','seat-B','seats','next','seats','seat-A'],mono:['next','contrast'],
   liquid:['next'],sunset:['pick-4'],duo:['next','next'],
   arc:['save','next'],holo:['next'],material:['task-1','add','task-3'],notepaper:['preview','next','pick-2'],hand:['next'],
   romance:['next','postcard'],'japan-edit':['next'],swiss:['shape-0','next'],bauhaus:['turn-1'],
   risograph:['next','plate','layer-ink','preview'],
   'swiss-edit':['next'],
   vintage:['admit','next'],cyber:['scan'],playful:['next'],weibo:['next','heart','comments','repost'],
   spectrum:['pick-1','next'],figma:['next'],
   'noir-neon':['next','next'],acid:['next','next','next'],
   'finance-terminal':['day-5'],midnight:['day-4'],wellness:['next','pick-2'],contrast:['preview'],'brutal-mono':['preview','layout','next'],mesh:['next','duration'],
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
 assert.equal(result.twitch.at,16);
 assert.equal(result.organic.i,1);
 assert.equal(result.nordic.light,100);
 assert.equal(result.pop.i,1);
 assert.deepEqual(result.pop.last,[-1,0,-1],'POP! 直达第二话，其他篇目未读');
 assert.equal(result.maximal.i,1);
 assert.equal(result.maximal.order.at(-1),1);
 assert.equal(result.paper.i,1);
 assert.deepEqual(result.twitch.log.at(-1),{at:16,who:'我',body:'好镜头！',cheer:true,cover:1});
 assert.equal(result.vscode.i,0);
 assert.equal(result.vscode.preview,true);
 assert.match(result.vscode.files[0].text,/^# 山间的微光\n\n\*\*旅途从清晨五点开始\*\*/);
 assert.equal(result.pixel8.i,1);
 assert.deepEqual(result.pixel8.cards.map(r=>r.done),[3,1,0]);
 const desk=result['skeuo-dark'];
 assert.equal(desk.i,2);
 assert.deepEqual(desk.drafts[2],{i:2,hue:2,level:75,power:true});
 assert.deepEqual(desk.live,{i:0,hue:2,level:82,power:true});
 assert.equal(desk.bank[2].level,60);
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
 assert.deepEqual(result.duo.order,[2,3,0,1]);
 assert.equal(result.sunset.i,4);
 assert.equal(result.mono.c,165);
 assert.deepEqual(result.arc.pin,[1]);
 assert.equal(result.arc.tab,2);
 assert.equal(result.holo.i,0);
 assert.deepEqual(result.holo.used,[true,false]);
 assert.deepEqual(result.material.done,[0,1,3]);
 assert.equal(result.material.tasks.length,4);
 assert.equal(result.hand.version,1);
 assert.equal(result.notepaper.tins,2);
 assert.equal(result.notepaper.page,0);
 assert.equal(result.notepaper.records[0].tins,1);
 assert.ok(result.romance.i===1&&result.romance.back);
 assert.equal(result['japan-edit'].i,1);
 assert.deepEqual(result.risograph,{spot:1,plate:1,saved:[],shelf:false});
 assert.equal(result['swiss-edit'].i,1);
 assert.equal(result.swiss.day,1);
 assert.notEqual(result.swiss.shapes[0],0);
 assert.deepEqual(result.bauhaus.turns,[0,1,0,0,0,0]);
 assert.deepEqual(result.vintage.stubs,[1]);
 assert.equal(result.vintage.film,1);
 assert.ok(result.cyber.ran);
 assert.equal(result.playful.mood,1);
 assert.ok(result.weibo.i===5&&result.weibo.posts[5].liked&&result.weibo.posts[5].text&&result.weibo.comments);
 assert.deepEqual(result.spectrum.map,['#026D70','#ED4F26','#DDF6E9','#142520']);
 assert.deepEqual(result.spectrum.lock,[false,false,false,true]);
 assert.equal(result.spectrum.i,0);
 assert.equal(result.figma.doc.shape,1);
 assert.deepEqual([result.figma.doc.w,result.figma.doc.x,result.figma.doc.y],[288,56,72]);
 assert.equal(result.webcore.tab,1);
 assert.equal(result['noir-neon'].lens,2);
 assert.equal(result.acid.beat,3);
 assert.equal(result['finance-terminal'].i,1);
 assert.equal(result.midnight.day,4);
 assert.equal(result.midnight.node,1);
 assert.equal(result.wellness.part,2);
 assert.deepEqual([result.wellness.arrival,result.wellness.leave,result.wellness.guests,result.wellness.saved],[17,19,2,null]);
 assert.deepEqual(result.academic,{i:2,spot:1,slip:-1,query:''});
 assert.deepEqual(result.contrast.at[2],[0,1]);
 assert.equal(result['brutal-mono'].i,1);
 const badge=result['brutal-mono'].people[1];
 assert.equal(badge.weight,2);
 assert.equal(badge.gap,2);
 assert.deepEqual([badge.name,badge.no],['KAI','02']);
 assert.equal(badge.team,1);
 assert.deepEqual([result.mesh.x,result.mesh.y,result.mesh.time,result.mesh.left],[84,74,2,2700]);
 assert.equal(result['linear-eng'].i,2);
 assert.equal(result.candy.i,4);
 assert.equal(result.uber.mode,1);
 assert.deepEqual(result.nouveau,{i:1,month:6,plan:[],panel:'visit'});
 assert.deepEqual(result['cyber-grid'].route,[0,1]);
 assert.ok(result.artdeco.issued&&result.artdeco.stamp);
 assert.equal(result.alipay.i,1);
 assert.equal(result.german.f,903);
 assert.equal(result.isometric.floors.length,4);
 assert.equal(result.aero.hour,2);
 assert.equal(result.aero.full,false);
 assert.equal(result.minimal.i,2);
 assert.equal(result.reopen,1);
 console.log('Cover selections and guide re-entry passed');
}

async function checkHillEntry(p,touch){
 const home=p.url(),cover=p.locator('#gallery [data-card=risograph]'),root=p.locator('#detail .study-stage [data-case=risograph]');
 const choose=k=>root.locator('[data-choice="'+k+'"]'),press=node=>touch?node.tap():node.click();
 for(const [act,i,label] of [['next',1,'步道'],['preview',0,'茶垄']]){
  await press(cover.locator('[data-act="'+act+'"]'));
  const ink=await cover.locator('.mc-hill-art .hill-print').getAttribute('data-plate');
  assert.equal(ink,'1');
  await press(cover.locator('.study-open'));
  assert.equal(await root.locator('.hill-scene .hill-print').getAttribute('data-plate'),ink);
  assert.equal(await root.locator('.hill-closeup .hill-print').getAttribute('data-plate'),ink);
  assert.equal(await choose('spot:'+i).getAttribute('aria-pressed'),'true');
  assert.ok((await root.locator('.hill-note h3').innerText()).includes(label));
  await p.goto(home);await p.reload();
 }
 await p.evaluate(()=>openDetail('risograph',null,false));
 assert.equal(await choose('plate:0').getAttribute('aria-pressed'),'true');
 await root.evaluate(el=>{
  const tap=k=>el.querySelector('[data-choice="'+k+'"]').click();
  for(let i=0;i<3;i++){
   tap('spot:'+i);
   for(let j=0;j<4;j++){tap('plate:'+j);tap('save')}
  }
 });
 await choose('shelf').press('Enter');
 assert.equal(await root.locator('.hill-bookmarks>div').count(),12);
 for(let i=0;i<24;i++)await p.keyboard.press('Tab');
 for(const id of [11,10,9]){
  if(id<11)await p.keyboard.press('Enter');
  assert.ok(await choose('remove:'+id).evaluate(e=>{
   const a=e.getBoundingClientRect(),list=e.closest('.hill-bookmarks').getBoundingClientRect();
   return e===document.activeElement&&e.matches(':focus-visible')&&a.top>=list.top&&a.bottom<=list.bottom&&
    e.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2));
  }),'risograph bookmark focus '+id);
 }
 assert.equal(await root.locator('.hill-bookmarks>div').count(),10);
 await p.reload();
}

async function check(browser,width){
 const touch=width<500,errors=[];
 const p=await prep(browser,width,touch?844:950,{reducedMotion:'reduce',hasTouch:touch});
 p.setDefaultTimeout(5500);
 p.on('pageerror',err=>errors.push(err.message));
 await checkHillEntry(p,touch);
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
 await open('spectrum');
 const boardFills=()=>stage.locator('.ai-boards svg').evaluateAll(list=>list.map(svg=>
  [...svg.querySelectorAll('[data-ink]')].map(node=>[Number(node.dataset.ink),node.getAttribute('fill')])));
 const originalFills=await boardFills();
 assert.equal(originalFills.length,3);
 await hit('ink:0');
 const hex=find('[data-adjust=hex]');
 await hex.fill('#zz0011');await hit('apply');
 assert.equal(await hex.getAttribute('aria-invalid'),'true');
 assert.deepEqual(await boardFills(),originalFills);
 await hex.fill('3456ab');await hex.press('Enter');
 for(const tiles of originalFills)assert.ok(tiles.some(([index])=>index===0));
 const recolored=originalFills.map(tiles=>tiles.map(([index,fill])=>[index,index===0?'#3456AB':fill]));
 assert.deepEqual(await boardFills(),recolored);
 await hit('lock:0');await hit('theme:2');
 const mapped=await boardFills();
 for(const tiles of mapped)for(const [index,fill] of tiles)
  assert.equal(fill,['#3456AB','#FC4982','#FFEDE0','#1C1D27'][index]);
 await hit('compare');
 assert.ok(await choice('export').isDisabled());
 assert.deepEqual(await boardFills(),originalFills);
 await hit('compare');await hit('undo');
 assert.deepEqual(await boardFills(),recolored);
 await hit('redo');assert.deepEqual(await boardFills(),mapped);
 await open('figma');
 if(await choice('pane:2').isVisible())await hit('pane:2');
 await hit('shape:2');await hit('text');
 await find('[data-adjust=title]').fill('TIDE & FORM');await hit('type:2');
 const poster=find('.fg-paper svg[data-print]');
 const editedPoster=await poster.innerHTML();
 assert.match(editedPoster,/TIDE &amp; FORM/);
 if(await choice('pane:1').isVisible())await hit('pane:1');
 await hit('visible:0');
 assert.equal(await poster.locator('g[transform]').count(),0);
 await hit('undo');assert.equal(await poster.innerHTML(),editedPoster);
 await hit('redo');assert.equal(await poster.locator('g[transform]').count(),0);
 await hit('undo');await hit('proof');
 assert.ok(await find('.fg-selection').isHidden());
 assert.equal(await poster.innerHTML(),editedPoster);
 await hit('edit');assert.ok(await find('.fg-selection').isVisible());
 await open('brutal-mono');
 const name=find('[data-adjust=name]');
 await hit('guest:1');await hit('team:2');await hit('tools');await hit('weight:2');await hit('gap:2');
 await name.fill('   ');assert.ok(await choice('flip').isDisabled());
 await name.fill('abcdefghijklmnopq');assert.ok(await choice('flip').isDisabled());
 const longName='编程爱好者松林小分队';
 await name.fill(longName);
 assert.equal(await find('.mono-print strong').textContent(),longName);
 assert.equal(await find('.mono-print bdi').innerText(),'/ 02');
 assert.ok(await find('.mono-print').evaluate(el=>el.clientWidth<=el.parentElement.clientWidth));
 await hit('flip');
 assert.equal(await find('.mono-tag span').innerText(),'志愿者');
 assert.ok(await find('.mono-tag span').evaluate(el=>{const range=new Range();range.selectNodeContents(el);return range.getClientRects().length===1}));
 assert.deepEqual(await stage.locator('.mono-itinerary b').allTextContents(),['08:00','前台','接待组']);
 assert.ok(await find('.mono-input,.mono-knobs').isHidden());
 await hit('approve');assert.equal(await find('.mono-paper').getAttribute('data-ready'),'true');
 await hit('guest:0');assert.equal(await name.inputValue(),'LIN');
 await name.fill('陈雨');await hit('flip');await hit('approve');
 assert.match(await find('.mono-count').innerText(),/2\s*\/\s*3/);
 await hit('guest:1');
 assert.equal(await find('.mono-print strong').textContent(),longName);
 await hit('edit');assert.equal(await name.inputValue(),longName);
 assert.equal(await choice('team:2').getAttribute('aria-pressed'),'true');
 await hit('tools');assert.equal(await choice('weight:2').getAttribute('aria-pressed'),'true');
 assert.equal(await choice('gap:2').getAttribute('aria-pressed'),'true');
 assert.ok((await state()).people[0].ready);
 await open('grey');
 const model=await find('.gx-head h2').innerText();
 await hit('part:1');await hit('pin');await hit('part:2');await hit('pin');
 assert.equal(await find('.gx-head h2').innerText(),model);
 assert.equal(await stage.locator('.gx-loupe').count(),2);
 assert.ok(await stage.locator('.gx-loupe svg').evaluateAll(([mesh,dial])=>{
  const a=mesh.viewBox.baseVal,b=dial.viewBox.baseVal;
  const r=Math.hypot(b.x+b.width/2-597,b.y+b.height/2-211);
  return a.width===b.width&&a.height===b.height&&a.x<438&&a.x+a.width>445&&r>=68&&r<84&&
   [mesh,dial].every(svg=>svg.querySelector('use').getAttribute('href')==='#gx-panel');
 }),'两处同尺度，网罩取实边，旋钮取齿圈');
 await hit('part:4');await hit('pin');
 assert.deepEqual((await state()).pins,[1,2]);
 await hit('pin');assert.deepEqual((await state()).pins,[1,2]);
 await hit('pin');await hit('replace:1');
 assert.deepEqual((await state()).pins,[4,2]);
 await hit('remove:2');assert.deepEqual((await state()).pins,[4]);
 await open('organic');
 await hit('cup:2');
 const recipe=()=>stage.locator('.leaf-recipe dd').allTextContents();
 assert.deepEqual(await recipe(),['6 g','300 ml','75 °C']);
 assert.match(await find('.leaf-step p').innerText(),/2 g.*20 ml/);
 await hit('brew');
 assert.equal(await find('.leaf-whisk').count(),1);
 assert.match(await find('.leaf-step p').innerText(),/80 ml.*W/);
 assert.equal(await find('.leaf-clock').count(),0);
 await hit('finish');await hit('again');await hit('cycle');
 assert.deepEqual(await recipe(),['15 g','300 ml','95 °C']);
 await hit('brew');
 assert.ok(await choice('tea:0').isDisabled());
 assert.match(await find('.leaf-clock').innerText(),/^00:4[0-5]$/);
 assert.equal(await find('.leaf-bowl').count(),0);
 await hit('early');assert.match(await find('.leaf-step h3').innerText(),/提前出汤/);
 await hit('again');await hit('tea:2');
 assert.deepEqual(await recipe(),['9 g','300 ml','70 °C']);
 await hit('brew');assert.equal((await state()).stage,'steep');
 assert.match(await find('.leaf-clock').innerText(),/^(01:00|00:5[5-9])$/);
 await hit('again');assert.ok(!(await state()).until);
 await open('nordic');
 await hit('place:1');await find('[data-adjust=light]').press('ArrowLeft');
 await hit('save');await hit('place:2');
 assert.equal(await find('.luna-level output').innerText(),'21%');
 assert.match(await find('.luna-guide h3').innerText(),/边几.*40 cm/);
 await hit('power');await hit('save');await hit('place:1');await hit('place:2');
 assert.equal(await find('.luna-level output').innerText(),'0%');
 await hit('lamp');assert.equal(await find('.luna-level output').innerText(),'21%');
 assert.equal(await find('.luna-guide').evaluate(e=>e.style.getPropertyValue('--light')),'0.21');
 await open('pop');
 const shot=()=>find('.pop-one').getAttribute('data-shot');
 assert.deepEqual((await state()).last,[0,-1,-1],'默认进入第三话');
 assert.equal(await stage.locator('.pop-strip .pop-cell').count(),3);
 await hit('chapter:1');await hit('chapter:2');
 assert.equal(await find('.pop-mast h2').innerText(),'天降零钱');
 assert.equal(await stage.locator('.pop-nav button').count(),1);
 assert.equal(await choice('chapter:1').count(),1);
 if(!touch){
  const viewport=p.viewportSize();
  await p.setViewportSize({width:875,height:405});
  const focusedCell=key=>choice(key).evaluate(el=>{
   const box=el.getBoundingClientRect(),view=el.closest('.study-body').getBoundingClientRect();
   return el===document.activeElement&&el.matches(':focus-visible')&&
    el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))&&
    (box.height>view.height||box.top>=view.top&&box.bottom<=view.bottom);
  });
  await choice('panel:1').press('Enter');
  assert.ok(await focusedCell('whole'),'短窗单格中心可见');
  await p.keyboard.press('Escape');assert.ok(await focusedCell('panel:1'),'短窗返回第二格');
  await p.keyboard.press('ArrowRight');assert.ok(await focusedCell('panel:2'));
  await p.keyboard.press('ArrowLeft');assert.ok(await focusedCell('panel:1'));
  await p.setViewportSize(viewport);
 }
 await hit('panel:1');assert.equal(await shot(),'1');
 await p.keyboard.press('ArrowRight');assert.equal(await shot(),'2');
 await p.keyboard.press('Escape');assert.ok(await choice('panel:2').evaluate(el=>el===document.activeElement));
 await hit('index');assert.match(await choice('chapter:2').innerText(),/已读/);
 await hit('chapter:0');await hit('panel:1');await hit('index');
 assert.match(await choice('chapter:0').innerText(),/读到第 2 格/);
 await hit('chapter:1');await hit('index');await hit('chapter:0');
 assert.equal(await shot(),'1');
 await hit('step:2');await hit('preview');
 assert.equal(await find('.pop-mast h2').innerText(),'云上末班车');
 await hit('back');assert.equal(await shot(),'2');
 assert.match(await choice('whole').getAttribute('aria-label'),/城市连同电车/);
 await open('arc');
 await hit('pin');await hit('tab:2');await hit('split');
 assert.deepEqual(await stage.locator('.arc-panes h2').allTextContents(),['窗边民宿','出发之前']);
 assert.match(await find('.arc-location p').innerText(),/35 mm 镜头/);
 await hit('pack:2');await hit('tab:0');
 assert.equal(await choice('pack:2').getAttribute('aria-pressed'),'true');
 assert.match(await find('.arc-gear output').innerText(),/1 \/ 3/);
 await hit('split');
 assert.deepEqual(await stage.locator('.arc-panes h2').allTextContents(),['山谷晨光']);
 await hit('pin');await hit('tab:2');await hit('split');
 assert.equal(await choice('pack:2').getAttribute('aria-pressed'),'true');
 await choice('pack:2').press('Space');
 assert.match(await find('.arc-gear output').innerText(),/0 \/ 3/);

 await open('aero');
 const verifySky=async (i,sky,temperature,description,rain)=>{
  assert.equal(await find('.sky-demo').getAttribute('data-sky'),sky);
  assert.equal(await choice('hour:'+i).getAttribute('aria-pressed'),'true');
  assert.equal(await find('.sky-place time').innerText(),await choice('hour:'+i).locator('time').innerText());
  assert.equal(await find('.sky-number').innerText(),temperature+'°');
  assert.equal(await find('.sky-weather').innerText(),description);
  assert.match(await find('.sky-chance,.sky-conditions').innerText(),new RegExp('降雨(?:概率)? '+rain+'%'));
  assert.equal(await choice('sky').locator('svg').innerHTML(),await choice('hour:'+i).locator('svg').innerHTML());
 };
 await verifySky(0,'morning',23,'晴间多云',10);
 await hit('sky');await verifySky(2,'rain',21,'阵雨',80);
 await hit('hour:3');await verifySky(3,'dusk',24,'雨后转晴',20);
 await hit('move');await choice('move').press('ArrowLeft');await choice('move').press('Shift+ArrowUp');
 assert.deepEqual([(await state()).x,(await state()).y],[95,80]);
 await find('[data-sky-compare]').press('Enter');
 assert.ok(await find('.sky-versions h3').evaluate(e=>e===document.activeElement));
 assert.equal(await choice('try:0').getAttribute('aria-pressed'),'true');
 assert.equal(await choice('try:0').evaluate(el=>el.offsetTop===el.nextElementSibling.offsetTop),true);
 await hit('try:1');
 assert.equal(await choice('try:1').getAttribute('aria-pressed'),'true');
 assert.ok(await choice('mode:1').evaluate(e=>e===document.activeElement));
 assert.equal(await choice('move').count(),0);
 assert.match(await find('.sky-conditions').innerText(),/西风 2 级[\s\S]*湿度 72%/);
 await choice('hour:3').press('ArrowRight');await verifySky(4,'night',19,'晴',5);
 await hit('sky');await verifySky(2,'rain',21,'阵雨',80);
 await hit('sky');await hit('try:0');
 assert.ok(await choice('mode:0').evaluate(e=>e===document.activeElement));
 await verifySky(4,'night',19,'晴',5);
 assert.deepEqual([(await state()).x,(await state()).y],[95,80]);
 const originalSize=p.viewportSize();
 try{
  await p.setViewportSize(touch?{width,height:360}:{width:875,height:405});
  await open('aero');
  const readout=choice('move');
  await readout.focus();await p.keyboard.press('Tab');await p.keyboard.press('Shift+Tab');
  for(const key of ['Enter','Space','Enter','Space','Shift+ArrowDown']){
   await p.keyboard.press(key);
   assert.ok(await readout.evaluate(el=>{
    const box=el.getBoundingClientRect(),frame=el.closest('.study-body').getBoundingClientRect();
    return el===document.activeElement&&el.matches(':focus-visible')&&box.top>=frame.top&&box.bottom<=frame.bottom&&
     el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
   }),'weather window hidden after '+key);
  }
 }finally{await p.setViewportSize(originalSize)}
 if(touch){
  // A second touch can arrive before the browser resumes sending click events after a swipe.
  await open('aero');
  const readout=choice('move'),client=await p.context().newCDPSession(p);
  const center=()=>readout.evaluate(el=>{
   const r=el.getBoundingClientRect();
   return [r.x+r.width/2,r.y+r.height/2];
  });
  try{
   await readout.scrollIntoViewIfNeeded();
   const [x,y]=await center();
   const touchAt=(type,i)=>client.send('Input.dispatchTouchEvent',{
    type,touchPoints:i==null?[]:[{id:1,x:x-3*i,y:y+5*i}]
   });
   await touchAt('touchStart',0);
   for(let i=1;i<=6;i++)await touchAt('touchMove',i);
   await touchAt('touchEnd');
   const moved=await state();
   assert.ok(moved.x<94&&moved.y>16&&moved.y<100,'drag should not snap to a corner');
   await p.touchscreen.tap(...await center());
   const after=await state();
   assert.deepEqual([after.x,after.y],[moved.y>=50?0:100,moved.x>=50?100:0],'tap after drag should move by one corner');
   assert.ok(await readout.evaluate(el=>el===document.activeElement));
  }finally{await client.detach()}
 }
 await open('holo');
 const verifyPosition=()=>find('.foil-desk').evaluate(el=>el.querySelector('[data-choice=admit]').offsetTop);
 const admitTop=await verifyPosition();
 assert.ok(await find('.foil-serial').evaluate(el=>{
  const code=el.querySelector('.foil-number i'),label=el.querySelector('small');
  return code.clientWidth>=18&&label.scrollWidth<=label.clientWidth&&label.offsetLeft+label.offsetWidth<code.offsetLeft;
 }));
 await hit('admit');
 assert.equal(await choice('admit').innerText(),'再次核验');
 assert.equal(await verifyPosition(),admitTop);
 await hit('admit');assert.match(await find('.foil-result [role=status]').innerText(),/重复核验.*已拦截/);
 assert.deepEqual((await find('.foil-log small').innerText()).match(/A–08/g),['A–08']);
 await hit('gate:1');await hit('admit');await hit('gate:0');await hit('undo');
 assert.deepEqual((await state()).used,[false,true]);
 assert.match(await find('.foil-log small').innerText(),/B–16/);
 assert.doesNotMatch(await find('.foil-log small').innerText(),/A–08/);
 assert.equal(await verifyPosition(),admitTop);
 assert.ok(await choice('admit').evaluate(el=>el===document.activeElement));
 await hit('gate:1');assert.match(await find('.foil-result [role=status]').innerText(),/已入场/);

 await open('playful');
 const garden=find('.mood-memo');
 await hit('day:2');await hit('mood:2');await garden.fill('窗外下了雨');
 assert.equal(await find('.mood-days .mood-pending').count(),1);
 await hit('day:1');assert.equal(await garden.inputValue(),'错过了回家的末班车');
 await hit('day:2');assert.equal(await garden.inputValue(),'窗外下了雨');
 assert.equal(await choice('mood:2').getAttribute('aria-pressed'),'true');
 await garden.focus();
 await garden.evaluate(field=>{
  field.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
  field.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true}));
  field.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  field.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}));
  field.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:229,bubbles:true}));
 });
 assert.equal((await state()).week[2],null);
 await garden.press('Enter');assert.equal((await state()).day,2);
 assert.deepEqual((await state()).week[2],{mood:2,note:'窗外下了雨'});
 assert.ok(await garden.evaluate(el=>el===document.activeElement));
 assert.equal(await choice('day:2').locator('.lesson-art').count(),1);
 assert.equal(await find('.mood-days .mood-pending').count(),0);
 assert.equal(await stage.locator('.mood-days .mood-saved').count(),3);
 assert.match(await find('header small').innerText(),/已记录\s*3 天/);
 await garden.fill('雨停了');assert.equal(await choice('plant').getAttribute('aria-pressed'),'false');
 await hit('mood:1');await hit('day:6');await hit('day:2');
 assert.equal(await garden.inputValue(),'雨停了');
 assert.deepEqual((await state()).week[2],{mood:2,note:'窗外下了雨'});
 await hit('plant');assert.deepEqual((await state()).week[2],{mood:1,note:'雨停了'});
 assert.match(await find('header small').innerText(),/已记录\s*3 天/);
 await open('m3');await hit('mode:2');assert.equal(await stage.locator('.petal-face ellipse').count(),1);
 await hit('mode:1');assert.equal(await stage.locator('.petal-face rect').count(),1);
 await hit('start');await p.waitForFunction(()=>instanceState('m3').left<=298);await hit('start');
 const pausedRound=await state();
 assert.ok(pausedRound.paused&&pausedRound.left<=298);
 await hit('tune');await hit('more');
 assert.equal((await state()).left,pausedRound.left+60);
 assert.equal((await state()).fraction,pausedRound.fraction);
 assert.equal(await choice('start').innerText(),'继续');
 await hit('less');assert.equal((await state()).left,pausedRound.left);
 await hit('more');await hit('finish');
 assert.equal((await state()).log[0].elapsed,300-pausedRound.left);
 assert.match(await find('.petal-face small').innerText(),/实际用时/);
 await hit('mode:0');await hit('again:0');
 assert.equal((await state()).i,1);assert.ok((await state()).until);
 assert.equal((await state()).durations[1],6);
 await open('pixel8');
 assert.equal((await state()).i,2);
 await hit('card:0');
 assert.equal(await stage.locator('.pocket-bars .on').count(),4);
 await hit('a');await hit('hit:0');await hit('back');
 await hit('card:1');await hit('a');
 assert.match(await find('.pocket-note').innerText(),/已收 1 \/ 5/);
 await hit('back');await hit('prev');await hit('a');
 assert.equal((await state()).cards[0].bits,1);
 await choice('a').press('ArrowLeft');
 assert.equal((await state()).cards[0].cursor,2);
 await p.keyboard.press('a');
 assert.equal(await stage.locator('.pocket-bars .on').count(),5);
 assert.match(await find('.pocket-info h2').innerText(),/过关/);
 await p.keyboard.press('b');
 assert.equal((await state()).playing,false);
 assert.equal(await stage.locator('.pocket-rack [aria-pressed=true]').innerText(),'灯塔来信');
 await open('memphis');
 const proofTop=()=>choice('bag').evaluate(e=>e.offsetTop);
 const editY=await proofTop();
 await hit('tool:2');await hit('press:1');
 const pattern=(await state()).cells;
 await hit('bag');assert.ok(Math.abs(await proofTop()-editY)<=1);
 await hit('time:1');await hit('bag');
 assert.deepEqual((await state()).cells,pattern);
 assert.ok(Math.abs(await proofTop()-editY)<=1);
 await open('luxury');
 const bottle=()=>choice('cap').evaluate(e=>e.offsetTop);
 const capY=await bottle();
 await hit('capOpen');assert.equal(await bottle(),capY);
 assert.match(await find('.scent-notes').innerText(),/佛手柑[\s\S]*鸢尾[\s\S]*雪松/);
 await hit('strip');await hit('pick:1');await hit('strip');await hit('remove:0');
 assert.deepEqual((await state()).notes,[1]);
 await open('muji');
 await hit('page:2');await hit('more');await hit('save');
 assert.match(await find('.cup-spec').innerText(),/310 ml[\s\S]*LOOP–02/);
 assert.match(await find('.cup-receipt').innerText(),/× 2.*196/);
 await hit('save');assert.match(await find('.cup-receipt').innerText(),/移出/);
 await open('maximal');
 const print=()=>find('.paste-stage [data-print]').innerHTML();
 const bagPrint=()=>find('.paste-bag svg').innerHTML();
 await hit('piece:1');await hit('turn');await hit('move:1');await hit('paper');
 assert.match(await find('.paste-pad b').innerText(),/星花/);
 assert.equal(await find('.paste-tools').getAttribute('data-active'),'1');
 const artwork=await print();
 await hit('fit');await hit('black');await hit('size:3');await hit('bag');
 const shirt=(await state()).bag;
 assert.equal(await print(),artwork);
 assert.equal(await bagPrint(),artwork);
 await hit('white');await hit('size:0');
 assert.match(await find('.paste-bag').innerText(),/已加入.*炭黑.*XL/);
 assert.equal(await choice('bag').innerText(),'替换袋中款式');
 assert.deepEqual((await state()).bag,shirt);
 await hit('restore');await hit('fit');await hit('turn');await hit('reset');await hit('fit');
 assert.equal(await choice('black').getAttribute('aria-pressed'),'true');
 assert.equal(await choice('size:3').getAttribute('aria-pressed'),'true');
 assert.notEqual(await print(),artwork);
 assert.equal(await bagPrint(),artwork);
 assert.deepEqual((await state()).bag,shirt);
 await hit('restore');
 assert.equal(await print(),artwork);
 await hit('size:0');await hit('bag');
 assert.match(await find('.paste-bag').innerText(),/已加入.*炭黑.*S/);
 assert.equal((await state()).bag.size,0);
 await hit('bag');assert.equal((await state()).bag,null);

 await open('paper');
 const pan=find('[data-adjust=pan]');
 await hit('mode:1');await hit('size:2');await hit('hue:1');await hit('layer:2');
 await pan.press('End');await hit('mode:1');
 const night={x:[0,0,5],lit:true,size:2,hue:1};
 assert.deepEqual((await state()).frame,night);
 await hit('mode:0');await hit('layer:1');await hit('size:0');await hit('litKey');
 await pan.press('Home');await hit('mode:1');
 assert.deepEqual((await state()).frame,night);
 assert.equal(await pan.inputValue(),'5');
 assert.match(await choice('mode:1').innerText(),/40 cm · 冷光.*¥259/s);
 assert.match(await choice('mode:0').innerText(),/20 cm · 暖光 · 灯灭.*¥129/s);
 await hit('save');await hit('mode:0');
 assert.equal(await pan.inputValue(),'-5');
 await hit('save');await hit('mode:1');
 await hit('size:1');await hit('reset');await hit('mode:0');await hit('mode:1');
 assert.deepEqual((await state()).frame,{x:[0,0,0],lit:true,size:1,hue:1});
 assert.equal((await state()).saved[1],JSON.stringify(night));
 await hit('restore');
 assert.deepEqual((await state()).frame,night);
 await pan.press('ArrowLeft');assert.match(await choice('mode:1').innerText(),/已修改/);
 await pan.press('ArrowRight');assert.match(await choice('mode:1').innerText(),/已保存/);
 assert.deepEqual((await state()).drafts[0],{x:[0,-5,0],lit:false,size:0,hue:0});

 await open('wellness');
 const nightly=()=>find('.ryokan-rate').innerText();
 assert.match(await nightly(),/每晚.*¥2,040.*起/);
 await choice('part:0').press('ArrowLeft');
 assert.equal(await find('.ryokan-window .ryokan-photo').getAttribute('data-view'),'2');
 await hit('book');
 assert.equal(await find('.ryokan-bill output').innerText(),'¥4,360');
 await hit('reserve');await hit('change');await hit('day:19');
 assert.ok(await choice('reserve').isDisabled());
 assert.match(await nightly(),/首晚.*¥2,320/);
 assert.ok(await choice('day:22').isDisabled(),'禁止跨过满房夜');
 await hit('day:21');
 assert.equal(await find('.ryokan-bill output').innerText(),'¥4,360','可在满房日离店');
 await hit('guest:3');
 assert.match(await nightly(),/每晚.*¥2,400.*起/);
 assert.match(await find('.ryokan-original').innerText(),/¥4,360.*增加 ¥720/s);
 await hit('restore');
 assert.equal(await find('.ryokan-bill output').innerText(),'¥4,360');
 assert.equal(await choice('guest:2').getAttribute('aria-pressed'),'true');
 assert.equal(await choice('day:17').getAttribute('aria-pressed'),'true');
 assert.equal(await choice('day:21').isDisabled(),true);
 await hit('change');await hit('day:30');
 assert.equal(await choice('month:7').getAttribute('aria-pressed'),'true');
 await choice('day:31').press('ArrowRight');await p.keyboard.press('Enter');
 assert.match(await find('.ryokan-bill').innerText(),/6月30日 – 7月2日.*¥4,080/s);
 await hit('reserve');
 assert.deepEqual((await state()).saved,{arrival:30,leave:32,guests:2});
 await open('academic');
 const catalogue=find('.atlas-search input');
 await catalogue.fill('未知卷册');assert.match(await find('.atlas-hits').innerText(),/未找到/);
 await catalogue.press('Escape');assert.equal(await catalogue.inputValue(),'');
 await catalogue.fill('凤蝶');await catalogue.press('Enter');
 await hit('spot:2');assert.match(await find('.atlas-print img').getAttribute('alt'),/凤蝶，眼斑/);
 await hit('request');assert.match(await choice('locate').innerText(),/卷四.*NH-04/s);
 await catalogue.fill('nh03');await hit('result:2');
 assert.equal(await find('.atlas-record h3').innerText(),'鹦鹉螺');
 assert.match(await choice('locate').innerText(),/卷四.*NH-04/s);
 await hit('volume:1');assert.ok(await choice('request').isDisabled());assert.equal((await state()).slip,3);
 await hit('locate');assert.equal((await state()).i,3);
 await choice('volume:3').press('ArrowLeft');await hit('request');
 assert.match(await choice('locate').innerText(),/卷三.*NH-03/s);
 assert.ok(await find('.atlas-print img').evaluate(img=>img.src===document.querySelector('.atlas-recall img').src));
 await hit('withdraw');assert.equal((await state()).slip,-1);assert.equal(await choice('locate').count(),0);
 await catalogue.fill('林木卷 橡实');await catalogue.press('ArrowDown');
 assert.ok(await choice('result:0').evaluate(el=>el===document.activeElement));
 await choice('result:0').press('Enter');assert.match(await find('.atlas-print img').getAttribute('alt'),/橡枝与果实，橡实/);
 await catalogue.fill('NH');
 const rows=await find('.atlas-hits').evaluate(el=>[...el.children].map(b=>b.offsetTop));
 assert.equal(rows.length,4);
 assert.equal(new Set(rows).size,touch?4:2);
 await hit('result:3');await hit('request');await hit('volume:1');
 await choice('locate').focus();await p.keyboard.press('Tab');
 assert.ok(await choice('withdraw').evaluate(el=>el===document.activeElement));
 const visibleVolume=key=>choice(key).evaluate(el=>{
  const rect=el.getBoundingClientRect();
  return el===document.activeElement&&el.matches(':focus-visible')&&
   el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
 });
 await p.keyboard.press('Enter');assert.equal((await state()).slip,-1);
 assert.ok(await visibleVolume('volume:1'),'修护中撤回后书脊焦点可见');
 await p.keyboard.press('ArrowRight');
 assert.ok(await visibleVolume('volume:2'),'撤回后继续换卷时焦点可见');
 await open('craft');
 const path=()=>find('.market-map polyline').getAttribute('points');
 const firstPath=await path();
 await hit('down:1');assert.notEqual(await path(),firstPath);
 assert.deepEqual(await stage.locator('.market-place').allTextContents(),['面包','2 咖啡','1 唱片','花植']);
 await hit('up:1');assert.equal(await path(),firstPath);
 await choice('visit:2').press('Space');
 assert.equal(await stage.locator('.market-fold').count(),1);
 assert.equal(await choice('visit:2').innerText(),'2');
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
 assert.equal(await find('.night-added').innerText(),'+'+(await state()).seconds+' 秒');
 assert.equal(await choice('view:0').getAttribute('aria-pressed'),'true');
 await hit('lens:0');assert.equal(await find('.night-added').innerText(),'');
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
 await open('hand');
 await hit('version:1');await hit('project:2');assert.match(await choice('turn').getAttribute('aria-label'),/月下独奏.*定稿/);
 await hit('version:0');await hit('project:1');assert.match(await choice('turn').getAttribute('aria-label'),/早安面包.*定稿/);
 await hit('proof');assert.match(await stage.innerText(),/纸袋/);
 await hit('project:2');assert.equal((await state()).version,0);
 await hit('project:1');assert.equal((await state()).proof,true);
 await hit('project:0');assert.equal((await state()).version,1);
 await hit('version:0');assert.match(await find('.wed-note').innerText(),/再大一点/);
 await hit('turn');assert.equal(await find('.wed-art').getAttribute('data-version'),'1');
 await hit('turn');assert.equal(await choice('version:2').getAttribute('aria-pressed'),'true');
 await hit('proof');assert.equal(await choice('proof').getAttribute('aria-pressed'),'true');
 assert.equal(await find('.wed-art').getAttribute('data-version'),'3');
 await hit('contact');assert.equal(await find('.wed-cover').count(),0);
 const brief=find('[data-adjust=brief]');
 const draftNote='\n五月童书节 <A2 海报>\n需要印刷稿。';
 await brief.fill(draftNote);await hit('slot:1');await hit('job:1');
 assert.equal(await brief.inputValue(),draftNote);
 assert.match(await find('.wed-scope').innerText(),/单幅主视觉/);
 const letters=await p.evaluateHandle(()=>{
  const old=Object.getOwnPropertyDescriptor(navigator,'clipboard'),items=[];
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{async writeText(value){
   if(items.length)throw Error('Test clipboard refusal');
   items.push(value);
  }}});
  return {items,restore(){if(old)Object.defineProperty(navigator,'clipboard',old);else delete navigator.clipboard}};
 });
 try{
  await hit('copy');assert.match(await find('.wed-send small').innerText(),/已复制/);
  const text=await letters.evaluate(t=>t.items[0]);
  assert.ok(text.includes('品牌插画')&&text.includes((await state()).slots[1])&&text.includes(draftNote));
  await hit('copy');
  const manual=find('.wed-message textarea[readonly]');
  assert.equal(await manual.inputValue(),text);
  assert.ok(await manual.evaluate(el=>el===document.activeElement&&el.selectionStart===0&&el.selectionEnd===el.value.length));
  await brief.fill('五月童书节');assert.equal(await manual.count(),0);
 }finally{await letters.evaluate(t=>t.restore());await letters.dispose()}
 await hit('back');assert.equal(await choice('proof').getAttribute('aria-pressed'),'true');
 await hit('turn');assert.equal(await choice('version:2').getAttribute('aria-pressed'),'true');
 await hit('contact');assert.equal(await brief.inputValue(),'五月童书节');
 assert.equal(await choice('job:1').getAttribute('aria-pressed'),'true');
 assert.equal(await choice('slot:1').getAttribute('aria-pressed'),'true');
 await open('notepaper');
 const bakeNote=find('[data-adjust=note2]'),grams=stage.locator('.pad-ingredients dd:last-child');
 await hit('tins:2');
 assert.deepEqual(await grams.allTextContents(),['200 g','200 g','160 g','200 g','6 g','4 g','100 g','20 g']);
 await hit('method');assert.equal(await choice('save').isDisabled(),true);
 await bakeNote.fill('第 31 分钟盖锡纸');await hit('tab:2');
 assert.equal(await bakeNote.count(),0);
 await hit('tab:1');assert.equal(await bakeNote.inputValue(),'第 31 分钟盖锡纸');
 await hit('save');assert.equal((await state()).records.at(-1).tins,2);
 await hit('record:0');assert.match(await find('.pad-review').innerText(),/试做示例/);
 await hit('record:1');await hit('edit');await bakeNote.fill('第 32 分钟盖锡纸');await hit('save');
 await hit('tab:0');await hit('tins:1');assert.equal((await grams.first().innerText()),'100 g');
 await hit('tab:1');assert.match(await find('.pad-prior').innerText(),/第 32 分钟/);
 assert.equal(await bakeNote.inputValue(),'');
 await open('notepaper');
 assert.equal((await state()).records.at(-1).notes[2],'第 32 分钟盖锡纸');
 await hit('tab:2');await hit('edit');await bakeNote.fill('旧记录，第 33 分钟盖锡纸');
 await hit('tab:1');await bakeNote.fill('新记录，第 35 分钟盖锡纸');await hit('save');
 assert.equal(await bakeNote.count(),0);
 assert.match(await find('.pad-step:nth-of-type(3) .pad-ink').innerText(),/新记录/);
 await hit('record:1');assert.equal(await bakeNote.inputValue(),'旧记录，第 33 分钟盖锡纸');
 await hit('save');await hit('record:2');
 assert.deepEqual((await state()).records.slice(1).map(t=>t.notes[2]),['旧记录，第 33 分钟盖锡纸','新记录，第 35 分钟盖锡纸']);
 const draft=find('[data-adjust=draft]');
 await open('material');await hit('entry');
 assert.ok(await draft.evaluate(el=>el===document.activeElement));
 await draft.fill('导出参考图');await draft.press('Enter');await hit('task:3');await hit('hide');
 assert.equal(await choice('task:3').count(),0);
 await hit('hide');assert.match(await choice('task:3').innerText(),/导出参考图/);
 await open('romance');await hit('next');await hit('flip');
 assert.equal(await find('textarea').inputValue(),'日落之前，\n沙丘染上了金色。');
 await find('textarea').fill('窗台见。');await hit('seal');
 assert.equal(await find('.letter-signature p').innerText(),'窗台见。');
 await hit('next');await hit('flip');
 assert.equal(await find('textarea').inputValue(),'雨刚停，\n茶山还披着薄雾。');
 await find('textarea').fill('');await hit('prev');await hit('next');await hit('flip');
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
 await open('swiss-edit');
 const series=['Form','Ridge','Tide','Line','Still','City'];
 for(const [i,name] of series.entries()){
  await hit('project:'+i);
  assert.equal(await find('.foto-title h2').innerText(),name+'.');
  assert.equal(await find('.foto-index [aria-current]').getAttribute('data-choice'),'project:'+i);
  const photos=await stage.locator('.foto-print').evaluateAll(list=>list.map(el=>{
   const {width,height}=el.getBoundingClientRect(),css=getComputedStyle(el);
   return [css.backgroundImage,css.backgroundPosition,width/height,el.getAttribute('aria-label')];
  }));
  assert.deepEqual(photos.map(x=>x[1]),['0% 0%','100% 0%','0% 100%','100% 100%']);
  assert.ok(photos.every(([file,,ratio,alt])=>file.includes('/'+name.toLowerCase()+'.webp')&&Math.abs(ratio-1.5)<.01&&alt));
 }
 await choice('project:1').press('Enter');
 assert.ok(await find('.foto-title h2').evaluate(el=>el===document.activeElement));
 assert.match(await find('.foto-end').innerText(),/群山之间/);
 await find('[data-foto=inquiry]').press('Enter');
 assert.ok(await find('.foto-contact h3').evaluate(e=>e===document.activeElement));
 await hit('letter:1');
 const letter=find('.foto-draft textarea');
 assert.match(await letter.inputValue(),/群山之间/);
 assert.ok(await letter.evaluate(el=>el.scrollHeight<=el.clientHeight+1));
 await letter.fill('授权第 03 幅');
 await hit('letter:0');assert.match(await letter.inputValue(),/拍摄.*群山之间/);
 assert.ok(await letter.evaluate(el=>el.scrollHeight<=el.clientHeight+1));
 await letter.fill('委托拍摄山舍');
 await hit('project:0');assert.equal(await letter.count(),0);
 await hit('letter:1');assert.match(await letter.inputValue(),/沙墙的负形/);
 await hit('project:1');await hit('letter:0');assert.equal(await letter.inputValue(),'委托拍摄山舍');
 await hit('letter:1');assert.equal(await letter.inputValue(),'授权第 03 幅');
 await letter.fill('');assert.ok(await find('[data-foto=copy]').isDisabled());
 await hit('hide');assert.ok(await choice('letter:1').evaluate(el=>el===document.activeElement));
 await open('reddit');
 assert.equal(await draft.count(),0);
 await hit('reply:0');await draft.fill('保留第一条草稿');await draft.press('Escape');
 assert.equal(await draft.count(),0);
 await hit('reply:1');assert.equal(await draft.inputValue(),'');
 assert.ok(await draft.evaluate(e=>e===document.activeElement));
 assert.match(await draft.getAttribute('aria-label'),/陶小满/);
 await draft.fill('回复第二条');await draft.press('Enter');
 assert.deepEqual((await state()).threads,[[],['回复第二条']]);
 await hit('reply:0');assert.equal(await draft.inputValue(),'保留第一条草稿');
 await open('weibo');await hit('share');
 assert.equal(await find('.topic-main .topic-actions + .topic-share .topic-quote .lab-art').count(),1);
 assert.match(await find('.topic-quote').innerText(),/阿岑/);
 await draft.fill('喜欢这束光');await hit('post');
 await hit('topic:0');assert.equal(await choice('remove').count(),0);
 await hit('topic:4');assert.match(await find('.topic-main .topic-share').innerText(),/喜欢这束光[\s\S]*阿岑[\s\S]*骑车去河边/);
 assert.equal(await find('.topic-main .topic-quote .lab-art').count(),1);
 assert.equal(await stage.locator('.topic-side [data-choice^="topic:"]').count(),6);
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
 await hit('entry:20');assert.match(await find('.track-history p').innerText(),/山野书店/);
 const endBalance=async()=>{
  assert.equal(await find('.track-money').innerText(),'$28,672.25');
  assert.deepEqual(await stage.locator('.track-main aside .case-row b').allTextContents(),['10,874.17','15,419.08','2,379.00']);
  assert.match(await choice('entry:25').innerText(),/设计稿酬[\s\S]*\+620\.00/);
 };
 for(const period of [0,1,2]){await hit('period:'+period);await endBalance()}
 assert.match(await find('.track-foot').innerText(),/\+4,096\.00/);
 await hit('more');assert.equal(await stage.locator('.track-history [data-choice^="entry:"]').count(),26);
 await hit('entry:0');assert.match(await find('.track-history p').innerText(),/光影器材[\s\S]*23,756\.25/);
 await hit('more');assert.equal(await stage.locator('.track-history [data-choice^="entry:"]').count(),3);
 await hit('point:1');await hit('hold');await choice('point:1').press('ArrowRight');
 assert.equal((await state()).p,2);assert.match(await find('.track-history p').innerText(),/没有收支/);
 await hit('period:1');await hit('point:3');await hit('hold');await hit('point:5');
 assert.equal(await find('.track-money').innerText(),'$22,598.42');
 assert.match(await find('.track-foot').innerText(),/06\.27 → 06\.29\s*\+500\.00/);
 assert.deepEqual(await stage.locator('.track-history strong').allTextContents(),['+1,190.00','−690.00']);
 await hit('entry:18');assert.match(await find('.track-history p').innerText(),/经营账户[\s\S]*22,598\.42/);
 await hit('hold');await hit('hold');await hit('point:3');
 assert.match(await find('.track-foot').innerText(),/06\.29 → 06\.27\s*−500\.00/);
 assert.equal(await find('.track-money').innerText(),'$22,098.42');
 await open('midnight');
 await hit('day:4');
 assert.equal(await find('.pulse-log').getAttribute('data-event'),'06.28/MQ/23:49');
 assert.match(await find('.pulse-log').innerText(),/684 ms[\s\S]*23:49 请求超时[\s\S]*23:50 已恢复/);
 await hit('acknowledge');await hit('week');await hit('week');await hit('day:6');
 assert.match(await find('.pulse-alert').innerText(),/待处理/);
 await hit('day:4');assert.match(await find('.pulse-alert').innerText(),/已确认/);
 assert.equal(await find('.pulse-log .lost').getAttribute('title'),'23:49 超时 684 ms');
 await hit('acknowledge');assert.deepEqual((await state()).checked,[]);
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
  assert.deepEqual(await find('.shell-log').evaluate(n=>[...n.querySelectorAll('.shell-proof i:first-child')].map(i=>i.style.backgroundColor)),
   ['rgb(82, 96, 89)','rgb(166, 231, 191)']);
  await open('liquid');
  await choice('reverse').press('ArrowRight');assert.equal((await state()).i,1);
  await p.locator('#detail [data-point="2"]').click();
  assert.ok(await find('.ferry-actions[data-marked]').isVisible());
  await hit('period:1');
  assert.ok(await find('.ferry-actions[data-marked]').isVisible());
  assert.ok(await choice('sail:6').isVisible());
  await hit('period:0');
  assert.ok(await choice('sail:0').isVisible());
  await choice('sail:0').press('ArrowDown');
  assert.ok(await choice('sail:1').evaluate(el=>el===document.activeElement));
  await p.keyboard.press('Enter');await hit('save');await p.keyboard.press('Escape');
  assert.deepEqual((await state()).saved,{i:1,n:1});
  await hit('reverse');await hit('trip');
  assert.match(await find('.ferry-sailing').innerText(),/10:10[\s\S]*B2[\s\S]*10:35/);
  await hit('schedule');await hit('period:1');await hit('sail:6');await hit('save');
  assert.deepEqual((await state()).saved,{i:1,n:6});
  assert.match(await find('.ferry-sailing').innerText(),/13:40[\s\S]*14:05/);
  await hit('remove');assert.equal((await state()).saved,null);
  await open('nouveau');
  await hit('prev');assert.equal((await state()).month,5);
  await hit('next');assert.equal((await state()).month,6);
  await hit('calendar');await hit('month:12');await hit('next');
  assert.equal((await state()).month,1);
  await hit('prev');assert.equal((await state()).month,12);
  await hit('calendar');await p.keyboard.press('Escape');
  assert.equal((await state()).panel,'visit');
  assert.ok(await choice('calendar').evaluate(el=>el===document.activeElement));
  await hit('house:1');await hit('calendar');await hit('month:4');
  assert.match(await stage.innerText(),/蝴蝶兰/);
  await hit('house:0');await hit('toggle');await hit('house:1');await hit('toggle');await hit('route');
  const minutes=async()=>Number((await find('.flora-total').innerText()).match(/(\d+)\s*分/)[1]);
  assert.deepEqual((await state()).plan,[0,1]);assert.equal(await minutes(),9);
  await hit('up:1');assert.deepEqual((await state()).plan,[1,0]);assert.equal(await minutes(),7);
  await hit('down:0');assert.deepEqual((await state()).plan,[0,1]);assert.equal(await minutes(),9);
  await p.keyboard.press('Escape');
  assert.equal((await state()).panel,'visit');
  assert.ok(await choice('route').evaluate(el=>el===document.activeElement));
  await hit('house:2');await hit('toggle');await hit('route');assert.equal(await minutes(),14);
  await hit('remove:1');assert.deepEqual((await state()).plan,[0,2]);assert.equal(await minutes(),10);
  await hit('back');await hit('toggle');assert.deepEqual((await state()).plan,[0]);
  await hit('house:0');await hit('toggle');assert.deepEqual((await state()).plan,[]);
  await open('sunset');
  await choice('time:0').press('ArrowRight');await hit('pin');
  await hit('site:1');await hit('time:3');await hit('pin');
  await hit('return:0');assert.equal(await find('.sun-data h2').innerText(),'17:55');
  await hit('time:2');await hit('pin');assert.deepEqual((await state()).plan,{0:2,1:3});
  await hit('pin');assert.deepEqual((await state()).plan,{1:3});
  await open('m3');await hit('start');
  await p.waitForFunction(()=>instanceState('m3').left<1500);
  await hit('start');await hit('finish');assert.match(await find('output').innerText(),/最近计时.*专注/);
  assert.equal(await find('output').getAttribute('aria-label'),'最近计时');
  await open('aurora');await hit('go');
  await p.waitForFunction(()=>instanceState('aurora').elapsed>200);
  await hit('go');assert.equal((await state()).since,0);assert.match(await choice('go').innerText(),/继续/);
  console.log('Dragging, command history, ferry, garden routes and timers passed');
 }
 assert.deepEqual(errors,[]);await p.close();
}
(async()=>{
 const browser=await launch();
 try{for(const width of [1440,390,320])await check(browser,width)}
 finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
