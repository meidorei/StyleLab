const {launch,prep,snap}=require('./common.cjs');
(async()=>{const browser=await launch();try{
for(const v of process.argv.slice(2)){
 const [w,h]=v.split('x').map(Number)
 const p=await prep(browser,w,h);
 console.log(await p.title(),await p.locator('.demo-card').count(),await p.locator('body').evaluate(e=>[e.scrollWidth,e.scrollHeight]))
 await snap(p,v);await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
