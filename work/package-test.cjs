const expected=require('./expected.cjs');
const {launch,url,path,readArtwork}=require('./common.cjs');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
async function checkBuild(filePath=path.join(__dirname,'..','index.html')){
 // Use the same software rasterizer on both pages for exact pixel comparisons.
 const b=await launch(['--disable-gpu']);try{
 const page=await b.newPage({viewport:{width:1366,height:860},locale:'zh-CN',reducedMotion:'reduce'});
 page.setDefaultTimeout(4500);
 const errors=[],resources=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push([r.url().slice(0,180),r.failure()?.errorText]));page.on('request',r=>resources.push(r.url().slice(0,180)));
 await page.route(/^https?:/,r=>{errors.push('Network! '+r.request().url());r.abort()});
 const files=[pathToFileURL(filePath).href,url];
 let reference,art;
 for(const [i,file] of files.entries()){
  await page.goto(file,{waitUntil:'load'});
  await page.waitForSelector('#gallery .d-glass');
  await page.mouse.move(1,1);
  await page.evaluate(()=>document.fonts.ready);
  if(i===0)art=await readArtwork(page);
  await page.waitForTimeout(260);
  const metrics=await page.evaluate(()=>{const t=performance.getEntriesByType('navigation')[0];return [t.domContentLoadedEventEnd.toFixed(0),t.loadEventEnd.toFixed(0),document.querySelectorAll('.sample.live').length,document.querySelectorAll('[data-card]').length,document.querySelectorAll('style,link[rel="stylesheet"]').length]});
  console.log(i?'Single HTML':filePath,'DOMContentLoaded / load ms, scenes, cards, styles',metrics);
  assert.equal(metrics[2],expected.total);assert.equal(metrics[3],expected.total);assert.equal(metrics[4],i?1:require("./parts.cjs").css.length+1);
  const shot=await page.screenshot({animations:'disabled'});
  if(!i)reference=shot;
  else assert.ok(shot.equals(reference),'The first screen differs between builds');
  await page.click('#gallery .bank-card');assert.equal(await page.getAttribute('.d-glass','data-step'),'1');
  await page.click('[data-cat=motion]');await page.click('.d-spring button');assert.equal(await page.textContent('.d-spring .spring-state'),'OFF');
  await page.click('[data-cat=layout]');await page.locator('.d-split input').press('End');assert.equal(await page.inputValue('.d-split input'),'70');
  await page.click('[data-cat=ux]');await page.click('.d-wizard [data-act=ans-1]');await page.click('.d-wizard [data-act=next]');
  await page.click('nav [data-route=lab]');await page.click('[data-value=board]');await page.click('.task-done');await page.click('nav [data-route=explore]');
 }
 const actual=resources.filter(s=>s.endsWith('.webp')).map(s=>path.basename(s));
 assert.equal(art.length,expected.media);
 assert.deepEqual([...new Set(actual)].sort(),art.sort());
 const parts=require('./parts.cjs');
 for(const ext of ['js','css'])assert.equal(new Set(resources.filter(s=>s.endsWith('.'+ext))).size,parts[ext].length+1);
 console.log('Loaded local JS, CSS and WebP resources',resources.filter(s=>s.match(/\.(css|js|webp)$/)).length,'errors',errors);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
}
module.exports=checkBuild;
if(require.main===module)checkBuild().catch(e=>{console.error(e);process.exitCode=1});
