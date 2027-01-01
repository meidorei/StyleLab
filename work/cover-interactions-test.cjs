const {launch,prep,readArtwork}=require('./common.cjs');
const assert=require('node:assert/strict');

// Exercise the controls in each edition, including the panels opened by the first action.
function exerciseCovers(){
 const cards=$$('#gallery .sample:has(.mc)');
 const issues=[];
 let count=0;
 function check(frames,step){
  for(const card of frames){
   const id=card.dataset.scene,win=$('.mc-window',card),r=win.getBoundingClientRect();
   if($('.mc-expand:not([data-act=heart]) .ico,.mc-change:not(.mc-commands .mc-change) .ico:not(.ferry-switch>.ico),.mc-print input,.mc-tile .ico',card))issues.push([id,step,'utility overlay']);
   if(/NaN|undefined|\[object Object\]/.test(win.innerHTML))issues.push([id,step,'bad data']);
   for(const el of $$('button,input,textarea,strong,small,p,output,code,time',win)){
    const b=el.getBoundingClientRect();
    if(!b.width)continue;
    if(b.top<r.top-1||b.bottom>r.bottom+1||b.left<r.left-1||b.right>r.right+1)
     issues.push([id,step,el.dataset.act||el.textContent.slice(0,10),'clipped']);
   }
  }
 }
 const steps=card=>demos.get(card.dataset.scene).count;
 const max=Math.max(...cards.map(steps));
 for(let i=0;i<max;i++){
  const frames=cards.filter(card=>i<steps(card));
  if(i)for(const card of frames)$('[data-act=next]',card).click();
  for(const card of frames){
   const id=card.dataset.scene,scene=byId.get(id).design.scene;
   const click=act=>$(`[data-act="${act}"]`,card).click();
   const press=(act,key)=>$(`[data-act="${act}"]`,card).dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
   const slide=(key,value)=>{
    const range=$(`[data-adjust-cover="${key}"]`,card);
    range.value=value;
    range.dispatchEvent(new Event('input',{bubbles:true}));
    if(!range.isConnected||+range.value!==value)issues.push([id,i,'lost range',key]);
   };
   const expected=(ok,what)=>{if(!ok)issues.push([id,i,what])};
   count++;
   if(exhibits.has(scene)){
    if(id==='metal'){
     const face=$('.mc-tempo',card),bpm=String([96,120,144,72][i]);
     expected(face.getBoundingClientRect().width>200&&+$('.sc',card).dataset.step===i,'metronome face');
     expected($('.mc-tempo-value strong',face).textContent===bpm,'tempo readout');
     const steps=$$('.mc-tempo-steps [aria-pressed=true]',face);
     expected(steps.length===1&&steps[0].textContent===bpm&&steps[0].dataset.act==='pick-'+i,'selected tempo');
     expected(!$('.ex-art,.mc-lamp,.mc-canvas,.mc-wallet,.mc-music',card),'unrelated artwork on metronome');
     continue;
    }
    const art=$('.ex-art',card);
    expected(art.dataset.art===scene&&art.getBoundingClientRect().width>200&&+$('.sc',card).dataset.step===i,'working illustration');
    expected(!$('.mc-lamp,.mc-canvas,.mc-wallet,.mc-music',card),'scene template leaked into artwork');
    if(id==='liquid'){
     const ports=$$('.ferry-port',art).map(el=>el.textContent);
     expected(ports.join('/')===(i?'白沙码头/南湾码头':'南湾码头/白沙码头'),'ferry direction');
     expected($('.ferry-switch>.ico',art)&&$('.ferry-coast',art)&&!$('input,.focus-ring',card),'boarding pass over the bay');
     expected($('.ferry-route',art).textContent.includes(i?'09:40':'09:30')&&$('.ferry-route',art).textContent.includes(i?'B1':'A2'),'departure and boarding gate');
    }
    if(id==='nouveau'){
     expected($('.flora-cover',art)?.dataset.house===String(i),'greenhouse');
     expected(!!$('.flora-map',art)&&!!$('.flora-cover svg',art),'conservatory illustration');
    }
    if(scene==='twilight'){
     const selected=$('.mc-twilight-hours [aria-pressed=true]',card);
     expected(selected.dataset.act==='pick-'+i&&$('time',art).textContent===['17:40','17:55','18:10','18:25','18:40','18:55'][i],'selected light and time');
     expected($('.ex-sun',art).parentNode.getAttribute('transform').endsWith(' '+(94+35*i)+')'),'sun height');
    }
    if(scene==='album'){
     const before=$('.ex-pin',card).style.cssText,photo=$('.lab-art',card).style.cssText;
     click('pin');expected($('.ex-pin',card).style.cssText!==before&&$('.lab-art',card).style.cssText===photo,'independent pin');
    }
    continue;
   }
   switch(scene){
    case 'home':
     if(id==='pixel8'){
      const title=()=>$('.pocket-strip strong',card).textContent;
      const art=()=>$('.pocket-scape',card).innerHTML;
      const initial=art(),games=['灯塔来信','云间邮航','松林夜车'];
      expected(title()===games[i]&&$$('.pocket-bars i',card).length===10&&
       $$('.pocket-bars .on',card).length===[3,1,0][i],'selected cartridge and cleared levels');
      click('sleeve');
      expected(title()===games[(i+1)%3]&&art()!==initial,'change cartridge illustration');
      press('next','ArrowLeft');
      expected(title()===games[i]&&art()===initial,'restore cartridge with keyboard');
      break;
     }
     if(id==='wellness'){
      const view=()=>$('.mc-ryokan-view .ryokan-photo',card);
      const light=()=>getComputedStyle(view(),'::before').backgroundPosition;
      const initial=light(),another=(i+2)%3;
      click('pick-'+another);
      expected(+view().dataset.view===another&&light()!==initial,'courtyard light');
      expected($('.mc-ryokan-hours [aria-pressed=true]',card).dataset.act==='pick-'+another,'marked time');
      click('next');
      expected(+view().dataset.view===i&&light()===initial,'return to same room');
      break;
     }
     if($('.lamp-dimmer',card))slide('light',24);
     else{
      press('brightness','Home');click('brightness');press('brightness','ArrowLeft');
      expected(!$('input',card),'unexpected light track');
     }
     expected($('.mc-bright strong',card).textContent==='24%'&&$('.mc-lamp',card).style.getPropertyValue('--power')==='0.24','brightness');
     click('preview');click('preview');click('hue');
     expected($('.mc-lamp',card).dataset.lit==='true'&&$('.mc-bright strong',card).textContent==='24%'&&(!$('input',card)||$('input',card).value==='24'),'restore light');
     break;
    case 'cinema':
     expected(!$('input',card),'unexpected film track');
     if($('.mc-feature',card)){
      if(id==='bili'||id==='twitch'){
       const key=id==='bili'?'caption':'cheer';
       click(key);
       expected(id==='bili'?!$('.mc-bullet',card):!!$('.mc-shout',card),'inline reaction');
       click(key);
       expected(id==='bili'?!!$('.mc-bullet',card):!$('.mc-shout',card),'undo inline reaction');
      }else{
       const frame=()=>$('.mc-wide',card).outerHTML,first=frame();
       click('frame');expected(frame()!==first,'next shot');
       press('frame','ArrowLeft');expected(frame()===first,'previous shot');
       press('frame','End');click('frame');expected(frame()===first,'wrap to first shot');
      }
      break;
     }
     click('rewind');
     expected($('time',card).textContent==='00:15 / 00:18','previous frame wraps');
     press('frame','ArrowLeft');press('frame','ArrowLeft');
     expected($('time',card).textContent==='00:09 / 00:18','seek back two frames');
     click('frame');
     expected($('time',card).textContent==='00:12 / 00:18','seek frame');
     break;
    case 'sound':
     slide('seek',12);
     expected($('time',card).textContent==='00:12','seek audio');
     click('preview');click('preview');
     break;
    case 'canvas':
     if(id==='spectrum'){
      const colors=()=>$$('.mc-ai-art svg',card).map(svg=>svg.querySelector('[data-ink="0"]').getAttribute('fill'));
      const start=colors(),other=(i+1)%4;
      expected(start.length===2&&start[0]===start[1],'master and banner share their primary');
      click('pick-'+other);
      expected(colors().every(c=>c!==start[0]&&c===colors()[0]),'all references recolored');
      click('pick-'+i);
      expected(colors().join()===start.join()&&$('.mc-ai [aria-pressed=true]',card).dataset.act==='pick-'+i,'restore by swatch');
      break;
     }
     if(id==='figma'){
      for(const key of ['Home','ArrowRight','ArrowDown','-'])press('next',key);
      const art=$('.mc-vector',card);
      expected(art.style.width==='38cqw'&&art.style.left==='52%'&&$$('[data-transform=scale]',art).length===4,'vector move and scale');
      break;
     }
     for(const key of ['Home','ArrowRight','ArrowRight','ArrowDown'])
      $('.mc-print',card).dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
     expected(!!$('g[transform*="rotate(30)"]',card)&&!!$('g[transform*="scale(0.9)"]',card),'poster transform');
     break;
    case 'report':
     if(id==='linear-eng'){
      const chosen=$('.build-column.selected b',card).textContent;
      expected(chosen==='#'+(418-(i+1)%5),'advance through five builds');
      click('preview');
      expected($('.build-cover .mc-go b',card).textContent==='3 / 5 通过','overall state');
      slide('day',4);
      expected($('.build-cover .mc-change span',card).textContent.includes('06.30')&&
       $('.build-column.selected b',card).textContent==='#418','select latest build');
      slide('day',4-(i+1)%5);
      break;
     }
     if(id==='hud'){
      slide('level',62);expected($('.mc-gauge text',card).textContent==='62%','dial reading');
      break;
     }
     if(id==='finance-terminal'&&i){
      expected($('.mc-data span',card).textContent.includes('14 天 · '+['NTH','MTR','OAK'][i]),'next alert keeps period');
      expected($('.mc-top .mc-change',card).textContent.includes((i+1)+' / 3'),'alert counter');
      click('preview');
      expected($('.mc-data span',card).textContent.includes('7 天'),'back to weekly prices');
     }
     if(id==='swiss-grid'&&i){
      expected($('.mc-data span',card).textContent.includes('14 天'),'same period after switching metrics');
      click('preview');
      expected($('.mc-data span',card).textContent.includes('7 天'),'return to weekly total');
     }
     click('preview');
     if($('.mc-plot',card))slide('day',4);else click('day-11');
     expected($('.mc-data span',card).textContent.includes($('.mc-plot',card)?'06.21':'06.28'),'selected day');
     if(id==='finance-terminal'){
      if(i)click('day-'+(11+i));
      expected($('.mc-data span',card).textContent.includes('06.'+(28+i)),'quote date');
      expected($$('.mc-quotes path',card).every(path=>path.getAttribute('d').split('L').length===14),'two weeks of quotes');
     }
     break;
    case 'feed':
     if($('.mc-social',card)){
      $('.mc-go',card).click();
      expected($('.mc-go',card).getAttribute('aria-pressed')==='true','one reaction per post');
      break;
     }
     if(id==='red'){
      $('.mc-tile',card).click();
      expected($$('.mc-tile',card).every(b=>b.getBoundingClientRect().width>0)&&$$('.mc-photo-dots i',card).length===5,'inspect in column');
      break;
     }
     click('palette');click('tone-3');
     expected($('code',card).textContent===postColors[previewIndex(byId.get(id),i)][3][3],'swatch');
     break;
    case 'notes':
     if(id==='notepaper'){
      const grams=()=>$$('.bake-grams b',card).map(el=>el.textContent).join('/');
      const original=['100 g/100 g','80 g/100 g','50 g/10 g'][i];
      expected(grams()===original&&$('.bake-index [aria-pressed=true]',card).dataset.act==='pick-'+i,'selected ingredients');
      click('preview');
      expected(grams()===['200 g/200 g','160 g/200 g','100 g/20 g'][i]&&$('.mc-go',card).textContent.trim()==='两模','double batch');
      click('preview');expected(grams()===original,'restore single batch');
      break;
     }
     if(id==='brutal-mono'){
      const badge=()=>$('.type-front',card);
      expected($('.mc-change span:last-child',badge()).textContent===['开发','设计','志愿者'][i]&&
       $('.mc-go b',badge()).textContent===['LIN / 01','KAI / 02','MIA / 03'][i],'assigned badge');
      // A change of guest preserves both typesetting choices.
      expected(badge().dataset.wide===String(i%2===1)&&$('.mc-go',badge()).getAttribute('aria-pressed')===String(i%2===1),'badge settings retained');
      click('preview');click('layout');
      expected(badge().dataset.wide===String(i%2===0)&&$('.mc-go',badge()).getAttribute('aria-pressed')===String(i%2===0),'badge controls');
      expected($('.reader-size',badge()).textContent===(i%2===0?'字重 900字距 ＋12%':'字重 700字距 0%'),'badge typesetting');
      break;
     }
     click('preview');click('layout');
     expected($('.mc-document',card).dataset.wide==='true','wide article');
     break;
    case 'journal':{
     const picture=$('.mc-expand',card),act=picture.dataset.act;
     if(act!=='next')picture.click();
     expected(act==='zoom'?!!$('.mc-contact',card):!!$('.mc-spread',card),'photo treatment');
     if(picture.hasAttribute('aria-pressed'))expected($('.mc-expand',card).getAttribute('aria-pressed')==='true',act);
     break;
    }
    case 'shop':
     if($('.mc-product',card)){
      const button=$('.mc-go',card);
      if(button.dataset.act!=='next'){
       button.click();
       expected($('.mc-go',card).getAttribute('aria-pressed')==='true','product feedback');
      }else expected(button.textContent.includes(shopGoods[previewIndex(byId.get(id),i)][0]),'current product');
     }else click('zoom');
     break;
    case 'books':
     click('preview');click('chapter');break;
    case 'wallet':
     click('preview');click('entry');break;
    case 'tickets':
     if(id==='vintage'){
      click('admit');
      expected(!!$('.mc-perforated + [aria-pressed=true]',card)&&!$('.mc-qty',card),'detach stub');
      break;
     }
     click('preview');click('time');click('more');
     expected($('.mc-go',card).textContent.includes('¥'+2*exhibitions[previewIndex(byId.get(id),i)][6]),'ticket total');
     break;
    case 'guide':
     click('leg');click('leg');
     expected($('.pd-map>path[stroke-width="8"]',card).getAttribute('d')===routeLegs[previewIndex(byId.get(id),i)][1][1],'route step');
     break;
    case 'quiz':
     expected(!!$('.mc-figure .lesson-art',card)&&!$('[data-act^=answer-]',card)&&+$('.sc',card).dataset.step===i,'one illustration');
     break;
    case 'chat':
     if(id==='claude'){
      if(!i)click('preview');
      expected($('.mc-go',card).getAttribute('aria-pressed')==='true'&&!$('.mc-reply',card)&&
       $('.mc-welcome strong',card).textContent===inviteOpenings[i],'inline invitation version');
      if(i===2){
       click('preview');
       expected($('.mc-go',card).getAttribute('aria-pressed')==='false'&&!$('[data-act^="prompt-"]',card),'back to initial request');
      }
     }
     else if(id==='soft-glow'){
      click('heart');
      expected($('.mc-react',card).getAttribute('aria-pressed')==='true'&&!$('.mc-threads [data-act=preview]',card),'single reaction');
     }
     else{
      click('preview');
      if(isAssistant(byId.get(id)))expected($('.mc-go',card).getAttribute('aria-pressed')==='true'&&!$('.mc-reply',card),'inline response');
      else click('variant');
     }
     break;
    case 'tasks':
     for(const el of $$('[data-phase]',card)){
      const {act,phase}=el.dataset;
      click(act);
      expected(+$('.mc-window [data-act="'+act+'"]',card).dataset.phase===(id==='primer'?(+phase===2?0:2):(+phase+1)%3),'change '+act);
     }
     break;
    default:throw Error(scene);
   }
  }
  check(frames,i+' opened');
  for(const card of frames){
   const click=act=>$(`[data-act="${act}"]`,card).click();
   switch($('.mc',card).dataset.mini){
    case 'journal':
     if(card.dataset.scene==='romance'){
      const message=$('textarea[data-adjust-cover=postcard]',card);
      if(message?.value!==instances.get('romance').greetings[i])issues.push(['romance',i,'editable greeting']);
      click('postcard');
      if(!$('.journal-lens',card)||!$('[data-act=preview]',card))issues.push(['romance',i,'return to photo']);
      break;
     }
     if($('.mc-contact',card))click('zoom');
     click('preview');break;
    case 'shop':
     if($('.mc-product',card)){
      if($('.mc-go',card).dataset.act!=='next')$('.mc-go',card).click();
      break;
     }
     click('zoom');click('preview');click('more');
     if(!$('.mc-go',card).textContent.includes(numeric(shopGoods[previewIndex(byId.get(card.dataset.scene),i)][3]*2)))issues.push([card.dataset.scene,i,'subtotal']);
     break;
    case 'guide':click('leg');break;
    case 'tickets':if($('.mc-perforated',card))click('admit');break;
    case 'books':click('chapter');break;
    case 'feed':if($('.mc-social',card))$('.mc-go',card).click();else if($('.mc-tile',card))$('.mc-tile',card).click();else click('close-palette');break;
    case 'wallet':
     click('preview');
     if(i===0)click('hide');
     if($('.mc-wallet strong',card).textContent!==(card.dataset.scene==='bloom-glass'?'••••':'¥••••'))issues.push([card.dataset.scene,i,'account privacy']);
     click('preview');
     if(/\d/.test($('.mc-ledger strong',card).textContent+$('.mc-ledger small',card).textContent))issues.push([card.dataset.scene,'hidden amounts']);
     break;
    case 'report':if(!$('.mc-gauge',card))click('preview');break;
   }
  }
  check(frames,i+' detail');
 }
 return {cards:cards.length,count,issues:issues.slice(0,30)};
}
async function checkGestures(p){
 p.setDefaultTimeout(6000);
 const card=id=>p.locator('#gallery [data-card="'+id+'"]');
 const act=(id,key)=>card(id).locator('[data-act="'+key+'"]');
 const drag=async(target,start,end)=>{
  await target.evaluate(e=>e.scrollIntoView({block:'center'}));
  const box=await target.boundingBox();
  const at=(x,y)=>[box.x+box.width*x,box.y+box.height*y];
  await p.mouse.move(...at(...start));await p.mouse.down();
  await p.mouse.move(...at(...end),{steps:8});
  await p.mouse.up();
 };
 await p.setViewportSize({width:1366,height:880});
 await p.click('[data-cat=visual]');
 const url=p.url();
 const brand=card('spectrum').locator('.mc-ai-art');
 const palette=()=>card('spectrum').locator('.mc-ai [aria-pressed=true]').getAttribute('data-act');
 const fills=()=>brand.locator('svg').evaluateAll(list=>list.map(svg=>svg.querySelector('[data-ink="0"]').getAttribute('fill')));
 await brand.press('Home');
 assert.deepEqual(await fills(),['#306344','#306344']);
 await brand.click();
 assert.deepEqual(await fills(),['#134DDC','#134DDC']);
 assert.equal(await palette(),'pick-0');
 await act('spectrum','pick-1').click();
 assert.deepEqual(await fills(),['#6724BA','#6724BA']);
 assert.equal(await palette(),'pick-1');
 await act('spectrum','pick-1').press('ArrowDown');
 assert.equal(await palette(),'pick-2');
 assert.ok(await act('spectrum','pick-2').evaluate(e=>e===document.activeElement));
 await act('spectrum','pick-2').press('ArrowUp');
 assert.equal(await palette(),'pick-1');
 await brand.press('Enter');
 assert.deepEqual(await fills(),['#026D70','#026D70']);
 const vector=card('figma').locator('.mc-vector');
 const size=()=>vector.evaluate(el=>parseFloat(el.style.width));
 await drag(vector,[.5,.5],[.75,.6]);
 assert.ok(await vector.evaluate(el=>parseFloat(el.style.left)>56));
 assert.equal(await size(),40);
 await drag(vector.locator('i').first(),[.5,.5],[2,2]);
 assert.ok(await size()<36&&await size()>24);
 assert.equal(await card('figma').locator('.sc').getAttribute('data-step'),'0');
 await vector.press('Home');
 assert.equal(await size(),40);
 await vector.press('Enter');
 assert.equal(await card('figma').locator('.sc').getAttribute('data-step'),'1');
 const route=act('liquid','next');
 const ports=()=>route.locator('.ferry-port').allTextContents();
 await drag(route,[.25,.8],[.65,.8]);
 assert.deepEqual(await ports(),['白沙码头','南湾码头']);
 assert.match(await route.getAttribute('aria-label'),/09:40.*B1/);
 await route.press('ArrowLeft');
 assert.match(await route.getAttribute('aria-label'),/09:30.*A2/);
 assert.deepEqual(await ports(),['南湾码头','白沙码头']);
 assert.equal(await route.evaluate(el=>el===document.activeElement),true);
 const photo=act('muji','zoom');
 await act('muji','next').click();
 await photo.hover();
 assert.equal(await photo.locator('.lab-art').evaluate(el=>getComputedStyle(el).scale),'none');
 assert.ok(await card('muji').locator('.mc-goods').isVisible());
 await photo.click();
 assert.ok(await card('muji').locator('.mc-full-photo').isVisible());
 await photo.click();
 assert.ok(await card('muji').locator('.mc-goods').isVisible());
 const gradient=act('mesh','next');
 const step=id=>card(id).locator('.sc').getAttribute('data-step');
 await drag(gradient,[.2,.55],[.67,.33]);
 assert.equal(await step('mesh'),'0');
 assert.ok(Math.abs(await gradient.evaluate(el=>parseFloat(el.parentElement.style.getPropertyValue('--flow-x')))-67)<2);
 await gradient.click();
 assert.equal(await step('mesh'),'1');
 const stack=act('isometric','more');
 await stack.click();await stack.click();
 assert.equal(await stack.locator('..').locator('svg g').count(),5);
 await stack.press('ArrowDown');
 assert.match(await card('isometric').locator('.iso-tools').textContent(),/04/);
 await act('riso','plus').click();
 assert.equal(await act('riso','minus').textContent(),'2 mm');
 await act('riso','minus').click();
 assert.equal(await act('riso','minus').textContent(),'1 mm');
 await act('riso','plus').press('ArrowLeft');
 assert.equal(await act('riso','minus').textContent(),'0 mm');
 const lamp=card('skeuo-dark');
 await drag(lamp.locator('.lamp-dimmer'),[.5,.18],[.83,.5]);
 assert.ok(Math.abs(+await lamp.locator('input').inputValue()-82)<=2);
 await lamp.locator('input').press('Home');
 assert.equal(await lamp.locator('.mc-lamp').getAttribute('data-lit'),'false');
 await act('skeuo-dark','brightness').click();
 assert.equal(await lamp.locator('input').inputValue(),'25');
 await act('skeuo-dark','brightness').click();
 assert.equal(await lamp.locator('input').inputValue(),'50');
 const jelly=card('jelly'),shade=act('jelly','preview');
 const light=()=>jelly.locator('.mc-bright strong').innerText();
 const hue=()=>jelly.locator('.mc-lamp').evaluate(el=>el.style.getPropertyValue('--lamp'));
 // The preceding dial may be several screens away. Let the browser paint this card before reading visible text.
 await shade.hover();
 assert.equal(await jelly.locator('.mc').getAttribute('data-mini'),'home');
 assert.doesNotMatch(await jelly.innerText(),/设计练习|答题|设计小课/);
 assert.equal(await light(),'68%');
 await drag(shade,[.55,.45],[.25,.45]);
 assert.ok(Math.abs(parseInt(await light())-39)<=1);
 assert.equal(await shade.getAttribute('aria-pressed'),'true');
 await shade.press('End');await shade.press('ArrowLeft');
 assert.equal(await light(),'95%');
 await shade.press('Space');assert.equal(await light(),'0%');
 await shade.press('Enter');assert.equal(await light(),'95%');
 const warm=await hue();
 await act('jelly','hue').click();
 assert.notEqual(await hue(),warm);
 const tint=await hue();
 for(let i=0;i<3;i++)await act('jelly','next').click();
 assert.equal(await light(),'95%');assert.equal(await hue(),tint);
 const wallet=card('bloom-glass');
 await wallet.locator('.mc-wallet strong').click();
 assert.ok(await wallet.locator('.mc-ledger').isVisible());
 assert.equal(await wallet.locator('.sc').getAttribute('data-step'),'0');
 await act('bloom-glass','preview').click();
 await act('bloom-glass','hide').click();
 assert.equal(await wallet.locator('.mc-wallet strong').textContent(),'••••');
 const sticker=act('maximal','pick-0');
 await drag(sticker,[.5,.5],[.12,.6]);
 const offset=()=>sticker.evaluate(el=>parseFloat(el.style.translate));
 const x=await offset();
 assert.ok(x<0);
 await sticker.press('ArrowLeft');
 assert.ok(await offset()<x);
 await act('organic','brew').press('Enter');
 assert.ok(await card('organic').locator('.tea-cup').isVisible());
 await act('luxury','cap').press('Space');
 assert.equal(await act('luxury','cap').getAttribute('aria-pressed'),'true');
 await p.setViewportSize({width:390,height:844});
 const touch=await p.context().newCDPSession(p);
 async function swipe(el,dx,dy){
  await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  await p.waitForTimeout(180);
  const box=await el.boundingBox();
  const point=i=>[{x:box.x+box.width/2+dx*i/8,y:box.y+box.height/2+dy*i/8}];
  const send=(type,touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints});
  await send('touchStart',point(0));
  for(let i=1;i<=8;i++)await send('touchMove',point(i));
  await send('touchEnd',[]);
  // Chromium can consume the next tap as a fling cancel after a touch swipe.
  await p.waitForTimeout(480);
 }
 await brand.press('Home');
 await tapCard(brand);
 assert.equal(await palette(),'pick-0');
 await act('spectrum','pick-1').tap();
 assert.deepEqual(await fills(),['#6724BA','#6724BA']);
 await swipe(gradient,60,0);
 assert.equal(await step('mesh'),'1');
 await tapCard(photo);
 assert.ok(await card('muji').locator('.mc-full-photo').isVisible());
 await photo.tap();
 assert.ok(await card('muji').locator('.mc-goods').isVisible());
 const sugar=()=>card('candy').locator('.festival-star path').first().getAttribute('fill');
 const beforeCandy=await sugar();await tapCard(act('candy','next'));
 assert.notEqual(await sugar(),beforeCandy);assert.equal(await step('candy'),'1');
 const film=card('filmnoir').locator('.mc-cinema');
 const played=()=>film.evaluate(el=>parseFloat(el.style.getPropertyValue('--played')));
 await tapCard(act('filmnoir','frame'));
 assert.equal(Math.round(await played()),33);
 await act('filmnoir','frame').press('ArrowLeft');
 assert.equal(Math.round(await played()),17);
 await tapCard(act('apple','brightness'));
 assert.equal(await card('apple').locator('.mc-bright strong').textContent(),'75%');
 await tapCard(card('spotify').locator('.mc-music strong'));
 assert.equal(await step('spotify'),'1');
 assert.equal(await act('spotify','preview').getAttribute('aria-pressed'),'false');
 await act('spotify','next').tap();
 assert.equal(await step('spotify'),'2');
 // Let the scroll settle before tapping the next group on a small viewport.
 async function tapCard(target){
  await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await p.waitForTimeout(200);
  await target.tap();
 }
 await tapCard(act('red','tile-1'));
 const dots=card('red').locator('.mc-photo-dots i');
 assert.equal(await dots.count(),5);
 assert.equal(await dots.last().evaluate(e=>e.style.background),'rgb(222, 194, 179)');
 assert.ok(await card('red').locator('.mc-tile').last().isVisible());
 const face=()=>card('duo').locator('.lesson-art').innerHTML();
 const fruit=[await face()];
 for(let i=1;i<=4;i++){
  await tapCard(act('duo','next'));
  assert.equal(await step('duo'),String(i%4));
  fruit.push(await face());
 }
 assert.equal(new Set(fruit.slice(0,4)).size,4);
 assert.equal(fruit[4],fruit[0]);
 assert.equal(await card('duo').locator('[data-act^=answer-]').count(),0);
 await swipe(route,-80,0);
 assert.equal(await step('liquid'),'1');
 await swipe(route,0,-85);
 assert.equal(await step('liquid'),'1');
 await tapCard(route);assert.equal(await step('liquid'),'0');
 await swipe(shade,-60,0);
 const dim=await light();
 assert.ok(Math.abs(parseInt(dim)-61)<=1);
 await swipe(shade,0,-90);
 assert.equal(await light(),dim);
 await tapCard(shade);assert.equal(await light(),'0%');
 await shade.tap();assert.equal(await light(),dim);
 assert.equal(await hue(),tint);
 await tapCard(card('spotify').locator('.mc-wave input'));
 assert.ok(+await card('spotify').locator('input').inputValue()>10);
 await act('spotify','preview').tap();
 await p.waitForFunction(()=>document.querySelector('.d-spotify .mc-go').getAttribute('aria-pressed')==='true');
 await act('spotify','preview').tap();
 await touch.detach();
 assert.equal(p.url(),url);
 assert.equal(await p.locator('#detail[open]').count(),0);
 console.log('Pointer drag, keyboard and touch previews OK');
}
// Check an actual mouse pass with motion enabled. Sample the rendered object
// separately from the button that owns the hit area.
async function checkMouseFeedback(b){
 const p=await prep(b,1366,870,{reducedMotion:'no-preference'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addStyleTag({content:'#gallery .cover{content-visibility:visible!important}'});
 const checks=[
  ['candy','.ex-picture','.festival-star','scale'],
  ['mesh','.flow-field','.flow-field','opacity','::before'],
  ['spectrum','.mc-ai-art','.mc-ai-art svg:first-child','scale'],
  ['spectrum','[data-act=pick-2]','[data-act=pick-2] i:first-child','scale'],
  ['spotify','.mc-hit','.mc-music .lab-art','scale'],
  ['stripe','.ex-picture','.ex-stripe i','translate'],
  ['bloom-glass','.mc-wallet .mc-go','.mc-wallet','opacity','::before'],
  ['luxury','.bottle','.bottle i','translate'],
  ['china','.mc-hit','.mc-book>div:first-child','transform'],
  ['apple','.mc-hit','.lamp-model span','translate'],
  ['duo','.mc-figure','.mc-figure>svg','rotate'],
  ['jelly','.mc-hit','.lamp-model span','translate'],
  ['isometric','.iso-stack','svg g:last-child','translate'],
  ['pixel','.camp-sky','svg circle','scale']
 ];
 const settle=async root=>root.evaluate(async el=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  for(const animation of el.getAnimations({subtree:true}))if(animation instanceof CSSTransition)animation.finish();
 });
 // A former stamp or button can now cover the whole illustration. The hit area
 // must stay in place even when its contents animate or reduced motion is on.
 async function checkSurface(selector){
  const target=p.locator('#gallery '+selector);
  await target.hover();await settle(target);
  const style=await target.evaluate(el=>{
   const s=getComputedStyle(el);
   return [s.rotate,s.transform,s.boxShadow,s.outlineStyle,s.textDecorationLine];
  });
  assert.deepEqual(style,['none','none','none','none','none'],selector+' exposed its hit area');
 }
 await checkSurface('.d-ink button');
 await checkSurface('.d-claude .mc-change');
 const scroll=p.locator('#gallery .d-ink button');
 await scroll.hover();await p.mouse.down();await settle(scroll);
 assert.equal(await scroll.evaluate(el=>getComputedStyle(el).transform),'none');
 await p.mouse.up();
 await p.mouse.move(1,1);
 await p.keyboard.press('Tab');await scroll.focus();
 assert.ok(await scroll.evaluate(el=>el.matches(':focus-visible')&&getComputedStyle(el).outlineStyle!=='none'&&parseFloat(getComputedStyle(el).outlineOffset)<0));
 await scroll.press('Enter');
 assert.equal(await p.locator('#gallery .d-ink').getAttribute('data-step'),'2');
 await scroll.blur();
 for(const [id,control,art,prop,pseudo] of checks){
  const root=p.locator('#gallery .d-'+id);
  const target=root.locator(control);
  const state=()=>root.evaluate(el=>[el.dataset.step,el.textContent,...Array.from(el.querySelectorAll('input'),i=>i.value)]);
  const value=()=>root.locator(art).evaluate((el,[prop,pseudo])=>getComputedStyle(el,pseudo)[prop],[prop,pseudo]);
  await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const before=await value(),initial=await state();
  await target.hover();await settle(root);
  assert.notEqual(await value(),before,id+' hover '+prop);
  assert.deepEqual(await state(),initial,id+' hover changed the demo');
  await p.mouse.move(1,1);await settle(root);
  assert.equal(await value(),before,id+' hover did not clear');
 }
 const wave=p.locator('#gallery .d-spotify .mc-wave');
 await wave.hover();
 assert.equal(await wave.locator('.near-beat').count(),1);
 await p.mouse.move(1,1);
 assert.equal(await wave.locator('.near-beat').count(),0);
 const vapor=p.locator('#gallery [data-card=vapor]');
 await vapor.locator('.v-type [data-act=prev]').click();
 await vapor.locator('.card-name button').hover();
 await settle(vapor);
 assert.equal(await vapor.locator('.v-type b').textContent(),'Mirage');
 assert.equal(await vapor.locator('.cover input[type=range]').count(),0);
 assert.equal(await vapor.locator('.cover').evaluate(el=>el.scrollWidth-el.clientWidth),0);
 const material=p.locator('#gallery .d-material');
 await material.locator('.md-plus').click();
 await settle(material);
 assert.equal(await material.locator('.md-list button').count(),4);
 assert.ok(await material.evaluate(el=>{
  const button=el.querySelector('.md-plus');
  const row=el.querySelector('.md-list button:last-child').getBoundingClientRect();
  const minus=button.querySelector('.ico path').getBoundingClientRect();
  return row.right<button.getBoundingClientRect().left&&minus.width>minus.height;
 }),'The last row must clear the horizontal remove control');
 const paper=p.locator('#gallery .d-paper');
 await paper.locator('button').click();
 await settle(paper);
 assert.ok(await paper.evaluate(el=>{
  const grove=el.querySelector('.paper-grove');
  const front=el.querySelector('.paper-layers>path:nth-of-type(5)');
  const tree=grove.querySelector('path:nth-of-type(5)');
  return getComputedStyle(grove).transform===getComputedStyle(front).transform&&
    Math.abs(tree.getCTM().e-(grove.getCTM().e+25*grove.getCTM().a))<.1&&
    Math.abs(tree.getCTM().f-(grove.getCTM().f+49*grove.getCTM().d))<.1;
 }),'The fifth tree must retain its own transform on hover');
 for(const [key,count] of [['ArrowRight',7],['ArrowLeft',14]]){
  for(let i=0;i<count;i++)await p.keyboard.press(key);
  await settle(paper);
  assert.ok(await paper.evaluate(el=>{
   const box=el.getBoundingClientRect();
   // Only the five paper sheets span the canvas. The nested cabin windows move
   // with the forest. Test both celestial bodies, including the actual crescent.
   const layers=Array.from(el.querySelectorAll('.paper-layers > path[fill]'));
   const inside=Array.from(el.querySelectorAll('.paper-layers > circle,.paper-moon,.paper-grove path[fill]'));
   return Math.abs(parseFloat(el.style.getPropertyValue('--pan')))===1&&layers.length===5&&
    inside.length===3&&inside.every(shape=>{
     const rect=shape.getBoundingClientRect();
     return rect.width>0&&rect.left>=box.left&&rect.right<=box.right&&rect.top>=box.top&&rect.bottom<=box.bottom;
    })&&layers.every(path=>{
     const layer=path.getBoundingClientRect();
     return layer.left<=box.left+.5&&layer.right>=box.right-.5;
    });
  }),key+' exposed a sheet edge or cropped the sun, crescent or cabin lights');
 }
 const lamp=p.locator('#gallery .d-bento-ui .mc-lamp');
 await lamp.locator('.mc-hit').click();
 await settle(lamp);
 assert.equal(await lamp.getAttribute('data-lit'),'false');
 assert.doesNotMatch(await lamp.locator('.lamp-model span').evaluate(e=>getComputedStyle(e).filter),/drop-shadow/);
 const stickers=p.locator('#gallery .d-maximal');
 await stickers.locator('.mx.three').click();
 await settle(stickers);
 assert.ok(await stickers.evaluate(el=>Array.from(el.querySelectorAll('.mx')).every(sticker=>{
  const box=sticker.getBoundingClientRect();
  return sticker.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
 })),'Raising the strip covered the center of another sticker');
 const book=p.locator('#gallery .d-china');
 await book.locator('[data-act=read-book]').click();
 await book.locator('[data-act=chapter]').click();
 await book.locator('.mc-chapter').evaluate(async el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)));
 assert.equal(await book.locator('.mc-chapter>div:last-child').evaluate(el=>getComputedStyle(el).transform),'none');
 assert.match(await book.locator('.mc-chapter small').last().textContent(),/02 \/ 03/);
 await book.locator('[data-act=bookmark]').click();
 await book.locator('[data-act=preview]').click();
 await book.locator('[data-act=resume]').click();
 assert.equal(await book.locator('[data-act=bookmark]').getAttribute('aria-pressed'),'true');
 assert.match(await book.locator('.mc-chapter small').last().textContent(),/02 \/ 03/);
 await p.emulateMedia({reducedMotion:'reduce'});
 for(const selector of ['.d-ink button','.d-candy .ex-picture','.d-duo .mc-figure','.d-jelly .mc-hit','.d-riso .riso-plate','.d-claude .mc-change']){
  await checkSurface(selector);
 }
 const flow=p.locator('#gallery .flow-field');
 await flow.hover();
 assert.equal(await flow.evaluate(el=>el.style.getPropertyValue('--aim-x')),'');
 assert.deepEqual(errors,[]);
 await p.close();
 console.log('Mouse feedback, state preservation and reduced motion OK');
}
(async()=>{
 const b=await launch();
 try{
  const errors=[];
  const p=await prep(b,1366,870,{reducedMotion:'reduce',hasTouch:true});
  p.on('pageerror',e=>errors.push(e.message));
  await readArtwork(p);
  await p.addStyleTag({content:'#gallery .cover{content-visibility:visible!important}'});
  for(const width of [1366,390,320]){
   await p.setViewportSize({width,height:870});
   await p.click('[data-cat=visual]');
   const result=await p.evaluate(exerciseCovers);
   console.log(width,result);
   assert.equal(result.cards,67);
   assert.equal(result.count,253);
   assert.deepEqual(result.issues,[]);
   assert.deepEqual(errors,[]);
  }
  await checkGestures(p);
  assert.deepEqual(errors,[]);
  await p.close();
  await checkMouseFeedback(b);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
