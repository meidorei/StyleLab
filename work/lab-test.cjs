const expected=require('./expected.cjs');
const {launch,prep,snap}=require('./common.cjs');
const assert=require('node:assert/strict');
(async()=>{const b=await launch();try{
 for(const w of [1440,375]){
 const p=await prep(b,w,910);
 const err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(2400);
 const loc=sel=>p.locator(sel).first(),click=sel=>loc(sel).click(),text=sel=>loc(sel).innerText(),act=name=>click('[data-task='+name+']');
 const galleryOrder=await p.locator('#gallery [data-experience]').evaluateAll(els=>els.map(el=>el.dataset.experience));
 await click('[data-open=brutal]');await click('[data-use-theme=brutal]');assert.equal(await loc('.task-product').getAttribute('data-skin'),'brutal')
 await act('add');const note='可编辑示例 <b>不解释为标签</b>';await p.fill('.task-form input',note);await p.press('.task-form input','Enter');
 assert.equal(await text('.task-name'),note);
 await act('toggle');assert.match(await text('.task-top'),/2 \/ 6/);
 await act('delete');assert.ok((await text('.task-snack')).includes(note));
 await act('restore');assert.equal(await text('.task-name'),note);
 await click('[data-value=confirm]');await act('delete');assert.ok(await loc('.task-alert').isVisible());await act('cancel-del');
 assert.equal(await text('.task-name'),note);
 await act('delete');await act('confirm-del');assert.equal(await p.locator('.task-entry').count(),5)
 await click('[data-kind=done]');assert.equal(await p.locator('.task-entry').count(),1);
 await click('[data-kind=all]');await click('[data-value=board]');await act('step');
 await click('[data-value=split]');await act('select');await act('toggle');await click('[data-value=grid]');
 for(const m of ['stagger','slide','ripple','none','fade','spring']){
   await p.selectOption('#lab-effect',m);assert.equal(await loc('.task-product').getAttribute('data-fx'),m);
   if(m!=='none')await click('[data-lab=play]');
 }
 await click('[data-lab=shuffle]');await click('[data-lab=preset]');
 assert.equal(await loc('.task-product').getAttribute('data-skin'),'glass');
 if(w>1200){await click('[data-lab=mobile]');assert.ok((await loc('.task-product').boundingBox()).width<=400);await click('[data-lab=desktop]')}
 await click('.lab-choice>button');assert.equal(await p.locator('#picker [data-use-theme]').count(),expected.categories.visual);
 await p.fill('#picker input','水墨');await click('#picker [data-use-theme=ink]');assert.equal(await loc('.task-product').getAttribute('data-skin'),'ink');
 await click('[data-lab=preset]');await act('add');await p.fill('.task-form input','a'.repeat(36));await p.press('.task-form input','Enter');
 const r=await p.evaluate(()=>{
  let out=[],count=0;
  const click=t=>document.querySelector(t).click();
  click('.lab-choice>button');
  const ids=Array.from(document.querySelectorAll('#picker [data-use-theme]'),x=>x.dataset.useTheme);
  document.querySelector('#picker').close();
  for(const id of ids){
    if(document.querySelector('.task-product').dataset.skin!==id)click('[data-lab=next]');
    for(const mode of ['list','grid','board','split']){
      click('[data-value="'+mode+'"]');
      const errors=Array.from(document.querySelectorAll('#lab .task-page, #lab .task-entry, #lab .task-form, #lab .task-index, #lab .task-info, #lab .task-top, #lab .task-heading, #lab .lab-side')).filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.clientWidth,el.scrollWidth])
      const product=document.querySelector('#lab .task-product');
      if(product.dataset.mode!==mode || product.dataset.skin!==id || errors.length)out.push([id,mode,product.dataset.skin,product.dataset.mode,errors]);
      count++;
    }
  }
  click('[data-lab=next]');
  if(document.querySelector('.task-product').dataset.skin!==ids[0])out.push(['wrap forward']);
  click('[data-lab=prev]');
  if(document.querySelector('.task-product').dataset.skin!==ids.at(-1))out.push(['wrap back']);
  return {count,out,ids}
 })
 console.log('Lab tests',w,r.count,'unexpected',JSON.stringify(r.out.slice(0,8)),r.out.length,'errors',err)
 await p.evaluate(()=>scrollTo(0,0));await snap(p,'lab-final-'+w,{fullPage:true,timeout:12000});
 assert.equal(r.count,expected.categories.visual*4);assert.deepEqual(r.ids,galleryOrder);assert.deepEqual(r.out,[]);assert.deepEqual(err,[]);await p.close()
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
