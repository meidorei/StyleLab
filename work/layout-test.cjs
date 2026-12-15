const {launch,prep,snap}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
for(const [w,h] of [[1300,900],[390,844]]){
 const p=await prep(b,w,h);p.setDefaultTimeout(1800);
 await p.click('[data-cat=layout]');
 const sc=id=>p.locator('.d-'+id), range=sc('split').locator('input');
 const btn=(id,act)=>sc(id).locator('[data-act="'+act+'"]');
 for(let [id,act] of [['bento','pick-1'],['sidebar','fold'],['sidebar','pick-1'],['master','pick-2'],['dashboard','pick-1'],['kanban','move-0'],['timeline','pick-1'],['carousel','pick-2'],['cards','dense'],['table','sort-1'],['holygrail','right'],['reading','next'],['accordion','pick-1'],['immersive','hide'],['newspaper','next'],['bottom','pick-1']]){
 await btn(id,act).first().click()
 }
 await range.press('Home');
 await sc('responsive').locator('input').press('Home');
 assert.equal(await range.inputValue(),'30')
 assert.ok((await sc('master').innerText()).includes('这一期'))
 assert.ok((await sc('table').locator('.file-row').nth(1).innerText()).includes('Notes.txt'))
 console.log(await sc('split').evaluate(el=>[el.clientWidth,el.querySelector('strong').clientWidth,el.querySelector('strong').scrollWidth]))
 await p.waitForTimeout(330);await p.mouse.move(1,1);await p.evaluate(()=>scrollTo(0,0));
 const o=await p.locator('.sc').evaluateAll(els=>els.map(el=>[el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]).filter(x=>x[1]>1||x[2]>1))
 console.log(w,o)
 if(w>800)await p.locator('#gallery').screenshot({path:'work/qa/layout-changed.png'})
 await p.close()
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
