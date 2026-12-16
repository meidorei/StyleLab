// Small previews use the same models, imagery and materials as the product views.
// The large action opens the real product, the second control changes the specimen in place.
function miniProduct(item,offset){
  const {scene}=item.design,id=item.id,n=previewIndex(item,offset);
  const rank=n;
  const open=(text,label='打开'+item.zh+'的'+scenes[scene][0])=>btn(text,'visit',label,'mc-go');
  const change=(text,label='切换预览内容')=>btn(text,'next',label,'mc-change');
  const top=(name,icon,right='')=>`<div class="mc-top"><b>${ic(icon)}${name}</b>${right||change(ic('ArrowRight'))}</div>`;
  const name=(text,fine='')=>'<strong>'+text+'</strong>'+(fine?'<small>'+fine+'</small>':'');
  switch(scene){
    case 'journal':{
      const v=fieldNotes[n];
      return top('Fieldnotes','Compass',change('Nº 0'+(n+1)+' '+ic('ArrowRight')))+
      `<div class="mc-spread"><div>${name(v[0],v[1])}${open('阅读 '+ic('ArrowUpRight'))}</div>${scenePhoto(v[4])}</div>`;
    }
    case 'books':{
      const book=readerBooks[rank];
      return top('拾页','BookOpen')+`<div class="mc-book"><div>${scenePhoto(book[3])}<b>${book[0]}</b></div><div><small>${book[2]}　/　${book[1]}</small>${name(book[0])}${open('开始阅读 '+ic('ArrowRight'))}</div></div>`;
    }
    case 'tickets':
      return `<div class="mc-exhibit">${showPoster(n,id)}<div>${change('0'+(n+1)+' / 03 '+ic('ArrowRight'))}${name(exhibitions[n][3],exhibitions[n][0]+'　'+exhibitions[n][4])}${open('预约 '+ic('Ticket'))}</div></div>`;
    case 'shop':{
      const g=shopGoods[rank];
      return top('Forme','ShoppingBag',change(ic('ArrowRight'),'切换商品'))+
        `<div class="mc-goods">${artwork(g[4])}<div>${name(g[0],g[1]+'<b>¥'+g[3]+'</b>')}${open('选购 '+ic('Plus'))}</div></div>`;
    }
    case 'sound':{
      const song=songs[rank];
      return top('Side B','AudioLines',change(ic('SkipForward'),'下一首封面'))+
      `<div class="mc-music" data-track="${n}"><div>${artwork(song[3])}<i></i></div><div>${name(song[0],song[1]+'　'+mmss(soundLen(n)))}<div class="mc-wave">${miniWave(32,n)}</div>${open(ic('Play','filled'),'打开音乐播放器')}</div></div>`;
    }
    case 'cinema':{
      const short=shorts[rank];
      return artwork(short[2][0],'mc-wide')+top('浮光','Film',change(ic('SkipForward'),'切换短片'))+
        `<div class="mc-movie"><small>0${rank+1}　/　${short[1]}</small>${name(short[0])}${open(ic('Play','filled')+' 放映')}</div><div class="mc-line"></div>`;
    }
    case 'feed':{
      const post=postFeed[rank],tiles=item.design.treatment==='tiles';
      return top(feedNames[id]||'邻里','MessagesSquare',change(ic('RefreshCw'),'下一条动态'))+(tiles?
        `<div class="mc-wall">${fills(3,i=>{
          const at=(rank+i)%postFeed.length;
          return `<button type="button" class="mc-tile${i?'':' mc-go'}" data-act="visit" data-tile="${at}" aria-label="打开${postFeed[at][3]}">
            ${artwork(postFeed[at][5])}<b>${postTopics[at]}${ic('ArrowUpRight')}</b></button>`;
        })}</div>`:
        `<div class="mc-post">${artwork(post[5])}<div><span>${authorBadge(rank)}${post[0]}<em>${postTopics[rank]}</em></span>${name(id==='zhihu'?discussionTitles[rank]:post[3])}${open(ic('MessageCircle')+' 看讨论')}</div></div>`);
    }
    case 'notes':{
      const [topic,title,body]=noteSeeds[n],code=['vscode','terminal','webcore','minimal-mono'].includes(id),browser=['arc','safari'].includes(id);
      return top(code?'Workspace':browser?'阅读空间':'手记',code?'SquareTerminal':browser?'Globe':'BookOpen',change(ic('FolderOpen'),'切换文档'))+
      `<div class="mc-doc"><div>${noteSeeds.map(([label],j)=>{
        const step=(j-previewIndex(item)+noteSeeds.length)%noteSeeds.length;
        return btn(ic(code?'FileCode':'FileText')+label,'pick-'+step,'预览'+label,'',n===j);
      }).join('')}</div><div><small>${topic}${code?'.md':''}</small>${name(title)}<span class="mc-excerpt">${body.split(/[，。、]/)[0]}…</span>${open(ic('Pencil')+' 编辑')}</div></div>`;
    }
    case 'chat':{
      const ai=isAssistant(item),channel=['slack','discord'].includes(id),[user,team,question,answer]=chatRooms[n];
      return top(ai?'设计助手':channel?'# '+team:user,ai?'Sparkles':'MessageCircle',change(ic('RefreshCcw'),ai?'换一个话题':'切换会话'))+
       (ai?`<div class="mc-bot">${ic('Sparkles')}${name(assistantHeadlines[id])}${open(chatSeeds[n]+ic('ArrowUp'),'向设计助手提问，'+chatSeeds[n])}</div>`:
       `<div class="mc-threads"><div>${authorBadge(n)}<span>${channel?'<b>'+user+'</b>':''}${question}</span></div><div>${open(answer+ic('ArrowUpRight'),'打开与'+user+'的会话')}</div></div>`);
    }
    case 'report':{
      const vals=series(0,n);
      return top('经营概览','ChartSpline',change(measures[n]+ic('ChevronsUpDown'),'切换指标'))+
        `<div class="mc-data">${name(toMetric(n,vals.reduce((a,b)=>a+b)/(n===2?vals.length:1)))}<span>${n===2?'近 7 天均值':'近 7 天合计'}</span>${open(ic('ArrowUpRight'),'查看数据看板')}</div>${metricMini(item,vals,n)}`;
    }
    case 'wallet':{
      const account=readAccount(n);
      return top('Pocket','Wallet',change(account.name+ic('ChevronDown'),'切换账户'))+`<div class="mc-wallet"><span class="pd-card-chip" aria-hidden="true"></span>${name('¥'+numeric(account.total),'••••　••••　'+account.suffix)}${open(ic('ArrowUpRight'),'查看账本')}</div>`;
    }
    case 'guide':
      return routeMap(n,1)+top('附近','MapPin',change(ic('Shuffle'),'更换路线'))+`<div class="mc-travel">${name(guides[n][0],guides[n][2]+' · 骑行 '+guides[n][3][1]+' 分钟')}${open(ic('Navigation'),'查看路线')}</div>`;
    case 'home':{
      const room=roomPreset(n);
      return top('栖居','House',change(roomNames[n]+ic('ChevronDown'),'切换房间'))+
        `<div class="mc-house"><div ${lampStage(room,'mc-lamp')}><div class="lamp-model"><i></i><span></span></div></div>
          <div>${ic(room.power?'Sun':'Power')}${name(room.power?room.level+'%':'已关闭')}${open(ic('SlidersHorizontal')+' 调整')}</div></div>`;
    }
    case 'quiz':
      return top('设计小课','GraduationCap',change('0'+(n+1)+' / 04 '+ic('ArrowRight')))+`<div class="mc-learn"><div>${name(['认识风格','巧用布局','文字与背景','撤销与反馈'][n])}${open('去答题 '+ic('ArrowRight'))}</div>${quizArt(id,n)}</div>`;
    case 'tasks':{
      const board=id==='atlassian';
      return top('产品设计计划','ListChecks',change(ic('RefreshCw'),'切换任务'))+`<div class="mc-tasks">${fills(3,i=>{
        const tasks=board?initialTasks.filter(t=>t.status===i):initialTasks;
        const index=board?Number(n===i+1):i+n;
        const task=tasks[index%tasks.length],status=task.status;
        return `<button type="button" data-act="visit" data-preview-task="${task.id}" data-phase="${status}" aria-label="打开任务，${task.title}，${statusNames[status]}">
          ${ic(['Circle','CircleDot','CircleCheck'][status])}<b>${task.title}</b><span>${statusNames[status]}</span></button>`;
      })}${open(ic('Plus')+' 新建任务')}</div>`;
    }
    case 'canvas':
      return top('Forma','PenTool',change(ic('Shuffle'),'切换海报'))+`<div class="mc-canvas">${posterSVG({title:'FORMA',shape:n,turn:n*12,scale:95,visible:true,palette:n},item)}<div>${name(posterChoices[n])}${colorStrip(item)}${open(ic('SlidersHorizontal')+' 调整')}</div></div>`;
  }
  throw Error('Missing miniature for '+scene);
}
function miniWave(size,n){
  return fills(size,i=>'<i style="height:'+(16+noteAt(songs[n][4],i*2)*3.7)+'%"></i>');
}
for(const item of samples){
  if(item.category!=='visual')continue;
  if(!item.design)throw Error('No full preview for '+item.id);
  if(item.design.original)continue;
  demo(item.id,s=>`<div class="skin mc" ${paintStyle(item)} data-mini="${item.design.scene}"><div class="mc-window">${miniProduct(item,s.n)}</div></div>`,{
    count:sceneSamples[item.design.scene].count,
    action(api,act,el){
      if(act!=='visit')return false;
      const task=Number(el.dataset.previewTask);
      if(task&&!labState.tasks.some(t=>t.id===task)){notify('这条任务已移除，可在工作台查看现有任务');return}
      openExperience(item.id,el);
    }
  });
}
