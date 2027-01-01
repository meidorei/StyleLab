// The two covers hand off to different tasks. Check the visible result after each edit.
const assert=require('node:assert/strict');
const {launch,prep}=require('./common.cjs');

async function check(browser,width){
  const touch=width<500;
  const p=await prep(browser,width,touch?844:980,{hasTouch:touch,reducedMotion:'reduce'});
  p.setDefaultTimeout(6000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const click=el=>touch?el.tap():el.click();
  const card=id=>p.locator('#gallery [data-card="'+id+'"]');
  const stage=p.locator('#detail .study-stage');
  const find=selector=>stage.locator(selector);
  const button=(op,key)=>find('[data-op="'+op+'"]'+(key==null?'':'[data-key="'+key+'"]'));
  const act=(op,key)=>click(button(op,key));
  const result=()=>find('.ex-status').innerText();
  const preview=()=>find('.aperture-frames figure>div').evaluateAll(els=>els.map(e=>getComputedStyle(e).filter));
  const fit=async()=>{
    const issues=await stage.evaluate(root=>[...root.querySelectorAll('div,span,button,figure')].filter(el=>
      el.clientWidth&&!el.matches('.lab-art')&&el.scrollWidth>el.clientWidth+2).map(el=>el.className));
    assert.deepEqual(issues,[]);
  };
  await click(p.locator('[data-cat=visual]'));
  const lens=card('blueprint');
  await click(lens.locator('[data-act=next]'));
  await click(lens.locator('[data-act=guides]'));
  await click(lens.locator('.study-open').first());
  assert.equal(await find('.ex-title').innerText(),'ƒ/5.6');
  assert.equal(await button('line').getAttribute('aria-pressed'),'false');
  await act('line');
  assert.match(await button('cycle').textContent(),/Ø8.9 mm/);
  await act('index',0);
  await act('reference');
  await act('cycle');
  assert.match(await result(),/0.25 倍/);
  assert.match(await result(),/-2 EV/);
  const [before,after]=await preview();
  assert.notEqual(before,after);
  if(touch)await act('match');
  else await button('match').press('Enter');
  assert.equal(await find('.aperture-shutter output').innerText(),'1/125 s');
  assert.deepEqual(await preview(),[before,before]);
  assert.match(await result(),/0 EV/);
  await act('slower');
  assert.equal(await find('.aperture-shutter output').innerText(),'1/60 s');
  assert.match(await result(),/\+1\.1 EV/); // log2(125 / 60), rounded to one decimal place.
  await act('faster');
  assert.deepEqual(await preview(),[before,before]);
  await act('index',2);
  await act('match');
  assert.equal(await find('.aperture-shutter output').innerText(),'1/30 s');
  assert.equal(await button('match').innerText(),'已取最近档');
  assert.match(await result(),/\+0\.1 EV/);
  await fit();
  await p.keyboard.press('Escape');

  const glasshouse=card('solar');
  await click(glasshouse.locator('[data-act=next]'));
  await click(glasshouse.locator('.study-open').first());
  assert.equal(await find('.ex-title').innerText(),'18 W');
  const plan=()=>find('.garden-readings .garden-battery strong').innerText();
  assert.equal(await find('.garden-battery span').innerText(),'当日电池净增');
  assert.equal(await find('.garden-plan strong').innerText(),'电池收支计划');
  assert.match(await find('.garden-plan').innerText(),/每段 1 小时，共 3 段/);
  assert.equal(await plan(),'397 Wh');
  assert.match(await result(),/电池供电\s*93 W/);
  if(touch)await act('pump');
  else await button('pump').press('Space');
  assert.match(await result(),/电池供电\s*18 W/);
  assert.equal(await find('.ex-title').innerText(),'18 W');
  assert.equal(await plan(),'472 Wh');
  await act('save');
  await act('index',2);
  await act('pump');
  assert.equal(await plan(),'397 Wh');
  await act('index',1);
  assert.equal(await button('pump').getAttribute('aria-pressed'),'false');
  await act('lamp');
  assert.match(await result(),/存入电池\s*18 W/);
  assert.equal(await find('.ex-title').innerText(),'18 W');
  assert.equal(await plan(),'433 Wh');
  await act('restore');
  assert.equal(await button('lamp').getAttribute('aria-pressed'),'true');
  assert.equal(await plan(),'472 Wh');
  await act('cycle');
  assert.equal(await button('pump').getAttribute('aria-pressed'),'false');
  assert.match(await result(),/存入电池\s*145 W/);
  await fit();
  if(width===320){
    await stage.evaluate(el=>{
      el.style.width='280px';
      el.querySelector('.pd-app').style.fontSize='28px';
    });
    await fit();
  }
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(width,'px · aperture, exposure matching and greenhouse schedules passed');
}

(async()=>{
  const browser=await launch();
  try{for(const width of [1440,390,320])await check(browser,width)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
