// The feed, shop and reader keep changes on their own card, keyed by the selected item.
function coverMerch(item,n,state){
  const id=item.id,s=state.local||{},qty=s.qty||1;
  const [model,name,,price,photo,intro,finish,specs]=shopGoods[n];
  const rail=id==='jd'||id==='grey',natural=id==='earth'||id==='muji';
  const prices=id==='jd'&&state.prices&&!state.active;
  const shots=rail?`<div class="mc-catalog${prices?' mc-price-rail':''}">${shopGoods.map((g,i)=>
    btn(artwork(g[4])+(prices?'<span>¥'+g[3]+'</span>':''),coverPick(item,i),'选择'+g[1]+'，'+g[3]+' 元','',n===i)).join('')}</div>`:'';
  const wrap=id==='candy'&&s.gift?'<span class="mc-ribbon" aria-hidden="true"></span>':'';
  const pair=id==='pdd'&&!state.active?artwork(photo):'';
  const image=btn(artwork(photo)+pair+wrap,'zoom','放大查看'+name,'mc-expand');
  const title=natural?name:model,detail=natural?model:name;
  const type=`<strong>${title}</strong><small>${detail}<b>¥${price}</b></small>`;
  const total=numeric(price*qty);
  const receipt=`<strong>${finish}</strong><small>${specs}<b>¥${total}</b></small>`;
  const open=state.active;
  let action='',text=type;
  if(open){
    text=receipt;
    action=coverQuantity(qty,'件',9);
  }else if(id==='jd'){
    action=btn(ic('ArrowDownUp')+(prices?'收起价格':'比价格'),'prices','对照所有商品的价格','mc-buy',!!prices);
  }else if(id==='taobao'){
    const inBag=!!state.bag?.[n];
    const count=Object.values(state.bag||{}).filter(Boolean).length;
    action=btn(ic('ShoppingBag')+(inBag?'移出购物袋':'加入购物袋')+(count?' · '+count:''),'bag','','mc-buy',inBag);
  }else if(id==='pdd'){
    action=btn('两件拼单　›','pair','查看两件拼单小计','mc-buy');
  }else if(id==='xianyu'){
    if(s.ask)text=`<span class="mc-answer">${finish}<br>${specs}</span>`;
    action=btn(ic('MessageCircle')+(s.ask?'知道了':'问问材质'),'ask','','mc-buy',!!s.ask);
  }else if(id==='candy'){
    action=btn(ic('Gift')+(s.gift?'拆开礼盒':'包成礼物'),'gift','','mc-buy',!!s.gift);
  }else if(natural){
    if(s.story)text=`<span class="mc-quote">${intro}</span>`;
    action=btn(s.story?'收起':id==='muji'?'设计手记 ＋':'日用灵感 ＋','story','','mc-read',!!s.story);
  }else{
    const material=specs.split(' · ')[0];
    action=btn(`<i style="background:${finishes[n]}"></i>${s.spec?material:finish} ${ic('ChevronsUpDown')}`,'finish','切换颜色名称和材质','mc-finish');
  }
  const main=coverEdition(text,'preview',open?'返回商品，当前小计 '+total+' 元':'查看'+name+'规格和数量','mc-go');
  return `<div class="mc-goods${rail?' with-rail':''}">${shots}${image}<div>${main}${action}</div></div>`;
}

function coverReactions(item,n,state){
  const id=item.id,[author,role,,,,,likes]=postFeed[n];
  const liked=!!state.likes?.[n],saved=!!state.saved?.[n],following=!!state.following?.[n];
  const heart=btn(ic('Heart',liked?'filled':'')+(likes+Number(liked)),'heart','喜欢这条动态','mc-like',liked);
  const follow=btn(following?'已关注':'＋ 关注','follow','关注'+author,'mc-follow',following);
  const mark=btn(ic('Bookmark',saved?'filled':''),'save','保存这条动态','',saved);
  const up=state.votes?.[n]||0;
  let actions=heart;
  if(id==='reddit'){
    actions=`<div class="mc-votes">${btn(ic('ArrowUp'),'upvote','赞同','',up===1)}<b>${likes+up}</b>${btn(ic('ArrowDown'),'downvote','不赞同','',up===-1)}</div>`+mark;
  }else if(id==='zhihu'){
    actions=btn(ic('ChevronUp')+'赞同 '+(likes+Number(liked)),'heart','赞同这个回答','mc-agree',liked)+mark;
  }else if(id==='linkedin'){
    actions=`<em>${role}</em>`+follow;
  }else if(id==='twitter'){
    const shared=!!state.reposts?.[n];
    actions=btn(ic('Repeat2')+(shared?'已转发':'转发'),'repost','模拟转发','',shared)+heart+mark;
  }else if(id==='weibo')actions=follow+heart;
  else if(id==='astryx'||id==='insta')actions=heart+mark;
  else actions=heart+follow;
  return '<div class="mc-reactions">'+actions+'</div>';
}
function coverStoryIndex(item,n){
  return `<div class="mc-stories">${postFeed.map(([author],i)=>
    btn(authorBadge(i),coverPick(item,i),'查看'+author+'的动态','',n===i)).join('')}</div>`;
}
function coverBoardAction(id,n,state){
  const selected=state.local?.tile;
  const at=selected??n;
  const saved=!!state.saved?.[at],count=Object.values(state.saved||{}).filter(Boolean).length;
  const label=id==='pinterest'?(saved?'已保存':'存入灵感板'):(saved?'已收藏':'收藏');
  return btn(ic('Bookmark',saved?'filled':'')+label+(count?' · '+count:''),'save',
    (saved?'移出':'保存')+postFeed[at][3],'mc-board-save',saved);
}

function coverJournal(item,n,state){
  const s=state.local||{},id=item.id;
  const [title,subtitle,place,time,photo]=fieldNotes[n],views=journalLenses[n];
  const [label,x,y,scale,detail]=views[(s.lens||0)-1]||['全景',50,50,1,journalCaptions[n]];
  const shift=v=>Math.max((1-scale)*25,Math.min((scale-1)*25,(50-v)*scale/2));
  const frame=`<span class="journal-lens" style="--dx:${shift(x)}%;--dy:${shift(y)}%;--zoom:${scale*1.012}">${scenePhoto(photo,'pd-art')}</span>`;
  if(s.zoom){
    const lenses=['全景',...views.map(v=>v[0])].map((name,i)=>btn(name,'lens-'+i,'查看'+name,'',i===(s.lens||0))).join('');
    return `<div class="mc-contact">${btn(frame+'<b>'+detail+'</b>','zoom','返回手记','mc-full-photo mc-go')}<div>${lenses}</div></div>`;
  }
  let tool='',stamp='',meta=subtitle;
  if(id==='japan-edit'||id==='kyoto'){
    stamp='<span class="mc-place">'+place+'</span>';
    if(id==='japan-edit'){
      const marked=!!state.saved?.[n];
      tool=btn(marked?'已盖印':'盖纪念章','save','在这篇手记盖章','mc-seal',marked);
    }
  }
  if(id==='wabi'){
    tool=btn(s.caption?'收起题签':'添上题签','inscribe','为相片加上地点和时间','mc-look',!!s.caption);
  }else if(['kyoto','botanical','sunset'].includes(id)){
    tool=btn(ic('ScanSearch')+(s.lens?label:'看细节'),'focus-photo','切换局部取景，当前为'+label,'mc-look');
    if(s.lens)meta=detail;
  }else if(id==='airbnb'||id==='minwarm'){
    const saved=!!state.likes?.[n];
    tool=btn(ic('Heart',saved?'filled':'')+(saved?'已喜欢':'喜欢'),'heart','喜欢'+place,'mc-keep',saved);
  }else if(id==='risograph'){
    tool=btn(s.ink?'看原图':'叠印','plate','双色叠印','mc-press',!!s.ink);
  }else if(id==='swiss-edit'){
    tool=btn(ic('Grid3X3')+(s.grid?'藏网格':'看网格'),'grid','显示版式网格','mc-press',!!s.grid);
  }else if(id==='romance'){
    tool=btn(s.back?'正面':'翻看背面','postcard','','mc-look',!!s.back);
  }else if(id==='edit-min'){
    tool=`<div class="mc-dates">${fieldNotes.map((v,i)=>btn(padNumber(i+1),coverPick(item,i),'切换到'+v[1],'',i===n)).join('')}</div>`;
  }
  const type=state.active?`<small>${place}　${time}</small><span class="mc-quote">${journalQuotes[n]}</span>`:
    `<strong>${title}</strong><small>${meta}</small>`;
  const main=coverEdition(type,'preview',state.active?'返回封面':'试读'+subtitle,'mc-go');
  const inscription=s.caption?`<span class="mc-inscription">${place}　${time}</span>`:'';
  const image=s.back?`<span class="mc-address"><b>${place}　${time}</b>${journalQuotes[n]}</span>`:frame+inscription;
  const specimen=id==='botanical'&&!s.lens&&!state.active?herbBranch():'';
  return `<div class="mc-spread${s.grid?' show-grid':''}${s.ink?' two-inks':''}">
    <div>${main}${state.active?'':tool}</div>${stamp}${btn(image,'zoom','查看'+journalCaptions[n],'mc-expand')}${specimen}</div>`;
}

// The large cover stays a direct reading target. Small shelves allow choosing a book by its cover.
function coverBooks(item,n,state){
  const id=item.id,s=state.local||{},page=s.chapter||0,chapters=bookChapters[n];
  const [title,author,kind,photo]=readerBooks[n];
  const mark=state.marks?.[n],saved=mark===page;
  if(state.active){
    const head=coverEdition(`<small>${title}　/　0${page+1}</small><strong>${chapters[page][0]}</strong>`,'preview','合上书本','mc-go');
    const body=`<span class="mc-quote">${chapters[page][1]}</span><small>${padNumber(page+1)} / ${padNumber(chapters.length)}</small>`;
    const flag=id==='weread'?btn(ic('Bookmark',saved?'filled':'')+(saved?'已标记':'书签'),'bookmark','标记本章','mc-flag',saved):'';
    return `<div class="mc-chapter"><div>${head}${flag}</div>
      <div>${coverEdition(body,'chapter',page===chapters.length-1?'第一章':'下一章')}</div></div>`;
  }
  if(id==='academic'||id==='contrast'){
    return `<div class="mc-shelf">${readerBooks.map(([name,writer,,art],i)=>{
      const spine=`<b>${name}</b>${scenePhoto(art)}<em>${writer}</em>`;
      return btn(spine,i===n?'preview':coverPick(item,i),(i===n?'翻开':'选择')+name,i===n?'mc-go':'',i===n);
    }).join('')}</div>`;
  }
  const face=scenePhoto(photo)+'<b>'+title+'</b>'+btn('','read-book','翻开'+title,'mc-hit');
  const name=coverEdition(`<small>${kind}　/　${author}</small><strong>${title}</strong>`,'preview','试读'+title,'mc-go');
  let action;
  if(id==='douban'){
    const score=state.ratings?.[n]||0;
    action=`<div class="mc-stars">${fills(5,i=>btn(ic('Star',score>i?'filled':''),'stars-'+(i+1),'评'+(i+1)+'星','',score===i+1))}</div>`;
  }else if(id==='weread'){
    action=btn(mark==null?'从头读起':ic('Bookmark','filled')+' 续读第 '+(mark+1)+' 章','resume','','mc-read-from');
  }else{
    action=`<div class="mc-sections">${chapters.map(([label],i)=>btn(padNumber(i+1)+(id==='serif'?'<span>'+label+'</span>':''),'section-'+i,'读'+label,'',i===page)).join('')}</div>`;
  }
  return `<div class="mc-book"><div>${face}</div><div>${name}${action}</div></div>`;
}

function coverExhibition(item,n,state){
  const id=item.id,s=state.local||{},qty=s.qty||1;
  const [date,,,title,kind,hall,price]=exhibitions[n],time=ticketTimes[s.time??1];
  const next=coverEdition(padNumber(n+1)+' / '+padNumber(exhibitions.length),'next','下一场展览','mc-change');
  const label=id==='vintage'?'撕票根':id==='artdeco'?'盖入场章':'看展览简介';
  const poster=showPoster(n,id);
  let tool=label;
  if(s.admit)tool=id==='nouveau'?'返回海报':id==='vintage'?'还原票根':'清除印章';
  const info=s.admit&&id==='nouveau'?`<span class="mc-blurb"><b>${title}</b>${exhibitBlurbs[n]}</span>`:'';
  const seal=s.admit&&id==='artdeco'?`<span class="mc-admitted">入场<br>${date}</span>`:'';
  const stub=id==='vintage'?`<span class="mc-perforated">${hall}　${time}</span>`:'';
  const picture=`<div class="mc-ticket-art">${poster}${seal}${stub}${info}${btn('','admit',tool,'mc-hit',!!s.admit)}</div>`;
  const receipt=`<div class="mc-stub"><b>${date} · ${hall}</b>${btn(time+ic('ChevronsUpDown'),'time','换一场，当前入场时间 '+time)}
    ${coverQuantity(qty,'人',6)}</div>${coverEdition('合计 ¥'+price*qty,'preview','返回展览，当前合计 '+price*qty+' 元','mc-go')}`;
  const offer=`<strong>${title}</strong><small>${date}　${kind}</small><em>¥${price}　<span>选场次 ›</span></em>`;
  const detail=coverEdition(offer,'preview','查看'+title+'的票价和场次','mc-go');
  return `<div class="mc-exhibit">${picture}<div>${next}${state.active?receipt:detail+btn(tool,'ticket-tool','','mc-ticket-tool',!!s.admit)}</div></div>`;
}
