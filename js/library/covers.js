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
function coverVector(n){
  const design=instances.get('figma').vector(n);
  const corners=fills(4,()=>'<i data-transform="scale"></i>');
  return btn(sv('100 100',design)+corners,'next','点按换图形，拖动或方向键移动，拖角点或按加减键缩放，Home 复位','mc-inline mc-vector mc-go mc-change');
}
function positionVector(api,x,y,size){
  const clamp=(v,max)=>Math.min(max,Math.max(-max,v));
  const s=api.s.local??={};
  s.size=Math.max(20,Math.min(size,49));
  s.x=clamp(x,44-s.size/2);
  s.y=clamp(y,26-s.size/2);
  const el=api.find('.mc-vector');
  const edge=Math.round(s.size*4);
  el.dataset.bounds=edge+' × '+edge;
  el.classList.toggle('top-label',s.y+s.size/2>22);
  el.classList.toggle('inner-label',s.y+s.size/2>22&&s.y-s.size/2<-22);
  el.style.width=s.size+'cqw';
  el.style.left=50+s.x+'%';
  el.style.top='calc(50% + '+s.y+'cqw)';
}
const vectorDrag=dragStudy({
  target:'#gallery .mc-vector',
  move(api,d){
    if(d.resize){
      const factor=Math.hypot(d.left+d.px-d.cx,d.top+d.py-d.cy)/d.radius;
      positionVector(api,d.originX,d.originY,d.size*factor);
    }else positionVector(api,d.originX+d.dx,d.originY+d.dy,d.size);
  },
  finish(api,d,cancel){if(cancel)positionVector(api,d.originX,d.originY,d.size)}
}).on;
function startVectorDrag(api,e){
  vectorDrag.pointerdown(api,e);
  const d=api.s.drag,s=api.s.local;
  if(!d||d.id!==e.pointerId)return;
  const cx=d.rect.left+d.rect.width/2,cy=d.rect.top+d.rect.height/2;
  Object.assign(d,{originX:s.x,originY:s.y,size:s.size,cx,cy,radius:Math.max(1,Math.hypot(d.left-cx,d.top-cy)),resize:!!e.target.closest('[data-transform]')});
}
function moveVectorKey(api,e){
  const {x,y,size}=api.s.local;
  const offset={ArrowUp:[0,-2,0],ArrowDown:[0,2,0],ArrowLeft:[-2,0,0],ArrowRight:[2,0,0],
    '+':[0,0,2],'=':[0,0,2],'-':[0,0,-2],Home:[-x,-y,40-size]}[e.key];
  if(!offset)return;
  e.preventDefault();
  positionVector(api,x+offset[0],y+offset[1],size+offset[2]);
}
function coverBrandColors(item,n){
  const app=instances.get('spectrum'),colors=app.palettes[n];
  const art=btn(app.art(0,colors)+app.art(2,colors),'next','下一组颜色，当前为'+app.themes[n],'mc-inline mc-go mc-change mc-ai-art');
  const groups=app.palettes.map((p,i)=>btn(app.strip(p),coverPick(item,i),'切换到'+app.themes[i]+'色组','',n===i)).join('');
  return `<div class="mc-ai" data-theme="${n}">${art}<div><b>色组</b>${groups}</div></div>`;
}
function coverCanvas(item,n,s){
  if(item.id==='figma')return coverVector(n);
  const [paper,ink,figure,detail]=posterPalette(item)[s.palette??n];
  const title=posterChoices[n],names=['ECLIPSE','STAIRS','ORBIT','BLOOM'];
  const heading=`<small>FORMA　/　0${n+1}</small><strong>${title}</strong><span>${names[n]}</span>`;
  const next=coverEdition(heading,'next','下一幅海报，当前为'+title,'mc-change');
  const frame=btn(coverPoster(item,n,s),'preview','轻点旋转，方向键调整角度和大小','mc-print mc-go');
  const effect=btn(s.effect?'填色':'线稿','effect','','mc-effect',!!s.effect);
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
  if(preview&&['webcore','brutal-mono','safari'].includes(id))return readingCover(id,preview);
  if(preview&&id==='contrast'){
    const title=readerBooks[n][0],copy=bookChapters[n][0].slice(1),at=(s.focus||0)%copy.length;
    return '<div class="focus-cover">'+change('','切换书籍',title+' ↓')+
     btn(copy.map((p,i)=>'<span'+(i===at?' class="line-on"':'')+'>'+p.slice(0,13)+'…</span>').join(''),'preview','移动段落焦点','mc-go')+
     btn('第 '+(at+1)+' 段　↓','chapter','下一段')+'</div>';
  }
  switch(scene){
    case 'journal':{
      if(id==='risograph')return coverHills(offset,preview);
      const v=journalIssue(item.id==='japan-edit').fieldNotes[n],photo=scenePhoto(v[4]),issue='Nº 0'+(n+1);
      const head=top('Fieldnotes','Compass',change(issue+' '+ic('ArrowRight'),'下一篇手记',issue+'　/　'+v[3]));
      if(preview)return (id==='swiss-edit'?head:'')+coverJournal(item,n,preview);
      return head+`<div class="mc-spread"><div>${name(v[0],v[1])}${open('阅读 '+ic('ArrowUpRight'))}</div>${photo}</div>`;
    }
    case 'books':{
      if(id==='academic')return top('自然史图谱','BookOpen',change(folio,'下一卷'))+coverAtlas(item,n,preview);
      const book=readerBooks[n],head=top('拾页','BookOpen',change(ic('ArrowRight'),'换一本书'));
      if(preview){
        const single=['china','douban'].includes(id);
        const mast=active?'<div class="mc-top">'+change('','换一本书',book[2])+'</div>':'';
        return (single?mast:head)+coverBooks(item,n,preview);
      }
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
      if(preview)return head+coverMerch(n,preview);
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
      if(id==='twitch'){
        const tv=instances.get(id),[,title,kind,img]=tv.parts[n];
        return tv.still(img,'mc-wide')+top('浮光摄影','Radio',change(ic('SkipForward'),'切换节目'))+
          `<div class="mc-movie"><small>${kind} · 模拟放映</small>${name(title)}${open(ic('Play','filled')+' 放映')}</div>`;
      }
      const short=filmLibrary(id)[n];
      return artwork(short[2][0],'mc-wide')+top('浮光','Film',change(ic('SkipForward'),'切换短片'))+
        `<div class="mc-movie"><small>0${n+1}　/　${short[1]}</small>${name(short[0])}${open(ic('Play','filled')+' 放映')}</div>
        <div class="mc-line"></div>`;
    }
    case 'feed':{
      const post=postFeed[n],tiles=item.design.treatment==='tiles';
      if(preview&&['twitter','weibo','insta'].includes(id))return coverSocial(id,n,preview);
      const next=change(ic('RefreshCw'),'下一条动态',tiles?folio:post[2]);
      const head=top(feedNames[id]||'邻里','MessagesSquare',next);
      if(s.palette)return head+coverPalette(s.tile??n,s.tone||0);
      if(preview&&(id==='zhihu'||id==='reddit'))return coverDiscussion(item,n,preview);
      const notes=preview&&id==='red',pins=preview&&id==='pinterest';
      const following=postFeed[(n+2)%postFeed.length];
      const edge=notes?btn(artwork(following[5]),'more-notes','继续浏览，显示'+following[3],'mc-note-edge'):'';
      const savePin=pins&&s.tile==null?btn(preview.saved?.[n]?'已保存':'保存','save','保存'+post[3],'mc-pin',!!preview.saved?.[n]):'';
      const wallHead=preview&&tiles?coverEdition(notes?'发现':postTopics[n]+' ﹀','next','下一组照片','mc-change mc-collection'):head;
      if(tiles)return wallHead+`<div class="mc-wall">${fills(notes?2:pins?postFeed.length:3,i=>{
        const at=(n+i)%postFeed.length,zoom=s.tile===at;
        const [author,,,title,,photo,likes]=postFeed[at];
        const caption=notes?`<b>${title}</b><span>${authorBadge(at)}${author}<em>♡ ${likes}</em></span>`:
          zoom||!preview?`<b>${zoom?title:postTopics[at]}${preview?'':ic('ArrowUpRight')}</b>`:'';
        return `<button type="button" class="mc-tile${i?'':' mc-go'}" data-act="${preview?'tile-'+at:'visit'}" data-tile="${at}"
          aria-label="${preview?zoom?'收起':'放大':'打开'}${postFeed[at][3]}"${preview?' aria-expanded="'+zoom+'"':''}>
          ${artwork(photo,``,false,notes&&zoom?`<span class="mc-photo-dots">${postColors[at].map(([,,,hex])=>`<i style="background:${hex}"></i>`).join("")}</span>`:"")}${caption}</button>`;
      })}${edge}${savePin}${!notes&&s.tile!=null?btn(postColors[s.tile].map(([,,,hex])=>`<i style="background:${hex}"></i>`).join(''),'palette','查看照片配色','mc-extract'):''}</div>`;
      const photo=artwork(post[5]),subject=id==='zhihu'?discussionTitles[n]:post[3];
      const type=active?excerpt(postReplies[n]):name(subject);
      return head+`<div class="mc-post">${preview?btn(photo,'palette','从照片取色','mc-expand'):photo}<div>
        <span>${authorBadge(n)}${post[0]}<em>${postTopics[n]}</em></span>
        ${preview?toggle(type,active?'返回动态':'读评论，'+subject)+coverReactions(item,n,preview):type+open(ic('MessageCircle')+' 看讨论')}</div></div>`;
    }
    case 'notes':{
      if(id==='notepaper')return coverBaking(item,n,preview?.tins||1);
      const [topic,title,body]=noteSeeds[n],code=['vscode','terminal','webcore'].includes(id),browser=['arc','safari'].includes(id);
      const head=top(code?'Workspace':browser?'阅读空间':'手记',code?'SquareTerminal':browser?'Globe':'BookOpen',change(ic('FolderOpen'),'切换文档'));
      if(active)return head+`<div class="mc-document" data-wide="${!!s.wide}">
        ${btn(scenePhoto([0,3,1][n]),'layout','切换图片跨栏','mc-expand',!!s.wide)}
        ${toggle(name(title)+excerpt(body.split('。')[0]+'。'),'返回文档目录')}</div>`;
      if(preview)return (['vscode','safari','arc','notion'].includes(id)?'':head)+coverNotebook(item,n,preview);
      const type=`<small>${topic}${code?'.md':''}</small>${name(title)}<span class="mc-excerpt">${body.split(/[，。、]/)[0]}…</span>`;
      return head+`<div class="mc-doc"><div>${noteSeeds.map(([label],j)=>
        btn(ic(code?'FileCode':'FileText')+label,coverPick(item,j),'预览'+label,'',n===j)
      ).join('')}</div><div>${type}${open(ic('Pencil')+' 编辑')}</div></div>`;
    }
    case 'chat':{
      const ai=isAssistant(item),channel=isChannel(id),[user,team,question,answer]=chatRooms[n];
      const head=top(ai?'设计助手':channel?'# '+team:user,ai?'Sparkles':'MessageCircle',change(ic('RefreshCcw'),ai?'换一个话题':'切换会话'));
      if(preview){
        const ownHeader=ai||!active&&['slack','discord','weui','telegram'].includes(id);
        return (ownHeader?'':head)+coverChat(item,n,preview);
      }
      if(id==='claude')return top('放映会邀请函','FileText',change(ic('RefreshCcw'),'切换写法'))+
        `<div class="mc-bot">${inviteMark()}${name(inviteOpenings[n])}${open('会话实验室'+ic('ArrowUpRight'))}</div>`;
      return head+(ai?`<div class="mc-bot">${ic('Sparkles')}${name(assistantHeadlines[id])}
         ${open(chatSeeds[n]+ic('ArrowUp'),'向设计助手提问，'+chatSeeds[n])}</div>`:
       `<div class="mc-threads"><div>${authorBadge(n)}<span>${channel?'<b>'+user+'</b>':''}${question}</span></div>
         <div>${open(answer+ic('ArrowUpRight'),'打开与'+user+'的会话')}</div></div>`);
    }
    case 'report':{
      if(preview&&id==='midnight')return pulseCover(preview);
      if(preview&&id==='linear-eng')return buildCover(preview);
      const vals=series(active?1:0,n),daily=s.day!=null;
      if(preview&&id==='hud')return coverMeter(n,s);
      const total=toMetric(n,daily?vals[s.day]:vals.reduce((a,b)=>a+b)/(n===2?vals.length:1));
      const interval=daily?reportDate(vals.length,s.day)+' · '+dayChange(s.day,vals):'近 '+vals.length+' 天'+(n===2?'均值':'合计');
      if(preview&&id==='finance-terminal'){
        const [code,price,,,date]=tradingRows[offset];
        const span=daily?date:'近 '+vals.length+' 天';
        const head=change('','下一条模拟行情','模拟行情　'+(offset+1)+' / 3');
        return '<div class="mc-top">'+coverMetricTitle(id,n,s)+head+'</div>'+
          '<div class="mc-data">'+toggle(name(price.toFixed(2))+'<span>'+span+' · '+code+'</span>',daily?'回到区间走势':'切换最近 7 / 14 天')+'</div>'+coverMetrics(item,offset,s,vals);
      }
      const header=preview&&id==='swiss-grid'?coverMetricTabs(item,n,s):
        preview?`<div class="mc-top">${coverMetricTitle(id,n,s)}${change('','切换指标',measures[n]+' ▾')}</div>`:
        top('经营概览','ChartSpline',change(measures[n]+ic('ChevronsUpDown'),'切换指标'));
      return header+
        `<div class="mc-data">${preview?toggle(name(total)+'<span>'+interval+'</span>',daily?'回到区间汇总':active?'查看近 7 天':'查看近 14 天'):
          name(total)+'<span>'+interval+'</span>'+open(ic('ArrowUpRight'),'查看数据看板')}</div>
        ${preview?coverMetrics(item,n,s,vals):metricMini(item,vals,n)}`;
    }
    case 'wallet':{
      if(id==='bloom-glass'){
        const city=['东京','首尔','新加坡'][offset%3],masked=preview?.hidden;
        const plan=(s.entry??s.metric??1)%3,days=[3,7,15][plan],gb=[1,5,12][plan];
        const head=top('Roam','Globe',change(city,'切换目的地',city+' ▾'));
        const volume=masked?'••••':gb+' GB',duration=masked?'••':days+' 天';
        if(active)return head+`<div class="mc-ledger">
          ${coverEdition('<b>'+ic('Signal')+' '+city+'</b><time>eSIM</time>','preview','返回流量卡','mc-go')}
          ${coverEdition('<strong>'+volume+'</strong><small>落地生效　'+duration+'</small>','entry','换一个套餐')}</div>`;
        const privacy=btn(ic(masked?'EyeOff':'Eye'),'hide',masked?'显示流量':'隐藏流量','mc-privacy');
        const face=coverEdition(name(volume,'eSIM　·　'+city),'preview','翻看套餐','mc-go');
        return head+'<div class="mc-wallet">'+face+privacy+'</div>'+btn('有效期'+(masked?'':'<i style="--share:'+days/15*100+'%"></i>')+'<b>'+duration+'</b>'+ic('ChevronsUpDown'),'breakdown','切换流量包','mc-share');
      }
      const account=readAccount(n);
      const head=top('Pocket','Wallet',change(account.name+ic('ChevronDown'),'切换账户',account.name+'　/　'+account.suffix));
      if(preview&&id==='alipay'&&!active)return coverWallet(item,account,preview);
      if(preview&&(id==='stripe'||id==='alipay')){
        const label=id==='alipay'?'账单':'Payments';
        const heading='<div class="mc-top"><b>'+label+'</b>'+change('','切换账户',account.name+'　•• '+account.suffix+' ▾')+'</div>';
        return heading+coverWallet(item,account,preview);
      }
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
      if(id==='pixel8')return pocketCover(n);
      if(id==='wellness'){
        const ryokan=instances.get(id);
        const picture=btn(ryokan.photo(n),'next',ryokan.next(n),'mc-change mc-ryokan-view'+(preview?' mc-go':''));
        const logo=preview?ryokan.mark:btn(ryokan.mark,'visit','在组合实验室查看有机柔和','mc-go');
        return picture+'<div class="mc-ryokan-hours"><span>'+logo+'</span>'+ryokan.hours.map(([label],i)=>
          btn(label,'pick-'+i,'查看'+label+'的庭院私汤客房','',i===n)).join('')+'</div>';
      }
      const room=preview?.rooms?.[n]||coverRoom({},n,id);
      if(id==='jelly'&&preview)return jellyLamp(n,room);
      if(id==='skeuo-dark'){
        const title='预演　'+cueLabel(n+1);
        const controls=preview?coverLight(id,n,room):
          '<div class="mc-cue-still"><span class="lamp-dimmer" aria-hidden="true" style="--turn:'+cueLevel(room)*2.8+'deg"><i></i><b></b></span>'+
          open(cueLevel(room)+'% '+ic('ArrowUpRight'),'在实验室调节灯光')+'</div>';
        return top('幕间','Lightbulb',change(title+ic('ChevronDown'),'切换预演幕次，当前 '+cueLabel(n+1),title+' ﹀'))+
          `<div class="mc-house"><div ${lampStage(room,'mc-lamp')}>${lightMeter()}
            ${preview?btn('','preview','预演灯光开关','mc-hit mc-go',room.power):''}</div>${controls}</div>`;
      }
      if(preview&&id==='vision')return coverLight(id,n,room);
      const spot=id==='vision'&&instances.get(id).spots[n][0];
      const header=spot?change(spot+ic('ChevronDown'),'切换灯位，当前'+spot,spot+' ﹀'):
        preview&&id==='apple'?change('','切换房间',roomNames[n]+' ﹀'):top('栖居','House',change(roomNames[n]+ic('ChevronDown'),'切换房间',roomNames[n]));
      return header+
        `<div class="mc-house"><div ${lampStage(room,'mc-lamp')}><div class="lamp-model"><i></i><span></span></div>
          ${preview?btn('','preview','灯光开关','mc-hit mc-go',room.power):''}</div>
          ${preview?coverLight(id,n,room):
            '<div>'+ic(room.power?'Sun':'Power')+name(room.power?room.level+'%':'已关闭')+open(ic('SlidersHorizontal')+' 调整')+'</div>'}</div>`;
    }
    case 'quiz':{
      if(preview)return coverLesson(id,n,preview);
      if(id==='duo')return coverLesson(id,n)+open(ic('ArrowUpRight'),'在实验室中打开设计练习');
      const head=top('设计小课','GraduationCap',change(folio+ic('ArrowRight'),'下一题'));
      const theme=['认识风格','巧用布局','文字与背景','撤销与反馈'][n];
      return head+`<div class="mc-learn"><div>${name(theme)}${open('去答题 '+ic('ArrowRight'))}</div>${quizArt(id,n)}</div>`;
    }
    case 'tasks':{
      if(preview)return coverTasks(id,initialTasks.slice(n,n+3),preview);
      const board=id==='atlassian';
      const shown=Array.from({length:3},(_,i)=>{
        const tasks=board?initialTasks.filter(t=>t.status===i):initialTasks;
        return tasks[(board?Number(n===i+1):i+n)%tasks.length];
      });
      const head=top('产品设计计划','ListChecks',change(ic('RefreshCw'),'切换任务',folio));
      return head+`<div class="mc-tasks">${shown.map(task=>
        `<button type="button" data-act="visit" data-preview-task="${task.id}" data-phase="${task.status}" aria-label="打开任务，${task.title}，${statusNames[task.status]}">
          ${ic(['Circle','CircleDot','CircleCheck'][task.status])}<b>${task.title}</b><span>${statusNames[task.status]}</span></button>`
      ).join('')}${open(ic('Plus')+' 新建任务')}</div>`;
    }
    case 'canvas':{
      if(id==='spectrum')return coverBrandColors(item,n);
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
function bindCoverControls(api){
  if(api.find('.mc-vector')){
    const {x=0,y=0,size=40}=api.s.local||{};
    positionVector(api,x,y,size);
  }
  const meter=api.find('.mc-dial');
  if(meter)bindRotary(meter,api.find('[data-adjust-cover=level]'),90);
  const dial=api.find('.lamp-dimmer');
  if(dial)bindRotary(dial,api.find('[data-adjust-cover=light]'));
}
function coverRoom(state,n,id){
  state.rooms??={};
  return state.rooms[n]??=id==='vision'?instances.get(id).cover(n):roomPreset(n);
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
  if(item.id==='romance'&&key==='postcard'){
    const card=instanceState(item.id).cards[api.s.n];
    card.ink=range.value;card.sealed=false;
    api.find('.postmark').dataset.sealed='false';
    api.find('.postmark span').textContent='POSTE';
    return;
  }
  switch(key){
    case 'level':
      s.level=value;
      api.find('.mc-gauge').outerHTML=coverGauge(value);
      range.setAttribute('aria-valuetext',value+'%');
      break;
    case 'light':{
      const dial=api.find('.lamp-dimmer');
      if(dial)dial.style.setProperty('--turn',value*2.8+'deg');
      setCoverLight(api,coverRoom(api.s,n),value);
      range.closest('.mc-dimmer-panel').style.setProperty('--lit',value+'%');
      range.setAttribute('aria-valuetext',value+'%');
      break;
    }
    case 'day':{
      if(item.id==='linear-eng')return scrubBuild(api,range);
      const vals=series(api.s.active?1:0,n);
      s.day=value;
      api.find('.pd-graph').outerHTML=coverPlot(item,vals,value,s.bars??barPreview(n),s.mean);
      for(const button of api.all('.mc-extremes [data-act^=day-]'))
        button.setAttribute('aria-pressed',button.dataset.act==='day-'+value);
      api.find('.mc-data strong').textContent=toMetric(n,vals[value]);
      api.find('.mc-data span').textContent=reportDate(vals.length,value)+' · '+dayChange(value,vals);
      api.find('.mc-go').setAttribute('aria-label','回到区间汇总');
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
  if(e.target.matches('[data-adjust-cover=postcard]')){
    if(e.key==='Escape'&&!e.isComposing){
      e.stopPropagation();e.preventDefault();api.find('[data-act=postcard]').click();
    }
    return;
  }
  if(api.view.dataset.scene==='liquid')return ferryCoverKey(api,e);
  if(api.view.dataset.scene==='pixel8'&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();e.stopPropagation();
    api.step((api.s.n+(e.key==='ArrowLeft'?2:1))%3);api.redraw();return;
  }
  if(api.view.dataset.scene==='contrast'&&['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();e.stopPropagation();coverAction(api,e.key==='ArrowUp'?'above':'preview',e.target,e);return;
  }
  if(e.target.matches('.mc-metrics button')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    const tabs=api.all('.mc-metrics button'),index=tabs.indexOf(e.target),count=tabs.length;
    const target={ArrowLeft:(index+count-1)%count,ArrowRight:(index+1)%count,Home:0,End:count-1}[e.key];
    e.preventDefault();e.stopPropagation();tabs[target].click();return;
  }
  if(e.target.matches('.mc-vector'))return moveVectorKey(api,e);
  if(api.view.dataset.scene==='spectrum'&&['ArrowUp','ArrowDown','Home','End'].includes(e.key)){
    const item=byId.get('spectrum'),n=previewIndex(item,api.s.n);
    const i={ArrowUp:(n+3)%4,ArrowDown:(n+1)%4,Home:0,End:3}[e.key];
    e.preventDefault();e.stopPropagation();
    api.step(coverOffset(item,i));api.redraw(coverPick(item,i));return;
  }
  if(e.target.closest('.mc-commands,.mc-prompt-box'))return coverPromptKeys(api,e);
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
    const room=coverRoom(api.s,n,item.id);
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
// One set of switches resets on changing content. Marks belong to the selected item.
const coverSwitches={
  effect:'effect',zoom:'zoom',grid:'grid',plate:'ink','layer-ink':'ink',admit:'admit','ticket-tool':'admit',
  tint:'tint',dusk:'dusk',story:'story',caption:'muted','song-note':'notes',
  layout:'wide',contacts:'fold',concentrate:'focus','type-size':'large',format:'format',illustrate:'picture',
  comments:'comments',variant:'alt',mean:'mean',units:'units'
};
const coverMarks={heart:'likes',save:'saved',follow:'following',repost:'reposts'};
function coverAction(api,act,el,e){
  if(api.s.drag)return;
  if(e?.detail&&api.s.swallow){api.s.swallow=false;return}
  const state=api.s,item=byId.get(api.view.dataset.scene),scene=item.design.scene;
  const n=previewIndex(item,state.n);
  if(item.id==='notepaper'&&act==='preview'){
    state.tins=state.tins===2?1:2;api.redraw();
    move(api,'.bake-grams b',{opacity:[.45,1]},160);return;
  }
  if(item.id==='pixel8'&&act==='sleeve'){
    api.step((state.n+1)%3);api.redraw();return;
  }
  if(act==='visit'){
    const task=Number(el.dataset.previewTask);
    if(task&&!labState.tasks.some(t=>t.id===task)){notify('这条任务已移除，可在工作台查看现有任务');return}
    openExperience(item.id,el);return;
  }
  // Comparison keeps the shared quiz and report, which have different page counts.
  if(state.linked){
    if(act!=='next'||!['corporate-flat','linear-eng'].includes(item.id))return false;
    api.step((state.n+1)%sceneSamples[scene].count);api.redraw(act);return;
  }
  if(exhibits.has(scene))return turnExhibit(api,scene,act);
  const s=state.local??={};
  let focus;
  if(item.id==='red'&&act==='more-notes'){
    const next=(n+2)%postFeed.length;
    api.cancel();state.local={};state.active=false;
    api.step(coverOffset(item,next));
    api.redraw('tile-'+next);return;
  }
  if(item.id==='claude'&&(act==='next'||act==='preview')){
    const reply=act==='next'&&state.active?(n+1)%invitePrompts.length:0;
    api.step(coverOffset(item,reply));
    state.active=act==='next'||!state.active;
    api.redraw(act);return;
  }
  if(item.id==='linear-eng'&&act==='next'){
    api.step((state.n+1)%5);state.active=false;
    api.redraw('next');return;
  }
  if(item.id==='finance-terminal'&&(act==='next'||act.startsWith('day-'))){
    const day=Number(act.slice(4));
    api.step(act==='next'?(state.n+1)%3:day-(state.active?11:4));
    s.day=act==='next'||day===s.day?null:day;
    api.redraw(act);return;
  }
  if(item.id==='midnight'&&(act==='next'||act==='preview'||act==='earlier'||act.startsWith('day-')))return changePulseCover(api,act);
  if(item.id==='contrast'&&['preview','chapter','above'].includes(act)){
    const count=bookChapters[n][0].length-1;
    s.focus=((s.focus||0)+(act==='above'?count-1:1))%count;
    api.redraw(act==='above'?'preview':act);return;
  }
  if(item.id==='romance'&&(act==='postcard'||act==='preview')){
    s.back=!s.back;api.redraw(act);
    if(s.back&&act==='preview')api.find('textarea').focus({preventScroll:true});
    move(api,'.mc-letter',{transform:['perspective(700px) rotateY('+(s.back?-78:78)+'deg)','none']},340);
    return;
  }
  if(item.id==='neon-arcade'&&act.startsWith('arrow-')){
    api.step([0,2,3,1].indexOf(Number(act.slice(6))));
    api.redraw(act);
    move(api,'output b:first-child',{scale:[.65,1.22,1]},260);return;
  }
  if(item.id==='corporate-flat'&&(act==='check'||act==='next')){
    state.done=!state.done;
    api.step(+state.done);
    api.redraw(act);
    move(api,'.lesson-sheet',{transform:['perspective(400px) rotateY(-82deg)','none']},330);
    if(state.done)move(api,'.join-box .ico',{scale:[.3,1.2,1]},280);
    return;
  }
  if(scene==='quiz'&&act==='next'){
    api.step((state.n+1)%sceneSamples.quiz.count);
    api.redraw('next');
    if(item.id==='playful'){
      move(api,'.lesson-art',{scale:['1.12 .76','.88 1.21','1.09 .94','1'],rotate:['-9deg','13deg','-4deg','0deg'],translate:['0 3%','0 -6%','0 0','0 0']},620);
      if(!softMotion.matches)for(let i=0;i<9;i++){
        const spark=document.createElement('i'),a=i*Math.PI*2/9;
        spark.className='mc-confetti';
        spark.style.background=['#fc604c','#734de3','#ffc928'][i%3];
        api.find('.mc-window').append(spark);
        const dst=d=>Math.sin(a)*d+'cqw '+Math.cos(a)*d+'cqw';
        move(api,spark,{translate:[dst(14),dst(29)],rotate:['0deg','210deg'],opacity:[1,1,0]},550).onfinish=()=>spark.remove();
      }
    }
    else move(api,'.lesson-art',{scale:['1.08 .86','.95 1.1','1']},370);
    if(item.id==='duo')move(api,'.mc-level.done:last-of-type, .mc-level.done:has(+.current)',{scale:[.83,1.1,1]},330);
    if(item.id==='neon-arcade')move(api,'output',{translate:['0 40%','0 -14%','0 0']},300);
    return;
  }
  if(item.id==='figma'&&act==='next'&&e?.target.closest('[data-transform]')){
    positionVector(api,s.x,s.y,s.size<=26?40:s.size-7);
    return;
  }
  if(act==='next'||act==='prev'||act.startsWith('pick-')){
    api.cancel();
    if(item.id==='brutal-mono')return false; // Keep the chosen type treatment on the next badge.
    // Compare metrics at the same date and zoom. The next tab becomes a normal pick after redraw.
    if(item.id==='swiss-grid'){
      const step=act.startsWith('pick-')?+act.slice(5):(state.n+(act==='prev'?measures.length-1:1))%measures.length;
      api.step(step);
      api.redraw('pick-'+step);
      return;
    }
    state.local=item.id==='figma'?s:scene==='report'?{mean:s.mean,bars:s.bars,grid:s.grid}:{};
    if(scene!=='report'||!act.startsWith('pick-'))state.active=false;
    // Selected recommendations leave the queue. Keep keyboard focus on the new selection.
    if(act.startsWith('pick-')&&el===document.activeElement&&
       el.closest('.mc-shelf')){
      api.step(+act.slice(5));
      api.redraw('preview');
      return;
    }
    return false;
  }
  if(act==='read-book'){act='preview';focus='preview'}
  if(scene==='home'){
    if(changeLight(coverRoom(state,n,item.id),item.id,act,n)===false)return false;
  }else if(act==='preview'){
    if(scene==='canvas')s.turn=((s.turn??n*12)+45)%360;
    else if(scene==='guide')s.mode=((s.mode??(item.id==='uber'?2:1))+1)%transit.length;
    else if(scene==='wallet'){
      state.active=!state.active;
      if(!state.active&&s.from){focus=s.from;delete s.from}
    }else if(scene==='report'&&s.day!=null)delete s.day;
    else state.active=!state.active;
  }
  else if(item.id==='vintage'&&act==='admit'){
    const stubs=state.stubs??={};
    stubs[state.n]=!stubs[state.n];
  }
  else if(item.id==='twitch'&&act==='cheer')s.cheer=instances.get(item.id).coverCheer(instanceState(item.id),n);
  else if(coverSwitches[act]){
    const key=coverSwitches[act];
    s[key]=!s[key];
  }
  else if(coverMarks[act]){
    const values=state[coverMarks[act]]??={};
    values[n]=item.id==='spotify'?el.getAttribute('aria-pressed')!=='true':!values[n];
  }
  else if(act==='ink')s.palette=((s.palette??n)+1)%posterPalette(item).length;
  else if(act==='origin'){s.turn=n*12;s.scale=95}
  else if(act==='size')s.scale=[95,75,55].find(v=>v<(s.scale??95))??100;
  else if(act.startsWith('lens-'))s.lens=+act.slice(5);
  else if(act==='resume'){
    s.chapter=state.marks?.[n]??0;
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
  else if(act==='chapter')s.chapter=((s.chapter||0)+1)%(item.id==='academic'?atlasVolumes[n].details.length+1:bookChapters[n].length);
  else if(act==='time')s.time=((s.time??1)+1)%ticketTimes.length;
  else if(act==='more'||act==='less'){
    s.qty=(s.qty||1)+(act==='more'?1:-1);
    if(s.qty===1)focus='more';
    if(s.qty===(scene==='tickets'?2:9))focus='less';
  }
  else if(act==='upvote'||act==='downvote'){
    const votes=state.votes??={},value=act==='upvote'?1:-1;
    votes[n]=votes[n]===value?0:value;
  }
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
  else if(act==='attach')s.alt=!s.alt;
  else if(act==='chart')s.bars=!(s.bars??barPreview(n));
  else if(act==='earlier'){s.earlier=!s.earlier;delete s.day}
  else if(act.startsWith('day-'))s.day=s.day===+act.slice(4)?null:+act.slice(4);
  else if(act==='hide')state.hidden=!state.hidden;
  else if(act.startsWith('bill-')){s.entry=+act.slice(5);s.from=act;state.active=true;focus='preview'}
  else if(item.id==='bloom-glass'&&(act==='breakdown'||act==='entry'))s.metric=s.entry=((s.metric??1)+1)%3;
  else if(act==='breakdown')s.metric=((s.metric||0)+1)%3;
  else if(act==='entry')s.entry=((s.entry||0)+1)%moneyRows[n].length;
  else if(act==='leg')s.leg=s.leg===2?-1:(s.leg??-1)+1;
  else if(act.startsWith('phase-')){
    state.issue=Number(el.dataset.previewTask)-(item.id==='primer'?1:0);
    const phase=+el.dataset.phase;
    (state.phases??={})[el.dataset.previewTask]=item.id==='primer'?(phase===2?0:2):(phase+1)%statusNames.length;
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
  if(act.startsWith('lens-'))move(api,'.journal-lens .lab-art',{opacity:[.5,1],scale:[.97,1]},230);
  if(act==='admit'||act==='ticket-tool')move(api,'.mc-admitted,.mc-blurb',{scale:[1.3,1],opacity:[.3,1]},250);
  if(act==='heart'||act==='repost')move(api,'.mc-social .mc-go .ico,.mc-spread .mc-expand .ico',{scale:[.5,1.4,1]},280);
  if(act==='fan'&&api.find('.mc-fan[aria-pressed=true]'))move(api,'.mc-fan .ico',{translate:['-.8cqw 0','.8cqw 0','0 0']},360);
  if(act==='attach')move(api,'.mc-attachment .lab-art',{opacity:[.4,1],scale:[1.1,1]},260);
  if(act==='caption')move(api,'.mc-bullet',{translate:['60% 0','0 0'],opacity:[0,1]},530);
  if(act==='cheer')move(api,'.mc-shout',{translate:['0 120%','0 0'],opacity:[0,1]},460);
  if(act==='variant')move(api,'.mc-reply-sample',{scale:[.94,1]},220);
  if(act==='layout')move(api,'.mc-document .lab-art',{clipPath:['inset(0 12%)','inset(0)']},240);
  if(act==='frame'||act==='rewind'||act.startsWith('shot-'))move(api,'.mc-wide',{translate:[act==='frame'?'8% 0':'-8% 0','0 0'],opacity:[.4,1]},260);
  if(item.id==='atlassian'&&act.startsWith('phase-')){
    const delta=+el.dataset.phase===2?2:-1;
    move(api,`.mc-board [data-act="${act}"]`,{translate:[delta*112+'% 0','0 0']},320);
  }
  if(act.startsWith('phase-'))move(api,`[data-act="${act}"] :is(.ico,.mc-state)`,{scale:[.6,1.35,1]},280);
  if(act==='preview')move(api,'.mc-reply,.mc-chapter,.mc-stub,.mc-document,.mc-quote',{translate:['0 8%','0 0'],opacity:[.4,1]},220);
}
// Project the latest guide edits back onto the live cover without touching comparison slots.
const coverEdits={
  retro(mini,s){
    mini.note=s.draft[0];
    if(mini.app==='pc')return;
    mini.n=s.down?2:+s.max;mini.closed=s.closed;mini.previous=+s.max;
  },
  isometric(mini,s){mini.value=s.floors.length;mini.rooms=s.floors.concat(s.reserve.slice().reverse())},
  bauhaus(mini,s){mini.turns=s.turns.slice();mini.palette=s.palette},
  'finance-terminal'(mini,s){
    mini.active=s.days===14;
    // The three cover rows are the three highlighted alerts. Keep the fourth in the full list.
    if(s.i<3)mini.n=s.i;
    mini.local={units:!s.pct};
  },
  grey(mini,s){mini.n=s.i},
  luxury(mini,s){mini.n=s.i;mini.open=s.open},
  organic(mini,s){mini.brew=s.stage!=='prep'||(mini.n===s.i&&mini.brew);mini.n=s.i},
  atlassian(mini,s){
    const shown=s.tasks.filter(t=>initialTasks[t.id-1]);
    mini.phases=Object.fromEntries(shown.map(t=>[t.id,t.status]));
    mini.owners=Object.fromEntries(shown.map(t=>[t.id,issueOwner(t)]));
  },
  'corporate-flat'(mini,s){
    mini.done=s.done.includes('阅读团队手册');mini.n=+mini.done;
  },
  romance(mini,s){
    mini.n=s.i;(mini.local??={}).back=s.back;
  },
  'linear-eng'(mini,s){
    const count=instances.get('linear-eng').runs.length;
    mini.n=(s.i+count-1)%count;mini.active=false;
  }
};
function restoreStudyCover(api){
  if(!api||api.s.linked||!api.view.closest('#gallery'))return;
  const id=api.view.dataset.scene,apply=coverEdits[id];
  const state=id==='atlassian'?labState:sessions.get('instance/'+id);
  if(!apply||!state)return;
  apply(api.s,state);api.redraw();
  changedCover(api.s);
}
for(const item of samples){
  if(item.category!=='visual')continue;
  if(!item.design)throw Error('No full preview for '+item.id);
  if(item.design.original)continue;
  demo(item.id,s=>exhibits.has(item.design.scene)?exhibitCover(item,s):`<div class="skin mc" ${paintStyle(item)} data-mini="${item.design.scene}"><div class="mc-window">${miniProduct(item,s.n,s.live&&(!s.linked||item.id==='notepaper')?s:null)}</div></div>`,{
    // Cover selections can differ from the corresponding lab sequence.
    count:({'corporate-flat':2,'linear-eng':5,liquid:2,alipay:4})[item.id]??sceneSamples[item.design.scene].count,
    mount(api){
      mountCoverLinks(api);
      if(coverEdits[item.id])restoreStudyCover(api);
      if(item.id==='pixel8'&&!api.s.linked&&api.s.live){
        const i=instanceState('pixel8').i;
        if(i){api.step(i);api.redraw()}
      }
      if(!api.s.linked)bindCoverControls(api);
    },
    after:bindCoverControls,
    action:coverAction,
    on:{...(item.id==='jelly'?jellyDimmer:item.id==='liquid'?ferryCoverDrag:item.id==='figma'?{...vectorDrag,pointerdown:startVectorDrag}:{}),keydown:coverKeys,input:adjustCover,click(api,e){
      // A tap on the final point doesn't change the range's initial value.
      if(e.target.dataset.adjustCover==='day'&&api.s.local?.day==null)adjustCover(api,e);
    }}
  });
}
