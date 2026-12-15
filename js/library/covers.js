// Small previews use the same models, imagery and materials as the product views.
// The large action opens the real product, the second control changes the specimen in place.
function miniProduct(item,offset){
  const {scene}=item.design,id=item.id,n=previewIndex(item,offset);
  const rank=n;
  const open=(text,label='体验'+item.zh+'整页演示')=>btn(text,'visit',label,'mc-go');
  const change=(text,label='切换预览内容')=>btn(text,'next',label,'mc-change');
  const top=(name,icon,right='')=>`<div class="mc-top"><b>${ic(icon)}${name}</b>${right||change(ic('ArrowRight'))}</div>`;
  const name=(text,fine='')=>'<strong>'+text+'</strong>'+(fine?'<small>'+fine+'</small>':'');
  switch(scene){
    case 'journal':{
      const v=fieldNotes[n];
      return top('Fieldnotes','Compass',change('Nº 0'+(n+1)+' '+ic('ArrowRight')))+
      `<div class="mc-spread"><div>${name(v[0],v[1])}${open('阅读 '+ic('ArrowUpRight'))}</div>${artwork(v[4])}</div>`;
    }
    case 'books':{
      const book=readerBooks[rank];
      return top('拾页','BookOpen')+`<div class="mc-book"><div>${artwork(book[3])}<b>${book[0]}</b></div><div><small>${book[2]}　/　${book[1]}</small>${name(book[0])}${open('开始阅读 '+ic('ArrowRight'))}</div></div>`;
    }
    case 'tickets':
      return `<div class="mc-exhibit">${showPoster(n)}<div>${change('0'+(n+1)+' / 03 '+ic('ArrowRight'))}${name(exhibitions[n][3],exhibitions[n][0]+'　'+exhibitions[n][4])}${open('预约 '+ic('Ticket'))}</div></div>`;
    case 'shop':{
      const g=shopGoods[rank];
      return top('Forme','ShoppingBag',change(ic('ArrowRight'),'切换商品'))+
        `<div class="mc-goods">${artwork(g[4])}<div>${name(g[0],g[1]+'　¥'+g[3])}${open('选购 '+ic('Plus'))}</div></div>`;
    }
    case 'sound':{
      const song=songs[rank];
      return top('Side B','AudioLines',change(ic('SkipForward'),'下一首封面'))+
      `<div class="mc-music"><div>${artwork(song[3])}<i></i></div><div>${name(song[0],song[1])}<div class="mc-wave">${miniWave(29,n)}</div>${open(ic('Play','filled'),'打开音乐播放器')}</div></div>`;
    }
    case 'cinema':{
      const short=shorts[rank];
      return artwork(short[2][0],'mc-wide')+top('浮光','Film',change(ic('SkipForward'),'切换短片'))+
        `<div class="mc-movie"><small>0${rank+1}　/　${short[1]}</small>${name(short[0])}${open(ic('Play','filled')+' 放映')}</div><div class="mc-line"></div>`;
    }
    case 'feed':{
      const post=postFeed[rank],tiles=item.design.treatment==='tiles';
      return top(tiles?'拾图':'邻里','MessagesSquare',change(ic('RefreshCw'),'下一条动态'))+(tiles?
        `<div class="mc-wall">${fills(3,i=>artwork(postFeed[(rank+i)%6][5]))}${open(ic('Bookmark'),'打开灵感板')}</div>`:
        `<div class="mc-post">${artwork(post[5])}<div><span>${authorBadge(rank)}${post[0]}</span>${name(id==='zhihu'?discussionTitles[rank]:post[3])}${open(ic('MessageCircle')+' 看讨论')}</div></div>`);
    }
    case 'notes':{
      const [topic,title]=noteSeeds[n];
      return top(id==='vscode'?'Editor':'手记',id==='vscode'?'SquareTerminal':'FileText',change(ic('FolderOpen'),'切换文档'))+
      `<div class="mc-doc"><div>${fills(3,j=>'<span class="'+(n===j?'active':'')+'">'+ic('FileText')+noteSeeds[j][0]+'</span>')}</div><div><small>${topic}</small>${name(title)}<i></i><i></i>${open(ic('Pencil')+' 编辑')}</div></div>`;
    }
    case 'chat':{
      const ai=item.design.treatment==='assistant'||id==='raycast';
      return top(ai?'设计助手':'工作消息',ai?'Sparkles':'MessageCircle',change(ic('RefreshCcw'),'换一个话题'))+
       (ai?`<div class="mc-bot">${ic('Sparkles')}${name(['配色从哪里开始？','如何安排版式？','换一种风格试试？'][n])}${open(chatSeeds[n]+ic('ArrowUp'))}</div>`:
       `<div class="mc-threads"><div>${authorBadge(n)}<span>${chatRooms[n][2]}</span></div><div>${open(chatRooms[n][3]+ic('ArrowUp'))}</div></div>`);
    }
    case 'report':{
      const vals=series(0,n);
      return top('Overview','ChartSpline',change(measures[n]+ic('ChevronsUpDown'),'切换指标'))+
        `<div class="mc-data">${name(toMetric(n,vals.reduce((a,b)=>a+b)/(n===2?vals.length:1)))}${open(ic('ArrowUpRight'),'查看数据看板')}</div>${metricMini(item,vals,n)}`;
    }
    case 'wallet':
      return top('Pocket','Wallet',change(['日常','旅行','储蓄'][n]+ic('ChevronDown'),'切换账户'))+`<div class="mc-wallet">${name(['¥5,608','¥5,923','¥14,350'][n],'••••　••••　'+['4829','7306','1022'][n])}${open(ic('ArrowUpRight'),'查看账本')}</div>`;
    case 'guide':
      return routeMap(n,1)+top('附近','MapPin',change(ic('Shuffle'),'更换路线'))+`<div class="mc-travel">${name(guides[n][0],guides[n][2]+' · 骑行 '+guides[n][3][1]+' 分钟')}${open(ic('Navigation'),'查看路线')}</div>`;
    case 'home':
      return top('栖居','House',change(roomNames[n]+ic('ChevronDown'),'切换房间'))+`<div class="mc-house"><div style="--lamp:${lighting[n]};--power:${n===2?0:1}"><div class="lamp-model"><i></i><span></span></div></div><div>${ic('Sun')}${name(n===2?'已关闭':68-n*8+'%')}${open(ic('SlidersHorizontal')+' 调整')}</div></div>`;
    case 'quiz':
      return top('设计小课','GraduationCap',change('0'+(n+1)+' / 04 '+ic('ArrowRight')))+`<div class="mc-learn"><div>${name(['认识风格','巧用布局','文字与背景','撤销与反馈'][n])}${open('去答题 '+ic('ArrowRight'))}</div>${smile()}</div>`;
    case 'tasks':
      return top('项目进度','ListChecks',change(ic('RefreshCw'),'切换任务阶段'))+`<div class="mc-tasks">${fills(3,i=>'<div>'+ic(i===n?'CircleCheck':'Circle')+['制定项目计划','设计移动端首页','收集评审意见'][i]+'<span>'+statusNames[(i+n)%3]+'</span></div>')}${open(ic('Plus')+' 新建任务')}</div>`;
    case 'canvas':
      return top('Forma','PenTool',change(ic('Shuffle'),'切换海报'))+`<div class="mc-canvas">${posterSVG({title:'FORMA',shape:n,turn:n*12,scale:95,visible:true,palette:n},item)}<div>${name(posterChoices[n])}${colorStrip(item)}${open(ic('SlidersHorizontal')+' 调整')}</div></div>`;
  }
  throw Error('Missing miniature for '+scene);
}
function miniWave(size,n){
  return fills(size,i=>'<i style="height:'+(14+Math.abs(Math.sin(i*5+n)*Math.cos(i*.32))*84)+'%"></i>');
}
for(const item of samples.filter(x=>x.design&&!x.design.original)){
  demo(item.id,s=>`<div class="skin mc" ${paintStyle(item)} data-mini="${item.design.scene}"><div class="mc-window">${miniProduct(item,s.n)}</div></div>`,{
    count:sceneSamples[item.design.scene].count,
    action(api,act,el){
      if(act!=='visit')return false;
      openExperience(item.id,el);
    }
  });
}
