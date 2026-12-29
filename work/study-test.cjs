const assert=require('node:assert/strict');
const {launch,prep,readArtwork,url}=require('./common.cjs');
const {categories,total}=require('./expected.cjs');

async function checkGallery(p){
 await p.click('[data-view=list]');
 for(const width of [1440,940,760,581,580,390,355,320]){
  await p.setViewportSize({width,height:840});
  const report=await p.evaluate(()=>{
   const all=$$('#gallery .demo-card:has(.study-open)');
   const invalid=all.filter(el=>{
    const cover=$('.cover',el).getBoundingClientRect(),buttons=$('.card-buttons',el).getBoundingClientRect();
    return el.scrollWidth>el.clientWidth+1||cover.width<110||cover.height<65||buttons.left<cover.right-1||buttons.right>el.getBoundingClientRect().right+1;
   });
   return [all.length,invalid.map(el=>el.dataset.card)];
  });
  assert.deepEqual(report,[total,[]],'List view at '+width);
 }
 await p.click('[data-view=grid]');
 const issues=await p.evaluate(()=>{
  const bad=[];
  const phaseIcons=['Circle','CircleDot','CircleCheck'].map(name=>{
   const el=document.createElement('div');el.innerHTML=ic(name);return el.firstElementChild;
  });
  for(const item of byId.values()){
   if(!item.design||item.design.original)continue;
   const scene=item.design.scene;
   if(!['tasks','notes','wallet'].includes(scene))continue;
   const frame=document.createElement('div');
   for(let step=0;step<sceneSamples[scene].count;step++){
    frame.innerHTML=miniProduct(item,step);
    const n=previewIndex(item,step);
    if(scene==='tasks'&&$$('.mc-tasks>button[data-phase]',frame).length!==3)bad.push([item.id,step,'missing tasks']);
    if(scene==='tasks')for(const row of $$('.mc-tasks>button[data-phase]',frame)){
     const task=initialTasks.find(t=>t.title===$('b',row).textContent);
     if(!task||+row.dataset.previewTask!==task.id||row.dataset.phase!==String(task.status)||$('span',row).textContent!==statusNames[task.status]||
       !$('svg',row).isEqualNode(phaseIcons[task.status]))bad.push([item.id,step,'wrong phase']);
    }
    if(item.id==='notepaper'){
     const rows=$$('.bake-grams span',frame).map(el=>el.textContent);
     const first=[0,2,6][n],recipe=instances.get(item.id).ingredients.slice(first,first+2);
     if(rows.length!==2||recipe.some(([name,g],i)=>rows[i]!==name+g+' g')||
      $('.bake-index [aria-pressed=true]',frame)?.dataset.act!=='pick-'+n)bad.push([item.id,step,'wrong recipe']);
    }else if(scene==='notes'&&!noteSeeds[n][2].startsWith($('.mc-excerpt',frame).textContent.replace(/…$/,'')))bad.push([item.id,step,'wrong note']);
    if(scene==='wallet'){
     const expected=item.id==='bloom-glass'?'5 GB':'¥'+numeric(readAccount(n).total);
     if($('.mc-wallet strong',frame).textContent!==expected)bad.push([item.id,step,'wrong amount']);
     if(item.id==='bloom-glass'&&!frame.textContent.includes(['东京','首尔','新加坡'][step]))bad.push([item.id,step,'wrong destination']);
    }
   }
  }
  return bad;
 });
 assert.deepEqual(issues,[]);
 console.log('List layouts at eight widths and cover data passed');
}

async function checkGuides(p){
 const counts=await p.evaluate(()=>{
  const guides=[...styleNotes.values()];
  return [designs.size,guides.length,$$('#gallery [data-group=visual] .study-open').length,...['lead','caution','transfer'].map(k=>new Set(guides.map(g=>g[k])).size),
    new Set(guides.flatMap(g=>g.notes.map(n=>n.text))).size];
 });
 assert.deepEqual(counts,[...Array(6).fill(categories.visual),categories.visual*3]);
 for(const width of [1440,390,320,940]){
  await p.setViewportSize({width,height:900});
  const report=await p.evaluate(width=>{
   const errors=[];
   const selector='.study-nav,.study-body,.study-heading,.dialog-top,.study-case,.study-preview,.study-tools,.study-stage,.study-points,.study-caption,.study-scale,.study-spec,.study-types,.study-type-grid,.study-type,.study-swatches button,.study-code,.study-surface,.study-cover,.study-context,.study-row,.pd-app,.pd-frame,.pd-bar,.pd-stack,.pd-tabs,.pd-queue,.pd-rows,.chat-window,.task-page,.task-toolbar,.task-entry,.task-phases';
   let points=0;
   for(const [id,design] of designs){
    const check=(valid,msg)=>{if(!valid)errors.push([id,msg])};
    sessions.clear();
    openDetail(id,null,false);
    const note=styleNotes.get(id);
    check(studyItem.id===id&&activeScene()===design.scene,'wrong product');
    check(note.other!==design.scene&&$('[data-transfer]',detail).dataset.transfer===note.other,'transfer');
    const compare=$('.study-tools [data-use-theme]',detail);
    check(compare.dataset.useTheme===id,'compare in current scene');
    const label=document.createRange();
    label.selectNodeContents(compare.firstChild);
    check(label.getClientRects().length===1,'comparison label on one line');
    const named=$('.study-links [data-experience]',detail).dataset;
    check(named.experience===id&&named.targetScene===design.scene,'open named scene');
    check(!/undefined|NaN|\[object Object\]/.test(detail.textContent),'invalid text');
    check($$('.study-scale span b',detail).length===6,'measurements');
    const lines=$$('.study-type p',detail);
    check(lines.length===3&&lines.every(el=>el.style.fontFamily&&el.style.fontSize&&el.style.fontWeight),'type samples');
    check(lines[0]?.style.fontFamily===getComputedStyle($(typeSamples[design.scene][1],detail)||$('.study-stage h2,.study-stage h3,.study-stage .pd-name b',detail)).fontFamily,'heading family');
    check($$('.study-swatches button',detail).every((el,i)=>el.dataset.copy===design.colors[i]),'color mapping');
    check($$('.study-ratios b',detail).every(b=>parseFloat(b.textContent)>=4.5),'base contrast');
    check(!$$('[data-point]:disabled',detail).length,'unavailable first annotation');
    for(const button of $$('[data-point]',detail)){
     button.click();
     const hit=$('[data-marked]',detail);
     check(hit&&hit.matches(note.notes[+button.dataset.point].selector)&&hit.clientWidth>0&&hit.clientHeight>0,'point '+button.dataset.point);
     check($$('[data-marked]',detail).length===1,'multiple highlights');
     const mark=$('.study-mark',detail);
     check(mark&&mark.clientWidth&&mark.clientHeight&&getComputedStyle(mark).pointerEvents==='none','non-blocking marker');
     check($('.study-caption',detail).textContent.includes(note.notes[button.dataset.point].text),'caption');
     points++;
    }
    for(const el of [detail,...$$(selector,detail)]){
     if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)errors.push([id,el.className,el.clientWidth,el.scrollWidth]);
    }
    if(width===1440){
     const css=recipeCSS(),html=recipeMarkup(),brief=designBrief(studyItem);
     check(!/url\(|file:|undefined|\bNaN\b|[a-z]:[\\/]/i.test(css),'invalid standalone CSS');
     check(design.colors.every(color=>css.includes(color)),'missing role');
     const sheet=new CSSStyleSheet();sheet.replaceSync(css);
     const card=[...sheet.cssRules].find(r=>r.selectorText==='.style-card');
     check(card?.style.getPropertyValue('background-color')&&card.style.getPropertyValue('color'),'style parsing');
     const dom=new DOMParser().parseFromString(html,'text/html');
     check(dom.querySelector('style').textContent.trim()===css.trim()&&!dom.querySelector('script,link,iframe'),'fragment');
     check(design.colors.every(c=>brief.includes(c))&&brief.includes('## 验收'),'skill design guidance');
     check(note.notes.every(n=>dom.body.textContent.includes(n.text)&&!brief.includes(n.text)),'separate example and skill');
     const transfer='- 迁移示例　'+note.transfer;
     check(brief.split('\n').includes(transfer)&&!brief.replace(transfer,'').includes(note.transfer),'unique transfer example in skill');
     check(!brief.includes('实例宽度')&&!brief.includes(scenes[design.scene][2])&&$('[data-skill]',detail).dataset.skill===id,'portable skill');
    }
   }
   closeDetail(false);
   return {width,points,errors};
  },width);
  assert.equal(report.points,categories.visual*3);
  assert.deepEqual(report.errors,[]);
  console.log(width,report.points,'linked annotations, role colors and layout passed');
 }
}

// Check the same transaction across both states. A plain white rectangle can still
// contain the right figures and pass layout and contrast checks.
async function glassReceipt(p,button){
 const row=button.locator('..');
 const style=()=>row.evaluate(el=>{
  const panel=getComputedStyle(el),icon=getComputedStyle(el.querySelector('.pd-ledger-icon'));
  return {radius:parseFloat(panel.borderTopLeftRadius),surface:panel.backgroundImage,
    tint:panel.backgroundColor,depth:panel.boxShadow,blur:panel.backdropFilter,
    icon:[icon.backgroundImage,icon.backgroundColor,icon.color]};
 });
 const closed=await style();
 await button.click();
 const open=await style();
 assert.equal(await button.getAttribute('aria-expanded'),'true');
 assert.equal(await row.locator('.pd-receipt .pd-balance-change b').count(),2);
 assert.ok(open.radius>0,'Glass receipt needs rounded corners');
 assert.match(open.surface,/gradient\(.*rgba\(/,'Expected translucent layers on the receipt');
 assert.notEqual(open.tint,'rgb(255, 255, 255)','Opaque white hides the background');
 assert.match(open.blur,/blur\(/);
 assert.notEqual(open.depth,'none');
 assert.notDeepEqual(open.icon,closed.icon,'The selected category icon must change');
 await button.click();
 assert.equal(await button.getAttribute('aria-expanded'),'false');
 assert.equal(await row.locator('.pd-receipt').count(),0);
 assert.deepEqual((await style()).icon,closed.icon);
}

async function checkUsage(p,b){
 await p.setViewportSize({width:1440,height:950});
 await p.evaluate(()=>{
  window.copies=[];
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copies.push(text)}});
 });
 const click=selector=>p.locator(selector).first().click();
 const act=(op,k='')=>click('#detail [data-op="'+op+'"]'+(k===''?'':'[data-key="'+k+'"]'));
 const open=id=>p.evaluate(id=>openDetail(id),id);
 const jump=async section=>{
  await click('[data-jump='+section+']');
  await p.waitForSelector('.study-nav [data-jump='+section+'][aria-current=location]');
 };
 const dismiss=()=>p.keyboard.press('Escape');
 await click('[data-start=guide]');
 assert.match(p.url(),/#demo\/glass$/);
 const body=p.locator('#detail .study-body');
 const scrollPosition=()=>body.evaluate(el=>el.scrollTop);
 const header=p.locator('#detail .dialog-top');
 const bar=await header.boundingBox();
 assert.ok(await body.evaluate(el=>{
  const frame=detail.getBoundingClientRect(),area=el.getBoundingClientRect();
  return detail.scrollHeight<=detail.clientHeight&&area.top>=$('.dialog-top',detail).getBoundingClientRect().bottom&&
   area.right<frame.right-1&&area.bottom<frame.bottom-1&&el.scrollHeight>el.clientHeight;
 }),'The guide scrollbar stays below the header and inside both rounded corners');
 await p.keyboard.press('End');
 await p.waitForSelector('[data-jump=cover][aria-current=location]');
 assert.ok(await body.evaluate(el=>el.scrollTop>0&&el.scrollTop+el.clientHeight>=el.scrollHeight-1));
 assert.deepEqual(await header.boundingBox(),bar);
 await p.keyboard.press('Home');
 await p.waitForFunction(()=>$('.study-body',detail).scrollTop===0);
 await p.waitForSelector('[data-jump=case][aria-current=location]');
 const coffee=p.locator('#detail [data-op=money][data-key="0"]');
 await glassReceipt(p,coffee);
 await click('[data-study-width=narrow]');
 const size=await p.innerText('.study-scale span:first-child b');
 assert.ok(parseInt(size)<=394);
 await act('account',1);await act('money',1);
 assert.match(await p.innerText('#detail .pd-receipt'),/7306/);
 await click('[data-point="2"]');
 assert.equal(await p.locator('[data-marked] .pd-receipt').count(),1);
 await act('hide');
 assert.doesNotMatch(await p.innerText('#detail .pd-ledger'),/¥/);
 await act('hide');
 await click('[data-point="1"]');
 assert.equal(await p.locator('[data-marked]').getAttribute('data-key'),'1');
 await act('account',2);
 assert.equal(await p.locator('[data-marked]').getAttribute('data-key'),'2');
 await jump('spec');
 await click('[data-recipe]');await click('[data-recipe-html]');await click('.study-swatches button');
 const [css,html,first]=await p.evaluate(()=>window.copies);
 assert.ok(html.includes(css)&&html.includes('玻璃拟态'));
 assert.equal(first,'#D9DDFF');
 await click('[data-type-css]');
 const typography=await p.evaluate(()=>window.copies.at(-1));
 assert.ok(typography.includes('.style-heading')&&typography.includes('.style-caption')&&typography.includes('font-variant-numeric:'));
 const clean=await b.newPage({viewport:{width:320,height:640}});
 await clean.setContent(html);
 assert.equal(await clean.locator('.style-card').evaluate(el=>getComputedStyle(el).color),'rgb(36, 35, 74)');
 await clean.locator('summary').click();
 assert.ok(await clean.locator('details p').last().isVisible());
 assert.ok(await clean.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await clean.close();
 const scroll=await scrollPosition();
 assert.ok(scroll>0);
 await click('[data-transfer]');
 await p.waitForURL(/#lab\/glass\/home/);
 await click('[data-lab=back]');
 await p.waitForSelector('#detail[open] [data-marked]');
 assert.equal(await p.locator('[data-marked]').getAttribute('data-key'),'2');
 assert.ok(Math.abs(scroll-await scrollPosition())<5);
 await jump('case');await click('[data-study-width=wide]');
 await click('.study-links [data-experience]');
 await p.waitForURL(/#lab\/glass\/wallet/);
 assert.equal(await p.innerText('#lab [data-op=account][aria-pressed=true]'),'储蓄');
 await p.goBack();await p.waitForSelector('#detail[open] .pd-wallet');
 await dismiss();
 await p.fill('#query','余额卡面');
 assert.ok(await p.locator('[data-card=glass]').count());
 await p.fill('#query','');
 console.log('Home, live wallet, search, studio return and standalone HTML/CSS passed');

 await open('spotify');
 await act('play');
 await p.waitForFunction(()=>$('#detail [data-field=position]').value>.1);
 await click('.study-links [data-experience]');
 await p.waitForSelector('#lab [data-op=play][aria-label=暂停]');
 await p.goBack();await p.waitForSelector('#detail[open] .pd-player');
 assert.equal(await p.evaluate(()=>session('sound').run),false);
 await open('filmnoir');await act('chapter',4);
 assert.equal(await p.innerText('#detail .pd-time'),'00:12');
 assert.ok((await p.locator('.pd-chapters .lab-art').first().boundingBox()).height>20);
 await open('linear-eng');
 assert.match(await p.innerText('#detail .ci-log'),/design\/search/);
 await click('#detail [data-choice="build:2"]');
 assert.match(await p.innerText('#detail .ci-log output'),/侧栏.*320px/);
 await click('#detail [data-choice="rerun"]');
 assert.match(await p.innerText('#detail .ci-log'),/重试成功/);
 await click('#detail [data-choice="build:1"]');
 assert.match(await p.innerText('#detail .ci-log output'),/焦点色/);
 await open('swiss-grid');
 await act('metric',2);await act('graph',1);await act('period',2);
 const slider=p.locator('#detail [data-field=point]');
 await slider.press('Home');await slider.press('ArrowRight');
 assert.equal(await slider.inputValue(),'1');
 assert.match(await slider.getAttribute('aria-valuetext'),/06.02/);
 assert.equal(await p.locator('#detail .pd-chart .pd-graph rect').count(),30);
 assert.equal(await p.innerText('.pd-axis span:last-child'),'0.0%');
 await act('metric',0);
 assert.equal(await p.innerText('.pd-axis span:last-child'),'0');
 await open('atlassian');
 assert.equal(await p.locator('.task-product').getAttribute('data-mode'),'board');
 await click('[data-task=layout][data-id=grid]');
 await click('#detail [data-task=add]');
 await p.fill('#detail .task-form input','<工作计划>');await p.press('#detail .task-form input','Enter');
 assert.equal(await p.locator('#detail .task-name').first().textContent(),'<工作计划>');
 await click('[data-point="2"]');await click('#detail [data-task=toggle]');
 assert.ok(await p.locator('.task-items[data-marked]').count());
 await click('.study-links [data-experience]');
 assert.equal(await p.locator('#lab .task-product').getAttribute('data-mode'),'grid');
 assert.match(await p.innerText('#lab .task-items'),/<工作计划>/);
 await p.goBack();await p.waitForSelector('#detail[open] .task-product');
 await open('vscode');await click('#detail [data-choice=new]');
 await p.fill('#detail [data-adjust=source]','# <b>标题</b>\n\n第一段\n\n第二段');
 assert.equal(await p.innerText('#detail .vsc-tab span'),'<b>标题</b>.md');
 assert.equal(await p.locator('#detail .vsc-reader p').count(),2);
 assert.equal(await p.locator('#detail .vsc-line i').count(),5);
 await click('#detail [data-choice=preview]');
 assert.equal(await p.innerText('#detail .vsc-reader h1'),'<b>标题</b>');
 assert.equal(await p.locator('#detail .vsc-reader h1 b').count(),0);
 await open('figma');
 assert.equal(await p.locator('#detail .fg-selection [data-transform=scale]').count(),4);
 assert.equal(await p.locator('#detail .fg-selection').evaluate(el=>getComputedStyle(el).outlineColor),'rgb(8, 127, 234)');
 assert.doesNotMatch(await p.locator('#detail .fg-paper [data-print]').innerHTML(),/data-transform|#087fea/);
 await click('#detail [data-choice=text]');
 await p.fill('#detail .fg-properties [data-adjust=title]','海报 & 字');
 await click('[data-next]');await open('figma');
 assert.equal(await p.inputValue('#detail .fg-properties [data-adjust=title]'),'海报 & 字');
 assert.equal(await p.locator('#detail [data-choice="layer:1"]').getAttribute('aria-pressed'),'true');
 assert.equal(await p.locator('#detail [data-print] text').last().textContent(),'海报 & 字');
 await open('china');await act('book',1);await act('goto',2);await act('back');await act('resume');
 assert.match(await p.innerText('.pd-reader'),/第 3 章/);
 await open('nordic');
 await click('[data-choice="place:1"]');
 await click('[data-choice=save]');
 assert.match(await p.innerText('#detail .luna-save'),/已记住/);
 await click('[data-choice="place:2"]');await click('[data-choice="place:1"]');
 assert.equal(await p.innerText('#detail .luna-level output'),'22%');
 assert.match(await p.innerText('#detail .luna-guide h3'),/床头柜宽 45 cm/);
 assert.match(await p.innerText('#detail .luna-plan'),/28 cm.*36 cm.*20 cm/s);
 await open('organic');
 for(const key of ['tea:1','cup:1','brew'])await click('#detail [data-choice="'+key+'"]');
 const until=await p.evaluate(()=>instanceState('organic').until);
 assert.ok(until>Date.now());
 await open('nordic');await open('organic');
 assert.equal(await p.evaluate(()=>instanceState('organic').until),until);
 await p.waitForFunction(()=>$('.leaf-clock',detail).textContent!=='00:45');
 await click('#detail [data-choice=early]');
 assert.match(await p.innerText('#detail .leaf-step h3'),/提前出汤/);
 assert.ok(await p.locator('#detail .leaf-bowl').isVisible());
 await click('#detail [data-choice=again]');
 assert.equal(await p.innerText('#detail .leaf-guests [aria-pressed=true]'),'两人');
 await open('minimal');
 for(const key of ['color:1','bag','color:2'])await click('#detail [data-choice="'+key+'"]');
 assert.match(await p.innerText('#detail .sono-finish output'),/雾蓝/);
 assert.match(await p.innerText('#detail .pd-app [role=status]'),/石墨黑/);
 assert.equal(await p.locator('[data-marked]').count(),0);
 await click('[data-point="0"]');
 assert.equal(await p.locator('[data-marked]').getAttribute('class'),'sono-hero');
 await click('[data-point="2"]');
 assert.equal(await p.locator('[data-marked]').getAttribute('class'),'sono-buy case-row');
 assert.equal(await p.locator('#detail [data-choice=zoom],#detail button.sono-hero').count(),0);
 // The shared shop and multi-item checkout remain available in the lab.
 await click('#detail [data-experience=minimal]');
 await click('#lab [data-op=item][data-key="5"]');
 for(const key of ['zoom','add','add','cart'])await click('#lab [data-op='+key+']');
 assert.match(await p.innerText('#lab .shop-total'),/918/);
 await p.goBack();await p.waitForSelector('#detail[open] .sono-hero');
 assert.match(await p.innerText('#detail .pd-app [role=status]'),/石墨黑/);
 await open('red');await act('post',4);
 await p.fill('#detail [data-field=reply]','<em>评论</em>');
 await p.press('#detail [data-field=reply]','Enter');
 assert.match(await p.innerText('.post-comments'),/<em>评论<\/em>/);
 await open('claude');
 await click('#detail [data-point="1"]');
 assert.equal(await p.locator('[data-marked]').getAttribute('class'),'invite-note');
 await click('#detail [data-choice=send]');
 assert.equal(await p.locator('[data-marked]').getAttribute('class'),'invite-letter');
 assert.ok(await p.evaluate(()=>$('.study-caption',detail).innerText.includes(styleNotes.get('claude').notes[1].text)));
 assert.match(await p.innerText('#detail .invite-letter'),/梧桐里社区小院.*巷口的夏天/);
 await click('#detail [data-choice="suggest:1"]');await click('#detail [data-choice=send]');
 assert.equal(await p.locator('[data-marked]').getAttribute('aria-label'),'精简稿');
 await dismiss();
 console.log('Playback, chapters, daily readings, tasks, notes, posters, reading, shopping and discussion passed');
 await p.setViewportSize({width:390,height:844});
 await p.goto(url+'#demo/glass');
 await p.waitForSelector('#detail[open] .study-points');
 await jump('points');await click('[data-point="0"]');
 await p.waitForFunction(()=>$('.study-caption').classList.contains('is-marked'));
 const visible=await p.evaluate(()=>{
  const top=$('.dialog-top',detail).getBoundingClientRect().bottom;
  const box=$('[data-marked]',detail).getBoundingClientRect();
  const note=$('.study-caption',detail).getBoundingClientRect();
  return top<=box.top&&box.bottom<note.top&&note.bottom<=innerHeight;
 });
 assert.ok(visible);
 await click('[data-dismiss-point]');assert.equal(await p.locator('[data-marked]').count(),0);
 // Start with the control just inside the bottom edge, where opening a panel could hide the result.
 async function openNearEdge(button,result){
  await p.locator('#detail '+button).first().evaluate(el=>{
   const pane=el.closest('.study-body');
   pane.scrollTop+=el.getBoundingClientRect().bottom-pane.getBoundingClientRect().bottom+12;
  });
  await click('#detail '+button);
  await p.waitForFunction(selector=>{
   const box=$(selector,detail)?.getBoundingClientRect();
   const area=$('.study-body',detail).getBoundingClientRect();
   return box&&box.top>=area.top&&box.bottom<=area.bottom;
  },result);
 }
 await act('account',0);
 await glassReceipt(p,coffee);
 await openNearEdge('[data-op=money][data-key="0"]','.pd-transaction[data-expanded=true]');
 const balance=await p.innerText('#detail .pd-balance-change');
 assert.match(balance,/5,646.*5,608/s);
 await open('minimal');await openNearEdge('[data-choice=spec]','.sono-spec');
 // Returning to the short guide must expose the route action even with a highlight.
 await p.setViewportSize({width:320,height:568});
 await open('nouveau');await jump('points');await click('#detail [data-point="2"]');await jump('case');
 const planVisit=p.locator('#detail [data-choice=toggle]');
 assert.ok(await planVisit.evaluate(b=>{
  const r=b.getBoundingClientRect();
  return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 }));
 await planVisit.click();assert.deepEqual(await p.evaluate(()=>instanceState('nouveau').plan),[0]);
 await click('#detail [data-choice=route]');assert.ok(await p.locator('#detail .flora-total').isVisible());
 // A rerender can return focus above the guide toolbar or beneath a short viewport.
 async function submitAndFind(from,to){
  const button=key=>p.locator('#detail [data-choice="'+key+'"]');
  await button(from).scrollIntoViewIfNeeded();
  await button(from).press('Enter');
  assert.ok(await button(to).evaluate(el=>{
   const frame=el.closest('.study-body').getBoundingClientRect(),r=el.getBoundingClientRect();
   return el===document.activeElement&&r.top>=frame.top+4&&r.bottom<=frame.bottom-4
    &&el.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2));
  }),from+' should leave '+to+' in view');
 }
 await p.setViewportSize({width:667,height:320});
 await open('liquid');await submitAndFind('save','close');await submitAndFind('close','trip');
 await p.setViewportSize({width:720,height:320});
 await open('nouveau');await click('#detail [data-choice=calendar]');
 await submitAndFind('month:12','calendar');await submitAndFind('calendar','month:12');
 await p.setViewportSize({width:390,height:844});
 // Entering a marked example must keep controls clear and the dismiss button still.
 await open('hand');await click('[data-point="0"]');await click('#detail [data-choice=turn]');
 await click('[data-dismiss-point]');assert.equal(await p.locator('[data-marked]').count(),0);
 await click('#detail [data-choice=contact]');await click('[data-point="1"]');
 await click('#detail [data-choice="job:1"]');
 for(const key of ['job:2','slot:0','slot:1','brief','copy']){
  await p.keyboard.press('Tab');
  assert.ok(await p.evaluate(key=>{
   const el=document.activeElement,area=$('.study-body',detail).getBoundingClientRect(),r=el.getBoundingClientRect();
   const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
   return (el.dataset.choice||el.dataset.adjust)===key&&area.top<=y&&area.bottom>=y&&el.contains(document.elementFromPoint(x,y));
  },key),'visible hand control '+key);
 }
 await click('[data-dismiss-point]');assert.equal(await p.locator('[data-marked]').count(),0);
 await p.setViewportSize({width:360,height:720});
 await open('duo');await p.locator('#detail [data-choice="pick:6"]').press('Enter');
 await p.waitForFunction(()=>{
  const check=$('#detail [data-choice=check]'),box=check.getBoundingClientRect(),area=$('.study-body',detail).getBoundingClientRect();
  return document.activeElement===check&&box.top>=area.top+5&&box.bottom<=area.bottom-5;
 });
 await click('#detail [data-choice="undo:6"]');
 await p.setViewportSize({width:390,height:844});
 await click('#detail [data-choice="pick:2"]');
 await openNearEdge('[data-choice=check]','.duo-actions [data-choice=next]');
 await jump('cover');await click('[data-do=close]');
 await click('[data-do=theme]');
 await open('japan-edit');await click('[data-do=big]');
 assert.ok(!(await p.locator('.study-points').isVisible()));
 await click('[data-do=big]');await jump('spec');
 assert.equal(await p.locator('.study-nav [aria-current]').getAttribute('data-jump'),'spec');
 await dismiss();
 console.log('Mobile chapter navigation, positioning and focused reading passed');
}

(async()=>{
 const b=await launch();
 try{
  const p=await prep(b),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(7500);
  await p.emulateMedia({reducedMotion:'reduce'});
  await readArtwork(p);
  await checkGallery(p);await checkGuides(p);await checkUsage(p,b);
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
