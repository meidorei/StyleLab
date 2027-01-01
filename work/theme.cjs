// The public prompt, portable CSS and package example share one set of design decisions.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const root=path.join(__dirname,'src')
const file=name=>fs.readFileSync(path.join(root,name))
const read=name=>file(name).toString('utf8')
const {luminance,overColor}=vm.runInNewContext(read('library/materials.js')+'\n;({luminance,overColor})')
const scenes=vm.runInNewContext(read('library/registry.js')+'\n;scenes')
const titles=new Map()
const study=read('library/study.css')
const siteFont=read('site.css').match(/--font:([^;]+);/)[1]
const glassRule=study.match(/\.study-swatch:is\(([^)]+)\) \.study-surface\{backdrop-filter:([^}]+)\}/)
const frosted=new Set([...glassRule[1].matchAll(/data-look=([\w-]+)/g)].map(m=>m[1]))
const variables=read('library/materials.css').replace(/\/\*[\s\S]*?\*\//g,'')
const rules=[]
// Only .skin's custom properties are portable. Reject new selector shapes instead of guessing.
for(const [,selector,body] of variables.matchAll(/([^{}]+)\{([^{}]+)\}/g)){
 const defs=[...body.matchAll(/(?:^|;)\s*--([\w-]+):([^;]+)/g)].map(([,k,v])=>[k,v.trim().replace(/\s+/g,' ')])
 if(defs.length)rules.push({selector:selector.trim(),defs})
}
function properties(tags){
 const values={font:siteFont},priority={}
 for(const {selector,defs} of rules){
  const tests=selector.replace(/\[data-(look|tone|design)=([\w-]+)\]/g,(_,key,v)=>tags[key]===v?'1':'0')
   .replace(/:is\(([01,]+)\)/g,(_,list)=>list.includes('1')?'1':'0').split(',')
  assert.ok(tests.every(s=>/^\.skin[01]*$/.test(s)),selector)
  const score=Math.max(...tests.filter(s=>!s.includes('0')).map(s=>s.length))
  if(!Number.isFinite(score))continue
  for(const [key,value] of defs)if((priority[key]||0)<=score){
   values[key]=value
   priority[key]=score
  }
 }
 if(values['panel-radius']==='calc(var(--radius)*1.35)'){
  values['panel-radius']=Math.round(parseFloat(values.radius)*135)/100+'px'
 }
 values.filter=frosted.has(tags.look)?glassRule[2]:'none'
 return values
}
// The portable navigation is separate from the primary action. Match the role
// described in themes.txt instead of filling every selected tab like a CTA.
function controlsFor({id,look},v){
 const inGroup=ids=>ids.split(' ').includes(id)
 const active=(fill,label,edge,depth)=>Object.assign(v,{'active-fill':fill,'active-label':label,'active-edge':edge,'active-depth':depth})
 const mild=(depth='none',edge='transparent')=>active('var(--veil)','var(--pen)',edge,depth)
 if(inGroup('fluent acrylic stripe discord steam vscode linear spectrum')){
  mild('inset 3px 0 var(--signal)')
 }else if(inGroup('clay skeuo skeuo-dark analog cassette')){
  mild('inset 2px 3px 6px #0003,inset -2px -2px 4px #ffffff45','var(--signal)')
 }else if(inGroup('material m3 organic memphis candy')){
  active('var(--second)','var(--on-second)','transparent','none')
 }else if(inGroup('paper craft arc safari')){
  active('var(--sheet)','var(--pen)','var(--rule)','var(--press)')
 }else if(inGroup('apple notion figma weui duo feishu raycast telegram atlassian primer')){
  mild()
 }else if(inGroup('uber playful twitch')){
  mild('none','var(--signal)')
 }else if(inGroup('tiktok grey aero')){
  mild('inset 0 -2px '+(id==='tiktok'?'var(--pen)':'var(--second)'))
 }else if(look==='swiss'||look==='press'||inGroup('soft-glow minimal dark mono nordic mesh aurora wellness japan-edit metal muji romance sunset filmnoir spotify netflix airbnb douban youtube bili zhihu red twitter pinterest claude')){
  mild('inset 0 -2px var(--signal)')
 }
 if(inGroup('neo clay jelly skeuo skeuo-dark analog cassette steam dark')){
  v['field-depth']=look==='soft'?'inset 3px 3px 6px #b0bbd4,inset -3px -3px 6px #fff':'inset 0 2px 6px #0002'
 }
 if(look==='retro')v['field-depth']='inset 2px 2px #444,inset -2px -2px #fff'
 if(look==='contrast')v.focus='var(--second)'
 // Follow the physical offset of each key. Flat controls keep a stable baseline.
 const down=(move,depth)=>Object.assign(v,{'down-move':move,'down-depth':depth})
 if(['bold','block','pop','loud','pixel'].includes(look)){
  down('translate(2px,2px)','1px 1px 0 var(--pen)')
 }else if(['print','dot','sketch'].includes(look)){
  down('translate(1px,1px)','1px 1px 0 var(--pen)')
 }else if(look==='iso')down('translate(1px,2px)','1px 1px 0 var(--second)')
 else if(look==='reel')down('translateX(1px)','1px 0 var(--second)')
 else if(look==='toy')down('translateY(3px)','0 1px color-mix(in srgb,var(--signal),#000 28%)')
 else if(look==='cut')down('translateY(2px)','0 1px 0 #361c442b')
 else if(look==='clay')down('translateY(2px)','inset 0 3px 5px #21134355,0 1px 3px #42278a25')
 else if(look==='soft')down('none','inset 3px 3px 6px #12264055,inset -2px -2px 5px #ffffff57')
 else if(look==='retro')down('translate(1px,1px)','inset 2px 2px #151515,inset -2px -2px #ffffff91')
 else if(['rack','tape'].includes(look))down('translateY(2px)','inset 0 3px 3px #0005,0 1px #121314')
 else if(['glass','liquid','vision','aero','foil','chrome','aura','frost','arc'].includes(look)){
  down('none','inset 0 2px 4px #0a227644,inset 0 -1px 1px #ffffff80')
 }else down('none','inset 0 -2px currentColor')
}
function catalog(sources,rows,composition){
 const designs=new Map()
 for(const source of sources)vm.runInNewContext(read('library/'+source+'.js'),{
  stylesFor(family,lines){
   for(const line of lines.trim().split('\n')){
    const [id,zh,,scene,look,hex]=line.split('|')
    assert.ok(!designs.has(id),id)
    designs.set(id,{id,zh,original:source==='classics',family,scene,look,colors:hex.split(' ').map(v=>'#'+v.toUpperCase())})
   }
  }
 })
 const notes=vm.runInNewContext(read('library/annotations.js')+'\n'+read('instances/pages.js')+'\n'+read('instances/individual.js')+'\n;styleNotes',
  {designs,scenes,defineInstance:(id,view)=>{titles.set(id,view.title)}})
 for(const [id,title] of titles)notes.get(id).title=title
 const unique=Array.from({length:7},()=>new Set())
 for(const fields of rows){
  const [id,nav,controls,narrow,inverse,example,alternate]=fields
  assert.ok(designs.has(id)&&fields.length===7,id+' theme')
  fields.forEach((value,i)=>{
   assert.ok(value&&value.trim()===value&&!unique[i].has(value),id+' theme field '+i)
   unique[i].add(value)
  })
  const style=designs.get(id)
  const [ground,sheet,pen,signal,second]=style.colors
  const night=luminance(sheet)<.18
  assert.match(alternate,/^[a-f0-9]{6}( [a-f0-9]{6}){4}$/)
  const alt=alternate.split(' ').map(c=>'#'+c.toUpperCase())
  assert.notEqual(luminance(alt[1])<.18,night,id+' alternate mode')
  for(const [,surface,ink] of [style.colors,alt]){
   const values=[luminance(ink),luminance(surface)]
   assert.ok((Math.max(...values)+.05)/(Math.min(...values)+.05)>=4.5,id+' text contrast')
  }
  const props=properties({design:id,look:style.look,tone:night?'night':'day'})
  controlsFor(style,props)
  const art=props.finish.match(/var\(--media-([a-z-]+)\)/)?.[1]
  if(art)props.finish=props.finish.replace('var(--media-'+art+')','var(--art,linear-gradient(142deg,var(--second),var(--ground) 48%,var(--signal)))')
  Object.assign(style,{nav,controls,narrow,inverse,example,night,alt,notes:notes.get(id),art,
   vars:{ground,sheet,pen,signal,second,'on-signal':overColor(signal),'on-second':overColor(second),'on-ground':overColor(ground),...props}})
  assert.ok(style.notes,id+' annotations')
 }
 assert.equal(rows.length,designs.size,'Missing theme specifications')
 const layouts=new Set(),mobileLayouts=new Set()
 for(const fields of composition){
  const [id,layout,mobile]=fields
  const style=designs.get(id)
  assert.ok(style&&!style.layout&&fields.length===3&&fields.every(x=>x&&x===x.trim()),id+' composition')
  assert.ok(!layouts.has(layout)&&!mobileLayouts.has(mobile),id+' repeated composition')
  layouts.add(layout)
  mobileLayouts.add(mobile)
  Object.assign(style,{layout,mobile})
 }
 assert.equal(composition.length,designs.size,'Missing page compositions')
 return designs
}

const roles=['背景','表面','正文','主操作','辅助色']
const palette=values=>values.map((v,i)=>roles[i]+' '+v).join(' · ')
const list=lines=>lines.map(line=>'- '+line).join('\n')
// Expand values for text-only use. The CSS keeps named tokens for easy integration.
function resolve(vars,key){
 return vars[key].replace(/var\(--([\w-]+)\)/g,(_,name)=>resolve(vars,name)).replace(/var\(--art,(.+?)\)\)/,'$1)')
}
// Describe the visual roles, without leaking product names or specimen text into the prompt.
const typeNames={
 balance:['余额','对照操作','曲线'],
 boarding:['座位号','座位图','航线'],
 foil:['票号','核验记录','镭射面'],
 tea:['茶名','冲泡步骤','鲜叶'],
 perfume:['香型名','试香单','瓶身'],
 layers:['层数','材质','立体组件'],
 valley:['光景名','灯箱控制','纸层'],
 blend:['渐变名','光点坐标','色域'],
 bang:['台词','分镜条','爆炸框'],
 workshop:['课程名','场次','图案'],
 register:['色版','套准台','印样'],
 sensor:['目标编号','扫描记录','扫描窗'],
 scrolls:['卷名','藏印','画心'],
 folders:['当前位置','文件区','导航栏'],
 desktop:['窗口栏','编辑菜单','桌面图标'],
 checklist:['页名','清单','手绘便签'],
 console:['任务名','日志','命令行'],
 sky:['主题名','桌面工具','草坡'],
 weather:['气温','出行计划','云层'],
 breath:['练习名','节奏选择','极光环'],
 aperture:['光圈值','对照工具','光圈叶片'],
 radio:['电台名','记忆键','调谐刻度'],
 optics:['放大倍率','折射对照','透镜边缘'],
 fold:['折法','纸样','叠纸花瓣'],
 zine:['文章名','剪报夹','错版刊头'],
 focus:['当前节奏','主操作','计时盘'],
 garden:['发电功率','能源分配','日照弧线'],
 parts:['部件编号','材料对照','部件特写'],
 sweets:['口味名','装盒进度','糖衣'],
 alloy:['按键名称','布光','按键图案'],
 press:['套印偏差','分色控制','花瓣边线'],
 circuit:['传输进度','分支开关','电路节点'],
 neon:['夜景名称','灯组','湿地反射'],
 botany:['花名','标本册','拱形花框'],
 album:['照片标题','封面钉','镀铬相框'],
 twilight:['观测时间','取样记录','天际色带'],
 issue:['文章标题','篇目索引','刊头'],
 invoice:['方案名称','结账摘要','流光斜面'],
 payment:['业务状态','模拟凭证','收付款码'],
 wallet:['核心数值','条目名','附注'],report:['摘要数值','当前读数','数据列'],home:['主读数','控件名','状态'],
 shop:['对象名','说明','价格'],journal:['展示标题','正文','图注'],books:['封面标题','目录项','辅助信息'],
 tickets:['主标题','介绍','选择项'],sound:['主标题','署名','时间标记'],cinema:['主标题','图上说明','时间标记'],
 notes:['文档标题','正文','路径'],tasks:['区块标题','条目名','进度'],feed:['条目标题','摘要','署名'],
 chat:['栏标题','内容','附注'],guide:['关键读数','条目名','位置说明'],quiz:['问题标题','选择项','序号'],
 canvas:['工具栏标题','属性名','参数值']
}
let samples
function sampleFor(id){
 samples??=JSON.parse(read('skills/previews/measurements.json'))
 const sample=samples[id]
 assert.ok(sample?.wide&&sample.mobile,id+' needs theme-previews.cjs')
 return sample
}
function scale({id,scene}){
 const {wide,mobile}=sampleFor(id)
 const span=(from,to)=>from===to?from:from+' → '+to
 const range=(a,b)=>{
  const from=Math.round(parseFloat(a)),to=Math.round(parseFloat(b))
  assert.ok(Number.isFinite(from)&&Number.isFinite(to),id+' invalid size')
  return span(from+'px',to+'px')
 }
 const levels=wide.type.map(([name,size,weight,line],i)=>{
  const [other,smallSize,smallWeight,smallLine]=mobile.type[i]
  assert.equal(name,other,id+' typography')
  const role=titles.has(id)||id==='y2k'||id==='atlassian'?name:typeNames[scene][i]||name
  const height=span(line.split(' ')[0],smallLine.split(' ')[0])
  return role+'约 '+range(size,smallSize)+'，字重 '+span(weight,smallWeight)+(height==='默认行高'?'':'，行高 '+height)
 })
 if(wide.type.length>3&&wide.type[3][1]>wide.type[0][1])levels.unshift(levels.pop())
 const gap=wide.gap==='normal'||mobile.gap==='normal'?'':'，区块间距 '+range(wide.gap,mobile.gap)
 return '从宽屏到窄屏，'+levels.join('。')+'。内容内边距约 '+range(wide.padding,mobile.padding)+gap+'。'
}
function guidance(style,referenceOnly=false){
 const {vars:v,nav,controls,narrow,inverse,example,night,alt,colors,family,art}=style
 const val=k=>resolve(v,k)
 const mode=night?'深色':'浅色',other=night?'浅色':'深色'
 const surface=val('layer')===v.sheet?'实色 '+v.sheet:val('layer')
 const edge=v.rule==='transparent'?v.stroke+' 透明占位，不画可见边':v.stroke+' solid '+val('rule')
 const effect=v.filter==='none'?'不加背景滤镜':'只在背板使用 backdrop-filter: '+v.filter+'，文字不模糊'
 const backdrop=v['backdrop-layer']?'背景单独成层，贴顶对齐，按容器宽度确定尺寸。展开或收起内容时保持图案的位置和比例。长页面上让图层下沿渐隐到底色。':'背景纹理或渐变按整个区域铺一次。'
 const signature=[
  '画布的 background 用 '+val('finish')+'。'+(art?'这是无图片时的近似配方。使用环境图时保持文字区的遮色与高光方向。':'')+backdrop,
  '主面板圆角 '+v['panel-radius']+'，文字按钮圆角 '+v.radius+'。两者的边框为 '+edge+'。面板背景用 '+surface+'，'+effect+'。',
  '面板 box-shadow 用 '+val('relief')+'。主文字按钮 background 用 '+val('brand-bg')+'，box-shadow 用 '+val('press')+'。值为 none 时保持平面。',
  (val('title-font')===val('copy-font')?'标题与界面文字共用 '+val('title-font'):'标题按 '+val('title-font')+' 回退。界面文字用 '+val('copy-font'))+'。示例标题字距 '+v.spacing+'。优先使用已有字体。换用中文字体时先按默认字距试排，检查标点、断行和中英文基线。'
 ]
 // Adapt gemini-frontend-design (1.0.0+codex.5) to the style's own examples and controls.
 const core=[
  '## 场景与取舍',
  '用有代表性的内容试排一屏，检查最醒目的部分能否帮助用户判断或行动。'+
   (family==='brand'?'对照同类设备上的实际产品，核对信息顺序、控件和手势。保留目标产品的名称与标志。':'从封面扩展整页时，延续有用的主体、动作和选择。封面只有装饰时，先为用户选一个具体任务。'),
  list([
   '品牌页突出产品独有的内容。工具先露出工作区和常用操作，阅读页直入正文，数据页把需要比较的值对齐。',
   '先用对齐和留白分组，避免层层套卡片。删去重复题头、多余的页尾说明和没有含义的徽章，重新平衡留白。说清必要限制与操作后果，不虚构指标。',
   '迁移示例　'+style.notes.transfer
  ]),
  '## 配色起点',
  '通用组件可从这组'+mode+'配色起步。'+palette(colors)+'。主操作上的文字用 '+v['on-signal'].toUpperCase()+'，辅助色整块填充时用 '+v['on-second'].toUpperCase()+'。强调色引导操作，状态色沿用项目约定。',
  '## 整页构图',
  '以下是图鉴实例的构图和实测尺寸。迁移时遵循用户指定的布局，按目标内容调整比例与分区。窄屏先保住主要信息和下一步操作。',
  list(['宽屏布局　'+style.layout,'窄屏重排　'+style.mobile,...(referenceOnly?[]:[scale(style)])]),
  '## 主题基准',
  '将下列参数映射到项目已有的主题变量和组件。复现图鉴实例时，主视觉和特殊控件以上面的整页构图为准。',
  list(signature),
  '## 导航与控件',nav,controls,
  '按钮写清动作，链接指明去向，筛选和切换沿用平台控件。相同操作前后用词一致。营销区突出一个主要动作，纯阅读区无需加按钮。'
 ]
 const refs=[
  {key:'materials',heading:'通用面板的字阶与间距',when:'扩展其他组件时读',tips:[
   '沿用项目字阶，通常用一两套字体区分标题与正文。新增通用面板时，标题可用 28px/1.28，字重 '+v.weight+'，字距 '+v.spacing+'。正文 15px/1.7。文字按钮 14px、字重 650、最小高度 41px、内边距 9px 15px。',
   '通用面板内边距 21px 24px。宽度不超过 980px 时用 18px，不超过 760px 时标题与正文改 24px 和 14px，不超过 580px 时内边距用 16px。圆角不随宽度等比缩小。',
   '数字用 '+val('figures')+'，同列数字等宽对齐。'+(val('reading')===val('copy-font')?'连续段落沿用界面字。':'连续长文另用 '+val('reading')+'。')+'短标签字距 '+v.tracking+'，不要把标题的负字距套在正文上。',
   '正文与标题间隔 9px，与后续操作间隔 15px。扩展时可从同组 8px、组间 16px、分区 24px 起排。小标题从 18px/1.4 起，注释从 13px/1.55 起，次要文字用 '+val('dim')+'。'
  ]},
  {key:'components',heading:'组件与状态',when:'制作整套主题、补控件或核对状态时读',tips:[
   '让动效说明状态变化，只过渡实际改变的属性。去掉重复入场、无关的上浮和循环装饰。静止时也要能读出当前状态。',
   '同级导航只标一个当前位置，沿用目标平台的当前页语义。当前项背景用 '+val('active-fill')+'，文字用 '+val('active-label')+'。'+(v['active-depth']==='none'?'':'附加阴影或标线用 '+val('active-depth')+'。'),
   '选中行的底用 '+val('selection')+'，另加勾、边标或文字。选中行里的小字改用正文色。悬停只提示候选，不能覆盖选择。',
   '次操作用表面色、文字和可见轮廓。指针悬停可从 '+val('action-hover')+' 起调。禁用时阻止触发并说明前置条件。',
   '主按钮按下时'+(v['down-move']==='none'?'保持原位':'让键面 '+val('down-move'))+'，box-shadow 改为 '+val('down-depth')+'。保留命中范围，松开或取消后复位。减少动态效果时只改变边缘或阴影。',
   '输入框沿用按钮圆角或主题指定的槽形，保留常驻标签、示例与单位。键盘焦点用与底色有反差的 2px 外环，间隔至少 2px。错误用符号和文字贴近字段并关联，保留已填值。',
   '弹层承接面板轮廓，标题明确对象，主次动作复用原页规则。打开后将焦点移入模态框，支持取消、键盘退出和焦点归还。轻提示不抢焦点。',
   '空白时给可行的下一步。加载时预留内容位置，处理中避免重复提交，成功后原位更新。失败时说明原因和补救方法，保留已填内容。'
  ]},
  {key:'adaptation',heading:'跨页示例与适配',when:'制作完整页面、窄屏或另一种明暗模式时读',tips:[
   example,
   '优先复用有权使用的素材，按项目约定引用。纪实图片核实来源并保留署名。宽窄屏分别检查主体裁切与文字留白，固定导航要避开锚点和键盘焦点。',
   '其他页面的窄屏处理　'+narrow,
   '默认保持上面的'+mode+'主题。只有要求'+other+'时再启用这套建议配色，'+palette(alt)+'。主按钮文字 '+overColor(alt[3]).toUpperCase()+'，辅助色块文字 '+overColor(alt[4]).toUpperCase()+'。'+inverse,
   '按内容换栏，先保护标题、主操作、单位与返回路径。用 1440px、390px、320px 检查桌面和窄屏，再用长文本、空数据和两倍字号检查溢出、遮挡与焦点。',
   '在实际背景上复核对比度，普通文字至少 4.5∶1，大字和关键控件边界至少 3∶1。半透明层先合成，渐变按最不利处检查。需要时增加实底或描边。减少动态效果时保留静态状态。'
  ]}
 ]
 return {core,refs}
}

const cssTemplate=read('skills/theme.css')
const backdropRules=read('studio/backdrops.css').replaceAll(':is(.product-shell,.task-product)','.sl-theme').replaceAll('--','--sl-')
const htmlTemplate=read('skills/example.html')
const escape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function measurements(info){
 const {width,padding,gap,radius,type}=info
 assert.ok(width>0&&(type.length===3||type.length===4))
 const rows=type.map(([name,size,weight,leading])=>[name,size+'px · '+weight+' · '+leading])
 rows.push(['左侧内距 / 区块间距',padding+' / '+(gap==='normal'?'自动':gap)],['容器宽度 / 左上圆角',width+'px / '+radius])
 return rows.map(([k,v])=>'<div><dt>'+escape(k)+'</dt><dd>'+escape(v)+'</dd></div>').join('\n')
}
function declarations(vars){
 return Object.entries(vars).map(([name,value])=>'  --sl-'+name+': '+value.replaceAll('var(--','var(--sl-')+';').join('\n')
}
function altProperties({alt,look,night,id}){
 const [ground,sheet,pen,signal,second]=alt
 const props=properties({design:id,look,tone:night?'day':'night'})
 const result={ground,sheet,pen,signal,second,'on-signal':overColor(signal),'on-second':overColor(second),'on-ground':overColor(ground),
  rule:'color-mix(in srgb,var(--pen) 28%,var(--sheet))',layer:'var(--sheet)',dim:'color-mix(in srgb,var(--pen) 84%,var(--sheet))',
  relief:night?'0 8px 20px #11182712':'0 8px 20px #0003',press:'none',filter:'none',finish:'var(--ground)',
  'brand-bg':'var(--signal)','active-fill':'var(--veil)','active-label':'var(--pen)','active-edge':'var(--signal)',
  'active-depth':'inset 0 -2px var(--signal)',selection:'var(--veil)','selection-lift':'inset 3px 0 var(--signal)',
  'selection-edge':'var(--signal)',negative:night?'#952530':'#ffb5b5',positive:night?'#14604b':'#8fe6bf'}
 if(props.relief==='none')result.relief='none'
 if(props.finish.includes('var(--signal)')&&!props.finish.includes('var(--media-'))result.finish=props.finish
 if(props['backdrop-layer'])result['backdrop-base']='var(--ground)'
 if(props['backdrop-zoom'])Object.assign(result,{'backdrop-zoom':'1','backdrop-position':'center top'})
 if(props.relief.includes('var(--pen)')||props.relief.includes('var(--signal)')||props.relief.includes('var(--second)')){
  result.relief=props.relief
  result.press=props.press
 }
 if(frosted.has(look)||['mica','mesh','soft','clay'].includes(look)){
  result.finish='radial-gradient(ellipse at top left,color-mix(in srgb,var(--second) 40%,transparent),transparent 52%),radial-gradient(ellipse at bottom right,color-mix(in srgb,var(--signal) 40%,transparent),transparent 62%),var(--ground)'
  if(frosted.has(look)||look==='mica'){
   result.layer='color-mix(in srgb,var(--sheet) 92%,transparent)'
   result.filter=props.filter
  }
 }
 if(look==='soft'||look==='clay'){
  result.finish='var(--ground)'
  result.relief=look==='soft'?'6px 8px 18px #0005,-6px -8px 18px #ffffff14':'inset 4px 6px 10px #ffffff21,inset -4px -7px 12px #0003,0 6px 16px #0004'
  result.press='inset 0 3px 5px #ffffff32,0 4px 5px #0003'
 }
 if(look==='contrast')Object.assign(result,{rule:pen,dim:pen,'active-edge':pen,'selection-edge':pen,selection:sheet})
 return result
}
function assets(style,title,themes){
 const {id,vars:v,night,notes,art,colors,scene,example}=style
 const {wide,mobile:small}=sampleFor(id)
 const mode=night?'dark':'light',alt=night?'light':'dark'
 const css=cssTemplate.replace('{{title}}',title).replace('{{tokens}}',declarations(v)).replace('{{alternate}}',declarations(altProperties(style)))
  .replaceAll('{{mode}}',mode).replaceAll('{{alt}}',alt)+(v['backdrop-layer']?'\n'+backdropRules:'')
 const values={
  title:escape(title),scene:notes.title||scenes[scene][0],lead:escape(notes.lead),caution:escape(notes.caution),other:scenes[notes.other][0],
  controls:escape(style.controls),altName:alt,modeName:mode,
  wide:measurements(wide),mobile:measurements(small),
  transfer:escape(notes.transfer),example:escape(example),mode:night?'深色':'浅色',alt:night?'浅色':'深色',
  notes:notes.notes.map(n=>'<li><strong>'+escape(n.label)+'</strong>'+escape(n.text)+'</li>').join('\n'),
  swatches:colors.map((c,i)=>'<div><i style="background:'+c+'"></i>'+roles[i]+'<code>'+c+'</code></div>').join('\n'),
  art:art?' style="--sl-art: url(backdrop.webp)"':''
 }
 const html=htmlTemplate.replace(/\{\{(\w+)\}\}/g,(_,key)=>{
  assert.ok(Object.hasOwn(values,key),key)
  return values[key]
 })
 const preview=file('skills/previews/'+id+'.webp')
 const mobile=file('skills/previews/mobile/'+id+'.webp')
 assert.equal(preview.toString('ascii',8,12),'WEBP',id)
 assert.equal(mobile.toString('ascii',8,12),'WEBP',id)
 const docs={'assets/theme.css':css,'assets/example.html':html,'assets/preview.webp':preview,'assets/mobile.webp':mobile}
 if(art)docs['assets/backdrop.webp']=file('media/'+art+'.webp')
 const page=require('./theme-page.cjs').pageAssets(style,themes,scenes)
 Object.assign(docs,page)
 const sheets=Object.keys(page).filter(key=>/\/(travel|goods|records|habitat)\.webp$/.test(key)).map(key=>key.slice(7))
 const links=[
  '- 核对实例时打开[独立整页](assets/page.html)，也可直接阅读[布局与样式](assets/page.css)和[数据与交互](assets/page.js)。这三个文件和同目录的 WebP 即可离线运行。在 page.js 开头查看色板，按目标业务替换示例数据与交互逻辑。',
  ...(sheets.length?['- '+sheets.join('、')+' 采用 2×2 拼图，按左上、右上、左下、右下取图。缺少目标图片时可用包内素材占位，说明待替换位置。改用单图时更新 artwork() 中的资源与替代文字，并把 .lab-art:before 的宽高改为 100%，左边和顶边归零。']:[]),
  ...(id==='swiss-edit'?['- form、ridge、tide、line、still、city 六张 WebP 各对应一个建筑项目。每张按左上、右上、左下、右下依次排入场址、立面、入口和室内。换片时一并核对 projects 中的取景笔记、项目索引缩图和 .foto-print 的取景边界。']:[]),
  ...(id==='wellness'?['- ryokan.webp 的四格依次是晨光、午后、入夜与私汤近景。替换时前三幅保持同一机位和画幅，切换时间时便能直接比较光线。同步核对私汤位置、平面图和房型说明。']:[]),
  ...(id==='twitch'?['- 雨夜骑行从 habitat.webp 左下角开始。rain.webp 按左上、右上、左下、右下排入前轮水花、林荫路背影、俯视路口与窗前单车。换片时同步检查节目单、切镜时间和聊天里提到的画面。']:[]),
  ...(id==='arc'?['- pack.webp 是「出发之前」的独幅器材照。替换时沿横幅中线安排清单中的物件，核对单页裁切。手机分屏时优先给拍摄建议、清单及已装数量留出空间。']:[]),
  ...(id==='vision'?['- lounge.webp 是一张 3∶2 的客厅照片。按原图宽高计算，书桌、窗边和沙发的灯分别靠近 (32%, 40%)、(64%, 31%) 和 (52%, 59%)。换图时一起移动光晕和选择点，核对宽屏、竖屏裁切后灯位仍与家具对应，底栏不会挡住灯。']:[]),
  ...(id==='hand'?['- whale.webp 的四格按左上、右上、左下、右下依次放初稿、修订稿、定稿和样书，单格宽高比为 3∶4。换图时保留同一机位和地标，让读者能比较主角大小、颜色与细节。对照新版图把批注移到改动处，核对封面与内页都能看清。']:[]),
  ...(id==='notepaper'?['- loaf.webp 为方形照片。换图时让成品和切面同时落在画面内，配方中写到的糖霜、柠檬皮应与实物对应。检查小屏裁切，给食材、用量和手写记录留下整行宽度。']:[]),
  ...(id==='aero'?['- meadow.webp 是宽高比 2∶1 的桌面背景。远山约在画面高度的三分之二处，中央天空留白。替换时沿用同一幅地景比较不同时刻，把天气窗口移到四角，逐一检查亮云和草地上的文字对比。']:[]),
  '- 对照[宽屏原图](assets/preview.webp)与[窄屏原图](assets/mobile.webp)检查构图、材质和主次变化。[标注与组件](assets/example.html)上半部说明字阶和间距，下半部可以试用组件和切换配色。',
  '- 在 Web 项目中可复用[组件 CSS](assets/theme.css)，将变量和 .sl-* 选择器映射到实际组件。'+
   (art?'还原原背景时把[背景图](assets/backdrop.webp)放在样式旁，在 .sl-theme 上设置 --sl-art 为 url(backdrop.webp)。只交付 CSS 时使用内置渐变。':''),
 ]
 return {docs,links}
}
module.exports={catalog,guidance,assets}
