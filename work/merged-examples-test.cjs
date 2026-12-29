// Old hashes, search and saved lists must converge on a single current item.
const {launch,prep,url,fs,path}=require('./common.cjs')
const assert=require('node:assert/strict')
const expected=require('./expected.cjs')
const retired=[
 ['outrun','vapor','复古未来','guide'],
 ['poly','vapor','低多边形合成波','cinema'],
 ['weui','soft-glow','微信界面','chat'],
 ['netflix','filmnoir','Netflix 暗幕','cinema'],
 ['tiktok','twitch','抖音全屏流','cinema'],
 ['slack','discord','Slack 频道','chat'],
 ['airbnb','japan-edit','Airbnb 旅行','journal'],
 ['douban','china','豆瓣文艺绿','books'],
 ['steam','twitch','Steam 媒体库','cinema'],
 ['youtube','twitch','YouTube 观影台','cinema'],
 ['bili','twitch','哔哩哔哩弹幕场','cinema'],
 ['zhihu','reddit','知乎问答','feed'],
 ['twitter','weibo','X 短帖','feed'],
 ['pinterest','red','Pinterest 灵感板','feed'],
 ['feishu','atlassian','飞书协作','tasks'],
 ['acrylic','fluent','亚克力流畅','chat'],
 ['aero-glass','aero','桌面透明窗','notes'],
 ['analog','cassette','模拟音频机架','sound'],
 ['hud','cyber','科幻仪表','report'],
 ['darktech','linear-eng','暗黑科技','report'],
 ['halftone','risograph','半调印刷','canvas'],
 ['raycast','claude','Raycast 启动器','chat'],
 ['insta','millennium','Instagram 快拍','feed'],
 ['netease','spotify','网易云乐评','sound'],
 ['telegram','soft-glow','Telegram 会话','chat'],
 ['path','route-flight','路径运动'],
 ['draft-card','shimmer','文稿骨架'],
 ['level-bars','wave','电平'],
 ['beat-bounce','loader','节拍弹跳'],
 ['tide-progress','liquid-meter','潮汐进度'],
 ['pebble','rating','石子评分'],
 ['step-track','wizard','步骤条'],
 ['wabi','japan-edit','日式侘寂','journal'],
 ['kyoto','japan-edit','京都禅意','journal'],
 ['edit-min','editorial','极简编辑','journal'],
 ['minwarm','romance','暖调极简','journal'],
 ['botanical','organic','植物标本','journal'],
 ['earth','organic','大地有机','shop'],
 ['serif','china','编辑衬线','books'],
 ['frost','minimal','浅色磨砂','shop'],
 ['mica','fluent','云母材质','notes'],
 ['minimal-mono','brutal-mono','极简等宽','notes'],
 ['paper-warm','notepaper','暖纸质感','notes'],
 ['glass-dark','bloom-glass','暗夜琉璃','wallet'],
 ['deepsea','cyber-grid','深海静默','guide'],
 ['deep-bloom','spotify','深色繁花','sound'],
 ['pro-dark','dark','专业暗色','report'],
 ['command-ui','finance-terminal','指挥仪表盘','report'],
 ['dense','finance-terminal','高密度数据','report'],
 ['trust','swiss-grid','企业信任','report'],
 ['saas','atlassian','现代 SaaS','tasks'],
 ['ai-native','claude','原生对话流','chat'],
 ['industrial','german','工业警示','home'],
 ['retro-digital','skeuo-dark','复古数字','home'],
 ['moments','liquid','墨色交互展台','home'],
 ['moments-light','m3','浅色交互展台','home']
]
async function migration(b){
 const p=await prep(b,1366,850,{reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.evaluate(rows=>{
  localStorage.setItem('stylelab-saved',JSON.stringify(['missing',...rows.flatMap(([a,b])=>[a,b,a])]))
  localStorage.setItem('stylelab-compare',JSON.stringify(['step-track','wizard','pebble','pebble','path','shimmer']))
 },retired)
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>saved),[...new Set(retired.map(([,id])=>id))])
 assert.deepEqual(await p.evaluate(()=>pins),['wizard','rating','route-flight'])
 const ids=await p.locator('#gallery [data-card]').evaluateAll(els=>els.map(e=>e.dataset.card))
 assert.equal(ids.length,expected.total)
 assert.equal(new Set(ids).size,expected.total)
 assert.deepEqual(await p.locator('.view-controls [data-view]').evaluateAll(els=>els.map(e=>e.dataset.view).sort()),['grid','list'])
 for(const [old,id,word] of retired){
  assert.ok(!ids.includes(old)&&ids.includes(id),old)
  for(const key of [old,word]){
   await p.fill('#query',key)
   assert.equal(await p.locator('#gallery [data-card="'+id+'"]').count(),1,key)
  }
  for(const suffix of ['md','zip']){
   const dir=path.join(__dirname,'source-bundle','StyleLab','skills')
   assert.ok(!fs.existsSync(path.join(dir,old+'.'+suffix))&&fs.existsSync(path.join(dir,id+'.'+suffix)),old+'.'+suffix)
  }
 }
 await p.fill('#query','')
 for(const [old,id] of retired){
  for(const kind of ['demo','skill']){
   await p.evaluate(hash=>location.hash=hash,kind+'/'+old)
   await p.waitForFunction(([kind,id])=>location.hash==='#'+kind+'/'+id&&
    (kind==='demo'?detail.open&&activeId===id:skillReader.open&&skillReader.dataset.item===id),[kind,id],{timeout:4000})
   await p.goBack()
   await p.waitForFunction(()=>!location.hash&&!detail.open&&!skillReader.open,null,{timeout:4000})
  }
 }
 // A lab link can override the replacement's scene and still retain the user's settings.
 await p.evaluate(()=>localStorage.setItem('stylelab-compare',JSON.stringify(['kyoto','wabi','japan-edit','earth','botanical','saas','dense'])))
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>pins),['japan-edit','organic','atlassian'])
 for(const [old,id,,scene] of retired){
  if(!scene)continue
  await p.goto(url+'#lab/'+old+'/'+scene+'?motion=fade&lock=1')
  const hash='#lab/'+id+'/'+scene+'?motion=fade&lock=1'
  await p.waitForFunction(hash=>location.hash===hash&&page==='lab',hash,{timeout:4000})
  assert.deepEqual(await p.evaluate(()=>[labState.theme,labState.scene,labState.motion]),[id,scene,'fade'])
  await p.click('[data-lab=next]')
  assert.equal(await p.locator('#lab-scene').inputValue(),scene)
 }
 await p.goto(url+'#lab/saas/tasks?layout=grid&delete=confirm&motion=none')
 await p.reload()
 assert.equal(new URL(p.url()).hash,'#lab/atlassian/tasks?layout=grid&delete=confirm&motion=none')
 assert.deepEqual(await p.evaluate(()=>[labState.mode,labState.deletion,labState.motion]),['grid','confirm','none'])
 await p.goto(url+'#skill/step-track')
 await p.reload()
 assert.equal(new URL(p.url()).hash,'#skill/wizard')
 assert.equal(await p.locator('#skill-reader[open]').getAttribute('data-item'),'wizard')
 assert.deepEqual(errors,[])
 await p.close()
 console.log(retired.length,'retired IDs, search terms, saved items, comparison limit, demo, skill and lab deep links and browser history passed')
}

async function compact(b){
 for(const width of [1366,390,320]){
  const p=await prep(b,width,820,{reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addStyleTag({content:'#gallery .cover{content-visibility:visible!important}'})
  await p.click('[data-cat=ux]')
  for(const view of ['grid','list']){
   await p.click('[data-view='+view+']')
   for(const [id,live,detail] of [
    ['vector-player','play','load'],['sprite-loop','preview','tempo'],['curve-lab','run','copy'],
    ['path-editor','flip','copy'],['orbit-view','home','plus'],['frame-cut','play','prev']
   ]){
    const action=(act,where='#gallery')=>p.locator(where+' .d-'+id+' [data-act="'+act+'"]')
    assert.ok(await action(live).isVisible(),id+' preview action')
    assert.equal(await action(detail).isVisible(),false,id+' preview tools')
    await p.evaluate(id=>openDetail(id,null,false),id)
    if(id==='sprite-loop'){
     assert.equal(await action(detail,'#detail').count(),0,id+' no speed control')
     assert.ok(await action(live,'#detail').isVisible(),id+' preview in full editor')
    }else assert.ok(await action(detail,'#detail').isVisible(),id+' full action')
    await p.evaluate(()=>closeDetail(false))
   }
   const clipped=await p.evaluate(()=>{
    const bad=[]
    for(const id of ['wizard','validation','chips','pin-shake','strength','loadmore','bulk','orbit-view','frame-cut',
     'sprite-loop','vector-player','swipe-confirm','pull-refresh','plans','odometer']){
     const sc=document.querySelector('#gallery .d-'+id),r=sc.getBoundingClientRect()
     for(const el of sc.querySelectorAll('input,button,output,strong')){
      const box=el.getBoundingClientRect()
      if(box.width&&(box.left<r.left-1||box.right>r.right+1||box.top<r.top-1||box.bottom>r.bottom+1))bad.push(id+' '+el.dataset.act)
     }
    }
    return bad
   })
   assert.deepEqual(clipped,[],width+' '+view+': '+clipped)
  }
  assert.deepEqual(errors,[])
  await p.close()
  console.log(width,'grid and list preview actions, tool visibility and bounds passed')
 }
}

;(async()=>{
 const b=await launch()
 try{await migration(b);await compact(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
