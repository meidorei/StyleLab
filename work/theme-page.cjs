// Package the guide's default product as an editable page. Only the chosen scene,
// its local images and its icon paths travel with a skill. No gallery or router.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {Script,runInNewContext}=require('node:vm')
const root=path.join(__dirname,'src')
const bytes=name=>fs.readFileSync(path.join(root,name))
const read=name=>bytes(name).toString('utf8').replaceAll('\r\n','\n')
const source=name=>read(name+'.js')
const css=name=>read(name+'.css')
function part(text,start,end){
 const a=start?text.indexOf(start):0,b=end?text.indexOf(end,a+1):text.length
 assert.ok(a>=0&&b>a,'Missing page section '+start+' … '+end)
 return text.slice(a,b).trimEnd()
}
const base=source('foundations'),guide=source('library/study'),shared=source('studio/shared')
const presets=source('library/presets'),tasks=source('lab'),materials=source('library/materials')
const art=source('studio/illustrations'),print=source('studio/print'),play=source('studio/play')
const posts=source('studio/feed'),workspace=source('studio/workspace'),posters=source('studio/posters')
const media=source('studio/sound')
// A guide-only application carries its own layout, model and just its own image sheets.
const [commonCSS,...caseSheets]=css('instances/pages').split(/^\/\* Instance: /m)
const caseCSS=new Map(caseSheets.map(block=>[block.split(' ')[0],block.slice(block.indexOf('*/')+2)]))
const [caseTools,...specificPages]=source('instances/individual').split(/^\/\/ Instance: /m)
const [gestureCSS,...specificSheets]=css('instances/individual').split(/^\/\* Instance: /m)
for(const block of specificSheets)caseCSS.set(block.split(' ')[0],gestureCSS+block.slice(block.indexOf('*/')+2))
// The rehearsal desk reuses the physical dial and needle without the room layout.
const equipment=css('studio/equipment')
if(caseCSS.has('skeuo-dark'))caseCSS.set('skeuo-dark',[
 part(equipment,'.lamp-dimmer{',':is([data-design=skeuo],[data-design=skeuo-dark],[data-design=metal]) .with-dimmer'),
 part(equipment,'.lamp-meter{','[data-design=skeuo-dark] .pd-lamp:before'),
 part(equipment,'@media (prefers-reduced-motion:no-preference){','@container product'),
 caseCSS.get('skeuo-dark')
].join('\n'))
const [guideDefaults,...guideSheets]=css('instances/editions').split(/^\/\* Guide: /m)
const guideCSS=new Map(guideSheets
 .map(block=>[block.split(' ')[0],block.slice(block.indexOf('*/')+2)]))
const applications=new Map()
for(const block of source('instances/pages').split(/^\/\/ Instance: /m).slice(1).concat(specificPages)){
 const [id,media='']=block.split('\n')[0].split('|')
 const script=block.slice(block.indexOf('\n')+1)
 assert.ok(caseCSS.has(id)&&!applications.has(id),id)
 applications.set(id,{script,media,individual:specificPages.includes(block)})
}
const start=runInNewContext(presets+'\n;sceneSamples')
const portraits=part(art,'const portraits','function cardEngraving')
const prints=part(posters,'function posterSeries','const posterFamilies')+'\n'+part(art,'function exhibitionArt','function quizArt')
const titleData=part(print,'const fieldNotes','const journalQuotes')
const copy=part(source('app'),'async function copyText','// Record the guide')
 .replace('(skillReader.open?skillReader:detail.open?detail:document.body)','document.body')
const notice="let noticeTimer;\nfunction notify(text){\n  const node=$('#feedback');node.textContent=text;clearTimeout(noticeTimer);\n  noticeTimer=setTimeout(()=>node.textContent='',2200);\n}"
const swatches=part(guide,'const roleNames','function studyApplication')
const message=part(posts,'function messageTime','function postConversation')
const assistant=runInNewContext(part(posts,'const isAssistant=','const isChannel=')+'\n;isAssistant')
// Links out to other studio scenes become local references in the standalone chat.
function chat(){
 return [
  message,portraits,prints,part(print,'const exhibitions','function exhibitionTabs'),
  part(guide,'const typeSamples','function measureType'),part(guide,'function typeCSS','// Brackets'),
  source('skills/page-chat'),
  part(posts,'const chatRooms','function chatDestination')
   .replace("'打开'+scenes[suggestedScene(item)][0]","'查看迁移示例'")
   .replace(",plan=sessions.get('tickets')?.plans[0],ticket=plan?.ticket","")
   .replace("ticket?.time??plan?.time??1","s.visitTime??1")
   .replace("plan?.editing?'继续改签':ticket?'查看票面':'选场次'","'选场次'"),
  part(posts,'function roomLinks',"if(op==='try'||op==='share')"),
  "    if(op==='try'||op==='share'){showAttachment(op==='try'?op:k,s,root);return false}",
  part(posts,"if(op==='meeting')")
   .replace('{museum:s.museum}','{museum:s.museum,visitTime:s.visitTime}')
   .replace('if(n===1)s.museum=false;', 'if(n===1){s.museum=false;s.visitTime=1}')
 ].join('\n')
}
const scenes={
 journal:['print','travel habitat',part(art,'function journalSeal'),part(print,'const fieldNotes','const readerBooks')],
 books:['print','travel habitat',part(print,'const readerBooks','const exhibitions')],
 tickets:['print','',prints,part(print,'const exhibitions')],
 shop:['shop','goods headphones',part(art,'function parcelMark','function journalSeal'),source('studio/shop')],
 sound:['sound','travel records',part(base,'function bindRotary'),portraits,part(media,'const songs','const shorts')],
 cinema:['sound','travel records goods habitat headphones',part(media,'const songs','const passageNames'),part(media,'function saveTimedNote',"product('sound'"),part(media,'const shorts')],
 feed:['feed','travel habitat',portraits,part(posts,'const feedNames','const chatRooms')],
 chat:['feed','travel',chat()],
 notes:['workspace','travel habitat',titleData,part(workspace,'const noteSeeds','function posterSample')],
 canvas:['workspace','',posters,part(workspace,'function posterSample')],
 report:['metrics','',source('studio/metrics')],
 wallet:['wallet','',part(art,'function cardEngraving','function parcelMark'),source('studio/wallet')],
 guide:['play','',part(play,'const guides','const lighting')],
 home:['play','',part(base,'function bindRotary'),part(source('scenes'),'function dragStudy('),part(play,'const lighting','const rounds')],
 quiz:['play','travel records',part(source('visual'),'function pixelTown',"demo('pixel'"),part(source('visual'),'function smile','const blackStar'),part(art,'function quizArt','const portraits'),part(play,'const rounds')],
 tasks:['lab','',tasks.replace("const labHost=$('#lab');\nfor(const host of [labHost,$('#detail')])", "for(const host of [productHost()])")
  .replace("$('.lab-window',productHost())","productHost()").replace('if(studyItem)syncAnnotations();','')]
}
// Keep only the selected interactive illustration and its product model in the ZIP.
const [exhibitTools,...editions]=source('studio/objects').split(/^\/\/ Exhibit: /m)
const drawing=source('visual')
const subjectArt={
 balance:part(drawing,'const trendPaths=',"demo('dark'"),
 tea:part(drawing,'function herbBranch',"demo('organic'"),
 valley:part(drawing,'function paperForest','// Drag changes'),
 layers:part(drawing,'function slab','// The artwork advances'),
 bang:part(drawing,'function burstPath','function smile'),
 scrolls:part(drawing,'const inkScrolls=',"demo('ink'"),
 folders:part(drawing,'const folderSets=',"demo('fluent'")
}

const caseArt={
 'finance-terminal':part(source('studio/metrics'),'function metricSparkline','function metricPreview'),
 claude:[notice,copy].join('\n'),
 vscode:[titleData,part(workspace,'const noteSeeds','const noteName'),notice,copy].join('\n'),
 'skeuo-dark':[part(base,'function bindRotary'),part(play,'const lighting','const roomNames'),
  part(play,'const lampNames','function remainingLight'),part(play,'function lightMeter','function roomPalette')].join('\n'),
 'japan-edit':part(print,'const kyotoWalk','function journalIssue'),
 organic:subjectArt.tea,
 weibo:part(posts,'const postFeed','// Keep a question')+part(posts,'const postTopics','const postDetails')+part(posts,'const postReplies','function messageTime')+'\n'+part(art,'const portraits','function cardEngraving'),
 reddit:part(posts,'const postFeed','// Keep a question')+part(posts,'const postReplies','function messageTime'),
 candy:part(source('library/cover-art'),'function festivalStar','function billingCover'),
 ink:subjectArt.scrolls,paper:subjectArt.valley,
 uber:part(play,'const guides','const routeIcon'),
 'swiss-edit':part(source('studio/objects'),'const spreads=',"exhibit('issue'")
}
for(const [id,scene] of Object.entries({german:'radio',clay:'weather'})){
 const block=editions.find(b=>b.startsWith(scene+'\n'))
 caseArt[id]=part(exhibitTools,'const exSvg','const exTitle')+'\n'+block.slice(block.indexOf('\n')+1,block.indexOf('exhibit('))
}
const [subjectTools,...subjects]=source('studio/subjects').split(/^\/\/ Exhibit: /m)
for(const section of subjects){
 const key=section.split('\n',1)[0]
 scenes[key]=['subjects','',exhibitTools,subjectTools,subjectArt[key]||'',section.slice(section.indexOf('\n')+1)]
}
for(const section of editions){
 const [key,images='']=section.split('\n',1)[0].split('|')
 scenes[key]=['objects',images,exhibitTools,section.slice(section.indexOf('\n')+1)]
}
const site=part(css('site'),':root{','.skip:focus').replace('scrollbar-gutter:stable','scrollbar-gutter:auto')
const reduce=part(css('scenes'),'@media(prefers-reduced-motion:reduce)')
// A dedicated page omits the studio widgets but inherits their generic
// disabled state before applying its own control styles.
const disabledButton=part(css('studio/controls'),'.pd-app button:disabled:', '\n')
const panel=part(css('library/study'),'.study-stage .pd-frame{','.study-stage [data-marked]')
const layouts=css('lab')
const backdrops=css('studio/backdrops').replace(/\/\*[\s\S]*?\*\//g,'')
const styles=new Map()
for(const [scene,[section]] of Object.entries(scenes)){
 const sheets=section==='lab'?[layouts,css('library/materials'),part(css('studio/shell'),'.extended-task{','@media(max-height:815px)')]:
  ['library/materials','studio/shared','studio/controls',...(section==='subjects'?['studio/objects']:[]),'studio/'+section,...(scene==='home'?['studio/equipment']:[]),'studio/variants','studio/editions'].map(css)
 const avatar=scene==='sound'?part(css('studio/feed'),'.pd-avatar{','\n'):''
 styles.set(scene,[site,avatar,...sheets,panel,reduce].join('\n').replace(/\/\*[\s\S]*?\*\//g,''))
}
// Leave complex selectors intact. A simple rule restricted to other skins
// cannot apply here. Keep container queries, pseudo states and source order.
function pageCSS({scene,id,look,night,art,vars},images){
 const tags={design:id,skin:id,look,tone:night?'night':'day'}
 const layers=vars['backdrop-layer']?'\n'+backdrops:''
 const baseCSS=caseCSS.has(id)?[site,css('library/materials'),css('studio/shared'),disabledButton,panel,commonCSS,caseCSS.get(id),reduce].join('\n'):styles.get(scene)
 const body=(baseCSS+layers+guideDefaults+(guideCSS.get(id)||'')).replace(/([^{}]+)\{([^{}]*)\}/g,(rule,selector)=>{
  if(selector.includes(':not('))return rule
  const names=[...selector.matchAll(/\[data-(look|tone|design|skin)=([\w-]+)\]/g)]
  if(names.length&&!names.some(([,k,v])=>tags[k]===v)&&!selector.replace(/:is\([^()]+\)/g,'').includes(','))return ''
  return rule
 }).replace(/\n\s*\n/g,'\n').trim()
 const urls=images.map(name=>'  --media-'+name+':url("'+(name===art?'backdrop':name)+'.webp");')
 return [
  '/* 场景样式。页面色板在 page.js 开头。局部组件请用 theme.css。 */',
  ...(urls.length?[':root{\n'+urls.join('\n')+'\n}']:[]),
  body,
  scene==='chat'?'.pd-app .chat-attachment{margin:auto;max-width:min(420px,100% - 36px);color:var(--pen);padding:20px}.chat-attachment::backdrop{background:#0008}.chat-attachment p{margin:14px 0;line-height:1.8}.chat-attachment [role=group]{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px}.chat-attachment button[aria-pressed=true]{background:var(--signal);color:var(--on-signal)}':'',
  'main > :is(.product-shell,.task-product){display:grid;grid-template-columns:minmax(0,1fr);align-items:center;min-height:100svh}',
  '#feedback:not(:empty){position:fixed;z-index:10;inset:auto 12px 18px;width:fit-content;margin:auto;padding:10px 18px;border-radius:9px;background:#16161a;color:white;font-size:14px;pointer-events:none}',''
 ].join('\n')
}

const toolkit=[
 part(base,'const $ =','const categories'),part(base,'const fills','const btn'),part(base,'const sv','const titleStar'),
 part(materials,'function luminance','const artLabels'),swatches,
 "const productHost=()=>document.querySelector('main'),currentStyle=()=>studyItem,activeScene=()=>studyItem.design.scene;",
 notice,copy,
 part(shared,'function revealProductChange','const guide=target.closest'),
 '  const top=14,bottom=innerHeight-16;',
 part(shared,'const box=target.getBoundingClientRect();','const productResults').replace('(guide||window).scrollBy','window.scrollBy')
].join('\n')
const model=[
 part(presets,'function initialProduct','// Most classic'),part(presets,'const barPreview'),
 'const products=new Map(),sessions=new Map(),labState={motion:"none"};',
 part(shared,'function product(','function revealProductChange')
  .replace("if(key==='tasks')return taskPreview();",'').replace('if(studyItem)syncAnnotations();',''),
 part(shared,'const productResults=','for(const host of').replace('if(!root||root.dataset.case)return;','if(!root)return;'),
 "for(const type of ['click','input','submit'])productHost().addEventListener(type,handleProductEvent);",
 "window.addEventListener('pagehide',stopProduct);",
 "window.addEventListener('pageshow',event=>{if(event.persisted)mountProduct()});"
].join('\n')
const iconsPath=path.join(path.dirname(process.execPath),'..','node_modules','lucide')
const lucide=require(iconsPath),license=fs.readFileSync(path.join(iconsPath,'LICENSE'),'utf8')
function iconCode(code){
 const shapes={}
 const used=new Set([...code.matchAll(/['"]([A-Z][a-zA-Z0-9]*)['"]/g)].map(m=>m[1]))
 for(const key of used){
  const icon=lucide[key]
  if(Array.isArray(icon))shapes[key]=icon.map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')
 }
 return '/* Lucide\n'+license+'*/\nconst icons='+JSON.stringify(shapes,null,1)+';'
}
const attachments=runInNewContext(part(print,'const fieldNotes','function savedArticles')+'\n'+part(play,'const guides','const routeLegs')+
 '\n;({journal:[fieldNotes[1][1],fieldNotes[1][5],journalDetails[1],fieldNotes[1][6]],guide:[guides[0][0],guides[0][1],...routeSteps[0]]})')
const classicNames=new Map([...source('catalog').matchAll(/^([\w-]+)\|([^|\n]+)\|/gm)].map(([,id,title])=>[id,title]))
const itemFor=({id,zh,scene,look,colors,original})=>({id,zh:zh||classicNames.get(id),design:{scene,treatment:look,colors,original}})
function pageScript(style,all,registry,images){
 const {scene,id,notes}=style
 if(applications.has(id)){
  const illustration=applications.get(id).individual?caseTools+'\n'+(caseArt[id]||''):applications.get(id).script.includes('quizArt(')?
   part(art,'function quizArt','const portraits').replace('byId.get(id)?.design?.treatment','studyItem.design.treatment'):
   id==='pixel'?part(drawing,'function pixelTown',"demo('pixel'"):caseArt[id]||''
  const code=["'use strict';",'const studyItem='+JSON.stringify(itemFor(style),null,2)+';',
   part(base,'const $ =','const categories'),part(materials,'function luminance','const artLabels'),
   images.length?part(materials,'const artLabels','function colorStrip'):'',
   ...(illustration?[part(base,'const fills','const btn'),part(base,'const sv','const titleStar'),illustration]:[]),
   'const sessions=new Map();',source('instances/core'),
   id==='contrast'?part(print,'const readerBooks','// The binding follows'):'',
   applications.get(id).script].join('\n')
  const result=[code,iconCode(code),"$('main').innerHTML=instanceHTML(studyItem);","mountInstance($('.pd-app'));",''].join('\n')
  new Script(result,{filename:id+'/assets/page.js'})
  return result
 }
 const [,,...logic]=scenes[scene]
 const items=[itemFor(style)]
 if(scene==='tasks'){
  const pairs=runInNewContext('('+part(tasks,'const partner={','}[item.id]').slice('const partner='.length)+'})')
  items.push(itemFor(all.get(pairs[id])))
 }
 const labels={[scene]:[registry[scene][0]]}
 if(scene==='chat')labels[notes.other]=[registry[notes.other][0]]
 const code=[
  "'use strict';",
  scene==='tasks'?'// 页面色板。任务数据见 labState，布局和事件见 taskPreview 及下方的事件监听。':'// 页面色板。下方的 product() 定义数据、渲染与交互。',
  'const studyItem='+JSON.stringify(items[0],null,2)+';',
  'const byId=new Map([[studyItem.id,studyItem]'+(items[1]?',['+JSON.stringify(items[1].id)+','+JSON.stringify(items[1])+']':'')+']);',
  'const scenes='+JSON.stringify(labels)+';',
  scene==='tasks'?'':'const previewIndex=()=>'+(start[scene].start[id]??0)+';',
  scene==='report'?'':'const splitReports=new Set();',
  scene==='chat'?'const styleNotes=new Map([[studyItem.id,'+JSON.stringify(notes)+']]),attachments='+JSON.stringify({...attachments,try:[registry[notes.other][0],notes.transfer,style.example]})+';':'',
  toolkit,images.length?part(materials,'const artLabels','function colorStrip'):'',
  scene==='tasks'?'':model,...logic,...(id==='atlassian'?[source('instances/board')]:[])
 ].join('\n')
 const main=scene==='tasks'?'replaceLabProduct(null,false);':'productHost().innerHTML=productHTML();\nmountProduct();'
 const result=[code,iconCode(code),main,''].join('\n')
 new Script(result,{filename:id+'/assets/page.js'})
 return result
}
function pageAssets(style,all,registry){
 const {id,scene,art}=style
 const images=scene==='chat'&&assistant(itemFor(style))?[]:(applications.get(id)?.media??scenes[scene][1]).split(' ').filter(Boolean)
 if(art&&!images.includes(art))images.push(art)
 const title=itemFor(style).zh+' · '+(style.notes.title||registry[scene][0])
 assert.ok(!/[<>&]|undefined/.test(title),id)
 const docs={
  'assets/page.html':[
   '<!doctype html>','<html lang="zh-CN">','<head>','  <meta charset="utf-8">',
   '  <meta name="viewport" content="width=device-width,initial-scale=1">',
   '  <title>'+title+'</title>','  <link rel="stylesheet" href="page.css">','  <script src="page.js" defer></script>','</head>',
   '<body>','  <main class="lab-window study-stage" aria-label="'+title+'"></main>',
   '  <div id="feedback" role="status"></div>','  <noscript>请启用 JavaScript 以显示和操作此页面。</noscript>','</body>','</html>',''
  ].join('\n'),
  'assets/page.css':pageCSS(style,images),'assets/page.js':pageScript(style,all,registry,images)
 }
 for(const name of images)if(name!==art)docs['assets/'+name+'.webp']=bytes('media/'+name+'.webp')
 return docs
}
module.exports={pageAssets}
