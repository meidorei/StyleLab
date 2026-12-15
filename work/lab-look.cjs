const {launch,prep,snap}=require('./common.cjs');
(async()=>{const b=await launch();try{
for(const [w,h] of [[1440,920],[390,844],[980,850]]){
 const p=await prep(b,w,h);p.setDefaultTimeout(2500)
 await p.click('[data-route=lab]');await p.mouse.move(0,0);
 console.log(w,await p.title());
 await snap(p,'lab-'+w,{fullPage:true});
 await p.click('.lab-choice>button');await p.click('[data-use-theme=brutal]');await p.click('[data-value=board]');await p.mouse.move(0,0);
 await snap(p,'labboard-'+w,{fullPage:true});
 await p.close()
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})

