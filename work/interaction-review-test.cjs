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
 let count=0;
 async function open(id,coverAction){
  stage=guide;
  await p.goto('about:blank');
  await p.goto(url);
  if(coverAction)await click(p.locator('#gallery [data-card="'+id+'"] [data-act="'+coverAction+'"]'));
  await click(p.locator('#gallery .study-open[data-open="'+id+'"]'));
  await stage.waitFor();
  assert.equal(p.url(),url+'#demo/'+id);
  count++;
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
 await choose('next');await choose('mark');await choose('size:2');
 await find('[data-choice="size:2"]').press('ArrowDown');
 assert.match(await find('.focus-paragraph').innerText(),/第 3 /);
 await choose('resume');assert.match(await find('.focus-paragraph').innerText(),/第 2 .*已标记/);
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
 await choose('pickup');await choose('car');await choose('step');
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

 await open('skeuo-dark');
 const knob=find('.lamp-dimmer'),brightness=field('level');
 await knob.evaluate(e=>e.scrollIntoView({block:'center'}));
 const k=await knob.boundingBox(),at=(x,y)=>[k.x+x*k.width,k.y+y*k.height];
 await p.mouse.move(...at(.5,.1));await p.mouse.down();
 assert.equal(await brightness.inputValue(),'51');
 await p.mouse.move(...at(.9,.5),{steps:8});await p.mouse.move(...at(.7,.95),{steps:6});
 await p.mouse.move(...at(.4,.95),{steps:6});await p.mouse.up();
 assert.equal(await brightness.inputValue(),'100');
 assert.equal(await find('.pd-level').textContent(),'100%');
 assert.equal(await find('.pd-lamp').evaluate(el=>el.style.getPropertyValue('--power')),'1');
 await act('power');await brightness.press('Home');
 assert.equal(await find('.pd-level').textContent(),'1%');
 assert.equal(await find('.pd-lamp').evaluate(el=>el.style.getPropertyValue('--power')),'0');
 await act('power');assert.equal(await brightness.getAttribute('aria-valuetext'),'1%');
 assert.equal(await find('.pd-lamp').evaluate(el=>el.style.getPropertyValue('--power')),'0.01');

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
 await field('title').fill('实时修改');
 assert.equal(await find('.doc-live h2').textContent(),'实时修改');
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

 await open('figma');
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

 await open('twitch');
 await act('cheer');assert.match(await find('.film-cheer').innerText(),/129/);
 await field('position').press('Home');
 await field('caption').fill('雨后的光');await field('caption').press('Enter');
 await field('position').press('End');await act('replay',0);
 assert.equal(await field('position').inputValue(),'0');
 assert.equal(await find('.pd-bullet').textContent(),'雨后的光');
 await act('track',2);await act('frames');await act('chapter',2);
 assert.equal(await field('position').inputValue(),'6');
 assert.equal(await find('.pd-viewfinder .lab-art').getAttribute('aria-label'),'橙色台灯');
 await act('track',3);assert.match(await button('track',2).innerText(),/续看 · 00:06/);
 await act('track',2);await pressed('chapter',2);
 await field('position').press('End');await pressed('chapter',5);
 assert.equal(await button('track',2).locator('.lab-art').getAttribute('style'),await find('.pd-viewfinder .lab-art').getAttribute('style'));
 await act('track',3);await act('track',2);await pressed('chapter',0);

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

 await open('claude');
 await act('seed',0);await act('seed',1);
 await click(find('.chat-history summary'));
 assert.ok(await find('.chat-history .chat-palette.is-named').isVisible());
 await click(find('.chat-history summary'));
 const message=field('message');
 await message.fill('字体怎么选');await message.press('Shift+Enter');await message.pressSequentially('CSS');
 assert.equal(await message.inputValue(),'字体怎么选\nCSS');
 await message.press('Enter');
 const latest=find('.chat-scroll>.theirs:last-child');
 assert.equal(await latest.locator('.chat-types>span').count(),3);
 const scroll=find('.chat-scroll');
 assert.ok(await scroll.evaluate(b=>b.scrollHeight<=b.clientHeight+1));
 await click(latest.locator('[data-op=types]'));
 const css=await copied();assert.match(css,/\.style-caption/);assert.doesNotMatch(css,/字体怎么选/);
 assert.equal((css.match(/font-weight:/g)||[]).length,3);
 await open('soft-glow');
 await act('room',0);await act('headline',20);
 assert.equal(await find('.chat-headline strong').evaluate(el=>getComputedStyle(el).fontSize),'20px');
 await click(find('.chat-palette button'));
 assert.match(await copied(),/^#[a-f0-9]{6}$/i);
 await act('room',1);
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
 assert.deepEqual(errors,[]);assert.equal(count,22);
 console.log(width,'Listening notes, timed comments, saved post, type samples, chat history and linked conversations passed');
 await p.close();
}

(async()=>{
 const b=await launch();
 try{
  await review(b,1440,950);
  await review(b,390,844);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
