const assert=require('node:assert/strict');
const {launch,prep,url}=require('./common.cjs');

// Walk the same controls a visitor reaches from the gallery, including the
// detail states that are easy to miss by only checking a scene's first frame.
async function review(browser,width,height){
 const errors=[];
 const p=await prep(browser,width,height,{hasTouch:width<500,reducedMotion:'reduce'});
 p.setDefaultTimeout(6000);
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}});
 });
 const guide=p.locator('#detail[open] .study-stage');
 let stage=guide;
 const find=selector=>stage.locator(selector).first();
 const button=(name,key)=>find('[data-op="'+name+'"]'+(key==null?'':'[data-key="'+key+'"]'));
 const field=name=>find('[data-field="'+name+'"]');
 const click=el=>width<500?el.tap():el.click();
 const act=(...args)=>click(button(...args));
 const pressed=async(...args)=>assert.equal(await button(...args).getAttribute('aria-pressed'),'true',args.join(' '));
 const copied=()=>p.evaluate(()=>window.copied);
 // An immediate cancellation must not add a duplicate gallery entry.
 const historyBefore=await p.evaluate(()=>[history.length,location.hash]);
 await p.evaluate(()=>{
  document.querySelector('#gallery .study-open').click();
  document.querySelector('#detail [data-do=close]').click();
 });
 assert.deepEqual(await p.evaluate(()=>[history.length,location.hash]),historyBefore);
 // A card near the end of a long gallery keeps its position when a guide closes.
 const position=()=>p.evaluate(async()=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  return [scrollY,document.body.scrollHeight];
 });
 for(const mode of ['list','grid']){
  await click(p.locator('[data-view="'+mode+'"]'));
  const [,pageSize]=await position();
  const last=p.locator('#gallery [data-group=visual] .study-open').last();
  await last.evaluate(el=>{el.scrollIntoView({block:'center'});el.focus({preventScroll:true})});
  const before=await position();
  assert.equal(before[1],pageSize);assert.ok(before[0]>height);
  await p.keyboard.press('Enter');await stage.waitFor();
  assert.equal(p.url(),url+'#demo/'+await last.getAttribute('data-open'));
  await p.keyboard.press('Escape');
  assert.deepEqual(await position(),before);
  assert.ok(await last.evaluate(el=>document.activeElement===el));
  await p.keyboard.press('Tab');
  assert.ok(await last.evaluate(el=>document.activeElement===el.parentElement.querySelector('[data-pin]')));
 }
 const opened=[];
 async function open(id,coverAction){
  stage=guide;
  await p.goto('about:blank');
  await p.goto(url);
  if(coverAction)await click(p.locator('#gallery [data-card="'+id+'"] [data-act="'+coverAction+'"]'));
  await click(p.locator('#gallery .study-open[data-open="'+id+'"]'));
  await stage.waitFor();
  assert.equal(p.url(),url+'#demo/'+id);
  opened.push(id);
 }
 await open('glass');
 await act('money',0);
 assert.deepEqual(await stage.locator('.pd-balance-change b').allTextContents(),['¥5,646','¥5,608']);
 assert.match(await find('.pd-card-turn').textContent(),/看结余/);
 await act('flip');assert.match(await find('.pd-ledger-basis').innerText(),/2,567/);
 assert.match(await find('.pd-card-turn').textContent(),/看余额/);
 assert.equal(await stage.locator('.pd-history #ledger-haze').count(),1);
 await act('hide');assert.doesNotMatch(await stage.innerText(),/¥|5,608/);
 assert.equal(await stage.locator('.pd-history #ledger-haze').count(),0);
 await act('reveal');await act('account',2);await act('filter',2);
 await act('outgoing',1);await pressed('account',1);await pressed('filter',2);
 assert.match(await find('.pd-ledger-list').innerText(),/民宿订金/);

 await open('contrast');
 const choose=key=>click(find('[data-choice="'+key+'"]'));
 const paragraphStart=async()=>{
  const visible=await find('.focus-paragraph').evaluate(el=>{
   const frame=el.closest('.study-body').getBoundingClientRect();
   const number=el.querySelector('b').getBoundingClientRect(),copy=el.querySelector('p');
   const first=copy.getBoundingClientRect(),line=parseFloat(getComputedStyle(copy).lineHeight);
   return number.top>=frame.top&&first.top+line<=frame.bottom&&
    copy.contains(document.elementFromPoint(first.left+5,first.top+line/2));
  });
  assert.ok(visible,'contrast paragraph number and first line at '+width);
 };
 await choose('next');await choose('mark');await choose('format');await choose('size:2');
 await choose('lines');
 await find('[data-choice="size:2"]').press('ArrowDown');
 assert.match(await find('.focus-paragraph').innerText(),/第 3 /);
 await paragraphStart();
 await choose('resume');assert.match(await find('.focus-paragraph').innerText(),/第 2 .*已标记/);
 await paragraphStart();
 assert.deepEqual(await find('.focus-paragraph p').evaluate(el=>[getComputedStyle(el).fontSize,getComputedStyle(el).lineHeight]),['30px','60px']);
 await p.keyboard.press('ArrowDown');await paragraphStart();
 await choose('next');await paragraphStart();
 assert.equal(await find('.focus-sheet h2').innerText(),'木桥的声音');
 assert.match(await find('.focus-paragraph').innerText(),/第 1 .*段/);
 await choose('shelf');await choose('back');await paragraphStart();
 await choose('resume');await paragraphStart();
 assert.match(await find('.focus-paragraph p').innerText(),/^柜台上有一本硬皮簿/);
 await open('maximal');
 await choose('piece:1');
 const flower=find('[data-piece="1"]');
 const startX=await flower.evaluate(el=>el.style.left);
 await flower.press('ArrowRight');
 assert.notEqual(await flower.evaluate(el=>el.style.left),startX);
 await choose('reset');assert.equal(await flower.evaluate(el=>el.style.left),startX);
 await open('midnight');
 await choose('node:1');assert.match(await find('.pulse-log').innerText(),/心跳正常/);
 await choose('alert');await choose('acknowledge');await choose('day:5');await choose('day:6');
 assert.match(await find('.pulse-alert').innerText(),/已确认/);
 // Keep checking the original date ranges and metric exploration in the shared studio.
 await click(p.locator('#detail [data-experience="midnight"]'));
 stage=p.locator('#lab .pd-app');await stage.waitFor();
 await act('rows');await click(stage.locator('[data-op=peak]').first());
 assert.ok(await find('.pd-rows').evaluate(e=>e.scrollHeight<=e.clientHeight+1));
 await act('period',2);await act('rows');
 for(const peak of await stage.locator('[data-op=peak]').all()){
  await click(peak);
  const date=await peak.locator('time').textContent(),key=await peak.getAttribute('data-key');
  assert.equal(await field('point').inputValue(),key);
  await pressed('row',key);
  assert.ok((await button('row',key).innerText()).includes(date));
  const row=await button('row',key).boundingBox(),box=await find('.pd-rows').boundingBox();
  assert.ok(row.y>=box.y-1&&row.y+row.height<=box.y+box.height+1);
  const shown=await find('.pd-rows').evaluate(t=>{
   const start=t.firstElementChild.getBoundingClientRect().bottom;
   const end=t.getBoundingClientRect().top+t.clientTop+t.clientHeight;
   return [...t.querySelectorAll('[data-op=row]')].map(el=>el.getBoundingClientRect())
    .filter(r=>r.bottom>start+1&&r.top<end-1).map(r=>r.top>=start-1&&r.bottom<=end+1)
  });
  assert.deepEqual(shown,Array(7).fill(true));
 }

 const previous=await find('.pd-rows').evaluate(el=>el.scrollTop);
 const day=await field('point').inputValue();
 await act('metric',1);
 assert.equal(await field('point').inputValue(),day);
 assert.equal(await find('.pd-rows').evaluate(el=>el.scrollTop),previous);
 await act('period',1);await act('rows');await act('graph',1);await act('row',8);await act('mean');
 await pressed('mean');assert.equal(await find('.pd-mean-line').count(),1);
 assert.match(await find('.pd-delta').textContent(),/较日均 \+7 单/);
 const range=find('.pd-week output');
 assert.equal(await range.textContent(),'1–7 / 14 天');
 await act('week',1);await pressed('row',1);
 assert.equal(await range.textContent(),'8–14 / 14 天');
 assert.equal(await button('week',1).getAttribute('aria-disabled'),'true');
 assert.match(await find('.pd-day').innerText(),/06\.18/);
 await act('column',2);await act('graph',0);
 assert.match(await find('.pd-delta').innerText(),/16\.7 个百分点/);
 assert.equal(await range.textContent(),'8–14 / 14 天');
 await button('week',-1).press('Enter');await pressed('row',8);
 assert.equal(await range.textContent(),'1–7 / 14 天');
 await act('date');await pressed('row',8);
 await act('mean');assert.equal(await find('.pd-mean-line').count(),0);

 await open('uber');
 assert.match(await find('.ride-drawer header small').innerText(),/乘车 6 分钟/);
 assert.equal(await find('.ride-map').getByText('青园站',{exact:true}).count(),1);
 await choose('pickup');await choose('pick-pickup:1');await choose('car');await choose('pick-car:1');
 assert.match(await find('.ride-select').innerText(),/¥23/);
 await choose('step');
 assert.match(await find('.ride-drawer p').innerText(),/舒适型.*青园路口/);
 await choose('step');assert.match(await find('.ride-drawer h2').innerText(),/即将到达/);
 await choose('cancel');assert.equal(await find('.ride-car').count(),0);
 await click(p.locator('#detail [data-experience="uber"]'));
 stage=p.locator('#lab .pd-app');await stage.waitFor();
 for(const i of [0,2,1]){
  if(await button('pin',i).isVisible())await act('pin',i);
  await pressed('to',i);
 }
 await act('mode',0);await act('trip');await act('leg',1);
 await pressed('leg',1);
 assert.equal(await find('.pd-leg-mark').innerText(),'02');
 assert.match(await find('.pd-journey').innerText(),/24 分钟/);
 assert.match(await find('.pd-journey').innerText(),/1,800 m/);
 assert.equal(await stage.locator('.pd-turns [aria-pressed=true] small').textContent(),'1,260 m · 17 分钟');
 assert.ok((await find('.pd-trip').innerText()).includes(await button('leg',1).locator('small').textContent()));
 await act('trip');assert.equal(await stage.locator('.pd-route-steps li').count(),3);
 await act('restart');assert.equal(await stage.locator('.pd-arrived').count(),0);

 await open('apple');
 await act('room',2);await act('auto');await pressed('auto');await pressed('power');
 await act('room',0);await act('room',2);await pressed('auto');
 await act('power');assert.equal(await button('auto').getAttribute('aria-pressed'),'false');
 assert.equal(await find('.pd-lamp').getAttribute('data-lit'),'false');

 // Only a deliberate cover interaction should replace a shared lighting setting.
 await act('room',1);
 await field('level').evaluate(el=>{el.value=75;el.dispatchEvent(new Event('input',{bubbles:true}))});
 const lightCard=(id,selector)=>click(p.locator('#gallery [data-card="'+id+'"] '+selector));
 const enterLight=async id=>{
  await lightCard(id,'.study-open');
  await stage.locator('[data-design="'+id+'"]').waitFor();
 };
 await p.keyboard.press('Escape');
 await enterLight('bento-ui');
 await pressed('room',1);assert.equal(await field('level').inputValue(),'75');
 await p.keyboard.press('Escape');
 await lightCard('bento-ui','[data-act=next]');await enterLight('bento-ui');
 const checkLight=async level=>{
  assert.equal(await button('room',1).locator('b').textContent(),level+'%');
  assert.equal(await field('level').inputValue(),String(level));
  assert.equal(await find('.pd-level').innerText(),level+'%');
  assert.equal(await find('.pd-lamp').evaluate(el=>+el.style.getPropertyValue('--power')),level/100);
 };
 await pressed('room',1);await checkLight(60);
 for(const [key,level] of [['Home',1],['ArrowRight',2],['End',100]]){
  await field('level').press(key);await checkLight(level);
  assert.ok(await field('level').evaluate(el=>document.activeElement===el));
 }
 await act('room',2);await act('hue',3);await act('tile',0);
 await pressed('room',2);await pressed('hue',3);
 assert.equal(await button('room',0).locator('b').innerText(),'关');
 assert.equal(await button('room',2).locator('b').innerText(),'52%');
 await act('room',1);await checkLight(100);
 await p.keyboard.press('Escape');
 await lightCard('vision','[data-act=lighting-0]');await enterLight('vision');
 const spotSelected=async (spot,mode,level)=>{
  for(const key of ['spot:'+spot,'mode:'+mode])assert.equal(await find('[data-choice="'+key+'"]').getAttribute('aria-pressed'),'true');
  assert.equal(await find('.vision-power output').innerText(),level+'%');
  assert.equal(await find('[data-adjust=level]').inputValue(),String(level));
  assert.equal(await find('[data-lamp="'+spot+'"]').evaluate(el=>+el.style.getPropertyValue('--level')),level);
 };
 await spotSelected(0,0,25);
 await choose('plain');assert.ok(await find('.vision-dot').isHidden());
 await find('[data-adjust=level]').press('ArrowRight');await spotSelected(0,0,26);
 await choose('spot:1');await choose('mode:2');await choose('store');await spotSelected(1,2,90);
 await choose('mode:1');await find('[data-adjust=level]').press('Home');await spotSelected(1,1,0);
 await choose('spot:0');await choose('mode:1');await choose('plain');await choose('load');
 await spotSelected(1,2,90);
 await choose('spot:0');await spotSelected(0,0,26);
 await choose('plain');await choose('plain');await spotSelected(0,0,26);
 assert.equal(await p.evaluate(()=>session('home').rooms[1].level),100);

 await open('skeuo-dark','brightness');
 const knob=find('.lamp-dimmer'),brightness=find('[data-adjust=level]');
 const stageLight=which=>find('.cue-'+which+' .cue-picture').evaluate(el=>[el.style.getPropertyValue('--gel'),el.style.getPropertyValue('--power')]);
 const initial=['#71c9eb','0.82'];
 assert.deepEqual(await stageLight('live'),initial);
 assert.deepEqual(await stageLight('preview'),['#ffb467','0.75']);
 assert.equal(await find('[data-choice=back]').isDisabled(),true);
 await knob.evaluate(e=>e.scrollIntoView({block:'center'}));
 const k=await knob.boundingBox(),at=(x,y)=>[k.x+x*k.width,k.y+y*k.height];
 await p.mouse.move(...at(.5,.1));await p.mouse.down();
 assert.equal(await brightness.inputValue(),'51');
 await p.mouse.move(...at(.9,.5),{steps:8});await p.mouse.move(...at(.7,.95),{steps:6});
 await p.mouse.move(...at(.4,.95),{steps:6});await p.mouse.up();
 assert.equal(await brightness.inputValue(),'100');
 assert.equal(await find('.cue-readout strong').textContent(),'100%');
 assert.equal(await find('.meter-needle').evaluate(el=>getComputedStyle(el).rotate),'53deg');
 assert.deepEqual(await stageLight('preview'),['#ffb467','1']);
 await choose('hue:3');await choose('save');
 assert.match(await find('.cue-store [role=status]').innerText(),/已写入 02/);
 assert.equal(await find('[data-choice=save]').isDisabled(),true);
 assert.match(await find('[data-choice="cue:1"]').innerText(),/100%/);
 await choose('power');await brightness.press('Home');
 assert.equal(await find('.cue-readout strong').textContent(),'1%');
 assert.deepEqual(await stageLight('preview'),['#7cddac','0']);
 assert.equal(await find('.cue-preview .cue-blackout').innerText(),'黑场');
 await choose('power');assert.equal(await brightness.getAttribute('aria-valuetext'),'1%');
 assert.deepEqual(await stageLight('preview'),['#7cddac','0.01']);
 await choose('hue:2');await choose('recall');
 assert.deepEqual(await stageLight('preview'),['#7cddac','1']);
 assert.deepEqual(await stageLight('live'),initial);
 await choose('go');
 assert.deepEqual(await stageLight('live'),['#7cddac','1']);
 assert.equal(await find('.cue-preview b').innerText(),'03 告别');
 await choose('go');await choose('go');
 assert.equal(await find('.cue-live .cue-blackout').innerText(),'黑场');
 await choose('back');await choose('back');await choose('back');
 assert.deepEqual(await stageLight('live'),initial);
 assert.deepEqual(await stageLight('preview'),['#7cddac','1']);
 assert.equal(await find('[data-choice=back]').isDisabled(),true);
 await choose('cue:0');assert.equal(await find('[data-choice=go]').isDisabled(),true);
 await brightness.press('ArrowRight');await choose('go');
 assert.deepEqual(await stageLight('live'),['#71c9eb','0.83']);
 await choose('back');assert.deepEqual(await stageLight('live'),initial);

 await open('minimal');
 await choose('color:1');assert.equal(await stage.locator('[data-choice=zoom]').count(),0);await choose('bag');
 assert.match(await find('[role=status]').innerText(),/石墨黑/);
 await choose('color:2');assert.match(await find('[role=status]').innerText(),/石墨黑/);
 await choose('bag');assert.match(await find('[role=status]').innerText(),/雾蓝/);
 await click(p.locator('#detail [data-experience="minimal"]'));
 stage=p.locator('#lab .pd-app');await stage.waitFor();
 await act('item',1);await act('zoom');
 const enlarged=find('.shop-image.is-zoomed');
 await enlarged.press('ArrowRight');
 assert.equal(await enlarged.evaluate(el=>el.style.getPropertyValue('--x')),'60%');
 await act('zoom');await act('add');await act('cart');await act('wrap',1);
 const wish='亲爱的朋友，\n给你一杯 <春天> & 阳光。\n周六一起去看花吧！';
 await field('wish').fill(wish);
 assert.equal(await find('.shop-message b').innerText(),String(wish.length));
 await act('paper',1);await pressed('paper',1);
 assert.equal(await find('.shop-gift').getAttribute('data-paper'),'1');
 assert.equal(await find('.shop-letter').getAttribute('data-paper'),'1');
 await act('wrap',0);assert.equal(await field('wish').count(),0);
 await act('wrap',1);assert.equal(await field('wish').inputValue(),wish);
 assert.ok(await field('wish').evaluate(el=>el.scrollHeight<=el.clientHeight+1));
 await act('less',1);await act('undo');await pressed('wrap',1);
 assert.equal(await field('wish').inputValue(),wish);
 await act('more',1);await act('pay');await act('receipt');
 assert.equal(await find('.shop-note').textContent(),wish);
 assert.equal(await find('.shop-letter').innerText(),wish);
 assert.ok((await copied()).includes(wish));
 assert.match(await copied(),/合计 ¥196/);
 assert.match(await copied(),/花笺封印/);
 await act('back');await act('add');await act('cart');await act('wrap',1);
 await act('paper',0);await field('wish').fill('第二份礼物');
 await act('previous');assert.equal(await find('.shop-note').textContent(),wish);
 await act('back');assert.equal(await field('wish').inputValue(),'第二份礼物');
 await pressed('paper',0);assert.equal(await find('.shop-total b').innerText(),'¥98');

 await open('artdeco');
 assert.deepEqual(await stage.locator('.gold-row').allInnerTexts(),['A','B','C']);
 assert.equal(await stage.locator('.gold-fan button:disabled').count(),3);
 assert.ok(await find('.gold-fan').evaluate(fan=>{
  const boxes=[...fan.querySelectorAll('button')].map(btn=>btn.getBoundingClientRect());
  return boxes.length===27&&boxes.every((a,i)=>boxes.slice(i+1).every(b=>
   a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top));
 }));
 await choose('seat:11');await choose('issue');await choose('stamp');
 assert.match(await find('.gold-invite').innerText(),/B–03/);
 assert.equal(await find('.gold-invite i').innerText(),'已入场');
 await choose('edit');assert.equal(await find('[data-choice="seat:11"]').getAttribute('aria-pressed'),'true');
 await click(p.locator('#detail [data-experience="artdeco"]'));
 stage=p.locator('#lab .pd-app');await stage.waitFor();
 await act('show',0);await act('time',2);await act('count',2);await act('reserve');
 const ticket=await find('.pd-stub').innerText();
 assert.match(ticket,/16:30/);assert.match(ticket,/2 人/);
 assert.ok(await stage.evaluate(node=>{
  const code=node.querySelector('.pd-code').getBoundingClientRect();
  const seal=node.querySelector('.pd-imprint').getBoundingClientRect();
  return code.right<=seal.left&&seal.width>0;
 }));
 await act('itinerary');assert.match(await copied(),/16:30 入场 · A 厅 · 2 人 · 合计 ¥136/);
 await act('reverse');assert.match(await find('.pd-visit li').innerText(),/16:30/);
 await act('stop',1);assert.equal(await button('stop',1).getAttribute('aria-expanded'),'true');
 assert.match(await find('.visit-note').textContent(),/留白/);
 assert.match(await find('.pd-visit-end').innerText(),/17:05/);
 await act('stop',2);assert.match(await find('.visit-note').textContent(),/红色片/);
 await act('itinerary');assert.match(await copied(),/16:55 构图桌/);
 await act('edit');await act('time',0);await act('cancel');
 assert.equal(await find('.pd-stub').innerText(),ticket);
 await act('show',1);await act('reserve');assert.notEqual(await find('.pd-stub').innerText(),ticket);
 await act('show',0);assert.equal(await find('.pd-stub').innerText(),ticket);
 await act('edit');await act('time',0);await act('count',3);await act('reserve');await act('itinerary');
 assert.match(await copied(),/10:30 入场 · A 厅 · 3 人 · 合计 ¥204/);
 assert.match(await copied(),/10:55 构图桌/);

 await open('china');
 await act('book',1);await act('mark');await act('goto',2);await act('back');
 await act('filter',1);await act('book',1);await pressed('goto',0);
 await act('back');await act('filter',0);await act('resume');await pressed('goto',2);
 await act('finish');assert.match(await find('.pd-finish-status').innerText(),/已读完/);
 await act('excerpt');assert.match(await copied(),/白帆/);
 await act('goto',0);await act('goto',2);await act('mark');await act('finish');
 await act('excerpt');assert.match(await copied(),/绿浪/);
 await act('back');assert.match(await button('book',1).innerText(),/已读完/);

 await act('filter',1);assert.equal(await stage.locator('.pd-book-ref').count(),2);
 await act('reopen','1-0');await pressed('goto',0);
 await act('passage',1);await pressed('passage',1);await act('copyMark');
 const passage=await find('.pd-reader mark').innerText();
 assert.match(passage,/岸边有个孩子/);assert.ok((await copied()).includes(passage));assert.match(await copied(),/陈夏《风的颜色》 · 白帆/);
 await act('back');assert.ok((await button('book',1).innerText()).includes(passage));
 await act('reopen','1-2');await pressed('goto',2);await act('mark');await act('back');
 assert.equal(await stage.locator('.pd-book-ref').count(),1);
 await act('book',1);await pressed('passage',1);await act('goto',2);await act('finish');
 assert.equal(await find('.pd-finish blockquote').textContent(),'“'+passage+'”');

 await open('risograph');
 const hillFrame=()=>find('.hill-scene').evaluate(el=>[el.clientWidth,el.clientHeight,el.offsetTop,el.offsetLeft]);
 const hillBounds=await hillFrame();
 const hillPressed=async key=>assert.equal(await find('[data-choice="'+key+'"]').getAttribute('aria-pressed'),'true',key);
 await choose('spot:1');await choose('plate:3');
 await hillPressed('spot:1');await hillPressed('plate:3');
 assert.match(await find('.hill-note').innerText(),/白色小径/);
 const pathCrop=await find('.hill-closeup').getAttribute('style');
 assert.equal(await stage.locator('.hill-ink').count(),0);
 await choose('plate:2');await choose('save');await hillPressed('save');
 assert.equal(await find('.hill-closeup').getAttribute('style'),pathCrop);
 assert.equal(await stage.locator('.hill-ink .hill-way').count(),2);
 await choose('next');await choose('plate:1');await hillPressed('spot:2');
 assert.notEqual(await find('.hill-closeup').getAttribute('style'),pathCrop);
 assert.match(await find('.hill-note').innerText(),/树干/);
 await choose('save');await choose('shelf');
 assert.equal(await stage.locator('.hill-bookmarks>div').count(),2);
 await choose('return:6');await hillPressed('spot:1');await hillPressed('plate:2');await hillPressed('save');
 assert.equal(await find('.hill-closeup').getAttribute('style'),pathCrop);
 assert.deepEqual(await hillFrame(),hillBounds);
 await choose('shelf');await choose('remove:6');await p.keyboard.press('Escape');
 assert.equal(await stage.locator('.hill-bookmarks').count(),0);
 assert.equal(await find('[data-choice=save]').getAttribute('aria-pressed'),'false');
 await choose('plate:0');await find('[data-choice="plate:0"]').press('ArrowRight');await hillPressed('plate:1');
 await choose('spot:2');await find('[data-choice="spot:2"]').press('Home');await hillPressed('spot:0');
 // The original article and gallery remain available in the shared journal.
 await click(p.locator('#detail [data-experience="risograph"]'));
 stage=p.locator('#lab .pd-app');await stage.waitFor();
 await act('page',3);
 await act('read');await act('save');
 const quote=await find('.pd-story blockquote').textContent();
 await act('photo');assert.ok(await find('.pd-contact').isVisible());
 await act('frame',1);await act('lens',1);await pressed('frame',1);await pressed('lens',1);
 assert.match(await find('.pd-contact figcaption').innerText(),/船尾留下/);
 await act('frame',4);await pressed('lens',0);await act('lens',2);
 assert.match(await find('.pd-contact figcaption').innerText(),/石头连起/);
 await act('photo');assert.equal(await find('.pd-story blockquote').textContent(),quote);
 await act('quote');assert.match(await copied(),/那棵树是每次清晨散步的终点。/);
 await act('flip',1);assert.equal(await stage.locator('.pd-story p').count(),3);
 await act('photo');await act('frame',1);await act('feature',1);
 assert.match(await find('.pd-story').innerText(),/一艘白帆的距离/);
 await act('shelf');await act('page');assert.equal(await find('.pd-story blockquote').textContent(),quote);
 console.log(width,'Wallet, metrics, routing, lighting, gift, booking, bookmark and story states passed');

 await open('vscode');
 {
  const source=find('textarea[data-adjust=source]'),reader=find('.vsc-reader');
  const text='# 实时修改\n\n**重点**\n\n- 拍摄晨雾\n- 检查曝光\n\n![拱门投下的影子](terra.webp)';
  await source.fill(text);
  assert.equal(await reader.locator('h1').textContent(),'实时修改');
  assert.equal(await reader.locator('strong').textContent(),'重点');
  assert.deepEqual(await reader.locator('li').allTextContents(),['拍摄晨雾','检查曝光']);
  assert.equal(await reader.locator('figure .lab-art').count(),1);
  assert.equal(await reader.isVisible(),width>=760);
  await source.evaluate(el=>el.setSelectionRange(2,6,'backward'));
  await choose('file:0');await choose('file:2');
  assert.deepEqual(await source.evaluate(el=>[el.value,el.selectionStart,el.selectionEnd,el.selectionDirection]),[text,2,6,'backward']);
  await source.press('Control+End');await choose('pictures');await choose('photo:1');
  await p.keyboard.insertText('海风吹过白帆');
  assert.match(await source.inputValue(),/!\[海风吹过白帆\]\(riviera\.webp\)/);
  await choose('preview');assert.equal(await reader.locator('figcaption').innerText(),'海风吹过白帆');
  await choose('file:1');await choose('tick:1');await choose('tick:2');
  assert.match(await reader.locator('.vsc-progress').innerText(),/全部完成/);
  await choose('copy');assert.equal(await copied(),await source.inputValue());
  assert.match(await copied(),/- \[x\] 35 毫米镜头\n- \[x\] 空白手册/);
  await choose('new');await source.fill('# 留下名字');await choose('preview');await choose('template');
  assert.match(await source.inputValue(),/^# 留下名字[\s\S]*随身器材/);
  const long='\n'+'换行'.repeat(208)+'\n\n第二段';
  await source.fill(long);await source.press('Control+End');await source.press('Shift+ArrowLeft');
  await p.waitForFunction(()=>document.querySelector('.vsc-line:last-child.is-current'));
  assert.deepEqual(await stage.locator('.vsc-line i').allTextContents(),['1','2','3','4']);
  const selection=()=>source.evaluate(el=>[el.selectionStart,el.selectionEnd,el.scrollTop]);
  const saved=await selection();assert.ok(saved[2]>0);
  await choose('file:0');await choose('file:3');assert.deepEqual(await selection(),saved);
  assert.equal(await source.inputValue(),long);
  await source.fill('<img src=x>\n\n![图](https://example.invalid/a.webp)');
  await choose('preview');
  assert.equal(await reader.locator('img,script,iframe').count(),0);
  assert.match(await reader.innerText(),/<img src=x>[\s\S]*未收录的照片/);
 }
 // Verify the shared notebook still offers its page layout and checklist tools.
 await click(p.locator('#detail [data-experience="vscode"]'));
 stage=p.locator('#lab .pd-app');await stage.waitFor();
 assert.equal(await field('title').inputValue(),'山间的微光');
 await act('new');await field('title').fill('留下名字');await act('preview');await act('template',1);
 assert.equal(await field('title').inputValue(),'留下名字');
 assert.match(await field('body').inputValue(),/随身器材/);
 assert.deepEqual(await stage.locator('.doc-numbering i').allTextContents(),['01','02','03']);
 await field('body').fill('换行'.repeat(85)+'\n\n第二段');
 assert.deepEqual(await stage.locator('.doc-numbering i').allTextContents(),['01','02']);
 assert.equal(await stage.locator('[data-op=template]').count(),0);
 await act('preview');assert.match(await find('.doc-readable').innerText(),/第二段/);

 await act('preview');await act('doc',1);
 await act('tick',1);await act('tick',2);
 assert.match(await find('.doc-pack').innerText(),/全部完成/);
 await act('lines');await field('line').fill('备用胶卷');await field('line').press('Enter');
 await act('removeLine',3);await act('undoLine');await act('lines');
 await act('doc',2);await act('span',3);await act('pictures');await act('pickPhoto',1);
 await field('caption').fill('海风吹过白帆');
 await act('pictures');await act('pickPhoto',2);
 assert.equal(await field('caption').inputValue(),'拱门投下的影子');
 await act('pictures');await act('pickPhoto',1);
 await act('preview');assert.equal(await stage.locator('.doc-grid').count(),0);
 assert.match(await find('.doc-picture figcaption').innerText(),/海风吹过白帆/);
 await act('copy');assert.match(await copied(),/图注 · 海风吹过白帆/);
 await act('doc',1);await pressed('tick',2);
 await act('copy');assert.match(await copied(),/- \[x\] 空白手册\n- \[ \] 备用胶卷/);
 await act('preview');await act('doc',2);await pressed('span',3);
 assert.equal(await field('caption').inputValue(),'海风吹过白帆');
 await field('body').fill('\n标题前的空行也要保留。\n\n第二段');
 await act('bold');
 assert.equal(await field('body').inputValue(),'\n标题前的空行也要保留。\n\n第二段');

 await open('notion');
 await act('new');
 await field('body').fill('第一段\n\n第二段\n\n第三段');
 await field('body').evaluate(el=>el.setSelectionRange(0,2));
 await find('.doc-grip').press('ArrowDown');
 assert.equal(await field('body').inputValue(),'第二段\n\n第一段\n\n第三段');
 await find('.doc-grip').press('ArrowUp');
 await find('.doc-grip').press('Escape');
 assert.equal(await field('body').inputValue(),'第一段\n\n第二段\n\n第三段');
 assert.ok(await field('body').evaluate(el=>document.activeElement===el));
 await open('figma');
 const fg=key=>find('[data-choice="'+key+'"]');
 if(width<500){
  // Tap a tool immediately after a touch drag. Edge may omit the native click.
  const device=await p.context().newCDPSession(p);
  const finger=(type,x,y)=>device.send('Input.dispatchTouchEvent',{type,touchPoints:/End|Cancel/.test(type)?[]:[{x,y,id:3}]});
  const center=node=>node.evaluate(n=>{
   const r=n.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
   if(!n.contains(document.elementFromPoint(x,y)))throw Error('Figma control is covered');
   return [x,y];
  });
  try{
   const tool=fg('rotate'),corner=find('.fg-selection [data-corner="2"]');
   await tool.evaluate(n=>{
    n.scrollIntoView({block:'center',behavior:'instant'});
    window.rotationTaps=0;
    n.addEventListener('click',()=>window.rotationTaps++);
   });
   const [x,y]=await center(corner),[rx,ry]=await center(tool);
   await finger('touchStart',x,y);
   for(let j=1;j<=5;j++)await finger('touchMove',x-3*j,y-4*j);
   await finger('touchEnd');
   await p.touchscreen.tap(rx,ry);
   assert.equal(await tool.getAttribute('aria-pressed'),'true');
   assert.ok(Number(await find('[data-adjust=w]').inputValue())<280);
   await choose('move');
   await finger('touchStart',rx,ry);await finger('touchCancel');
   await finger('touchStart',rx,ry);await finger('touchMove',rx+12,ry);await finger('touchEnd');
   assert.equal(await tool.getAttribute('aria-pressed'),'false');
   assert.equal(await p.evaluate(()=>window.rotationTaps),1);
   await choose('undo');
  }finally{await device.detach()}
 }
 if(width<500)await choose('pane:2');
 await choose('shape:1');
 assert.equal(await fg('layer:0').textContent(),'四色圆');
 await click(fg('object:1'));
 assert.equal(await fg('layer:1').getAttribute('aria-pressed'),'true');
 const textLines=find('.fg-paper').locator('svg>g:last-child text');
 if(width>=500){
  await p.setViewportSize({width:875,height:405});
  await choose('text');
  const inFrame=el=>el.evaluate(n=>{
   const page=n.closest('.study-body').getBoundingClientRect(),r=n.getBoundingClientRect();
   return r.top>=page.top-1&&r.bottom<=page.bottom+1;
  });
  assert.ok(await inFrame(find('[data-adjust=title]')),'title input in short window');
  assert.ok(await inFrame(textLines.first()),'edited title in short window');
  await p.setViewportSize({width,height});
 }
 for(const title of ['第七回 FORM、色与形的共舞','杭州设计周「光与形」展览','平面设计双年展（夏季篇）','👩🏻‍💻'.repeat(12)]){
  await find('[data-adjust=title]').fill(title);
  const lines=await textLines.allTextContents();
  assert.equal(lines.join('').replace(/\s/g,''),title.replace(/\s/g,''));
  for(const line of lines){
   assert.doesNotMatch(line,/^[\p{Pe}\p{Pf}、，。！？：]|[\p{Ps}\p{Pi}]$/u);
   if(title.startsWith('👩'))assert.match(line,/^(?:👩🏻‍💻)+$/u);
  }
 }
 const longTitle='海浪与城市 · TIDE & FORM 2026 | 厦门视觉设计展';
 await find('[data-adjust=title]').fill(longTitle);
 await choose('type:2');
 assert.ok(await textLines.count()>=2);
 assert.equal((await textLines.allTextContents()).join('').replace(/\s/g,''),longTitle.replace(/\s/g,''));
 if(width<500)await choose('pane:1');
 await choose('visible:0');
 assert.ok(await fg('object:0').isHidden());
 await choose('undo');assert.ok(await fg('object:0').isVisible());
 await choose('proof');assert.ok(await find('.fg-selection').isHidden());
 await choose('edit');
 // Keep the common poster gestures, export and preview checks in the lab.
 await click(p.locator('#detail [data-experience="figma"]'));
 stage=p.locator('#lab .pd-app');await stage.waitFor();
 await act('shape',1);
 const paper=find('.poster-paper svg');
 await paper.evaluate(el=>el.scrollIntoView({block:'center'}));
 const grip=await find('[data-transform=scale]').boundingBox();
 const circle=await find('[data-transform=turn]').boundingBox();
 const cx=circle.x+circle.width/2,cy=circle.y+circle.height/2;
 const drag=async(x,y,tx,ty)=>{
  await p.mouse.move(x,y);await p.mouse.down();
  await p.mouse.move(tx,ty,{steps:5});await p.mouse.up();
 };
 const x=grip.x+grip.width/2,y=grip.y+grip.height/2;
 await drag(x,y,x+(cx-x)*.35,y+(cy-y)*.35);
 assert.ok(Math.abs(Number(await field('scale').inputValue())-62)<=2);
 const r=circle.width*.2;
 await drag(cx+r,cy,cx+r,cy+r);
 assert.ok(Math.abs(Number(await field('turn').inputValue())-45)<=2);
 const pivot=await find('[data-transform=move]').boundingBox();
 const px=pivot.x+pivot.width/2,py=pivot.y+pivot.height/2;
 await drag(px,py,px+18,py-14);
 const board=find('.poster-paper');
 const offset=()=>p.evaluate(()=>[session().dx,session().dy]);
 const [dx,dy]=await offset();
 assert.ok(dx>0&&dy<0);
 await board.press('ArrowRight');
 assert.deepEqual(await offset(),[dx+1,dy]);
 await act('visible');
 const restore=await button('restore').boundingBox(),work=await paper.boundingBox();
 assert.ok(restore.y>=work.y+work.height);
 await act('restore');
 assert.equal(await stage.locator('[data-transform=scale]').count(),4);
 await field('title').fill('夏季 & Tide');
 await act('type',2);
 await pressed('type',2);
 const angle=await field('turn').inputValue();
 if(width<500){
  const mini=find('.poster-mini svg');
  assert.ok(await mini.isVisible());
  assert.equal(await mini.locator('text').last().textContent(),'夏季 & Tide');
  await act('sample');await act('adjust');
  assert.equal(await field('turn').inputValue(),angle);
 }
 await act('proof');
 assert.equal(await stage.locator('[data-transform]').count(),0);
 assert.equal(await find('.poster-proof text:last-child').textContent(),'夏季 & Tide');
 const [file]=await Promise.all([p.waitForEvent('download'),act('export')]);
 const chunks=[];
 for await(const chunk of await file.createReadStream())chunks.push(chunk);
 const svg=Buffer.concat(chunks).toString();
 assert.ok(svg.includes('rotate('+angle+')'));
 assert.ok(svg.includes('translate('+(201+dx)+' '+(219+dy)+')'));
 assert.match(svg,/Georgia/);assert.match(svg,/夏季 &amp; Tide/);
 await act('edit');await pressed('type',2);
 assert.equal(await field('turn').inputValue(),angle);
 assert.doesNotMatch(svg,/data-transform|#0079e8/);

 // These files also have to parse as standalone XML, outside an HTML page.
 if(width>500)assert.deepEqual(await p.evaluate(()=>{
  const parser=new DOMParser(),errors=[];
  for(const [id] of designs){
   const item=byId.get(id);
   for(let n=0;n<4;n++){
    const source=posterSVG({title:'Form & 色彩',shape:n,palette:n,scale:100,turn:36,visible:true},item);
    const doc=parser.parseFromString(source,'image/svg+xml');
    if(doc.querySelector('parsererror')||doc.querySelector('text:last-child')?.textContent!=='Form & 色彩')errors.push([id,n]);
   }
  }
  return errors;
 }),[]);

 await open('duo');
 assert.equal(await find('[data-choice=check]').isDisabled(),true);
 const sentence=()=>stage.locator('[data-choice^="undo:"]').allTextContents();
 for(const i of [3,1,6])await choose('pick:'+i);
 assert.deepEqual(await sentence(),['This','is','an']);
 await choose('undo:6');
 assert.equal(await find('[data-choice="pick:6"]').innerText(),'an');
 for(const i of [4,5,0])await choose('pick:'+i);
 assert.deepEqual(await sentence(),['This','is','a','green','apple']);
 assert.equal(await stage.locator('.duo-slot').count(),5);
 await choose('check');
 assert.equal(await find('[role=progressbar]').getAttribute('aria-valuenow'),'1');
 assert.ok(await find('[data-choice=next]').isVisible());
 // A second tap at the same position belongs to the submission until the double-tap ends.
 await find('[data-choice=next]').dispatchEvent('click',{detail:2});
 assert.match(await find('.duo-prompt').textContent(),/青苹果/);
 assert.match(await find('.duo-result').innerText(),/This is a green apple/);
 if(width<500)await p.waitForTimeout(550);
 await choose('next');
 assert.match(await find('.duo-prompt').textContent(),/香蕉/);
 // The shared design quiz remains available when the same theme is used in the lab.
 await click(p.locator('#detail [data-experience="duo"]'));
 stage=p.locator('#lab .pd-app');await stage.waitFor();
 const answer=async n=>{await act('answer',n);await act('next')};
 await act('answer',0);
 assert.match(await find('.quiz-why').innerText(),/玻璃拟态靠透光/);
 for(const edge of [1,0,2]){
  await act('sample',edge);await pressed('sample',edge);
  assert.equal(await find('.lesson-specimen').getAttribute('data-edge'),String(edge));
 }
 await act('next');await act('answer',0);await act('sample',1);
 assert.equal(await stage.locator('.lesson-prices strong').count(),3);
 await act('sample',2);await act('slide',1);
 assert.match(await find('.lesson-prices').innerText(),/36/);
 await act('next');await act('answer',1);await act('sample',1);
 assert.match(await find('.lesson-contrast').innerText(),/山间夜屋/);
 await act('next');await act('answer',1);await act('undo');
 assert.match(await find('.lesson-snack').innerText(),/已恢复/);
 await act('undo');assert.match(await find('.lesson-snack').innerText(),/已删除/);await act('next');
 assert.equal(await stage.locator('details.pd-review.is-wrong').count(),2);
 await act('retry');await answer(1);await answer(2);
 assert.match(await find('.pd-results').innerText(),/答对 4 \/ 4 题/);
 assert.equal(await stage.locator('details.pd-review.is-right').count(),4);

 await open('linear');
 const owner=find('[data-task=owner]'),priority=find('[data-task=priority]');
 const old=await owner.innerText(),firstLevel=await priority.innerText();
 await click(owner);await click(priority);
 assert.notEqual(await owner.innerText(),old);assert.notEqual(await priority.innerText(),firstLevel);
 await find('.issue-row').press('ArrowDown');
 assert.equal(await find('.issue-row[aria-pressed=true]').getAttribute('data-id'),'2');
 const task=(name,id)=>click(find('[data-task="'+name+'"]'+(id==null?'':'[data-id="'+id+'"]')));
 await task('layout','list');
 await task('inspect',3);
 const pair=stage.locator('.task-pair'),ratios=()=>pair.locator('b').allTextContents();
 const beforeInk=await ratios();
 assert.equal(beforeInk.length,2);
 assert.ok(beforeInk.every(value=>value.endsWith('∶1')&&parseFloat(value)>=4.5));
 await find('[data-note="3"]').fill('核对配色');
 await task('compare-ink',3);
 assert.match(await find('.task-palette strong').innerText(),/主按钮/);
 assert.notDeepEqual(await ratios(),beforeInk);
 assert.equal(await find('[data-note="3"]').inputValue(),'核对配色');
 await task('compare-ink',3);assert.deepEqual(await ratios(),beforeInk);
 await task('inspect',3);
 await task('add');await task('group',2);
 await find('.task-form input').fill('确认配色');
 await find('.task-form input').press('Enter');
 const added=find('.task-entry:has-text("确认配色")');
 assert.ok((await added.textContent()).includes('视觉'));
 await click(added.locator('[data-task=inspect]'));
 await added.locator('textarea').fill('核对焦点');
 const category=added.locator('[data-category="3"]');
 await click(category);
 assert.equal(await category.getAttribute('aria-pressed'),'true');
 assert.equal(await added.locator('.task-tag').innerText(),'协作');
 await click(added.locator('[data-phase="1"]'));assert.equal(await added.locator('.task-state').innerText(),'进行中');
 const label=await added.locator('.task-tag').boundingBox(),state=await added.locator('.task-state').boundingBox(),tools=await added.locator('.task-opt').boundingBox();
 assert.ok(label.x+label.width<=state.x&&state.x+state.width<=tools.x);
 if(width<500){
  assert.ok(Math.abs(label.y-state.y)<9);
  const title=await added.locator('.task-inspect').boundingBox();
  assert.ok(title.y+title.height<=tools.y+1);
 }
 await click(added.locator('[data-task=delete]'));assert.ok(await find('.task-snack').isVisible());
 assert.equal(await added.count(),0);await task('restore');
 assert.equal(await added.locator('[data-task=inspect]').getAttribute('aria-expanded'),'true');
 assert.equal(await added.locator('[data-task=inspect]:focus').count(),1);
 assert.equal(await added.locator('textarea').inputValue(),'核对焦点');
 assert.equal(await added.locator('.task-tag').innerText(),'协作');
 assert.equal(await added.locator('.task-state').innerText(),'进行中');
 console.log(width,'Drafts, SVG transforms, practice and task recovery passed');

 await open('cassette');
 await act('track',0);await act('repeat');await pressed('repeat');
 await act('parts');await act('cue',2);await pressed('cue',2);
 assert.equal(await button('cue',2).locator('time').textContent(),'00:16');
 await act('play');await field('position').press('End');await pressed('cue',3);
 await field('position').press('Home');await pressed('cue',0);await act('parts');
 for(const thumb of await stage.locator('.pd-queue .pd-media-thumb').all()){
  const box=await thumb.boundingBox();assert.ok(Math.abs(box.width-box.height)<1);
 }
 await field('caption').fill('开场的低音');await field('caption').press('Enter');
 await act('favorite');await act('filter',1);await act('collect',2);
 assert.equal(await stage.locator('[data-op=track]').count(),2);
 await act('track',0);assert.match(await find('.pd-listen').innerText(),/开场的低音/);
 await act('listen',0);await p.waitForFunction(()=>Number(document.querySelector('#detail [data-field=position]').value)>0);
 await act('play');await act('skip',1);await pressed('track',2);
 assert.doesNotMatch(await find('.pd-listen').innerText(),/开场的低音/);

 await open('twitch','cheer');
 {
  const discussion=find('.tw-log'),mine=discussion.locator('.tw-mine'),time=find('[data-adjust=position]'),msg=find('[data-adjust=message]');
  const latest=find('.tw-latest'),offset=()=>discussion.evaluate(el=>el.scrollTop);
  assert.equal(await mine.count(),1);
  assert.match(await mine.innerText(),/00:00.*我.*好镜头！/s);
  assert.match(await find('.tw-cheer').innerText(),/1/);
  await choose('program');
  for(const [i,at,photo] of [[1,16,'水花'],[2,28,'斑马线'],[3,40,'橱窗'],[0,0,'街角']]){
   await choose('part:'+i);
   assert.equal(await time.inputValue(),String(at));
   const active=find('.tw-program [aria-pressed=true]');
   assert.equal(await active.getAttribute('data-choice'),'part:'+i);
   assert.match(await find('.tw-player .tw-still').getAttribute('aria-label'),new RegExp(photo));
   assert.equal(await active.locator('.tw-still').getAttribute('data-photo'),await find('.tw-player .tw-still').getAttribute('data-photo'));
  }
  await choose('program');await time.press('Home');
  await msg.fill('雨后的光');await msg.press('Enter');
  assert.match(await mine.last().innerText(),/00:00.*雨后的光/s);
  await time.press('End');await click(mine.last().locator('button'));
  assert.equal(await time.inputValue(),'0');
  assert.ok(await find('.tw-marker').isVisible());
  assert.equal(await mine.last().locator('[data-replaying]').count(),1);
  await choose('back');assert.equal(await time.inputValue(),'48');
  assert.ok(await find('.tw-marker').isVisible());
  assert.equal(await discussion.locator('[data-replaying]').count(),0);
  await time.press('Home');await choose('play');
  await p.waitForFunction(()=>Number(document.querySelector('#detail [data-adjust=position]').value)>0);
  await choose('play');
  const frozen=await time.inputValue();
  for(let i=0;i<10;i++){await msg.fill('雨夜里的灯光 '+i);await msg.press('Enter')}
  await msg.fill('留住这条草稿');
  await discussion.press('Home');assert.equal(await offset(),0);
  await discussion.press('ArrowDown');const y=await offset();assert.ok(y>0);
  await choose('cheer');
  assert.equal(await msg.inputValue(),'留住这条草稿');
  assert.equal(await offset(),y);assert.match(await latest.innerText(),/1 条新消息/);
  await msg.press('Enter');
  assert.equal(await offset(),y);assert.match(await latest.innerText(),/2 条新消息/);
  await choose('undo');assert.match(await latest.innerText(),/1 条新消息/);
  await choose('latest');assert.ok(await latest.isHidden());
  assert.ok(await discussion.evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop<=2));
  assert.match(await mine.last().innerText(),/好镜头！/);
  assert.equal(await time.inputValue(),frozen);
 }

 await open('red');
 const visibleInGuide=el=>el.evaluate(node=>{
  const box=node.getBoundingClientRect(),dialog=node.closest('#detail');
  return box.top>=dialog.querySelector('.dialog-top').getBoundingClientRect().bottom-1&&box.bottom<=dialog.getBoundingClientRect().bottom+1;
 });
 const lastPhoto=stage.locator('.post-wall .post-tile').last();
 await click(lastPhoto);
 assert.ok(await visibleInGuide(button('back')));
 await act('back');
 assert.ok(await lastPhoto.evaluate(el=>el===document.activeElement));
 assert.ok(await visibleInGuide(lastPhoto));
 if(width>980)assert.ok(await visibleInGuide(p.locator('#detail .study-points')));
 await act('filter',1);
 const paired=stage.locator('.post-pair .post-tile');
 assert.equal(await paired.count(),2);
 assert.equal(await stage.locator('.post-ribbon button').count(),10);
 assert.ok(await paired.evaluateAll(items=>items.every(el=>{
  const head=el.closest('.pd-app').querySelector('.pd-bar');
  return el.getBoundingClientRect().top-head.getBoundingClientRect().bottom<36;
 })));
 await act('matchTone','0-3');await pressed('tone',3);
 assert.equal(await find('.post-swatch code').textContent(),'#787B28');
 await act('tone',4);await act('back');
 assert.ok(await button('matchTone','0-4').evaluate(el=>el===document.activeElement));
 await act('mark',3);await act('mark',0);await act('filter',2);
 assert.equal(await stage.locator('.post-ribbon button').count(),10);
 await act('matchTone','3-2');await pressed('tone',2);
 assert.equal(await find('.post-swatch code').textContent(),'#F78903');
 await act('mark',3);await act('back');
 assert.equal(await paired.count(),0);
 assert.ok(await button('filter',2).evaluate(el=>el===document.activeElement));
 await act('mark',0);
 assert.ok(await button('filter',2).evaluate(el=>el===document.activeElement));
 await act('filter',0);
 await act('post',0);await act('mark',0);
 await field('reply').fill('窗边的座位');await field('reply').press('Enter');
 await act('back');await act('filter',2);
 assert.equal(await find('.post-single .post-extract p').textContent(),'窗边的座位');
 await act('post',0);assert.ok(await find('.post-comments').isVisible());

 const reply=field('reply');
 await act('replyTo',0);
 assert.equal(await reply.getAttribute('aria-label'),'回复 伍野');
 await reply.fill('窗台');await reply.press('Shift+Enter');await reply.pressSequentially('<b>14</b>');
 assert.equal(await reply.inputValue(),'窗台\n<b>14</b>');await reply.press('Enter');
 assert.equal(await stage.locator('.post-reply.is-mine').count(),2);
 assert.equal(await stage.locator('.post-reply:last-child p').textContent(),'@伍野 窗台\n<b>14</b>');
 assert.equal(await stage.locator('.post-reply p b').count(),0);
 await reply.fill('窗边有光');await act('editComment',1);
 assert.equal(await reply.inputValue(),'窗边的座位');
 await reply.fill('角落');await act('cancelComment');
 assert.equal(await reply.inputValue(),'窗边有光');
 await act('editComment',1);await reply.fill('靠窗的茶几');
 await reply.press('Enter');assert.equal(await reply.inputValue(),'窗边有光');
 assert.match(await find('.post-reply.is-mine').textContent(),/已编辑/);
 await act('editComment',1);await act('removeComment',1);
 assert.equal(await stage.locator('.post-reply.is-mine').count(),1);
 await act('restoreComment');assert.equal(await stage.locator('.post-reply.is-mine').count(),2);
 assert.equal(await find('.post-reply.is-mine p').textContent(),'靠窗的茶几');
 await act('photo');await act('tone',3);await pressed('tone',3);
 assert.equal(await find('.post-swatch code').textContent(),'#787B28');
 assert.equal(await find('.post-sample').evaluate(n=>n.style.left),'79%');
 await act('toneCopy');assert.equal(await copied(),'#787B28');
 await act('back');await act('filter',0);await act('post',2);await act('photo');
 assert.equal(await reply.inputValue(),'');
 await pressed('tone',0);await act('tone',4);await act('toneCopy');
 assert.equal(await copied(),'#FCBA7D');
 const picture=await find('.post-lightbox .lab-art').boundingBox();
 assert.ok(Math.abs(picture.width/picture.height-1.5)<.02);
 await act('back');await act('post',0);await act('photo');await pressed('tone',3);
 assert.equal(await reply.inputValue(),'窗边有光');

 // Undo restores the original row and focus, even outside the last screen of comments.
 for(const line of ['还有苔藓。','石板路也很漂亮。','光线是从西面来的吗？','下午几点拍的？','很喜欢这扇窗。']){
  await reply.fill(line);await reply.press('Enter');
 }
 const replies=find('.post-replies');
 assert.ok(await replies.evaluate(el=>el.scrollTop>el.clientHeight/2));
 const firstVisible=()=>find('.post-reply.is-mine').evaluate(el=>{
  const view=el.parentElement.getBoundingClientRect(),row=el.getBoundingClientRect();
  return row.top>=view.top&&row.bottom<=view.bottom;
 });
 await act('editComment',1);await reply.fill('靠窗的茶几\n下午的光刚刚好。');
 await replies.evaluate(el=>el.scrollTop=el.scrollHeight);
 await reply.press('Enter');assert.ok(await firstVisible());
 await act('editComment',1);await act('removeComment',1);await act('restoreComment');
 assert.ok(await firstVisible());
 assert.ok(await button('editComment',1).evaluate(el=>el===document.activeElement));
 assert.equal(await find('.post-reply.is-mine p').textContent(),'靠窗的茶几\n下午的光刚刚好。');

 await open('red');
 await act('filter',0);
 const order=await stage.locator('.post-wall [data-op=post]').evaluateAll(nodes=>nodes.map(el=>+el.dataset.key));
 assert.equal(order.length,6);
 for(const n of order)if(await button('mark',n).getAttribute('aria-pressed')!=='true')await act('mark',n);
 await act('filter',2);
 for(let n=5;n>=0;n--){
  await act('mark',order[n]);
  const active=n?button('post',order[n-1]):button('filter',2);
  assert.ok(await active.evaluate(el=>el===document.activeElement));
  assert.ok(await visibleInGuide(active));
 }
 assert.ok(await find('.post-discover').isVisible());

 await open('claude','preview');
 const request=find('[data-adjust=prompt]'),letter=find('.invite-letter');
 const invitation=async()=>(await letter.locator('h2,p').allTextContents()).join('\n\n');
 const firstDraft=await invitation();
 assert.match(firstDraft,/一起看场电影.*本周六 19:30.*梧桐里社区小院.*巷口的夏天.*邻居和孩子们/s);
 assert.equal(await request.inputValue(),'');
 await request.fill('缩短篇幅');await request.press('Shift+Enter');await request.pressSequentially('OK');
 assert.equal(await request.inputValue(),'缩短篇幅\nOK');
 await request.press('Enter');
 assert.ok(await visibleInGuide(letter));assert.ok(await visibleInGuide(request));
 const shorter=await invitation();
 assert.ok(shorter.length<firstDraft.length);assert.match(shorter,/本周六 19:30.*梧桐里社区小院.*邻居和孩子们/s);
 await choose('copy');assert.equal(await copied(),shorter);
 await request.fill('换成亲切的语气。');await choose('version:0');
 assert.equal(await invitation(),firstDraft);assert.equal(await request.inputValue(),'换成亲切的语气。');
 await choose('copy');assert.equal(await copied(),firstDraft);
 await choose('send');assert.match(await invitation(),/带上小板凳/);
 assert.equal(await stage.locator('.invite-versions button').count(),3);
 await request.fill('翻译成英文');await request.press('Enter');
 assert.ok(await visibleInGuide(find('#invite-error')));assert.equal(await request.inputValue(),'翻译成英文');
 await choose('edit');await find('[data-adjust=note1]').fill('');
 assert.ok(await find('[data-choice=save]').isDisabled());
 await find('[data-adjust=note1]').fill('测试地点');await p.keyboard.press('Escape');
 assert.equal(await request.inputValue(),'翻译成英文');assert.ok((await invitation()).includes('梧桐里社区小院'));
 await choose('edit');await find('[data-adjust=note1]').fill('桥边书屋');await choose('save');
 for(const index of [0,1,2]){
  await choose('version:'+index);
  assert.ok((await invitation()).includes('桥边书屋'));assert.ok(await visibleInGuide(letter));
  await choose('copy');assert.equal(await copied(),await invitation());
 }
 assert.ok(await letter.evaluate(b=>b.scrollHeight<=b.clientHeight+1&&b.scrollWidth<=b.clientWidth+1));
 await p.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('denied')};document.execCommand=()=>false});
 await choose('copy');
 const manual=find('.invite-manual textarea');
 assert.equal(await manual.inputValue(),await invitation());
 assert.ok(await manual.evaluate(el=>el===document.activeElement&&el.selectionStart===0&&el.selectionEnd===el.value.length));
 const message=field('message'),scroll=find('.chat-scroll');
 await open('soft-glow');
 await act('room',0);await act('headline',20);
 assert.equal(await find('.chat-headline strong').evaluate(el=>getComputedStyle(el).fontSize),'20px');
 await click(find('.chat-palette button'));
 assert.match(await copied(),/^#[a-f0-9]{6}$/i);
 assert.equal(await stage.locator('.glow-proofs button').count(),2);
 await message.fill('我选小一档');await message.press('Enter');
 await act('headline',24);
 assert.match(await find('.glow-quote').innerText(),/A · 20px/);
 assert.equal(await find('.chat-headline strong').evaluate(el=>getComputedStyle(el).fontSize),'24px');
 await act('room',1);await act('room',0);await pressed('headline',24);
 assert.match(await find('.glow-quote').innerText(),/A · 20px/);
 await act('headline',20);await act('room',1);
 await act('meeting');assert.match(await copied(),/16:30 · 青园站/);
 await message.fill('先看展，再去海边吧。');await message.press('Enter');
 assert.match(await find('.chat-then').innerText(),/14:35/);
 const draft='我把改好的时间也记到日历上。';
 await message.fill(draft);
 const labAct=(op,key)=>click(p.locator('#lab .pd-app [data-op="'+op+'"]'+(key==null?'':'[data-key="'+key+'"]')).first());
 const backToMessage=async()=>{
  await click(p.locator('#lab [data-lab=conversation]'));await stage.waitFor();
  assert.equal(p.url(),url+'#demo/soft-glow');
 };
 await act('share','tickets');
 await labAct('time',2);await labAct('reserve');await backToMessage();
 assert.match(await find('.chat-then').innerText(),/17:05/);
 assert.equal(await message.inputValue(),draft);
 await act('share','guide');
 assert.match(await p.locator('#lab .pd-guide .pd-stack').innerText(),/玻璃美术馆/);
 await labAct('leg',2);await backToMessage();
 assert.equal(await message.inputValue(),draft);
 await act('clear');assert.equal(await message.inputValue(),'');
 await act('recover');assert.equal(await message.inputValue(),draft);
 assert.match(await find('.chat-then').innerText(),/17:05/);
 await act('room',0);await pressed('headline',20);
 await act('room',2);await act('overprint');
 await act('share','journal');
 assert.match(await p.locator('#lab .pd-story').innerText(),/一艘白帆的距离/);
 await labAct('save');await backToMessage();
 assert.equal(await find('.chat-cover').getAttribute('data-overlay'),'true');
 await act('room',1);assert.equal(await message.inputValue(),draft);
 assert.ok(await scroll.evaluate(b=>b.scrollWidth<=b.clientWidth+1));
 await open('discord','heart');
 const likes=()=>button('reaction',0).innerText();
 await pressed('reaction',0);assert.equal(await likes(),'3');
 await message.fill('周六带三脚架');
 await act('room',0);assert.equal(await likes(),'2');
 await act('room',1);assert.equal(await message.inputValue(),'周六带三脚架');
 await act('clear');assert.equal(await likes(),'2');
 await act('recover');await pressed('reaction',0);assert.equal(await likes(),'3');
 await act('reaction',0);assert.equal(await likes(),'2');
 assert.deepEqual(errors,[]);assert.equal(opened.length,23);
 assert.equal(new Set(opened).size,22);
 assert.equal(opened.filter(id=>id==='red').length,2);
 console.log(width,'Listening notes, timed comments, saved post, invitation drafts, chat history and linked conversations passed');
 await p.close();
}

(async()=>{
 const b=await launch();
 try{
  await review(b,1440,950);
  await review(b,390,844);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
