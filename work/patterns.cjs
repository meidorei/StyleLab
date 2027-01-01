// Each example uses the same registration, event handling, shapes and keyframes as its gallery entry.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {Script,runInNewContext}=require('node:vm')
const expected=require('./expected.cjs')
const read=file=>fs.readFileSync(path.join(__dirname,'src',file),'utf8').replaceAll('\r\n','\n')
const source=file=>read(file+'.js')
const styles=file=>read(file+'.css')
const controls='interactions/controls',gestures='interactions/gestures',loaders='interactions/loaders'
const escaped=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const count=expected.categories.motion+expected.categories.layout+expected.categories.ux
// One source of truth for the gallery scrubber, the portable player and the written checks.
const timings=new Map()
for(const line of read('skills/patterns/timing.txt').trim().split('\n')){
 if(!line||line.startsWith('#'))continue
 const [id,...points]=line.split('|')
 assert.ok(!timings.has(id)&&points.length>=3&&points.length<=5,id+' timing')
 let previous=-1
 const cues=points.map((value,index)=>{
  const [first,other,...rest]=value.split(' ~ ')
  assert.equal(rest.length,0,id+' variant count')
  const [,time,name,note]=first.match(/^(\d+) (\S+) (.+)$/)||[]
  assert.ok(note&&name.length<=4&&Number(time)>previous&&(index||time==='0'),id+' cue '+value)
  previous=Number(time)
  if(other===undefined)return [previous,name,note]
  const [,label,description]=other.match(/^(\S+) (.+)$/)||[]
  assert.ok(label&&label.length<=4&&description&&description!==note,id+' second cue '+value)
  return [previous,name,note,label,description]
 })
 timings.set(id,cues)
}
assert.equal(timings.size,expected.categories.motion)
const boundaries=new Map()
for(const line of read('skills/patterns/boundaries.txt').trim().split('\n')){
 if(!line||line.startsWith('#'))continue
 const [id,check,...rest]=line.split('|')
 assert.ok(id&&!boundaries.has(id)&&check&&check===check.trim()&&!rest.length,id+' boundary check')
 boundaries.set(id,check)
}
assert.equal(boundaries.size,count,'boundary checks')
assert.equal(new Set(boundaries.values()).size,count,'unique boundary checks')
const between=(text,start,end)=>{
 const i=text.indexOf(start),j=end?text.indexOf(end,i+1):text.length
 assert.ok(i>=0&&j>i,'Missing section '+start+' … '+end)
 return text.slice(i,j).trimEnd()
}
const lines=(raw,pattern)=>raw.split('\n').filter(line=>pattern.test(line)).join('\n')
const base=source('foundations'),scene=source('scenes'),app=source('app')
const helpers=new Map(),registry=new Map(),metadata=new Map(),geometry=new Map()
const kinetics='interactions/kinetics',tools='interactions/tools'
const files=['motion','layout','ux',controls,gestures,kinetics,tools]
function define(id,file,code){
 assert.ok(!registry.has(id),id)
 registry.set(id,{file,code})
}
// Top-level declarations and calls start at column zero in the study modules.
function collect(file,raw){
 const starts=[...raw.matchAll(/^(?:(?:const |(?:async )?function )(\w+)|(?:motion|kinetic|demo)\('([\w-]+)')/gm)]
 for(const [i,m] of starts.entries()){
  const body=raw.slice(m.index,starts[i+1]?.index).trim()
  if(m[2])define(m[2],file,body)
  else{
   assert.ok(!helpers.has(m[1]),'Duplicate helper '+m[1])
   helpers.set(m[1],body)
  }
 }
}
collect('buttons',between(base,'const fills','const systemMotion'))
collect('navigation',between(scene,'const arrowPair='))
collect('visual',lines(source('visual'),/^const journeys=/))
collect('time',lines(source('studio/shared'),/^const padNumber=/))
collect('ranges',between(source('studio/shared'),'function fieldRange','function productHTML'))
collect('art',between(source('library/materials'),'const artLabels','const photoSubjects'))
collect('rotary',between(base,'function bindRotary'))
for(const file of files)collect(file,source(file))
const materials=source('library/materials'),loaderJs=source(loaders)
collect('contrast',between(materials,'function luminance','function paintStyle'))
const loopData=runInNewContext(between(loaderJs,'const loaderStudies','function loaderResult')+'\n;({loaderStudies,loaderUsage})')
const loopScales=new Map()
for(const [,id,value] of styles(loaders).matchAll(/^(?:\.d-([\w-]+)\s+)?\.ml-figure \.ml-object\{scale:([\d.]+)/gm)){
 loopScales.set(id,Math.round(Number(value)*100))
}
const controlNames={motion:'动态效果',layout:'页面布局',ux:'交互体验'}
const categories={motion:'motion',layout:'layout',ux:'ux',[controls]:'ux',[gestures]:'ux',[loaders]:'motion',[kinetics]:'motion',[tools]:'ux'}
for(const file of ['catalog',controls,gestures]){
 for(const row of source(file).split('\n')){
  const [id,zh,en,desc,tip,uses,palette]=row.split('|')
  if(registry.has(id)&&palette)metadata.set(id,{id,zh,en,desc,tip,palette,uses})
 }
}
// The loop studies share one controller. Keep only the chosen job and its finished view.
const result=between(loaderJs,'function loaderResult','function runStudy')
const loopEffect=between(loaderJs,'const colors=','\n}').trimEnd()
for(const row of loopData.loaderStudies.trim().split('\n')){
 const [id,zh,en,desc,palette,parts]=row.split('|'),[ground,ink,accent]=palette.split(' ')
 const [use,icon,title,description,busy,done,receipt,art,kind,tip]=loopData.loaderUsage[id]
 metadata.set(id,{id,zh,en,desc,tip,palette,uses:use})
 const choices=result.split('\n')
 const branch=choices.find(l=>l.includes("if(kind==='"+kind+"')"))||
  choices.find(l=>l.startsWith(typeof art==='string'?' if(typeof art':' return '))
 assert.ok(branch?.includes('return '),kind)
 const data={id,use,icon,title,description,busy,done,receipt,art,kind,ground,ink,accent,count:Number(parts)}
 define(id,loaders,[
  'const {'+Object.keys(data).join(',')+'} = '+JSON.stringify(data,null,1)+';',
  'function loaderResult(){\n '+branch.slice(branch.indexOf('return '))+'\n}',
  between(loaderJs,'function runStudy','for(const row of loaderStudies'),
  loopEffect.replace('loaderResult(kind,art,title)','loaderResult()')
 ].join('\n'))
}
assert.equal(registry.size,count)
assert.equal(metadata.size,count)
// Reuse the gallery's memberships without changing the implementation format.
const indexCode=between(source('library/gallery'),'const patternTopics=','for(const [id,entry] of patternIndex)')
const gallery=runInNewContext(indexCode+'\n;patternIndex',loopData)
assert.equal(gallery.size,count,'gallery patterns')
for(const [id,{file}] of registry){
 const entry=gallery.get(id)
 assert.ok(entry?.category&&entry.topics[categories[file]],id+' missing gallery topic')
}
const cards=[...gallery.values()]
assert.equal(cards.filter(entry=>entry.secondary).length,expected.shared,'shared gallery cards')
for(const key of Object.keys(controlNames)){
 assert.equal(cards.filter(entry=>entry.category===key).length,expected.groups[key],key+' group')
 assert.equal(cards.filter(entry=>entry.topics[key]).length,expected.filters[key],key+' filter')
}
function galleryLabel(id){
 const {category,secondary}=gallery.get(id)
 return controlNames[category]+(secondary?' · '+controlNames[secondary]:'')
}
// Join the portable implementation brief to the exact example, independently of the file order.
function catalog(category,rows){
 const records=new Map(),unique=Array.from({length:5},()=>new Set())
 for(const [id,...fields] of rows){
  assert.ok(registry.has(id)&&!records.has(id),id+' pattern')
  assert.equal(categories[registry.get(id).file],category,id+' category')
  assert.equal(fields.length,unique.length,id+' pattern columns')
  fields.forEach((value,i)=>{
   assert.ok(value&&value.trim()===value&&!unique[i].has(value),id+' pattern field '+i)
   unique[i].add(value)
  })
  records.set(id,fields)
 }
 assert.equal(records.size,expected.categories[category],category+' patterns')
 return records
}
const referenceUses={
 geometry:'核对曲线与投影坐标',frames:'转换帧率、分段或定位',camera:'调整视角与图层遮挡',
 vector:'组织图层或接入外部动画',retarget:'保留改向前的位置与速度',export:'把当前画面保存为独立的 SVG 静帧',
 glass:'检查透明叠层或准备无滤镜版本',contrast:'校验实际背景上的文字和轮廓',color:'调整渐变色带或跨屏色差',
 paper:'处理印刷纹理、套色或导出',system:'映射现有设计系统的组件与状态',quiet:'精简信息或重排主次',
 shape:'校准异形轮廓与点击区域',signal:'控制辉光或改成静态提示',refraction:'控制折射边界与文字清晰度',
 'material-you':'跨平台适配动态配色和组件',
 spring:'调整回弹幅度或允许中途换向',reduce:'需要静态替代或暂停入口',timing:'处理重播、打断或计时漂移',
 gesture:'协调拖动、滚动与取消',transform:'校准旋转中心或裁切范围',scroll:'跟踪滚动位置或保留阅读锚点',
 data:'处理单位、缺失值或数字对齐',loading:'接入真实任务的完成与失败状态',loop:'控制多段循环的相位与停播',
 focus:'安排焦点或读屏顺序',progress:'把进度接入真实任务',nav:'保存选择或恢复返回位置',
 type:'更换字体或遇到长文本',pixel:'缩放像素图形',grid:'根据最小内容宽度设断点',
 split:'切换多栏和单栏',range:'设置步长、端点或键盘微调',flow:'内容增减影响阅读顺序',
 density:'窄屏需要兼顾密度与触控',media:'替换图片或调整裁切',input:'处理组词、校验与草稿',
 recovery:'设计撤销、重试或确认路径',async:'处理延迟、失败或乱序响应',choice:'确定选择范围和互斥规则',
 switch:'同步二态值与控件语义',palette:'适配深浅主题或语义色',light:'统一光源与按压层次'
}
function referenceWhen(key){
 assert.ok(referenceUses[key],'Missing usage for '+key)
 return referenceUses[key]+'时查'
}
function guidance(id,records,tips,title,scope,units){
 assert.ok(records.has(id),id+' implementation')
 const [structure,behavior,example,check,trial]=records.get(id)
 const {zh,en,palette}=metadata.get(id)
 const aliases=[zh,en].filter(label=>!title.split(' / ').includes(label))
 const trigger='「'+title+'」'+(aliases.length?'（图鉴名 '+aliases.join(' / ')+'）':'')
 const {file}=registry.get(id)
 const core=[],loop=file===loaders
 const cues=timings.get(id)
 let parameters=''
 assert.equal(!!cues,categories[registry.get(id).file]==='motion',id+' timing')
 assert.ok(boundaries.has(id),id+' boundary check')
 if(cues){
  // Read the displayed mode names from the registration so the controls and the copied text agree.
  const match=registry.get(id).code.match(/^kinetic\('[\w-]+',(\d+),[\d.]+,\['([^']+)','([^']+)'\]/)
  assert.equal(!!match,file===kinetics,id+' variant names')
  if(match)assert.equal(Number(match[1]),cues.at(-1)[0],id+' variant duration')
  const lines=cues.map(cue=>{
   assert.equal(cue.length,match?5:3,id+' cue descriptions')
   const [ms,name,note,other,description]=cue
   return '- '+ms+' ms · '+(match?'「'+match[2]+'」':'')+name+'　'+note+
    (match?' 「'+match[3]+'」'+other+'　'+description:'')
  })
  parameters='\n\n'+lines.join('\n')
 }
 let method=structure
 if(loop){
  const [ground,ink,accent]=palette.split(' ')
  const scale=loopScales.get(id)??loopScales.get(undefined)
  assert.ok(Number.isFinite(scale),id+' task scale')
  method+='背景 #'+ground+'，主形 #'+ink+'，点色 #'+accent+'。'
  core.push('## 播放与结果',
   '单看动效时在画布中央按原尺寸绘制。复现任务卡时，左侧区域为 41×43.6，图形缩至 '+scale+'% 并上移 3.5，右侧放状态、任务名和结果入口。',
   '示例从暂停开始。点按图形或用键盘切换播放与暂停，恢复时延续原相位。单独触发完成时停播并替换结果，重播回到等待态。接入真实任务后按请求状态启停，循环次数不代表进度。')
 }
 if(file===kinetics||file===tools){
  const coords='例图采用 640×400 的局部坐标。未标单位的长度按此换算，显示宽 320px 时 1 单位为 0.5px。标注为 cqw 的控件尺寸按容器宽度的百分比计算。'
  assert.ok(scope.startsWith(units))
  scope=coords+scope.slice(units.length)
 }
 if(file===kinetics){
  if(registry.get(id).code.includes('kAt('))scope+='分段平滑插值时，将该段已用时间除以段长并限制在 0 到 1，记为 u，取 u²×(3−2u)。线性段直接用 u。'
  core.push('## 保存与复用','离线示例右下角的版本名可切换版本并重播。「保存 SVG」导出当前可见的 640×400 矢量画面。移植时按业务选择版本，只有需要导出或对照时才保留这些控件。')
 }
 core.push('## 画布与适配',scope,'## 迁移示例',example)
 // Keep the motion recipe in the entry point even when references are not opened.
 const project=cues?['## 接入已有项目',tips[0],
  '沿用目标控件、配色和数据。下文的构图与尺寸供对照，按实际容器换算位移，保留运动方向与相对节奏。由业务状态决定结果，动画只负责呈现。'+
  (loop?'请求开始时启动循环，成功、失败或取消时停止。重试后忽略旧请求的回调。':'沿用原操作入口，重复触发时按下文规则接续或重播，避免重复提交。')]:[]
 const refs=[{key:'integration',heading:'接入项目时的取舍',when:'更换业务数据或控件结构时查',tips:cues?tips.slice(1):tips}]
 return {method,behavior:behavior+parameters,project,core,check,refs,trigger,trial,boundary:boundaries.get(id)}
}
function implementation(id){
 const {file,code}=registry.get(id)
 const chosen=new Set()
 function add(body){
  for(const word of body.match(/[A-Za-z_]\w*/g)||[]){
   if(chosen.has(word)||!helpers.has(word))continue
   // CSS class names, action names and drag callbacks can share names with other studies' helpers.
   if(['move','bars','panel'].includes(word)&&!body.includes(word+'('))continue
   if(word==='move'&&(file===gestures||file===kinetics)||word==='magnet'&&file!=='motion')continue
   chosen.add(word)
   add(helpers.get(word))
  }
 }
 add(code)
 if(file===kinetics)add('saveArtwork')
 const parts=[...helpers].filter(([key])=>chosen.has(key)).map(([,body])=>body)
 return [...parts,'',code].join('\n')
}

// A study's CSS starts with its root selector. These four start with a child instead.
const firstRule={parallax:'.sc .landscape{',reveal:'.reveal-base,',masonry:'.masonry-wall{',immersive:'.immersive-text{'}
const shared=new Map()
for(const file of files){
 const css=styles(file)
 const items=[...registry].filter(([,v])=>v.file===file).map(([id])=>id)
 const offsets=items.map(id=>{
  const rule=firstRule[id]||'.d-'+id+'{'
  const i=css.indexOf('\n'+rule)
  assert.ok(i>=0,'Missing CSS for '+id)
  return i+1
 })
 shared.set(file,css.slice(0,offsets[0]).trim())
 for(const [i,id] of items.entries()){
  const body=css.slice(offsets[i],offsets[i+1]).trim()
  assert.ok(body,id+' CSS order')
  geometry.set(id,body)
 }
}
const loaderCss=styles(loaders)
const sheetNames=['travel','records','goods','habitat','headphones']
const atlas=i=>sheetNames[Math.floor(i/4)]
const sheets={'leaf-tabs':['travel','habitat'],masonry:['travel','habitat']}
for(const [id,values] of Object.entries(loopData.loaderUsage)){
 const [art,kind]=values.slice(7)
 if(kind==='grid')sheets[id]=['records','habitat','travel']
 else if(!['route','pixel','schedule'].includes(kind)&&Number.isInteger(art))sheets[id]=[atlas(art)]
}
// Select the rules and animation definitions actually used by this loader.
function loopStyles(id){
 const kind=loopData.loaderUsage[id][8]
 const body=loaderCss.split('\n').filter(line=>{
  if(line.startsWith('@keyframes '))return false
  const owners=[...line.matchAll(/\.d-([\w-]+)\b/g)].map(m=>m[1])
  if(owners.length)return owners.includes(id)
  if(line.startsWith('[data-kind='))return line.startsWith('[data-kind='+kind+']')
  const result=line.match(/^\.ml-(grid|schedule|route|pixel|swatch)\b/)
  return !result||result[1]===kind
 }).join('\n')
 const frames=loaderCss.split('\n').filter(l=>l.startsWith('@keyframes ')&&body.includes(l.split(' ')[1].split('{')[0]))
 return body.trim()+'\n'+frames.join('\n')
}
const site=styles('site')
const commonCss=[
 between(site,':root{',':root[data-theme'),
 lines(styles('library/gallery'),/^:root\{/),
 between(site,'*{box-sizing','.skip:not(:focus)').split('.sr,')[0],
 lines(site,/^(?:\.sr,|input::placeholder)/),
 styles('scenes').trim()
].join('\n')
const rangeCss=styles('studio/controls')
const rangeRules=between(rangeCss,'.pd-range{','[data-look=contrast] .pd-range')+'\n'+between(rangeCss,'@media(forced-colors:active){','\n}')+'\n}'
const artRules=lines(styles('library/materials'),/^\.lab-art/)
function sheet(id,js,media){
 const {file}=registry.get(id)
 let css=commonCss
 if(!media.includes('travel'))css=css.split('\n').filter(l=>!l.startsWith('.sc .photo')&&!l.startsWith('.photo-0')).join('\n')
 if(media.length)css+='\n:root{'+media.map(name=>'--media-'+name+':url("'+name+'.webp");').join('')+'}'
 const rules=[]
 if(file===gestures)rules.push(shared.get(controls))
 if(file!==loaders)rules.push(shared.get(file))
 if(id==='compareSlider')rules.push(lines(geometry.get('split'),/^\.split-line/))
 if(id==='like')rules.push(lines(geometry.get('confetti'),/^\.sc i\.particle/))
 if(['masonry','cards','table'].includes(id))rules.push(lines(geometry.get('split'),/^\.d-masonry,/))
 if(id==='cards')rules.push(lines(geometry.get('masonry'),/^\.column-choice/))
 if(['chips','plane-send'].includes(id))rules.push(lines(geometry.get('strength'),/^\.mc-grade(?: button)?,/))
 if(['strength','chips'].includes(id))rules.push(lines(geometry.get('plane-send'),/^(?:\.mc-box .*\.mc-grade|\.mc-chips )/))
 if(id==='swipe')rules.push(lines(geometry.get('compareSlider'),/^(?:\.swipe-card>|\.dragging )/))
 if(id==='color')rules.push(lines(geometry.get('disclosure'),/^\.d-disclosure \.pd-range,/))
 const effect=file===loaders?loopStyles(id):geometry.get(id)
 if(file!==controls&&file!==gestures&&file!==loaders)rules.push(effect)
 if(js.includes('function artwork('))rules.push(artRules)
 if(js.includes('function styledRange('))rules.push(rangeRules)
 if(file===controls||file===gestures||file===loaders)rules.push(effect)
 // Split selector lists only when they consist entirely of per-study selectors.
 const local=rules.join('\n').split('\n').map(line=>{
  const list=line.match(/^((?:\.d-[^{}(),]+,)+\.d-[^{}(),]+)\{/)
  if(!list)return line
  const selected=list[1].split(',').filter(s=>s.match(/^\.d-([\w-]+)/)[1]===id)
  return selected.length?selected.join(',')+line.slice(list[1].length):''
 }).join('\n')
 return css+'\n\n/* '+id+' */\n'+local+'\n'
}

const lucidePath=path.join(path.dirname(process.execPath),'..','node_modules/lucide')
const lucide=require(lucidePath),license=fs.readFileSync(path.join(lucidePath,'LICENSE'),'utf8')
const template=read('skills/patterns/example.html')
const baseJS=[
 between(base,'const $ =','const categories'),
 between(base,'const systemMotion','const titleStar'),
 between(scene,'const demos=','const disconnect')
].join('\n')
const play=between(app,'function syncMotionPlayback','\ndocument.addEventListener')
const exampleTools='<button type="button" data-run>播放效果</button>'
// Keep width controls outside the canvas. Resizing should never reset a study.
function sizeExample(){
 const frame=$('#canvas'),slider=$('#example-range'),field=$('#example-width')
 let desired=null
 function fit(){
  const max=frame.clientWidth,min=Math.min(240,max)
  const width=Math.max(min,Math.min(max,desired??max))
  for(const el of [slider,field]){
   el.min=min;el.max=max;el.value=width
  }
  slider.setAttribute('aria-valuetext',width+' 像素')
  frame.style.setProperty('--example-width',width+'px')
 }
 slider.oninput=()=>{desired=slider.valueAsNumber;fit()}
 field.oninput=()=>{
  if(field.value&&field.validity.valid){desired=field.valueAsNumber;fit()}
 }
 field.onchange=()=>{
  desired=field.value?Math.round(field.valueAsNumber):null
  fit()
 }
 $('[data-fit]').onclick=()=>{desired=null;fit()}
 window.addEventListener('resize',fit)
 fit()
}
function script(id,category,effect){
 const icons={}
 const motion=category==='motion'
 for(const key of new Set((motion?effect+'\n'+play:effect).match(/\b[A-Z][a-zA-Z0-9]*\b/g))){
  if(Array.isArray(lucide[key]))icons[key]=lucide[key].map(([tag,attr])=>'<'+tag+' '+Object.entries(attr).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')
 }
 const js=[
  "'use strict';",
  Object.keys(icons).length?'// 本例所用图标。授权信息见本文件末尾。':'',
  'const icons='+JSON.stringify(icons,null,1)+';',
  '// 基础控件、画布和事件委托。每个画布单独持有状态与定时器。',
  baseJS,
  '// '+id+' · '+metadata.get(id).zh,
  effect,
  '// 挂载与重置',
  'const item='+JSON.stringify({id,zh:metadata.get(id).zh})+';',
  registry.get(id).file===kinetics?[
   "$('[data-output=svg]').addEventListener('click',()=>{",
   " const art=$('#mount .kx-visual svg');",
   " const xml=new XMLSerializer().serializeToString(art);",
   " saveArtwork(new Blob([xml],{type:'image/svg+xml'}),'stylelab-'+item.id+'.svg');",
   "});"
  ].join('\n'):'',
  "$('#mount').innerHTML=sample(item,true);",
  "const api=connect($('.sample.live'));",
  sizeExample.toString(),
  'sizeExample();',
  motion?play+'\n'+[
   "api.view.style.cursor='pointer';",
   "$('[data-run]').addEventListener('click',()=>playMotion(api));",
   "api.view.addEventListener('click',e=>{",
   " if(!e.defaultPrevented&&e.target.isConnected&&!e.target.closest('button,input,textarea,select,label,a,[data-act],[tabindex]'))playMotion(api);",
   '});'
  ].join('\n'):'',
  "$('[data-reset]').addEventListener('click',()=>api.reset());",
  "$('[data-motion-toggle]').addEventListener('click',e=>{",
  " const root=document.documentElement;",
  " if(root.dataset.motion==='allow')delete root.dataset.motion;else root.dataset.motion='allow';",
  " e.currentTarget.textContent=root.dataset.motion==='allow'?'恢复减少动态效果':'仅在本页开启动效';",
  '});',
  "window.addEventListener('pagehide',e=>{if(!e.persisted)api.destroy()});",
  Object.keys(icons).length?'/* Lucide\n'+license+'\n*/':''
 ].filter(Boolean).join('\n')+'\n'
 new Script(js,{filename:id+'/effect.js'})
 return js
}
function assets(id,category,title,trial){
 const data=metadata.get(id)
 const effect=implementation(id)
 const js=script(id,category,effect)
 const media=sheets[id]||(/\bphoto\(/.test(effect)?['travel']:[])
 const css=sheet(id,js,media)
 const snapshot=registry.get(id).file===kinetics?'<button type="button" data-output="svg">保存 SVG</button>':''
 const tools=category==='motion'?exampleTools+snapshot:'<span class="tip">本地演示 · 可随时重置</span>'
 const review=category==='motion'?'':'<p><b>复现检查</b>'+escaped(trial)+'</p>'
 const fields={...data,kind:galleryLabel(id),title,tools,review}
 const html=template.replace(/\{\{(\w+)\}\}/g,(_,key)=>key==='tools'||key==='review'?fields[key]:escaped(fields[key]))
 const docs={'assets/example.html':html,'assets/effect.css':css,'assets/effect.js':js}
 for(const name of media)docs['assets/'+name+'.webp']=fs.readFileSync(path.join(__dirname,'src/media',name+'.webp'))
 const links=[
  '- 用浏览器打开[离线示例](assets/example.html)，保留同目录文件。'+(category==='motion'?'点「播放效果」观察变化。连续触发后点重置，确认画面回到初态。':'调节画布宽度，按上面的操作检查效果，再点重置。'),
  '- 对照尺寸、颜色、选择器与过渡时查[效果样式](assets/effect.css)。',
  '- 核对结构与事件时查[实现源码](assets/effect.js)，搜索「'+id+' · '+data.zh+'」。替换演示数据，保留目标项目的状态来源。'
 ]
 if(media.length)links.push('- 使用示例图片时一并保留 '+media.map(name=>'['+name+'](assets/'+name+'.webp)').join('、')+'。')
 return {docs,links}
}
module.exports={assets,catalog,guidance,referenceWhen,galleryLabel}
