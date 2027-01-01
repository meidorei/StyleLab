/* Layout patterns */
const bentoData=[
 ['Activity','7,520','今日步数','步数目标 10,000'],
 ['Sun','24°','天气','晴，18 到 27 度'],
 ['Moon','7.5 h','昨夜睡眠','23:10 至 06:40'],
 ['Flame','428','活动消耗','已完成 500 千卡目标的 86%']
];
function bars(vals,cls=''){
 return '<span class="chart-bars '+cls+'">'+vals.map((x,i)=>'<i style="height:'+x+'%;--i:'+i+'"></i>').join('')+'</span>';
}
function bentoFocus(k){
 if(k===0)return bars([45,70,63,37,89,73,75.2])+'<small>近 7 天 · 步</small>';
 if(k===1)return sv('100 53','<path d="M3 49 Q50 -38 97 49" stroke="currentColor" stroke-opacity=".45" stroke-width="2" stroke-dasharray="4 3"/><path d="M3 49 Q22.5 13 42 6.8" stroke="currentColor" stroke-width="3"/><circle cx="42" cy="7" r="6" fill="#e87418" stroke="#fff7ce" stroke-width="3"/><path d="M0 49H100" stroke="currentColor" opacity=".45" stroke-width="2"/>','bento-sun')+'<small>晴　18° – 27°</small>';
 if(k===2)return '<span class="bento-sleep">'+[2,1,0,0,1,2,1,1,0,0,2,1,1,2,2].map(l=>'<i style="--level:'+l+'"></i>').join('')+'</span><small>23:10 – 06:40</small>';
 return '<span class="bento-energy"><i>86%</i></span><small>目标 500 千卡</small>';
}
demo('bento',s=>[s.n,...[0,1,2,3].filter(k=>k!==s.n)].map((k,i)=>{
 const [icon,val,label,detail]=bentoData[k];
 const info=`<span class="bento-label">${ic(icon)} ${i<2?label:['步数','天气','睡眠','消耗'][k]}</span><b>${val}</b>${i?'':'<span class="bento-focus">'+bentoFocus(k)+'</span>'}`;
 return btn(info,'pick-'+k,label+'，'+val+(i?'，设为主模块':'，'+detail+'，切换到下一个模块'),'b-unit b-color-'+k,!i);
}).join(''),{action(a,act){let pos=+act.slice(5);if(pos===a.s.n)pos=(pos+1)%4;a.s.n=pos;a.redraw();a.all('button').forEach((b,i)=>move(a,b,[{opacity:.65,scale:i===0?.89:.95},{opacity:1,scale:1}],320))}});
demo('split',()=>`<div class="split-text"><small>ATELIER<br>DESIGN　®</small><strong>Form<br>& Light.</strong><b>01　/　04</b></div>${photo(2,'split-img')}<div class="split-line"><i>${ic('ChevronsLeftRight')}</i></div><input type="range" aria-label="分隔线位置" min="30" max="70" value="46">`,{on:{input(a,e){a.root.style.setProperty('--divide',e.target.value+'%');a.root.style.setProperty('--display-size',Math.min(8.5,(Number(e.target.value)-10)/3.15)+'cqw')}}});
function columnChoice(action,options,selected){
 const buttons=options.map(([icon,count],i)=>btn(ic(icon)+count+' 列',i===selected?'current-layout':action,count+' 列','',i===selected));
 return '<span class="column-choice" role="group" aria-label="排列方式">'+buttons.join('')+'</span>';
}
const inspirationPhotos=['暮色雪峰','蓝色海岸','拱门光影','春日茶园','京都一隅','橙色花事'];
demo('masonry',s=>{
 const groups=s.n?[[2,0,4],[3,5,1]]:[[2,5],[3,0],[4,1]];
 const picture=i=>i<4?photo(i,'full'):photo(i===4?0:3,'full life-shot');
 if(s.zoom!=null)return btn(picture(s.zoom)+'<span>'+inspirationPhotos[s.zoom]+ic('Minimize2')+'</span>','back','返回灵感板','masonry-focus');
 return `<div class="lab-head between"><b>灵感采集 <small>06</small></b>${columnChoice('next',[['Columns3',3],['Columns2',2]],s.n)}</div>
 <div class="masonry-wall">${groups.map((col,n)=>'<div>'+col.map((i,j)=>btn(picture(i),'photo-'+i,'放大'+inspirationPhotos[i],'tile-height-'+(s.n?Number(j===n):(n+j)%2))).join('')+'</div>').join('')}</div>`;
},{action(a,act){
 if(act==='current-layout')return;
 if(act==='next'){a.s.n=1-a.s.n;a.redraw('current-layout');return}
 const last=a.s.zoom;
 a.s.zoom=act==='back'?null:+act.slice(6);
 a.redraw(act==='back'?'photo-'+last:'back');
}});
const workspaceTabs=[['LayoutDashboard','概览'],['Folder','项目'],['Users','成员'],['Settings','偏好']];
function workspacePanel(s){
 if(!s.n)return `<div class="between"><b>本周访客</b><span class="work-gain">${ic('TrendingUp')}14%</span></div><strong>8,428</strong>${bars([50,75,48,79,65,98,87])}
 <div class="work-week">${[...'一二三四五六日'].map(v=>'<span>'+v+'</span>').join('')}</div>`;
 if(s.n===1)return [['Layers','官网改版',82],['Palette','品牌视觉',64],['Smartphone','移动应用',30]].map(([icon,name,pct])=>
  `<div class="work-line">${ic(icon)}<b>${name}</b><small>${pct}%</small><i style="--pct:${pct}%"></i></div>`).join('');
 if(s.n===2)return [['陈雨','设计'],['林晓','产品'],['周河','开发']].map(([name,role],i)=>
  `<div class="work-line"><span class="work-face">${name[0]}</span><b>${name}</b><small>${role}</small></div>`).join('');
 return [['Moon','深色外观'],['Bell','消息提醒'],['Mail','周报邮件']].map(([icon,name],i)=>{
  const on=(s.prefs||[false,true,false])[i];
  return `<button type="button" class="work-line" role="switch" aria-checked="${on}" data-act="pref-${i}">${ic(icon)}<b>${name}</b><i></i></button>`;
 }).join('');
}
demo('sidebar',s=>`<div class="workspace ${s.fold?'narrow':''} ${s.prefs?.[0]?'night':''}"><div class="sidebar-l">
 <div><strong>Studio</strong><button type="button" data-act="fold" aria-expanded="${!s.fold}" aria-label="${s.fold?'展开侧栏':'收起侧栏'}">${ic(s.fold?'ChevronRight':'ChevronLeft')}</button></div>
 ${workspaceTabs.map(([icon,label],i)=>btn(ic(icon)+'<span>'+label+'</span>','pick-'+i,label,s.n===i?'picked':'',s.n===i)).join('')}</div>
 <div class="workspace-r"><strong>${['工作区概览','项目进度','团队成员','个人偏好'][s.n]}</strong><div class="work-pane fade-on">${workspacePanel(s)}</div></div></div>`,
 {action(a,act){
 if(act==='fold')a.s.fold=!a.s.fold;
 else if(act.startsWith('pref-')){
  const key=+act.slice(5);a.s.prefs??=[false,true,false];a.s.prefs[key]=!a.s.prefs[key];
 }else return false;
 a.redraw();
}});
const mails=[
 ['林小北','设计评审','首页的两个版本已经更新，下午一起看看吧。','#6554bc','10:24'],
 ['周舟','周末出行','周日早上八点在车站集合，记得带上相机。','#24786c','09:12'],
 ['苏青','本周通讯','这一期整理了四种适合移动端的导航方式。','#a44e33','昨天']
];
demo('master',s=>{
 const [name,title,body,color,time]=mails[s.n],seen=s.seen||[0];
 return `<div class="mail-side"><b>${ic('Inbox')}收件箱</b>${mails.map(([person,subject,,tint,sent],i)=>{
  const unread=!seen.includes(i);
  return btn('<i class="mail-avatar" style="--sender:'+tint+'" aria-hidden="true">'+person[0]+'</i><b>'+person+'</b><span>'+subject+'</span><time>'+sent+'</time>','pick-'+i,person+'，'+subject+(unread?'，未读':''),s.n===i?'picked':unread?'new':'',s.n===i);
 }).join('')}</div>
 <div class="mail-panel${s.detail?' mail-open':''}">${btn(ic('ArrowLeft')+'收件箱','back','返回收件箱','mail-back')}
 <div class="row"><i style="background:${color}">${name[0]}</i><b>${name}</b><time>${time}</time></div>
 <strong>${title}</strong><p class="fade-on">${body}</p></div>`
},{
 action(a,act){
  const s=a.s;
  s.detail=act!=='back';
  if(s.detail){
   s.listTop=a.find('.mail-side').scrollTop;
   s.n=+act.slice(5);s.seen=[...new Set([...(s.seen||[0]),s.n])]
  }
  a.redraw('');
  const side=a.find('.mail-side');
  side.scrollTop=s.listTop||0;
  a.find(side.clientWidth?'[data-act="pick-'+s.n+'"]':'.mail-back').focus({preventScroll:true})
 },
 on:{keydown(a,e){
  if(e.key!=='Escape'||!a.find('.mail-back').clientWidth)return;
  e.preventDefault();e.stopPropagation();a.find('.mail-back').click()
 }}
});
const dashPeriods=[
 {labels:[...'一二三四五六日'].map(d=>'周'+d),visits:[1050,1750,1400,2480,2020,1570,2130],users:[620,983,855,1232,960,819,1090],active:2689,orders:[84,129,127,212,177,122,166]},
 {labels:['第 1 周','第 2 周','第 3 周','第 4 周'],visits:[6400,12500,9800,14100],users:[2421,3765,3030,4118],active:8561,orders:[480,912,730,1131]}
];
function selectDashBar(a,index,focus=false){
 const bars=a.all('.dash-bars button'),bar=bars[index],out=a.find('.dash-chart output');
 if(!bar)return;
 if(!bar.classList.contains('picked')){
  a.s.bar=index;
  for(const b of bars){
   b.classList.toggle('picked',b===bar);
   b.setAttribute('aria-pressed',b===bar);
  }
  const label=bar.querySelector('span').textContent+'　',value=bar.dataset.value;
  out.firstChild.nodeValue=label;
  out.querySelector('strong').textContent=value;
  out.title=label+value;
 }
 if(focus)bar.focus({preventScroll:true})
}
demo('dashboard',s=>{
 const {labels,visits,users,orders,active}=dashPeriods[s.n],metric=s.metric??0,bar=s.bar??labels.length-1;
 const valid=v=>Number.isFinite(v)&&v>=0;
 const total=values=>labels.length&&labels.every((_,i)=>valid(values[i]))?labels.reduce((sum,_,i)=>sum+values[i],0):null;
 const ratio=(hits,all)=>valid(hits)&&valid(all)&&all>0?100*hits/all:null;
 const values=labels.map((_,i)=>[visits[i],users[i],ratio(orders[i],visits[i])][metric]);
 const peak=Math.max(0,...values.filter(valid));
 const format=(v,kind,base)=>!valid(v)?(kind===2&&base===0?'无访问':'暂无数据'):kind===2?v.toFixed(1)+'%':v.toLocaleString('en-US');
 const count=total(visits);
 const exact=[format(count,0),format(active,1),format(ratio(total(orders),count),2,count)];
 const summary=[count>=1000?(count/1000).toFixed(1)+'k':exact[0],exact[1],exact[2]];
 const point=i=>format(values[i],metric,visits[i]);
 const metrics=['访问量','活跃用户','转化率'];
 return `<div class="between"><b>数据概览</b>${segs(['本周','本月'],s.n)}</div>
 <div class="dash-metrics">${metrics.map((label,i)=>btn('<span>'+label+ic(['ChartColumn','Users','TrendingUp'][i])+'</span><b>'+summary[i]+'</b>','metric-'+i,label+' '+exact[i],metric===i?'picked':'',metric===i)).join('')}</div>
 <div class="dash-chart"><div class="between"><b>${metrics[metric]}趋势</b><output title="${esc(labels[bar]??'')}　${point(bar)}">${esc(labels[bar]??'')}　<strong>${point(bar)}</strong></output></div>
 <div class="dash-bars" role="group" aria-label="时段，横拖或用左右键逐项查看">${values.map((v,i)=>`<button type="button" data-value="${esc(point(i))}" data-act="bar-${i}" class="${i===bar?'picked':''}" aria-label="${esc(labels[i]+'，'+metrics[metric]+point(i))}" aria-pressed="${i===bar}"><i style="height:${peak&&valid(v)?v/peak*100:0}%"></i><span>${esc(labels[i])}</span></button>`).join('')}</div></div>`;
},dragStudy({
 target:'.dash-bars button',
 press(a,e,act){
  const [kind,index]=act.split('-');
  if(kind==='pick'){if(a.s.n!==+index)delete a.s.bar;return false}
  if(kind==='bar')return selectDashBar(a,+index);
  a.s.metric=+index;a.redraw()
 },
 move(a,d){
  if(!d.moved)return;
  if(!d.plot){
   const bars=a.all('.dash-bars button'),first=bars[0].getBoundingClientRect(),last=bars.at(-1).getBoundingClientRect();
   d.plot={start:first.left+first.width/2,step:(last.left-first.left)/(bars.length-1),last:bars.length-1,initial:bars.indexOf(a.find('.dash-bars .picked'))};
  }
  const {start,step,last}=d.plot;
  selectDashBar(a,Math.min(last,Math.max(0,Math.round((d.left+d.px-start)/step))))
 },
 finish(a,d,cancel){
  if(!d.plot)return;
  const bars=a.all('.dash-bars button');
  selectDashBar(a,cancel?d.plot.initial:bars.indexOf(a.find('.dash-bars .picked')),a.find('.dash-bars').contains(document.activeElement))
 },
 on:{keydown(a,e){
  const bars=a.all('.dash-bars button'),i=bars.indexOf(e.target);
  if(i<0||a.s.drag)return;
  const end=bars.length-1,to={ArrowLeft:Math.max(0,i-1),ArrowRight:Math.min(i+1,end),Home:0,End:end}[e.key];
  if(to==null)return;
  e.stopPropagation();e.preventDefault();selectDashBar(a,to,true)
 }}
}));
const taskNames=['配色方案','页面动效','组件开发','移动适配','需求整理'];
function placeTask(a,id,stage){
 const where=a.s.where??=[0,0,1,1,2];
 if(stage===where[id]||stage<0||stage>2)return;
 // Snapshot by task identity so compacting a column and filling a vacancy can share one move.
 const before=new Map(a.all('.k-board button').map(card=>[card.dataset.act,card.getBoundingClientRect()]));
 where[id]=stage;a.s.current=id;a.redraw('move-'+id);
 if(softMotion.matches)return;
 for(const card of a.all('.k-board button')){
  const start=before.get(card.dataset.act),end=card.getBoundingClientRect();
  if(!start||!end.height)continue;
  const x=start.left-end.left,y=start.top-end.top;
  if(Math.abs(x)+Math.abs(y)<.5)continue;
  card.animate([{translate:x+'px '+y+'px'},{translate:'0 0'}],{duration:280,easing:'cubic-bezier(.2,.8,.25,1)'})
 }
}
function previewTask(a,d){
 if(!d.el){
  d.el=a.all('.k-board button').find(el=>el.hasPointerCapture(d.id));
  if(!d.el)return;
  d.el.getAnimations().forEach(animation=>animation.cancel());
  d.el.classList.add('lifted')
 }
 const box=a.find('.k-board').getBoundingClientRect(),x=d.left+d.px,y=d.top+d.py;
 const inside=x>=box.left&&x<=box.right&&y>=box.top&&y<=box.bottom;
 d.stage=inside?Math.min(2,Math.floor((x-box.left)*3/box.width)):-1;
 a.all('.k-board>div').forEach((col,i)=>col.classList.toggle('drop-here',d.stage===i));
 d.el.style.translate=d.px+'px '+d.py+'px'
}
function dropTask(a,d,cancel){
 if(!d.el)return;
 d.el.classList.remove('lifted');
 a.all('.k-board>div').forEach(col=>col.classList.remove('drop-here'));
 if(!cancel&&d.stage>=0)placeTask(a,+d.el.dataset.act.slice(5),d.stage);
 d.el.style.translate=''
}
demo('kanban',s=>{
 const where=s.where||[0,0,1,1,2],stages=['待办','进行中','已完成'];
 const done=where.filter(k=>k===2).length;
 return `<div class="between"><h3>Design sprint</h3><span class="k-status" role="status">${ic('CircleCheck')} ${done} / ${where.length}</span></div>
 <div class="k-board">${stages.map((name,k)=>{
   const count=where.filter(i=>i===k).length;
   const cards=taskNames.map((t,i)=>where[i]!==k?'':btn('<i></i><b>'+t+'</b><span>'+ic(k===2?'CircleCheck':'ArrowRight')+'</span>','move-'+i,t+'，移至'+stages[(k+1)%3],s.current===i?'just-moved':'')).join('');
   return `<div><div class="between"><b>${name}</b><small>${count}</small></div>${cards||'<span class="k-vacant">'+ic('CircleDashed')+'暂无任务</span>'}</div>`;
 }).join('')}</div>`
},dragStudy({
 target:'.k-board button',move:previewTask,finish:dropTask,
 press(a,e,act){
  const id=+act.slice(5),stage=(a.s.where??[0,0,1,1,2])[id];
  placeTask(a,id,(stage+1)%3)
 },
 on:{
  click(a,e){
   // The captured node can disappear on drop before the synthetic click is sent.
   if(e.detail&&a.s.swallow&&!e.target.closest('button')){e.preventDefault();a.s.swallow=false}
  },
  keydown(a,e){
   const d=a.s.drag;
   if(d&&e.key==='Escape'){
    e.stopPropagation();e.preventDefault();a.s.swallow=true;
    delete a.s.drag;a.root.classList.remove('dragging');dropTask(a,d,true);
    if(d.el?.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id);
    return
   }
   const card=e.target.closest('.k-board button');
   if(!card||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();if(d)return;
   const id=+card.dataset.act.slice(5),stage=(a.s.where??[0,0,1,1,2])[id];
   placeTask(a,id,stage+(e.key==='ArrowLeft'?-1:1))
  }
 }
}));
function tripStamp(stop){
 const art=[
  '<circle cx="12" cy="11" r="6" fill="#f89c49"/><path d="M0 17 7 11 15 18 20 14 24 18V24H0Z" fill="#3a8172"/><path d="M8 24 14 17 18 16 13 24Z" fill="#f0c398"/>',
  '<path d="M3 21H21M4 19H20M6 17V10M12 17V10M18 17V10M3 8H21L12 3Z" stroke="#824938" stroke-width="1.7" fill="#ec945e"/>',
  '<path d="M4 11H17V16Q16 20 11 20T4 16ZM17 12Q24 11 18 17H16" fill="#cc5e3d" stroke="#aa4528"/><path d="M3 21H20M8 8C6 5 10 5 8 3M13 8C11 5 15 4 13 2" stroke="#964724" stroke-width="1.4"/>',
  '<circle cx="9" cy="13" r="7" fill="#e87341"/><path d="M0 15H24V24H0Z" fill="#356778"/><path d="M4 17H14M9 19H16M5 21H10" stroke="#ffc679"/><path d="M16 16 17 7H20L21 16Z" fill="#fff7e4"/><path d="M16 7 18.5 4 21 7ZM16.5 10H20.5" stroke="#aa3828" stroke-width="1.2"/>'
 ];
 return sv('24 24',`<rect width="24" height="24" fill="#f9e4bf"/>${art[stop]}`,'trip-stamp')
}
const trips=[['08:00','晨间出发','酒店大堂集合，沿河边散步。'],['10:30','参观展览','在美术馆入口领取导览手册。'],['14:00','午后咖啡','在旧城书店休息，挑一张明信片。'],['17:30','海边日落','步行至灯塔旁，等待日落。']];
demo('timeline',s=>`${tripStamp(s.n)}<div class="trip-title between"><b>海边一日</b><small>DAY 01</small></div><div class="trip-nodes">${trips.map(([time,name,info],i)=>btn('<time>'+time+'</time><span><b>'+name+'</b>'+(s.n===i?'<small class="fade-on">'+info+'</small>':'')+'</span>','pick-'+i,'',s.n===i?'picked':'',s.n===i)).join('')}</div>`);
demo('carousel',s=>`<div class="book-row">${[-1,0,1].map(offset=>{const i=(s.n+offset+4)%4;return btn(photo(i,'full')+(offset?'':'<span><small>VOL. 0'+(i+1)+'</small>'+journeys[i]+'</span>'),offset===-1?'prev':'next',offset===0?'当前画册 '+journeys[i]+'，翻到下一本':(offset===-1?'上一本 ':'下一本 ')+journeys[i],'travel-book volume-'+i)}).join('')}</div><div class="page-dot center">${fills(4,i=>btn('','pick-'+i,'第'+(i+1)+'本',i===s.n?'picked':'',i===s.n))}</div>`,{count:4,...dragStudy({
 target:'.travel-book,.book-row',
 finish(a,d,cancel){
  if(cancel||Math.abs(d.px)<=32)return;
  a.s.n=(a.s.n+(d.px<0?1:3))%4;a.redraw()
 },
 press(){return false}
})});
const travelAlbums=[['海岸',1,32,'06.24'],['光影',2,18,'05.21'],['茶园',3,46,'04.30'],['雪峰',0,27,'02.16']];
function albumIllustration(i){
 const art=[
  '<path fill="#f5fcfa" d="M0 74 39 22 55 40 67 28 100 64V100H0Z"/><path fill="#506998" d="M0 73 39 22 28 49 43 42 32 63 68 28 59 51 70 44 100 77V100H0Z"/><path fill="#203253" d="M0 63 43 78 83 60 100 74V100H0Z"/>',
  '<path d="M0 52H100V100H0Z" fill="#168bb7"/><path fill="#fffbe1" d="M29 58 47 22V58ZM51 31 67 58H51Z"/><path d="M26 61H72L64 68H33Z" fill="#bc442c"/><path d="M0 72q18-8 42 2t58 1V100H0Z" fill="#065d7e"/><path d="M3 60h17m28 11h17M12 83h35" stroke="#d0f9fa" stroke-width="3"/>',
  '<path d="M-5 45 37 15 98 31V110H-5Z" fill="#f6bf65"/><path d="M37 15 105 33V110H37Z" fill="#d1643c"/><path d="M49 108V67a19 22 0 0 1 38 0V108Z" fill="#712f42"/><path d="M49 108V67Q49 45 68 45Q59 56 62 69V108Z" fill="#491930"/><path d="M0 69 38 56V100H0Z" fill="#f7d493"/>',
  '<path fill="#76955c" d="M0 54 29 28 53 38 76 25 100 53V101H0Z"/><path fill="#295d4d" d="M-1 50Q42 34 106 81V109H-1Z"/><path fill="#9bb959" d="M-1 86Q36 48 103 50V102H-1Z"/><path d="M4 92Q51 55 105 60M14 98Q62 62 105 70M42 96Q72 76 104 81" stroke="#396b3e" stroke-width="5"/><path d="M61 56V32" stroke="#243f31" stroke-width="4"/><circle cx="61" cy="31" r="13" fill="#24472d"/><circle cx="53" cy="34" r="8" fill="#346040"/>'
 ];
 return sv('100 100',`<path fill="${['#e5956d','#82d3df','#70aecc','#f8e1a5'][i]}" d="M0 0H100V100H0Z"/>
  <circle cx="${i===0?65:24}" cy="25" r="13" fill="#ffedbf"/>${art[i]}`,'album-art');
}
demo('cards',s=>{
 const [name,,count,date]=travelAlbums[s.n];
 return `<div class="between lab-head"><b>旅行相册</b>${columnChoice('dense',[['Grid2X2',2],['GalleryHorizontalEnd',4]],Number(!!s.dense))}</div>
 <div class="album-list ${s.dense?'dense':''}">${travelAlbums.map(([name,n,count],i)=>btn('<span class="album-cover">'+albumIllustration(n)+(s.n===i?ic('CircleCheck'):'')+'</span><b>'+name+'</b>','pick-'+i,name+'，'+count+' 张',s.n===i?'picked':'',s.n===i)).join('')}</div>
 <div class="between album-summary"><span>${ic('Image')}${name} · ${count} 张</span><time>更新于 ${date}</time></div>`;
},{action(a,act){
 if(act==='current-layout')return;
 if(act!=='dense')return false;
 a.s.dense=!a.s.dense;a.redraw('current-layout');
}});
const files=[['Colors.fig',18,'08-21'],['Notes.txt',2,'08-19'],['Photo.jpg',9,'08-24'],['System.pdf',13,'08-16']];
demo('table',s=>{
 const headers=['名称','大小','修改日期'].map((label,i)=>{
  const active=s.n===i,sort=s.desc?'descending':'ascending';
  const arrow=active?ic(s.desc?'ArrowDown':'ArrowUp'):'';
  const name=label+(active?(s.desc?'，当前降序':'，当前升序'):'，按此排序');
  return '<th scope="col"'+(active?' aria-sort="'+sort+'"':'')+'>'+btn(label+arrow,'sort-'+i,name,active?'picked':'')+'</th>'
 }).join('');
 const rows=[...files].sort((a,b)=>(typeof a[s.n]==='string'?a[s.n].localeCompare(b[s.n]):a[s.n]-b[s.n])*(s.desc?-1:1));
 return `<div class="between lab-head"><b class="row">${ic('Folder')} 项目文件</b><small>${rows.length} 项</small></div>
 <div class="file-sheet"><table aria-label="项目文件"><thead><tr class="file-row">${headers}</tr></thead>
 <tbody>${rows.map(([n,size,t])=>'<tr class="file-row" data-format="'+n.split('.').pop()+'"><td>'+ic(n.includes('jpg')?'Image':'FileText')+n+'</td><td>'+size+' MB</td><td>'+t+'</td></tr>').join('')}</tbody></table></div>`
},{action(a,act){const k=+act.slice(5);a.s.desc=k===a.s.n?!a.s.desc:false;a.s.n=k;a.redraw()}});
const canvasLayers=[['RectangleHorizontal','背景',320,180],['Shapes','图案',120,64],['Type','标题',148,24]];
const canvasColors=[
 ['#bdc3ff','#ff895a','#202451'],
 ['#ffb384','#f46761','#552738'],
 ['#1c3042','#ef9a53','#b9e9d9']
];
demo('holygrail',s=>{
 const layer=s.layer??1,hue=s.hue||0;
 const [,,w,h]=canvasLayers[layer],[bg,accent,ink]=canvasColors[hue];
 const panels=[['PanelLeft','left','图层'],['PanelRight','right','属性']].map(([icon,side,label])=>btn(ic(icon),side,(s[side]?'显示':'隐藏')+label+'面板','',!s[side]));
 return `<div class="between editor-h">${panels[0]}<b>日落图形 · 01</b>${panels[1]}</div>
 <div class="editor-body" style="--canvas-bg:${bg};--canvas-accent:${accent};--canvas-ink:${ink}">
 ${s.left?'':'<div class="editor-layers"><b>图层</b>'+canvasLayers.map(([icon,label],i)=>btn(ic(icon)+label,'layer-'+i,'',layer===i?'picked':'',layer===i)).join('')+'</div>'}
 <div class="editor-center"><div data-layer="${layer}"><i></i><b>SUNDOWN</b></div></div>
 ${s.right?'':`<div class="editor-styles"><b>${canvasLayers[layer][1]}</b><span>宽　${w}</span><span>高　${h}</span>${btn('配色<i></i>','color','切换整套配色')}</div>`}</div>
 <div class="editor-foot between"><small>01　/　320 × 180</small><small>适应画布</small></div>`;
},{action(a,act){
 if(act==='color')a.s.hue=((a.s.hue||0)+1)%3;
 else if(act.startsWith('layer-'))a.s.layer=+act.slice(6);
 else a.s[act]=!a.s[act];
 a.redraw();
}});
const readingEssays=[
 ['慢下来的午后','光从窗边移到书页上，壶里的茶正好温了。街角传来一声车铃，树影在纸上轻轻一晃。','我折好书角，起身给窗边的花浇水。'],
 ['等雨停的十分钟','屋檐滴水时，我们把长凳往里挪。雨点在杯面敲出小圈，又被风轻轻推开。','等最后一圈散开，云后露出了太阳。']
];
function readingSketch(page){
 if(page)return sv('160 48',`<ellipse cx="78" cy="42" rx="68" ry="3.4" fill="#98795e" opacity=".19"/>
  <g stroke="#74402e" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8">
   <path d="M70 3v31a6 6 0 0 1-12 0" fill="none" stroke-width="2.5"/>
   <path d="M25 26Q35 6 70 6t45 20q-11-6-22 0-23-6-46 0-11-6-22 0Z" fill="#ca6844"/>
   <path d="M47 26Q54 6 70 6t23 20q-23-6-46 0Z" fill="#ffe4b6"/>
   <path d="M10 32h18m-9 4h19m59-1h26m-13 4h21" stroke="#a98365"/>
   <path d="M23 6l-3 6m-7 4-3 6M44 3l-2 3m65-3-2 4m18 2-4 8m17 4-3 7m-43 3-2 4" stroke="#657a81" stroke-width="2.4"/>
  </g>`,'read-art');
 return sv('160 48',`<ellipse cx="79" cy="42" rx="74" ry="4" fill="#c4763b" opacity=".16"/>
  <g stroke="#74402e" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
   <path d="M8 36 25 14l37 5 19-5 20 19-41 8Z" fill="#bd5939"/>
   <path d="M13 31 24 10q18-3 31 6 11-7 23-6l15 20q-16-3-36 6-20-9-44-5Z" fill="#fff8df"/>
   <path d="M55 16l2 20M24 17q16-2 24 2m-28 5q17-2 27 1m16-5q5-4 13-3m-12 8q8-3 17-2"/>
   <path d="M130 20c22-9 23 12 1 12M105 15q1 21 12 22h10q9-4 9-22Z" fill="#da8758"/>
   <ellipse cx="120.5" cy="15" rx="15.6" ry="3.8" fill="#64331e"/>
   <path d="M117 9q-4-4 0-7m8 6q-2-2 0-5"/>
  </g>`,'read-art');
}
demo('reading',s=>{
 const [title,lead,text]=readingEssays[s.page||0];
 return `<div class="reading-head between">${btn('随笔　/　VOL. 0'+(8+(s.page||0))+ic('ChevronRight'),'issue','换一篇随笔','read-issue')}${btn('Aa','next',s.n?'还原正文字号':'放大正文字号','',s.n===1)}</div>
 <h3 aria-live="polite">${title}</h3><p>${lead}</p><p>${text}</p>${readingSketch(s.page)}`
},{action(a,act){
 if(act!=='issue')return false;
 a.s.page=a.s.page?0:1;a.redraw('issue');a.root.scrollTop=0
}});
const questions=[['如何收藏设计？','点示例标题右侧的爱心，即可保存在当前浏览器。'],['可以同时对比几个示例？','在风格对比页添加示例，一次最多可并排查看三个。'],['离线还能使用吗？','可以。页面所需的脚本、图标和图片都已内置。']];
demo('accordion',s=>`<b>常见问题</b>${questions.map(([title,body],i)=>{
 const open=s.n===i,key=s.uid+'-answer-'+i;
 return `<div class="faq-item${open?' picked':''}"><button type="button" id="${key}-title" data-act="pick-${i}" aria-expanded="${open}" aria-controls="${key}">
 <span class="between">${title}${ic(open?'Minus':'Plus')}</span></button>
 <div role="region" id="${key}" aria-labelledby="${key}-title" ${open?'class="fade-on"':'hidden'}>${body}</div></div>`
}).join('')}`,{action(a,act){const i=+act.slice(5);a.s.n=a.s.n===i?-1:i;a.redraw()}});
demo('immersive',s=>`${photo([3,1,0,2][s.n],'full')}${s.hide?'':'<div class="immersive-text"><small>STILL MOMENTS　 / 　0'+(s.n+1)+'</small><b>'+journeys[[3,1,0,2][s.n]]+'</b><span>'+arrowPair()+'</span></div>'}${icoBtn(s.hide?'EyeOff':'Eye','hide',s.hide?'显示文字':'隐藏文字','imm-eye')}`,{count:4,action(a,act){if(act!=='hide')return false;a.s.hide=!a.s.hide;a.redraw()}});
demo('newspaper',s=>`<div class="news-name between"><b>The City Post</b>${btn(s.n?'切换两栏':'切换三栏','next')}</div><h3>在城市的缝隙中种下花园${sv('108 32','<g stroke="currentColor" stroke-width="1.4"> <path d="M2 28H106M7 28V9L23 2 38 9V28M12 12h5v7h-5Zm14 0h5v7h-5Zm19 16V3h17V28M49 9h9m-9 5h9m-9 5h9m22 9V13m15 15V8M70 25l4-7 6 4 8-7"/> <path d="M19 28v-6h7v6M67 28q-1-12 7-1M86 28q0-9 6-5" fill="currentColor"/></g> <circle cx="80" cy="11" r="8" fill="#b14835"/><circle cx="95" cy="7" r="6" fill="#b14835"/>','news-mark')}</h3><p>初春的早晨，旧街转角的小花园醒了。邻居们端着茶杯，交换新收的种子。曾经的水泥空地，如今长满薄荷和迷迭香。长椅旁还留着一小块地，等下一位邻居带来一株花。</p><div class="news-foot between"><small>街区手记　·　春季刊</small><span>06　/　12</span></div>`);
const cityWeather=[['杭州','Sun','晴',26],['大理','CloudSun','多云',21],['青岛','Wind','有风',20],['成都','CloudRain','小雨',23],['厦门','Sun','晴',29],['南京','Cloud','阴',25]];
demo('responsive',()=>`<div class="responsive-window" data-cols="3"><div class="resp-dots between"><b>城市天气</b><span>3 列</span></div>
 <div class="resp-tiles">${cityWeather.map(([city,icon,weather,temp])=>`<div data-sky="${icon}">${ic(icon)}<b>${city}</b><small>${weather}</small><strong>${temp}°</strong></div>`).join('')}</div>
 </div><label class="resp-size">${ic('Smartphone')}${styledRange('gridSize','调整容器宽度',82,28,92,'%')}${ic('Monitor')}</label>`,{on:{input(a,e){
 const frame=a.find('.responsive-window');
 frame.style.width=e.target.value+'%';
 const cols=getComputedStyle(a.find('.resp-tiles')).gridTemplateColumns.split(' ').length;
 frame.dataset.cols=cols;
 a.find('.resp-dots span').textContent=cols+' 列';
 syncRange(e.target);
 e.target.setAttribute('aria-valuetext',e.target.value+'%，'+cols+' 列');
}}});
function travelSection(tab){
 if(tab===1)return `<div class="travel-route">${photo(0)}<div><b>山间营地</b><span>06.21 – 06.22　·　2 日</span></div></div><div class="travel-stops">${ic('MapPin')}山脚集合<i></i>观景台<i></i>营地</div>`;
 if(tab===2)return `<div class="travel-saved">${[['茶园春日',3,1],['海岛漫步',1,3]].map(([name,n,days])=>'<div>'+photo(n)+'<b>'+name+'</b><span>'+days+' 日</span>'+ic('Heart')+'</div>').join('')}</div>`;
 return `<div class="travel-pick">${photo(1,'full')}<span>海岛漫步<small>沿海步道　·　3 日</small></span></div>`;
}
demo('bottom',s=>`<div class="travel-app"><div class="travel-screen"><div class="between"><b>${['周末去哪儿','我的行程','我的收藏'][s.n]}</b>${ic(['Compass','Calendar','Heart'][s.n])}</div>${travelSection(s.n)}</div><div class="travel-bar">${['首页','行程','收藏'].map((t,i)=>btn(ic(['House','Map','Heart'][i])+t,'pick-'+i,'',s.n===i?'picked':'',s.n===i)).join('')}</div></div>`);
