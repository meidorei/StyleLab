const {launch,prep,snap}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
 for(const [w,h] of [[1360,850],[390,844]]){
 const p=await prep(b,w,h);p.setDefaultTimeout(2100);
 let errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.click('[data-cat=ux]');
 const sc=id=>p.locator('.d-'+id), btn=(id,act)=>sc(id).locator('[data-act="'+act+'"]'),click=(id,act)=>btn(id,act).first().click(),input=id=>sc(id).locator('input').first();
 const contents=async id=>sc(id).innerText();
 const check=async (id,pat)=>assert.match(await contents(id),pat,id);
 const drag=async (el,dx,dy)=>{
  await el.scrollIntoViewIfNeeded();const r=await el.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:12});await p.mouse.up()
 };
 await input('command').fill('theme');await input('command').press('Enter');await check('command',/已切换到浅色/);
 await input('command').press('ArrowDown');await input('command').press('Enter');await check('command',/已创建/);
 await input('command').fill('布局与配色');await click('command','star');await click('command','back');await click('command','cmd-2');
 await check('command',/布局与配色/);await click('command','edit-0');assert.equal(await input('command').inputValue(),'布局与配色');
 await click('command','star');await click('command','back');await click('command','cmd-2');
 assert.equal(await btn('command','edit-0').count(),0);
 await click('command','everything');assert.ok(await btn('command','edit-0').isVisible());
 await click('command','favorites');assert.equal(await btn('command','edit-0').count(),0);
 await click('command','new-star');assert.equal(await btn('command','star').getAttribute('aria-pressed'),'true');
 await input('command').fill('晨间灵感');await click('command','back');await click('command','cmd-2');
 assert.ok(await btn('command','edit-1').isVisible());await click('command','back');
 await click('wizard','ans-1');await click('wizard','next');await click('wizard','ans-2');await click('wizard','next');await check('wizard',/山间.*3 天/);
 await click('wizard','prev');await click('wizard','next');await click('wizard','next');await check('wizard',/已生成/);
 assert.equal(await sc('wizard').locator('.trip-done li').count(),3);await check('wizard',/山顶观景/);
 await drag(btn('drag','grip-0'),0,95);
 assert.deepEqual(await sc('drag').locator('.drag-item span').allTextContents(),['Choose colors','Build layout','Sketch ideas']);
 await btn('drag','grip-0').press('ArrowUp');await click('drag','up-0');assert.match(await sc('drag').locator('.drag-item').first().innerText(),/Sketch/);
 await click('undo','hide-1');await check('undo',/已归档/);await click('undo','undo');assert.equal(await sc('undo').locator('button').count(),3);
 for(const k of [1,0,2])await click('undo','hide-'+k);
 await check('undo',/已全部归档/);await check('undo',/3 份文档/);
 for(const k of [2,0,1]){await click('undo','undo');assert.ok(await btn('undo','hide-'+k).isVisible())}
 await click('confirm','confirm');await p.keyboard.press('Escape');await check('confirm',/未发布/);
 await click('confirm','confirm');await click('confirm','delete');await check('confirm',/草稿已移除/);await click('confirm','reset');
 await input('searchbox').fill('zzz');await check('searchbox',/没有匹配/);await click('searchbox','clear');await input('searchbox').fill('sea');await check('searchbox',/1 个结果/);await click('searchbox','place-0');await click('searchbox','back');assert.equal(await input('searchbox').inputValue(),'sea');
 await input('searchbox').fill('不存在');await click('searchbox','restore');await check('searchbox',/3 个结果/);
 await click('searchbox','place-2');await check('searchbox',/茶山小径/);await click('searchbox','back');
 for(let i=0;i<3;i++)await click('filter','tag-'+i);await check('filter',/1 款/);
 assert.equal(await sc('filter').locator('[aria-pressed=true]').count(),3);
 assert.match(await sc('filter').locator('.matched-tools').innerText(),/免费 · 中文 · 离线/);
 await click('filter','reset');await check('filter',/4 款/);
 await click('filter','tag-1');
 const resetBox=await btn('filter','reset').boundingBox();
 await p.mouse.click(resetBox.x+resetBox.width/2,resetBox.y+resetBox.height/2+12);
 await check('filter',/4 款/);
 await p.mouse.click(resetBox.x-4,resetBox.y+resetBox.height/2);
 assert.equal(await sc('filter').locator('[aria-pressed=true]').count(),0);
 await click('toggle','sw-0');assert.equal(await btn('toggle','sw-2').isDisabled(),true);await click('toggle','sw-0');await click('toggle','sw-2');assert.equal(await btn('toggle','sw-2').getAttribute('aria-checked'),'true');
 const mood=await sc('rating').locator('.rating-face').innerHTML();
 await click('rating','pick-1');await p.mouse.move(1,1);await check('rating',/很不满意/);
 assert.notEqual(await sc('rating').locator('.rating-face').innerHTML(),mood);
 await click('validation','submit');await check('validation',/至少/);await input('validation').fill('a b');await check('validation',/只可/);await input('validation').fill('studio-01');await click('validation','submit');await check('validation',/已创建/);
 assert.equal(await sc('validation').locator('.valid-project small').textContent(),'studio-01');
 await click('validation','revise');assert.equal(await input('validation').inputValue(),'studio-01');
 await click('validation','submit');await click('validation','again');assert.equal(await input('validation').inputValue(),'');
 await click('hold','hold');await check('hold',/提前/);
 await btn('hold','hold').press('Space',{delay:1260});await check('hold',/已确认完成/);await click('hold','reset');await click('hold','two');await click('hold','done');await check('hold',/已确认完成/);
 await drag(btn('swipe','show'),-75,0);await p.waitForTimeout(290);await click('swipe','archive');await check('swipe',/已归档/);await click('swipe','reset');await click('swipe','show');
 await click('disclosure','next');await input('disclosure').press('End');assert.equal(await input('disclosure').getAttribute('aria-valuetext'),'100%');await click('disclosure','pick-2');await click('disclosure','next');await check('disclosure',/100%.*3×/);
 await click('empty','next');await check('empty',/我的新清单/);
 await input('empty').fill('  ');assert.ok(await btn('empty','add').isDisabled());
 await input('empty').fill('阅读 <b>笔记</b>');await input('empty').press('Enter');
 await check('empty',/<b>笔记<\/b>/);await click('empty','check');
 assert.equal(await btn('empty','check').getAttribute('aria-pressed'),'true');
 await click('empty','next');await check('empty',/还没有/);
 await click('loadmore','add');await click('loadmore','add');await btn('loadmore','reset').waitFor();await check('loadmore',/9 \/ 9/);
 const progress=async()=>String(await sc('bulk').locator('.bulk-list button:disabled').count());
 await click('bulk','sel-1');assert.equal(await progress(),'0');await check('bulk',/已选 1 项/);
 await click('bulk','finish');assert.equal(await progress(),'1');await check('bulk',/已完成 1 项/);await click('bulk','all');await click('bulk','finish');await check('bulk',/全部已完成/);assert.equal(await progress(),'3');
 await click('inline','edit');await input('inline').fill('  ');assert.equal(await btn('inline','save').isDisabled(),true);await input('inline').fill('cancel');await p.keyboard.press('Escape');await check('inline',/周末/);
 await click('inline','edit');await input('inline').fill('<b>123</b>');await input('inline').press('Enter');await check('inline',/<b>123<\/b>/);
 await click('tour','next');await click('tour','next');await check('tour',/常用收藏/);await click('tour','next');await check('tour',/已了解 3 个工具/);await click('tour','reset');
 const route=()=>sc('drawer').locator('.route-art path[stroke="#267052"]').getAttribute('d');
 const walking=await route();await click('drawer','next');await click('drawer','mode-2');assert.notEqual(await route(),walking);await check('drawer',/公交/);
 await click('drawer','next');assert.equal(await btn('drawer','mode-2').getAttribute('aria-pressed'),'true');await p.waitForTimeout(360);await drag(sc('drawer').locator('.u-handle'),0,35);await check('drawer',/选择出行方式/);
 await click('color','other');const hex=await sc('color').locator('.color-block b').innerText();
 await input('color').press('End');assert.equal(await sc('color').locator('output').first().textContent(),'360°');assert.notEqual(hex,await sc('color').locator('.color-block b').innerText());
 await sc('context').locator('.context-file').click({button:'right'});await click('context','star');await check('context',/★/);await click('context','menu');await p.keyboard.press('ArrowDown');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'move');
 await p.keyboard.press('Enter');await check('context',/已移至归档/);
 await input('compareSlider').press('Home');assert.equal(await sc('compareSlider').evaluate(el=>el.style.getPropertyValue('--divide')),'6%');
 const overflow=await p.locator('.sc').evaluateAll(nodes=>nodes.filter(el=>el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1).map(el=>el.className))
 assert.deepEqual(overflow,[],'UX canvas overflows at '+w);
 assert.deepEqual(errors,[]);console.log('UX OK',w,'no canvas overflow');
 await p.close()
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
