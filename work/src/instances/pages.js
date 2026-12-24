// Each section is also shipped on its own in the matching offline skill.

// Instance: bloom-glass
defineInstance('bloom-glass',{
title:'旅行流量卡',icon:'Signal',tip:'切换目的地和流量包，生成一张旅行 eSIM 预览。可以重新选配。',
 start:()=>({route:0,plan:1,ready:false}),
 adopt(s,mini){
  if(mini.n||mini.local?.entry!=null||mini.local?.metric!=null)Object.assign(s,{route:mini.n%3,plan:mini.local?.entry??mini.local?.metric??1,ready:false});
 },
 render(s){
  const city=['东京','首尔','新加坡'][s.route];
  const plans=[[1,3],[5,7],[12,15]],price=[12,32,58][s.plan]+[0,6,10][s.route];
  const locations=[[217,39],[198,54],[166,122]],x=locations[s.route];
  return `<div class="roam-top case-row"><b>${ic('Globe')} Roam</b><small>旅行 eSIM　/　亚洲</small></div>
   <section class="roam-pass">
    <div class="case-row"><span>上海　→　${city}</span><b>5G ${ic('Signal')}</b></div>
    <svg class="roam-map" viewBox="0 0 260 160" aria-hidden="true">
     <defs><pattern id="roam-dots" patternUnits="userSpaceOnUse" width="5" height="5"><circle cx="2" cy="2" r="1.45" fill="#2a5b91" opacity=".55"/></pattern></defs>
     <path fill="url(#roam-dots)" d="M4 17 55 5 83 12 123 1 184 7 192 22 218 14 202 44 183 40 197 57 181 56 173 79 155 87 166 103 150 108 166 128 160 131 136 100 114 83 95 99 74 65 48 77 30 57 5 51ZM228 18 239 21 222 41 217 56 211 61 212 45ZM181 92 197 107 188 109ZM172 119 196 115 207 121 190 138 174 132ZM150 136 199 144 205 149 166 147Z"/>
     <path d="M172 66 Q${x[0]+2} ${x[1]-38} ${x.join(' ')}" fill="none" stroke="#1853ac" stroke-width="1.6" stroke-dasharray="3 2"/>
     <circle cx="172" cy="66" r="3.5" fill="#174787"/><circle cx="${x[0]}" cy="${x[1]}" r="9" fill="#fff9"/><circle cx="${x[0]}" cy="${x[1]}" r="5" fill="#1757bb"/>
    </svg>
    <h2>${plans[s.plan][0]} GB</h2><strong>${plans[s.plan][1]} 天有效</strong><div class="roam-math"><i style="width:${plans[s.plan][1]/15*100}%"></i></div>
    <div class="roam-bottom case-row"><small>DATA ONLY</small><b>${s.ready?'✓ 已生成':'eSIM'}</b></div>
   </section>
   <div class="roam-options case-stack">
    <div class="case-row"><b>目的地</b><small>落地后开始计时</small></div>
    <div class="roam-cities">${choices(['东京','首尔','新加坡'],s.route,'route')}</div>
    <div class="roam-plans">${plans.map(([g,d],i)=>action('plan:'+i,'<strong>'+g+' GB</strong><span>'+d+' 天</span>'+ic(i===s.plan?'CircleCheck':'Circle'),i===s.plan)).join('')}</div>
    <div aria-live="polite" class="case-row"><span>${s.ready?city+' · '+plans[s.plan][0]+' GB 已就绪':'套餐合计　¥'+price}</span>${action('ready',s.ready?'重新选配':'生成流量卡'+ic('ArrowRight'),null,'roam-go')}</div>
   </div>`;
 },
 act(s,op,n){if(op==='ready')s.ready=!s.ready;else{s[op]=n;s.ready=false}}
});

// Instance: brutal
defineInstance('brutal',{
title:'贴纸通行证',icon:'Ticket',tip:'按下喜欢的活动贴纸，把笑脸花贴到通行证上。再点一次即可取下。',
 start:()=>({picked:[],issued:false,edition:0,thinking:false}),
 adopt(s,m){s.edition=m.n;s.thinking=!!m.thinking},
 render(s){
  function flower(i){
   const path=Array.from({length:12},(_,j)=>{
    const angle=(j*30-90)*Math.PI/180;
    return [0,1,2].map((v,k)=>{const r=k===1?60:37,a=angle+(k-1)*Math.PI/12;return [50+r*Math.cos(a),50+r*Math.sin(a)].map(t=>t.toFixed(1)).join(' ')}).slice(j?1:0).join(' ');
   });
   return `<svg class="pass-flower" viewBox="-2 -2 104 104" aria-hidden="true"><path d="M${path[0].split(' ').slice(0,2).join(' ')} Q${path[0].split(' ').slice(2).join(' ')} ${path.slice(1).join(' ')}Z" fill="${['#ff96bd','#a690ff','#a9eb85'][i]}" stroke="currentColor" stroke-width="3"/><circle cx="50" cy="50" r="30" fill="#fffce9" stroke="currentColor" stroke-width="3"/><g fill="currentColor"><ellipse cx="40" cy="43" rx="3.7" ry="8"/><ellipse cx="60" cy="43" rx="3.7" ry="8"/></g><path d="${s.thinking&&i===s.edition?'M42 63Q50 52 60 60':'M33 54Q50 78 67 54M30 57l6-6m28 0 6 6'}" fill="none" stroke="currentColor" stroke-width="3.3"/></svg>`;
  }
  const events=['海报快印','拼贴工作坊','屋顶派对'],headline=['Bold<br>Moves.','Stay<br>Wild!','Make<br>Noise.'][s.edition];
  return `<header class="case-row"><h2>${headline}</h2><div><small>03.28　/　SAT</small><p>城市创意节</p>${action('issue',s.issued?'修改通行证':'生成通行证 '+ic('ArrowUpRight'),null,'pass-issue','',!s.picked.length)}</div></header>
    <div class="pass-events">${events.map((e,i)=>action('event:'+i,flower(i)+'<span><b>'+e+'</b><small>'+['10:30','14:00','19:00'][i]+'　'+['A 厅','B 厅','天台'][i]+'</small></span><strong>'+(s.picked.includes(i)?'✓':'+')+'</strong>',s.picked.includes(i))).join('')}</div>
    <div class="pass-strip case-row"><div><strong>${s.issued?'PASS ✓':'MY PASS'}</strong><p aria-live="polite">${s.issued?'已生成　BM–0328':s.picked.length?'已选 '+s.picked.length+' 场':'选活动，集贴纸'}</p></div>
    <div class="pass-slots">${events.map((e,i)=>s.picked.includes(i)?action('event:'+i,flower(i),null,'','取下'+e):'<i>'+(i+1)+'</i>').join('')}</div></div>`;
 },
 act(s,op,i){if(op==='issue')s.issued=!s.issued;else{toggleChoice(s.picked,i);s.issued=false}}
});

// Instance: swiss
defineInstance('swiss',{
title:'国际设计论坛日程',icon:'CalendarDays',tip:'切换日期，点加号把讲座排进个人日程。打开「我的日程」可以跨天查看和移除。',
 start:()=>({day:0,saved:[],mine:false,shapes:[0,1,1,3]}),
 adopt(s,m){s.day=m.n;s.mine=false;Object.assign(s.shapes,m.shapes)},
 render(s){
  const talks=['文字与城市','设计的度量','铅字之后','留白的尺度','设计一套标识','导视漫游','书籍的节奏','字体与公共空间','海报的边界'];
  const schedule=talks.map((name,i)=>{
   const day=Math.floor(i/3),on=s.saved.includes(i);
   if(s.mine?!on:day!==s.day)return '';
   return `<div class="forum-talk"><time>${s.mine?String(day+9).padStart(2,'0')+'.09　':''}${['09:30','13:00','15:30'][i%3]}</time><b>${name}</b><span>${['Halle A','Studio 2','Halle B'][i%3]}</span>${action('add:'+i,ic(on?'Check':'Plus'),on,'',(on?'移除':'加入')+name)}</div>`;
  }).join('');
  return `<header><small>International <br>Design Forum</small><small>Zürich <br>09 — 11.09</small>${action('mine','我的日程　'+s.saved.length,s.mine)}</header>
   <div class="forum-title"><h2>Helvetica.</h2><div class="forum-art" aria-hidden="true">${s.shapes.map(n=>'<i data-shape="'+n+'"></i>').join('')}</div></div>
   <div class="forum-days">${choices(['09.09','10.09','11.09'],s.mine?-1:s.day,'day')}<p>${s.mine?'个人日程':'论坛日程'}</p></div>
   <section aria-live="polite">${schedule||'<p>还没有选讲座。切换到任意日期，点加号加入日程。</p>'}</section>`;
 },
 act(s,op,n){
  if(op==='day'){s.day=n;s.mine=false}
  if(op==='mine')s.mine=!s.mine;
  if(op==='add'){toggleChoice(s.saved,n);if(s.mine)return 'mine'}
 }
});

// Instance: nordic
defineInstance('nordic',{
title:'Luna 灯光试验室',icon:'LampDesk',tip:'点灯罩开关，拖动滑杆试光。记下喜欢的亮度，再切换房间找回设置。',
 start:()=>({place:0,light:80,last:80,settings:[null,null,null]}),
 adopt(s,mini){if(mini.level!=null){s.light=mini.level;s.last=mini.lastLight||80}},
 render(s){
  const memo=s.settings[s.place],on=s.light>0;
  return `<div class="luna-room" style="--light:${s.light/100}">
   <div class="case-row"><small>Studio　/　01</small>${action('power',ic('Power'),on,'','台灯开关')}</div>
   <div class="luna-title"><h2>Luna.</h2><em>Table Lamp</em></div>
   ${action('power','<span class="luna-base"></span><span class="luna-neck"></span><span class="luna-shade"></span>',on,'luna-lamp','半月台灯')}
   <div class="luna-level"><output>${s.light}%</output><p>${['书桌阅读','床边夜灯','客厅小憩'][s.place]}</p></div></div>
   <div class="luna-shelf"><div class="case-wrap">${choices(['书桌','床边','客厅'],s.place,'place')}</div>
    <label class="case-row">${ic('SunDim')}${slider('light','台灯亮度',s.light)}${ic('Sun')}</label>
    ${action('save',memo===s.light?ic('Check')+' 已记住':memo==null?'记住亮度':'更新亮度',null,'luna-save')}</div>`;
 },
 act(s,op,n){
  if(op==='power')s.light=s.light?0:s.last;
  if(op==='place'){s.place=n;s.light=s.settings[n]??[80,22,55][n]}
  if(op==='save')s.settings[s.place]=s.light;
  if(s.light)s.last=s.light;
 },
 adjust(s,key,v,root){
  s.light=v;if(v)s.last=v;
  $('.luna-room',root).style.setProperty('--light',v/100);
  $('output',root).textContent=v+'%';
  $$('[data-choice=power]',root).forEach(b=>b.setAttribute('aria-pressed',v>0));
  const memo=s.settings[s.place];
  $('.luna-save',root).innerHTML=memo===v?ic('Check')+' 已记住':memo==null?'记住亮度':'更新亮度';
 }
});

// Instance: muji|goods
defineInstance('muji',{
title:'日用器物手帖',icon:'Coffee',tip:'点杯子看釉色细节，翻阅制作与养护记录。选好件数，加入备忘清单。',
 start:()=>({page:0,qty:1,saved:0,zoom:false}),
 adopt(s,mini){
  if(mini.local?.qty)s.qty=Math.min(9,mini.local.qty);
  if(mini.local?.zoom!=null)s.zoom=mini.local.zoom;
 },
 render(s){
  return `<header class="case-row"><small>日 用 器 物　　／　　餐 桌</small><span>手帖　〇二</span></header>
   ${action('zoom',artwork(9,'',true)+ic(s.zoom?'Minimize2':'Maximize2'),s.zoom,'cup-photo','查看釉色细节')}
   <article><div class="case-row"><h2>圆耳咖啡杯</h2><span>¥ 98</span></div>
   <p>深海蓝　·　釉面陶瓷　·　310 ml</p>
   <div class="cup-index case-wrap">${choices(['设计手记','釉色与烧制','日常养护'],s.page,'page')}</div>
   <p>${['杯耳留出一指的余量。拿起时，拇指恰好贴着杯沿，掌心能感到温热。','蓝釉在弧面上慢慢流淌。靠近杯底的颜色更深，每只杯子的积釉都略有不同。','初次使用前用温水清洗。茶渍可浸泡后用软海绵擦去，倒扣晾干再收起。'][s.page]}</p></article>
   <div class="cup-list case-row"><div class="case-row">${action('less',ic('Minus'),null,'','减少一件',s.qty===1)}<output>${s.qty}</output>${action('more',ic('Plus'),null,'','增加一件',s.qty===9)}</div>
    ${action('save',s.saved===s.qty?'移出清单':(s.saved?'更新清单':'加入清单')+'　¥'+s.qty*98,null,'cup-save')}</div>
   <div class="cup-receipt" aria-live="polite">${s.saved?'备忘清单　圆耳咖啡杯 × '+s.saved+'　　¥ '+s.saved*98:'器物编号　LOOP–02'}</div>`;
 },
 act(s,op,n){
  if(op==='zoom')s.zoom=!s.zoom;
  if(op==='page')s.page=n;
  if(op==='more')s.qty++;
  if(op==='less')s.qty--;
  if(op==='save')s.saved=s.saved===s.qty?0:s.qty;
 }
});

// Instance: vintage
defineInstance('vintage',{
title:'旧剧院票根簿',icon:'Scissors',tip:'换一场放映，印好电影票，再沿虚线撕下存根。票根簿里可以找回或归还。',
 shows:[['05.16','一张纸的旅行','Paper'],['05.17','湖畔的晚风','Lake'],['05.18','海岸线来信','Coast']],
 start:()=>({film:0,slot:1,printed:false,stubs:[]}),
 adopt(s,mini){
  s.film=mini.n;s.slot=1;s.printed=false;
  for(const [key,torn] of Object.entries(mini.stubs||{})){
   const serial=Number(key)*3+1;
   if(s.stubs.includes(serial)!==torn)toggleChoice(s.stubs,serial);
  }
 },
 render(s){
  const [date,title,name]=this.shows[s.film],time=['13:40','17:20','20:00'];
  const serial=s.film*3+s.slot,torn=s.stubs.includes(serial);
  return `<header class="case-row"><b>RIVIERA　/　光影剧院</b><small>五月重映季</small></header>
   <div class="stub-paper ${torn?'is-torn':''}">
    <div class="stub-print"><i></i><em>${name}.</em></div>
    <div class="stub-main"><small>${date}　/　长廊放映厅</small><h2>${title}</h2>
    <div class="case-wrap">${choices(time,s.slot,'slot')}</div><p>壹人　·　排号 0${s.slot+3} – 12</p></div>
    ${action('tear',ic(torn?'Undo2':s.printed?'Scissors':'Ticket')+'<b>'+(torn?'还原票根':s.printed?'撕下票根':'印制影票')+'</b><span>NO. 03'+(21+serial)+'</span>',null,'stub-edge')}
   </div><div class="stub-turn case-row">${action('prev',ic('ArrowLeft')+' 上一部')}<span>0${s.film+1}　/　03</span>${action('next','下一部 '+ic('ArrowRight'))}</div>
   <div class="stub-collection case-wrap" aria-live="polite"><strong>票根簿　${s.stubs.length}</strong>${s.stubs.length?s.stubs.map(i=>action('find:'+i,'05.'+(16+Math.floor(i/3))+'　'+time[i%3])).join(''):'撕下的票根会收在这里'}</div>`;
 },
 act(s,op,n){
  if(op==='tear'){
   const i=s.film*3+s.slot;
   if(s.printed||s.stubs.includes(i)){toggleChoice(s.stubs,i);s.printed=false}
   else s.printed=true;
   return;
  }
  s.printed=false;
  if(op==='slot')s.slot=n;
  if(op==='find'){s.film=Math.floor(n/3);s.slot=n%3}
  if(op==='next'||op==='prev')s.film=(s.film+(op==='next'?1:2))%3;
 }
});

// Instance: japan-edit|habitat travel
defineInstance('japan-edit',{
 title:'京都散步特刊',icon:'BookOpen',tip:'从目录进入三篇散步记，翻开随行手帖后可返回原页。收藏的地点按行程时间整理。',
 start:()=>({i:0,pages:[0,0,0],saved:[],guide:false}),
 adopt(s,m,cover,index){const [stop,page]=kyotoPages[index];s.i=stop;s.pages[stop]=page;s.guide=false},
 render(s){
  const stories=kyotoWalk;
  const i=s.i,[photo,place,time,title,caption,first,last,visit,duration]=stories[i],page=s.pages[i],kept=s.saved.includes(i);
  return `<header class="case-row"><b>Still<span>.</span></b><small>旅の手帖　京都散步特刊</small>${action('guide',s.guide?'返回正文':'随行手帖　'+s.saved.length,s.guide)}</header>
   <div class="seal-walk"><div class="seal-photo">${artwork(photo,'',true)}<small>0${i+1}　／　${caption}</small></div><h2>${title}</h2></div>
   <section class="walk-copy"><aside><b>${time}</b><small>${place}</small>${action('save',kept?'已收藏':'收藏地点',kept)}</aside>
    <div>${s.guide?`<strong>${place}　·　建议停留 ${duration}</strong><p>${visit}</p>
     <div class="case-wrap">${stories.map((a,j)=>s.saved.includes(j)?action('visit:'+j,a[1],j===i):'').join('')||'<small>收藏地点后可在这里回看路线。</small>'}</div>`:
     `<p>${page?last:first}</p><div class="case-row"><small>第 ${page+1} / 2 页</small>${action('page',page?'←　上一页':'继续阅读　→')}</div>`}</div></section>
   <div class="seal-index" role="group" aria-label="本期目录">${stories.map((a,j)=>action('site:'+j,'<b>0'+(j+1)+'</b>'+a[1],i===j)).join('')}</div>`;
 },
 act(s,op,n){
  if(op==='site'||op==='visit'){s.i=n;s.guide=op==='visit'}
  if(op==='page')s.pages[s.i]^=1;
  if(op==='guide')s.guide=!s.guide;
  if(op==='save')toggleChoice(s.saved,s.i);
 }
});

// Instance: romance|travel habitat
defineInstance('romance',{
title:'手写明信片',icon:'Mail',tip:'换一张旅行照片，翻到背面写几句话，再盖上邮戳。文字只保留在本次体验中。',
 places:[['Riviera','地中海岸',1,'MED'],['Terra','沙漠之城',2,'TERRA'],['Verdant','江南丘陵',3,'CHN'],['Still','京都北山',12,'JPN'],['Afterglow','上海街角',14,'SHA'],['Alpine','多洛米蒂',0,'ITA']],
 start(){return {i:0,back:false,cards:this.places.map((_,i)=>({ink:i?'':'海风吹过窗台，想寄一点夏天给你。',sealed:false}))}},
 adopt(s,mini){s.i=mini.n;s.back=!!mini.local?.back},
 render(s){
  const [place,location,photo,mark]=this.places[s.i],{ink,sealed}=s.cards[s.i];
  return `<header class="case-row">${action('prev',ic('ArrowLeft'),null,'','上一张明信片')}<small>POSTCARD　0${s.i+1} / 06</small>${action('next','下一张 '+ic('ArrowRight'))}</header>
   <div class="letter-paper ${s.back?'letter-back':''}">
    ${s.back?`<textarea rows="5" maxlength="80" placeholder="写几句话…" aria-label="明信片寄语" data-adjust="ink">${esc(ink).replace(/^\n/,'\n\n')}</textarea>`:action('flip',artwork(photo,'',true),null,'letter-image','翻看背面')}
    <h2>${place}</h2><span class="letter-stamp">${sealed?'已盖戳':'✿'}<br>${mark}</span>
   </div>
   <div class="letter-tools case-row">${action('flip',s.back?'看正面':'翻面写寄语')}${s.back?action('seal',sealed?'揭开邮戳':'盖上邮戳',sealed):'<p>'+(sealed?'已盖戳 · ':'')+location+'</p>'}</div>`;
 },
 act(s,op){
  if(op==='flip'){s.back=!s.back;if(s.back)return 'ink'}
  if(op==='next'||op==='prev'){s.i=(s.i+(op==='prev'?5:1))%6;s.back=false}
  if(op==='seal'){
   const card=s.cards[s.i];card.sealed=!card.sealed;
   if(card.sealed){s.back=false;return 'flip'}
  }
 },
 adjust(s,k,value,root){Object.assign(s.cards[s.i],{ink:value,sealed:false});$('.letter-stamp',root).innerHTML='✿<br>'+this.places[s.i][3];const button=$('[data-choice=seal]',root);button.textContent='盖上邮戳';button.setAttribute('aria-pressed','false')}
});

// Instance: mono|travel habitat
defineInstance('mono',{
title:'黑白暗房',icon:'Aperture',tip:'选择底片，调整明暗反差。保存样片后切换到底片原值，可以来回比较。',
 frames:[2,0,3,1],
 start:()=>({i:0,c:130,prints:[null,null,null,null],original:false}),
 adopt(s,m){s.i=m.n;s.c=m.contrast??130;s.original=false},
 render(s){
  const saved=s.prints[s.i];
  return `<div class="darkroom-shot" style="--c:${s.original?100:s.c}%">${artwork(this.frames[s.i],'',true)}<small>${s.original?'原片':'NEG.'} 0${s.i+1}</small></div>
  <div class="darkroom-desk"><h2>Form<br>& Light</h2>
  <div class="darkroom-strip">${this.frames.map((p,i)=>action('frame:'+i,artwork(p),i===s.i,'','底片'+(i+1)+(s.prints[i]!=null?'，已留样':''))).join('')}</div>
  <label><span class="case-row">反差<output>${s.c}%</output></span>${slider('contrast','明暗反差',s.c,60,200)}</label>
  <div class="case-row">${action('proof',saved==null?'保存样片':'更新样片',null,'','',s.original)}${action('compare',s.original?'看试印':'看原片',s.original)}</div>
  <p aria-live="polite">${saved==null?'未冲印':action('restore','调回样片　'+saved+'%')}</p></div>`;
 },
 act(s,op,n){
   if(op==='compare'){s.original=!s.original;return}
   s.original=false;
   if(op==='frame')s.i=n;
   if(op==='proof')s.prints[s.i]=s.c;
   if(op==='restore')s.c=s.prints[s.i];
 },
 adjust(s,k,v,root){
   if(s.original)$('[data-choice=compare]',root).textContent='看原片';
   s.c=v;s.original=false;
   $('.darkroom-shot',root).style.setProperty('--c',v+'%');
   $('.darkroom-shot small',root).textContent='NEG. 0'+(s.i+1);
   $('output',root).textContent=v+'%';
   $('[data-choice=compare]',root).setAttribute('aria-pressed','false');
   $('[data-choice=proof]',root).disabled=false;
 }
});

// Instance: pixel
defineInstance('pixel',{
 title:'松林营地建设',icon:'Flame',tip:'点营位选址，搭建或拆除帐篷，核对材料和床位。可点太阳、小屋与营火切换场景，存档后随时读回。',
 start:()=>({night:false,fire:true,lit:true,save:null,plan:1,sites:[0,-1,-1],hint:''}),
 adopt(s,m){if(m.n||m.lit!=null||m.fire!=null)Object.assign(s,{night:!!m.n,fire:!!m.fire,lit:!!m.lit})},
 kit:[['旅人帐',2,1,1,'#ffb955'],['双人帐',3,2,2,'#55cfac'],['家庭帐',4,4,4,'#fc8697']],
 tent(type){
  const color=this.kit[type][4];
  return `<svg viewBox="0 0 32 22" shape-rendering="crispEdges" aria-hidden="true"><path fill="#161239" d="M1 18h30v4H1z"/><path fill="${color}" d="M13 2h8v3h2v3h2v4h2v3h2v4H2v-4h2v-3h2V8h2V5h3V2z"/><path fill="#37234d" opacity=".38" d="M15 3h6v2h2v3h2v4h2v3h2v4h-8v-4h-2v-5h-2V7h-2z"/><path fill="#482449" d="M10 10h4v4h2v5H8v-5h2z"/><path fill="#fff7a4" d="M12 12h2v4h2v3h-4zM2 17h3v2H2zm11-15h8v2h-8zM5 12h2v3H5zM8 7h2v3H8z"/></svg>`;
 },
 render(s){
  const total=k=>s.sites.reduce((n,t)=>n+(t<0?0:this.kit[t][k]),0),wood=9-total(1),cloth=7-total(2),t=s.sites[s.plan];
  return `<div class="camp-scape ${s.night?'camp-night':''}" style="--window:${s.lit?'#ffe367':'#382043'}">
    ${pixelTown()}<h2>PIXEL<br>CAMP</h2>
    ${action('sky','',s.night,'camp-orbit','切换昼夜')}
    ${action('house','',s.lit,'camp-hut','小屋灯光')}
    ${action('fire',campFire,s.fire,'camp-log','营火开关')}
    <div class="camp-land">${s.sites.map((v,i)=>action('plan:'+i,(v<0?'<b>+</b>':this.tent(v))+'<span>'+['林下','溪畔','山坡'][i]+'</span>',i===s.plan,'','营位 '+(i+1)+(v<0?' 空位':this.kit[v][0]))).join('')}</div></div>
   <section class="camp-list">
    <div class="case-row"><b>松林营地</b><small>${s.night?'21:45':'17:10'}　${s.fire?'营火正旺':'营火已熄'}</small></div>
    <div class="camp-stock"><span>木材<b>${wood}</b></span><span>帆布<b>${cloth}</b></span><span>床位<b>${total(3)}</b></span></div>
    <b>${['林下','溪畔','山坡'][s.plan]}　/　${t<0?'选择帐篷':this.kit[t][0]}</b>
    ${this.kit.map(([name,w,c,b],j)=>action('pack:'+j,'<b>'+name+'</b><small>木材 '+w+'　帆布 '+c+'</small><span>'+(t===j?'拆除':b+' 床')+'</span>',t===j)).join('')}
    <p role="status">${s.hint||(t<0?'空营位，选择帐篷搭建。':'拆除后返还全部材料。')}</p>
    <div class="camp-base case-row"><small>${s.save?'已存 '+s.save.sites.filter(v=>v>=0).length+' 顶帐篷':'空白存档'}</small>${action('save','存档')+action('load','读档',null,'','',!s.save)}</div></section>`;
 },
 act(s,op,n){
  s.hint='';
  if(op==='plan')s.plan=n;
  else if(op==='pack'){
   const old=s.sites[s.plan],next=s.sites.slice();
   next[s.plan]=old===n?-1:n;
   if([1,2].some(k=>next.reduce((v,j)=>v+(j<0?0:this.kit[j][k]),0)>[0,9,7][k]))s.hint='材料不足，拆一顶帐篷回收材料。';
   else{s.sites=next;s.hint=old===n?'已拆除，材料已返还。':this.kit[n][0]+'已搭好，可住 '+this.kit[n][3]+' 人。'}
  }else if(op==='save'){
   s.save={night:s.night,fire:s.fire,lit:s.lit,plan:s.plan,sites:s.sites.slice()};s.hint='已记录当前营地。';
  }else if(op==='load'){Object.assign(s,structuredClone(s.save));s.hint='已恢复营地。'}
  else{const key={sky:'night',house:'lit',fire:'fire'}[op];s[key]=!s[key]}
 }
});

// Instance: corporate-flat
defineInstance('corporate-flat',{
title:'新人入职清单',icon:'ListChecks',tip:'选择工作方式，按清单完成第一天的准备。切换工作方式会保留共用项。',
 start:()=>({mode:0,done:[]}),
 adopt(s,m){if(m.done!=null)s.done=m.done?[...new Set([...s.done,'阅读团队手册'])]:s.done.filter(t=>t!=='阅读团队手册')},
 render(s){
  const tasks=['阅读团队手册',s.mode?'确认远程设备':'领取工位卡','约导师见面'],count=tasks.filter(t=>s.done.includes(t)).length;
  return `<div class="join-intro"><small>WELCOME　／　DAY 01</small><h2>${count===3?'准备就绪！':'你好，新同事'}</h2>
   <p>${count===3?'明天见，期待你的第一个作品。':'第一天的三件小事，按你的节奏来。'}</p>
   ${quizArt('corporate-flat',0,count===3?'win':'')}</div>
   <div class="join-kit case-stack"><b>选择工作方式</b><div class="join-mode">${choices(['到办公室','远程办公'],s.mode,'mode')}</div>
    <div><div class="case-row"><strong>入职进度</strong><output>${count} / 3</output></div><div class="join-meter"><i style="width:${100*count/3}%"></i></div></div>
    <div class="join-tasks">${tasks.map((t,i)=>action('check:'+i,ic(s.done.includes(t)?'CircleCheck':'Circle')+t,s.done.includes(t))).join('')}</div></div>`;
 },
 act(s,op,n){if(op==='mode')s.mode=n;else toggleChoice(s.done,['阅读团队手册',s.mode?'确认远程设备':'领取工位卡','约导师见面'][n])}
});

// Instance: playful
defineInstance('playful',{
title:'一周心情花园',icon:'Flower2',tip:'选一天和一种心情，点大花把这天的表情种下。再选同一天可以更改记录。',
 start:()=>({day:2,mood:0,week:[1,2,null,null,null,null,null],notes:['下班沿河走了一圈','错过了回家的末班车']}),
 coverMood:[1,2,1,0],
 adopt(s,m,cover,index){s.mood=this.coverMood[index]},
 render(s){
  const moods=['开心','平静','低落'];
  return `<header class="case-row"><h2>心情花园</h2><small>本周已记录　${s.week.filter(m=>m!=null).length} 天</small></header>
   <div class="mood-days">${s.week.map((m,i)=>action('day:'+i,'<span>'+'一二三四五六日'[i]+'</span><b>'+(m==null?'·':quizArt('playful',m,['win','','think'][m],true))+'</b>',i===s.day,'','周'+'一二三四五六日'[i]+(m==null?'未记录':moods[m]))).join('')}</div>
   ${action('plant',quizArt('playful',s.mood,['win','','think'][s.mood],true),s.week[s.day]===s.mood,'mood-flower','记录'+moods[s.mood])}
   <p aria-live="polite">周${'一二三四五六日'[s.day]}　${s.week[s.day]===s.mood?'已记下「'+moods[s.mood]+'」':'点花朵，记下这一刻'}</p>
   <input aria-label="当天的小事" maxlength="52" data-adjust="memo" class="mood-memo" value="${esc(s.notes[s.day]||'')}" placeholder="今天发生了什么？">
   <div class="mood-picker">${choices(moods,s.mood,'mood')}</div>`;
 },
 adjust(s,k,v){s.notes[s.day]=v},
 act(s,op,n){
  if(op==='plant')s.week[s.day]=s.mood;
  else{s[op]=n;if(op==='day')s.mood=s.week[n]??0}
 }
});

// Instance: neon-arcade
defineInstance('neon-arcade',{
title:'霓虹记忆挑战',icon:'Trophy',tip:'记住方向序列，按开始后依次按下方向键。失误可以重试，通关后增加一格。',
 rounds:[[0,2,3],[1,3,0,2],[2,0,3,1,2]],
 start:()=>({round:0,at:0,mode:'ready',score:0}),
 key(s,e,root){
  const i=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key);
  if(i<0||s.mode!=='play'||e.altKey||e.ctrlKey||e.metaKey)return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat)$('[data-choice="tap:'+i+'"]',root).click();
  return true;
 },
 render(s){
  const arrows=['←','↑','↓','→'],seq=this.rounds[s.round],play=s.mode==='play';
  return `<header class="case-row"><small>STAGE　0${s.round+1}</small><strong>${String(s.score).padStart(4,'0')}</strong></header>
   <div class="coin-award">${quizArt('neon-arcade',s.round)}</div><h2>NEON RECALL</h2>
   <div class="coin-seq" aria-live="polite">${seq.map((v,i)=>'<b>'+(play&&i>=s.at?'?':arrows[v])+'</b>').join('')}</div>
   <div class="coin-pad">${play?arrows.map((v,i)=>action('tap:'+i,v,null,'','方向'+['左','上','下','右'][i])).join(''):action('go',s.mode==='ready'?'开始挑战':s.mode==='wrong'?'方向有误 · 重试':s.round===2?'已通关 · 再来一局':'完成 · 下一关')}</div>`;
 },
 act(s,op,n){
  if(op==='go'){
   if(s.mode==='won'){s.round=(s.round+1)%3;if(!s.round)s.score=0;s.mode='ready';s.at=0;return}
   s.mode='play';s.at=0;return 'tap:0';
  }
  const seq=this.rounds[s.round];
  if(n!==seq[s.at]){s.mode='wrong';return 'go'}
  if(++s.at===seq.length){s.mode='won';s.score+=seq.length*100;return 'go'}
 }
});

// Instance: webcore|travel
defineInstance('webcore',{
title:'个人主页与留言簿',icon:'Globe',tip:'沿下划线链接翻找旅行照片，在留言簿里留一句话。内容只写入本页，可撤回。',
 start:()=>({tab:0,draft:'',messages:[]}),
 adopt(s,m){s.tab=m.n},
 render(s){
  const albums=['清晨的山谷','海边的家','旅行留言簿'];
  return `<div class="web-window">
   <div class="case-row"><b>${ic('Globe')} My Homepage</b><small>WWW　★</small></div>
   <div class="web-links">${choices(['首页','相册','留言簿 ['+s.messages.length+']'],s.tab,'tab')}</div>
   <div class="web-body"><h2>${albums[s.tab]}</h2>
   ${s.tab===2?`<div class="web-book"><textarea data-adjust="draft" aria-label="留言" placeholder="路过，留句话吧" maxlength="80">${esc(s.draft)}</textarea>
    ${action('write','写入留言簿',null,'','',!s.draft.trim())}
    ${s.messages.map((m,i)=>'<p>★ '+esc(m)+action('undo:'+i,'撤回')+'</p>').join('')}</div>`:
    action('tab:'+(1-s.tab),artwork(s.tab,'',true),null,'web-album','切换相片')+'<p>'+['欢迎来到山谷小站，第一缕阳光正在爬上山脊。','从海边寄回来的第七张照片。'][s.tab]+'</p>'}</div>
   <div class="web-ticker case-row">Last update　05/12 <b>000237</b></div></div>`;
 },
 adjust(s,k,v,r){s.draft=v;$('[data-choice=write]',r).disabled=!v.trim()},
 act(s,op,n){
  if(op==='tab')s.tab=n;
  if(op==='write'){s.messages.unshift(s.draft.trim());s.draft='';return 'tab:2'}
  if(op==='undo'){s.messages.splice(n,1);return 'tab:2'}
 }
});

// Instance: arc|habitat travel
defineInstance('arc',{
title:'旅行研究分屏',icon:'Columns2',tip:'固定拍摄地，打开「出发之前」分屏核对时间与装备。切换资料时，已装好的物品仍在清单上。',
 pages:[
  ['山谷晨光',0,'沿木桥上山。日出前十分钟，光会落在对面的松林上。长曝光要带三脚架。','05:20　北坡木桥'],
  ['出发之前',14,'检查相机包，沿河骑到北坡，回来时在民宿门口还车。','05:00　河畔车站'],
  ['窗边民宿',12,'北侧的低窗正对庭院。室内不架脚架，用 35 mm 镜头拍下窗框和树影。','09:00　庭院客厅']
 ],
 start:()=>({tab:1,pin:[],split:false,packed:[]}),
 adopt(s,m,cover,index){
  s.tab=index;
  for(const [key,value] of Object.entries(m.saved||{}))if(s.pin.includes(+key)!==value)toggleChoice(s.pin,+key);
 },
 render(s){
  const read=i=>{
   const [title,photo,copy,time]=this.pages[i],gear=['相机电池 × 2','三脚架','35 mm 镜头'];
   return `<article>${artwork(photo,'',true)}<small>${time}</small><h2>${title}</h2><p>${copy}</p>
    ${i===1?'<div class="arc-gear">'+gear.map((v,n)=>action('pack:'+n,ic(s.packed.includes(n)?'SquareCheck':'Square')+v,s.packed.includes(n))).join('')+'<output>已装 '+s.packed.length+' / 3</output></div>':''}</article>`;
  };
  return `<div class="arc-desk"><b>●　●　●</b><small>旅行空间</small>
   ${[...s.pin,...[0,1,2].filter(i=>!s.pin.includes(i))].map(i=>action('tab:'+i,ic(s.pin.includes(i)?'Pin':'FileText')+this.pages[i][0],i===s.tab)).join('')}
   <div class="case-wrap">${action('pin',s.pin.includes(s.tab)?'取消固定':'固定标签',s.pin.includes(s.tab))+action('split',ic('Columns2')+(s.split?'合并':'分屏'),s.split)}</div></div>
   <div class="arc-panes">${read(s.tab)}${s.split?read(s.pin.find(i=>i!==s.tab)??(s.tab===1?0:1)):''}</div>`;
 },
 act(s,op,i){if(op==='tab')s.tab=i;if(op==='pin')toggleChoice(s.pin,s.tab);if(op==='split')s.split=!s.split;if(op==='pack')toggleChoice(s.packed,i)}
});

// Instance: safari|travel
defineInstance('safari',{
title:'旅行阅读列表',icon:'BookOpen',tip:'用 aA 切到阅读模式，选择字号和纸色。点书签把这一页加入阅读列表，换篇后可从原处接着读。',
 stories:[
  ['海湾慢行',1,'一艘白帆正驶出海湾。','码头边有一条更慢的路。松影横过石墙时，白帆刚绕过岬角，船尾的波纹把蓝色的海面折成一叠信纸。','沿小路下到防波堤，船工在晒网上的海草。回头望向山坡，刚才经过的窄巷只剩下屋瓦之间的一道缝。'],
  ['穿过山口',0,'雪线下的小路通向山顶。','薄雾从松林间退开，木桥对面是雪线以下的最后一座小屋。沿着石阶向上，耳边只剩鞋底与碎石摩擦的声音。','垭口的风把人吹得站不稳。我们在背风的石头旁坐下，等远处的云抬高，才看清早晨那座木桥。'],
  ['茶山散步',3,'两排茶树间露出一条小路。','从车站走到山脚，路边的竹筐里盛着刚采的嫩芽。风一吹过，茶树就从近到远依次翻出叶背。','坡顶的茶室只摆了三张长凳。主人把热水沿着碗边慢慢注下去，刚才那片山坡的气息又回到了桌上。']
 ],
 start:()=>({i:0,reader:false,size:1,night:false,at:[0,0,0],saved:[null,null,null],list:false}),
 adopt(s,m){s.i=m.n;s.reader=!!m.active;s.list=false},
 render(s){
  const [name,photo,,...pages]=this.stories[s.i],page=s.at[s.i],marked=s.saved[s.i]===page;
  const count=s.saved.filter(n=>n!=null).length;
  return `<div class="safari-chrome"><div class="case-row"><i>● ● ●</i>
    <div class="safari-url">${action('reader','aA',s.reader,'','阅读模式')}<span>${ic('LockKeyhole')} field.example</span>${action('next',ic('ArrowRight'),null,'','下一篇')}</div>
    ${action('list',ic('BookOpen')+count,s.list,'safari-list','阅读列表，已保存 '+count+' 篇')}</div>
    <div class="safari-tabs">${s.reader?choices(['小','中','大'],s.size,'size')+action('night',s.night?'白纸':'深色',s.night):choices(this.stories.map(row=>row[0]),s.i,'tab')}</div></div>
    <article class="safari-article ${s.reader&&s.night?'safari-night':''}">
     ${s.list?`<h2>阅读列表</h2>${s.saved.map((n,i)=>n==null?'':'<div class="case-row safari-saved">'+
        action('resume:'+i,this.stories[i][0]+'　·　第 '+(n+1)+' 页')+action('remove:'+i,ic('X'),null,'','移除'+this.stories[i][0])+'</div>').join('')||'<p>点文章标题旁的书签，可以把当前页留到稍后阅读。</p>'}
        ${action('list','返回文章')}`:`${s.reader?'':artwork(photo,'',true)}
     <small>${s.reader?'阅读模式':'漫游周刊'}　·　4 月 0${s.i+3} 日</small>
     <div class="case-row"><h2>${name}</h2>${action('mark',ic('Bookmark',marked?'filled':'')+(marked?'已存':s.saved[s.i]==null?'稍后读':'更新位置'),marked)}</div>
     <p style="font-size:${s.reader?[.95,1.15,1.42][s.size]:1}em">${pages[page]}</p>
     <div class="case-row safari-pages"><small>第 ${page+1} / 2 页</small>
       ${action('page',page?'←　上一页':'下一页　→')}</div>`}</article>`;
 },
 act(s,op,n){
  if(op==='list'){s.list=!s.list;return}
  if(op==='remove'){s.saved[n]=null;return 'list'}
  s.list=false;
  if(op==='resume'){s.i=n;s.at[n]=s.saved[n];return 'page'}
  if(op==='reader'||op==='night')s[op]=!s[op];
  if(op==='page')s.at[s.i]=1-s.at[s.i];
  if(op==='mark')s.saved[s.i]=s.saved[s.i]===s.at[s.i]?null:s.at[s.i];
  if(op==='size')s.size=n;
  if(op==='tab')s.i=n;
  if(op==='next')s.i=(s.i+1)%this.stories.length;
 }
});

// Instance: notepaper
defineInstance('notepaper',{
title:'出门手账',icon:'NotebookPen',tip:'翻动彩色纸签，逐项勾掉已装进包里的东西。可以在横线上补一条自己的待办。',
 tabs:['器材','随身','整理'],titles:['拍摄清单','出发之前','回家以后'],
 items:[['备用电池','35 mm 镜头','擦镜布'],['两张车票','一本空白手册','水壶'],['挑出六张照片','补写图注']],
 start(){return {page:0,pages:this.items.map(list=>list.slice()),done:[],drafts:['','','']}},
 adopt(s,m,cover,index){
  s.page=index;
  for(const [page,checks] of Object.entries(m.checked||{})){
   checks.forEach((done,i)=>{
    const key=page+'/'+i;
    if(s.done.includes(key)!==done)toggleChoice(s.done,key);
   });
  }
 },
 render(s){
  const list=s.pages[s.page],count=list.filter((_,i)=>s.done.includes(s.page+'/'+i)).length,draft=s.drafts[s.page];
  return `<div class="pad-index">${choices(this.tabs,s.page,'tab')}</div>
    <article class="pad-leaf"><small>旅途备忘　　0${s.page+1} / 03</small><div class="case-row"><h2>${this.titles[s.page]}</h2><output>${count} / ${list.length}</output></div>
    <div class="pad-lines">${list.map((t,i)=>{const checked=s.done.includes(s.page+'/'+i);return action('tick:'+i,ic(checked?'SquareCheck':'Square')+esc(t),checked)}).join('')}
    <label class="case-row"><input data-adjust="draft" aria-label="补写事项" value="${esc(draft)}" maxlength="22" placeholder="再写一项">${action('add',ic('Plus'),null,'','写入这一页',!draft.trim())}</label></div></article>`;
 },
 adjust(s,k,v,r){s.drafts[s.page]=v;$('[data-choice=add]',r).disabled=!v.trim()},
 act(s,op,n){
  if(op==='tab')s.page=n;
  if(op==='tick')toggleChoice(s.done,s.page+'/'+n);
  if(op==='add'){s.pages[s.page].push(s.drafts[s.page].trim());s.drafts[s.page]='';return 'tick:'+(s.pages[s.page].length-1)}
 }
});

// Instance: brutal-mono
defineInstance('brutal-mono',{
title:'黑客松参会胸牌',icon:'Code',tip:'填写自己的昵称，选参会身份和字重、字距，翻面查看对应签到时间、场地和小组编号。',
 guests:['LIN / 01','KAI / 02','MIA / 03'],
 roles:['开发','设计','志愿者'],
 start(){return {value:this.guests[0],weight:1,gap:1,team:0,back:false}},
 adopt(s,m){s.value=this.guests[m.n];s.team=m.n;s.weight=m.active?2:1;s.gap=m.local?.wide?2:1;s.back=false},
 render(s){
  const weight=[400,700,900][s.weight],spacing=['-.06em','0','.12em'][s.gap];
  const roles=this.roles;
  return `<header class="case-row"><h2>HACK / 24</h2>${action('flip',s.back?'← 正面':'签到信息 →',s.back)}</header>
    <div class="mono-proof">${s.back?'<pre>'+esc(s.value||'访客')+' / '+roles[s.team]+'<br>'+['09:30　A 厅　01 组','10:00　B 厅　02 组','08:00　前台　接待组'][s.team]+'</pre>':'<strong style="font-weight:'+weight+';letter-spacing:'+spacing+'">'+esc(s.value||'访客')+'</strong>'}</div>
    <div class="mono-input"><b>身份</b>${choices(roles,s.team,'team')}</div><label class="mono-input">昵称 <input value="${esc(s.value)}" maxlength="10" data-adjust="value" aria-label="胸牌昵称"></label>
    <div class="mono-knobs"><small>WEIGHT</small>${choices(['400','700','900'],s.weight,'weight')}<small>SPACE</small>${choices(['紧','常规','松'],s.gap,'gap')}</div>`;
 },
 adjust(s,k,v,r){s.value=v;if(!s.back)$('.mono-proof strong',r).textContent=v||'访客';else $('.mono-proof pre',r).firstChild.textContent=(v||'访客')+' / '+this.roles[s.team]},
 act(s,op,n){if(op==='flip')s.back=!s.back;else s[op]=n}
});

// Instance: material
defineInstance('material',{
title:'今日待办',icon:'ListChecks',tip:'点任务标记完成，按浮动加号写下下一件事。选择进度环可只看未完成项。',
 items:['整理参考资料','绘制图标','检查移动布局','完成设计评审'],
 start(){return {tasks:this.items.slice(0,3),done:[0],draft:'',entry:false,hide:false,extra:false}},
 adopt(s,m){
  const count=m.total||3;
  if((count===4)!==s.extra){
   s.tasks.splice(3,Number(s.extra),...this.items.slice(3,count));
   s.done=s.done.filter(i=>i>=(s.extra?4:3)).map(i=>i+(s.extra?-1:1));
   s.extra=count===4;
  }
  s.done=[...(m.done||[0]),...s.done.filter(i=>i>=count)];
  s.hide=false;
 },
 render(s){
  const n=s.done.length,total=s.tasks.length;
  return `<div class="today-summary" style="--progress:${n/total*100}%"><small>星期三　/　5月 14 日</small><h2>今天</h2>
   ${action('hide','<b>'+n+' / '+total+'</b>',s.hide,'today-ring','只看待办')}
   <p role="status">${n===total?'都完成了，休息一下吧。':'还有 '+(total-n)+' 件事'}</p></div>
   <div class="today-tasks">
    ${s.tasks.map((t,i)=>s.hide&&s.done.includes(i)?'':action('task:'+i,ic(s.done.includes(i)?'CircleCheck':'Circle')+'<span>'+esc(t)+'</span>',s.done.includes(i))).join('')}
    ${s.hide&&n===total?action('hide','查看已完成的 '+n+' 项'):''}
    ${s.entry?`<label class="case-row"><input data-adjust="draft" value="${esc(s.draft)}" maxlength="36" aria-label="新任务" placeholder="写下要做的事">${action('add','添加',null,'','',!s.draft.trim())}</label>`:''}
    ${action('entry',ic(s.entry?'X':'Plus'),s.entry,'today-fab',s.entry?'收起输入':'新增任务')}</div>`;
 },
 adjust(s,k,v,r){s.draft=v;$('[data-choice=add]',r).disabled=!v.trim()},
 act(s,op,n){
  if(op==='task')toggleChoice(s.done,n);
  if(op==='entry'||op==='hide')s[op]=!s[op];
  if(op==='entry'&&s.entry)return 'draft';
  if(op==='add'){s.tasks.push(s.draft.trim());s.draft='';s.entry=false;return 'task:'+(s.tasks.length-1)}
 }
});

// Instance: primer
defineInstance('primer',{
title:'仓库议题分派',icon:'CircleDot',tip:'筛选标签，展开一条议题分派负责人或关闭。已关闭的议题也可以重新打开。',
 start:()=>({filter:0,closed:[],assigned:[],open:0}),
 adopt(s,m){if(m.phases){for(const k in m.phases){const i=Number(k)-1;s.closed=s.closed.filter(v=>v!==i);if(m.phases[k]===2)s.closed.push(i)}s.filter=0;s.open=m.issue??0}},
 render(s){
  const issues=['窄屏预览时导航折行','将页面示例补入指南','调整图标的触控范围'];
  return `<header><small>stylelab　/　ui-kit</small><h2>Issues <span>${3-s.closed.length}</span></h2>
   <div class="case-row"><b>${3-s.closed.length} Open　${s.closed.length} Closed</b><div class="case-wrap">${choices(['全部','bug','docs'],s.filter,'filter')}</div></div></header>
   <div class="repo-issues">${issues.map((t,i)=>{
    const closed=s.closed.includes(i),mine=s.assigned.includes(i),tag=i===1?'docs':'bug';
    if(s.filter&&s.filter!==(i===1?2:1))return '';
    return `<article>${action('issue:'+i,ic(closed?'CircleCheck':'CircleDot')+'<span>'+t+'<small>#'+(162-i)+'　'+(mine?'已分派给我':'待分派')+'</small></span><b>'+tag+'</b>',i===s.open,'repo-title '+(closed?'is-closed':''))}
     ${s.open===i?'<div class="case-wrap">'+action('assign:'+i,mine?'取消分派':'分派给我',mine)+action('close:'+i,closed?'重新打开':'关闭议题')+'</div>':''}</article>`;
   }).join('')}</div>`;
 },
 act(s,op,n){
  if(op==='filter'){s.filter=n;s.open=n===2?1:0}
  if(op==='issue')s.open=s.open===n?-1:n;
  if(op==='assign')toggleChoice(s.assigned,n);
  if(op==='close')toggleChoice(s.closed,n);
 }
});

// Instance: finance-terminal
defineInstance('finance-terminal',{
title:'行情自选终端',icon:'TrendingUp',tip:'用代码切换模拟行情，按涨跌列切换点数和百分比。加星后可以只看自选。',
 start:()=>({i:0,pct:true,stars:[1],only:false}),
 adopt(s,m){s.i=m.local?.day==null?m.n:m.local.day-(m.active?11:4);s.pct=!m.local?.units;s.only=false},
 render(s){
  const rows=[['NTH',42.38,1.24,'▁▃▃▂▅▃▆▇'],['MTR',86.14,-.72,'▇▆▂▃▃▄▂▁'],['OAK',17.56,.35,'▃▁▃▅▆▁▅▆'],['FRM',68.25,2.8,'▂▃▅▄▃▅▆█']];
  const [symbol,price,diff,line]=rows[s.i],change=d=>(d>0?'+':'')+d.toFixed(2);
  return `<header class="case-row"><small>MARKET　/　模拟行情</small>${action('only',s.only?'全部行情':'★ 自选 '+s.stars.length,s.only)}</header>
    <div class="ticker-main"><div><h2>${symbol}</h2><strong>${price.toFixed(2)}</strong><p>${change(diff)}　${change(diff/(price-diff)*100)}%</p></div><span>${line}</span></div>
    <div class="ticker-table"><div><b>代码</b><b>日内</b><b>最新</b>${action('unit',s.pct?'涨跌 %':'涨跌值')}</div>
    ${rows.map(([name,v,d,l],i)=>s.only&&!s.stars.includes(i)?'':'<div>'+action('star:'+i,s.stars.includes(i)?'★':'☆',s.stars.includes(i),'','收藏 '+name)+action('symbol:'+i,'<b>'+name+'</b><span>'+l+'</span><b>'+v.toFixed(2)+'</b><b>'+change(s.pct?d/(v-d)*100:d)+(s.pct?'%':'')+'</b>',s.i===i,d<0?'ticker-fall':'')+'</div>').join('')||'<p>暂无自选，点全部行情添加。</p>'}</div>`;
 },
 act(s,op,n){
  if(op==='unit')s.pct=!s.pct;
  if(op==='symbol')s.i=n;
  if(op==='star')toggleChoice(s.stars,n);
  if(op==='only')s.only=!s.only;
  if(s.only&&!s.stars.includes(s.i)&&s.stars.length)s.i=s.stars[0];
 }
});

// Instance: wellness
defineInstance('wellness',{
title:'一日光照计划',icon:'SunMoon',tip:'顺着时间选清晨、午后或入眠，拖动滑杆给这个时段定亮度。保存后可逐段回看。',
 start:()=>({part:0,levels:[80,55,20],draft:80}),
 adopt(s,m){s.part=m.n;const r=m.rooms?.[m.n];s.draft=r?r.power?r.level:0:s.levels[s.part]},
 render(s){
  const time=['07:30','14:00','22:30'][s.part];
  return `<div class="ritual-sun" style="--level:${s.draft}%;--hue:${['#ffc356','#ff9d60','#ea7943'][s.part]}">
    <div class="ritual-orbit"><div class="ritual-shade"></div></div><b>${time}</b></div>
   <div class="case-stack"><small>LIGHT RHYTHM　／　一日光照</small><h2>${['清晨，慢慢亮起','午后，静心阅读','入眠，留一盏灯'][s.part]}</h2>
    <label><span class="case-row">柔光亮度<output>${s.draft}%</output></span>${slider('level','柔光亮度',s.draft,5,100)}</label>
    ${action('save',s.saved?'✓ 已记住':'记住这个时段',null,'ritual-save')}</div>
   <div class="ritual-times">${['清晨','午后','入眠'].map((v,i)=>action('part:'+i,ic(['Sun','BookOpen','Moon'][i])+v+'<b>'+s.levels[i]+'%</b>',i===s.part)).join('')}</div>`;
 },
 adjust(s,k,v,r){s.saved=false;s.draft=v;$('.ritual-sun',r).style.setProperty('--level',v+'%');$('output',r).textContent=v+'%';$('.ritual-save',r).textContent='记住这个时段'},
 act(s,op,n){
  if(op==='part'){s.saved=false;s.part=n;s.draft=s.levels[n]}
  else{s.levels[s.part]=s.draft;s.saved=true}
 }
});

// Instance: pixel8
defineInstance('pixel8',{
title:'夜读灯存档',icon:'Lightbulb',tip:'选择 A、B 或 C 存档，按方键逐级调光。按 STORE 存入当前档位，再切换查看。',
 start:()=>({levels:[6,3,8],tints:[0,1,2],hue:0,slot:0,level:6,stored:false}),
 adopt(s,m){const r=m.rooms?.[m.n%3];if(r)s.level=r.power?Math.round(r.level/10):0},
 render(s){
  return `<div class="pocket-screen"><div class="case-row"><h2>夜读灯　${'ABC'[s.slot]}</h2><small>${s.stored?'SAVED':'EDIT'}</small></div>
   <div class="pocket-body"><svg viewBox="0 0 24 21" aria-hidden="true" shape-rendering="crispEdges"><path fill="#244531" d="M8 1h8v2h2v2h2v3h2v4H2V8h2V5h2V3h2zM11 12h2v6h4v2H7v-2h4z"/><path fill="${['#ffbc42','#f27369','#70e6ef'][s.hue]}" opacity="${s.level/10}" d="M9 3h6v2h2v2h1v3H6V7h1V5h2z"/></svg>
    <div><strong>${s.level*10}%</strong><div class="pocket-bars">${Array.from({length:10},(_,i)=>'<i class="'+(i<s.level?'on':'')+'"></i>').join('')}</div></div></div></div>
   <div class="pocket-tones case-row">${choices(['琥珀','珊瑚','冰蓝'],s.hue,'tint')}</div>
   <div class="pocket-keys"><div class="case-wrap">${choices(s.levels.map((v,j)=>'ABC'[j]+' '+v*10+'%'),s.slot,'slot')}</div>${action('store','STORE')}<div class="case-wrap">${action('down','−',null,'','降低一档',!s.level)+action('up','+',null,'','提高一档',s.level===10)}</div></div>`;
 },
 act(s,op,n){
  s.stored=op==='store';
  if(op==='slot'){s.slot=n;s.level=s.levels[n];s.hue=s.tints[n]}
  if(op==='tint')s.hue=n;
  if(op==='store'){s.levels[s.slot]=s.level;s.tints[s.slot]=s.hue}
  if(op==='up')s.level++;if(op==='down')s.level--;
 }
});

// Instance: vision|habitat
defineInstance('vision',{
title:'全屋布光方案',icon:'Aperture',tip:'点选灯位，拖动亮度看光圈和房间一起变化。保存整屋方案，换一组布光再调回。',
 start:()=>({spot:0,presets:[0,1,2],levels:[60,90,40],plain:false,save:null}),
 adopt(s,m){const i=(1+m.n)%3,r=m.rooms?.[i];if(r){s.spot=i;s.levels[i]=r.power?r.level:0;s.plain=false}},
 render(s){
  const modes=['观影','专注','会客'],lights=['#a095ff','#ccf7ff','#ffbe78'];
  return `<div class="vision-room">${artwork(12,'',true)}<div class="vision-haze" style="opacity:${s.plain?0:1};background:${[[28,44],[69,35],[55,61]].map(([x,y],i)=>'radial-gradient(circle at '+x+'% '+y+'%,'+lights[s.presets[i]]+Math.round(s.levels[i]*2.5).toString(16).padStart(2,'0')+',transparent 33%)').join(',')}"></div>
    ${['书桌','窗边','沙发'].map((name,i)=>action('spot:'+i,'<i style="--lit:'+s.levels[i]+'%"></i><b>'+name+'</b>',i===s.spot,'vision-dot')).join('')}</div>
    <header class="case-row"><small>全屋照明</small><div class="case-wrap">${action('store','保存方案')}${s.save?action('load','调回方案'):''}</div>${action('plain',s.plain?'看布光':'看原景',s.plain)}</header>
    <div class="vision-bar"><h2>${['书桌','窗边','沙发'][s.spot]}灯光</h2><div class="case-row">${choices(modes,s.plain?-1:s.presets[s.spot],'mode')}</div></div>
   <label class="case-row vision-power">亮度 ${slider('level','灯光亮度',s.levels[s.spot])}<output>${s.levels[s.spot]}%</output></label>`;
 },
 adjust(s,k,v,r){s.levels[s.spot]=v;s.plain=false;const box=document.createElement('div');box.innerHTML=this.render(s);$('.vision-room',r).replaceWith($('.vision-room',box));$('output',r).textContent=v+'%';$('[data-choice=plain]',r).textContent='看原景';$('[data-choice=plain]',r).setAttribute('aria-pressed','false')},
 act(s,op,n){if(op==='store'){s.save={levels:s.levels.slice(),presets:s.presets.slice()};return}if(op==='load'){Object.assign(s,structuredClone(s.save));s.plain=false;return}if(op==='plain'){s.plain=!s.plain;return}s.plain=false;if(op==='spot')s.spot=n;else s.presets[s.spot]=n}
});

// Instance: bauhaus|travel habitat
defineInstance('bauhaus',{
 title:'方合建筑事务所',icon:'Shapes',tip:'翻看建筑与室内设计项目，查看项目介绍或了解事务所。到开放日选日期、时段和人数，转动图形制作来访券，预约后可以改期。',
 typeSamples:['.geo-intro p,.geo-heading .case-row b','.geo-caption,.geo-heading small'],
 projects:[
  {title:'光庭美术馆',kind:'中卫 · 公共建筑',photo:2,idea:'让天光沿弧墙落进展厅',text:'两道不同半径的弧墙围出入口庭院。面向西侧的高墙挡住午后直射光，展厅从墙顶引入一线柔光。'},
  {title:'庭间住宅',kind:'京都 · 住宅改造',photo:12,idea:'把庭院借给客厅',text:'保留旧屋的混凝土梁，拆去临院一侧的隔墙。落地长窗与矮木台围出起居区，坐下就能看见整片苔庭。'}
 ],
 start:()=>({page:'work',project:0,turns:Array(6).fill(0),palette:0,day:0,slot:1,count:1,booked:false}),
 adopt(s,m){
  if(m.turns)Object.assign(s.turns,m.turns);
 },
 tile(i,palette=0){
  const [red,blue,gold,black]=palette?['#194b9d','#d43d22','#18191b','#ecad17']:['#dc3c21','#164da0','#edaf18','#17181a'];
  return [
   `<path fill="${red}" d="M0 0A100 100 0 0 1 100 100H0Z"/>`,
   `<circle fill="${gold}" cx="50" cy="50" r="50"/><circle fill="${black}" cx="50" cy="24" r="15"/>`,
   `<path fill="${black}" d="M0 100A100 100 0 0 1 100 0V100Z"/>`,
   `<path fill="${blue}" d="M0 0H100A100 100 0 0 1 0 100Z"/>`,
   `<path fill="${gold}" d="M0 100L100 0V100Z"/>`,
   `<path fill="${black}" d="M0 100V50A50 50 0 0 1 100 50V100Z"/>`
  ][i];
 },
 render(s){
  const p=this.projects[s.project],about=s.page==='about',detail=s.page==='detail';
  const header=`<header class="geo-nav"><b><i aria-hidden="true"></i>方合建筑</b>
   ${action('work','作品',!about&&s.page!=='visit')}${action('about','关于',about)}
   ${action('visit',s.booked?'来访券':'开放日预约',s.page==='visit','geo-visit')}</header>`;
  if(s.page==='visit')return header+this.visit(s);
  const title=about?'方合建筑事务所':p.title;
  const copy=about?'我们在杭州工作，从美术馆到日常居所，专注建筑、室内与旧屋改造。每年六月，工作室向公众开放，设计师会带你看项目模型和材料样本。':p.text;
  return header+`<div class="geo-home" data-detail="${detail||about}">
   <section class="geo-intro">
    <div class="geo-caption">${about?'杭州 · 建筑与室内设计':p.kind}</div>
    <h2>${title}</h2>
    <p>${detail||about?copy:p.idea}</p>
    ${action(about?'plan':detail?'back':'detail',(about?(s.booked?'查看来访券':'预约开放日'):detail?'返回作品':'查看项目')+ic(detail?'ArrowLeft':'ArrowUpRight'),null,'geo-link')}
   </section>
   <div class="geo-photo">${artwork(about?2:p.photo,'',true)}</div>
   <div class="geo-strip">${s.turns.map((v,i)=>action('turn:'+i,'<svg aria-hidden="true" viewBox="0 0 100 100"><g transform="rotate('+v*90+' 50 50)">'+this.tile(i,s.palette)+'</g></svg>',null,'','旋转第 '+(i+1)+' 格，当前 '+v*90+' 度')).join('')}</div>
   ${about?'<div class="geo-footer">开放日　06.22–24</div>':`<div class="geo-pager">
    <output>0${s.project+1} / 02</output>${action('prev',ic('ArrowLeft'),null,'','上一个项目')}${action('next',ic('ArrowRight'),null,'','下一个项目')}</div>`}
  </div>`;
 },
 visit(s){
  const dates=['06.22','06.23','06.24'],times=['10:00','14:00','16:30'],date=dates[s.day],time=times[s.slot];
  const pieces=s.turns.map((turn,i)=>`<g transform="translate(${i%3*100} ${Math.floor(i/3)*100}) rotate(${turn*90} 50 50)">${this.tile(i,s.palette)}</g>`).join('');
  const row=(title,key,values,index)=>`<div role="group" aria-label="${title}"><span>${title}</span>${s.booked?'<b>'+values[index]+'</b>':choices(values,index,key)}</div>`;
  return `<div class="geo-book"><div class="geo-work"><svg viewBox="0 0 300 281" aria-label="方合开放日 · ${s.booked?'入场券':'票面预览'}，${date} ${time}，${s.count} 人" role="img">
    <rect width="300" height="281" fill="#fffdf6"/>${pieces}
    <path d="M0 211H300" stroke="#888573" stroke-dasharray="3 3"/>
    <g fill="#151515" font-family="Arial,Microsoft YaHei,sans-serif">
     <text x="14" y="236" font-size="15" font-weight="700">${s.booked?'入场券':'票面预览'}</text>
     <text x="13" y="266" font-size="21" font-weight="700">${date}　${time}</text>
     <text x="285" y="265" text-anchor="end" font-size="15" font-weight="700">${s.count} 人</text>
     <g transform="translate(204,225)">${Array.from({length:27},(_,i)=>'<rect x="'+i*3+'" width="'+[1,2.4,1.5,1,1,2.5,2][i%7]+'" height="15"/>').join('')}</g>
    </g></svg>
   <div class="geo-cells">${s.turns.map((v,i)=>action('turn:'+i,'',null,'','旋转第 '+(i+1)+' 格，当前 '+v*90+' 度')).join('')}</div></div>
   <section class="geo-heading">
    <div class="case-row"><b>杭州 · 方合工作室</b><small>免费参观</small></div>
    <h2>${s.booked?'预约成功':'工作室开放日'}</h2>
    <div class="geo-session">
     ${row('日期','day',dates,s.day)}${row('时段','slot',times,s.slot)}
     <div role="group" aria-label="参观人数"><span>人数</span>${s.booked?'<b>'+s.count+' 人</b>':action('less','−',null,'','减少人数',s.count===1)+'<b>'+s.count+' 人</b>'+action('more','＋',null,'','增加人数',s.count===4)}</div>
    </div>
    <div class="geo-cta">${action('palette',ic('RefreshCw')+'换色',null,'','更换票面配色')}${action('reserve',s.booked?'修改预约':'确认预约　→',s.booked)}</div>
   </section></div>`;
 },
 act(s,op,n){
  if(['work','about','visit','detail'].includes(op))s.page=op;
  if(op==='detail')return 'back';
  if(op==='back'){s.page='work';return 'detail'}
  if(op==='plan'){s.page='visit';return 'visit'}
  if(op==='prev'||op==='next')s.project=(s.project+(op==='prev'?-1:1)+this.projects.length)%this.projects.length;
  if(op==='turn')s.turns[n]=(s.turns[n]+1)%4;
  if(op==='palette')s.palette=1-s.palette;
  if(op==='reserve')s.booked=!s.booked;
  if(op==='slot'||op==='day')s[op]=n;
  if(op==='more'||op==='less'){
   s.count+=op==='more'?1:-1;
   if(s.count===1||s.count===4)return op==='more'?'less':'more';
  }
 }
});

// Instance: spectrum
defineInstance('spectrum',{
title:'配色打样台',icon:'SwatchBook',tip:'挑选图形，对照四种纸色。调整角度和比例，在线稿与填色之间切换，导出当前画稿。',
 start:()=>({shape:1,i:1,angle:12,scale:95,wire:false}),
 adopt(s,m,cover,index){
  const local=m.local||{};
  Object.assign(s,{shape:index,i:local.palette??index,angle:local.turn??index*12,scale:local.scale??95,wire:!!local.effect});
 },
 render(s){
  const print=palette=>posterSVG({title:'FORMA',visible:true,shape:s.shape,turn:s.angle,scale:s.scale,wire:s.wire,palette},studyItem);
  return `<header class="case-row"><h2>打样　/　0${s.i+1}</h2><small>RGB　·　400 × 510</small>${action('export','导出 SVG')}</header>
   <div class="swatch-stage">${print(s.i).replace('<svg ','<svg data-print="" ')}</div>
   <div class="swatch-tools case-stack"><div class="case-row"><b>色板</b>${action('shape',posterChoices[s.shape]+'　→',null,'','换图形，当前为'+posterChoices[s.shape])}</div>
    <div class="swatch-options">${posterPalette(studyItem).map((p,i)=>action('ink:'+i,print(i),i===s.i,'','配色方案'+(i+1))).join('')}</div>
    <label><span class="case-row">旋转<output>${s.angle}°</output></span>${slider('rotation','旋转图形',s.angle,0,359)}</label>
    <label><span class="case-row">缩放<output>${s.scale}%</output></span>${slider('scale','图形比例',s.scale,35,100)}</label>
    ${action('wire',ic(s.wire?'SquareCheck':'Square')+' 线稿预览',s.wire)}</div>`;
 },
 adjust(s,k,v,r){
  const turn=k==='rotation';
  s[turn?'angle':'scale']=v;
  for(const g of $$('svg[aria-label^="FORMA"]>g>g[transform]',r)){
   if(turn)g.firstElementChild.setAttribute('transform','rotate('+v+') scale('+(s.shape===1?.9:1)+')');
   else g.setAttribute('transform','translate(200 219) scale('+v/100+')');
  }
  $('output',$('[data-adjust="'+k+'"]',r).closest('label')).textContent=v+(turn?'°':'%');
 },
 act(s,op,n,r){
  if(op==='ink')s.i=n;
  if(op==='shape')s.shape=(s.shape+1)%posterChoices.length;
  if(op==='wire')s.wire=!s.wire;
  if(op==='export')savePrint(r);
 }
});

// Instance: reddit|habitat travel
defineInstance('reddit',{
title:'社区讨论串',icon:'MessageCircle',tip:'给帖子投票，展开不同观点，在一条评论下回复。回复只在本次预览中显示。',
 start:()=>({post:0,vote:0,reply:0,draft:'',threads:[[],[]],replies:{}}),
 adopt(s,m){s.replies[s.post]=s.threads;s.post=m.n;s.threads=s.replies[m.n]||[[],[]];s.reply=0;s.draft='';s.vote=m.votes?.[m.n]??0},
 render(s){
  const [author,,time,title,,photo,votes]=postFeed[s.post];
  const community=['InteriorDesign','Coffee','Travel','Photography','Cityscape','Architecture'][s.post];
  return `<header class="case-row"><b>r/${community}</b><small>u/${author}　·　${time}</small></header>
   <h2>${title}</h2>${artwork(photo,'thread-photo',true)}
   <div class="thread-votes case-wrap"><div>${action('vote:1',ic('ArrowUp'),s.vote===1,'','赞成')}<b>${votes+s.vote}</b>${action('vote:0',ic('ArrowDown'),s.vote===-1,'','反对')}</div>
   ${ic('MessageCircle')} ${2+s.threads.flat().length} 条评论</div>
   <div class="thread-tree">${[postReplies[s.post],['这里下雨的时候，屋子也会慢慢暗下来吧。','这只杯子的釉色真好。','蓝和橘放在一起很好看。','微距镜头拍的吗？','那天的雨一直下到深夜。','阴影也有一道弧线。'][s.post]].map((msg,i)=>`<article><b>u / ${['小川','陶小满'][i]}</b><p>${msg}</p>
    ${s.threads[i].map(t=>'<p class="thread-reply">我　'+esc(t)+'</p>').join('')}
    ${s.reply===i?`<div class="case-row"><input data-adjust="draft" value="${esc(s.draft)}" aria-label="回复评论" placeholder="写下你的看法" maxlength="80">${action('send:'+i,'回复',null,'','',!s.draft.trim())}</div>`:action('reply:'+i,'回复这条')}</article>`).join('')}</div>`;
 },
 adjust(s,k,v,r){s.draft=v;$('[data-choice^="send"]',r).disabled=!v.trim()},
 act(s,op,n){
  if(op==='vote'){const v=n?1:-1;s.vote=s.vote===v?0:v}
  if(op==='reply')s.reply=n;
  if(op==='send'){s.threads[n].push(s.draft.trim());s.draft='';s.reply=-1;return 'reply:'+n}
 }
});

// Instance: weibo|habitat travel goods records
defineInstance('weibo',{
 title:'摄影话题与转发',icon:'Camera',tip:'按话题看图，点开评论。写下转发语，核对原作者和内容，预览只保留在本页。',
 related:[[15,11],[12,9],[2,14],[3,1],[2,1],[12,0]],
 start:()=>({i:4,frame:-1,comments:false,edit:false,posts:postFeed.map(()=>({liked:false,draft:'',text:''}))}),
 adopt(s,m,cover,index){
  Object.assign(s,{i:index,frame:-1,edit:false,comments:!!m.local?.comments});
  for(const [i,value] of Object.entries(m.likes||{}))s.posts[i].liked=value;
  for(const [i,value] of Object.entries(m.reposts||{}))s.posts[i].text=value?s.posts[i].draft.trim()||'转发微博':'';
 },
 render(s){
  const [author,role,time,title,body,photo,likes]=postFeed[s.i],post=s.posts[s.i];
  const photos=[...new Set([photo,...this.related[s.i],12,13,14,15,3,2,1,0,7,9,11])].slice(0,9);
  const topics=[4,2,0,5,3,1].map((i,j)=>action('topic:'+i,(j+1)+'　#'+postTopics[i]+'#',s.i===i)).join('');
  return `<div class="topic-main"><header>${authorBadge(s.i)}<div><b>${author}${ic('BadgeCheck')}</b><small>${time}　·　${role}</small></div></header>
   <h2>#${postTopics[s.i]}#　${title}</h2><p>${body}</p>
    <div class="topic-photos">${s.frame<0?photos.map((f,i)=>action('photo:'+i,artwork(f),null,'','第 '+(i+1)+' 张，'+artLabels[f])).join(''):
      action('photo:'+s.frame,artwork(photos[s.frame],'',true)+'<small>收起大图</small>',null,'topic-expand')}</div>
    <div class="topic-actions case-row">${action('share',ic('Repeat2')+' 转发',s.edit||!!post.text)}${action('comments',ic('MessageCircle')+' 评论',s.comments)}${action('like',ic('Heart',post.liked?'filled':'')+' '+(likes+Number(post.liked)),post.liked,'','喜欢，'+(likes+Number(post.liked))+' 赞')}</div>
    ${s.comments?'<p class="topic-comment">'+postReplies[s.i]+'</p>':''}</div>
    <div class="topic-side">
    ${s.edit?`<b>转发 @${author} 的微博</b><textarea rows="3" data-adjust="draft" aria-label="转发语" placeholder="分享你的看法" maxlength="100">${esc(post.draft)}</textarea>${action('post','生成转发预览')}`:post.text?'<b>我的转发预览</b><p>'+esc(post.text)+'　// @'+author+'　'+title+'</p><div class="case-wrap">'+action('share','修改转发语')+action('remove','撤回预览')+'</div>':''}
    ${!s.edit?'<b>本周热议</b>'+topics:''}</div>`;
 },
 adjust(s,k,v){s.posts[s.i].draft=v},
 act(s,op,n){
  const post=s.posts[s.i];
  if(op==='topic'){s.i=n;s.frame=-1;s.comments=false;s.edit=false}
  if(op==='photo')s.frame=s.frame===n?-1:n;
  if(op==='like')post.liked=!post.liked;
  if(op==='comments')s.comments=!s.comments;
  if(op==='share'){s.edit=!s.edit;if(s.edit)return 'draft'}
  if(op==='post'){post.text=post.draft.trim()||'转发微博';s.edit=false;return 'share'}
  if(op==='remove'){post.text='';return 'share'}
 }
});

// Instance: contrast
defineInstance('contrast',{
 title:'逐段阅读器',icon:'BookOpen',tip:'按上下方向键逐段阅读，左右键换章。调整字号和行距后，标一段文字并从书签返回。',
 start:()=>({i:0,at:readerBooks.map(()=>[0,0]),marks:[],size:1,lines:false}),
 adopt(s,m){s.i=(2+m.n)%readerBooks.length;s.at[s.i]=[0,m.local?.focus??0]},
 render(s){
  const [chapter,para]=s.at[s.i],books=bookChapters[s.i],[name,...lines]=books[chapter],mark=s.marks[s.i];
  const here=mark&&mark[0]===chapter&&mark[1]===para;
  return `<div class="focus-library case-wrap">${choices(readerBooks.map(b=>b[0]),s.i,'book')}</div>
   <section class="focus-sheet"><small>第 ${chapter+1} / ${books.length} 章　·　${readerBooks[s.i][1]}</small>
    <h2>${name}</h2><div class="focus-paragraph" aria-live="polite" style="--type:${[18,23,30][s.size]}px;--lead:${s.lines?2:1.6}">
    <b>第 ${para+1} / ${lines.length} 段${here?'　✓ 已标记':''}</b><p>${lines[para]}</p></div>
    <div class="focus-pages case-row">${action('prev','↑ 上一段',null,'','',!chapter&&!para)}${action('next','下一段 ↓',null,'','',chapter===books.length-1&&para===lines.length-1)}</div>
   </section>
   <div class="focus-tools"><b>字号</b><div>${choices(['18','23','30'],s.size,'size')}</div>
    ${action('lines',s.lines?'✓ 宽行距':'标准行距',s.lines)}
    ${action('mark',ic('Bookmark')+(here?'取消书签':'添加书签'),!!here)}
    ${mark?action('resume','回到 '+(mark[0]+1)+' 章 '+(mark[1]+1)+' 段'):''}
    <div>${action('back','上章',null,'','上一章',!chapter)}${action('forward','下章',null,'','下一章',chapter===books.length-1)}</div>
   </div>`;
 },
 act(s,op,n){
  const at=s.at[s.i],chapters=bookChapters[s.i];
  if(op==='book')s.i=n;
  if(op==='size')s.size=n;
  if(op==='lines')s.lines=!s.lines;
  if(op==='mark')s.marks[s.i]=s.marks[s.i]?.join()===at.join()?null:at.slice();
  if(op==='resume'){s.at[s.i]=s.marks[s.i].slice();return 'mark'}
  if(op==='back'||op==='forward'){at[0]+=op==='back'?-1:1;at[1]=0}
  if(op==='prev'&&--at[1]<0)at[1]=chapters[--at[0]].length-2;
  if(op==='next'&&++at[1]>=chapters[at[0]].length-1){at[0]++;at[1]=0}
  if((op==='prev'||op==='back')&&!at[0]&&!at[1])return 'next';
  if((op==='next'||op==='forward')&&at[0]===chapters.length-1&&at[1]===chapters[at[0]].length-2)return 'prev';
 },
 key(s,e,r){
  const op={ArrowUp:'prev',ArrowDown:'next',ArrowLeft:'back',ArrowRight:'forward'}[e.key];
  if(!op||e.altKey||e.ctrlKey||e.metaKey)return false;
  e.preventDefault();e.stopPropagation();$('[data-choice='+op+']',r).click();return true;
 }
});

// Instance: midnight
defineInstance('midnight',{
 title:'服务心跳监控',icon:'Signal',tip:'选择一个服务检查最近 16 次心跳。定位超时事件，确认告警或恢复为待处理，再回看其他日期。',
 start:()=>({day:6,node:3,checked:[]}),
 adopt(s,m){if(m.local?.day!=null){s.day=m.local.day%7;s.node=(s.day+3)%6}},
 render(s){
  const names=['网关','队列','检索','图片','同步','存储'],i=s.node,d=s.day,alert=(d+3)%6,ack=s.checked.includes(d);
  const code=['API','MQ','IDX','IMG','SYN','DB'],time='23:'+String(44+(d*5)%15).padStart(2,'0');
  const value=j=>j===alert?832:18+(d*29+j*37)%86;
  return `<header class="case-row"><h2>SYS<span> / </span>06.${24+d}</h2>${action('alert',ack?'✓ 已确认 01':'! 待处理 01',null,'pulse-alert')}</header>
   <div class="pulse-monitor">${names.map((name,j)=>{
    const num=value(j),level=j===alert?15:2+Math.floor(num/10);
    return action('node:'+j,`<b>${num}</b><span style="--level:${level}"></span><small>${code[j]}</small>`,i===j,j===alert?'pulse-fault':'',name+'，延迟 '+num+' 毫秒'+(j===alert?'，超时':''));
   }).join('')}</div>
   <div class="pulse-log"><div class="case-row"><b>${names[i]}　/　${code[i]}</b><small>延迟　${value(i)} ms</small></div>
    ${Array.from({length:16},(_,k)=>`<i class="${i===alert&&k===(d*5)%15?'lost':''}" title="23:${44+k}"></i>`).join('')}
    <div class="case-row"><small>23:44</small><small>23:59</small></div>
    <div class="case-row" role="status">${i===alert?`<p>${time}　请求超时 · 已恢复</p>${action('acknowledge',ack?'撤销确认':'确认告警',ack)}`:'<p>16 / 16　心跳正常</p>'}</div>
   </div>
   <div class="pulse-week" role="group" aria-label="六月记录">${choices(['24','25','26','27','28','29','30'],d,'day')}</div>`;
 },
 act(s,op,n){
  if(op==='day'){s.day=n;s.node=(n+3)%6}
  if(op==='node')s.node=n;
  if(op==='alert')s.node=(s.day+3)%6;
  if(op==='acknowledge')toggleChoice(s.checked,s.day);
 }
});

// Instance: maximal
defineInstance('maximal',{
 title:'巡演 T 恤定制',icon:'Shapes',tip:'拖动贴纸或用方向键微调印花。试穿时选择尺码和衣色，确认后可返回修改。',
 start:()=>({i:0,paper:0,fit:false,size:1,black:false,bag:false,order:[2,1,0],pieces:[[454,94,11],[148,250,-10],[412,364,-8]]}),
 adopt(s,m,cover){
  if(!m.layer)return;
  const all=$$('.mx',cover),box=cover.getBoundingClientRect();
  if(!box.width||!box.height||all.length!==3)return;
  const order=all.map((el,i)=>[i,Number(el.style.zIndex)||0]).sort((a,b)=>a[1]-b[1]);
  s.order=order.map(pair=>pair[0]);s.i=s.order[2];
  all.forEach((el,i)=>{
   if(!el.style.translate)return;
   const b=el.getBoundingClientRect();
   this.place(s,i,(b.x+b.width/2-box.x)*600/box.width,(b.y+b.height/2-box.y)*440/box.height);
  });
 },
 place(s,i,x,y){
  const mx=i===1?74:98,my=i===1?74:64;
  s.pieces[i][0]=Math.max(mx,Math.min(600-mx,Math.round(x)));
  s.pieces[i][1]=Math.max(my,Math.min(440-my,Math.round(y)));
 },
 render(s){
  const paper=['#ff602a','#d9fa3c','#dfa0fc'][s.paper],names=['YES!','星花','FRESH'];
  const decals=[
   '<ellipse rx="95" ry="46" fill="#d9ff28"/><text y="18" font-size="54" font-style="italic">YES!</text>',
   Array.from({length:6},(_,i)=>'<rect x="-72" y="-13" width="144" height="26" rx="13" fill="#fd99ee" transform="rotate('+i*30+')"/>').join('')+'<circle r="23" fill="#fffce9"/><path d="M-11 5Q0 18 11 5 M-7 -9v7M7 -9v7"/>',
   '<rect x="-92" y="-36" width="184" height="72" rx="8" fill="#fff9e7"/><text y="16" font-size="46" fill="#743ec3">FRESH</text>'
  ];
  return `<div class="paste-head case-row"><h2>OUT LOUD!</h2><small>巡演限定　/　TEE</small>${action('fit',s.fit?'调整印花':'试穿 T 恤',s.fit)}</div>
   <div class="paste-stage" data-fit="${s.fit}" data-black="${s.black}"><svg data-print="" viewBox="0 0 600 440" role="img" aria-label="OUT LOUD 拼贴海报" font-family="Arial Black,Arial,sans-serif" font-weight="1000" fill="#17151b">
    <rect width="600" height="440" fill="${paper}"/>
    <path stroke="#fef4d4" stroke-width="36" fill="none" d="M-60 365Q67 -12 173 282T393 173T676 231"/>
    <g letter-spacing="-12" stroke="#17151b" stroke-width="5"><text x="12" y="189" font-size="211">OUT</text><text x="10" y="370" font-size="176" textLength="567" lengthAdjust="spacingAndGlyphs">LOUD!</text></g>
    <g stroke="#17151b" stroke-width="4" text-anchor="middle" paint-order="stroke fill">${s.order.map(i=>{
     const [x,y,a]=s.pieces[i];return `<g data-ink="${i}" transform="translate(${x} ${y}) rotate(${a})">${decals[i]}</g>`;
    }).join('')}</g>
   </svg>${s.pieces.map(([x,y,a],i)=>`<button data-piece="${i}" aria-label="移动${names[i]}贴纸" aria-pressed="${s.i===i}" data-choice="pick:${i}" style="left:${x/6}%;top:${y/4.4}%;rotate:${a}deg;z-index:${s.order.indexOf(i)+1}"></button>`).join('')}</div>
   <div class="paste-tools case-wrap">${s.fit?`<b>巡演短袖　¥ 129</b><div>${choices(['S','M','L','XL'],s.size,'size')}</div>${action('black',s.black?'炭黑色':'本白色',s.black)}${action('bag',s.bag?'移出购物袋':'加入购物袋')}<p role="status">${s.bag?'已加入 · '+['S','M','L','XL'][s.size]:''}</p>`:`<div>${choices(names,s.i,'piece')}</div>
    ${action('turn',ic('RotateCw')+' 转动')}${action('paper','换纸')}${action('reset','复位')}
    <div class="paste-pad">${['←','→','↑','↓'].map((label,n)=>action('move:'+n,label,null,'',['左移','右移','上移','下移'][n])).join('')}</div>`}</div>`;
 },
 act(s,op,n,r){
  if(op==='pick'||op==='piece'){s.i=n;s.order=s.order.filter(i=>i!==n).concat(n)}
  if(op==='paper')s.paper=(s.paper+1)%3;
  if(op==='turn')s.pieces[s.i][2]=(s.pieces[s.i][2]+15)%360;
  if(op==='reset')Object.assign(s,this.start());
  if(op==='fit')s.fit=!s.fit;
  if(op==='size')s.size=n;
  if(op==='black')s.black=!s.black;
  if(op==='bag')s.bag=!s.bag;
  if(op==='move'){
   const [x,y]=s.pieces[s.i];this.place(s,s.i,x+[-8,8,0,0][n],y+[0,0,-8,8][n]);
  }
 },
 key(s,e,r){
  const i=e.target.dataset.piece,n=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);
  if(i==null||n===-1||e.altKey||e.ctrlKey||e.metaKey)return false;
  e.preventDefault();e.stopPropagation();
  this.act(s,'pick',+i);this.act(s,'move',n);r.innerHTML=this.render(s);
  $('[data-piece="'+i+'"]',r).focus({preventScroll:true});return true;
 },
 bind(s,r){
  let drag;
  r.onpointerdown=e=>{
   if(e.target.dataset.piece==null||e.button!==0||!e.isPrimary||drag)return;
   const el=e.target,i=+el.dataset.piece;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,i,el,origin:s.pieces[i].slice(),scale:600/el.parentElement.clientWidth};
   el.setPointerCapture(e.pointerId);
  };
  r.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return;
   const {x,y,origin,scale,i,el}=drag,dx=e.clientX-x,dy=e.clientY-y;
   if(!drag.moved&&Math.hypot(dx,dy)<4)return;
   const ink=$('[data-ink="'+i+'"]',r);
   if(!drag.moved){drag.moved=true;ink.parentElement.append(ink);el.style.zIndex=4}
   this.place(s,i,origin[0]+dx*scale,origin[1]+dy*scale);
   const [left,top,a]=s.pieces[i];
   ink.setAttribute('transform','translate('+left+' '+top+') rotate('+a+')');
   el.style.left=left/6+'%';el.style.top=top/4.4+'%';
  };
  r.onpointerup=r.onpointercancel=r.onlostpointercapture=e=>{
   if(e.pointerId!==drag?.id)return;
   const {i,origin,moved}=drag;drag=null;
   if(!moved)return;
   if(e.type==='pointerup')this.act(s,'pick',i);else s.pieces[i]=origin;
   r.innerHTML=this.render(s);
   $('[data-piece="'+i+'"]',r).focus({preventScroll:true});
   if(typeof syncAnnotations==='function')syncAnnotations();
  };
 }
});
