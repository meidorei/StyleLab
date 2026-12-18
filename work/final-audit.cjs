const expected=require('./expected.cjs');
const {launch,prep,snap,url}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
 const p=await prep(b,1280,800,{reducedMotion:'reduce'});p.setDefaultTimeout(3600);
 const errors=[];p.on('pageerror',e=>errors.push(String(e)))
 assert.equal(await p.locator('#theme,[data-do=theme]').count(),0);
 for(const colorScheme of ['dark','light']){
  await p.emulateMedia({colorScheme});
  await p.waitForFunction(theme=>document.documentElement.dataset.theme===theme,colorScheme);
  assert.equal(await p.locator('meta[name=theme-color]').getAttribute('content'),colorScheme==='dark'?'#141419':'#ffffff');
 }

 await p.evaluate(()=>{window.copies=[];Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copies.push(text)}})})
 const g=await p.evaluate(()=>{
   const els=Array.from(document.querySelectorAll('#gallery [data-card]'));
   const ids=els.map(e=>e.dataset.card);
   const report={size:ids.length,bad:[],emptyButtons:[],emptyInputs:[],duplicateIds:[],untouchable:[]};
   const names=[...document.querySelectorAll('[id]')].map(e=>e.id);
   report.duplicateIds=names.filter((x,i)=>names.indexOf(x)!==i);
   for(const id of ids){
     const item=document.querySelector('[data-card="'+id+'"]');
     if(!item.querySelector('.sample.live .sc')||!item.querySelector('button[data-act],input,textarea,select,[tabindex]'))report.untouchable.push(id);
     item.querySelector('[data-open]').click();
     const d=document.querySelector('#detail');
     const sel=q=>d.querySelector(q);
     if(sel('[data-skill]')?.dataset.skill!==id||sel('[data-brief]')?.dataset.brief!==id)report.bad.push([id,'incorrect skill actions']);
     if(sel('.study-context a[href^="http"],.detail-panel a[href^="http"]'))report.bad.push([id,'external link in details']);
     if(!d.open||!sel('.sample.live')||sel('.sample.live').dataset.scene!==id||!sel('.try-tip')||sel('.try-tip').textContent.length<9||sel('#example-title').textContent!==item.querySelector('h2').textContent||sel('.sc').clientWidth<100||sel('.sc').clientHeight<80||!sel('.color-set button')||!sel('[data-reset-scene]'))report.bad.push(id);
     const missing=Array.from(d.querySelectorAll('button')).filter(b=>!(b.innerText.trim()||b.title||b.getAttribute('aria-label')||b.getAttribute('aria-labelledby')));
     if(missing.length)report.emptyButtons.push([id,missing.map(el=>el.outerHTML.slice(0,95))]);
     const unlabelled=Array.from(d.querySelectorAll('input,textarea,select')).filter(b=>!(b.labels.length||b.title||b.getAttribute('aria-label')||b.getAttribute('aria-labelledby')));
     if(unlabelled.length)report.emptyInputs.push([id,unlabelled.map(el=>el.outerHTML.slice(0,95))]);
     sel('[data-reset-scene]').click();
     sel('[data-do=close]').click();
   }
   return report;
 });
 console.log('Details audit',JSON.stringify(g).slice(0,1800));assert.equal(g.size,expected.total);assert.deepEqual(g.bad,[]);assert.deepEqual(g.duplicateIds,[]);assert.deepEqual(g.emptyButtons,[]);assert.deepEqual(g.emptyInputs,[]);assert.deepEqual(g.untouchable,[]);
 await p.locator('[data-open=glass]').first().click();
 await p.locator('#detail [data-brief]').click();
 await p.locator('#detail .meta-title [data-copy]').click();
 await p.locator('#detail .color-set [data-copy]').first().click();
 const out=await p.evaluate(()=>window.copies);assert.match(out[0],/Glassmorphism/);assert.match(out[1],/^#5440C5 #/);assert.equal(out[2],'#5440C5');
 await p.keyboard.press('ArrowRight');assert.match(await p.innerText('#example-title'),/极简/);
 await p.keyboard.press('ArrowLeft');await p.keyboard.press('Escape');
 assert.equal(await p.locator('dialog[open]').count(),0);
 await p.keyboard.press('/');assert.ok(await p.locator('#query').evaluate(e=>e===document.activeElement));
 await p.fill('#query','<svg onload=alert(1)>');assert.equal(await p.locator('.demo-card').count(),0);
 await p.click('[data-do=reset]');assert.equal(await p.locator('.demo-card').count(),expected.total);
 for(const [cat,n] of Object.entries(expected.categories)){await p.click('[data-cat='+cat+']');assert.equal(await p.locator('.sample.live').count(),n);}
 await p.locator('[data-open=spring]').first().click();
 await p.click('#detail .spring-track');
 assert.equal(await p.locator('#detail .spring-handle').evaluate(el=>el.getAnimations().length),0);
 await p.click('#detail [data-do=toggle-motion]');
 await p.click('#detail .spring-track');
 assert.ok(await p.locator('#detail .spring-handle').evaluate(el=>el.getAnimations().some(a=>a.effect.getTiming().duration===920)));
 await p.setViewportSize({width:320,height:740});await snap(p,'reduced-small');
 await p.click('#detail [data-do=toggle-motion]');
 await p.keyboard.press('Escape');
 await p.setViewportSize({width:1270,height:830});
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.locator('main>.motion-preference').waitFor({state:'hidden'});
 await p.click('[data-cat=all]');await p.click('nav [data-route=compare]');await p.click('[data-preset]');
 assert.equal(await p.locator('#comparison .choice').count(),3);
 await p.click('nav [data-route=explore]');await p.locator('[data-open=glass]').first().click();
 await p.goBack();assert.equal(await p.locator('#detail[open]').count(),0);
 await p.goForward();await p.locator('#detail[open]').waitFor();
 await p.goto(url+'#demo/spring');await p.reload();await p.locator('#detail .d-spring').waitFor();
 await p.keyboard.press('Escape');await p.evaluate(()=>{localStorage.setItem('stylelab-saved','bad');localStorage.setItem('stylelab-compare','["missing","glass","glass"]')});
 await p.reload();assert.equal(await p.locator('.demo-card').count(),expected.total);
 assert.equal(await p.textContent('#compare-count'),'1');
 await p.goto(url+'#demo/unknown');await p.waitForTimeout(150);assert.equal(await p.locator('.demo-card').count(),expected.total);
 assert.deepEqual(errors,[]);console.log('Passed copy payload, keyboard, search, categories, preference override, navigation, invalid storage and URLs');await p.close();
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
