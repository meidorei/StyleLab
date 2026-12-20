// The prompts and replies are local examples drawn from this style's guide.
function coverPrompts(item,n){
  const id=item.id,title=assistantHeadlines[id],prompts=chatSeeds.slice(0,chatRooms.length);
  const send=(html,i,cls='')=>btn(html,i===n?'preview':'prompt-'+i,chatSeeds[i],cls+(i===n?' mc-go':''));
  if(id==='raycast'||id==='perplexity'){
    const command=id==='raycast';
    const signs=command?[ic('Palette'),ic('MessagesSquare'),ic('PanelsTopLeft')]:prompts.map((_,i)=>padNumber(i+1));
    return `<div class="mc-commands"><strong>${command?ic('Search'):''}${title}</strong>
      ${prompts.map((q,i)=>send(`<span>${signs[i]}</span>${q}${command&&i===n?'<kbd>↵</kbd>':ic('ArrowUpRight')}`,i)).join('')}</div>`;
  }
  if(id==='vzero'){
    const request=['设计一个主操作','排版两条消息','生成图片画廊'][n];
    return `<div class="mc-prompt-editor"><strong>${title}</strong>
      <div>${prompts.map((_,i)=>btn(['按钮','对话','画廊'][i],coverPick(item,i),'选择'+['按钮','对话','画廊'][i]+'示例','',i===n)).join('')}</div>
      ${btn(request+ic('ArrowUp'),'preview',request,'mc-go')}</div>`;
  }
  if(id==='ai-native'){
    return `<div class="mc-starter">${colorStrip(item)}<strong>${title}</strong>
      ${send(chatSeeds[n]+ic('ArrowUp'),n)}
      <div>${prompts.map((q,i)=>i===n?'':send(q,i)).join('')}</div></div>`;
  }
  const intro=ic('Asterisk');
  return `<div class="mc-welcome">${intro}<strong>${title}</strong>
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
  if(state.active)return coverReply(item,n,s);
  if(isAssistant(item))return coverPrompts(item,n);
  const [user,,question,reply]=chatRooms[n],channel=isChannel(id);
  const people=channel||id==='weui'||id==='acrylic';
  const list=people?`<div class="mc-peers">${chatRooms.map(([name,team],i)=>
    btn(channel?'# '+team:authorBadge(i)+name,coverPick(item,i),'打开'+(channel?team:name),'',n===i)).join('')}</div>`:'';
  const reaction=id==='soft-glow'||id==='discord'?btn(ic('Heart',state.likes?.[n]?'filled':''),'heart','赞这条消息','mc-react',!!state.likes?.[n]):'';
  const folded=id==='acrylic'&&s.fold;
  const preview=btn(reply,'preview','试着回复，'+reply,'mc-go');
  const folder=id==='acrylic'?btn(folded?ic('PanelLeftOpen'):ic('PanelLeftClose'),'contacts',folded?'展开联系人':'收起联系人','mc-contacts'):'';
  const attachment=id==='slack'?btn(artwork([0,1,14][n])+['首页提案','拍摄地点','封面草案'][n],'attach','查看附件示例','mc-attachment'):'';
  return `<div class="mc-chat">${id==='telegram'?chatSky:''}${folder}${folded?'':list}<div class="mc-threads">
    <div>${people&&!channel?'':authorBadge(n)}<span>${channel?'<b>'+user+'</b>':''}${question}</span>${reaction}</div>
    <div>${attachment}${preview}</div></div></div>`;
}
function coverReply(item,n,s){
  const alt=s.alt,ai=isAssistant(item);
  const [user,,,,reply]=chatRooms[n];
  const answer=ai?replyText(chatSeeds[n],item).split('。')[0]+'。':reply;
  if(item.id==='claude'){
    const short=['让主色指出下一步。','把同一人的话放在一起。','试试'+scenes[suggestedScene(item)][0]+'。'][n];
    return `<div class="mc-reply mc-draft">${coverEdition(ic('Asterisk')+'<span>'+chatSeeds[n]+'</span>','preview','回到提问')}
      ${btn('<span>'+(alt?short:answer)+'</span><b>'+ic('PencilLine')+(alt?'还原':'改短一点')+'</b>','variant','','mc-reply-sample',!!alt)}</div>`;
  }
  const message=item.id==='vzero'?['操作按钮','消息布局','图片画廊'][n]+' · 版本 '+(alt?'02':'01'):answer;
  const sample=ai?[
    alt?`<span class="mc-example-msg">取消</span><span class="mc-example-action">保存</span>`:
      `<span class="mc-example-action">${ic('Check')} 保存</span>`,
    `<span class="mc-example-msg">明早见</span><span class="mc-example-msg">好，九点见</span>`,
    `${artwork(0)}${artwork(1)}`
  ][n]:[
    '<b>周末出发</b>',ic('MapPin')+' 青园站 · 16:30',artwork(alt?0:1)+'<b>沿海的慢车</b>'
  ][n];
  const label=(ai?['加上取消按钮','调整对齐','换成列表']:['放大标题','加入日程示例','换张封面'])[n];
  const undo=(ai?['只留主操作','还原对齐','换成分栏']:['缩小标题','移出日程示例','换张封面'])[n];
  const bubble=(ai?ic('Sparkles'):authorBadge(n))+'<span>'+message+'</span>';
  return `<div class="mc-reply">${coverEdition(bubble,'preview','返回'+(ai?'提问':user+'的消息'))}
    <button type="button" class="mc-reply-sample" data-act="variant" data-kind="${ai?'ai':'peer'}-${n}" data-alt="${!!alt}"
      aria-label="${alt?undo:label}" aria-pressed="${!!alt}">${sample}${!ai&&n===1&&alt?ic('CalendarCheck'):''}
      <span class="mc-reply-hint">${alt?undo:label}</span></button></div>`;
}
function coverPromptKeys(api,e){
  const options=api.all('.mc-commands button'),i=options.indexOf(e.target);
  if(i<0)return;
  const step={ArrowUp:-1,ArrowDown:1,Home:-i,End:options.length-i-1}[e.key];
  if(step==null)return;
  e.preventDefault();
  options[(i+step+options.length)%options.length].focus({preventScroll:true});
}

function coverNotebook(item,n,state){
  const id=item.id,s=state.local||{},[topic,title,body]=noteSeeds[n];
  const code=['vscode','brutal-mono'].includes(id);
  const checklist=id==='notion'||id==='notepaper';
  const tabs=id==='safari',pin=id==='arc',plain=id==='paper-warm';
  const file=code||id==='webcore'?ic('FileCode'):ic('FileText');
  const nav=noteSeeds.map(([name],i)=>{
    const sign=pin&&state.saved?.[i]?ic('Pin'):tabs?'':file;
    return btn(sign+name,coverPick(item,i),'预览'+name,'',i===n);
  });
  const index=pin?nav.filter((_,i)=>state.saved?.[i]).concat(nav.filter((_,i)=>!state.saved?.[i])):nav;
  const short=body.split(/[，。、]/)[0];
  let label=topic,text='',action='',cls='';
  if(checklist){
    const tasks=[['拍下日出','记录色温'],['检查电池','带上镜头'],['调整栏宽','写好图注']][n];
    const checked=state.checked?.[n]||[];
    const count=checked.filter(Boolean).length;
    label=topic+'　'+count+'/'+tasks.length;
    if(id==='notion')label+=`<progress value="${count}" max="${tasks.length}" aria-label="清单进度"></progress>`;
    action=`<div class="mc-checklist">${tasks.map((name,i)=>btn(
      (checked[i]?ic('SquareCheck'):ic('Square'))+'<span>'+name+'</span>','tick-'+i,name,'',!!checked[i])).join('')}</div>`;
  }else if(code){
    label=topic+'.md';
    const raw=id==='vscode'?!s.format:!!s.format;
    cls=raw?' is-raw':'';
    text=raw?'**'+short+'**':short+'…';
    action=btn((raw?ic('Eye'):ic('Code'))+(raw?'预览排版':'查看源码'),'format','','mc-doc-tool');
  }else if(id==='minimal-mono'||id==='aero-glass'){
    text=s.focus||id==='aero-glass'?scenePhoto([0,3,1][n]):short+'…';
    cls=(s.focus||id==='aero-glass'?' with-photo':'')+(s.focus?' full-width':'');
    action=btn(s.focus?ic('Minimize2')+' 还原窗口':ic('Maximize2')+' 专注阅读','concentrate','','mc-doc-tool',!!s.focus);
  }else if(pin){
    const fixed=!!state.saved?.[n];
    text=short+'…';
    action=btn(ic('Pin',fixed?'filled':'')+(fixed?'取消固定':'固定标签页'),'save','','mc-doc-tool',fixed);
  }else if(tabs||plain){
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
  const thumbnail=tabs?`<span class="mc-tab-photo" aria-hidden="true">${scenePhoto([0,3,1][n])}</span>`:'';
  const heading=`${thumbnail}<small>${label}</small><strong>${title}</strong>${text?'<span class="mc-excerpt">'+text+'</span>':''}`;
  return `<div class="mc-doc${cls}"><div>${index.join('')}</div><div>
    ${coverEdition(heading,'preview','阅读'+title,'mc-go')}${action}</div></div>`;
}
