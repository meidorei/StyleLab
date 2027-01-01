// Review in disposable browser storage. Never write to the review files.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {fs,launch}=require('./common.cjs');
const {output}=require('./style-review.cjs');
const count=require('./expected.cjs').categories.visual;
const html=fs.readFileSync(output,'utf8');
assert.doesNotMatch(html,/const reviewAssessment=|恢复原评|Codex 复评/);
const blank={choice:'待评',note:''};
const errors=[];

async function open(browser,width,height,touch=false){
  const page=await browser.newPage({locale:'zh-CN',viewport:{width,height},hasTouch:touch,isMobile:touch,
    reducedMotion:'reduce',offline:true});
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network request '+r.url().slice(0,100))});
  await page.goto(pathToFileURL(output).href);
  await page.waitForSelector('#gallery .sample.live');
  await page.evaluate(()=>Promise.all([...document.images].map(image=>image.decode())));
  const sizes=await page.evaluate(()=>[...new Set($$('#pairs img').map(el=>el.src))].length);
  assert.equal(sizes,2*count);
  assert.equal(await page.textContent('#review-count'),'已评 0 / '+count);
  assert.equal(await page.textContent('#kept'),'保留 0');
  assert.equal(await page.textContent('#redo'),'重做 0');
  assert.equal(await page.locator('.review-pair[data-status=待评]:not(.has-note)').count(),count);
  assert.equal(await page.evaluate(()=>reviewPairs.filter(p=>p.updated).length),62);
  assert.deepEqual(await page.locator('.review-pair.revised-style').evaluateAll(tiles=>tiles.map(t=>t.dataset.id).sort()),
    ['alipay','dark','ink','japan-edit','mesh','pixel']);
  return page;
}

async function layout(page,width,height,all=false){
  await page.setViewportSize({width,height});
  const report=await page.evaluate(async all=>{
    const problems=[];
    const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const inside=(node,parent)=>{
      if(!node)return false;
      const r=node.getBoundingClientRect();
      const outer=parent?parent.getBoundingClientRect():{top:0,left:0,right:innerWidth,bottom:innerHeight};
      return r.width>0&&r.height>0&&r.top>=outer.top-1&&r.left>=outer.left-1&&
        r.bottom<=outer.bottom+1&&r.right<=outer.right+1;
    };
    await settle();
    const tiles=$$('.review-pair'),sheet=$('#pairs');
    if(innerWidth>=1024&&innerHeight>=600&&innerWidth/innerHeight>1.1){
      const portion=$('.review-focus').clientWidth/innerWidth;
      if(portion<.63||portion>.65)problems.push('preview width '+portion);
    }
    for(const tile of tiles){
      if(tile.dataset.status!=='待评'||tile.classList.contains('has-note'))problems.push(tile.id+' verdict');
      const images=$$('img',tile);
      if(!inside(tile)||!inside(tile,sheet)||images.length!==2||
         !images.every(img=>img.naturalHeight&&inside(img,tile)))problems.push(tile.id+' thumbnail');
    }
    sheet.focus({preventScroll:true});
    const press=key=>sheet.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
    press('Home');
    for(const tile of all?tiles:[tiles[0]]){
      await settle();
      const id=tile.dataset.id,item=byId.get(id);
      const stage=$('#detail .study-stage'),card=$('#gallery .cover'),app=stage.firstElementChild;
      if($('.sample.live',card)?.dataset.scene!==id||currentStyle()!==item||
         (app.dataset.design||app.dataset.skin)!==id||$('#name').textContent!==item.zh||
         $('#scene').textContent!==studyScene(item)[0]||sheet.getAttribute('aria-activedescendant')!==tile.id||
         tile.getAttribute('aria-selected')!=='true')problems.push(id+' mismatch');
      for(const node of [card,stage,app]){
        if(!inside(node)||!inside(node,node.closest('.review-frame')))problems.push(id+' clipped '+node.className);
      }
      if(stage.scrollWidth>stage.clientWidth+1||$$('*',stage).some(node=>node.clientHeight&&
          node.scrollHeight>node.clientHeight+2&&['auto','scroll'].includes(getComputedStyle(node).overflowY))){
        problems.push(id+' internal scroll');
      }
      if(!['#name','#verdict','#note'].every(s=>inside($(s),$('.review-focus'))))problems.push(id+' editor');
      const note=$('#note');
      if(note.value!==''||$('.review-byline label').textContent!=='我的评审'||
          $('#ordinal').textContent!==(1+Number(tile.dataset.index))+' / '+tiles.length||
          $('[data-verdict][aria-pressed=true]'))problems.push(id+' assessment');
      if($('#name').classList.contains('revised-style')!==['japan-edit','mesh','alipay','dark','pixel','ink'].includes(id))problems.push(id+' revised badge');
      if($('#name').classList.contains('updated-style')!==reviewPairs[+tile.dataset.index].updated)problems.push(id+' update badge');
      if(note.scrollHeight>note.clientHeight+1||note.scrollWidth>note.clientWidth+1)problems.push(id+' note scroll');
      if(!inside($('#restart'))||!inside($('#export')))problems.push(id+' toolbar');
      if(innerWidth===1440&&innerHeight===900){
        // The previous equal-width layout fitted each application into a 672 × 468 frame.
        const before=Math.min(672/stage.offsetWidth,468/stage.offsetHeight);
        const scale=stage.getBoundingClientRect().width/stage.offsetWidth;
        if(card.getBoundingClientRect().width<400||scale<before*1.04)problems.push(id+' small preview');
        if(id==='red'){
          // The three-column wall fits under the cover. Check its full design size
          // and the actual fit in this frame, independently of the portrait layout.
          const frame=stage.closest('.review-frame'),box=stage.getBoundingClientRect();
          const tiles=$$('.post-wall .post-tile',app);
          const columns=new Set(tiles.map(t=>Math.round(t.getBoundingClientRect().left)));
          if(app.offsetHeight<750||Math.abs(box.height-frame.clientHeight)>1||
             tiles.length!==6||columns.size!==3||tiles.some(t=>t.getBoundingClientRect().width<150||!inside(t,frame))){
            problems.push(id+' note wall size or columns');
          }
        }
      }
      const root=document.documentElement;
      if(root.scrollWidth>innerWidth||root.scrollHeight>innerHeight||scrollY||scrollX)problems.push(id+' scroll');
      if(all)press('ArrowRight');
    }
    return {count:tiles.length,unique:new Set(tiles.map(tile=>tile.dataset.id)).size,problems};
  },all);
  assert.deepEqual(report,{count,unique:count,problems:[]},width+'×'+height+' '+JSON.stringify(report.problems.slice(0,8)));
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height,all?count+' live pairs':'all thumbnails','fit');
}

async function stablePreview(page,width,height){
  await page.setViewportSize({width,height});
  const cases={
    minimal:['bag','spec','bag','spec','bag'],
    alipay:['mode:1','row:1','category:1','mode:0','month:1','row:0'],
    candy:['day:4','more','issue','edit','day:1'],
    flat:['pick:14','confirm','leg:1','pick:10','confirm','leg:0'],
    'japan-edit':['site:1','site:2','site:0'],
    'linear-eng':['build:2','step:2','rerun','build:1'],
    editorial:['read','page:1','page:2','page:3','page:4','page:5','page:0','read','photo'],
    risograph:['plate:3','spot:2','plate:1','save','prev','shelf','return:9'],
    neo:['parts','track:1','parts'],
    red:['post:0','back','post:1','back','post:2','back','post:3','back','post:4','back','post:5','back'],
    notion:['image','preview','preview'],
    academic:['spot:1','request','volume:2','request','withdraw'],
    nordic:['place:1','save','power','place:2','place:1'],
    organic:['tea:1','cup:1','brew','early','again','tea:0','brew','finish'],
    figma:['text','type:2','order','undo','proof','edit'],
    spectrum:['ink:1','swatch:2','compare','compare','undo'],
    'brutal-mono':['tools','gap:2','team:2','flip','approve','guest:2','guest:0','edit'],
    grey:['part:1','pin','part:2','pin','part:4','pin','replace:1'],
    discord:['room:1','museum','shortcut:0'],
    memphis:['tool:2','press:2','bag','time:1']
  };
  const samples=await page.evaluate(async cases=>{
    const root=$('#detail .study-stage');
    const settle=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    const report={};
    for(const [id,ops] of Object.entries(cases)){
      const tile=$('#pair-'+id);
      tile.dispatchEvent(new PointerEvent('pointermove',{isPrimary:true,bubbles:true,pointerType:'mouse'}));
      await new Promise(done=>setTimeout(done,180));
      if(tile.getAttribute('aria-selected')!=='true')throw Error('Cannot select '+id);
      $('#restart').click();
      await settle();
      const frame=root.closest('.review-frame').getBoundingClientRect(),positions=[];
      const read=step=>{
        const box=root.firstElementChild.getBoundingClientRect();
        const hero=$('.sono-hero',root)?.getBoundingClientRect();
        if(box.top<frame.top-1||box.bottom>frame.bottom+1||box.right>frame.right+1||box.left<frame.left-1||
           scrollX||scrollY)throw Error(id+' clipped or scrolled at '+step);
        positions.push([box.x,box.y,box.width,hero?.width,hero?.height,hero?.y,$('.sono-buy',root)?.getBoundingClientRect().y]);
      };
      read('initial');
      for(const op of ops){
        const [key,value]=op.split(':');
        const action=$('[data-choice="'+op+'"]',root)||$('[data-op="'+key+'"]'+(value?'[data-key="'+value+'"]':''),root);
        if(!action||action.disabled)throw Error(id+' unavailable action '+op);
        action.click();
        await settle();
        read(op);
        if(id==='red'&&key==='post'&&!$('.post-focus [data-op="mark"][data-key="'+value+'"]',root)){
          throw Error('Wrong note opened for '+op);
        }
      }
      if(id==='minimal'&&!$('[role=status]',root))throw Error('Bag feedback missing');
      if(id==='editorial'&&!$('.pd-contact',root))throw Error('Photo view missing');
       if(id==='risograph'&&(!$('.hill-scene .hill-print[data-plate="1"]',root)||!$('[data-choice="spot:2"][aria-pressed=true]',root)))throw Error('Blue plate or tree missing');
      report[id]=positions;
    }
    return report;
  },cases);
  for(const [id,positions] of Object.entries(samples)){
    for(const position of positions)assert.deepEqual(position,positions[0],id+' moved or zoomed');
  }
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height,'stable controls, artwork and text scale across',Object.keys(samples).length,'flows');
}

async function review(page){
  await page.setViewportSize({width:1366,height:768});
  const current=()=>page.getAttribute('#gallery .sample','data-scene');
  const [fresh]=await Promise.all([page.waitForEvent('download'),page.click('#export')]);
  const initial=JSON.parse(fs.readFileSync(await fresh.path(),'utf8'));
  assert.deepEqual(initial.totals,{保留:0,重做:0,待评:count});
  assert.equal(new Set(initial.items.map(row=>row.id)).size,count);
  for(const {choice,note} of initial.items)assert.deepEqual({choice,note},blank);
  await page.hover('#pair-neo');
  await page.waitForSelector('#gallery [data-scene="neo"]');
  await page.keyboard.press('Home');
  assert.equal(await current(),'glass');
  await page.click('#gallery .bank-card');
  assert.equal(await page.getAttribute('#gallery .sc','data-step'),'1');
  await page.click('#detail .pd-wallet');
  assert.equal(await page.getAttribute('#detail .pd-wallet','aria-pressed'),'true');
  await page.click('[data-verdict="重做"]');
  await page.fill('#note','卡面高光');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await current(),'glass');
  await page.hover('#pair-neo');
  await page.waitForSelector('#gallery [data-scene="neo"]');
  assert.equal(await page.inputValue('#note'),'');
  await page.click('[data-verdict="保留"]');
  assert.equal(await page.getAttribute('#pair-neo','data-status'),'保留');
  assert.equal(await page.textContent('#kept'),'保留 1');
  await page.click('[data-verdict="保留"]');
  assert.equal(await page.getAttribute('#pair-neo','data-status'),'待评');
  await page.click('[data-verdict="重做"]');
  await page.hover('#pair-glass');
  await page.waitForSelector('#gallery [data-scene="glass"]');
  assert.equal(await page.getAttribute('#detail .pd-wallet','aria-pressed'),'true');
  await page.click('#restart');
  assert.equal(await page.getAttribute('#detail .pd-wallet','aria-pressed'),'false');
  assert.equal(await page.inputValue('#note'),'卡面高光');
  await page.reload();
  assert.equal(await page.getAttribute('#pair-glass','data-status'),'重做');
  assert.equal(await page.textContent('.review-byline label'),'我的评审');
  assert.equal(await page.getAttribute('#pair-neo','data-status'),'重做');
  const [download]=await Promise.all([page.waitForEvent('download'),page.click('#export')]);
  const data=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  assert.deepEqual(data.totals,{保留:0,重做:2,待评:count-2});
  assert.equal(data.items.find(row=>row.id==='glass').note,'卡面高光');
  assert.equal(data.items.length,count);
  for(const row of data.items.filter(r=>!['glass','neo'].includes(r.id))){
    assert.deepEqual({choice:row.choice,note:row.note},blank);
  }
  await page.fill('#note','');
  await page.click('[data-verdict="重做"]');
  assert.equal(await page.getAttribute('#pair-glass','data-status'),'待评');
  const old={choice:'保留',note:'上一轮旧评语'};
  await page.evaluate(old=>{
    storage.set('style-review-v1-vision',old);
    storage.set('style-review-v2-candy',old);
    storage.set('style-review-v2-neo',old);
    storage.set('other-review',old);
  },old);
  await page.reload();
  assert.equal(await page.inputValue('#note'),'');
  assert.equal(await page.getAttribute('#pair-glass','data-status'),'待评');
  assert.equal(await page.textContent('#review-count'),'已评 1 / '+count);
  assert.equal(await page.getAttribute('#pair-neo','data-status'),'重做');
  for(const id of ['vision','candy']){
    await page.hover('#pair-'+id);
    await page.waitForSelector('#gallery [data-scene="'+id+'"]');
    assert.equal(await page.inputValue('#note'),'');
    assert.equal(await page.getAttribute('#pair-'+id,'data-status'),'待评');
    assert.ok(await page.locator('#name.updated-style').count());
  }
  assert.deepEqual(await page.evaluate(()=>['style-review-v1-vision','style-review-v2-candy','style-review-v2-neo','other-review']
    .map(key=>storage.get(key,null))),[null,null,null,old]);
  await page.fill('#note','先写意见再做决定');
  await page.reload();
  await page.hover('#pair-candy');
  await page.waitForSelector('#gallery [data-scene="candy"]');
  assert.equal(await page.inputValue('#note'),'先写意见再做决定');
  assert.equal(await page.getAttribute('#pair-candy','data-status'),'待评');
  assert.equal(await page.textContent('#review-count'),'已评 1 / '+count);
  assert.deepEqual(errors,[]);
}

async function glide(page){
  const session=await page.context().newCDPSession(page);
  const touch=async(type,id)=>{
    const box=id&&await page.locator('#pair-'+id).boundingBox();
    const touchPoints=box?[{x:box.x+box.width/2,y:box.y+box.height/2}]:[];
    await session.send('Input.dispatchTouchEvent',{type,touchPoints});
  };
  await touch('touchStart','glass');
  await touch('touchMove','neo');
  await touch('touchMove','clay');
  await page.waitForSelector('#gallery [data-scene="clay"]');
  await touch('touchEnd');
  assert.equal(await page.evaluate(()=>scrollY),0);
  assert.deepEqual(errors,[]);
}

(async()=>{
  const browser=await launch();
  try{
    const desktop=await open(browser,1440,900);
    for(const [w,h] of [[1920,1080],[1440,900],[1366,768],[1280,720],[1024,600],[960,750],[768,1024]]){
      await layout(desktop,w,h,[1440,1280,1024].includes(w));
    }
    await stablePreview(desktop,1440,900);
    await review(desktop);
    const phone=await open(browser,390,844,true);
    for(const [w,h] of [[320,568],[844,390],[375,667],[390,844]])await layout(phone,w,h,w!==375);
    await stablePreview(phone,390,844);
    await glide(phone);
    console.log('Hover, keyboard, touch, live controls, saved notes and offline export passed');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
