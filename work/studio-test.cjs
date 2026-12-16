const {path,fs,launch,prep,snap,url}=require('./common.cjs');
const assert=require('node:assert/strict');
const expected=require('./expected.cjs');
(async()=>{const browser=await launch();try{
 for(const width of [1440,390]){
  const p=await prep(browser,width,920);
  p.setDefaultTimeout(5200);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const testClipboard=()=>{window.clipboardLog=[];Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>window.clipboardLog.push(v)}})};
  await p.addInitScript(testClipboard);await p.evaluate(testClipboard);
  const $=s=>p.locator(s).first(),click=s=>$(s).click();
  const op=(key,v)=>'.pd-app [data-op="'+key+'"]'+(v==null?'':'[data-key="'+v+'"]');
  const act=(key,v)=>click(op(key,v)),field=key=>$('.pd-app [data-field="'+key+'"]');
  const use=key=>click('#lab [data-lab="'+key+'"]:visible');
  const seen=async (re,where='.pd-app')=>assert.match(await $(where).innerText(),re,where);
  const enter=async (id,scene)=>{
   await p.goto(url+'#lab/'+id+'/'+scene);
   await $('#lab [data-design="'+id+'"][data-product="'+scene+'"]').waitFor();
   assert.equal(await $('#lab-scene').inputValue(),scene);
  };
  const pressed=async (n,v,on=true)=>assert.equal(await $(op(n,v)).getAttribute('aria-pressed'),String(on),n);
  assert.equal(await p.locator('#gallery [data-experience]').count(),expected.categories.visual);
  await click('[data-refine]');
  for(const [key,n] of Object.entries({gallery:100,atlas:50,wd:29,matrix:30,explorer:33,moments:58,local:36})){
   await p.selectOption('#refine [data-filter=source]',key);
   assert.equal(await p.locator('#gallery .demo-card').count(),n,key);
  }
  await p.selectOption('#refine [data-filter=source]','gallery');
  await p.selectOption('#refine [data-filter=scene]','sound');
  const from=await p.locator('#gallery [data-experience]').evaluateAll(es=>es.map(el=>el.dataset.experience));
  assert.ok(from.length>1);
  await click('#gallery [data-experience="'+from[0]+'"]');
  assert.equal(await $('#lab-scene').inputValue(),'sound');
  await use('next');assert.equal(await $('.product-shell').getAttribute('data-design'),from[1]);
  await use('back');await $('#gallery [data-card]').waitFor();
  assert.equal(await $('#refine [data-filter=scene]').inputValue(),'sound');
  assert.equal(await p.locator('#gallery .demo-card').count(),from.length);
  await click('[data-remove-filter=all]');await click('#gallery [data-experience=glass]');
  assert.equal(await $('#lab-scene').inputValue(),'wallet');
  await use('colors');await use('copy');await use('link');
  const clip=await p.evaluate(()=>window.clipboardLog);
  assert.match(clip[0],/--background: #[A-F0-9]{6};/);assert.match(clip[1],/个人钱包/);assert.match(clip[1],/排版参考.*余额.*流水名称.*字体顺序/s);assert.match(clip[2],/#lab\/glass\/wallet/);
  await use('expand');assert.equal(await $('.main-header').isVisible(),false);await p.keyboard.press('Escape');assert.ok(await $('.main-header').isVisible());
  if(width>900){
   await use('mobile');assert.ok((await $('.product-shell').boundingBox()).width<=390);
   await use('desktop');assert.ok((await $('.product-shell').boundingBox()).width>600);
  }
  await p.selectOption('#lab-scene','shop');
  await p.selectOption('#lab-effect','slide');await use('next');
  assert.equal(await $('#lab-scene').inputValue(),'shop');assert.ok(p.url().includes('lock=1'));
  await p.reload();assert.equal(await $('#lab-scene').inputValue(),'shop');assert.equal(await $('#lab-effect').inputValue(),'slide');
  await use('picker');await p.selectOption('#picker [data-filter=source]','moments');
  assert.equal(await p.locator('#picker [data-use-theme]').count(),4);
  await click('#picker [data-use-theme=astryx]');assert.equal(await $('#lab-scene').inputValue(),'shop');
  await use('lock');assert.equal(await $('#lab-scene').inputValue(),'feed');
  console.log(width,'Filters, return, URL, selector, lock and preview passed');
  await enter('japan-edit','journal');await act('read');await seen(/收起正文/);
  await act('save');await act('shelf');await seen(/收藏的文章/);await act('page',4);await act('flip',1);await seen(/Afterglow/);
  await enter('ink','books');await act('book',0);await act('chapter',1);await act('size',19);await act('mark');await act('back');await act('filter',1);
  assert.equal(await p.locator(op('book')).count(),1);await act('book',0);await pressed('mark');
  await enter('brutal','tickets');await act('show',2);await act('time',2);await act('count',2);await act('reserve');
  await seen(/已生成体验票/);await seen(/2 人/);await act('edit');await pressed('time',2);
  await enter('minimal','shop');await act('item',0);await act('spec');await seen(/金属烤漆/);
  await act('heart');await act('catalog');await act('group',4);assert.equal(await p.locator(op('item')).count(),1);
  await act('item',0);await act('add');await act('cart');await act('more',0);await seen(/738/);await act('less',0);await act('pay');await seen(/已完成模拟结算/);await seen(/369/);await act('back');
  await enter('spotify','sound');await act('track',1);await act('favorite');await act('filter',1);await seen(/Cosmos/);
  await field('volume').press('Home');await seen(/0%/);await act('play');
  await p.waitForFunction(()=>Number(document.querySelector('[data-field=position]').value)>.18);await act('play');const at=await field('position').inputValue();
  await p.waitForTimeout(120);assert.equal(await field('position').inputValue(),at);
  await field('position').press('End');await seen(/00:28/);await act('skip',1);await seen(/Knot/);
  await enter('netflix','cinema');await act('track',2);await act('play');
  await p.waitForFunction(()=>Number(document.querySelector('[data-field=position]').value)>.1);await act('play');await act('sub');await act('favorite');await act('filter',1);await seen(/物的练习/);
  console.log(width,'Reading, booking, checkout and playback passed');
  const phrase='<b>山海</b> & "字"';
  await enter('red','feed');await act('filter',1);
  const pair=await p.locator('.post-tile').evaluateAll(els=>els.map(b=>[b.offsetLeft,b.offsetTop]));
  assert.equal(pair.length,2);assert.equal(pair[0][1],pair[1][1]);assert.ok(pair[0][0]<pair[1][0]);
  await act('post',0);await act('heart',0);await act('mark',0);
  await field('reply').fill(phrase);await field('reply').press('Enter');await seen(/<b>山海<\/b>/);
  await act('back');await act('filter',2);assert.equal(await p.locator('.post-tile').count(),1);
  assert.ok(await $('.post-tiles').evaluate(el=>{
   const a=el.getBoundingClientRect(),b=el.firstElementChild.getBoundingClientRect();
   return Math.abs(a.left+a.width/2-b.left-b.width/2)<1;
  }));
  await enter('claude','chat');await act('seed',1);await field('message').fill('想选一组配色');await field('message').press('Enter');await seen(/想选一组配色/);
  await enter('weui','chat');await act('room',1);await field('message').fill(phrase);await field('message').press('Enter');await seen(/山海/);
  await enter('notion','notes');await act('new');await field('title').fill('界面笔记');await field('body').fill(phrase);await act('bold');await act('preview');
  await seen(/<b>山海<\/b>/);await act('copy');assert.equal(await p.evaluate(()=>window.clipboardLog.at(-1)),'界面笔记\n\n'+phrase);
  await use('lock');await use('next');await seen(/界面笔记/);await seen(/山海/);
  await enter('figma','canvas');await act('shape',1);await act('color',2);await field('title').fill('FORM & <OK>');await field('turn').press('End');await act('visible');await act('visible');
  const [file]=await Promise.all([p.waitForEvent('download'),act('export')]);
  const svg=fs.readFileSync(await file.path(),'utf8');assert.match(svg,/<svg/);assert.match(svg,/FORM &amp; &lt;OK&gt;/);
  await file.delete();
  await enter('stripe-fin','report');await act('period',2);await act('metric',1);await act('graph',1);await field('point').press('Home');
  await act('rows');assert.equal(await p.locator(op('row')).count(),30);
  await act('date');await act('row',4);await pressed('graph',1);
  await enter('glass','wallet');await act('account',1);await act('flip');await act('flip');await act('hide');await seen(/••••••/);await act('filter',2);await act('money');await act('hide');
  await enter('uber','guide');await act('to',2);await act('mode',2);await act('trip');await act('trip');await seen(/已到达/);await act('restart');
  await enter('apple','home');await act('room',1);await act('power');await act('hue',2);await field('level').press('End');await seen(/100%/);
  await act('fan');await act('auto');await pressed('fan');await pressed('auto');
  await enter('duo','quiz');for(const n of [1,0,2,1]){await act('answer',n);await seen(/答对了/);await act('next')}
  await seen(/答对 4 \/ 4 题/);await act('restart');await act('answer',0);await seen(/再看一下/);await use('restore');
  await p.selectOption('#lab-scene','tasks');await click('[data-task=add]');await p.fill('.task-form input','新的演示任务');await p.press('.task-form input','Enter');await seen(/新的演示任务/,'.task-page');
  await p.goto(url+'#lab/invalid/unknown');await $('#gallery .d-glass').waitFor();
  assert.deepEqual(errors,[]);console.log(width,'Social, text editing, SVG, metrics, routing, controls, quiz, tasks and invalid URL passed');
  await p.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
