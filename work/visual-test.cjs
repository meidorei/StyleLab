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
  await click('brutal','mood');await step('brutal',1);
  assert.equal(await sel('brutal','mood').getAttribute('aria-pressed'),'true');
  await click('dark','pick-2');await check('dark',/28,672/);
  assert.match(await q('dark').locator('.balance-number').innerText(),/16\.7%/);
  const chart=q('dark').locator('.market-chart input'),probe=q('dark').locator('.price-probe');
  await chart.evaluate(e=>e.scrollIntoView({block:'center'}));
  if(w===390)await chart.tap();else await chart.hover();
  await probe.waitFor({state:'visible'});
  assert.match(await probe.locator('small').textContent(),/Day 1[56]/);
  await chart.press('End');assert.equal(await probe.locator('b span').textContent(),'$28,672.25');
  await chart.press('Home');assert.equal(await probe.locator('small').textContent(),'Day 01');
  assert.equal(await probe.locator('b span').textContent(),'$24,576.25');
  await chart.press('ArrowRight');assert.match(await chart.getAttribute('aria-valuetext'),/^Day 02 /);
  await q('dark').locator('.balance-title').click();assert.equal(await probe.count(),0);
  await click('clay','temp');await click('clay','pick-2');await check('clay',/72/);
  await click('editorial');await check('editorial',/Riviera/);
  await click('neo');await click('neo','play');await p.waitForTimeout(330);
  assert.ok(await q('neo').locator('.neo-line i').evaluate(e=>parseFloat(e.style.width)>0));
  await click('neo','play');
  const swiss=q('swiss'),word=swiss.locator('strong'),piece=sel('swiss','shape-0'),edition=sel('swiss','next');
  const shapes=()=>swiss.locator('.swiss-blocks i').evaluateAll(els=>els.map(e=>e.dataset.shape));
  const change=async el=>w===390?el.tap():el.click();
  assert.equal(await swiss.locator('.swiss-grid').count(),0);
  assert.deepEqual(await shapes(),['0','1','1','3']);
  await change(piece);await step('swiss',0);
  assert.deepEqual(await shapes(),['1','1','1','3']);
  await change(word);await step('swiss',1);
  assert.equal(await edition.innerText(),'02 / 03');
  const splitWord=await word.boundingBox();
  assert.ok((await piece.boundingBox()).x>=splitWord.x+splitWord.width);
  await edition.press('Enter');await step('swiss',2);
  const topPiece=await piece.boundingBox();
  assert.ok(topPiece.y+topPiece.height<=(await word.boundingBox()).y);
  assert.deepEqual(await shapes(),['1','1','1','3']);
  await change(edition);await step('swiss',0);
  for(const n of ['2','3','0']){
   await piece.press('Space');assert.equal((await shapes())[0],n);
   assert.ok(await piece.evaluate(e=>e===document.activeElement));
  }
  for (let id of ['mesh','pixel','ink']){await click(id);await step(id,1)}
  await change(sel('pixel','cabin'));await step('pixel',1);
  assert.equal(await q('pixel').evaluate(e=>getComputedStyle(e).getPropertyValue('--window')),'#fff7a6');
  await click('pixel');assert.equal(await sel('pixel','cabin').getAttribute('aria-pressed'),'true');
  for(const title of [/落日归舟/,/寒江初雪/,/山居听泉/]){await click('ink');await check('ink',title)}
  for(const [id,act,prop] of [['mesh','next','--flow-x'],['paper','next','--pan'],['y2k','next','--spin']]){
   const target=sel(id,act),before=await q(id).getAttribute('data-step');
   await target.evaluate(e=>e.scrollIntoView({block:'center'}));
   const {x,y,width,height}=await target.boundingBox();
   await p.mouse.move(x+width*.33,y+height*.4);await p.mouse.down();
   await p.mouse.move(x+width*.58,y+height*.4,{steps:6});await p.mouse.up();
   const value=()=>q(id).evaluate((e,key)=>parseFloat(e.style.getPropertyValue(key)),prop);
   const dragged=await value();assert.ok(dragged>0,id+' drag');
   await target.press('ArrowLeft');assert.ok(await value()<dragged,id+' keyboard');
   assert.equal(await q(id).getAttribute('data-step'),before,id+' drag must not trigger click');
  }
  const dial=q('skeuo').locator('.big-knob'),volume=q('skeuo').locator('input');
  await volume.click();
  assert.ok(Math.abs(Number(await volume.inputValue())-50)<3);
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
  assert.equal(await q('material').locator('[role=status] i').evaluate(el=>el.style.getPropertyValue('--done')),'50%');
  for(let id of ['bauhaus','flat']){await click(id);await step(id,1)}
  await change(sel('bauhaus','turn-2'));
  assert.deepEqual(await q('bauhaus').locator('.bau-grid button').evaluateAll(els=>els.map(e=>+e.dataset.turns)),[1,1,2,1,1,1]);
  assert.match(await q('flat').locator('.fly-cities b').first().innerText(),/Osaka/);
  assert.deepEqual(await q('flat').locator('.flight-bottom b').allInnerTexts(),['16:10','17:40']);
  await click('terminal','run');assert.equal(await q('terminal').locator('.term-log').getAttribute('aria-busy'),'true');
  await click('terminal','run');await check('terminal',/Preview stopped/);
  await click('terminal','run');
  await click('vapor');await check('vapor',/Midnight/);
  await sel('vapor','prev').press('Enter');await step('vapor',0);
  assert.deepEqual(await q('vapor').evaluate(e=>[e.scrollLeft,e.scrollTop]),[0,0]);
  await click('vapor','prev');await check('vapor',/Mirage/);
  const floor=sel('vapor','horizon');
  await q('vapor').locator('.v-type b').hover();
  assert.equal(await q('vapor').locator('input[type=range]').count(),0);
  assert.equal(await q('vapor').evaluate(e=>e.scrollWidth-e.clientWidth),0);
  await floor.click({position:{x:20,y:16}});
  const tune=()=>q('vapor').evaluate(e=>+e.style.getPropertyValue('--tune'));
  assert.ok(await tune()<0);
  await floor.press('End');assert.equal(await tune(),40);
  await floor.press('ArrowLeft');assert.equal(await tune(),39);
  await click('vapor');await step('vapor',0);assert.equal(await tune(),39);
  await click('mono','contrast');
  assert.equal(await q('mono').locator('output').textContent(),'165%');
  await sel('mono','contrast').press('End');
  await click('mono');await step('mono',1);
  assert.equal(await q('mono').locator('output').textContent(),'200%');
  assert.equal(await q('mono').locator('.photo').evaluate(e=>getComputedStyle(e).filter),'grayscale(1) contrast(2)');
  await click('organic','pick-2');await check('organic',/Sencha/);
  assert.equal(await sel('organic','pick-2').getAttribute('aria-pressed'),'true');
  const burst=()=>q('pop').locator('path').getAttribute('d'),originalBurst=await burst();
  await click('pop');await check('pop',/POP/);assert.notEqual(await burst(),originalBurst);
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
  assert.equal(await q('isometric').locator('.slab-add:visible').count(),1);
  await click('isometric','less');await check('isometric',/03/);
  await sel('isometric','more').press('End');await check('isometric',/05/);
  await sel('isometric','more').press('Home');await check('isometric',/01/);
  assert.equal(await q('isometric').locator('.slab-add:visible').count(),1);
  await click('isometric','more');await click('isometric','more');
  const manuscript=q('hand').locator('.wed-art');
  assert.equal(await manuscript.getAttribute('data-version'),'2');
  await click('hand','next');assert.equal(await manuscript.getAttribute('data-version'),'1');
  assert.equal(await manuscript.locator('svg').count(),1);
  await sel('hand','next').press('Enter');assert.equal(await manuscript.getAttribute('data-version'),'2');
  assert.equal(await manuscript.locator('svg').count(),0);
  const foil=sel('holo','next'),stamp=foil.locator('.foil-stamp'),barcode=foil.locator('i');
  await foil.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  const tilt=async()=>{
   // A tap can reverse the press transition before it finishes.
   await p.waitForFunction(el=>!el.getAnimations().length,await foil.elementHandle());
   return foil.evaluate(e=>{
    const center=el=>{const r=el.getBoundingClientRect();return r.y+r.height/2};
    const [name,icon]=e.querySelector('.between').children;
    return center(icon)-center(name);
   });
  };
  assert.ok(await barcode.isVisible());
  if(w===390)await foil.tap();
  else{
   await foil.hover();await p.mouse.down();
   assert.ok(await tilt()>1,'press keeps the ticket tilted');
   const box=await q('holo').boundingBox();
   await p.mouse.move(box.x+.7*box.width,box.y+.5*box.height,{steps:6});
   await p.mouse.up();await step('holo',0);
   assert.ok(await q('holo').evaluate(el=>Math.abs(parseFloat(el.style.getPropertyValue('--hx'))-70)<1));
   await foil.click();
  }
  await step('holo',1);assert.equal(await foil.getAttribute('aria-pressed'),'true');
  assert.ok(await stamp.isVisible());assert.ok(!await barcode.isVisible());
  assert.ok(await tilt()<-1);
  await foil.press('Space');await step('holo',0);
  assert.equal(await foil.getAttribute('aria-pressed'),'false');
  assert.ok(await barcode.isVisible());assert.ok(!await stamp.isVisible());
  assert.ok(await tilt()>1);
  await click('cyber','scan');await check('cyber',/SCANNING/);
  await click('riso','plus');await check('riso',/2 mm/);
  for (let id of ['blueprint','memphis']){await click(id);await step(id,1)}
  await click('blueprint','guides');await check('blueprint',/5\.6/);
  assert.equal(await q('blueprint').locator('.blue-guides').isVisible(),false);
  await click('blueprint');await check('blueprint',/11/);
  assert.equal(await q('blueprint').locator('.blue-stop').getAttribute('r'),'1.7');
  const ring=()=>q('memphis').locator('.mem-ring').evaluate(e=>e.offsetLeft),left=await ring();
  await click('memphis');await click('memphis');assert.ok(await ring()>left);
  await click('maximal','pick-0');assert.equal(await sel('maximal','pick-0').evaluate(el=>el.style.zIndex),'4');
  await click('luxury','pick-1');await step('luxury',1);
  for(let id of ['nordic','aero','paper']){await click(id);await step(id,1)}
  const light=sel('nordic','brightness');
  await light.press('ArrowRight');await step('nordic',0);
  await light.press('PageUp');const brightness=await light.textContent();
  assert.equal(brightness,'11%');
  await click('nordic');assert.equal(await light.textContent(),'0%');
  await click('nordic');assert.equal(await light.textContent(),brightness);
  await change(sel('aero','bubble-0'));await step('aero',1);
  assert.equal(await q('aero').locator('.aero-bubble.drift').count(),1);
  await click('fluent','pick-2');await click('fluent','list');await check('fluent',/压缩包/);
  await click('fluent','folder-1');await check('fluent',/归档.zip/);
  assert.equal(await q('fluent').locator('.flu-recent div').count(),3);
  await click('fluent','up');
  assert.equal(await q('fluent').locator('.flu-folders.simple button').count(),4);
  assert.ok(await sel('fluent','folder-1').evaluate(el=>document.activeElement===el));
  await click('y2k');await check('y2k',/Haze/);
  await q('cyber').getByText('MATCH_100%').waitFor();await check('terminal',/Preview complete/);await check('cyber',/MATCH_100%/);
  assert.ok(await q('cyber').evaluate(e=>e.classList.contains('scan-match')));
  assert.equal(await q('paper').locator('.paper-grove').evaluate(e=>getComputedStyle(e).getPropertyValue('--lit').trim()),'#fff4a6');
  const overflow=await p.locator('.sc').evaluateAll(els=>els.map(el=>[el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]).filter(x=>x[1]>1||x[2]>1));
  console.log('Visual OK',w,errors,overflow);assert.deepEqual(errors,[])
  await p.close()
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
