const expected=require('./expected.cjs');
const {launch,prep,snap}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
 for(const w of [1366,390]){
  const p=await prep(b,w,860);p.setDefaultTimeout(2600);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.click('[data-cat=visual]');const q=x=>p.locator('.d-'+x),step=async (id,n)=>assert.equal(await q(id).getAttribute('data-step'),String(n),id),sel=(id,act)=>q(id).locator('[data-act="'+act+'"]').first(),click=(id,act='next')=>sel(id,act).click(),check=async (id,pat)=>assert.match(await q(id).innerText(),pat,id);
  assert.equal(await p.locator('.demo-card').count(),expected.categories.visual);
  await click('glass');await step('glass',1);
  await click('minimal','detail');await click('minimal','pick-2');await check('minimal',/Mist blue/);
  await click('brutal');await step('brutal',1);
  await click('dark','pick-2');await check('dark',/28,672/);
  await click('clay','temp');await click('clay','pick-2');await check('clay',/72/);
  await click('editorial');await check('editorial',/Riviera/);
  await click('neo');await click('neo','play');await p.waitForTimeout(330);
  assert.ok(await q('neo').locator('.neo-line i').evaluate(e=>parseFloat(e.style.width)>0));
  await click('neo','play');
  await click('swiss');assert.equal(await q('swiss').locator('.swiss-grid').isVisible(),true);
  for (let id of ['mesh','pixel','ink']){await click(id);await step(id,1)}
  await q('skeuo').locator('input').press('End');await check('skeuo',/100/);
  await click('material','task-1');await click('material','add');await check('material',/2 \/ 4/);
  for(let id of ['bauhaus','flat']){await click(id);await step(id,1)}
  await click('terminal','run');
  await click('vapor');await check('vapor',/Midnight/);
  await click('mono');await step('mono',1);
  await click('organic','pick-2');await check('organic',/Sencha/);
  await click('pop');await check('pop',/POP/);
  await click('aurora');await check('aurora',/Inhale/);await click('aurora');
  await click('retro','max');await step('retro',1);await click('retro','min');await step('retro',2);await click('retro','restore');await step('retro',0);
  await click('isometric','more');await check('isometric',/04/);
  await click('hand','task-1');assert.equal(await q('hand').locator('.marked').count(),2);
  await click('holo');await step('holo',1);await click('cyber','scan');await check('cyber',/SCANNING/);
  await click('riso','plus');await check('riso',/2 mm/);
  for (let id of ['blueprint','memphis']){await click(id);await step(id,1)}
  await click('maximal','pick-0');assert.equal(await sel('maximal','pick-0').evaluate(el=>el.style.zIndex),'4');
  await click('luxury','pick-1');await step('luxury',1);
  for(let id of ['nordic','aero','paper']){await click(id);await step(id,1)}
  await click('fluent','pick-2');await click('fluent','list');await check('fluent',/压缩包/);
  await click('y2k');await check('y2k',/Haze/);
  await q('cyber').getByText('MATCH_100%').waitFor();await check('terminal',/Preview complete/);await check('cyber',/MATCH_100%/);
  const overflow=await p.locator('.sc').evaluateAll(els=>els.map(el=>[el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]).filter(x=>x[1]>1||x[2]>1));
  console.log('Visual OK',w,errors,overflow);assert.deepEqual(errors,[])
  await p.close()
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
