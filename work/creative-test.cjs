// Exercise the new studies in the existing gallery and in their native download paths.
const assert=require('node:assert/strict')
const {launch,prep,url,fs}=require('./common.cjs')
const expected=require('./expected.cjs')
const artworks='word-cascade route-flight caption-track tile-wave ink-trail shape-shift split-flap layout-flip sheet-stack spring-chain liquid-meter line-race ring-proof vector-fold signal-path icon-scene palette-wipe iso-blocks'.split(' ')
const editors='notice-stack reaction-dock snap-board path-editor curve-lab orbit-view layers-3d frame-cut vector-player sprite-loop palette-lab follow scrub-story function-trace drag-fling compare-tween connector spring-lab'.split(' ')
const sources={
 'AffectUI':'word-cascade',Remotion:'frame-cut',Motion:'layout-flip',Lottie:'vector-player',
 'Anime.js':'tile-wave','Motion Canvas':'signal-path',Manim:'ring-proof','Two.js':'path-editor',
 Konva:'snap-board',TweenJS:'compare-tween',LUME:'orbit-view',gifenc:'sprite-loop',
 Shifty:'palette-lab',Ola:'follow'
}
const repositories=[
 ['flohoeller/affectui','word-cascade',5],
 ['remotion-dev/skills','frame-cut',5],
 ['motiondivision/motion','drag-fling',5],
 ['airbnb/lottie-web','vector-player',2],
 ['juliangarnier/anime','tile-wave',4],
 ['motion-canvas/motion-canvas','signal-path',3],
 ['ManimCommunity/manim','function-trace',3],
 ['jonobr1/two.js','path-editor',3],
 ['konvajs/konva','snap-board',3],
 ['CreateJS/TweenJS','compare-tween',3],
 ['lume/lume','orbit-view',4],
 ['mattdesl/gifenc','sprite-loop',1],
 ['jeremyckahn/shifty','palette-lab',4],
 ['franciscop/ola','follow',2]
]
async function download(p,selector,name){
 const [file]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.click(selector)])
 assert.equal(file.suggestedFilename(),name)
 assert.equal(await file.failure(),null)
 const data=fs.readFileSync(await file.path())
 await file.delete()
 return data
}
async function verifySnapshots(p){
 for(const id of artworks){
  const time=await p.evaluate(id=>{
   openDetail(id,null,false)
   const el=s=>document.querySelector('#detail '+s)
   el('[data-timing]').click()
   const input=el('.timing-scrub input')
   input.value=Math.round(input.max*.54)
   input.dispatchEvent(new Event('input',{bubbles:true}))
   return input.value
  },id)
  assert.deepEqual(await p.locator('#detail [data-output]').evaluateAll(els=>els.map(el=>el.dataset.output)),['svg'],id)
  for(let i=0;i<2;i++){
   if(i)await p.click('#detail [data-timing-mode]')
   assert.equal(await p.locator('#detail .timing-scrub input').inputValue(),time,id)
   const xml=(await download(p,'#detail [data-output=svg]','stylelab-'+id+'.svg')).toString()
   assert.doesNotMatch(xml,/NaN|undefined|Infinity/,id)
   const result=await p.evaluate(async xml=>{
    const svg=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement
    const url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'})),img=new Image()
    try{
     img.src=url;await img.decode()
     return [svg.localName,svg.getAttribute('viewBox'),img.naturalWidth,img.naturalHeight,
      svg.querySelectorAll('button,script,foreignObject,parsererror,[href]:not([href^="#"])').length,
      xml===new XMLSerializer().serializeToString(document.querySelector('#detail .timing-stage .kx-visual svg'))]
    }finally{URL.revokeObjectURL(url)}
   },xml)
   assert.deepEqual(result,['svg','0 0 640 400',640,400,0,true],id+' version '+i)
  }
 }
}
async function verifyDownloads(p){
 const open=id=>p.evaluate(id=>openDetail(id,null,false),id)
 const q='#detail .sample.live '
 await verifySnapshots(p)
 await open('palette-wipe')
 await p.click(q+'[data-act=variation]')
 await p.click('#detail [data-timing]')
 await p.click('#detail [data-cue="895"]')
 const mode=p.locator('#detail [data-timing-mode]')
 assert.equal(await mode.innerText(),'纵向')
 const vertical=await download(p,'#detail [data-output=svg]','stylelab-palette-wipe.svg')
 assert.ok(await p.evaluate(s=>{
  const root=new DOMParser().parseFromString(s,'image/svg+xml').documentElement
  const rects=Array.from(root.querySelectorAll('rect')).slice(-7)
  return rects.length===7&&rects.every(r=>r.getAttribute('height')==='400'&&r.getAttribute('y')==='0')
 },vertical.toString()))
 await mode.click()
 assert.equal(await mode.innerText(),'横向')
 assert.equal(await p.locator('#detail .timing-scrub input').inputValue(),'895')
 const still=await download(p,'#detail [data-output=svg]','stylelab-palette-wipe.svg')
 const svg=await p.evaluate(s=>{
  const root=new DOMParser().parseFromString(s,'image/svg+xml').documentElement
  const rects=Array.from(root.querySelectorAll('rect')).slice(-7)
  return [root.localName,root.getAttribute('viewBox'),root.querySelectorAll('button,script,foreignObject').length,
   rects.length===7&&rects.every(r=>r.getAttribute('width')==='640'&&r.getAttribute('x')==='0')]
 },still.toString())
 assert.deepEqual(svg,['svg','0 0 640 400',0,true])
 await mode.click()
 await p.click('#detail [data-reset-scene]')
 assert.equal(await p.locator('#detail [data-output=svg]').count(),1)
 assert.equal(await p.locator(q+'.kx-mode span').innerText(),'横向')
 await open('sprite-loop')
 assert.match(await p.locator('#detail .index').innerText(),new RegExp('^[1-9]\\d* / '+expected.categories.ux+'$'),'cross-group link updates position and count')
 await p.click(q+'[data-act=ink-3]')
 await p.locator(q+'[data-act=paint]').press('Space')
 assert.equal(await p.locator('#detail [data-act=gif],#detail [data-output]').count(),0)
 assert.equal(await p.locator(q+'.tx-pixel-art rect[x="0"][y="0"]').getAttribute('fill'),'#84eab4')
 await p.click(q+'[data-act=tempo]')
 assert.equal(await p.locator(q+'[data-act=tempo]').innerText(),'速度 0.5×')
 await p.click(q+'[data-act=preview]')
 assert.equal(await p.locator(q+'.tx-film [aria-pressed=true]').getAttribute('data-act'),'frame-1')
 await p.click('#detail [data-reset-scene]')
 assert.equal(await p.locator(q+'[data-act=tempo]').innerText(),'速度 1×')
 await open('vector-player')
 const json=await download(p,q+'[data-act=sample]','stylelab-shapes.json')
 const source=JSON.parse(json.toString())
 assert.equal(source.fr,30)
 const file=p.locator(q+'[type=file]'),frame=p.locator(q+'[type=range]'),status=p.locator(q+'[role=status]')
 const load=async doc=>file.setInputFiles({name:'shapes.json',mimeType:'application/json',buffer:Buffer.isBuffer(doc)?doc:Buffer.from(JSON.stringify(doc))})
 const simple={w:100,h:100,fr:25,ip:3,op:33,markers:[{tm:8,dr:7,cm:'<svg>'}],layers:[{ty:4,shapes:[
  {ty:'el',s:{k:[24,24]},p:{a:1,k:[{t:3,s:[10,50]},{t:23,s:[90,50],h:1},{t:32,s:[55,50]}]}},
  {ty:'fl',c:{k:[.3,.4,.5]}}
 ]}]}
 await load(simple)
 await p.locator(q+'input[max="32"]').waitFor()
 const cx=()=>p.locator(q+'ellipse').getAttribute('cx')
 assert.equal(await cx(),'10')
 await p.click(q+'[data-act=segment]')
 assert.deepEqual([await frame.getAttribute('min'),await frame.getAttribute('max'),await cx()],['8','14','30'])
 assert.equal(await p.locator(q+'[data-act=segment] svg').count(),0)
 const vector=await download(p,q+'[data-act=save-svg]','stylelab-frame-8.svg')
 const stillShape=await p.evaluate(content=>{
  const root=new DOMParser().parseFromString(content,'image/svg+xml').documentElement
  return [root.localName,root.getAttribute('viewBox'),root.querySelector('ellipse')?.getAttribute('cx'),
   root.querySelectorAll('pattern,text,script,foreignObject,svg,button,image').length]
 },vector.toString())
 assert.deepEqual(stillShape,['svg','0 0 100 100','30',0])
 await p.click(q+'[data-act=segment]')
 await frame.press('End');await frame.press('ArrowLeft')
 assert.equal(await cx(),'90','hold frame')
 for(const [doc,hint] of [
  [Buffer.from('not a JSON document'),/JSON 格式/],
  [{...simple,layers:[{ty:2,refId:'file'}]},/第 1 层/],
  [{...simple,layers:[{ty:4,shapes:[],ks:{r:{k:0,x:'window.importedExpression=true'}}}]},/表达式/],
  [{...simple,op:9000},/3600/],
  [{...simple,w:9000},/8192/],
  [{...simple,fr:0},/帧率/],
  [{...simple,markers:[{tm:1,dr:-1}]},/时长/],
  [{...simple,layers:[{ty:4,shapes:[{ty:'gr',it:'invalid'}]}]},/形状/],
  [{...simple,layers:[{ty:4,shapes:[{ty:'el',p:{k:[{t:1,s:[0,0]},{t:1,s:[5,5]}]}}]}]},/递增/],
  [Buffer.alloc(1024*1024+1),/1 MB/]
 ]){
  await load(doc)
  await status.waitFor()
  assert.match(await status.textContent(),hint)
  assert.equal(await p.evaluate(()=>window.importedExpression),undefined)
  assert.equal(await cx(),'90','prior artwork preserved on rejected file')
  await load(simple);await status.waitFor({state:'hidden'})
  await frame.press('End');await frame.press('ArrowLeft')
 }
 await load(json)
 await p.locator(q+'input[max="59"]').waitFor()
 assert.equal(await frame.inputValue(),'0')
 await p.evaluate(()=>closeDetail(false))
 console.log('Checked 36 standalone SVG frames, pixel preview controls and shape JSON, including invalid data and hold frames')
}
async function inputPaths(p){
 await p.evaluate(()=>openDetail('path-editor',null,false))
 await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('unavailable')}}}))
 const detail=p.locator('#detail'),handle=detail.locator('[data-act=arm-1]')
 await handle.press('ArrowRight')
 await detail.locator('[data-act=copy]').click()
 const input=detail.locator('.tx-manual input')
 assert.equal(await input.inputValue(),'M63,227 C181,37 414,260 574,84')
 assert.equal(await input.evaluate(el=>el.selectionEnd-el.selectionStart===el.value.length),true)
 await input.press('Escape')
 assert.equal(await input.count(),0)
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.act),'copy')
 await p.evaluate(()=>openDetail('snap-board',null,false))
 const target=detail.locator('.tx-plane')
 const box=await target.boundingBox()
 const begin=async()=>{
  await p.mouse.move(box.x+box.width*.76,box.y+box.height*.28)
  await p.mouse.down()
 }
 const initial=await target.getAttribute('aria-label')
 await begin()
 await p.mouse.move(box.x+box.width*.48,box.y+box.height*.42,{steps:5})
 const changed=await target.getAttribute('aria-label')
 assert.notEqual(changed,initial)
 await target.dispatchEvent('pointercancel',{isPrimary:true,pointerId:1,bubbles:true})
 await p.mouse.up()
 assert.equal(await target.getAttribute('aria-label'),initial)
 await begin()
 await p.mouse.move(box.x-20,box.y+15,{steps:4})
 await p.mouse.up()
 assert.equal(await detail.locator('.sc').getAttribute('data-step'),'1')
 await detail.locator('[data-act=undo]').click()
 assert.equal(await target.getAttribute('aria-label'),initial)
 await p.evaluate(()=>closeDetail(false))
}
async function test(){
 const browser=await launch(),errors=[]
 try{
  const p=await prep(browser,1440,940,{reducedMotion:'reduce'},url+'#moments')
  const watch=page=>{
   page.setDefaultTimeout(6500)
   page.on('pageerror',e=>errors.push(e.message))
   page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
  }
  watch(p)
  assert.deepEqual(await p.locator('#nav a').evaluateAll(links=>links.map(l=>l.hash)),['#explore','#lab','#saved','#compare'])
  assert.deepEqual(await p.locator('[data-view]').evaluateAll(btns=>btns.map(b=>b.dataset.view)),['grid','list'])
  assert.equal(await p.locator('#gallery [data-card]').count(),expected.total)
  assert.equal(await p.locator('a[href="#moments"],[data-wall-kind],#moments,.moment').count(),0)
  assert.equal(await p.getByText('动效墙').count(),0)
  assert.deepEqual(await p.evaluate(sources=>Object.entries(sources).filter(([name,id])=>!matches(byId.get(id),name)),sources),[])
  const examples=await p.evaluate(rows=>rows.map(([repo])=>{
   const query=s=>samples.filter(item=>matches(item,s)).map(item=>item.id)
   return [query(repo),query('https://github.com/'+repo.toUpperCase()+'/blob/main/README.md?plain=1#usage'),query(repo+'.git')]
  }),repositories)
  for(const [i,[repo,id,total]] of repositories.entries()){
   const [base,full,git]=examples[i]
   assert.equal(base.length,total,repo)
   assert.ok(base.includes(id),repo)
   assert.deepEqual(full,base,repo+' permalink')
   assert.deepEqual(git,base,repo+' clone path')
  }
  assert.deepEqual([...new Set(examples.flatMap(row=>row[0]))].sort(),[...artworks,...editors,'kanban','odometer'].sort())
  await p.fill('#query','https://github.com/konvajs/konva/ 曲线')
  assert.deepEqual(await p.locator('#gallery [data-card]').evaluateAll(els=>els.map(e=>e.dataset.card).sort()),['connector','path-editor'])
  await p.fill('#query','Konva')
  assert.deepEqual(await p.locator('#gallery [data-card]').evaluateAll(els=>els.map(e=>e.dataset.card).sort()),['connector','path-editor','snap-board'])
  await p.fill('#query','GIF 导出')
  assert.equal(await p.locator('#gallery [data-card]').count(),0)
  await p.fill('#query','双版本 SVG')
  assert.deepEqual(await p.locator('#gallery [data-card]').evaluateAll(els=>els.map(e=>e.dataset.card).sort()),[...artworks].sort())
  for(const view of ['grid','list']){
   await p.click('[data-view='+view+']')
   assert.equal(await p.locator('#gallery .kx-play').count(),artworks.length)
   assert.equal(await p.locator('#gallery .kx-play > :not(.kx-visual),#gallery .kx-pace').count(),0)
  }
  assert.equal(await p.locator('#gallery [data-open-timing]:visible').count(),18)
  await p.click('#gallery .d-word-cascade [data-act=variation]')
  await p.click('[data-open-timing=word-cascade]')
  await p.locator('#detail .timing-stage').waitFor()
  assert.equal(await p.locator('#detail .timing-stage .kx-visual').getAttribute('data-position'),'400')
  assert.equal(await p.locator('#detail [data-timing-mode]').innerText(),'从中间')
  await p.click('#detail [data-skill-cue]')
  const current=p.locator('#skill-reader [data-skill-frame][aria-pressed=true]')
  assert.equal(await p.locator('#skill-reader [data-skill-mode][aria-pressed=true]').innerText(),'从中间')
  assert.match(await current.innerText(),/首行中间两字/)
  await p.click('#skill-reader [data-skill-mode="0"]')
  assert.match(await current.innerText(),/首行第一字/)
  assert.equal(await p.locator('#skill-reader .kx-visual').getAttribute('data-position'),'400')
  await p.keyboard.press('Escape')
  await p.waitForURL(/#demo\/word-cascade$/)
  assert.equal(await p.locator('#detail [data-timing-mode]').innerText(),'从中间')
  await p.click('#detail [data-do=close]')
  await p.click('[data-view=grid]')
  await p.fill('#query','')
  await p.click('[data-cat=ux]')
  const grid=p.locator('#gallery')
  await grid.locator('.d-notice-stack [data-act=read]').click()
  await p.click('[data-view=list]')
  assert.equal(await grid.locator('.d-notice-stack .tx-notices .between span').textContent(),'2 条未读')
  await p.click('[data-view=grid]')
  assert.equal(await grid.locator('.d-notice-stack .tx-notices .between span').textContent(),'2 条未读')
  await p.evaluate(()=>openPicker(null))
  await p.fill('#picker input[type=search]','orbit-view')
  assert.ok(await p.locator('#picker .d-orbit-view .tx-drawing path').count()>50,'picker must include the 3D drawing')
  await p.click('[data-do=close-picker]')
  await inputPaths(p)
  await verifyDownloads(p)
  for(const [w,h] of [[320,640],[390,844],[740,400],[1280,880]]){
   await p.setViewportSize({width:w,height:h})
   const problems=await p.evaluate(ids=>{
    const bad=[]
    for(const id of ids){
     openDetail(id,null,false)
     const canvas=detail.querySelector('.sample.live'),frame=canvas.getBoundingClientRect()
     const scope=detail.querySelector('.detail-panel')
     if(scope.scrollWidth>scope.clientWidth+1||detail.scrollWidth>detail.clientWidth+1)bad.push(id+' panel')
     if(detail.querySelector('.kx-pace,[data-output=gif],[data-act=gif]'))bad.push(id+' unexpected playback or file controls')
     if(detail.querySelector('.kx-piece')&&detail.querySelectorAll('[data-output=svg]').length!==1)bad.push(id+' SVG control')
     for(const el of canvas.querySelectorAll('button,input:not([hidden])')){
      const box=el.getBoundingClientRect()
      if(box.width&&box.height&&(box.top<frame.top-1||box.left<frame.left-1||box.bottom>frame.bottom+1||box.right>frame.right+1))bad.push([id,el.dataset.act||el.getAttribute('aria-label')])
     }
     if(/NaN|Infinity|undefined/.test(canvas.innerHTML))bad.push(id+' invalid')
    }
    closeDetail(false)
    return bad
   },[...artworks,...editors])
   assert.deepEqual(problems,[],'detail '+w)
  }
  await p.close()
  const touch=await prep(browser,390,844,{isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  watch(touch)
  await touch.tap('[data-cat=ux]')
  const step=id=>touch.locator('#gallery .d-'+id).getAttribute('data-step')
  await touch.tap('.d-reaction-dock [data-act=react-2]')
  assert.equal(await step('reaction-dock'),'3')
  await touch.tap('.d-scrub-story [data-act=next]')
  assert.equal(await step('scrub-story'),'100')
  await touch.tap('.d-drag-fling [data-act=prev]')
  assert.equal(await step('drag-fling'),'0')
  await touch.tap('.d-sprite-loop [data-act=frame-2]')
  const pixel=touch.locator('.tx-pixel-grid')
  await pixel.scrollIntoViewIfNeeded()
  const rect=await pixel.boundingBox()
  await touch.touchscreen.tap(rect.x+rect.width/24,rect.y+rect.height/24)
  assert.equal(await pixel.locator('rect[x="0"][y="0"]').getAttribute('fill'),'#bc9cff')
  await touch.close()
  assert.deepEqual(errors,[])
  console.log('Grid and list only, 14 source searches, 36 new details, clipboard, drag cancellation, 4 viewport sizes and touch passed')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
