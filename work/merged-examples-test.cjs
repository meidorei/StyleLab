// Old hashes, search and saved lists must converge on a single current item.
const {launch,prep,url,fs,path}=require('./common.cjs')
const assert=require('node:assert/strict')
const expected=require('./expected.cjs')
const retired=[
 ['path','route-flight','路径运动'],
 ['draft-card','shimmer','文稿骨架'],
 ['level-bars','wave','电平'],
 ['beat-bounce','loader','节拍弹跳'],
 ['tide-progress','liquid-meter','潮汐进度'],
 ['pebble','rating','石子评分'],
 ['step-track','wizard','步骤条']
]
async function migration(b){
 const p=await prep(b,1366,850,{reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.evaluate(rows=>{
  localStorage.setItem('stylelab-saved',JSON.stringify(['missing',...rows.flatMap(([a,b])=>[a,b,a])]))
  localStorage.setItem('stylelab-compare',JSON.stringify(['step-track','wizard','pebble','pebble','path','shimmer']))
 },retired)
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>saved),retired.map(([,id])=>id))
 assert.deepEqual(await p.evaluate(()=>pins),['wizard','rating','route-flight'])
 const ids=await p.locator('#gallery [data-card]').evaluateAll(els=>els.map(e=>e.dataset.card))
 assert.equal(ids.length,expected.total)
 assert.equal(new Set(ids).size,expected.total)
 assert.deepEqual(await p.locator('[data-view]').evaluateAll(els=>els.map(e=>e.dataset.view).sort()),['grid','list'])
 for(const [old,id,word] of retired){
  assert.ok(!ids.includes(old)&&ids.includes(id),old)
  for(const key of [old,word]){
   await p.fill('#query',key)
   assert.equal(await p.locator('#gallery [data-card="'+id+'"]').count(),1,key)
  }
  for(const suffix of ['md','zip']){
   const dir=path.join(__dirname,'source-bundle','StyleLab','skills')
   assert.ok(!fs.existsSync(path.join(dir,old+'.'+suffix))&&fs.existsSync(path.join(dir,id+'.'+suffix)),old+'.'+suffix)
  }
 }
 await p.fill('#query','')
 for(const [old,id] of retired){
  for(const kind of ['demo','skill']){
   await p.evaluate(hash=>location.hash=hash,kind+'/'+old)
   await p.waitForFunction(([kind,id])=>location.hash==='#'+kind+'/'+id&&
    (kind==='demo'?detail.open&&activeId===id:skillReader.open&&skillReader.dataset.item===id),[kind,id],{timeout:4000})
   await p.goBack()
   await p.waitForFunction(()=>!location.hash&&!detail.open&&!skillReader.open,null,{timeout:4000})
  }
 }
 await p.goto(url+'#skill/step-track')
 await p.reload()
 assert.equal(new URL(p.url()).hash,'#skill/wizard')
 assert.equal(await p.locator('#skill-reader[open]').getAttribute('data-item'),'wizard')
 assert.deepEqual(errors,[])
 await p.close()
 console.log('Seven retired IDs, search terms, saved items, comparison limit, 14 deep links and browser history passed')
}

async function compact(b){
 for(const width of [1366,390,320]){
  const p=await prep(b,width,820,{reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addStyleTag({content:'#gallery .cover{content-visibility:visible!important}'})
  await p.click('[data-cat=ux]')
  for(const view of ['grid','list']){
   await p.click('[data-view='+view+']')
   for(const [id,live,detail] of [
    ['vector-player','play','load'],['sprite-loop','preview','tempo'],['curve-lab','run','copy'],
    ['path-editor','flip','copy'],['orbit-view','home','plus'],['frame-cut','play','prev']
   ]){
    const action=(act,where='#gallery')=>p.locator(where+' .d-'+id+' [data-act="'+act+'"]')
    assert.ok(await action(live).isVisible(),id+' preview action')
    assert.equal(await action(detail).isVisible(),false,id+' preview tools')
    await p.evaluate(id=>openDetail(id,null,false),id)
    assert.ok(await action(detail,'#detail').isVisible(),id+' full action')
    await p.evaluate(()=>closeDetail(false))
   }
   const clipped=await p.evaluate(()=>{
    const bad=[]
    for(const id of ['wizard','validation','chips','pin-shake','strength','loadmore','bulk','orbit-view','frame-cut',
     'sprite-loop','vector-player','swipe-confirm','pull-refresh','plans','odometer']){
     const sc=document.querySelector('#gallery .d-'+id),r=sc.getBoundingClientRect()
     for(const el of sc.querySelectorAll('input,button,output,strong')){
      const box=el.getBoundingClientRect()
      if(box.width&&(box.left<r.left-1||box.right>r.right+1||box.top<r.top-1||box.bottom>r.bottom+1))bad.push(id+' '+el.dataset.act)
     }
    }
    return bad
   })
   assert.deepEqual(clipped,[],width+' '+view+': '+clipped)
  }
  assert.deepEqual(errors,[])
  await p.close()
  console.log(width,'grid and list preview actions, tool visibility and bounds passed')
 }
}

;(async()=>{
 const b=await launch()
 try{await migration(b);await compact(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
