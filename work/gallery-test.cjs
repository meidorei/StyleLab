const {launch,prep,readArtwork}=require('./common.cjs');
const assert=require('node:assert/strict');
const {groups,filters,shared,total}=require('./expected.cjs');

const names={visual:'风格',motion:'动效',layout:'布局',ux:'交互'};
const keys=Object.keys(names);
const cards=p=>p.locator('#gallery .demo-card');
async function checkPreviews(p){
 const errors=await p.evaluate(async()=>{
  const url=location.href,length=history.length,issues=[];
  for(const card of $$('#gallery [data-card]')){
   const id=card.dataset.card,cover=$('.cover',card),scene=$('.sc',cover);
   if($$('[data-open]',card).length!==2||!$('.card-name [data-open]',card)||!$('.card-buttons [data-open]',card))issues.push([id,'detail controls']);
   const item=byId.get(id),buttons=$$('.card-buttons > button',card),[usage,enlarge,pin,save]=buttons;
   if(buttons.length!==4||usage.dataset.open!==id||usage.textContent!=='用法'||!$('svg',usage)||
      enlarge.dataset.previewSize!==id||!enlarge.getAttribute('aria-label')||!$('svg',enlarge)||
      pin.dataset.pin!==id||save.dataset.collect!==id)issues.push([id,'usage, list preview, compare, save']);
   const visit=$('.card-application [data-experience]',card);
   if(visit?.dataset.experience!==(item.design?id:undefined))issues.push([id,'lab link']);
   if(!$('.card-application span',card)?.textContent.trim())issues.push([id,'caption']);
   scene.click();
   if(detail.open||page!=='explore'){issues.push([id,'left gallery']);break}
   if($('.mc',scene)){
    if(id==='claude'){
     // Drafting the first reply keeps the initial prompt selected.
     if(scene.dataset.step!=='0'||$('.mc-welcome strong',scene).textContent!==inviteOpenings[0]||
        !$('.mc-go[aria-pressed=true]',scene)||$$('[data-act^="prompt-"]',scene).length!==2)issues.push([id,'expected the first draft']);
    }else if(scene.dataset.step!=='1')issues.push([id,'expected one change']);
    const before=scene.innerHTML;
    $('.mc-go',scene).click();
    if(id==='claude'&&(!$('.mc-go[aria-pressed=false]',scene)||$('[data-act^="prompt-"]',scene)))issues.push([id,'return to prompt']);
    if(detail.open||page!=='explore'||scene.innerHTML===before)issues.push([id,'expected a local preview']);
   }
  }
  await Promise.resolve();
  if(location.href!==url||history.length!==length)issues.push('preview changed history');
  return issues;
 });
 assert.deepEqual(errors,[]);
}

async function checkCardControls(p){
 const card=id=>p.locator('#gallery [data-card="'+id+'"]');
 const song=card('spotify'),player=song.locator('.mc-music');
 const url=p.url();
 await player.locator('strong').click();
 assert.equal(await song.locator('.sc').getAttribute('data-step'),'1');
 await song.locator('.mc-change').press('Enter');
 assert.equal(await song.locator('.sc').getAttribute('data-step'),'2');
 await player.locator('.mc-go').press('Space');
 assert.equal(await player.locator('.mc-go').getAttribute('aria-pressed'),'true');
 assert.ok(await player.locator('.mc-go').evaluate(el=>el===document.activeElement));
 assert.equal(p.url(),url);
 await song.locator('.card-en').click();
 assert.equal(await p.textContent('#detail .pd-player h2'),await player.locator('strong').textContent());
 await p.keyboard.press('Escape');
 assert.ok(await song.locator('.card-name button').evaluate(el=>el===document.activeElement));
 await p.setViewportSize({width:390,height:844});
 await p.click('[data-view=list]');
 const photo=card('red').locator('.mc-tile').nth(1);
 await photo.tap();
 assert.equal(await photo.getAttribute('aria-expanded'),'true');
 await photo.tap();
 assert.equal(await photo.getAttribute('aria-expanded'),'false');
 const more=card('red').locator('.mc-note-edge');
 await more.tap();
 const first=card('red').locator('.mc-tile').first();
 assert.equal(await first.locator('b').innerText(),'逆光下的花瓣');
 assert.ok(await first.evaluate(el=>el===document.activeElement));
 await first.press('Enter');assert.equal(await first.getAttribute('aria-expanded'),'true');
 await more.press('Enter');assert.equal(await first.locator('b').innerText(),'用拱门圈起一片天空');
 assert.equal(await first.getAttribute('aria-expanded'),'false');
 await more.press('Enter');assert.equal(await first.locator('b').innerText(),'把早晨交给咖啡');
 const task=card('linear').locator('[data-preview-task]').first();
 const phase=Number(await task.getAttribute('data-phase'));
 await task.tap();
 assert.equal(Number(await task.getAttribute('data-phase')),(phase+1)%3);
 await card('editorial').locator('.edit-link').tap();
 assert.ok(await card('editorial').locator('.edit-quote').isVisible());
 await card('command').locator('.cmd-info').tap();
 assert.equal(await p.locator('#detail[open]').count(),0);
 assert.equal(p.url().split('#')[1],'explore');
 for(const [id,name] of [['command','命令面板'],['split','分屏布局'],['spring','弹簧回弹']]){
  const usage=card(id).getByRole('button',{name:'查看'+name+'用法',exact:true});
  await usage.tap();
  assert.equal(await p.textContent('#detail #example-title'),name);
  assert.equal(await p.getAttribute('#detail [data-skill]','data-skill'),id);
  await p.keyboard.press('Escape');
  assert.ok(await usage.evaluate(el=>el===document.activeElement));
 }
 await p.click('[data-view=grid]');
 await p.setViewportSize({width:1440,height:960});
}
async function checkGroups(p,counts){
 const expected=keys.filter(k=>counts[k]);
 const groups=p.locator('#gallery .gallery-group');
 assert.deepEqual(await groups.evaluateAll(list=>list.map(el=>el.dataset.group)),expected);
 for(const key of expected){
  const group=p.locator('[data-group='+key+']');
  assert.equal(await group.getAttribute('aria-labelledby'),'group-'+key);
  assert.equal(await group.locator('h2#group-'+key+' span').textContent(),String(counts[key]));
  assert.equal(await group.locator('.demo-card').count(),counts[key]);
  const labels=group.locator('.card-kind[data-card-type='+key+']');
  assert.deepEqual(await labels.allTextContents(),Array(counts[key]).fill(names[key]));
  assert.deepEqual(await group.locator('[data-group-jump]').evaluateAll(list=>list.map(el=>[el.dataset.groupJump,el.querySelector('span').textContent])),
   expected.filter(k=>k!==key).map(k=>[k,String(counts[k])]));
 }
}
async function checkSharedCards(p){
 const ids=()=>cards(p).evaluateAll(rows=>rows.map(row=>row.dataset.card));
 const choose=key=>p.click('[data-cat='+key+']');
 const card=id=>p.locator('#gallery [data-card="'+id+'"]');
 const primary=await p.locator('[data-group=motion] .demo-card,[data-group=ux] .demo-card').evaluateAll(rows=>rows.map(row=>row.dataset.card));
 for(const id of ['spring','ink-switch','bloom-toggle','odometer','elastic','follow']){
  assert.equal(await card(id).locator('.card-kind').getAttribute('data-card-type'),'motion',id);
 }
 for(const id of ['toggle','swipe-confirm','pull-refresh','spring-lab','drag-fling']){
  assert.equal(await card(id).locator('.card-kind').getAttribute('data-card-type'),'ux',id);
 }
 const lists={};
 for(const [key,title,topic] of [['motion','动态效果','操作反馈'],['ux','交互体验','选择与开关']]){
  await choose(key);
  await checkGroups(p,{[key]:filters[key]});
  const list=lists[key]=await ids();
  assert.equal(new Set(list).size,list.length);
  assert.match(await p.textContent('#summary'),new RegExp(filters[key]+'.*'+shared));
  assert.equal(await p.locator('#gallery .motion-card').count(),key==='motion'?54:19);
  if(await p.isHidden('#refine'))await p.click('[data-refine]');
  await p.click('[data-topic="'+topic+'"]');
  const subset=await ids();
  for(const id of ['spring','ink-switch','bloom-toggle'])assert.ok(subset.includes(id),key+' '+topic+' '+id);
  const ink=card('ink-switch');
  await ink.locator('[role=switch]').click();
  assert.equal(await ink.locator('[role=switch]').getAttribute('aria-checked'),'true');
  await ink.locator('.study-open').click();
  assert.equal(new URL(p.url()).hash,'#demo/ink-switch');
  assert.equal(await p.textContent('#detail .dialog-cat span'),title);
  assert.equal(await p.textContent('#detail .index'),(subset.indexOf('ink-switch')+1)+' / '+subset.length);
  assert.equal(await p.locator('#detail [data-speed],#detail [data-run]').count(),0);
  await p.locator('#detail [role=switch]').press('Space');
  assert.equal(await p.getAttribute('#detail [role=switch]','aria-checked'),'true');
  await p.click('#detail [data-skill]');
  assert.equal(await p.getAttribute('#skill-reader','data-item'),'ink-switch');
  assert.equal(await p.textContent('#skill-reader .dialog-cat small'),title);
  await p.keyboard.press('Escape');
  await p.waitForURL(/#demo\/ink-switch$/);
  await p.click('#detail [data-next]');
  assert.equal(await p.getAttribute('#detail .sample','data-scene'),subset[(subset.indexOf('ink-switch')+1)%subset.length]);
  await p.click('#detail [data-prev]');
  assert.equal(await p.getAttribute('#detail .sample','data-scene'),'ink-switch');
  await p.keyboard.press('Escape');
  await p.click('[data-remove-filter=topic]');
  await p.fill('#query',names[key]+' 墨滴');
  assert.deepEqual(await ids(),['ink-switch']);
  if(key==='motion'){
   await ink.locator('[data-collect]').click();
   await ink.locator('[data-pin]').click();
  }
  for(const action of ['collect','pin'])assert.equal(await ink.locator('[data-'+action+']').getAttribute('aria-pressed'),'true');
  await p.fill('#query','');
 }
 const both=lists.motion.filter(id=>lists.ux.includes(id));
 assert.equal(both.length,shared);
 await choose('all');
 await p.fill('#query','动效 交互');
 assert.deepEqual((await ids()).sort(),both.sort());
 await p.fill('#query','');
 assert.deepEqual([...new Set([...lists.motion,...lists.ux])].sort(),primary.sort());
 for(const id of ['spring','ink-switch','bloom-toggle','ripple','like','progress','parallax','ink-trail','liquid-meter','pin-shake','drag-fling','curve-lab','spring-lab','sprite-loop'])assert.ok(both.includes(id),id);
 for(const id of ['toggle','swipe-confirm','command','wizard','drag'])assert.ok(lists.ux.includes(id)&&!lists.motion.includes(id),id);
 for(const id of ['bounce','easing','word-cascade','tide-ring','shape-shift'])assert.ok(lists.motion.includes(id)&&!lists.ux.includes(id),id);
 await p.click('nav [data-route=saved]');
 for(const key of ['all','motion','ux']){
  await choose(key);
  assert.deepEqual(await ids(),['ink-switch']);
 }
 await card('ink-switch').locator('[data-collect]').click();
 await p.click('nav [data-route=compare]');
 assert.equal(await p.locator('#comparison .choice .d-ink-switch').count(),1);
 await p.click('#comparison [data-pin=ink-switch]');
 await p.click('nav [data-route=explore]');
 assert.equal((await ids()).length,total);
 console.log('Shared motion and interaction cards, topics, navigation, saved items and comparison OK');
}
async function jump(p,from,to,method='click'){
 const link=p.locator('[data-group='+from+'] [data-group-jump='+to+']');
 if(method==='keyboard')await link.press('Enter');
 else await link[method]();
 const heading=await p.evaluate(()=>{
  const el=document.activeElement,header=document.querySelector('.main-header').getBoundingClientRect();
  const rect=el.getBoundingClientRect(),card=el.closest('.gallery-group')?.querySelector('.cover').getBoundingClientRect();
  return [el.id,rect.top>=header.bottom,card?.top>rect.bottom&&card.top<innerHeight];
 });
 assert.deepEqual(heading,['group-'+to,true,true],from+' to '+to);
}
async function checkSize(p,view,width){
 await p.setViewportSize({width,height:840});
 const problems=await p.evaluate(async()=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const errors=[],gallery=document.querySelector('#gallery');
  // Include deferred cards in the layout check, then return to the normal scroll behaviour.
  gallery.classList.remove('measured');
  if(document.documentElement.scrollWidth>innerWidth)errors.push('page overflow');
  if(!gallery.classList.contains('as-list')){
   for(const group of gallery.querySelectorAll('.group-cards')){
    const styles=getComputedStyle(group),gap=parseFloat(styles.columnGap),tracks=styles.gridTemplateColumns.split(' ').length;
    const available=group.getBoundingClientRect().width,card=group.querySelector('.cover').getBoundingClientRect().width;
    if(card<Math.min(288,available)-.02||tracks>3||tracks<3&&available>=(tracks+1)*288+tracks*gap){
     errors.push(['grid width',available,tracks,card]);
    }
   }
  }
  for(const bar of gallery.querySelectorAll('.group-bar')){
   if(bar.scrollWidth>bar.clientWidth+1||bar.querySelector('h2').offsetHeight>35)errors.push(bar.innerText);
  }
  // Compare the visible page with its cover. Equal card sizes can hide a second, inset panel.
  for(const id of ['twitch','red','weibo','china','grey','candy','material','flat','liquid','risograph']){
   const cover=gallery.querySelector('[data-card="'+id+'"] .cover'),box=cover.getBoundingClientRect();
   const panel=cover.querySelector('.mc-window,.md-project,.boarding').getBoundingClientRect();
   const edges=[panel.left-box.left,panel.top-box.top,box.right-panel.right,box.bottom-panel.bottom];
   const framed=id==='risograph';
   if(!panel.width||edges.some(gap=>framed?gap<=0||gap>box.width*.03:Math.abs(gap)>1))errors.push([id,'cover edges',edges]);
  }
  for(const card of gallery.querySelectorAll('.demo-card')){
   const rect=el=>card.querySelector(el).getBoundingClientRect();
   const label=rect('.card-kind'),title=rect('.card-name h2'),tools=rect('.card-buttons');
   const data=byId.get(card.dataset.card),isMotion=data.category==='motion';
   const list=gallery.classList.contains('as-list'),showCaption=!list||!!data.design;
   const preview=rect('.preview-size');
   if(list?Math.min(preview.width,preview.height)<32:preview.width!==0)errors.push([card.dataset.card,'list preview control']);
   if(isMotion&&(card.querySelector('[data-open-timing],.timing-link,.timing-mini,.kx-pace')||/时序拆解|\d+\s*ms\b/.test(card.innerText)))errors.push([data.id,'unexpected player or parameters']);
   if(!rect('.study-open').width||!rect('.card-en').width||!!rect('.card-application').height!==showCaption)errors.push([card.dataset.card,'card footer']);
   const collision=label.right>tools.left&&label.bottom>tools.top&&label.top<tools.bottom&&label.left<tools.right;
   if(!label.width||!label.height||label.top>=title.bottom||title.right>label.left||collision||label.right>card.getBoundingClientRect().right+1)errors.push(card.dataset.card);
  }
  gallery.classList.add('measured');
  return errors;
 });
 assert.deepEqual(problems,[],view+' at '+width);
}

(async()=>{
 const b=await launch();
 try{
  const p=await prep(b,1440,960,{reducedMotion:'reduce',hasTouch:true});
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  p.setDefaultTimeout(6000);
  await readArtwork(p);
  const choose=async key=>{await p.click('#sort-trigger');await p.click('[data-sort='+key+']')};
  const order=()=>cards(p).evaluateAll(els=>els.map(el=>el.dataset.card));
  assert.equal(await p.textContent('#sort-trigger'),'按类别');
  await checkGroups(p,groups);
  const original=await order();
  assert.equal(original.length,total);
  assert.equal(new Set(original).size,total);
  assert.deepEqual(await cards(p).evaluateAll(els=>els.filter(el=>el.querySelector('.card-kind').dataset.cardType!==byId.get(el.dataset.card).category).map(el=>el.dataset.card)),[]);
  await p.click('#gallery .bank-card');
  await jump(p,'visual','motion','keyboard');
  await p.click('.d-spring button');
  await p.click('.card-name [data-open=spring]');
  assert.equal(await p.innerText('#detail .index'),'1 / '+groups.motion);
  await p.keyboard.press('ArrowLeft');
  assert.equal(await p.innerText('#detail .index'),groups.motion+' / '+groups.motion);
  assert.equal(await p.textContent('#detail .dialog-cat span'),'动态效果');
  await p.keyboard.press('Escape');
  await jump(p,'motion','layout');
  await jump(p,'layout','ux');
  await jump(p,'ux','motion');
  assert.equal(await p.textContent('.d-spring .spring-state'),'OFF');
  await jump(p,'motion','visual');
  assert.equal(await p.getAttribute('.d-glass','data-step'),'1');
  console.log('Grouped cards, in-group detail navigation and cover states OK');

  for(const view of ['grid','list']){
   await p.click('[data-view='+view+']');
   await p.click('#theme');
   await jump(p,'visual','ux','tap');
   await p.waitForSelector('[data-group=ux] .group-top');
   assert.ok(await p.locator('.to-top').isHidden());
   for(const width of [1440,1061,991,990,941,761,653,652,581,390,366,320])await checkSize(p,view,width);
   await jump(p,'ux','layout','tap');
   await p.tap('[data-group=layout] .group-top');
   await p.waitForFunction(()=>scrollY===0);
   await p.setViewportSize({width:1440,height:960});
  }
  assert.equal(await p.getAttribute('.d-glass','data-step'),'1');
  await p.click('[data-view=grid]');
  await p.click('[data-cat=motion]');
  await checkGroups(p,{motion:filters.motion});
  await p.click('[data-cat=all]');
  await checkSharedCards(p);
  await p.fill('#query','图片');
  const found=await cards(p).evaluateAll(els=>els.reduce((counts,el)=>{
   const kind=byId.get(el.dataset.card).category;
   counts[kind]=(counts[kind]||0)+1;
   return counts;
  },{}));
  assert.equal(Object.keys(found).length,keys.length);
  await checkGroups(p,found);
  await jump(p,'visual','ux');
  await p.fill('#query','动效 弹簧回弹');
  await checkGroups(p,{motion:1});
  // A dedicated guide can have a different purpose from its comparison scene.
  for(const [id,term] of Object.entries({
   'swiss-edit':'建筑摄影',academic:'馆内调阅',risograph:'摄影图解',
   wellness:'客房预订',pixel8:'断点续玩','skeuo-dark':'幕次预演',
   claude:'稿件修订',vscode:'摄影手记',twitch:'同步放映',
   liquid:'班次查询',nouveau:'植物园导览',duo:'看图学英语',hand:'委托档期'
  })){
   await p.fill('#query',term);
   const item=p.locator('#gallery [data-card="'+id+'"]');
   assert.equal(await item.count(),1,id+' product search');
   assert.ok(await item.evaluate(el=>byId.get(el.dataset.card).tags.includes(query.value)),id+' product tags');
  }
  for(const id of ['liquid','nouveau','duo','hand']){
   const title=await p.evaluate(id=>instances.get(id).title,id);
   await p.fill('#query',title);
   assert.equal(await p.locator('#gallery [data-card="'+id+'"]').count(),1,title);
  }
  await p.fill('#query','no-such-card-987');
  assert.ok(await p.locator('#no-result').isVisible());
  await checkGroups(p,{});
  await p.click('[data-do=reset]');
  assert.deepEqual(await order(),original);
  console.log('Sticky group links, touch, grid/list labels, filters and search OK');

  for(const mode of ['featured','alpha','random']){
   await choose(mode);
   assert.equal(await p.locator('.gallery-group').count(),0);
   assert.equal(await p.locator('.card-kind').count(),total);
   const ids=await order();
   if(mode==='featured'){
    assert.deepEqual(ids.slice(6,9),['spring','bento','command']);
    await p.setViewportSize({width:320,height:740});
    await p.locator('[data-card=split]').scrollIntoViewIfNeeded();
    const back=p.locator('.utilities .gallery-top');
    await back.waitFor();
    assert.ok(await p.locator('.to-top').isHidden());
    await p.tap('[data-do=show-search]');
    assert.ok(await back.isHidden());
    await p.tap('[data-do=hide-search]');
    await back.tap();
    await p.waitForFunction(()=>scrollY===0);
    await back.waitFor({state:'hidden'});
    await p.setViewportSize({width:1440,height:960});
   }
   if(mode==='alpha'){
    const titles=await p.locator('#gallery .card-en').allTextContents();
    assert.deepEqual(titles,titles.slice().sort((a,b)=>a.localeCompare(b,'en')));
   }
   assert.deepEqual(ids.sort(),original.slice().sort());
  }
  await choose('category');
  assert.deepEqual(await order(),original);
  await p.click('[data-collect=glass]');
  await jump(p,'visual','motion');
  await p.click('[data-collect=spring]');
  await p.click('nav [data-route=saved]');
  assert.equal(await p.textContent('#sort-trigger'),'最近收藏');
  assert.deepEqual(await order(),['spring','glass']);
  await choose('category');
  await checkGroups(p,{visual:1,motion:1});
  await p.click('[data-collect=glass]');
  await checkGroups(p,{motion:1});
  await p.click('nav [data-route=explore]');
  await checkGroups(p,groups);
  console.log('Sort options and saved order OK');
  await checkCardControls(p);
  await p.click('[data-cat=all]');
  await checkPreviews(p);
  assert.deepEqual(errors,[]);
  console.log('Gallery previews, titles, usage controls and history OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
