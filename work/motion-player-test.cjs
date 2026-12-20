// Runs in the browser against both the site dialog and the extracted example.
// Check rendered values, including non-animation state driven by scheduled callbacks.
function checkTimeline(id){
 const host=document.querySelector('#detail')
 const find=q=>host.querySelector(q),stage=()=>find('.timing-stage .sc')
 const ensure=(ok,detail)=>{if(!ok)throw Error(id+' '+detail)}
 const live=find('.sample.live'),button=find('[data-timing]')
 const original=live.querySelector('.sc').dataset.step
 ensure(button.getAttribute('aria-expanded')==='false','initial controls')
 button.click()
 const range=find('.timing-scrub input'),marks=[...host.querySelectorAll('[data-cue]')]
 const times=marks.map(b=>Number(b.dataset.cue))
 ensure(times[0]===0&&times.length>=3&&times.at(-1)===Number(range.max),'bounds')
 ensure(range.valueAsNumber===times[1]&&find('[data-run]').hidden&&live.hidden,'separate preview')
 ensure(stage().parentElement.inert,'snapshot must not receive input')
 const frame=ms=>{
  const root=stage()
  ensure(range.valueAsNumber===ms&&Number(find('.timing-readout b').textContent)===ms,'clock at '+ms)
  ensure(root.getAnimations({subtree:true}).every(a=>a.playState!=='running'),'unpaused track at '+ms)
  const get=q=>root.querySelector(q)
  if(id==='spring'){
   const style=getComputedStyle(get('.spring-handle')),m=new DOMMatrixReadOnly(style.transform)
   const expected=({0:1,331:-.13,515:.06,920:0})[ms]
   if(expected!=null)ensure(Math.abs(m.m41/parseFloat(style.width)/1.53-expected)<.005,'spring travel '+ms)
   if(ms===331)ensure(Math.abs(m.a-1.04)<.002,'spring stretch')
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
  if(id==='slide'&&ms===310)ensure(getComputedStyle(get('.slide-track .photo')).translate.startsWith('-50%'),'slide midpoint')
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
 const sample=b=>{
  b.click()
  ensure(b.getAttribute('aria-current')==='step'&&host.querySelectorAll('[data-cue][aria-current=step]').length===1,'active cue')
  ensure(find('.timing-note').textContent.includes(b.dataset.cue+' ms'),'description at '+b.dataset.cue)
  return frame(Number(b.dataset.cue))
 }
 const forward=marks.map(sample)
 ensure(forward[0]!==forward[1],'no visible change from start')
 for(let i=marks.length-1;i>=0;i--)ensure(forward[i]===sample(marks[i]),'reverse seek differs at '+times[i])
 const mode=find('[data-timing-mode]'),impl=demos.get(id)
 if(impl.picture){
  ensure(mode&&!mode.hidden&&mode.textContent===impl.modes[0],'first variant')
  const mark=times[1]
  marks[1].click()
  const initial=find('.timing-note').textContent
  mode.click()
  ensure(range.valueAsNumber===mark&&mode.textContent===impl.modes[1],'switch at the same millisecond')
  ensure(find('.timing-note').textContent!==initial,'second explanation')
  const other=marks.map(sample)
  for(let i=marks.length-1;i>=0;i--)ensure(other[i]===sample(marks[i]),'second reverse seek at '+times[i])
  ensure(other.some((value,i)=>value!==forward[i]),'distinct versions')
  const check=Math.round(impl.ms*.42)
  range.value=check;range.dispatchEvent(new Event('input',{bubbles:true}))
  const probe=document.createElement('div')
  probe.innerHTML=impl.picture(check/impl.ms,1,stage().id)
  ensure(probe.innerHTML===stage().querySelector('.kx-visual').innerHTML,'second drawing at '+check)
  if(id==='liquid-meter'){
   marks[1].click()
   ensure(stage().querySelector('text').textContent==='54%','53.5 rounds to 54')
  }
  mode.click()
  ensure(mode.textContent===impl.modes[0]&&sample(marks[1])===forward[1],'return to original version')
 }else ensure(!mode,'single version')
 range.value=String(Math.round(times.at(-1)*.42))
 range.dispatchEvent(new Event('input',{bubbles:true}))
 frame(range.valueAsNumber)
 button.click()
 ensure(!live.hidden&&live.isConnected&&live.querySelector('.sc').dataset.step===original&&!stage(),'preserve original state')
 ensure(!find('[data-run]').hidden&&find('.timing-panel').hidden,'restore controls')
 return times
}
// Exercise the page override while the system requests reduced motion.
async function checkReduction(id){
 if(!['spring','counter','progress','typing','wave','marquee','gap-ring','shimmer','loader'].includes(id)&&!demos.get(id)?.picture)return
 const host=document.querySelector('#detail'),root=host.querySelector('.sample.live .sc')
 const find=q=>root.querySelector(q),check=(ok,message)=>{if(!ok)throw Error(id+' '+message)}
 check(matchMedia('(prefers-reduced-motion: reduce)').matches,'reduced motion setup')
 document.documentElement.dataset.motion='allow'
 await Promise.resolve()
 const speed=host.querySelector('[data-speed]')
 speed.value='0.25'
 for(const event of ['input','change'])speed.dispatchEvent(new Event(event,{bubbles:true}))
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
 if(['wave','marquee','gap-ring'].includes(id))check(root.dataset.step==='0','loop did not stop')
 if(['loader','shimmer'].includes(id))check(find('[aria-busy=true]'),'wait completed prematurely')
 host.querySelector('[data-reset],[data-reset-scene]').click()
}
module.exports={checkTimeline,checkReduction}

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
  const entries=await p.evaluate(()=>visible.map(({id})=>[id,skillArticles[id].cues.map(c=>c[0])]))
  assert.equal(entries.length,expected.categories.motion)
  for(const reducedMotion of ['no-preference','reduce']){
   await p.emulateMedia({reducedMotion})
   let count=0
   for(const [id,times] of entries){
    await p.evaluate(id=>openDetail(id,null,false),id)
    assert.deepEqual(await p.evaluate(checkTimeline,id),times,id+' cues')
    count+=times.length
   }
   await p.evaluate(()=>closeDetail(false))
   console.log(reducedMotion,entries.length,'motions,',count,'checkpoints and reverse seeks passed')
  }
  for(const id of ['spring','counter','progress','typing','wave','marquee','gap-ring','shimmer','loader','tile-wave','iso-blocks']){
   await p.evaluate(id=>openDetail(id,null,false),id)
   await p.evaluate(checkReduction,id)
  }
  await p.evaluate(()=>closeDetail(false))
  await p.emulateMedia({reducedMotion:'no-preference'})
  console.log('Reduced motion settles active controls without completing pending tasks')
  await p.click('[data-open-timing=spring]')
  const range=p.locator('#detail .timing-scrub input'),play=p.locator('#detail [data-clock-play]')
  const speed=p.locator('#detail [data-speed]')
  assert.equal(await range.inputValue(),'331')
  await range.press('ArrowRight')
  assert.equal(await range.inputValue(),'332')
  assert.equal(new URL(p.url()).hash,'#demo/spring')
  await range.press('End')
  assert.equal(await play.getAttribute('aria-label'),'重播时间轴')
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.waitForSelector('[data-clock-play]:disabled')
  await p.click('[data-cue="0"]')
  assert.match(await play.getAttribute('aria-label'),/静帧/)
  await range.press('ArrowRight')
  assert.equal(await range.inputValue(),'1')
  assert.equal(await p.evaluate(()=>document.querySelector('.timing-stage').getAnimations({subtree:true}).some(a=>a.playState==='running')),false)
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.waitForSelector('[data-clock-play]:enabled')
  // Use a manual clock so a slow rendering host cannot mask a jump when speed changes.
  await p.clock.install({time:new Date('2026-01-02T12:00:00Z')})
  await p.clock.pauseAt(new Date('2026-01-02T12:00:10Z'))
  const press=el=>el.evaluate(b=>b.click())
  await press(p.locator('[data-cue="0"]'))
  await speed.selectOption('0.5')
  await press(play);await p.clock.runFor(160)
  const half=Number(await range.inputValue())
  assert.ok(half>=70&&half<=90,'half speed '+half)
  await speed.selectOption('2');await p.clock.runFor(160)
  assert.ok(Math.abs(Number(await range.inputValue())-half-320)<3,'change speed in place')
  await press(play)
  const still=await range.inputValue()
  await p.clock.runFor(500)
  assert.equal(await range.inputValue(),still,'pause')
  await press(play);await p.clock.runFor(500)
  assert.equal(await range.inputValue(),'920','end')
  await press(play);await p.clock.runFor(80)
  assert.ok(Number(await range.inputValue())<200,'replay')
  await press(p.locator('#detail [data-skill]'))
  const held=await range.inputValue()
  await p.clock.runFor(300)
  assert.equal(await range.inputValue(),held,'pause under skill reader')
  await p.evaluate(()=>closeSkill(false))
  await press(p.locator('#detail [data-reset-scene]'))
  assert.equal(await p.locator('#detail .timing-stage').count(),0)
  assert.equal(await speed.inputValue(),'1')
  assert.equal(await p.locator('#detail .timing-panel').count(),1)
  await press(p.locator('#detail .spring-track'))
  await press(p.locator('#detail [data-timing]'))
  await press(p.locator('#detail [data-cue="0"]'))
  await press(p.locator('#detail [data-timing]'))
  assert.equal(await p.locator('#detail .spring-track').getAttribute('aria-pressed'),'false','original switch preserved')
  await p.close()
  console.log('Timing entry, keyboard, motion preference, speed, pause, replay and reset passed')
  const screen=await prep(browser,390,844,{},url+'#demo/pendulum')
  screen.on('pageerror',e=>errors.push(e.message))
  await screen.click('#detail [data-timing]')
  await screen.click('#detail [data-cue="1125"]')
  await screen.click('#detail [data-skill-cue]')
  assert.match(await screen.locator('#skill-reader .timing-stage').getAttribute('aria-label'),/1125 毫秒/)
  assert.equal(await screen.locator('[data-skill-frame="3"]:focus').count(),1)
  await screen.keyboard.press('Escape')
  await screen.waitForURL(url+'#demo/pendulum')
  assert.equal(await screen.locator('.timing-scrub input').inputValue(),'1125')
  await screen.evaluate(()=>document.querySelector('#detail').scrollTop=0)
  for(const [width,height] of [[320,568],[360,700],[390,844],[568,320],[844,390],[896,414],[740,950],[821,870],[1024,768],[1440,900]]){
   await screen.setViewportSize({width,height})
   const problems=await screen.evaluate(()=>{
    const result=[]
    for(const e of document.querySelectorAll('#detail,.d-meta,.timing-track,.timing-marks,[data-cue],.panel-actions,.panel-actions button'))
     if(e.scrollWidth>e.clientWidth+1)result.push([e.className,e.scrollWidth,e.clientWidth])
    const marks=document.querySelector('.timing-marks').getBoundingClientRect()
    const canvas=document.querySelector('.timing-stage').getBoundingClientRect()
    if(marks.bottom>innerHeight||canvas.top<0||canvas.width<190)result.push([marks.bottom,canvas.top,canvas.width])
    return result
   })
   assert.deepEqual(problems,[],width+' by '+height)
  }
  await screen.close()
  assert.deepEqual(errors,[])
  console.log('All five timing marks and preview visible from 320px to 1440px, including landscape')
 }finally{await browser.close()}
}
if(require.main===module)test().catch(e=>{console.error(e);process.exitCode=1})
