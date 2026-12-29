// Sample the rendered backdrop under visible text, including photos, gradients and translucent layers.
// This is a regression screen, not a substitute for inspecting the artwork and reading the text.
const {launch,prep,readArtwork,modules,path}=require('./common.cjs');
const {categories}=require('./expected.cjs');
const instanceSteps=require('./instance-steps.cjs');
const assert=require('node:assert/strict');
const sharp=require(path.join(modules,'sharp'));

async function collectLines({id,active,sequence}){
  sessions.clear();
  openDetail(id,null,false);
  const stage=$('.study-stage',detail);
  if(active){
    const steps={
      balance:['cycle','hold','start'],
      boarding:['seat/5','confirm','cycle','cycle'],
      foil:['cycle','gate/1','cycle'],
      tea:['cycle','cup/1','brew','brew'],
      perfume:['cycle','layer/2','save'],
      layers:['cycle','material/1','separate'],
      valley:['cycle','save','cycle','load'],
      blend:['cycle','record','cycle','load'],
      bang:['add','cycle','shade/1','add'],
      workshop:['cycle','time/1','book'],
      register:['index/1','index/0','proof'],
      sensor:['scan','cycle','scan'],
      scrolls:['seal','cycle','index/0'],
      folders:['folder/0','pin/0','back','cycle'],
      desktop:['cycle','stamp','save','cycle'],
      checklist:['tick/1','cycle','cycle','cycle'],
      console:['run','cycle','run','verbose'],
      sky:['cycle','save','cycle','load'],
      radio:['cycle','store'],optics:['zoom/2'],fold:['cycle','paper/1'],zine:['clip','shelf'],
      focus:['index/1'],garden:['index/1','pump'],parts:['mark'],sweets:['pack','cycle','pack'],
      alloy:['coat','hold'],press:['index/1','proof'],circuit:['fork/1','cycle'],neon:['cyan','save'],
      botany:['info','press'],album:['cycle','cover'],twilight:['cycle','save'],issue:['mark','cycle'],
      invoice:['index/1','billing/1','pay'],payment:['price/1','confirm'],
      weather:['cycle','degrees','plan'],breath:['index/2','run','run'],aperture:['reference','cycle'],
      wallet:['account/0','money/0'],tickets:['time/2','reserve'],shop:['spec'],
      journal:['read','save'],books:['book/0','mark'],sound:['track/2','favorite'],
      cinema:['track/1'],feed:['post/0','mark/0'],canvas:['color/1'],report:['metric/2'],
      home:id==='jelly'?['cord','duration/15']:['hue/1','auto'],quiz:['answer/0'],guide:['trip'],notes:['preview'],
      chat:[isAssistant(currentStyle())?'seed/0':'room/2'],tasks:['task details']
    };
    const custom=!!$('.pd-app[data-case]',stage);
    if(custom&&!sequence)throw Error(id+' missing application sequence');
    for(const step of custom?sequence.split(' '):steps[activeScene()]){
      const [op,key]=step.split('/');
      const sel=custom?`[data-choice="${step}"]`:activeScene()==='tasks'?'[data-task=inspect],[data-task=select][aria-pressed=false]':`[data-op="${op}"]`+(key==null?'':`[data-key="${key}"]`);
      const button=$(sel,stage);
      if(!button||button.disabled)throw Error(id+' missing control '+step);
      button.click();
    }
  }
  // Some applications move focus to the result in a microtask. Measure only
  // after that scroll settles so the sampled pixels and line boxes line up.
  await document.fonts.ready;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  $('.study-body',detail).scrollTop=0;
  await new Promise(resolve=>requestAnimationFrame(resolve));
  const frame=stage.getBoundingClientRect();
  const x=Math.floor(frame.left),y=Math.floor(frame.top);
  const clip={x,y,width:Math.ceil(frame.right)-x,height:Math.ceil(frame.bottom)-y};
  if(frame.bottom>innerHeight)throw Error(id+' extends beyond the capture area');
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const colors=new Map(),lines=[];
  const nodes=document.createTreeWalker(stage,NodeFilter.SHOW_TEXT);
  let node;
  while((node=nodes.nextNode())){
    const el=node.parentElement,txt=node.textContent.trim();
    if(!txt||!el.getClientRects().length||el.closest('svg,[aria-hidden=true],:disabled'))continue;
    const css=getComputedStyle(el);
    if(css.visibility!=='visible')continue;
    const color=css.color;
    if(!colors.has(color)){
      ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);
      colors.set(color,Array.from(ctx.getImageData(0,0,1,1).data));
    }
    const [r,g,b,alpha]=colors.get(color);
    let opacity=alpha/255;
    const range=document.createRange();range.selectNodeContents(node);
    // Range includes the text hidden by ellipses. Intersect it with every clipping ancestor.
    let x1=frame.left,x2=frame.right,y1=frame.top,y2=frame.bottom;
    for(let parent=el;parent&&parent!==stage;parent=parent.parentElement){
      const style=getComputedStyle(parent);
      opacity*=Number(style.opacity);
      if(style.overflowX==='visible'&&style.overflowY==='visible')continue;
      const rect=parent.getBoundingClientRect();
      if(style.overflowX!=='visible'){x1=Math.max(x1,rect.left);x2=Math.min(x2,rect.right)}
      if(style.overflowY!=='visible'){y1=Math.max(y1,rect.top);y2=Math.min(y2,rect.bottom)}
    }
    if(!opacity)continue;
    const large=parseFloat(css.fontSize)>=(Number(css.fontWeight)>=700?18.66:24);
    for(const box of range.getClientRects()){
      const l=Math.max(box.left,x1),t=Math.max(box.top,y1);
      const w=Math.min(box.right,x2)-l,h=Math.min(box.bottom,y2)-t;
      if(w<4||h<4)continue;
      const hit=document.elementFromPoint(l+w/2,t+h/2);
      if(!hit||!(hit.contains(el)||el.contains(hit)))continue;
      lines.push({text:txt.slice(0,24),ink:[r,g,b],opacity,limit:large?3:4.5,x:l-x,y:t-y,w,h});
    }
  }
  return {lines,clip};
}
const linear=n=>n/255<=.04045?n/3294.6:((n/255+.055)/1.055)**2.4;
const light=([r,g,b])=>.2126*linear(r)+.7152*linear(g)+.0722*linear(b)+.05;
function checkLine(line,pixels){
  const {data,info}=pixels,{x,y,w,h,ink,opacity}=line,samples=[];
  for(const col of [.08,.2,.35,.5,.65,.8,.92])for(const row of [.3,.5,.7]){
    const offset=3*(Math.floor(x+w*col)+Math.floor(y+h*row)*info.width);
    const bg=data.subarray(offset,offset+3);
    const a=light(bg),b=light(ink.map((v,i)=>opacity*v+(1-opacity)*bg[i]));
    samples.push(Math.max(a/b,b/a));
  }
  // The lower decile catches a stripe crossing a word without treating one edge pixel as an entire line.
  return samples.sort((a,b)=>a-b)[Math.floor(samples.length*.1)];
}
(async()=>{
  const browser=await launch(),active=process.argv.includes('--active'),errors=[];
  try{
    const p=await prep(browser,1440,2300,{reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(e.message));
    await readArtwork(p);await p.mouse.move(2,2);
    // Preserve computed foreground color and text metrics while capturing just the painted background.
    await p.addStyleTag({content:'.study-stage,.study-stage *{-webkit-text-fill-color:transparent!important;caret-color:transparent!important}'});
    const styles=await p.evaluate(()=>[...designs.keys()]);
    assert.equal(styles.length,categories.visual);
    const requested=process.argv.slice(2).filter(id=>id!=='--active');
    for(const id of requested)assert.ok(styles.includes(id),'Unknown style '+id);
    const ids=requested.length?requested:styles;
    for(const width of [1440,390]){
      // Include the full length of editorial and portfolio pages in the text sampling area.
      await p.setViewportSize({width,height:3900});
      let checked=0;
      const cases=ids.map(id=>[id,instanceSteps[id]]);
      // Also measure the repeat check on a ticket already admitted.
      if(active&&ids.includes('holo'))cases.push(['holo',instanceSteps.holo+' gate:0 admit']);
      for(const [id,sequence] of cases){
        const {lines,clip}=await p.evaluate(collectLines,{id,active,sequence});
        assert.ok(lines.length,id+' has no visible text');
        const screenshot=await p.screenshot({clip,animations:'disabled',scale:'css'});
        const pixels=await sharp(screenshot).removeAlpha().raw().toBuffer({resolveWithObject:true});
        for(const line of lines){
          const ratio=checkLine(line,pixels);
          if(ratio<line.limit)errors.push([width,id,line.text,ratio.toFixed(3),line.limit]);
          checked++;
        }
      }
      console.log(width,active?'after interaction':'initial',ids.length,'styles,',checked,'visible lines');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
