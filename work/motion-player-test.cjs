// Read the same keyframe values that the build must put in the Markdown.
// Timing controls are intentionally absent from the site and portable examples.
const {fs,path}=require('./common.cjs')
const moments=new Map(fs.readFileSync(path.join(__dirname,'src/skills/patterns/timing.txt'),'utf8')
 .split(/\r?\n/).filter(line=>line&&!line.startsWith('#')).map(line=>{
  const [id,...frames]=line.split('|')
  return [id,frames.map(frame=>parseInt(frame))]
 }))

// Sample the actual interaction on a fresh run at each instant. Keep the
// deterministic test clock and repeatable random numbers out of the shipped code.
function checkPlayback({id,times}){
 const host=document.querySelector('#detail'),find=q=>host.querySelector(q)
 const live=find('.sample.live'),api=activity.get(live),root=api.root,impl=demos.get(id)
 const ensure=(ok,detail)=>{if(!ok)throw Error(id+' '+detail)}
 ensure(!host.querySelector('[data-timing],[data-cue],.timing-stage,.timing-panel,[data-skill-cue]'),'extra playback interface')
 ensure(!/(?:\d[\d,.]*\s?(?:ms|s)\b|毫秒|时序拆解|关键帧|cubic-bezier)/i.test(host.innerText),'implementation details visible outside Skill')
 ensure(host.querySelectorAll('.sample.live').length===1&&!live.hidden&&find('[data-run]')&&find('[data-reset],[data-reset-scene]'),'live controls')
 ensure(!find('[data-speed],.extra-control,[aria-label="播放速度"]')&&!live.style.getPropertyValue('--speed'),'fixed playback rate')
 ensure(times[0]===0&&times.length>=3&&times.length<=5,'parameter bounds')
 const start=side=>{
  if(side&&live.closest('.motion-card')){
   api.find('.kx-play').click()
   api.find('.kx-play').click()
  }else if(side)api.find('[data-act=variation]').click()
  else if(id==='shared'||id==='indicator')api.find(id==='shared'?'[data-act=pic-2]':'[data-act=pick-1]').click()
  else find('[data-run]').click()
 }
 if(softMotion.matches){
  start(0)
  if(impl.picture)ensure(api.find('.kx-visual').dataset.position===String(times.at(-1)),'reduced draw')
  if(id==='typing')ensure(api.find('.console-line span').textContent==='Design in motion.','reduced typing')
  if(id==='spring')ensure(api.find('.spring-track').getAttribute('aria-pressed')==='false','reduced switch')
  ensure(!root.getAnimations({subtree:true}).some(a=>a.playState==='running'&&a.effect.getComputedTiming().endTime>1),'reduced playback')
  api.reset()
  return times
 }
 const frame=ms=>{
  ensure(root.getAnimations({subtree:true}).every(a=>a.playState!=='running'),'unpaused track at '+ms)
  const get=q=>root.querySelector(q)
  if(id==='spring'){
   const style=getComputedStyle(get('.spring-handle')),m=new DOMMatrixReadOnly(style.transform)
   const expected=({0:1,331:-.13,515:.06,920:0})[ms]
   if(expected!=null)ensure(Math.abs(m.m41/parseFloat(style.width)/1.53-expected)<.005,'spring travel '+ms)
   if(ms===331)ensure(Math.abs(m.a-1.04)<.002,'spring stretch')
  }
  if(id==='parallax'&&(ms===times[1]||ms===times[2])){
   const direction=ms===times[1]?1:-1
   const layers=root.querySelectorAll('.depth-print')
   for(const [i,peak] of [3,8,15].entries()){
    const x=parseFloat(getComputedStyle(layers[i]).translate)
    ensure(Math.abs(x/root.clientWidth*100-direction*peak)<.1,'layer '+i+' peak at '+ms)
   }
  }
  if(id==='wave'&&!ms){
   const bars=root.querySelectorAll('.wave-level i')
   ensure(bars.length===9,'level count')
   bars.forEach((bar,i)=>ensure(bar.getAnimations()[0].effect.getTiming().duration===(i%2?810:960),'period at index '+i))
  }
  if(id==='counter'&&ms===400)ensure(get('strong').textContent==='7,220','numeric interpolation')
  if(id==='progress'&&ms===390)ensure(get('b').textContent==='83%','arc readout')
  if(id==='typing')ensure(get('.console-line span').textContent==='Design in motion.'.slice(0,Math.floor(ms/90)+1),'typed prefix')
  if(id==='shimmer')ensure(!!get('[aria-busy=true]')===(ms<1300),'skeleton swap')
  if(id==='loader')ensure(!!get('[aria-busy=true]')===(ms<1900),'loader state')
  if(id==='confetti'&&[0,1450].includes(ms))ensure(root.querySelectorAll('.particle').length===(ms?0:44),'spray lifetime')
  if(id==='like'&&[0,612].includes(ms))ensure(root.querySelectorAll('.particle').length===(ms?0:14),'heart lifetime')
  if(id==='reveal'&&ms===437)ensure(Math.abs(parseFloat(getComputedStyle(get('.mask-unit')).clipPath.slice(7))-65)<1,'mask midpoint')
  if(id==='shared')ensure(get('.expanded[data-act="pic-2"]')&&root.querySelectorAll('button[inert]').length===3,'selected image')
  if(id==='indicator')ensure(get('[data-act="pick-1"]').getAttribute('aria-pressed')==='true','active tab')
  if(id==='slide'&&ms===310){
   const [bay,arch]=root.querySelectorAll('.slide-track .photo')
   ensure(getComputedStyle(bay).translate.startsWith('-56%')&&getComputedStyle(arch).translate.startsWith('35%'),'slide midpoint')
  }
  if(id==='flip'&&ms===121)ensure(Math.abs(new DOMMatrixReadOnly(getComputedStyle(get('.wordcard')).transform).a)<.03,'edge-on card')
  if(id==='bounce'&&ms===454)ensure(get('.rubber-ball').getBoundingClientRect().width>get('.rubber-ball').getBoundingClientRect().height,'impact squash')
  if(id==='easing'&&ms===725){
   const x=[...root.querySelectorAll('.ease-line b')].map(b=>parseFloat(getComputedStyle(b).left))
   ensure(Math.abs(x[0]-x[3])<.1&&x[1]<x[0]&&x[0]<x[2],'easing order')
  }
  const drawing=get('.kx-visual')
  if(drawing){
   ensure(drawing.dataset.position===String(ms),'drawn time '+ms)
   ensure(demos.get(id).ms===times.at(-1),'duration and timing table disagree')
   ensure(drawing.firstElementChild?.matches('svg')&&!/NaN|undefined|Infinity/.test(drawing.innerHTML),'invalid SVG')
  }
  return JSON.stringify([root.textContent,drawing?.innerHTML.replaceAll(/scene\d+/g,'sceneX'),...[root,...root.querySelectorAll('*')].map(el=>{
   const s=getComputedStyle(el)
   return [s.transform,s.translate,s.rotate,s.scale,s.opacity,s.width,s.height,s.left,s.top,s.clipPath,
    s.color,s.backgroundColor,s.backgroundPosition,s.borderRadius,s.strokeDashoffset,s.fill,s.visibility]
  })])
 }
 const {later,cancel}=api,random=Math.random,raf=window.requestAnimationFrame
 const now=Object.getOwnPropertyDescriptor(performance,'now')
 let elapsed=0,next,events=[]
 function reset(){
  api.reset()
  // A previous action may have started a background transition on the scene root.
  for(const transition of root.getAnimations())if(transition instanceof CSSTransition)transition.finish()
 }
 function sample(ms,side=0){
  reset()
  let seed=43
  Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  elapsed=0;next=null
  void root.offsetWidth
  start(side)
  if(impl.picture){
   ensure(api.s.variant===side,'selected version')
   if(live.closest('.motion-card')){
    ensure(!find('.kx-mode,[data-act=variation]'),'extra version switch')
    ensure(api.find('.kx-play').getAttribute('aria-label').includes(impl.modes[1-side]),'next tap label')
   }else ensure(api.find('.kx-mode span').textContent===impl.modes[side],'variant label')
  }
  const animations=root.getAnimations({subtree:true})
  for(const track of animations){track.pause();track.currentTime=ms}
  elapsed=ms
  next?.(ms)
  for(const event of events.sort((a,b)=>a.time-b.time))if(event.time<=ms)event.run()
  return frame(ms)
 }
 try{
  Object.defineProperty(performance,'now',{configurable:true,value:()=>elapsed})
  window.requestAnimationFrame=cb=>{next=cb;return 0}
  api.later=(run,time)=>events.push({run,time:elapsed+time})
  api.cancel=()=>{events=[]}
  if(id==='typing'){
   const original=lines[1]
   try{
    lines[1]='👩‍🚀e\u0301'
    reset();elapsed=0;start(0)
    const ordered=events.slice().sort((a,b)=>a.time-b.time)
    ensure(ordered.length===3&&ordered[2].time===180,'two graphemes and one completion')
    ordered[0].run()
    ensure(api.find('.console-line span').textContent==='👩‍🚀','complete emoji')
    ordered[1].run()
    ensure(api.find('.console-line span').textContent===lines[1],'combining mark')
    ordered[2].run()
   }finally{lines[1]=original}
  }
  const forward=times.map(ms=>sample(ms))
  ensure(forward[0]!==forward[1],'no visible change from start')
  for(let i=times.length-1;i>=0;i--)ensure(forward[i]===sample(times[i]),'replay differs at '+times[i])
  const check=Math.round(times.at(-1)*.42)
  sample(check)
  if(impl.picture){
   const other=times.map(ms=>sample(ms,1))
   for(let i=times.length-1;i>=0;i--)ensure(other[i]===sample(times[i],1),'second replay at '+times[i])
   ensure(other.some((value,i)=>value!==forward[i]),'distinct versions')
   sample(check,1)
   const probe=document.createElement('div')
   probe.innerHTML=impl.picture(check/impl.ms,1,root.id)
   ensure(probe.innerHTML===api.find('.kx-visual').innerHTML,'second drawing at '+check)
   if(id==='liquid-meter'){
    sample(times[1],1)
    ensure(api.find('text').textContent==='54%','53.5 rounds to 54')
   }
   ensure(sample(times[1])===forward[1],'restore original variant')
  }
  return times
 }finally{
  api.later=later;api.cancel=cancel;Math.random=random;window.requestAnimationFrame=raf
  if(now)Object.defineProperty(performance,'now',now);else delete performance.now
  reset()
 }
}
// Exercise the page override while the system requests reduced motion.
async function checkReduction(id){
 if(!['spring','counter','progress','typing','wave','marquee','tide-ring','shimmer','loader'].includes(id)&&!demos.get(id)?.picture)return
 const host=document.querySelector('#detail'),root=host.querySelector('.sample.live .sc')
 const find=q=>root.querySelector(q),check=(ok,message)=>{if(!ok)throw Error(id+' '+message)}
 check(matchMedia('(prefers-reduced-motion: reduce)').matches,'reduced motion setup')
 document.documentElement.dataset.motion='allow'
 await Promise.resolve()
 check(!host.querySelector('[data-speed]'),'unexpected speed menu')
 host.querySelector('[data-run]').click()
 if(id==='spring')check(find('.spring-handle').getAnimations().some(a=>a.playState==='running'),'spring did not start')
 if(id==='typing')check(!find('.console-line span').textContent,'typewriter did not start')
 delete document.documentElement.dataset.motion
 await Promise.resolve()
 check(!root.getAnimations({subtree:true}).some(a=>a.playState==='running'),'motion still running')
 if(demos.get(id)?.picture)check(root.dataset.step==='2'&&Number(find('.kx-visual').dataset.position)===demos.get(id).ms,'drawn animation did not settle')
 if(id==='spring')check(find('.spring-track').getAttribute('aria-pressed')==='false'&&new DOMMatrixReadOnly(getComputedStyle(find('.spring-handle')).transform).m41===0,'switch not settled')
 if(id==='counter')check(find('strong').textContent==='7,360','count not settled')
 if(id==='progress')check(find('b').textContent==='85%','progress not settled')
 if(id==='typing')check(find('.console-line span').textContent==='Design in motion.','typing not settled')
 if(['wave','marquee','tide-ring'].includes(id))check(root.dataset.step==='0','loop did not stop')
 if(['loader','shimmer'].includes(id))check(find('[aria-busy=true]'),'wait completed prematurely')
 host.querySelector('[data-reset],[data-reset-scene]').click()
}
module.exports={checkPlayback,checkReduction,moments}

async function test(){
 const assert=require('node:assert/strict')
 const {launch,prep,url}=require('./common.cjs')
 const expected=require('./expected.cjs')
 const browser=await launch(),errors=[]
 try{
  const p=await prep(browser,1440,960)
  p.setDefaultTimeout(7000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.click('[data-cat=motion]')
  assert.equal(await p.locator('#gallery [data-card]').count(),expected.filters.motion)
  const gallery=await p.evaluate(()=>visible.filter(item=>item.exampleType==='motion').map(({id})=>id))
  const entries=gallery.map(id=>[id,moments.get(id)])
  assert.deepEqual([...gallery].sort(),[...moments.keys()].sort())
  assert.equal(entries.length,expected.categories.motion)
  for(const reducedMotion of ['no-preference','reduce']){
   await p.emulateMedia({reducedMotion})
   let count=0
   for(const [id,times] of entries){
    await p.evaluate(id=>openDetail(id,null,false),id)
    assert.equal(await p.locator('#detail [data-output]').count(),0,id+' export controls belong to the offline example')
    assert.doesNotMatch(await p.locator('#detail').innerText(),/保存 SVG/,id)
    assert.deepEqual(await p.evaluate(checkPlayback,{id,times}),times,id+' playback')
    count+=times.length
   }
   await p.evaluate(()=>closeDetail(false))
   assert.equal(count,217)
   console.log(reducedMotion,entries.length,'motions,',count,'documented checkpoints, playback and reset passed')
  }
  for(const id of ['spring','counter','progress','typing','wave','marquee','tide-ring','shimmer','loader','tile-wave','iso-blocks']){
   await p.evaluate(id=>openDetail(id,null,false),id)
   await p.evaluate(checkReduction,id)
  }
  await p.evaluate(()=>closeDetail(false))
  await p.emulateMedia({reducedMotion:'no-preference'})
  console.log('Reduced motion settles active controls without completing pending tasks')
  await p.locator('#gallery .study-open[data-open=spring]').click()
  const play=p.locator('#detail [data-run]'),toolbar=p.locator('#detail .d-meta')
  const toggle=p.locator('#detail .spring-track'),reset=p.locator('#detail [data-reset-scene]')
  assert.equal(new URL(p.url()).hash,'#demo/spring')
  assert.deepEqual(await toolbar.locator(':scope > *').allTextContents(),['播放效果','重置'])
  await play.press('Space')
  assert.equal(await toggle.getAttribute('aria-pressed'),'false')
  assert.equal(await toggle.locator('.spring-handle').evaluate(el=>el.getAnimations()[0].effect.getTiming().duration),920)
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.waitForFunction(()=>!document.querySelector('#detail .spring-handle').getAnimations().some(a=>a.playState==='running'))
  await play.press('Enter')
  assert.equal(await toggle.getAttribute('aria-pressed'),'true')
  await p.emulateMedia({reducedMotion:'no-preference'})
  await play.click()
  assert.equal(await toggle.locator('.spring-handle').evaluate(el=>el.getAnimations()[0].effect.getTiming().duration),920)
  await p.click('#detail [data-skill]')
  const reader=p.locator('#skill-reader')
  await reader.locator('[data-skill-jump]').selectOption({label:'动效参数'})
  assert.equal(await reader.locator('.skill-chapter h3:focus').textContent(),'动效参数')
  assert.ok((await reader.innerText()).includes('515 ms'))
  await p.keyboard.press('Escape')
  await p.waitForURL(url+'#demo/spring')
  assert.equal(await toggle.getAttribute('aria-pressed'),'false','original switch preserved')
  assert.equal(await toolbar.locator('select').count(),0)
  await reset.press('Enter')
  assert.deepEqual(await toolbar.locator(':scope > *').allTextContents(),['播放效果','重置'])
  assert.equal(await reset.evaluate(el=>el===document.activeElement),true)
  assert.equal(await toggle.getAttribute('aria-pressed'),'true')
  assert.equal(await p.locator('#detail .timing-panel,#detail [data-timing]').count(),0)
  await p.close()
  console.log('Live replay, keyboard, fixed timing, reduced motion, return from Skill and reset passed')
  const screen=await prep(browser,390,844,{},url+'#demo/pendulum')
  screen.on('pageerror',e=>errors.push(e.message))
  await screen.click('#detail [data-skill]')
  await screen.locator('#skill-reader [data-skill-jump]').selectOption({label:'动效参数'})
  assert.match(await screen.locator('#skill-reader .skill-chapter:has(h3:focus)').innerText(),/1125 ms/)
  await screen.keyboard.press('Escape')
  await screen.waitForURL(url+'#demo/pendulum')
  assert.equal(await screen.locator('#detail .sample').count(),1)
  await screen.evaluate(()=>document.querySelector('#detail').scrollTop=0)
  const screens=[[320,568],[360,700],[390,844],[568,320],[844,390],[896,414],[740,950],[821,870],[1024,768],[1440,900]]
  for(const reducedMotion of ['no-preference','reduce']){
   await screen.emulateMedia({reducedMotion})
   for(const large of [false,true]){
    if(large!==await screen.locator('#detail').evaluate(el=>el.classList.contains('large')))await screen.click('#detail [data-do=big]')
    for(const [width,height] of screens){
     await screen.setViewportSize({width,height})
     const problems=await screen.evaluate(async()=>{
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      const result=[],host=document.querySelector('#detail')
      host.scrollTop=0
      if(host.querySelector('[data-speed],.extra-control'))result.push('unexpected speed menu')
      for(const e of host.querySelectorAll('.d-meta,.d-meta button,.panel-actions,.panel-actions button'))
       if(e.scrollWidth>e.clientWidth+1)result.push([e.className,e.scrollWidth,e.clientWidth])
      const canvas=host.querySelector('.detail-box').getBoundingClientRect()
      const toolbar=host.querySelector('.d-meta').getBoundingClientRect()
      const beside=host.classList.contains('large')&&innerHeight<=520&&innerWidth>innerHeight
      const limit=Math.min(innerHeight,host.getBoundingClientRect().bottom)
      if(canvas.top<0||canvas.width<190||canvas.bottom>limit+1||toolbar.bottom>limit+1||
         (beside?toolbar.left<canvas.right-1:toolbar.top<canvas.bottom-1))result.push([toolbar.bottom,canvas.top,canvas.width,limit])
      if(host.scrollWidth>host.clientWidth+1||host.querySelectorAll('.sample').length!==1)result.push('detail overflow or second player')
      return result
     })
     assert.deepEqual(problems,[],[width,height,reducedMotion,large?'enlarged':'normal'].join(' '))
    }
   }
  }
  await screen.close()
  assert.deepEqual(errors,[])
  console.log('Live controls, Skill parameters and preview visible at 320px to 1440px, including landscape')
 }finally{await browser.close()}
}
if(require.main===module)test().catch(e=>{console.error(e);process.exitCode=1})
