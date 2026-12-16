// Render the real split build so every style can be checked without stubbing navigation.
const {path,launch,readArtwork}=require('./common.cjs');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const expected=require('./expected.cjs');
const bundle=path.join(__dirname,'source-bundle','StyleLab','index.html');
(async()=>{
 const browser=await launch();
 const errors=[];
 try{
  const p=await browser.newPage({viewport:{width:1440,height:920},locale:'zh-CN',reducedMotion:'reduce'});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('requestfailed',r=>errors.push([r.url().slice(0,220),r.failure()?.errorText]));
  await p.route(/^https?:/,route=>{errors.push(route.request().url());route.abort()});
  await p.goto(pathToFileURL(bundle).href+'#lab');
  await p.waitForSelector('#lab-scene',{timeout:5000});
  assert.equal((await readArtwork(p)).length,expected.media);
  const counts=await p.evaluate(()=>({
   designs:designs.size,scenes:Object.keys(scenes).length,demos:demos.size,entries:samples.length,
   families:Object.fromEntries(Object.keys(styleFamilies).map(key=>[key,[...designs.values()].filter(d=>d.family===key).length])),
   unused:[...demos.keys()].filter(k=>!byId.has(k)),
   missing:samples.filter(x=>!demos.has(x.id)).map(x=>x.id),
   actionable:[...designs.values()].filter(d=>!Object.hasOwn(scenes,d.scene)).length
  }));
  console.log(counts);
  assert.deepEqual(counts.families,expected.families);
  assert.equal(counts.designs,expected.categories.visual);assert.equal(counts.entries,expected.total);
  assert.equal(counts.demos,expected.total);assert.equal(counts.scenes,expected.scenes);
  assert.equal(counts.actionable,0);assert.deepEqual(counts.unused,[]);assert.deepEqual(counts.missing,[]);
  const issues=await p.evaluate(()=>{
   const result=[];
   const contrast=(a,b)=>{
    const x=luminance(a)+.05,y=luminance(b)+.05;
    return Math.max(x/y,y/x);
   };
   for(const [id,style] of designs){
    const item=byId.get(id);
    if(!matches(item,item.zh)||!matches(item,item.en))result.push([id,'unsearchable title']);
    const [ground,panel,ink,primary,secondary]=style.colors;
    const pairs=[[panel,ink],...[ground,primary,secondary].map(c=>[c,overColor(c)])];
    for(const [surface,text] of pairs)if(contrast(surface,text)<4.5)result.push([id,surface,text]);
   }
   return result;
  });
  assert.deepEqual(issues,[],'Searchable style names and base palette contrast');
  const failures=[];
  for(const width of [1440,390,320,940]){
   await p.setViewportSize({width,height:930});
   const results=await p.evaluate(w=>{
    const errors=[],excess={},unlabelled=[],ids=new Set(),scanned=[];
    const check=(key,host,style,scene)=>{
      if(!host){errors.push([key,'missing page']);return}
      if(host.clientWidth<175||host.clientHeight<120)errors.push([key,'size',host.clientWidth,host.clientHeight]);
      if(!host.querySelector('button:not([disabled])'))errors.push([key,'no interaction']);
      if(/(?:undefined|NaN|\[object Object\])/.test(host.textContent))errors.push([key,'bad text']);
      if(style!==host.dataset.design&&style!==host.dataset.skin)errors.push([key,'wrong design']);
      for(const el of host.querySelectorAll('input,button,select,textarea')){
       if(!(el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||el.title||el.labels?.length||el.textContent.trim()))unlabelled.push([key,el.outerHTML.slice(0,80)]);
      }
      const nodes=host.querySelectorAll('.pd-frame,.pd-app,.pd-bar,.pd-tabs,.pd-stack,.pd-story,.pd-box,.pd-readbar,.pd-issues,.pd-quiz,.pd-player,.pd-form,.pd-between,.pd-step,.pd-actions,.pd-row,.pd-shelf,.task-page,.task-top');
      for(const el of nodes){
       if(!el.clientWidth||el.scrollWidth<=el.clientWidth+2||getComputedStyle(el).overflowX==='auto')continue;
       const label=scene+' / '+el.className;
       const rec=excess[label]??={count:0,examples:[]};
       rec.count++;
       if(rec.examples.length<3)rec.examples.push([style,el.clientWidth,el.scrollWidth]);
      }
    };
    for(const [id,design] of designs){
     Object.assign(labState,{theme:id,scene:design.scene,locked:false,compact:false});
     sessions.clear();renderLab();
     if(!$('.lab-notes .study-summary')||$('.lab-notes a[href]'))errors.push([id,'unexpected design notes']);
     const host=$('.lab-window .product-shell,.lab-window .task-product');
     check('default/'+id,host,id,design.scene);
     const shell=$('.lab-shell'),side=$('.lab-side'),choice=$('.lab-choice');
     if(document.body.scrollWidth>w+1||shell.scrollWidth>shell.clientWidth+2||side.scrollWidth>side.clientWidth+2||choice.scrollWidth>choice.clientWidth+2)errors.push([id,'shell overflow',document.body.scrollWidth,side.clientWidth,side.scrollWidth]);
     const a=$('#lab-scene').getBoundingClientRect(),b=$('#lab-effect').getBoundingClientRect();
     if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)errors.push([id,'selectors overlap']);
     ids.add(id)
    }
    if(w===1440||w===390){
     const target=$('.lab-window');
     for(const scene of Object.keys(scenes)){
      for(const id of designs.keys()){
       sessions.clear();labState.theme=id;labState.scene=scene;
       target.innerHTML=productHTML();
       const host=target.firstElementChild;
       check(id+'/'+scene,host,id,scene);
       scanned.push(id+'/'+scene)
      }
     }
    }
    return {defaults:ids.size,combinations:scanned.length,errors:errors.slice(0,16),excess,unlabelled:unlabelled.slice(0,10)}
   },width);
   console.log(width,JSON.stringify(results));
   if(results.errors.length||results.unlabelled.length||Object.keys(results.excess).length)failures.push(width);
   assert.equal(results.defaults,expected.categories.visual);
   if([1440,390].includes(width))assert.equal(results.combinations,expected.categories.visual*expected.scenes)
  }
  assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
