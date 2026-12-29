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
  await p.evaluate(id=>openDetail(id,null,false),id)
  assert.equal(await p.locator('#detail [data-output],#detail [data-timing],#detail .timing-panel').count(),0,id)
  const labels=await p.evaluate(id=>demos.get(id).modes,id)
  assert.equal(await p.locator('#detail .kx-mode,#detail [data-act=variation]').count(),0,id)
  const surface=p.locator('#detail .kx-play')
  for(let i=0;i<2;i++){
   await surface.click()
   assert.equal(await surface.evaluate(el=>activity.get(el.closest('.sample')).s.variant),i,id)
   assert.ok((await surface.getAttribute('aria-label')).includes(labels[1-i]),id)
   const xml=await p.locator('#detail .kx-visual svg').evaluate(el=>new XMLSerializer().serializeToString(el))
   assert.doesNotMatch(xml,/NaN|undefined|Infinity/,id)
   const result=await p.evaluate(async xml=>{
    const svg=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement
    const url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'})),img=new Image()
    try{
     img.src=url;await img.decode()
     return [svg.localName,svg.getAttribute('viewBox'),img.naturalWidth,img.naturalHeight,
      svg.querySelectorAll('button,script,foreignObject,parsererror,[href]:not([href^="#"])').length,
      xml===new XMLSerializer().serializeToString(document.querySelector('#detail .sample.live .kx-visual svg'))]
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
 const palette=p.locator(q+'.kx-play')
 await palette.click()
 await palette.click()
 assert.equal(await palette.evaluate(el=>activity.get(el.closest('.sample')).s.variant),1)
 await p.click('#detail [data-reset-scene]')
 assert.equal(await p.locator('#detail [data-output]').count(),0)
 assert.match(await palette.getAttribute('aria-label'),/播放「横向」/)
 assert.equal(await palette.evaluate(el=>activity.get(el.closest('.sample')).s.variant),0)
 await open('sprite-loop')
 assert.match(await p.locator('#detail .index').innerText(),new RegExp('^[1-9]\\d* / '+expected.filters.ux+'$'),'cross-group link updates position and count')
 await p.click(q+'[data-act=ink-3]')
 await p.locator(q+'[data-act=paint]').press('Space')
 assert.equal(await p.locator('#detail [data-act=gif],#detail [data-output]').count(),0)
 assert.equal(await p.locator(q+'.tx-pixel-art rect[x="0"][y="0"]').getAttribute('fill'),'#84eab4')
 assert.equal(await p.locator(q+'[data-act=tempo]').count(),0)
 assert.equal(await p.locator(q+'[data-act=preview]').innerText(),'预览')
 await p.click(q+'[data-act=preview]')
 assert.equal(await p.locator(q+'.tx-film [aria-pressed=true]').getAttribute('data-act'),'frame-1')
 await p.click('#detail [data-reset-scene]')
 assert.equal(await p.locator(q+'.tx-film [aria-pressed=true]').getAttribute('data-act'),'frame-0')
 assert.equal(await p.locator(q+'[data-act=tempo]').count(),0)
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
 console.log('Checked 36 live SVG drawings, pixel preview controls and shape JSON, including invalid data and hold frames')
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
async function checkDrawingCovers(p){
 const shape=p.locator('#gallery .d-shape-shift .kx-play'),ink=p.locator('#gallery .d-ink-trail .kx-play')
 const position=el=>el.locator('.kx-visual').getAttribute('data-position')
 const drag=async(el,x,y,startX=.5,startY=.5)=>{
  await el.evaluate(e=>e.scrollIntoView({block:'center'}))
  const box=await el.boundingBox()
  const move=(u,v)=>p.mouse.move(box.x+box.width*u,box.y+box.height*v)
  await move(startX,startY);await p.mouse.down();await move(x,y);await p.mouse.up()
 }
 await drag(shape,.68,.5)
 const frame=Number(await position(shape))
 assert.ok(frame>950&&frame<1100,'dragged contour stays at the chosen frame')
 await shape.press('ArrowLeft')
 assert.equal(Number(await position(shape)),frame-80)
 await shape.press('Home')
 assert.equal(await position(shape),'0')
 assert.equal(await shape.locator('svg text').count(),0)
 assert.equal(await shape.locator('path').count(),3)
 await shape.press('Enter')
 const star=await shape.locator('path').first().getAttribute('d')
 assert.equal(await position(shape),'1600')
 await shape.press('Space')
 assert.notEqual(await shape.locator('path').first().getAttribute('d'),star)
 assert.match(await shape.getAttribute('aria-label'),/星芒/)
 await drag(ink,79/640,258/400)
 assert.ok(Number(await position(ink))<12,'pen at the start of the stroke')
 await drag(ink,559/640,184/400,79/640,258/400)
 assert.ok(Math.abs(Number(await position(ink))-1958)<12,'pen reaches the end before the tail')
 await ink.click()
 assert.match(await ink.getAttribute('aria-label'),/追光/)
 await ink.click()
 assert.equal(await ink.locator('path[pathLength]').getAttribute('stroke-dashoffset'),'-1')
 assert.equal(await p.locator('dialog[open]').count(),0)
}
async function checkToolCovers(p){
 const cover=id=>p.locator('#gallery .d-'+id)
 const tap=async(id,x,y)=>{
  const card=cover(id)
  await card.evaluate(el=>el.scrollIntoView({block:'center'}))
  const r=await card.boundingBox()
  await p.mouse.click(r.x+r.width*x/640,r.y+r.height*y/400)
  return card.getAttribute('data-step')
 }
 assert.equal(await p.locator('#gallery .cover-action').count(),6)
 assert.equal(await p.locator('#gallery .cover-action .ico:visible,#gallery .rating-surface:visible').count(),0)
 assert.equal(await cover('vector-player').locator('[data-act=reverse]:visible,[data-act=segment]:visible').count(),0)
 assert.equal(await tap('path-editor',320,150),'1')
 await cover('path-editor').locator('[data-act=arm-1]').press('ArrowRight')
 assert.match(await cover('path-editor').textContent(),/C181,263/)
 await tap('curve-lab',433,152)
 assert.equal(await cover('curve-lab').locator('.tx-runner').getAttribute('cx'),'584')
 assert.equal(await tap('vector-player',320,149),'59')
 assert.equal(await tap('frame-cut',320,115),'74')
 assert.equal(await tap('compare-tween',320,180),'1740')
 assert.equal(await tap('spring-lab',512,130),'1000')
 assert.equal(await tap('connector',549,235),'1')
 assert.equal(await tap('connector',549,90),'0')
 const island=cover('orbit-view'),angle=()=>island.locator('output').textContent()
 await tap('orbit-view',410,160)
 assert.equal(await angle(),'32°  /  22°')
 await island.locator('[data-act=home]').click()
 assert.equal(await angle(),'-28°  /  22°')
 const drag=async(id,dx)=>{
  const card=cover(id)
  await card.evaluate(el=>el.scrollIntoView({block:'center'}))
  const r=await card.boundingBox(),x=r.x+r.width/2,y=r.y+r.height*.4
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x+dx*r.width,y,{steps:5})
  await p.mouse.up()
  return Number(await card.getAttribute('data-step'))
 }
 await drag('orbit-view',.25)
 assert.match(await angle(),/^-11[56]°/,'release must not also turn the island')
 await island.locator('.tx-plane').press('Enter')
 assert.match(await angle(),/^-5[56]°/)
 assert.equal(await tap('drag-fling',90,162),'0')
 assert.equal(await tap('drag-fling',559,162),'1')
 assert.equal(await tap('scrub-story',320,146),'100')
 const position=await drag('scrub-story',-.2)
 assert.ok(position>137&&position<143,'keep the intermediate frame on release')
 await cover('rating').locator('.rating-face').click()
 assert.equal(await cover('rating').locator('.stone-score [aria-pressed=true]').getAttribute('data-act'),'pick-4')
 assert.equal(await p.locator('dialog[open]').count(),0)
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
  assert.deepEqual(await p.locator('.view-controls [data-view]').evaluateAll(btns=>btns.map(b=>b.dataset.view)),['grid','list'])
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
   assert.equal(await p.locator('#gallery .kx-mode,#gallery [data-act=variation]').count(),0)
   assert.equal(await p.locator('#gallery .kx-piece button').count(),artworks.length)
  }
  assert.equal(await p.locator('#gallery [data-open-timing],#gallery .timing-mini').count(),0)
  await checkDrawingCovers(p)
  const words=p.locator('#gallery .d-word-cascade .kx-play')
  await words.click()
  assert.match(await words.getAttribute('aria-label'),/从中间/)
  await words.click()
  await p.click('#gallery .study-open[data-open=word-cascade]')
  assert.match(await p.locator('#detail .kx-play').getAttribute('aria-label'),/播放「从中间」/)
  assert.equal(await p.locator('#detail .sample').count(),1)
  assert.equal(await p.locator('#detail [data-output],#detail [data-timing]').count(),0)
  await p.click('#detail [data-skill=word-cascade]')
  const parameters=p.locator('#skill-reader .skill-chapter').filter({hasText:'动效参数'})
  const entry=parameters.locator('li').filter({hasText:'400 ms'})
  assert.match(await entry.innerText(),/从左侧.*首行第一字.*从中间.*首行中间两字/)
  assert.equal(await p.locator('#skill-reader .kx-visual,#skill-reader [data-skill-frame],#skill-reader .skill-variants').count(),0)
  await p.keyboard.press('Escape')
  await p.waitForURL(/#demo\/word-cascade$/)
  const drawing=p.locator('#detail .kx-play')
  assert.match(await drawing.getAttribute('aria-label'),/播放「从中间」/)
  await drawing.press('Home')
  await drawing.press('ArrowRight')
  assert.equal(await drawing.locator('.kx-visual').getAttribute('data-position'),'80')
  const drawingBox=await drawing.boundingBox()
  await p.mouse.move(drawingBox.x+drawingBox.width*.3,drawingBox.y+drawingBox.height*.5)
  await p.mouse.down()
  await p.mouse.move(drawingBox.x+drawingBox.width*.6,drawingBox.y+drawingBox.height*.5,{steps:4})
  await p.mouse.up()
  assert.ok(Math.abs(Number(await drawing.locator('.kx-visual').getAttribute('data-position'))-880)<12,'detail scrub stays at the chosen frame')
  await drawing.press('Space')
  assert.match(await drawing.getAttribute('aria-label'),/播放「从左侧」/)
  await p.click('#detail [data-run]')
  assert.match(await drawing.getAttribute('aria-label'),/播放「从左侧」/,'toolbar replays the selected version')
  await p.click('#detail [data-do=close]')
  await p.click('[data-view=grid]')
  await p.fill('#query','')
  await p.click('[data-cat=ux]')
  const grid=p.locator('#gallery')
  await checkToolCovers(p)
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
     if(detail.querySelector('[data-output],[data-timing],.timing-panel,[data-skill-cue]'))bad.push(id+' extra detail tools')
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
  await touch.tap('.d-drag-fling .tx-plane')
  assert.equal(await step('drag-fling'),'1')
  await touch.tap('.d-scrub-story .tx-plane')
  assert.equal(await step('scrub-story'),'200')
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
