// Small previews use the same models, imagery and materials as the product views.
// Only the gallery gets local controls. Guide and comparison links still open the full product.
function coverRange(key,label,max,value,caption){
  return `<input type="range" data-adjust-cover="${key}" aria-label="${label}"${caption?` aria-valuetext="${esc(caption)}"`:''} min="0" max="${max}" value="${value}">`;
}
function coverQuantity(qty,unit,max){
  const step=(delta,icon,disabled)=>`<button type="button" data-act="${delta}" aria-label="${delta==='more'?'增加':'减少'}一${unit}"${disabled?' disabled':''}>${ic(icon)}</button>`;
  return `<div class="mc-qty">${step('less','Minus',qty===1)}<output>${qty} ${unit}</output>${step('more','Plus',qty===max)}</div>`;
}
// The gallery stores an offset so a picked item can open the same edition in the guide.
function coverOffset(item,index){
  const {count}=sceneSamples[item.design.scene];
  return (index-previewIndex(item)+count)%count;
}
function coverPick(item,index){
  return 'pick-'+coverOffset(item,index);
}
function coverPalette(n,tone){
  const [x,y,label,color]=postColors[n][tone];
  const marker=`<i style="left:${x}%;top:${y}%;background:${color}"></i>`;
  return `<div class="mc-palette">
    ${btn(artwork(postFeed[n][5],'',false,marker),'palette','收起照片配色','mc-swatch-photo')}
    <div>${coverEdition('<b>'+label+'</b><code>'+color+'</code>','close-palette','返回照片','mc-go')}<div>${postColors[n].map(([,,name,hex],i)=>
      btn(`<i style="background:${hex}"></i>`,'tone-'+i,'定位'+name+' '+hex,'',i===tone)).join('')}</div></div></div>`;
}
// The headings, illustrated objects and data are the actual controls. Keep the full
// guide's explicit links separate from the gallery's local actions.
function coverEdition(text,act,label,cls=''){
  return btn(text,act,label,'mc-inline '+cls);
}
function coverPoster(item,n,s){
  const turn=s.turn??n*12,scale=s.scale??95;
  return posterSVG({title:'FORMA',shape:n,turn,scale,visible:true,palette:s.palette??n},item,true);
}
function coverCanvas(item,n,s){
  const [paper,ink,figure,detail]=posterPalette(item)[s.palette??n];
  const title=posterChoices[n],names=['ECLIPSE','STAIRS','ORBIT','BLOOM'];
  const next=coverEdition(`<small>FORMA　/　0${n+1}</small><strong>${title}</strong><span>${names[n]}</span>`,'next','下一幅海报，当前为'+title,'mc-change');
  const frame=btn(coverPoster(item,n,s),'preview','轻点旋转，方向键调整角度和大小','mc-print mc-go');
  const labels={craft:['拆层','合层'],notpretty:['镜像','还原'],halftone:['加网','去网'],spectrum:['线稿','填色']};
  const effect=labels[item.id]?btn(labels[item.id][+!!s.effect],'effect','','mc-effect',!!s.effect):'';
  return `<div class="mc-canvas${s.effect?' with-effect':''}" style="--stock:${paper};--type-ink:${ink};--figure:${figure};--detail:${detail}">
    ${frame}<div>${next}
    <div class="mc-poster-tools">${btn('<i></i><i></i><i></i>','ink','更换纸张与油墨','mc-specimen')}${effect}</div>
    <div class="mc-geometry">${btn('<output>'+(s.turn??n*12)+'°</output>','origin','还原海报角度与大小')} /
      ${btn('<output>'+(s.scale??95)+'%</output>','size','切换海报比例')}</div></div></div>`;
}
function miniProduct(item,offset,preview){
  const {scene}=item.design,id=item.id,n=previewIndex(item,offset);
  const s=preview?.local||{},active=!!preview?.active;
  const open=(text,label='打开'+item.zh+'的'+scenes[scene][0])=>btn(text,'visit',label,'mc-go');
  const toggle=(text,label='',pressed=null)=>btn(text,'preview',label,'mc-go mc-inline',pressed);
  const excerpt=text=>`<span class="mc-quote">${text}</span>`;
  const folio=padNumber(n+1)+' / '+padNumber(sceneSamples[scene].count);
  const change=(text,label,meta=folio)=>preview?coverEdition(meta,'next',label,'mc-change'):btn(text,'next',label,'mc-change');
  const top=(name,icon,right)=>`<div class="mc-top"><b>${ic(icon)}${name}</b>${right}</div>`;
  const name=(text,fine='')=>'<strong>'+text+'</strong>'+(fine?'<small>'+fine+'</small>':'');
  switch(scene){
    case 'journal':{
      const v=fieldNotes[n],photo=scenePhoto(v[4]),issue='Nº 0'+(n+1);
      const head=top('Fieldnotes','Compass',change(issue+' '+ic('ArrowRight'),'下一篇手记',issue+'　/　'+v[3]));
      if(preview)return head+coverJournal(item,n,preview);
      return head+`<div class="mc-spread"><div>${name(v[0],v[1])}${open('阅读 '+ic('ArrowUpRight'))}</div>${photo}</div>`;
    }
    case 'books':{
      const book=readerBooks[n],head=top('拾页','BookOpen',change(ic('ArrowRight'),'换一本书'));
      if(preview)return head+coverBooks(item,n,preview);
      const type=`<small>${book[2]}　/　${book[1]}</small>`+name(book[0]);
      return head+`<div class="mc-book"><div>${scenePhoto(book[3])}<b>${book[0]}</b></div>
        <div>${type}${open('开始阅读 '+ic('ArrowRight'))}</div></div>`;
    }
    case 'tickets':{
      if(preview)return coverExhibition(item,n,preview);
      const [date,,,title,kind]=exhibitions[n];
      return `<div class="mc-exhibit">${showPoster(n,id)}<div>${change(folio+ic('ArrowRight'),'下一场展览')}
        ${name(title,date+'　'+kind)}${open('预约 '+ic('Ticket'))}</div></div>`;
    }
    case 'shop':{
      const g=shopGoods[n],head=top('Forme','ShoppingBag',change(ic('ArrowRight'),'切换商品',g[2]+'　/　'+padNumber(n+1)));
      if(s.zoom)return head+btn(artwork(g[4])+`<b>${g[1]}　${g[7]}</b>`,'zoom','收起商品大图','mc-full-photo mc-go');
      if(preview)return head+coverMerch(item,n,preview);
      const type=name(g[0],g[1]+'<b>¥'+g[3]+'</b>');
      return head+`<div class="mc-goods">${artwork(g[4])}<div>${type}${open('选购 '+ic('Plus'))}</div></div>`;
    }
    case 'sound':{
      if(preview)return coverSound(item,n,preview);
      const song=songs[n],track=name(song[0],song[1]+'　'+mmss(soundLen(n)));
      return top('Side B','AudioLines',change(ic('SkipForward'),'下一首封面'))+
        `<div class="mc-music" data-track="${n}"><div>${artwork(song[3])}<i></i></div>
          <div>${track}<div class="mc-wave">${miniWave(32,n)}</div>${open(ic('Play','filled'),'打开音乐播放器')}</div></div>`;
    }
    case 'cinema':{
      if(preview)return coverCinema(item,n,preview);
      const short=shorts[n];
      return artwork(short[2][0],'mc-wide')+top('浮光','Film',change(ic('SkipForward'),'切换短片'))+
        `<div class="mc-movie"><small>0${n+1}　/　${short[1]}</small>${name(short[0])}${open(ic('Play','filled')+' 放映')}</div>
        <div class="mc-line"></div>`;
    }
    case 'feed':{
      const post=postFeed[n],tiles=item.design.treatment==='tiles';
      const stories=preview&&item.design.treatment==='stories'&&!s.palette;
      const next=change(ic('RefreshCw'),'下一条动态',tiles||stories?folio:post[2]);
      const save=preview&&tiles&&s.tile!=null&&!s.palette?coverBoardAction(id,n,preview):'';
      const head=stories?`<div class="mc-top">${coverStoryIndex(item,n)}${next}</div>`:
        top(feedNames[id]||'邻里','MessagesSquare',save+next);
      if(s.palette)return head+coverPalette(s.tile??n,s.tone||0);
      if(tiles)return head+`<div class="mc-wall">${fills(3,i=>{
        const at=(n+i)%postFeed.length,zoom=s.tile===at;
        return `<button type="button" class="mc-tile${i?'':' mc-go'}" data-act="${preview?'tile-'+at:'visit'}" data-tile="${at}"
          aria-label="${preview?zoom?'收起':'放大':'打开'}${postFeed[at][3]}"${preview?' aria-expanded="'+zoom+'"':''}>
          ${artwork(postFeed[at][5])}<b>${zoom?postFeed[at][3]:postTopics[at]}${preview?'':ic('ArrowUpRight')}</b></button>`;
      })}${s.tile!=null?btn(postColors[s.tile].map(([,,,hex])=>`<i style="background:${hex}"></i>`).join(''),'palette','查看照片配色','mc-extract'):''}</div>`;
      const photo=artwork(post[5]),subject=id==='zhihu'?discussionTitles[n]:post[3];
      const question=id==='zhihu'&&preview;
      const type=question?name(subject)+(active?excerpt(postDetails[n].split('。')[0]+'。'):'<span class="mc-answer">查看回答 '+ic('ArrowRight')+'</span>'):
        active?excerpt(postReplies[n]):name(subject);
      return head+`<div class="mc-post">${preview?btn(photo,'palette','从照片取色','mc-expand'):photo}<div>
        <span>${authorBadge(n)}${post[0]}<em>${postTopics[n]}</em></span>
        ${preview?toggle(type,active?'返回动态':(id==='zhihu'?'看回答，':'读评论，')+subject)+coverReactions(item,n,preview):type+open(ic('MessageCircle')+' 看讨论')}</div></div>`;
    }
    case 'notes':{
      const [topic,title,body]=noteSeeds[n],code=['vscode','terminal','webcore','minimal-mono'].includes(id),browser=['arc','safari'].includes(id);
      const head=top(code?'Workspace':browser?'阅读空间':'手记',code?'SquareTerminal':browser?'Globe':'BookOpen',change(ic('FolderOpen'),'切换文档'));
      if(active)return head+`<div class="mc-document" data-wide="${!!s.wide}">
        ${btn(scenePhoto([0,3,1][n]),'layout','切换图片跨栏','mc-expand',!!s.wide)}
        ${toggle(name(title)+excerpt(body.split('。')[0]+'。'),'返回文档目录')}</div>`;
      if(preview)return head+coverNotebook(item,n,preview);
      const type=`<small>${topic}${code?'.md':''}</small>${name(title)}<span class="mc-excerpt">${body.split(/[，。、]/)[0]}…</span>`;
      return head+`<div class="mc-doc"><div>${noteSeeds.map(([label],j)=>
        btn(ic(code?'FileCode':'FileText')+label,coverPick(item,j),'预览'+label,'',n===j)
      ).join('')}</div><div>${type}${open(ic('Pencil')+' 编辑')}</div></div>`;
    }
    case 'chat':{
      const ai=isAssistant(item),channel=isChannel(id),[user,team,question,answer]=chatRooms[n];
      const head=top(ai?'设计助手':channel?'# '+team:user,ai?'Sparkles':'MessageCircle',change(ic('RefreshCcw'),ai?'换一个话题':'切换会话'));
      if(preview)return head+coverChat(item,n,preview);
      return head+(ai?`<div class="mc-bot">${ic('Sparkles')}${name(assistantHeadlines[id])}
         ${open(chatSeeds[n]+ic('ArrowUp'),'向设计助手提问，'+chatSeeds[n])}</div>`:
       `<div class="mc-threads"><div>${authorBadge(n)}<span>${channel?'<b>'+user+'</b>':''}${question}</span></div>
         <div>${open(answer+ic('ArrowUpRight'),'打开与'+user+'的会话')}</div></div>`);
    }
    case 'report':{
      const vals=series(active?1:0,n),daily=s.day!=null;
      const total=toMetric(n,daily?vals[s.day]:vals.reduce((a,b)=>a+b)/(n===2?vals.length:1));
      const interval=daily?reportDate(vals.length,s.day)+' · '+dayChange(s.day,vals):'近 '+vals.length+' 天'+(n===2?'均值':'合计');
      const header=preview?`<div class="mc-top">${coverMetricTitle(id,n,s)}${change('','切换指标',measures[n]+' ▾')}</div>`:
        top('经营概览','ChartSpline',change(measures[n]+ic('ChevronsUpDown'),'切换指标'));
      return header+
        `<div class="mc-data">${preview?toggle(name(total)+'<span>'+interval+'</span>',daily?'回到区间汇总':active?'查看近 7 天':'查看近 14 天'):
          name(total)+'<span>'+interval+'</span>'+open(ic('ArrowUpRight'),'查看数据看板')}</div>
        ${preview?coverMetrics(item,n,s,vals):metricMini(item,vals,n)}`;
    }
    case 'wallet':{
      const account=readAccount(n);
      const head=top('Pocket','Wallet',change(account.name+ic('ChevronDown'),'切换账户',account.name+'　/　'+account.suffix));
      if(preview)return head+coverWallet(item,account,preview);
      const face=name('¥'+numeric(account.total),'••••　••••　'+account.suffix);
      return head+`<div class="mc-wallet"><span class="pd-card-chip" aria-hidden="true"></span>${face}${open(ic('ArrowUpRight'),'查看账本')}</div>`;
    }
    case 'guide':{
      if(preview)return coverRoute(item,n,s);
      const line=guides[n][2]+' · '+transit[1]+' '+guides[n][3][1]+' 分钟';
      return routeMap(n,1)+top('附近','MapPin',change(ic('Shuffle'),'更换路线'))+
        `<div class="mc-travel">${name(guides[n][0],line)}${open(ic('Navigation'),'查看路线')}</div>`;
    }
    case 'home':{
      const room=preview?.rooms?.[n]||roomPreset(n);
      if(id==='jelly'&&preview)return jellyLamp(n,room);
      return top('栖居','House',change(roomNames[n]+ic('ChevronDown'),'切换房间',roomNames[n]))+
        `<div class="mc-house"><div ${lampStage(room,'mc-lamp')}><div class="lamp-model"><i></i><span></span></div>
          ${preview?btn('','preview','灯光开关','mc-hit mc-go',room.power):''}</div>
          ${preview?coverLight(id,n,room):
            '<div>'+ic(room.power?'Sun':'Power')+name(room.power?room.level+'%':'已关闭')+open(ic('SlidersHorizontal')+' 调整')+'</div>'}</div>`;
    }
    case 'quiz':{
      if(preview)return coverLesson(item,n,preview);
      const head=top('设计小课','GraduationCap',change(folio+ic('ArrowRight'),'下一题'));
      const theme=['认识风格','巧用布局','文字与背景','撤销与反馈'][n];
      return head+`<div class="mc-learn"><div>${name(theme)}${open('去答题 '+ic('ArrowRight'))}</div>${quizArt(id,n)}</div>`;
    }
    case 'tasks':{
      const board=id==='atlassian';
      const shown=Array.from({length:3},(_,i)=>{
        const tasks=board?initialTasks.filter(t=>t.status===i):initialTasks;
        return tasks[(board?Number(n===i+1):i+n)%tasks.length];
      });
      const head=top('产品设计计划','ListChecks',change(ic('RefreshCw'),'切换任务',folio));
      if(preview)return head+coverTasks(id,shown,preview);
      return head+`<div class="mc-tasks">${shown.map(task=>
        `<button type="button" data-act="visit" data-preview-task="${task.id}" data-phase="${task.status}" aria-label="打开任务，${task.title}，${statusNames[task.status]}">
          ${ic(['Circle','CircleDot','CircleCheck'][task.status])}<b>${task.title}</b><span>${statusNames[task.status]}</span></button>`
      ).join('')}${open(ic('Plus')+' 新建任务')}</div>`;
    }
    case 'canvas':{
      if(preview)return coverCanvas(item,n,s);
      const poster=posterSVG({title:'FORMA',shape:n,turn:n*12,scale:95,visible:true,palette:n},item);
      return top('Forma','PenTool',change(ic('Shuffle'),'切换海报'))+
        `<div class="mc-canvas">${poster}<div>${name(posterChoices[n])}${colorStrip(item)}${open(ic('SlidersHorizontal')+' 调整')}</div></div>`;
    }
  }
  throw Error('Missing miniature for '+scene);
}
function miniWave(size,n){
  return fills(size,i=>'<i style="height:'+(16+noteAt(songs[n][4],i*2)*3.7)+'%"></i>');
}
function bindCoverDimmer(api){
  const dial=api.find('.lamp-dimmer');
  if(dial)bindRotary(dial,api.find('[data-adjust-cover=light]'));
}
function coverRoom(state,n){
  state.rooms??={};
  return state.rooms[n]??=roomPreset(n);
}
function setCoverLight(api,room,value){
  const lamp=api.find('.mc-lamp'),label=api.find('[data-act=brightness]');
  room.power=!!value;
  if(value)room.level=value;
  lamp.dataset.lit=String(room.power);
  lamp.style.setProperty('--power',value/100);
  api.find('.mc-go').setAttribute('aria-pressed',room.power);
  label.querySelector('strong').textContent=value+'%';
  label.setAttribute('aria-label','切换亮度档位，当前 '+value+'%');
}
function showWave(api,at,n){
  const duration=soundLen(n);
  const range=api.find('[data-adjust-cover=seek]');
  range.value=Math.floor(at);
  api.find('.mc-wave').style.setProperty('--at',at/duration*100+'%');
  api.find('time').textContent=mmss(at);
  const label=api.find('.mc-phrase b');
  if(label){
    const name=passageNames[passageAt({i:n,at})];
    if(label.textContent!==name)label.textContent=name;
    if(label.previousElementSibling)label.previousElementSibling.style.setProperty('--turn',at/duration*280+'deg');
  }
}
function playCoverWave(api,n){
  const s=api.s.local,duration=soundLen(n);
  let last=performance.now();
  function tick(){
    const now=performance.now();
    s.at=((s.at||0)+(now-last)*(s.speed||1)/1000)%duration;
    last=now;
    showWave(api,s.at,n);
    api.later(tick,100);
  }
  tick();
}
// Keep the input itself mounted for pointer capture and keyboard focus while scrubbing.
function adjustCover(api,e){
  const range=e.target,key=range.dataset.adjustCover;
  if(!key)return;
  const item=byId.get(api.view.dataset.scene),n=previewIndex(item,api.s.n);
  const value=Number(range.value),s=api.s.local??={};
  switch(key){
    case 'light':{
      const dial=api.find('.lamp-dimmer');
      if(dial)dial.style.setProperty('--turn',value*2.8+'deg');
      setCoverLight(api,coverRoom(api.s,n),value);
      range.closest('.mc-dimmer-panel').style.setProperty('--lit',value+'%');
      range.setAttribute('aria-valuetext',value+'%');
      break;
    }
    case 'day':{
      const vals=series(api.s.active?1:0,n);
      s.day=value;
      api.find('.pd-graph').outerHTML=coverPlot(item,vals,value,s.bars??barPreview(item,n),s.mean);
      for(const button of api.all('.mc-extremes [data-act^=day-]'))
        button.setAttribute('aria-pressed',button.dataset.act==='day-'+value);
      api.find('.mc-data strong').textContent=toMetric(n,vals[value]);
      api.find('.mc-data span').textContent=reportDate(vals.length,value)+' · '+dayChange(value,vals);
      api.find('.mc-go').setAttribute('aria-label','回到区间汇总');
      if(item.id==='salesforce')api.find('[data-act=latest]').textContent='区间汇总';
      range.setAttribute('aria-valuetext',chartCaption(value,n,vals));
      break;
    }
    case 'seek':
      s.at=value;
      showWave(api,value,n);
      break;
  }
}
// Keep the surface mounted during a drag so a paint never steals pointer capture.
function transformCoverPoster(api,turn,scale){
  const item=byId.get(api.view.dataset.scene),n=previewIndex(item,api.s.n);
  const s=api.s.local??={};
  s.turn=(Math.round(turn)%360+360)%360;
  s.scale=Math.max(35,Math.min(100,Math.round(scale)));
  api.find('.mc-print').innerHTML=coverPoster(item,n,s);
  api.find('[data-act=origin] output').textContent=s.turn+'°';
  api.find('[data-act=size] output').textContent=s.scale+'%';
}
function coverKeys(api,e){
  if(e.target.closest('.mc-commands'))return coverPromptKeys(api,e);
  if(e.target.matches('.mc-jelly .mc-hit')){
    const room=coverRoom(api.s,previewIndex(byId.get('jelly'),api.s.n));
    const value=valueFromKey(e,room.power?room.level:0,0,100,5);
    if(value!=null)setCoverLight(api,room,value);
    return;
  }
  const act=e.target.dataset.act;
  if(!e.target.matches('.mc-print')&&!['brightness','frame','rewind'].includes(act))return;
  const item=byId.get(api.view.dataset.scene),n=previewIndex(item,api.s.n);
  const s=api.s.local??={};
  if(act==='brightness'){
    const room=coverRoom(api.s,n);
    const value=valueFromKey(e,room.power?room.level:0,0,100);
    if(value==null)return;
    room.power=!!value;
    if(value)room.level=value;
    api.redraw();
    return;
  }
  if(act==='frame'||act==='rewind'){
    const value=valueFromKey(e,s.frame||0,0,shorts[n][2].length-1);
    if(value!=null){s.frame=value;api.redraw()}
    return;
  }
  let turn=s.turn??n*12,scale=s.scale??95;
  switch(e.key){
    case 'ArrowLeft':turn-=15;break;
    case 'ArrowRight':turn+=15;break;
    case 'ArrowUp':scale+=5;break;
    case 'ArrowDown':scale-=5;break;
    case 'Home':turn=0;scale=95;break;
    default:return;
  }
  e.preventDefault();
  transformCoverPoster(api,turn,scale);
}
// Only the design editor's corner handles capture a drag on the poster.
const cornerResize=dragStudy({
  target:'#gallery .mc-print',
  move(api,d){
    const ratio=Math.hypot(d.x0+d.px,d.y0+d.py)/d.radius;
    transformCoverPoster(api,d.turn,d.scale*ratio);
  },
  finish(api,d,cancel){if(cancel)transformCoverPoster(api,d.turn,d.scale)}
}).on;
function startCornerResize(api,e){
  api.s.swallow=false;
  if(!e.target.closest('[data-transform=scale]')||api.s.drag)return;
  cornerResize.pointerdown(api,e);
  const d=api.s.drag;
  if(!d)return;
  const center=api.find('[data-transform=turn]').getBoundingClientRect();
  d.x0=d.left-center.left-center.width/2;
  d.y0=d.top-center.top-center.height/2;
  d.radius=Math.max(1,Math.hypot(d.x0,d.y0));
  d.turn=api.s.local?.turn??previewIndex(byId.get(api.view.dataset.scene),api.s.n)*12;
  d.scale=api.s.local?.scale??95;
}
// One set of switches resets on changing content. Marks belong to the selected item.
const coverSwitches={
  effect:'effect',zoom:'zoom',grid:'grid',plate:'ink',postcard:'back',admit:'admit','ticket-tool':'admit',
  ask:'ask',gift:'gift',story:'story',finish:'spec',caption:'muted',cheer:'cheer','song-note':'notes',
  layout:'wide',contacts:'fold',concentrate:'focus','type-size':'large',format:'format',illustrate:'picture',
  variant:'alt',rank:'rank',mean:'mean',labels:'labels','task-layout':'list',inscribe:'caption',units:'units'
};
const coverMarks={heart:'likes',save:'saved',follow:'following',repost:'reposts',bag:'bag'};
function coverAction(api,act,el,e){
  if(e?.detail&&api.s.swallow){api.s.swallow=false;return}
  const state=api.s,item=byId.get(api.view.dataset.scene),scene=item.design.scene;
  const n=previewIndex(item,state.n);
  if(act==='visit'){
    const task=Number(el.dataset.previewTask);
    if(task&&!labState.tasks.some(t=>t.id===task)){notify('这条任务已移除，可在工作台查看现有任务');return}
    openExperience(item.id,el);return;
  }
  if(state.linked)return false;
  const s=state.local??={};
  let focus;
  if(act==='next'||act==='prev'||act.startsWith('pick-')){
    api.cancel();
    state.local=scene==='report'?{mean:s.mean,bars:s.bars,rank:s.rank}:{};
    if(scene!=='report'||!act.startsWith('pick-'))state.active=false;
    // Selected recommendations leave the queue. Keep keyboard focus on the new selection.
    if(act.startsWith('pick-')&&el===document.activeElement&&
       (el.closest('.mc-shelf')||el.closest('.mc-films')&&item.id!=='steam')){
      api.step(+act.slice(5));
      api.redraw(scene==='books'?'preview':'frame');
      return;
    }
    return false;
  }
  if(act==='preview'&&e?.target.closest('[data-transform=scale]'))act='size';
  if(act==='read-book'){act='preview';focus='preview'}
  if(scene==='home'){
    if(changeLight(coverRoom(state,n),item.id,act,n)===false)return false;
  }else if(act==='preview'){
    if(scene==='canvas')s.turn=((s.turn??n*12)+45)%360;
    else if(scene==='guide')s.mode=((s.mode??(item.id==='uber'?2:1))+1)%transit.length;
    else if(scene==='wallet'){
      state.active=!state.active;
      if(!state.active&&s.from){focus=s.from;delete s.from}
    }else if(scene==='report'&&s.day!=null)delete s.day;
    else if(scene==='quiz'){
      if(s.answer===rounds[n][2])api.step((state.n+1)%rounds.length);
      state.active=s.answer!=null?s.answer!==rounds[n][2]:!state.active;
      delete s.answer;
      if(state.active)focus='answer-0';
    }else state.active=!state.active;
  }
  else if(coverSwitches[act]){
    const key=coverSwitches[act];
    s[key]=!s[key];
  }
  else if(coverMarks[act]){
    const values=state[coverMarks[act]]??={},at=act==='save'?(s.tile??n):n;
    values[at]=!values[at];
  }
  else if(act==='ink')s.palette=((s.palette??n)+1)%posterPalette(item).length;
  else if(act==='origin'){s.turn=n*12;s.scale=95}
  else if(act==='size')s.scale=[95,75,55].find(v=>v<(s.scale??95))??100;
  else if(act==='focus-photo')s.lens=((s.lens||0)+1)%(journalLenses[n].length+1);
  else if(act.startsWith('lens-'))s.lens=+act.slice(5);
  else if(act==='resume'||act.startsWith('section-')){
    s.chapter=act==='resume'?(state.marks?.[n]??0):+act.slice(8);
    state.active=true;focus='preview';
  }
  else if(act==='bookmark'){
    const marks=state.marks??={},chapter=s.chapter||0;
    if(marks[n]===chapter)delete marks[n];
    else marks[n]=chapter;
  }
  else if(act.startsWith('stars-')){
    const ratings=state.ratings??={},stars=+act.slice(6);
    ratings[n]=ratings[n]===stars?0:stars;
  }
  else if(act==='chapter')s.chapter=((s.chapter||0)+1)%bookChapters[n].length;
  else if(act==='time')s.time=((s.time??1)+1)%ticketTimes.length;
  else if(act==='more'||act==='less'){
    s.qty=(s.qty||1)+(act==='more'?1:-1);
    if(s.qty===1)focus='more';
    if(s.qty===(scene==='tickets'?6:9))focus='less';
  }
  else if(act==='upvote'||act==='downvote'){
    const votes=state.votes??={},value=act==='upvote'?1:-1;
    votes[n]=votes[n]===value?0:value;
  }
  else if(act==='prices')state.prices=!state.prices;
  else if(act==='pair'){state.active=true;s.qty=2;focus='preview'}
  else if(act.startsWith('shot-'))s.frame=+act.slice(5);
  else if(act==='note-cue'){s.at=soundLen(n)*(n===3?.75:.5);s.notes=false;focus='song-note'}
  else if(act==='speed')s.speed=nextLevel(s.speed||1,[1,1.5,2]);
  else if(act==='phrase')s.at=(passageAt({i:n,at:s.at||0})+1)%4*soundLen(n)/4;
  else if(act==='back-five'||act==='ahead-five')s.at=Math.max(0,Math.min(soundLen(n),(s.at||0)+(act==='back-five'?-5:5)));
  else if(act==='frame'||act==='rewind'){
    const count=shorts[n][2].length;
    s.frame=((s.frame||0)+(act==='frame'?1:-1)+count)%count;
  }
  else if(act.startsWith('tile-')){
    s.tile=s.tile===+el.dataset.tile?null:+el.dataset.tile;
    s.tone=0;
  }
  else if(act==='palette'||act==='close-palette'){
    s.palette=!s.palette;
    if(!s.palette)focus='palette';
  }
  else if(act.startsWith('tone-'))s.tone=+act.slice(5);
  else if(act.startsWith('prompt-')){
    api.step(coverOffset(item,+act.slice(7)));
    state.local={};state.active=true;focus='preview';
  }
  else if(act.startsWith('tick-')){
    const list=(state.checked??={})[n]??=[],i=+act.slice(5);
    list[i]=!list[i];
  }
  else if(act==='attach'){state.active=true;focus='preview'}
  else if(act==='chart')s.bars=!(s.bars??barPreview(item,n));
  else if(['earlier','table','previous-day','latest','largest-change'].includes(act))
    changeMetricDay(item.id,s,act,series(state.active?1:0,n));
  else if(act.startsWith('day-'))s.day=s.day===+act.slice(4)?null:+act.slice(4);
  else if(act==='hide')state.hidden=!state.hidden;
  else if(act.startsWith('bill-')){s.entry=+act.slice(5);s.from=act;state.active=true;focus='preview'}
  else if(act==='breakdown')s.metric=((s.metric||0)+1)%3;
  else if(act==='entry')s.entry=((s.entry||0)+1)%moneyRows[n].length;
  else if(act==='leg')s.leg=s.leg===2?-1:(s.leg??-1)+1;
  else if(act==='start-route')s.leg=s.leg>=0?-1:0;
  else if(act.startsWith('travel-'))s.mode=+act.slice(7);
  else if(act.startsWith('leg-'))s.leg=s.leg===+act.slice(4)?-1:+act.slice(4);
  else if(act.startsWith('answer-')){
    s.answer=+act.slice(7);focus='preview';
    if(s.answer===rounds[n][2])(state.solved??={})[n]=true;
  }
  else if(act.startsWith('phase-')){
    const phase=+el.dataset.phase;
    (state.phases??={})[el.dataset.previewTask]=item.id==='primer'?(phase===2?0:2):(phase+1)%statusNames.length;
    delete s.previous;
  }
  else if(act.startsWith('select-task-'))s.task=+act.slice(12);
  else if(act==='finish-tasks'){
    if(s.previous){state.phases=s.previous;delete s.previous}
    else{
      s.previous={...state.phases};
      for(const button of api.all('[data-phase]'))(state.phases??={})[button.dataset.previewTask]=2;
    }
  }
  else return false;
  api.redraw(focus);
  if(item.id==='jelly'){
    if(act==='preview')move(api,'.lamp-model',{transform:['scale(1.1,.8)','scale(.97,1.06)','scale(1)']},380);
    if(act==='hue')move(api,'.mc-cord',{translate:['0 2cqw','0 -.6cqw','0 0']},320);
  }
  if(scene==='sound'){
    api.cancel();
    if(state.active)playCoverWave(api,n);
  }
  if(scene==='wallet'&&(act==='preview'||act.startsWith('bill-')))move(api,'.mc-wallet,.mc-ledger',{transform:['perspective(600px) rotateY(-78deg)','none']},330);
  if(scene==='books'&&act!=='bookmark'&&!act.startsWith('stars-'))move(api,'.mc-chapter>div:last-child,.mc-book>div:first-child',{transform:['perspective(540px) rotateY(65deg)','none']},310);
  if(act==='zoom'||act==='palette'||act.startsWith('tile-'))move(api,'.mc-full-photo,.mc-palette,.mc-tile[aria-expanded=true]',{scale:[.85,1],opacity:[.5,1]},250);
  if(act==='focus-photo'||act.startsWith('lens-'))move(api,'.journal-lens .lab-art',{opacity:[.5,1],scale:[.97,1]},230);
  if(act==='postcard')move(api,'.mc-spread .mc-expand',{transform:['perspective(500px) rotateY(-85deg)','none']},310);
  if(act==='save'&&item.id==='japan-edit')move(api,'.mc-seal[aria-pressed=true]',{scale:[1.6,.95,1]},250);
  if(act==='admit'||act==='ticket-tool')move(api,'.mc-admitted,.mc-blurb',{scale:[1.3,1],opacity:[.3,1]},250);
  if(act==='fan'&&api.find('.mc-fan[aria-pressed=true]'))move(api,'.mc-fan .ico',{translate:['-.8cqw 0','.8cqw 0','0 0']},360);
  if(act==='variant')move(api,'.mc-reply-sample',{scale:[.94,1]},220);
  if(act==='layout')move(api,'.mc-document .lab-art',{clipPath:['inset(0 12%)','inset(0)']},240);
  if(act==='frame'||act==='rewind'||act.startsWith('shot-'))move(api,'.mc-wide',{translate:[act==='frame'?'8% 0':'-8% 0','0 0'],opacity:[.4,1]},260);
  if(act.startsWith('phase-'))move(api,`[data-act="${act}"] .ico`,{scale:[.6,1.35,1]},280);
  if(act==='preview'||act.startsWith('answer-'))move(api,'.mc-reply,.mc-chapter,.mc-question,.mc-stub,.mc-learn,.mc-document,.mc-quote',{translate:['0 8%','0 0'],opacity:[.4,1]},220);
}
for(const item of samples){
  if(item.category!=='visual')continue;
  if(!item.design)throw Error('No full preview for '+item.id);
  if(item.design.original)continue;
  demo(item.id,s=>`<div class="skin mc" ${paintStyle(item)} data-mini="${item.design.scene}"><div class="mc-window">${miniProduct(item,s.n,s.live&&!s.linked?s:null)}</div></div>`,{
    count:sceneSamples[item.design.scene].count,
    mount(api){
      mountCoverLinks(api);
      if(!api.s.linked)bindCoverDimmer(api);
    },
    after:bindCoverDimmer,
    action:coverAction,
    on:{...(item.id==='jelly'?jellyDimmer:{...cornerResize,pointerdown:startCornerResize}),keydown:coverKeys,input:adjustCover,click(api,e){
      // A tap on the final point doesn't change the range's initial value.
      if(e.target.dataset.adjustCover==='day'&&api.s.local?.day==null)adjustCover(api,e);
    }}
  });
}
