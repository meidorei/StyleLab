// A skill is compiled once. Its plain Markdown is also the offline reader's data.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const theme=require('./theme.cjs')
const patterns=require('./patterns.cjs')
const JSZip=require(path.join(path.dirname(process.execPath),'..','node_modules','jszip'))
const expected=require('./expected.cjs')
const read=file=>fs.readFileSync(path.join(__dirname,'src',file),'utf8')
const units='图鉴画布宽 100、高 62.5，比例为 8∶5。未标单位的长度以画布宽度的 1%（1cqw）计，宽 400px 时每单位为 4px。尺寸按宽×高，双值内外边距按上下×左右。'
const slugFor=id=>id.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())
const sections={
 visual:['视觉风格','层次与构图','材质、文字与状态','先确定用户要完成的动作和第一眼要看到的内容。用目标项目已有的控件与数据替换下文示例，保留操作习惯。局部请求只改相关组件。做整套主题时，先用一屏真实内容校准层级、字阶与材质。'],
 motion:['动态效果','画面与起点','动效参数',units+'时刻从触发算起，按 1 倍速标注，元素序号从 0 开始。减少动效时直接呈现结果或静态等待提示，保留键盘操作。重置时停止旧动画与计时，卸载时同时解绑监听器。下载包的 effect.js 依赖演示页控件，effect.css 含整页样式。接入时只提取所需的绘制与时序逻辑，把选择器和样式限制在组件内。'],
 layout:['页面布局','区域与尺寸','重排与操作',units+'复现图鉴时保留画布比例。移植时用真实标题、最长数值和主要操作测量每区最小宽度，连同间距一起决定换栏位置。按内容排出阅读顺序，再安排跨栏和折叠。'],
 ux:['交互体验','控件与初态','事件与状态',units+'接入已有控件时沿用它的语义和数据来源。把操作阈值换算到实际命中区域，区分预览、确认与取消。减少动效时仍要看得出当前值和操作结果。']
}
const sources=['classics','movements','products','finishes','editions']
// Copied text has no local assets. Use the public demo ID for navigation and the file slug for downloads.
const gallery='https://meidorei.github.io/StyleLab/'
const compareByCategory={
 visual:'对照宽屏和窄屏的主次比例、字阶、材质与重排方式。换成目标项目的内容，保留各页一致的视觉层级。',
 motion:'观察起点、运动轨迹、节奏和停点，再触发一次检查重播或中断效果。',
 layout:'对照宽窄两种状态，检查列数、间距、内容取舍和阅读顺序。用目标项目的内容复测临界宽度。',
 ux:'操作控件，核对触发条件、过程反馈与最终状态。按本文列出的边界情况复测取消和恢复。'
}
function promptReference(id,slug,category){
 const links=['[在线示例]('+gallery+'#demo/'+id+')']
 if(category==='visual'){
  const previews=gallery+'work/src/skills/previews/'
  links.push('[宽屏参考图]('+previews+id+'.webp)','[窄屏参考图]('+previews+'mobile/'+id+'.webp)')
 }else links.push('[示例源码（ZIP）]('+gallery+'skills/'+slug+'.zip)')
 return ['## 图鉴对照（可选）',links.join(' · '),
  (category==='visual'?'如能浏览网页，先打开在线示例。':'如能浏览网页，可在实现后对照在线示例。')+compareByCategory[category]+'无法访问链接时，直接按本文规范实现和验收。']
}
function rows(file){
 return read('skills/'+file+'.txt').trim().split(/\r?\n/).filter(row=>row&&row[0]!=='#').map(row=>row.split('|'))
}
function documents(referenceOnly=false){
 const themes=theme.catalog(sources,rows('themes'),rows('composition')),references=new Map(),skills=new Map(),names=new Set()
 const feedback=new Map()
 for(const [id,note,...rest] of rows('feedback')){
  assert.ok(themes.has(id)&&!feedback.has(id)&&note&&note.trim()===note&&!rest.length,id+' feedback')
  feedback.set(id,note)
 }
 assert.equal(new Set(feedback.values()).size,expected.categories.visual,'unique visual feedback')
 const thumbnails=new Map()
 for(const [id,note,...rest] of rows('thumbnails')){
  assert.ok(id&&!thumbnails.has(id)&&note&&note.trim()===note&&!rest.length,id+' thumbnail guidance')
  thumbnails.set(id,note)
 }
 assert.equal(thumbnails.size,expected.total,'thumbnail count')
 assert.equal(new Set(thumbnails.values()).size,expected.total,'unique thumbnail guidance')
 for(const [key,heading,...tips] of rows('references')){
  assert.ok(/^[a-z-]+$/.test(key)&&!references.has(key)&&heading&&tips.length>=2&&tips.every(Boolean),key)
  references.set(key,{heading,tips})
 }
 for(const [category,[kind,first,second,scope]] of Object.entries(sections)){
  const records=rows(category)
  const specs=category==='visual'?null:patterns.catalog(category,rows('patterns/'+category))
  assert.equal(records.length,expected.categories[category],category)
  for(const fields of records){
   const [id,topic,title,intent,method,behavior,check]=fields
   const slug=slugFor(id)
   const name='stylelab-'+slug
   assert.ok(thumbnails.has(id),id+' missing thumbnail guidance')
   assert.ok(fields.length===7&&fields.every(x=>x.trim()===x&&x.length),id+' fields')
   assert.ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)&&name.length<64&&!names.has(name),id)
   names.add(name)
   const refs=topic.split(' ').map(key=>{
    assert.ok(references.has(key),id+' reference '+key)
    return {key,...references.get(key),when:patterns.referenceWhen(key)}
   })
   const style=themes.get(id)
   assert.equal(!!style,category==='visual',id+' design')
   const extra=style?theme.guidance(style,referenceOnly):patterns.guidance(id,specs,[method,behavior,check],title,scope,units)
   const assets=referenceOnly?null:style?theme.assets(style,title,themes):patterns.assets(id,category,title,extra.trial)
   refs.unshift(...extra.refs)
   assert.equal(new Set(refs.map(r=>r.key)).size,refs.length,id+' references')
   const core=[
    '# '+title,intent,style?scope:extra.trial,
    ...(extra.project||[]),
    '## '+first,style?method:extra.method,
    '## '+second,style?behavior:extra.behavior,
    ...(style?['## 交互反馈示例',feedback.get(id)]:[]),
    '## 缩略预览',thumbnails.get(id),
    ...extra.core,
    '## 验收',style?check:extra.check,
    ...(extra.boundary?['## 迁移后复测',extra.boundary]:[]),
    ...(style?['用目标内容在宽屏和窄屏各走一次主要流程。停在操作前、处理中和结果出现后，核对主次顺序、焦点与反馈。关闭动效后再试一次，确认仍能辨认结果、处理错误并接着操作。说明实际验证的范围。']:[])
   ]
   const description=style?'当用户指定「'+title+'」或明确要求相应视觉语言时，用于整套界面主题、组件实现与风格评审。'+intent:
     '实现、移植或调试'+extra.trigger+'。'+intent
   const links=[...(assets?.links||[]),...refs.map(r=>'- '+(r.when||'')+'['+r.heading+'](references/'+r.key+'.md)')]
   const content=[
    '---','name: '+name,'description: '+JSON.stringify(description),'---','',
    [...core,'## 按需查阅',links.join('\n')].join('\n\n'),''
   ].join('\n')
   const summary=kind+(style?'的设计、实现与评审。':'。')+intent
   assert.ok([...summary].length>=25&&[...summary].length<=64,id+' summary length '+summary.length)
   const files={
    'SKILL.md':content,
    'agents/openai.yaml':'interface:\n  display_name: '+JSON.stringify(title)+'\n  short_description: '+JSON.stringify(summary)+'\n'
   }
   const article=[...core]
   for(const {key,heading,tips} of refs){
    const list=tips.map(t=>'- '+t).join('\n')
    files['references/'+key+'.md']='# '+heading+'\n\n'+list+'\n'
    article.push('## '+heading,list)
   }
   article.push(...promptReference(id,slug,category))
   if(assets)Object.assign(files,assets.docs)
   skills.set(id,{name,slug,files,markdown:article.join('\n\n')+'\n'})
  }
 }
 assert.equal(skills.size,expected.total)
 return skills
}
async function addSkills(files,referenceOnly=false){
 const articles={}
 for(const [id,{name,slug,files:docs,markdown}] of documents(referenceOnly)){
  articles[id]={slug,markdown}
  if(referenceOnly)continue
  const zip=new JSZip()
  for(const [relative,body] of Object.entries(docs)){
   // Stable dates avoid changing unrelated archives on every build.
   zip.file(name+'/'+relative,body,{date:new Date('2000-01-01T00:00:00Z'),createFolders:false})
  }
  files.set('skills/'+slug+'.md',markdown)
  files.set('skills/'+slug+'.zip',await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
 }
 files.set('js/skills/content.js','// Generated by work/skills.cjs from work/src/skills.\nconst skillArticles='+JSON.stringify(articles,null,1)+';\n')
 files.set('.nojekyll','')
 return referenceOnly?1:2*Object.keys(articles).length+1
}
module.exports={documents,addSkills}

// Optional distribution of the checked individual skills, without a second layer of ZIP files.
async function packSkills(visual){
 const bundle=new JSZip()
 const categories=visual?['visual']:['motion','layout','ux']
 let count=0
 for(const [id] of categories.flatMap(rows)){
  const slug=slugFor(id),filename='skills/'+slug+'.zip'
  const original=fs.readFileSync(path.join(__dirname,'..',filename))
  assert.ok(original.equals(fs.readFileSync(path.join(__dirname,'source-bundle/StyleLab',filename))),id+' preview differs from staging')
  const skill=await JSZip.loadAsync(original,{checkCRC32:true})
  for(const entry of Object.values(skill.files)){
   assert.ok(entry.name.startsWith('stylelab-'+slug+'/')&&entry.unsafeOriginalName===entry.name&&!entry.name.includes('..'),entry.name)
   assert.ok(!bundle.file(entry.name),entry.name)
   bundle.file(entry.name,await entry.async('nodebuffer'),{date:entry.date,createFolders:false})
  }
  assert.ok(bundle.file('stylelab-'+slug+'/SKILL.md'),id)
  count++
 }
 assert.equal(count,categories.reduce((n,category)=>n+expected.categories[category],0))
 const bytes=await bundle.generateAsync({type:'nodebuffer',compression:'DEFLATE'})
 const result=path.join(__dirname,'../outputs/StyleLab-'+(visual?'visual':'implementation')+'-skills.zip')
 fs.writeFileSync(result,bytes)
 assert.ok(fs.readFileSync(result).equals(bytes))
 console.log(result,count,'skills,',Object.keys(bundle.files).length,'files')
}
if(require.main===module&&['--pack-visual','--pack-implementation'].includes(process.argv[2])){
 packSkills(process.argv[2]==='--pack-visual').catch(error=>{console.error(error);process.exitCode=1})
}
