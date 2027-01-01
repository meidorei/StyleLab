// Check feedback in real controls, including the transition between a cover and its guide.
const assert=require('node:assert/strict');
const {launch,prep,readArtwork,url,path}=require('./common.cjs');
const start=process.argv.includes('--root')?require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href:url;
const cover=(p,id)=>p.locator('#gallery [data-scene="'+id+'"]');
const open=async(p,id)=>{
 await p.locator('#card-title-'+id).click();
 await p.waitForSelector('#detail[open] .study-stage');
};
const close=p=>p.locator('#detail [data-do=close]').click();
const choice=(p,key)=>p.locator('#detail [data-choice="'+key+'"]').first();
const activate=async(el,touch)=>touch?el.tap():el.click();
const center=el=>el.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));

async function postcards(p,touch){
 const card=cover(p,'romance'),paper=p.locator('#detail .letter-paper');
 await open(p,'romance');
 const header=p.locator('#detail [data-case=romance] header');
 for(const key of ['prev','next']){
  const box=await choice(p,key).boundingBox();
  assert.ok(box.width>=40&&box.height>=40,'postcard '+key+' target');
 }
 const bounds=await header.boundingBox(),count=await header.locator('small').boundingBox();
 assert.ok(Math.abs(count.x+count.width/2-bounds.x-bounds.width/2)<2,'postcard counter centered');
 const height=()=>paper.evaluate(n=>n.offsetHeight);
 const h=await height();
 await activate(choice(p,'next'),touch);
 await choice(p,'flip').press('Enter');
 const input=paper.locator('textarea'),message='我们在海边的长椅见。'.repeat(8);
 assert.ok(await input.evaluate(n=>document.activeElement===n));
 assert.equal(await height(),h,'card height after flip');
 await input.fill(message);
 assert.equal(await input.inputValue(),message);
 await activate(choice(p,'seal'),touch);
 for(let i=0;i<6;i++){
  assert.ok(await paper.locator('h2').evaluate(n=>n.offsetHeight<=parseFloat(getComputedStyle(n).lineHeight)+parseFloat(getComputedStyle(n).paddingBlockStart)+parseFloat(getComputedStyle(n).paddingBlockEnd)+1&&n.scrollWidth<=n.clientWidth+1),'single-line destination');
  assert.equal(await height(),h,'stable paper height');
  await activate(choice(p,'next'),touch);
 }
 assert.match(await paper.innerText(),/已盖戳/);
 await activate(paper.locator('.letter-stamp'),touch);
 assert.equal(await input.inputValue(),message);
 await input.fill('雨停了。');
 assert.doesNotMatch(await paper.innerText(),/已盖戳/);
 await close(p);
 assert.equal(await card.locator('textarea').inputValue(),'雨停了。');
 await activate(card.locator('.mc-expand'),touch);
}
async function samples(p,touch){
 const card=cover(p,'grey'),sample=p.locator('#detail .gx-samples');
 await activate(card.locator('.mc-go'),touch);
 await open(p,'grey');
 await activate(choice(p,'pin'),touch);
 await choice(p,'part:1').press('ArrowRight');
 assert.equal(await choice(p,'part:2').getAttribute('aria-pressed'),'true');
 await activate(choice(p,'pin'),touch);
 await activate(choice(p,'part:4').locator('b'),touch);
 assert.equal(await sample.locator('.gx-detail').count(),3);
 for(const i of [1,2])assert.match(await choice(p,'part:'+i).getAttribute('aria-label'),/已固定/);
 await activate(choice(p,'pin'),touch);
 assert.match(await sample.innerText(),/替换此件/);
 await p.keyboard.press('Escape');
 assert.equal(await sample.locator('[data-choice^="replace:"]').count(),0);
 await activate(choice(p,'pin'),touch);
 await activate(choice(p,'replace:1'),touch);
 assert.equal(await sample.locator('.gx-detail').count(),2);
 assert.match(await choice(p,'part:4').getAttribute('aria-label'),/已固定/);
 await close(p);
 assert.equal(await card.locator('.gx-unit').textContent(),'05');
 await open(p,'grey');
 assert.equal(await choice(p,'part:4').getAttribute('aria-pressed'),'true');
 assert.equal(await sample.locator('.gx-detail').count(),2);
 await close(p);
}
async function swatches(p,touch){
 for(const id of ['luxury','organic']){
  const c=cover(p,id),item=i=>c.locator('[data-act=pick-'+i+']');
  await center(c);
  const row=async()=>c.locator('.swabs button').evaluateAll(els=>els.map(el=>[el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight]));
  const initial=await row();
  for(const [, ,w,h] of initial)assert.ok(w>=32&&h>=32,id+' swatch target '+w+'×'+h);
  await activate(c.locator(id==='luxury'?'.bottle':'.tea-art'),touch);
  for(const i of [2,0,1]){
   const box=await item(i).boundingBox();
   if(touch)await p.touchscreen.tap(box.x+4,box.y+box.height/2);
   else await item(i).click({position:{x:box.width-4,y:box.height/2}});
   assert.equal(await item(i).getAttribute('aria-pressed'),'true');
   assert.deepEqual(await row(),initial,id+' stable row');
  }
  await open(p,id);
  if(id==='organic'){
   await activate(choice(p,'cup:1'),touch);
   assert.match(await p.locator('#detail .leaf-recipe dl').innerText(),/10\s*g[\s\S]*200\s*ml/);
   await activate(choice(p,'brew'),touch);await activate(choice(p,'early'),touch);
   await activate(choice(p,'tea:2'),touch);
   assert.match(await p.locator('#detail .leaf-recipe dl').innerText(),/6\s*g/);
  }else{
   const bottle=p.locator('#detail .scent-flacon'),strip=p.locator('#detail .scent-paper');
   const top=await bottle.evaluate(n=>n.offsetTop),shapes=[];
   for(const i of [1,0,2]){
    await activate(choice(p,'pick:'+i),touch);
    shapes.push(await bottle.evaluate(n=>getComputedStyle(n).borderRadius));
    await activate(choice(p,'strip'),touch);
    assert.equal(await bottle.evaluate(n=>n.offsetTop),top);
   }
   assert.equal(new Set(shapes).size,3);
   const rows=strip.locator('[data-choice^="remove:"]');
   assert.equal(await rows.count(),3);
   assert.ok(await rows.evaluateAll(els=>new Set(els.map(e=>e.getBoundingClientRect().right)).size===1),'aligned paper edges');
   await activate(choice(p,'recall:1'),touch);
   assert.equal(await p.locator('#detail .scent-light h2').textContent(),'Brume');
   assert.equal(await rows.count(),3);
   await activate(choice(p,'remove:0'),touch);
   assert.equal(await rows.count(),2);
   await activate(choice(p,'recall:2'),touch);
   assert.equal(await p.locator('#detail .scent-light h2').textContent(),'Rosée');
   assert.match(await strip.innerText(),/Brume[\s\S]*Rosée/);
  }
  await close(p);
  assert.equal(await item(2).getAttribute('aria-pressed'),'true',id+' guide selection');
 }
}
async function desktop(p,touch){
 const c=cover(p,'retro'),note=c.locator('textarea'),pane=p.locator('#detail .desk-note'),text=pane.locator('textarea');
 const tap=k=>activate(choice(p,k),touch);
 const draft='海边\n会合地点，北门。';
 await note.fill(draft);
 await open(p,'retro');
 assert.equal(await text.inputValue(),draft);
 assert.equal(await note.getAttribute('maxlength'),await text.getAttribute('maxlength'));
 await text.focus();
 await text.evaluate(n=>n.setSelectionRange(2,2));
 await p.waitForFunction(()=>document.querySelector('#detail .desk-position')?.textContent==='第 1 行 · 第 3 列');
 await tap('stamp');
 const dated=await text.inputValue();
 assert.match(dated,/^海边\d{4}\/\d{1,2}\/\d{1,2}\n会合地点，北门。$/);
 assert.ok(await text.evaluate(n=>n===document.activeElement&&n.selectionStart===n.value.indexOf('\n')));
 const width=async()=>(await pane.boundingBox()).width,base=await width();
 await tap('maximize');assert.ok(await width()>base+8);
 await tap('minimize');assert.equal(await pane.isVisible(),false);
 await tap('resume');assert.ok(await width()>base+8);
 assert.equal(await text.inputValue(),dated);
 assert.ok(await text.evaluate(n=>n.selectionStart===n.value.indexOf('\n')));
 await tap('maximize');
 await text.press('Control+s');
 assert.match(await pane.innerText(),/已保存/);
 await text.fill('行李寄存');
 await tap('undo');assert.equal(await text.inputValue(),dated);
 await tap('undo');assert.equal(await text.inputValue(),'行李寄存');
 await tap('cycle');assert.match(await text.inputValue(),/PACKING LIST/);
 await tap('stamp');assert.match(await text.inputValue(),/Notebook\n\d{4}\/\d{1,2}\/\d{1,2}$/);
 await text.fill('三脚架');
 await tap('dismiss');assert.equal(await pane.isVisible(),false);
 await tap('file:1');assert.equal(await text.inputValue(),'三脚架');
 await tap('cycle');assert.equal(await text.inputValue(),'行李寄存');
 const full='春'.repeat(240);
 await text.fill(full);await tap('stamp');
 assert.equal(await text.inputValue(),full);
 assert.match(await pane.innerText(),/空间不足/);
 await close(p);
 assert.equal(await note.inputValue(),full);
 await activate(c.locator('[data-act=max]'),touch);
 await open(p,'retro');assert.equal(await text.inputValue(),full);
 assert.ok(await width()>base+8);
 await close(p);
}
async function daylight(p,touch){
 const card=cover(p,'clay'),temp=card.locator('[data-act=temp]'),day=card.locator('[data-act=pick-1]');
 for(const target of [temp,day]){
  const rect=await target.boundingBox();
  assert.ok(Math.min(rect.width,rect.height)>=26,'weather control size');
 }
 const days=card.locator('.seg');
 for(let i=0;i<4;i++){
  await activate(card.locator('[data-act=pick-'+i+']'),touch);
  const positions=await card.evaluate(el=>{
   const rect=q=>el.querySelector(q).getBoundingClientRect();
   return [rect('.weather-sky').bottom,rect('.seg').top,rect('.weather-card').bottom-rect('.seg').bottom];
  });
  assert.ok(positions[0]<=positions[1]&&positions[2]>6,'sky and date keys separate');
 }
 await day.press('Enter');await activate(temp,touch);
 assert.match(await card.innerText(),/79/);
 assert.equal(await days.locator('[aria-pressed=true]').textContent(),'周二');
 await open(p,'clay');
 assert.equal(await choice(p,'unit:1').getAttribute('aria-pressed'),'true');
 assert.match(await choice(p,'day:1').innerText(),/79/);
 await activate(choice(p,'plan'),touch);await choice(p,'day:2').press('Enter');
 await activate(choice(p,'saved:1'),touch);
 assert.equal(await choice(p,'day:1').getAttribute('aria-pressed'),'true');
 await close(p);
}
async function readings(p,touch){
 const c=cover(p,'dark'),pick=c.locator('[data-act=pick-2]'),chart=c.locator('.market-chart input'),probe=c.locator('.price-probe');
 assert.ok((await pick.boundingBox()).height>=25,'balance control size');
 await activate(pick,touch);
 await center(chart);
 await chart.press('Home');await chart.press('ArrowRight');
 const selected=await chart.inputValue(),money=await probe.locator('b span').innerText();
 assert.equal(selected,'1');
 if(!touch){
  await chart.hover();
  assert.notEqual(await probe.locator('b span').innerText(),money);
  assert.equal(await chart.inputValue(),selected,'hover is only a preview');
  await c.locator('.balance-title').hover();
  assert.equal(await probe.locator('b span').innerText(),money);
 }
 await open(p,'dark');
 assert.equal(await choice(p,'period:2').getAttribute('aria-pressed'),'true');
 assert.equal(await choice(p,'point:1').getAttribute('aria-pressed'),'true');
 assert.equal(await p.locator('#detail .track-money').innerText(),money);
 await close(p);
}
async function stations(p,touch){
 const radio=cover(p,'vapor'),back=radio.locator('[data-act=prev]'),floor=radio.locator('[data-act=horizon]');
 await center(back);
 assert.ok((await back.boundingBox()).height>=25,'radio target');
 assert.match(await back.innerText(),/98\.0/);
 await activate(back,touch);assert.match(await back.innerText(),/106\.0/);
 await floor.press('Home');
 await open(p,'vapor');
 assert.match(await p.locator('#detail .audio-sky small').innerText(),/106\.0/);
 await close(p);
 const shell=cover(p,'terminal'),run=shell.locator('[data-act=run]'),log=shell.locator('.term-log');
 assert.ok((await run.boundingBox()).height>=25,'console target');
 await activate(run,touch);
 const mid=await run.boundingBox();await run.press('Enter');
 assert.match(await log.innerText(),/Preview stopped/);
 await run.press('Space');await log.getByText('✓ Preview complete').waitFor();
 assert.ok(Math.abs((await run.boundingBox()).x-mid.x)<1);
 assert.equal(await log.getAttribute('aria-busy'),null);
}
async function charts(p,touch){
 const c=cover(p,'dashboard'),act=k=>c.locator('[data-act="'+k+'"]'),bar=n=>act('bar-'+n);
 const info=c.locator('output');
 await center(c);
 assert.ok((await act('pick-0').boundingBox()).height>=24,'dashboard period');
 await activate(bar(1),touch);
 await bar(1).press('ArrowRight');
 assert.match(await info.innerText(),/周三.*1,400/);
 assert.ok(await bar(2).evaluate(n=>n===document.activeElement));
 await bar(2).press('Home');assert.match(await info.innerText(),/周一.*1,050/);
 const a=await bar(5).boundingBox(),b=await bar(1).boundingBox();
 await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();
 await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:10});
 assert.match(await info.innerText(),/周二.*1,750/);
 await p.mouse.up();
 assert.equal(await bar(1).getAttribute('aria-pressed'),'true');
 await activate(act('metric-2'),touch);assert.match(await info.innerText(),/周二.*7.4%/);
 await activate(act('pick-1'),touch);assert.match(await info.innerText(),/第 4 周.*8.0%/);
 await bar(3).press('End');assert.equal(await bar(3).getAttribute('aria-pressed'),'true');
 await activate(act('pick-0'),touch);
 assert.ok(await c.evaluate(e=>e.querySelector('.dash-bars .picked span').getBoundingClientRect().bottom<e.getBoundingClientRect().bottom-2));
}
async function articles(p,touch){
 const c=cover(p,'reading'),issue=c.locator('[data-act=issue]'),size=c.locator('[data-act=next]');
 await center(c);
 const paragraph=c.locator('p').first(),font=()=>paragraph.evaluate(n=>parseFloat(getComputedStyle(n).fontSize));
 const defaultSize=await font(),art=await c.locator('.read-art').innerHTML();
 assert.ok((await issue.boundingBox()).height>=25&&(await size.boundingBox()).height>=25,'reading header');
 await activate(size,touch);
 assert.ok(await font()>defaultSize);
 const large=await font();
 await activate(issue,touch);assert.equal(await font(),large);
 assert.notEqual(await c.locator('.read-art').innerHTML(),art);
 assert.match(await c.locator('h3').innerText(),/等雨/);
 assert.equal(await c.locator('.sc').evaluate(n=>n.scrollTop),0);
 await size.press('Enter');assert.equal(await font(),defaultSize);
 assert.ok(await c.locator('.sc').evaluate(n=>n.scrollWidth<=n.clientWidth&&n.scrollHeight<=n.clientHeight+1),'paper edges');
}
async function hints(p,touch){
 const c=cover(p,'tour'),act=k=>c.locator('[data-act="'+k+'"]'),press=k=>activate(act(k),touch);
 await center(c);assert.ok((await act('end').boundingBox()).width>=32,'tour skip');
 for(const n of [0,1,2]){
  const dx=await c.evaluate(el=>{
   const target=el.querySelector('.current').getBoundingClientRect(),note=el.querySelector('.tour-note'),tip=getComputedStyle(note,':before');
   return note.getBoundingClientRect().x+parseFloat(tip.left)+parseFloat(tip.width)/2-target.x-target.width/2;
  });
  assert.ok(Math.abs(dx)<1,'tour pointer '+n);
  if(n<2)await press('next');
 }
 await act('prev').press('Enter');assert.match(await c.innerText(),/快速查找/);
 await press('end');assert.match(await c.innerText(),/已跳过/);
 await act('reset').press('Enter');
 assert.ok(await act('next').evaluate(n=>n===document.activeElement));
 await press('pick-2');await press('next');assert.match(await c.innerText(),/已了解 3 个工具/);
}
async function swatchHistory(p,touch){
 const c=cover(p,'color'),hex=c.locator('.color-block b'),before=c.locator('[data-act=previous]'),other=c.locator('[data-act=other]');
 await center(c);
 assert.ok((await other.boundingBox()).height>=25);
 assert.equal(await before.isVisible(),false);
 const original=await hex.textContent();await activate(other,touch);
 const changed=await hex.textContent();assert.notEqual(changed,original);
 await activate(before,touch);assert.equal(await hex.textContent(),original);
 await before.press('Space');assert.equal(await hex.textContent(),changed);
 const sat=c.locator('.pd-range').nth(1),light=c.locator('input').last();
 const rect=await sat.boundingBox();assert.ok(rect.height>=24);
 await p.mouse.move(rect.x+rect.width*.45,rect.y+rect.height/2);
 await p.mouse.down();await p.mouse.move(rect.x+rect.width*.92,rect.y+rect.height/2,{steps:10});await p.mouse.up();
 await activate(before,touch);assert.equal(await hex.textContent(),changed,'one drag, one prior color');
 await light.press('Home');assert.equal(await hex.textContent(),'#000000');
 const ramp=()=>sat.evaluate(el=>getComputedStyle(el,':before').backgroundImage);
 assert.equal((await ramp()).match(/rgb\(0, 0, 0\)/g)?.length,2);
 await light.press('End');assert.equal(await hex.textContent(),'#FFFFFF');
 assert.equal((await ramp()).match(/rgb\(255, 255, 255\)/g)?.length,2);
}
async function pixels(p,touch){
 const c=cover(p,'sprite-loop'),op=k=>c.locator('[data-act="'+k+'"]'),canvas=op('paint');
 await center(c);
 for(let i=0;i<5;i++){
  const r=await op('ink-'+i).boundingBox();
  assert.ok(Math.min(r.height,r.width)>=24,'brush size');
 }
 const trail=c.locator('.tx-pixel-art rect[y="0"]'),undo=op('undo');
 const count=await trail.count();
 await activate(op('ink-3'),touch);
 const r=await canvas.boundingBox(),x=r.x+r.width/24,y=r.y+r.height/24;
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+r.width*.75,y,{steps:2});await p.mouse.up();
 assert.ok(await trail.count()>=count+8);
 await activate(op('frame-1'),touch);assert.equal(await undo.isDisabled(),true);
 await activate(op('frame-0'),touch);
 await undo.press('Enter');assert.equal(await trail.count(),count,'undo whole stroke');
 await canvas.press('Space');assert.equal(await undo.isEnabled(),true);
 await op('ink-0').press('Enter');await canvas.press('Space');await activate(undo,touch);
 assert.equal(await trail.last().getAttribute('fill'),'#84eab4');
}
async function levels(p){
 const c=cover(p,'liquid-meter'),slider=c.locator('.kx-level'),surface=c.locator('.kx-visual');
 await center(c);
 const box=await surface.boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5;
 await p.mouse.move(x,y-28);await p.mouse.down();await p.mouse.move(x,y,{steps:5});await p.mouse.up();
 assert.equal(await slider.inputValue(),'50');
 assert.deepEqual(await surface.locator('svg text').allTextContents(),['50%','50%']);
 await slider.press('Home');assert.equal(await slider.inputValue(),'0');
 await slider.press('End');assert.equal(await slider.inputValue(),'100');
 await slider.press('ArrowDown');assert.equal(await slider.getAttribute('aria-valuetext'),'99%');
}
async function museum(p,touch){
 const c=cover(p,'isometric'),tap=k=>activate(choice(p,k),touch),model=p.locator('#detail .iso-model');
 await activate(c.locator('[data-act=more]'),touch);
 await open(p,'isometric');
 const fits=async n=>{
  const r=await model.locator('[data-choice^="floor:"]').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().toJSON()).sort((a,b)=>a.y-b.y));
  assert.equal(r.length,n);
  for(let j=0;j<n;j++){
   assert.ok(Math.min(r[j].width,r[j].height)>=30,'floor number hit area');
   if(j)assert.ok(r[j].top>r[j-1].bottom+1,'floor controls must stay separated');
  }
 };
 await fits(4);await tap('add');await fits(5);
 assert.ok(await choice(p,'add').isDisabled());
 await tap('room:3');
 await tap('expand');await fits(5);
 await tap('expand');
 await center(model);
 const panel=await model.boundingBox();
 for(let i=0;i<5;i++){
  const target=model.locator('svg .iso-slab').nth(i);
  const slab=await target.boundingBox();
  const position={x:slab.x+slab.width/2-panel.x,y:slab.y+slab.height*.93-panel.y};
  if(touch)await model.tap({position});else await model.click({position});
  assert.equal(await choice(p,'floor:'+i).getAttribute('aria-pressed'),'true','direct floor '+i);
 }
 await choice(p,'floor:4').press('ArrowDown');
 assert.equal(await choice(p,'floor:3').getAttribute('aria-pressed'),'true');
 await tap('guide');
 assert.match(await choice(p,'stop:0').innerText(),/10:00/);
 assert.match(await choice(p,'stop:1').innerText(),/10:25/);
 assert.match(await choice(p,'stop:4').innerText(),/11:50/);
 assert.equal(await choice(p,'add').isVisible(),false);
 await tap('stop:4');await tap('guide');
 assert.equal(await choice(p,'room:3').getAttribute('aria-pressed'),'true');
 await tap('remove');await tap('add');
 assert.equal(await choice(p,'room:3').getAttribute('aria-pressed'),'true');
 await close(p);assert.match(await c.locator('.iso-tools b').innerText(),/05/);
}
async function studioVisit(p,touch){
 const c=cover(p,'bauhaus'),tap=k=>activate(choice(p,k),touch),visit=p.locator('#detail .geo-work');
 await activate(c.locator('[data-act=turn-1]'),touch);
 await open(p,'bauhaus');
 const r=await choice(p,'turn:1').boundingBox();
 assert.ok(Math.min(r.width,r.height)>=28,'rotating tile size');
 assert.match(await choice(p,'turn:1').getAttribute('aria-label'),/90 度/);
 await tap('visit');await tap('turn:4');await tap('day:2');await tap('more');await tap('reserve');
 assert.match(await visit.innerText(),/06.24.*14:00.*2 人/s);
 await tap('reserve');await tap('slot:0');await tap('cancel');
 assert.match(await visit.innerText(),/06.24.*14:00.*2 人/s);
 await tap('reserve');await tap('slot:0');await tap('reserve');
 assert.match(await visit.innerText(),/06.24.*10:00.*2 人/s);
 await close(p);
 assert.equal(await c.locator('[data-act=turn-4]').getAttribute('data-turns'),'1');
}
async function quotes(p,touch){
 const c=cover(p,'finance-terminal'),act=k=>activate(c.locator('[data-act="'+k+'"]'),touch),main=c.locator('.mc-data');
 const trend=c.locator('.mc-quotes button').nth(1).locator('path'),points=async()=>((await trend.getAttribute('d')).match(/L/g)||[]).length+1;
 await center(c);assert.equal(await points(),7);
 await act('day-5');assert.match(await main.innerText(),/06.29.*MTR/);
 await act('units');await act('preview');
 assert.match(await main.innerText(),/近 7 天.*MTR/);
 await act('preview');assert.equal(await points(),14);
 await act('day-12');assert.match(await main.innerText(),/06.29.*MTR/);
 const same=await trend.getAttribute('d');
 await open(p,'finance-terminal');
 const hero=p.locator('#detail .ticker-main'),tap=k=>activate(choice(p,k),touch);
 assert.match(await hero.innerText(),/MTR.*06.29/s);
 assert.equal(await hero.locator('path').getAttribute('d'),same);
 assert.match(await choice(p,'symbol:1').innerText(),/-0.72/);
 await tap('unit');assert.match(await choice(p,'symbol:1').innerText(),/-0.83%/);
 await tap('period');assert.equal((await hero.locator('path').getAttribute('d')).split('L').length,7);
 const tableTop=()=>p.locator('#detail .ticker-table').evaluate(node=>node.offsetTop);
 const top=await tableTop();
 await tap('only');assert.equal(await tableTop(),top);
 await tap('star:1');
 assert.match(await hero.innerText(),/暂无自选/);
 assert.equal(await tableTop(),top);
 await tap('all');await tap('symbol:2');await tap('star:2');
 await close(p);assert.match(await main.innerText(),/OAK/);
}
async function chatStream(p,touch){
 const c=cover(p,'discord'),op=k=>c.locator('[data-act="'+k+'"]');
 await center(c);
 for(const key of ['preview','heart']){
  const r=await op(key).boundingBox();
  assert.ok(r.height>=25,'chat target '+key);
 }
 await activate(op('heart'),touch);
 assert.equal(await op('heart').getAttribute('aria-pressed'),'true');
 await activate(op('pick-1').first(),touch);await activate(op('pick-0').first(),touch);
 assert.equal(await op('heart').getAttribute('aria-pressed'),'true');
 await activate(op('preview'),touch);
 assert.equal(await op('variant').getAttribute('data-kind'),'peer-1');
 await activate(op('variant'),touch);
 assert.equal(await op('variant').getAttribute('aria-pressed'),'true');
 await activate(op('preview'),touch);
 assert.equal(await op('heart').getAttribute('aria-pressed'),'true');
 assert.equal(await op('pick-0').first().getAttribute('aria-pressed'),'true');
}
// Check actual hit areas, including transparent extensions, at compact gallery size.
async function checkReach(p,ids){
 const misses=await p.evaluate(async ids=>{
  const missed=[];
  for(const id of ids){
   const sample=document.querySelector('#gallery [data-scene="'+id+'"]');
   sample.scrollIntoView({block:'center',behavior:'instant'});
   // Let the browser paint cards deferred by content-visibility after a long jump.
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const targets=sample.querySelectorAll('button:enabled,input:enabled');
   for(const el of targets){
    if(!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
    const {x,y,width,height}=el.getBoundingClientRect();
    if(!width||!height)continue;
    const hit=(dx,dy)=>{
     const target=document.elementFromPoint(x+width/2+dx,y+height/2+dy);
     return el.contains(target)||target?.closest('label')?.control===el;
    };
    const span=(dx,dy)=>{
     let n=0;
     while(n<23&&hit((n+1)*dx,(n+1)*dy))n++;
     return n;
    };
    if(!hit(0,0)||span(1,0)+span(-1,0)+1<24||span(0,1)+span(0,-1)+1<24){
     missed.push([id,el.dataset.act||el.getAttribute('aria-label')]);
    }
   }
  }
  return missed;
 },ids);
 assert.deepEqual(misses,[],'Small or obstructed gallery controls');
}
async function compactCovers(p,touch){
 if(!touch)return;
 await checkReach(p,[
  'minimal','spotify','bento-ui','apple','red','cyber','blueprint','nordic','fluent','webcore',
  'skeuo-dark','academic','soft-glow','notion','artdeco','risograph','reddit','jelly','arc','midnight',
  'china','bloom-glass','muji','spectrum','uber','filmnoir','contrast','claude','linear-eng','vscode'
 ]);
 const ride=cover(p,'uber').locator('.mc-travel');
 await center(ride);
 const destination=ride.locator('[data-act=next]'),mode=ride.locator('[data-act=preview]');
 const place=await destination.innerText(),travel=await mode.boundingBox();
 const edge=await destination.boundingBox();
 assert.ok(Math.abs(edge.x+edge.width-travel.x)<1,'destination reaches the travel mode');
 await p.touchscreen.tap(travel.x-4,travel.y+travel.height/2);
 assert.notEqual(await destination.innerText(),place);
 const next=await destination.innerText();
 await p.touchscreen.tap(travel.x+5,travel.y+travel.height/2);
 assert.equal(await destination.innerText(),next);
 const guides=cover(p,'blueprint').locator('[data-act=guides]');
 await center(guides);
 const box=await guides.boundingBox();
 await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2-12);
 assert.equal(await guides.getAttribute('aria-pressed'),'false');
 await guides.tap();
 assert.equal(await guides.getAttribute('aria-pressed'),'true');
 const arc=cover(p,'arc');
 await center(arc);
 for(const key of ['pick-2','pick-0','pick-1']){
  const tab=arc.locator('[data-act="'+key+'"]');
  const {x,y,width,height}=await tab.boundingBox();
  await p.touchscreen.tap(x+width/2,y+height/2+11);
  assert.equal(await tab.getAttribute('aria-pressed'),'true');
 }
}
async function compactTools(p,touch){
 if(touch)await checkReach(p,[
  'masonry','dashboard','cards','holygrail','newspaper','command','drag',
  'searchbox','toggle','loadmore','bulk','spring-lab','chips'
 ]);
 for(const [id,counts]of [['masonry',[3,2]],['cards',[2,4]]]){
  const card=cover(p,id),button=n=>card.locator('.column-choice button').nth(n);
  const columns=()=>card.evaluate(el=>{
   const album=el.querySelector('.album-list');
   return album?getComputedStyle(album).gridTemplateColumns.split(' ').length:el.querySelector('.masonry-wall').childElementCount;
  });
  await center(card);
  assert.equal(await columns(),counts[0]);
  for(const slot of [1,1,0]){
   if(touch)await button(slot).tap();else await button(slot).press('Enter');
   assert.equal(await columns(),counts[slot]);
   assert.equal(await button(slot).getAttribute('aria-pressed'),'true');
   if(!touch)assert.ok(await button(slot).evaluate(el=>el===document.activeElement));
  }
 }
 for(const [id,selector]of [['command','.command-input'],['searchbox','.where-field']]){
  const c=cover(p,id);
  await center(c);
  const icon=c.locator(selector+' .ico').first();
  await activate(icon,touch);
  const input=c.locator('input').first();
  assert.ok(await input.evaluate(el=>el===document.activeElement),id+' search icon');
  if(id==='searchbox'){
   await input.fill('海');
   await activate(c.locator('[data-act=clear]'),touch);
   assert.equal(await input.inputValue(),'');
   assert.ok(await input.evaluate(el=>el===document.activeElement));
  }
 }
 const settings=cover(p,'toggle'),row=i=>settings.locator('.setting-row b').nth(i);
 const flag=i=>settings.locator('[role=switch]').nth(i);
 await center(settings);
 await activate(row(2),touch);
 assert.equal(await flag(2).getAttribute('aria-checked'),'true');
 await activate(row(0),touch);
 assert.ok(await flag(2).isDisabled());
 const off=await row(2).boundingBox();
 if(touch)await p.touchscreen.tap(off.x+5,off.y+5);else await p.mouse.click(off.x+5,off.y+5);
 assert.ok(await flag(2).isDisabled());
 assert.equal(await flag(2).getAttribute('aria-checked'),'true');
 await activate(row(0),touch);
 assert.equal(await flag(2).getAttribute('aria-checked'),'true');
 const labels=cover(p,'chips'),field=labels.locator('input');
 await center(labels);
 for(const word of ['产品体验设计','美术馆导览图']){await field.fill(word);await field.press('Enter')}
 const tags=labels.locator('.chip-chosen');
 assert.equal(await tags.locator('button').count(),4);
 assert.ok(await tags.evaluate(el=>el.scrollHeight<=el.clientHeight+1),'both rows fully visible');
 await field.fill('草稿');
 await activate(tags.locator('button').last(),touch);
 assert.equal(await field.inputValue(),'草稿');
 assert.ok(await field.evaluate(el=>el===document.activeElement));
}
async function listSizes(p,touch){
 const view=key=>activate(p.locator('[data-view='+key+']'),touch);
 await view('list');
 const cards=p.locator('#gallery .demo-card');
 assert.equal(await p.locator('#gallery .preview-size').count(),await cards.count());
 for(const id of ['spotify','spring','sidebar','plane-send','sprite-loop']){
  const card=cover(p,id),toggle=p.locator('[data-preview-size="'+id+'"]');
  const width=async()=>(await card.boundingBox()).width;
  await center(card);
  const compact=await width(),scene=await card.locator('.sc').getAttribute('id');
  const resize=async expanded=>{
   if(touch)await toggle.tap();else await toggle.press('Enter');
   assert.equal(await toggle.getAttribute('aria-expanded'),String(expanded));
   assert.ok((await toggle.getAttribute('aria-label')).includes(expanded?'缩小预览':'放大预览'));
   assert.equal(await card.locator('.sc').getAttribute('id'),scene);
   if(!touch)assert.ok(await toggle.evaluate(el=>el===document.activeElement));
  };
  await resize(true);
  assert.ok(await width()>=288&&await width()>compact*1.5,id+' expanded');
  const row=p.locator('#gallery [data-card="'+id+'"]');
  assert.ok(await row.evaluate(el=>{
   const box=s=>el.querySelector(s).getBoundingClientRect();
   const title=box('h2'),tag=box('.card-kind'),buttons=box('.card-buttons');
   return title.bottom>tag.top&&(tag.right<=buttons.left+1||tag.bottom<=buttons.top+1);
  }),id+' label and controls fit');
  if(id==='sprite-loop')await card.locator('[data-act=paint]').press('Space');
  if(id==='plane-send'){
   await card.locator('input').fill('留在这里');
   await view('grid');
   assert.ok(await toggle.isHidden());
   await view('list');
   assert.equal(await toggle.getAttribute('aria-expanded'),'true');
   await center(card);
  }
  await resize(false);
  assert.equal(await width(),compact);
  if(id==='plane-send')assert.equal(await card.locator('input').inputValue(),'留在这里');
  if(id==='sprite-loop'){
   const undo=card.locator('[data-act=undo]');
   assert.ok(await undo.isEnabled());
   await resize(true);
   await activate(undo,touch);
   assert.ok(await undo.isDisabled());
   await resize(false);
  }
 }
 await view('grid');
}
async function narrowControls(p){
 if(p.viewportSize().width!==320)return;
 const initial=p.viewportSize(),small=['riso','aero','cassette','risograph','plane-send','strength','sidebar','chips'];
 try{
  // Fractional cover widths move the rounded edges of small controls by a pixel.
  for(const width of [321,322,323,653,991]){
   await p.setViewportSize({...initial,width});
   await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
   await checkReach(p,small);
  }
 }finally{await p.setViewportSize(initial)}
 const edge=async(id,key)=>{
  const row=cover(p,id),control=row.locator('[data-act="'+key+'"]');
  await center(row);
  const {x,y,width}=await control.boundingBox();
  await p.touchscreen.tap(x+width/2,y-1);
  return control;
 };
 const offset=await edge('riso','minus');
 assert.equal(await offset.innerText(),'0 mm');
 await activate(cover(p,'riso').locator('[data-act=plus]'),true);
 assert.equal(await offset.innerText(),'1 mm');
 const bubble=await edge('aero','bubble-2');
 assert.ok(await bubble.evaluate(n=>n.classList.contains('drift')));
 await edge('cassette','ahead-five');
 assert.match(await cover(p,'cassette').innerText(),/00:05/);
 await edge('cassette','back-five');
 assert.doesNotMatch(await cover(p,'cassette').innerText(),/00:05/);
 for(const [id,key,attribute] of [['risograph','plate','aria-pressed'],['sidebar','fold','aria-expanded']]){
  const control=cover(p,id).locator('[data-act="'+key+'"]'),was=await control.getAttribute(attribute);
  await edge(id,key);
  assert.notEqual(await control.getAttribute(attribute),was);
  await edge(id,key);
  assert.equal(await control.getAttribute(attribute),was);
 }
 for(const id of ['strength','chips','plane-send']){
  const field=cover(p,id).locator('input[type=text]');
  await center(field);
  const box=await field.boundingBox();
  assert.ok(box.height>=28,id+' full row');
  await p.touchscreen.tap(box.x+8,box.y+1);
  assert.ok(await field.evaluate(el=>el===document.activeElement));
 }
}
async function rotateDraft(p){
 const initial=p.viewportSize();
 if(initial.width!==390)return;
 const input=cover(p,'plane-send').locator('input'),original=await input.inputValue();
 const paint=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));
 const view=key=>p.locator('[data-view='+key+']').tap();
 for(const list of [false,true]){
  if(list){
   await view('list');
   await p.locator('[data-preview-size="plane-send"]').tap();
  }
  await center(input);
  await input.fill('周六去看展');
  await input.evaluate(el=>el.setSelectionRange(2,4));
  await paint();
  for(const [width,height]of [[844,390],[390,844],[991,915],[320,740]]){
   await p.setViewportSize({width,height});
   await paint();
   const state=await input.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return [el.value,el.selectionStart,el.selectionEnd,el===document.activeElement,
     el===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)];
   });
   assert.deepEqual(state,['周六去看展',2,4,true,true],'draft after resize to '+width);
  }
  // Scrolling away from a focused field is intentional. A resize must not return to it.
  await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await paint();
  await p.setViewportSize(initial);
  await paint();
  assert.equal(await p.evaluate(()=>scrollY),0);
  if(list){
   await center(input);
   await p.locator('[data-preview-size="plane-send"]').tap();
   await view('grid');
  }
 }
 await input.fill(original);
 await input.blur();
}
const checks={rotateDraft,narrowControls,listSizes,compactTools,compactCovers,quotes,chatStream,museum,studioVisit,swatchHistory,pixels,levels,charts,articles,hints,daylight,readings,stations,desktop,swatches,postcards,samples};
(async()=>{
 const b=await launch(['--mute-audio']);
 const requested=process.argv.slice(2).filter(arg=>!arg.startsWith('--'));
 try{
  for(const w of [390,1440,320]){
   const touch=w<600;
   const p=await prep(b,w,touch?844:960,{hasTouch:touch,reducedMotion:touch?'reduce':'no-preference'},start);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(4800);
   await readArtwork(p);
   for(const name of requested.length?requested:Object.keys(checks)){
    await checks[name](p,touch);
    assert.deepEqual(errors,[]);
    console.log(w,name);
   }
   await p.close();
  }
 }finally{await b.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
