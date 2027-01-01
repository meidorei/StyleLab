// The feed, shop and reader keep changes on their own card, keyed by the selected item.
function coverMerch(n,state){
  const s=state.local||{},qty=s.qty||1;
  const [model,name,,price,photo,intro,finish,specs]=shopGoods[n];
  const image=btn(artwork(photo,photo===9?'mc-cup':''),'zoom','放大查看'+name,'mc-expand');
  const type=`<strong>${name}</strong><small>${model}<b>¥${price}</b></small>`;
  const total=numeric(price*qty);
  const receipt=`<strong>${finish}</strong><small>${specs}<b>¥${total}</b></small>`;
  const open=state.active;
  let action='',text=type;
  if(open){
    text=receipt;
    action=coverQuantity(qty,'件',9);
  }else{
    if(s.story)text=`<span class="mc-quote">${intro}</span>`;
    action=btn(s.story?'收起':'设计手记 ＋','story','','mc-read',!!s.story);
  }
  const main=coverEdition(text,'preview',open?'返回商品，当前小计 '+total+' 元':'查看'+name+'规格和数量','mc-go');
  return `<div class="mc-goods">${image}<div>${main}${action}</div></div>`;
}

function coverReactions(item,n,state){
  const id=item.id,[author,,,,,,likes]=postFeed[n];
  const liked=!!state.likes?.[n],saved=!!state.saved?.[n],following=!!state.following?.[n];
  const heart=btn(ic('Heart',liked?'filled':'')+(likes+Number(liked)),'heart','喜欢这条动态','mc-like',liked);
  const follow=btn(following?'已关注':'＋ 关注','follow','关注'+author,'mc-follow',following);
  const mark=btn(ic('Bookmark',saved?'filled':''),'save','保存这条动态','',saved);
  const up=state.votes?.[n]||0;
  let actions=heart;
  if(id==='reddit'){
    const replies=btn(ic('MessageCircle')+(state.active?'收起':'2'),'preview',state.active?'收起评论':'展开评论','mc-comments',!!state.active);
    actions=`<div class="mc-votes">${btn(ic('ArrowUp'),'upvote','赞同','',up===1)}<b>${likes+up}</b>${btn(ic('ArrowDown'),'downvote','不赞同','',up===-1)}</div>`+replies+mark;
  }else if(id==='zhihu'){
    actions=btn(ic('ChevronUp')+'赞同 '+(likes+Number(liked)),'heart','赞同这个回答','mc-agree',liked)+mark;
  }
  else actions=heart+follow;
  return '<div class="mc-reactions">'+actions+'</div>';
}
function coverDiscussion(item,n,state){
  const [author,role,time,title,,photo]=postFeed[n];
  const zh=item.id==='zhihu',active=state.active;
  const room=['InteriorDesign','Coffee','Travel','Photography','Cityscape','Architecture'][n];
  const authorLine=zh?`<b>${author}</b>${role}`:`<b>r/${room}</b>${time}`;
  const next=coverEdition(authorBadge(n)+authorLine,'next',zh?'下一个问题':'下一条帖子','mc-change');
  const art=btn(artwork(photo),'palette','从照片取色','mc-expand');
  const subject=zh?discussionTitles[n]:title;
  const open=btn('<strong>'+subject+'</strong>','preview',active?'收起评论':'看评论，'+subject,'mc-go mc-inline',!!active);
  const summary=active?postReplies[n]:postDetails[n].split('。')[0]+'。';
  const excerpt=zh||active?`<span>${summary}</span>`:'';
  const replies=zh?btn(ic('MessageCircle')+(active?'收起':'评论'),'preview',active?'收起评论':'展开评论','mc-comments',!!active):'';
  return `<div class="mc-discussion">${next}${open}${excerpt}${art}<div>${coverReactions(item,n,state)}${replies}</div></div>`;
}
function coverSocial(id,n,state){
  const [author,,time,title,,photo,likes]=postFeed[n];
  const action=id==='twitter'?'repost':'heart';
  const on=!!state[coverMarks[action]]?.[n];
  const reaction=action==='repost'?ic('Repeat2')+(on?'已转发':'转发'):
    ic('Heart',on?'filled':'')+(likes+Number(on));
  const key=btn(reaction,action,action==='heart'?'喜欢'+title:'模拟转发','mc-inline mc-go',on);
  const handle=['linqi','taoxm','wuye','xiaochuan','acen','xuming'][n];
  const identity={twitter:'@'+handle,weibo:time,insta:time}[id];
  const byline=`<span class="mc-byline">${authorBadge(n)}<b>${author}</b>${identity?'<small>'+identity+'</small>':''}</span>`;
  const art=artwork(photo);
  let body;
  if(id==='weibo'){
    const post=instances.get(id);
    const strip=post.album(n).slice(0,3).map(pic=>post.photo(pic)).join('');
    body=`${byline}<span class="mc-topic"><b>#${postTopics[n]}#</b> ${title}</span><span class="mc-triptych">${strip}</span>`;
  }else if(id==='insta'){
    const timeline=fills(postFeed.length,i=>`<i class="${i<=n?'seen':''}"></i>`);
    body=`${art}<span class="mc-stories">${timeline}</span>${byline}<span class="mc-caption">${title}</span>`;
  }else{
    body=byline+'<span class="mc-caption">'+title+'</span>'+art;
  }
  const next=coverEdition(body,'next','下一条动态，当前为'+author+'的'+title,'mc-change');
  const bar=btn(ic('Repeat2')+(state.reposts?.[n]?'已转发':'转发'),'repost','模拟转发','',!!state.reposts?.[n])+btn(ic('MessageCircle')+'评论','comments','查看评论','',!!state.local?.comments)+key;
  return '<div class="mc-social">'+next+(state.local?.comments?'<span class="mc-replies">'+postReplies[n]+'</span>':'')+'<div class="mc-social-bar">'+bar+'</div></div>';
}

function coverHills(step,state){
  const spot=step%hillNotes.length,loc=hillNotes[spot],ink=state?!!state.local?.ink:true;
  const close=(step>=hillNotes.length)!==!!state?.active;
  const next=coverEdition('0'+(spot+1)+' / 03　→','next','下一处图解，当前为'+loc.name,'mc-change');
  const top=`<div class="mc-top"><b><i></i>茶园景观图解</b>${next}</div>`;
  const type=`<strong>山形</strong><small>${loc.tag}</small>`;
  const title=state?coverEdition(type,'preview',close?'回到全景':'放大'+loc.name,'mc-go'):type;
  const tool=state?btn(ink?'看蓝版':'叠印','plate','双色叠印','mc-press',ink):btn('阅读 '+ic('ArrowUpRight'),'visit','进入旅行阅读场景','mc-go');
  const crop=close?`style="--crop-x:${loc.cx/768*100}%;--crop-y:${loc.cy/512*100}%"`:'';
  const print=`<span class="mc-hill-art${close?' detail':''}" ${crop}>${hillPrint(ink?0:1)}</span>`;
  return top+`<div class="mc-spread mc-hills"><div>${title}${tool}</div>
    ${state?btn(print,'layer-ink',ink?'查看蓝版':'叠印茶园红线','mc-expand',ink):print}</div>`;
}
function postcardCover(state){
  const view=instances.get('romance'),i=state.n,back=!!state.local?.back;
  const [place,location,photo,code]=view.places[i],card=instanceState('romance').cards[i];
  const message=card.ink??view.greetings[i],lines=message.trim().split(/\r?\n/);
  const copy=lines.join('')||'写一张明信片';
  const letters=Array.from(copy),end=lines.length>1?Math.min(8,Array.from(lines[0]).length):8;
  const rest=letters.slice(end);
  const ink=esc(letters.slice(0,end).join(''))+'<br>'+esc(rest.slice(0,rest.length>8?7:8).join(''))+(rest.length>8?'…':'');
  const picture=back?'<span class="mc-address"><b>寄自</b>'+location+'<br>NO. 0'+(i+1)+'</span>':
    '<span class="journal-lens">'+scenePhoto(photo,'pd-art')+'</span>';
  const label=back?'翻回照片':'翻面写寄语';
  const words=back?`<label class="mc-inline mc-go">
    <span>Postcard ${ic('Pencil')}</span>
    <textarea data-adjust-cover="postcard" maxlength="80" rows="2" aria-label="${location}明信片寄语" placeholder="写一张明信片">${esc(message).replace(/^\n/,'\n\n')}</textarea>
  </label>`:btn('<span>Postcard</span><b>'+ink+'</b>','preview',copy+'，'+label,'mc-inline mc-go');
  const waves=sv('60 28',fills(3,k=>'<path d="M1 '+(6+8*k)+'q9 -5 19 0t19 0t20 0" stroke="currentColor"/>'));
  const stamp='<span class="postmark" data-sealed="'+card.sealed+'" aria-hidden="true"><span>'+(card.sealed?'已盖戳':'POSTE')+'</span><b>'+view.dates[i]+'</b>'+code+waves+'</span>';
  const signed=place+'<span>'+['七月 · 晴','八月 · 晴','四月 · 雨','六月 · 阴','九月 · 晴','冬日 · 雪'][i]+'</span>';
  return `<div class="mc-spread mc-letter">
    ${words}
    ${btn(picture,'postcard',label+'，'+location,'mc-expand',back)}
    ${coverEdition(signed+stamp,'next','切换明信片，当前为'+location,'mc-change')}
  </div>`;
}
function coverJournal(item,n,state){
  if(item.id==='romance')return postcardCover(state);
  const s=state.local||{},id=item.id;
  const {fieldNotes,journalLenses,journalCaptions,journalQuotes}=journalIssue(item.id==='japan-edit');
  const [title,subtitle,place,time,photo]=fieldNotes[n],views=journalLenses[n];
  const [,x,y,scale,detail]=views[(s.lens||0)-1]||['全景',50,50,1,journalCaptions[n]];
  if(id==='airbnb'){
    const saved=!!state.likes?.[n];
    const favorite=btn(ic('Heart','filled'),'heart','喜欢'+place,'mc-expand',saved);
    const dots=fills(fieldNotes.length,i=>'<i'+(i===n?' class="selected"':'')+'></i>');
    const next=coverEdition(scenePhoto(photo)+'<span>'+dots+'</span>','next','切换住处，当前为'+place,'mc-change');
    const kind=['山间木屋','海景公寓','庭院别墅','茶山小院','日式旅馆','街角公寓'][n];
    const rate=['4.97','4.92','4.88','4.91','4.98','4.95'][n],price=[680,850,790,420,900,560][n];
    const copy=state.active?`<b>${subtitle}</b><small>${place} · ${time}</small>`:
      `<b>${place}的${kind} <span>★ ${rate}</span></b><small>¥${price} / 晚</small>`;
    return `<div class="mc-spread mc-stay">${next}${favorite}${coverEdition(copy,'preview',state.active?'返回房源':'看旅行手记','mc-go')}</div>`;
  }
  const shift=v=>Math.max((1-scale)*25,Math.min((scale-1)*25,(50-v)*scale/2));
  const frame=`<span class="journal-lens" style="--dx:${shift(x)}%;--dy:${shift(y)}%;--zoom:${scale*1.012}">${scenePhoto(photo,'pd-art')}</span>`;
  if(s.zoom){
    const lenses=['全景',...views.map(v=>v[0])].map((name,i)=>btn(name,'lens-'+i,'查看'+name,'',i===(s.lens||0))).join('');
    return `<div class="mc-contact">${btn(frame+'<b>'+detail+'</b>','zoom','返回手记','mc-full-photo mc-go')}<div>${lenses}</div></div>`;
  }
  let tool='',act='zoom',hint='查看'+journalCaptions[n],pressed=null;
  const vertical=id==='japan-edit';
  const stamp=vertical?btn(place,'next','下一篇手记，当前为'+place,'mc-place mc-change'):'';
  if(id==='japan-edit'){
    act='next';hint='翻到下一篇手记';
  }else if(id==='sunset'){
    act='dusk';hint='切换暮色';pressed=!!s.dusk;
  }else if(id==='swiss-edit'){
    tool=btn(ic('Grid3X3')+(s.grid?'藏网格':'看网格'),'grid','显示版式网格','mc-press',!!s.grid);
  }
  const caption=!vertical&&act!=='zoom'?coverEdition(place,'next','下一篇手记，当前为'+place,'mc-change mc-place-name'):'';
  const type=state.active?`<small>${caption||vertical?time:place+'　'+time}</small><span class="mc-quote">${journalQuotes[n]}</span>`:
    `<strong>${title}</strong><small>${subtitle}</small>`;
  const main=coverEdition(type,'preview',state.active?'返回封面':'试读'+subtitle,'mc-go');
  return `<div class="mc-spread${s.grid?' show-grid':''}">
    <div>${main}${state.active?'':tool}${caption}</div>${stamp}${btn(frame,act,hint,'mc-expand',pressed)}</div>`;
}

function coverAtlas(item,n,preview){
  const v=atlasVolumes[n],spot=preview?.local?.chapter||0;
  if(preview?.active){
    const views=['全图',...v.details.map(d=>d[0])];
    const figure=btn(atlasPlate(n,spot),'chapter','查看'+v.name+' · '+views[(spot+1)%views.length]);
    const label=btn(`<span>${atlasNumber(n)}　·　${v.title}</span><strong>${v.name}</strong><i>${v.latin}</i><span>图版 ${v.plate}　/　${views[spot]}</span>`,'preview','合上'+atlasNumber(n),'mc-go');
    return `<div class="mc-atlas-open">${figure}${label}</div>`;
  }
  const books=atlasVolumes.map((volume,i)=>{
    const selected=n===i,act=selected?(preview?'preview':'visit'):coverPick(item,i);
    const spine=`<b>${volume.title}</b><i>${atlasPlate(i)}</i><em>${atlasNumber(i)}</em>`;
    const label=act==='visit'?'在实验室打开书架':(selected?'展开':'选择')+atlasNumber(i)+'，'+volume.title+'，'+volume.name;
    return btn(spine,act,label,selected?'mc-go':'',selected);
  });
  return `<div class="mc-shelf mc-atlas">${books.join('')}</div>`;
}

// The large cover stays a direct reading target. Small shelves allow choosing a book by its cover.
function coverBooks(item,n,state){
  const id=item.id,s=state.local||{},page=s.chapter||0,chapters=bookChapters[n];
  const [title,author,kind,photo]=readerBooks[n];
  const mark=state.marks?.[n],saved=mark===page;
  if(state.active){
    const head=coverEdition(`<small>${title}　/　0${page+1}</small><strong>${chapters[page][0]}</strong>`,'preview','合上书本','mc-go');
    const body=`<span class="mc-quote">${chapters[page][1]}</span><small>${padNumber(page+1)} / ${padNumber(chapters.length)}</small>`;
    const flag=id==='china'?btn(ic('Bookmark',saved?'filled':'')+(saved?'已标记':'书签'),'bookmark','标记本章','mc-flag',saved):'';
    return `<div class="mc-chapter"><div>${head}${flag}</div>
      <div>${coverEdition(body,'chapter',page===chapters.length-1?'第一章':'下一章')}</div></div>`;
  }
  if(id==='contrast'){
    return `<div class="mc-shelf">${readerBooks.map(([name,writer,,art],i)=>{
      const spine=`<b>${name}</b>${scenePhoto(art)}<em>${writer}</em>`;
      return btn(spine,i===n?'preview':coverPick(item,i),(i===n?'翻开':'选择')+name,i===n?'mc-go':'',i===n);
    }).join('')}</div>`;
  }
  const face=scenePhoto(photo)+'<b>'+title+'</b>'+btn('','read-book','翻开'+title,'mc-hit');
  if(id==='douban'){
    const score=state.ratings?.[n]||0,average=['8.8','8.6','7.9','9.1'][n];
    const heading=coverEdition(`<strong>${title}</strong><small>${author}　/　${kind}</small>`,'next','换一本书，当前为'+title,'mc-change');
    const detail=coverEdition(`<b>${average}</b><span>★★★★<i style="--fraction:${Math.max(0,(+average-8)*50)}%">★</i><small>${[1572,2684,739,890][n]} 人评价</small></span>`,'preview','试读'+title,'mc-go');
    const stars=fills(5,i=>btn(ic('Star',score>i?'filled':''),'stars-'+(i+1),'评'+(i+1)+'星','',score===i+1));
    return `<div class="mc-book mc-rating"><div>${face}</div><div>${heading}${detail}<div class="mc-stars">${stars}</div></div></div>`;
  }
  const authorLink=coverEdition('<small>'+author+'</small>','next','换一本书，当前为'+title,'mc-change');
  const name=coverEdition(`<strong>${chapters[0][0]}</strong>`,'preview','试读'+title,'mc-go');
  const action=mark==null?'':btn(ic('Bookmark','filled')+' 续读第 '+(mark+1)+' 章','resume','','mc-read-from');
  return `<div class="mc-book"><div>${face}</div><div>${authorLink}${name}${action}</div></div>`;
}

function coverExhibition(item,n,state){
  const id=item.id,s=state.local||{},qty=s.qty||1,app=instances.get(id);
  const [date,title,name,price]=app.shows[state.n],time=app.times?.[s.time??1];
  const poster=`<div class="pd-poster art-${n} custom-print"><div class="pd-between"><span>${id==='vintage'?'RIVIERA':'THEATRE'}</span><span>${date}</span></div>
    <div class="pd-print-shape">${exhibitionArt(id,n)}</div><strong>${name}.</strong></div>`;
  const next=coverEdition(padNumber(state.n+1)+' / '+padNumber(app.shows.length),'next','下一场演出','mc-change');
  if(id==='vintage'){
    const stub=`<span class="mc-perforated">${date}　17:20</span>`;
    const torn=!!state.stubs?.[state.n];
    const tear=btn('', 'admit',torn?'还原票根':'撕票根','mc-hit mc-go',torn);
    return `<div class="mc-exhibit"><div class="mc-ticket-art">${poster}${stub}${tear}</div>
      ${coverEdition('<small>光影剧院</small><strong>'+title+'</strong><small>长廊放映厅</small>','next','下一场放映','mc-change')}</div>`;
  }
  const tool=s.admit?'清除印章':'盖入场章';
  const seal=s.admit?`<span class="mc-admitted">入场<br>${date}</span>`:'';
  const picture=`<div class="mc-ticket-art">${poster}${seal}${btn('','admit',tool,'mc-hit',!!s.admit)}</div>`;
  const receipt=`<div class="mc-stub"><b>${date} · 正厅</b>${btn(time+ic('ChevronsUpDown'),'time','换一场，当前入场时间 '+time)}
    ${coverQuantity(qty,'人',2)}</div>${coverEdition('合计 ¥'+price*qty,'preview','返回演出，当前合计 '+price*qty+' 元','mc-go')}`;
  const offer=`<strong>${title}</strong><small>${date}　大剧院</small><em>¥${price}　<span>选场次 ›</span></em>`;
  const detail=coverEdition(offer,'preview','查看'+title+'的票价和场次','mc-go');
  return `<div class="mc-exhibit">${picture}<div>${next}${state.active?receipt:detail+btn(tool,'ticket-tool','','mc-ticket-tool',!!s.admit)}</div></div>`;
}
