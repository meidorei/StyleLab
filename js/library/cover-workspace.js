// The prompts and replies are local examples drawn from this style's guide.
function coverPrompts(item,n,active){
  const id=item.id,title=assistantHeadlines[id],prompts=chatSeeds.slice(0,chatRooms.length);
  const result=['主色留给关键动作','连续消息按人分组','试试'+scenes[suggestedScene(item)][0]][n];
  const next=(text=title)=>coverEdition('<strong>'+text+'</strong>','next','换一个话题','mc-change');
  const send=(html,i)=>btn(html,i===n?'preview':'prompt-'+i,i===n&&active?result+'，返回问题':chatSeeds[i],i===n?'mc-go':'',i===n&&active);
  if(id==='raycast'){
    const signs=[ic('Palette'),ic('MessagesSquare'),ic('PanelsTopLeft')];
    return `<div class="mc-commands">${next(ic('Search')+title)}
      ${prompts.map((q,i)=>send(`<span>${signs[i]}</span>${active&&i===n?result:q}${i===n&&active?ic('Check'):i===n?'<kbd>↵</kbd>':ic('ArrowUpRight')}`,i)).join('')}</div>`;
  }
  if(id==='claude'){
    const ask=invitePrompts.map((q,i)=>i?q.slice(0,-1):'写一封社区放映会邀请函');
    const submit=btn(ask[n]+ic(active?'Undo2':'ArrowUp'),'preview',active?inviteOpenings[n]+' 返回问题':ask[n],'mc-go',active);
    const suggest=['拟邀请函','缩短篇幅','语气亲切些'].map((q,i)=>i===n?'':btn(q,'prompt-'+i,ask[i])).join('');
    const change=coverEdition('<strong>'+(active?inviteOpenings[n]:'今天想写点什么？')+'</strong>','next',active?'查看下一版邀请函':'起草放映会邀请函','mc-change');
    return `<div class="mc-welcome mc-prompt-box"><div>${inviteMark()}${change}</div>
      ${submit}${active?'<div>'+suggest+'</div>':''}</div>`;
  }
  const intro=ic('Asterisk');
  return `<div class="mc-welcome">${intro}${next(active?result:title)}
    <div>${prompts.map((q,i)=>send(q,i)).join('')}</div></div>`;
}
// A quiet layer behind the chat. It never receives clicks or contributes to message length.
const chatSky=`<svg class="mc-sky" viewBox="0 0 90 43" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width=".55" aria-hidden="true">
  <path d="M-2 4q5-3 7 2t8-1M0 23q6 3 5 6t6 6q5 3 8 0t6-1M29 4q3 3 7 0t8 0M51 39l7-9 5 6 3-4 7 9M73 15l7-3-2 8-1-5zM77 15l3-3M29 37l5-5 7 5-4 5zM31 36l5 2 4-2M64 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM11 32l1-2 1 2 2 1-2 1-1 2-1-2-2-1z"/>
  <path stroke-dasharray="1.1 1.5" d="M51 14q6-7 12 1t12 1M58 24q-5 5-10 2t-9 7M9 6q8-2 11 5"/>
  <circle cx="20" cy="29" r="2.7"/><circle cx="86" cy="6" r="3.2"/><circle cx="82" cy="39" r="1.5"/><circle cx="50" cy="9" r="1.8"/><circle cx="19" cy="4" r="1.4"/>
</svg>`;
function coverChat(item,n,state){
  const id=item.id,s=state.local||{};
  if(isAssistant(item))return coverPrompts(item,n,!!state.active);
  if(state.active)return coverReply(item,n,s);
  const [user,team,question,reply]=chatRooms[n],channel=isChannel(id);
  const next=html=>coverEdition(html,'next','下一组消息，当前为'+(channel?team:user),'mc-change');
  const response=html=>btn(html,'preview','试着回复，'+reply,'mc-go');
  if(id==='weui'||id==='telegram'){
    const paper=id==='telegram',checked=paper?ic('CheckCheck'):'';
    const title=paper?authorBadge(n)+'<span>'+user+'<small>在线</small></span>':user;
    return `<div class="mc-conversation">${paper?chatSky:''}
      ${next(title)}
      <div>${paper?'':authorBadge(n)}<span>${question}</span></div>
      <div>${response(reply+checked)}${paper?'':authorBadge(4)}</div>
    </div>`;
  }
  const people=channel||id==='acrylic';
  const list=people?`<div class="mc-peers">${chatRooms.map(([name,team],i)=>
    btn(channel?'# '+team:authorBadge(i)+name,coverPick(item,i),'打开'+(channel?team:name),'',n===i)).join('')}</div>`:'';
  if(id==='slack'){
    const photo=artwork((s.alt?[3,2,7]:[0,1,14])[n]);
    const attachment=btn(photo,'attach','切换附件图片','mc-attachment mc-go',!!s.alt);
    return `<div class="mc-chat mc-space">${list}<div class="mc-channel">${next('# '+team)}
      <div>${authorBadge(n)}<b>${user}</b><span>${['首页看这版','周六去这里？','封面选哪张？'][n]}</span></div>${attachment}</div></div>`;
  }
  if(id==='discord'){
    const servers=chatRooms.map(([,team],i)=>btn(artwork([6,14,3][i]),coverPick(item,i),'切换到'+team,'',i===n)).join('');
    const answer=['再试试大标题？','好，几点在车站见？','就叫沿海的慢车吧'][n];
    const line=(i,name,text)=>`<div>${authorBadge(i)}<b>${name}</b>${text}</div>`;
    const thumb=btn(ic('Heart',state.likes?.[n]?'filled':'')+' '+(state.likes?.[n]?3:2),'heart','赞这条消息','mc-react mc-go',!!state.likes?.[n]);
    return `<div class="mc-chat mc-server"><div>${servers}</div>${list}<div class="mc-stream">${next('今天　19:30')}
      ${line(n,user,['首页配色定了','周六去拍日落吧','封面题目想好了吗'][n])}${thumb}
      ${line(4,'阿岑',btn(answer,'preview',answer+'，查看回复','mc-go'))}</div></div>`;
  }
  const reaction=id==='soft-glow'?btn(ic('Heart',state.likes?.[n]?'filled':''),'heart','赞这条消息','mc-react mc-go',!!state.likes?.[n]):'';
  if(id==='soft-glow'&&n===0)return `<div class="mc-chat"><div class="mc-threads glow-thread">
    <div><span class="glow-title"><small>首页题签　·　24 px</small><b>沿途的光</b></span>${reaction}</div>
    <div><span class="mc-static-reply" data-static-reply>也试试小一档的标题？</span></div></div></div>`;
  const folded=id==='acrylic'&&s.fold;
  const preview=id==='soft-glow'?'<span class="mc-static-reply" data-static-reply>'+reply+'</span>':btn(reply,'preview','试着回复，'+reply,'mc-go');
  const folder=id==='acrylic'?btn(folded?ic('PanelLeftOpen'):ic('PanelLeftClose'),'contacts',folded?'展开联系人':'收起联系人','mc-contacts'):'';
  return `<div class="mc-chat">${folder}${folded?'':list}<div class="mc-threads">
    <div>${people&&!channel?'':authorBadge(n)}<span>${channel?'<b>'+user+'</b>':''}${question}</span>${reaction}</div>
    <div>${preview}</div></div></div>`;
}
function coverReply(item,n,s){
  const alt=s.alt,[user,,,,message]=chatRooms[n];
  const sample=[
    '<b>周末出发</b>',ic('MapPin')+' 青园站 · 16:30',artwork(alt?0:1)+'<b>沿海的慢车</b>'
  ][n];
  const label=['放大标题','加入日程示例','换张封面'][n];
  const undo=['缩小标题','移出日程示例','换张封面'][n];
  const bubble=authorBadge(n)+'<span>'+message+'</span>';
  return `<div class="mc-reply">${coverEdition(bubble,'preview','返回'+user+'的消息')}
    <button type="button" class="mc-reply-sample" data-act="variant" data-kind="peer-${n}" data-alt="${!!alt}"
      aria-label="${alt?undo:label}" aria-pressed="${!!alt}">${sample}${n===1&&alt?ic('CalendarCheck'):''}
      <span class="mc-reply-hint">${alt?undo:label}</span></button></div>`;
}
function coverPromptKeys(api,e){
  const options=api.all(':is(.mc-commands,.mc-prompt-box) button:not(.mc-change)'),i=options.indexOf(e.target);
  if(i<0)return;
  const step={ArrowUp:-1,ArrowDown:1,Home:-i,End:options.length-i-1}[e.key];
  if(step==null)return;
  e.preventDefault();
  options[(i+step+options.length)%options.length].focus({preventScroll:true});
}

const coverChecklist=[['拍下日出','记录色温'],['电池 × 2','35 毫米镜头'],['调整栏宽','写好图注']];
function coverBaking(item,n,tins){
  const labels=['主料','糖与蛋','糖霜'],recipe=instances.get('notepaper');
  const tabs=labels.map((label,i)=>btn(label,coverPick(item,i),'查看'+label,'',n===i)).join('');
  const slice=[0,2,6][n];
  const rows=recipe.ingredients.slice(slice,slice+2).map(([name,g])=>
    '<span>'+name+'<b>'+g*tins+' g</b></span>').join('');
  const quantity=btn((tins===1?'一模':'两模')+' '+ic('ChevronsUpDown'),'preview',
    tins===1?'一模，换算成两模':'两模，换算成一模','mc-go');
  return `<div class="bake-index">${tabs}</div>
    <div class="bake-page">
     <div><strong>柠檬磅蛋糕</strong>${quantity}</div>
     ${btn('','next','翻到'+labels[(n+1)%3],'bake-snap mc-change')}
     <div class="bake-grams" aria-live="polite">${rows}</div>
    </div>`;
}
function coverNotebook(item,n,state){
  const id=item.id,s=state.local||{},travel=instances.get('arc');
  const docs=id==='arc'?travel.pages.map(([name,,body])=>[name,name,body]):noteSeeds;
  const [topic,title,body]=docs[n];
  const code=['vscode','brutal-mono'].includes(id);
  const checklist=id==='notion';
  const tabs=id==='safari',pin=id==='arc';
  const file=code||id==='webcore'?ic('FileCode'):ic('FileText');
  const nav=docs.map(([name],i)=>{
    const sign=pin&&state.saved?.[i]?ic('Pin','filled'):tabs?'':file;
    return btn(sign+name,coverPick(item,i),'预览'+name,pin&&state.saved?.[i]?'arc-pinned':'',i===n);
  });
  const index=pin?nav.filter((_,i)=>state.saved?.[i]).concat(nav.filter((_,i)=>!state.saved?.[i])):nav;
  const short=body.split(/[，。、]/)[0];
  let label=topic,text='',action='',cls='';
  if(checklist){
    const tasks=coverChecklist[n];
    const checked=state.checked?.[n]||[];
    const count=checked.filter(Boolean).length;
    label=topic+'　'+count+'/'+tasks.length;

    action=`<div class="mc-checklist">${tasks.map((name,i)=>btn(
      (checked[i]?ic('SquareCheck'):ic('Square'))+'<span>'+name+'</span>','tick-'+i,name,'',!!checked[i])).join('')}</div>`;
  }else if(code){
    label=topic+'.md';
    const raw=id==='vscode'?!s.format:!!s.format;
    cls=raw?' is-raw':'';
    text=raw?'**'+short+'**':short+'…';
    action=btn((raw?ic('Eye'):ic('Code'))+(raw?'预览排版':'查看源码'),'format','','mc-doc-tool');
  }else if(id==='aero-glass'){
    text=scenePhoto([0,3,1][n]);
    cls=' with-photo'+(s.focus?' full-width':'');
    action=btn(s.focus?ic('Minimize2')+' 还原窗口':ic('Maximize2')+' 专注阅读','concentrate','','mc-doc-tool',!!s.focus);
  }else if(pin){
    label=travel.pages[n][3];
    const fixed=!!state.saved?.[n];
    text=short+'…';
    action=btn(ic('Pin',fixed?'filled':'')+(fixed?'已固定':'固定'),'save',fixed?'取消固定标签页':'固定标签页','mc-doc-tool',fixed);
  }else if(tabs){
    text=short+'…';
    cls=s.large?' large-type':'';
    action=btn((s.large?ic('Minus'):ic('Plus'))+(s.large?'还原字号':'放大字号'),'type-size','','mc-doc-tool',!!s.large);
  }else{
    const image=id==='webcore'?!!s.picture:!s.picture;
    cls=image?' with-photo':'';
    if(image)text=scenePhoto([0,3,1][n]);
    else text=short+'…';
    action=btn(image?'查看摘要':'查看配图','illustrate','','mc-doc-tool',image);
  }
  const swap=content=>coverEdition(content,'next','切换文档，当前为'+topic,'mc-change');
  if(id==='vscode'){
    const tabs=label+'　×';
    const lines=coverChecklist[n].map((task,i)=>'<span>'+(s.format?(i?'☐ ':'☑ '):i?'- [ ] ':'- [x] ')+task+'</span>').join('');
    const tools=[ic('Files'),ic('Search'),ic('Grid2X2')].join('');
    return `<div class="mc-editor${cls}"><span aria-hidden="true">${tools}</span>
      <div class="mc-editor-files"><b>⌄　NOTES</b>${index.join('')}</div>
      <div>${swap(tabs)}${coverEdition(`<strong>${title}</strong>${lines}`,'preview','阅读'+title,'mc-go')}</div>
      ${btn((s.format?ic('Code'):ic('Eye'))+(s.format?'查看源码':'预览排版')+'　　Markdown','format','','mc-editor-status',!!s.format)}</div>`;
  }
  if(id==='notion'){
    const done=(state.checked?.[n]||[]).filter(Boolean).length;
    const page=coverEdition('<strong>'+title+'</strong>','preview','阅读'+title,'mc-go');
    return `<div class="mc-notepad">${swap('<span>'+topic+'</span><small>'+done+' / 2</small>')}${page}${action}
      <progress hidden value="${done}" max="2" aria-label="清单进度"></progress></div>`;
  }
  const chrome=tabs?swap('<i></i><span>fieldnotes.local</span>'):pin?swap('<i></i> 旅行空间'):'';
  const thumbnail=tabs?`<span class="mc-tab-photo" aria-hidden="true">${scenePhoto([0,3,1][n])}</span>`:'';
  const heading=`${thumbnail}<small>${label}</small><strong>${title}</strong>${text?'<span class="mc-excerpt">'+text+'</span>':''}`;
  return chrome+`<div class="mc-doc${cls}"><div>${index.join('')}</div><div>
    ${coverEdition(heading,'preview','阅读'+title,'mc-go')}${action}</div></div>`;
}

function readingCover(id,state){
  const k=state.n,wide=!!state.local?.wide,active=state.active;
  const next=t=>btn(t,'next','查看下一项','mc-change');
  const main=(html,hint)=>btn(html,'preview',hint,'mc-go',!!active);
  const layout=(html,hint)=>btn(html,'layout',hint,'reader-size',wide);
  if(id==='brutal-mono'){
    const {guests,roles}=instances.get(id);
    return `<div class="type-front mc-document" data-wide="${wide}">
     ${btn('<span>HACK / 24</span><span>'+roles[k]+'</span>','next','更换参会者，当前身份为'+roles[k],'mc-change')}
     ${main('<b>'+guests[k]+'</b>',guests[k]+'，切换字重')}
     ${layout('<span>字重 '+(active?'900':'700')+'</span><span>字距 '+(wide?'＋12%':'0%')+'</span>','调整字距')}</div>`;
  }
  if(id==='safari'){
    const [title,photo,,text]=instances.get(id).stories[k];
    return `<div class="reader-front mc-document front-trip" data-wide="${wide}" data-reader="${!!active}">
      <div class="reader-address">${main('aA','切换阅读模式')}${next('<span>field.example</span> →')}</div>
      <b>${title}</b>
      ${layout(active?'<span>'+text+'</span>':scenePhoto(photo),active?'切换阅读宽度':'切换照片宽度')}
      ${active?'':'<p>'+text+'</p>'}</div>`;
  }
  const [title,photo]=[['清晨的山谷','海边的家','旅行留言簿'][k],[0,1,12][k]];
  return `<div class="reader-front mc-document front-web" data-wide="${wide}">
    ${next('✧　山谷的住处　→')}
    ${main('<b>'+title+'</b>'+(active?'<span>欢迎来到山谷小站。</span>':''),'阅读留言')}
    ${layout(scenePhoto(photo),'切换相册尺寸')}</div>`;
}
