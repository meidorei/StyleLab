const noteSeeds=[
  ['第一期选题','山间的微光','旅途从清晨五点开始。\n\n把镜头转向山脊，记录日出前后环境色温的变化。第二组照片聚焦山谷里的树和屋檐。\n\n收尾用一张横幅远景，给下一篇留一点空白。'],
  ['拍摄清单','出发之前','准备两组电池、35 毫米镜头和一本空白手册。\n\n在风景照片之外，留意那些只属于一个地方的细节。'],
  ['版式记录','纸上网格','试着让照片横跨六栏，再缩到四栏，给图注留出空间。\n\n为每张照片写一行注释，把拍摄的声音也留下来。']
];
const noteName=(doc,i)=>(i<3?doc[0]:doc[1]||'无标题');
const paragraphs=text=>text.split(/\n+/).filter(line=>line.trim());
function docLink(s,i,isCode,browser,design){
  const entry=s.docs[i],file=noteName(entry,i),current=i===s.index;
  const hint=i<noteSeeds.length?entry[1]:(paragraphs(entry[2])[0]||'新草稿');
  const symbol=design==='arc'&&s.pinned.includes(i)?'Pin':isCode?'FileCode':browser?'Globe':current?'BookOpen':'FileText';
  const marker=design==='cassette'?`<b class="doc-catalog" aria-hidden="true">${String(i+1).padStart(2,'0')}</b>`:ic(symbol);
  return control('doc',i,`${marker}<span>${esc(file)}</span>
    ${isCode||browser?'':'<em>'+esc(hint||'无标题')+'</em>'}`,'','打开'+file,current);
}
const notePlans=[
  ['MapPin','旅行手记','地点与天气\n\n沿途见闻\n\n下次想去的地方'],
  ['Camera','拍摄计划','拍摄地点与时间\n\n必拍镜头\n\n随身器材'],
  ['LayoutGrid','版式笔记','页面用途\n\n网格与间距\n\n标题和正文字体']
];
function noteStart(preview=false){
  const links=notePlans.map(([icon,name,body],i)=>control('template',i,
    `<span class="doc-sample">${ic(icon)}<i></i><i></i><i></i></span>
     <span>${name}<small>${body.split('\n')[0]}</small></span>`,'','套用'+name+'模板')).join('');
  return `<div class="doc-empty">
    <div class="pd-between"><b>${preview?'这页还没有正文':'从模板开始'}</b>
      ${preview?control('write','',ic('Pencil')+' 自由书写','pd-plain'):'<small>可直接输入正文</small>'}</div>
    <div class="doc-plans" role="group" aria-label="空白文档模板">${links}</div></div>`;
}
function readableNote(doc,numbered){
  const lines=paragraphs(doc[2]);
  const body=lines.map((text,i)=>`<p>${numbered?'<i>'+padNumber(i+1)+'</i>':''}${esc(text)}</p>`).join('');
  return `<div class="doc-readable"><h2>${esc(doc[1]||'无标题')}</h2>${body||noteStart(true)}</div>`;
}
// Wrapping must follow the live textarea. A paragraph keeps its number across
// soft wraps, empty lines and resizes. Only the gutter is painted.
function numberEditor(input,gutter){
  const handle=gutter.parentElement.querySelector('.doc-grip');
  const measure=()=>{
    // In code view the text and gutter inherit one type scale, including during a resize.
    if(input.closest('.is-code'))return;
    const style=getComputedStyle(input);
    for(const prop of ['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','tabSize','wordSpacing','textTransform','padding'])
      gutter.style[prop]=style[prop];
    gutter.style.width=handle?input.clientWidth+'px':'100%';
  };
  const scroll=()=>{
    gutter.style.transform='translateY('+-input.scrollTop+'px)';
    if(handle)locate();
  };
  const lines=()=>Array.from(gutter.children).filter(p=>p.textContent.trim()&&p.textContent!=='\u200b');
  const locate=()=>{
    const row=input.value.slice(0,input.selectionStart).split('\n').length-1;
    const p=gutter.children[row];
    handle.hidden=!p||!lines().includes(p);
    if(!handle.hidden){
      handle.style.top=(p.offsetTop-input.scrollTop)+'px';
      handle.setAttribute('aria-label','第 '+(lines().indexOf(p)+1)+' 段，回车选中，拖动或按上下键移动');
    }
    gutter.querySelector('.current')?.classList.remove('current');
    if(!handle.hidden)p.classList.add('current');
  };
  const fill=()=>{
    let n=0;
    gutter.innerHTML=input.value.split('\n').map(text=>
      `<p>${!handle&&text.trim()?'<i>'+padNumber(++n)+'</i>':''}<span>${esc(text)||'&#8203;'}</span></p>`).join('');
    measure();scroll();
  };
  fill();
  input.addEventListener('scroll',scroll);
  input.addEventListener('input',fill);
  const resize=new ResizeObserver(()=>{measure();if(handle)locate()});
  const detach=handle&&noteHandle(input,gutter,handle,lines,locate);
  resize.observe(input);
  return ()=>{
    resize.disconnect();
    detach?.();
    input.removeEventListener('input',fill);
    input.removeEventListener('scroll',scroll);
  };
}
// The mirror measures wrapped paragraphs. Reordering preserves blank lines and selection.
function noteHandle(input,gutter,handle,lines,locate){
  const events=new AbortController(),on=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
  const cursor=()=>input.value.slice(0,input.selectionStart).split('\n').length-1;
  let drag=null,skipClick=false;
  function select(row,focus=false){
    const text=input.value.split('\n');
    const at=text.slice(0,row).reduce((sum,v)=>sum+v.length+1,0);
    input.setSelectionRange(at,at+text[row].length);
    if(focus)input.focus({preventScroll:true});
    locate();
  }
  function relocate(from,to){
    const blocks=lines(),a=blocks.indexOf(from),b=blocks.indexOf(to);
    if(a<0||b<0||a===b)return;
    const text=input.value.split('\n'),index=blocks.map(p=>[...gutter.children].indexOf(p));
    const values=index.map(j=>text[j]);
    values.splice(b,0,values.splice(a,1)[0]);
    index.forEach((j,k)=>text[j]=values[k]);
    input.value=text.join('\n');
    input.dispatchEvent(new Event('input',{bubbles:true}));
    select(index[b]);
    const p=gutter.children[index[b]];
    if(p.offsetTop<input.scrollTop||p.offsetTop+28>input.scrollTop+input.clientHeight)input.scrollTop=p.offsetTop;
  }
  function cancel(){
    gutter.querySelector('.drop-before,.drop-after')?.classList.remove('drop-before','drop-after');
    handle.classList.remove('moving');
    drag=null;
  }
  on(input,'selectionchange',locate);
  on(input,'focus',locate);
  on(handle,'click',e=>{
    if(e.detail&&skipClick){skipClick=false;return}
    select(cursor(),true);
  });
  on(handle,'keydown',e=>{
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation();cancel();input.focus({preventScroll:true});return;
    }
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    const from=gutter.children[cursor()],order=lines();
    relocate(from,order[order.indexOf(from)+(e.key==='ArrowDown'?1:-1)]);
  });
  on(handle,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    handle.setPointerCapture(e.pointerId);
    skipClick=false;
    drag={id:e.pointerId,y:e.clientY,from:gutter.children[cursor()]};
  });
  on(handle,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId||!skipClick&&Math.abs(e.clientY-drag.y)<=4)return;
    skipClick=true;handle.classList.add('moving');
    const box=input.getBoundingClientRect();
    if(e.clientY<box.top+8)input.scrollTop-=10;
    if(e.clientY>box.bottom-8)input.scrollTop+=10;
    drag.to?.classList.remove('drop-before','drop-after');
    const order=lines(),distance=p=>{
      const rect=p.getBoundingClientRect();
      return Math.max(0,rect.top-e.clientY,e.clientY-rect.bottom);
    };
    drag.to=order.reduce((a,b)=>distance(a)<=distance(b)?a:b,drag.from);
    if(drag.to!==drag.from)drag.to.classList.add(order.indexOf(drag.to)<order.indexOf(drag.from)?'drop-before':'drop-after');
  });
  on(handle,'pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {from,to}=drag;
    cancel();if(to)relocate(from,to);
  });
  on(handle,'pointercancel',cancel);
  on(handle,'lostpointercapture',cancel);
  return ()=>events.abort();
}
// Each note keeps its own image, caption, column span and checklist.
const noteLength=text=>Array.from(text.replace(/\s/g,'')).length;
function noteFormat(i){
  const list=i===1?['电池 × 2','35 毫米镜头','空白手册']:[];
  return {
    photo:i===0||i===2,image:i===2?2:0,columns:i===2?4:6,captions:[],
    chooser:false,grid:i===2,checklist:i===1,adding:false,draft:'',
    list:list.map((name,n)=>({name,done:n===0}))
  };
}
function noteFigure(format,preview){
  const {image,columns,captions,grid,chooser}=format;
  const [, ,place,time,index]=fieldNotes[image],caption=captions[image]??journalCaptions[image];
  const select=chooser&&!preview?`<div class="doc-reel" role="group" aria-label="照片">
    ${fieldNotes.map(([,,,,photo],i)=>control('pickPhoto',i,artwork(photo)+(i===image?ic('Check'):''),'',journalCaptions[i],i===image)).join('')}
  </div>`:'';
  const toolbar=preview?'':`<div class="doc-frame-tools">
     ${control('pictures','',ic('Image')+' 换图','',chooser?'收起照片':'选择照片',chooser)}
     <div role="group" aria-label="照片跨栏">
       ${[3,4,6].map(n=>control('span',n,n+' 栏','','照片占 '+n+' 栏',n===columns)).join('')}
       ${glyphKey('grid','','Columns3','显示六栏网格',grid)}
     </div>
  </div>`;
  const text=preview?'<span class="doc-photo-label">'+esc(caption)+'</span>':`<input data-field="caption" maxlength="56" autocomplete="off" aria-label="照片图注" placeholder="写图注" value="${esc(caption)}">`;
  const meta=`<small><b>Fig. ${padNumber(image+1)}</b><span>${place} <time>${time}</time></span></small>`;
  return `<div class="doc-picture" data-columns="${columns}">${toolbar}${select}
     <figure style="--span:${columns}" class="${columns===6?'panorama':''}">
       ${artwork(index,'',true)}
       <figcaption>${meta}${text}</figcaption>
       ${grid&&!preview?'<span aria-hidden="true" class="doc-grid">'+fills(6,()=>'<i></i>')+'</span>':''}
     </figure>
    </div>`;
}
function noteList(format,preview){
  const {list,adding,draft}=format,total=list.length,done=list.filter(entry=>entry.done).length;
  const rows=list.map(({name,done},n)=>{
    const mark=`<i>${done?ic('Check'):''}</i>`;
    return `<li>${control('tick',n,mark+'<span>'+esc(name)+'</span>','',name,done)}
      ${adding&&!preview?glyphKey('removeLine',n,'X','移除'+name):''}</li>`;
  });
  const toggle=preview?'':control('lines','',ic(adding?'Check':'Plus')+(adding?'完成':'增减项目'),'','编辑清单项目',adding);
  const form=adding&&!preview?`<form data-form="list" class="doc-entry">
    <input data-field="line" name="line" placeholder="添加一项…" autocomplete="off" maxlength="64" required aria-label="新项目" value="${esc(draft)}">
    <button class="pd-primary" ${draft.trim()?'':'disabled'}>添加</button>
  </form>`:'';
  return `<section class="doc-pack">
    <div class="pd-between">
     <b>${total&&done===total?ic('CircleCheck')+'全部完成':'清单'}<small role="status" aria-label="完成进度">${done} / ${total}</small></b>${toggle}
    </div>
    <div class="doc-track" aria-hidden="true"><i style="width:${done/(total||1)*100}%"></i></div>
    ${total?'<ul>'+rows.join('')+'</ul>':!form?'<small>还没有项目，编辑时可以添加。</small>':''}
    ${adding&&!preview&&format.removed?control('undoLine','',ic('Undo2')+'撤销移除','doc-undo','撤销移除'+format.removed.entry.name):''}
    ${form}
   </section>`;
}
function noteCopy(doc,f){
  const text=doc.slice(1);
  if(f.photo){
    const caption=f.captions[f.image]??journalCaptions[f.image];
    if(caption)text.push('图注 · '+caption);
  }
  if(f.checklist&&f.list.length)text.push(f.list.map(({name,done})=>'- ['+(done?'x':' ')+'] '+name).join('\n'));
  return text.join('\n\n');
}
product('notes',{
  create:()=>({pinned:[],zoomText:false,source:false,docs:noteSeeds.map(arr=>arr.slice()),index:0,preview:false,format:noteSeeds.map((_,i)=>noteFormat(i))}),
  render(s,item){
    const doc=s.docs[s.index],isCode=['vscode','terminal','webcore','midnight','primer'].includes(item.id);
    const title=noteName(doc,s.index),format=s.format[s.index],{bold=false,numbered=false}=format;
    const tools=s.preview?'':glyphKey('image','','Image','插入照片',format.photo)+glyphKey('checklist','','ListChecks','插入清单',format.checklist);
    const browser=['safari','arc'].includes(item.id),pin=s.pinned.includes(s.index);
    const order=s.docs.map((_,i)=>i);
    if(item.id==='arc')order.sort((a,b)=>Number(s.pinned.includes(b))-Number(s.pinned.includes(a)));
    const sourceKey=control('source','',ic('Code')+(s.source?'返回文档':'查看源码'),'pd-plain','',s.source);
    const fileTool=s.source?sourceKey:item.id==='arc'?control('pinTab','',ic('Pin')+(pin?'取消固定':'固定标签'),'pd-plain','',pin):
      item.id==='safari'?control('enlarge','',s.zoomText?'恢复字号':'放大字号','pd-plain','',s.zoomText):
      ['vscode','brutal-mono','webcore'].includes(item.id)?sourceKey:'';
    const top=item.id==='safari'?'<div class="doc-url"><i></i><span>fieldnotes.local / '+padNumber(s.index+1)+'</span></div>':'';
    const raw=s.source?'<pre class="doc-markdown">'+esc('# '+noteCopy(doc,format))+'</pre>':'';
    const blocks=studyItem?.id==='notion'&&!numbered;
    const side=studyItem?.id==='vscode'&&!s.preview&&!raw;
    const preview=side?`<section class="doc-live"><small>${ic('Eye')}　实时预览</small><div>${doc[2].trim()?readableNote(doc,false):''}</div></section>`:'';
    return headbar(side?'编辑器':isCode?'Workspace':browser?'阅读空间':'手记',isCode?'SquareTerminal':browser?'Globe':'BookOpen',
      glyphKey('new','','FilePlus2','新建文档')+glyphKey('copy','','Copy','复制全文')+
      control('preview','',ic(s.preview?'Pencil':'Eye')+(s.preview?'编辑':'预览'),'pd-plain'))+
    top+`<div class="pd-docs ${side?'with-live':''} ${isCode?'is-code':''} ${browser?'is-web':''} ${item.id==='safari'&&s.zoomText?'large-reader':''}">
      <div class="doc-tree" role="group" aria-label="${browser?'我的标签页':'文档'}"><small>${browser?'我的标签页':'文档'} · ${s.docs.length}</small>${order.map(i=>docLink(s,i,isCode,browser,item.id)).join('')}</div>
      <section class="doc-pad ${s.preview?'is-preview':''} ${bold?'heavy-text':''} ${numbered?'line-numbers':''}">
        ${item.id==='vscode'?'<div class="doc-tab">'+ic('FileCode')+'<span>'+esc(title)+'.md</span></div>':''}
        <div class="pd-between"><small class="doc-path"><i>${browser?'本地手记':isCode?'notes':'个人空间'} / </i><span>${esc(title)}${isCode?'.md':''}</span></small>
          <div class="pd-row doc-tools">${tools}${glyphKey('bold','','Bold','正文加粗',bold)}${glyphKey('number','','ListOrdered','段落序号',numbered)}</div>
        </div>
        ${fileTool?'<div class="doc-context">'+fileTool+'</div>':''}
        ${raw|| (s.preview?readableNote(doc,numbered):
        `<input class="doc-title" data-field="title" aria-label="文档标题" maxlength="48" placeholder="无标题" value="${esc(doc[1])}">
         <div class="doc-editor${blocks?' has-blocks':''}">${numbered||blocks?'<div class="doc-readable doc-numbering" aria-hidden="true"></div>':''}
           <textarea class="doc-content" data-field="body" aria-label="文档正文" maxlength="3800" placeholder="从这里开始写…" spellcheck="false">${esc(doc[2]).replace(/^\n/,'\n\n')}</textarea>
           ${blocks?'<button type="button" class="doc-grip" aria-label="选中段落，拖动或按上下键移动" title="选中段落，拖动或按上下键移动">'+ic('GripVertical')+'</button>':''}
         </div><div class="doc-prompt"${doc[2].trim()?' hidden':''}>${doc[2].trim()?'':noteStart()}</div>`)}
        ${format.photo?noteFigure(format,s.preview):''}
        ${format.checklist?noteList(format,s.preview):''}
        <div class="pd-between doc-length"><small>${ic(s.preview?'Eye':isCode?'Code':'PenLine')}${s.preview?'预览':'编辑'} · 仅本次打开有效</small><small><b>${paragraphs(doc[2]).length}</b> 段　<span>${noteLength(doc[2])}</span> 字</small></div>
      </section>${preview}
    </div>`;
  },
  act(s,op,k){
    const f=s.format[s.index];
    if(op==='pinTab')toggleIn(s.pinned,s.index);
    if(op==='enlarge')s.zoomText=!s.zoomText;
    if(op==='source')s.source=!s.source;
    if(['doc','new','preview','write'].includes(op))s.source=false;
    if(op==='doc')s.index=+k;
    if(op==='image'){f.photo=!f.photo;f.chooser=f.photo;return f.photo?'pictures/':'image/'}
    if(op==='pictures')f.chooser=!f.chooser;
    if(op==='span')f.columns=+k;
    if(op==='grid')f.grid=!f.grid;
    if(op==='pickPhoto'){f.image=+k;f.chooser=false;return 'pictures/'}
    if(op==='checklist'){f.checklist=!f.checklist;f.adding=f.checklist&&!f.list.length;return f.adding?'field:line':f.checklist?'lines/':'checklist/'}
    if(op==='lines'){f.adding=!f.adding;if(f.adding)return 'field:line'}
    if(op==='tick')f.list[k].done=!f.list[k].done;
    if(op==='removeLine'){
      f.removed={n:+k,entry:f.list.splice(+k,1)[0]};
      return 'undoLine/';
    }
    if(op==='undoLine'){f.list.splice(f.removed.n,0,f.removed.entry);f.removed=null;return 'lines/'}
    if(op==='template'){
      const doc=s.docs[s.index],plan=notePlans[+k];
      if(doc[2].trim()||!plan)return false;
      if(!doc[1].trim())doc[1]=plan[1];
      doc[2]=plan[2];s.preview=false;
      f.numbered=true;
      if(+k===1&&!f.checklist){f.checklist=true;f.adding=!f.list.length}
      if(+k===2&&!f.photo){f.photo=true;f.grid=true}
      return 'field:body';
    }
    if(op==='new'){s.docs.push(['草稿 '+(s.docs.length-2),'','']);s.index=s.docs.length-1;s.format.push(noteFormat(s.index));s.preview=false;return 'field:title'}
    if(op==='preview')s.preview=!s.preview;
    if(op==='write'){s.preview=false;return 'field:body'}
    if(op==='bold'||op==='number'){
      if(op==='bold')f.bold=!f.bold;
      if(op==='number')f.numbered=!f.numbered;
    }
    if(op==='copy'){copyText(noteCopy(s.docs[s.index],f),'文档');return false}
  },
  submit(s,form,data){
    const name=data.get('line')?.trim();
    if(form!=='list'||!name)return false;
    const f=s.format[s.index];
    f.list.push({name,done:false});f.draft='';
    return 'field:line';
  },
  mount(s,root){
    const tree=$('.doc-tree',root),current=$('[aria-pressed=true]',tree);
    const reveal=()=>{
      const outer=tree.getBoundingClientRect(),inner=current.getBoundingClientRect();
      if(inner.bottom>outer.bottom)tree.scrollTop+=inner.bottom-outer.bottom+6;
      else if(inner.top<outer.top)tree.scrollTop+=inner.top-outer.top-6;
    };
    reveal();
    const resize=new ResizeObserver(reveal);
    resize.observe(tree);
    const gutter=$('.doc-numbering',root);
    const content=$('.doc-content',root),f=s.format[s.index];
    if(content&&f.selection){
      content.setSelectionRange(...f.selection);
      content.scrollTop=f.scroll;
    }
    const dispose=gutter&&numberEditor(content,gutter);
    return ()=>{
      if(content){
        f.selection=[content.selectionStart,content.selectionEnd,content.selectionDirection];
        f.scroll=content.scrollTop;
      }
      resize.disconnect();dispose?.();
    };
  },
  input(s,field,value,root){
    const f=s.format[s.index];
    if(field==='line'){
      f.draft=value;
      $('.doc-entry button',root).disabled=!value.trim();
      return;
    }
    if(field==='caption'){f.captions[f.image]=value;return}
    s.docs[s.index][field==='title'?1:2]=value;
    const live=$('.doc-live>div',root);
    if(live)live.innerHTML=s.docs[s.index][2].trim()?readableNote(s.docs[s.index],false):'';
    if(field==='body'){
      const prompt=$('.doc-prompt',root);
      prompt.hidden=!!value.trim();
      if(!prompt.hidden&&!prompt.childElementCount)prompt.innerHTML=noteStart();
      $('.doc-length span',root).textContent=noteLength(value);
      $('.doc-length b',root).textContent=paragraphs(value).length;
    }
    const hint=$('.doc-tree [aria-pressed=true] em',root);
    if(hint)hint.textContent=s.index<noteSeeds.length?(s.docs[s.index][1]||'无标题'):(paragraphs(s.docs[s.index][2])[0]||'新草稿');
    if(field==='title'&&s.index>=noteSeeds.length){
      const title=value||'无标题',file=title+($('.is-code',root)?'.md':'');
      const active=$('.doc-tree [aria-pressed=true]',root);
      active.title='打开'+title;active.setAttribute('aria-label','打开'+title);
      $('span',active).textContent=title;
      $$('.doc-path span,.doc-tab span',$('.pd-docs',root)).forEach(el=>el.textContent=file);
    }
  }
});
function posterSample(s,item){
  const content=`<span class="poster-mini">${posterSVG(s,item)}</span><span>成品预览 ${ic('Maximize2')}</span>`;
  return control('sample','',content,'poster-sample','放大海报预览');
}
function posterColors(s,item){
  const names=['原色','主色铺底','反色','对比色'],roles=['纸色','文字','图形','装饰'];
  const palettes=posterPalette(item),current=palettes[s.palette];
  const buttons=palettes.map(([paper,ink,figure,trim],i)=>
    control('color',i,`<i style="background:linear-gradient(115deg,${paper} 48%,${figure} 48% 70%,${trim} 70% 88%,${ink} 88%)">
      ${i===s.palette?'<span>'+ic('Check')+'</span>':''}</i>`,'','配色 '+(i+1)+' · '+names[i],s.palette===i)).join('');
  return `<div><div class="pd-between"><b>色彩组合</b><small>${names[s.palette]}</small></div>
    <div class="poster-colors" role="group" aria-label="选择配色">${buttons}</div>
    <div class="poster-stock"><div class="poster-inks">${current.map((hex,i)=>control('ink',i,`<i style="background:${hex}"></i><span><small>${roles[i]}</small>${hex.toUpperCase()}</span>`,'','复制'+roles[i]+' '+hex)).join('')}</div>${posterSample(s,item)}</div>
  </div>`;
}
function posterShapeTools(s){
  const symbols=[
    '<circle cx="10" cy="12" r="9" fill="currentColor"/><circle cx="16" cy="10" r="6.7" fill="var(--sheet)" stroke="currentColor"/>',
    '<path d="M2 21H22V16H17V11H12V6H7V2H2Z" fill="currentColor"/>',
    fills(3,i=>`<ellipse transform="rotate(${i*60} 12 12)" cx="12" cy="12" rx="10.6" ry="4.6" stroke="currentColor" stroke-width="1.6"/>`),
    fills(8,i=>`<ellipse transform="rotate(${i*45} 12 12)" cx="12" cy="5.9" rx="2.6" ry="4.65" fill="currentColor"/>`)
  ];
  return `<div class="poster-tools"><div class="pd-between"><b>图形</b>${glyphKey('visible','',s.visible?'Eye':'EyeOff',s.visible?'隐藏图形':'显示图形',s.visible)}</div>
    ${tabs('shape',posterChoices.map((name,i)=>sv('24 24',symbols[i])+name),s.shape,'图形')}</div>`;
}
function posterTitleControl(s,item){
  const type=posterTitleType(item,s.type);
  return `<div class="poster-title-field">
    <label><span class="pd-between">海报标题<small>${type.split(',')[0]}</small></span>
    <input data-field="title" style="font-family:${type}" value="${esc(s.title)}" maxlength="14" placeholder="FORM" aria-label="海报标题"></label>
    ${tabs('type',['随风格','黑体','宋体','等宽'],s.type,'标题字体')}
  </div>`;
}
function savePoster(s,item){
  const blob=new Blob([posterSVG(s,item)],{type:'image/svg+xml;charset=utf-8'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);
  link.download='StyleLab-'+item.id+'-poster.svg';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
function posterExtras(s,item){
  const {id}=item;
  if(id==='bauhaus')return '<div class="poster-snap">'+
    control('grid','',ic('Grid2X2')+' 构造线','', '切换构造线',!!s.grid)+
    control('quarter','',ic('RotateCw')+' 90°','','顺时针旋转 90 度')+'</div>';
  if(id==='maximal')return '<div class="poster-stickers">'+control('arrange','',ic('Shuffle')+' 重排贴纸')+
    control('decals','',ic('Layers')+(s.bare?' 加贴纸':' 隐藏贴纸'),'','',!s.bare)+'</div>';
  if(id==='spectrum'){
    const swatches=posterPalette(item).map((_,i)=>control('swatch',i,posterSVG({...s,palette:i},item),'','应用配色方案 '+(i+1),s.palette===i));
    return '<div class="poster-variants" role="group" aria-label="配色打样">'+swatches.join('')+'</div>';
  }
  return '';
}
product('canvas',{
  create:()=>({title:'FORMA',turn:0,scale:96,shape:0,palette:0,type:0,visible:true,proof:false}),
  render(s,item){
    const tools=glyphKey('proof','',s.proof?'Minimize2':'Maximize2',s.proof?'返回编辑':'预览成品',s.proof)+
      (s.proof?'':glyphKey('clear','','RotateCcw','还原画面'))+control('export','',ic('Download')+' 导出 SVG','pd-primary');
    const vector=item.id==='figma'&&s.visible&&!s.proof;
    const info=s.visible?`<small>${vector?'拖中心移动，拖边角缩放，拖花瓣旋转':'拖动图形旋转，滑杆可微调'}</small>`:
      control('restore','',`<span>${ic('EyeOff')}${posterChoices[s.shape]}已隐藏</span><b>显示图形 ${ic('Eye')}</b>`,'poster-show');
    const board=`<div class="pd-board"><div class="poster-paper"${vector?' tabindex="0" role="group" aria-label="图形选区，方向键移动，按住 Shift 加速，Home 居中"':''}>${posterSVG(s,item,!s.proof)}</div>
      ${s.proof?'':posterExtras(s,item)}
      ${s.proof?control(s.proof==='sample'?'adjust':'edit','',ic('PenTool')+' 返回编辑','pd-plain poster-return'):info}</div>`;
    const header=headbar(({bauhaus:'构成实验',spectrum:'配色打样',maximal:'贴纸拼贴',figma:'图层属性'})[item.id]||'Forma','PenTool',tools,s.proof?'成品预览':'');
    if(s.proof)return header+`<div class="poster-proof">${board}</div>`;
    return header+`<div class="pd-editor">${board}
      <div class="pd-stack pd-inspector">
        ${posterTitleControl(s,item)}
        ${posterShapeTools(s)}
        ${posterColors(s,item)}
        ${[['scale','缩放',45,100,'%'],['turn','旋转',-180,180,'°']].map(([key,title,min,max,unit])=>`<label><span class="pd-between">${title}<output><span data-out="${key}">${s[key]}</span>${unit}</output></span>${styledRange(key,title,s[key],min,max,unit)}</label>`).join('')}
      </div></div>`;
  },
  act(s,op,k,item){
    if(op==='ink'){copyText(posterPalette(item)[s.palette][+k].toUpperCase(),'色值');return false}
    if(op==='sample'){s.proof='sample';return 'adjust/'}
    if(op==='adjust'){s.proof=false;return 'sample/'}
    if(op==='proof'||op==='edit'){s.proof=!s.proof;return 'proof/'}
    if(op!=='export')s.edited=op!=='clear';
    if(op==='type')s.type=+k;
    if(op==='shape'){s.shape=+k;s.visible=true}
    if(op==='visible')s.visible=!s.visible;
    if(op==='restore'){s.visible=true;return 'visible/'}
    if(op==='color'||op==='swatch')s.palette=+k;
    if(op==='arrange'){s.bare=false;s.stickers=((s.stickers||0)+1)%3}
    if(op==='decals')s.bare=!s.bare;
    if(op==='grid')s.grid=!s.grid;
    if(op==='quarter')s.turn=s.turn>90?s.turn-270:s.turn+90;
    if(op==='clear')Object.assign(s,initialProduct('canvas'),{bare:false,stickers:0,grid:false,dx:0,dy:0});
    if(op==='export'){savePoster(s,item);return false}
  },
  mount(s,root){
    if(s.proof||!s.visible)return;
    const board=$('.poster-paper',root);
    const item=currentStyle(),vector=item.id==='figma';
    const offset=()=>vector?vectorOffset(s.scale,s.dx,s.dy):{dx:0,dy:0};
    function position(x,y){
      Object.assign(s,vectorOffset(s.scale,x,y),{edited:true});
      board.innerHTML=posterSVG(s,item,true);
      $('.poster-mini',root).innerHTML=posterSVG(s,item);
    }
    function nudge(e){
      if(e.ctrlKey||e.altKey||e.metaKey)return;
      const {dx,dy}=offset(),step=e.shiftKey?10:1;
      const by={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step],Home:[-dx,-dy]}[e.key];
      if(!by)return;
      e.preventDefault();e.stopPropagation();
      position(dx+by[0],dy+by[1]);
    }
    let drag;
    function start(e){
      const handle=e.target.closest('[data-transform]');
      if(!handle||e.button!==0||drag)return;
      const matrix=$('svg',board).getScreenCTM().inverse();
      const {dx,dy}=offset();
      const point=evt=>{
        const pos=new DOMPoint(evt.clientX,evt.clientY).matrixTransform(matrix);
        return {x:pos.x-200-dx,y:pos.y-219-dy};
      };
      const {x,y}=point(e),radius=Math.hypot(x,y);
      const field=handle.dataset.transform;
      if(radius<9&&field!=='move')return;
      drag={id:e.pointerId,field,point,radius,angle:Math.atan2(y,x),value:s[field],x,y,dx,dy};
      board.setPointerCapture(e.pointerId);
      board.dataset.drag=field;
      e.preventDefault();
    }
    function move(e){
      if(drag?.id!==e.pointerId)return;
      const {point,field,radius,angle,value}=drag,{x,y}=point(e);
      if(field==='move')return position(drag.dx+x-drag.x,drag.dy+y-drag.y);
      if(field==='turn'&&Math.hypot(x,y)<9)return;
      const degrees=value+(Math.atan2(y,x)-angle)*180/Math.PI;
      const amount=field==='turn'?(degrees+900)%360-180:value*Math.hypot(x,y)/radius;
      const input=$('[data-field="'+field+'"]',root);
      input.value=Math.round(amount);
      if(+input.value!==s[field])input.dispatchEvent(new Event('input',{bubbles:true}));
    }
    function end(e){
      if(drag?.id!==e.pointerId)return;
      if(drag.field==='move'&&e.type!=='pointerup')position(drag.dx,drag.dy);
      drag=null;delete board.dataset.drag;
    }
    if(vector)board.addEventListener('keydown',nudge);
    board.addEventListener('pointerdown',start);
    board.addEventListener('pointermove',move);
    board.addEventListener('pointerup',end);
    board.addEventListener('pointercancel',end);
    board.addEventListener('lostpointercapture',end);
    return ()=>{
      if(drag&&board.hasPointerCapture(drag.id))board.releasePointerCapture(drag.id);
      board.removeEventListener('keydown',nudge);
      board.removeEventListener('pointerdown',start);
      board.removeEventListener('pointermove',move);
      board.removeEventListener('pointerup',end);
      board.removeEventListener('pointercancel',end);
      board.removeEventListener('lostpointercapture',end);
    };
  },
  input(s,field,value,root,item){
    s.edited=true;
    s[field]=field==='title'?value:+value;
    if(field==='scale'&&item.id==='figma')Object.assign(s,vectorOffset(s.scale,s.dx,s.dy));
    if(field!=='title'){
      $('[data-out="'+field+'"]',root).textContent=value;
      syncRange($('[data-field="'+field+'"]',root));
    }
    $('.poster-paper',root).innerHTML=posterSVG(s,item,true);
    $('.poster-mini',root).innerHTML=posterSVG(s,item);
    $$('.poster-variants button',root).forEach((node,i)=>node.innerHTML=posterSVG({...s,palette:i},item));
  }
});
