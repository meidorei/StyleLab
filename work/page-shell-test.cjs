const {launch,prep,url}=require('./common.cjs');
const assert=require('node:assert/strict');
const routes=[
 ['explore','#gallery .demo-card'],['saved','#no-result'],['compare','#comparison .compare-tools'],
 ['lab','#lab [data-lab=lock]'],['demo/spring','#detail[open] .spring-track'],
 ['demo/glass','#detail[open] .study-stage'],['skill/glass','#skill-reader[open] .skill-content']
];
(async()=>{const b=await launch();try{
 for(const width of [1440,390,320]){
  const p=await prep(b,width,880,{locale:'zh-CN'});
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  for(const colorScheme of ['light','dark']){
   await p.emulateMedia({colorScheme});
   for(const [route,selector] of routes){
    await p.goto(url+'#'+route);
    await p.locator(selector).first().waitFor({state:'visible'});
    assert.equal(await p.locator('#theme,[data-do=theme]').count(),0);
    await p.waitForFunction(theme=>document.documentElement.dataset.theme===theme,colorScheme);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,route+' page width '+width);
    if(route.startsWith('demo/'))assert.equal(await p.locator('#detail [data-run]').count(),0);
   }
  }
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(width+'px: all seven routes in light and dark');
 }
}finally{await b.close()}})().catch(err=>{console.error(err);process.exitCode=1});
