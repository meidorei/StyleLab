// An application follows its cover. The studio can still try the style in any scene.
const applicationTips={
  'bento-ui':'点房名选房，拖动滑杆对照亮度。用另一间房右侧的灯键关灯，当前房间保持不变。',
  apple:'在房间里设置亮度与灯色，再用全屋开关一起开灯或关灯。顶部显示开启的盏数。',
  neo:'按圆键试听，拖动凹槽中的进度条定位。切歌时可以看到封面和曲名一起更新。',
  skeuo:'播放一首歌，转动金属旋钮调音量，对照指针和电平变化。',
  y2k:'点按或沿盘缘拖动，从十二点起顺时针定位。用方向键逐秒调整，展开「分段听」可直接试听某段。',
  china:'翻开一卷，在段落旁添加书签。切换卷册后，点书签回到之前读过的位置。',
  'soft-glow':'在对话中比较标题字号，给喜欢的消息点亮爱心。输入内容只在本页模拟发送。',
  discord:'在摄影小组回应拍摄邀请，核对集合时间，添加看展行程。切换频道后可以回来继续讨论。',
  filmnoir:'拖动时间轴切换镜头，打开字幕。将短片加入片单，换一部后可从片单找回。',
  linear:'从迭代列表中选一条议题，调整优先级和负责人。标记完成后核对本轮进度。',
  jelly:'轻按灯罩开关灯，横拖或按方向键调亮度，拉珠换灯色。选好时长再开启定时，随时可取消。',
  vapor:'横拖落日调台，点播放试听。用「存台」记住频率，在「已存」里切回或移除。',
  cassette:'快退或快进 5 秒，记下听到这一刻的感受。点手记旁的时间回听。',
  oled:'沿波形定位，点月亮选时长。只计播放时间，暂停和换曲都保留余量。再点月亮可改时长或取消。',
};
function studyScene(item){
  const view=instances.get(item.id);
  const [name,icon,tip]=scenes[item.design.scene];
  return view?[view.title,view.icon,view.tip]:[styleNotes.get(item.id).title||name,icon,applicationTips[item.id]||tip];
}
function studyHTML(){
  return instances.has(studyItem.id)?instanceHTML(studyItem):productHTML();
}
function mountStudy(){
  const page=$('.pd-app[data-case]',detail);
  if(page)disposeProduct=mountInstance(page);
  else if(guideBoards.has(studyItem.id)){
    const board=guideBoards.get(studyItem.id);
    board.mount(productHost());
    disposeProduct=()=>board.unmount();
  }else mountProduct();
}
const roleNames=['页面背景','内容表面','正文文字','主操作','辅助色'];
const roleKeys=['background','surface','text','accent','secondary'];
function contrastRatio(a,b){
  const x=luminance(a)+.05,y=luminance(b)+.05;
  return (Math.max(x,y)/Math.min(x,y)).toFixed(2);
}
function colorVariables(item,scope=':root'){
  return scope+' {\n'+item.design.colors.map((c,i)=>'  --'+roleKeys[i]+': '+c+';').join('\n')+
    '\n  --on-accent: '+overColor(item.design.colors[3])+';\n}';
}
function studyApplication(item,scene){
  const guide=styleNotes.get(item.id);
  if(scene===guide.other)return guide.transfer;
  return item.desc;
}
function studySummary(item){
  const {notes,caution}=styleNotes.get(item.id);
  return `<details class="study-summary"><summary>指南实例 · ${studyScene(item)[0]} ${ic('ChevronDown')}</summary>
   <dl>${notes.map(n=>`<div><dt>${n.label}</dt><dd>${n.text}</dd></div>`).join('')}</dl>
   <p>${caution}</p></details>`;
}
function studyNav(item){
  return `<div class="study-nav" role="group" aria-label="风格指南章节">
    <button data-jump="case" aria-current="location">应用实例</button>
    <button data-jump="points">设计拆解</button>
    <button data-jump="spec">设计参数</button>
    <button data-jump="cover">封面细节</button>
    ${skillOpen(item.id)}
  </div><div class="study-save">${pin(item.id)}${fav(item.id)}</div>`;
}
function studyPoints(item){
  const {notes,caution}=styleNotes.get(item.id);
  const back=!instances.has(item.id)&&studyReturnLabels[item.design.scene];
  return `<div class="study-points" data-chapter="points" tabindex="-1">
    <div class="study-points-title"><h3>设计拆解</h3><span>点选条目，在界面中定位</span></div>
    ${back?`<div class="study-return" hidden><button data-study-return>${ic('ArrowLeft')}${back}</button><span>继续查看标注</span></div>`:''}
    ${notes.map(({label,text},i)=>`<button data-point="${i}" aria-pressed="false" aria-label="定位${label}。${text}">
      <span>${padNumber(i+1)}</span><span><b>${label}${ic('Scan')}</b>${text}</span></button>`).join('')}
    <div class="study-caution">${ic('Lightbulb')}<p>${caution}</p></div>
  </div>`;
}
function studyPreview(item){
  const [name,icon,tip]=studyScene(item);
  return `<div class="study-preview">
   <div class="study-tools"><strong>${ic(icon)}${name}</strong>
    <div class="study-width">
     ${iconAction('Monitor','宽屏查看','data-study-width="wide"',true)}
     ${iconAction('Smartphone','手机宽度','data-study-width="narrow"',false)}
    </div>
    <button data-use-theme="${item.id}" aria-label="在组合实验室用${scenes[labState.scene][0]}对比${item.zh}">实验室对比${ic('ArrowUpRight')}</button>
   </div>
   <div class="lab-window study-stage">${studyHTML()}</div>
   <div class="study-caption" aria-live="polite" aria-atomic="true">${ic('MousePointerClick')}<span>${tip}</span></div>
  </div>`;
}
function studyRoles(item){
  const colors=item.design.colors;
  const [base,surface,ink,accent,secondary]=colors;
  const ratio=(text,a,b)=>`<span><i style="color:${a};background:${b}">Aa</i>${text} <b>${contrastRatio(a,b)}∶1</b></span>`;
  return `<div class="study-colors">
    <div class="study-row"><h4>场景配色</h4><button data-copy="${colors.join(' ')}">${ic('Copy')}复制色值</button></div>
    <div class="study-swatches">${colors.map((c,i)=>`<button data-copy="${c}" aria-label="复制${roleNames[i]} ${c}">
      <i style="background:${c};color:${overColor(c)}">${ic('Copy')}</i>${roleNames[i]}<code>${c}</code>
    </button>`).join('')}</div>
    <h4>纯色对比度</h4><div class="study-ratios">
     ${ratio('正文与表面',ink,surface)}${ratio('主按钮文字',overColor(accent),accent)}${ratio('辅助色文字',overColor(secondary),secondary)}
    </div>
    <small>按上面的纯色色值计算。使用图片、渐变或半透明背景时，还要检查文字下方最亮和最暗的位置。</small>
  </div>`;
}
function studyTransfer(item){
  const {other,transfer}=styleNotes.get(item.id);
  return `<div class="study-transfer">
    <div class="study-row"><h4>换个场景用</h4><span class="study-code"><button data-recipe title="复制 .style-card 组件样式">${ic('Copy')}复制 CSS</button>
      <button data-recipe-html title="复制含样式与可展开说明的 HTML 片段">${ic('CodeXml')}复制 HTML</button></span></div>
    <div class="skin study-swatch" ${paintStyle(item)}>
     <div class="study-surface">
      <h5>${scenes[other][0]}</h5><p>${transfer}</p>
      <button data-transfer="${other}">打开${scenes[other][0]}${ic('ArrowUpRight')}</button>
     </div>
    </div>
    <div class="study-measures"></div>
  </div>`;
}
const studyBody=()=>$('.study-body',detail);
function studyPage(item){
  const {id,zh,en,design}=item,entry=styleNotes.get(id);
  return `<div class="study-body" role="region" aria-label="风格指南正文" tabindex="-1" autofocus>
   <div class="motion-preference" hidden></div>
   <section class="study-case" data-chapter="case" tabindex="-1" aria-labelledby="example-title">
     <div class="study-heading">
      <h2 id="example-title">${zh}</h2><span lang="en">${en}</span>
      <p>${entry.lead}</p>
     </div>
     ${studyPreview(item)}${studyPoints(item)}
   </section>
   <section class="study-section" data-chapter="spec" tabindex="-1" aria-label="设计参数">
    <div class="study-row"><h3>设计参数</h3><button class="action" data-brief="${id}">${ic('Copy')}复制提示词</button></div>
    <div class="study-scale"></div>
    <div class="study-spec">${studyRoles(item)}${studyTransfer(item)}</div>
    <div class="study-types">
      <div class="study-row"><h4>字体与层级</h4><button data-type-css>${ic('Copy')}复制排版 CSS</button></div>
      <div class="study-type-grid"></div>
      <small>字号、字重和行高取自上方实例，示例文字固定。字体按优先顺序排列，设备缺少某种字体时会使用下一种。</small>
    </div>
   </section>
   <section class="study-section study-cover" data-chapter="cover" tabindex="-1" aria-label="封面细节">
    <div class="demo-area"><div class="detail-box">${sample(item,true)}</div>${demoTools(item)}</div>
    <div class="study-context"><h3>封面细节</h3><p class="explanation">${item.desc}</p>
     ${tipBlock(design.original?item:{tip:coverHint(item)})}
     ${showTags(item)}${showPalette(item)}
     <div class="study-links">
      <button class="action try-lab" data-experience="${id}" data-target-scene="${design.scene}">${ic(scenes[design.scene][1])}打开${scenes[design.scene][0]}场景</button>
      ${iconAction('Link','复制风格链接','data-study-link')}
     </div>
    </div>
   </section>
  </div>`;
}
function coverHint(item){
  if(item.id==='figma')return '在首页点图案切换图形，拖动中心或角点移动和缩放。进入海报编排时，图层名称和选框跟着所选图案变化。';
  if(item.id==='spectrum')return '在首页选一组色样，主标和社交封面会一起换色。进入品牌资产配色后，可以查看名片上的同一组颜色。';
  const {scene,treatment}=item.design;
  if(item.id==='notepaper')return '点一模或两模换算克数。点彩签或照片换一组原料，从首页进入配方页时沿用刚选的份量。';
  if(item.id==='dark')return '在首页切换日、周、月，点按曲线或用方向键选定余额。打开应用实例可从这个时点开始对账。';
  if(item.id==='midnight')return '点日期或右上角的序号切换告警，点峰值切换近 7 天和 14 天。进入应用实例后核对该服务出错的分钟。';
  if(item.id==='bento-ui')return '在首页点房名切换房间，点主灯开关灯，点百分比调整亮度。打开总览后可以继续调这间房。';
  if(item.id==='vision')return '在首页点灯位名称切换位置，点观影或专注试光。打开客厅布光后，可以继续调整同一盏灯。';
  if(item.id==='twitch')return '在首页点片名切换节目，点画面为镜头喝彩，再点一次即可撤回。进入放映室后，可以在本页聊天里找到这条回应。';
  if(item.id==='vscode')return '点文件名切换文稿，点蓝色状态条往返源码与预览。打开应用实例后，可以接着改这份文稿。';
  if(item.id==='claude')return '在首页点箭头看邀请函的开头，点短建议换一种写法。打开应用实例可以接着读这一稿。';
  if(item.id==='skeuo-dark')return '在首页点幕名换一幕，转动旋钮调亮度，点色灯换色，点表头开关灯。打开应用实例可继续预演这一幕。';
  if(item.id==='pixel8')return '点封绘或左右方键切换卡带。在首页选好卡带后，打开应用实例可从记录的位置继续玩。';
  if(item.id==='wellness')return '点照片或时段，看纸灯和庭院从晨光到入夜的变化。从首页打开应用实例，可以接着看这间客房的布局与含餐房价。';
  if(item.id==='academic')return '在首页点书脊选卷，再点展开图版。点图切换局部，进入应用实例可以接着调阅这一卷。';
  if(item.id==='risograph')return '在首页点照片叠印红线，点刊头看局部，右上角可以换一处。打开应用实例后可继续对照同一处的印版。';
  if(item.id==='metal')return '点按读数切换速度，或直接选一档。打开应用实例时沿用首页选中的速度。';
  if(item.id==='craft')return '点选地图上的摊位，再到应用实例中安排逛摊路线。';
  if(item.id==='notpretty')return '点刊头翻页，打开应用实例可接着读当前地点的夜游短文。';
  if(item.id==='sunset')return '点选时间轴上的刻点预览天色，打开应用实例可为不同机位安排拍摄时间。';
  if(item.id==='liquid')return '轻点或横滑玻璃船票换向。票面同步更新起航时间和登船口，进入应用实例可沿这个方向接着查班。';
  if(item.id==='nouveau')return '轻点封面切换温室。打开应用实例，接着查这座温室的花期，再把它加入游览路线。';
  if(item.id==='neon-arcade')return '点方向键选择第一拍，点奖杯换一组。进入应用实例后再开始计分。';
  if(item.id==='millennium')return '点照片翻看，点图钉换色。进入应用实例后，这张照片会作为相册封面。';
  if(item.id==='duo')return '点亮下一关，沿着弯道走到奖杯。进入应用实例后，从封面选中的一关开始看图组句。';
  if(item.id==='noir-neon')return '点画面切换焦距。进入应用实例可接着调灯光、排镜头和预览整段。';
  if(item.id==='acid')return '点艺名切换场次，打开应用实例可把这场演出加入行程。';
  if(item.id==='brutal-mono')return '点身份换人，点昵称换字重，点底栏调字距。打开应用实例可按名单修改胸牌，翻面校对签到安排。';
  if(item.id==='grey')return '点收音机切换部件特写，进入应用实例可在整机上定位，再固定两处工艺近景作比较。';
  if(item.id==='bloom-glass')return '切换目的地和有效期，翻面核对流量。打开应用实例时可以接着选配旅行卡。';
  if(exhibits.has(scene))return '点按画面切换预览，用右下角的箭头在实验室中继续操作。';
  if(scene==='feed'&&treatment==='tiles')return '点选任意照片，查看这张照片的作者、正文和讨论。右上角可以换一组照片。';
  if(scene==='notes')return '点选文件名，观察选中标记和正文如何变化。点击编辑可继续写这篇文档。';
  if(scene==='tasks')return '点选一条任务，查看说明、调整阶段或添加备注。右上角可以换一组任务。';
  if(scene==='chat')return isAssistant(item)?'切换话题，点选问题，查看这个风格的设计建议。':'用右上角切换会话，点选回复气泡，打开完整对话。';
  const subjects={journal:'篇目',books:'书籍',shop:'商品',tickets:'展览',sound:'歌曲',cinema:'短片',
    feed:'动态',canvas:'图形',report:'指标',wallet:'账户',guide:'路线',home:'房间',quiz:'题目'};
  return '用封面右上角的按钮切换'+subjects[item.design.scene]+'，观察内容变化时哪些位置保持不动。点击主按钮可进入组合实验室。';
}

function studyPosition(){
  return {scroll:studyBody().scrollTop,compact:$('.study-stage',detail).classList.contains('device'),
    point:$('[data-point][aria-pressed=true]',detail)?.dataset.point,
    layout:studyLayout,large:detail.classList.contains('large'),
    step:Number($('.study-cover .sc',detail).dataset.step)};
}
// Apply a changed miniature once. Opening a guide twice must not overwrite
// the edits, saved seats or current page the reader left there.
const appliedCover=new WeakMap();
function changedCover(mini){
  if(!mini)return false;
  const {uid,live,drag,swallow,...values}=mini;
  const signature=JSON.stringify(values);
  if(appliedCover.get(mini)===signature)return false;
  appliedCover.set(mini,signature);
  return true;
}
function adoptIllustration(scene,mini,state){
  const {n}=mini;
  switch(scene){
    case 'aperture':state.i=n;state.guides=!mini.hidden;break;
    case 'balance':
      exhibits.get(scene).select(state,n);
      if(mini.probe!=null)state.point=mini.probe;
      break;
    case 'boarding':
      state.i=n;
      mini.seats?.forEach((code,j)=>{
        const seat='ABCDEF'.indexOf(code.at(-1));
        if(state.seats[j]!==seat){state.seats[j]=seat;state.confirmed[j]=false}
      });
      break;
    case 'folders':Object.assign(state,{i:n,folder:mini.folder??-1,list:!!mini.list});break;
    case 'perfume':Object.assign(state,{bottle:n,i:+!!mini.open,layer:0});break;
    case 'foil':state.gate=0;state.slots[0]=!!n;state.i=n;break;
    case 'register':state.shift=mini.value??1;state.i=0;break;
    case 'layers':state.i=(mini.value??3)-1;break;
    case 'valley':state.i=n;state.pan=Math.round((mini.shift||0)*24/35);break;
    case 'blend':
      state.i=n;
      if(mini.source){state.x=Math.max(11,Math.min(89,Math.round(mini.source[0]*100)));state.y=Math.max(14,Math.min(86,Math.round(mini.source[1]*100)))}
      break;
    case 'checklist':
      if(mini.done)state.marks[0]=mini.done.concat(state.marks[0].filter(k=>k>=3));
      state.i=0;break;
    case 'desktop':
      if(mini.note!=null){state.draft[0]=mini.note;state.i=0}
      break;
    case 'tea':case 'scrolls':case 'bang':case 'workshop':case 'sky':exhibits.get(scene).select(state,n);break;
  }
}
function adoptChecklist(state,mini){
  for(const [page,checks] of Object.entries(mini.checked||{})){
    const format=state.format[page];
    format.checklist=true;
    coverChecklist[page].forEach((name,i)=>{
      let row=format.list.find(entry=>entry.name===name);
      if(!row){row={name,done:false};format.list.push(row)}
      if(checks[i]!=null)row.done=checks[i];
    });
  }
}
function adoptSelection(item,state,mini,index){
  const local=mini.local||{};
  switch(item.design.scene){
    case 'home':{
      // A room switch alone shows the cover preset without creating a local edit.
      const r=state.rooms[index],selection=mini.rooms?.[index]??(item.id==='bento-ui'?roomPreset(index):null);
      if(!selection)break;
      const {power,hue,level,fan}=selection;
      Object.assign(r,{power,hue,level});
      if(item.id!=='jelly')r.fan=fan;
      if(!power){r.auto=false;r.until=0}
      break;
    }
    case 'wallet':state.back=!!mini.n;break;
    case 'books':
      if(mini.active||local.chapter!=null){
        if(state.book!==index)openBook(state,index);
        state.at[index]=local.chapter||0;
      }
      for(const [i,chapter] of Object.entries(mini.marks||{})){
        if(!state.marks[i].some(m=>m.chapter===chapter))state.marks[i].unshift({chapter,para:0});
      }
      break;
    case 'notes':
      if(item.id==='notion')adoptChecklist(state,mini);
      break;
    case 'feed':
      if(local.tile!=null){state.active=local.tile;state.tones[local.tile]=local.tone||0}
      break;
    case 'sound':
      state.at=local.at||0;
      for(const [i,liked] of Object.entries(mini.likes||{})){
        if(state.liked.includes(+i)!==liked)toggleIn(state.liked,+i);
      }
      if(item.id==='spotify'&&mini.likes){delete mini.likes;changedCover(mini)}
      break;
    case 'cinema':
      if(local.frame!=null)state.at=local.frame*3;
      if(local.cheer!=null)(state.cheers??={})[index]=Number(local.cheer);
      break;
    case 'report':
      state.period=mini.active?1:0;
      state.idx=local.day??series(state.period,index).length-1;
      state.bars=item.id==='swiss-grid'?false:local.bars??barPreview(index);
      state.mean=!!local.mean;
      delete state.anchor;
      break;
    case 'album':state.cover=index;if(local.pin!=null)state.pin=local.pin;break;
    case 'chat':
      if(isAssistant(item)&&mini.active)chatSeed(state,index,item);
      for(const [i,liked] of Object.entries(mini.likes||{})){
        if(state.hearts[i].includes(0)!==liked)toggleIn(state.hearts[i],0);
      }
      break;
  }
}
const studyOwners=new WeakMap();
function beginStudy(item,origin,resume){
  studyItem=item;
  const {scene,original}=item.design,application=instances.get(item.id);
  if(scene==='tasks')studyLayout=resume?.layout||'';
  if(resume)return;
  const frame=origin?.closest('.demo-card,.sample'),view=frame?.matches('.sample')?frame:frame?.querySelector('[data-scene]');
  const card=view?.querySelector('.sc'),mini=activity.get(view)?.s;
  const changed=changedCover(mini);
  const step=original&&item.id!=='editorial'?0:coverStep(origin);
  const index=previewIndex(item,step);
  if(application){
    if(changed&&application.adopt)application.adopt(instanceState(item.id),mini,view,index);
    return;
  }
  if(scene==='tasks'){
    if(changed&&mini.phases){
      for(const task of labState.tasks)if(mini.phases[task.id]!=null)task.status=mini.phases[task.id];
      const issue=labState.tasks.find(t=>t.id===mini.issue);
      if(issue){
        labState.selected=mini.issue;
        guideBoards.get(item.id)?.follow(issue,true);
      }
      labState.view='all';
    }
    return;
  }
  const state=session(scene);
  if(!changed&&(item.id==='bento-ui'||studyOwners.get(state)===item.id))return;
  studyOwners.set(state,item.id);
  if(original&&exhibits.has(scene)){
    if(changed)adoptIllustration(scene,mini,state);
    return;
  }
  // Reopen the relevant page without discarding an edited poster or an existing ticket.
  if(exhibits.has(scene)&&!changed)return;
  if(scene==='sound'&&['vapor','oled','cassette'].includes(item.id)){
    adoptListeningCover(state,item,mini,step);
    return;
  }
  if(scene==='sound'&&['neo','skeuo','y2k'].includes(item.id)){
    const index=item.id==='skeuo'?previewIndex(item):mini?.n??previewIndex(item);
    state.i=index;state.run=false;state.filter=0;
    state.at=item.id==='neo'?(mini?.progress??32)*soundLen(index)/100:
      item.id==='y2k'?((mini?.shift||0)%60+60)%60*soundLen(index)/60:0;
    if(item.id==='skeuo')state.volume=Number(card?.querySelector('input')?.value??64);
    return;
  }
  if(scene==='canvas'&&!step){
    if(!state.edited)Object.assign(state,initialProduct(scene));
    return;
  }
  if(scene==='quiz'&&state.n>=rounds.length)products.get(scene).act(state,'restart');
  if(scene==='tickets'&&state.theme===item.id&&state.plans[state.show].ticket&&!step)return;
  selectPreview(item,index,step);
  if(changed)adoptSelection(item,state,mini,index);
}
function endStudy(keepPlaying=false){
  if(!studyItem)return;
  studyResize.disconnect();
  studySpace.disconnect();
  stopProduct();
  const scene=activeScene();
  if(!keepPlaying&&['sound','cinema'].includes(scene)&&sessions.has(scene))sessions.get(scene).run=false;
  if(scene==='tasks')labState.pending=null;
  if(scene==='sound')activity.get($('#gallery .sample.live[data-scene="spotify"]'))?.redraw();
  if(coverEdits[studyItem.id])restoreStudyCover(activity.get($('#gallery .sample.live[data-scene="'+studyItem.id+'"]')));
  studyItem=null;
}
const typeSamples={
  balance:['余额','.ex-title'],
  boarding:['座位号','.ex-title'],
  foil:['票号','.ex-title'],
  tea:['茶名','.ex-title'],
  perfume:['香型名','.ex-title'],
  layers:['层数','.ex-title'],
  valley:['光景名','.ex-title'],
  blend:['渐变名','.ex-title'],
  bang:['台词','.ex-title'],
  workshop:['课程名','.ex-title'],
  register:['色版','.ex-title'],
  sensor:['目标编号','.ex-title'],
  scrolls:['卷名','.ex-title'],
  folders:['当前位置','.ex-title'],
  desktop:['窗口栏','.ex-title'],
  checklist:['页名','.ex-title'],
  console:['任务名','.ex-title'],
  sky:['主题名','.ex-title'],
  weather:['气温','.ex-title'],
  breath:['练习名','.ex-title'],
  aperture:['光圈值','.ex-title'],
  radio:['电台名','.ex-title'],
  optics:['放大倍率','.ex-title'],
  fold:['折法','.ex-title'],
  zine:['文章名','.ex-title'],
  focus:['当前节奏','.ex-title'],
  garden:['发电功率','.ex-title'],
  parts:['部件编号','.ex-title'],
  sweets:['口味名','.ex-title'],
  alloy:['按键名称','.ex-title'],
  press:['套印偏差','.ex-title'],
  circuit:['传输进度','.ex-title'],
  neon:['夜景名称','.ex-title'],
  botany:['花名','.ex-title'],
  album:['照片标题','.ex-title'],
  twilight:['观测时间','.ex-title'],
  issue:['文章标题','.ex-title'],
  invoice:['方案名称','.ex-title'],
  payment:['业务状态','.ex-title'],
  wallet:['余额','.pd-wallet strong'],report:['指标','.pd-totals strong'],home:['亮度','.pd-level'],
  shop:['商品名','.shop-feature h3,.shop-thumb b,.shop-picks b,.shop-line b'],journal:['篇名','.pd-story h2'],books:['书名','.pd-cover strong'],
  tickets:['展名','.pd-stack h2'],sound:['曲名','.pd-player h2'],cinema:['片名','.pd-viewfinder strong'],
  notes:['文档标题','.doc-title,.doc-readable h2'],tasks:['工作区标题','.task-heading h3'],
  feed:['动态标题','.post-words h3,.post-tile b'],chat:['对话标题','.pd-empty h2,.pd-name b'],
  guide:['行程时长','.pd-guide strong'],quiz:['题干','.pd-quiz h3'],canvas:['工具栏标题','.pd-name b']
};
// The specimen uses fixed copy so a private entry or a hidden balance never leaks into the guide.
const typeDetails={
  balance:['$24,860.50','操作','.ex-tools button','固定读数','说明','.ex-note','Total balance　·　24:00'],
  boarding:['12A','操作','.ex-tools button','12A','说明','.ex-note','上海 → 大阪'],
  foil:['A–08','操作','.ex-tools button','主场','说明','.ex-note','主场 · 19:30'],
  tea:['Matcha','操作','.ex-tools button','抹茶','说明','.ex-note','抹茶 · 海苔与奶香'],
  perfume:['Éclat','操作','.ex-tools button','金色','说明','.ex-note','EAU DE PARFUM'],
  layers:['03','操作','.ex-tools button','雾紫','说明','.ex-note','Layers · 叠层结构'],
  valley:['日暮','操作','.ex-tools button','亮灯','说明','.ex-note','五层彩纸 · 透光灯箱'],
  blend:['flow.','操作','.ex-tools button','记录光点','说明','.ex-note','三色网格 · 移动光点调色'],
  bang:['WOW!','操作','.ex-tools button','加入分镜','说明','.ex-note','第一格 · 惊叹'],
  workshop:['PLAY','操作','.ex-tools button','预约席位','说明','.ex-note','形状与节奏 · 周六'],
  register:['双色叠印','操作','.ex-tools button','存一张印样','说明','.ex-note','靛蓝 × 朱红 · 双色孔版'],
  sensor:['TARGET_01','操作','.ex-tools button','开始扫描','说明','.ex-note','晶体 · 未扫描'],
  scrolls:['山居听泉','操作','.ex-tools button','钤印入藏','说明','.ex-note','远山集　卷一'],
  folders:['媒体','操作','.ex-tools button','打开相机','说明','.ex-note','4 个文件夹'],
  desktop:['Trip.txt','操作','.ex-tools button','保存','说明','.ex-note','Notepad · 旅行计划'],
  checklist:['今日小事','操作','.ex-tools button','添加一项','说明','.ex-note','日常 · 三件事'],
  console:['preview --local','操作','.ex-tools button','运行','说明','.ex-note','LOCAL · 组件预览'],
  sky:['晴空草坡','操作','.ex-tools button','应用到桌面','说明','.ex-note','晴天 · 蓝色天光'],
  weather:['24 °C','操作','.ex-tools button','加入出行计划','说明','.ex-note','东京 · 今天　太阳雨　降水概率 48%'],
  breath:['极光呼吸','操作','.ex-tools button','3 秒','说明','.ex-note','每段 3 秒 · 3 轮'],
  aperture:['ƒ/2.8','操作','.ex-tools button','设为基准','说明','.ex-note','50 mm 定焦 · ISO 100'],
  radio:['调频收音机','操作','.ex-tools button','记忆键','说明','.ex-note','调谐刻度'],
  optics:['折射实验','操作','.ex-tools button','折射对照','说明','.ex-note','透镜边缘'],
  fold:['纸花折作','操作','.ex-tools button','纸样','说明','.ex-note','叠纸花瓣'],
  zine:['地下刊物','操作','.ex-tools button','剪报夹','说明','.ex-note','错版刊头'],
  focus:['专注计时','操作','.ex-tools button','主操作','说明','.ex-note','计时盘'],
  garden:['420 W','操作','.ex-tools button','灌溉泵 75 W','说明','.ex-note','温室光伏发电'],
  parts:['器物拆解','操作','.ex-tools button','材料对照','说明','.ex-note','部件特写'],
  sweets:['糖果礼盒','操作','.ex-tools button','装盒进度','说明','.ex-note','糖衣'],
  alloy:['按键打样','操作','.ex-tools button','留样','说明','.ex-note','镜银'],
  press:['荧光制版','操作','.ex-tools button','分色控制','说明','.ex-note','花瓣边线'],
  circuit:['信号接线','操作','.ex-tools button','分支开关','说明','.ex-note','电路节点'],
  neon:['巷口灯牌','操作','.ex-tools button','灯组','说明','.ex-note','湿地反射'],
  botany:['花历图鉴','操作','.ex-tools button','标本册','说明','.ex-note','拱形花框'],
  album:['银边相册','操作','.ex-tools button','封面钉','说明','.ex-note','镀铬相框'],
  twilight:['暮色观测','操作','.ex-tools button','取样记录','说明','.ex-note','天际色带'],
  issue:['摄影专刊','操作','.ex-tools button','篇目索引','说明','.ex-note','刊头'],
  invoice:['在线结账','操作','.ex-tools button','结账摘要','说明','.ex-note','流光斜面'],
  payment:['模拟收付款','操作','.ex-tools button','模拟凭证','说明','.ex-note','收付款码'],
  wallet:['¥8,620','流水名称','.pd-ledger-label b','咖啡与面包','流水日期','.pd-ledger-label small','06.18 · 餐饮'],
  report:['38,250','每日读数','.pd-day','06.18　4,820','表格数字','.pd-rows .pd-cell','2,756'],
  home:['68%','设备名称','.device-switch span','循环扇','工作状态','.device-switch small','送风中'],
  shop:['圆桌灯','商品说明','.shop-feature p,.shop-empty p,.shop-purchased small','柔光落在书页上。','标价','.shop-feature strong,.shop-total b,.shop-thumb>span:last-child,.shop-picks small','¥369'],
  journal:['Alpine','手记正文','.pd-story p,.pd-index-text>span','第一道光越过山脊。','图片注释','.pd-photo figcaption,.pd-index-text small','Fig. 03　北山'],
  books:['山间来信','阅读正文','.pd-reader p,.pd-book-ref>span,.pd-volume>b','去看一场山间的雨。','章节信息','.pd-reader small,.pd-volume>small,.pd-book-ref small','闻山 · 第 2 章'],
  tickets:['形与形之间','展览介绍','.pd-exhibit-blurb','一张纸的旅行。','场次','.pd-admit b,[data-op=time]','16:30'],
  sound:['Cosmos','演奏者','.pd-player>p,.pd-player .track-credit p','向晚 · 卧室录音集','时间码','.pd-time','01:28'],
  cinema:['追光列车','画面字幕','.pd-subtitle','第一束晨光','时间码','.pd-time','00:12'],
  notes:['山间的微光','正文','.doc-content,.doc-readable:not(.doc-numbering) p','旅途从清晨五点开始。','文档路径','.doc-path','笔记 / 第一期'],
  tasks:['产品计划','任务名称','.task-name,.task-info h4','绘制导航与搜索原型','进度','.task-progress','已完成 2 / 5'],
  feed:['窗边一角','动态正文','.post-words p,.post-tile b,.post-pick b','借一扇窗看庭院。','作者信息','.pd-post small,.post-credit,.post-discover small','小禾 · 10 分钟前'],
  chat:['设计手记','消息正文','.chat-line.theirs .chat-paragraph,.chat-line.theirs>span:not(:has(.chat-paragraph)),.chat-scroll .pd-empty p','试试这组暖色。','辅助信息','.chat-window>small','今天 10:30'],
  guide:['约 9 分钟','目的地','.pd-stops b,.pd-trip b','南山书局','地址','.pd-stops small,.pd-route-label,.pd-arrived p','春日巷 42 号'],
  quiz:['设计小课','选项','.quiz-option span,.pd-review summary b','文字与背景的对比度','题号','.pd-quiz-art b,.pd-review small','02 / 04'],
  canvas:['Forma','属性名称','.pd-inspector b','色彩组合','参数值','.pd-inspector output','96%']
};
const measuredSamples=new WeakMap();
function sceneHeading(app){
  if(app.dataset.case)return ['主标题',$('h2,h3',app)||app];
  const reading=activeScene()==='books'&&$('.pd-reader',app);
  const [name,selector]=reading?['章节标题','.pd-reader h3']:typeSamples[activeScene()];
  const target=$(selector,app);
  return target?[name,target]:['标题',$('h2,h3,.pd-name b',app)||app];
}
function typeRoles(app,[name,headline]){
  const selectors=app.dataset.case&&instances.get(app.dataset.case)?.typeSamples;
  const [paragraph,captionSelector]=selectors||['p,button','small,time,output'];
  const example=app.dataset.case&&$(paragraph,app);
  const [sample,body,content,copy,meta,caption,detailText]=app.dataset.case?
    [headline.innerText.replaceAll('\n',' '),'正文',paragraph,example?.textContent.trim()||example?.getAttribute('aria-label')||'查看详情',
     '辅助信息',captionSelector,$(captionSelector,app)?.textContent||'']:
    app.classList.contains('project-board')?
      ['设计看板','任务名称','.task-name','绘制导航与搜索原型','任务编号','.board-check span','DES-40']:
    currentStyle().id==='y2k'&&activeScene()==='sound'?
      ['Nova','当前段落','.disc-passage','反复　00:08 – 00:16','时间码','.pd-time','00:08']:
    activeScene()==='home'&&currentStyle().id==='jelly'?
      ['68%','定时名称','.device-switch span','定时熄灯','工作状态','.device-switch small','还剩 15:00']:typeDetails[activeScene()];
  const visible=sel=>$$(sel,app).find(el=>el.getClientRects().length);
  const specimens=[[name,headline,name==='章节标题'?'雪线以下':sample],[body,visible(content),copy],[meta,visible(caption),detailText]];
  return specimens.map(([role,node,text],i)=>{
    if(!node){
      node=i===1?app:visible('small')||app;
      role=i===1?'界面正文':'辅助信息';
      text=i===1?'读懂信息的层次。':'当前位置 · 02';
    }
    const css=getComputedStyle(node);
    const family=css.fontFamily,size=parseFloat(css.fontSize);
    const line=parseFloat(css.lineHeight),leading=Number.isFinite(line)?+(line/size).toFixed(2):'normal';
    const type=`font-family: ${family}; font-style: ${css.fontStyle}; font-weight: ${css.fontWeight}; font-size: ${size}px; line-height: ${leading}; letter-spacing: ${css.letterSpacing}; font-variant-numeric: ${css.fontVariantNumeric};`;
    const lineHeight=leading==='normal'?'默认行高':leading+' 倍行高';
    return {role,type,family:family.replaceAll('"',''),text,size:+size.toFixed(1),weight:css.fontWeight,lineHeight};
  });
}
function measureType(app,heading){
  const grid=$('.study-type-grid',detail);
  const html=typeRoles(app,heading).map(({role,type,family,text,size,weight,lineHeight})=>{
    return `<div class="study-type" data-declarations="${esc(type)}">
      <div><b>${role}</b><span>${size}px · ${weight} · ${lineHeight}</span></div>
      <p style="${esc(type)}">${app.dataset.case?esc(text):text}</p>
      <code>${esc(family)}</code>
    </div>`;
  }).join('');
  if(measuredSamples.get(grid)!==html){grid.innerHTML=html;measuredSamples.set(grid,html)}
}
function typeCSS(specimens){
  const rows=specimens||$$('.study-type',detail).map(sample=>({role:$('b',sample).textContent,type:sample.dataset.declarations}));
  return rows.map(({role,type},i)=>{
    const declarations=type.split('; ').join(';\n  ');
    return '/* '+role+' */\n.style-'+['heading','body','caption'][i]+' {\n  '+declarations+'\n}';
  }).join('\n\n');
}
// Brackets sit on a separate transparent layer, leaving the component's own shadow and focus ring intact.
function positionMarker(stage){
  const target=$('[data-marked]',stage);
  let corners=$('.study-mark',stage);
  if(!target){corners?.remove();return}
  if(!corners){
    corners=document.createElement('i');corners.className='study-mark';
    corners.setAttribute('aria-hidden','true');stage.append(corners);
  }
  const base=stage.getBoundingClientRect(),box=target.getBoundingClientRect();
  let x1=box.left,y1=box.top,x2=box.right,y2=box.bottom;
  for(let container=target.parentElement;container&&container!==stage;container=container.parentElement){
    const css=getComputedStyle(container);
    if(css.overflowY!=='auto'&&css.overflowX!=='auto')continue;
    const frame=container.getBoundingClientRect();
    x1=Math.max(x1,frame.left);x2=Math.min(x2,frame.right);
    y1=Math.max(y1,frame.top);y2=Math.min(y2,frame.bottom);
  }
  const inset=6,x=base.left+stage.clientLeft,y=base.top+stage.clientTop;
  const left=Math.max(2,x1-x-inset),top=Math.max(2,y1-y-inset);
  const w=Math.min(stage.clientWidth-2,x2-x+inset)-left;
  const h=Math.min(stage.clientHeight-2,y2-y+inset)-top;
  corners.hidden=x1>=x2||y1>=y2||h<=0||w<=0;
  corners.style.cssText=`left:${left}px;top:${top}px;width:${w}px;height:${h}px`;
}
function measureScene(){
  const stage=$('.study-stage',detail),app=$('.pd-app,.task-page',stage);
  if(!app?.clientWidth)return;
  const heading=sceneHeading(app),[name,text]=heading;
  const box=getComputedStyle(app),type=getComputedStyle(text);
  const gap=box.rowGap==='normal'?getComputedStyle($('.task-items',app)||app).rowGap:box.rowGap;
  const px=n=>Number.isFinite(parseFloat(n))?+parseFloat(n).toFixed(1)+'px':'自动';
  const values=[[name+'字号',px(type.fontSize)],['字重',type.fontWeight],
    ['左内边距',px(box.paddingLeft)],['区块间距',px(gap)],['面板圆角',px(box.borderTopLeftRadius)]];
  const size=$('.product-shell,.task-product',stage).clientWidth;
  const scale=$('.study-scale',detail);
  const html=`<span>实例宽度<b>${size}px</b></span>`+values.map(([label,value])=>`<span>${label}<b>${value}</b></span>`).join('');
  if(scale.innerHTML!==html)scale.innerHTML=html;
  measureType(app,heading);
  positionMarker(stage);
}
function measureRecipe(){
  const surface=$('.study-surface',detail);
  const parts=[['标题',$('h5',surface),'fontSize'],['正文',$('p',surface),'fontSize'],
    ['按钮圆角',$('button',surface),'borderTopLeftRadius'],['描边',surface,'borderTopWidth']];
  $('.study-measures',detail).innerHTML='<strong>组件</strong>'+parts.map(([name,el,key])=>
    '<span>'+name+' <b>'+getComputedStyle(el)[key]+'</b></span>').join('');
}
// Export scoped rules and a portable background. Local photographs stay inside the site.
function recipeCSS(){
  const surface=$('.study-surface',detail),paper=getComputedStyle(surface.parentElement);
  const rule=(selector,node,props,overrides={})=>{
    const css=getComputedStyle(node);
    const pairs=props.split(' ').map(k=>[k,css.getPropertyValue(k)]);
    return selector+' {\n'+Object.entries({...Object.fromEntries(pairs),...overrides}).map(([k,v])=>'  '+k+': '+v+';').join('\n')+'\n}';
  };
  const base=getComputedStyle(surface),btn=$('button',surface),action=getComputedStyle(btn);
  const background=paper.backgroundImage.includes('url(')?
    'radial-gradient(ellipse at 5% 95%, var(--secondary), transparent 64%), linear-gradient(142deg, var(--background), var(--accent))':paper.backgroundImage;
  const wrap=rule('.style-sample',surface.parentElement,'padding border-radius background-size',{
    'background-color':'var(--background)','background-image':background,'box-sizing':'border-box'
  });
  const transparent=base.getPropertyValue('--layer').includes('transparent');
  const card=rule('.style-card',surface,'border border-radius box-shadow backdrop-filter padding font-family',{
    color:'var(--text)','background-color':transparent?base.backgroundColor:'var(--surface)',
    'background-image':base.backgroundImage,'overflow-wrap':'anywhere','box-sizing':'border-box'
  });
  const title=rule('.style-card h2',$('h5',surface),'font-family font-size font-weight letter-spacing line-height margin');
  const copy=rule('.style-card p',$('p',surface),'font-size line-height margin');
  const button=rule('.style-card :is(button, summary)',btn,'font-family font-size font-weight padding min-height border border-radius box-shadow',{
    'background-color':'var(--accent)','background-image':action.backgroundImage,color:'var(--on-accent)',
    display:'inline-flex','align-items':'center',cursor:'pointer','box-sizing':'border-box'
  });
  return ['/* '+studyItem.zh+' / '+studyItem.en+' */',colorVariables(studyItem,'.style-sample, .style-card'),
    wrap,card,title,copy,button,
    '.style-card :is(button, summary):focus-visible { outline: 2px solid var(--text); outline-offset: 3px; }',
    '.style-card button:disabled { opacity: .5; cursor: default; }',
    '.style-card details[open] summary { margin-bottom: .6em; }',
    '.style-card summary::after { content: "＋"; margin-left: .5em; }',
    '.style-card details[open] summary::after { content: "−"; }'].join('\n\n');
}
function recipeMarkup(){
  const guide=styleNotes.get(studyItem.id);
  return `<style>
${recipeCSS()}
</style>
<section class="style-sample" lang="zh-CN">
  <article class="style-card">
    <h2>${esc(studyItem.zh)}</h2>
    <p>${esc(guide.lead)}</p>
    <details>
      <summary>${studyScene(studyItem)[0]}的设计要点</summary>
${guide.notes.map(({label,text})=>'      <p><strong>'+esc(label)+'</strong>　'+esc(text)+'</p>').join('\n')}
      <p>${esc(guide.caution)}</p>
    </details>
  </article>
</section>`;
}
function studyTarget(index){
  const sel=styleNotes.get(studyItem.id).notes[index].selector;
  const stage=$('.study-stage',detail);
  for(const selector of sel.split(',')){
    const target=$$(selector,stage).find(el=>el.getClientRects().length);
    if(target)return target;
  }
}
const studyReturnLabels={
  shop:'返回商品详情',journal:'返回文章',books:'查看全部书籍',
  feed:'返回发现',guide:'返回目的地列表',quiz:'再练一次'
};
function returnToStudy(){
  const state=session(),scene=activeScene();
  // Return to the annotated page without resetting the cart, saved posts or drafts.
  if(scene==='shop')state.view='product';
  if(scene==='journal')state.shelf=state.photo=false;
  if(scene==='books'){leaveBook(state);state.filter=0}
  if(scene==='feed')state.filter=0;
  if(scene==='guide')state.running=state.done=false;
  if(scene==='quiz')products.get(scene).act(state,'restart');
  updateProduct();
  const first=$('[data-point]:not(:disabled)',detail);
  if(first){first.focus({preventScroll:true});highlightPoint(first)}
}
function syncAnnotations(){
  const stage=$('.study-stage',detail);
  for(const button of $$('[data-point]',detail)){
    const target=studyTarget(+button.dataset.point);
    button.disabled=!target;
    button.title=target?'在界面中定位':'返回场景主界面后可定位';
    if(!target)button.setAttribute('aria-pressed','false');
  }
  const back=$('.study-return',detail);
  if(back)back.hidden=!$('[data-point]:disabled',detail);
  const active=$('[data-point][aria-pressed=true]',detail);
  $$('[data-marked]',stage).forEach(el=>el.removeAttribute('data-marked'));
  if(active){
    const target=studyTarget(+active.dataset.point);
    target.dataset.marked=active.dataset.point;
    // A label may sit below a photo inside its own scrollable feed.
    for(let parent=target.parentElement;parent&&parent!==stage;parent=parent.parentElement){
      if(parent.scrollHeight<=parent.clientHeight||getComputedStyle(parent).overflowY!=='auto')continue;
      const frame=parent.getBoundingClientRect(),box=target.getBoundingClientRect();
      if(box.bottom>frame.bottom||box.top<frame.top)
        parent.scrollTop+=box.top-frame.top-Math.max(0,(frame.height-box.height)/2);
    }
  }
  measureScene();
  const caption=$('.study-caption',detail),note=active&&styleNotes.get(studyItem.id).notes[active.dataset.point];
  caption.classList.toggle('is-marked',!!active);
  const point=active?.dataset.point??'';
  if(caption.dataset.currentPoint===point)return;
  caption.classList.remove('in-flow');
  caption.dataset.currentPoint=point;
  caption.innerHTML=note?`<b>${padNumber(+point+1)}　${note.label}</b><span>${note.text}</span>${iconAction('X','关闭定位','data-dismiss-point')}`:
    ic('MousePointerClick')+'<span>'+studyScene(studyItem)[2]+'</span>';
}
function highlightPoint(button){
  const active=button&&button.getAttribute('aria-pressed')!=='true';
  $$('[data-point]',detail).forEach(el=>el.setAttribute('aria-pressed',String(!!active&&el===button)));
  syncAnnotations();
  if(!active)return;
  const target=studyTarget(+button.dataset.point),rect=target.getBoundingClientRect();
  const body=studyBody(),frame=body.getBoundingClientRect();
  const caption=$('.fit-preview .study-caption',body);
  const behavior=softMotion.matches?'instant':'smooth';
  // Center a marked control in the space above the note, even in landscape.
  if(caption&&getComputedStyle(caption).position==='sticky'){
    const top=frame.top+9,bottom=frame.bottom-caption.offsetHeight-18;
    if(rect.height<=bottom-top){
      if(rect.top<top||rect.bottom>bottom)body.scrollBy({top:(rect.top+rect.bottom-top-bottom)/2,behavior});
      return;
    }
    caption.classList.add('in-flow');
  }
  if(rect.top<frame.top+8||rect.bottom>frame.bottom-8)target.scrollIntoView({block:'center',behavior});
}
function syncStudyChapter(){
  if(!studyItem)return;
  const body=studyBody(),top=body.getBoundingClientRect().top+36;
  const sections=$$('[data-chapter]',detail).filter(el=>$('[data-jump="'+el.dataset.chapter+'"]',detail).getClientRects().length);
  if(!sections.length)return;
  const bottom=body.scrollTop+body.clientHeight>=body.scrollHeight-3;
  const active=bottom?sections.at(-1):sections.filter(el=>el.getBoundingClientRect().top<=top).at(-1)||sections[0];
  for(const b of $$('[data-jump]',detail)){
    if(b.dataset.jump===active.dataset.chapter)b.setAttribute('aria-current','location');
    else b.removeAttribute('aria-current');
  }
}
// Measure the room below the guide controls, independent of reading position.
function fitStudyStage(){
  const body=studyBody(),stage=$('.study-stage',detail);
  if(!body?.offsetHeight||!stage)return;
  const area=body.getBoundingClientRect(),scale=area.height/body.offsetHeight;
  const top=(stage.getBoundingClientRect().top-area.top)/scale+body.scrollTop;
  const room=Math.max(0,Math.floor(body.clientHeight-top-2*stage.clientTop));
  stage.style.setProperty('--study-room',room+'px');
}
const studySpace=new ResizeObserver(fitStudyStage);
const studyResize=new ResizeObserver(()=>{
  if(!studyItem)return;
  measureScene();measureRecipe();syncStudyChapter();
});
function initStudy(resume,origin){
  const stage=$('.study-stage',detail);
  const step=resume?.step??coverStep(origin);
  restoreCoverStep($('.study-cover .sample',detail),step);
  if(resume){
    stage.classList.toggle('device',resume.compact);
    $$('[data-study-width]',detail).forEach(el=>el.setAttribute('aria-pressed',(el.dataset.studyWidth==='narrow')===resume.compact));
    if(resume.point!=null)$('[data-point="'+resume.point+'"]',detail)?.setAttribute('aria-pressed','true');
    if(resume.large)$('[data-do=big]',detail).click();
  }
  if(['liquid','nouveau','duo','hand'].includes(studyItem.id)){
    $('.study-case',detail).classList.add('fit-preview');
    // Keep a dismissed or focused control in place during pointerdown → click.
    const caption=$('.study-caption',detail);
    stage.addEventListener('focusin',()=>{
      if(caption.classList.contains('is-marked'))caption.classList.add('in-flow');
    });
    for(const el of $$('.study-body,.motion-preference,.study-tools,.study-heading',detail))studySpace.observe(el);
    fitStudyStage();
  }
  mountStudy();measureRecipe();syncAnnotations();
  studyResize.observe(stage);studyResize.observe($('.study-surface',detail));
  if(resume){
    // The example above can change height after opening a post or expanding a task.
    const body=studyBody();
    if(resume.coverTop!=null)body.scrollTop+=$('.study-cover',detail).getBoundingClientRect().top-resume.coverTop;
    else body.scrollTop=resume.scroll;
  }
  syncStudyChapter();
}
$('#detail').addEventListener('scroll',event=>{
  if(!studyItem)return;
  if(event.target.matches('.study-body'))return syncStudyChapter();
  const stage=event.target.closest('.study-stage');
  if(stage&&$('.study-mark',stage))positionMarker(stage);
},{capture:true,passive:true});
$('#detail').addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!studyItem||!button)return;
  const a=button.dataset;
  if(a.jump){
    const body=studyBody(),section=$('[data-chapter="'+a.jump+'"]',body);
    if(a.jump==='case')$('.fit-preview .study-caption.is-marked',body)?.classList.add('in-flow');
    const y=section.getBoundingClientRect().top-body.getBoundingClientRect().top;
    body.scrollTo({top:a.jump==='case'?0:body.scrollTop+y,behavior:softMotion.matches?'instant':'smooth'});
    section.focus({preventScroll:true});
    syncStudyChapter();
  }
  if('point' in a)highlightPoint(button);
  if('studyReturn' in a)returnToStudy();
  if('dismissPoint' in a){
    $('[data-point][aria-pressed=true]',detail)?.focus({preventScroll:true});
    highlightPoint(null);
  }
  if(a.studyWidth){
    $('.study-stage',detail).classList.toggle('device',a.studyWidth==='narrow');
    $$('[data-study-width]',detail).forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
    syncAnnotations();
  }
  if(a.transfer)openExperience(studyItem.id,button,a.transfer);
  if('typeCss' in a)copyText(typeCSS(),'排版 CSS');
  if('recipe' in a)copyText(recipeCSS(),'组件 CSS');
  if('recipeHtml' in a)copyText(recipeMarkup(),'组件 HTML');
  if('studyLink' in a)copyText(location.href,location.protocol==='file:'?'本机风格链接':'风格链接');
});
