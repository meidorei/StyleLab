const {launch,prep,snap}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
 const p=await prep(b,1366,900);p.setDefaultTimeout(2000)
 await p.click('.bank-card');assert.equal(await p.getAttribute('.d-glass','data-step'),'1');
 await p.click('.sonic-type button');await p.click('.d-minimal [data-act=pick-1]');assert.match(await p.innerText('.sonic-type'),/Graphite/);
 await p.click('.poster-cta');assert.equal(await p.getAttribute('.d-brutal','data-step'),'1');
 await p.click('.market [data-act=pick-1]');
 assert.equal(await p.innerText('.market .seg [aria-pressed=true]'),'1W');
 assert.deepEqual(await p.locator('.market .hours span').allTextContents(),['06.24','06.26','06.28','06.30']);
 assert.match(await p.innerText('.market .balance-number'),/^\$28,672\.25\s*31\.6%$/);
 await p.click('.temp button');assert.match(await p.innerText('.temp'),/75/);
 await p.click('.edit-arrow');assert.match(await p.innerText('.edit-title'),/Riviera/);
 console.log('Six interactive examples OK');
 await p.locator('[data-open=glass]').first().click();
 await p.waitForTimeout(330);await snap(p,'dialog');
 await p.click('#detail .bank-card');await p.waitForTimeout(850);await snap(p,'dialog-back');
 await p.click('#detail [data-collect]');await p.click('#detail [data-pin]');await p.click('[data-next]');
 await p.click('#detail [data-pin]');await p.keyboard.press('Escape');
 await p.click('[data-route=compare]');await snap(p,'compare');
 assert.equal(await p.locator('.choice').count(),2);
 await p.click('[data-route=saved]');assert.equal(await p.locator('.demo-card').count(),1);
 await p.reload();assert.equal(await p.locator('.demo-card').count(),1);
 await p.click('nav [data-route=explore]');await p.fill('#query','毛玻璃');assert.equal(await p.locator('.demo-card').count(),1);
 console.log('Detail switch, save, compare, search OK');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
