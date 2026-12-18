// Check each extracted example against specific expected results, independent
// of the gallery implementation. Start with a fresh 400px canvas and a paused clock.
const assert=require('node:assert/strict')

async function checkEffect(page,id,perform,checks){
 const run=(fn,data)=>page.evaluate(fn,data)
 const scene=page.locator('#mount .sc')
 const first=selector=>scene.locator(selector).first()
 const read=selector=>first(selector).textContent()
 const get=(selector,name)=>first(selector).getAttribute(name)
 const count=selector=>scene.locator(selector).count()
 const step=()=>scene.getAttribute('data-step')
 const text=()=>scene.innerText()
 const actions=async(...list)=>{
  for(const k of list){
   if(typeof k==='number')await page.clock.runFor(k)
   else await perform(page,k)
  }
 }
 const type=(value,index=0)=>run(([v,n])=>{
  const input=document.querySelectorAll('.sc input')[n]
  input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}))
 },[value,index])
 const key=async(k,selector='input')=>{await first(selector).focus();await page.keyboard.press(k)}
 const expect=(message,actual,expected)=>{
  assert.deepEqual(actual,expected,id+' '+message)
  checks.push(message)
 }
 const focused=()=>run(()=>document.activeElement.dataset.act)
 const val=()=>first('input').inputValue()
 const word=()=>read('output')
 const active=()=>get('button[aria-pressed="true"]','data-act')
 const trial=async(selector,dx,dy,cancel=false)=>{
  const target=first(selector),r=await target.boundingBox()
  // The open swipe card has its left quarter clipped by the track.
  const x=Math.round(r.x+r.width*(id==='swipe'?.5:.16)),y=Math.round(r.y+r.height*.5)
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,{steps:5})
  if(cancel)await target.dispatchEvent('pointercancel',{pointerId:1,isPrimary:true,bubbles:true})
  await page.mouse.up();return step()
 }
 const timing=()=>run(()=>document.querySelector('.sc').getAnimations({subtree:true})
  .filter(an=>!(an instanceof CSSTransition)).map(an=>{
   const t=an.effect.getTiming()
   return [Math.round(t.duration*10)/10,Math.round(t.delay*10)/10,t.direction,t.easing]
  }))
 const cue=async()=>{await actions('play');return timing()}
 const loops={
  'fold-sheet':[4,1500,-375], 'signal-return':[3,1500,-200], 'tide-ring':[4,1500,-375],
  'stack-blocks':[3,1500,-130], 'beat-bounce':[3,1000,-130], 'floating-type':[7,1500,130,-910],
  'dot-field':[25,1500,'grid'], 'sand-turn':[2,2400,0], 'draft-card':[5,1500,0],
  'clock-hands':[2,[26400,2200],[-9000,0]], 'orbit-pair':[2,3000,0,0,['normal','reverse']],
  'level-bars':[9,[960,810,960,810,960,810,960,810,960],-130],
  'square-lap':[1,2000,0], 'pendulum':[2,1500,-750], 'nested-squares':[4,1500,-130],
  'gap-ring':[2,[1000,1600],0,0,['normal','reverse']],
  'pixel-snake':[9,1500,[-1500,-1312.5,-1125,-187.5,-1500,-937.5,-375,-562.5,-750]],
  'flip-tile':[1,2000,0]
 }
 if(loops[id]){
  const [n,ms,delay,base=0,dir]=loops[id]
  const arr=await cue()
  // calc(0 * a negative delay) can yield -0ms. Both zeros start on the same tick.
  const actual=arr.map(([t,d,dr])=>[t,d===0?0:d,dr])
  const offset=i=>{
   if(Array.isArray(delay))return delay[i]
   if(delay==='grid')return -110*(Math.floor(i/5)+i%5)||0
   return base+i*delay
  }
  const expected=Array.from({length:n},(_,i)=>[Array.isArray(ms)?ms[i]:ms,offset(i),dir?dir[i]:'normal'])
  await actions('play')
  const frozen=await run(()=>document.querySelector('.ml-object').getAnimations({subtree:true})
   .every(a=>getComputedStyle(a.effect.target).animationPlayState==='paused'))
  await actions('play','finish')
  const cleared=await count('.ml-object')===0 && await count('.ml-app[data-ready="true"]')===1
  return expect('逐个核对 '+n+' 条动画的周期、延迟和方向，暂停后再完成任务',[actual,frozen,cleared],[expected,true,true])
 }
 switch(id){
 case 'spring':{
  const arr=await cue()
  const frames=await run(()=>document.querySelector('.spring-handle').getAnimations()[0].effect.getKeyframes().map(f=>f.computedOffset))
  expect('回弹时长、六个关键帧与第一次切换的状态',[arr[0][0],frames,await get('button','aria-pressed')],[920,[0,.36,.56,.72,.87,1],'false'])
  const reversal=await run(()=>{
   const ball=document.querySelector('.spring-handle'),first=ball.getAnimations()[0]
   first.pause();first.currentTime=75
   const before=getComputedStyle(ball).transform
   ball.closest('button').click()
   const list=ball.getAnimations()
   list[0].pause();list[0].currentTime=0
   const after=getComputedStyle(ball).transform
   return [list.length,Math.abs(new DOMMatrix(before).m41-new DOMMatrix(after).m41)<.01,first.playState]
  })
  expect('75ms 反向不跳位，旧轨迹已经停止',reversal,[1,true,'idle'])
  break
 }
 case 'ripple':{
  await actions('play','play')
  const n=await count('.water-disc')
  await actions(1000)
  expect('连续两次触发，1 秒后波纹清除并恢复初态',[n,await count('.water-disc'),await get('button','aria-pressed')],[2,0,'false'])
  break
 }
 case 'magnetic':{
  const arr=await cue()
  const offsets=await run(()=>document.querySelector('.mag-unit').getAnimations().find(a=>!a.transitionProperty).effect.getKeyframes().map(f=>f.computedOffset))
  expect('激活后的回弹时长与五处轨迹节点',[arr.some(a=>a[0]===950),offsets],[true,[0,.32,.61,.82,1]])
  break
 }
 case 'stagger':{
  const arr=await cue()
  expect('三行入场的时长与延迟',arr.map(a=>a.slice(0,2)),[[570,0],[570,155],[570,310]])
  await actions('play')
  expect('重播只有三条轨迹',(await timing()).length,3)
  break
 }
 case 'morph':{
  const result=await run(()=>{
   const el=document.querySelector('.morph-shape')
   el.click()
   const original=el.getAnimations().find(an=>!an.transitionProperty)
   original.pause();original.currentTime=410
   const read=()=>[getComputedStyle(el).borderRadius,getComputedStyle(el).rotate]
   const old=read()
   el.click()
   const next=el.getAnimations().find(an=>!an.transitionProperty)
   next.pause();next.currentTime=0
   const same=read().join()===old.join()
   next.currentTime=840
   const nearCircle=parseFloat(read()[0])
   next.finish()
   const shapes=[read()[0]]
   for(let i=0;i<2;i++){
    el.click();el.getAnimations().forEach(an=>an.finish())
    shapes.push(read()[0])
   }
   return [original.playState,same,Math.abs(nearCircle-50)<.5,shapes]
  })
  expect('中断后从当前轮廓过渡至圆盘，再变方块和水滴',result,['idle',true,true,['50%','22%','52% 8% 52% 52%']])
  break
 }
 case 'parallax':{
  const arr=await cue()
  const motion=await run(()=>[...document.querySelectorAll('.land-sun,.range')].map(el=>el.getAnimations().find(an=>!an.transitionProperty).effect.getKeyframes()[1].translate))
  expect('四层往返点按轨迹的峰值与时长',[arr[0][0],motion],[1850,['1.5cqw','4cqw','8cqw','13cqw']])
  break
 }
 case 'flip':{
  await key('Space','button')
  const reverse=await get('button','aria-pressed')
  await key('Space','button')
  expect('空格正反翻面，焦点保持在卡片上',[reverse,await get('button','aria-pressed'),await count('button:focus')],['true','false',1])
  break
 }
 case 'reveal':{
  await actions('play',350,'play',975)
  expect('第一次未完成时再次揭示，只保留最终图片与单个标题',[await step(),await count('.mask-unit>*'),await count('.reveal-label')],['2',0,1])
  break
 }
 case 'typing':{
  await actions('play',310,'play')
  const end=await read('.console-line span')
  await actions(1800)
  expect('打字中途跳过，等到整句时长后内容仍正确',[end,await read('.console-line span')],['Design in motion.','Design in motion.'])
  break
 }
 case 'counter':{
  await actions('more',400)
  const mid=await read('strong')
  await actions('more',820)
  const second=await read('strong')
  await actions('less',820)
  expect('400ms 中途继续加，再减一次，按目标值累计',[mid,second,await read('strong')],['7,220','8,480','7,360'])
  break
 }
 case 'shimmer':{
  await actions('play',700,'play',620)
  const busy=await get('.sk-body','aria-busy')
  await actions(700)
  expect('重复加载，早一轮结束不提前撤销忙态',[busy,await get('.sk-body','aria-busy'),await step()],['true',null,'1'])
  break
 }
 case 'path':{
  const arr=await cue()
  const points=await run(()=>{
   const k=document.querySelector('.plane-dot').getAnimations()[0].effect.getKeyframes()
   return [k.length,...[k[0],k.at(-1)].flatMap(x=>[+parseFloat(x.left).toFixed(1),+parseFloat(x.top).toFixed(1)])]
  })
  await actions('play')
  expect('飞行耗时、采样数与起止坐标，往返后回首项',[arr[0][0],points,await step()],[1750,[101,10,70.4,90,25.6],'0'])
  break
 }
 case 'confetti':{
  await actions('play')
  const n=await count('.particle')
  await actions(1500)
  expect('触发后产生 44 片彩纸，1.5 秒后清空',[n,await count('.particle')],[44,0])
  break
 }
 case 'like':{
  await actions('play')
  const n=await count('.particle')
  await actions('play',650)
  expect('点赞后立即取消，计数恢复，粒子清除',[n,await read('.heart-button span'),await get('button','aria-pressed'),await count('.particle')],[14,'128','false',0])
  break
 }
 case 'marquee':{
  const arr=await cue()
  await actions('play')
  const states=await run(()=>[...document.querySelectorAll('.ribbon')].map(el=>getComputedStyle(el).animationPlayState))
  expect('两条轨道反向运行，暂停后保持相位',[arr.map(a=>[a[0],a[2]]),states],[[[7000,'normal'],[7000,'reverse']],['paused','paused']])
  expect('每行只有第一份文本可访问',await run(()=>[...document.querySelectorAll('.ribbon')].map(
   el=>[el.children.length,el.querySelectorAll(':scope > span:not([aria-hidden=true])').length])),[[2,1],[2,1]])
  break
 }
 case 'shared':{
  const values=await run(()=>[0,1,2,3].map(i=>{
   const e=document.querySelectorAll('.shared-item')[i]
   e.focus();e.click()
   const n=document.querySelectorAll('.shared-item[inert]').length
   e.click()
   return [n,document.querySelectorAll('.shared-item[inert],.shared-caption').length,document.activeElement===e]
  }))
  expect('四格逐一打开再收回，后方三项禁用并恢复焦点',values,Array(4).fill([3,0,true]))
  break
 }
 case 'indicator':{
  expect('初始高亮和选中值一致',[await active(),await count('[aria-pressed=true]')],['pick-0',1])
  await actions('pick-2','pick-1')
  expect('跨段后快速切回中段，只有它处于选中态',[await count('button[aria-pressed=true]'),await get('[aria-pressed=true]','data-act')],[1,'pick-1'])
  break
 }
 case 'tilt':{
  const arr=await cue()
  const k=await run(()=>document.querySelector('.tilt-pass').getAnimations().find(a=>!a.transitionProperty).effect.getKeyframes().length)
  expect('点按演示按四个关键姿态播放 1350ms',[arr.some(a=>a[0]===1350),k],[true,4])
  break
 }
 case 'progress':{
  const seq=[]
  for(let i=0;i<3;i++){
   await actions('play',810)
   seq.push([await read('b'),await run(()=>parseInt(document.querySelector('.progress-arc').style.strokeDashoffset))])
  }
  expect('三次前进的百分数与圆弧偏移同步',seq,[['85%',15],['100%',0],['0%',100]])
  break
 }
 case 'bounce':{
  const arr=await cue()
  const k=await run(()=>document.querySelector('.rubber-ball').getAnimations()[0].effect.getKeyframes().map(f=>+f.offset.toFixed(3)))
  expect('球与影共用时长，检查触地、峰顶和复原帧',[arr.map(a=>a[0]),k],[[1620,1620],[0,.28,.31,.468,.61,.64,.746,.83,.86,.927,.97,1]])
  break
 }
 case 'slide':{
  await actions('next','next','prev')
  const arr=await timing()
  expect('前进两次再后退，不累积旧图层',[await step(),await count('.slide-track .photo'),arr.map(a=>a[0])],['1',2,[620,620]])
  break
 }
 case 'easing':{
  const arr=await cue()
  expect('四条曲线共用时长，按顺序改变缓动函数',arr.map(a=>[a[0],a[3]]),['linear','ease-in','ease-out','ease-in-out'].map(name=>[1450,name]))
  break
 }
 case 'wave':{
  await actions('play')
  const vals=await run(()=>[...document.querySelectorAll('.wave-bars span')].map(e=>getComputedStyle(e)).map(s=>[s.animationDuration,s.animationDelay,s.animationDirection]))
  await actions('play')
  expect('37 根声波柱的反向交替、相邻相位与停止状态',[vals.length,vals[0],vals[1],await step()],[37,['0.6s','0s','alternate'],['0.6s','-0.13s','alternate'],'0'])
  break
 }
 case 'loader':{
  await actions('play',1500,'play',600)
  const busy=await get('button','aria-busy')
  await actions(1350)
  expect('等待时重播，旧回调不提前完成新任务',[busy,await get('button','aria-busy'),await step()],['true','false','2'])
  break
 }

 case 'bento':{
  const r=[]
  for(let i=0;i<4;i++){
   await actions('pick-'+i)
   r.push([await active(),await count('.b-unit'),await count('.b-unit[aria-pressed=true]')])
  }
  expect('连续四次选择主位，核对唯一选择与内容数量',r,[1,2,3,0].map(i=>['pick-'+i,4,1]))
  break
 }
 case 'split':{
  const r=[]
  for(const k of ['Home','ArrowRight','End']){
   await key(k)
   r.push(await run(()=>{const b=document.querySelector('.split-line').getBoundingClientRect();return [+document.querySelector('.sc input').value,Math.round(b.x+b.width/2)]}))
  }
  expect('400px 画布中，Home、向右键和 End 调整比例和分隔线坐标',r,[[30,120],[31,124],[70,280]])
  break
 }
 case 'masonry':{
  const all=async()=>run(()=>[...document.querySelectorAll('.masonry-wall button')].map(e=>e.dataset.act).sort().join(','))
  const start=await all()
  await actions('next')
  const second=await all()
  await actions('photo-5','back')
  const grid=[await count('.masonry-wall>div'),await count('.masonry-wall button'),await focused()]
  expect('三列改两列，放大并返回原图，六张图各出现一次',[start===second,await all()===start,grid],[true,true,[2,6,'photo-5']])
  break
 }
 case 'sidebar':{
  await actions('pick-3','pref-0','fold','pick-1','pick-3')
  const closed=await run(()=>document.querySelector('.sidebar-l').offsetWidth)
  await actions('fold')
  expect('折叠和切换栏目后，偏好与当前栏目保持',[closed,await run(()=>document.querySelector('.sidebar-l').offsetWidth),await get('[data-act=pref-0]','aria-checked'),await active()],[52,128,'true','pick-3'])
  break
 }
 case 'master':{
  const resize=width=>run(w=>{
   document.querySelector('#mount').style.width=w+'px'
   return ['.mail-side','.mail-panel'].map(s=>document.querySelector(s).clientWidth)
  },width)
  expect('340px 时左栏 130px、正文 210px',await resize(340),[130,210])
  expect('339px 时先显示列表',await resize(339),[339,0])
  // A short list normally fits. Add content pressure and verify actual scroll restoration.
  await page.addStyleTag({content:'.d-master .mail-side{height:110px}'})
  const y=await run(()=>{
   const list=document.querySelector('.mail-side')
   list.querySelector('[data-act=pick-2]').focus({preventScroll:true})
   list.scrollTop=37
   return list.scrollTop
  })
  assert.ok(y>0)
  await page.keyboard.press('Enter')
  expect('单栏进入后只显示详情',[await focused(),await resize(339)],['back',[0,339]])
  await key('Escape','.mail-back')
  expect('返回同一行和同一滚动位置',[await focused(),await run(()=>document.querySelector('.mail-side').scrollTop)],['pick-2',y])
  await resize(400)
  await actions('pick-2','pick-0')
  expect('查看第三项后切回首项，只剩第二项未读',[await count('.mail-side button.new'),await get('.mail-side button.new','data-act'),await active()],[1,'pick-1','pick-0'])
  break
 }
 case 'dashboard':{
  await actions('pick-1','bar-1','metric-2')
  const rate=(await read('output')).replace(/\s+/g,'')
  const layout=await run(()=>[240,320,339,340,400].map(width=>{
   document.querySelector('#mount').style.width=width+'px'
   const root=document.querySelector('.sc'),cards=[...root.querySelectorAll('.dash-metrics button')]
   const columns=cards.filter(e=>e.offsetTop===cards[0].offsetTop).length
   const fits=root.scrollHeight<=root.clientHeight&&root.scrollWidth<=root.clientWidth
   const height=Math.round(1000*root.querySelector('.dash-bars').getBoundingClientRect().height/width)
   return [columns,fits,height,root.querySelector('.dash-bars .picked').dataset.act]
  }))
  expect('临界宽度两侧卡片重排、柱区高度和选中时段',layout,
   [2,2,2,3,3].map(n=>[n,true,n===2?130:147,'bar-1']))
  expect('汇总卡保留完整访问量',await get('[data-act=metric-0]','aria-label'),'访问量 42,800')
  await actions('pick-0')
  expect('四周第二柱切换转化率后保留时段，再切七日视图',[rate,await count('.dash-bars button')],['第2周7.3%',7])
  const sample=await run(()=>{
   const root=document.querySelector('.sc'),period=dashPeriods[0]
   const select=k=>root.querySelector('[data-act="metric-'+k+'"]').click()
   const capture=()=>[
    root.querySelector('.dash-metrics .picked b').textContent,
    root.querySelector('output strong').textContent,
    Array.from(root.querySelectorAll('.dash-bars i'),el=>el.style.height).every(v=>v==='0%')
   ]
   period.visits.fill(0);period.orders.fill(0)
   select(0);const visits=capture()
   select(2);const empty=capture()
   period.visits.fill(100)
   select(2);const zero=capture()
   period.orders[6]=null
   select(2);return [visits,empty,zero,capture()]
  })
  expect('无访问、有效零比率与缺失数据各自独立',sample,[
   ['0','0',true],['无访问','无访问',true],['0.0%','0.0%',true],['暂无数据','暂无数据',true]
  ])
  break
 }
 case 'kanban':{
  const counts=()=>run(()=>[...document.querySelectorAll('.k-board>div')].map(el=>el.querySelectorAll('button').length))
  const start=await counts()
  await actions('move-0')
  const moved=await counts()
  await actions('move-0')
  expect('第一张连移两次，完成数加一',[await counts(),await read('.k-status')],[[1,2,2],' 2 / 5'])
  await actions('move-0','move-0')
  await actions('move-1')
  const vacant=await count('.k-vacant')
  await actions('move-0','move-0')
  expect('按卡片移动，保留空列并更新三列计数',[start,moved,vacant,await counts()],[[2,2,1],[1,3,1],1,[1,3,1]])
  break
 }
 case 'timeline':{
  const r=[]
  for(const k of [0,1,3]){
   await actions('pick-'+k)
   r.push([await count('.trip-nodes small'),await active()])
  }
  expect('依次切换首项、中项和尾项，每次只展开一项',r,[[1,'pick-0'],[1,'pick-1'],[1,'pick-3']])
  break
 }
 case 'carousel':{
  const target='.travel-book:nth-child(2)'
  for(const d of [12,31,32])expect('向右拖 '+d+'px 后保留首张',await trial(target,d,0),'0')
  expect('取消翻页',await trial(target,38,0,true),'0')
  expect('向右拖 33px 切到第四张',await trial(target,33,0),'3')
  await first(target).click()
  expect('下一次真实点按仍有效',await step(),'0')
  await actions('prev')
  const n=await step()
  await actions('next')
  const wrapped=await step()
  await actions('pick-1')
  expect('从首张反向循环，再前进并通过页点定位',[n,wrapped,await count('.page-dot [aria-pressed=true]'),await active()],['3','0',1,'pick-1'])
  break
 }
 case 'cards':{
  await actions('pick-2')
  const before=await read('.album-summary')
  await actions('dense')
  const compact=await read('.album-summary')
  await actions('dense')
  expect('选第三张，切换密度两次后摘要与选择不变',[before===compact,before===await read('.album-summary'),await active()],[true,true,'pick-2'])
  break
 }
 case 'table':{
  const sizes=()=>run(()=>[...document.querySelectorAll('.file-row td:nth-child(2)')].map(e=>parseInt(e.textContent)))
  await key('Enter','[data-act=sort-1]')
  const asc=await sizes()
  await key('Enter','[data-act=sort-1]')
  expect('键盘连续两次按文件大小排序，比较带单位的数值',[asc,await sizes()],[[2,9,13,18],[18,13,9,2]])
  expect('列标题和排序方向一致',[await count('th[scope=col]'),await count('th[aria-sort]'),await get('th:nth-child(2)','aria-sort')],[3,1,'descending'])
  await actions('sort-2')
  expect('换列恢复升序',[await count('th[aria-sort]'),await get('th:nth-child(3)','aria-sort')],[1,'ascending'])
  break
 }
 case 'holygrail':{
  const getW=()=>run(()=>Math.round(document.querySelector('.editor-center').offsetWidth/4))
  const initial=await getW()
  await actions('layer-2','right')
  const mid=await getW()
  await actions('left')
  const full=await getW()
  await actions('right','left')
  expect('依次隐藏两侧面板，恢复后检查原对象',[initial,mid,full,await get('[data-act=layer-2]','aria-pressed')],[54,77,100,'true'])
  break
 }
 case 'reading':{
  const sizes=()=>run(()=>['.sc h3','.sc p'].map(s=>+parseFloat(getComputedStyle(document.querySelector(s)).fontSize).toFixed(2)))
  const a=await sizes()
  await actions('next')
  const b=await sizes()
  await actions('next')
  expect('仅放大正文，标题保持原尺寸，恢复后字号相同',[a,b,await sizes()],[[20,13.28],[20,15.32],[20,13.28]])
  break
 }
 case 'accordion':{
  const expanded=()=>count('button[aria-expanded=true]')
  const start=await expanded()
  await actions('pick-2')
  const third=await get('button[aria-expanded=true]','data-act')
  await actions('pick-2')
  expect('从第一项切到第三项，再次激活后全部收起',[start,third,await expanded()],[1,'pick-2',0])
  const linked=()=>run(()=>[...document.querySelectorAll('.d-accordion button')].every(b=>{
   const panel=document.getElementById(b.getAttribute('aria-controls'))
   return panel&&!b.contains(panel)&&panel.getAttribute('aria-labelledby')===b.id&&panel.hidden===(b.getAttribute('aria-expanded')==='false')
  }))
  assert.ok(await linked())
  await key('Enter','[data-act=pick-1]')
  expect('展开按钮和独立面板一一对应',[await linked(),await focused()], [true,'pick-1'])
  break
 }
 case 'immersive':{
  await actions('prev')
  const current=await step()
  await actions('hide')
  const n=await count('button')
  await actions('hide')
  const reopened=await step()
  await actions('next')
  expect('末图隐藏再恢复，纯图只剩一个按钮，随后回首图',[current,n,reopened,await step()],['3',1,'3','0'])
  break
 }
 case 'newspaper':{
  const col=()=>run(()=>getComputedStyle(document.querySelector('.sc p')).columnCount)
  const a=await col(),t=await read('p')
  await actions('next')
  const b=await col()
  await actions('next')
  expect('两栏与三栏切换，阅读流保留同一段原文',[a,b,await col(),t===await read('p')],['2','3','2',true])
  break
 }
 case 'responsive':{
  const sizes=await run(()=>{
   const el=document.querySelector('.sc input'),r=[]
   for(const k of [28,49,50,51,72,73,74,92,28]){
    el.value=k;el.dispatchEvent(new Event('input',{bubbles:true}))
    const all=[...document.querySelectorAll('.resp-tiles>div')]
    const count=all.filter(e=>e.offsetTop===all[0].offsetTop).length
    r.push([count,Number(document.querySelector('.responsive-window').dataset.cols)])
   }
   return r
  })
  expect('400px 画布将内框从 28% 调至 92% 再缩小，检查 50% 和 73% 两侧实际列数及标签',sizes,[1,1,2,2,2,3,3,3,1].map(k=>[k,k]))
  break
 }
 case 'bottom':{
  const r=[]
  for(const n of [1,2,0]){
   await actions('pick-'+n)
   r.push([await count('.travel-bar [aria-pressed=true]'),await active(),await read('.travel-screen .between b')])
  }
  expect('三个目的地按顺序切换，页标题与唯一当前项同步',r,[[1,'pick-1','我的行程'],[1,'pick-2','我的收藏'],[1,'pick-0','周末去哪儿']])
  break
 }

 case 'command':{
  await type('STAR')
  await key('Enter')
  const fav=await count('.cmd-library')
  await actions('back')
  await key('ArrowUp')
  expect('空查询从第一个命令向上绕到最后一个',await get('.cmd-list .picked','data-act'),'cmd-2')
  await type('___')
  await key('Enter')
  const no=await count('.cmd-none')
  await key('Escape')
  expect('用英文别名执行筛出的末项，无匹配时回车不执行，退出清空',[fav,no,await val(),await count('.cmd-list button')],[1,1,'',3])
  break
 }
 case 'wizard':{
  await actions('ans-1','next','ans-2','next','prev')
  const second=await active()
  await actions('prev')
  const initial=await active()
  await actions('next','next','next')
  expect('确认前后退两步，选择均保留，完成后生成三天结果',[initial,second,await count('.trip-done li')],['ans-1','ans-2',3])
  break
 }
 case 'drag':{
  const order=()=>run(()=>[...document.querySelectorAll('.grip')].map(b=>b.dataset.act))
  await trial('.grip',0,117,true)
  const kept=await order()
  await trial('.grip',0,117)
  const after=await order()
  await key('ArrowUp','[data-act=grip-0]')
  expect('取消拖动不排序，移至末行后键盘上移仍跟随原对象',[kept,after,await order(),await focused()],[['grip-0','grip-1','grip-2'],['grip-1','grip-2','grip-0'],['grip-1','grip-0','grip-2'],'grip-0'])
  break
 }
 case 'undo':{
  await actions('hide-1','hide-0','hide-2')
  const r=[await count('.undo-cleared')]
  for(let i=0;i<3;i++){
   await actions('undo')
   r.push(await focused())
  }
  r.push(await count('.undo-stack button'))
  expect('依次归档三项，再逐次撤销，核对焦点和总数',r,[1,'hide-2','hide-0','hide-1',3])
  break
 }
 case 'confirm':{
  await actions('confirm')
  const a=await focused()
  await page.keyboard.press('Escape')
  const b=await focused()
  await actions('confirm','delete')
  const c=await focused()
  await actions('reset')
  expect('首次确认默认聚焦取消，退出和恢复都回到移除入口',[a,b,c,await focused()],['cancel','confirm','reset','confirm'])
  break
 }
 case 'searchbox':{
  await type('  TeA  ')
  const n=await count('.where-matches button')
  await actions('place-2','back')
  const r=[n,await val(),await focused()]
  await actions('clear')
  r.push(await count('.where-matches button'))
  expect('忽略大小写与空白，查看返回后保留原始输入和焦点',r,[1,'  TeA  ','place-2',3])
  break
 }
 case 'filter':{
  const r=[]
  for(const k of ['tag-0','tag-1','tag-2','tag-1','reset']){
   await actions(k)
   r.push(await count('.matched-tools>div'))
  }
  expect('叠加三个过滤条件，撤销中项再重置',r,[3,2,1,2,4])
  break
 }
 case 'toggle':{
  await actions('sw-2','sw-0')
  const off=await count('[role=switch]:disabled')
  await actions('sw-0')
  expect('父开关关停两个子开关，重开后子项原值保留',[off,await count('[aria-checked=true]')],[2,3])
  break
 }
 case 'rating':{
  const item=page.locator('.sc [data-act=pick-2]')
  await item.dispatchEvent('pointerover',{pointerType:'mouse'})
  const r=[await count('.rate-stars .lit'),await active()]
  await item.dispatchEvent('pointerout',{pointerType:'mouse'})
  r.push(await count('.rate-stars .lit'))
  await actions('pick-5')
  expect('点击第五星后才正式提交',await active(),'pick-5')
  await actions('clear')
  r.push(await count('[aria-pressed=true]'))
  expect('预览第二星不提交，移出仍为四星，清空后没有选中项',r,[2,'pick-4',4,0])
  break
 }
 case 'validation':{
  await type('a')
  await actions('submit')
  const bad=await get('input','aria-invalid')
  await type('a-b')
  await key('Enter')
  await actions('revise')
  const saved=await val()
  await actions('submit','again')
  expect('无效输入、修改已保存值和重新新建',[bad,saved,await val()],['true','a-b',''])
  break
 }
 case 'hold':{
  const rect=await first('.hold-btn').boundingBox()
  const x=Math.round(rect.x+rect.width/2),y=Math.round(rect.y+rect.height/2)
  const interruptions={
   outside:'移出按钮再移回', 'outside-canvas':'移出整个画布',blur:'窗口失去焦点',
   lostpointercapture:'按钮失去指针捕获',pointercancel:'系统取消手势'
  }
  for(const [cancel,label] of Object.entries(interruptions)){
   await page.mouse.move(x,y);await page.mouse.down();await actions(400)
   if(cancel==='outside'){
    await page.mouse.move(x,rect.y-5)
    await page.mouse.move(x,y)
   }else if(cancel==='outside-canvas')await page.mouse.move(415,260)
   else if(cancel==='blur')await run(()=>window.dispatchEvent(new Event('blur')))
   else await first('.hold-btn').dispatchEvent(cancel,{pointerId:1,isPrimary:true,bubbles:true})
   await actions(850);await page.mouse.up()
   expect(label+'后不确认',[await step(),await scene.evaluate(el=>el.classList.contains('holding'))],['0',false])
   assert.match(await read('.hold-text'),/取消/)
  }
  const r=[]
  await page.locator('.hold-btn').focus()
  for(const t of [1199,1200]){
   await page.keyboard.down('Space')
   await actions(t)
   await page.keyboard.up('Space')
   await actions(30)
   r.push(await step())
  }
  expect('键盘持续按住 1199ms 和 1200ms，检查释放后是否确认',r,['0','2'])
  break
 }
 case 'swipe':{
  const card='.swipe-card'
  for(const dx of [12,18,-18])expect((dx<0?'向左':'向右')+'拖 '+Math.abs(dx)+'px 后保持收起',await trial(card,dx,0),'0')
  expect('超过阈值展开',await trial(card,-19,0),'1')
  expect('右滑取消保留展开',await trial(card,24,0,true),'1')
  expect('右滑收回',await trial(card,19,0),'0')
  const hidden=await count('.swipe-archive[inert]')
  await actions('show')
  const visible=await count('.swipe-archive[inert]')
  await actions('archive','reset')
  expect('点按露出归档，再归档并撤销，隐藏按钮不可聚焦',[hidden,visible,await count('.swipe-archive[inert]')],[1,0,1])
  break
 }
 case 'disclosure':{
  await actions('next')
  await type(72)
  await actions('pick-2','next')
  const hidden=await count('input')
  await actions('next')
  expect('改为 72% 与 3 倍，收起时移除滑杆，重开恢复数值',[hidden,await val(),await active()],[0,'72','pick-2'])
  break
 }
 case 'empty':{
  await actions('next')
  await type('  ')
  const disabled=await count('[data-act=add]:disabled')
  await type('<b>清单</b>')
  await actions('add','check')
  expect('空白不可提交，尖括号按原文显示，条目可勾选',[disabled,await read('.list-entry'),await get('.list-entry','aria-pressed')],[1,'<b>清单</b>','true'])
  break
 }
 case 'loadmore':{
  const rows=()=>count('.log-rows>div')
  const r=[await rows()]
  await actions('add',150)
  r.push(await count('[data-act=add]:disabled'))
  await actions(400)
  r.push(await rows())
  await actions('add',550)
  r.push(await rows())
  await actions('reset')
  r.push(await rows())
  expect('3、6、9 条分批追加，忙碌时禁用，重置回三条',r,[3,1,6,9,3])
  break
 }
 case 'bulk':{
  await actions('sel-1','finish','all')
  const n=await count('.bulk-list [aria-pressed=true]')
  await actions('finish')
  expect('处理第二项后全选只取余下两项，完成后不允许重复执行',[n,await count('.bulk-list :disabled'),await count('[data-act=finish]:disabled')],[2,3,1])
  break
 }
 case 'inline':{
  await actions('edit')
  await type('  海岸  ')
  await key('Enter')
  await actions('edit')
  await type('草稿')
  await key('Escape')
  expect('回车去除首尾空白，另一次编辑取消时保留上次保存值和焦点',[await read('.between b'),await focused()],['海岸','edit'])
  break
 }
 case 'tour':{
  await actions('next','end')
  const skip=(await text()).includes('跳过')
  await actions('reset','pick-2','next')
  expect('跳过后重播，直接选最后一步并正常结束',[skip,(await text()).includes('已了解'),await focused()],[true,true,'reset'])
  break
 }
 case 'drawer':{
  await actions('next')
  for(const dy of [12,20,-24])expect((dy<0?'上拉':'下拉')+Math.abs(dy)+'px 后保持打开',await trial('.u-handle',0,dy),'1')
  expect('取消后保留抽屉',await trial('.u-handle',0,22,true),'1')
  expect('超过 20px 收起',await trial('.u-handle',0,21),'0')
  await actions('next');await first('.u-handle').click()
  expect('单击拖柄收起',await step(),'0')
  await actions('next','mode-2','next')
  const sel=await active()
  const handle=await first('.u-handle').boundingBox()
  await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2)
  await page.mouse.down()
  await key('Escape','.u-handle')
  await page.mouse.move(150,200)
  await page.mouse.up()
  expect('选择第三项后重开，退出键关闭且焦点返回入口',[sel,await count('.u-sheet'),await focused()],['mode-2',0,'next'])
  await actions('next')
  expect('拖动中退出后仍能重新拖动',await trial('.u-handle',0,21),'0')
  break
 }
 case 'color':{
  expect('默认 HSL 换算',[await read('.color-block b'),await run(()=>getComputedStyle(document.querySelector('.color-block')).backgroundColor)],['#7A64E8','rgb(122, 100, 232)'])
  const r=[]
  for(const [h,s,l] of [[0,100,50],[360,100,50],[260,74,0],[250,74,100]]){
   await type(h)
   await type(s,1)
   await type(l,2)
   r.push(await read('.color-block b'))
  }
  expect('色相 0° 与 360° 等价，明度两端为纯黑与纯白',r,['#FF0000','#FF0000','#000000','#FFFFFF'])
  break
 }
 case 'context':{
  await actions('menu','star','menu')
  const t=await read('[data-act=star]')
  await page.keyboard.press('Escape')
  expect('标星后菜单改为反向操作，退出后焦点回到更多',[t,await count('.context-pop'),await focused()],['取消标星',0,'menu'])
  break
 }
 case 'compareSlider':{
  const r=[]
  for(const k of ['Home','ArrowRight','End']){
   await key(k)
   r.push([await val(),await run(()=>{const b=document.querySelector('.split-line').getBoundingClientRect();return Math.round(b.x+b.width/2)})])
  }
  expect('400px 容器用键盘走到两端并微调，测量分隔线位置',r,[['6',24],['7',28],['94',376]])
  break
 }

 case 'ink-switch':case 'bell':case 'rocker':case 'bloom-toggle':{
  const states=async()=>[await get('[role=switch]','aria-checked'),await get('[role=switch]','aria-label')]
  const [start,name]=await states()
  await key('Space','[role=switch]')
  const on=await states()
  await key('Enter','[role=switch]')
  const off=await states()
  const extra=id==='bloom-toggle'?await count('button i'):1
  expect('空格开启再回车关闭，检查开关值及可访问名称保持一致',[start,on,off,extra],['false',['true',name],['false',name],id==='bloom-toggle'?9:1])
  break
 }
 case 'detent':{
  const r=[]
  for(const k of ['Home','ArrowRight','End']){
   await key(k)
   r.push([await get('input','aria-valuetext'),await count('.mc-knob .lit')])
  }
  expect('键盘最小、单格前进和最大档同步点亮的刻度与读数',r,[['0%',1],['10%',2],['100%',11]])
  break
 }
 case 'odometer':{
  const r=[await word()]
  await actions('plus')
  r.push(await word())
  await actions(...Array(10).fill('plus'))
  r.push(await word(),await focused(),await count('[data-act=plus]:disabled'))
  await actions(...Array(19).fill('minus'))
  r.push(await word(),await focused(),await count('[data-act=minus]:disabled'))
  expect('检查 09 进位，01 和 20 两端禁用同向按钮并转移焦点',r,['09','10','20','minus',1,'01','plus',1])
  break
 }
 case 'leaf-tabs':{
  const r=[]
  for(const n of [1,2,0]){
   await key('Enter','[data-act=pick-'+n+']')
   r.push([await active(),await focused(),await read('.mc-pages p b')])
  }
  expect('逐页切换，当前项、标题与键盘焦点一致',r,[[1,'潮水的方向'],[2,'雨落京都'],[0,'高地来信']].map(([n,t])=>['pick-'+n,'pick-'+n,t]))
  break
 }
 case 'tide-progress':{
  const r=[]
  for(const v of [0,62,100,99]){
   await type(v)
   r.push([await word(),await count('.full-tide')])
  }
  expect('水位到 100% 时隐藏波浪，回到 99% 再显示',r,[['0%',0],['62%',0],['100%',1],['99%',0]])
  break
 }
 case 'strike':{
  const state=async()=>[await word(),await count('button[aria-pressed=true]')]
  const r=[await state()]
  await actions('1')
  r.push(await state())
  await actions('0')
  r.push(await state())
  expect('勾选第二项后取消第一项，合计与勾选数一致',r,[['1 / 3',1],['2 / 3',2],['1 / 3',1]])
  break
 }
 case 'pebble':{
  await actions('rank-5','rank-2','rank-2')
  expect('从五分改为两分再点同分，只有第二颗被选中',[await count('button.lit'),await count('[aria-pressed=true]'),await active()],[2,1,'rank-2'])
  break
 }
 case 'notches':{
  const r=[]
  for(const k of ['Home','ArrowRight','End']){
   await key(k)
   r.push([await word(),await read('.at')])
  }
  expect('键盘端点和逐格调节，0 档读作关闭',r,[['关闭','0'],['1 档','1'],['5 档','5']])
  break
 }
 case 'strength':{
  const r=[]
  for(const s of ['','ab','abcdefg','abcdefgh','abcd1234','abcd1234!','abcd1234!?']){
   await type(s)
   r.push(await count('.mc-grade .lit'))
  }
  expect('用虚构字符检查空串、7/8 和 9/10 位边界',r,[0,1,1,2,3,3,4])
  break
 }
 case 'chips':{
  await type(' 海岸 ')
  await key('Enter')
  await type('海岸')
  await actions('add')
  const r=[await count('[data-act^="rm-"]'),await val()]
  await type('')
  await key('Backspace')
  r.push(await count('[data-act^="rm-"]'))
  await type('中文')
  await run(()=>document.querySelector('.sc input').dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:'Enter',isComposing:true})))
  r.push(await count('[data-act^="rm-"]'))
  expect('拒绝同名保留草稿，空输入可退格，组词回车不生成标签',r,[3,'海岸',2,2])
  await type('海岸')
  await run(()=>document.querySelector('.sc input').setSelectionRange(1,1))
  await first('[data-act=rm-0]').click()
  expect('删除其他标签保留草稿和光标',[await val(),await run(()=>document.activeElement.selectionStart),await count('[data-act=rm-0]')],['海岸',1,1])
  await key('Enter');await actions('rm-0')
  expect('重排后的移除键只影响对应标签',await get('[data-act=rm-0]','aria-label'),'移除海岸')
  break
 }
 case 'plans':{
  await actions('pick-1','pick-1')
  expect('重复选团队方案，保持唯一选择且总价只计一次',[await active(),await count('[aria-pressed=true]'),(await read('small')).includes('69')],['pick-1',1,true])
  break
 }
 case 'copy-morph':{
  await first('button').focus()
  await actions('copy',20)
  const result=[await run(()=>window.testCopy),await read('small')]
  await actions(1800);result.push(await read('small'))
  expect('反馈可播报，复位不移动焦点',[await get('small','role'),await focused()],['status','copy'])
  expect('模拟剪贴板成功，核对内容和 1800ms 后的反馈复位',result,['#285647','已复制色值','点按复制色值'])
  const feedback=await run(async()=>{
   const results=[],requests=[]
   const click=()=>document.querySelector('[data-act=copy]').click()
   const label=()=>document.querySelector('.mc-box small').textContent
   document.execCommand=()=>false
   let fallback=0
   window.prompt=()=>{fallback++}
   navigator.clipboard.writeText=()=>new Promise((resolve,reject)=>requests.push({resolve,reject}))
   const reply=async(index,state)=>{requests[index][state]();await Promise.resolve();await Promise.resolve()}
   click();click();await reply(1,'reject');await reply(0,'resolve');results.push(label(),fallback)
   click();click();await reply(3,'resolve');await reply(2,'reject');results.push(label(),fallback)
   click();document.querySelector('[data-reset]').click();await reply(4,'reject');results.push(label(),fallback)
   click();api.destroy();await reply(5,'reject');results.push(fallback)
   return results
  })
  expect('只接受最后一次结果，重置和卸载后不出现旧弹窗',feedback,['请手动复制色值',1,'已复制色值',1,'点按复制色值',1,1])
  break
 }
 case 'plane-send':{
  await type('  ')
  await actions('go')
  const invalid=await get('input','aria-invalid')
  await type(' 中文消息 ')
  await key('Enter')
  await actions(600)
  expect('空输入不发送，回车模拟发出一次并清空草稿',[invalid,await read('.mc-sent span'),await count('.mc-sent'),await val()],['true','中文消息',1,''])
  break
 }
 case 'download-ring':{
  await actions('go',200,'go')
  const n=await step()
  await actions(900)
  const stop=await step()
  await actions('go',5000)
  const end=await step()
  await actions(400)
  expect('下载暂停后进度冻结，继续后准确停在 100%',[n,stop,end,await step()],['6','6','100','100'])
  break
 }
 case 'pin-shake':{
  const r=[]
  for(const s of ['123','4321','1234']){
   await type(s)
   r.push(await step())
  }
  expect('仅用公开演示码检查未满、失败和重输成功状态',r,['0','2','1'])
  break
 }
 case 'magnet-grid':{
  const center=()=>run(()=>{const items=[...document.querySelectorAll('.mg-field i')],hot=items.flatMap((e,i)=>e.classList.contains('hot')?[i%13]:[]);return hot.reduce((a,x)=>a+x,0)/hot.length})
  await key('Enter','button')
  const a=await center()
  await key('Enter','button')
  expect('13×7 点阵使用回车将高亮中心由左移到右',[await count('.mg-field i'),a<6,(await center())>6],[91,true,true])
  break
 }
 case 'jelly-pad':{
  const pos=()=>run(()=>{const r=document.querySelector('.mg-drag').getBoundingClientRect();return [r.x,r.y]})
  const a=await pos()
  await trial('button',350,190)
  const b=await pos()
  await trial('button',150,70,true)
  expect('关闭动效，拖到画布外松手或取消后回初始位置',[b,await pos()],[a,a])
  break
 }
 case 'hue-orbit':{
  const b=await page.locator('.sc button').boundingBox()
  await page.mouse.click(b.x+b.width/2,b.y+4)
  const r=[await word()]
  for(const k of ['ArrowLeft','ArrowRight','Enter']){
   await key(k,'button')
   r.push(await word())
  }
  expect('从正上方 0° 跨边界，再以回车增加 30°',r,['0°','359°','0°','30°'])
  break
 }
 case 'merge-drops':{
  const r=[]
  for(const n of [0,32,100]){
   await type(n)
   r.push(await run(()=>{const [a,b]=[...document.querySelectorAll('.mg-drops i')].map(e=>e.getBoundingClientRect().x);return Math.round(b-a)}))
  }
  expect('400px 画布的间隔值 0、32 和 100，测量两滴圆心像素距离',r,[0,64,200])
  break
 }
 case 'cord':{
  const r=[]
  for(const [dy,c] of [[20,false],[21,true],[21,false]])r.push(await trial('button',0,dy,c))
  expect('400px 画布下，20px 不切换，21px 取消不切换，正常释放切换',r,['0','0','1'])
  break
 }
 case 'coin':{
  const r=[]
  for(const sample of [.24,.24,.67]){
   await run(x=>Math.random=()=>x,sample)
   await actions('flip')
   r.push((await read('small')).replace(/\s+/g,''))
  }
  expect('固定三次抽样，连续两次同面仍各计一次',r,['第1次·太阳','第2次·太阳','第3次·月亮'])
  break
 }
 case 'ripple-pad':{
  await key('Enter','button')
  const a=await count('button i')
  await actions(280)
  expect('减少动效下按键只产生一个中心圆，260ms 后清除',[a,await count('button i')],[1,0])
  break
 }
 case 'swipe-confirm':{
  const track=await first('button').boundingBox()
  const x=Math.round(track.x+track.width/2),y=Math.round(track.y+track.height/2)
  const fromTrack=async(...offsets)=>{
   await page.mouse.move(x,y);await page.mouse.down()
   for(const dx of offsets){
    await page.mouse.move(x+dx,y)
    const clear=await run(()=>{
     const box=q=>document.querySelector('.sc '+q).getBoundingClientRect()
     const rail=box('button'),hint=box('output'),thumb=box('b')
     return hint.left>rail.left&&hint.right<rail.right&&(hint.right<thumb.left||hint.left>thumb.right)
    })
    assert.ok(clear,'滑块不盖住提示 '+dx)
   }
   const hint=await word();await page.mouse.up()
   return [hint,await step()]
  }
  expect('从轨道中间起拖，退回后不确认',await fromTrack(8,110,114,120,228,199),['向右滑动确认','0'])
  expect('从轨道中间拖满阈值',await fromTrack(200),['松手确认','1'])
  await key('Enter','button')
  const r=[]
  for(const [dx,c] of [[196,false],[228,true],[200,false]])r.push(await trial('button',dx,0,c))
  await key('Enter','button')
  r.push(await step())
  expect('400px 画布测试低于阈值、越界取消、恰好 200px 确认和复位',r,['0','0','1','0'])
  break
 }
 case 'pull-refresh':{
  const r=[]
  for(const [dy,c] of [[31,false],[32,true],[32,false]])r.push(await trial('button',0,dy,c))
  await actions(510)
  r.push(await word())
  expect('400px 画布检查 31px、32px 取消和 32px 正常下拉',r,['0','0','1','已更新 1 次'])
  const previous=await read('button b')
  await actions('push',150,'push')
  await trial('button',0,55)
  await actions(349)
  expect('合并刷新时不提早报告完成',await word(),'正在刷新…')
  expect('等待中保留上次完成数和原列表',[await run(()=>api.s.completed),await read('button b')],[1,previous])
  await actions(1)
  expect('重复点击和下拉都不增加次数或重置期限',await word(),'已更新 2 次')
  break
 }
 case 'elastic':{
  const point=()=>run(()=>{const c=document.querySelector('.sc circle');return [c.getAttribute('cx'),c.getAttribute('cy')]})
  await trial('button',120,48)
  const a=await point()
  await trial('button',-180,120,true)
  expect('减少动效下释放或取消，弦中点都立即复位',[a,await point()],[['50','25'],['50','25']])
  break
 }
 case 'domino':{
  const r=[]
  for(const k of ['0','3','7']){
   await actions(k)
   r.push(await count('.fallen'))
   await actions(k)
   r.push(await count('.fallen'))
  }
  expect('从首、第四和末牌启动，再次激活复原',r,[8,0,5,0,1,0])
  break
 }
 case 'scrub':{
  const r=[]
  for(const n of [0,9,24,30,60]){
   await type(n)
   r.push([await word(),await count('.mg-wave .lit')])
  }
  expect('核对 0、9、24、30、60 秒的格式和波形亮柱数量',r,[['00:00',0],['00:09',8],['00:24',21],['00:30',27],['01:00',53]])
  break
 }
 case 'snap-grid':{
  await trial('button',220,-90,true)
  expect('取消吸附回原格',(await word()).replace(/\s+/g,''),'第2行·第3列')
  await key('ArrowLeft','button')
  await trial('button',220,-90,true)
  expect('取消保持上次已落格位置',(await word()).replace(/\s+/g,''),'第2行·第2列')
  const b=await page.locator('.sc button').boundingBox()
  await page.mouse.click(b.x+.92*b.width,b.y+.10*b.height)
  const a=await word()
  await key('ArrowDown','button')
  expect('点选右上后方向键下移一行，列保持为第五列',[a,await word()].map(s=>s.replace(/\s+/g,'')),['第1行·第5列','第2行·第5列'])
  break
 }
 case 'radial-menu':{
  await actions('open')
  const n=await count('.mg-fan button')
  await actions('1','open','open')
  expect('展开五个工具，选择后再直接关闭，保留选择并回焦主键',[n,await count('.mg-fan button'),await read('small'),await focused()],[6,1,'文字','open'])
  break
 }
 case 'step-track':{
  await actions('option-0','next','option-1','next','pick-0','option-1','next')
  const spec=await active()
  await actions('next','next','next')
  expect('返回第一步修改内容后保留规格，完成重启回首步',[spec,await count('[aria-current=step]'),await get('[aria-current=step]','data-act')],['option-1',1,'pick-0'])
  break
 }
 case 'breath-orb':{
  await actions('breath',3900,'breath',9000,'breath',99)
  expect('暂停期间不累计',await word(),'展开 1')
  await actions(1)
  expect('恢复后保留不足一秒的进度',await word(),'收拢 4')
  await actions('breath')
  await run(()=>document.querySelector('[data-reset]').click())
  const r=[]
  await actions('breath')
  for(const ms of [10,3000,1000,3000,1000]){
   await actions(ms)
   r.push(await word())
  }
  expect('完整连续 8 秒，核对展开、收拢、倒数和循环',r,['展开 4','展开 1','收拢 4','收拢 1','展开 4'])
  break
 }
 default:assert.fail('No independent check for '+id)
 }
}

module.exports=checkEffect
