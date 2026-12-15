const noteSeeds=[
  ['第一期选题','山间的微光','旅途从清晨五点开始。\n\n把镜头转向山脊，记录日出前后环境色温的变化。第二组照片聚焦山谷里的树和屋檐。\n\n收尾用一张横幅远景，给下一篇留一点空白。'],
  ['拍摄清单','出发之前','准备两组电池、35 毫米镜头和一本空白手册。\n\n在风景照片之外，留意那些只属于一个地方的细节。'],
  ['版式记录','纸上网格','以六栏网格作为起点，跨栏排布图片和标题。\n\n为每张照片写一行注释，把拍摄的声音也留下来。']
];
product('notes',{
  create:()=>({docs:noteSeeds.map(arr=>arr.slice()),index:0,preview:false,bold:false,numbered:false}),
  render(s,item){
    const doc=s.docs[s.index],isCode=['vscode','terminal','webcore','minimal-mono'].includes(item.id);
    const browser=['safari','arc'].includes(item.id);
    return headbar(isCode?'Workspace':browser?'阅读空间':'手记',isCode?'SquareTerminal':browser?'Globe':'BookOpen',
      glyphKey('new','','FilePlus2','新建文档')+glyphKey('copy','','Copy','复制全文')+
      control('preview','',ic(s.preview?'Pencil':'Eye')+(s.preview?'编辑':'预览'),'pd-plain'))+
    `<div class="pd-docs ${isCode?'is-code':''} ${browser?'is-web':''}">
      <div class="doc-tree"><small>${browser?'我的标签页':'文档'} · ${s.docs.length}</small>${s.docs.map(([n,title],i)=>control('doc',i,ic(isCode?'FileCode':'FileText')+'<span>'+esc(i<3?n:title||'无标题')+(isCode?'.md':'')+'</span>','','打开'+esc(n),s.index===i)).join('')}</div>
      <section class="doc-pad ${s.bold?'heavy-text':''} ${s.numbered?'line-numbers':''}">
        <div class="pd-between"><small>${browser?'local / journal / '+(s.index+1):isCode?'notes / 0'+(s.index+1)+'.md':'个人空间 / '+esc(doc[0])}</small>
          <div class="pd-row">${glyphKey('bold','','Bold','正文加粗',s.bold)}${glyphKey('number','','ListOrdered','段落序号',s.numbered)}</div>
        </div>
        ${s.preview?`<div class="doc-readable"><h2>${esc(doc[1]||'无标题')}</h2>${doc[2].split(/\n+/).map((p,i)=>'<p>'+(s.numbered?padNumber(i+1)+'　':'')+esc(p)+'</p>').join('')}</div>`:
        `<input class="doc-title" data-field="title" aria-label="文档标题" maxlength="48" placeholder="无标题" value="${esc(doc[1])}">
         <textarea class="doc-content" data-field="body" aria-label="文档正文" maxlength="3800" placeholder="从这里开始写…" spellcheck="false">${esc(doc[2])}</textarea>`}
        <div class="pd-between doc-length"><small>本次预览保留修改</small><small><span>${doc[2].length}</span> 字</small></div>
      </section>
    </div>`;
  },
  act(s,op,k){
    if(op==='doc')s.index=+k;
    if(op==='new'){s.docs.push(['草稿 '+(s.docs.length-2),'','']);s.index=s.docs.length-1;s.preview=false;return 'field:title'}
    if(op==='preview')s.preview=!s.preview;
    if(op==='bold')s.bold=!s.bold;
    if(op==='number'){s.numbered=!s.numbered;s.preview=true}
    if(op==='copy'){copyText(s.docs[s.index].slice(1).join('\n\n'),'文档');return false}
  },
  input(s,field,value,root){
    s.docs[s.index][field==='title'?1:2]=value;
    if(field==='body')$('.doc-length span',root).textContent=value.length;
    if(field==='title'&&s.index>=3)$('.doc-tree [aria-pressed=true] span',root).textContent=value||'无标题';
  }
});
const posterChoices=['日蚀','阶梯','轨道','花序'];
function posterSVG(s,item){
  const colors=item.design.colors;
  const [paper,ink,figure,trim]=[
    [colors[1],colors[2],colors[3],colors[4]],[colors[3],overColor(colors[3]),colors[4],colors[2]],
    [colors[2],colors[1],colors[4],colors[3]],['#ffecb2','#10100e','#df3729','#144eb4']
  ][s.palette];
  const images=[
    `<circle r="136" fill="${figure}"/><path d="M0-136a136 136 0 0 1 0 272Z" fill="${trim}"/><circle r="67" cy="-20" fill="${ink}"/>`,
    fills(6,i=>`<path d="M-145 ${130-i*40} H${131-i*41} v-42 H-145Z" fill="${[figure,trim,ink][i%3]}"/>`),
    fills(9,i=>`<ellipse rx="148" ry="49" transform="rotate(${i*20})" stroke="${i%3===0?trim:ink}" stroke-width="3" fill="none"/>`)+`<circle r="39" fill="${figure}"/>`,
    fills(12,i=>`<ellipse ry="72" rx="33" cy="-71" transform="rotate(${i*30})" fill="${i%2?figure:trim}" stroke="${ink}" stroke-width="2"/>`)+`<circle r="42" fill="${paper}" stroke="${ink}" stroke-width="3"/>`
  ];
  const title=s.title.trim()||'FORM';
  const units=[...title].reduce((n,c)=>n+(/[^\x00-\x7F]/.test(c)?1:.72),0);
  const size=Math.min(90,339/Math.max(units,1));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 510" width="400" height="510" role="img" aria-label="${esc(title)} · ${posterChoices[s.shape]}">
    <rect width="400" height="510" fill="${paper}"/>
    <g fill="${ink}" font-family="Arial, Microsoft YaHei, sans-serif" font-weight="700">
      <text x="24" y="39" font-size="14">OPEN STUDIO</text><text x="374" y="39" font-size="14" text-anchor="end">ED. 0${s.shape+1}</text>
      <path d="M24 53H376M24 385H376" stroke="${ink}" stroke-width="2"/>
      ${s.visible?`<g transform="translate(200 219) rotate(${s.turn}) scale(${s.scale/100})">${images[s.shape]}</g>`:''}
      <text x="20" y="${441+size*.34}" font-size="${size}" letter-spacing="-1">${esc(title)}</text>
    </g></svg>`;
}
function savePoster(s,item){
  const blob=new Blob([posterSVG(s,item)],{type:'image/svg+xml;charset=utf-8'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);
  link.download='StyleLab-'+item.id+'-poster.svg';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
product('canvas',{
  create:()=>({title:'FORMA',turn:0,scale:96,shape:0,palette:0,visible:true}),
  render(s,item){
    return headbar('Forma','PenTool',glyphKey('clear','','RotateCcw','还原画面')+control('export','',ic('Download')+' 导出 SVG','pd-primary'))+
      `<div class="pd-editor"><div class="pd-board">${posterSVG(s,item)}</div>
      <div class="pd-stack pd-inspector">
        <label>海报标题<input data-field="title" value="${esc(s.title)}" maxlength="14" placeholder="FORM" aria-label="海报标题"></label>
        <div><div class="pd-between"><b>图形</b>${glyphKey('visible','',s.visible?'Eye':'EyeOff','显示图形',s.visible)}</div>
        ${tabs('shape',posterChoices,s.shape,'图形')}</div>
        <div><b>色彩组合</b><div class="poster-colors">${[item.design.colors[1],item.design.colors[3],item.design.colors[2],'#ffecb2'].map((c,i)=>control('color',i,'<i style="background:'+c+'"></i>','','配色 '+(i+1),s.palette===i)).join('')}</div></div>
        ${[['scale','缩放',45,100,'%'],['turn','旋转',-180,180,'°']].map(([key,title,min,max,unit])=>`<label><span class="pd-between">${title}<output><span data-out="${key}">${s[key]}</span>${unit}</output></span>${fieldRange(key,title,s[key],min,max)}</label>`).join('')}
      </div></div>`;
  },
  act(s,op,k,item){
    if(op==='shape'){s.shape=+k;s.visible=true}
    if(op==='visible')s.visible=!s.visible;
    if(op==='color')s.palette=+k;
    if(op==='clear')Object.assign(s,products.get('canvas').create());
    if(op==='export'){savePoster(s,item);return false}
  },
  input(s,field,value,root,item){
    s[field]=field==='title'?value:+value;
    if(field!=='title')$('[data-out="'+field+'"]',root).textContent=value;
    $('.pd-board',root).innerHTML=posterSVG(s,item);
  }
});
