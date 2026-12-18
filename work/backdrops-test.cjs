// A computed background-size of "cover" can stay unchanged while every pixel moves.
// Compare exposed edges at the same scene coordinates, independent of page scroll.
const assert=require('node:assert/strict');
const {launch,prep,readArtwork,url,modules,path}=require('./common.cjs');
const sharp=require(path.join(modules,'sharp'));
const cases={
 wallet:['glass','glass-dark','liquid','vision','stripe','bloom-glass','metal','bauhaus'],
 tasks:['glass','fluent','liquid','glass-dark','fluent2','mesh','isometric']
};

async function sample(panel){
 const box=await panel.boundingBox();
 const clip={x:Math.ceil(box.x),y:Math.ceil(box.y),width:Math.floor(box.width)-1,height:480};
 const shot=await panel.page().screenshot({clip,animations:'disabled'});
 const {data,info}=await sharp(shot).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const px=n=>Math.round(n*info.width/clip.width);
 const strips=[];
 const strip=(y,x,n)=>strips.push(data.subarray((y*info.width+x)*3,(y*info.width+x+n)*3));
 for(let y=px(2);y<px(7);y++)strip(y,px(20),info.width-2*px(20));
 for(let y=px(7);y<info.height;y++){
  strip(y,px(2),px(4));
  strip(y,info.width-px(6),px(4));
 }
 return {height:box.height,edge:Buffer.concat(strips)};
}

async function checkBackdrop(panel,scene,label){
 const control=panel.locator(scene==='wallet'?'[data-op=money][data-key="0"]':'[data-task=inspect][data-id="1"]');
 const initial=await sample(panel);
 assert.ok(initial.edge.some((v,i)=>Math.abs(v-initial.edge[i%3])>10),label+' missing artwork');
 for(const open of [true,false]){
  await control.click();
  assert.equal(await control.getAttribute('aria-expanded'),String(open),label);
  const {height,edge}=await sample(panel);
  assert.ok(open?height>initial.height:height===initial.height,label+' panel height');
  assert.equal(edge.length,initial.edge.length,label+' edge size');
  const change=edge.reduce((sum,n,i)=>sum+Math.abs(n-initial.edge[i]),0)/edge.length;
  assert.ok(change<.25,label+' backdrop moved (mean channel difference '+change+')');
 }
}

(async()=>{
 const browser=await launch(['--disable-gpu','--disable-partial-raster']);
 try{
  const page=await prep(browser,1200,1300,{reducedMotion:'reduce'},url+'#lab/glass/wallet');
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await readArtwork(page);
  await page.addStyleTag({content:'#lab .lab-window{position:fixed;inset:0 auto auto 0;z-index:1000}'});
  for(const width of [869,353]){
   for(const [scene,styles] of Object.entries(cases))for(const theme of styles){
    const label=[width,scene,theme].join(' ');
    await page.evaluate(({width,scene,theme})=>{
     stopProduct();sessions.clear();
     Object.assign(labState,{scene,theme,mode:'list',expanded:null,motion:'none'});
     if(scene==='wallet')session().account=0;
     const stage=$('.lab-window',labHost);
     stage.style.width=width+'px';
     stage.innerHTML=productHTML();mountProduct();
    },{width,scene,theme});
    await checkBackdrop(page.locator('#lab .lab-window > :first-child'),scene,label);
   }
   console.log(width,'wallet and task backdrops stable on expand and collapse');
  }
  const guide=await prep(browser,1440,1300,{deviceScaleFactor:1.5},url+'#demo/glass');
  guide.on('pageerror',e=>errors.push(e.message));
  await readArtwork(guide);
  await guide.waitForFunction(()=>document.querySelector('#detail[open]')?.getAnimations().length===0);
  await checkBackdrop(guide.locator('#detail .study-stage > [data-design=glass]'),'wallet','glass guide at 1.5x');
  console.log('Glass guide backdrop stable at 1.5x');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
