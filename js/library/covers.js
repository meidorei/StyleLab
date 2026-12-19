// Small previews use the same models, imagery and materials as the product views.
// Only the gallery gets local controls. Guide and comparison links still open the full product.
function coverRange(key,label,max,value){
  return `<input type="range" data-adjust-cover="${key}" aria-label="${label}" min="0" max="${max}" value="${value}">`;
}
function coverQuantity(qty,unit,max){
  const step=(delta,icon,disabled)=>`<button type="button" data-act="${delta}" aria-label="${delta==='more'?'增加':'减少'}一${unit}"${disabled?' disabled':''}>${ic(icon)}</button>`;
  return `<div class="mc-qty">${step('less','Minus',qty===1)}<output>${qty} ${unit}</output>${step('more','Plus',qty===max)}</div>`;
}
function coverReport(item,n,s,vals){
  const index=s.day??vals.length-1;
  // Terminal variants show three selectable dates instead of the chart.
  if(['dense','midnight','finance-terminal','command-ui'].includes(item.id)){
    return `<div class="mc-quotes">${vals.slice(-3).map((v,i)=>{
      const day=vals.length-3+i,delta=v/vals[day-1]-1;
      return btn(`<span>${reportDate(vals.length,day)}</span><b>${toMetric(n,v)}</b><span>${ic(delta>0?'ArrowUp':'ArrowDown')}${(Math.abs(delta)*100).toFixed(1)}%</span>`,
        'day-'+day,'查看'+chartCaption(day,n,vals),'',s.day===day);
    }).join('')}</div>`;
  }
  return `<div class="mc-plot">${metricMini(item,vals,n)}${coverRange('day','选择日期查看'+measures[n],vals.length-1,index)}</div>`;
}
function coverPalette(n,tone){
  const [x,y,label,color]=postColors[n][tone];
  const marker=`<i style="left:${x}%;top:${y}%;background:${color}"></i>`;
  return `<div class="mc-palette">
    ${btn(artwork(postFeed[n][5],'',false,marker),'palette','收起照片配色','mc-swatch-photo')}
    <div>${coverEdition('<b>'+label+'</b><code>'+color+'</code>','close-palette','返回照片','mc-go')}<div>${postColors[n].map(([,,name,hex],i)=>
      btn(`<i style="background:${hex}"></i>`,'tone-'+i,'定位'+name+' '+hex,'',i===tone)).join('')}</div></div></div>`;
}
function coverReply(item,n,s){
  const alt=s.alt,ai=isAssistant(item);
  const [user,,,,reply]=chatRooms[n];
  const message=ai?replyText(chatSeeds[n],item).split('。')[0]+'。':reply;
  const sample=ai?[
    `<span class="mc-example-action">${ic('Check')} 已选择</span>`,
    `<span class="mc-example-msg">明早见</span><span class="mc-example-msg">好，九点见</span>`,
    `${artwork(0)}${artwork(1)}`
  ][n]:[
    '<b>周末出发</b>',ic('MapPin')+' 青园站 · 16:30',artwork(alt?0:1)+'<b>沿海的慢车</b>'
  ][n];
  const label=(ai?['换成次操作','调整对齐','换成列表']:['放大标题','加入日程','换张封面'])[n];
  const undo=(ai?['换成主操作','还原对齐','换成分栏']:['缩小标题','移出日程','换张封面'])[n];
  const bubble=(ai?ic('Sparkles'):authorBadge(n))+'<span>'+message+'</span>';
  return `<div class="mc-reply">${coverEdition(bubble,'preview','返回'+(ai?'提问':user+'的消息'))}
    <button type="button" class="mc-reply-sample" data-act="variant" data-kind="${ai?'ai':'peer'}-${n}" data-alt="${!!alt}"
      aria-label="${alt?undo:label}" aria-pressed="${!!alt}">${sample}${!ai&&n===1&&alt?ic('CalendarCheck'):''}</button></div>`;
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
  return `<div class="mc-canvas" style="--stock:${paper};--type-ink:${ink};--figure:${figure};--detail:${detail}">
    ${frame}<div>${next}
    ${btn('<i></i><i></i><i></i>','ink','更换纸张与油墨','mc-specimen')}
    <div class="mc-geometry">${btn('<output>'+(s.turn??n*12)+'°</output>','origin','还原海报角度与大小')} /
      ${btn('<output>'+(s.scale??95)+'%</output>','size','切换海报比例')}</div></div></div>`;
}
function miniProduct(item,offset,preview){
  const {scene}=item.design,id=item.id,n=previewIndex(item,offset);
  const s=preview?.local||{},active=!!preview?.active,qty=s.qty||1;
  const open=(text,label='打开'+item.zh+'的'+scenes[scene][0])=>btn(text,'visit',label,'mc-go');
  const toggle=(text,label='',pressed=null)=>btn(text,'preview',label,'mc-go mc-inline',pressed);
  const excerpt=text=>`<span class="mc-quote">${text}</span>`;
  const folio=padNumber(n+1)+' / '+padNumber(sceneSamples[scene].count);
  const change=(text,label,meta=folio)=>preview?coverEdition(meta,'next',label,'mc-change'):btn(text,'next',label,'mc-change');
  const top=(name,icon,right)=>`<div class="mc-top"><b>${ic(icon)}${name}</b>${right}</div>`;
  const name=(text,fine='')=>'<strong>'+text+'</strong>'+(fine?'<small>'+fine+'</small>':'');
  const photoControl=(art,label)=>preview?btn(art,'zoom','轻点放大查看'+label+'细节','mc-expand'):art;
  switch(scene){
    case 'journal':{
      const v=fieldNotes[n],photo=scenePhoto(v[4]),issue='Nº 0'+(n+1);
      const head=top('Fieldnotes','Compass',change(issue+' '+ic('ArrowRight'),'下一篇手记',issue+'　/　'+v[3]));
      if(s.zoom)return head+btn(photo+`<b>${v[2]}　${journalCaptions[n]}</b>`,'zoom','收起照片','mc-full-photo mc-go');
      const type=active?`<small>${v[2]}　${v[3]}</small>`+excerpt(journalQuotes[n]):name(v[0],v[1]);
      return head+`<div class="mc-spread"><div>${preview?toggle(type,active?'返回封面':'试读'+v[1]):type+open('阅读 '+ic('ArrowUpRight'))}</div>${photoControl(photo,journalCaptions[n])}</div>`;
    }
    case 'books':{
      const book=readerBooks[n],chapters=bookChapters[n],page=s.chapter||0;
      const head=top('拾页','BookOpen',change(ic('ArrowRight'),'换一本书'));
      if(active)return head+`<div class="mc-chapter"><div>${toggle(`<small>${book[0]}　/　0${page+1}</small><strong>${chapters[page][0]}</strong>`,'合上书本')}</div>
        <div>${coverEdition(excerpt(chapters[page][1])+`<small>${padNumber(page+1)} / ${padNumber(chapters.length)}</small>`,'chapter',page===chapters.length-1?'第一章':'下一章')}</div></div>`;
      const type=`<small>${book[2]}　/　${book[1]}</small>`+name(book[0]);
      return head+`<div class="mc-book"><div>${scenePhoto(book[3])}<b>${book[0]}</b>${preview?btn('','read-book','翻开'+book[0],'mc-hit'):''}</div>
        <div>${preview?toggle(type,'试读'+book[0]):type+open('开始阅读 '+ic('ArrowRight'))}</div></div>`;
    }
    case 'tickets':{
      const [date,,,title,kind,hall,price]=exhibitions[n],time=ticketTimes[s.time??1];
      return `<div class="mc-exhibit">${showPoster(n,id)}<div>${change(folio+ic('ArrowRight'),'下一场展览')}
        ${active?`<div class="mc-stub"><b>${date} · ${hall}</b>${btn(time,'time','换一场，当前入场时间 '+time)}
          ${coverQuantity(qty,'人',6)}</div>${toggle('合计 ¥'+price*qty,'返回展览，当前合计 '+price*qty+' 元')}`:
          preview?toggle(name(title,date+'　'+kind)+'<em>¥'+price+'</em>','查看'+title+'的票价和场次'):name(title,date+'　'+kind)+open('预约 '+ic('Ticket'))}</div></div>`;
    }
    case 'shop':{
      const g=shopGoods[n],head=top('Forme','ShoppingBag',change(ic('ArrowRight'),'切换商品',g[2]+'　/　'+padNumber(n+1)));
      if(s.zoom)return head+btn(artwork(g[4])+`<b>${g[1]}　${g[7]}</b>`,'zoom','收起商品大图','mc-full-photo mc-go');
      const type=name(g[0],g[1]+'<b>¥'+g[3]+'</b>');
      const price=numeric(g[3]*qty);
      return head+`<div class="mc-goods">${photoControl(artwork(g[4]),g[1])}<div>${active?
        toggle(name(g[6],g[7]+'<b>¥'+price+'</b>'),'返回商品，当前小计 '+price+' 元')+coverQuantity(qty,'件',9):
        preview?toggle(type,'查看'+g[1]+'规格和数量'):type+open('选购 '+ic('Plus'))}</div></div>`;
    }
    case 'sound':{
      const song=songs[n],duration=soundLen(n),at=s.at||0;
      const reels=preview&&id==='cassette'?'<span class="mc-reels" aria-hidden="true"><b></b><b></b></span>':'';
      const track=name(song[0],song[1]+(preview?'':'　'+mmss(duration)));
      return top('Side B','AudioLines',preview?'<span>'+song[2]+'</span>':change(ic('SkipForward'),'下一首封面'))+
      `<div class="mc-music" data-track="${n}"><div>${artwork(song[3])}<i></i>${reels}${preview?btn('','preview',active?'暂停波形动画':'播放波形动画','mc-hit mc-go',active):''}</div>
        <div>${preview?coverEdition(track,'next','下一首，当前为'+song[0],'mc-change'):track}<div class="mc-wave" style="--at:${at/duration*100}%">${miniWave(32,n)}
          ${preview?coverRange('seek','波形动画进度（秒）',duration,at):''}</div>
        ${preview?`<div class="mc-transport"><time>${mmss(at)}</time><span>${mmss(duration)}</span></div>`:open(ic('Play','filled'),'打开音乐播放器')}</div></div>`;
    }
    case 'cinema':{
      const short=shorts[n],frame=s.frame||0;
      const type=`<small>0${n+1}　/　${short[1]}${preview?'　·　'+short[3][frame]:''}</small>`+name(short[0]);
      return artwork(short[2][frame],'mc-wide')+top('浮光','Film',change(ic('SkipForward'),'切换短片'))+
        `<div class="mc-movie">${preview?coverEdition(type,'frame','预览下一个镜头','mc-go'):type+open(ic('Play','filled')+' 放映')}</div>
        ${preview?btn('<time>'+mmss(frame*3)+' / '+mmss(short[2].length*3)+'</time>','rewind','预览上一个镜头','mc-film'):'<div class="mc-line"></div>'}`;
    }
    case 'feed':{
      const post=postFeed[n],tiles=item.design.treatment==='tiles';
      const head=top(feedNames[id]||'邻里','MessagesSquare',change(ic('RefreshCw'),'下一条动态',tiles?folio:post[2]));
      if(s.palette)return head+coverPalette(s.tile??n,s.tone||0);
      if(tiles)return head+`<div class="mc-wall">${fills(3,i=>{
        const at=(n+i)%postFeed.length,zoom=s.tile===at;
        return `<button type="button" class="mc-tile${i?'':' mc-go'}" data-act="${preview?'tile-'+at:'visit'}" data-tile="${at}"
          aria-label="${preview?zoom?'收起':'放大':'打开'}${postFeed[at][3]}"${preview?' aria-expanded="'+zoom+'"':''}>
          ${artwork(postFeed[at][5])}<b>${zoom?postFeed[at][3]:postTopics[at]}${preview?'':ic('ArrowUpRight')}</b></button>`;
      })}${s.tile!=null?btn(postColors[s.tile].map(([,,,hex])=>`<i style="background:${hex}"></i>`).join(''),'palette','查看照片配色','mc-extract'):''}</div>`;
      const photo=artwork(post[5]),type=active?excerpt(postReplies[n]):name(id==='zhihu'?discussionTitles[n]:post[3]);
      return head+`<div class="mc-post">${preview?btn(photo,'palette','从照片取色','mc-expand'):photo}<div>
        <span>${authorBadge(n)}${post[0]}<em>${postTopics[n]}</em></span>
        ${preview?toggle(type,active?'返回动态':'读评论，'+post[3]):type+open(ic('MessageCircle')+' 看讨论')}</div></div>`;
    }
    case 'notes':{
      const [topic,title,body]=noteSeeds[n],code=['vscode','terminal','webcore','minimal-mono'].includes(id),browser=['arc','safari'].includes(id);
      const head=top(code?'Workspace':browser?'阅读空间':'手记',code?'SquareTerminal':browser?'Globe':'BookOpen',change(ic('FolderOpen'),'切换文档'));
      if(active)return head+`<div class="mc-document" data-wide="${!!s.wide}">
        ${btn(scenePhoto([0,3,1][n]),'layout','切换图片跨栏','mc-expand',!!s.wide)}
        ${toggle(name(title)+excerpt(body.split('。')[0]+'。'),'返回文档目录')}</div>`;
      const type=`<small>${topic}${code?'.md':''}</small>${name(title)}<span class="mc-excerpt">${body.split(/[，。、]/)[0]}…</span>`;
      return head+`<div class="mc-doc"><div>${noteSeeds.map(([label],j)=>{
        const step=(j-previewIndex(item)+noteSeeds.length)%noteSeeds.length;
        return btn(ic(code?'FileCode':'FileText')+label,'pick-'+step,'预览'+label,'',n===j);
      }).join('')}</div><div>${preview?toggle(type,'预览'+title):type+open(ic('Pencil')+' 编辑')}</div></div>`;
    }
    case 'chat':{
      const ai=isAssistant(item),channel=isChannel(id),[user,team,question,answer]=chatRooms[n];
      const head=top(ai?'设计助手':channel?'# '+team:user,ai?'Sparkles':'MessageCircle',change(ic('RefreshCcw'),ai?'换一个话题':'切换会话'));
      if(active)return head+coverReply(item,n,s);
      return head+(ai?`<div class="mc-bot">${ic('Sparkles')}${name(assistantHeadlines[id])}
         ${preview?btn(chatSeeds[n],'preview','','mc-go'):open(chatSeeds[n]+ic('ArrowUp'),'向设计助手提问，'+chatSeeds[n])}</div>`:
       `<div class="mc-threads"><div>${authorBadge(n)}<span>${channel?'<b>'+user+'</b>':''}${question}</span></div>
         <div>${preview?btn(answer,'preview','','mc-go'):open(answer+ic('ArrowUpRight'),'打开与'+user+'的会话')}</div></div>`);
    }
    case 'report':{
      const vals=series(active?1:0,n),daily=s.day!=null;
      const total=toMetric(n,daily?vals[s.day]:vals.reduce((a,b)=>a+b)/(n===2?vals.length:1));
      const interval=daily?reportDate(vals.length,s.day)+' · '+dayChange(s.day,vals):'近 '+vals.length+' 天'+(n===2?'均值':'合计');
      return top('经营概览','ChartSpline',change(measures[n]+ic('ChevronsUpDown'),'切换指标',measures[n]))+
        `<div class="mc-data">${preview?toggle(name(total)+'<span>'+interval+'</span>',daily?'回到区间汇总':active?'查看近 7 天':'查看近 14 天'):
          name(total)+'<span>'+interval+'</span>'+open(ic('ArrowUpRight'),'查看数据看板')}</div>
        ${preview?coverReport(item,n,s,vals):metricMini(item,vals,n)}`;
    }
    case 'wallet':{
      const account=readAccount(n),hidden=preview?.hidden;
      const head=top('Pocket','Wallet',change(account.name+ic('ChevronDown'),'切换账户',account.name+'　/　'+account.suffix));
      if(active){
        const row=account.entries[s.entry||0],amount=v=>hidden?'••••':numeric(v);
        return head+`<div class="mc-ledger">
          ${toggle(`<b>${ic(row.icon)} ${row.label}</b><time>06.${padNumber(row.date)}</time>`,'返回卡面')}
          ${coverEdition(name((hidden?'':row.value<0?'−':'+')+'¥'+amount(Math.abs(row.value)),'余额　¥'+amount(row.before)+' → ¥'+amount(row.after)),'entry','上一笔账单')}</div>`;
      }
      const face=name(hidden?'¥••••':'¥'+numeric(account.total),'••••　••••　'+account.suffix);
      const chip='<span class="pd-card-chip" aria-hidden="true"></span>';
      return head+`<div class="mc-wallet">${preview?toggle(face,'翻看账单')+btn(chip,'hide',hidden?'显示金额':'隐藏金额','mc-privacy'):
        chip+face+open(ic('ArrowUpRight'),'查看账本')}</div>`;
    }
    case 'guide':{
      const leg=s.leg??-1,mode=active?0:1,step=leg>=0;
      const line=step?`${leg+1}/3 · ${numeric(routeLegs[n][leg][0])} m · ${transit[mode]} ${routeTimings({to:n,mode})[leg].duration} 分钟`:guides[n][2]+' · '+transit[mode]+' '+guides[n][3][mode]+' 分钟';
      const map=routeMap(n,mode,leg,preview?item.design.treatment:'');
      const stop=step?routeSteps[n][leg]:guides[n][0];
      return (preview?btn(map,'leg',leg===2?'查看全程':step?'下一段路':'沿路线出发','mc-map'):map)+
        top('附近','MapPin',preview?'':change(ic('Shuffle'),'更换路线'))+
        `<div class="mc-travel">${preview?coverEdition(name(stop),'next','更换目的地，当前为'+stop,'mc-change')+
          toggle('<small>'+line+'</small>',active?'切换为骑行':'切换为步行'):name(stop,line)+open(ic('Navigation'),'查看路线')}</div>`;
    }
    case 'home':{
      const room=preview?.rooms?.[n]||roomPreset(n),level=room.power?room.level:0;
      const rotary=['german','industrial','skeuo-dark','retro-digital'].includes(id);
      const dial=rotary?`<span class="lamp-dimmer" aria-hidden="true" style="--turn:${level*2.8}deg"><i></i><b></b></span>`:'';
      return top('栖居','House',change(roomNames[n]+ic('ChevronDown'),'切换房间',roomNames[n]))+
        `<div class="mc-house"><div ${lampStage(room,'mc-lamp')}><div class="lamp-model"><i></i><span></span></div>
          ${preview?btn('','preview','灯光开关','mc-hit mc-go',room.power):''}</div>
          <div>${preview?`<div class="mc-bright" style="--lamp:${lighting[room.hue]};--lit:${level}%">${btn('<i></i>','hue','切换灯色，当前'+lampNames[room.hue],'mc-lamp-color')}${btn(name(level+'%'),'brightness','切换亮度档位')}</div>
            ${rotary?dial+coverRange('light',roomNames[n]+'灯光亮度',100,level):''}`:
            ic(room.power?'Sun':'Power')+name(room.power?room.level+'%':'已关闭')+open(ic('SlidersHorizontal')+' 调整')}</div></div>`;
    }
    case 'quiz':{
      const [question,options,answer,why]=rounds[n],done=s.answer!=null,correct=s.answer===answer;
      const head=top('设计小课','GraduationCap',change(folio+ic('ArrowRight'),'下一题'));
      if(active&&!done)return head+`<div class="mc-question">${toggle('<b>'+question+'</b>','返回课程')}${options.map((choice,i)=>
        btn('<b>'+'ABC'[i]+'</b>'+choice,'answer-'+i)).join('')}</div>`;
      const theme=['认识风格','巧用布局','文字与背景','撤销与反馈'][n];
      const type=done?`<b>${correct?'答对了':'答案是'+options[answer]}</b>${excerpt(why)}`:name(theme);
      const art=quizArt(id,n,done?correct?'win':'think':'');
      return head+(preview?btn(`<span>${type}</span>${art}`,'preview',done?correct?'返回课程':'再试一次':'试一题，'+theme,'mc-learn mc-go mc-inline'):
        `<div class="mc-learn"><div>${type}${open('去答题 '+ic('ArrowRight'))}</div>${art}</div>`);
    }
    case 'tasks':{
      const board=id==='atlassian';
      const shown=Array.from({length:3},(_,i)=>{
        const tasks=board?initialTasks.filter(t=>t.status===i):initialTasks;
        return tasks[(board?Number(n===i+1):i+n)%tasks.length];
      });
      const phase=task=>preview?.phases?.[task.id]??task.status;
      const done=shown.filter(t=>phase(t)===2).length;
      return top('产品设计计划','ListChecks',change(ic('RefreshCw'),'切换任务',folio))+`<div class="mc-tasks">${shown.map(task=>{
        const status=phase(task);
        return `<button type="button" data-act="${preview?'phase-'+task.id:'visit'}" data-preview-task="${task.id}" data-phase="${status}" aria-label="${preview?'切换任务状态':'打开任务'}，${task.title}，${statusNames[status]}">
          ${ic(['Circle','CircleDot','CircleCheck'][status])}<b>${task.title}</b><span>${statusNames[status]}</span></button>`;
      }).join('')}${preview?`<div class="mc-task-foot">${coverEdition(`<progress value="${done}" max="3" aria-label="本组进度"></progress><output>${done}/3 完成</output>`,'prev','上一组任务','mc-go')}</div>`:open(ic('Plus')+' 新建任务')}</div>`;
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
function showWave(api,at,duration){
  const range=api.find('[data-adjust-cover=seek]');
  range.value=Math.floor(at);
  api.find('.mc-wave').style.setProperty('--at',at/duration*100+'%');
  api.find('time').textContent=mmss(at);
}
function playCoverWave(api,n){
  const s=api.s.local,duration=soundLen(n);
  let last=performance.now();
  function tick(){
    const now=performance.now();
    s.at=((s.at||0)+(now-last)/1000)%duration;
    last=now;
    showWave(api,s.at,duration);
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
      const room=coverRoom(api.s,n),lamp=api.find('.mc-lamp'),power=api.find('.mc-go');
      room.power=!!value;
      if(value)room.level=value;
      lamp.dataset.lit=String(room.power);
      lamp.style.setProperty('--power',value/100);
      api.find('.mc-bright strong').textContent=value+'%';
      power.setAttribute('aria-pressed',room.power);
      range.setAttribute('aria-valuetext',value+'%');
      break;
    }
    case 'day':{
      const vals=series(api.s.active?1:0,n);
      s.day=value;
      api.find('.pd-graph').outerHTML=plotLine(vals,value,barPreview(item,n));
      api.find('.mc-data strong').textContent=toMetric(n,vals[value]);
      api.find('.mc-data span').textContent=reportDate(vals.length,value)+' · '+dayChange(value,vals);
      api.find('.mc-go').setAttribute('aria-label','回到区间汇总');
      range.setAttribute('aria-valuetext',chartCaption(value,n,vals));
      break;
    }
    case 'seek':
      s.at=value;
      showWave(api,value,soundLen(n));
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
// Only the design editor's corner handles capture a drag. The poster, photos
// and album sleeves remain ordinary tap targets, including during page scroll.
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
    api.cancel();state.local={};state.active=false;
    return false;
  }
  if(act==='preview'&&e?.target.closest('[data-transform=scale]'))act='size';
  if(act==='read-book'){act='preview';focus='preview'}
  if(act==='preview'){
    if(scene==='home'){
      const room=coverRoom(state,n);
      room.power=!room.power;
    }else if(scene==='canvas')s.turn=((s.turn??n*12)+45)%360;
    else if(scene==='report'&&s.day!=null)delete s.day;
    else if(scene==='quiz'){
      state.active=s.answer!=null?s.answer!==rounds[n][2]:!state.active;
      delete s.answer;
      if(state.active)focus='answer-0';
    }else state.active=!state.active;
  }
  else if(act==='ink')s.palette=((s.palette??n)+1)%posterPalette(item).length;
  else if(act==='origin'){s.turn=n*12;s.scale=95}
  else if(act==='size')s.scale=[95,75,55].find(v=>v<(s.scale??95))??100;
  else if(act==='brightness'){
    const room=coverRoom(state,n);
    room.level=nextLevel(room.power?room.level:0,[25,50,75,100]);
    room.power=true;
  }
  else if(act==='zoom')s.zoom=!s.zoom;
  else if(act==='chapter')s.chapter=((s.chapter||0)+1)%bookChapters[n].length;
  else if(act==='time')s.time=((s.time??1)+1)%ticketTimes.length;
  else if(act==='more'||act==='less'){
    s.qty=(s.qty||1)+(act==='more'?1:-1);
    if(s.qty===1)focus='more';
    if(s.qty===(scene==='tickets'?6:9))focus='less';
  }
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
  else if(act==='layout')s.wide=!s.wide;
  else if(act==='variant')s.alt=!s.alt;
  else if(act.startsWith('day-'))s.day=s.day===+act.slice(4)?null:+act.slice(4);
  else if(act==='hide')state.hidden=!state.hidden;
  else if(act==='entry')s.entry=((s.entry||0)+1)%moneyRows[n].length;
  else if(act==='leg')s.leg=s.leg===2?-1:(s.leg??-1)+1;
  else if(act==='hue'){
    const room=coverRoom(state,n);
    room.hue=(room.hue+1)%lighting.length;room.power=true;
  }
  else if(act.startsWith('answer-')){s.answer=+act.slice(7);focus='preview'}
  else if(act.startsWith('phase-'))(state.phases??={})[el.dataset.previewTask]=(+el.dataset.phase+1)%statusNames.length;
  else return false;
  api.redraw(focus);
  if(scene==='sound'){
    api.cancel();
    if(state.active)playCoverWave(api,n);
  }
  if(scene==='wallet'&&act==='preview')move(api,'.mc-wallet,.mc-ledger',{transform:['perspective(600px) rotateY(-78deg)','none']},330);
  if(scene==='books')move(api,'.mc-chapter>div:last-child,.mc-book>div:first-child',{transform:['perspective(540px) rotateY(65deg)','none']},310);
  if(act==='zoom'||act==='palette'||act.startsWith('tile-'))move(api,'.mc-full-photo,.mc-palette,.mc-tile[aria-expanded=true]',{scale:[.85,1],opacity:[.5,1]},250);
  if(act==='variant')move(api,'.mc-reply-sample',{scale:[.94,1]},220);
  if(act==='layout')move(api,'.mc-document .lab-art',{clipPath:['inset(0 12%)','inset(0)']},240);
  if(act==='frame'||act==='rewind')move(api,'.mc-wide',{translate:[act==='frame'?'8% 0':'-8% 0','0 0'],opacity:[.4,1]},260);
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
    on:{...cornerResize,pointerdown:startCornerResize,keydown:coverKeys,input:adjustCover,click(api,e){
      // A tap on the final point doesn't change the range's initial value.
      if(e.target.dataset.adjustCover==='day'&&api.s.local?.day==null)adjustCover(api,e);
    }}
  });
}
