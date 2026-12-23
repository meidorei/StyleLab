// Gesture coordinates are relative to the live artwork, including after a resize.
function caseLimit(x,min=0,max=100){return Math.max(min,Math.min(max,x))}
function caseDrag(root,selector,handlers){
 let drag,block;
 root.addEventListener('pointerdown',e=>{
  const node=e.target.closest(selector);
  if(!node||drag||!e.isPrimary||e.button!==0)return;
  block=null;
  const box=node.getBoundingClientRect();
  drag={id:e.pointerId,node,box,x:e.clientX,y:e.clientY};
  handlers.start?.(drag,e);
  // Capture a tap on its button. Transfer to the canvas only once dragging starts.
  const button=e.target.closest('button');
  drag.target=button&&node.contains(button)?button:node;
  drag.target.setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointermove',e=>{
  const d=drag;
  if(!d||e.pointerId!==d.id)return;
  d.dx=e.clientX-d.x;d.dy=e.clientY-d.y;
  if(!d.moved&&Math.hypot(d.dx,d.dy)<=4)return;
  if(!d.moved&&d.target!==d.node)d.node.setPointerCapture(e.pointerId);
  d.moved=true;
  d.u=caseLimit((e.clientX-d.box.x)/d.box.width*100);
  d.v=caseLimit((e.clientY-d.box.y)/d.box.height*100);
  handlers.move(d,e);
 });
 function end(e){
  const d=drag;
  if(!d||d.id!==e.pointerId)return;
  if(e.type==='lostpointercapture'&&e.target!==d.node&&d.node.hasPointerCapture(e.pointerId))return;
  drag=null;
  if(d.moved)block=d.node;
  handlers.end?.(d,e.type!=='pointerup',e);
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(name,end);
 root.addEventListener('click',e=>{
  if(e.detail&&block?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}
  block=null;
 },true);
}
function caseRedraw(root,view,s,key){
 root.innerHTML=view.render(s);
 if(typeof syncAnnotations==='function')syncAnnotations();
 if(key)$('[data-choice="'+key+'"]',root)?.focus({preventScroll:true});
}
function caseArrows(e,fn){
 if(e.altKey||e.ctrlKey||e.metaKey)return false;
 const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:-1,ArrowUp:1}[e.key];
 if(!step)return false;
 e.preventDefault();e.stopPropagation();fn(step);return true;
}
function caseDrawing(html){return html.replaceAll('XID','instanceArt')}

// Instance: minimal|headphones
defineInstance('minimal',{
 title:'Air 01 耳机选购',icon:'Headphones',tip:'切换颜色，核对整机和规格。加入后可更换款式或移出购物袋。',
 start:()=>({i:0,spec:false,bag:-1}),
 adopt(s,m){if(m.n!=null)s.i=m.n%3},
 render(s){
  const names=['银白','石墨黑','雾蓝'],tint=['none','brightness(.43) contrast(1.28)','sepia(.5) hue-rotate(175deg) saturate(.65)'][s.i];
  return `<header class="case-row"><b>◖◗　Sono</b><small>头戴耳机　 /　 01</small></header>
   <div class="sono-air"><div><h2>Air 01<span>.</span></h2><p>无线降噪耳机</p></div>
    <div class="sono-hero" role="img" aria-label="${names[s.i]}头戴耳机"><span style="--coat:${tint}"></span></div>
    <div class="sono-finish"><b>0${s.i+1}　/　03</b>${names.map((name,i)=>action('color:'+i,'<i style="background:'+['#c5c4bf','#36383c','#9cabb9'][i]+'"></i>',s.i===i,'',name)).join('')}<output>${names[s.i]}</output></div>
   </div><div class="sono-buy case-row">${action('spec',s.spec?'收起规格 −':'佩戴与规格 ＋',s.spec)}
    <b>¥ 1,299</b>${action('bag',s.bag===s.i?'已加入 · 移出':s.bag<0?'加入购物袋':'更换袋中款式',s.bag===s.i)}</div>
    ${s.spec?'<p class="sono-spec">包耳式记忆海绵　 /　 整机 245 g　 /　 续航约 36 小时</p>':''}
    <p role="status">${s.bag<0?'':'购物袋　 Air 01 · '+names[s.bag]+'　× 1'}</p>`;
 },
 act(s,op,n,r){
  if(op==='color')s.i=n;
  if(op==='spec')s.spec=!s.spec;
  if(op==='bag')s.bag=s.bag===s.i?-1:s.i;
  if(r.closest('.study-body')&&(op==='spec'||op==='bag'))
   queueMicrotask(()=>revealProductChange($(op==='spec'?'.sono-spec':'[role=status]',r)));
 }
});

// Instance: alipay
defineInstance('alipay',{
 title:'账单与交易详情',icon:'Wallet',tip:'搜索商户，按月份、收支和分类筛选账单。点交易核对付款方式、更改分类，也可以查看当月统计。',
 start:()=>({i:0,month:0,row:-1,filter:0,labels:{},q:'',stats:false}),
 adopt(s,m){s.i=m.n===1?1:0;s.month=m.n===2?1:0;s.row=-1;s.filter=0},
 bills:[
  [['云间咖啡',28,0],['地铁乘车',4,1],['青禾书店',86.5,2],['周末市集',32,0]],
  [['设计稿酬',1800,3],['朋友转账',128.5,3],['骑行退款',8,1],['闲置转卖',65,2]],
  [['园区食堂',18.5,0],['公交出行',2,1],['鲜花小铺',72,2],['河岸面馆',26,0]],
  [['照片授权',860,3],['分摊餐费',45,0],['退回票款',130,1],['闲置书款',36,2]]
 ],
 kinds:['餐饮','出行','购物','其他'],
 cash(v){return v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})},
 visible(s){
  const ledger=s.month*2+s.i,query=s.q.trim().replaceAll(',','');
  return this.bills[ledger].map(([name,sum,kind],j)=>[name,sum,s.labels[ledger+'-'+j]??kind,j])
   .filter(([name,sum,k])=>(!s.filter||k===s.filter-1)&&(!query||[name,sum.toFixed(2),this.kinds[k]].join(' ').includes(query)));
 },
 count(s){return (s.i?'收入':'支出')+' '+this.visible(s).length+' 笔'},
 rows(s){
  const m=6-s.month,kinds=this.kinds,rows=this.visible(s);
  const all=rows.reduce((t,a)=>t+a[1],0);
  if(s.stats)return `<section class="bill-analysis"><b>${m} 月${s.i?'收入':'支出'}分类</b>${kinds.map((name,k)=>{
   const v=rows.reduce((t,a)=>t+(a[2]===k?a[1]:0),0);
   return action('type:'+k,`<b>${name}</b><i><em style="width:${100*v/all}%"></em></i><span>${this.cash(v)}</span>`,null,'','查看'+name+'记录',!v);
  }).join('')}</section>`;
  return rows.map(([name,sum,k,j])=>{
   const time=['09:42','08:16','15:29','18:13'][j],price=(s.i?'+':'−')+this.cash(sum);
   return action('row:'+j,`<i data-kind="${k}">${ic(['Coffee','TrainFront','ShoppingBag','Wallet'][k])}</i><span>${name}<small>${kinds[k]}　${m}月${23-3*j}日 ${time}</small></span><strong>${price}</strong>`,s.row===j,'bill-line'+(s.i?' bill-income':''))+
    (s.row===j?`<section class="bill-details"><b>${s.i?'收款':'交易'}成功</b>
      <div class="case-row"><span>${s.i?'收款账户':'付款方式'}</span>${s.i?'账户余额':['余额宝','交通卡','银行卡 (0892)','账户余额'][j]}</div>
      <div class="case-row"><span>交易时间</span>0${m}-${23-3*j} ${time}:00</div>
      <div class="case-wrap"><span>账单分类</span>${choices(kinds,k,'category')}</div></section>`:'');
  }).join('')||`<p class="bill-empty">没有符合条件的交易。${action('reset','清除筛选')}</p>`;
 },
 render(s){
  return `<header class="case-row"><h2>账单</h2>
   <label>${ic('Search')}<input type="search" aria-label="搜索账单" placeholder="搜索商家、金额" data-adjust="q" value="${esc(s.q)}"></label>
   ${action('stats',ic(s.stats?'List':'ChartColumn')+(s.stats?'明细':'统计'),s.stats)}</header>
   <section class="bill-totals"><div class="case-row"><div>${choices(['6 月','5 月'],s.month,'month')}</div><small class="bill-count">${this.count(s)}</small></div>
    <div>${['支出','收入'].map((txt,i)=>action('mode:'+i,txt+' <strong>'+this.cash(this.bills[s.month*2+i].reduce((t,a)=>t+a[1],0))+'</strong>',s.i===i)).join('')}</div></section>
   <section class="bill-book"><div class="bill-scope">${choices(['全部',...this.kinds],s.filter,'filter')}</div>
   <div class="bill-results" aria-live="polite">${this.rows(s)}</div></section>`;
 },
 adjust(s,k,v,r){
  s.q=v;s.stats=false;s.row=-1;
  $('.bill-results',r).innerHTML=this.rows(s);$('.bill-count',r).textContent=this.count(s);
  const btn=$('[data-choice=stats]',r);btn.innerHTML=ic('ChartColumn')+'统计';btn.setAttribute('aria-pressed','false');
 },
 act(s,op,n){
  if(op==='stats'){s.stats=!s.stats;s.row=-1;s.q='';s.filter=0;return}
  if(op==='category'){s.labels[(s.month*2+s.i)+'-'+s.row]=n;s.filter=0;s.q='';return}
  if(op==='row'){s.row=s.row===n?-1:n;return}
  s.row=-1;s.stats=false;
  if(op==='mode')s.i=n;
  if(op==='month')s.month=n;
  s.filter=op==='filter'?n:op==='type'?n+1:0;
  if(op!=='filter')s.q='';
  if(op==='type'||op==='reset')return 'filter:'+s.filter;
 }
});

// Instance: clay
defineInstance('clay',{
 title:'云朵出行日历',icon:'CloudSun',tip:'按下一朵云查看分时降雨，选入出行日历。再次点日历里的日期可以改计划。',
 start:()=>({i:0,plans:[]}),
 adopt(s,m){if(m.n!=null)s.i=m.n%4},
 render(s){
  const i=s.i,[day,weather,temp,chance,note]=cityOutlook[i];
  const rain=[[13,34,48,15],[2,12,6,2],[86,62,41,28],[21,27,28,18]][i];
  return `<div class="case-row"><h2>哪天去玩？</h2><small>杭州　·　未来四天</small></div>
   <div class="puff-days">${cityOutlook.map(([d,t,v],j)=>action('day:'+j,`<b>${d}</b>${caseDrawing(forecastArt({i:j})).replaceAll('instanceArt','puff'+j)}<strong>${v}°</strong><span>${t}${s.plans.includes(j)?' ✓':''}</span>`,i===j)).join('')}</div>
   <div class="puff-plan"><section><b>${day}降雨　${chance}%</b><div>${rain.map((v,k)=>`<span><i style="--wet:${v}%"></i>${[8,12,16,20][k]} 时　${v}%</span>`).join('')}</div><small>${note}</small></section>
   <div>${action('plan',s.plans.includes(i)?'移出日历':'＋ 加入日历',s.plans.includes(i))}
    <div class="case-wrap">${s.plans.length?s.plans.map(j=>action('saved:'+j,cityOutlook[j][0]+' ✓')).join(''):'还没有出行计划'}</div></div></div>`;
 },
 act(s,op,n){if(op==='day'||op==='saved')s.i=n;if(op==='plan')toggleChoice(s.plans,s.i)}
});

// Instance: ink
defineInstance('ink',{
 title:'云岫馆 · 四时山水',icon:'BookOpen',tip:'从四卷馆藏中选画，点读画主题看局部。横拖移卷，展开题跋后留印，回看时还原取景与笔记。',
 start:()=>({i:0,x:20,focus:-1,read:false,marks:{},notes:[]}),
 adopt(s,m){if(m.n!=null)s.i=m.n%4},
 view(s){
  const width=s.focus<0?96:44;
  return `${s.x*(100-width)/100} ${s.focus<0?2:[31,6,29][s.focus]} ${width} ${width*.625}`;
 },
 render(s){
  const i=s.i,stamp=s.marks[i],part=s.focus;
  const notes=[
   '树梢上方压着一笔屋檐。墙面只留一小方纸白，和近处松林的浓墨分开。',
   ['山脊边的短线顺坡向下收笔。朱日下方的空白把两层山隔开。','斜雨穿过远山的浅墨，近山的轮廓更深。沿山脊看，雨丝的方向始终一致。','橙红的日轮落在两道山脊之间，山坳的淡墨让出一线天光。','山顶浅色的雪点散入纸白，落在山腰的几笔深墨上才看得清。'][i],
   i===2?'帆尖从水面挑起，舟下的倒影只有三笔。沿着短线看过去，能读出水面的宽度。':'水面只留几笔横线。和上方密集的山纹相比，河道显得格外开阔。'
  ];
  return `<header class="case-row"><b>云岫馆</b><span>四时山水　／　数字展厅</span><small>纸本设色 · 习作</small></header>
   <nav aria-label="展卷目录">${inkScrolls.map(([title],j)=>action('vol:'+j,title,i===j)).join('')}</nav>
   <div class="scroll-window canvas-graphic">
    <button class="drag-x" data-choice="pan" aria-label="横拖展卷，点按移到下一段">${inkMount({n:i,uid:'Reader'}).replace('0 0 100 62.5',this.view(s))}</button>
    <h2>${inkScrolls[i][0]}</h2>
    ${s.read?`<p>${['泉声在林外，隔岸一人家。','隔江山色浅，细雨入松间。','一叶归帆远，江心落照长。','风停天欲暮，初雪满空山。'][i]}</p>`:''}
    ${[0,1,2].map(v=>s.read||stamp?.spot===v?action('seal:'+v,stamp?.spot===v?'藏':'＋',stamp?.spot===v,'scroll-seal mark-'+v,'留印位置 '+(v+1)):'' ).join('')}</div>
   <div class="ink-desk"><div class="case-wrap">${choices(['林间屋舍','远山笔法',i===2?'归舟倒影':'江面留白'],part,'focus')}
    ${action('full','全卷',part<0)}${action('read',s.read?'合上题跋':'展开题跋',s.read)}</div>
    <p>${part<0?'近看屋舍与松林，远看层叠的山。选取一处细节，循着笔触的方向读这幅画。':notes[part]}</p></div>
   <div class="scroll-archive case-wrap"><small>留印回看</small>${Object.keys(s.marks).map(k=>action('return:'+k,inkScrolls[k][0])).join('')||'<small>展开题跋，点画中的加号留印</small>'}
    <textarea rows="2" maxlength="150" data-adjust="note" aria-label="本卷笔记" placeholder="写下本卷的观画笔记…">${esc(s.notes[i]||'')}</textarea></div>`;
 },
 act(s,op,n){
  if(op==='vol'||op==='return'){s.i=n;s.x=s.marks[n]?.x??20;s.focus=s.marks[n]?.focus??-1;s.read=false}
  if(op==='pan')s.x=s.x>=100?0:Math.min(100,s.x+25);
  if(op==='focus'||op==='full'){s.focus=op==='full'?-1:n;s.x=[0,28,45][s.focus]??20;s.read=false}
  if(op==='read')s.read=!s.read;
  if(op==='seal'){if(s.marks[s.i]?.spot===n)delete s.marks[s.i];else s.marks[s.i]={x:s.x,spot:n,focus:s.focus};return 'read'}
 },
 adjust(s,k,v){s.notes[s.i]=v},
 pan(s,r,x){s.x=caseLimit(x);$('.scroll-window svg',r).setAttribute('viewBox',this.view(s))},
 key(s,e,r){if(e.target.dataset.choice==='pan')return caseArrows(e,d=>this.pan(s,r,s.x+10*d))},
 bind(s,r){caseDrag(r,'.drag-x',{start:d=>d.base=s.x,move:d=>this.pan(s,r,d.base-d.dx/d.box.width*(s.focus<0?320:79)),end:(d,c)=>{if(c)this.pan(s,r,d.base)}})}
});

// Instance: terminal
defineInstance('terminal',{
 title:'主题发布自检',icon:'Terminal',tip:'先检查配色，修复低对比度文字后重新检查，再生成交付清单。只在本页模拟，不执行系统命令。',
 jobs:[['preview --local','Loaded 12 components','Ready in 0.8s'],['check --styles','12 tokens · 4 themes','All checks passed'],['build --demo','Rendered 6 pages','Done in 1.2s']],
 start:()=>({log:['preview --local'],draft:'',at:1,fixed:false,checked:false,built:false,results:['已载入主题 · 待检查辅助文字']}),
 render(s){
  return `<header class="case-row"><h2>${ic('Terminal')} 主题自检</h2><small>LOCAL　●　模拟环境</small></header>
   <div class="case-row shell-sample"><span>辅助文字 ${s.fixed?'#a6e7bf':'#526059'}　/　背景 #091410</span>${action('fix',s.fixed?'撤销修复':'修复对比度',s.fixed)}</div>
   <section class="shell-log" role="log">${s.log.slice(-4).map((cmd,i)=>{
    const job=this.jobs.find(j=>j[0]===cmd);
    return '<p><b>$</b> '+esc(cmd)+'</p>'+(job?'<output>'+s.results.slice(-4)[i]+'</output>':'<output class="shell-error">未识别，请选择下方命令</output>');
   }).join('')}</section>
   <label class="shell-entry"><b>❯</b><input aria-label="模拟命令" data-adjust="draft" value="${esc(s.draft)}" maxlength="64" autocomplete="off" spellcheck="false" placeholder="输入命令…">${action('run','运行 ↵')}</label>
   <div class="shell-samples case-wrap">${this.jobs.map(([cmd],i)=>action('sample:'+i,cmd)).join('')}${action('clear','清屏')}</div>`;
 },
 act(s,op,n,r){
  if(op==='clear'){s.log=[];s.results=[]}
  if(op==='fix'){s.fixed=!s.fixed;s.checked=s.built=false;s.draft=this.jobs[1][0]}
  if(op==='sample')s.draft=this.jobs[n][0];
  if(op==='run'&&s.draft.trim()){
   const cmd=s.draft.trim(),j=this.jobs.findIndex(v=>v[0]===cmd);
   if(j===1)s.checked=s.fixed;
   if(j===2)s.built=s.checked;
   s.log.push(cmd);s.draft='';
   s.results.push(['预览已刷新 · 12 个组件',s.checked?'✓ All checks passed · 可以构建':'✕ 辅助文字对比不足，请修复并重新检查',s.built?'✓ 已生成 index.html、theme.css 和预览图':'构建暂停，请先通过 check --styles'][j]||'未知命令');
  }
  s.at=s.log.length;
 },
 bind(s,r){r.addEventListener('click',e=>{if(e.target.closest('button'))$('input',r)?.focus({preventScroll:true})})},
 key(s,e){
  if(!e.target.matches('input')||e.isComposing||e.shiftKey)return false;
  if(e.key==='Tab'){
   const cmd=this.jobs.find(j=>s.draft&&j[0].startsWith(s.draft)&&j[0]!==s.draft);
   if(!cmd)return false;
   s.draft=cmd[0];
  }else if(['ArrowUp','ArrowDown'].includes(e.key)){
   s.at=caseLimit(s.at+(e.key==='ArrowUp'?-1:1),0,s.log.length);s.draft=s.log[s.at]||'';
  }else return false;
  e.preventDefault();e.stopPropagation();e.target.value=s.draft;return true;
 }
});

// Instance: pop
defineInstance('pop',{
 title:'三格漫画贺卡',icon:'Shapes',tip:'选一句祝福为朋友写漫画，横拖调整每格的气泡，连读看节奏再修改。',
 start:()=>({i:0,words:[0,1,2],scale:[98,87,96],read:false,theme:0,drafts:{},captions:['许愿','吹蜡烛','生日快乐']}),
 adopt(s,m){if(m.n!=null)s.words[0]=m.n%3},
 render(s){
  return `<header class="case-row"><h2>POP!　<small>三格贺卡</small></h2>${action('read',s.read?'返回编辑':'连读 ▶',s.read)}</header>
   <div class="pop-strip" data-reading="${s.read}">${s.words.map((k,j)=>action('panel:'+j,`<span style="--big:${s.scale[j]/100}">${sv('360 240','<path d="'+burstPath(180,120,[74,66,81][k],113,[11,8,14][k],.12)+'" transform="translate(-89 0) scale(1.5 1)" fill="'+['#ffef59','#ff9dc8','#61e8ec'][k]+'" stroke="#1c1224" stroke-width="5"/>')}<b>${esc(s.captions[j]||['WOW!','POP!','YAY!'][k])}</b></span><i>0${j+1}</i>`,s.i===j,'drag-x','第 '+(j+1)+' 格，切换气泡',s.read)).join('')}</div>
   <div class="case-row pop-words">${s.read?'<b>三格连读</b>':'<input aria-label="第 '+(s.i+1)+' 格短句" data-adjust="caption" maxlength="4" placeholder="输入短句" value="'+esc(s.captions[s.i]||'')+'">'}${action('theme',['生日快乐','毕业快乐','周末快乐'][s.theme]+' ↻')}</div>
   ${s.read?'':`<label class="case-row">第 ${s.i+1} 格　爆炸框${slider('size','爆炸框大小',s.scale[s.i],65,118)}<output>${s.scale[s.i]}%</output></label>`}`;
 },
 act(s,op,n,r){
  if(op==='theme'){s.drafts[s.theme]=s.captions;s.theme=(s.theme+1)%3;s.captions=s.drafts[s.theme]||[['许愿','吹蜡烛','生日快乐'],['毕业啦','去远方','再见面'],['收工','出发','看海去']][s.theme];return}
  if(op==='read')s.read=!s.read;else{s.i=n;s.words[n]=(s.words[n]+1)%3}},
 adjust(s,k,v,r){
  if(k==='caption'){s.captions[s.i]=v;$$('.pop-strip b',r)[s.i].textContent=v||['WOW!','POP!','YAY!'][s.words[s.i]];return}
  s.scale[s.i]=v;$('.pop-strip button:nth-child('+(s.i+1)+') span',r).style.setProperty('--big',v/100);$('output',r).textContent=v+'%'},
 bind(s,r){caseDrag(r,'.pop-strip button:not(:disabled)',{
  start:d=>{d.i=+d.node.dataset.choice.slice(-1);d.old=s.scale[d.i]},
  move:d=>{s.i=d.i;this.adjust(s,'size',caseLimit(Math.round(d.old+d.dx*.3),65,118),r)},
  end:(d,c)=>{if(d.moved){if(c)s.scale[d.i]=d.old;caseRedraw(r,this,s,'panel:'+d.i)}}
 })}
});

// Instance: aurora
defineInstance('aurora',{
 title:'极光呼吸练习',icon:'Wind',tip:'点圆心开始或暂停。三轮结束后可以换一组节奏再来。',
 start:()=>({seconds:4,elapsed:0,since:0}),
 adopt(s,m){
  if(m.started==null)return;
  s.seconds=3;
  s.elapsed=(m.paused??Date.now()-m.started)%18000;
  s.since=m.n?Date.now()-s.elapsed:0;
 },
 render(s){
  const done=s.elapsed>=s.seconds*6000;
  return `<header class="case-row"><h2>Breathe</h2></header>
   <button class="aura-core" data-choice="go" aria-label="${s.since?'暂停':done?'再来一组':'开始呼吸'}">
    ${sv('320 320','<circle cx="160" cy="160" r="153" pathLength="100" stroke="#ffffff40"/><circle class="aura-count" cx="160" cy="160" r="153" pathLength="100" stroke="#acfff1" stroke-width="3" stroke-dasharray="'+(s.elapsed/s.seconds/60)+' 100" transform="rotate(-90 160 160)"/>')}
    <i></i><b>${done?'练习完成':s.since?'吸气':s.elapsed?'继续':'开始'}</b><span>${done?'再来一组':(1+Math.floor(s.elapsed/s.seconds/2000))+' / 3'}</span>
   </button><div class="aura-pace case-wrap">${s.since?'点圆心暂停':choices(['3 秒','4 秒','5 秒'],s.seconds-3,'pace')+action('reset','重置')}</div>`;
 },
 act(s,op,n){
  if(op==='pace'||op==='reset'){if(op==='pace')s.seconds=n+3;s.elapsed=0;s.since=0;return}
  if(s.since){s.elapsed=Math.min(s.seconds*6000,Date.now()-s.since);s.since=0}
  else{if(s.elapsed>=s.seconds*6000)s.elapsed=0;s.since=Date.now()-s.elapsed}
 },
 bind(s,r){
  const tick=()=>{
   if(!s.since)return;
   s.elapsed=Math.min(s.seconds*6000,Date.now()-s.since);
   const t=s.elapsed/s.seconds/1000,p=t%2;
   if(t>=6){s.since=0;caseRedraw(r,this,s,'go');return}
   const ring=$('.aura-core',r);
   ring.style.setProperty('--air',.73+.27*(1-Math.abs(1-p)));
   $('b',ring).textContent=p<1?'吸气':'呼气';
   $('span',ring).textContent=Math.floor(t/2)+1+' / 3　·　'+Math.ceil((1-t%1)*s.seconds)+' 秒';
   $('.aura-count',r).setAttribute('stroke-dasharray',t/6*100+' 100');
  };
  const timer=setInterval(tick,100);
  return ()=>{clearInterval(timer);s.since=0};
 }
});

// Instance: isometric
defineInstance('isometric',{
 title:'展馆楼层规划',icon:'Layers',tip:'选择楼层，安排展厅和工坊。将动线交给访客预览，按开放时间核对停留顺序。',
 start:()=>({floors:[0,1,2],i:2,open:true,guide:false}),
 adopt(s,m){
  if(!m.value)return;
  s.floors=Array.from({length:m.value},(_,i)=>s.floors[i]??0);
  s.i=s.floors.length-1;s.open=true;s.guide=false;
 },
 render(s){
  const rooms=['展厅','工坊','花园','书房'],colors=['#ac9bff','#ffe0a9','#83e0c5','#ffa6a7'],n=s.floors.length;
  const rise=s.open?Math.min(68,214/Math.max(1,n-1)):30;
  const tower=s.floors.map((v,j)=>{
   const y=290-rise*j;
   return `<g transform="translate(200 ${y})" stroke="#443c86" stroke-width="2" stroke-linejoin="round">
    <path d="M-143 0L0 63 143 0V16L0 80 -143 16Z" fill="#8481d2"/><path d="M0 63L143 0V16L0 80Z" fill="#554db3"/>
    <path d="M-143 0L0 -64 143 0 0 64Z" fill="${colors[v]}" stroke-width="${s.i===j?5:2}"/>
    <path d="M-106 0L0 -47 106 0 0 47Z" stroke-dasharray="4" fill="none"/>
    ${v===2?[-53,12,66].map((x,k)=>`<g transform="translate(${x} ${k===1?21:-3})"><path d="M0 4V-20" stroke-width="5"/><ellipse cy="-29" rx="14" ry="20" fill="#39b39f"/></g>`).join(''):fills(v+2,k=>`<path d="M-81 1l36 -16 20 9v23l-36 16 -20 -9ZM-81 1l20 9 36 -16M-61 10v23" transform="translate(${k*29} ${-k*12})" fill="#fffdf7"/>`)}
    </g>`;
  }).join('');
  return `<div class="iso-model canvas-graphic">${sv('400 400',tower)}
   ${action('add','＋',null,'iso-roof','增加一层',s.guide||n===5).replace('<button','<button style="top:'+((290-rise*(n-1))/4)+'%"')}
   ${s.floors.map((v,j)=>`<button data-choice="floor:${j}" aria-label="第 ${j+1} 层，${rooms[v]}" aria-pressed="${j===s.i}" style="top:${(290-rise*j+8)/4}%">${j+1}F</button>`).reverse().join('')}</div>
   <div class="iso-legend"><small>展馆导览　/　0${n} 层</small><h2>0${s.i+1}F <span>${rooms[s.floors[s.i]]}</span></h2>
   ${s.guide?'':'<div>'+choices(rooms,s.floors[s.i],'room')+'</div>'}
   <p>${['海报与装帧展，入口右转。','版画体验，电梯左侧。','露台装置，从南门进入。','艺术图书，沿窗向北。'][s.floors[s.i]]}</p>
   <section class="iso-path"><b>参观路线 · ${s.floors.reduce((a,v)=>a+[25,45,15,20][v],0)} 分钟</b>
   ${s.floors.map((v,j)=>action('stop:'+j,(j+1)+'F　'+rooms[v]+'　'+[25,45,15,20][v]+' 分',s.i===j)).join('')}</section>
   ${action('guide',s.guide?'返回布展':'预览导览',s.guide)}
   ${action('expand',s.open?'合拢楼板':'展开剖面',s.open)}${action('remove','减一层',null,'','',s.guide||n===1)}</div>`;
 },
 act(s,op,n){
  if(op==='add'){s.i=s.floors.length;s.floors.push(0);s.open=true;return 'floor:'+s.i}
  if(op==='remove'){s.floors.pop();s.i=Math.min(s.i,s.floors.length-1);return 'floor:'+s.i}
  if(op==='guide')s.guide=!s.guide;
  if(op==='floor'||op==='stop'){s.i=n;s.open=true}
  if(op==='room')s.floors[s.i]=n;
  if(op==='expand')s.open=!s.open;
 }
});

// Instance: holo
defineInstance('holo',{
 title:'演出入场核验',icon:'Ticket',tip:'对照场次、票号和持票人核验入场。重复核验会提示拦截，可撤销误记。',
 start:()=>({i:0,shine:24,found:[false,false],used:[false,false],duplicate:false}),
 adopt(s,m){if(m.n===1)s.found[0]=s.used[0]=true},
 render(s){
  const i=s.i,used=s.used[i];
  return `<div class="pass-stack"><button class="foil-live drag-x" data-choice="tilt" aria-label="倾斜票面，寻找核验纹样" style="--glint:${s.shine}%;--lean:${(s.shine-50)*.21}deg">
   <span class="case-row"><b>Holo Pass</b>${ic('Aperture')}</span><span class="foil-orbit">${fills(16,j=>'<i style="rotate:'+j*11.25+'deg"></i>')}<strong>${used?'已入场':s.found[i]?'✓':'✦'}</strong></span>
   <span class="case-row"><small>STUDIO 03　/　${i?'夜场':'主场'}</small><b>${i?'B–16':'A–08'}</b></span></button></div>
   <div class="foil-desk"><h2>入场核验</h2><div class="case-row">${choices(['主场','夜场'],i,'gate')}</div>
   <div class="foil-info"><b>镜像现场　·　${i?'20:30':'16:00'}</b><p>${i?'B–16　江同学':'A–08　林同学'}　／　南门</p></div>
   <p role="status">${used?s.duplicate?'重复核验 · 已拦截':'已入场 · 请勿重复放行':'场次匹配 · 尚未入场'}</p>
   ${action('admit',used?'再次核验':'确认入场',used)}${used?action('undo','撤销误记'):''}
   <small>记录　${s.used.map((v,j)=>v?['A–08','B–16'][j]:'').filter(Boolean).join('　')||'暂无'}</small></div>`;
 },
 tilt(s,x){const a=s.shine;s.shine=caseLimit(x);if(Math.min(a,x)<=69&&Math.max(a,x)>=61)s.found[s.i]=true},
 act(s,op,n){if(op==='gate'){s.i=n;s.shine=24;s.duplicate=false}if(op==='tilt')this.tilt(s,s.shine<80?s.shine+21:0);if(op==='admit'){s.duplicate=s.used[s.i];s.used[s.i]=true}if(op==='undo'){s.used[s.i]=s.duplicate=false;return 'admit'}},
 key(s,e,r){if(e.target.dataset.choice==='tilt')return caseArrows(e,d=>{this.tilt(s,s.shine+d*8);caseRedraw(r,this,s,'tilt')})},
 bind(s,r){caseDrag(r,'.foil-live',{start:d=>{d.x0=s.shine;d.found=s.found[s.i]},move:d=>{this.tilt(s,d.u);d.node.style.setProperty('--glint',s.shine+'%');d.node.style.setProperty('--lean',(s.shine-50)*.21+'deg');if(s.found[s.i]&&!s.used[s.i])$('strong',d.node).textContent='✓'},end:(d,c)=>{if(!d.moved)return;if(c){s.shine=d.x0;s.found[s.i]=d.found}caseRedraw(r,this,s,'tilt')}})}
});

// Instance: memphis
defineInstance('memphis',{
 title:'印花帆布袋工坊',icon:'Shapes',tip:'选一种印章，在格子上点按或拖出连续纹样。套到帆布袋上看效果，再选工作坊时间。',
 start:()=>({tool:0,cells:[1,0,-1,2,-1,2,1,-1,0,1,-1,2,2,-1,0,1],bag:false,time:-1}),
 adopt(s,m){if(m.star)s.tool=2},
 render(s){
  const stamp=i=>i<0?'':sv('80 80',[
   '<circle cx="40" cy="40" r="26" stroke="#201837" stroke-width="17"/><circle cx="40" cy="40" r="26" stroke="#ffbe16" stroke-width="12"/>',
   '<path d="M6 48Q13 16 23 40T41 40T59 40T75 33" stroke="#181427" stroke-width="8"/>',
   '<path d="M40 3L48 26 71 12 62 36 79 49 54 51 45 77 31 54 4 62 16 41 4 19 29 27Z" stroke="#211329" stroke-width="3" fill="#ff5d81"/>'
  ][i]);
  return `<div class="print-cloth ${s.bag?'on-tote':''}"><div class="print-patch">${s.cells.map((k,j)=>action('press:'+j,stamp(k),null,'','第 '+(j+1)+' 格，'+(['圆环','波浪','星星'][k]||'空白'),s.bag)).join('')}</div></div>
    <div class="stamp-store"><small>PLAY　/　印花工作坊</small><h2>Print<br>Club.</h2>
    ${s.bag?'<b>周六开课时间</b><div class="case-wrap">'+choices(['10:30','14:00','16:30'],s.time,'time')+'</div>':`<div class="stamp-kit">${['圆环','波浪','星星'].map((v,i)=>action('tool:'+i,stamp(i),s.tool===i,'',v)).join('')}</div><p>再点同款可擦除</p>`}
    ${action('bag',s.bag?'继续改花纹':'试印帆布袋',s.bag,'stamp-proof')}
    ${s.time>=0?'<output>已选　周六 '+['10:30','14:00','16:30'][s.time]+'</output>':''}</div>`;
 },
 act(s,op,n){if(op==='press')s.cells[n]=s.cells[n]===s.tool?-1:s.tool;if(op==='tool')s.tool=n;if(op==='bag')s.bag=!s.bag;if(op==='time')s.time=n},
 bind(s,r){caseDrag(r,'.print-patch:not(:has(:disabled))',{
  start:d=>{d.before=s.cells.slice();d.last=+eventIndex(d.node,d.x,d.y)},
  move:d=>{
   const n=Math.min(3,Math.floor(d.v/25))*4+Math.min(3,Math.floor(d.u/25)),a=d.last;
   const x=n%4-a%4,y=Math.floor(n/4)-Math.floor(a/4),steps=Math.max(1,Math.abs(x),Math.abs(y));
   for(let j=0;j<=steps;j++)s.cells[a+Math.round(x*j/steps)+4*Math.round(y*j/steps)]=s.tool;
   d.last=n;d.node.innerHTML=$('.stamp-kit button[aria-pressed=true]',r)?s.cells.map((k,i)=>action('press:'+i,k<0?'':$('.stamp-kit',r).children[k].innerHTML,null,'','第 '+(i+1)+' 格')).join(''):'';
  },
  end:(d,c)=>{if(d.moved){if(c)s.cells=d.before;caseRedraw(r,this,s)}}
 });
 function eventIndex(el,x,y){return document.elementFromPoint(x,y)?.closest('button')?.dataset.choice?.split(':')[1]||0}
 }
});

// Instance: luxury
defineInstance('luxury',{
 title:'香氛试香沙龙',icon:'Flower2',tip:'点金属样片选香水，揭盖查看三段香调。抽出试香纸，比较不同香气，再点纸条移除。',
 scents:[['Éclat','#eac280','佛手柑','鸢尾','雪松'],['Brume','#cfdae2','青柠','白茶','海盐'],['Rosée','#e3a392','荔枝','玫瑰','琥珀']],
 start:()=>({i:0,open:false,notes:[]}),
 adopt(s,m){s.open=!!m.open;if(m.n!=null)s.i=m.n%3},
 render(s){
  const [name,metal,...notes]=this.scents[s.i];
  return `<div class="scent-light" style="--gold:${metal}">
    <small>MAISON　/　PARIS</small><h2>${name}</h2>
    <button class="scent-flacon" data-choice="cap" aria-label="${s.open?'盖上香水瓶':'揭盖试香'}" aria-pressed="${s.open}"><i></i><b>${name[0]}</b><small>EAU DE PARFUM</small></button>
    <div class="scent-metals">${this.scents.map(([k,c],i)=>action('pick:'+i,'<i style="--metal:'+c+'"></i>',s.i===i,'',k)).join('')}</div>
    <div class="scent-layers">${s.open?notes.map((n,j)=>'<span><small>'+['前调','中调','后调'][j]+'</small>'+n+'</span>').join(''):action('capOpen','揭盖闻香　↗')}</div>
    ${s.open?action('strip',s.notes.includes(s.i)?'移除试香纸':'抽取试香纸',s.notes.includes(s.i),'scent-take'):''}
    </div><div class="scent-paper">${s.notes.map(i=>action('remove:'+i,'<b>'+this.scents[i][0]+'</b><span>'+this.scents[i].slice(2).join(' · ')+'</span> ×',null,'','移除 '+this.scents[i][0])).join('')}</div>`;
 },
 act(s,op,n){if(op==='pick')s.i=n;if(op.startsWith('cap')){s.open=!s.open;return 'cap'}if(op==='strip')toggleChoice(s.notes,s.i);if(op==='remove'){toggleChoice(s.notes,n);return 'cap'}}
});

// Instance: aero
defineInstance('aero',{
 title:'杭州出行天气',icon:'CloudSun',tip:'查看两天的逐时降雨，选定出门时间。切换日期后仍能查看原计划。',
 start:()=>({wet:false,x:26,popped:[],clean:false,hour:1,plan:null}),
 adopt(s,m){if(m.n!=null)s.wet=!!m.n},
 render(s){
  const drops=[[11,34,8],[78,40,12],[60,21,5],[25,61,5],[84,16,6],[50,48,9],[67,62,4]];
  return `<div class="sky-wall" data-wet="${s.wet}" style="--cloud:${s.x}%;--dim:${s.x/230}">
   <div class="sky-ridge"></div><button class="sky-puff drag-x" data-choice="cloud" aria-label="拖动云层调节遮光"></button>
   <button data-choice="sky" class="sky-ball" aria-label="切换今天和明天" aria-pressed="${s.wet}">${ic(s.wet?'CloudRain':'CloudSun')}</button>
   ${drops.map(([x,y,w],i)=>s.popped.includes(i)?'':`<button class="sky-drop" aria-label="戳破气泡 ${i+1}" data-choice="bubble:${i}" style="left:${x}%;top:${y}%;width:${w}%"></button>`).join('')}
   <div class="sky-caption"><h2>杭州　${s.wet?'21°':'26°'}</h2><small>${s.wet?'明天 · 阵雨':'今天 · 晴间多云'}</small></div>
   <div class="sky-dock">${s.clean?'':action('restore','恢复气泡')}${action('preview',s.clean?'查看逐时':'收起逐时',s.clean)}</div></div>
   ${s.clean?'':`<section class="sky-hours"><div>${(s.wet?[65,80,48,20]:[12,8,15,24]).map((v,j)=>action('hour:'+j,(8+3*j)+':00 '+ic(v>=45?'CloudRain':'CloudSun')+v+'%',s.hour===j)).join('')}</div>
    <div class="case-row"><p>${s.plan?'出行提醒　'+s.plan:'逐时降雨概率'}</p>${action('plan','设为出行时间')}</div></section>`}`;
 },
 act(s,op,n){
  if(op==='sky')s.wet=!s.wet;if(op==='cloud')s.x=(s.x+20)%100;
  if(op==='bubble'){s.popped.push(n);return 'sky'}
  if(op==='hour')s.hour=n;
  if(op==='plan')s.plan=(s.wet?'明天 ':'今天 ')+(8+3*s.hour)+':00';
  if(op==='restore')s.popped=[];if(op==='preview')s.clean=!s.clean;
 },
 shade(s,r,x){s.x=caseLimit(x);const bg=$('.sky-wall',r);bg.style.setProperty('--cloud',s.x+'%');bg.style.setProperty('--dim',s.x/230)},
 key(s,e,r){if(e.target.dataset.choice==='cloud')return caseArrows(e,d=>this.shade(s,r,s.x+d*6))},
 bind(s,r){caseDrag(r,'.sky-puff',{start:d=>d.base=s.x,move:d=>this.shade(s,r,d.base+d.dx/r.clientWidth*155),end:(d,c)=>{if(c)this.shade(s,r,d.base)}})}
});

// Instance: paper
defineInstance('paper',{
 title:'山谷灯箱定制',icon:'Layers',tip:'平移纸层，选尺寸和灯色。保存后切换到另一版，回来核对构图与报价。',
 frame:()=>({x:[0,0,0],lit:true,size:1,hue:0}),
 start(){return {i:0,j:0,frame:this.frame(),saved:[]}},
 adopt(s,m,el){if(m.n!=null)s.i=m.n%2;const p=+el.style.getPropertyValue('--pan');if(p)s.frame.x=[-p*2,p*2,p*4]},
 render(s){
  return `<div class="case-row"><h2>山谷灯箱</h2><small>五层剪纸　·　¥ ${[129,189,259][s.frame.size]}</small></div>
   <div class="cut-box canvas-graphic drag-x" data-dark="${s.i}" style="--lit:${s.frame.lit?['#fff69d','#a7f8ff'][s.frame.hue]:'var(--p4)'};${s.frame.x.map((v,i)=>'--x'+i+':'+v+'%').join(';')}">
   ${paperValley()}${action('lit','',s.frame.lit,'cut-window','屋窗灯光')}</div>
   <div class="cut-controls case-row"><div>${choices(['日暮','星夜'],s.i,'mode')}</div>${action('litKey',s.frame.lit?'熄灯':'点灯') }${action('save',s.saved[s.i]===JSON.stringify(s.frame)?'已保存 ✓':'保存构图')}</div>
   <div class="cut-depth case-wrap">${choices(['远山','山腰','松林'],s.j,'layer')}${slider('pan','横移当前层',s.frame.x[s.j],-5,5,.2)}${action('reset','复位')}</div>
   <div class="cut-config case-wrap">${choices(['20 cm','30 cm','40 cm'],s.frame.size,'size')}${choices(['暖光','冷光'],s.frame.hue,'hue')}</div>`;
 },
 act(s,op,n){
  if(op==='mode'){s.i=n;s.frame=s.saved[n]?JSON.parse(s.saved[n]):this.frame()}
  if(op==='layer')s.j=n;
  if(op==='size'||op==='hue'){s.frame[op]=n;if(op==='hue')s.frame.lit=true}
  if(op==='lit'||op==='litKey')s.frame.lit=!s.frame.lit;
  if(op==='save')s.saved[s.i]=JSON.stringify(s.frame);
  if(op==='reset')s.frame=this.frame();
 },
 adjust(s,k,x,r){s.frame.x[s.j]=x;$('.cut-box',r).style.setProperty('--x'+s.j,x+'%');$('[data-choice=save]',r).textContent='保存构图'},
 bind(s,r){caseDrag(r,'.cut-box',{
  start:d=>{d.i=caseLimit(Math.floor(((d.y-d.box.y)/d.box.height-.26)*5),0,2);d.base=s.frame.x[d.i]},
  move:d=>{s.j=d.i;this.adjust(s,'pan',caseLimit(d.base+d.dx/d.box.width*85,-5,5),r)},
  end:(d,c)=>{if(d.moved){if(c)s.frame.x[d.i]=d.base;caseRedraw(r,this,s)}}
 })}
});

// Instance: artdeco
defineInstance('artdeco',{
 title:'剧院选座与金箔请柬',icon:'Ticket',tip:'沿扇形座席选一至两座，生成请柬后可以改座，也可以盖章模拟入场。',
 shows:[['03.28','夜色协奏曲','Nocturne',68],['04.12','弦乐四重奏','Quartet',88],['05.16','春日小夜曲','Serenade',48]],
 times:['14:00','19:30','21:00'],
 start:()=>({show:0,slot:1,seats:[4],issued:false,stamp:false,plans:[]}),
 select(s,index){
  if(index===s.show)return;
  const {seats,slot,issued,stamp}=s;
  s.plans[s.show]={seats,slot,issued,stamp};
  Object.assign(s,{show:index},s.plans[index]||{seats:[4],slot:1,issued:false,stamp:false});
 },
 adopt(s,m){
  this.select(s,m.n);
  const {time,qty,admit}=m.local||{};
  if(time!=null||qty!=null){
   if(time!=null)s.slot=time;
   if(qty!=null)s.seats=[...new Set([...s.seats,4,5])].slice(0,qty);
   s.issued=s.stamp=false;
  }
  if(admit!=null){
   if(admit){if(!s.seats.length)s.seats=[4];s.issued=true}
   s.stamp=admit;
  }
 },
 render(s){
  const label=n=>'ABC'[Math.floor(n/9)]+'–0'+(n%9+1);
  const places=s.seats.map(label).join('　')||'尚未选座';
  const [date,title,,price]=this.shows[s.show];
  return `<header><small>GRAND　THEATRE　·　${date}</small><h2>${title}</h2>
   <div class="gold-times">${s.issued?this.times[s.slot]+'　正厅':choices(this.times,s.slot,'slot')}</div></header>
   <div class="gold-fan ${s.issued?'as-ticket':''}">
    ${sv('600 335',`<g stroke="#e0b974" opacity=".65">${fills(23,i=>'<path d="M300 309V28" transform="rotate('+(i*5-55)+' 300 309)"/>')}
    ${[85,116,180,242,292].map(radius=>'<circle cx="300" cy="309" r="'+radius+'"/>').join('')}</g>`)}
    ${s.issued?`<div class="gold-invite"><small>凭此入席　/　ADMIT ${s.seats.length}</small><strong>${places}</strong><span>大剧院　·　正厅入口</span>${s.stamp?'<i>已入场</i>':''}</div>`:
     Array.from({length:27},(_,j)=>{
      const a=(j%9-4)*.214,rad=143+Math.floor(j/9)*61;
      return `<button style="--seat-x:${50+Math.sin(a)*rad/6}%;--seat-y:${(309-Math.cos(a)*rad)/3.35}%;--row-x:${8+j%9*10.5}%;--row-y:${54-Math.floor(j/9)*22+(j%9-4)**2*1.05}%" data-choice="seat:${j}" aria-label="座位 ${label(j)}" aria-pressed="${s.seats.includes(j)}" ${[7,12,21].includes(j)?'disabled':''}>${j%9+1}</button>`;
     }).join('')+'<b>舞　台</b>'}</div>
   <div class="gold-confirm case-wrap"><span aria-live="polite">${s.issued?'金箔请柬':places}${s.seats.length?'　¥'+price*s.seats.length:''}</span>
   ${s.issued?action('edit','改座')+action('stamp',s.stamp?'撤销盖章':'盖章入场',s.stamp):action('issue','生成请柬',null,'','',!s.seats.length)}</div>`;
 },
 act(s,op,n){
  if(op==='slot')s.slot=n;
  if(op==='seat'){if(!s.seats.includes(n)&&s.seats.length===2)s.seats.shift();toggleChoice(s.seats,n)}
  if(op==='issue'){s.issued=true;return 'stamp'}if(op==='edit'){s.issued=s.stamp=false;return 'seat:'+s.seats[0]}
  if(op==='stamp')s.stamp=!s.stamp;
 }
});

// Instance: german
defineInstance('german',{
 title:'FM 机械调谐台',icon:'Radio',tip:'旋转右侧大旋钮，点刻度或用方向键精调。按下存台再选预置键，之后按同一键即可调回。',
 start:()=>({f:987,presets:[903,987,1046],write:false}),
 adopt(s,m){if(m.n!=null)s.f=radioStations[m.n%3][0]},
 render(s){
  return `<div class="fm-unit"><header class="case-row"><h2>FM　101</h2><small>${s.write?'选择存储位置':radioName(s.f)}　·　${(s.f/10).toFixed(1)} MHz</small></header>
   <div class="fm-front canvas-graphic"><div>${caseDrawing(radioFace(s))}</div>
    ${action('tune','',null,'fm-rotor drag-plane','调谐旋钮，当前 '+s.f/10+' MHz')}
    <input type="range" min="880" max="1080" aria-label="频率刻度" data-adjust="f" value="${s.f}"></div>
   <div class="fm-keys">${action('store','存台',s.write)}${s.presets.map((v,i)=>action('slot:'+i,'<small>M'+(i+1)+'</small>'+(v/10).toFixed(1),s.f===v&&!s.write)).join('')}</div>
   </div>`;
 },
 act(s,op,n){if(op==='store')s.write=!s.write;if(op==='slot'){if(s.write)s.presets[n]=s.f;else s.f=s.presets[n];s.write=false}if(op==='tune')s.f=s.f===1080?880:s.f+1},
 adjust(s,k,x,r){
  s.f=caseLimit(Math.round(x),880,1080);
  $('.fm-front>div',r).innerHTML=caseDrawing(radioFace(s));$('input',r).value=s.f;
  $('.fm-rotor',r).setAttribute('aria-label','调谐旋钮，当前 '+s.f/10+' MHz');
  $('header small',r).textContent=(s.write?'选择存储位置':radioName(s.f))+'　·　'+(s.f/10).toFixed(1)+' MHz';
  $$('[data-choice^="slot:"]',r).forEach((el,i)=>el.setAttribute('aria-pressed',s.f===s.presets[i]&&!s.write));
 },
 key(s,e,r){if(e.target.matches('.fm-rotor'))return caseArrows(e,k=>this.adjust(s,'f',s.f+k,r))},
 bind(s,r){caseDrag(r,'.fm-rotor',{start:d=>d.old=s.f,move:d=>{
  const a=Math.atan2(d.u-50,50-d.v)*180/Math.PI;this.adjust(s,'f',980+a/1.4,r);
 },end:(d,c)=>{if(c)this.adjust(s,'f',d.old,r)}})}
});

// Instance: liquid|travel habitat
defineInstance('liquid',{
 title:'透镜选片台',icon:'Aperture',tip:'横拖透镜核对画面细节，按住原图对照，选择照片加入选集。',
 start:()=>({x:51,zoom:1.6,i:0,selected:[]}),
 adopt(s,m){if(m.local?.x!=null)s.x=+m.local.x;if(m.n!=null)s.i=m.n%3},
 art(s,plain=false){
  const pic=artwork([1,2,3,12][s.i]),x=(156+s.x*3.28)/6.4;
  return pic+(plain?'':'<span class="focus-lens" style="--at:'+x+'%;--z:'+s.zoom+'">'+pic+'</span><span class="focus-ring" style="left:'+x+'%"></span>');
 },
 render(s){
  return `<div class="lens-bench canvas-graphic"><button class="drag-x" data-choice="slide" aria-label="移动透镜">${this.art(s)}</button>
   <button class="lens-rim" data-choice="zoom" aria-label="切换倍率" style="left:${(156+s.x*3.28)/6.4}%">${s.zoom.toFixed(1)} ×</button></div>
   <div class="lens-tray case-wrap"><h2>选片</h2><small>0${s.i+1} / 04</small>
   ${choices(['白帆','拱门','茶山','庭院'],s.i,'sheet')}${action('hold','按住对照')}</div>
    <div class="lens-picks case-wrap">${action('pick',s.selected.includes(s.i)?'移出选集':'＋ 加入选集',s.selected.includes(s.i))} 选集 · ${s.selected.length}${s.selected.map(j=>action('saved:'+j,artwork([1,2,3,12][j]),null,'','查看选片 '+(j+1))).join('')}</div>`;
 },
 act(s,op,n){
  if(op==='zoom')s.zoom=s.zoom===1.6?2:s.zoom===2?1.2:1.6;
  if(op==='pick')toggleChoice(s.selected,s.i);
  if(op==='sheet'||op==='saved')s.i=n;if(op==='slide')s.x=s.x>=86?14:s.x+18;
 },
 shift(s,r,x){s.x=caseLimit(x);$('.drag-x',r).innerHTML=this.art(s);$('.lens-rim',r).style.left=(156+s.x*3.28)/6.4+'%'},
 key(s,e,r){if(e.target.dataset.choice==='slide')return caseArrows(e,d=>this.shift(s,r,s.x+d*5))},
 bind(s,r){
  caseDrag(r,'.drag-x',{start:d=>d.old=s.x,move:d=>this.shift(s,r,d.old+d.dx/d.box.width*195),end:(d,c)=>{if(c)this.shift(s,r,d.old)}});
  const show=plain=>{$('.drag-x',r).innerHTML=this.art(s,plain);$('.lens-rim',r).hidden=plain};
  r.addEventListener('pointerdown',e=>{if(e.target.dataset.choice==='hold'){e.target.setPointerCapture(e.pointerId);show(true)}});
  r.addEventListener('keydown',e=>{if(e.target.dataset.choice==='hold'&&[' ','Enter'].includes(e.key)){e.preventDefault();show(true)}});
  for(const ev of ['keyup','pointerup','pointercancel','focusout','lostpointercapture'])r.addEventListener(ev,e=>{if(e.target.dataset.choice==='hold')show(false)});
 }
});

// Instance: m3
defineInstance('m3',{
 title:'花瓣专注钟',icon:'Timer',tip:'选专注或休息，在花瓣盘上读剩余时间。暂停后可改时长或提前结束，记录留在下方。',
 start:()=>({i:0,durations:[25,5,15],left:1500,until:0,log:[]}),
 adopt(s,m){if(m.n!=null){s.i=m.n%3;s.left=s.durations[s.i]*60}},
 clock(t){return [Math.floor(t/60),t%60].map(v=>String(v).padStart(2,'0')).join(':')},
 render(s){
  const m=s.durations[s.i],active=s.until>0;
  return `<div class="petal-clock" data-mode="${s.i}"><div class="petal-modes">${['专注','短休','长休'].map((v,i)=>action('mode:'+i,v,i===s.i,'','',active)).join('')}</div>
   <div class="petal-face">${sv('320 320',fills(12,k=>`<circle cx="160" cy="57" r="47" fill="var(--petal)" transform="rotate(${k*30} 160 160)"/>`)+'<circle cx="160" cy="160" r="108" fill="var(--petal)"/><circle class="petal-track" cx="160" cy="160" r="103" stroke="currentColor" stroke-width="5" transform="rotate(-90 160 160)" pathLength="100" stroke-dasharray="'+(100-s.left/m/60*100)+' 100"/>')}
    <h2>${this.clock(s.left)}</h2><small>${active?'计时中':s.left===m*60?'准备开始':'已暂停'}</small></div>
    <div class="petal-actions case-wrap">${action('start',active?'Ⅱ　暂停':s.left<m*60?'▶　继续':'▶　开始',active)}
     ${active?'':action('tune','调时',!!s.tune)+(s.left<m*60?action('finish','结束'):'')}</div>
    ${!active&&s.tune?`<div class="case-row">${action('less','−',null,'','减一分钟',m===1)}<b>${m} 分钟</b>${action('more','＋',null,'','加一分钟',m===60)}</div>`:''}
    <output>${s.log.length?'最近完成　'+s.log.slice(-3).join('　'):'本次尚无记录'}</output></div>`;
 },
 finish(s){s.log.push(['专注','短休','长休'][s.i]+' '+this.clock(s.durations[s.i]*60-s.left));s.left=s.durations[s.i]*60;s.until=0;s.tune=false},
 act(s,op,n){
  if(op==='mode'&&n!==s.i){s.i=n;s.left=s.durations[n]*60;s.tune=false}
  if(op==='start'){s.tune=false;s.until=s.until?0:Date.now()+s.left*1000}
  if(op==='tune')s.tune=!s.tune;
  if(op==='less'||op==='more'){s.durations[s.i]+=op==='less'?-1:1;s.left=s.durations[s.i]*60}
  if(op==='finish'){this.finish(s);return 'start'}
 },
 bind(s,r){
  const timer=setInterval(()=>{
   if(!s.until)return;
   const left=Math.max(0,Math.ceil((s.until-Date.now())/1000));
   if(s.left===left)return;
   s.left=left;
   if(!left){this.finish(s);caseRedraw(r,this,s);return}
   $('h2',r).textContent=this.clock(left);$('.petal-track',r).setAttribute('stroke-dasharray',(100-left/s.durations[s.i]/60*100)+' 100');
  },200);
  return ()=>{clearInterval(timer);s.until=0};
 }
});

// Instance: noir-neon
defineInstance('noir-neon',{
 title:'夜雨分镜剪辑',icon:'Film',tip:'切换灯组、调雨量，再把镜头加入时间线。回看选定的镜头，可以替换或删除。',
 start:()=>({i:0,rain:42,reel:[],slot:0,bank:[null,{i:1,rain:80}]}),
 adopt(s,m){if(m.n!=null)s.i=m.n%4},
 art(s){return caseDrawing(alley({i:s.i,rain:s.rain/42}))},
 render(s){
  return `<div class="alley-window canvas-graphic" style="--reflection:${s.rain/110}">
    <div class="alley-picture">${this.art(s)}</div>
    ${action('pink','',!(s.i&1),'alley-pink','夜雨招牌')+action('blue','',!(s.i&2),'alley-blue','OPEN 侧灯')}
    </div><div class="alley-console"><div><h2>夜雨巷</h2><small>分镜预设　0${s.slot+1}</small></div>
    <label>雨量　<output>${s.rain}%</output>${slider('rain','雨量',s.rain)}</label>
    <div class="case-wrap">${choices(['A','B'],s.slot,'slot')+action('save',s.saved?'已存入':'存为预设')}</div></div>
    <div class="night-reel case-wrap">${action('cut','＋ 加镜头',null,'','',s.reel.length===5)}<span>${s.reel.length*3} 秒</span>${s.reel.map((v,j)=>action('view:'+j,(3*j)+'s · '+v.rain+'%',s.at===j)).join('')}${s.at!=null?action('update','替换')+action('remove','删除'):''}</div>`;
 },
 act(s,op,n){
  s.saved=false;
  if(op==='cut'){s.at=s.reel.length;s.reel.push({i:s.i,rain:s.rain})}
  if(op==='view'){s.at=n;Object.assign(s,s.reel[n])}
  if(op==='update')s.reel[s.at]={i:s.i,rain:s.rain};
  if(op==='remove'){s.reel.splice(s.at,1);s.at=null;return 'cut'}
  if(op==='pink'||op==='blue')s.i^=op==='pink'?1:2;
  if(op==='slot'){s.slot=n;if(s.bank[n])Object.assign(s,s.bank[n])}
  if(op==='save'){s.saved=true;s.bank[s.slot]={i:s.i,rain:s.rain}}
 },
 adjust(s,k,v,r){s.rain=v;s.saved=false;$('.alley-picture',r).innerHTML=this.art(s);$('output',r).textContent=v+'%';$('.alley-window',r).style.setProperty('--reflection',v/110);$('[data-choice=save]',r).textContent='存入景位'}
});

// Instance: acid
defineInstance('acid',{
 title:'现场演出排期',icon:'Music',tip:'按时段看各舞台阵容，选择演出加入自己的行程。每场对应一枚荧光花形。',
 start:()=>({x:64,y:36,beat:0,shots:[]}),
 adopt(s,m){if(m.n!=null)s.beat=m.n%4},
 flower({x,y,beat}){
  const n=[11,8,15,6][beat],height=128+(100-y)*1.24;
  const petals=fills(n,j=>`<g transform="rotate(${360*j/n})"><path d="M0 5Q-108 -105 -18 -${height}Q61 -${height+30} 44 -107Z" fill="currentColor"/>
    ${fills(6,k=>`<path d="M0 0Q${-82+k*22} -104 ${-17+k*6} -${height-24}" stroke="#171616" stroke-width="2.5"/>`)}</g>`);
  return sv('600 550',`<g transform="translate(300 278) rotate(${beat*28+y/4})"><g color="#c682f9" transform="translate(${(x-50)*.83} 12)">${petals}</g><g color="#c5ff19">${petals}</g><circle r="35" fill="#171717" stroke="#c5ff19" stroke-width="7"/></g>`);
 },
 render(s){
  const acts=['空弦','雾岛','无界列车','夜行生物'],slots=['16:30','18:00','19:20','21:00'];
  return `<div class="rave-poster drag-plane"><h2>ACID<br>LIVE</h2><small>SET.0${s.beat+1}</small>
   <div class="rave-flower">${this.flower(s)}</div>
   <button data-choice="target" aria-label="调整错色与振幅" style="left:${s.x}%;top:${s.y}%">＋</button></div>
   <div class="rave-controls"><section>${acts.map((name,j)=>action('set:'+j,slots[j]+'　'+name+' · '+(j%2?'B':'A'),s.beat===j)).join('')}</section><output>SHIFT ${s.x}　AMP ${100-s.y}</output>${action('beat','下一场　↯')+action('record',s.shots.some(v=>v.beat===s.beat)?'移出行程':'加入行程')}
   <div>${s.shots.map((p,i)=>action('cue:'+i,slots[p.beat]+' '+acts[p.beat],false,'','查看行程 '+acts[p.beat])).join('')}</div></div>`;
 },
 act(s,op,n){
  if(op==='beat')s.beat=(s.beat+1)%4;
  if(op==='target'){s.x=100-s.x;s.y=100-s.y}
  if(op==='set')s.beat=n;
  if(op==='record'){
   const j=s.shots.findIndex(v=>v.beat===s.beat);
   if(j>=0)s.shots.splice(j,1);else s.shots.push({x:s.x,y:s.y,beat:s.beat});
   s.shots.sort((a,b)=>a.beat-b.beat);
  }
  if(op==='cue')Object.assign(s,s.shots[n]);
 },
 set(s,r,x,y){
  s.x=Math.round(caseLimit(x,8,92));s.y=Math.round(caseLimit(y,8,92));
  $('.rave-flower',r).innerHTML=this.flower(s);
  Object.assign($('.rave-poster button',r).style,{left:s.x+'%',top:s.y+'%'});
  $('output',r).textContent='SHIFT '+s.x+'　AMP '+(100-s.y);
 },
 key(s,e,r){if(e.target.dataset.choice==='target')return caseArrows(e,d=>{const horiz=/Right|Left/.test(e.key);this.set(s,r,s.x+(horiz?d*4:0),s.y-(horiz?0:d*4))})},
 bind(s,r){caseDrag(r,'.rave-poster',{start:d=>d.old=[s.x,s.y],move:d=>this.set(s,r,d.u,d.v),end:(d,c)=>{if(c)this.set(s,r,...d.old)}})}
});

// Instance: nouveau
defineInstance('nouveau',{
 title:'花木辨识手册',icon:'Flower2',tip:'切换月份，按叶形和花瓣辨认植物。翻看花笺，选两份标本对照。',
 species:[['水仙','早春','清雅','二月'],['鸢尾','初夏','信念','五月'],['金百合','盛夏','祝福','七月'],['秋菊','深秋','长久','十月'],['山茶','冬日','坚韧','十二月']],
 start:()=>({i:1,open:false,pressed:[]}),
 adopt(s,m){s.i=m.n===2?2:1;s.open=m.n===1},
 render(s){
  const i=s.i,[name,season,meaning,month]=this.species[i],base=[2,0,1,1,0][i];
  const features=['带形长叶 · 六瓣围合，中央有副冠','剑形叶 · 外轮花被下垂，内轮直立','披针形叶 · 六片花被向外舒展','裂叶有锯齿 · 多枚小花聚成花盘','厚叶有光泽 · 花瓣层叠，叶缘细齿'];
  const flower=flowerFrame({i:base}).replace(bloomNames[base]+'　花笺',s.open?month+' · '+meaning:name+'　花笺').replaceAll(['#9a5a78','#c88026','#eac661'][base],['#fae18b','#aa7eab','#d99432','#e8ac30','#be495a'][i]);
  return `<div class="herb-window canvas-graphic">${flower}
   ${this.species.map((v,j)=>`<button data-choice="month:${j}" style="left:${[8,22,50,78,92][j]}%;top:${[56,22,11,22,56][j]}%" aria-pressed="${j===i}">${v[3]}${s.pressed.includes(j)?' ✓':''}</button>`).join('')}
   ${action('info','',s.open,'herb-bud','翻看'+name+'花笺')}</div>
   <div class="herb-sheet"><div><small>FLORA　·　${season}</small><h2>${name}</h2></div>${action('infoKey',s.open?'合上花笺':'查看花笺',s.open)}
   ${action('press',s.pressed.includes(i)?'取回标本':'压入册中',s.pressed.includes(i))}</div>
   <p class="herb-trait">${month}　${features[i]}</p>
   <div class="herb-index case-wrap">${s.pressed.map(j=>action('saved:'+j,'<b>'+this.species[j][0]+' · '+this.species[j][3]+'</b><span>'+features[j]+'</span>')).join('')||'收藏后可对照叶形和花瓣'}</div>`;
 },
 act(s,op,n){if(op==='month'||op==='saved'){s.i=n;s.open=op==='saved'}if(op==='info'||op==='infoKey')s.open=!s.open;if(op==='press')toggleChoice(s.pressed,s.i)}
});

// Instance: cyber-grid
defineInstance('cyber-grid',{
 title:'舞台音频接线',icon:'AudioLines',tip:'从话筒连接前级和效果器，再接到音箱。切换旁路对照信号电平与路径。',
 nodes:[[10,50],[36,23],[36,77],[64,23],[64,77],[90,50]],
 names:['MIC','+6','−3','REV','DLY','OUT'],
 start:()=>({route:[0],hint:'',bypass:false}),
 adopt(s,m){s.route=m.n===2?[0,1,3,5]:m.n===1?[0,1]:[0];s.hint=''},
 render(s){
  const path=(s.bypass?[0,5]:s.route).map(i=>this.nodes[i]).map(([x,y])=>x*6+','+y*3.4).join(' ');
  const connected=s.route.at(-1)===5,level=-12+(s.bypass?0:(s.route[1]===1?6:-3)+(s.route[2]===3?-2:-1));
  return `<header class="case-row"><h2>PATCH<span> / </span>06</h2><small>${connected?'● ONLINE':'○ STANDBY'}</small></header>
   <div class="neon-patch drag-plane">${sv('600 340',`<g stroke="#bda6ff47" stroke-width="3" stroke-dasharray="5 8"><path d="M60 170L216 78H384L540 170 384 262H216ZM216 78L384 262M216 262L384 78"/></g>
    <polyline points="${path}" stroke="#2fffe1" stroke-width="6" stroke-linejoin="round"/>
    <path class="patch-ghost" stroke="#ff66df" stroke-width="4" stroke-dasharray="8 5"/>
    ${connected?`<circle r="8" fill="white"><animateMotion dur="1.35s" repeatCount="1" fill="freeze" path="M${path.replaceAll(' ','L')}"/></circle>`:''}`)}
    ${this.nodes.map(([x,y],j)=>`<button data-choice="link:${j}" style="left:${x}%;top:${y}%" aria-pressed="${s.route.includes(j)}">${this.names[j]}</button>`).join('')}</div>
   <div class="patch-bus case-wrap"><span>话筒 −12 dB</span><span>${s.bypass?'直通':s.route[2]===3?'混响 −2 dB':s.route[2]===4?'延迟 −1 dB':'选择混响或延迟'}</span>
   <meter aria-label="模拟输出" min="-30" max="0" value="${connected?level:-30}"></meter><b>${connected?level+' dB':'未接通'}</b>
   ${action('bypass',s.bypass?'恢复效果':'旁路',s.bypass,'','',!connected)}</div>
   <div class="case-row patch-read"><output role="status">${s.hint||(connected?'已送达　':'接线中　')+(s.bypass?[0,5]:s.route).map(j=>this.names[j]).join(' → ')}</output>
   ${action('undo','拆一段',null,'','',s.route.length===1)}${action('reset','重置')}</div>`;
 },
 act(s,op,n){
  s.hint='';
  if(op==='bypass'){s.bypass=!s.bypass;return}
  s.bypass=false;
  if(op==='reset')s.route=[0];
  if(op==='undo'&&s.route.length>1)s.route.pop();
  if(op!=='link')return;
  const level=[0,1,1,2,2,3][n];
  if(level>s.route.length){s.hint='先接相邻的一列';return}
  if(s.route.at(-1)===n&&n){s.route.pop();return}
  s.route=s.route.slice(0,level).concat(n);
 },
 bind(s,r){caseDrag(r,'.neon-patch',{
  start:d=>{const hit=document.elementFromPoint(d.x,d.y)?.closest('[data-choice]');d.from=hit?Number(hit.dataset.choice.split(':')[1]):-1},
  move:d=>{if(!s.route.includes(d.from))return;const [x,y]=this.nodes[d.from];$('.patch-ghost',r).setAttribute('d','M'+x*6+' '+y*3.4+'L'+d.u*6+' '+d.v*3.4)},
  end:(d,c)=>{
   if(!d.moved)return;
   const nearest=this.nodes.findIndex(([x,y])=>Math.hypot((x-d.u)*d.box.width/100,(y-d.v)*d.box.height/100)<Math.max(26,d.box.width*.075));
   if(!c&&nearest>=0&&s.route.includes(d.from)&&nearest!==d.from){
    if([0,1,1,2,2,3][nearest]===s.route.indexOf(d.from)+1)this.act(s,'link',nearest);
    else s.hint='请接到右侧相邻节点';
   }
   caseRedraw(r,this,s);
  }
 })}
});

// Instance: grey
defineInstance('grey',{
 title:'GX 收音机拆解图鉴',icon:'Layers',tip:'点机身上的部件查看放大样本。钉住两处并排比较，再点样本取消固定。',
 parts:[['外壳','铝合金','细砂喷砂'],['扬声网','不锈钢','微孔冲压'],['音量旋钮','铝合金','滚花车削'],['指示槽','树脂','哑光注塑'],['固定螺钉','碳钢','表面发黑']],
 start:()=>({i:1,pins:[]}),
 adopt(s,m){if(m.n!=null)s.i=m.n%5},
 render(s){
  const i=s.i;
  return `<header class="case-row"><h2>GX–0${i+1}</h2><small>FORM　/　MATERIAL　　1∶1</small></header>
   <div class="gx-cut"><div class="gx-case">
    ${this.parts.map(([name],j)=>action('part:'+j,'<i class="gx-surface gx-'+j+'"></i><b>0'+(j+1)+'</b>',i===j,'gx-zone z-'+j,name)).join('')}
   </div></div>
   <div class="gx-detail"><div class="gx-loupe"><i class="gx-surface gx-${i}"></i></div>
    <div><small>0${i+1}　/　05</small><h3>${this.parts[i][0]}</h3><p>${this.parts[i][1]} · ${this.parts[i][2]}</p></div>
    ${action('pin',s.pins.includes(i)?'取消固定':'＋ 固定比较',s.pins.includes(i))}
   </div>
   ${s.pins.length?'<div class="gx-pins">'+s.pins.map(j=>action('remove:'+j,'<i class="gx-surface gx-'+j+'"></i><span>'+this.parts[j].join('<br>')+'</span> ×',null,'','取消固定'+this.parts[j][0])).join('')+'</div>':''}`;
 },
 act(s,op,n){if(op==='part')s.i=n;if(op==='pin'){toggleChoice(s.pins,s.i);if(s.pins.length>2)s.pins.shift()}if(op==='remove'){toggleChoice(s.pins,n);return 'pin'}}
});

// Instance: swiss-edit|travel habitat
defineInstance('swiss-edit',{
 title:'建筑摄影编排台',icon:'Camera',tip:'按底部编号换照片，点击画面换裁切方向。横移滑标调整留白，每张照片分别记住构图。',
 start:()=>({i:0,frames:spreads.map(()=>({crop:0,margin:6})),select:[],proof:false}),
 adopt(s,m){if(m.n!=null)s.i=m.n%spreads.length},
 render(s){
  const [name,caption,index]=spreads[s.i],f=s.frames[s.i],list=spreads.map((_,j)=>j).filter(j=>!s.proof||s.select.includes(j));
  return `<div class="form-work" data-crop="${f.crop}" style="--margin:${f.margin}%">
    <button class="form-photo" data-choice="crop" aria-label="切换裁切方向">${scenePhoto(index,'',true)}</button>
    <h2>${name}.</h2><small>Fotografie　/　${caption}</small><b>0${s.i+1}</b></div>
    <div class="form-order case-row">${list.map(j=>action('frame:'+j,'0'+(j+1)+(s.select.includes(j)?' •':''),s.i===j)).join('')}</div>
    <div class="form-tools case-wrap"><label>留白${slider('margin','画面留白',f.margin,0,19)}<output>${f.margin}%</output></label>
     ${action('choose',s.select.includes(s.i)?'取消入选':'＋ 入选',s.select.includes(s.i))}${action('proof',s.proof?'全部底片':'入选集 '+s.select.length,s.proof,'','',!s.select.length)}</div>`;
 },
 adjust(s,k,v,r){s.frames[s.i].margin=v;$('.form-work',r).style.setProperty('--margin',v+'%');$('output',r).textContent=v+'%'},
 act(s,op,n){
  if(op==='crop')s.frames[s.i].crop=1-s.frames[s.i].crop;
  if(op==='frame')s.i=n;
  if(op==='choose'){toggleChoice(s.select,s.i);if(!s.select.length)s.proof=false}
  if(op==='proof')s.proof=!s.proof;
  if(s.proof&&!s.select.includes(s.i))s.i=s.select[0];
 }
});

// Instance: uber
defineInstance('uber',{
 title:'地图叫车与接驾',icon:'Map',tip:'选目的地、上车点和车型，模拟叫车。跟踪车辆接近上车点，随时可以改点或取消。',
 start:()=>({to:0,mode:2,pickup:0,car:0,step:-1}),
 adopt(s,m){if(m.n!=null)s.to=m.n%3;s.mode=m.local?.mode??2;s.step=-1},
 render(s){
  const {to,mode,pickup,car,step}=s,[name,,distance,minutes]=guides[to],on=step>=0;
  const eta=minutes[mode]+(pickup?2:0),pins=[[88,245],[154,212]],pos=[[[54,159],[72,202],[88,245]],[[153,80],[154,143],[154,212]]][pickup];
  const origin=pickup?'青园路口':'青园站';
  let map=routeMap(to,mode,-1,'mono').replace('pd-map','ride-plan');
  if(pickup)map=map.replaceAll('M88 245L154 212','M154 212').replaceAll('M88 245L54 159','M154 212L154 143L54 159').replace('cx="88" cy="245"','cx="154" cy="212"');
  return `<div class="ride-map canvas-graphic">${map}
    <span class="ride-spot" style="left:${pins[pickup][0]/5.2}%;top:${pins[pickup][1]/3.2}%">${origin}</span>
    ${on?`<span class="ride-car" style="left:${pos[step][0]/5.2}%;top:${pos[step][1]/3.2}%"></span>`:''}
    <div class="ride-to">${action('to',name+'　↗',null,'','更换目的地',on)}</div></div>
   <div class="ride-drawer"><header class="case-row"><h2>${on?['正在接驾','即将到达','车辆已到'][step]:name}</h2><small>${on?['约 3 分钟','约 1 分钟',origin][step]:distance+'　·　'+transit[mode]+' '+eta+' 分钟'}</small></header>
    ${on?`<p>${car?'舒适型':'经济型'}　·　${origin} → ${name}</p>`:`<div class="ride-modes">${choices(['步行','骑行','乘车'],mode,'mode')}</div>
     <div class="case-row ride-select">${action('pickup','从 '+origin+' 出发 ⌄') }${mode===2?action('car',(car?'舒适型':'经济型')+'　¥'+([16,22,11][to]+car*9+pickup*2)+' ⌄'):''}</div>`}
    <div class="ride-action">${on?action('cancel','修改地点'):''}${mode!==2?action('ride','切换到叫车'):action('step',!on?'确认模拟叫车':step===2?'结束模拟':'查看接驾进度')}</div></div>`;
 },
 act(s,op,n){
  if(op==='to')s.to=(s.to+1)%3;if(op==='mode')s.mode=n;if(op==='ride')s.mode=2;
  if(op==='pickup')s.pickup=1-s.pickup;if(op==='car')s.car=1-s.car;
  if(op==='step')s.step=s.step===2?-1:s.step+1;
  if(op==='cancel'){s.step=-1;return 'pickup'}
 }
});

// Instance: candy
defineInstance('candy',{
 title:'夏日音乐节选票',icon:'Music',tip:'按日期查看乐队和演出时间，选择人数生成入场卡预览。返回可以改场次和人数。',
 start:()=>({i:0,n:1,issued:false}),
 adopt(s,m){s.i=m.n%5;s.issued=false},
 render(s){
  const i=s.i,cost=[168,198,188,158,208][i],groups=[['泡泡宇宙','汽水乐团','霓虹巴士'],['夏日放映','桃子电台','纸飞机'],['小岛漫游','宇航员','海盐公路'],['流星小队','向晚','蓝莓之夜'],['阳光跳水台','踢踏雨','云朵船']][i];
  return `<section class="soda-art">${festivalStar(i)}<h2>POP<br>WAVE!</h2><b>滨水公园　夏日音乐节</b></section>
    <section class="soda-desk case-stack">
     <div class="case-row"><h3>${s.issued?'入场卡预览':'选场次'}</h3><small>08 / ${16+i}　露天舞台</small></div>
     ${s.issued?'':`<div class="soda-days">${choices(['16 日','17 日','18 日','19 日','20 日'],i,'day')}</div>`}
     <ol>${groups.map((v,j)=>`<li class="case-row"><b>${v}</b><time>${17+j*2}:30</time></li>`).join('')}</ol>
     <div class="case-row"><strong>¥ ${cost*s.n}</strong>${s.issued?'<span>'+s.n+' 人 · 仅供预览</span>':`<div class="case-wrap">${action('less','−',null,'','减少人数',s.n===1)}<b>${s.n} 人</b>${action('more','＋',null,'','增加人数',s.n===4)}</div>`}</div>
     ${action(s.issued?'edit':'issue',s.issued?'修改选票':'预览入场卡　→',null,'soda-go')}</section>`;
 },
 act(s,op,n){
  if(op==='day')s.i=n;
  if(op==='more'||op==='less')s.n+=op==='more'?1:-1;
  if(op==='issue'||op==='edit'){s.issued=op==='issue';return s.issued?'edit':'issue'}
 }
});

// Instance: riso
defineInstance('riso',{
 title:'印刷市集海报打样',icon:'Printer',tip:'对照单版和合印，校准红版。留样后可继续调整，恢复满意的版本并导出 SVG。',
 start:()=>({x:1,i:0,proof:null}),
 adopt(s,m){s.x=m.value??1},
 render(s){
  const print=`<svg data-print="" viewBox="0 0 360 440" xmlns="http://www.w3.org/2000/svg" aria-label="市集印稿" role="img">
    <rect width="360" height="440" fill="#f7ecd2"/>
    <defs><pattern id="riso-weave" patternUnits="userSpaceOnUse" width="4" height="4"><circle r=".9" cx="1" cy="1" fill="#273784"/></pattern></defs>
    <g fill="#f45842" style="mix-blend-mode:multiply" transform="translate(${s.x*3} 0)" opacity="${s.i===1?0:1}"><circle cx="219" cy="239" r="107"/><path d="M29 46h118v9H29zM29 376h300v10H29z"/></g>
    <g fill="#243a86" style="mix-blend-mode:multiply" opacity="${s.i===2?0:1}"><circle cx="125" cy="239" r="102" fill="url(#riso-weave)"/>
    <text x="29" y="37" font-family="Arial" font-weight="bold" font-size="16">02—09　 PRINT FAIR</text><text font-family="Arial" font-weight="900" font-size="115" letter-spacing="-9"><tspan x="20" y="160">Riso</tspan><tspan x="20" y="341">club.</tspan></text>
    <text x="28" y="413" font-size="15">独立印刷市集　／　二号仓库</text></g></svg>`;
  return `<div class="proof-paper">${print}</div><section class="case-stack"><small>02 / 09　独立印刷市集</small><h2>海报打样</h2>
   <div class="case-wrap">${choices(['合印','靛蓝','朱红'],s.i,'layer')}</div>
   <div class="case-row">红版偏移 ${action('minus','−',null,'','红版左移',s.x<=-8)}<output>${s.x} mm</output>${action('plus','＋',null,'','红版右移',s.x>=8)}</div>
   <div class="case-wrap">${action('proof','留样')}${action('restore',s.proof===null?'尚无留样':'恢复 '+s.proof+' mm',null,'','恢复留样',s.proof===null)}</div>
   ${action('export','导出'+['合印','靛蓝版','朱红版'][s.i]+' SVG',null,'press-save')}</section>`;
 },
 act(s,op,n,r){
  if(op==='layer')s.i=n;
  if(op==='minus'||op==='plus'){s.x+=op==='minus'?-1:1;s.i=0}
  if(op==='proof')s.proof=s.x;
  if(op==='restore'){s.x=s.proof;s.i=0}
  if(op==='export')savePrint(r);
 }
});

// Instance: mesh
defineInstance('mesh',{
 title:'Flow 睡眠声景',icon:'Moon',tip:'拖动光心混合雨声与海浪，也可分别调节。选择时长后点播放，时间到或离开页面会停止。',
 start:()=>({i:0,x:38,y:32,time:1,left:1800,until:0,silent:false}),
 adopt(s,m){s.i=m.n;[s.x,s.y]=m.source||[38,32]},
 clock(t){return [Math.floor(t/60),t%60].map(v=>String(v).padStart(2,'0')).join(':')},
 render(s){
  const names=['暮色','潮汐','深夜'];
  return `<div class="flow-space" data-sky="${s.i}" style="--x:${s.x}%;--y:${s.y}%">
    ${action('point','<b>flow.</b><i>✦</i>',null,'flow-art drag-plane','拖动光心调节声景，方向键微调')}
    <div class="flow-dial"><span>${names[s.i]}　/　睡眠声景</span><output>${this.clock(s.left)}</output></div>
    ${action('play',ic(s.until?'Pause':'Play')+(s.until?'暂停':'播放声景'),!!s.until,'flow-play')}</div>
    <section class="case-stack"><h2>自然混音</h2>
     <div class="case-wrap">${choices(names,s.i,'preset')}</div>
     ${['雨声','海浪'].map((label,j)=>`<label><span class="case-row">${label}<output>${j?s.x:100-s.y}%</output></span>${slider(j?'sea':'rain',label,j?s.x:100-s.y)}</label>`).join('')}
     <div class="case-row flow-time"><b>定时关闭</b>${action('reset','重置')}</div>
     <div class="case-wrap">${choices(['15 分','30 分','45 分'],s.time,'timer')}</div>
     ${s.silent?'<p role="status">此浏览器无法播放声音，请允许音频后重试。</p>':''}</section>`;
 },
 act(s,k,n,r){
  if(k==='preset'){s.i=n;[s.x,s.y]=[[38,32],[84,74],[21,58]][n]}
  if(k==='timer'||k==='reset'){
   if(k==='timer')s.time=n;
   s.left=(s.time+1)*900;
   s.until=k==='timer'&&s.until?Date.now()+s.left*1000:0;
  }
  if(k==='point')s.x=s.x>70?20:s.x+20;
  if(k==='play'){
   s.silent=false;
   if(!s.left)s.left=(s.time+1)*900;
   s.until=s.until?0:Date.now()+s.left*1000;
  }
  r.updateMix?.();
 },
 move(s,r,x,y){
  s.x=Math.round(caseLimit(x));s.y=Math.round(caseLimit(y));
  const t=$('.flow-space',r).style;t.setProperty('--x',s.x+'%');t.setProperty('--y',s.y+'%');
  $$('label',r).forEach((el,i)=>{const v=i?s.x:100-s.y;$('input',el).value=v;$('output',el).textContent=v+'%'});
  r.updateMix?.();
 },
 adjust(s,k,v,r){this.move(s,r,k==='sea'?v:s.x,k==='rain'?100-v:s.y)},
 key(s,e,r){if(e.target.closest('.flow-art'))return caseArrows(e,k=>this.move(s,r,s.x+(/Left|Right/.test(e.key)?k*2:0),s.y+(/Up|Down/.test(e.key)?-k*2:0)))},
 bind(s,r){
  let ctx,gains;
  const stop=()=>{if(ctx){ctx.close().catch(()=>{});ctx=null}gains=null};
  const failed=()=>{s.until=0;s.silent=true;stop();caseRedraw(r,this,s,'play')};
  r.updateMix=()=>{
   if(!s.until){stop();return}
   try{
    if(!ctx){
     const audio=ctx=new AudioContext();
     audio.resume().catch(()=>{if(ctx===audio)failed()});
     gains=[3000,330].map((hz,i)=>{
      const buffer=audio.createBuffer(1,audio.sampleRate*8,audio.sampleRate),wave=buffer.getChannelData(0);
      for(let j=0;j<wave.length;j++)wave[j]=(Math.random()*2-1)*(i?.62+.37*Math.cos(j*Math.PI*2/wave.length):1);
      const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
      source.buffer=buffer;source.loop=true;filter.frequency.value=hz;gain.gain.value=0;
      source.connect(filter).connect(gain).connect(audio.destination);source.start();return gain;
     });
    }
    gains.forEach((g,i)=>g.gain.setTargetAtTime(i?s.x*.003:(100-s.y)*.0013,ctx.currentTime,.06));
   }catch{failed()}
  };
  caseDrag(r,'.flow-art',{start:d=>d.old=[s.x,s.y],move:d=>this.move(s,r,d.u,d.v),end:(d,c)=>{if(c)this.move(s,r,...d.old)}});
  const timer=setInterval(()=>{
   if(!s.until)return;
   s.left=Math.max(0,Math.ceil((s.until-Date.now())/1000));
   if(!s.left){stop();s.until=0;caseRedraw(r,this,s);return}
   $('.flow-dial output',r).textContent=this.clock(s.left);
  },250);
  const pause=()=>{stop();s.until=0;caseRedraw(r,this,s)};
  window.addEventListener('pagehide',pause);
  return ()=>{window.removeEventListener('pagehide',pause);clearInterval(timer);s.until=0;stop();delete r.updateMix};
 }
});

// Instance: flat
defineInstance('flat',{
 title:'往返航班选座',icon:'Plane',tip:'按航段选座，查看靠窗或靠过道的位置。确认后可以回到原航段改座。',
 blocked:[[6,8,11,15,19],[1,3,8,9,15]],
 start:()=>({leg:0,seats:[0,23],saved:[0,23],fromCard:[]}),
 adopt(s,m){
  s.leg=m.n;
  m.seats?.forEach((code,j)=>{
   if(code===(s.fromCard[j]??['12A','15F'][j]))return;
   const place=(Number(code.slice(0,-1))-12)*6+'ABCDEF'.indexOf(code.at(-1));
   if(!this.blocked[j].includes(place)){s.seats[j]=place;s.fromCard[j]=code}
  });
 },
 render(s){
  const i=s.leg,place=s.seats[i],code=n=>(12+Math.floor(n/6))+'ABCDEF'[n%6],blocked=this.blocked[i],info=['靠窗','中间','靠过道','靠过道','中间','靠窗'];
  return `<section class="leg-info"><div class="case-wrap">${choices(['去程','回程'],i,'leg')}</div><small>Airway　/　${i?'06.28　16:10 – 17:40':'06.22　09:30 – 13:00'}</small>
   <h2>${i?'OSA':'SHA'} ${ic('Plane')} ${i?'SHA':'OSA'}</h2><p>${i?'大阪　→　上海':'上海　→　大阪'}　 ·　经济舱</p>
   <div role="status">已确认　<b>${code(s.saved[i])}</b></div></section>
   <section class="seat-plan case-stack"><div class="case-row"><h3>选择座位</h3><small>× 已占用</small></div>
   <div class="seat-grid">${Array.from({length:24},(_,j)=>(j%6===3?'<span>'+(12+Math.floor(j/6))+'</span>':'')+action('pick:'+j,blocked.includes(j)?'×':j===place?'✓':'ABCDEF'[j%6],place===j,'',code(j)+info[j%6],blocked.includes(j))).join('')}</div>
   <div class="case-row"><b>${code(place)}　${info[place%6]}</b>${action('confirm',place===s.saved[i]?'已确认':'确认改座',null,'leg-save','',place===s.saved[i])}</div></section>`;
 },
 act(s,op,n){
  if(op==='leg')s.leg=n;
  if(op==='pick')s.seats[s.leg]=n;
  if(op==='confirm'){s.saved[s.leg]=s.seats[s.leg];return 'pick:'+s.saved[s.leg]}
 }
});

// Instance: dark
defineInstance('dark',{
 title:'工作室资产总览',icon:'Wallet',tip:'在资金曲线上选一个时刻，查看账户构成与关联流水。固定基准后选择另一个点可以比较净变化。',
 start:()=>({i:0,p:6,anchor:null,detail:-1}),
 adopt(s,m){s.i=m.n;s.p=m.probe==null?6:Math.round(m.probe*6/[96,6,29][m.n]);s.anchor=null},
 render(s){
  const labels=[['00:00','04:00','08:00','12:00','16:00','20:00','24:00'],['06.24','06.25','06.26','06.27','06.28','06.29','06.30'],['06.01','06.06','06.11','06.16','06.21','06.26','06.30']][s.i];
  const accounts=['经营账户','项目专款','备用金'],parts=[.56,.29,.15],colors=['#5be1b7','#879bff','#e7ba73'];
  const items=[['销售入账','线上商店',0],['软件订阅','工作室许可',0],['设计稿酬','山野书店',1],['设备租赁','光影器材',2],['项目尾款','夏日音乐节',1],['场地费用','河岸影棚',0],['照片授权','旅行月刊',0]];
  const delta=[[925,-421,1260,-316,920,-452,1120],[520,680,-750,380,-690,1190,620],[320,-820,756,1040,600,-520,3040]][s.i];
  const order=[[0,1,2,3,4,5,6],[0,2,5,4,1,6,2],[6,3,0,2,4,5,2]][s.i];
  const end=[24860.50,23218.42,28672.25][s.i],data=delta.map((_,j)=>end-delta.slice(j+1).reduce((t,a)=>t+a,0)),value=data[s.p];
  const min=Math.min(...data),scale=104/(Math.max(...data)-min),dots=data.map((v,i)=>[6+i*58,124-(v-min)*scale]);
  const money=v=>v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),sign=v=>(v<0?'−':'+')+money(Math.abs(v));
  const pockets=parts.map((k,i)=>Math.round(k*end*100)/100-delta.reduce((t,v,j)=>t+(j>s.p&&items[order[j]][2]===i?v:0),0));
  pockets[2]=value-pockets[0]-pockets[1];
  const ref=s.anchor??0,change=value-data[ref];
  return `<header class="case-row"><h2>工作室资产</h2><div>${choices(['1 天','1 周','1 月'],s.i,'period')}</div></header>
   <div class="track-main"><section>
    <small>账户总额　/　USD</small><strong class="track-money">$${money(value)}</strong>
    <div class="track-foot case-row"><span>较 ${labels[ref]}　<b>${sign(change)}</b></span>${action('hold',s.anchor===null?'固定基准':'取消对照',s.anchor!==null)}</div>
    <div class="track-line"><svg viewBox="0 0 360 145" preserveAspectRatio="none" aria-hidden="true">
     <defs><linearGradient id="accountFog" x2="0" y2="1"><stop stop-color="#4be7b8" stop-opacity=".32"/><stop offset="1" stop-color="#4be7b8" stop-opacity="0"/></linearGradient></defs>
     <path d="M0 26H360M0 71H360M0 116H360" stroke="#364044" stroke-dasharray="2 3"/>
     <path d="M${dots.join(' L')}V145H6Z" fill="url(#accountFog)"/>
     <polyline points="${dots.join(' ')}" fill="none" stroke="#57e5bb" stroke-width="2" vector-effect="non-scaling-stroke"/>
     <path d="M${dots[s.p][0]} 0V145" stroke="#90f3d9" stroke-opacity=".6" stroke-dasharray="2 2"/></svg>
     ${dots.map(([x,y],j)=>`<button style="left:${x/3.6}%;top:${y/1.45}%" data-choice="point:${j}" aria-pressed="${j===s.p}" aria-label="${labels[j]} 余额 ${money(data[j])}"><i></i></button>`).join('')}</div>
     <div class="case-row track-time">${[0,3,6].map(j=>j===s.p?`<b>${labels[j]}</b>`:`<small>${labels[j]}</small>`).join('')}</div></section>
    <aside><b>资金分布</b><div class="track-bar">${pockets.map((p,i)=>`<i style="width:${p/value*100}%;background:${colors[i]}"></i>`).join('')}</div>
     ${pockets.map((p,i)=>`<div class="case-row"><span style="--dot:${colors[i]}">${accounts[i]}</span><b>${money(p)}</b></div>`).join('')}</aside></div>
   <section class="track-history"><div class="case-row"><b>关联流水</b><small>截至 ${labels[s.p]}</small></div>
    ${delta.slice(0,s.p+1).reverse().slice(0,3).map((v,k)=>{
      const j=s.p-k,[name,payer,acct]=items[order[j]];
      return action('entry:'+j,`<small>${labels[j]}</small><b>${name}</b><span>${accounts[acct]}</span><strong>${sign(v)}</strong>${ic(s.detail===j?'ChevronUp':'ChevronDown')}`,s.detail===j,v>0?'credit':'')+(s.detail===j?`<p>${payer} · ${accounts[acct]}　${v>0?'已入账':'已支付'}　交易后总额 $${money(data[j])}</p>`:'');
    }).join('')}</section>`;
 },
 act(s,k,n){
  if(k==='period'){s.i=n;s.p=6;s.anchor=null}
  if(k==='point')s.p=n;
  if(k==='hold')s.anchor=s.anchor==null?s.p:null;
  s.detail=k==='entry'&&s.detail!==n?n:-1;
 }
});

// Instance: retro
defineInstance('retro',{
 title:'桌面记事本',icon:'Monitor',tip:'打开旅行计划或行李清单，编辑后最小化。从任务栏恢复草稿，也能撤回到上次保存的文本。',
 start:()=>({i:0,down:false,draft:['WEEKEND PLAN\n08:15　Old town\n10:30　Photo walk','PACKING LIST\nCamera\nNotebook'],files:null,message:''}),
 adopt(s,m){
  if(m.note==null||m.note===s.imported)return;
  s.files??=s.draft.slice();
  s.i=0;s.down=false;s.message='';
  if(s.draft[0]!==s.files[0]&&s.draft[0]!==s.imported&&s.draft[0]!==m.note)s.previous=s.draft[0];
  s.draft[0]=s.imported=m.note;
 },
 render(s){
  const names=['Trip.txt','Pack.txt'],i=s.i;
  return `<div class="desk-files">${names.map((v,j)=>action('file:'+j,ic('FileText')+v,!s.down&&i===j)).join('')}</div>
    <section class="desk-note" ${s.down?'hidden':''}><div class="case-row"><h2>${names[i]} — Notepad</h2>${action('minimize','＿',null,'','最小化')}</div>
    <div class="case-wrap">${action('save','保存')+action('undo','恢复')+action('stamp','插入日期')+action('cycle','切换文稿')+(i===0&&s.previous!=null?action('swap','切换草稿'):'')}</div>
    <textarea rows="6" data-adjust="text" maxlength="240" spellcheck="false" aria-label="文稿内容">${esc(s.draft[i]).replace(/^\n/,'\n\n')}</textarea>
    <small role="status">${s.message||s.draft[i].length+' / 240'+(s.files&&s.files[i]!==s.draft[i]?'　未保存':'')}</small></section>
    <div class="desk-bar">${action('home',ic('Monitor')+' 桌面',s.down)}${action('resume',ic('FileText')+names[i],!s.down)}<time>10:24 AM</time></div>`;
 },
 adjust(s,k,v,r){s.files??=s.draft.slice();s.draft[s.i]=v;$('small',r).textContent=v.length+' / 240　未保存'},
 act(s,k,n){
  s.files??=s.draft.slice();s.message='';
  if(k==='file')s.i=n;
  if(k==='cycle')s.i=1-s.i;
  if(k==='swap')[s.draft[0],s.previous]=[s.previous,s.draft[0]];
  s.down=k==='minimize'||k==='home';
  if(k==='save'){s.files[s.i]=s.draft[s.i];s.message='已保存'}
  if(k==='stamp')s.draft[s.i]=(s.draft[s.i]+'\n'+new Date().toLocaleDateString('zh-CN')).slice(0,240);
  if(k==='undo')s.draft[s.i]=s.files[s.i];
  if(s.down)return 'resume';
 }
});

// Instance: cyber
defineInstance('cyber',{
 title:'设备诊断台',icon:'Scan',tip:'扫描舞台设备，选择故障检查原因。执行模拟修复后复测，核对各通道。',
 start:()=>({i:0,ran:false,done:[],pending:[]}),
 adopt(s,m){if(m.scanned)this.act(s,'scan')},
 render(s){
  const rows=[['主屏同步','帧率不一致','同步至 60 Hz'],['灯控总线','地址冲突','分配新地址'],['监听输出','信号稳定','无需处理']],i=s.i,good=i===2||s.done.includes(i);
  return `<header class="case-row"><h2>舞台诊断</h2><small>SYS　/　STAGE 04</small></header>
   <div class="rig-radar"><svg viewBox="0 0 320 240" aria-hidden="true">${[49,76,108].map(v=>`<circle fill="none" cx="160" cy="120" r="${v}" stroke="#255359"/>`).join('')}<path d="M0 120H320M160 0V240M82 59L235 95 183 193Z" stroke="#55e9e1" stroke-dasharray="4 6" fill="none"/></svg>
   ${rows.map(([name],j)=>action('fault:'+j,'0'+(j+1),i===j,'rig-node n'+j+(s.ran&&j<2&&!s.done.includes(j)?' fault':''),name)).join('')}</div>
   <section class="case-stack"><div class="rig-list">${rows.map(([v],j)=>action('fault:'+j,v+'<b>'+(!s.ran?'待扫描':j===2||s.done.includes(j)?'正常':s.pending.includes(j)?'待复测':'异常')+'</b>',i===j)).join('')}</div>
    <p role="status">${!s.ran?'连接了 3 台设备':good?rows[i][0]+' · 信号稳定':s.pending.includes(i)?'已调整，等待复测':rows[i][1]}</p>
    <div class="case-wrap">${action('scan',s.ran?'重新扫描':'扫描设备')}${s.ran&&!good&&!s.pending.includes(i)?action('fix',rows[i][2]):''}</div></section>`;
 },
 act(s,k,n){if(k==='fault')s.i=n;if(k==='scan'){s.ran=true;s.done.push(...s.pending);s.pending=[]}if(k==='fix')s.pending.push(s.i)}
});

// Instance: craft
defineInstance('craft',{
 title:'折纸花图解',icon:'Flower2',tip:'对照成品和当前步骤，沿虚线折纸。点下一步看折后形状，返回可重看前一道折线。',
 start:()=>({i:0,paper:0}),
 adopt(s,m){s.i=[0,1,2,3][m.n]??0},
 render(s){
  const i=s.i,ink=petalColors[s.paper],label=['对角折','向中线折','沿中线合拢','剪出弧线','展开花瓣'][i];
  const path=['M40 30H200V190H40Z','M12 158L120 50 228 158Z','M120 8L45 85 120 164 195 85Z','M120 8V164L195 85Z','M120 165Q16 69 120 12Q224 69 120 165Z'][i];
  const folds=['M40 30L200 190','M66 104L120 158 174 104','M120 8V164','M120 26Q188 34 162 118',''][i];
  const arrow=['M182 54Q179 160 70 166l16-14m-16 14 20 10','M31 148Q60 103 109 67l-5 17m5-17-17 3M209 148Q180 103 131 67l5 17m-5-17 17 3','M66 88Q104 47 175 88l-15-2m15 2-9-15','M182 17L150 38l5-10m-5 10 12 1','M120 21V142'][i];
  return `<div class="fold-sample">${caseDrawing(foldedBloom({i:0,paper:s.paper}))}<div class="case-wrap">${choices(['朱红','莓紫','青碧'],s.paper,'paper')}</div></div>
   <section class="fold-step"><small>重瓣纸花　/　${i+1} 共 5 步</small><h2>${label}</h2>
    <svg viewBox="0 0 240 200" aria-label="${label}折线图" role="img"><path d="${path}" fill="${ink[1]}" stroke="${ink[2]}" stroke-width="2"/>
    ${i===2?`<path fill="${ink[0]}" d="M120 8L45 85 120 164Z"/>`:''}<path d="${folds}" fill="none" stroke="#442f29" stroke-width="2" stroke-dasharray="4 4"/><path d="${arrow}" fill="none" stroke="#351c1a" stroke-width="3"/></svg>
    <p>${['色面朝下，将右上角折到左下角。','长边朝下，把左右两角分别折到顶点。','左半边向右折，让两侧边缘重合。','保留左侧折边，沿虚线剪圆花瓣的外缘。','展开压平，沿中线收拢。重复折出花瓣，围绕花心错层粘合。'][i]}</p>
    <div class="case-row">${action('back','上一步',null,'','',!i)}${action('next',i===4?'从头练习':'下一步 →')}</div></section>`;
 },
 act(s,k,n){if(k==='next')s.i=(s.i+1)%5;if(k==='back')s.i--;if(k==='paper')s.paper=n}
});

// Instance: sunset
defineInstance('sunset',{
 title:'晚霞拍摄计划',icon:'Sun',tip:'按时间预览天色与桥影。选择机位记录拍摄时刻，再点计划回到构图。日期与日落时间为示例。',
 start:()=>({i:0,place:0,plan:{}}),
 adopt(s,m){s.i=m.n%6},
 render(s){
  const names=['北岸','桥头','西堤'],shot=['侧逆光 · 长焦压缩桥影','逆光 · 用桥栏引向日轮','顺光 · 保留水面暖色'][s.place];
  return `<section class="sun-frame" data-view="${s.place}">${caseDrawing(sunsetView(s))}</section>
   <div class="sun-plan"><div class="case-row"><h2>${hourLabel(s.i)}</h2><small>南湾大桥　/　9 月 18 日<br>日落 18:25 · 模拟天色</small></div>
   <div class="sun-times">${choices(hourColors.map((_,j)=>hourLabel(j)),s.i,'time')}</div>
   <div class="case-wrap">${choices(names,s.place,'site')}</div><p>${shot}</p>
   ${action('pin',s.plan[s.place]===s.i?'移出拍摄计划':'记录机位和时刻')}
   <div class="sun-itinerary case-wrap">${Object.keys(s.plan).sort((a,b)=>s.plan[a]-s.plan[b]).map(j=>action('return:'+j,hourLabel(s.plan[j])+' '+names[j])).join('')||'还未安排机位'}</div></div>`;
 },
 act(s,k,n){if(k==='site')s.place=n;if(k==='time')s.i=n;if(k==='pin'){if(s.plan[s.place]===s.i)delete s.plan[s.place];else s.plan[s.place]=s.i}if(k==='return'){s.place=n;s.i=s.plan[n]}}
});

// Instance: metal
defineInstance('metal',{
 title:'练习节拍器',icon:'Activity',tip:'跟着旋律连续点按「点按测速」，选好拍号后开始练习。指示灯标记当前拍，第一拍有重音。',
 start:()=>({bpm:96,meter:4,taps:[],muted:false,running:false,beat:-1,bars:0}),
 adopt(s,mini){s.bpm=coverTempos[mini.n];s.taps=[]},
 render(s){
  const tap=s.taps.length===1?'再点一次':'点按测速';
  const count=s.bars+' 小节';
  const paused=!s.running&&s.beat>=0;
  const status=s.silent?'声音不可用，请跟随节拍灯练习':paused?'已暂停 · 第 '+(s.beat+1)+' 拍':s.muted?'静音练习':'';
  return `<header class="case-row"><h2>节拍器</h2><div class="case-row">
    <span class="sr" role="status">${status}</span>
    <output class="tempo-count">${count}</output>${action('reset',ic('RotateCcw'),null,'','重置小节数')}
    ${action('mute',ic(s.muted||s.silent?'VolumeX':'Volume2'),!s.muted,'',s.silent?status:'节拍声')}</div></header>
   <section class="tempo-panel">
    <div class="tempo-readout"><output>${s.bpm}</output><b>BPM</b></div>
    <div class="tempo-beats" aria-hidden="true">${fills(s.meter,i=>'<i class="'+(s.beat===i?'on':'')+'"></i>')}</div>
    <div class="tempo-speed">${action('slower',ic('Minus'),null,'','每分钟减一拍',s.bpm===40)}
     ${slider('bpm','每分钟拍数',s.bpm,40,208)}${action('faster',ic('Plus'),null,'','每分钟加一拍',s.bpm===208)}</div>
    <div class="tempo-meter" role="group" aria-label="拍号">${[2,3,4,6].map(n=>action('meter:'+n,n+'/'+(n===6?8:4),n===s.meter)).join('')}</div>
    <div class="tempo-actions">
     ${action('tap','<span>'+tap+'</span>',null,'tempo-tap','点按测速')}
     ${action('play',ic(s.running?'Pause':'Play','filled')+(s.running?'暂停':paused?'继续练习':'开始练习'),s.running,'tempo-play')}
    </div>
   </section>`;
 },
 act(s,key,n,root){
  if(key==='tap'){
   const now=performance.now(),last=s.taps.at(-1);
   if(now-last>1800)s.taps=[];
   s.taps.push(now);if(s.taps.length>5)s.taps.shift();
   if(s.taps.length>1)s.bpm=Math.round(caseLimit(60000*(s.taps.length-1)/(now-s.taps[0]),40,208));
  }else s.taps=[];
  if(key==='slower'||key==='faster')s.bpm=caseLimit(s.bpm+(key==='faster'?1:-1),40,208);
  if(key==='meter'){s.meter=n;s.beat=-1}
  if(key==='reset'){s.bars=0;s.beat=-1}
  if(key==='mute')s.muted=!s.muted;
  if(key==='play')s.running=!s.running;
  root.tempoClock?.(key);
  if(key==='slower'&&s.bpm===40||key==='faster'&&s.bpm===208)return 'bpm';
 },
 adjust(s,key,v,root){
  s.bpm=v;s.taps=[];
  $('.tempo-readout output',root).textContent=v;
  $('.tempo-tap span',root).textContent='点按测速';
  $('[data-choice=slower]',root).disabled=v===40;
  $('[data-choice=faster]',root).disabled=v===208;
  root.tempoClock?.(key);
 },
 bind(s,root){
  let timer,next=0,sound;
  const stop=()=>{
   clearTimeout(timer);next=0;
   if(sound){sound.close().catch(()=>{});sound=null}
  };
  const unavailable=()=>{
   s.silent=true;
   caseRedraw(root,this,s,document.activeElement?.dataset.choice);
  };
  const tick=()=>{
   if(!s.running)return;
   s.beat=(s.beat+1)%s.meter;
   if(s.beat===s.meter-1)s.bars++;
   $$('.tempo-beats i',root).forEach((el,i)=>el.classList.toggle('on',i===s.beat));
   $('.tempo-count',root).textContent=s.bars+' 小节';
   if(sound&&!s.muted){
    const osc=sound.createOscillator(),gain=sound.createGain(),t=sound.currentTime;
    osc.frequency.value=s.beat===0?1320:s.meter===6&&s.beat===3?990:740;
    gain.gain.setValueAtTime(s.beat===0?.15:.09,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.045);
    osc.connect(gain).connect(sound.destination);osc.start(t);osc.stop(t+.05);
   }
   const now=performance.now(),interval=60000/s.bpm;
   next=next&&next+interval>now?next+interval:now+interval;
   timer=setTimeout(tick,next-now);
  };
  root.tempoClock=key=>{
   if(!s.running){stop();return}
   if(!sound&&!s.muted){
    try{
     const ctx=sound=new AudioContext();
     s.silent=false;ctx.resume().catch(()=>{if(ctx===sound)unavailable()});
    }catch{unavailable()}
   }
   if(key==='mute')return;
   clearTimeout(timer);next=performance.now();
   const restart=['play','reset','meter','tap'].includes(key);
   if(!restart)next+=60000/s.bpm;
   timer=setTimeout(tick,Math.max(0,next-performance.now()));
  };
  const pause=()=>{if(s.running){stop();s.running=false;caseRedraw(root,this,s)}};
  const visibility=()=>{if(document.hidden)pause()};
  window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',visibility);
  return ()=>{
   window.removeEventListener('pagehide',pause);
   document.removeEventListener('visibilitychange',visibility);
   stop();s.running=false;s.taps=[];delete root.tempoClock;
  };
 }
});

// Instance: linear-eng
defineInstance('linear-eng',{
 title:'构建失败排查',icon:'Terminal',tip:'选择一轮构建，对照失败步骤和日志。在示例中应用修复并重试，回到该分支核对结果。',
 start:()=>({i:1,step:1,done:[]}),
 adopt(s,m){s.i=m.local?.day!=null?m.local.day%5:(m.n+1)%5;s.step=s.i===2?2:1},
 render(s){
  const runs=['main','design/search','fix/sidebar','main','docs/gallery'],j=s.i,failed=n=>[1,2].includes(n)&&!s.done.includes(n),bad=failed(j);
  const phase=j===2?2:1,logs=['依赖校验通过','18 个组件样式已生成','全部页面通过布局检查'];
  const issue=j===2?'侧栏在 320px 下溢出 18px':'搜索框缺少焦点色变量';
  return `<header class="case-row"><h2>构建记录</h2><small>studio / web　·　最近 5 次</small></header>
    <div class="ci-dots">${runs.map((branch,n)=>action('build:'+n,'<i style="--n:'+[62,44,80,72,50][n]+'%"></i><b>#'+(418-n)+'</b><span>'+(failed(n)?'失败':'通过')+'</span>',n===j,failed(n)?'bad':'',branch)).join('')}</div>
    <section class="ci-log"><h3>#${418-j}　${runs[j]}</h3>
    <div class="case-wrap">${['准备','编译','布局检查'].map((v,n)=>action('step:'+n,(bad&&n===phase?'× ':bad&&n>phase?'– ':'✓ ')+v,n===s.step)).join('')}</div>
    <output>${bad&&s.step===phase?issue:bad&&s.step>phase?'上一步失败，等待重试':logs[s.step]}</output>
    ${bad?action('rerun',j===2?'允许侧栏换行并重试':'补充焦点色并重试'):'<b>✓ '+(s.done.includes(j)?'重试成功':'构建通过')+'</b>'}</section>`;
 },
 act(s,k,n){if(k==='build'){s.i=n;s.step=n===2?2:1}if(k==='step')s.step=n;if(k==='rerun'){s.done.push(s.i);s.step=2;return 'build:'+s.i}}
});
