// Compare an isolated, extracted skill with the actual guide, including a state change.
const {fs,path,modules,url,launch,prep,readArtwork}=require('./common.cjs')
const {fileURLToPath,pathToFileURL}=require('node:url')
const JSZip=require(path.join(modules,'jszip'))
const assert=require('node:assert/strict')
const expected=require('./expected.cjs')
const instanceSteps=require('./instance-steps.cjs')
const root=path.dirname(fileURLToPath(url))
const args=process.argv.slice(2)
const pixels=args.includes('--pixels')
const samples=require('./src/skills/previews/measurements.json')
const out=path.join(__dirname,'qa',pixels?'theme-page-pixels':'theme-page-states')
const sharp=pixels&&require(path.join(modules,'sharp'))
async function extract(id){
 const zip=await JSZip.loadAsync(fs.readFileSync(path.join(root,'skills',id+'.zip')),{checkCRC32:true})
 const dir=path.join(out,'stylelab-'+id,'assets')
 const files=new Set()
 fs.mkdirSync(dir,{recursive:true})
 const prefix='stylelab-'+id+'/assets/'
 for(const entry of Object.values(zip.files)){
  if(!entry.name.startsWith(prefix))continue
  const name=entry.name.slice(prefix.length)
  assert.match(name,/^[a-z-]+\.(css|js|html|webp)$/)
  const dest=path.join(dir,name)
  fs.writeFileSync(dest,await entry.async('nodebuffer'))
  files.add(pathToFileURL(dest).href)
 }
 return {files,start:pathToFileURL(path.join(dir,'page.html')).href}
}
// Use a fixed product width on the guide side so both documents evaluate
// the same container queries, independent of the gallery's own sidebar.
async function inspect({id,scene,width,source,active,sample,steps}){
 const stage=()=>document.querySelector('.study-stage')
 if(source&&!active){
  sessions.clear()
  Object.assign(labState,{expanded:null,selected:1,view:'all',compareButton:false})
  openDetail(id,null,false)
  stage().style.width=width+'px'
 }
 const find=s=>stage().querySelector(s)
 if(active){
  const custom=find('.pd-app[data-case]')
  const chosen=custom?steps.split(' '):{
   journal:['read','save'],books:['book','mark'],tickets:['time:2','reserve'],
   shop:['spec','heart'],sound:['track:1','favorite'],cinema:['track:2','favorite','sub'],
   feed:['post','mark'],notes:['image','preview'],canvas:['color:2','sample'],
   report:['period:2','metric:1','rows'],wallet:['flip','money'],guide:['trip','leg:1'],
   home:id==='jelly'?['pressLight','cord','duration:15']:['power','fan'],quiz:['answer:0'],tasks:['layout:list','inspect:3'],
   chat:find('.bot')?['seed:3']:['room:1','museum']
  }[scene]||{
   balance:['cycle','hold','start'],
   boarding:['seat:5','confirm','cycle','cycle'],
   foil:['cycle','gate:1','cycle'],
   tea:['cycle','cup:1','brew','brew'],
   perfume:['cycle','layer:2','save'],
   layers:['cycle','material:1','separate'],
   valley:['cycle','save','cycle','load'],
   blend:['cycle','record','cycle','load'],
   bang:['add','cycle','shade:1','add'],
   workshop:['cycle','time:1','book'],
   register:['index:1','index:0','proof'],
   sensor:['scan','cycle','scan'],
   scrolls:['seal','cycle','index:0'],
   folders:['folder:0','pin:0','back','cycle'],
   desktop:['cycle','stamp','save','cycle'],
   checklist:['tick:1','cycle','cycle','cycle'],
   console:['run','cycle','run','verbose'],
   sky:['cycle','save','cycle','load'],
   weather:['cycle','plan'],breath:['index:1','run','run'],aperture:['cycle','reference'],
   radio:['cycle','store'],optics:['cycle','zoom:2'],fold:['cycle','paper:2'],zine:['clip','shelf'],focus:['index:1','start','start'],
   garden:['index:1','pump'],parts:['mark','index:2'],sweets:['pack','index:2','pack'],alloy:['coat','hold'],press:['index:2','proof'],
   circuit:['fork:1','cycle'],neon:['pink','rain:2','save'],botany:['info','press'],album:['cycle','cover'],twilight:['cycle','save'],
   issue:['mark','cycle'],invoice:['index:1','billing:1','pay'],payment:['index:1','price:1','confirm']
  }[scene]
  const initial=stage().innerHTML
  for(const action of chosen){
   const [key,value]=action.split(':'),task=scene==='tasks'
   const selector=custom?'[data-choice="'+action+'"]':'[data-'+(task?'task':'op')+'="'+key+'"]'+(value?'[data-'+(task?'id':'key')+'="'+value+'"]':'')
   const node=find(selector)
   if(!node||node.disabled)throw Error(id+' cannot operate '+selector)
   node.click()
  }
  if(initial===stage().innerHTML)throw Error(id+' unchanged')
  document.activeElement.blur()
 }
 await document.fonts.ready
 const shell=stage().firstElementChild
 if(!shell||(shell.dataset.design||shell.dataset.skin)!==id)throw Error(id+' wrong scene')
 const app=find('.pd-app,.task-page')
 if(source&&!active&&sample){
  const css=getComputedStyle(app)
  const gap=css.rowGap==='normal'?getComputedStyle(app.querySelector('.task-items')||app).rowGap:css.rowGap
  const near=(actual,expected)=>actual===expected||Math.abs(parseFloat(actual)-parseFloat(expected))<.15
  const type=typeRoles(app,sceneHeading(app)).map(t=>[t.size,t.weight])
  const display=find('.shop-feature h2,.bot .pd-empty h2')
  if(display)type.push([getComputedStyle(display).fontSize,getComputedStyle(display).fontWeight])
  if(!near(css.paddingLeft,sample.padding)||!near(gap,sample.gap)||type.length!==sample.type.length||
   type.some(([size,w],i)=>!near(size,sample.type[i][1])||w!==sample.type[i][2])){
   throw Error(id+' stale prompt measurements at '+width+'px. Run theme-previews.cjs for this style.')
  }
 }
 const box=shell.getBoundingClientRect()
 if(box.width!==width||shell.scrollWidth>shell.clientWidth+1||box.height<300)throw Error(id+' overflow or width '+box.width+'/'+shell.scrollWidth+' expected '+width)
 const result=[]
 const round=n=>Math.round(n*64)/64
 for(const node of [app,...app.querySelectorAll('*:not(svg *)')]){
  const r=node.getBoundingClientRect()
  if(!r.width||!r.height)continue
  const c=getComputedStyle(node)
  result.push([node.tagName,node.getAttribute('class'),round(r.x-box.x),round(r.y-box.y),round(r.width),round(r.height),
   c.color,c.backgroundColor,c.backgroundImage.replace(/url\("[^"]+"\)/g,'image'),c.borderTop,c.borderRadius,c.boxShadow,
   c.fontFamily,c.fontSize,c.fontWeight,c.letterSpacing,c.lineHeight,c.backdropFilter,
   node.getAttribute('aria-pressed'),node.childElementCount?null:node.textContent.trim()])
 }
 return result
}
// Linked scenes in the guide are local attachments in the portable version.
async function checkAttachments(){
 const click=(op,key)=>document.querySelector('[data-op="'+op+'"]'+(key==null?'':'[data-key="'+key+'"]')).click()
 const draft=document.querySelector('.chat-form textarea')
 draft.value='保留这条草稿'
 draft.dispatchEvent(new Event('input',{bubbles:true}))
 const show=async(op,key,choose=false)=>{
  const pending=document.querySelector('.chat-form textarea').value
  click(op,key)
  const dialog=document.querySelector('dialog[open]')
  if(!dialog?.querySelector('p')?.textContent||dialog.scrollWidth>dialog.clientWidth+1)throw Error('Invalid attachment '+key)
  const closed=new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}))
  if(choose)dialog.querySelector('[data-time="2"]').click()
  dialog.querySelector('.pd-primary').click()
  await closed
  if(dialog.isConnected||document.querySelector('.chat-form textarea').value!==pending)throw Error('Lost draft')
 }
 if(document.querySelector('.bot')){
  click('seed',2)
  await show('try')
 }else{
  await show('share','guide')
  await show('share','tickets',true)
  const hasTime=()=>document.querySelector('.chat-meeting').textContent.includes(ticketTimes[2])
  if(!hasTime())throw Error('Time not applied')
  click('clear')
  click('recover')
  if(!hasTime())throw Error('Time not restored')
  click('room',2)
  await show('share','journal')
  click('room',1)
 }
 if(document.querySelector('.chat-form textarea').value!==draft.value)throw Error('Draft not restored')
}
// A full-height home page must also work outside the guide's compact frame.
async function checkLandingPage(page,id){
 const viewport=page.viewportSize()
 try{
  for(const [width,height] of [[390,844],[768,1024],[1280,880],[1920,1080]]){
   await page.setViewportSize({width,height})
   const box=await page.locator('[data-case]').boundingBox()
   assert.ok(box.y===0&&box.height>=height,id+' does not fill '+height+'px')
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,id+' horizontal overflow')
   const intro=await page.locator('.geo-intro,.flow-intro').boundingBox()
   const hero=await page.locator('.geo-photo,.flow-visual').boundingBox()
   if(width>height)assert.ok(intro.x+intro.width<=hero.x+1,id+' desktop columns')
   else if(id==='mesh')assert.ok(intro.y+intro.height<=hero.y+1,'product pitch before controls')
   else assert.ok(hero.y+hero.height<=intro.y+1,'featured project before story')
  }
 }finally{await page.setViewportSize(viewport)}
}
// A missing helper can surface only after starting playback, submitting a
// form, or creating a download. Exercise those paths in the extracted page.
async function checkPortableActions(page,id,scene){
 if(await page.locator('[data-case]').count()){
  assert.equal(await page.locator('.pd-app').getAttribute('data-case'),id)
  const slider=page.locator('[data-adjust][type=range]').first()
  if(await slider.count()){
   const before=await slider.inputValue()
   await slider.press(before===await slider.getAttribute('min')?'ArrowRight':'ArrowLeft')
   assert.notEqual(await slider.inputValue(),before)
  }
  if(id==='bauhaus'||id==='maximal'){
   const choice=key=>page.locator('[data-choice="'+key+'"]')
   assert.equal(await choice('export').count(),0)
   if(id==='bauhaus'){
    assert.match(await page.locator('.geo-work svg').textContent(),/入场券/)
    await choice('reserve').click()
    await choice('slot:1').click()
    await choice('reserve').click()
    assert.match(await page.locator('.geo-work svg').textContent(),/06.24.*14:00.*2 人/s)
    await choice('work').click()
    assert.equal(await page.locator('.geo-intro h2').innerText(),'庭间住宅')
    await choice('detail').click()
    assert.match(await page.locator('.geo-intro p').innerText(),/混凝土梁/)
    await choice('visit').click()
    assert.match(await page.locator('.geo-work svg').textContent(),/入场券.*06.24.*14:00.*2 人/s)
   }else{
    assert.equal(await page.locator('.paste-stage').getAttribute('data-fit'),'true')
    assert.match(await page.locator('.paste-tools [role=status]').innerText(),/已加入.*L/)
    await choice('fit').click()
    assert.equal(await page.locator('[data-piece="1"]').getAttribute('aria-pressed'),'true')
   }
   return
  }
  if(scene!=='canvas')return
 }
 const op=key=>page.locator('[data-op="'+key+'"],[data-choice="'+key+'"]').first().click()
 if(scene==='canvas'){
  const [download]=await Promise.all([page.waitForEvent('download'),op('export')])
  assert.equal(download.suggestedFilename(),'StyleLab-'+id+'-poster.svg')
  const body=fs.readFileSync(await download.path(),'utf8')
  assert.doesNotMatch(body,/file:\/\//i)
  assert.equal(await page.evaluate(text=>new DOMParser().parseFromString(text,'image/svg+xml').documentElement.localName,body),'svg')
 }else if(scene==='tasks'){
  await page.locator('[data-task=add]').click()
  const input=page.locator('.task-form input')
  await input.fill('独立页面验收')
  await input.press('Enter')
  const row=page.locator('.task-entry').filter({hasText:'独立页面验收'})
  await row.locator('[data-task=delete]').click()
  await row.waitFor({state:'detached'})
  await page.locator('[data-task=restore]').click()
  await row.waitFor()
 }else if(scene==='sound'||scene==='cinema'){
  await op('play')
  await page.waitForFunction(()=>Number(document.querySelector('[data-field=position]').value)>.05)
  await op('play')
  await page.locator('[data-field=position]').evaluate(n=>{
   n.value='9'
   n.dispatchEvent(new Event('input',{bubbles:true}))
  })
  assert.equal(await page.locator('.pd-time').first().textContent(),'00:09')
  const field=page.locator('[data-field=caption]').first()
  if(await field.count()){
   await field.fill('离线留言验收')
   await field.press('Enter')
   await page.waitForFunction(()=>document.body.textContent.includes('离线留言验收'))
  }
 }else return
 await page.mouse.move(0,0)
}
async function comparePixels(source,page,id,width){
 const clip=await source.locator('.study-stage > :first-child').boundingBox()
 assert.equal(clip.x,0)
 assert.equal(clip.y,0)
 const region={x:0,y:0,width,height:Math.floor(clip.height)}
 // Compare like-for-like compositor layers. Gradients dither differently on a
 // fixed dialog and a scrolling document, even with identical computed styles.
 const viewport=page.viewportSize()
 const capture=async p=>sharp(await p.screenshot({clip:region,caret:'hide'})).removeAlpha().raw().toBuffer()
 await page.setViewportSize(source.viewportSize())
 const layer=await page.addStyleTag({content:stageCSS('main',width)+'main > :is(.product-shell,.task-product){min-height:'+viewport.height+'px}'})
 const [guide,local]=await Promise.all([capture(source),capture(page)]).finally(async()=>{
  await layer.evaluate(node=>node.remove())
  await page.setViewportSize(viewport)
 })
 assert.equal(guide.length,region.width*region.height*3,id+' guide pixels')
 assert.equal(local.length,guide.length,id+' page pixels')
 let delta=0
 for(let i=0;i<guide.length;i++)delta+=Math.abs(guide[i]-local[i])
 assert.ok(delta/guide.length<.25,id+' pixel mean absolute error '+delta/guide.length)
 return delta
}
const stageCSS=(host,width)=>host+'.study-stage{position:fixed;inset:0 auto auto 0;'+(width?'width:'+width+'px;':'')+'max-width:none;z-index:9999;border:0;border-radius:0;overflow:visible}'
async function test(){
 const browser=await launch(['--mute-audio','--disable-lcd-text','--disable-gpu','--disable-partial-raster'])
 try{
  const source=await prep(browser,1440,3000,{reducedMotion:'reduce'})
  const page=await browser.newPage({locale:'zh-CN',reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  await source.addStyleTag({content:'#gallery{display:none!important}'+stageCSS('#detail.study ')})
  await readArtwork(source)
  const all=await source.evaluate(()=>Object.fromEntries([...designs].map(([id,d])=>[id,d.scene])))
  assert.equal(Object.keys(all).length,expected.categories.visual)
  const names=args.filter(n=>!n.startsWith('--'))
  const ids=names.length?names:Object.keys(all)
  const items=new Map(),errors=[]
  let current,allowed
  page.on('pageerror',e=>errors.push([current,e.message]))
  page.on('requestfailed',r=>errors.push([current,r.url()]))
  page.on('request',r=>{if(!allowed.has(r.url()))errors.push([current,'outside package',r.url()])})
  await page.route(/^https?:/,r=>r.abort())
  for(const id of ids){
   assert.ok(Object.hasOwn(all,id),id)
   items.set(id,await extract(id))
  }
  for(const width of [869,353,320]){
   await page.setViewportSize({width,height:360})
   let checked=0,delta=0
   for(const [id,{start,files}] of items){
    current=id
    allowed=files
    try{
     await page.goto(start)
     if(width===869&&['bauhaus','mesh'].includes(id))await checkLandingPage(page,id)
     const reference=Object.values(samples[id]).find(m=>m.width===width)
     for(const active of [false,true]){
      const state={id,width,scene:all[id],active,steps:instanceSteps[id]}
      const [guide,local]=await Promise.all([source.evaluate(inspect,{...state,source:true,sample:reference}),page.evaluate(inspect,state)])
      assert.ok(guide.length>10,id)
      assert.equal(local.length,guide.length,id+' visible elements')
      for(const [i,sample] of guide.entries())assert.deepEqual(local[i],sample,id+' '+(active?'active':'initial')+' '+sample.slice(0,2))
      checked+=guide.length
      if(!active&&pixels)delta+=await comparePixels(source,page,id,width)
     }
     if(all[id]==='chat')await page.evaluate(checkAttachments)
     if(width===353)await checkPortableActions(page,id,all[id])
    }catch(e){
     errors.push([id,width,e.message,e.actual,e.expected])
     if(errors.length<5)console.error(errors.at(-1))
    }
   }
   console.log(width,items.size,'pages,',checked,'elements,',errors.length,'issues',pixels?'total pixel difference '+delta:'')
  }
  fs.writeFileSync(path.join(out,'failures.json'),JSON.stringify(errors,null,1))
  if(errors.length)console.error(errors.slice(0,3))
  assert.equal(errors.length,0)
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
