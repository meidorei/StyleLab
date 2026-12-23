const assert=require('node:assert/strict');
const {launch,prep}=require('./common.cjs');

async function check(browser,width){
  const touch=width<500,errors=[];
  const p=await prep(browser,width,900,{hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference'});
  p.setDefaultTimeout(5000);
  p.on('pageerror',error=>errors.push(error.message));
  const app=p.locator('#detail .study-stage [data-design=jelly] .pd-app');
  const button=(op,key)=>app.locator('[data-op="'+op+'"]'+(key==null?'':'[data-key="'+key+'"]'));
  const hit=(op,key)=>touch?button(op,key).tap():button(op,key).click();
  const shade=button('pressLight'),level=app.locator('[data-field=level]');
  const value=async n=>{
    assert.equal(await level.inputValue(),String(n));
    assert.equal(await app.locator('.pd-level').textContent(),n+'%');
    assert.equal(await shade.getAttribute('aria-pressed'),String(n>0));
    assert.equal(await app.locator('.pd-lamp').evaluate(el=>+el.style.getPropertyValue('--power')),n/100);
  };
  if(!touch){
    const card=p.locator('#gallery [data-card=jelly]');
    await card.locator('[data-act=hue]').click();
    await card.locator('[data-act=preview]').press('ArrowLeft');
    await card.locator('.study-open').click();
    await value(63);
    assert.equal(await button('hue',1).getAttribute('aria-pressed'),'true');
    await shade.press('ArrowRight');
    await p.evaluate(()=>closeDetail(false));
    await card.locator('.study-open').click();
    await value(68);
  }else await p.evaluate(()=>openDetail('jelly',null,false));
  const initial=await app.evaluate(el=>el.offsetHeight);
  await shade.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const box=await shade.boundingBox();
  const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/3),dx=Math.round(box.width*.25);
  if(touch){
    const session=await p.context().newCDPSession(p);
    const send=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
    for(const end of ['touchCancel','touchEnd']){
      await send('touchStart',{x,y});
      for(let k=1;k<=6;k++)await send('touchMove',{x:x+dx*k/6,y});
      await send(end);
      await value(end==='touchCancel'?68:93);
    }
    // Finish the native swipe before sending a distinct tap on the pull bead.
    await p.waitForTimeout(300);
  }else{
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:8});
    await value(93);
    await p.mouse.up();await value(93);
    await shade.press('ArrowLeft');await value(88);
    await shade.press('Space');await value(0);
    await shade.press('Enter');await value(88);
    await level.press('ArrowUp');await value(89);
    await p.clock.install();
  }
  await hit('cord');
  const hue=touch?1:2;
  assert.equal(await button('hue',hue).getAttribute('aria-pressed'),'true');
  await hit('duration',15);await hit('auto');
  const status=button('auto').locator('small');
  assert.match(await status.innerText(),/还剩 (15:00|14:59)/);
  assert.equal(await app.evaluate(el=>el.offsetHeight),initial);
  await hit('room',2);await value(0);
  assert.equal(await button('auto').getAttribute('aria-pressed'),'false');
  await hit('room',0);await value(touch?93:89);
  assert.equal(await button('auto').getAttribute('aria-pressed'),'true');
  await hit('auto');
  assert.equal(await status.innerText(),'未开启');
  await value(touch?93:89);
  if(!touch){
    await hit('auto');await p.clock.fastForward(60000);
    assert.match(await status.innerText(),/还剩 (14:00|13:59)/);
    await hit('duration',5);await p.clock.fastForward(300000);
    await value(0);
    assert.equal(await button('auto').getAttribute('aria-pressed'),'false');
    await hit('pressLight');await value(89);
    assert.equal(await button('hue',hue).getAttribute('aria-pressed'),'true');
    await hit('auto');await level.press('Home');await value(0);
    assert.equal(await button('auto').getAttribute('aria-pressed'),'false');
  }
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(width,'jelly lamp gestures, room settings and sleep timer passed');
}
(async()=>{
  const browser=await launch();
  try{for(const width of [1440,390,320])await check(browser,width)}
  finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
