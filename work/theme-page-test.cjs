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
const activePixels=args.includes('--active-pixels')
if(activePixels)assert.ok(pixels,'Use --active-pixels with --pixels')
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
 // The guide changes its container width after mount. Let ResizeObserver
 // align editor lines and restore the reading position before measuring.
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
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
   node.matches('button:disabled')?[c.opacity,c.cursor]:null,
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
// The dedicated writing conversation keeps the follow-up draft during note
// edits and revision changes. Intercept both copy paths inside this document.
async function checkWriting(page){
 const press=op=>page.locator('[data-choice="'+op+'"]').click()
 const draft=page.locator('textarea[data-adjust=prompt]'),letter=page.locator('.invite-letter')
 const short=await letter.innerText()
 await draft.fill('请再改得亲切一些')
 await press('edit')
 await page.locator('[data-adjust=note1]').fill('旧车站候车厅')
 await press('cancel')
 assert.equal(await letter.innerText(),short)
 await press('version:0')
 assert.ok((await letter.innerText()).length>short.length)
 await press('version:2')
 assert.equal(await draft.inputValue(),'请再改得亲切一些')
 const content=()=>letter.evaluate(el=>[...el.querySelectorAll('h2,p')].map(n=>n.innerText.trim()).join('\n\n'))
 const chosen=await content()
 assert.ok(chosen.includes('梧桐里社区小院')&&!chosen.includes('旧车站候车厅'))
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedLetter=text}}})
  document.execCommand=()=>false
 })
 await press('copy')
 assert.equal(await page.evaluate(()=>window.copiedLetter),chosen)
 await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('Copy unavailable')}})
 await press('version:1')
 const compact=await content()
 assert.notEqual(compact,chosen)
 await press('copy')
 assert.equal(await page.locator('.invite-manual textarea').inputValue(),compact)
 assert.equal(await draft.inputValue(),'请再改得亲切一些')
}
async function checkMarkdown(page){
 const press=op=>page.locator('[data-choice="'+op+'"]').click()
 const source=page.locator('textarea[data-adjust=source]'),preview=page.locator('.vsc-reader')
 if(!await source.isVisible())await press('preview')
 await press('file:0')
 const document='# 取景笔记\n\n## 海面\n\n记下**潮汐**的时间。\n\n- 雨声\n- 远景'
 await source.fill(document)
 await press('preview')
 assert.equal(await preview.locator('h1').innerText(),'取景笔记')
 assert.equal(await preview.locator('h2').innerText(),'海面')
 assert.equal(await preview.locator('strong').innerText(),'潮汐')
 assert.deepEqual(await preview.locator('ul li').allInnerTexts(),['雨声','远景'])
 await press('preview')
 await press('file:2')
 assert.notEqual(await source.inputValue(),document)
 await press('file:0')
 assert.equal(await source.inputValue(),document)
 await press('new')
 const pages=['# 暖冬旅记','![薄雾](alpine.webp)','![动身以前](terra.webp)']
 for(let i=1;i<=15;i++)pages.push('- 核对第 '+i+' 张底片的曝光')
 await page.keyboard.insertText(pages.join('\n\n')+'\n- **末班车 19:30**')
 const current=async text=>{
  const row=preview.locator('.is-current')
  assert.equal(await row.innerText(),text)
  const [area,line]=await Promise.all([preview.boundingBox(),row.boundingBox()])
  assert.ok(line.y>=area.y-1&&line.y+line.height<=area.y+area.height+1,'edited paragraph outside preview: '+text)
 }
 await press('preview')
 await current('末班车 19:30')
 await press('preview')
 await source.press('Control+Home')
 await source.press('End')
 await page.keyboard.insertText(' · 初稿')
 await press('preview')
 await current('暖冬旅记 · 初稿')
 await preview.press('End')
 await page.waitForFunction(()=>{
  const e=document.querySelector('.vsc-reader')
  return e.scrollTop+e.clientHeight>=e.scrollHeight-1
 })
 const position=await preview.evaluate(e=>e.scrollTop)
 assert.ok(position>0)
 await press('preview')
 await press('preview')
 assert.ok(Math.abs(await preview.evaluate(e=>e.scrollTop)-position)<=1,'unedited preview lost the reading position')
}
async function checkScreening(page){
 const press=op=>page.locator('[data-choice="'+op+'"]').click()
 const seek=page.locator('[data-adjust=position]'),message=page.locator('[data-adjust=message]')
 const start=Number(await seek.inputValue())
 await press('play')
 await page.waitForFunction(at=>Number(document.querySelector('[data-adjust=position]').value)>at+.05,start)
 await press('play')
 await seek.fill('9')
 assert.match(await page.locator('.tw-time').first().innerText(),/00:09/)
 await message.fill('车轮带起的水花很好看')
 await message.press('Enter')
 const line=page.locator('.tw-log .tw-mine').filter({hasText:'车轮带起的水花很好看'})
 await line.waitFor()
 assert.equal(await message.inputValue(),'')
 await seek.fill('27')
 await line.locator('[data-choice^="replay:"]').click()
 assert.equal(Number(await seek.inputValue()),9)
}
// A centered preview can pass a compact comparison while leaving the title
// or editing controls in the middle of a real phone or desktop window.
async function checkWorkspace(page,id){
 const previous=page.viewportSize()
 const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 try{
  for(const [width,height] of [[1440,960],[390,844],[320,640],[768,1024]]){
   await page.setViewportSize({width,height})
   await page.reload()
   await settle()
   const box=await page.locator('[data-case]').boundingBox()
   const key=id+' '+width+'x'+height
   assert.ok(box.y<=1&&box.height>=height-1,key+' usable height')
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,key+' page width')
   if(id==='claude'){
    const top=async()=>(await page.locator('.invite-head').boundingBox()).y
    const y=await top()
    assert.ok(y>=0&&y<60,key+' title pinned near the top')
    const press=op=>page.locator('[data-choice="'+op+'"]').click()
    for(const op of ['send','suggest:1','send','version:0']){
     await press(op)
     await settle()
     assert.ok(Math.abs(await top()+await page.evaluate(()=>scrollY)-y)<=1,key+' moving title on '+op)
    }
   }else{
    const bar=await page.locator(id==='vscode'?'.vsc-status':'.tw-compose').boundingBox()
    assert.ok(Math.abs(bar.y+bar.height-height)<2,key+' bottom controls')
    if(id==='twitch'&&width===1440){
     assert.equal(await page.locator('.tw-program button:visible').count(),4,key+' available chapters')
     await page.locator('[data-choice=program]').click()
     await page.setViewportSize({width:390,height:844})
     await settle()
     await page.setViewportSize({width,height})
     await settle()
     assert.equal(await page.locator('.tw-program').isVisible(),false,key+' manual collapse')
    }
    if(id==='vscode'){
     const editor=page.locator('[data-adjust=source]')
     await editor.fill('# 车站\n\n'+Array.from({length:36},(_,i)=>'路线 '+(i+1)).join('\n'))
     await editor.press('Control+End')
     const short=width===390?360:width===320?285:620
     await page.setViewportSize({width,height:short})
     await settle()
     assert.ok(await editor.evaluate(el=>document.activeElement===el),key+' lost editor focus')
     const area=await editor.boundingBox()
     const current=page.locator('.vsc-line.is-current'),line=await current.boundingBox()
     assert.match(await current.innerText(),/路线 36/)
     assert.ok(line.y>=area.y-1&&line.y+line.height<=area.y+area.height+1,key+' caret row outside editor')
     if(width===1440){
      await page.setViewportSize({width,height})
      await settle()
      for(const count of [36,71]){
       const rows=Array.from({length:count},(_,i)=>'路标 '+(i+1)+'，过河后向西走。')
       rows[0]='# 归途'
       if(count===71){
        rows[7]='![第一束光](alpine.webp)'
        rows[20]='## 林间小径'
        rows[37]='![沙漠里的拱形建筑](terra.webp)'
        rows[57]='## 归途安排'
       }
       await editor.fill(rows.join('\n'))
       await settle()
       await editor.press('Control+Home')
       await settle()
       await editor.press('Control+End')
       await page.keyboard.insertText(' **末班车 21:30**')
       await settle()
       const preview=page.locator('.vsc-reader')
       const paragraph=preview.locator('.is-current')
       assert.match(await paragraph.innerText(),/末班车 21:30/)
       const [box,tail]=await Promise.all([preview.boundingBox(),paragraph.boundingBox()])
       assert.ok(tail.y>=box.y-1&&tail.y+tail.height<=box.y+box.height+1,count+' lines, last line clipped in split preview')
      }
     }
    }
   }
  }
 }finally{await page.setViewportSize(previous)}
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
  if(id==='arc'){
   const press=key=>page.locator('[data-choice="'+key+'"]').click()
   await press('tab:2')
   assert.equal(await page.locator('.arc-panes article').count(),2)
   const gear=page.locator('.arc-gear')
   assert.equal(await gear.locator('button').count(),3)
   assert.match(await gear.locator('output').innerText(),/2\s*\/\s*3/)
   assert.ok(await gear.evaluate(el=>{
    const pane=el.closest('article').getBoundingClientRect()
    return [...el.children].every(node=>{
     const r=node.getBoundingClientRect()
     return r.bottom<=pane.bottom+1&&r.right<=pane.right+1
    })
   }),'split packing list exceeds its pane')
   await press('pack:0')
   await press('split')
   assert.match(await page.locator('.arc-panes h2').innerText(),/窗边民宿/)
   await press('tab:1')
   assert.equal(await gear.locator('button[aria-pressed=true]').count(),3)
  }
  if(id==='contrast'){
   // Start from the bottom at the widest leading and largest text.
   const reading=page.locator('.focus-paragraph')
   const bookmark=await reading.innerText()
   for(const key of ['forward','next','resume']){
    if(key==='forward')await page.locator('[data-choice=shelf]').click()
    await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight))
    await page.locator('[data-choice="'+key+'"]').click()
    assert.ok(await reading.evaluate(el=>{
     const line=el.querySelector('p')
     const top=el.closest('section').getBoundingClientRect().top
     return top>=0&&top<=32&&el.querySelector('b').getBoundingClientRect().top>=0&&
      line.getBoundingClientRect().top+parseFloat(getComputedStyle(line).lineHeight)<=innerHeight
    }),'reading position after '+key)
   }
   assert.equal(await reading.innerText(),bookmark)
  }
  if(id==='vscode')await checkMarkdown(page)
  if(id==='twitch')await checkScreening(page)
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
  assert.equal(download.suggestedFilename(),id==='spectrum'?'Swell-RGB.svg':'StyleLab-'+id+'-poster.svg')
  const body=fs.readFileSync(await download.path(),'utf8')
  assert.doesNotMatch(body,/file:\/\//i)
  assert.equal(await page.evaluate(text=>new DOMParser().parseFromString(text,'image/svg+xml').documentElement.localName,body),'svg')
  if(id==='spectrum'){
   const [print,preview]=await page.evaluate(text=>{
    const file=new DOMParser().parseFromString(text,'image/svg+xml')
    const colors=nodes=>Array.from(nodes,svg=>Array.from(svg.querySelectorAll('[data-ink]'),e=>[e.getAttribute('data-ink'),e.getAttribute('fill')]))
    return [colors(file.querySelectorAll('svg>svg')),colors(document.querySelectorAll('.ai-boards svg'))]
   },body)
   assert.equal(print.length,3)
   assert.ok(print.every(board=>board.length>0))
   assert.deepEqual(print,preview)
  }
  if(id==='figma'){
   assert.doesNotMatch(body,/fg-selection|data-transform|data-corner/)
   assert.equal(body,await page.locator('svg[data-print]').evaluate(node=>new XMLSerializer().serializeToString(node)))
  }
 }else if(scene==='tasks'){
  await page.locator('[data-task=add]').click()
  const input=page.locator('.task-form input')
  await input.fill('独立页面验收')
  await input.press('Enter')
  const row=page.locator('.task-entry').filter({hasText:'独立页面验收'})
  if(await row.locator('.board-more').count())await row.locator('[data-task=inspect]').click()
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
  const seek=page.locator('[data-field=position]')
  await seek.press('ArrowRight')
  assert.equal(await seek.inputValue(),'10')
  assert.equal(await seek.getAttribute('aria-valuetext'),'00:10')
  await seek.press('ArrowLeft')
  assert.equal(await page.locator('.pd-time').first().textContent(),'00:09')
  if(scene==='cinema'){
   await seek.press('PageUp')
   assert.equal(await seek.inputValue(),'12')
   assert.equal(await page.locator('.pd-viewfinder').getAttribute('data-frame'),'4')
   await seek.press('PageDown')
   assert.equal(await seek.inputValue(),'9')
  }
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
 // Capture the whole local page at its original viewport. Expanding the window
 // first would change vh-based spacing after the geometry check above.
 const capture=async (p,fullPage)=>{
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  return sharp(await p.screenshot({clip:region,fullPage,caret:'hide'})).removeAlpha().raw().toBuffer()
 }
 // Use matching fixed layers on both sides so gradient dithering is identical.
 // Only the backing document grows to expose the entire fixed page to capture.
 const offset=await page.evaluate(()=>window.scrollY)
 const layer=await page.addStyleTag({content:stageCSS('main',width)+'html,body{min-height:'+region.height+'px}'})
 // Navigation can scroll the host document to a selection near its end.
 // Align the fixed frame with the clip, then restore the reader's position.
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
 const [guide,local]=await Promise.all([capture(source,false),capture(page,true)]).finally(()=>layer.evaluate((node,top)=>{
  node.remove()
  scrollTo({top,behavior:'instant'})
 },offset))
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
     const ferry=id==='liquid'&&width===869
     const state={id,width,scene:all[id],steps:instanceSteps[id]}
     const compare=async (sample,room)=>{
      for(const active of [false,true]){
       const [guide,local]=await Promise.all([
        source.evaluate(inspect,{...state,active,source:true,sample}),
        page.evaluate(inspect,{...state,active})
       ])
       assert.ok(guide.length>10,id)
       if(ferry)assert.equal(guide[0][5],room,'ferry frame')
       assert.equal(local.length,guide.length,id+' visible elements')
       for(const [i,node] of guide.entries())assert.deepEqual(local[i],node,id+' '+(active?'active':'initial')+' '+node.slice(0,2))
       checked+=guide.length
       if(pixels&&(!active||activePixels))delta+=await comparePixels(source,page,id,width)
      }
     }
     if(ferry||id==='hand'){
      // The guide has an outer toolbar. These products size their content to the
      // space below it. Verify the uncapped reference, then give the guide and
      // standalone page the same room for both the full and short compositions.
      const initial=await source.evaluate(inspect,{...state,source:true,sample:reference,active:false})
      const full=initial[0][5]
      assert.ok(full>510,id+' full frame')
      if(ferry)assert.ok(Number.isInteger(full),'full ferry frame')
      try{
       for(const height of [Math.floor(full),360]){
        await page.setViewportSize({width,height})
        await page.goto(start)
        const frame=await source.addStyleTag({content:'#detail.study .study-stage{--study-room:'+height+'px!important}'})
        try{await compare(ferry&&height===full?reference:null,height)}
        finally{await frame.evaluate(el=>el.remove())}
       }
      }finally{await page.setViewportSize({width,height:360})}
     }else await compare(reference)
     if(id==='claude')await checkWriting(page)
     else if(all[id]==='chat')await page.evaluate(checkAttachments)
     if(width===353)await checkPortableActions(page,id,all[id])
     if(width===869&&['claude','twitch','vscode'].includes(id))await checkWorkspace(page,id)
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
