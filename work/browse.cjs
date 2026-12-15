const {launch,prep,snap}=require('./common.cjs');
(async()=>{const b=await launch();try{
 const p=await prep(b,1350,1000);p.setDefaultTimeout(3000);
 for(let name of process.argv.slice(2)){
 const [cat,kind]=name.split(':');
 await p.click('[data-cat='+cat+']');
 const cards=p.locator('.demo-card'),count=await cards.count()
 if(kind==='run'){
  for(let i=0;i<count;i++){
    const card=cards.nth(i)
    const a=card.locator('.sc button:visible:enabled').first();
    if(await a.count())try{await a.click({timeout:1500})}catch(e){console.log('failed '+await card.getAttribute('data-card'),e.message.substring(0,650))}
  }
 }
 const w=await p.locator('#gallery').boundingBox(); console.log(name,count,w);
 await p.mouse.move(0,0)
 await p.waitForTimeout(kind==='run'?1150:150);
 await p.locator('#gallery').screenshot({path:'work/qa/'+cat+(kind||'')+'.png',animations:'disabled'})
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
