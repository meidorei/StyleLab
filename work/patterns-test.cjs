// Compare each extracted skill against a fresh live instance from the staged offline gallery.
const assert=require('node:assert/strict')
const {pathToFileURL,fileURLToPath}=require('node:url')
const {fs,path,modules,launch,url}=require('./common.cjs')
const expected=require('./expected.cjs')
const checkEffect=require('./pattern-checks.cjs')
const {checkPlayback,checkReduction,moments}=require('./motion-player-test.cjs')
const JSZip=require(path.join(modules,'jszip'))
const argv=process.argv.slice(2),ids=argv.filter(arg=>!arg.startsWith('--'))
const pixels=argv.includes('--pixels')
const sharp=pixels?require(path.join(modules,'sharp')):null
const qa=path.join(__dirname,'qa','implementation-examples')
const slug=id=>id.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())
const files=['motion','layout','ux'].flatMap(category=>
 fs.readFileSync(path.join(__dirname,'src/skills',category+'.txt'),'utf8').split(/\r?\n/)
  .filter(row=>row&&!row.startsWith('#')).map(row=>({id:row.split('|')[0],category})))
assert.equal(files.length,expected.total-expected.categories.visual)
for(const id of ids)assert.ok(files.some(item=>item.id===id),'Unknown example '+id)
const selected=files.filter(item=>!ids.length||ids.includes(item.id))

async function loadBundle(){
 const file=path.join(__dirname,'..','outputs','StyleLab-implementation-skills.zip')
 const zip=await JSZip.loadAsync(fs.readFileSync(file),{checkCRC32:true})
 const names=new Set()
 for(const entry of Object.values(zip.files)){
  assert.ok(!entry.dir&&entry.unsafeOriginalName===entry.name,entry.name)
  names.add(entry.name.split('/')[0])
 }
 assert.deepEqual(names,new Set(files.map(({id})=>'stylelab-'+slug(id))),'implementation bundle folders')
 return zip
}
async function extract({id},bundle){
 const name='stylelab-'+slug(id)
 const zip=await JSZip.loadAsync(fs.readFileSync(path.join(path.dirname(fileURLToPath(url)),'skills',slug(id)+'.zip')),{checkCRC32:true})
 const dir=path.join(qa,name)
 if(bundle){
  const members=Object.keys(bundle.files).filter(key=>key.startsWith(name+'/'))
  assert.deepEqual(members.sort(),Object.keys(zip.files).sort(),id+' bundle file list')
 }
 const present=new Set()
 for(const entry of Object.values(zip.files)){
  assert.ok(entry.name.startsWith(name+'/')&&entry.unsafeOriginalName===entry.name,entry.name)
  const relative=entry.name.slice(name.length+1)
  assert.match(relative,/^(SKILL\.md|agents\/openai\.yaml|references\/[a-z-]+\.md|assets\/(example\.html|effect\.css|effect\.js|[a-z]+\.webp))$/)
  const target=path.join(dir,relative)
  fs.mkdirSync(path.dirname(target),{recursive:true})
  const bytes=await (bundle?bundle.file(entry.name):entry).async('nodebuffer')
  if(bundle)assert.ok(bytes.equals(await entry.async('nodebuffer')),entry.name+' differs from individual ZIP')
  fs.writeFileSync(target,bytes)
  present.add(target)
 }
 for(const key of ['SKILL.md','assets/example.html','assets/effect.css','assets/effect.js'])assert.ok(present.has(path.join(dir,key)),id+' '+key)
 // Stale assets cannot hide omissions.
 for(const key of fs.readdirSync(path.join(dir,'assets')))assert.ok(present.has(path.join(dir,'assets',key)),id+' stale '+key)
 return pathToFileURL(path.join(dir,'assets/example.html')).href
}
// Steps are data-act names, input values (=), or elapsed milliseconds (+).
const tests={
 spring:'play',ripple:'play',magnetic:'play',stagger:'play',morph:'play',parallax:'play',flip:'play',
 reveal:'play +990',typing:'play +310 play',counter:'more +810',shimmer:'play +1350',
 confetti:'play +1480',like:'play +640',marquee:'play',shared:'pic-2',indicator:'pick-2',tilt:'play',
 progress:'play +810',bounce:'play',slide:'next',easing:'play',wave:'play',loader:'play +1910',
 bento:'pick-2',split:'=30',masonry:'next photo-5 back',sidebar:'fold pick-3 pref-0',master:'pick-2',
 dashboard:'pick-1 bar-1 metric-2',kanban:'move-0',timeline:'pick-1',carousel:'pick-2',cards:'dense pick-2',
 table:'sort-1',holygrail:'layer-2 color',reading:'next',accordion:'pick-1',immersive:'hide',
 newspaper:'next',responsive:'=28 =54 =92',bottom:'pick-2',
 command:'=theme cmd-0',wizard:'ans-1 next ans-2 paper-1 next photo pick-0 ans-2 pick-2 next',drag:'down-0',undo:'hide-1 hide-0 undo',
 confirm:'confirm delete',searchbox:'=sea place-0 back',filter:'tag-0 tag-1 tag-2',toggle:'sw-0',rating:'pick-4 surface pick-5',
 validation:'submit =studio-01 submit',hold:'two done',swipe:'show archive',disclosure:'next =100 pick-2 next',
 empty:'next =清单 add check',loadmore:'add +550 add +550',bulk:'sel-1 finish all finish',inline:'edit =新名字 save',
 tour:'next next',drawer:'next mode-2 next',color:'other =360',context:'menu star',compareSlider:'=6',
 'ink-switch':'toggle',detent:'=10',odometer:'plus','leaf-tabs':'pick-2',
 strike:'1',notches:'=5',strength:'=tiny',chips:'=中文 add',plans:'pick-1','copy-morph':'copy',
 'plane-send':'=文字 go +560','download-ring':'go +200 go','pin-shake':'=4321 =1234',bell:'toggle',
 'magnet-grid':'magnet','jelly-pad':'push','hue-orbit':'push','merge-drops':'=100',cord:'pull',coin:'flip',
 'ripple-pad':'push','bloom-toggle':'toggle','swipe-confirm':'push','pull-refresh':'push +520',
 elastic:'push',domino:'3',rocker:'toggle',scrub:'=0 =9 =60','snap-grid':'push','radial-menu':'open 1',
 'breath-orb':'breath +4100 breath',
 'notice-stack':'read read undo','reaction-dock':'react-0 react-3','snap-board':'snap plus minus undo',
 'path-editor':'flip','curve-lab':'run','orbit-view':'plus home minus','layers-3d':'=40 pad',
 'frame-cut':'=37 next','vector-player':'segment reverse play','sprite-loop':'ink-1 paint frame-2 preview',
 'palette-lab':'oklab =72',follow:'pad slow','scrub-story':'next =141','function-trace':'=90 cos',
 'drag-fling':'next next prev','compare-tween':'mode-2 =1350',connector:'export','spring-lab':'=24 play'
}
for(const id of 'word-cascade route-flight caption-track tile-wave ink-trail shape-shift split-flap layout-flip sheet-stack spring-chain liquid-meter line-race ring-proof vector-fold signal-path icon-scene palette-wipe iso-blocks'.split(' '))tests[id]='variation play'
const loops=files.filter(item=>item.category==='motion'&&!tests[item.id]).map(item=>item.id)
assert.equal(loops.length,15)
for(const id of loops)tests[id]='play mode play play mode finish'
assert.deepEqual(Object.keys(tests).sort(),files.map(x=>x.id).sort())
async function step(p,action){
 if(action.startsWith('+'))return p.clock.runFor(Number(action))
 return p.evaluate(k=>{
  const root=document.querySelector('#mount .sc')
  if(k[0]==='='){
   const el=root.querySelector('input')
   el.value=k.slice(1)
   el.dispatchEvent(new Event('input',{bubbles:true}))
  }else{
   const el=root.querySelector('[data-act="'+k+'"]')
   if(!el||el.disabled)throw Error(root.className+' inactive '+k)
   el.click()
  }
  return root.dataset.step
 },action)
}

async function frame(p,width){
 return p.evaluate(width=>{
  const mount=document.querySelector('#mount'),root=mount.querySelector('.sc')
  mount.style.cssText='position:fixed;left:0;top:0;z-index:2147483600;background:white;width:'+width+'px'
  const props='display position fontFamily fontSize fontWeight lineHeight color backgroundColor backgroundImage borderRadius transform opacity boxShadow clipPath gridTemplateColumns gap padding'.split(' ')
  const geometry=[root,...root.querySelectorAll('*')].map(el=>{
   const r=el.getBoundingClientRect(),s=getComputedStyle(el)
   // Local SVG IDs depend on the number of examples already mounted. Check
   // ownership first, then compare every referenced clip and its actual ID suffix.
   for(const attr of ['clip-path','fill','stroke']){
    const ref=el.getAttribute(attr)?.match(/^url\(#(scene\d+-[\w-]+)\)$/)
    if(ref&&(!ref[1].startsWith(root.id+'-')||!root.querySelector('#'+CSS.escape(ref[1]))))throw Error('Broken drawing reference '+ref[1])
   }
   return [el.nodeName,el.getAttribute('class'),...[r.x,r.y,r.width,r.height].map(n=>Math.round(n*10)/10),...props.map(key=>s[key].replaceAll(/#scene\d+-/g,'#sceneX-').replace(/url\("[^"]*\/([^"/]+)"\)/g,'url($1)'))]
  })
  const html=root.outerHTML.replaceAll(/scene\d+/g,'sceneX')
  const values=[...root.querySelectorAll('input,textarea')].map(el=>el.value)
  return {geometry,html,values}
 },width)
}
function equal(a,b,label){
 if(a.html!==b.html){
  const i=Array.from(a.html).findIndex((v,i)=>v!==b.html[i])
  throw Error(label+' DOM '+[a.html,b.html].map(t=>t.slice(Math.max(i-35,0),i+112)).join(' <> '))
 }
 assert.deepEqual(a.values,b.values,label+' values')
 for(let i=0;i<a.geometry.length;i++){
  const row=a.geometry[i],ref=b.geometry[i]
  const changed=row.findIndex((v,k)=>v!==ref[k])
  if(changed!==-1)throw Error(label+' '+row.slice(0,2)+' property '+changed+' '+[row[changed],ref[changed]].join(' <> ').slice(0,200))
 }
}
async function pixelMatch(one,two,width,label){
 const clip={x:0,y:0,width,height:width*.625}
 const [a,b]=await Promise.all([one,two].map(p=>p.screenshot({clip,caret:'hide'})))
 if(a.equals(b))return
 const [left,right]=await Promise.all([a,b].map(data=>sharp(data).removeAlpha().raw().toBuffer()))
 let diff=0
 for(let i=0;i<left.length;i+=3)if([0,1,2].some(j=>left[i+j]!==right[i+j]))diff++
 if(diff){
  fs.writeFileSync(path.join(qa,'actual-'+label+'.png'),a)
  fs.writeFileSync(path.join(qa,'gallery-'+label+'.png'),b)
 }
 assert.equal(diff,0,label+' pixels')
}
async function replayAndSave(page,id,variant,at){
 const offset=await page.evaluate(ms=>(16-((performance.now()+ms)%16))%16,at)
 if(offset)await page.clock.runFor(offset)
 await step(page,variant?'variation':'play')
 await page.clock.runFor(at)
 await checkSnapshot(page,id,variant,at)
}
async function checkSnapshot(page,id,variant,at){
 const [file,state]=await Promise.all([page.waitForEvent('download',{timeout:7000}),page.evaluate(()=>{
  const art=document.querySelector('#mount .kx-visual svg')
  document.querySelector('[data-output=svg]').click()
  return [new XMLSerializer().serializeToString(art),+art.parentElement.dataset.position,api.s.variant]
 })])
 try{
  assert.equal(file.suggestedFilename(),'stylelab-'+id+'.svg')
  assert.equal(await file.failure(),null)
  const xml=fs.readFileSync(await file.path(),'utf8')
  assert.deepEqual(state,[xml,at,variant],id+' portable SVG matches selected version and active frame')
  assert.doesNotMatch(xml,/NaN|undefined|Infinity/,id)
  const result=await page.evaluate(async ({xml,wipe,variant})=>{
   const svg=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement
   const url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'})),img=new Image()
   try{
    img.src=url;await img.decode()
    const strips=Array.from(svg.querySelectorAll('rect')).slice(-7)
    const covers=variant?r=>r.getAttribute('height')==='400'&&r.getAttribute('y')==='0':
     r=>r.getAttribute('width')==='640'&&r.getAttribute('x')==='0'
    return [svg.localName,svg.getAttribute('viewBox'),img.naturalWidth,img.naturalHeight,
     svg.querySelectorAll('button,script,foreignObject,parsererror,[href]:not([href^="#"])').length,
     !wipe||strips.length===7&&strips.every(covers)]
   }finally{URL.revokeObjectURL(url)}
  },{xml,wipe:id==='palette-wipe'&&at===895,variant})
  assert.deepEqual(result,['svg','0 0 640 400',640,400,0,true],id+' SVG version '+variant)
 }finally{await file.delete()}
}
async function narrowPage(p,{id,category}){
 await p.setViewportSize({width:320,height:760})
 const actual=await p.evaluate(()=>{
  const root=document.documentElement,canvas=document.querySelector('#canvas'),tools=document.querySelector('.tools')
  const speed=tools.querySelector('[data-speed]'),sc=document.querySelector('.sc')
  const controls=[...document.querySelectorAll('button,select,input,textarea')].filter(el=>el.getBoundingClientRect().width)
  const toggle=document.querySelector('[data-motion-toggle]')
  const reduced=softMotion.matches
  toggle.click()
  const allowed=!softMotion.matches
  toggle.click()
  return {
   fits:root.scrollWidth<=innerWidth&&[canvas,tools,...document.querySelectorAll('header,h1,.measure,aside')].every(e=>e.scrollWidth<=e.clientWidth+1),
   ratio:Math.abs(sc.clientHeight-sc.clientWidth*.625)<1,
   controls:controls.every(e=>e.textContent.trim()||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.labels?.length),
   speed:speed?parseFloat(getComputedStyle(speed).fontSize)>0&&speed.offsetWidth>40:false,
   motion:reduced&&allowed&&softMotion.matches
  }
 })
 assert.deepEqual(actual,{fits:true,ratio:true,controls:true,speed:category==='motion',motion:true},id+' mobile controls')
 await p.setViewportSize({width:960,height:920})
 const sizes=await p.evaluate(()=>{
  const field=document.querySelector('#example-width'),slider=document.querySelector('#example-range')
  const fit=document.querySelector('[data-fit]'),scene=document.querySelector('#mount .sc')
  const size=()=>[field.valueAsNumber,slider.valueAsNumber,scene.clientWidth,scene.clientHeight]
  fit.click()
  const values=[size()]
  field.value='400';field.dispatchEvent(new Event('input'));values.push(size())
  slider.value='240';slider.dispatchEvent(new Event('input'));values.push(size())
  fit.click();values.push(size())
  return values
 })
 assert.deepEqual(sizes,[[680,680,680,425],[400,400,400,250],[240,240,240,150],[680,680,680,425]],id+' canvas sizing')
 if(id==='master'){
  const field=p.locator('#example-width'),slider=p.locator('#example-range')
  await field.fill('340')
  await slider.press('ArrowLeft')
  assert.equal(await field.inputValue(),'339')
  assert.equal(await p.locator('.mail-panel').isVisible(),false,'339px starts with the list')
  await slider.press('ArrowRight')
  assert.equal(await p.locator('.mail-panel').isVisible(),true,'340px shows both panels')
  await p.locator('[data-fit]').press('Enter')
 }
}

// Exercise the standalone package's native event paths as well as comparing its DOM to the gallery.
async function boundaries(p,id){
 const scene=p.locator('#mount .sc'),button=scene.locator('button').first(),input=scene.locator('input').first()
 const check=async n=>assert.equal(await scene.getAttribute('data-step'),String(n),id)
 const press=async(el,key)=>{await el.focus();await p.keyboard.press(key)}
 const drag=async(dx,dy,cancel=false)=>{
  const r=await button.boundingBox()
  const x=Math.round(r.x+r.width*.15),y=Math.round(r.y+r.height*.5)
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x+dx,y+dy,{steps:4})
  if(cancel)await button.dispatchEvent('pointercancel',{pointerId:1,isPrimary:true,bubbles:true})
  await p.mouse.up()
 }
 if(id==='responsive'){
  const counts=await scene.evaluate(root=>{
   const el=root.querySelector('input'),grid=root.querySelector('.resp-tiles'),cols=new Set()
   for(let v=28;v<=92;v++){
    el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))
    const cards=[...grid.children],n=cards.filter(c=>c.offsetTop===cards[0].offsetTop).length
    if(cards.length!==6||String(n)!==root.querySelector('.responsive-window').dataset.cols||
      cards.some(c=>c.scrollWidth>c.clientWidth+1||c.scrollHeight>c.clientHeight+1))throw Error('Wrong grid at '+v)
    cols.add(n)
   }
   return [...cols]
  })
  assert.deepEqual(counts,[1,2,3])
 }else if(id==='hue-orbit'){
  const r=await button.boundingBox()
  await p.mouse.click(r.x+r.width/2,r.y+4)
  await check(0)
  await press(button,'ArrowLeft');await check(359)
  await press(button,'ArrowRight');await check(0)
  await press(button,'Enter');await check(30)
 }else if(id==='swipe-confirm'){
  await drag(196,0);await check(0)
  await drag(228,0,true);await check(0)
  await drag(200,0);await check(1)
  await press(button,'Enter');await check(0)
 }else if(id==='cord'){
  await drag(0,20);await check(0)
  await drag(0,21);await check(1)
 }else if(id==='pull-refresh'){
  await drag(0,31);await check(0)
  await drag(0,32,true);await check(0)
  await drag(0,32);await check(1)
  await p.clock.runFor(510)
  assert.match(await scene.innerText(),/已更新 1 次/)
 }else if(id==='hold'){
  await button.focus()
  for(const ms of [1199,1200]){
   await p.keyboard.down('Space')
   await p.clock.runFor(ms)
   await p.keyboard.up('Space')
   await p.clock.runFor(50)
   await check(ms===1200?2:0)
  }
 }else if(id==='scrub'){
  for(const [seconds,label,n] of [[0,'00:00',0],[9,'00:09',8],[30,'00:30',27],[60,'01:00',53]]){
   await step(p,'='+seconds)
   assert.equal(await scene.locator('output').textContent(),label)
   assert.equal(await scene.locator('i.lit').count(),n)
  }
 }else if(['split','compareSlider'].includes(id)){
  const [min,max]=id==='split'?[30,70]:[6,94]
  for(const [key,n] of [['Home',min],['ArrowRight',min+1],['End',max]]){
   await press(input,key)
   assert.equal(await input.inputValue(),String(n))
   const x=await scene.locator('.split-line').evaluate(el=>el.getBoundingClientRect().left+el.getBoundingClientRect().width/2)
   assert.ok(Math.abs(x-4*n)<.1,id+' divider '+x)
  }
 }else if(id==='copy-morph'){
  assert.equal(await p.evaluate(()=>window.testCopy),'#285647')
  await p.evaluate(()=>{
   navigator.clipboard.writeText=async()=>{throw Error('blocked')}
   document.execCommand=()=>false
   window.prompt=(_,value)=>{window.manual=value}
  })
  await step(p,'copy')
  assert.equal(await p.evaluate(()=>window.manual),'#285647')
  assert.doesNotMatch(await scene.innerText(),/已复制/)
 }
}
async function run(){
 // Use the same grayscale font rasterization on both pages, independent of composited ancestors.
 const bundle=argv.includes('--bundle')?await loadBundle():null
 const browser=await launch(pixels?['--disable-gpu','--disable-partial-raster','--disable-lcd-text']:[])
 const problems=[],requests=new Set(),errors=[]
 let current=''
 try{
  // Clocks are shared within a context. Keep the two timelines independent.
  const create=()=>browser.newPage({viewport:{width:960,height:920},locale:'zh-CN',reducedMotion:'reduce'})
  const pages=await Promise.all([create(),create()])
  const [local,site]=pages
  for(const p of pages){
   await p.route(/^https?:/,r=>{errors.push('external '+r.request().url());r.abort()})
   await p.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.testCopy=value}}})
    Math.random=()=>.42
   })
   p.on('pageerror',err=>errors.push(current+' '+err.stack))
   p.on('console',msg=>{if(msg.type()==='error')errors.push(current+' '+msg.text().slice(0,150))})
   p.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(current+' '+r.url())})
   await p.clock.install({time:new Date('2026-01-01T12:00:00Z')})
   await p.clock.pauseAt(new Date('2026-01-01T12:00:10Z'))
  }
  local.on('request',r=>requests.add(r.url()))
  for(const [i,item] of selected.entries()){
   const {id,category}=item
   current=id
   try{
    const start=await extract(item,bundle)
    requests.clear()
    await Promise.all([local.goto(start),site.goto(url)])
    await narrowPage(local,item)
    await site.evaluate(id=>{
     const gallery=document.querySelector('#gallery')
     disconnect(gallery)
     gallery.replaceChildren()
     document.getElementById('detail').id='original-detail'
     document.body.insertAdjacentHTML('beforeend','<div id="detail"><div id="mount"></div></div>')
     const m=document.querySelector('#mount')
     m.innerHTML=sample(byId.get(id),true)
     window.testApi=connect(m.firstElementChild)
    },id)
    // Keep the focused field and its outline, but do not sample the system caret between blinks.
    if(pixels)await Promise.all(pages.map(p=>p.addStyleTag({content:'#mount input,#mount textarea{caret-color:transparent!important}'})))
    // Edge caches downsampled sprites at the first painted size. Verify each original URL and
    // its bytes, then request the same file with a fresh per-study cache key on both pages.
    if(pixels){
     const art=fs.readdirSync(path.dirname(fileURLToPath(start))).filter(f=>f.endsWith('.webp'))
     if(art.length){
      for(const file of art)assert.ok(fs.readFileSync(fileURLToPath(new URL(file,start))).equals(
       fs.readFileSync(fileURLToPath(new URL('media/'+file,url)))),id+' '+file)
      await Promise.all(pages.map((p,i)=>p.evaluate(async({art,base,id})=>{
       const m=document.querySelector('#mount')
       m.style.width='640px'
       await Promise.all(art.map(async file=>{
        const key='--media-'+file.split('.')[0],src=new URL(base+file,location.href).href
        const actual=getComputedStyle(m).getPropertyValue(key)
        if(actual.trim()!=='url("'+(base?'../media/':'')+file+'")')throw Error(key+' '+actual)
        const image=new Image()
        image.src=src+'?example='+id
        await image.decode()
        m.parentElement.style.setProperty(key,'url("'+image.src+'")')
       }))
      },{art,base:i?'media/':'',id})))
     }
    }
    const pair=w=>Promise.all(pages.map(p=>frame(p,w)))
    assert.equal(await local.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,id+' horizontal scroll')
    for(const width of [640,320]){
     const [a,b]=await pair(width)
     equal(a,b,id+' '+width)
     if(pixels)await pixelMatch(local,site,width,id+' '+width)
    }
    await pair(640)
    for(const action of tests[id].split(' ')){
     const [a,b]=await Promise.all(pages.map(p=>step(p,action)))
     assert.equal(a,b,id+' '+action)
    }
    equal(...await pair(640),id+' after')
    if(pixels)await pixelMatch(local,site,640,id+' after')
    await Promise.all([local.evaluate(()=>document.querySelector('[data-reset]').click()),site.evaluate(()=>window.testApi.reset())])
    equal(...await pair(320),id+' reset')
    if(category==='motion'){
     const times=moments.get(id)
     assert.deepEqual(await local.evaluate(checkPlayback,{id,times}),times,id+' portable reduced motion')
     await local.evaluate(checkReduction,id)
     await Promise.all(pages.map(p=>p.emulateMedia({reducedMotion:'no-preference'})))
     assert.deepEqual(await local.evaluate(checkPlayback,{id,times}),times,id+' portable playback')
     // Playwright schedules rAF on multiples of 16 ms relative to each
     // document, independent of when its navigation completed. Start both
     // clocks so the 375 ms sample is itself a frame, down to the millisecond.
     const drawn=await site.evaluate(id=>!!demos.get(id).picture,id)
     assert.equal(await local.locator('#mount .kx-visual').count(),Number(drawn),id+' drawing surface')
     assert.equal(await local.locator('[data-output=svg]').count(),Number(drawn),id+' still available offline')
     assert.equal(await local.locator('.kx-pace,[data-output=gif],[data-act=gif],[data-timing],[data-cue],.timing-panel').count(),0,id+' obsolete control')
     if(drawn){
      await Promise.all(pages.map(async p=>{
       const delta=await p.evaluate(()=>(16-((performance.now()+375)%16))%16)
       if(delta)await p.clock.runFor(delta)
      }))
     }
     const cues=await Promise.all(pages.map(p=>p.evaluate(()=>{
      const root=document.querySelector('#mount .sc')
      root.getBoundingClientRect()
      if(window.testApi)playMotion(window.testApi)
      else document.querySelector('[data-run]').click()
      return root.getAnimations({subtree:true}).map(anim=>{
       const t=anim.effect.getTiming()
       anim.pause()
       anim.currentTime=375
       return [anim.animationName||anim.transitionProperty||anim.effect.target.tagName,t.duration,t.delay,t.easing,t.direction,String(t.iterations),anim.effect.getKeyframes()]
      })
     })))
     assert.deepEqual(cues[0],cues[1],id+' timing')
     // SVG scenes draw on each animation frame without a separate progress track.
     let initial
     if(drawn){
      assert.deepEqual(cues[0],[],id+' unexpected animation over SVG')
      initial=await Promise.all(pages.map(async p=>{
       const drawing=p.locator('#mount .kx-visual')
       assert.equal(await drawing.getAttribute('data-position'),'0',id+' starts at zero')
       return drawing.innerHTML()
      }))
     }else if(!['counter','typing'].includes(id))assert.ok(cues[0].length>0,id+' no animation')
     // Sample active CSS/Web Animations and timer-driven values at the same elapsed time.
     await Promise.all(pages.map(p=>p.clock.runFor(375)))
     if(drawn)for(const [i,p] of pages.entries()){
      const drawing=p.locator('#mount .kx-visual')
      assert.equal(await drawing.getAttribute('data-position'),'375',id+' actual frame')
      assert.notEqual(await drawing.innerHTML(),initial[i],id+' SVG geometry did not advance')
     }
     equal(...await pair(320),id+' playing')
     if(pixels)await pixelMatch(local,site,320,id+' playing')
     if(drawn){
      await checkSnapshot(local,id,0,375)
      const at=id==='palette-wipe'?895:375
      if(id==='palette-wipe')await replayAndSave(local,id,0,at)
      await replayAndSave(local,id,1,at)
     }
     if(loops.includes(id)){
      await step(local,'play')
      assert.equal(await local.locator('.ml-stage').getAttribute('aria-pressed'),'false',id+' pause')
      assert.ok(await local.evaluate(()=>document.querySelector('.ml-object').getAnimations({subtree:true}).every(a=>getComputedStyle(a.effect.target).animationPlayState==='paused')),id+' pause style')
      await step(local,'finish')
      assert.equal(await local.locator('.ml-app[data-ready=true] .ml-figure').count(),1,id+' result')
      assert.equal(await local.locator('.ml-stage').count(),0,id)
      await step(local,'finish')
      assert.equal(await local.locator('.ml-stage').getAttribute('aria-pressed'),'true',id+' replay')
     }
     if(id==='spring'){
      const state=await local.evaluate(()=>{
       const speed=document.querySelector('[data-speed]'),reset=document.querySelector('[data-reset]')
       reset.click()
       speed.value='0.25'
       speed.dispatchEvent(new Event('change'))
       document.querySelector('[data-run]').click()
       const duration=document.querySelector('.spring-handle').getAnimations()[0].effect.getTiming().duration
       reset.click()
       return [duration,speed.value,document.querySelector('.spring-state').textContent]
      })
      assert.deepEqual(state,[3680,'1','ON'])
     }
     await Promise.all(pages.map(p=>p.emulateMedia({reducedMotion:'reduce'})))
    }else{
     await frame(local,400)
     await boundaries(local,id)
    }
    // A shared bug can produce a perfect pixel match. Check the standalone
    // result against independent values without carrying over a prior action.
    if(category==='motion')await local.emulateMedia({reducedMotion:'no-preference'})
    await local.goto(start)
    await frame(local,400)
    const checks=[]
    await checkEffect(local,id,step,checks)
    assert.ok(checks.length,id+' missing independent checks')
    if(category==='motion')await local.emulateMedia({reducedMotion:'reduce'})
    for(const link of requests)assert.ok(link.startsWith(new URL('.',start).href),id+' dependency '+link)
    if(errors.length)throw Error(errors.join('; '))
    if(argv.includes('--details'))console.log(JSON.stringify({id,category,checks}))
   }catch(e){
    const error=id+' '+e.message.slice(0,450)
    problems.push(error)
    console.error(error)
    errors.length=0
    for(const p of pages)await p.emulateMedia({reducedMotion:'reduce'})
   }
   if((i+1)%25===0)console.log('checked',i+1)
  }
  if(problems.length||errors.length)throw Error((problems.length+errors.length)+' failed')
  if(bundle)console.log('Verified extracted implementation bundle against individual ZIPs')
  console.log(selected.length,'standalone examples passed independent checks at 400 and matched gallery at 320 and 640, actions, reset and motion timings',pixels?'including pixels':'')
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
