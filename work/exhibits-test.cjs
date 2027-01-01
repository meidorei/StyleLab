// Verify the result of each workflow, including tools shared by several designs.
const assert=require('node:assert/strict')
const {launch,prep,readArtwork}=require('./common.cjs')

function checkFlows(){
 const stage=()=>productHost().querySelector('.pd-app')
 const result=[],tested=new Set()
 function open(id){
  sessions.clear()
  openDetail(id,null,false)
  if(!stage()||currentStyle().id!==id)throw Error('Missing guide '+id)
  if(instances.has(id)){
   // The shared scene and its original controls remain available in the studio.
   if(stage().dataset.case!==id)throw Error('Missing application '+id)
   const item=currentStyle()
   endStudy()
   Object.assign(labState,{theme:id,scene:item.design.scene})
   // Exhibit defaults can start part-way through a sequence, as on entering from a guide.
   if(!exhibits.has(item.design.scene))selectPreview(item,previewIndex(item),0)
   renderLab()
   if(!stage()||stage().dataset.case)throw Error('Missing studio scene '+id)
  }
  if(exhibits.has(activeScene()))tested.add(activeScene())
  return session()
 }
 function act(list){
  for(const entry of list.split(' ')){
   const [op,key]=entry.split(':')
   const node=stage().querySelector('[data-op="'+op+'"]'+(key==null?'':'[data-key="'+key+'"]'))
   if(!node||node.disabled)throw Error(currentStyle().id+' cannot use '+entry)
   node.click()
  }
 }
 function flow(id,list,expect){
  const s=open(id)
  act(list)
  const text=stage().textContent
  if(!expect(s,text))throw Error(id+' after '+list+' produced '+text.slice(-180))
  result.push(id)
 }
 flow('german','store cycle recall:987',s=>s.f===987&&s.memory.includes(987))
 flow('liquid','original zoom:2 cycle',(s,t)=>!s.plain&&s.zoom===2&&t.includes('2.0 ×'))
 flow('craft','paper:2 cycle cycle cycle',(s,t)=>s.paper===2&&t.includes('整花展开'))
 flow('notpretty','clip cycle shelf index:0',s=>s.shelf&&s.saved.length===1&&s.i===0)
 flow('m3','index:1 start finish',(s,t)=>!s.until&&t.includes('完成 1 轮'))
 flow('solar','index:1 pump',s=>s.lamp&&!s.pump)
 open('solar')
 const meter=()=>stage().querySelector('.garden-readings').textContent
 if(!/420 W.*397 Wh/s.test(meter()))throw Error('initial garden output '+meter())
 act('lamp save index:1 pump restore index:0')
 if(!/420 W.*361 Wh/s.test(meter()))throw Error('hourly solar plan '+meter())
 flow('grey','mark index:2',s=>s.mark===0&&s.i===2)
 flow('candy','pack index:2 pack pack pack wrap',s=>s.wrap&&s.box.join()==='0,2,2,2')
 flow('metal','coat hold cycle coat recall',s=>s.matte&&s.i===0)
 flow('acid','index:1 proof',(s,t)=>s.plate===0&&t.includes('已合印 · 14 px'))
 flow('cyber-grid','fork:1 cycle cycle',(s,t)=>s.fork===1&&t.includes('信号已送达'))
 flow('noir-neon','pink rain:2 save compare compare',s=>s.i===1&&s.rain===2)
 flow('nouveau','month:0 info press cycle',s=>s.book[0]===2&&s.i===0)
 flow('millennium','index:2 pin:1 cover cycle',s=>s.cover===2&&s.pin===1&&s.i===3)
 flow('sunset','cycle save cycle save',s=>s.saved.join()==='1,2')
 flow('swiss-edit','mark cycle index:0',s=>s.mark===0&&s.i===0)
 flow('stripe','index:1 billing:1 pay',(s,t)=>s.paid&&t.includes('¥360.00'))
 flow('alipay','price:1 confirm index:1 price:0 confirm index:0',s=>s.balance===190&&!s.receipt)
 flow('clay','index:2 plan index:0 plan degrees',(s,t)=>s.plans.join()==='0,2'&&t.includes('75 °F'))
 flow('aurora','index:2 run run restart',s=>s.i===2&&!s.run&&!s.tick)
 flow('blueprint','reference cycle line',(s,t)=>!s.guides&&t.includes('0.25 倍'))
 flow('flat','seat:5 confirm cycle cycle',s=>s.seats[0]===5&&s.confirmed[0])
 flow('holo','cycle gate:1 cycle',s=>s.slots.every(Boolean))
 flow('organic','cycle cup:1 brew brew',s=>s.stage===2&&s.cup===1)
 flow('luxury','cycle layer:2 save',s=>s.liked.includes(0)&&s.layer===2)
 flow('isometric','cycle material:1 separate',s=>s.i===3&&s.material===1&&!s.gap&&
  stage().querySelectorAll('.stack-vector>g').length===4&&!stage().querySelector('.stack-vector [transform*="NaN"]'))
 flow('paper','cycle save cycle load',s=>s.i===1&&s.saved.i===1)
 flow('mesh','cycle record cycle load',s=>s.i===1&&s.memory.i===1)
 flow('pop','add cycle shade:1 add',s=>s.strip.length===2&&s.strip[1].shade===1)
 flow('memphis','cycle time:1 book',s=>s.booked[1]===1)
 flow('riso','index:1 index:0 proof',s=>s.proof===1&&s.i===0)
 flow('cyber','scan cycle scan',s=>s.history.length===2&&s.history[1].result===100)
 flow('ink','seal cycle index:0',s=>s.saved.includes(0)&&s.i===0)
 for(let i=0;i<4;i++){
  if(i)act('cycle seal')
  const art=stage().querySelector('.wash-fan'),seal=art.querySelector('i')
  const paper=getComputedStyle(art.querySelector('rect')).fill
  expect(getComputedStyle(art).backgroundColor,paper)
  expect(getComputedStyle(seal).backgroundColor,paper)
  if(parseFloat(getComputedStyle(seal).fontSize)<12)throw Error('Small seal on scroll '+i)
 }
 act('index:0 seal')
 expect(stage().querySelector('.wash-fan i'),null)
 flow('fluent','folder:0 pin:0 back cycle',s=>s.pins.includes("海风.jpg")&&s.folder===-1)
 flow('retro','cycle stamp save cycle',s=>s.files[1].startsWith('PACKING LIST\nCamera\nNotebook\n')&&s.draft[1]===s.files[1])
 flow('hand','tick:1 cycle cycle cycle',s=>s.marks[0].includes(1)&&s.i===0)
 flow('terminal','run cycle run verbose',s=>s.history.length===3&&s.verbose&&s.history[0]===1)
 flow('aero','cycle save cycle load',s=>s.i===1&&s.saved.i===1)
 flow('dark','cycle hold start',(s,t)=>s.i===1&&s.point===0&&s.anchor.price>readBalance(s).price&&t.includes('−$'))
 if(tested.size!==exhibits.size)throw Error('Missing exhibit flow')
 function expect(actual,want){if(actual!==want)throw Error(currentStyle().id+' expected '+want+' got '+actual)}
 function setField(field,value){
  const el=stage().querySelector('[data-field="'+field+'"]')
  if(!el)throw Error(currentStyle().id+' missing '+field)
  el.value=value
  el.dispatchEvent(new Event('input',{bubbles:true}))
 }
 flow('neo','skip:1',(s,t)=>s.i===1&&t.includes('High tide')&&stage().querySelector('.track-header .pd-deck'))
 const dial=open('skeuo')
 setField('volume','75')
 expect(dial.volume,75)
 expect(stage().querySelectorAll('.audio-led .lit').length,12)
 const disc=open('y2k')
 setField('position','8')
 expect(disc.at,8)
 expect(stage().querySelector('.audio-disc').style.getPropertyValue('--at'),'90deg')
 const light=open('nordic')
 setField('light','35')
 expect(stage().querySelector('.shop-image .studio-luna').style.getPropertyValue('--level'),'0.35')
 act('add cart')
 expect(light.qty[light.i],1)
 expect(Boolean(stage().textContent.includes('半月台灯')),true)
 open('isometric')
 const gapToggle=stage().querySelector('[data-op=separate]')
 for(const [gap,text,pressed] of [['0','展开结构','false'],['3','合拢','true']]){
  setField('gap',gap)
  expect(gapToggle.textContent,text)
  expect(gapToggle.getAttribute('aria-pressed'),pressed)
 }
 open('cyber')
 act('scan')
 for(const [gain,caption] of [['50','未扫描'],['72','MATCH 100%']]){
  setField('gain',gain)
  expect(stage().querySelector('.ex-note').textContent,'晶体 · '+caption)
 }
 const pad=open('hand')
 setField('new','<写一封信>')
 stage().querySelector('.ex-tools form').requestSubmit()
 expect(pad.items[0].at(-1),'<写一封信>')
 expect(Boolean(stage().textContent.includes('<写一封信>')),true)
 flow('vscode','number source source',s=>!s.source&&s.format[s.index].numbered&&stage().querySelector('.doc-numbering i'))
 flow('safari','enlarge',s=>s.zoomText&&stage().querySelector('.large-reader'))
 flow('arc','pinTab doc:2',s=>s.pinned.includes(1)&&s.index===2)
 flow('reddit','heart:0 down:0',s=>!s.liked.includes(0)&&s.against.includes(0))
 flow('weibo','repost:4',s=>s.shared.includes(4))
 flow('soft-glow','reaction:0',s=>s.hearts[s.room].includes(0))
 flow('discord','shortcut:2',s=>s.room===2)
 flow('artdeco','reserve validate',s=>s.plans[s.show].checked)
 flow('vintage','reserve validate validate',s=>!s.plans[s.show].checked)
 // The darkroom edits a negative in its own guide. The studio keeps the same article.
 sessions.clear()
 openDetail('mono',null,false)
 const contrast=stage().querySelector('[data-adjust=contrast]')
 contrast.value='146'
 contrast.dispatchEvent(new Event('input',{bubbles:true}))
 expect(instanceState('mono').c,146)
 expect(stage().querySelector('.darkroom-shot').style.getPropertyValue('--c'),'146%')
 stage().querySelector('[data-choice=compare]').click()
 expect(stage().querySelector('.darkroom-shot').style.getPropertyValue('--c'),'100%')
 flow('mono','page:2 read save',s=>s.i===2&&s.reading&&s.saved.includes(2)&&!stage().querySelector('[data-op=contrast]'))
 sessions.clear()
 openDetail('risograph',null,false)
 stage().querySelector('[data-choice="plate:1"]').click()
 expect(instanceState('risograph').plate,1)
 expect(stage().querySelector('.hill-scene .hill-print').dataset.plate,'1')
 expect(stage().querySelectorAll('.hill-ink').length,0)
 stage().querySelector('[data-choice="plate:2"]').click()
 expect(stage().querySelectorAll('.hill-ink').length,2)
 flow('risograph','page:3 read save',s=>s.i===3&&s.reading&&s.saved.includes(3)&&!stage().querySelector('.hill-ink,[data-op=proof]'))
 flow('pixel','answer:0',s=>s.answers[0]===0&&stage().querySelector('.camp-progress'))
 flow('figma','shape:0',s=>posterSVG(s,currentStyle()).includes('#ff6041'))
 flow('bento-ui','tile:2 room:2',s=>s.rooms[2].power)
 flow('apple','group:0 group:1',s=>s.rooms.every(r=>r.power))
 flow('vision','program:0',s=>s.rooms[s.room].level===12)
 flow('wellness','program:2',s=>s.rooms[s.room].level===12&&s.rooms[s.room].hue===0)
 flow('pixel8','step:1 step:1 step:1 step:1',s=>s.rooms[s.room].level===100)
 flow('jelly','pressLight cord',s=>s.rooms[s.room].hue===1&&s.rooms[s.room].power)
 flow('skeuo-dark','storeLight hue:3 recallLight',s=>s.rooms[s.room].hue===0)
 flow('spectrum','swatch:3',s=>s.palette===3)
 flow('maximal','decals arrange',s=>!s.bare&&s.stickers===1&&posterSVG(s,currentStyle()).includes('YES!'))
 flow('bauhaus','grid quarter',(s,t)=>s.turn===90&&s.grid&&
  posterSVG(s,currentStyle(),true).includes('stroke-dasharray')&&!posterSVG(s,currentStyle()).includes('stroke-dasharray'))
 return result.length
}

async function test(){
 const browser=await launch()
 try{
  for(const width of [1440,390]){
   const errors=[]
   const page=await prep(browser,width,940,{hasTouch:width<500,reducedMotion:'reduce'})
   page.on('pageerror',e=>errors.push(e.message))
   await readArtwork(page)
   const count=await page.evaluate(checkFlows)
   assert.deepEqual(errors,[])
   console.log(width,count,'guide workflows passed')
   await page.close()
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
