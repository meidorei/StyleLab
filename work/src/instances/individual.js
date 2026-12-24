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
 title:'透镜选片台',icon:'Aperture',tip:'拖动透镜，调整倍率，按住对照查看原图。把喜欢的照片加入选集，点缩略图可回看或移出。',
 start:()=>({x:51,zoom:1.6,i:0,selected:[]}),
 photos:[1,2,3,12],names:['白帆','拱门','茶山','庭院'],
 adopt(s,m){if(m.local?.x!=null)s.x=+m.local.x;s.i=m.n%3},
 center(x){return (23+x*.54)+'%'},
 cover(i,s){return {html:this.art(s),label:this.names[i]+'，换一张照片',controls:coverRange('lens','横拖透镜',100,s.x)}},
 art(s){
  const pic=artwork(this.photos[s.i],'',false,'',s.i===0?[42,50]:[50,50]);
  return `<span class="lens-photo" style="--at:${this.center(s.x)};--z:${s.zoom}">${pic}
   <span class="focus-lens">${pic}</span><span class="focus-prism">${pic}</span><span class="focus-ring"></span></span>`;
 },
 render(s){
  const picked=s.selected.includes(s.i);
  return `<div class="lens-bench">
   <button class="drag-x" data-choice="slide" aria-label="${this.names[s.i]}，左右移动透镜">${this.art(s)}</button>
   <header><h2>选片</h2><small>0${s.i+1} / 04</small></header>
   <div class="lens-tray lens-glass">${choices(this.names,s.i,'sheet')}</div>
   <div class="lens-tools">
    <div class="lens-controls lens-glass">
     ${action('zoom',s.zoom.toFixed(1)+'×',null,'lens-rim','切换倍率，当前 '+s.zoom.toFixed(1)+' 倍')}
     ${slider('zoom','放大倍率',s.zoom,1.2,2.4,.1)}
     ${action('hold','按住对照')}
    </div>
    <div class="lens-picks lens-glass">
     <output>选集 ${s.selected.length}</output>
     ${s.selected.map(j=>action('saved:'+j,artwork(this.photos[j]),j===s.i,'','查看选片 '+this.names[j])).join('')}
     ${action('pick',ic(picked?'Check':'Plus')+(picked?'移出选集':'加入选集'),picked)}
    </div>
   </div>
  </div>`;
 },
 act(s,op,n){
  if(op==='zoom')s.zoom=s.zoom<1.6?1.6:s.zoom<2?2:s.zoom<2.4?2.4:1.2;
  if(op==='pick')toggleChoice(s.selected,s.i);
  if(op==='sheet'||op==='saved')s.i=n;
  if(op==='slide')s.x=s.x>=86?14:s.x+18;
 },
 adjust(s,key,v,r){
  s.zoom=v;
  $('.lens-photo',r).style.setProperty('--z',v);
  const label=$('.lens-rim',r);
  label.textContent=v.toFixed(1)+'×';
  label.setAttribute('aria-label','切换倍率，当前 '+v.toFixed(1)+' 倍');
 },
 shift(s,r,x){s.x=caseLimit(x);$('.lens-photo',r).style.setProperty('--at',this.center(s.x))},
 key(s,e,r){if(e.target.dataset.choice==='slide')return caseArrows(e,d=>this.shift(s,r,s.x+d*5))},
 bind(s,r){
  caseDrag(r,'.drag-x',{start:d=>d.old=s.x,move:d=>this.shift(s,r,d.old+100*d.dx/(.54*d.box.width)),end:(d,c)=>{if(c)this.shift(s,r,d.old)}});
  const show=plain=>$('.lens-bench',r).classList.toggle('is-plain',plain);
  r.addEventListener('pointerdown',e=>{if(e.target.dataset.choice==='hold'&&e.isPrimary&&e.button===0){e.target.setPointerCapture(e.pointerId);show(true)}});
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
const alleyFocal=[24,35,50,85];
const alleyFraming=['全景','中景','近景','特写'];
function nightFrame({i,rain,lens},id,cover=false){
 const magenta=i&1?'#503147':'#ff3ca9',cyan=i&2?'#24404e':'#24f6e9';
 const [scale,x,y]=[[1,0,0],[1.54,-210,-114],[2.34,-435,-299],[3.9,-990,-571]][lens];
 const left=i&1?'#181028':'#b31e80',right=i&2?'#132331':'#04899c';
 const strips=side=>fills(28,j=>{
  const w=6+(j%8)*4+(j/28)**3*30;
  const u=side<0?205-j*4.72:428+j*4.1;
  return `M${u+Math.sin(j*17.85)*34-w/2} ${265+j*4.82}h${w}`;
 });
 const line=(color,body)=>`<g color="${color}" stroke="currentColor" stroke-linejoin="round"><path d="${body}" stroke-width="11" opacity=".65" filter="url(#XIDglow)"/><path d="${body}" stroke-width="4"/></g>`;
 const buildings=fills(12,j=>{
  const side=j%2?1:-1,k=1+Math.floor(j/2);
  const edge=333+side*34*1.44**k,top=165-20*k-(17*j)%53;
  return `<g transform="translate(${edge} ${top}) scale(${side} 1)">
   <path d="M0 0l92-52V${257+4*k-top}L0 ${250+2*k-top}Z" fill="${k<3?'#150e29':'#090817'}"/>
   <path d="M6 0V${251+2*k-top}M19-8V${251+2*k-top}" stroke="${side<0?magenta:cyan}" opacity=".14" stroke-width="2"/>
   ${fills(4,row=>`<path d="M12 ${row*19+8}l41 -14" stroke="${side<0?magenta:cyan}" stroke-dasharray="7 4" stroke-width="8" opacity="${.08+((row+j*3)%4)*.055}"/>`)}
  </g>`;
 });
 const portrait=`<g transform="translate(335 0)">
  <path d="M-19 280l7 36-3 6H-3l-1-15 2-28H3l2 17 8 19 13-2-6-5-4-14 3-14" fill="#070715"/>
  <path d="M-16 294l4 20m-2 8h7" stroke="${magenta}" stroke-width="1.8"/>
  <path d="M16 293l4 15 5 4" stroke="${cyan}" stroke-width="1.6"/>
  <path d="M-11 209v12l-11 6-9 33 3 9 5-1-2 21 49-1-3-30 9-9-4-19-15-9v-12" fill="#100b1e"/>
  <path d="M-11 221l-11 6-9 33 3 9 6-2 2-12-5 34 17-2-8-9 3-27-4-20 7-6" fill="${left}"/>
  <path d="M12 222l13 8 4 18-8 10 3 30-7-2-4-23 5-11-2-21" fill="${right}"/>
  <path d="M-10 221l-12 6-9 33 3 8M-20 255l-5 34h10" stroke="${magenta}" stroke-width="2"/>
  <path d="M9 220l16 10 4 17-8 11M20 267l4 21" stroke="${cyan}" stroke-width="2"/>
  <path d="M-9 199l-3 6 1 9 3 7 5 2 11-2 4-9-2-11M-14 220l3 7 10 4 13-6 2-8-9 4-9-1Z" fill="#070617"/>
  <path d="M-11 205l-1 4 2 6m-4 4 1 5 4 2" stroke="${magenta}" stroke-width="1.3"/>
  <path d="M12 208l-1 6-2 2m5 2-2 6-5 2M19 198v32" stroke="${cyan}" stroke-width="1.4"/>
  <path d="M-11 227l7 9 11-9-10 5" fill="#48304b"/>
  <path d="M0 152v12" stroke="#100919" stroke-width="3"/>
  <path d="M-71 207Q-54 161 0 159Q58 162 72 207Q55 200 40 206Q22 199 0 205Q-17 199-39 206Q-55 199-71 207Z" fill="url(#XIDcanopy)"/>
  <path d="M-71 207Q-54 161 0 159Q58 162 72 207M-39 205Q-30 170 0 159Q25 168 40 205" stroke="url(#XIDrim)" stroke-width="2"/>
  <path d="M-66 200Q-46 197-39 205Q-24 199 0 204Q17 199 38 205Q50 200 71 206" stroke="url(#XIDrim)" stroke-width="1.6"/>
  <path d="M-41 191Q-31 171-9 164M-50 190l2-4M48 190l-3-6M45 194l-1-2M51 193l-1-2" stroke="#fff" stroke-width="1" opacity=".49"/>
 </g>`;
 const street=`<defs>
  <linearGradient id="XIDsky" x2="0" y2="1"><stop stop-color="#080617"/><stop offset=".6" stop-color="#32163e"/><stop offset="1" stop-color="#8ebcce"/></linearGradient>
  <linearGradient id="XIDrim"><stop stop-color="${magenta}"/><stop offset="1" stop-color="${cyan}"/></linearGradient>
  <linearGradient id="XIDcanopy"><stop stop-color="${magenta}"/><stop offset=".42" stop-color="#361238"/><stop offset=".58" stop-color="#190b26"/><stop offset="1" stop-color="${cyan}"/></linearGradient>
  <linearGradient id="XIDreflection"><stop stop-color="#090917"/><stop offset=".25" stop-color="${left}"/><stop offset=".44" stop-color="#20102d"/><stop offset=".54" stop-color="#635780"/><stop offset=".66" stop-color="#091225"/><stop offset=".8" stop-color="${right}"/><stop offset="1" stop-color="#060619"/></linearGradient>
  <radialGradient id="XIDfog"><stop stop-color="#adcae7" stop-opacity=".82"/><stop offset="1" stop-color="#af45d4" stop-opacity="0"/></radialGradient>
  <filter id="XIDglow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
 </defs>
 <rect width="640" height="400" fill="#090619"/>
 <g transform="translate(${x} ${y}) scale(${scale})" class="alley-angle">
  <rect width="640" height="259" fill="url(#XIDsky)"/>
  ${buildings}<ellipse cx="337" cy="226" rx="145" ry="115" fill="url(#XIDfog)" opacity=".76"/>
  <path d="M23-12Q330 169 546 12M64 0Q266 195 537 17M162 33Q450 176 681-18" stroke="#060713" stroke-width="2"/>
  <path d="M-4 187L106 206V324H0M449 201L640 154V311H449Z" fill="#050716"/>
  <path d="M445 197L640 156V272L445 257M0 159L163 202V268L0 281Z" fill="url(#XIDreflection)" opacity=".5"/>
  ${fills(6,j=>`<path d="M${450+j*34} ${200-j*7}V302M${j*32} ${154+j*8}V302" stroke="#080a16" stroke-width="9"/>`)}
  ${line(cyan,'M410 131L629 41L634 134L410 183ZM481 203L642 174M624 182V302')}
  ${line(magenta,'M0 152L98 180M0 159L98 185M216 151L250 164V246L216 251')}
  <g transform="translate(108 19) skewY(10)" color="${magenta}">
   <rect x="-7" y="-7" width="95" height="191" fill="#14101f"/>
   ${line(magenta,'M0 0H80V177H0Z')}
   <text x="40" y="78" font-family="serif" font-size="64" font-weight="bold" text-anchor="middle" fill="currentColor">夜<tspan x="40" y="153">雨</tspan></text>
  </g>
  <text transform="translate(428 160) skewY(-17)" fill="${cyan}" font-size="41" font-weight="bold" font-family="Arial" letter-spacing="6">OPEN</text>
  <path d="M0 302L313 247H367L640 293V400H0Z" fill="url(#XIDreflection)"/>
  <path d="M0 302L313 247H367L640 293V400H0Z" fill="#070616" opacity="${.69-rain*.0048}"/>
  <path d="M0 307L285 257M640 300L400 257" stroke="url(#XIDrim)" stroke-width="2"/>
  <g opacity="${.25+rain*.0065}" stroke-width="2.3">
   <path d="${strips(-1)}" stroke="${magenta}"/><path d="${strips(1)}" stroke="${cyan}"/>
   ${fills(37,j=>`<path d="M${270+(j*127)%118} ${257+j*3.86}h${6+(j%6)*6}" stroke="#ded3fb" opacity=".52"/>`)}
  </g>
  <path d="M317 321H344L372 400H300L316 366L306 365Z" fill="#080616" opacity=".78"/>
  <path d="M306 355h14m-17 28h10m48 7h30m-46-52h10" stroke="url(#XIDrim)" stroke-width="2" opacity=".54"/>
  ${portrait}
 </g>
 <path d="${fills(Math.round(rain*1.65),j=>`M${j*113%655} ${j*51%394}l-4 ${7+j%13}`)}" stroke="#d4dbf7" stroke-width="1.3" opacity=".38"/>
 ${cover?`<path d="M26 59V26H59M26 342V374H59" stroke="${magenta}" stroke-width="4"/>
 <path d="M581 26H614V59M581 374H614V342" stroke="${cyan}" stroke-width="4"/>
 <rect x="261" y="338" width="118" height="44" rx="6" fill="#0b091ce0"/><text x="320" y="370" fill="#fff7fc" font-family="Consolas,monospace" text-anchor="middle" font-size="28" font-weight="bold">${alleyFocal[lens]} mm</text>`:''}`;
 const picture=sv('640 400',street,'alley-film').replaceAll('XID',id);
 return id.startsWith('take')?picture.replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" '):picture;
}
defineInstance('noir-neon',{
 title:'夜雨分镜剪辑',icon:'Film',tip:'选焦距、调灯光和雨量，设定镜头时长。把取景加入时间线，播放后可点选片段替换或删除。',
 start(){
  const first={i:0,rain:42,lens:0,seconds:3},last={i:1,rain:80,lens:3,seconds:2};
  return {...first,slot:0,bank:[{...first},{...last}],reel:[first,{i:2,rain:65,lens:1,seconds:2},last],at:0,t:0,playing:false};
 },
 cover(lens){
  return {label:`切换取景，当前 ${alleyFocal[lens]} 毫米${alleyFraming[lens]}`,
   html:nightFrame({lens,i:0,rain:42},'XID',true)};
 },
 adopt(s,m){if(m.n!=null){s.lens=m.n;s.saved=false}},
 frame({i,rain,lens,seconds}){return {i,rain,lens,seconds}},
 load(s,at,t=0){Object.assign(s,s.reel[at],{at,t,saved:false})},
 clock(s){
  const stamp=n=>'0:'+String(Math.floor(n)).padStart(2,'0');
  const time=s.reel.reduce((sum,v,j)=>sum+(j<s.at?v.seconds:0),s.t);
  return stamp(time)+' / '+stamp(s.reel.reduce((sum,v)=>sum+v.seconds,0));
 },
 render(s){
  const empty=!s.reel.length,full=s.reel.length>=5;
  const clips=s.reel.map((v,j)=>action('view:'+j,`${nightFrame(v,'take'+j)}
    <span>${alleyFocal[v.lens]} mm</span><b>${v.seconds}s</b>${s.at===j?`<i style="--played:${s.t/v.seconds}"></i>`:''}`,s.at===j,'','镜头 '+(j+1)+'，'+alleyFraming[v.lens]+'，'+v.seconds+' 秒')).join('');
  return `<div class="alley-window"><div class="alley-picture">${nightFrame(s,'viewfinder')}</div>
     <small>${alleyFocal[s.lens]} mm　${alleyFraming[s.lens]}</small></div>
    <section class="alley-console">
     <header><h2>夜雨巷</h2><div>${choices(['A','B'],s.slot,'slot')+action('save',s.saved?'已存':'存预设',null,'','保存到预设 '+(s.slot?'B':'A'))}</div></header>
     <div class="alley-lens" role="group" aria-label="焦距">${choices(alleyFocal.map(f=>f+' mm'),s.lens,'lens')}</div>
     <div class="alley-lights">${action('pink','招牌',!(s.i&1),'alley-pink','夜雨招牌')+action('blue','侧灯',!(s.i&2),'alley-blue','OPEN 侧灯')}</div>
     <label>雨量${slider('rain','雨量',s.rain)}<output>${s.rain}%</output></label>
     <label>时长${slider('seconds','镜头时长，秒',s.seconds,1,6)}<output>${s.seconds} 秒</output></label>
     <div class="alley-edit">${action('update','替换',null,'','替换当前镜头',empty)+action('cut',full?'已满 5 格':ic('Plus')+' 加镜头',null,'','',full)}</div>
    </section>
    <div class="night-reel">
     <header>${action('play',ic(s.playing?'Pause':'Play','filled'),null,'night-play',s.playing?'暂停分镜':'播放分镜',empty)}
      <time>${this.clock(s)}</time>
      ${action('remove',ic('Trash2')+' 删除',null,'','删除当前镜头',empty)}</header>
     <div class="night-clips">${clips||'<span>时间线为空，先加入一个镜头</span>'}</div>
    </div>`;
 },
 act(s,op,n,r){
  if(op==='play'){
   if(s.playing){r.reelClock(false);return}
   if(s.t>=s.reel[s.at].seconds)this.load(s,0);
   else this.load(s,s.at,s.t);
   r.reelClock(true);return;
  }
  r.reelClock(false);
  s.saved=false;
  if(op==='cut'){s.at=s.reel.length;s.t=0;s.reel.push(this.frame(s));if(s.reel.length===5)return 'view:'+s.at}
  if(op==='view')this.load(s,n);
  if(op==='update'){s.reel[s.at]=this.frame(s);s.t=0}
  if(op==='remove'){
   s.reel.splice(s.at,1);
   if(s.reel.length)this.load(s,Math.min(s.at,s.reel.length-1));
   else{s.at=0;s.t=0;return 'cut'}
  }
  if(op==='lens')s.lens=n;
  if(op==='pink'||op==='blue')s.i^=op==='pink'?1:2;
  if(op==='slot'){s.slot=n;Object.assign(s,s.bank[n])}
  if(op==='save'){s.saved=true;s.bank[s.slot]=this.frame(s)}
 },
 adjust(s,k,v,r){
  r.reelClock(false);s[k]=v;s.saved=false;
  if(k==='rain')$('.alley-picture',r).innerHTML=nightFrame(s,'viewfinder');
  $('input[data-adjust='+k+']',r).nextElementSibling.textContent=v+(k==='rain'?'%':' 秒');
  $('[data-choice=save]',r).textContent='存预设';
 },
 bind(s,r){
  let timer,prev;
  const render=()=>{
   const focused=r.contains(document.activeElement)?document.activeElement.dataset:null;
   caseRedraw(r,this,s,focused?.choice);
   if(focused?.adjust)$('[data-adjust='+focused.adjust+']',r)?.focus({preventScroll:true});
  };
  const run=now=>{
   s.t+=Math.max(0,now-prev)/1000;prev=now;
   if(s.t>=s.reel[s.at].seconds){
    if(s.at+1===s.reel.length){s.playing=false;s.t=s.reel[s.at].seconds;render();return}
    this.load(s,s.at+1,Math.min(s.t-s.reel[s.at].seconds,s.reel[s.at+1].seconds));
    render();
   }else{
    $('.night-clips i',r).style.setProperty('--played',s.t/s.reel[s.at].seconds);
    const clock=$('.night-reel time',r),text=this.clock(s);
    if(clock.textContent!==text)clock.textContent=text;
   }
   timer=requestAnimationFrame(run);
  };
  r.reelClock=on=>{
   if(s.playing===on)return;
   s.playing=on;
   if(on){prev=performance.now();timer=requestAnimationFrame(run)}
   else{
    cancelAnimationFrame(timer);
    const play=$('.night-play',r);
    play.innerHTML=ic('Play','filled');play.setAttribute('aria-label','播放分镜');
   }
  };
  const pause=()=>{if(document.hidden)r.reelClock(false)};
  document.addEventListener('visibilitychange',pause);
  return ()=>{cancelAnimationFrame(timer);s.playing=false;document.removeEventListener('visibilitychange',pause)};
 }
});

// Instance: acid
// Each stage name is drawn on the same four-letter grid so changing sets never moves the schedule.
const liveActs=[
 ['空弦','ECHO','16:30','17:20','A'],['雾岛','MIST','18:00','18:50','B'],
 ['无界列车','RAIL','19:20','20:10','A'],['夜行生物','LUNA','21:00','22:00','B']
];
const liveGlyphs={
 E:'M0 0H100V34H41V72H91L83 105H41V146H100L92 180H0Z',
 C:'M100 66H61V39Q61 29 50 29T39 39V141Q39 151 50 151T61 141V106H100V139Q100 181 50 181T0 139V42Q0 -1 50 -1T100 42Z',
 H:'M0 0H40V70H60V0H100V180H60V105H40V180H0Z',
 O:'M0 40Q0 -1 50 -1T100 40V140Q100 181 50 181T0 140ZM40 39V141Q40 150 50 150T60 141V39Q60 30 50 30T40 39Z',
 M:'M0 180V0H41L50 81L59 0H100V180H69L71 78L58 180H42L29 78L31 180Z',
 I:'M0 0H100L91 33H72V147H100L91 180H0L9 147H28V33H0Z',
 S:'M0 114H40V141Q40 151 50 151T60 141V129C60 110 0 90 0 55V38Q0 -1 50 -1T100 38V61H60V39Q60 29 50 29T40 39V45C40 62 100 86 100 118V141Q100 181 50 181T0 141Z',
 T:'M0 0H100V35H71V180H29V35H0Z',
 R:'M0 180V0H55Q100 0 100 35V63Q100 82 81 90Q100 97 100 117V180H60V118Q60 105 46 105H40V180ZM40 33V74H48Q60 74 60 63V44Q60 33 48 33Z',
 A:'M0 180L19 0H81L100 180H61L59 145H41L39 180ZM43 116H57L50 32Z',
 L:'M0 0H42V146H100L91 180H0Z',
 U:'M0 0H40V140Q40 151 50 151T60 140V0H100V140Q100 181 50 181T0 140Z',
 N:'M0 0H40L68 97L66 0H100V180H61L32 83L34 180H0Z'
};
defineInstance('acid',{
 title:'现场演出排期',icon:'Music',tip:'点艺人名切换演出，按时间和舞台安排行程。点已加入的场次可以回看或移出。',
 start:()=>({x:64,y:36,beat:0,shots:[]}),
 adopt(s,m){if(m.n!=null)s.beat=m.n%liveActs.length},
 word(beat){
  const paths=[...liveActs[beat][1]].map((letter,i)=>`<path transform="translate(${i*106} 0)" d="${liveGlyphs[letter]}"/>`).join('');
  return sv('600 274',`<g transform="translate(72 14) skewX(-13) scale(1.22 1.31)" fill-rule="evenodd">
   <g fill="#c682f9" class="ex-imprint" transform="translate(${beat%2?-7:7} 7)">${paths}</g>
   <g fill="#c5ff19">${paths}</g></g>`,'live-word');
 },
 flower({x,y,beat}){
  const letter=liveActs[beat][4],n=letter==='A'?12:8;
  const petals=fills(n,j=>`<ellipse transform="rotate(${360*j/n})" cx="0" cy="-25" rx="${letter==='A'?9:13}" ry="21"/>`);
  return sv('110 110',`<g transform="translate(55 55)"><g transform="rotate(${y/3})">
   <g fill="#c5ff19" transform="translate(${(x-50)*.18} 4)">${petals}</g>
   <g fill="#c682f9">${petals}</g><circle r="27" fill="#c682f9"/></g>
   <text text-anchor="middle" x="0" y="15" font-family="Arial Black,Arial" font-size="43" font-weight="1000" fill="#151613">${letter}</text></g>`);
 },
 cover(beat){
  const [name,alias,time,,stage]=liveActs[beat];
  return {label:`下一场演出，当前 ${time} ${name} ${alias}，舞台 ${stage}`,
   html:`<span class="live-bill">${this.word(beat)}<span>${this.flower({...this.start(),beat})}${name}<time>${time}</time></span></span>`};
 },
 render(s){
  const [name,alias,time,end,stage]=liveActs[s.beat];
  const booked=beat=>s.shots.some(v=>v.beat===beat);
  const rows=liveActs.map(([artist,,at,,zone],j)=>{
   const saved=booked(j);
   return action('set:'+j,`<time>${at}</time><b>${artist}</b><span>${zone} 台</span><i>${saved?ic('Check'):''}</i>`,s.beat===j,'',at+' '+artist+'，'+zone+' 舞台'+(saved?'，已加入行程':''));
  }).join('');
  const stops=s.shots.map(({beat},i)=>action('cue:'+i,liveActs[beat][2]+' '+liveActs[beat][0],beat===s.beat)).join('');
  return `<section class="rave-poster">
    <div class="rave-head">${action('target',this.flower(s),null,'rave-flower drag-plane',stage+' 舞台，查看同台下一场')}<h2>${name}</h2><time>${time} – ${end}</time></div>
    ${action('beat',this.word(s.beat),null,'rave-name',alias+'，切换到下一场演出')}
   </section>
   <section class="rave-controls">
    <div class="rave-top"><h3>演出时间表</h3><small>08 / 17</small></div>
    <div class="rave-rows">${rows}</div>
    ${action('record',booked(s.beat)?'移出行程':ic('Plus')+' 加入行程',null,'rave-record',booked(s.beat)?'将'+name+'移出行程':'将'+name+'加入行程')}
   </section>
   <div class="rave-stops"><b>我的行程 <output>${s.shots.length}</output></b><div>${stops||'<span>还未选择演出</span>'}</div></div>`;
 },
 act(s,op,n){
  if(op==='beat')s.beat=(s.beat+1)%liveActs.length;
  if(op==='target'){
   s.x=100-s.x;s.y=100-s.y;
   for(let j=1;j<liveActs.length;j++){
    const next=(s.beat+j)%liveActs.length;
    if(liveActs[next][4]===liveActs[s.beat][4]){s.beat=next;break}
   }
  }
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
 },
 key(s,e,r){if(e.target.dataset.choice==='target')return caseArrows(e,d=>{const horiz=/Right|Left/.test(e.key);this.set(s,r,s.x+(horiz?d*4:0),s.y-(horiz?0:d*4))})},
 bind(s,r){caseDrag(r,'.rave-flower',{start:d=>d.old=[s.x,s.y],move:d=>this.set(s,r,d.u,d.v),end:(d,c)=>{if(c)this.set(s,r,...d.old)}})}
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
 title:'Flow 睡眠声景 · 产品首页',icon:'Moon',tip:'选择一种声景试听。拖动光心混合雨声与海浪，也可以打开「混音与定时」分别调节。倒计时结束或离开页面会停止播放。',
 typeSamples:['.flow-lead p,.flow-mix label span','.flow-top button'],
 levels:[[76,24],[84,74],[21,58]],
 start(){
  const [x,y]=this.levels[0];
  return {i:0,x,y,time:1,left:1800,until:0,silent:false,mixer:false};
 },
 adopt(s,m){
  s.i=m.n;
  [s.x,s.y]=m.source?m.source.map(n=>Math.round(n*100)):this.levels[m.n];
  if(m.duration!=null){s.time=m.duration;s.left=(s.time+1)*900}
 },
 clock(t){return [Math.floor(t/60),t%60].map(v=>String(v).padStart(2,'0')).join(':')},
 // The short peaks and the broad swell follow the two independent levels.
 wave(x,y){
  return Array.from({length:45},(_,i)=>{
   const t=i/44,h=1+Math.sin(Math.PI*t)*(y*(.5+Math.sin(i*2.2)*.38)*Math.sin(t*7)**2+x*(.75+.25*Math.cos(i*2.7))*Math.sin(t*4)**4)*10;
   return 'M'+(i*3+1)+' '+(12-h).toFixed(1)+'V'+(12+h).toFixed(1);
  }).join('');
 },
 render(s){
  const names=['暮色','潮汐','深夜'];
  const intro='<h2>枕着雨声和海浪<br>慢慢入睡</h2><p>自由混合两种自然声，定时自动关闭。</p>';
  const mix=`<h2>混音与定时</h2>
    ${['雨声','海浪'].map((label,j)=>`<label><span>${label}</span>${slider(j?'sea':'rain',label,j?s.x:100-s.y)}<output>${j?s.x:100-s.y}%</output></label>`).join('')}
    <div class="flow-time" role="group" aria-label="定时关闭">${choices(['15 分','30 分','45 分'],s.time,'timer')}${action('reset','重置')}</div>`;
  const orbits=`<svg class="flow-orbits" viewBox="0 0 320 260" aria-hidden="true">${fills(15,i=>`<ellipse cx="160" cy="130" rx="${108+i*3.5}" ry="${45+i*3.1}" transform="rotate(${i*5-56} 160 130)"/>`)}</svg>`;
  return `<div class="flow-space" data-sky="${s.i}" style="--x:${s.x}%;--y:${s.y}%;--spin:${(s.x-s.y)/2}">
    <header class="flow-top"><strong>flow.</strong><div role="group" aria-label="选择声景">${choices(names,s.i,'preset')}</div></header>
    <div class="flow-intro">
     <section class="${s.mixer?'flow-mix':'flow-lead'}">${s.mixer?mix:intro}</section>
     <div class="flow-actions">${action('play',ic(s.until?'Pause':'Play','filled')+(s.until?'暂停试听':'开始试听'),!!s.until,'flow-play')}
      ${action('mixer',ic(s.mixer?'Check':'SlidersHorizontal')+(s.mixer?'完成':'混音与定时'),s.mixer)}</div>
     ${s.silent?'<p role="status">无法播放声音，请允许音频后重试。</p>':''}
    </div>
    <div class="flow-visual"><div class="flow-field-area">${orbits}${action('point','<i aria-hidden="true">✦</i>',null,'flow-art drag-plane','拖动光心调节声景，方向键微调')}</div>
     <div class="flow-dial"><svg viewBox="0 0 134 24" aria-hidden="true"><path d="${this.wave(s.x/100,1-s.y/100)}"/></svg><output role="timer" aria-label="剩余时间">${this.clock(s.left)}</output></div>
    </div>
   </div>`;
 },
 act(s,k,n,r){
  if(k==='preset'){s.i=n;[s.x,s.y]=this.levels[n]}
  if(k==='mixer')s.mixer=!s.mixer;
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
  const t=$('.flow-space',r).style;t.setProperty('--x',s.x+'%');t.setProperty('--y',s.y+'%');t.setProperty('--spin',(s.x-s.y)/2);
  $('.flow-dial path',r).setAttribute('d',this.wave(s.x/100,1-s.y/100));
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
 title:'河岸周末市集',icon:'Map',tip:'在纸地图上选摊位，加入或移出路线。调整先后顺序，逛过的摊位打勾，再点可撤销到访。',
 typeSamples:['.market-tag p','header small'],
 stalls:[
  [176,112,'面包','麦田面包房','海盐卷 · 黑麦酸种','#bd4b32',10],
  [440,104,'咖啡','桥边咖啡','手冲单品 · 冰拿铁','#28695e',15],
  [470,280,'唱片','半拍唱片行','爵士黑胶 · 二手唱片','#55517a',25],
  [212,282,'花植','小满花铺','香草盆栽 · 季节花束','#ac4f51',15]
 ],
 start:()=>({i:0,route:[1,2],visited:[]}),
 adopt(s,m){s.i=m.n},
 cover(i){
  return {html:this.map({i},'XID'),label:this.stalls[i][3]+'，查看下一摊',
    controls:this.hits({i},(k,name,active)=>`<button type="button" data-act="pick-${k}" aria-pressed="${active}" aria-label="选择${name}"></button>`)};
 },
 // Both sizes share a 640×400 cutting pattern. The hit targets use the same stall centres.
 map(s,uid){
  const route=s.route||[],visited=s.visited||[];
  const goods=[
   '<g fill="#eb9d41" stroke="#8a4819" stroke-width="2"><path d="M-34 15q-14-8-8-19 10-21 28-21T15-4Q23 7 11 15Z"/><path fill="#ffd782" d="M-34-16l11 11m2-18 11 11M-6-24 3-14" stroke="#ffda8c" stroke-width="6"/></g>',
   '<path d="M25-20h12a13 13 0 0 1 0 26H19" fill="none" stroke="#d3843c" stroke-width="7"/><path fill="#eeaa52" d="M-30-24H26Q25 16 4 16H-10Q-30 16-30-24"/><path fill="#ffde81" d="M-30-24H0V16h-10q-20 0-20-40"/><ellipse cx="-2" cy="-24" rx="27" ry="6" fill="#563524" stroke="#efad4a" stroke-width="3"/>',
   '<circle cy="-6" r="29" fill="#272337"/><path d="M-26-14A27 27 0 0 1-10-31L11 17A25 25 0 0 1-4 21Z" fill="#56536a"/><circle cy="-6" r="12" fill="#f6a245"/><circle cy="-6" r="3" fill="#272337"/>',
   '<path fill="#3b7661" d="M0 0Q-45 0-38-32Q-6-37 0 0M-1 0Q0-45 31-39Q34-1-1 0"/><path fill="#80a158" d="M-3 0Q-28-26-3-43Q17-20-3 0"/><path fill="#e86b44" d="M-23-8H22L17 16H-18Z"/><path fill="#f99454" d="M-23-8H0V16H-18Z"/>'
  ];
  const trees=[[40,35,1.4],[89,31,.85],[68,202,1.03],[551,371,1.5],[607,315,1.28],[280,59,.76],[353,333,1.3],[311,362,.8]];
  const path=route.map(k=>this.stalls[k].slice(0,2).join(',')).join(' ');
  return `<svg aria-hidden="true" viewBox="0 0 640 400">
   <defs>
    <filter id="${uid}cut" x="-25%" y="-30%" width="160%" height="180%"><feDropShadow dx="4" dy="6" stdDeviation="3" flood-color="#592c15" flood-opacity=".32"/></filter>
    <filter id="${uid}grain"><feTurbulence type="fractalNoise" baseFrequency=".44" numOctaves="3"/></filter>
   </defs>
   <path fill="#d2b27c" d="M0 0H640V400H0Z"/>
   <g filter="url(#${uid}cut)">
    <path fill="#f8e7ba" d="M-4 245L35 207 77 184 33 122-8 14V-8H640V124L567 168 604 299 581 410H46Z"/>
    <path fill="#7aab99" d="M-9 8L47 97 83 171 37 217Q17 237 41 275L135 406H-10Z"/>
    <path fill="#428579" d="M-6 77L26 142 50 171 4 218Q-9 235 1 276L98 408H-10Z"/>
    <path fill="#98b878" d="M-4 0H103L119 52 56 94 0 78ZM646 159L597 181 566 267 546 269 526 404H646Z"/>
    <path fill="#e5cd95" d="M133 1L285 0 304 143 128 175 76 118ZM345 135L345 0H612L514 116ZM104 248L297 209 308 352 148 377ZM343 205L525 173 553 342 373 363Z"/>
   </g>
   <path fill="#fffbdf" d="M0 217L641 112 644 143 0 251Z M286 0H319L390 400H355Z"/>
   <path d="M0 223L101 206M0 247L104 231" stroke="#b97947" stroke-width="5"/>
   <g fill="#6a8844" filter="url(#${uid}cut)">${trees.map(([x,y,size])=>`<g transform="translate(${x} ${y}) scale(${size})"><path d="M0-26L24-6 12 16-8 22-22-2Z"/><path d="M0-26L-22-2-8 22Z" fill="#b0c96b"/></g>`).join('')}</g>
   ${path?`<polyline points="12,233 ${route[0]===1||route[0]===2?'323,184':'141,211'} ${path}" fill="none" stroke="#973019" stroke-width="7" stroke-linecap="round" stroke-dasharray="7 14"/>`:''}
   <g font-family="Microsoft YaHei, sans-serif" font-weight="700" text-anchor="middle" font-size="31">
   ${this.stalls.map(([x,y,name,,,color],k)=>{
    const current=s.i===k;
    return `<g transform="translate(${x} ${y})" filter="url(#${uid}cut)">
     <g class="${current?'market-current':''}" transform="rotate(${[-4,4,-3,3][k]}) translate(0 ${current?-7:0})">
       ${current?'<path d="M-87-29L-68-84 69-84 87-29 73 49 3 82-78 45Z" fill="#fff9e7"/>':''}
       <path fill="#855632" d="M-59-43H59V27H-59Z"/><path fill="#ffe5b0" d="M-51-40H51V15H-51Z"/>
       <g transform="scale(.86)">${goods[k]}</g><path fill="#80411f" d="M-66 11H66V27H-66Z"/><path fill="#c6904d" d="M-66 11H66V18H-66Z"/>
       <g transform="translate(0 -8)"><path fill="#fff5d6" d="M-52-67H52L70-35H-70Z"/>
       ${fills(7,j=>{
        const a=(j-3.5)*20,b=(j-3.5)*15;
        return `<path fill="${j%2?'#fff5d6':color}" d="M${a}-35L${b}-67h15L${a+20}-35v6q-10 15-20 0Z"/>`;
       })}</g>
       <path fill="${current?'#93321a':'#fff7df'}" d="M-82 21L79 17 75 46 82 67-72 68-77 57Z"/>
       <text x="0" y="55" fill="${current?'#fff9e9':'#432c1b'}">${visited.includes(k)?'✓':'0'+(k+1)} ${name}</text>
     </g>
    </g>`;
   }).join('')}</g>
   <rect width="640" height="400" filter="url(#${uid}grain)" opacity=".26" style="mix-blend-mode:multiply"/>
  </svg>`;
 },
 hits(s,button){
  return this.stalls.map(([x,y,,name],k)=>`<span class="market-hit" style="left:${x/6.4}%;top:${y/4}%">${button(k,name,s.i===k)}</span>`).join('');
 },
 render(s){
  const [,,,name,wares]=this.stalls[s.i],added=s.route.includes(s.i);
  const remaining=s.route.reduce((total,k)=>total+(s.visited.includes(k)?0:this.stalls[k][6]),0);
  const stops=s.route.map((k,index)=>{
   const place=this.stalls[k][3],done=s.visited.includes(k);
   return `<li>
    ${action('visit:'+k,done?ic('Check'):'',done,'market-stamp',(done?'撤销到访':'标记到访')+place)}
    ${action('stall:'+k,`<span>${place}</span><small>${this.stalls[k][6]} 分钟</small>`,k===s.i,'market-label','查看'+place)}
    ${action('up:'+k,ic('ArrowUp'),null,'','上移'+place,index===0)}
    ${action('down:'+k,ic('ArrowDown'),null,'','下移'+place,index===s.route.length-1)}
   </li>`;
  }).join('');
  return `<header class="case-row"><h2>河岸周末市集</h2><small>周六、日　10:00 – 18:00</small></header>
   <div class="market-bill">
    <div class="market-map" role="group" aria-label="摊位地图">${this.map(s,'market')+this.hits(s,(k,name,active)=>action('map:'+k,'',active,'','选择'+name))}</div>
    <div class="market-tag"><div><h3>${name}</h3><p>${wares}</p></div>
    ${action('route',ic(added?'Minus':'Plus')+(added?'移出路线':'加入路线'),added)}</div>
   </div>
   <section class="market-route"><div class="case-row"><h3>逛摊路线</h3><output>已到 ${s.visited.length} / ${s.route.length}</output></div>
    <ol>${stops}</ol>${stops?`<output class="market-time">${remaining?'还需约 '+remaining+' 分钟':'路线已走完'}</output>`:action('suggest','使用推荐路线',null,'market-suggest')}</section>`;
 },
 act(s,k,n){
  if(k==='map'||k==='stall')s.i=n;
  if(k==='route'){
   toggleChoice(s.route,s.i);
   if(s.visited.includes(s.i))toggleChoice(s.visited,s.i);
  }
  if(k==='visit')toggleChoice(s.visited,n);
  if(k==='suggest'){s.i=1;s.route=[1,2];return 'stall:1'}
  if(k==='up'||k==='down'){
   const from=s.route.indexOf(n),to=from+(k==='up'?-1:1);
   s.route.splice(from,1);s.route.splice(to,0,n);
   if(!to||to===s.route.length-1)return 'stall:'+n;
  }
 }
});

// Instance: notpretty
defineInstance('notpretty',{
 title:'城市夜游小刊',icon:'Newspaper',tip:'翻看四处夜游地点，把想去的地方剪进夹子。打开剪报夹，给地点加备注或取出剪报。地址与营业时间为示例。',
 typeSamples:['.night-read p','time'],
 pages:[
  ['码头','书局','BOOKS','等船，先读两页','沿江路 17 号','14:00 – 23:30','旧船票夹在二手书里，拿去柜台就能换一张明信片。靠窗只有四个位子，等船时可以坐在门边的长凳上。'],
  ['站前','唱片','VINYL','在末班车前听完一面','车站街 6 号','16:00 – 00:30','从旧车站东侧上二楼。楼梯口的木箱每周换一批唱片，选好后把封套带到吧台，借一副耳机听听。'],
  ['屋顶','剧场','SHOW','抬头看一场短片','西埠里 23 号','19:00 – 23:00','穿过里弄，沿蓝色铁梯上天台。每晚八点和十点各放一场短片，开场前半小时入座，雨天改在三楼。'],
  ['桥下','面摊','EATS','一碗面等到天亮','北桥巷 8 号','21:00 – 05:00','过桥后沿右手边的石阶往下走。窗口只卖葱油拌面和小馄饨，凌晨两点后还可以加一份现炸的荷包蛋。']
 ],
 start:()=>({i:0,saved:[],shelf:false,drafts:[]}),
 adopt(s,m){s.i=m.n;s.shelf=false},
 cover(i){return {html:this.art(i),label:this.pages[i][0]+this.pages[i][1]+'，翻到下一页'}},
 art(i){
  const [street,place,tag]=this.pages[i],left=i%2===0;
  return `<svg viewBox="0 0 640 400" aria-hidden="true">
   <rect width="640" height="400" fill="${['#c5ff13','#ff73b8','#fcec47','#80efcd'][i]}"/>
   <path d="${left?'M-30 354L665 25':'M-30 45L665 363'}" stroke="#3046ff" stroke-width="116"/>
   <g font-family="Microsoft YaHei, Noto Sans SC, sans-serif" font-weight="900" font-size="173" stroke-linejoin="round" paint-order="stroke fill">
    <text transform="translate(${left?13:238} 174) rotate(${left?-4:3} 192 -75)" fill="#160e1f" stroke="#160e1f" stroke-width="3" textLength="386" lengthAdjust="spacingAndGlyphs">${street}</text>
    <text transform="translate(${left?195:22} 350) rotate(${left?3:-4} 200 -75)" fill="#fff8ea" stroke="#160e1f" stroke-width="13" textLength="416" lengthAdjust="spacingAndGlyphs">${place}</text>
   </g>
   <g transform="translate(${left?513:128} 119) rotate(${left?12:-9}) scale(.89)">
    <path d="M-112-38H115L103-12 116 3 99 22 108 41H-116L-101 12-121-10Z" fill="#ff4da8" stroke="#160e1f" stroke-width="5"/>
    <text y="18" text-anchor="middle" font-family="Arial Black, Arial" font-weight="1000" font-size="52" font-style="italic" fill="#160e1f">${tag}</text>
   </g>
  </svg>`;
 },
 render(s){
  const [street,place,,name,addr,hours,brief]=this.pages[s.i],clipped=s.saved.includes(s.i);
  const items=s.shelf?s.saved:this.pages.map((_,j)=>j);
  const index=items.map(k=>action('index:'+k,'0'+(k+1)+'　'+this.pages[k][0]+this.pages[k][1],k===s.i)).join('');
  return `<header class="case-row"><b>夜游小刊</b><div>${action('prev',ic('ArrowLeft'),null,'','上一页')}<output>0${s.i+1} / 04</output>${action('next',ic('ArrowRight'),null,'','下一页')}</div></header>
   ${action('flip',this.art(s.i),null,'night-cover',street+place+'，翻到下一页')}
   <article class="night-read">
    <h2>${name}</h2><p>${brief}</p>
    <div class="night-where"><b>地址</b><span>${addr}</span><b>营业</b><time>${hours}</time></div>
    <div class="night-actions">${action('clip',ic(clipped?'Check':'Scissors')+(clipped?'取出剪报':'剪下本页'),clipped)}
     ${action('shelf',ic('Paperclip')+(s.shelf?'返回目录':'剪报夹 · '+s.saved.length),s.shelf)}</div>
   </article>
   <section class="night-index" aria-label="${s.shelf?'剪报夹':'目录'}">
    <div>${index||'<p>剪报夹里还没有地点。</p>'}</div>
    ${s.shelf&&clipped?`<label>${street}${place}<input type="text" data-adjust="draft" maxlength="70" placeholder="记下想做的事" aria-label="${street}${place}的备注" value="${esc(s.drafts[s.i]||'')}"></label>`:''}
   </section>`;
 },
 act(s,k,n){
  if(k==='clip')toggleChoice(s.saved,s.i);
  if(k==='shelf'){
   s.shelf=!s.shelf;
   if(s.shelf&&s.saved.length&&!s.saved.includes(s.i))s.i=s.saved[0];
  }
  if(k==='index')s.i=n;
  if(k==='next'||k==='flip'||k==='prev')s.i=(s.i+(k==='prev'?3:1))%4;
 },
 adjust(s,k,v){s.drafts[s.i]=v}
});

// Instance: sunset
defineInstance('sunset',{
 title:'晚霞拍摄计划',icon:'Sun',tip:'沿时间轴选光线，切换机位看构图。每个机位可保存一个拍摄时刻，点计划回看、调整或移除。日期与天色均为示例。',
 times:['17:40','17:55','18:10','18:25','18:40','18:55'],
 light:['斜阳','金色时刻','逆光','日落','蓝调时刻','入夜'],
 places:['北岸','桥头','西堤'],
 start:()=>({i:0,place:0,plan:{}}),
 adopt(s,m){s.i=m.n%this.times.length},
 cover(i){
  const html='<span class="mc-twilight-view">'+this.landscape({i})+'</span><time>'+this.times[i]+'</time>';
  const controls='<span class="mc-twilight-hours">'+this.times.map((t,j)=>btn('','pick-'+j,t+' '+this.light[j],'',i===j)).join('')+'</span>';
  return {html,controls,label:this.times[i]+' '+this.light[i]+'，查看下一刻天色'};
 },
 landscape({i,place=0}){
  const [high,low,water,far,near,ink]=[
   ['#ef907c','#ffe7b3','#ee9069','#ed936d','#b84f46','#6b2a39'],
   ['#ec7d79','#ffdb88','#ea7052','#e5845f','#aa4a4c','#642432'],
   ['#cc7082','#ffb360','#e07062','#cf746a','#973e4f','#52213a'],
   ['#914a79','#ffaf69','#c86976','#b15e6d','#81385a','#3c1e3e'],
   ['#553c79','#eb9e91','#775282','#946182','#593e69','#2e1c46'],
   ['#252759','#a37fa5','#4a416c','#655782','#393455','#171b3a']
  ][i];
  const sun=[580,552,647][place]+i*4;
  const bridge=['translate(0 0)','translate(-48 -43) scale(1.2)','translate(208 35) scale(.84)'][place];
  const glow='<stop stop-color="#ffecac" stop-opacity=".94"/><stop offset="1" stop-color="#ffda95" stop-opacity="0"/>';
  const ramp=(id,a,b)=>`<linearGradient id="XID${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const city=fills(42,j=>{
   const h=4+(j*17)%19+(j%6===0?19:0);
   return `<rect x="${20*j}" y="${232-h}" width="${16+j%8}" height="${h}"/>${i<3||j%2?'':`<path stroke="#ffcb83" stroke-width="2" d="M${j*20+4} ${236-h}h7"/>`}`;
  });
  const ropes=fills(41,j=>{
   const x=270+14*j,y=x<420?184-100*((x-260)/160)**2:x>690?184-100*((850-x)/160)**2:84+82*(1-((x-555)/135)**2);
   return `M${x} 184V${y}`;
  });
  return `<svg class="sun-illustration" viewBox="0 0 840 350" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
   <defs>${ramp('sky',high,low)}${ramp('water',low,water)}<radialGradient id="XIDglow">${glow}</radialGradient></defs>
   <rect width="840" height="242" fill="url(#XIDsky)"/>
   <g transform="translate(${sun} ${94+i*35})"><circle r="167" fill="url(#XIDglow)" opacity="${Math.max(0,1-i*.21)}"/><circle class="ex-sun" r="39" fill="#fff7cf"/></g>
   <path d="M0 178Q61 165 112 184Q148 191 211 181Q237 179 279 193L376 164Q438 179 480 192Q545 198 639 182T840 139V250H0Z" fill="${far}"/>
   <g fill="${near}">${city}</g>
   <rect y="231" width="840" height="119" fill="url(#XIDwater)"/>
   <path d="M0 227H840v9H0z" fill="${near}"/>
   <g fill="none" stroke-linecap="round">
    <path stroke="${far}" opacity=".7" stroke-width="2" d="${fills(65,j=>'M'+((j*77)%840)+' '+(241+(j*13)%108)+'h'+(14+j%27))}"/>
    <path stroke="#fff4c0" stroke-width="3" opacity="${Math.max(.12,.92-.16*i)}" d="${fills(29,j=>'M'+(sun-57+(j*17)%64)+' '+(239+3.8*j)+'h'+(15+(j*47)%72))}"/>
   </g>
   <g transform="${bridge}" stroke="${ink}" fill="none">
    <path d="M-280 201H1030" stroke-width="3"/><path d="M-280 189H1030" stroke-width="8"/>
    <path d="M260 184Q340 184 420 84Q555 248 690 84Q770 184 850 184" stroke-width="3"/>
    <path d="${ropes}" stroke-width="1.2"/>
    ${[420,690].map(x=>`<path d="M${x} 71V247m-12 1h24" stroke-width="8"/><path d="M${x-3} 72V188" stroke="${low}" stroke-width="1.6"/><path d="M${x} 67v-4" stroke="#fff3c4" stroke-width="3"/>`).join('')}
    <path d="M42 189v50m83-50v50m83-50v50m83-50v50m527-50v50" stroke-width="5"/>
    ${i>=3?'<path stroke="#ffdc80" stroke-width="3" stroke-dasharray="3 14" d="M-140 184H960"/>':''}
   </g>
   <path fill="${near}" d="M0 257Q102 256 152 283T325 306L473 350H0Z"/>
   <path fill="${ink}" d="M0 276Q120 301 173 333L267 350H0ZM840 274Q739 306 711 327L660 350H840Z"/>
   <path class="sun-birds" d="M318 77q11 0 15 7q3-9 14-11M351 59q6-1 11 5q6-7 10-6" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
 },
 render(s){
  const {i,place,plan}=s,now=plan[place]===i,order=Object.keys(plan).sort((a,b)=>plan[a]-plan[b]);
  const guidance=this.light[i]+' · '+['长焦压缩桥影','拉近桥塔细节','留出水面倒影'][place];
  return `<section class="sun-frame" data-late="${i>2}">${caseDrawing(this.landscape(s))}
    <div class="sun-data"><small>南湾大桥　9 月 18 日</small><h2>${this.times[i]}</h2></div>
   </section>
   <div class="sun-plan">
    <div class="sun-times" role="group" aria-label="拍摄时刻">${this.times.map((t,j)=>action('time:'+j,t,i===j,'',t+' '+this.light[j])).join('')}</div>
    <div class="sun-options"><div class="sun-sites">${choices(this.places,place,'site')}</div>
     <p>${guidance}</p>${action('pin',ic(now?'Check':'Plus')+(now?'移出计划':plan[place]!=null?'更新时刻':'加入计划'),now)}</div>
    <div class="sun-footer">
     <div class="sun-itinerary">${order.length?order.map(j=>action('return:'+j,this.places[j]+' '+this.times[plan[j]],now&&+j===place)).join(''):'尚未记录机位'}</div>
     <small>日落 18:25 · 模拟天色</small>
    </div>
   </div>`;
 },
 act(s,k,n){if(k==='site')s.place=n;if(k==='time')s.i=n;if(k==='pin'){if(s.plan[s.place]===s.i)delete s.plan[s.place];else s.plan[s.place]=s.i}if(k==='return'){s.place=n;s.i=s.plan[n]}},
 key(s,e,r){
  const key=e.target.dataset.choice?.split(':')[0];
  if(key==='time'||key==='site')return caseArrows(e,step=>{
   const current=key==='time'?s.i:s.place,max=key==='time'?this.times.length:this.places.length;
   $('[data-choice="'+key+':'+caseLimit(current+step,0,max-1)+'"]',r).click();
  });
 }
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
