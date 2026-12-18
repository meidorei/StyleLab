const {launch,prep,snap,fs,path}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
 const p=await prep(b,1366,820);p.setDefaultTimeout(3000);const errors=[];p.on('pageerror',e=>errors.push(e.message))
 const btn=(id)=>p.locator(id).first();
 const click=async id=>btn(id).click();
 await click('[data-open=glass]');
 await click('#detail [data-pin]');
 console.log('notice locator visible?',await p.locator('#notice').isVisible(), await p.evaluate(()=>{const b=document.querySelector('#notice button'),bb=b.getBoundingClientRect();return document.elementFromPoint(bb.x+10,bb.y+5)?.outerHTML.slice(0,162)}));
 await snap(p,'notice');
 await p.keyboard.press('Escape');
 await click('[data-route=compare]');await click('[data-add]');
 await snap(p,'compare-pick');
 await click('[data-choose=minimal]');await click('[data-add=""]');await p.fill('.picker-search input','Neo-Brutalism');await click('[data-choose=brutal]');
 await snap(p,'compare-3');assert.equal(await p.locator('.choice').count(),3);
 await click('[data-add="1"]');await click('[data-choose=clay]');assert.ok(await p.locator('#comparison .d-clay').count());
 await click('nav [data-route=explore]');await click('[data-open=ink]');await click('#detail [data-pin]');
 await click('[data-choose=brutal]');await p.keyboard.press('Escape');await click('nav [data-route=compare]');
 assert.ok(await p.locator('#comparison .d-ink').count());await click('[data-do=clear-pins]');await snap(p,'comp-empty');
 await click('[data-preset]');assert.equal(await p.locator('.choice').count(),3);
 await click('nav [data-route=explore]');await click('[data-collect=glass]');await click('[data-collect=minimal]');
 await p.emulateMedia({colorScheme:'dark'});await snap(p,'site-dark');
 await click('[data-view=list]');await snap(p,'site-list');
 await click('nav [data-route=saved]');await click('[data-view=grid]');await snap(p,'site-fav');await p.emulateMedia({colorScheme:'light'});
 await click('nav [data-route=explore]');
 for(const w of [1440,1280,1160,1050,1001,980,941,919,901,880,850,831,825,782,761,740,680,646,610,581,580,560,460,425,414,391,390,375,360,320]){
  await p.setViewportSize({width:w,height:844});
  await p.waitForTimeout(40);
  const rect=await p.evaluate(()=>{
    const q=(s)=>document.querySelector(s),box=s=>q(s).getBoundingClientRect();
    return [document.documentElement.scrollWidth-document.documentElement.clientWidth,
      box('.utilities').right-box('.topbar').right,box('.filters').right-box('.ordering').x,box('.intro-copy p').right-box('.hero-object').left,
      (box('.intro-copy p').height/parseFloat(getComputedStyle(q('.intro-copy p')).lineHeight)),q('.toolbar').scrollWidth-q('.toolbar').clientWidth].map(v=>Math.round(v*10)/10)
  });
  if(rect.some((n,i)=>i===4?n>1:n>1))console.log(w,rect);
  if([901,831,761,581,580,390,360,320].includes(w))await snap(p,'site-'+w);
 }
 await p.setViewportSize({width:390,height:844});
 await click('[data-open=glass]');await snap(p,'mobile-dialog');await p.keyboard.press('Escape');
 await click('[data-cat=motion]');await click('[data-open=spring]');await snap(p,'mobile-motion');
 console.log('errors',errors);assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
