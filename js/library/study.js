// Style guides use the live studio page. Only the view and annotations are local.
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
function studyBrief(item){
  const {lead,notes,caution,other,transfer}=styleNotes.get(item.id);
  return [
    '为「'+scenes[item.design.scene][0]+'」设计一套适配桌面与手机的「'+item.zh+' / '+item.en+'」界面。'+lead,
    ...notes.map(({label,text},i)=>padNumber(i+1)+'　'+label+'\n'+text),
    '细节检查\n'+caution,
    '场景配色\n'+item.design.colors.map((c,i)=>roleNames[i]+' '+c).join('、')+'。',
    ...typographyBrief(item),
    '操作流程\n'+scenes[item.design.scene][2]+'保留键盘焦点、禁用反馈与减少动态效果的支持。',
    '应用到'+scenes[other][0]+'时，'+transfer
  ].join('\n\n');
}
function studyApplication(item,scene){
  const guide=styleNotes.get(item.id);
  if(scene===item.design.scene)return guide.lead;
  if(scene===guide.other)return guide.transfer;
  return item.desc;
}
function studySummary(item){
  const {notes,caution}=styleNotes.get(item.id);
  return `<details class="study-summary"><summary>${scenes[item.design.scene][0]}的设计拆解 ${ic('ChevronDown')}</summary>
   <dl>${notes.map(n=>`<div><dt>${n.label}</dt><dd>${n.text}</dd></div>`).join('')}</dl>
   <p>${caution}</p></details>`;
}
function studyNav(item){
  return `<div class="study-nav" role="group" aria-label="风格指南章节">
    <button data-jump="case" aria-current="location">应用实例</button>
    <button data-jump="points">设计拆解</button>
    <button data-jump="spec">设计参数</button>
    <button data-jump="cover">封面细节</button>
  </div><div class="study-save">${pin(item.id)}${fav(item.id)}</div>`;
}
function studyPoints(item){
  const {notes,caution}=styleNotes.get(item.id);
  const back=studyReturnLabels[item.design.scene];
  return `<div class="study-points" data-chapter="points" tabindex="-1">
    <div class="study-points-title"><h3>设计拆解</h3><span>点选条目，在界面中定位</span></div>
    ${back?`<div class="study-return" hidden><button data-study-return>${ic('ArrowLeft')}${back}</button><span>继续查看标注</span></div>`:''}
    ${notes.map(({label,text},i)=>`<button data-point="${i}" aria-pressed="false" aria-label="定位${label}。${text}">
      <span>${padNumber(i+1)}</span><span><b>${label}${ic('Scan')}</b>${text}</span></button>`).join('')}
    <div class="study-caution">${ic('Lightbulb')}<p>${caution}</p></div>
  </div>`;
}
function studyPreview(item){
  const [name,icon,tip]=scenes[item.design.scene];
  return `<div class="study-preview">
   <div class="study-tools"><strong>${ic(icon)}${name}</strong>
    <div class="study-width">
     ${iconAction('Monitor','宽屏查看','data-study-width="wide"',true)}
     ${iconAction('Smartphone','手机宽度','data-study-width="narrow"',false)}
    </div>
    <button data-experience="${item.id}">在实验室中打开${ic('ArrowUpRight')}</button>
   </div>
   <div class="lab-window study-stage">${productHTML()}</div>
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
function studyPage(item){
  const {id,zh,en,design}=item,entry=styleNotes.get(id);
  return `<div class="study-body">
   <div class="motion-preference" hidden></div>
   <section class="study-case" data-chapter="case" tabindex="-1" aria-labelledby="example-title">
     <div class="study-heading">
      <h2 id="example-title">${zh}</h2><span lang="en">${en}</span>
      <p>${entry.lead}</p>
     </div>
     ${studyPreview(item)}${studyPoints(item)}
   </section>
   <section class="study-section" data-chapter="spec" tabindex="-1" aria-label="设计参数">
    <div class="study-row"><h3>设计参数</h3><button class="action" data-brief="${id}">${ic('Copy')}复制设计提示词</button></div>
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
      <button class="action try-lab" data-use-theme="${id}">${ic('ListChecks')}应用到任务工作台</button>
      ${iconAction('Link','复制风格链接','data-study-link')}
     </div>
     ${sourceLinks(item,true)}
    </div>
   </section>
  </div>`;
}
function coverHint(item){
  const {scene,treatment}=item.design;
  if(scene==='feed'&&treatment==='tiles')return '点选任意照片，查看这张照片的作者、正文和讨论。右上角可以换一组照片。';
  if(scene==='notes')return '点选文件名，观察选中标记和正文如何变化。点击编辑可继续写这篇文档。';
  if(scene==='tasks')return '点选一条任务，查看说明、调整阶段或添加备注。右上角可以换一组任务。';
  if(scene==='chat')return isAssistant(item)?'切换话题，点选问题，查看这个风格的设计建议。':'用右上角切换会话，点选回复气泡，打开完整对话。';
  const subjects={journal:'篇目',books:'书籍',shop:'商品',tickets:'展览',sound:'歌曲',cinema:'短片',
    feed:'动态',canvas:'图形',report:'指标',wallet:'账户',guide:'路线',home:'房间',quiz:'题目'};
  return '用封面右上角的按钮切换'+subjects[item.design.scene]+'，观察内容变化时哪些位置保持不动。点击主按钮可进入组合实验室。';
}

function studyPosition(){
  return {scroll:detail.scrollTop,compact:$('.study-stage',detail).classList.contains('device'),
    point:$('[data-point][aria-pressed=true]',detail)?.dataset.point,
    layout:studyLayout,large:detail.classList.contains('large'),
    step:Number($('.study-cover .sc',detail).dataset.step)};
}
function beginStudy(item,origin,resume){
  studyItem=item;
  const {scene,original}=item.design;
  if(scene==='tasks'){studyLayout=resume?.layout||'';return}
  if(resume)return;
  const step=original&&item.id!=='editorial'?0:coverStep(origin);
  const state=session(scene);
  // Reopen the relevant page without discarding an edited poster or an existing ticket.
  if(scene==='canvas'&&state.edited&&!step)return;
  if(scene==='quiz'&&state.n>=rounds.length)products.get(scene).act(state,'restart');
  if(scene==='tickets'&&state.theme===item.id&&state.plans[state.show].ticket&&!step)return;
  selectPreview(item,previewIndex(item,step),step);
}
function endStudy(keepPlaying=false){
  if(!studyItem)return;
  studyResize.disconnect();
  stopProduct();
  const scene=activeScene();
  if(!keepPlaying&&['sound','cinema'].includes(scene))session().run=false;
  if(scene==='tasks')labState.pending=null;
  studyItem=null;
}
const typeSamples={
  wallet:['余额','.pd-wallet strong'],report:['指标','.pd-totals strong'],home:['亮度','.pd-level'],
  shop:['商品名','.shop-feature h3,.shop-thumb b,.shop-picks b,.shop-line b'],journal:['篇名','.pd-story h2'],books:['书名','.pd-cover strong'],
  tickets:['展名','.pd-stack h2'],sound:['曲名','.pd-player h2'],cinema:['片名','.pd-viewfinder strong'],
  notes:['文档标题','.doc-title,.doc-readable h2'],tasks:['工作区标题','.task-heading h3'],
  feed:['动态标题','.post-words h3,.post-tile b'],chat:['对话标题','.pd-empty h2,.pd-name b'],
  guide:['行程时长','.pd-guide strong'],quiz:['题干','.pd-quiz h3'],canvas:['工具栏标题','.pd-name b']
};
// The specimen uses fixed copy so a private entry or a hidden balance never leaks into the guide.
const typeDetails={
  wallet:['¥8,620','流水名称','.pd-ledger-label b','咖啡与面包','流水日期','.pd-ledger-label small','06.18 · 餐饮'],
  report:['38,250','每日读数','.pd-day','06.18　4,820','表格数字','.pd-rows .pd-cell','2,756'],
  home:['68%','设备名称','.device-switch span','循环扇','工作状态','.device-switch small','送风中'],
  shop:['圆桌灯','商品说明','.shop-feature p,.shop-empty p,.shop-purchased small','柔光落在书页上。','标价','.shop-feature strong,.shop-total b,.shop-thumb>span:last-child,.shop-picks small','¥369'],
  journal:['Alpine','手记正文','.pd-story p,.pd-index-text>span','第一道光越过山脊。','图片注释','.pd-photo figcaption,.pd-index-text small','Fig. 03　北山'],
  books:['山间来信','阅读正文','.pd-reader p,.pd-book-ref>span,.pd-volume>b','去看一场山间的雨。','章节信息','.pd-reader small,.pd-volume>small,.pd-book-ref small','闻山 · 第 2 章'],
  tickets:['形与形之间','展览介绍','.pd-exhibit-blurb','一张纸的旅行。','场次','.pd-admit b,[data-op=time]','16:30'],
  sound:['Cosmos','演奏者','.pd-player>p','向晚 · 卧室录音集','时间码','.pd-time','01:28'],
  cinema:['追光列车','画面字幕','.pd-subtitle','第一束晨光','时间码','.pd-time','00:12'],
  notes:['山间的微光','正文','.doc-content,.doc-readable p','旅途从清晨五点开始。','文档路径','.doc-path','笔记 / 第一期'],
  tasks:['产品计划','任务名称','.task-name,.task-info h4','绘制导航与搜索原型','进度','.task-progress','已完成 2 / 5'],
  feed:['窗边一角','动态正文','.post-words p,.post-tile b,.post-pick b','借一扇窗看庭院。','作者信息','.pd-post small,.post-credit,.post-discover small','小禾 · 10 分钟前'],
  chat:['设计手记','消息正文','.chat-line.theirs .chat-paragraph,.chat-line.theirs>span:not(:has(.chat-paragraph)),.chat-scroll .pd-empty p','试试这组暖色。','辅助信息','.chat-window>small','今天 10:30'],
  guide:['约 9 分钟','目的地','.pd-stops b,.pd-trip b','南山书局','地址','.pd-stops small,.pd-route-label,.pd-arrived p','春日巷 42 号'],
  quiz:['设计小课','选项','.quiz-option span,.pd-review summary b','文字与背景的对比度','题号','.pd-quiz-art b,.pd-review small','02 / 04'],
  canvas:['Forma','属性名称','.pd-inspector b','色彩组合','参数值','.pd-inspector output','96%']
};
const measuredSamples=new WeakMap();
function sceneHeading(app){
  const reading=activeScene()==='books'&&$('.pd-reader',app);
  const [name,selector]=reading?['章节标题','.pd-reader h3']:typeSamples[activeScene()];
  const target=$(selector,app);
  return target?[name,target]:['标题',$('h2,h3,.pd-name b',app)||app];
}
function typeRoles(app,[name,headline]){
  const [sample,body,content,copy,meta,caption,detailText]=typeDetails[activeScene()];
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
// Share only the text roles and CSS measurements. Never include user content in the copied brief.
function typographyBrief(item){
  if(currentStyle()?.id!==item.id)return [];
  const host=productHost(),app=$('.pd-app,.task-page',host);
  if(!app?.clientWidth)return [];
  const width=$('.product-shell,.task-product',host).clientWidth;
  const families=new Map(),specs=typeRoles(app,sceneHeading(app));
  const rows=specs.map(({role,size,weight,lineHeight,family})=>{
    if(!families.has(family))families.set(family,[]);
    families.get(family).push(role);
    return `${role}　${size}px，字重 ${weight}，${lineHeight}`;
  });
  for(const [family,roles] of families)rows.push(roles.join('、')+'字体顺序　'+family);
  return ['排版参考（实例宽度 '+width+'px）\n'+rows.join('\n')];
}
function measureType(app,heading){
  const grid=$('.study-type-grid',detail);
  const html=typeRoles(app,heading).map(({role,type,family,text,size,weight,lineHeight})=>{
    return `<div class="study-type" data-declarations="${esc(type)}">
      <div><b>${role}</b><span>${size}px · ${weight} · ${lineHeight}</span></div>
      <p style="${esc(type)}">${text}</p>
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
      <summary>${scenes[studyItem.design.scene][0]}的设计要点</summary>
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
  caption.dataset.currentPoint=point;
  caption.innerHTML=note?`<b>${padNumber(+point+1)}　${note.label}</b><span>${note.text}</span>${iconAction('X','关闭定位','data-dismiss-point')}`:
    ic('MousePointerClick')+'<span>'+scenes[activeScene()][2]+'</span>';
}
function highlightPoint(button){
  const active=button&&button.getAttribute('aria-pressed')!=='true';
  $$('[data-point]',detail).forEach(el=>el.setAttribute('aria-pressed',String(!!active&&el===button)));
  syncAnnotations();
  if(!active)return;
  const target=studyTarget(+button.dataset.point),rect=target.getBoundingClientRect();
  const head=$('.dialog-top',detail).getBoundingClientRect(),bottom=detail.getBoundingClientRect().bottom;
  if(rect.top<head.bottom+8||rect.bottom>bottom-8){
    target.scrollIntoView({block:'center',behavior:softMotion.matches?'instant':'smooth'});
  }
}
function syncStudyChapter(){
  if(!studyItem)return;
  const top=$('.dialog-top',detail).getBoundingClientRect().bottom+36;
  const sections=$$('[data-chapter]',detail).filter(el=>$('[data-jump="'+el.dataset.chapter+'"]',detail).getClientRects().length);
  if(!sections.length)return;
  const bottom=detail.scrollTop+detail.clientHeight>=detail.scrollHeight-3;
  const active=bottom?sections.at(-1):sections.filter(el=>el.getBoundingClientRect().top<=top).at(-1)||sections[0];
  for(const b of $$('[data-jump]',detail)){
    if(b.dataset.jump===active.dataset.chapter)b.setAttribute('aria-current','location');
    else b.removeAttribute('aria-current');
  }
}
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
  mountProduct();measureRecipe();syncAnnotations();
  studyResize.observe(stage);studyResize.observe($('.study-surface',detail));
  if(resume){
    // The example above can change height after opening a post or expanding a task.
    if(resume.coverTop!=null)detail.scrollTop+=$('.study-cover',detail).getBoundingClientRect().top-resume.coverTop;
    else detail.scrollTop=resume.scroll;
  }
  syncStudyChapter();
}
$('#detail').addEventListener('scroll',syncStudyChapter,{passive:true});
$('#detail').addEventListener('scroll',event=>{
  if(!studyItem||event.target===detail)return;
  const stage=event.target.closest('.study-stage');
  if(stage&&$('.study-mark',stage))positionMarker(stage);
},{capture:true,passive:true});
$('#detail').addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!studyItem||!button)return;
  const a=button.dataset;
  if(a.jump){
    const section=$('[data-chapter="'+a.jump+'"]',detail);
    const y=section.getBoundingClientRect().top-$('.dialog-top',detail).getBoundingClientRect().bottom;
    detail.scrollTo({top:a.jump==='case'?0:detail.scrollTop+y,behavior:softMotion.matches?'instant':'smooth'});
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
