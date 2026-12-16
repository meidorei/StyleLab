const expected=require('./expected.cjs');
const {launch,prep,snap}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
 for(const w of [1366,390]){
  const p=await prep(b,w,860,{hasTouch:w===390});p.setDefaultTimeout(2600);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.click('[data-cat=visual]');const q=x=>p.locator('.d-'+x),step=async (id,n)=>assert.equal(await q(id).getAttribute('data-step'),String(n),id),sel=(id,act)=>q(id).locator('[data-act="'+act+'"]').first(),click=(id,act='next')=>sel(id,act).click(),check=async (id,pat)=>assert.match(await q(id).innerText(),pat,id);
  assert.equal(await p.locator('.demo-card').count(),expected.categories.visual);
  await click('glass');await step('glass',1);
  await click('minimal','detail');await click('minimal','pick-2');await check('minimal',/Mist blue/);
  assert.match(await q('minimal').locator('.sonic-menu span').textContent(),/03\s*\/\s*03/);
  assert.equal(await q('minimal').locator('.sonic-index i:nth-child(3)').getAttribute('class'),'picked');
  await click('brutal');await step('brutal',1);
  await click('dark','pick-2');await check('dark',/28,672/);
  const chart=q('dark').locator('.market-chart input'),probe=q('dark').locator('.price-probe');
  await chart.evaluate(e=>e.scrollIntoView({block:'center'}));
  if(w===390)await chart.tap();else await chart.hover();
  await probe.waitFor({state:'visible'});
  assert.match(await probe.locator('small').textContent(),/Day 1[56]/);
  await chart.press('End');assert.equal(await probe.locator('b span').textContent(),'$28,672.25');
  await chart.press('Home');assert.equal(await probe.locator('small').textContent(),'Day 01');
  await chart.press('ArrowRight');assert.match(await chart.getAttribute('aria-valuetext'),/^Day 02 /);
  await q('dark').locator('.balance-title').click();assert.equal(await probe.count(),0);
  await click('clay','temp');await click('clay','pick-2');await check('clay',/72/);
  await click('editorial');await check('editorial',/Riviera/);
  await click('neo');await click('neo','play');await p.waitForTimeout(330);
  assert.ok(await q('neo').locator('.neo-line i').evaluate(e=>parseFloat(e.style.width)>0));
  await click('neo','play');
  await click('swiss');assert.equal(await q('swiss').locator('.swiss-grid').isVisible(),true);
  for (let id of ['mesh','pixel','ink']){await click(id);await step(id,1)}
  const dial=q('skeuo').locator('.big-knob'),volume=q('skeuo').locator('input');
  await volume.press('End');await check('skeuo',/100/);
  assert.equal(await q('skeuo').locator('.v-leds i.on').count(),16);
  await dial.evaluate(el=>el.scrollIntoView({block:'center'}));
  const bounds=await dial.boundingBox(),x=bounds.x+bounds.width/2,y=bounds.y+bounds.height/2;
  await p.mouse.move(x,y-bounds.height*.36);await p.mouse.down();
  await p.mouse.move(x+bounds.width*.36,y,{steps:12});await p.mouse.up();
  const level=Number(await volume.inputValue());
  assert.ok(Math.abs(level-82)<=1,'Quarter turn of the dial');
  assert.equal(await q('skeuo').locator('.v-leds i.on').count(),13);
  assert.equal(await volume.getAttribute('aria-valuetext'),level+'%');
  assert.equal(await volume.evaluate(el=>el.style.getPropertyValue('--level')),level+'%');
  assert.equal(await p.locator('#detail[open]').count(),0);
  await volume.press('Home');
  assert.equal(await q('skeuo').locator('.v-leds i.on').count(),0);
  assert.equal(await volume.getAttribute('aria-valuetext'),'0%');
  await click('material','task-1');await click('material','add');await check('material',/2 \/ 4/);
  for(let id of ['bauhaus','flat']){await click(id);await step(id,1)}
  assert.match(await q('flat').locator('.fly-cities b').first().innerText(),/Osaka/);
  assert.deepEqual(await q('flat').locator('.flight-bottom b').allInnerTexts(),['16:10','17:40']);
  await click('terminal','run');assert.equal(await q('terminal').locator('.term-log').getAttribute('aria-busy'),'true');
  await click('terminal','run');await check('terminal',/Preview stopped/);
  await click('terminal','run');
  await click('vapor');await check('vapor',/Midnight/);
  await sel('vapor','prev').press('Enter');await step('vapor',0);
  assert.deepEqual(await q('vapor').evaluate(e=>[e.scrollLeft,e.scrollTop]),[0,0]);
  await click('mono');await step('mono',1);
  await click('organic','pick-2');await check('organic',/Sencha/);
  assert.equal(await sel('organic','pick-2').getAttribute('aria-pressed'),'true');
  await click('pop');await check('pop',/POP/);
  await click('aurora');await check('aurora',/Inhale/);await click('aurora');
  await click('retro','max');await step('retro',1);await click('retro','min');await step('retro',2);await click('retro','restore');await step('retro',1);
  await click('retro','max');await step('retro',0);
  const note=q('retro').locator('textarea');
  await note.fill('06:20　去山顶看日出');
  await click('retro','close');await step('retro',2);
  assert.equal(await sel('retro','restore').count(),0);
  await click('retro','computer');await check('retro',/Trip.txt/);
  await q('retro').locator('.osfiles [data-act=open]').click();
  assert.equal(await note.inputValue(),'06:20　去山顶看日出');
  await click('isometric','more');await check('isometric',/04/);
  await click('hand','task-1');assert.equal(await q('hand').locator('.marked').count(),2);
  await click('holo');await step('holo',1);await click('cyber','scan');await check('cyber',/SCANNING/);
  await click('riso','plus');await check('riso',/2 mm/);
  for (let id of ['blueprint','memphis']){await click(id);await step(id,1)}
  await click('maximal','pick-0');assert.equal(await sel('maximal','pick-0').evaluate(el=>el.style.zIndex),'4');
  await click('luxury','pick-1');await step('luxury',1);
  for(let id of ['nordic','aero','paper']){await click(id);await step(id,1)}
  await click('fluent','pick-2');await click('fluent','list');await check('fluent',/压缩包/);
  await click('fluent','folder-1');await check('fluent',/归档.zip/);
  assert.equal(await q('fluent').locator('.flu-recent div').count(),3);
  await click('fluent','up');
  assert.equal(await q('fluent').locator('.flu-folders.simple button').count(),4);
  assert.ok(await sel('fluent','folder-1').evaluate(el=>document.activeElement===el));
  await click('y2k');await check('y2k',/Haze/);
  await q('cyber').getByText('MATCH_100%').waitFor();await check('terminal',/Preview complete/);await check('cyber',/MATCH_100%/);
  const overflow=await p.locator('.sc').evaluateAll(els=>els.map(el=>[el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]).filter(x=>x[1]>1||x[2]>1));
  console.log('Visual OK',w,errors,overflow);assert.deepEqual(errors,[])
  await p.close()
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
