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
const inspirationPhotos=['暮色雪峰','蓝色海岸','拱门光影','春日茶园','京都一隅','橙色花事'];
demo('masonry',s=>{
 const groups=s.n?[[2,0,4],[3,5,1]]:[[2,5],[3,0],[4,1]];
 const picture=i=>i<4?photo(i,'full'):photo(i===4?0:3,'full life-shot');
 if(s.zoom!=null)return btn(picture(s.zoom)+'<span>'+inspirationPhotos[s.zoom]+ic('Minimize2')+'</span>','back','返回灵感板','masonry-focus');
 return `<div class="lab-head between"><b>灵感采集 <small>06</small></b>${icoBtn(s.n?'Columns3':'Columns2','next',s.n?'改为三列':'改为两列')}</div>
 <div class="masonry-wall">${groups.map((col,n)=>'<div>'+col.map((i,j)=>btn(picture(i),'photo-'+i,'放大'+inspirationPhotos[i],'tile-height-'+((n+j)%2))).join('')+'</div>').join('')}</div>`;
},{action(a,act){
 if(act==='next')return false;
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
 <div>${icoBtn(s.fold?'PanelLeft':'PanelLeftClose','fold',s.fold?'展开侧栏':'收起侧栏')}<strong>Studio</strong></div>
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
 return `<div class="mail-side"><b>${ic('Inbox')}收件箱</b>${mails.map(([person,subject],i)=>{
  const unread=!seen.includes(i);
  return btn('<b>'+person+'</b><span>'+subject+'</span>','pick-'+i,person+'，'+subject+(unread?'，未读':''),s.n===i?'picked':unread?'new':'',s.n===i);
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
 <div class="dash-bars">${values.map((v,i)=>btn('<i style="height:'+(peak&&valid(v)?v/peak*100:0)+'%"></i><span>'+esc(labels[i])+'</span>','bar-'+i,labels[i]+'，'+metrics[metric]+point(i),i===bar?'picked':'',i===bar)).join('')}</div></div>`;
},{action(a,act){
 const [kind,index]=act.split('-');
 if(kind==='pick'){if(a.s.n!==+index)delete a.s.bar;return false}
 a.s[kind]=+index;a.redraw();
}});
const taskNames=['配色方案','页面动效','组件开发','移动适配','需求整理'];
demo('kanban',s=>{
 const where=s.where||[0,0,1,1,2],stages=['待办','进行中','已完成'];
 const done=where.filter(k=>k===2).length;
 return `<div class="between"><h3>Design sprint</h3><span class="k-status">${ic('CircleCheck')} ${done} / ${where.length}</span></div>
 <div class="k-board">${stages.map((name,k)=>{
   const count=where.filter(i=>i===k).length;
   const cards=taskNames.map((t,i)=>where[i]!==k?'':btn('<i></i><b>'+t+'</b><span>'+ic(k===2?'CircleCheck':'ArrowRight')+'</span>','move-'+i,t+'，移至'+stages[(k+1)%3],s.current===i?'just-moved fade-on':'')).join('');
   return `<div><div class="between"><b>${name}</b><small>${count}</small></div>${cards||'<span class="k-vacant">'+ic('CircleDashed')+'暂无任务</span>'}</div>`;
 }).join('')}</div>`
},{action(a,act){const k=+act.slice(5);a.s.where??=[0,0,1,1,2];a.s.where[k]=(a.s.where[k]+1)%3;a.s.current=k;a.redraw()}});
const trips=[['08:00','晨间出发','酒店大堂集合，沿河边散步。'],['10:30','参观展览','在美术馆入口领取导览手册。'],['14:00','午后咖啡','在旧城书店休息，挑一张明信片。'],['17:30','海边日落','步行至灯塔旁，等待日落。']];
demo('timeline',s=>`<div class="trip-title between"><b>海边一日</b><small>DAY 01</small></div><div class="trip-nodes">${trips.map(([time,name,info],i)=>btn('<time>'+time+'</time><span><b>'+name+'</b>'+(s.n===i?'<small class="fade-on">'+info+'</small>':'')+'</span>','pick-'+i,'',s.n===i?'picked':'',s.n===i)).join('')}</div>`);
demo('carousel',s=>`<div class="book-row">${[-1,0,1].map(offset=>{const i=(s.n+offset+4)%4;return btn(photo(i,'full')+(offset?'':'<span><small>VOL. 0'+(i+1)+'</small>'+journeys[i]+'</span>'),offset===-1?'prev':'next',offset===0?'当前画册 '+journeys[i]+'，翻到下一本':(offset===-1?'上一本 ':'下一本 ')+journeys[i],'travel-book')}).join('')}</div><div class="page-dot center">${fills(4,i=>btn('','pick-'+i,'第'+(i+1)+'本',i===s.n?'picked':'',i===s.n))}</div>`,{count:4,...dragStudy({
 target:'.travel-book,.book-row',
 finish(a,d,cancel){
  if(cancel||Math.abs(d.px)<=32)return;
  a.s.n=(a.s.n+(d.px<0?1:3))%4;a.redraw()
 },
 press(){return false}
})});
const travelAlbums=[['海岸',1,32,'06.24'],['光影',2,18,'05.21'],['茶园',3,46,'04.30'],['雪峰',0,27,'02.16']];
demo('cards',s=>{
 const [name,,count,date]=travelAlbums[s.n];
 return `<div class="between lab-head"><b>旅行相册</b>${icoBtn(s.dense?'Grid2X2':'Grid3X3','dense',s.dense?'宽松排列':'紧凑排列')}</div>
 <div class="album-list ${s.dense?'dense':''}">${travelAlbums.map(([name,n,count],i)=>btn('<span class="album-cover">'+photo(n,'full')+(s.n===i?ic('CircleCheck'):'')+'</span><b>'+name+'</b>','pick-'+i,name+'，'+count+' 张',s.n===i?'picked':'',s.n===i)).join('')}</div>
 <div class="between album-summary"><span>${ic('Image')}${name} · ${count} 张</span><time>更新于 ${date}</time></div>`;
},{action(a,act){if(act!=='dense')return false;a.s.dense=!a.s.dense;a.redraw()}} );
const files=[['Colors.fig',18,'08-21'],['Notes.txt',2,'08-19'],['Photo.jpg',9,'08-24'],['System.pdf',13,'08-16']];
demo('table',s=>{
 const headers=['名称','大小','修改日期'].map((label,i)=>{
  const active=s.n===i,sort=s.desc?'descending':'ascending';
  const icon=active?(s.desc?'ArrowDown':'ArrowUp'):'ArrowDownUp';
  const name=label+(active?(s.desc?'，当前降序':'，当前升序'):'，按此排序');
  return '<th scope="col"'+(active?' aria-sort="'+sort+'"':'')+'>'+btn(label+ic(icon),'sort-'+i,name,active?'picked':'')+'</th>'
 }).join('');
 const rows=[...files].sort((a,b)=>(typeof a[s.n]==='string'?a[s.n].localeCompare(b[s.n]):a[s.n]-b[s.n])*(s.desc?-1:1));
 return `<div class="between lab-head"><b class="row">${ic('Folder')} 项目文件</b><small>${rows.length} 项</small></div>
 <div class="file-sheet"><table aria-label="项目文件"><thead><tr class="file-row">${headers}</tr></thead>
 <tbody>${rows.map(([n,size,t])=>'<tr class="file-row"><td>'+ic(n.includes('jpg')?'Image':'FileText')+n+'</td><td>'+size+' MB</td><td>'+t+'</td></tr>').join('')}</tbody></table></div>`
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
demo('reading',s=>`<div class="reading-head between"><small>随笔　/　VOL. 08</small>${btn('Aa','next',s.n?'还原正文字号':'放大正文字号','',s.n===1)}</div><h3>慢下来的午后</h3><p>光从窗边移到书页上，壶里的茶正好温了。街角传来一声车铃，树影在纸上轻轻一晃。</p><p>我折好书角，起身给窗边的花浇水。</p>`);
const questions=[['如何收藏设计？','点示例标题右侧的爱心，即可保存在当前浏览器。'],['可以同时对比几个示例？','在风格对比页添加示例，一次最多可并排查看三个。'],['离线还能使用吗？','可以。页面所需的脚本、图标和图片都已内置。']];
demo('accordion',s=>`<b>常见问题</b>${questions.map(([title,body],i)=>{
 const open=s.n===i,key=s.uid+'-answer-'+i;
 return `<div class="faq-item${open?' picked':''}"><button type="button" id="${key}-title" data-act="pick-${i}" aria-expanded="${open}" aria-controls="${key}">
 <span class="between">${title}${ic(open?'Minus':'Plus')}</span></button>
 <div role="region" id="${key}" aria-labelledby="${key}-title" ${open?'class="fade-on"':'hidden'}>${body}</div></div>`
}).join('')}`,{action(a,act){const i=+act.slice(5);a.s.n=a.s.n===i?-1:i;a.redraw()}});
demo('immersive',s=>`${photo([3,1,0,2][s.n],'full')}${s.hide?'':'<div class="immersive-text"><small>STILL MOMENTS　 / 　0'+(s.n+1)+'</small><b>'+journeys[[3,1,0,2][s.n]]+'</b><span>'+arrowPair()+'</span></div>'}${icoBtn(s.hide?'EyeOff':'Eye','hide',s.hide?'显示文字':'隐藏文字','imm-eye')}`,{count:4,action(a,act){if(act!=='hide')return false;a.s.hide=!a.s.hide;a.redraw()}});
demo('newspaper',s=>`<div class="news-name between"><b>The City Post</b>${btn(s.n?'切换两栏':'切换三栏','next')}</div><h3>在城市的缝隙中种下花园</h3><p>初春的早晨，一小片花园在旧街转角醒来。早起的邻居端着茶杯，互相分享新收的种子。曾经的水泥空地，如今铺满薄荷、迷迭香和刚开花的百里香。长椅旁还留着一块空地，等着下一位邻居带来一株喜欢的花。</p><div class="news-foot between"><small>街区手记　·　春季刊</small><span>06　/　12</span></div>`);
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
