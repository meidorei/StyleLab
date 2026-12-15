const {launch,prep}=require('./common.cjs');
(async()=>{const b=await launch();try{const p=await prep(b,1440,900);
await p.click('[data-cat=motion]');
for(const id of ['shared','reveal','bounce','spring']){
const l=p.locator('.d-'+id);
await l.evaluate(el=>{window.info=[];window.startTime=0;
const at=()=>window.info.push([performance.now()-startTime,el.getAnimations({subtree:true}).map(a=>a.effect.getTiming().duration)]);
el.addEventListener('click',()=>{window.startTime=performance.now();requestAnimationFrame(at);setTimeout(at,100);setTimeout(at,200);setTimeout(at,520)})});
const before=Date.now();await l.locator('button').first().click();
console.log(id,'click real',Date.now()-before,await l.evaluate(el=>[performance.now()-startTime,el.getAnimations({subtree:true}).map(a=>a.effect.getTiming().duration)]));
await p.waitForTimeout(600);console.log(JSON.stringify(await p.evaluate(()=>info)))
}
}finally{await b.close()}})()
