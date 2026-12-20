const {launch,url,path,modules}=require('./common.cjs');
const {pathToFileURL}=require('node:url');
const sharp=require(path.join(modules,'sharp'));
const assert=require('node:assert/strict');
async function checkBuild(filePath=path.join(__dirname,'..','index.html')){
 // Repaint whole tiles in software. Edge's partial raster can round the same
 // antialiased icon pixels differently where the native picker shadow overlaps.
 const b=await launch(['--disable-gpu','--disable-partial-raster']);try{
 const errors=[];
 const files=[pathToFileURL(filePath).href,url];
 const pages=[];
 for(const file of files){
 const p=await b.newPage({viewport:{width:1366,height:860},locale:'zh-CN',reducedMotion:'reduce'});
 p.setDefaultTimeout(6400);p.on('pageerror',e=>errors.push(e.message));
 p.on('requestfailed',r=>errors.push([r.url().slice(0,180),r.failure()?.errorText]));await p.route(/^https?:/,r=>{errors.push('Network! '+r.request().url());r.abort()});
 await p.goto(file,{waitUntil:'load'});await p.waitForSelector('#gallery .d-glass');
 await p.evaluate(async()=>{await document.fonts.ready});
 pages.push(p);
 }
 const check=async(name,fn,animations='disabled')=>{
 const [a,b]=await Promise.all(pages.map(async(p,i)=>{await fn(p);await p.mouse.move(1,1);await p.waitForTimeout(360);const png=await p.screenshot({animations,path:'work/qa/eq-'+name+'-'+i+'.png'});return sharp(png).removeAlpha().raw().toBuffer({resolveWithObject:true})}));
 assert.deepEqual(a.info,b.info);const W=a.info.width,H=a.info.height,chn=a.info.channels;
 let x1=W,y1=H,x2=0,y2=0,n=0,max=0;
 for(let i=0;i<a.data.length;i+=chn){
  const d=Math.max(...Array.from({length:chn},(_,j)=>Math.abs(a.data[i+j]-b.data[i+j])));
  if(d===0)continue;max=Math.max(max,d);n++;
  const x=i/chn%W,y=Math.floor(i/chn/W);x1=Math.min(x,x1);x2=Math.max(x,x2);y1=Math.min(y,y1);y2=Math.max(y,y2)
 }
 console.log(name,'pixels different',n,'max',max,n?[x1,y1,x2,y2]:'identical');
 assert.equal(n,0,name+' differs between builds');
 };
 await check('gallery',async p=>{});
 await check('detail',async p=>{await p.locator('[data-open=glass]').first().click();await p.click('#detail .bank-card')});
 await check('motion',async p=>{await p.keyboard.press('Escape');await p.click('[data-cat=motion]')});
 await check('lab',async p=>{await p.click('nav [data-route=lab]');await p.click('[data-value=board]')});
 await check('motion-menu',async p=>{await p.click('#lab-effect');await p.waitForSelector('#lab-effect:open')});
 for(const p of pages)await p.keyboard.press('Escape');
 // Capture the returned gallery before resizing. Otherwise Edge can first
 // paint the same sprite at different scales and reuse them in lab thumbnails.
 await check('gallery-return',async p=>{await p.click('nav [data-route=explore]')});
 await check('mobile',async p=>{await p.setViewportSize({width:390,height:844})});
 for(const [id,scene] of [['spotify','sound'],['japan-edit','journal'],['taobao','shop'],['red','feed']]){
  await check(scene,async p=>{
   await p.goto(p.url().split('#')[0]+'#lab/'+id+'/'+scene);
   await p.waitForSelector('.lab-window [data-product="'+scene+'"]');
   if(scene==='feed')await p.click('.lab-window [data-op=filter][data-key="1"]');
  });
 }
 await check('scene-menu',async p=>{await p.click('#lab-scene');await p.waitForSelector('#lab-scene:open')});
 for(const p of pages)await p.keyboard.press('Escape');
 await check('motion-mobile',async p=>{await p.click('nav [data-route=explore]');await p.click('[data-cat=motion]')});
 await check('motion-list',async p=>{await p.setViewportSize({width:1366,height:860});await p.click('[data-view=list]')});
  await check('motion-detail',async p=>{
   await p.locator('#gallery [data-open=spring]').first().click();
   await p.click('#detail [data-run]');
   await p.waitForSelector('#detail .spring-track[aria-pressed=false]');
   assert.equal(await p.locator('#detail [data-timing],#detail .timing-panel').count(),0);
  });
  await check('skill-parameters',async p=>{
   await p.click('#detail [data-skill=spring]');
   await p.locator('#skill-reader [data-skill-jump]').selectOption({label:'动效参数'});
   await p.locator('#skill-reader .skill-chapter li').filter({hasText:'515 ms'}).waitFor();
  });
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
}
module.exports=checkBuild;
if(require.main===module)checkBuild().catch(e=>{console.error(e);process.exitCode=1});
