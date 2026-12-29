// Test the portable themes directly from their ZIPs, offline, against the rendered catalog.
const {launch,prep,modules,path,fs,url}=require('./common.cjs')
const {fileURLToPath,pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const JSZip=require(path.join(modules,'jszip'))
const sharp=require(path.join(modules,'sharp'))
const measurements=require('./src/skills/previews/measurements.json')
const root=path.dirname(fileURLToPath(url))
const out=path.join(__dirname,'qa','skill-examples')
const measure=process.argv.includes('--contrast')
const failures=[]
async function extract(id){
 assert.match(id,/^[a-z0-9-]+$/)
 const archive=await JSZip.loadAsync(fs.readFileSync(path.join(root,'skills',id+'.zip')),{checkCRC32:true})
 const dir=path.join(out,'stylelab-'+id,'assets')
 fs.mkdirSync(dir,{recursive:true})
 const prefix='stylelab-'+id+'/assets/'
 for(const entry of Object.values(archive.files)){
  if(!entry.name.startsWith(prefix))continue
  const name=entry.name.slice(prefix.length)
  assert.match(name,/^[a-z-]+\.(css|js|html|webp)$/)
  fs.writeFileSync(path.join(dir,name),await entry.async('nodebuffer'))
 }
 return pathToFileURL(path.join(dir,'example.html')).href
}
const selectors={
 panel:['borderRadius','boxShadow','backdropFilter','borderTopWidth','borderTopStyle','borderTopColor','backgroundColor','backgroundImage','padding','color','fontFamily'],
 title:['fontSize','fontFamily','lineHeight','letterSpacing','fontWeight'],
 copy:['fontFamily','fontSize','lineHeight','color'],
 primary:['fontSize','fontWeight','fontFamily','borderRadius','boxShadow','borderTopWidth','borderTopColor','color','backgroundColor','backgroundImage','padding']
}
function collect({id,selectors,source}){
 let panel
 if(source){
  const mount=document.createElement('div')
  mount.innerHTML=studyTransfer(byId.get(id))
  document.body.append(mount)
  panel=mount.querySelector('.study-surface')
 }else panel=document.querySelector('.sl-panel')
 const elements={panel,title:panel.querySelector('h5,.sl-title'),copy:panel.querySelector('p.sl-copy,p:not(.sl-meta)'),primary:panel.querySelector('button')}
 const data={}
 for(const [type,props] of Object.entries(selectors)){
  const css=getComputedStyle(elements[type])
  for(const prop of props)data[type+'.'+prop]=css[prop]
 }
 if(source)panel.parentElement.parentElement.parentElement.remove()
 return data
}
async function pressButton(page,id,width){
 const key=page.locator('#open')
 // A complete page preview can push the component exercise below the viewport.
 await key.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 const state=()=>key.evaluate(el=>{
  const {x,y,width,height}=el.getBoundingClientRect()
  return {x,y,width,height,depth:getComputedStyle(el).boxShadow}
 })
 const before=await state()
 await page.mouse.move(before.x+before.width/2,before.y+before.height/2)
 await page.mouse.down()
 const during=await state()
 await page.mouse.move(1,1)
 await page.mouse.up()
 const after=await state()
 assert.deepEqual(after,before,id+' restore on cancelled press')
 assert.notEqual(during.depth,before.depth,id+' edge or shadow feedback')
 if(width!==1440){
  assert.equal(during.x,before.x,id+' stable x')
  assert.equal(during.y,before.y,id+' stable y')
 }else if(id==='brutal'){
  assert.equal(during.x-before.x,2)
  assert.equal(during.y-before.y,2)
  assert.match(during.depth,/1px 1px 0px 0px/)
 }
}
async function interaction({id,sample}){
 const q=sel=>document.querySelector(sel),checks=[]
 const check=(v,n)=>{if(!v)checks.push(n)}
 const click=sel=>q(sel).click()
 const field=q('#name')
 const fits=state=>{
  const over=[...document.querySelectorAll('body,main,.sl-theme,.sl-panel,.sl-actions,button,.sl-dialog,.sl-field,.sl-row,.sl-nav')]
   .filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1&&el!==field)
  check(!over.length,state+' overflow '+over.map(el=>el.className||el.tagName).join(','))
 }
 const initial=innerWidth<=580?'mobile':'wide'
 check(q('#'+initial).getAttribute('aria-pressed')==='true','initial reference')
 for(const variant of [initial==='wide'?'mobile':'wide',initial]){
  click('#'+variant)
  const image=q('figure img:not([hidden])')
  await image.decode()
  check(image.getClientRects().length===1&&image.src===q('figure a').href&&(variant==='wide'?image.naturalWidth>750:image.naturalWidth>300&&image.naturalWidth<400),'reference '+variant)
  const info=q('#'+variant+'-info')
  const {type,padding,gap,width,radius}=sample[variant]
  const expected=type.map(([title,size,weight,height])=>[title,size+'px · '+weight+' · '+height])
  expected.push(['左侧内距 / 区块间距',padding+' / '+(gap==='normal'?'自动':gap)],['容器宽度 / 左上圆角',width+'px / '+radius])
  check(!info.hidden&&info.children.length===expected.length&&expected.every(([label,value],i)=>{
   const row=info.children[i]
   return row.querySelector('dt')?.textContent===label&&row.querySelector('dd')?.textContent===value
  }),'measurements '+variant)
  fits('reference '+variant)
 }
 check(getComputedStyle(q('.sl-theme')).containerName==='sl-theme','missing CSS')
 check(document.querySelectorAll('.demo-grid .sl-primary:not([hidden] *)').length===1,'primary emphasis')
 if(id==='soft-glow'){
  const tab=getComputedStyle(q('#view'))
  check(tab.backgroundColor!==getComputedStyle(q('#open')).backgroundColor&&tab.boxShadow.includes('inset'),'soft selection')
 }
 fits('initial')
 const ink=getComputedStyle(q('.sl-panel')).color
 click('#mode')
 check(q('#mode').getAttribute('aria-pressed')==='true'&&getComputedStyle(q('.sl-panel')).color!==ink,'alternate')
 fits('alternate')
 click('#mode')
 check(getComputedStyle(q('.sl-panel')).color===ink,'restore')
 q('#open').focus()
 click('#open')
 check(q('dialog').open&&q('dialog').contains(document.activeElement),'modal focus')
 fits('dialog')
 click('dialog button')
 check(!q('dialog').open&&document.activeElement===q('#open'),'restore focus')
 const rows=document.querySelectorAll('.sl-row')
 rows[1].click()
 check(rows[1].getAttribute('aria-pressed')==='true'&&!q('.sl-empty').hidden&&rows[0].getAttribute('aria-pressed')==='false','selection')
 click('#rename')
 const original=field.value
 check(!q('#open').classList.contains('sl-primary')&&!!q('#settings .sl-primary'),'primary action handoff')
 check(document.activeElement===field&&q('#undo').disabled,'focus and disabled state')
 const enter=value=>{field.value=value;field.dispatchEvent(new Event('input'));click('#settings [type=submit]')}
 enter(' ')
 check(field.getAttribute('aria-invalid')==='true'&&q('#error').textContent&&document.activeElement===field,'empty error')
 fits('validation')
 enter(rows[0].querySelector('b').textContent)
 check(!q('#settings').hidden&&q('#error').textContent&&!q('#undo').disabled,'duplicate error')
 click('#undo')
 check(field.value===original&&!q('#error').textContent&&q('#undo').disabled,'undo')
 const long='UI-1234567890123456789-很长的分组名称'
 enter(long)
 check(rows[1].querySelector('b').textContent===long&&q('.sl-status').textContent.includes(long),'save')
 fits('long label')
 click('#edit')
 field.value='temporary'
 click('#cancel')
 check(rows[1].querySelector('b').textContent===long&&q('#settings').hidden,'cancel')
 click('#edit')
 enter(original)
 rows[0].click()
 q('.sl-status').textContent=''
 return checks
}

// Hide glyph paint without changing layout. Sample pixels inside the actual text bounds.
function lines(alt){
 const root=document.querySelector('.sl-theme')
 if(alt)document.querySelector('#mode').click()
 const rect=root.getBoundingClientRect(),x=Math.floor(rect.x),y=Math.floor(rect.y)
 const clip={x,y,width:Math.ceil(rect.right)-x,height:Math.ceil(rect.bottom)-y}
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
 const data=[]
 let node
 while((node=walker.nextNode())){
  if(!node.textContent.trim()||!node.parentElement.getClientRects().length)continue
  const css=getComputedStyle(node.parentElement)
  const limit=parseFloat(css.fontSize)>=(Number(css.fontWeight)>=700?18.66:24)?3:4.5
  ctx.clearRect(0,0,1,1);ctx.fillStyle=css.color;ctx.fillRect(0,0,1,1)
  const ink=Array.from(ctx.getImageData(0,0,1,1).data)
  const range=document.createRange()
  range.selectNodeContents(node)
  for(const r of range.getClientRects())if(r.width>=4&&r.height>=4){
   data.push({ink,limit,text:node.textContent.trim().slice(0,12),x:r.left-x,y:r.top-y,w:r.width,h:r.height})
  }
 }
 return {clip,data}
}
const linear=v=>v<=10?v/3294.6:((v/255+.055)/1.055)**2.4
const lum=([r,g,b])=>.05+.2126*linear(r)+.7152*linear(g)+.0722*linear(b)
async function sample(page,id,width,alt){
 await page.evaluate(()=>{
  document.activeElement.blur()
  document.querySelector('.sl-theme').scrollIntoView({block:'center',behavior:'instant'})
 })
 const {clip,data}=await page.evaluate(lines,alt)
 assert.ok(clip.y>=0&&clip.y+clip.height<=page.viewportSize().height,id+' screenshot')
 const shot=await page.screenshot({clip,animations:'disabled',scale:'css'})
 const {data:pixels,info}=await sharp(shot).removeAlpha().raw().toBuffer({resolveWithObject:true})
 for(const {text,x,y,w,h,ink,limit} of data){
  const ratios=[]
  for(const rx of [.12,.25,.4,.5,.6,.75,.88])for(const ry of [.3,.5,.7]){
   const i=3*(Math.floor(x+rx*w)+Math.floor(y+ry*h)*info.width)
   const a=lum(ink),b=lum(pixels.subarray(i,i+3))
   ratios.push(Math.max(a/b,b/a))
  }
  const low=ratios.sort((a,b)=>a-b)[2]
  if(low<limit)failures.push([id,width,alt?'alternate':'default',text,low.toFixed(2),limit])
 }
 return data.length
}
async function test(){
 const browser=await launch()
 try{
  const source=await prep(browser,1440,2500,{reducedMotion:'reduce'})
  const page=await browser.newPage({viewport:{width:1440,height:3200},locale:'zh-CN',reducedMotion:'reduce',deviceScaleFactor:1})
  let current
  page.on('pageerror',e=>failures.push([current,e.message]))
  page.on('requestfailed',r=>failures.push([current,r.url(),r.failure()?.errorText]))
  await page.route(/^https?:/,r=>r.abort())
  const all=await source.evaluate(()=>[...designs.keys()])
  assert.equal(all.length,require('./expected.cjs').categories.visual)
  const names=process.argv.slice(2).filter(arg=>!arg.startsWith('--'))
  const ids=names.length?names:all
  const prepared=new Map()
  for(const id of ids){
   assert.ok(all.includes(id),id)
   prepared.set(id,await extract(id))
  }
  for(const width of [1440,390,320]){
   let checked=0
   await page.emulateMedia({reducedMotion:width===1440?'no-preference':'reduce'})
   await page.setViewportSize({width,height:3200})
   await source.setViewportSize({width,height:2500})
   await page.mouse.move(0,0)
   for(const id of ids){
    current=id
    await page.goto(prepared.get(id))
    const expected=await source.evaluate(collect,{id,selectors,source:true})
    const actual=await page.evaluate(collect,{id,selectors,source:false})
    for(const [key,value] of Object.entries(expected))if(actual[key]!==value)failures.push([id,width,key,actual[key],value])
    await pressButton(page,id,width)
    const problems=await page.evaluate(interaction,{id,sample:measurements[id]})
    if(problems.length)failures.push([id,width,...problems])
    if(measure){
     await page.addStyleTag({content:'.sl-theme,.sl-theme *{-webkit-text-fill-color:transparent!important;caret-color:transparent!important}'})
     for(const alt of [false,true])checked+=await sample(page,id,width,alt)
    }
   }
   console.log(width,ids.length,'ZIP examples, guide comparison and interactions;',checked,'lines sampled;',failures.length,'issues')
  }
  if(failures.length)console.error(failures.slice(0,24))
  assert.equal(failures.length,0)
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
