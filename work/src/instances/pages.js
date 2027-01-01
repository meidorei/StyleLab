// Each section is also shipped on its own in the matching offline skill.

// Instance: twitch|habitat rain
defineInstance('twitch',{
 title:'摄影频道 · 同步放映与聊天',icon:'Radio',tip:'点画面播放无声短片，展开节目单可跳到拍摄讲解。点消息的时间回看镜头。聊天与喝彩只在本页可见。',
 typeSamples:['.tw-line span','.tw-time'],
 parts:[
  [0,'雨夜骑行','摄影短片',0],[16,'车轮与水花','快门速度',1],
  [28,'穿过人潮','俯拍构图',3],[40,'窗边的车','环境光',4]
 ],
 shots:[
  [0,0,'街灯亮了，雨还没停。'],[4,1,'车轮碾过一洼碎光。'],
  [7,3,'绿灯亮起，人群交错。'],[10,2,'骑过最后一排梧桐。'],[13,4,'到了。'],
  [16,1,'从路面高度拍车轮。'],[22,1,'用高速快门凝住水花。',true],
  [28,3,'从楼上看，伞面连成了片。'],[34,3,'等黄衣骑手进入画面中央。',true],
  [40,4,'橱窗的暖光落在雨衣上。'],[44,4,'另一侧，给路面的倒影留白。',true]
 ],
 photos:['穿黄雨衣的骑车人经过街角','黑色车轮溅起水花','骑车人驶向梧桐街深处','俯瞰斑马线上的骑车人与黑伞','车把挂着黄雨衣的单车停在橱窗边'],
 cues:[
  [3,'夏木','橘色倒影里还有一抹绿。'],[5,'Yuna','轮子把灯光溅起来了！'],
  [8,'mori','像一粒黄色的棋子。'],[11,'晴川','背影越来越小了。'],
  [14,'Yuna','原来只剩下那件雨衣。'],[17,'浮光摄影','先看前轮，留意水花的边缘。'],
  [22,'Kino','要靠近地面才看得到这些光点呀。'],[29,'夏木','这张是在楼上等了多久？'],
  [35,'浮光摄影','等了三个红灯，才等到一件黄雨衣。'],[41,'晴川','看见车筐上的水珠了。'],
  [47,'浮光摄影','今晚就到这里。下次晴天见！']
 ],
 start(){
  const chat=[['浮光摄影','今晚一起看《雨夜骑行》。'],['Kino','带了哪支镜头出门？'],['浮光摄影','只带了 35mm 定焦。'],
   ['夏木','一下雨，柏油路就变成镜子了。'],['晴川','想看车轮溅水的那张！'],['浮光摄影','片尾会讲三个镜头。'],
   ['mori','这束光绝了',0],['Yuna','刚刚好！']];
  return {at:0,running:false,sub:false,program:false,back:null,draft:'',scroll:null,seen:0,
   log:chat.map(([who,body,at])=>({who,body,at})),played:[],replayAt:null};
 },
 adopt(s,m,view,n){
  if(m.n||m.local){s.at=this.parts[n][0];s.back=null;s.replayAt=null}
 },
 clock:t=>'00:'+String(t).padStart(2,'0'),
 still(photo,cls=''){
  return `<span class="tw-still ${cls}" data-photo="${photo}" role="img" aria-label="${this.photos[photo]}"></span>`;
 },
 // Cover reactions and messages from the room share one local history.
 coverCheer(s,n){
  const at=this.parts[n][0],i=s.log.findIndex(m=>m.cover===n);
  if(i<0)s.log.push({at,who:'我',body:'好镜头！',cheer:true,cover:n});
  else this.remove(s,i);
  s.at=at;s.back=null;s.replayAt=null;
  return i<0;
 },
 remove(s,i){
  s.log.splice(i,1);
  if(!s.log.some(m=>m.at===s.replayAt))s.replayAt=null;
  if(i<s.seen)s.seen--;
 },
 line({who,body,at,cheer},i){
  const host=who==='浮光摄影',mine=who==='我';
  const stamp=at==null?'':action('replay:'+i,ic('Play','filled')+this.clock(at),null,'tw-stamp','回看 '+this.clock(at)+' 的镜头');
  const badge=host?'<i aria-label="主播">'+ic('Video','filled')+'</i>':'';
  return `<p class="tw-line${mine?' tw-mine':''}" data-user="${who}">${stamp}${badge}<b>${who}</b> <span>${cheer?ic('Heart','filled'):''}${esc(body)}</span></p>`;
 },
 render(s){
  const part=this.parts.findLast(([t])=>t<=s.at);
  const [,photo]=this.shots.findLast(([t])=>t<=s.at);
  const mark='<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M5 1h17v13l-5 5h-4l-4 4H6v-4H2V5z"/><path fill="#18181b" d="M6 3h14v10l-3 3h-5l-3 3v-3H6z"/><path stroke="currentColor" stroke-width="2" d="M11 6v6m5-6v6"/></svg>';
  return `<section class="tw-theatre" aria-label="浮光摄影的无声放映">
    <div class="tw-player">
     <button type="button" data-choice="play" aria-label="播放无声短片">${this.still(photo)}
      <span class="tw-status"><b>LIVE</b><span>模拟放映 · 无声</span></span>
      <span class="tw-caption" hidden></span><span class="tw-play">${ic('Play','filled')}</span>
     </button>
     <div class="tw-bar"><time class="tw-time">${this.clock(s.at)}</time> / 00:48
      <span class="tw-timeline">${slider('position','模拟放映进度',s.at,0,48)}
       <i class="tw-marker" aria-hidden="true" hidden></i></span>
      ${action('sub',ic('Captions'),s.sub,'','字幕')}
     </div>
     <button type="button" data-choice="back" hidden>${ic('Undo2')}回到放映</button>
    </div>
    <header class="tw-channel">
     <span class="tw-avatar">${ic('Aperture')}</span>
     <div><h2>浮光摄影</h2><p>${part[1]} · ${part[2]}</p></div>
     <button type="button" data-choice="program" aria-expanded="${s.program}">${ic('List')}节目单</button>
    </header>
   </section>
   <section class="tw-program" aria-label="本场节目单"${s.program?'':' hidden'}>
    ${this.parts.map(([t,name,kind,img],i)=>action('part:'+i,this.still(img)+`<span><b>${name}</b><small>${this.clock(t)} · ${kind}</small></span>`,part[0]===t)).join('')}
   </section>
   <section class="tw-chat" aria-label="本地聊天室">
    <header>${mark}<strong>直播聊天</strong><small>仅本页可见</small><button class="tw-latest" type="button" data-choice="latest" hidden></button></header>
    <div class="tw-history">
     <div class="tw-log" role="log" aria-label="聊天记录" tabindex="0">${s.log.map((line,i)=>this.line(line,i)).join('')}</div>
    </div>
    <div class="tw-compose">
     <input type="text" data-adjust="message" aria-label="本地聊天消息" value="${esc(s.draft)}" maxlength="140" autocomplete="off" placeholder="发一条消息">
     <div>${action('cheer',ic('Heart')+'喝彩 <span></span>',null,'tw-cheer','为当前镜头喝彩，仅在本页显示')}
      <button type="button" data-choice="undo" aria-label="撤回我最近一条消息" hidden>撤回</button>
      ${action('send','发送',null,'tw-send','发送到本页聊天',!s.draft.trim())}
     </div>
    </div>
   </section>`;
 },
 bind(s,r){
  const find=q=>$(q,r),choice=k=>find('[data-choice="'+k+'"]');
  const marker=find('.tw-marker');
  const log=find('.tw-log'),latest=choice('latest'),field=find('[data-adjust=message]'),seek=find('[data-adjust=position]');
  const still=find('.tw-player .tw-still'),sub=find('.tw-caption'),time=find('.tw-time'),status=find('.tw-status b');
  let timer,start,returnTo;
  function history(){
   const count=s.log.length-s.seen;
   latest.hidden=s.scroll==null;
   find('.tw-chat header small').hidden=!latest.hidden;
   latest.innerHTML=ic('ArrowDown')+(count>0?count+' 条新消息':'回到最新');
   latest.setAttribute('aria-label','回到最新消息，'+count+' 条未读');
   log.setAttribute('aria-live',s.scroll==null?'polite':'off');
  }
  function read(){
   s.scroll=log.scrollHeight-log.scrollTop-log.clientHeight>2?log.scrollTop:null;
   if(s.scroll==null)s.seen=s.log.length;
   history();
  }
  function restore(){
   log.scrollTop=s.scroll??log.scrollHeight;
   read();
  }
  function reactions(){
   const count=s.log.filter(m=>m.cheer).length;
   find('.tw-cheer span').textContent=count||'';
   choice('undo').hidden=!s.log.some(m=>m.who==='我');
  }
  const post=message=>{
   read();
   log.insertAdjacentHTML('beforeend',this.line(message,s.log.length));
   s.log.push(message);
   if(message.who==='我')reactions();
   restore();
  };
  const show=()=>{
   const [,photo,text,detail]=this.shots.findLast(([t])=>t<=s.at);
   const [from,name,kind]=this.parts.findLast(([t])=>t<=s.at);
   still.dataset.photo=photo;still.setAttribute('aria-label',this.photos[photo]);
   still.classList.toggle('tw-close',!!detail);
   sub.hidden=!s.sub;sub.textContent=text;
   time.textContent=this.clock(s.at);seek.value=s.at;
   seek.setAttribute('aria-valuetext',time.textContent+'，'+name);
   status.textContent=s.back?'回看':s.at===48?'已结束':!s.running&&s.at?'暂停':'LIVE';
   choice('play').setAttribute('aria-label',s.running?'暂停放映':s.at===48?'重新放映':'播放无声短片');
   find('.tw-play').innerHTML=s.running?ic('Pause','filled'):s.at===48?ic('RotateCcw'):ic('Play','filled');
   choice('sub').setAttribute('aria-pressed',s.sub);
   choice('back').hidden=!s.back;
   marker.hidden=s.replayAt==null;
   if(!marker.hidden)marker.style.left='calc('+s.replayAt/48*100+'% + '+(8-s.replayAt/3)+'px)';
   if(returnTo)returnTo.toggleAttribute('data-replaying',!!s.back);
   find('.tw-channel p').textContent=name+' · '+kind;
   $$('.tw-program button',r).forEach((button,i)=>button.setAttribute('aria-pressed',this.parts[i][0]===from));
  };
  const pause=()=>{clearInterval(timer);s.running=false};
  const play=()=>{
   if(s.at===48)s.at=0;
   start=performance.now()-s.at*1000;s.running=true;
   timer=setInterval(()=>{
    const next=Math.min(48,Math.floor((performance.now()-start)/1000));
    if(next===s.at)return;
    for(const [at,who,body] of this.cues){
     if(at>s.at&&at<=next&&!s.played.includes(at)){s.played.push(at);post({at,who,body})}
    }
    s.at=next;if(next===48)pause();show();
   },200);
  };
  let chosenProgram=false;
  function program(open,manual=true){
   if(manual)chosenProgram=true;
   s.program=open;
   find('.tw-program').hidden=!open;
   choice('program').setAttribute('aria-expanded',open);
   if(typeof syncAnnotations==='function')syncAnnotations();
  }
  // Only the standalone player owns a whole viewport. Leave compact guides unchanged.
  const page=r.closest('main.study-stage .product-shell');
  function layout(){
   const width=r.clientWidth,height=parseFloat(getComputedStyle(page).minHeight);
   const full=width>=720&&height>=500,wide=full&&width>height;
   r.classList.toggle('tw-wide',wide);
   r.classList.toggle('tw-portrait',full&&!wide);
   const theatre=find('.tw-theatre');
   const strip=wide&&width>=960&&height>=theatre.offsetHeight+theatre.offsetWidth*9/64+80;
   r.classList.toggle('tw-strip',strip);
   if(!chosenProgram&&strip!==s.program&&!find('.tw-program').contains(document.activeElement))program(strip,false);
  }
  // Keep the composer, scroll position and playback clock alive during chat updates.
  r.onclick=e=>{
   const button=e.target.closest('button[data-choice]');
   if(!button||button.disabled)return;
   const [op,key]=button.dataset.choice.split(':');
   if(op==='cheer')post({at:s.at,who:'我',body:'好镜头！',cheer:true});
   if(op==='send'&&s.draft.trim()){
    post({at:s.at,who:'我',body:s.draft.trim()});
    field.value=s.draft='';choice('send').disabled=true;
    field.focus({preventScroll:true});
   }
   if(op==='undo'){
    const i=s.log.findLastIndex(m=>m.who==='我');
    if(i<0)return;
    const cover=s.log[i].cover;
    read();this.remove(s,i);log.children[i].remove();
    if(cover!=null&&typeof activity!=='undefined')activity.get($('#gallery [data-scene=twitch]'))?.redraw();
    for(let j=i;j<s.log.length;j++){
     const stamp=$('.tw-stamp',log.children[j]);
     if(stamp)stamp.dataset.choice='replay:'+j;
    }
    reactions();restore();
    if(button.hidden)choice('cheer').focus({preventScroll:true});
   }
   if(op==='latest'){s.scroll=null;restore();log.focus({preventScroll:true})}
   if(op==='program')program(!s.program);
   if(op==='sub')s.sub=!s.sub;
   if(op==='part'){pause();s.back=null;s.at=this.parts[key][0]}
   if(op==='play'){s.back=null;if(s.running)pause();else play()}
   if(op==='replay'){
    returnTo?.removeAttribute('data-replaying');
    returnTo=button;s.replayAt=s.log[key].at;s.back??={at:s.at,running:s.running};pause();s.at=s.log[key].at;
    choice('back').hidden=false;choice('back').focus({preventScroll:true});
    find('.tw-player').scrollIntoView({block:'nearest'});
   }
   if(op==='back'){
    const {at,running}=s.back;s.back=null;s.at=at;
    if(running)play();
    (returnTo?.isConnected?returnTo:choice('play')).focus({preventScroll:true});
   }
   show();
  };
  r.oninput=e=>{
   if(e.target===field){s.draft=field.value;choice('send').disabled=!s.draft.trim()}
   if(e.target===seek){pause();s.back=null;s.at=Number(seek.value);show()}
  };
  r.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.target===log&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
    const y=log.scrollTop,page=log.clientHeight-25;
    const keys={Home:0,End:log.scrollHeight,ArrowUp:y-32,ArrowDown:y+32,PageUp:y-page,PageDown:y+page};
    if(Object.hasOwn(keys,e.key)){e.preventDefault();log.scrollTop=keys[e.key];read();return}
   }
   if(e.target===field&&e.key==='Enter'){e.preventDefault();choice('send').click()}
   if(e.key==='Escape'&&(s.back||s.program)){
    e.preventDefault();e.stopPropagation();
    if(s.back)choice('back').click();
    else{program(false);choice('program').focus({preventScroll:true})}
   }
  };
  const hide=()=>{if(document.hidden&&s.running){pause();show()}};
  document.addEventListener('visibilitychange',hide);
  if(page){layout();window.addEventListener('resize',layout)}
  log.onscroll=read;
  const size=new ResizeObserver(restore);size.observe(log);
  show();reactions();restore();
  return ()=>{pause();size.disconnect();document.removeEventListener('visibilitychange',hide);window.removeEventListener('resize',layout)};
 }
});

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
// The same 28 × 36 cm lamp is drawn at eight units per centimetre in both views.
function lunaObject(prefix,side=false){
 const foot=side?5:17,y=288-foot-5;
 return `<defs>
  <radialGradient id="${prefix}dome" cx=".32" cy=".23" r=".81" gradientTransform="matrix(1 0 0 1.49 0 -.11)">
   <stop stop-color="#e3e5d2"/><stop offset=".18" stop-color="#c5ccb1"/><stop offset=".67" stop-color="#8b9776"/><stop offset=".94" stop-color="#556145"/><stop offset="1" stop-color="#657254"/>
  </radialGradient>
  <linearGradient id="${prefix}stem">
   <stop stop-color="#566047"/><stop offset=".07" stop-color="#828d6e"/><stop offset=".22" stop-color="#c6cdb0"/><stop offset=".4" stop-color="#a9b395"/><stop offset=".85" stop-color="#48513b"/><stop offset="1" stop-color="#5f6d53"/>
  </linearGradient>
  <linearGradient id="${prefix}brass" x2=".2" y2="1">
   <stop stop-color="#fff5bd"/><stop offset=".28" stop-color="#ffc263" stop-opacity=".8"/><stop offset="1" stop-color="#e6ae4c" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="${prefix}foot" x2=".75" y2=".8">
   <stop stop-color="#d1d9c0"/><stop offset=".6" stop-color="#98a385"/><stop offset="1" stop-color="#717d5f"/>
  </linearGradient>
  <radialGradient id="${prefix}light">
   <stop stop-color="#ffed95"/><stop offset=".46" stop-color="#ffc657" stop-opacity=".88"/><stop offset="1" stop-color="#efae44" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="${prefix}shadow">
   <stop stop-color="#251c12" stop-opacity=".65"/><stop offset=".54" stop-color="#392b18" stop-opacity=".32"/><stop offset="1" stop-color="#433620" stop-opacity="0"/>
  </radialGradient>
  <path id="${prefix}body" d="M0 112a112 112 0 0 1 224 0v16q0 4-4 4H4q-4 0-4-4Z"/>
  <path id="${prefix}tube" d="M92 126h40V${y}c0 8-40 8-40 0Z"/>
 </defs>
 <g class="luna-lit">
  <ellipse cx="112" cy="158" rx="211" ry="135" fill="url(#${prefix}light)" opacity=".87"/>
  <ellipse cx="112" cy="${y}" rx="229" ry="${side?31:52}" fill="url(#${prefix}light)"/>
 </g>
 <ellipse cx="128" cy="${y+11}" rx="112" ry="${side?9:32}" fill="url(#${prefix}shadow)"/>
 <ellipse cx="112" cy="${y+6}" rx="85" ry="${foot+2}" fill="url(#${prefix}shadow)"/>
 <ellipse cx="112" cy="${y+5.7}" rx="79" ry="${foot}" fill="#422e1c" opacity=".67"/>
 <g class="luna-metal">
  <path d="M32 ${y}h160v5a80 ${foot} 0 0 1-160 0Z" fill="url(#${prefix}stem)"/>
  <ellipse cx="112" cy="${y}" rx="80" ry="${foot}" fill="url(#${prefix}foot)"/>
  <ellipse class="luna-lit" cx="112" cy="${y}" rx="80" ry="${foot}" fill="url(#${prefix}brass)"/>
  <ellipse cx="119" cy="${y+3}" rx="40" ry="${foot*.7}" fill="url(#${prefix}shadow)"/>
  <use href="#${prefix}tube" fill="url(#${prefix}stem)"/>
  <use href="#${prefix}tube" class="luna-lit" fill="url(#${prefix}brass)"/>
  <use href="#${prefix}body" fill="url(#${prefix}dome)"/>
  <path d="M.4 112A111.6 111.6 0 0 1 180 23.5" fill="none" stroke="#fffcdf" opacity=".28"/>
  <path d="M2 130H222" stroke="#444d36" stroke-opacity=".28" stroke-width="2"/>
  <path d="M5 132H219" class="luna-lit" stroke="#fffbdb" stroke-width="3" stroke-linecap="round"/>
 </g>`;
}
function lunaFurniture(i){
 if(i===0)return `<path d="M68 380h44l-8 111H71Zm512 0h47l-4 111h-37Z" fill="url(#oak-dark)"/>
  <rect x="104" y="383" width="485" height="39" rx="2" fill="url(#oak-dark)"/>
  <g transform="translate(536 220)">
   <path d="M12 77 3 5l3-5 4 4 12 79ZM44 77 52 5h7L51 77Z" fill="#576749"/>
   <path d="M29 70 23 14h7l5 56ZM47 84 78 15l6 3-30 69Z" fill="#a46f40"/>
   <path d="M-4 55H67L60 145h-57Z" fill="url(#luna-clay)"/><path d="M-3 61h69" stroke="#f7f0de" stroke-width="3"/>
  </g>
  <g transform="translate(352 372)">
   <path d="M0-6h133q11 8 22 0h133v6H0Z" fill="#5c694a"/>
   <path d="M3-29Q84-45 144-14Q196-44 285-30V-5H153q-10 8-18 0H3Z" fill="url(#luna-paper)"/>
   <path d="M144-14V-1M3-23Q90-39 144-11Q205-40 285-23M3-14Q83-28 144-7Q206-33 285-16" stroke="#aa977c" opacity=".65" fill="none"/>
   <path d="M6-30Q79-49 144-16Q214-48 283-30" stroke="#fffbef" stroke-width="4" fill="none"/>
   <path d="M200-28l12-3 4 19-6-3-6 6Z" fill="#b06342"/>
  </g>`;
 if(i===1)return `<rect x="442" y="63" width="418" height="430" rx="34" fill="url(#luna-clay)"/>
  <path d="M452 264C474 198 507 106 562 113Q635 139 739 108L793 272Z" fill="url(#luna-paper)" stroke="#d0c4ae" stroke-width="2"/>
  <path d="M468 247Q501 126 558 121Q657 145 748 112M474 231q43-25 79-21M519 152l60 39" fill="none" stroke="#dacdb6" stroke-width="3"/>
  <path d="M425 492V300q0-67 95-68Q642 226 737 250V492" fill="url(#luna-linen)"/>
  <path d="M492 492Q468 265 520 232L675 227Q592 233 630 492" fill="url(#luna-paper)"/>
  <path d="M500 492q-23-211 26-259M606 492q-26-212 19-258" stroke="#c7baa3" fill="none" stroke-width="3"/>
  <rect x="36" y="379" width="344" height="126" rx="3" fill="url(#oak-dark)"/>
  <rect x="44" y="389" width="328" height="83" rx="4" fill="url(#luna-oak)"/>
  <circle cx="209" cy="436" r="13" fill="#6f492f" opacity=".45"/><circle cx="208" cy="432" r="12" fill="url(#luna-clay)"/>`;
 return `<rect x="461" y="69" width="422" height="418" rx="65" fill="url(#luna-linen)"/>
  <path d="M539 261Q626 179 728 227V421H539Z" fill="#686c54"/>
  <path d="M542 230Q577 213 620 110L731 149V312Z" fill="url(#luna-paper)"/>
  <path d="M626 117q-1 29 49 71M583 203q47-2 58 15" fill="none" stroke="#ded1b9" stroke-width="4"/>
  <rect x="491" y="270" width="329" height="105" rx="35" fill="url(#luna-linen)"/>
  <rect x="467" y="367" width="319" height="72" rx="12" fill="url(#luna-linen)"/>
  <rect x="410" y="203" width="132" height="236" rx="30" fill="url(#luna-linen)"/>
  <rect x="422" y="216" width="108" height="211" rx="26" stroke="#e1dec1" opacity=".62" stroke-width="2" fill="none"/>
  <path d="M441 439h29l-4 61h-26Z" fill="url(#oak-dark)"/>
  <path d="M150 389h116l26 109H126Z" fill="url(#oak-dark)"/>`;
}
function lunaPlan(i){
 const x=[40,28,48][i],w=[640,360,320][i];
 const grad=(id,stops,end='x2=".87" y2=".26"')=>`<linearGradient id="${id}" ${end}>${stops.map((c,n)=>`<stop offset="${n/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 return `<div class="luna-plan" role="img" aria-label="${['书桌与一本摊开的书','床头柜与枕头','边几与一把扶手椅'][i]}。灯罩直径 28 厘米，底座直径 20 厘米，灯高 36 厘米。">
  <svg viewBox="0 0 720 480" aria-hidden="true"><defs>
   ${grad('luna-paper',['#fffdf5','#efe8d9','#d6cab7','#f4eee1'],'x2=".16" y2="1"')}
   ${grad('luna-linen',['#c7c9a8','#929b79','#777f60','#adb291','#6b7358'])}
   ${grad('luna-clay',['#bda489','#e6d2b9','#dbc7ac','#af947b'])}
   ${grad('luna-oak',['#e3c19a','#d7b58a','#bd976a','#d0a879'])}
   ${grad('oak-dark',['#b38d62','#876443','#986e4d','#aa8962'],'x2=".03" y2=".99"')}
  </defs>${lunaFurniture(i)}
  <rect x="${x}" y="371" width="${w}" height="18" rx="5" fill="url(#luna-oak)"/>
  <path d="M${x+5} 373h${w-10}" stroke="#f4d7af" stroke-width="2"/>
  <path d="M${x+4} 378q${w/4}-2 ${w/2} 2t${w/2-8}-2M${x+8} 385q${w/4}-6 ${w/2} 0" stroke="#996a4e" stroke-opacity=".28" fill="none"/>
  <g transform="translate(96 84)">${lunaObject('lunaScale',true)}</g>
  <g stroke="#45533e" fill="none" stroke-width="1.5">
   <path d="M96 86V62m0 12H320m0-12v24M86 84H48m12 0v288M48 372h38M275 362l36-53h72"/>
   <circle cx="275" cy="362" r="3" fill="#45533e"/>
  </g>
  </svg>
  <span class="luna-width">Ø 28 cm</span><span class="luna-height">36 cm</span><span class="luna-foot">Ø 20 cm</span></div>`;
}
defineInstance('nordic',{
 title:'Luna 桌灯产品介绍与摆放指南',icon:'LampDesk',tip:'点灯罩开关，拖动滑杆试光。切换房间，比较尺寸图上的摆放余量，分别记住合适的亮度。',
 typeSamples:['.luna-guide p','.luna-room small'],
 spaces:[
  ['书桌阅读','书桌宽 80 cm','摊开的书宽 36 cm，和灯罩并排后还余 16 cm。右手写字时，把灯摆在左侧，手影就能避开笔尖。'],
  ['床边夜灯','床头柜宽 45 cm','灯摆在柜面中央时，灯罩两边各余 8.5 cm。躺下试试，若能看见灯芯，就把灯往远离枕头的一侧挪一点。'],
  ['客厅小憩','边几直径 40 cm','灯放在圆心时，灯罩离桌沿还有 6 cm。把边几靠近扶手，坐下时让暖光落在膝上的书页。']
 ],
 start:()=>({place:0,light:80,trial:null,last:[80,22,55],settings:[null,null,null]}),
 adopt(s,mini){
  if(mini.level!=null){s.trial=s.light=mini.level;s.last[s.place]=mini.lastLight||80}
 },
 memo(s){
  const saved=s.settings[s.place];
  return saved===s.light?ic('Check')+' 已记住':saved==null?'记住亮度':'更新亮度';
 },
 render(s){
  const on=s.light>0,[scene,width,tip]=this.spaces[s.place];
  return `<div class="luna-room" data-place="${s.place}" style="--light:${s.light/100}">
   <div class="case-row"><small>半月台灯　/　苔绿哑光铝</small>${action('power',ic('Power'),on,'','台灯开关')}</div>
   <div class="luna-title"><h2>Luna.</h2><em>Table Lamp</em></div>
   ${action('lamp',`<svg viewBox="0 0 224 288" aria-hidden="true">${lunaObject('lunaHero')}</svg>`,on,'luna-lamp','半月台灯')}
   <div class="luna-level"><output>${s.light}%</output><p>${scene}</p></div></div>
   <div class="luna-shelf"><div class="case-wrap" role="group" aria-label="摆放位置">${choices(['书桌','床边','客厅'],s.place,'place')}</div>
    <label class="case-row">${ic('SunDim')}${slider('light','台灯亮度',s.light)}${ic('Sun')}</label>
    ${action('save',this.memo(s),null,'luna-save')}</div>
   <section class="luna-guide" style="--light:${s.light/100}">
    ${lunaPlan(s.place)}
    <div><small>摆放指南</small><h3>${width}</h3><p>${tip}</p><p>半月形铝罩把光收在下方，灯座周围最亮，往外逐渐柔和。</p></div>
   </section>`;
 },
 act(s,op,n){
  if(op==='power'||op==='lamp')s.light=s.light?0:s.last[s.place];
  if(op==='place'&&s.place!==n){s.place=n;s.light=s.settings[n]??s.trial??[80,22,55][n]}
  if(op==='save')s.settings[s.place]=s.light;
  if(s.light)s.last[s.place]=s.light;
 },
 adjust(s,key,v,root){
  s.trial=s.light=v;if(v)s.last[s.place]=v;
  $$('.luna-room,.luna-guide',root).forEach(el=>el.style.setProperty('--light',v/100));
  $('output',root).textContent=v+'%';
  $$('[data-choice=power],[data-choice=lamp]',root).forEach(b=>b.setAttribute('aria-pressed',v>0));
  $('.luna-save',root).innerHTML=this.memo(s);
 }
});

// Instance: organic
function teaSprig(tea){
 // Keep the veins on the same axis as the curved midrib, including the narrow upper leaves.
 const leaves=[
  [57.6,186,17,146,13],[60,172,145,138,18],[65.5,146,10,84,19],[73.1,119,140,74,15],
  [82,96,35,38,15],[92.2,69,150,25,14],[94.45,60,78,3,13]
 ];
 const widths=[1,1.13,.79];
 return `<svg class="leaf-shoot" aria-hidden="true" viewBox="0 0 160 205" fill="none" stroke-linecap="round">
  <path d="M54 212Q63 138 82 96T94 35" stroke="currentColor" stroke-width="2.1"/>
  ${leaves.map(([x,y,u,v,w],j)=>{
   const length=Math.hypot(u-x,v-y),tilt=Math.atan2(v-y,u-x)*180/Math.PI+90;
   const veins=[16,29,43,57,70].map((h,k)=>{
    const r=[12,16,17,14,10][k];
    return `<path d="M-1 -${h}q-${r*.72} -4 -${r} -18M0 -${h+4}q${r*.75} -4 ${r} -17"/>`;
   }).join('');
   return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${w/20*widths[tea]} ${length/100})">
     <path d="M0 0C-18-19-39-54 0-100C11-69 39-47 0 0" fill="var(--paper,#faf8e3)"/>
     <path d="M0 0C-18-19-39-54 0-100C11-69 39-47 0 0" fill="currentColor" opacity="${[.68,.88,.78,.92,.82,.72,.89][j]}"/>
     <path d="M0 0Q-6-45 0-100C11-69 39-47 0 0" fill="#d5e49e" opacity=".2"/>
     <g stroke="#fffde3" opacity=".72"><path d="M0 0Q-6-45 0-95" stroke-width="1.7"/>${veins}</g>
   </g>`;
  }).join('')}
 </svg>`;
}
function leafBowl(i,whisk){
 const [rim,fill]=[['#40591f','#a7bb48'],['#77401a','#f4b65c'],['#738336','#d8d964']][i];
 const group=(n,draw)=>Array.from({length:n},(_,k)=>draw(k)).join('');
 return `<svg viewBox="0 0 350 315" class="leaf-bowl" aria-hidden="true"><defs>
  <linearGradient id="leaf-glaze" x2="1" y2=".22">
   <stop stop-color="#b4ae90"/><stop offset=".27" stop-color="#fff9dd"/><stop offset=".57" stop-color="#eee6cc"/><stop offset="1" stop-color="#bdb395"/>
  </linearGradient>
  <linearGradient id="leaf-inside" x2=".97" y2=".34">
   <stop stop-color="#9c9678"/><stop offset=".68" stop-color="#e9e0bf"/><stop offset="1" stop-color="#fffbeb"/>
  </linearGradient>
  <radialGradient id="leaf-brew" cx=".62" cy=".72" r=".86">
   <stop stop-color="${fill}"/><stop offset=".58" stop-color="${fill}"/><stop offset="1" stop-color="${rim}"/>
  </radialGradient>
  <linearGradient id="leaf-bamboo">
   <stop stop-color="#926330"/><stop offset=".26" stop-color="#f9db90"/><stop offset="1" stop-color="#b87b39"/>
  </linearGradient>
  <clipPath id="leaf-grooves"><path d="M42 155Q51 265 175 270Q301 267 308 155L300 167Q173 255 50 168Z"/></clipPath>
 </defs>
 <ellipse cx="187" cy="272" rx="121" ry="17" fill="#473e26" opacity=".16"/>
 <path d="M123 254v17q49 17 104 0v-17" fill="url(#leaf-glaze)" stroke="#aea58a"/>
 <path d="M42 155Q51 265 175 270Q301 267 308 155" fill="url(#leaf-glaze)"/>
 <g clip-path="url(#leaf-grooves)" fill="none" stroke="#766e55" stroke-width=".9" opacity=".45">
 ${group(29,j=>`<path d="M${15+j*11} 169q${(15-j)*.6} 64 ${(15-j)*5} 104"/>`)}
 </g>
 <ellipse cx="175" cy="153" rx="133" ry="62" fill="url(#leaf-inside)" stroke="#fffcf0" stroke-width="6"/>
 <ellipse cx="175" cy="168" rx="121" ry="43" fill="url(#leaf-brew)"/>
 ${i===0?`<g fill="#f9f9b2" opacity=".72">${group(72,k=>{
  const a=k*2.4,r=.99-(k%9)*.058;
  return `<circle cx="${(175+118*r*Math.cos(a)).toFixed(1)}" cy="${(168+40*r*Math.sin(a)).toFixed(1)}" r="${.7+k%5*.41}"/>`;
 })}</g>`:`<path d="M82 156Q96 140 148 137M158 136l7-.5M267 184l9-4" stroke="#fff6cd" opacity=".8" stroke-width="3" stroke-linecap="round" fill="none"/>`}
 ${whisk?`<g transform="rotate(23 179 154)">
  <g class="leaf-whisk">
   <path d="M153 17q25 6 52 0l-2 74q-23 6-48 0Z" fill="url(#leaf-bamboo)"/>
   <ellipse cx="179" cy="17" rx="26" ry="6" fill="#a17a4b" stroke="#f8de98" stroke-width="4"/>
   <path d="M153 68q25 6 51 0" stroke="#d19b53" stroke-width="5" fill="none"/>
   ${group(19,k=>`<path d="M${155+k*2.6} 89Q${154+k*2.8} 101 ${141+k*4.2} 122T${130+k*5.35} ${156+k%4*3}" stroke="${['#ae7637','#f8d888','#d3a054'][k%3]}" fill="none" stroke-width="3.5" stroke-linecap="round"/>`)}
   <path d="M154 91q25 5 50 0m-48-6q23 5 46 0" stroke="#503828" stroke-width="3.5" fill="none"/>
  </g></g>
  <path d="M109 156q-43 30 43 30q82 0 73-24M133 174q38 12 73-1" stroke="#f2f4af" stroke-width="2.5" fill="none" stroke-linecap="round"/>`:`<path d="M127 103c23-31-27-40-2-67m44 59c34-34-30-51 6-87m35 95c28-26-14-38 7-61" stroke="currentColor" stroke-width="3" opacity=".48" stroke-linecap="round" fill="none"/>`}
 </svg>`;
}
defineInstance('organic',{
 title:'Leaf ＆ Co. · 按人数备茶与冲泡指南',icon:'Leaf',tip:'选茶和人数后照配方备茶。乌龙、煎茶从注水开始倒计时，想喝淡些可以提前出汤。抹茶按图筛粉、点拂。',
 typeSamples:['.leaf-step p','.leaf-flavor'],
 teas:[
  ['Matcha','抹茶','海苔与奶香',2,75,0],
  ['Oolong','乌龙','桂花与蜜香',5,95,45],
  ['Sencha','煎茶','嫩叶与鲜甜',3,70,60]
 ],
 start:()=>({i:0,cup:0,stage:'prep',until:0}),
 adopt(s,mini){
  if(s.i!==mini.n&&mini.n!=null){s.i=mini.n;s.stage='prep';s.until=0}
 },
 clock(s){
  const left=Math.max(0,Math.ceil((s.until-Date.now())/1000));
  return [Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':');
 },
 art(s){
  if(s.stage==='prep')return teaSprig(s.i)+action('cycle','<span>换一款茶叶</span>',null,'leaf-sprig');
  if(s.stage==='steep')return `<div class="leaf-wait" aria-hidden="true">${teaSprig(s.i)}</div><div class="leaf-time">
   <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="95"/>
    <circle cx="100" cy="100" r="95" pathLength="100" class="leaf-remaining" transform="rotate(-90 100 100)"/></svg>
   <span>距离出汤</span><b role="timer" class="leaf-clock">${this.clock(s)}</b>
  </div>`;
  return leafBowl(s.i,s.stage==='whisk');
 },
 instructions(s){
  const n=s.cup+1,seconds=this.teas[s.i][5];
  if(s.stage==='prep'){
   if(s.i===0)return ['筛粉调糊',(n===1?'温碗后擦干，':'每人备一只干茶碗，')+'每碗筛入 2 g 抹茶粉，加 20 ml 水调成糊。','brew','开始点拂'];
   return ['温壶，投茶',s.i===1?'温壶后倒掉余水，放入乌龙，沿壶壁注水。':'温壶后倒掉余水，把煎茶铺在壶底，沿壶壁缓缓注水。','brew','已注水，计时 '+seconds+' 秒'];
  }
  if(s.stage==='whisk')return ['茶筅点拂','每碗再加 80 ml 水。手腕带动茶筅，沿 W 形快打，细泡浮起后轻提。','finish','点拂完成'];
  if(s.stage==='steep')return ['静候茶叶舒展',s.i===1?'先备好滤网和茶杯。想尝清淡些的桂花香，可以提前出汤。':'让嫩叶在壶底慢慢舒展。留意茶汤颜色，转成浅黄绿时可以先尝一口。','early','提前出汤'];
  const pour=n===1?'把茶汤滤入杯中，沥尽壶里的余水。':'轮流往每只杯里倒一点，分几次倒完，浓淡更均匀。';
  return [!s.i?'抹茶已点好':s.stage==='early'?'已提前出汤':'时间到，请出汤',!s.i?'趁泡沫细密时，连同茶汤一起小口啜饮。':pour,'again','重新冲泡'];
 },
 render(s){
  if(s.until&&Date.now()>=s.until){s.stage='done';s.until=0}
  const [en,cn,taste,g,temp]=this.teas[s.i],n=s.cup+1;
  const [heading,body,op,label]=this.instructions(s),busy=s.stage==='steep'||s.stage==='whisk';
  const options=(key,values,current)=>values.map((v,k)=>action(key+':'+k,v,k===current,'','',busy)).join('');
  return `<div class="leaf-page" data-tea="${s.i}" data-step="${s.stage}">
   <header><span>${ic('Leaf')} Leaf &amp; Co.</span>
    <div class="leaf-kinds" role="group" aria-label="茶种">${options('tea',this.teas.map(t=>t[1]),s.i)}</div>
   </header>
   <div class="leaf-title"><h2>${en}</h2><p class="leaf-flavor">${cn} · ${taste}</p></div>
   <div class="leaf-recipe">
    <div class="leaf-guests" role="group" aria-label="人数">${options('cup',['一人','两人','三人'],s.cup)}</div>
    <dl>${[[s.i?'茶叶':'茶粉',g*n,'g'],['用水',n*100,'ml'],['水温',temp,'°C']].map(([k,v,u])=>`<div><dt>${k}</dt><dd>${v} <span>${u}</span></dd></div>`).join('')}</dl>
   </div>
   <div class="leaf-art">${this.art(s)}</div>
   <section class="leaf-step">
    <div role="status"><h3>${heading}</h3><p>${body}</p></div>
    <div class="leaf-actions">${action(op,label,null,'leaf-main')}${busy?action('again','重新备茶'):''}</div>
   </section>
  </div>`;
 },
 act(s,op,k){
  if(op==='cycle'||op==='tea'||op==='cup'||op==='again'){
   if(op==='cycle')s.i=(s.i+1)%this.teas.length;
   if(op==='tea')s.i=k;
   if(op==='cup')s.cup=k;
   s.stage='prep';s.until=0;
   if(op==='again')return 'brew';
  }
  if(op==='brew'){
   if(!s.i){s.stage='whisk';return 'finish'}
   s.stage='steep';s.until=Date.now()+this.teas[s.i][5]*1000;
   return 'early';
  }
  if(op==='finish'||op==='early'){
   s.stage=op==='early'&&s.until>Date.now()?'early':'done';s.until=0;
   return 'again';
  }
 },
 bind(s,root){
  let timer;
  const tick=()=>{
   clearTimeout(timer);
   if(!s.until||!root.isConnected||document.hidden)return;
   const left=s.until-Date.now();
   if(left<=0){
    const focus=root.contains(document.activeElement);
    root.innerHTML=this.render(s);
    if(typeof syncAnnotations==='function')syncAnnotations();
    if(focus)$('[data-choice=again]',root).focus({preventScroll:true});
    return;
   }
   $('.leaf-clock',root).textContent=this.clock(s);
   $('.leaf-remaining',root).style.strokeDashoffset=100*(1-left/(1000*this.teas[s.i][5]));
   timer=setTimeout(tick,1+(left-1)%1000);
  };
  const refresh=e=>{
   if(!e.target.closest('[data-choice]'))return;
   tick();
   const control=document.activeElement;
   if(root.contains(control))control.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  const pause=()=>clearTimeout(timer);
  root.addEventListener('click',refresh);
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',tick);
  tick();
  return ()=>{
   pause();
   root.removeEventListener('click',refresh);
   document.removeEventListener('visibilitychange',tick);
   window.removeEventListener('pagehide',pause);
   window.removeEventListener('pageshow',tick);
  };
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
   <div class="cup-spec"><span>深海蓝 · 釉面陶瓷 · 310 ml</span><small>LOOP–02</small></div>
   <div class="cup-index case-wrap">${choices(['设计手记','釉色与烧制','日常养护'],s.page,'page')}</div>
   <p class="cup-copy">${['杯耳留出一指的余量。拿起时，拇指恰好贴着杯沿，掌心能感到温热。','蓝釉在弧面上慢慢流淌。靠近杯底的颜色更深，每只杯子的积釉都略有不同。','初次使用前用温水清洗。茶渍可浸泡后用软海绵擦去，倒扣晾干再收起。'][s.page]}</p>
   <div class="cup-list case-row"><div class="case-row">${action('less',ic('Minus'),null,'','减少一件',s.qty===1)}<output>${s.qty}</output>${action('more',ic('Plus'),null,'','增加一件',s.qty===9)}</div>
    ${action('save',s.saved===s.qty?'移出清单':(s.saved?'更新清单':'加入清单')+'　¥'+s.qty*98,null,'cup-save')}</div>
   <div class="cup-receipt" role="status">${s.saved?'备忘清单　圆耳咖啡杯 × '+s.saved+'　　¥ '+s.saved*98:s.removed?'已从清单移出':''}</div></article>`;
 },
 act(s,op,n){
  if(op==='zoom')s.zoom=!s.zoom;
  if(op==='page')s.page=n;
  if(op==='more')s.qty++;
  if(op==='less')s.qty--;
  if(op==='save'){s.saved=s.saved===s.qty?0:s.qty;s.removed=!s.saved}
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

// Instance: risograph|travel
// All paths, pointers and detail crops use the 768 × 512 tea garden in travel's lower right.
const hillNotes=[
 {name:'茶垄',tag:'茶垄随坡弯转',x:128,y:155,link:'M128 155V215L221 288',cx:221,cy:288,
  note:'从左边的暗坡往右看。茶垄的亮边先向上弯，越过坡肩又慢慢放平。垄间的阴影把弧线一一分开。'},
 {name:'步道',tag:'步道在谷口折返',x:422,y:214,link:'M422 214V281L420 326',cx:420,cy:326,
  note:'白色小径从茶树后面露出来，向左一拐，又贴着坡脚往右走。路面越收越窄，最后只剩一条亮线。'},
 {name:'独树',tag:'独树与斜坡',x:683,y:225,link:'M683 225H663L626 168',cx:626,cy:168,
  note:'茶垄斜过树脚，树干近乎竖直。沿着分叉往上看，左侧树冠叠在暗山上，右边的枝条透出白雾。'}
];
const hillPlates=['叠印','蓝版','红版','原图'];
function hillDrawing(){
 // The dotted strip follows the far ridge. Leave gaps where the path passes behind the near hill.
 const skyline='M-6 83Q39 66 72 73T143 82Q207 73 255 70T311 55Q331 49 370 58T454 73Q488 74 530 88';
 const dots=Array.from({length:7},(_,i)=>`<path transform="translate(0 ${i*6})" stroke-width="${3.6-i*.38}" d="${skyline}"/>`).join('');
 return `<svg class="hill-ink" viewBox="0 0 768 512" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">
  <g stroke-dasharray=".1 5.9">${dots}</g>
  <path stroke-width="1.8" stroke-dasharray="6 5" d="M0 126Q51 114 172 137T345 176L435 211M0 190Q54 168 157 199C282 232 420 279 496 279M514 282Q642 272 768 230"/>
  <g class="hill-row" stroke-width="2.65">
   <path d="M0 272C69 251 134 218 204 226Q240 229 293 246M70 337C181 293 250 264 348 284M141 350C229 319 305 269 418 295M187 363C257 345 305 303 422 315M229 376C293 356 347 329 407 340"/>
   <path d="M0 415C141 400 244 378 394 351S621 298 768 271M0 444C74 417 189 406 337 371S569 332 768 291M0 463C110 431 213 423 342 389S571 345 768 318M0 493Q81 457 259 438C380 423 496 362 768 347"/>
   <path stroke-width="1.7" d="M0 310Q111 329 237 378M92 328C194 292 244 269 319 277M119 344Q186 317 221 302T348 279M170 359Q242 335 284 314T396 300M237 368Q354 314 403 330M58 440Q144 417 222 406M282 403Q441 346 579 339M15 473Q106 443 233 429M307 436C421 416 508 364 717 359M537 315Q581 303 621 287M639 280L768 245M640 289L768 256"/>
  </g>
  <g class="hill-way">
   <path fill="currentColor" d="M441 340C433 337 422 330 428 324Q433 318 452 314L513 301Q456 309 428 318C414 322 409 326 416 330L431 343Z"/>
   <path stroke-width="3.4" d="M425 321C441 315 475 309 511 301S540 285 560 281"/>
   <path stroke-width="1.7" stroke-dasharray="3 5" d="M437 346Q364 368 267 384T180 380Q166 378 119 397"/>
  </g>
  <g class="hill-tree">
   <path fill="currentColor" d="M626 318Q626 275 623 250Q626 203 618 145L626 175L636 159Q626 189 629 223Q627 264 634 316Z"/>
   <path stroke-width="2.85" d="M624 173Q620 117 607 98T597 65M628 195Q638 177 651 138T679 98Q695 91 713 78M623 199Q601 174 596 146T554 92"/>
   <path stroke-width="1.8" d="M606 176Q589 158 571 164L516 177M590 166Q573 157 558 161M625 249Q617 225 600 212M588 124Q553 115 534 122L501 129M606 93Q572 79 546 96L519 109M627 179Q627 129 644 111T677 83M650 140Q683 132 704 145T750 166M655 129Q679 94 720 109L736 110M594 81Q601 69 595 44M618 134Q630 103 622 83T619 44M554 120L535 110M622 194Q596 173 562 190M636 174L655 158"/>
   <path stroke-width="2.7" stroke-dasharray=".1 5" d="M500 125Q496 106 525 100Q500 82 563 78Q551 55 582 47T633 37Q657 43 652 59Q691 47 710 65Q739 70 738 106Q741 116 717 123Q754 133 757 172L697 156Q667 152 684 195L631 207Q590 204 576 226Q546 197 576 172L517 186Q510 158 555 133Z"/>
  </g>
 </svg>`;
}
function hillPrint(mode){
 return `<span class="hill-print" data-plate="${mode}"><span class="hill-base"></span>${mode===0||mode===2?hillDrawing():''}</span>`;
}
defineInstance('risograph',{
 title:'山形 · 茶园景观图解',icon:'Mountain',tip:'点图中编号，在局部放大图里对照原图和不同印版。收藏后从收藏夹回到同一处和同一版。',
 typeSamples:['.hill-note p','.hill-caption small'],
 start:()=>({spot:0,plate:0,saved:[],shelf:false}),
 adopt(s,m){
  if(!m.n&&!m.active&&!m.local)return;
  s.spot=m.n%hillNotes.length;
  s.plate=m.local?.ink?0:1;
  s.shelf=false;
 },
 render(s){
  const {spot,plate,saved,shelf}=s,loc=hillNotes[spot],index=spot*4+plate,kept=saved.includes(index);
  const picture=hillPrint(plate);
  const modes=hillPlates.map((label,i)=>action('plate:'+i,'<i aria-hidden="true"></i>'+label,i===plate)).join('');
  // The whole slope, path or tree is a touch target. The numbered key stays clear of its detail.
  const edges=[0,310,536,768];
  const pins=hillNotes.map(({x,y,name},i)=>{
   const start=edges[i],width=edges[i+1]-start;
   const mark=`<b style="left:${(x-start)/width*100}%;top:${y/512*100}%">0${i+1}</b>`;
   return `<span style="left:${start/768*100}%;width:${width/768*100}%">${action('spot:'+i,mark,i===spot,'','0'+(i+1)+' 观察'+name)}</span>`;
  }).join('');
  const bookmarks=saved.map(key=>{
   const i=Math.floor(key/4),label='0'+(i+1)+'　'+hillNotes[i].name+' · '+hillPlates[key%4];
   return `<div>${action('return:'+key,label+ic('ArrowUpRight'),key===index,'','回看'+label)}${action('remove:'+key,ic('X'),null,'','移除'+label)}</div>`;
  }).join('');
  return `<header class="hill-head">
   <h2>山形</h2><div class="hill-caption"><b>茶园景观图解</b><small>江南丘陵　07:15</small></div>
   <div class="hill-file"><button type="button" data-choice="shelf" aria-expanded="${shelf}">${ic('Bookmark',saved.length?'filled':'')}收藏夹 ${saved.length}</button>
    ${shelf?'<div class="hill-bookmarks" role="group" aria-label="收藏的图版">'+(bookmarks||'<p>还没有收藏。选好局部和印版，点「收藏此处」。</p>')+'</div>':''}
   </div>
  </header>
  <div class="hill-main">
   <div class="hill-scene" role="group" aria-label="茶山全景，${hillPlates[plate]}。左坡茶垄、谷间步道与右坡独树。">
    ${picture}
    <svg class="hill-link" viewBox="0 0 768 512" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
     <path d="${loc.link}"/><circle cx="${loc.cx}" cy="${loc.cy}" r="7"/>
    </svg>
    ${pins}
   </div>
   <div role="group" class="hill-modes" aria-label="图版">${modes}</div>
   <section class="hill-note" aria-live="polite">
    <div class="hill-closeup" aria-hidden="true" style="--crop-x:${loc.cx/768*100}%;--crop-y:${loc.cy/512*100}%">${picture}</div>
    <h3><span>0${spot+1}</span> ${loc.name}</h3>
    <p>${loc.note}</p>
   </section>
   <div class="hill-foot">
    ${action('save',ic('Bookmark',kept?'filled':'')+(kept?'已收藏':'收藏此处'),kept,'hill-save',(kept?'取消收藏':'收藏')+loc.name+' · '+hillPlates[plate])}
    ${action('prev',ic('ArrowLeft'),null,'','上一处')+action('next',ic('ArrowRight'),null,'','下一处')}
   </div>
  </div>`;
 },
 act(s,op,i,root){
  s.shelf=op==='shelf'?!s.shelf:op==='remove';
  if(op==='spot')s.spot=i;
  if(op==='plate')s.plate=i;
  if(op==='prev'||op==='next')s.spot=(s.spot+hillNotes.length+(op==='next'?1:-1))%hillNotes.length;
  if(op==='save')toggleChoice(s.saved,s.spot*4+s.plate);
  if(op==='return'){s.spot=Math.floor(i/4);s.plate=i%4;return 'spot:'+s.spot}
  if(op==='remove'){
   const n=s.saved.indexOf(i),top=root.querySelector('.hill-bookmarks').scrollTop;
   s.saved.splice(n,1);
   // The shared renderer replaces the list and focuses the next key without scrolling.
   queueMicrotask(()=>{
    const list=root.querySelector('.hill-bookmarks'),focused=document.activeElement;
    if(!list?.contains(focused))return;
    list.scrollTop=top;
    focused.scrollIntoView({block:'nearest',behavior:'instant'});
   });
   return s.saved.length?'remove:'+s.saved[Math.min(n,s.saved.length-1)]:'shelf';
  }
 },
 key(s,e,root){
  if(s.shelf&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();root.querySelector('[data-choice=shelf]').click();return true;
  }
  const key=e.target.dataset.choice?.split(':')[0];
  if(!['plate','spot'].includes(key)||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  const count=key==='plate'?hillPlates.length:hillNotes.length;
  const to={Home:0,End:count-1,ArrowLeft:(s[key]+count-1)%count,ArrowRight:(s[key]+1)%count};
  root.querySelector('[data-choice="'+key+':'+to[e.key]+'"]').click();return true;
 },
 bind(s,root){
  function dismiss(e){
   if(!s.shelf||root.querySelector('.hill-file').contains(e.target))return;
   s.shelf=false;
   root.querySelector('[data-choice=shelf]').setAttribute('aria-expanded','false');
   root.querySelector('.hill-bookmarks')?.remove();
  }
  document.addEventListener('pointerdown',dismiss);
  document.addEventListener('focusin',dismiss);
  return ()=>{
   document.removeEventListener('pointerdown',dismiss);
   document.removeEventListener('focusin',dismiss);
  };
 }
});

// Instance: romance|travel habitat
defineInstance('romance',{
title:'手写明信片',icon:'Mail',tip:'换一张旅行照片，翻到背面写几句话，再盖上邮戳。文字只保留在本次体验中。',
 places:[['Riviera','地中海岸',1,'MED'],['Terra','沙漠之城',2,'TERRA'],['Verdant','江南丘陵',3,'CHN'],['Still','京都北山',12,'JPN'],['Afterglow','上海街角',14,'SHA'],['Alpine','多洛米蒂',0,'ITA']],
 greetings:['见字如面，\n从海边寄一阵风。','日落之前，\n沙丘染上了金色。','雨刚停，\n茶山还披着薄雾。','山里好静，\n听得见松针落下。','在街角，\n等你一起看晚霞。','越过雪线，\n天光近在手边。'],
 start(){return {i:0,back:false,cards:this.greetings.map(ink=>({ink,sealed:false}))}},
 adopt(s,mini){
  s.i=mini.n;s.back=!!mini.local?.back;
 },
 dates:['07·20','08·16','04·26','06·10','09·12','11·28'],
 mark(i,sealed){
  return `<span class="letter-stamp" data-sealed="${sealed}"><span>${sealed?'已盖戳':'POSTE'}</span><b>${this.dates[i]}</b>${this.places[i][3]}</span>`;
 },
 render(s){
  const [place,location,photo]=this.places[s.i],{ink,sealed}=s.cards[s.i];
  const stamp=this.mark(s.i,sealed);
  return `<header class="letter-nav">${action('prev',ic('ArrowLeft')+'上一张',null,'','上一张明信片')}<small aria-live="polite"><span>POSTCARD</span> 0${s.i+1} / 06</small>${action('next','下一张'+ic('ArrowRight'),null,'','下一张明信片')}</header>
   <div class="letter-paper ${s.back?'letter-back':''}">
    ${s.back?`<textarea rows="5" maxlength="80" placeholder="写几句话…" aria-label="明信片寄语" data-adjust="ink">${esc(ink).replace(/^\n/,'\n\n')}</textarea>
     <div class="letter-margin">${stamp}<span>${location}</span><span class="letter-count">${ink.length} / 80</span></div>`:action('flip',artwork(photo,'',true)+stamp,null,'letter-image','翻看背面，'+location)}
    <div class="letter-signature"><h2>${place}</h2>${s.back?'':'<p>'+esc(ink.trim().replace(/\s*\n\s*/g,' '))+'</p>'}</div>
   </div>
   <div class="letter-tools case-row">${action('flip',s.back?'看正面':'翻面写寄语')}${s.back?action('seal',sealed?'揭开邮戳':'盖上邮戳',sealed):'<p aria-live="polite">'+(sealed?'已盖戳 · ':'')+location+'</p>'}</div>`;
 },
 act(s,op,n,root){
  if(op==='next'||op==='prev'){s.i=(s.i+(op==='prev'?5:1))%6;s.back=false}
  if(op==='flip')s.back=!s.back;
  if(op==='seal'){
   const card=s.cards[s.i];card.sealed=!card.sealed;
   if(card.sealed)s.back=false;
  }
  if(root&&!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(()=>{
   if(!root.isConnected)return;
   if(op==='seal'&&!s.back)$('.letter-stamp',root).animate({scale:[1.32,.94,1],opacity:[.25,1,1]},{duration:230,easing:'ease-out'});
   if(op==='flip')$('.letter-paper',root).animate({rotate:['y '+(s.back?-42:42)+'deg','y 0deg'],opacity:[.5,1]},{duration:240,easing:'ease-out'});
  });
  if(op==='flip'&&s.back)return 'ink';
  if(op==='seal'&&!s.back)return 'flip';
 },
 adjust(s,k,value,root){
  const card=s.cards[s.i];
  card.ink=value;
  $('.letter-count',root).textContent=value.length+' / 80';
  if(!card.sealed)return;
  card.sealed=false;
  $('.letter-stamp',root).outerHTML=this.mark(s.i,false);
  const button=$('[data-choice=seal]',root);button.textContent='盖上邮戳';button.setAttribute('aria-pressed','false');
 }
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
  return `<div class="join-intro"><small>WELCOME / DAY 01</small><h2>${count===3?'准备就绪！':'你好，新同事'}</h2>
   <div class="join-progress"><div class="case-row"><strong>今日进度</strong><output>${count} / 3</output></div><div class="join-meter"><i style="width:${100*count/3}%"></i></div></div>
   ${quizArt('corporate-flat',0,count===3?'win':'')}</div>
   <div class="join-kit case-stack"><b>选择工作方式</b><div class="join-mode">${choices(['到办公室','远程办公'],s.mode,'mode')}</div>
    <div class="join-tasks">${tasks.map((t,i)=>action('check:'+i,ic(s.done.includes(t)?'CircleCheck':'Circle')+t,s.done.includes(t))).join('')}</div></div>`;
 },
 act(s,op,n){if(op==='mode')s.mode=n;else toggleChoice(s.done,['阅读团队手册',s.mode?'确认远程设备':'领取工位卡','约导师见面'][n])}
});

// Instance: duo
defineInstance('duo',{
 title:'看图学英语 · 水果与颜色',icon:'GraduationCap',tip:'点词片组句，点已选的词可以退回。检查后看解析，完成后可单独复习错题。',
 typeSamples:['.duo-prompt','.duo-word'],
 questions:[
  ['这是一个青苹果。','This is a green apple','apple is red This a green an','青苹果是 green apple，颜色放在水果前。'],
  ['那是一根黄香蕉。','That is a yellow banana','yellow a This banana is green That','黄香蕉是 yellow banana。'],
  ['这是两颗红樱桃。','These are two red cherries','red are cherry These two is cherries','两颗樱桃要用复数 cherries，搭配 are。'],
  ['我喜欢紫葡萄。','I like purple grapes','purple likes green grapes I like grape','泛指葡萄用复数 grapes。']
 ],
 start(first=0){
  const order=this.questions.map((_,i)=>(i+first)%this.questions.length);
  return {order,picked:[],results:[],checked:false,review:false};
 },
 adopt(s,m,view,index){Object.assign(s,this.start(index))},
 explain(i,picked){
  if(i===0&&picked.includes('an'))return 'green 的首音是辅音，前面用 a。';
  if(i===0&&picked.includes('red'))return '青苹果用 green，red 表示红色。';
  if(i===1&&picked.includes('This'))return 'That 表示「那」，This 表示「这」。';
  if(i===1&&picked.includes('green'))return '黄色是 yellow，绿色是 green。';
  if(i===3&&picked.includes('likes'))return '主语是 I 时，用 like 表示「喜欢」。';
  if(i===3&&picked.includes('green'))return '紫色是 purple，绿色是 green。';
  return this.questions[i][3];
 },
 fruit(i,mood){
  if(!i)return quizArt('duo',0,mood,true);
  const face=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="var(--pen)" fill="none" stroke-linecap="round">
    <path d="${mood==='win'?'M-40 0q9-19 18 0M22 0q9-19 18 0':'M-31-6V6M31-6V6'}" stroke-width="${mood==='win'?8:12}"/>
    <path d="${mood==='think'?'M-11 32Q0 21 13 27':'M-18 24Q0 49 18 24'}" stroke-width="7"/>
    <path d="M-53 18h12M41 18h12" stroke="#fff" opacity=".65" stroke-width="8"/></g>`;
  const shine=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0-23Q2-2 22 0Q2 3 0 23Q-3 2-22 0Q-2-2 0-23" fill="var(--signal)"/>`;
  let body;
  if(i===1){
   body=`<path d="M155 24l19-6 8 27c48 69-14 163-103 146-27-5-50-20-57-35q-4-9 7-9c73 9 129-31 135-99Z" fill="#ffb814"/>
    <path d="M155 24l19-6 8 27c20 84-64 172-158 111q-5-10 7-9c75 10 127-34 133-99Z" fill="#ffdc36"/>
    <path d="M152 19q-2-5 4-6l16-4q5-1 6 4l3 10-25 7zM33 147l-4 14q-17-8-8-14z" fill="#80522c"/>
    <path d="M141 107q24-24 26-47" stroke="#fff9d8" stroke-width="9" stroke-linecap="round"/>
    <g transform="rotate(-25 147 133)">${face(147,133,.66)}</g>${shine(55,83,.74)}${shine(205,161,.5)}`;
  }else if(i===2){
   const cherry=(x,y,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle})"><path fill="#ff4b55" d="M0-39C-76-73-69 48-9 48H9C68 48 76-72 0-39Z"/>
     <path d="M-40-13q3-15 18-16" stroke="#ffdfdf" stroke-width="7" stroke-linecap="round"/>${face(3,-5,.56)}</g>`;
   body=`<path d="M72 142Q125 83 128 19Q130 71 171 119" fill="none" stroke="#3d852d" stroke-width="9" stroke-linecap="round"/>
    <path fill="#61c825" d="M128 30Q70 9 41 48Q96 70 128 30Z"/>${cherry(168,128,9)}${cherry(73,150,-8)}${shine(207,61,.61)}${shine(25,94,.42)}`;
  }else{
   const grape=(x,y,fill)=>`<circle cx="${x}" cy="${y}" r="32" fill="${fill}"/>`;
   body=`<path d="M131 72q-11-32 10-52" fill="none" stroke="#448d28" stroke-width="10" stroke-linecap="round"/>
    <path fill="#70cd25" d="M127 46Q91-6 49 26Q78 73 127 46Z"/>
    ${grape(119,171,'#8150ce')}${grape(85,133,'#984be3')}${grape(153,133,'#984be3')}
    ${grape(55,88,'#ac60ed')}${grape(176,83,'#ac60ed')}${grape(116,75,'#b578f4')}${grape(117,113,'#b578f4')}
    <path d="M39 83q2-10 14-12M99 70q2-10 13-12" stroke="#f0deff" stroke-width="8" stroke-linecap="round"/>
    ${face(118,101,.82)}${shine(197,26,.61)}${shine(40,151,.48)}`;
  }
  const [accent,ink,shade]=[null,['#ffbb1b','#62390a','#f19508'],['#ff6556','#601e2a','#d62c44'],['#9855e0','#402475','#7435b3']][i];
  return `<svg class="lesson-art" viewBox="0 0 240 220" fill="none" aria-hidden="true" style="--signal:${accent};--pen:${ink};--fruit-shadow:${shade}">${body}</svg>`;
 },
 progress(s){
  const done=s.results.length,total=s.order.length;
  return `<div class="duo-progress" role="progressbar" aria-label="${s.review?'错题复习':'练习进度'}" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${total}">
   <div style="width:${done/total*100}%">${ic('Star','filled')}</div></div>`;
 },
 summary(s){
  const misses=s.results.filter(ok=>!ok).length;
  return `<div class="duo-task duo-summary">
   <div class="duo-scene">${ic('Trophy')}<div><h2>${s.review?'复习':'练习'}完成！</h2>
    <p class="duo-prompt">答对 ${s.order.length-misses} 道，共 ${s.order.length} 道</p></div></div>
   <div class="duo-bank">${s.order.map((n,i)=>`<div class="duo-item" data-ok="${s.results[i]}">
    <div class="duo-fruit" data-fruit="${n}">${this.fruit(n,s.results[i]?'win':'')}</div>
    <div><b class="duo-word" lang="en">${this.questions[n][1]}.</b><small>${this.questions[n][0]}</small></div>
    <span role="img" aria-label="${s.results[i]?'答对了':'待复习'}">${s.results[i]?ic('Check'):ic('X')}</span></div>`).join('')}</div>
   </div><div class="duo-foot"><div class="duo-actions">
    ${misses?action('restart','再练一次',null,'duo-clear')+action('review','复习错题',null,'duo-submit'):action('restart','再练一次',null,'duo-submit')}</div></div>`;
 },
 render(s){
  const index=s.order[s.results.length-Number(s.checked)];
  if(index==null)return this.progress(s)+this.summary(s);
  const [prompt,answer,bank]=this.questions[index],words=bank.split(' ');
  const ok=s.results.at(-1),mood=s.checked?ok?'win':'think':'';
  const feedback=s.checked?`<div role="status" class="duo-result" id="duo-result">
   <b>${ok?ic('Check'):ic('X')}${ok?'答对了！':'正确答案'} <span lang="en">${answer}.</span></b>
   <p>${this.explain(index,s.picked.map(i=>words[i]))}</p></div>`:'';
  return this.progress(s)+`<div class="duo-task">
   <h2>${s.review?'再用英语写一遍':'用英语写出这句话'}</h2>
   <div class="duo-scene"><div class="duo-fruit" data-fruit="${index}">${this.fruit(index,mood)}</div>
    <p class="duo-prompt">${prompt}</p></div>
   <div class="duo-answer${s.checked?' duo-bank':''}" role="group" aria-label="我的答案">
    ${s.picked.map(i=>action('undo:'+i,'<span lang="en">'+words[i]+'</span>',null,'duo-word',s.checked?'':'退回 '+words[i],s.checked)).join('')}
   </div>
   <div class="duo-options${s.checked?'':' duo-bank'}" role="group" aria-label="可选词片" lang="en">
    ${words.map((w,i)=>s.picked.includes(i)?`<span class="duo-word duo-slot" aria-hidden="true"><span>${w}</span></span>`:
     action('pick:'+i,w,null,'duo-word','',s.checked)).join('')}
   </div></div>
   <div class="duo-foot"${s.checked?' data-ok="'+ok+'"':''}><div class="duo-actions">
    ${s.checked?feedback+'<button type="button" data-choice="next" class="duo-submit" aria-describedby="duo-result">继续</button>':
     action('check','检查',null,'duo-submit','',!s.picked.length)}
   </div></div>`;
 },
 reveal(root,op){
  // The instance host restores focus without scrolling. Keep both the new action
  // and its context visible when possible, prioritizing the focus ring on tiny screens.
  const focus=document.activeElement;
  if(!root.contains(focus))return;
  const reader=root.closest('.study-body'),frame=reader?.getBoundingClientRect();
  const note=reader&&$('.study-caption.is-marked',reader);
  const top=(frame?.top??0)+8;
  let bottom=(frame?.bottom??innerHeight)-8;
  if(note&&getComputedStyle(note).position==='sticky')bottom=Math.min(bottom,note.getBoundingClientRect().top-8);
  const box=focus.getBoundingClientRect(),space=bottom-top;
  const submit=$('.duo-submit',root).getBoundingClientRect().bottom;
  const last=submit-box.top<=space?Math.max(box.bottom,submit):box.bottom;
  const context=$(op==='pick'||op==='undo'?'.duo-scene':'.duo-progress',root);
  const first=Math.max(last-space,Math.min(context.getBoundingClientRect().top,box.top));
  const shift=last>bottom?Math.ceil(last-bottom):first<top?Math.floor(first-top):0;
  if(shift)(reader||window).scrollBy({top:shift,behavior:'instant'});
 },
 act(s,op,n,root){
  const start=op==='check'&&$('.duo-progress>div',root).style.width;
  queueMicrotask(()=>{
   if(!root.isConnected)return;
   if(start&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const bar=$('.duo-progress>div',root);
    bar.animate({width:[start,bar.style.width]},{duration:260,easing:'ease-out'});
   }
   this.reveal(root,op);
  });
  if(op==='restart')Object.assign(s,this.start());
  if(op==='review'){
   const order=s.order.filter((_,i)=>!s.results[i]);
   Object.assign(s,this.start(),{order,review:true});
  }
  if(op==='next'&&s.checked){
   s.checked=false;s.picked=[];
   if(s.results.length===s.order.length)return s.results.includes(false)?'review':'restart';
  }
  const question=this.questions[s.order[s.results.length]];
  if(!question||s.checked)return;
  const words=question[2].split(' ');
  if(op==='pick'&&!s.picked.includes(n)){
   s.picked.push(n);
   const next=words.findIndex((_,i)=>i>n&&!s.picked.includes(i));
   return next===-1?'check':'pick:'+next;
  }
  if(op==='undo'){
   s.picked=s.picked.filter(i=>i!==n);
   return 'pick:'+n;
  }
  if(op==='check'&&s.picked.length){
   s.results.push(s.picked.map(i=>words[i]).join(' ')===question[1]);
   s.checked=true;
   return 'next';
  }
  return 'pick:0';
 },
 key(s,e){
  if(e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return true}
 },
 bind(s,root){
  // The next action occupies the same place. A double-click must not dismiss the result.
  const guard=e=>{
   if(e.detail>1&&e.target.closest('.duo-actions button'))e.stopPropagation();
  };
  root.addEventListener('click',guard,true);
  return ()=>root.removeEventListener('click',guard,true);
 }
});

// Instance: playful
defineInstance('playful',{
 title:'一周心情花园',icon:'Flower2',tip:'选一天和一种心情，可以添一句小事。点大花或按回车记录。切换日期会保留每一天的草稿。',
 moods:['开心','平静','低落'],
 coverMood:[1,2,1,0],
 petals:['#ffb42c','#64d4c6','#b59af6'],
 start(){
  const week=[{mood:1,note:'下班沿河走了一圈'},{mood:2,note:'错过了回家的末班车'},null,null,null,null,null];
  return {day:2,week,drafts:week.map(entry=>entry?{...entry}:{mood:0,note:''}),get mood(){return this.drafts[this.day].mood}};
 },
 adopt(s,m,cover,index){s.drafts[s.day].mood=this.coverMood[index]},
 flower(mood){
  return `<span class="mood-bloom" style="--second:${this.petals[mood]}">${quizArt('playful',mood,['win','','think'][mood],true)}</span>`;
 },
 changed(s,i){
  const draft=s.drafts[i],saved=s.week[i];
  return draft.mood!==(saved?.mood??0)||draft.note!==(saved?.note??'');
 },
 days(s){
  return s.week.map((entry,i)=>{
   const day='一二三四五六日'[i],pending=this.changed(s,i);
   const label='周'+day+(entry?this.moods[entry.mood]:'未记录')+(pending?'，有草稿':'');
   const mark=entry?this.flower(entry.mood):pending?this.flower(s.drafts[i].mood):'<i></i>';
   const kind=pending?'mood-pending':entry?'mood-saved':'';
   return action('day:'+i,`<b>${mark}</b><span>${day}</span>`,i===s.day,kind,label);
  }).join('');
 },
 status(s){
  const day='周'+'一二三四五六日'[s.day]+'　';
  if(this.changed(s,s.day))return day+'草稿 · 点花或回车记录';
  return day+(s.week[s.day]?'已记下「'+this.moods[s.mood]+'」':'点花朵，记下这一刻');
 },
 render(s){
  const saved=!!s.week[s.day]&&!this.changed(s,s.day);
  return `<header class="case-row"><h2>心情花园</h2><small>本周已记录　<span>${s.week.filter(Boolean).length}</span> 天</small></header>
   <div class="mood-days">${this.days(s)}</div>
   ${action('plant',this.flower(s.mood),saved,'mood-flower','记录'+this.moods[s.mood])}
   <p role="status">${this.status(s)}</p>
   <textarea aria-label="当天的小事" rows="1" maxlength="52" enterkeyhint="done" data-adjust="memo" class="mood-memo" placeholder="今天发生了什么？">${esc(s.drafts[s.day].note)}</textarea>
   <div class="mood-picker">${choices(this.moods,s.mood,'mood')}</div>`;
 },
 adjust(s,k,v,r){
  const pending=this.changed(s,s.day);
  s.drafts[s.day].note=v;
  if(pending!==this.changed(s,s.day))this.refresh(s,r);
 },
 refresh(s,r){
  $('.mood-days',r).innerHTML=this.days(s);
  $('header small span',r).textContent=s.week.filter(Boolean).length;
  $('p',r).textContent=this.status(s);
  $('.mood-flower',r).setAttribute('aria-pressed',!!s.week[s.day]&&!this.changed(s,s.day));
 },
 act(s,op,n){
  if(op==='plant')s.week[s.day]={...s.drafts[s.day]};
  if(op==='day')s.day=n;
  if(op==='mood')s.drafts[s.day].mood=n;
 },
 key(s,e,r){
  if(e.key!=='Enter'||e.target.dataset.adjust!=='memo')return;
  if(e.isComposing||e.keyCode===229||e.target.dataset.composing)return true;
  e.preventDefault();
  if(!e.repeat){this.act(s,'plant');this.refresh(s,r)}
  return true;
 },
 bind(s,r){
  r.addEventListener('compositionstart',e=>{e.target.dataset.composing='1'});
  r.addEventListener('compositionend',e=>{delete e.target.dataset.composing});
  // The software keyboard may resize either viewport or just the visible part.
  const reveal=()=>{
   const field=$('.mood-memo',r);
   if(field===document.activeElement)field.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  window.addEventListener('resize',reveal);
  window.visualViewport?.addEventListener('resize',reveal);
  return ()=>{
   window.removeEventListener('resize',reveal);
   window.visualViewport?.removeEventListener('resize',reveal);
  };
 }
});

// Instance: neon-arcade
defineInstance('neon-arcade',{
title:'霓虹记忆挑战',icon:'Trophy',tip:'记住方向序列，按开始后依次按下方向键。失误可以重试，通关后增加一格。',
 rounds:[[0,2,3],[1,3,0,2],[2,0,3,1,2]],
 start:()=>({round:0,at:0,mode:'ready',score:0,seed:0}),
 adopt(s,m){
  if(s.round===0&&s.mode!=='won'){s.seed=m.n;s.at=0;s.mode='ready'}
 },
 sequence(s){
  if(s.round)return this.rounds[s.round];
  const order=[0,2,3,1];
  return this.rounds[0].map((v,i)=>order[(i+s.seed)%order.length]);
 },
 key(s,e,root){
  const i=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key);
  if(i<0||s.mode!=='play'||e.altKey||e.ctrlKey||e.metaKey)return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat)$('[data-choice="tap:'+i+'"]',root).click();
  return true;
 },
 render(s){
  const arrows=['←','↑','↓','→'],seq=this.sequence(s),play=s.mode==='play';
  return `<header class="case-row"><small>STAGE　0${s.round+1}</small><strong>${String(s.score).padStart(4,'0')}</strong></header>
   <div class="coin-award">${quizArt('neon-arcade',s.round)}</div><h2>NEON RECALL</h2>
   <div class="coin-seq" aria-live="polite">${seq.map((v,i)=>'<b class="'+(i<s.at?'hit':i===s.at&&s.mode!=='won'?s.mode==='wrong'?'miss':'current':'')+'">'+(play&&i>=s.at?'?':arrows[v])+'</b>').join('')}</div>
   <div class="coin-pad">${play?arrows.map((v,i)=>action('tap:'+i,v,null,'','方向'+['左','上','下','右'][i])).join(''):action('go',s.mode==='ready'?'开始挑战':s.mode==='wrong'?'方向有误 · 重试':s.round===2?'已通关 · 再来一局':'完成 · 下一关')}</div>`;
 },
 act(s,op,n){
  if(op==='go'){
   if(s.mode==='won'){s.round=(s.round+1)%3;if(!s.round)s.score=0;s.mode='ready';s.at=0;return}
   s.mode='play';s.at=0;return 'tap:0';
  }
  const seq=this.sequence(s);
  if(n!==seq[s.at]){s.mode='wrong';return 'go'}
  if(++s.at===seq.length){s.mode='won';s.score+=seq.length*100;return 'go'}
 }
});

// Instance: vscode|travel habitat
// The six virtual filenames address local sprite cells. No user text becomes a URL.
const vscPhoto=n=>fieldNotes[n][0].toLowerCase()+'.webp';
const vscImage=(n,alt=journalCaptions[n])=>'!['+alt+']('+vscPhoto(n)+')';
function vscDraft(text,name=''){
 return {text,name,original:text,selection:[0,0,'none'],scroll:0,read:0,followEdit:false,captions:[]};
}
function vscName(doc,i){
 return (doc.name||doc.text.match(/^#[ \t]+([^\n]+)/m)?.[1].trim().slice(0,48)||'未命名-'+(i+1-noteSeeds.length))+'.md';
}
function vscPosition(doc){
 const [start,end,direction]=doc.selection,at=direction==='backward'?start:end;
 const before=doc.text.slice(0,at);
 return {line:before.split('\n').length-1,column:at-before.lastIndexOf('\n'),selected:end-start};
}
function vscInline(text,source){
 let out='',at=0;
 for(const m of text.matchAll(/!\[([^\]\n]*)\]\(([^()\n]*)\)|\*\*([^*\n]+)\*\*|__([^_\n]+)__|`([^`\n]+)`/g)){
  out+=esc(text.slice(at,m.index));
  const [token,alt,path,bold,under,code]=m;
  if(alt!=null){
   const i=fieldNotes.findIndex((_,n)=>vscPhoto(n)===path.replace(/^\.\//,''));
   if(source)out+='<span class="vsc-alt">!['+esc(alt)+']</span>(<span class="vsc-link">'+esc(path)+'</span>)';
   else if(i<0)out+='<span class="vsc-missing">'+ic('ImageOff')+' 未收录的照片 · '+esc(alt||path||'请从相册选取')+'</span>';
   else out+='<span class="vsc-photo" role="img" aria-label="'+esc(alt||journalCaptions[i])+'">'+artwork(fieldNotes[i][4])+'</span>';
  }else if(source)out+='<span class="vsc-em">'+esc(token)+'</span>';
  else out+=code!=null?'<code>'+esc(code)+'</code>':'<strong>'+esc(bold??under)+'</strong>';
  at=m.index+token.length;
 }
 return out+esc(text.slice(at));
}
function vscMarkup(doc){
 const rows=doc.text.split('\n'),current=vscPosition(doc).line;
 let syntax='',html='',outline='',group='',checks=0,done=0;
 const finish=()=>{if(group)html+='</'+group+'>';group=''};
 rows.forEach((raw,line)=>{
  const title=raw.match(/^(#{1,6})[ \t]+(.+)$/),image=raw.match(/^!\[([^\]]*)\]\([^()]*\)$/);
  const item=raw.match(/^[ \t]*([-*+]|\d{1,9}\.)[ \t]+(?:\[([xX ])\][ \t]+)?(.*)$/);
  const active=line===current?' is-current':'',pos=' data-line="'+line+'"';
  const color=title?' vsc-hash':'';
  const code=item?'<span class="vsc-bullet">'+esc(raw.slice(0,raw.length-item[3].length))+'</span>'+vscInline(item[3],true):vscInline(raw,true);
  syntax+=`<div class="vsc-line${color}${active}"><i>${line+1}</i>${code||'&#8203;'}</div>`;
  if(!item)finish();
  if(title){
   const h='h'+title[1].length;
   html+=`<${h}${pos}>${vscInline(title[2])}</${h}>`;
   outline+=action('jump:'+line,'<i>#</i><span>'+esc(title[2])+'</span>',null,'vsc-level-'+title[1].length,'转到第 '+(line+1)+' 行 · '+title[2]);
  }else if(image){
   html+=`<figure${pos}>${vscInline(raw)}${image[1]?'<figcaption>'+esc(image[1])+'</figcaption>':''}</figure>`;
  }else if(item){
   const list=item[1].endsWith('.')?'ol':'ul';
   if(group!==list){
    finish();group=list;
    html+='<'+list+(list==='ol'?' start="'+parseInt(item[1],10)+'"':'')+'>';
   }
   const body=vscInline(item[3]);
   if(item[2]==null)html+=`<li${pos}>${body}</li>`;
   else{
    const checked=item[2]!==' ';
    if(checked)done++;
    html+=`<li class="vsc-task"${pos}>${action('tick:'+checks++,ic(checked?'SquareCheck':'Square')+'<span>'+body+'</span>',checked,'',item[3]||'清单第 '+checks+' 项')}</li>`;
   }
  }else if(raw.trim())html+=`<p${pos}>${vscInline(raw)}</p>`;
 });
 finish();
 if(checks)html+=`<output class="vsc-progress" aria-label="完成进度">${done===checks?'全部完成':'清单'}　${done} / ${checks}</output>`;
 if(!doc.text.trim()||/^# [^\n]*\s*$/.test(doc.text)){
  html+='<div class="vsc-empty"><p>在源码中写下第一段，或套用拍摄计划。</p>'+action('template','套用拍摄计划')+'</div>';
 }
 return {syntax,html,outline};
}
function vscRevealLine(field,here){
 if(!here||here.offsetHeight+24>=field.clientHeight)return;
 const y=here.offsetTop-field.scrollTop;
 if(y<10)field.scrollTop=here.offsetTop-10;
 if(y+here.offsetHeight>field.clientHeight-10)field.scrollTop=here.offsetTop+here.offsetHeight+10-field.clientHeight;
}
function vscRevealBlock(reader,block){
 if(!block)return;
 const y=block.offsetTop-reader.scrollTop,h=block.offsetHeight,space=reader.clientHeight;
 if(h>space&&y<space&&y+h>0)return;
 if(y<0||y+h>space)reader.scrollTop=block.offsetTop-Math.max(8,(space-h)/2);
}
function vscMark(root,doc,follow=false){
 const {line,column,selected}=vscPosition(doc),reader=$('.vsc-reader',root);
 const here=$('.vsc-lines',root).children[line],block=$('[data-line="'+line+'"]',reader);
 for(const el of $$('.is-current',root))if(el!==here&&el!==block)el.classList.remove('is-current');
 here?.classList.add('is-current');block?.classList.add('is-current');
 $('.vsc-position',root).textContent='行 '+(line+1)+'，列 '+column+(selected?'（选中 '+selected+'）':'');
 if(follow)vscRevealLine($('textarea',root),here);
 // A hidden preview catches up once, then leaves manual reading positions alone.
 if((follow||doc.followEdit)&&reader.clientHeight){
  vscRevealBlock(reader,block);
  doc.followEdit=false;doc.read=reader.scrollTop;
 }
}
function vscRevealFile(root){
 const file=$('.vsc-file[aria-pressed=true]',root),tree=file.parentNode;
 if(file.offsetLeft<tree.scrollLeft)tree.scrollLeft=file.offsetLeft;
 if(file.offsetLeft+file.offsetWidth>tree.scrollLeft+tree.clientWidth)tree.scrollLeft=file.offsetLeft+file.offsetWidth-tree.clientWidth;
 if(file.offsetTop+file.offsetHeight>tree.scrollTop+tree.clientHeight)tree.scrollTop=file.offsetTop+file.offsetHeight-tree.clientHeight;
}
function vscPhotoTarget(doc){
 const {line}=vscPosition(doc),row=doc.text.split('\n')[line];
 const match=row.match(/^!\[([^\]]*)\]\(([^()]*)\)$/);
 if(!match)return null;
 const n=fieldNotes.findIndex((_,i)=>vscPhoto(i)===match[2]);
 return {line,n,alt:match[1]};
}
defineInstance('vscode',{
 title:'摄影手记 · Markdown 编辑与预览',icon:'FileCode',tip:'在源码中改标题或加粗文字。点预览里的清单可勾选，双击段落可回到对应行。草稿仅在本页保留。',
 typeSamples:['.vsc-line span,.vsc-reader p','.vsc-file-name'],
 start(){
  const files=noteSeeds.map(([name,title,text],i)=>{
   const first=text.split(/[，。、]/)[0];
   const [lead,body,last]=text.replace(first,'**'+first+'**').split('\n\n');
   const tail=i===1?[body,'## 随身器材','- [x] 电池 × 2\n- [ ] 35 毫米镜头\n- [ ] 空白手册']:
    i===0?[vscImage(0),'## 选片顺序',body,last]:[vscImage(2),'## 校样','- '+body+'\n- 检查折线有没有穿过拱顶。'];
   return vscDraft(['# '+title,lead,...tail].join('\n\n'),name);
  });
  return {files,i:2,preview:false,rail:'files',query:'',picker:false};
 },
 adopt(s,mini,view,index){
  s.i=index;s.preview=!!mini.local?.format;s.picker=false;s.rail='files';s.query='';
 },
 render(s){
  const doc=s.files[s.i],{syntax,html,outline}=vscMarkup(doc),name=esc(vscName(doc,s.i));
  const search=s.rail==='search',target=vscPhotoTarget(doc);
  const tree=s.files.map((file,i)=>{
   const label=vscName(file,i),dirty=file.original!==file.text;
   return action('file:'+i,ic('FileCode')+'<span class="vsc-file-name">'+esc(label)+'</span>',s.i===i,'vsc-file'+(dirty?' is-draft':''),'打开'+label+(dirty?' · 已修改':''));
  }).join('');
  const photos=s.picker?`<div class="vsc-picker" role="group" aria-label="摄影手记相册">
    <div>${target?'替换第 '+(target.line+1)+' 行的照片':'在光标处插入照片'}${action('dismiss',ic('X'),null,'','收起相册')}</div>
    ${fieldNotes.map(([, ,place,,id],n)=>action('photo:'+n,artwork(id)+'<span>'+place+'</span>',target?.n===n,'',place+' · '+vscPhoto(n))).join('')}
   </div>`:'';
  return `<div class="vsc-workbench" data-rail="${s.rail}" data-preview="${s.preview}">
   <div class="vsc-activity" role="group" aria-label="活动栏">
    ${action('files',ic('Files'),s.rail==='files','','资源管理器')}
    ${action('search',ic('Search'),search,'','搜索文稿')}
   </div>
   <aside class="vsc-tree">
    <div class="vsc-side-head">${search?'搜索':'资源管理器'}</div>
    ${search?' <input type="search" aria-label="搜索文件名或正文" data-adjust="query" value="'+esc(s.query)+'" placeholder="搜索文件名或正文">':'<div class="vsc-folder">'+ic('ChevronDown')+' NOTES</div>'}
    <div class="vsc-files" role="group" aria-label="摄影手记文件">${tree}</div>
    <div class="vsc-no-result">未找到文稿</div>
    <div class="vsc-outline"><div class="vsc-folder">${ic('ChevronDown')} 大纲</div><div>${outline}</div></div>
   </aside>
   <div class="vsc-main">
    <div class="vsc-toolbar">
     <h2 class="vsc-tab${doc.original!==doc.text?' is-draft':''}">${ic('FileCode')}<span>${name}</span><i>${s.preview?'预览':'源码'}</i></h2>
     ${action('new',ic('FilePlus2'),null,'','新建 Markdown 文稿')}
     ${!s.preview?action('pictures',ic('Image'),s.picker,'',target?'替换照片':'插入照片'):''}
     ${action('copy',ic('Copy'),null,'','复制 Markdown 源码')}
    </div>
    ${action('preview',s.preview?ic('Code')+'源码':ic('Eye')+'预览<span>'+name+'</span>'+ic('Maximize2'),s.preview,'vsc-toggle',s.preview?'返回源码':'预览排版')}
    <div class="vsc-editor">
     <div class="vsc-lines" aria-hidden="true">${syntax}</div>
     <textarea data-adjust="source" aria-label="Markdown 源码" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" placeholder="# 输入标题">${esc(doc.text).replace(/^\n/,'\n\n')}</textarea>
     ${photos}
    </div>
    <article class="vsc-reader" aria-label="Markdown 预览" tabindex="0">${html}</article>
   </div>
  </div>
  <div class="vsc-status">
   <span>${ic('Code')} 本页草稿</span><span class="vsc-position"></span>
   <span class="vsc-count">${Array.from(doc.text.replace(/\s/g,'')).length} 字</span>
   <span class="vsc-encoding">UTF-8　 LF</span><span>Markdown</span>
  </div>`;
 },
 filter(s,root){
  const key=s.query.trim().toLowerCase();
  $$('.vsc-file',root).forEach((el,i)=>{
   const file=s.files[i];
   el.classList.toggle('vsc-filtered',!!key&&!(vscName(file,i)+'\n'+file.text).toLowerCase().includes(key));
  });
 },
 adjust(s,key,value,root){
  if(key==='query'){s.query=value;this.filter(s,root);return}
  const doc=s.files[s.i],field=$('textarea',root);
  doc.selection=[field.selectionStart,field.selectionEnd,field.selectionDirection];
  // Chromium can issue another input event per pasted line with the same final value.
  if(doc.text===value)return;
  doc.text=value;doc.followEdit=true;
  const {syntax,html,outline}=vscMarkup(doc),name=vscName(doc,s.i),dirty=doc.original!==value;
  $('.vsc-lines',root).innerHTML=syntax;
  $('.vsc-reader',root).innerHTML=html;
  $('.vsc-outline>div:last-child',root).innerHTML=outline;
  $('.vsc-count',root).textContent=Array.from(value.replace(/\s/g,'')).length+' 字';
  const file=$('.vsc-file[aria-pressed=true]',root);
  file.setAttribute('aria-label',file.title='打开'+name+(dirty?' · 已修改':''));
  file.classList.toggle('is-draft',dirty);$('.vsc-tab',root).classList.toggle('is-draft',dirty);
  for(const el of $$('.vsc-file[aria-pressed=true] span,.vsc-tab span,.vsc-toggle span',root))el.textContent=name;
  if(s.query)this.filter(s,root);
  vscMark(root,doc,document.activeElement===field);
 },
 act(s,op,n,root){
  const doc=s.files[s.i],field=$('textarea',root),reader=$('.vsc-reader',root);
  doc.selection=[field.selectionStart,field.selectionEnd,field.selectionDirection];
  if(field.clientHeight)doc.scroll=field.scrollTop;
  if(reader.clientHeight)doc.read=reader.scrollTop;
  s.picker=op==='pictures'&&!s.picker;
  if(op==='file'){s.i=n;return 'file:'+n}
  if(op==='files'||op==='search'){
   s.rail=s.rail===op?'':op;s.query='';
   return s.rail==='search'?'query':op;
  }
  if(op==='new'){
   s.i=s.files.push(vscDraft(''))-1;s.preview=false;s.rail='files';s.query='';return 'source';
  }
  if(op==='copy')copyText(doc.text,'Markdown 源码');
  if(op==='preview'){s.preview=!s.preview;return s.preview?'preview':'source'}
  if(op==='template'){
   doc.followEdit=true;
   doc.text=(doc.text.trim()||'# 拍摄计划')+'\n\n## 拍摄地点与时间\n\n## 必拍镜头\n\n## 随身器材\n\n- [ ] 电池\n- [ ] 镜头';
   const at=doc.text.indexOf('\n\n## 必拍镜头');
   doc.selection=[at,at,'none'];s.preview=false;return 'source';
  }
  if(op==='tick'){
   let index=0;
   doc.text=doc.text.replace(/^([ \t]*(?:[-*+]|\d{1,9}\.)[ \t]+\[)([ xX])(?=\][ \t]+)/gm,
    (all,prefix,x)=>index++===n?prefix+(x===' '?'x':' '):all);
  }
  if(op==='jump'){
   const at=doc.text.split('\n').slice(0,n).reduce((i,row)=>i+row.length+1,0);
   doc.selection=[at,at,'none'];s.preview=false;return 'source';
  }
  if(op==='pictures')return s.picker?'photo:'+Math.max(0,vscPhotoTarget(doc)?.n??0):'source';
  if(op==='dismiss')return 'source';
  if(op==='photo'){
   doc.followEdit=true;
   const target=vscPhotoTarget(doc),rows=doc.text.split('\n');
   let [a,b]=doc.selection;
   if(target){
    a=rows.slice(0,target.line).reduce((i,row)=>i+row.length+1,0);b=a+rows[target.line].length;
    if(target.n>=0)doc.captions[target.n]=target.alt;
   }
   const before=doc.text.slice(0,a),after=doc.text.slice(b),image=vscImage(n,doc.captions[n]);
   const prefix=before+(before&&!before.endsWith('\n')?'\n':'');
   doc.text=prefix+image+(after&&!after.startsWith('\n')?'\n':'')+after;
   const at=prefix.length+2;
   doc.selection=[at,prefix.length+image.indexOf(']'),'forward'];return 'source';
  }
 },
 bind(s,root){
  let lastHeight=0,lastWidth=0,lineVisible=false;
  const position=()=>{
   const field=$('textarea',root),lines=$('.vsc-lines',root);
   if(!field?.clientWidth){lastHeight=lastWidth=0;lineVisible=false;return}
   const width=field.clientWidth,height=field.clientHeight;
   lines.style.width=width+'px';
   const current=$('.is-current',lines),top=current.offsetTop,bottom=top+current.offsetHeight;
   const visible=h=>top>=field.scrollTop-1&&bottom<=field.scrollTop+h+1;
   // A scroll event may run before ResizeObserver. Check the old viewport on either path.
   if((height<lastHeight||width!==lastWidth)&&document.activeElement===field){
    const wasVisible=width===lastWidth?visible(lastHeight):lineVisible;
    if(wasVisible&&!visible(height))vscRevealLine(field,current);
   }
   lastHeight=height;lastWidth=width;lineVisible=visible(height);
   lines.style.transform='translateY('+-field.scrollTop+'px)';
  };
  const caret=()=>{
   const field=$('textarea',root),doc=s.files[s.i];
   if(!field||!root.isConnected)return;
   const selection=[field.selectionStart,field.selectionEnd,field.selectionDirection];
   const moved=selection.some((v,i)=>doc.selection[i]!==v);
   doc.selection=selection;
   if(!doc.name)vscRevealFile(root);
   vscMark(root,doc,moved&&document.activeElement===field);
   position();
   const pictures=$('[data-choice=pictures]',root);
   if(pictures)pictures.setAttribute('aria-label',pictures.title=vscPhotoTarget(doc)?'替换照片':'插入照片');
  };
  const restore=e=>{
   const op=e?.target.closest('[data-choice]')?.dataset.choice.split(':')[0];
   if(e&&!op)return;
   const doc=s.files[s.i],field=$('textarea',root),reader=$('.vsc-reader',root);
   field.setSelectionRange(...doc.selection);
   field.scrollTop=doc.scroll;reader.scrollTop=doc.read;
   field.onselectionchange=caret;
   field.onscroll=()=>{
    if(!field.clientHeight)return;
    position();
    const range=field.scrollHeight-field.clientHeight;
    if(reader.clientHeight&&range&&field.scrollTop!==doc.scroll){
     reader.scrollTop=(reader.scrollHeight-reader.clientHeight)*field.scrollTop/range;
     // Pictures and wrapped lines can put the edited block beyond the proportional position.
     if(lineVisible&&document.activeElement===field)vscRevealBlock(reader,$('.is-current',reader));
     doc.read=reader.scrollTop;
    }
    doc.scroll=field.scrollTop;
   };
   reader.onscroll=()=>{if(reader.clientHeight)doc.read=reader.scrollTop};
   reader.ondblclick=e=>{
    const row=e.target.closest('[data-line]');
    if(!row||e.target.closest('button'))return;
    const line=+row.dataset.line;
    if(s.preview)$('[data-choice=preview]',root).click();
    const input=$('textarea',root);
    const at=input.value.split('\n').slice(0,line).reduce((i,text)=>i+text.length+1,0);
    input.focus({preventScroll:true});input.setSelectionRange(at,at);caret();
   };
   if(s.query)this.filter(s,root);
   for(const button of $$('button[aria-label]',root))button.title=button.getAttribute('aria-label');
   observer.disconnect();observer.observe(field);
   vscRevealFile(root);position();vscMark(root,doc,op==='jump');
   if(op==='jump'||op==='photo')field.scrollTop=Math.max(0,$('.vsc-line.is-current',root).offsetTop-field.clientHeight/3);
   if(op==='tick')$('[data-choice="'+e.target.closest('[data-choice]').dataset.choice+'"]',reader)?.focus({preventScroll:true});
  };
  const observer=new ResizeObserver(()=>{
   position();
   const doc=s.files[s.i];
   if(doc.followEdit&&root.isConnected)vscMark(root,doc);
  });
  root.addEventListener('click',restore);
  restore();
  return ()=>{observer.disconnect();root.removeEventListener('click',restore)};
 },
 key(s,e,root){
  if(e.key==='Escape'&&s.picker){
   e.preventDefault();e.stopPropagation();$('[data-choice=dismiss]',root).click();return true;
  }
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

// Instance: arc|habitat travel pack
defineInstance('arc',{
 title:'旅行空间 · 取景与装包',icon:'Columns2',tip:'固定「出发之前」，切到拍摄地后点「分屏」。对照用镜建议勾选装备，合并后继续读当前资料。',
 typeSamples:['.arc-panes p','.arc-panes small'],
 pages:[
  ['山谷晨光',0,'沿木桥上山。日出前在桥头架好三脚架，用慢快门拍谷底的雾。第一束光会落在对面的雪峰上。','05:20　北坡木桥','雾散以后','收起脚架，往桥下走几步。把镜头贴近水面，等雪峰的倒影出现在两块石头之间。'],
  ['出发之前',null,'检查相机包，沿河骑到北坡，回来时在民宿门口还车。','05:00　河畔车站'],
  ['窗边民宿',12,'北侧的低窗正对庭院。换上 35 mm 镜头，坐到沙发边，让窗框和树影一起入画。室内不用三脚架。','09:00　庭院客厅','窗外太亮时','对着庭院里的亮叶测光，留住叶脉。让室内暗下来，茶几上的花枝正好在窗前勾出轮廓。']
 ],
 start:()=>({tab:1,place:0,pin:[],split:false,packed:[]}),
 adopt(s,m,cover,index){
  s.tab=index;
  if(index!==1)s.place=index;
  for(const [key,value] of Object.entries(m.saved||{}))if(s.pin.includes(+key)!==value)toggleChoice(s.pin,+key);
 },
 render(s){
  const gear=[['相机电池 × 2','全程备用'],['三脚架','北坡木桥'],['35 mm 镜头','庭院客厅']];
  const packed=s.packed.length;
  const read=i=>{
   const [title,photo,copy,time,light,note]=this.pages[i];
   const shot=i===1?'<span class="arc-kit" role="img" aria-label="木桌上摊开的摄影包、相机、两块电池、镜头和三脚架"></span>':artwork(photo,'',true);
   return `<article class="${i===1?'arc-pack':'arc-location'}" aria-label="${title}">
    ${shot}<small>${time}</small><h2>${title}</h2><p>${copy.replace('35 mm 镜头','<span>35 mm 镜头</span>')}</p>
    ${note?'<div class="arc-field"><b>'+light+'</b><p>'+note+'</p></div>':''}
    ${i===1?`<div class="arc-gear"><div class="case-row"><b>随身器材</b><output>${packed===gear.length?ic('Check'):''}已装 ${packed} / ${gear.length}</output></div>
      ${gear.map(([item,where],n)=>{
       const done=s.packed.includes(n);
       return action('pack:'+n,ic(done?'SquareCheck':'Square')+'<span>'+item+'</span><small>'+where+'</small>',done);
      }).join('')}</div>`:''}</article>`;
  };
  const place=s.tab===1?s.pin.find(i=>i!==1)??s.place:s.tab;
  return `<div class="arc-desk"><span class="arc-lights" aria-hidden="true"></span><small>旅行空间</small>
   ${[...s.pin,...[0,1,2].filter(i=>!s.pin.includes(i))].map(i=>action('tab:'+i,ic(s.pin.includes(i)?'Pin':'FileText')+this.pages[i][0],i===s.tab)).join('')}
   <div class="case-wrap">${action('pin',ic('Pin')+(s.pin.includes(s.tab)?'取消固定':'固定标签'),s.pin.includes(s.tab))+action('split',ic('Columns2')+(s.split?'合并':'分屏'),s.split)}</div></div>
   <div class="arc-panes${s.split?' arc-split':''}">${s.split?read(place)+read(1):read(s.tab)}</div>`;
 },
 act(s,op,i){
  if(op==='tab'){s.tab=i;if(i!==1)s.place=i}
  if(op==='pin')toggleChoice(s.pin,s.tab);
  if(op==='split')s.split=!s.split;
  if(op==='pack')toggleChoice(s.packed,i);
 }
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
  const markLabel=marked?'移除本篇书签':s.saved[s.i]==null?'保存到阅读列表':'更新阅读位置';
  const mark=action('mark',ic('Bookmark',marked?'filled':''),marked,'safari-mark',markLabel+'，'+name+'第 '+(page+1)+' 页');
  const list=action('list',ic('BookOpen')+count,s.list,'safari-list','阅读列表，已保存 '+count+' 篇');
  const reader=action('reader','aA',s.reader,'','阅读模式');
  const next=action('next',ic('ArrowRight'),null,'safari-next','下一篇');
  return `<div class="safari-chrome" data-reader="${s.reader}"><div class="case-row">
   ${s.reader?`<div class="safari-url">${reader}<div class="safari-tabs">${choices(['小','中','大'],s.size,'size')}${action('night',s.night?'白纸':'深色',s.night)}</div>${next}</div>`:
     `<i>● ● ●</i><div class="safari-url">${reader}<span>${ic('LockKeyhole')} field.example</span>${next}</div>`}
   ${s.list?'':mark}${list}</div>
   ${s.reader?'':`<div class="safari-tabs">${choices(this.stories.map(row=>row[0]),s.i,'tab')}</div>`}</div>
   <article class="safari-article ${s.reader&&s.night?'safari-night':''}">
     ${s.list?`<h2>阅读列表</h2>${s.saved.map((n,i)=>n==null?'':'<div class="case-row safari-saved">'+
        action('resume:'+i,this.stories[i][0]+'　·　第 '+(n+1)+' 页')+action('remove:'+i,ic('X'),null,'','移除'+this.stories[i][0])+'</div>').join('')||'<p>打开文章，点工具栏的书签即可保存当前页。</p>'}
        ${action('back','返回文章')}`:`${s.reader?'':artwork(photo,'',true)}
     <small>${s.reader?'阅读模式':'漫游周刊'}　·　4 月 0${s.i+3} 日</small>
     <h2>${name}</h2>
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

// Instance: hand|whale
defineInstance('hand',{
 title:'周三画室 · 插画作品与委托',icon:'Pencil',tip:'点小样换作品，点大图翻稿。委托档期会带上当前作品和稿次，询问信只在本页编辑和复制。',
 typeSamples:['.wed-brief p,.wed-scope','.wed-brief small,.wed-contact small'],
 versions:['初稿','修订稿','定稿'],
 projects:[
  {title:'鲸鱼邮差',question:'谁来送信？',size:'180 × 240 mm',category:'绘本封面',client:'岸边童书',medium:'水粉、彩铅',proof:'样书',sample:'精装样书',
   brief:'编辑希望，孩子还不识字也能读懂封面。',
   notes:['鲸鱼再大一点，|别让灯塔抢了镜。','添个邮包，|孩子就认得出邮差了。','邮包的红，|是从女孩的围巾上借来的。','印在布面上，|信封的折线得再描深两笔。']},
  {title:'早安面包',question:'抱紧面包！',size:'牛皮纸袋',category:'纸袋插画',client:'原麦面包房',medium:'油画棒',proof:'纸袋',sample:'面包纸袋',
   brief:'店主希望，隔条马路也能认出面包房。',
   notes:['兔子抱着的圆面包，|怎么看都像只皮球。','把长棍斜着抱，|刀口要露在外面。','添上金色的麦穗，|跟兔耳朵一起往上长。','袋口要折两次，|画和店名都得往下挪。']},
  {title:'月下独奏',question:'月光伴奏',size:'双联票',category:'演出海报',client:'松针剧场',medium:'水粉、色粉',proof:'门票',sample:'演出门票',
   brief:'剧场想给露天音乐会画一张有声音的海报。',
   notes:['月亮太小，|琴头快藏进夜色里了。','把月亮往右挪，|照亮整条琴颈。','琴弓指向一颗星星，|像拉出最后一个长音。','撕掉副券，|小狐狸和月亮都留在手里。']}
 ],
 jobs:[
  ['绘本封面','约 3 周','封面一幅，草图可改两轮。','交付分层原稿和印刷文件。'],
  ['品牌插画','约 2 周','单幅主视觉，草图可改一轮。','交付印刷版和屏幕版。'],
  ['演出海报','约 4 周','主海报一幅，含一次尺寸适配。','交付印刷稿和线上宣传图。']
 ],
 start(){
  const date=new Date(),slots=[1,2].map(i=>(date.getMonth()+i)%12+1+' 月上旬');
  const drafts=this.projects.map((_,job)=>({version:2,proof:false,job,slot:0,brief:''}));
  return {project:0,contact:false,slots,drafts,...drafts[0]};
 },
 select(s,index){
  const {version,proof,job,slot,brief}=s;
  s.drafts[s.project]={version,proof,job,slot,brief};
  Object.assign(s,s.drafts[index],{project:index});
 },
 adopt(s,m){this.select(s,0);s.version=m.n?1:2;s.proof=s.contact=false},
 // The pen marks follow the small whale and the position of the future mailbag.
 art(n,mark=true){
  const notes=[
   '<path d="M302 274C243 280 214 363 316 389S471 297 388 273Q342 258 282 281M215 200Q225 252 266 281L238 275M266 281L260 254"/>',
   '<path d="M254 245Q289 263 330 350M328 346L433 325Q447 367 444 411L330 435L313 349ZM318 353L385 382L436 330M467 489Q429 478 407 429L407 456M407 429L435 444"/>'
  ];
  const label=['小鲸鱼飞在远处，女孩站在灯塔对岸','鲸鱼占满天空，腹侧留出邮包的位置','蓝鲸挎着红邮包，女孩的围巾在风里飘','木桌上的精装样书，蓝布书脊与画中的鲸鱼同色'][n];
  return `<span class="wed-art" role="img" aria-label="鲸鱼邮差，${label}" data-version="${n}">
    <span aria-hidden="true" class="wed-type"><b>鲸</b><b>鱼</b><b>邮</b><b>差</b></span>
    ${mark&&notes[n]?'<svg aria-hidden="true" viewBox="0 0 543 724" fill="none" stroke="#234fab" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">'+notes[n]+'</svg>':''}
   </span>`;
 },
 sign:`<svg aria-hidden="true" viewBox="0 0 72 70" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
   <path fill="#ffdd54" d="M34 14C8 12 7 52 30 56S63 32 51 19Q42 10 29 16"/>
   <path d="M25 30v3m15-6 1 4M24 41q10 11 21-4M35 3v5M13 9l6 6M3 29l6 1M6 50l6-4M22 65l3-4M42 67l-1-5M61 57l-5-5M61 37l8 2M57 15l6-6"/>
  </svg>`,
 // Keep the character, its pencil study and the final print on the same sheet.
 wheat(x,y,angle,scale){
  const grain=`<path d="M0 0Q-17-4-13-19Q1-14 0 0M3-5Q5-21 17-24Q20-9 3-5"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" fill="#ffd478" stroke="#ffcb60" stroke-width="2">
   <path fill="none" stroke-width="3" d="M-2 70Q1 19 0-71M-2 43Q-24 22-28 11M0 22Q20 7 26-10"/>
   <path d="M0 24Q12 0 26-10Q21 9 0 24M-2 43Q-21 38-28 11Q-9 24-2 43M0-62Q-13-80 0-96Q11-79 0-62"/>
   ${[0,16,32,48].map(d=>'<g transform="translate(0 -'+d+')">'+grain+'</g>').join('')}
  </g>`;
 },
 bakery(n){
  const bloom=`<g stroke="none" fill="#fff1b8"><path d="M0 0C-53-9-24-41-3-8C-19-54 16-46 5-7C28-48 51-12 6 0C46-5 43 28 5 8C34 40-6 49-2 9C-14 46-43 16-7 4C-46 22-46-13 0 0"/><circle fill="#eaa43c" r="8"/></g>`;
  const sprig=`<g fill="#48673d" stroke="#364f38" stroke-width="1.8">
   <path d="M121 629Q97 536 32 479M76 553Q58 490 70 430M100 594Q47 570-12 570" fill="none" stroke-width="4"/>
   <path d="M68 465Q46 437 65 384Q92 431 68 465M68 485Q84 442 109 445Q114 476 68 485M69 507Q31 486 17 445Q58 454 69 507M72 526Q34 538-9 506Q26 493 72 526M86 555Q91 488 124 477Q130 516 86 555M89 570Q49 572 7 539Q49 530 89 570M109 609Q53 631 1 579Q63 570 109 609"/>
   <path d="M55 557L26 546M74 474L97 457M43 595L85 602M45 517L7 510" fill="none" stroke="#bcc470" stroke-width="2"/>
  </g>`;
  return `<rect width="450" height="600" fill="#da512f"/>
   <g stroke-linejoin="round" stroke-linecap="round" fill="none">
    <g stroke="#f69055" stroke-width="4" opacity=".7">
     <path d="M33 332L6 323M72 313L44 299M77 271L12 223M87 205L69 186M296 129L318 87M356 256L420 217M386 307L408 299M363 372L434 373M64 364L15 370"/>
    </g>
    ${n===2?this.wheat(68,271,-16,1.1)+this.wheat(383,263,16,1.07)+this.wheat(57,356,-25,.78)+this.wheat(400,352,23,.8):''}
    <g opacity="${n===2?1:0}" transform="translate(49 155) scale(.67)">${bloom}</g><g opacity="${n===2?1:0}" transform="translate(387 144) scale(.72)">${bloom}</g>
    <g stroke="#6a3525" stroke-width="3">
     <path fill="#f8d7a1" d="M76 632C51 519 85 384 162 339L286 336Q374 355 386 601"/>
     <path fill="#277566" d="M143 343L167 344L172 410L287 403L285 334L311 344L320 398Q361 399 354 604L89 611L119 419L147 410Z"/>
     <g stroke="#8db488" stroke-width="11" opacity=".9">
      <path d="M131 518L128 608M173 517L172 604M214 495L217 611M256 509L261 605M298 496L304 606M335 513L339 602M108 558L337 547M103 591L345 588"/>
     </g>
     <path fill="#b13723" d="M163 343Q150 408 232 389Q286 383 306 351Q332 397 295 419L320 449L266 417L237 435L247 405Q138 425 135 357Z"/>
     <path fill="#fff0c4" d="M167 214C110 181 97 76 139 93C175 106 189 153 203 193Q222 189 244 195C247 151 274 66 306 94C337 125 291 190 283 201C332 213 349 253 346 281C374 313 330 351 291 364C227 386 113 377 99 318Q93 300 106 278Q105 228 167 214Z"/>
     <path fill="#f59d79" stroke="none" d="M175 196C158 186 127 130 142 116C154 111 177 156 183 194ZM265 185Q275 112 296 111Q305 129 272 188Z"/>
     <path fill="#ffd29b" stroke="none" d="M112 292Q126 360 223 360Q291 365 339 322Q304 379 208 370Q97 363 112 292"/>
     <path d="M132 266Q140 253 149 252M322 258L310 247M203 210L195 222M227 206L219 219M247 210L239 221M158 338Q183 354 199 350M311 321Q308 334 294 335" stroke="#db9e70" stroke-width="3"/>
     <g fill="#4a2a23" stroke="none"><ellipse cx="170" cy="278" rx="7" ry="10"/><ellipse cx="277" cy="270" rx="7" ry="10"/>
      <path d="M209 287Q224 278 238 285Q232 299 223 300Q214 298 209 287Z"/>
      <path fill="#fff5cd" d="M167 276l1-4 4 2l-3 3M274 268l-1-4 5 1l-1 4"/>
      <path fill="#f6946b" d="M122 308Q130 285 163 295Q175 312 143 317Q127 319 122 308M283 288Q300 274 324 285Q341 302 306 305Q284 304 283 288"/>
     </g>
     <path stroke-width="4" d="M195 304Q207 323 224 310L223 298M224 310Q239 321 249 303M134 284L85 274M125 299L79 300M314 277L359 262M325 288L370 287"/>
     <path d="M131 311l7-10m4 12 8-11m145-4 6-12m5 12 7-11" stroke="#df6948" stroke-width="2.5"/>
     ${n===0?'<path fill="#cb682b" d="M219 363C86 362 106 550 233 549C371 541 350 350 219 363Z"/>':`<g transform="rotate(-22 224 454)">
      <path fill="#cd6327" d="M46 467C30 427 84 393 147 390Q281 376 367 402C427 425 405 482 347 507Q244 544 116 516Q58 500 46 467Z"/>
      <path fill="#f0a238" stroke="#dc792d" stroke-width="2.5" d="M57 452Q64 387 251 396Q362 394 384 430Q381 475 298 481Q171 501 97 481Q59 473 57 452Z"/>
      ${[131,209,285].map((x,i)=>`<g transform="translate(${x} ${i===1?389:393})"><path fill="#fff3ba" d="M-13 6Q23 1 41 66Q8 58-13 6Z"/><path stroke="#7e3f21" d="M-11 8Q12 10 33 55"/></g>`).join('')}
      <path stroke="#a94e24" stroke-width="3" d="M86 480L104 489M113 493L139 499M170 501Q205 513 265 499M301 499L323 493M350 484L372 465"/>
      <path stroke="#ffe09a" stroke-width="4" d="M80 440l9-7m7-6 4-2m7 25 4-4m76-17 2-4m53 37 12-7m11-38 6-5m79 29 9-6m-2-7 3-3"/>
     </g>`}
     <path fill="#ffefc2" d="M100 428C155 401 199 470 156 507Q119 536 82 487M365 379C320 355 283 379 299 419Q321 463 377 437"/>
     <path d="M144 442Q160 442 169 459M155 483Q137 453 117 456M135 501Q119 477 104 481M316 386Q335 383 351 391M302 404Q318 398 337 407" stroke-width="3"/>
     <path d="M93 487Q125 526 164 490M306 420Q321 448 363 438" stroke="#e1b480" stroke-width="6"/>
    </g>
    ${sprig}<g transform="translate(450 0) scale(-1 1)">${sprig}</g>
    <g transform="translate(43 487) scale(.72)">${bloom}</g><g transform="translate(396 532)">${bloom}</g><g transform="translate(106 558) scale(.6)">${bloom}</g>
   </g>
   ${this.paintedTitle('早安面包','#fff4c5')}`;
 },
 concert(n){
  const stars=[[26,58,6],[54,109,11],[92,136,7],[50,204,5],[32,265,11],[85,246,6],[61,287,5],[21,390,6],[399,36,7],[403,94,10],[382,131,4],[422,174,8],[383,231,7],[416,270,5],[413,309,13],[347,295,5],[369,393,6],[341,488,6]];
  const grass=`<g fill="#2d7082" stroke="#3a8690" stroke-width="2">
    <path fill="none" stroke-width="3" d="M4 366Q65 520 175 601M2 448Q33 451 82 518M69 406Q61 486 120 559"/>
    <path d="M25 424Q1 413-8 365Q18 377 25 424M40 453Q22 414 53 371Q68 419 40 453M53 474Q25 430 0 432Q10 462 53 474M92 515Q79 464 115 440Q123 472 92 515M105 539Q75 505 44 519Q65 548 105 539M132 561Q114 523 143 493Q164 525 132 561M158 583Q131 549 83 572Q130 594 158 583"/>
    <g stroke="#f5c55f" fill="#f6c264">
     <path d="M18 540Q38 491 78 470M35 495L30 444" fill="none"/>
     <path d="M31 443Q15 424 26 414Q43 414 31 443M44 492Q72 451 87 458Q90 478 44 492M59 481Q43 450 57 440Q74 446 59 481"/>
    </g>
   </g>`;
  return `<rect width="450" height="600" fill="#132646"/>
   <g fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path fill="#1c3a59" d="M-2 305Q7 234 94 182Q42 225 44 279Q71 257 80 255Q68 294 103 337L292 369Q372 302 368 223Q390 230 411 283Q415 217 389 176Q428 210 451 251L452 505L-1 557Z"/>
    <g transform="${n?'translate(235 283)':'translate(147 264) scale(.58)'}">
     <circle r="161" fill="#f8dda2" stroke="#a39074" stroke-width="1.4"/>
     <path stroke="#fce9b7" stroke-width="8" d="M-124-84Q-80-158-5-150M80-112Q151-61 144 1M-122-58L-111-79M-117-48L-91-90M-111-35L-99-54M-38-117L-6-138M0-128L13-141"/>
     <path stroke="#f3bf74" stroke-width="2" d="M-155-72A174 174 0 0 1 10-174M23-174L40-171M98-145A177 177 0 0 1 161-69M166-58Q176-27 174 4"/>
    </g>
    <path fill="#142d48" d="M-6 456Q52 385 119 407Q233 410 319 366Q410 344 454 386L455 603H-5Z"/>
    <g fill="#ffdb7d">
     ${stars.map(([x,y,r])=>`<path transform="translate(${x} ${y}) scale(${r/10})" d="M0-14Q0-2 10 0Q0 0 0 14Q-1 1-10 0Q-1 0 0-14"/>`).join('')}
     ${Array.from({length:34},(_,i)=>`<circle cx="${(i%2?372:7)+i*51%70}" cy="${20+i*71%417}" r="${1+i%3*.6}"/>`).join('')}
    </g>
    <g stroke="#502d27" stroke-width="3">
     <path fill="#cd572b" d="M175 484Q128 448 110 411C91 372 39 353 69 281C2 319-25 436 83 502Q133 531 192 525Z"/>
     <path fill="#ffe4b5" stroke="none" d="M64 288Q41 336 93 392L66 373L78 407L54 384L58 416L40 395L33 411Q10 342 64 288"/>
     <path stroke="#ed913e" stroke-width="6" d="M70 427Q89 464 124 480M53 431L78 464M106 427L121 449"/>
     <path fill="#df7234" d="M175 285Q123 346 110 425C94 483 148 524 219 511L285 512Q302 498 253 484Q252 410 233 362L240 300Z"/>
     <path fill="#ffedc7" stroke="none" d="M178 290L218 277Q224 380 264 468L208 444Q167 384 178 290"/>
     <path d="M125 426Q112 480 184 490Q218 493 232 505" stroke="#a7482c" stroke-width="5"/>
     <path fill="#254b5f" d="M137 303L231 288Q248 323 282 317L283 454Q195 461 152 417Q133 443 77 435L107 403L104 374Q122 364 137 303Z"/>
     <path fill="#da863b" d="M230 320Q264 309 277 280Q282 241 306 261Q320 287 298 311Q283 337 245 347Z"/>
     <path fill="#e37736" d="M132 229Q113 180 126 136Q172 148 197 186Q213 184 227 187Q246 151 274 147Q286 186 262 220Q265 241 281 245L290 250C269 309 219 336 149 298L111 272L133 268L106 252Z"/>
     <path stroke="none" fill="#3c2a2e" d="M127 139Q136 148 170 167Q151 166 134 178Q127 164 127 139M253 158L274 149L273 180Z"/>
     <path stroke="none" fill="#8d3932" d="M142 172Q164 171 186 198Q167 203 151 223ZM244 192L268 165L255 207Z"/>
     <path stroke="none" fill="#ffedc7" d="M117 256Q142 255 171 263Q187 244 230 263Q257 279 285 254Q259 323 192 309Q152 298 124 276L143 279Z"/>
     <path stroke="#f59e49" stroke-width="4" d="M152 232L161 226M158 241L176 229M183 219L194 209M197 221L207 213M220 208L228 205"/>
     <path stroke="#452934" stroke-width="4" d="M191 240Q206 259 220 236M249 231Q255 241 261 232M236 274Q249 282 263 274"/>
     <path fill="#302637" d="M272 247Q284 241 293 248L286 259Q277 257 272 247Z"/>
     <path stroke="#c94c36" stroke-width="5" d="M181 264l6-6m4 8 6-6m4 8 7-6"/>
     <path fill="#b23d32" d="M150 299Q188 320 227 310L242 342L206 337L178 355L170 325L142 321Z"/>
     <path fill="#ffd278" d="M172 316L180 330L190 318L182 308Z"/>
     <g transform="rotate(13 278 382)" stroke="#4a2628">
      <path stroke-width="6" d="M280 507V544"/>
      <path fill="#aa3f27" d="M270 331C241 304 201 343 222 373C239 397 229 406 219 418C176 464 219 516 276 514C355 520 373 445 334 418C316 404 316 393 333 374C355 342 319 306 285 331Z"/>
      <path fill="#d96a2c" d="M270 337C244 322 216 347 233 373Q252 396 229 425C196 465 230 505 278 504C334 507 360 460 326 426C308 408 302 390 324 369C351 330 298 323 285 337Z"/>
      <path stroke="#f19b4b" stroke-width="4" d="M242 345Q222 367 252 378M257 390Q257 416 232 442M225 456Q235 496 264 494M331 445Q347 481 308 493"/>
      <path fill="#562e32" d="M268 191H285L294 384L261 386Z"/>
      <path fill="#a44a2e" d="M271 215Q277 190 261 188C248 175 265 156 282 164Q293 172 282 188L284 221Z"/>
      <path stroke-width="5" d="M256 184H293M258 196H295M260 206H296"/>
      <path d="M269 177Q277 168 279 179" stroke="#e29248" stroke-width="3"/>
      <path d="M258 403C243 379 266 435 242 429M300 407C324 379 290 437 315 430" stroke-width="5"/>
      <path fill="#f8d586" d="M255 433Q275 428 301 432L304 445H251Z"/>
      <path fill="#392639" d="M267 449L278 511L293 448Z"/>
      <path stroke="#ffe5a4" stroke-width="1.3" d="M274 203L271 456M278 208V454M282 213L286 456"/>
     </g>
     <path stroke-width="7" stroke="#492533" d="M158 399L398 315"/>
     <path stroke-width="2.5" stroke="#fbe1a5" d="M165 403L399 321"/>
     <path fill="#da793f" d="M142 353Q148 389 167 381Q184 363 196 386C211 405 178 416 162 412Q126 405 124 384Z"/>
     <path fill="#2d6776" d="M162 326Q127 316 115 351Q108 375 132 396L164 374L149 354"/>
     <path stroke="#ffe097" d="M118 376L149 358M123 385L154 365M178 413Q201 426 227 425"/>
    </g>
    <g transform="translate(-12 83) scale(.62 .86)">${grass}</g>
    <g transform="translate(462 65) scale(-.62 .86)">${grass}</g>
   </g>
   ${this.paintedTitle('月下独奏','#ffdea0')}
   <text x="225" y="574" textLength="234" lengthAdjust="spacingAndGlyphs" font-size="22" font-weight="700" fill="#ffebbf" text-anchor="middle">松针剧场　7.21　19:30</text>`;
 },
 paintedTitle(title,ink){
  return `<g font-size="62" text-anchor="middle" font-weight="700" fill="${ink}">
   ${[...title].map((c,i)=>`<text transform="translate(${120+i*70} ${[75,68,65,73][i]}) rotate(${[-10,-5,4,10][i]})">${c}</text>`).join('')}
  </g>`;
 },
 // The same two final plates appear in the work index, the proof and the letter.
 plates(){
  return `<svg class="wed-plates" aria-hidden="true" width="0" height="0"><defs>
   <filter id="wed-chalk" color-interpolation-filters="sRGB" x="-2%" y="-2%" width="104%" height="104%">
    <feTurbulence type="fractalNoise" baseFrequency=".4" numOctaves="3" seed="9" result="grain"/>
    <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.7" xChannelSelector="R" yChannelSelector="G" result="ink"/>
    <feColorMatrix in="grain" values=".8 .55 .3 0 -.325 .8 .55 .3 0 -.325 .8 .55 .3 0 -.325 0 0 0 0 .46" result="tooth"/>
    <feBlend in="tooth" in2="ink" mode="soft-light"/>
   </filter>
   <g id="wed-bread">${this.bakery(2)}</g>
   <g id="wed-fox">${this.concert(2)}</g>
  </defs></svg>`;
 },
 print(project){
  return `<use href="#wed-${project===1?'bread':'fox'}"/>`;
 },
 bag(){
  return `<rect width="450" height="600" fill="#fff6da"/>
   <g stroke="#60927a" stroke-width="33" opacity=".52" transform="rotate(12 225 300)">
    ${Array.from({length:10},(_,i)=>`<path d="M${i*65-65}-60V680"/>`).join('')}
    ${Array.from({length:12},(_,i)=>`<path d="M-90 ${i*65-65}H550"/>`).join('')}
   </g>
   ${this.wheat(395,490,17,1.5)+this.wheat(366,436,2,1.3)}
   <g transform="rotate(-7 220 300)">
    <path fill="#362810" opacity=".27" transform="translate(15 9)" d="M71 50L397 78L387 552L327 578L48 568Z"/>
    <path fill="#93412a" d="M58 72L389 80L381 538L337 567L53 545Z"/>
    <path fill="#b64826" d="M353 94L389 80L381 538L340 563Z"/>
    <path fill="#ffcc8f" opacity=".34" d="M369 93L381 538L349 499Z"/>
    <path fill="#d95330" d="M48 70L349 79L344 564L55 562Z"/>
    <g transform="translate(49 120) scale(.66)">${this.print(1)}</g>
    <path fill="#753a21" opacity=".34" d="M52 127L338 135L351 85L53 71Z"/>
    <path fill="#e95e34" d="M47 47L380 58L354 120L41 117Z"/>
    <path fill="#ce482b" d="M44 62L361 80L367 93L40 86Z"/>
    <path fill="#fff8d4" opacity=".32" d="M45 49L372 59L360 65L45 60ZM51 135L57 491L64 453ZM56 518L57 531L339 552Z"/>
    <path fill="#762915" opacity=".3" d="M337 129L344 522L327 543ZM55 560L85 530L321 545L342 565Z"/>
    <g transform="translate(212 90)">
     <path fill="#fff1c7" d="M-41-15Q-23-57 25-34Q62-6 29 29Q-3 59-38 28Q-54 8-41-15"/>
     <text font-size="20" font-weight="700" fill="#7f3321" text-anchor="middle" y="-3">原麦</text><text font-size="15" fill="#94371e" text-anchor="middle" y="18">面包房</text>
    </g>
   </g>`;
 },
 tickets(){
  return `<rect width="450" height="600" fill="#203f55"/>
   <g transform="rotate(-16 225 300)" stroke="#5f8e92" fill="none">${Array.from({length:5},(_,i)=>'<path transform="translate(0 '+(i*13)+')" d="M-68 17Q155 112 310 40T570-25M-68 470Q100 396 260 506T575 536"/>').join('')}</g>
   ${[0,1].map(i=>`<g transform="translate(225 ${i?386:188}) rotate(${i?-8:5}) translate(-197 -99)">
     <rect x="5" y="11" width="393" height="199" fill="#142030" opacity=".57"/>
     <rect width="394" height="198" fill="#ffedba"/>
     <g transform="translate(6 6) scale(.31)">${this.print(2)}</g>
     <path fill="#15334b" d="M348 0H394V198H348Z"/>
     <path stroke="#90603f" stroke-dasharray="3 4" fill="none" d="M161 71L332 71M161 139L331 139M342 0V198"/>
     <g fill="#20324a" font-size="21">
      <text x="164" y="50" font-size="34" font-weight="700">月下独奏</text>
      <text x="164" y="101">松针剧场</text>
      <text x="164" y="127">7.21　19:30</text>
      <text x="164" y="176" font-weight="700">3 排　${i?5:6} 座</text>
     </g>
     <text fill="#f9dd96" x="370" y="41" font-size="20" writing-mode="vertical-rl" letter-spacing="8">入场副券</text>
     <path fill="#203f55" d="M331 0a10 10 0 0 0 22 0M331 198a10 10 0 0 1 22 0"/>
    </g>`).join('')}`;
 },
 drawing(project,n){
  const notes=project===1?[
   'M145 367C285 270 438 450 283 549C178 635 24 459 163 353M366 336Q369 390 336 399L360 398M336 399L345 372',
   'M162 383Q198 379 206 423L213 402M206 423L190 404M175 424L235 451M246 386L289 408'
  ]:[
   'M261 152C343 101 383 234 294 262C226 289 214 172 267 150M378 162Q350 150 333 167L338 145M333 167L359 163',
   'M120 146Q352 17 400 249L380 226M400 249L410 217M91 168Q64 182 54 230'
  ];
  const descriptions=project===1?['兔子抱着被蓝笔圈出的圆面包','长棍面包的刀口标在草稿上','白兔抱着长棍面包，两边是金色麦穗','格布上放着贴好封口签的面包纸袋']:
   ['蓝线圈出夜空里看不清的琴头','用蓝笔勾出月亮放大的范围','狐狸在满月下拉大提琴，琴弓指向星光','两张带副券的演出门票'];
  let drawing;
  if(n<2){
   const art=project===1?this.bakery(n):this.concert(n);
   drawing=n===1?`<g opacity=".79">${art}</g>`:
    art.replace(/fill="#(?!4a2a23|302637)\w+"/g,'fill="#fbefd6"').replace(/stroke="#\w+"/g,'stroke="#79695a"').replaceAll('<text ','<text stroke="#a39277" stroke-width="1" ');
   const mark=(color,width)=>`<path d="${notes[n]}" stroke="${color}" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="${width}"/>`;
   if(project===2&&n===1)drawing+=mark('#fff3c9',12);
   drawing+=mark('#2452aa',5);
  }else drawing=n===2?this.print(project):(project===1?this.bag():this.tickets());
  return `<svg class="wed-print" data-version="${n}" role="img" aria-label="${descriptions[n]}" viewBox="0 0 450 600">
    <g filter="url(#wed-chalk)">${drawing}</g>
   </svg>`;
 },
 sample(index){
  return `<span aria-hidden="true" class="wed-sample">${index?`<svg viewBox="0 0 450 600"><g filter="url(#wed-chalk)">${this.print(index)}</g></svg>`:''}</span>`;
 },
 render(s){
  const header=`<header class="wed-head">
    <div class="wed-sign">${this.sign}<b>周三画室</b><small>插画师 · 林满</small></div>
    ${s.contact?action('back',ic('ArrowLeft')+'返回作品',null,'wed-back'):action('contact','委托档期'+ic('ArrowRight'),null,'wed-link')}
   </header>`+this.plates();
  if(s.contact)return header+this.form(s);
  const p=this.projects[s.project],v=s.proof?3:s.version;
  const label=s.proof?p.sample+'，返回'+this.versions[s.version]:'当前为'+this.versions[v]+'，翻到'+this.versions[(v+1)%3];
  return header+`<article class="wed-work" aria-label="林满的插画作品集">
    <div class="wed-board">
     ${action('turn',s.project?this.drawing(s.project,v):this.art(v),null,'wed-cover','《'+p.title+'》'+label)}
    </div>
    <div class="wed-brief" aria-live="polite" aria-atomic="true">
     <div class="wed-title"><h2><em>${p.question}</em></h2><small>${p.client}<span>${s.proof?p.size:p.medium}</span></small></div>
     <p>${p.brief}</p>
    </div>
    <div class="wed-process">
     <div class="wed-switch" role="group" aria-label="对照《${p.title}》稿件">
      ${choices(this.versions,v,'version')}
      ${action('proof','<span>'+p.proof+'</span>',s.proof,'wed-proof',s.proof?p.sample+'，返回'+this.versions[s.version]:p.sample)}
     </div>
     <div class="wed-note" aria-live="polite" aria-atomic="true">
      <svg aria-hidden="true" viewBox="0 0 44 36" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"><path d="M41 9Q23 37 4 9M4 10L8 23M4 10L18 12"/></svg><p>${p.notes[v].replace('|','<br>')}</p>
     </div>
    </div>
    <div class="wed-index" role="group" aria-label="切换作品">
     ${this.projects.map(({category,title},i)=>action('project:'+i,this.sample(i)+'<span>'+category+'</span>',i===s.project,'wed-pick','《'+title+'》'+category)).join('')}
    </div>
   </article>`;
 },
 letter(s){
  const p=this.projects[s.project],reference='《'+p.title+'》的'+(s.proof?p.sample:this.versions[s.version]);
  return ['林满，你好！','我喜欢'+reference+'，想委托'+this.jobs[s.job][0]+'。','请问 '+s.slots[s.slot]+'可以开工吗？','请告知报价、交期和授权范围。'];
 },
 form(s){
  const [,time,scope,files]=this.jobs[s.job],[opening,ref,question,closing]=this.letter(s);
  return `<section class="wed-contact" aria-label="委托档期">
    <div class="wed-fields">
     <div class="wed-author"><h2><em>委托档期</em></h2></div>
     <div class="wed-options" role="group" aria-label="委托类型">
      <b>委托类型</b>${choices(this.jobs.map(j=>j[0]),s.job,'job')}
     </div>
     <div class="wed-options" role="group" aria-label="开工时间">
      <b>开工时间</b>${choices(s.slots,s.slot,'slot')}
     </div>
     <p class="wed-scope" aria-live="polite"><b>工期${time}</b><span>${scope}<br>${files}</span></p>
    </div>
    <div class="wed-letter">
     <div class="wed-address">${opening}<div class="wed-stamp" aria-hidden="true">${this.sample(s.project)}
      <svg viewBox="0 0 98 64" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 24Q18 17 33 24T65 24T96 24M2 32Q18 25 33 32T65 32T96 32M2 40Q18 33 33 40T65 40T96 40"/><circle cx="67" cy="32" r="30"/><circle cx="67" cy="32" r="26" stroke-dasharray="3 2"/></svg>
     </div></div>
     <p>${ref}${question.replace(s.slots[s.slot],'<span>'+s.slots[s.slot]+'</span>')}</p>
     <label>项目补充（选填）<textarea data-adjust="brief" rows="3" aria-label="项目补充" placeholder="用途、尺寸、预算等">\n${esc(s.brief)}</textarea></label>
     <p>${closing}</p>
     <div class="wed-send">${action('copy',ic('Copy')+'复制询问信',null,'wed-link')}<small role="status">仅复制，不发送</small></div>
     <div class="wed-message"></div>
    </div>
   </section>`;
 },
 act(s,op,n,r){
  if(op==='contact'||op==='back'){
   s.contact=op==='contact';
   queueMicrotask(()=>{
    r.scrollIntoView({block:'nearest',behavior:'instant'});
    if(r.contains(document.activeElement))document.activeElement.scrollIntoView({block:'nearest',behavior:'instant'});
   });
   return s.contact?'back':'contact';
  }
  if(op==='job'||op==='slot'){
   s[op]=n;
   const {scrollTop,selectionStart,selectionEnd}=$('[data-adjust=brief]',r);
   queueMicrotask(()=>{
    const field=$('[data-adjust=brief]',r);
    if(!field)return;
    field.setSelectionRange(selectionStart,selectionEnd);field.scrollTop=scrollTop;
   });
   return;
  }
  if(op==='project'){this.select(s,n)}
  else if(op==='version')s.version=n;
  if(op==='turn'&&!s.proof)s.version=(s.version+1)%3;
  if(op!=='project')s.proof=op==='proof'&&!s.proof;
  queueMicrotask(()=>{
   const cover=$('.wed-cover',r);
   if(!cover||!r.isConnected)return;
   const group=$('.wed-work',r),reader=r.closest('.study-body');
   const height=reader?.clientHeight||innerHeight;
   const edge=reader?.getBoundingClientRect(),box=group.getBoundingClientRect();
   if(group.offsetHeight+40<=height&&(box.top<(edge?.top||0)+17||box.bottom>(edge?.bottom||innerHeight)-5))
    group.scrollIntoView({block:'nearest',behavior:'instant'});
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    cover.animate({transform:['perspective(900px) rotateY(-16deg)','perspective(900px) rotateY(0)']},{duration:220,easing:'ease-out'});
  });
 },
 key(s,e,r){
  if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'&&s.contact){
   e.preventDefault();$('[data-choice=back]',r).click();return true;
  }
  const group=e.target.closest('.wed-switch,.wed-options,.wed-index');
  if(!group||!e.target.matches('button'))return;
  const all=$$('button',group),at=all.indexOf(e.target);
  const next={ArrowLeft:at-1,ArrowRight:at+1,ArrowUp:at-1,ArrowDown:at+1,Home:0,End:all.length-1}[e.key];
  if(next==null)return;
  const target=all[(next+all.length)%all.length];
  e.preventDefault();
  if(target!==e.target||target.getAttribute('aria-pressed')!=='true')target.click();
  return true;
 },
 bind(s,r){
  // Preserve the real draft field and ignore stale asynchronous copy replies.
  let serial=0;
  r.addEventListener('click',async event=>{
   if(!event.target.closest('[data-choice=copy]'))return;
   event.stopImmediatePropagation();
   const reply=$('.wed-message',r),status=$('.wed-send small',r),attempt=++serial;
   reply.replaceChildren();status.textContent='正在复制…';
   const [opening,ref,question,closing]=this.letter(s);
   const text=[opening,ref+question,s.brief.trim()?s.brief:'',closing].filter(Boolean).join('\n');
   try{
    await navigator.clipboard.writeText(text);
    if(attempt===serial&&reply.isConnected)status.textContent='询问信已复制，尚未发送。';
   }catch{
    if(attempt!==serial||!reply.isConnected)return;
    status.textContent='无法自动复制';
    reply.innerHTML='<label>请手动复制询问信<textarea aria-label="手动复制询问信" readonly rows="6">'+esc(text)+'</textarea></label>';
    const field=$('textarea',reply);field.focus({preventScroll:true});field.select();
    reply.scrollIntoView({block:'nearest',behavior:'instant'});
   }
  },true);
  r.addEventListener('input',e=>{
   if(e.target.dataset.adjust!=='brief')return;
   serial++;$('.wed-message',r).replaceChildren();$('.wed-send small',r).textContent='仅复制，不发送';
  });
  const reveal=()=>{
   const field=document.activeElement;
   if(r.contains(field)&&field.matches('textarea'))field.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  window.addEventListener('resize',reveal);
  window.visualViewport?.addEventListener('resize',reveal);
  return ()=>{
   window.removeEventListener('resize',reveal);
   window.visualViewport?.removeEventListener('resize',reveal);
  };
 }
});

// Instance: notepaper|loaf
defineInstance('notepaper',{
 title:'家用烘焙手账 · 柠檬磅蛋糕',icon:'NotebookPen',tip:'选一模或两模换算原料。翻到做法，在步骤旁记下调整和口感，保存后到记录页对照原配方。记录保存在本机浏览器。',
 typeSamples:['.pad-head p','.pad-head small'],
 tabs:['配方','做法','记录'],
 ingredients:[
  ['无盐黄油',100,'室温软化'],['低筋面粉',100,'过筛'],['细砂糖',80,'揉入皮屑'],['全蛋液',100,'室温打散'],
  ['柠檬皮屑',3,'只取黄皮'],['泡打粉',2,'混入面粉'],['糖粉',50,'过筛'],['柠檬汁',10,'现榨']
 ],
 steps:[
  ['打发黄油','糖量、黄油软硬度'],
  ['拌粉装模','面糊状态、入模量'],
  ['烘烤上色','实测温度、上色时间'],
  ['淋面与品尝','糖霜厚薄、口感']
 ],
 storage:'stylelab-lemon-loaf-v1',
 start(){
  const sample={date:'试做示例',tins:1,notes:['砂糖减到 70 g，柠檬香更明显。','','第 30 分钟盖锡纸，烤到 43 分钟。','糖霜很薄，第二天切片更湿润。']};
  let records=[sample],temporary=false;
  try{
   const data=JSON.parse(localStorage.getItem(this.storage));
   if(Array.isArray(data)&&data.length&&data.every(row=>row&&typeof row.date==='string'&&[1,2].includes(row.tins)&&
     Array.isArray(row.notes)&&row.notes.length===this.steps.length&&row.notes.every(t=>typeof t==='string')))records=data;
  }catch{temporary=true}
  return {page:0,tins:1,records,index:records.length-1,drafts:this.steps.map(()=>''),edits:{},positions:{},carets:{},turn:0,temporary,notice:''};
 },
 adopt(s,m){s.page=0;s.tins=m.tins||1},
 measures(text){
  return esc(text).replace(/\b\d{1,4}(?:[–-]\d{1,4})? *(?:g\b|°C|分钟)/g,'<span class="pad-unit">$&</span>');
 },
 recipe(s){
  const last=s.records.at(-1),i=last.notes.findIndex(Boolean);
  const lines=(a,b)=>this.ingredients.slice(a,b).map(([item,g,prep])=>
   `<div><dt>${item}</dt><dd>${prep}</dd><dd>${g*s.tins} g</dd></div>`).join('');
  return `<div class="pad-recipe">
    <div class="pad-memo">
     <figure><span role="img" aria-label="薄柠檬糖霜下的金黄磅蛋糕和两片细密的切面"></span>
      <figcaption>上下火 <span class="pad-unit">170 °C</span>　·　<span class="pad-unit">40–45 分钟</span></figcaption>
     </figure>
     <aside><button type="button" data-choice="history">${ic('NotebookPen')}${last.date==='试做示例'?'试做示例':'上次试做'} · ${last.tins} 模 ${ic('ArrowRight')}</button>
      <p>${this.measures(last.notes[i]||'')}</p></aside>
    </div>
    <div class="pad-ingredients" aria-live="polite" aria-atomic="true">
     <h3>蛋糕体</h3><dl>${lines(0,6)}</dl>
     <h3>柠檬糖霜</h3><dl>${lines(6,8)}</dl>
    </div>
   </div>
   <div class="pad-foot"><small>约可切 ${6*s.tins} 片</small>${action('method','看做法'+ic('ArrowRight'),null,'pad-button')}</div>`;
 },
 directions(tins){
  const g=i=>this.ingredients[i][1]*tins+' g';
  return [
   `烤箱预热到 170 °C。用 ${g(4)} 柠檬皮屑揉香 ${g(2)} 砂糖。与 ${g(0)} 软化黄油打到蓬松发白。`,
   `分四次打入 ${g(3)} 蛋液，每次等油蛋混匀。筛入 ${g(1)} 面粉和 ${g(5)} 泡打粉，翻拌至无干粉，${tins===2?'平分到两个铺好油纸的模具里':'装进铺好油纸的模具'}。`,
   '上下火 170 °C，中层烤 40–45 分钟。上色后可盖锡纸。竹签插入中心，拔出没有湿面糊就出炉。',
   `静置 10 分钟后脱模，放凉。将 ${g(7)} 柠檬汁逐渐拌入 ${g(6)} 糖粉，淋上薄薄一层，凝固后切片。`
  ];
 },
 entry(s){
  const past=s.page===2,current=past?s.records[s.index]:s.records.at(-1);
  const editing=past&&s.edits[s.index],notes=editing||s.drafts,read=past&&!editing;
  const directions=this.directions(past?current.tins:s.tins);
  const limit=s.records.length-1;
  const newer=action('record:'+(s.index+1),ic('ArrowRight'),null,'','后一炉',s.index===limit);
  const older=action('record:'+(s.index-1),ic('ArrowLeft'),null,'','前一炉',!s.index);
  const browse=past?`<div class="pad-review">
    <b>${esc(current.date)}　·　${current.tins} 模</b>
    ${limit?`<div>${older}<output>${s.index+1} / ${limit+1}</output>${newer}</div>`:''}
    ${read?action('edit',ic('Pencil')+'修改记录'):'<small>正在修改</small>'}
   </div>`:`<div class="pad-review"><b>本次试做　·　${s.tins} 模</b><small>${current.date==='试做示例'?'参考试做示例':'对照上次试做'}　·　${current.tins} 模</small></div>`;
  const rows=this.steps.map(([title,hint],i)=>{
   const annotation=current.notes[i];
   const field=`<textarea data-adjust="note${i}" rows="2" aria-label="${title}批注" placeholder="${hint}">${esc(notes[i])}</textarea>`;
   return `<section class="pad-step"><div><h3><span>${i+1}</span>${title}</h3><p>${this.measures(directions[i])}</p></div>
     <div class="pad-margin">
      ${!past&&annotation?`<p class="pad-prior"><b>${current.date==='试做示例'?'示例':'上次'}</b> ${this.measures(annotation)}</p>`:''}
      ${read?`<p class="pad-ink" tabindex="-1">${annotation?this.measures(annotation):'未记批注'}</p>`:field}
     </div></section>`;
  }).join('');
  const save=action('save',past?'保存修改':'保存试做记录',null,'pad-button','',!notes.some(t=>t.trim()));
  const hint=s.temporary?'浏览器存储不可用，仅在当前页面保留。':'至少写一处批注，保存在本机。';
  const footer=read?
   '<small>'+(s.temporary?'仅在当前页面保留。':'')+'</small>'+action('method',s.drafts.some(Boolean)?'继续试做':'再做一炉',null,'pad-button'):
   (editing?action('cancel','取消修改'):'<small>'+hint+'</small>')+save;
  return browse+`<div class="pad-status" role="status">${s.notice}</div>`+rows+'<div class="pad-foot">'+footer+'</div>';
 },
 render(s){
  return `<div class="pad-index" role="group" aria-label="手账纸签">${choices(this.tabs,s.page,'tab')}</div>
   <article class="pad-leaf">
    <header class="pad-head">
     <div><small>家用烘焙手账</small><h2>柠檬磅蛋糕</h2><p>18 × 8 × 6 cm 长模</p></div>
     ${s.page===2?'<b>试做记录</b>':'<div class="pad-tins" role="group" aria-label="烘焙份量">'+[1,2].map(t=>action('tins:'+t,t===1?'一模':'两模',s.tins===t)).join('')+'</div>'}
    </header>
    ${s.page===0?this.recipe(s):this.entry(s)}
   </article>`;
 },
 adjust(s,k,v,r){
  const key=s.page===2?s.index:'new',notes=s.edits[key]||s.drafts;
  const i=Number(k.slice(4)),input=$('[data-adjust="'+k+'"]',r);
  notes[i]=v;
  s.positions[key]={i,at:input.selectionEnd};
  $('[data-choice=save]',r).disabled=!notes.some(t=>t.trim());
 },
 // Locate the edited character even when a saved note spans several screenfuls.
 reveal(r,i,offset){
  const el=$$('.pad-ink',r)[i];if(!el)return;
  el.focus({preventScroll:true});
  const scroll=r.closest('.study-body'),rect=scroll?.getBoundingClientRect();
  const top=rect?.top||0,height=rect?.height||innerHeight;
  if(el.clientHeight<height*.7){el.scrollIntoView({block:'nearest',behavior:'instant'});return}
  const nodes=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),range=document.createRange();
  let node,at=Math.min(offset,el.textContent.length);
  while((node=nodes.nextNode())){
   if(node.length<at){at-=node.length;continue}
   range.setStart(node,Math.max(0,at-1));range.setEnd(node,Math.max(1,at));
   (scroll||window).scrollBy({top:range.getBoundingClientRect().top-top-height*.45,behavior:'instant'});
   break;
  }
 },
 act(s,op,n,r){
  const turn=++s.turn,from=s.page===2?s.index:'new';
  const inputs=$$('textarea',r);
  if(inputs.length)s.carets[from]=inputs.map(field=>[field.selectionStart,field.selectionEnd,field.scrollTop]);
  queueMicrotask(()=>{
   const saved=s.carets[s.page===2?s.index:'new'];
   if(!saved||turn!==s.turn)return;
   $$('textarea',r).forEach((field,i)=>{
    const [start,end,top]=saved[i];
    field.setSelectionRange(start,end);field.scrollTop=top;
   });
  });
  const moveTo=(selector,where='nearest')=>queueMicrotask(()=>{
   if(turn!==s.turn)return;
   const el=$(selector,r);if(!el)return;
   el.focus({preventScroll:true});el.scrollIntoView({block:where,behavior:'instant'});
  });
  s.notice='';
  if(op==='tins'){s.tins=n;return}
  if(op==='tab'||op==='method'||op==='history'){
   s.page=op==='tab'?n:op==='method'?1:2;
   if(op==='history')s.index=s.records.length-1;
   const key='tab:'+s.page;
   if(op!=='tab')moveTo('.pad-index','start');
   return key;
  }
  if(op==='record'){
   const dir=n>s.index?1:-1;
   s.index=n;
   return 'record:'+(s.records[n+dir]?n+dir:n-dir);
  }
  if(op==='edit'){
   s.edits[s.index]=[...s.records[s.index].notes];
   moveTo('[data-adjust=note0]');
   return 'note0';
  }
  if(op==='cancel'){delete s.edits[s.index];delete s.positions[s.index];delete s.carets[s.index];moveTo('[data-choice=edit]');return 'edit'}
  if(op==='save'){
   const editing=s.page===2,key=editing?s.index:'new';
   const notes=(editing?s.edits[key]:s.drafts).map(t=>t.trim());
   const prior=editing?s.records[s.index]:null;
   const changed=s.positions[key];
   delete s.positions[key];delete s.carets[key];
   const date=new Date().toLocaleDateString('zh-CN');
   if(editing){
    s.records[s.index]={...prior,date:prior.date==='试做示例'?date:prior.date,notes};
    delete s.edits[s.index];
   }else{
    s.records.push({date,tins:s.tins,notes});
    s.index=s.records.length-1;s.drafts=this.steps.map(()=>'');s.page=2;
   }
   try{localStorage.setItem(this.storage,JSON.stringify(s.records));s.temporary=false}
   catch{s.temporary=true}
   s.notice=s.temporary?'浏览器存储不可用，记录仅在当前页面保留。':editing?'已更新这次试做。':'试做记录已保存在本机。';
   if(changed)queueMicrotask(()=>{if(turn===s.turn)this.reveal(r,changed.i,changed.at)});
   else moveTo('[data-choice=edit]');
   return 'edit';
  }
 },
 bind(s,r){
  const reveal=()=>{
   const field=document.activeElement;
   if(r.contains(field)&&field.matches('textarea'))field.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  window.addEventListener('resize',reveal);
  window.visualViewport?.addEventListener('resize',reveal);
  return ()=>{
   window.removeEventListener('resize',reveal);
   window.visualViewport?.removeEventListener('resize',reveal);
  };
 }
});

// Instance: brutal-mono
defineInstance('brutal-mono',{
 title:'HACK / 24 · 会务胸牌制证与校对',icon:'Code',tip:'从名单选人，修改昵称、身份和排字。翻面核对签到时间、地点与组别，确认后可在本页回看和修改每张胸牌。',
 typeSamples:['.mono-guest-name','.mono-count small'],
 names:['LIN','KAI','MIA'],
 roles:['开发','设计','志愿者'],
 schedule:[['09:30','A 厅','01 组'],['10:00','B 厅','02 组'],['08:00','前台','接待组']],
 weights:[400,700,900],spacing:['紧','常规','松'],
 get guests(){return this.names.map((name,i)=>name+' / 0'+(i+1))},
 start(){
  return {i:0,people:this.names.map((name,i)=>({name,no:'0'+(i+1),team:i,weight:1,gap:1,back:false,ready:false,tools:false}))};
 },
 adopt(s,m){
  s.i=m.n??0;
  const card=s.people[s.i];
  if(!card.edited&&!card.ready){
   card.weight=m.active?2:1;card.gap=m.local?.wide?2:1;card.back=false;
  }
 },
 letters(str){
  return Array.from(new Intl.Segmenter('zh-CN').segment(str.trim()),item=>item.segment);
 },
 // Estimate the line measure in em. Keep grapheme clusters intact and the serial on its own baseline.
 setting({name,weight,gap,no}){
  const letters=this.letters(name),tracking=[-.055,0,.12][gap];
  const measure=line=>line.reduce((sum,c)=>sum+(/^[\x20-\x7e]$/.test(c) ? .61 : 1.06)+Math.max(0,tracking),0);
  const characters=letters.length>16?[...letters.slice(0,15),'…']:letters.length?letters:['未','署','名'];
  const total=measure(characters);
  let rows=[characters];
  if(total>4.55){
   let best=Infinity;
   for(let j=1;j<characters.length;j++){
    const left=characters.slice(0,j),right=characters.slice(j);
    const score=Math.abs(measure(left)-measure(right))+(/\s/.test(left.at(-1)+right[0])?0:1.2);
    if(score<best){rows=[left,right];best=score}
   }
  }
  const size=Math.min(rows.length>1?10.3:18.5,87/(Math.max(...rows.map(measure))+2.7));
  const text=rows.map(line=>'<span>'+esc(line.join('').trim())+'</span>').join('');
  return `<div class="mono-print" style="--mono-size:${size}cqw;--track:${tracking}em;--mono-weight:${this.weights[weight]}">
   <strong data-bold="${weight===2}">${text}</strong><bdi>/ ${no}</bdi></div>`;
 },
 badge(card){
  const {name,no,back,team}=card,[time,place,group]=this.schedule[team];
  return `<article class="mono-badge" aria-label="${no} 号胸牌${back?'背面':'正面'}">
   <div class="mono-tag"><b>HACK / 24</b><span>${this.roles[team]}</span></div>
   <div class="mono-proof">${back?`<div class="mono-check"><strong>${esc(name.trim())}</strong><span>/ ${no}</span></div>
    <div class="mono-itinerary"><span>签到时间<b>${time}</b></span><span>地点<b>${place}</b></span><span>组别<b>${group}</b></span></div>`:this.setting(card)}</div>
   ${back?'':'<div class="mono-band">'+place+'<i aria-hidden="true"></i>'+group+'</div>'}
  </article>`;
 },
 guest(card,i,active){
  const label=card.no+' '+(card.name.trim()||'未署名')+'，'+this.roles[card.team]+'，'+(card.ready?'已校对':'待校对');
  return action('guest:'+i,`<b>${card.no}</b><span class="mono-guest-name">${esc(card.name.trim()||'未署名')}</span><span class="mono-status">${card.ready?ic('Check'):''}</span>`,active,'',label);
 },
 editor(c){
  const n=this.letters(c.name).length,message=!n?'请填写昵称':n>16?'昵称最多 16 个字':'';
  return `<div class="mono-input">
    <label><b>昵称</b><input type="text" value="${esc(c.name)}" data-adjust="name" autocomplete="off" aria-label="胸牌昵称" aria-describedby="mono-length" aria-invalid="${!!message}">
     <span id="mono-length" aria-live="polite">${message||n+'/16'}</span></label>
    <div role="group" aria-label="参会身份"><b>身份</b>${choices(this.roles,c.team,'team')}</div>
   </div>
   <div class="mono-actions">
    <button type="button" data-choice="tools" aria-expanded="${c.tools}">字重 ${this.weights[c.weight]}　字距 ${this.spacing[c.gap]}${ic(c.tools?'ChevronUp':'ChevronDown')}</button>
    ${action('flip','翻面校对 '+ic('ArrowRight'),null,'mono-next','',!!message)}
   </div>
   ${c.tools?`<div class="mono-knobs">
    <div role="group" aria-label="昵称字重"><b>字重</b>${choices(this.weights,c.weight,'weight')}</div>
    <div role="group" aria-label="昵称字距"><b>字距</b>${choices(this.spacing,c.gap,'gap')}</div>
   </div>`:''}`;
 },
 render(s){
  const c=s.people[s.i],done=s.people.filter(p=>p.ready).length;
  const actions=c.ready?`<div class="mono-actions">
    ${action('flip',c.back?'查看正面':'查看背面')}${action('edit','修改胸牌 '+ic('Pencil'))}
   </div>`:c.back?`<div class="mono-actions">
    ${action('flip',ic('ArrowLeft')+' 返回正面')}${action('approve',ic('Check')+' 确认校对',null,'mono-next')}
   </div>`:this.editor(c);
  return `<header class="mono-heading">
    <h2>胸牌校对</h2><div class="mono-count" role="status"><small>已校对</small>${done} / ${s.people.length}</div>
   </header>
   <div class="mono-guests" role="group" aria-label="参会名单">${s.people.map((p,j)=>this.guest(p,j,j===s.i)).join('')}</div>
   <div class="mono-paper" data-ready="${c.ready}">${this.badge(c)}</div>
   <div class="mono-desk">${actions}</div>`;
 },
 adjust(s,k,v,r){
  const c=s.people[s.i];
  c.name=v;c.edited=true;
  const n=this.letters(v).length,warning=!n?'请填写昵称':n>16?'昵称最多 16 个字':'';
  $('[data-adjust=name]',r).setAttribute('aria-invalid',!!warning);
  $('#mono-length',r).textContent=warning||n+'/16';
  $('[data-choice=flip]',r).disabled=!!warning;
  $('.mono-proof',r).innerHTML=this.setting(c);
  $('.mono-guests [aria-pressed=true]',r).outerHTML=this.guest(c,s.i,true);
 },
 act(s,op,n,r){
  const c=s.people[s.i];
  if(op==='guest'){s.i=n;return}
  if(op==='tools')c.tools=!c.tools;
  if(['team','weight','gap'].includes(op)){c[op]=n;c.edited=true}
  if(op==='flip')c.back=!c.back;
  if(op==='approve'){c.ready=true;c.back=false;c.tools=false}
  if(op==='edit'){c.ready=false;c.back=false}
  if(['flip','approve','edit','tools'].includes(op)){
   requestAnimationFrame(()=>{
    const focus=document.activeElement;
    if(!r.contains(focus))return;
    const region=op==='tools'&&c.tools?$('.mono-knobs',r):$('.mono-badge',r);
    if(!region)return;
    const boundary=r.closest('.study-body')?.getBoundingClientRect(),height=boundary?.height||innerHeight;
    const box=region.getBoundingClientRect(),button=focus.getBoundingClientRect();
    const fits=Math.max(box.bottom,button.bottom)-Math.min(box.top,button.top)<height-12;
    if(fits)region.scrollIntoView({block:'nearest'});
    focus.scrollIntoView({block:!fits&&button.top>box.top?'end':'nearest'});
   });
   if(op==='approve'||op==='edit')return 'flip';
  }
 },
 key(s,e,r){
  if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return false;
  const c=s.people[s.i];
  if(e.key==='Escape'&&(c.back||c.tools)){
   e.preventDefault();e.stopPropagation();
   $('[data-choice='+(c.back?'flip':'tools')+']',r).click();return true;
  }
  if(e.key==='Enter'&&e.target.matches('[data-adjust=name]')){
   e.preventDefault();$('[data-choice=flip]',r).click();return true;
  }
  if(e.target.closest('.mono-guests')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();e.stopPropagation();
   const current=Number(e.target.dataset.choice.split(':')[1]);
   $('[data-choice="guest:'+((current+(e.key==='ArrowRight'?1:-1)+s.people.length)%s.people.length)+'"]',r).click();
   return true;
  }
 },
 bind(s,r){
  const reveal=()=>{
   const field=document.activeElement;
   if(r.contains(field)&&field.matches('input'))field.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  window.addEventListener('resize',reveal);
  window.visualViewport?.addEventListener('resize',reveal);
  return ()=>{
   window.removeEventListener('resize',reveal);
   window.visualViewport?.removeEventListener('resize',reveal);
  };
 }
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
  return `<div class="today-summary" style="--progress:${n/total*100}%"><small>星期三　/　5 月 14 日</small><div class="today-heading"><h2>今天</h2>
   ${action('hide','<b>'+n+' / '+total+'</b>',s.hide,'today-ring','只看待办，已完成 '+n+' 项，共 '+total+' 项')}</div>
   <p role="status">${n===total?'都完成了，休息一下吧。':'还有 '+(total-n)+' 件事'}</p></div>
   <div class="today-tasks">
    ${s.tasks.map((t,i)=>s.hide&&s.done.includes(i)?'':action('task:'+i,ic(s.done.includes(i)?'CircleCheck':'Circle')+'<span>'+esc(t)+'</span>',s.done.includes(i))).join('')}
    ${s.hide&&n===total?action('show','查看已完成的 '+n+' 项'):''}
    ${s.entry?`<label class="case-row"><input data-adjust="draft" value="${esc(s.draft)}" maxlength="36" aria-label="新任务" placeholder="写下要做的事">${action('add','添加',null,'','',!s.draft.trim())}</label>`:''}
    ${action('entry',ic(s.entry?'X':'Plus'),s.entry,'today-fab',s.entry?'收起输入':'新增任务')}</div>`;
 },
 adjust(s,k,v,r){s.draft=v;$('[data-choice=add]',r).disabled=!v.trim()},
 act(s,op,n){
  if(op==='task')toggleChoice(s.done,n);
  if(op==='show'){s.hide=false;return 'hide'}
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
    return `<article>${action('issue:'+i,ic(closed?'CircleCheck':'CircleDot')+'<span>'+t+'<small>#'+(162-i)+' <em>'+(mine?'已分派给我':'待分派')+'</em></small></span><b>'+tag+'</b>',i===s.open,'repo-title '+(closed?'is-closed':''))}
     ${s.open===i?'<div class="case-wrap">'+action('assign:'+i,mine?'取消分派':'分派给我',mine)+action('close:'+i,closed?'重新打开':'关闭议题',null,'repo-close', (closed?'重新打开':'关闭议题')+' #'+(162-i))+'</div>':''}</article>`;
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
// Each mock alert has a date and 14 closes, in cents, ending on that date.
const tradingRows=[
 ['NTH','06.28',[3962,4053,4006,3905,3948,4028,3972,3986,4066,4066,4020,4132,4114,4238]],
 ['MTR','06.29',[8923,8827,8782,8913,8720,8760,8831,8814,8783,8664,8684,8719,8686,8614]],
 ['OAK','06.30',[1618,1647,1581,1634,1628,1684,1624,1679,1634,1687,1736,1642,1721,1756]],
 ['FRM','06.30',[6274,6319,6391,6276,6383,6420,6399,6410,6438,6532,6487,6561,6545,6825]]
].map(([name,date,history])=>[name,history.at(-1)/100,(history.at(-1)-history.at(-2))/100,history,date]);
defineInstance('finance-terminal',{
 title:'行情自选终端',icon:'TrendingUp',tip:'每行是一条模拟行情记录。点代码看截至该日的走势，点表头切换 7 天或 14 天、涨跌值或涨跌幅。加星后可以只看自选。',
 start:()=>({i:0,pct:true,stars:[1],only:false,days:7}),
 adopt(s,m){s.i=m.n;s.days=m.active?14:7;s.pct=!m.local?.units;s.only=false},
 render(s){
  const rows=tradingRows,empty=s.only&&!s.stars.length,plot=line=>metricSparkline(line.slice(-s.days));
  const [symbol,price,diff,line,date]=rows[s.i],change=d=>(d>0?'+':'')+d.toFixed(2);
  return `<header class="case-row"><small>MARKET　/　模拟行情</small>${empty?'<span>★ 自选 0</span>':action('only',s.only?'全部行情':'★ 自选 '+s.stars.length,s.only)}</header>
    <div class="ticker-main">${empty?'<div><h2>暂无自选</h2><strong aria-hidden="true">—</strong><p class="ticker-empty">在全部行情中点 ☆ 添加</p></div><span class="ticker-placeholder" aria-hidden="true">☆</span>':
     `<div><h2>${symbol} <time datetime="${date.replace('.','-')}">${date}</time></h2><strong>${price.toFixed(2)}</strong><p class="${diff<0?'ticker-fall':''}">${change(diff)}　${change(diff/(price-diff)*100)}%</p></div><span>${plot(line)}</span>`}</div>
    <div class="ticker-table"><div><b>代码</b>${action('period',s.days+' 天'+ic('ChevronDown'),null,'','当前 '+s.days+' 天，切换走势图周期')}<b>报价</b>${action('unit',s.pct?'涨跌 %':'涨跌值',null,'','切换涨跌值与涨跌幅')}</div>
    ${rows.map(([name,v,d,l,day],i)=>s.only&&!s.stars.includes(i)?'':'<div>'+action('star:'+i,s.stars.includes(i)?'★':'☆',s.stars.includes(i),'','收藏 '+name)+action('symbol:'+i,'<b>'+name+'<time datetime="'+day.replace('.','-')+'">'+day+'</time></b><span>'+plot(l)+'</span><b>'+v.toFixed(2)+'</b><b>'+change(s.pct?d/(v-d)*100:d)+(s.pct?'%':'')+'</b>',s.i===i,d<0?'ticker-fall':'')+'</div>').join('')||action('all','查看全部行情',null,'ticker-all')}</div>`;
 },
 act(s,op,n){
  if(op==='period')s.days=s.days===7?14:7;
  if(op==='unit')s.pct=!s.pct;
  if(op==='symbol')s.i=n;
  if(op==='star')toggleChoice(s.stars,n);
  if(op==='only')s.only=!s.only;
  if(op==='all'){s.only=false;return 'symbol:'+s.i}
  if(s.only&&!s.stars.includes(s.i)&&s.stars.length)s.i=s.stars[0];
  if(op==='star'&&s.only)return s.stars.length?'star:'+s.i:'all';
 }
});

// Instance: wellness|ryokan
// The calendar covers June and July 2027. Day 31 is July 1, so nights can span both months.
const ryokanMonth=d=>d>30?7:6;
const ryokanDay=d=>d>30?d-30:d;
const ryokanDate=d=>ryokanMonth(d)+'月'+ryokanDay(d)+'日';
const ryokanWeek=d=>(d+1)%7;
const ryokanFull=d=>[5,6,12,21,27,36,45,46,57,61].includes(d);
const ryokanYen=n=>'¥'+n.toLocaleString('zh-CN');
const ryokanRate=(day,guests)=>1680+(guests-1)*360+(ryokanWeek(day)>=5?280:0);
const ryokanBill=({arrival,leave,guests})=>Array.from({length:leave-arrival},(_,i)=>{
 const day=arrival+i;
 return {day,rate:ryokanRate(day,guests)};
});
const ryokanTotal=stay=>ryokanBill(stay).reduce((sum,n)=>sum+n.rate,0);
function ryokanCalendar(s){
 const choosing=!s.leave,first=s.month===6?1:31;
 const end=s.arrival+1;
 let last=end;
 while(last<Math.min(s.arrival+4,61)&&!ryokanFull(last))last++;
 const months=[6,7].map(m=>action('month:'+m,m+' 月',s.month===m,'','2027年'+m+'月',
  choosing&&(m<ryokanMonth(end)||m>ryokanMonth(last)))).join('');
 const days=Array.from({length:s.month===6?30:31},(_,i)=>i+first);
 const enabled=d=>choosing?d>=end&&d<=last:!ryokanFull(d);
 const focus=days.find(d=>d===s.arrival&&enabled(d))??days.find(enabled);
 const cells=days.map(d=>{
  const full=ryokanFull(d),selected=d===s.arrival||d===s.leave;
  const label=ryokanDate(d)+'，'+(d===s.arrival?'入住':d===s.leave?'离店':choosing&&enabled(d)?'可离店':
   full?'满房':!enabled(d)?'不可离店':'含餐房价 '+ryokanYen(ryokanRate(d,s.guests)));
  const pos=d===s.arrival?'from':d===s.leave?'to':d>s.arrival&&d<s.leave?'between':'';
  return `<span data-range="${pos}"><button type="button" data-choice="day:${d}" aria-label="${label}" aria-pressed="${selected}" tabindex="${d===focus?0:-1}"${enabled(d)?'':' disabled'}${full&&!selected&&!enabled(d)?' class="ryokan-full"':''}>${ryokanDay(d)}</button></span>`;
 }).join('');
 return `<div class="ryokan-calendar">
  <div class="case-row"><span>2027 年</span><div class="ryokan-pick" role="group" aria-label="预订月份">${months}</div></div>
  <div class="ryokan-grid" data-choosing="${choosing}" role="group" aria-label="${s.month}月，${choosing?'选择离店日':'选择入住日'}">
   ${[...'日一二三四五六'].map(w=>'<small>'+w+'</small>').join('')}<i style="grid-column:span ${ryokanWeek(first)}"></i>${cells}
  </div>
  <div class="ryokan-rule">${choosing?'请选择离店日'+action('restart','重选入住日'):'<span>划线日已满房</span><span>可连住 1 至 4 晚</span>'}</div>
 </div>`;
}
function ryokanQuote(s){
 const {arrival,leave,guests,saved,editing}=s,confirmed=saved&&!editing;
 const lines=ryokanBill(s),total=ryokanTotal(s);
 const guestsRow=[1,2,3].map(n=>action('guest:'+n,n+' 位',guests===n)).join('');
 const difference=saved&&leave?total-ryokanTotal(saved):0;
 const original=saved&&editing?`<div class="ryokan-original">原预订　${ryokanDate(saved.arrival)} – ${ryokanDate(saved.leave)} · ${saved.guests} 位　${ryokanYen(ryokanTotal(saved))}
   ${leave?'<b>'+(difference?(difference>0?'增加 ':'减少 ')+ryokanYen(Math.abs(difference)):'总价不变')+'</b>':''}</div>`:'';
 return `<div class="ryokan-quote">
  <div class="case-row"><span>入住人数</span><div class="ryokan-pick" role="group" aria-label="入住人数">${guestsRow}</div></div>
  <div class="ryokan-bill" role="status">
   <div class="case-row"><span>${leave?lines.length+' 晚 · '+guests+' 位':'入住日'}</span><span>${leave?'含餐总价':'离店日'}</span></div>
   <div class="case-row"><strong>${ryokanDate(arrival)}${leave?' – '+ryokanDate(leave):''}</strong><output>${leave?ryokanYen(total):'待选择'}</output></div>
  </div>
  <div class="ryokan-breakdown">${lines.map(({day,rate})=>`<div class="case-row"><span>${ryokanDate(day)}　周${'日一二三四五六'[ryokanWeek(day)]}</span><span>${ryokanYen(rate)}</span></div>`).join('')||'<p>选中离店日后即可核对房费。</p>'}
   <small>人民币计价，含晚餐、次日早餐及税费。</small>
  </div>
  ${original}
  <div class="ryokan-submit">
   ${confirmed?'<strong role="status">'+ic('CircleCheck')+' 已模拟预订</strong>'+action('change','修改预订'):
   (editing?action('restore','取消修改'):'')+action('reserve',editing?'确认修改':'模拟预订',null,'ryokan-reserve','',!leave)}
  </div>
  <small>仅在本页保留，不会扣款或向旅馆下单。</small>
 </div>`;
}
function ryokanPlan(){
 // Keep the deck, lantern and bath on the same sides as in the courtyard photograph.
 return `<svg class="ryokan-plan" viewBox="0 0 340 225" role="img" aria-label="客房平面图。由下方玄关进入和室，洗面间在右。临庭的木廊右侧是桧木私汤。">
  <g fill="#d4dbc6"><path d="M11 78Q-5 32 36 21Q68 1 117 15C166 34 190-6 246 9Q333 20 327 86Z"/>
   <path fill="#a6b999" d="M13 73Q-3 48 28 42Q58 26 74 51Q83 60 101 57Q132 53 137 77M182 72Q176 36 216 43Q232 8 267 19Q307 6 315 37Q342 52 324 82Z"/>
  </g>
  <g fill="none" stroke="#607d5c" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
   <path d="M60 6C78 2 85 13 84 22C115 21 109 51 86 50C86 62 59 67 50 54C28 57 19 45 26 32C16 18 33 5 45 11Q48 4 60 6ZM40 26L57 36L76 15M45 48L57 36L86 35M57 36L54 19"/>
   <path d="M217 37Q206 20 231 18Q245 -2 264 12Q292 8 296 25Q320 30 309 49Q289 65 276 53Q250 69 236 50Q212 54 217 37ZM237 27L260 37L271 16M244 47L260 37L284 43"/>
  </g>
  <g fill="#faf3df" stroke="#826749" stroke-width="1.5">
   <path d="M20 72H217V55H317V198H20Z"/>
   <path fill="#e8d2af" d="M20 72H217V55H317V103H20Z"/>
   <path stroke="#b7976e" stroke-width=".65" d="M20 78H217M20 84H217M20 90H217M20 96H217M217 62V103M224 62V103M231 62V103M238 62V103"/>
   <rect x="243" y="58" width="70" height="41" rx="3" fill="#cda777"/>
   <rect x="248" y="63" width="60" height="31" rx="1.5" fill="#c0d7cd"/>
   <path stroke="#baaa86" stroke-width=".85" d="M20 147H220M69 104V198M122 104V198M171 104V198M220 104V198M220 172H317"/>
   <path stroke="#5c503f" stroke-width="4" fill="none" d="M20 102V198H134M168 198H317V102M20 103H46M110 103H129M206 103H239M293 103H317M220 103V145M220 168V198"/>
   <path fill="none" d="M23 105H85M65 101H118M121 105H166M161 101H208M238 105H271M269 101H295M217 131V157M222 156V176M134 198V166Q166 166 168 198"/>
   <rect x="42" y="125" width="14" height="22" rx="3" fill="#adba96"/>
   <rect x="86" y="125" width="14" height="22" rx="3" fill="#adba96"/>
   <circle cx="71" cy="136" r="19" fill="#d6b88f"/><circle cx="67" cy="132" r="4"/><circle cx="77" cy="139" r="2"/>
   <circle cx="33" cy="115" r="6" fill="#f4b464"/>
   <rect x="235" y="151" width="27" height="14" rx="2"/><ellipse cx="248.5" cy="158" rx="7" ry="4"/>
   <rect x="277" y="112" width="32" height="52" rx="2" fill="#dfdfcd"/>
   <path d="M281 115L306 160M281 160L306 115" stroke-width=".8" stroke="#988c70"/>
  </g>
  <g text-anchor="middle" fill="#453423" style="font:14px var(--copy-font)">
   <text x="150" y="46">庭院</text><text x="150" y="92" stroke="#e8d2af" stroke-width="3" paint-order="stroke">木廊</text>
   <text x="278" y="84">私汤</text><text x="150" y="138">和室</text><text x="249" y="135">洗面</text>
   <text x="149" y="220">玄关</text>
  </g>
 </svg>`;
}
defineInstance('wellness',{
 title:'栖庭温泉旅馆 · 客房预订',icon:'CalendarDays',
 tip:'点照片看同一间客房的晨昏。选入住日、离店日与人数，核对含餐总价。模拟预订后可以改期。',
 typeSamples:['.ryokan-layout p','.ryokan-room small'],
 start:()=>({part:0,arrival:17,leave:19,month:6,guests:2,saved:null,editing:false}),
 adopt(s,m){s.part=m.n},
 mark:`<svg aria-hidden="true" viewBox="0 0 48 48">
   <circle cx="29" cy="15" r="7.4" fill="#d98b5b"/>
   <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <path d="M3 24a21 21 0 1 1 42 0M4 30C15 16 30 37 44 23M7 36C19 24 27 40 43 30M13 41C21 35 29 43 38 38"/>
   </g></svg>栖庭`,
 hours:[['晨光','07:30','SunDim'],['午后','14:00','Sun'],['入夜','19:30','Moon']],
 next(i){return this.hours[i][0]+'的庭院私汤客房，切换至'+this.hours[(i+1)%3][0]},
 photo(i){
  const right=i%2,lower=i>1;
  return `<span class="ryokan-photo" data-view="${i}" style="--x:${right?-100:0}%;--y:${lower?-100:0}%;--crop:${right?75:25}% ${lower?78:28}%" aria-hidden="true"></span>`;
 },
 render(s){
  const lowest=s.leave?Math.min(...ryokanBill(s).map(n=>n.rate)):ryokanRate(s.arrival,s.guests);
  const stay=ryokanDate(s.arrival)+(s.leave?' – '+ryokanDate(s.leave):' 入住')+' · '+s.guests+' 位';
  const times=this.hours.map(([label,time,icon],i)=>action('part:'+i,ic(icon)+'<span>'+label+'<time>'+time+'</time></span>',s.part===i)).join('');
  return `<header class="ryokan-top case-row">
    <div>${this.mark}<small>温泉旅馆</small></div>
    ${action('book',ic('CalendarDays')+(s.saved?'查看预订':'查看房价'))}
   </header>
   <div class="ryokan-room">
    ${action('next',this.photo(s.part),null,'ryokan-window',this.next(s.part))}
    <div class="ryokan-name"><h2>庭院私汤客房</h2><small>52 m²　·　1 至 3 位　·　含早晚餐</small>
     <div class="ryokan-rate" role="status"><span>${stay}</span><b><span>${s.leave?'每晚':'首晚'} </span>${ryokanYen(lowest)}${s.leave?'<span> 起</span>':''}</b></div></div>
    <div class="ryokan-times" role="group" aria-label="客房采光">${times}</div>
   </div>
   <section class="ryokan-layout" aria-label="房型与设施">
    <div>${ryokanPlan()}<h3>临庭和室</h3>
     <p>白天在窗边的矮桌用茶。晚餐时，我们会收起茶席，按入住人数在榻榻米上铺好寝具。</p>
    </div>
    <div><div class="ryokan-bath" role="img" aria-label="树荫下的桧木汤池，木质出水口朝向庭院">${this.photo(3)}</div>
     <h3>独享桧木汤池</h3><p>推开和室的移门，沿木廊向右就是私汤。院墙与树木遮住外侧视线，住客全天可用。</p>
    </div>
   </section>
   <section class="ryokan-booking" aria-label="日期与房价">
    <div class="ryokan-heading"><h3>${s.editing?'修改预订':s.saved?'我的预订':'选择住期'}</h3><small>15:00 入住　·　11:00 离店</small></div>
    ${ryokanCalendar(s)}${ryokanQuote(s)}
   </section>`;
 },
 act(s,op,n,root){
  if(op==='part'||op==='next'){s.part=op==='part'?n:(s.part+1)%3;return}
  if(op==='book'||op==='change'){
   if(op==='change')s.editing=true;
   $('.ryokan-booking',root).scrollIntoView({block:'start'});
   return 'month:'+s.month;
  }
  if(op==='month'){s.month=n;return}
  if(op==='reserve'&&s.leave){
   s.saved={arrival:s.arrival,leave:s.leave,guests:s.guests};
   s.editing=false;
   return 'change';
  }
  if(op==='restore'){
   Object.assign(s,s.saved,{editing:false,month:ryokanMonth(s.saved.arrival)});
   delete s.previous;
   return 'change';
  }
  if(op==='restart'){
   Object.assign(s,s.previous);
   delete s.previous;
   return 'day:'+s.arrival;
  }
  if(op==='guest'&&s.guests===n)return;
  if(s.saved)s.editing=true;
  if(op==='guest')s.guests=n;
  if(op==='day'){
   if(s.leave){
    s.previous={arrival:s.arrival,leave:s.leave,month:ryokanMonth(s.arrival)};
    s.arrival=n;s.leave=0;s.month=ryokanMonth(n+1);
    return 'day:'+(n+1);
   }
   s.leave=n;
   delete s.previous;
   if(ryokanFull(n)){
    s.month=ryokanMonth(s.arrival);
    return 'day:'+s.arrival;
   }
  }
 },
 key(s,e,root){
  const field=e.target.dataset.choice||'';
  if(field.startsWith('part:')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();e.stopPropagation();
   $('[data-choice="part:'+((s.part+(e.key==='ArrowRight'?1:2))%3)+'"]',root).click();
   return true;
  }
  if(!field.startsWith('day:'))return;
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
  if(!delta&&e.key!=='Home'&&e.key!=='End')return;
  e.preventDefault();e.stopPropagation();
  const to=Number(field.slice(4))+delta;
  if(to>=1&&to<=61&&ryokanMonth(to)!==s.month){
   const month=$('[data-choice="month:'+ryokanMonth(to)+'"]',root);
   if(!month.disabled)month.click();
  }
  const dates=$$('.ryokan-grid button:enabled',root);
  const target=e.key==='Home'?dates[0]:e.key==='End'?dates.at(-1):
    (delta<0?dates.reverse():dates).find(el=>(Number(el.dataset.choice.slice(4))-to)*delta>=0);
  if(target){
   for(const d of dates)d.tabIndex=d===target?0:-1;
   target.focus();
  }
  return true;
 }
});

// Instance: pixel8
// One four-tone, 120 × 80 display for the label art, the shelf and the playing field.
const pocketGames=[
 {title:'灯塔来信',goal:'转动镜片，把灯光引向帆船',win:'帆船收到灯塔的信号',stages:'小石滩 浅水湾 风铃岛 月牙湾 低潮岬 银沙滩 东礁港 双子屿 回声湾 极光港'.split(' ')},
 {title:'云间邮航',goal:'调整高度，逐列收取信件',win:'云间的信件全部收齐',stages:'初升谷 微风原 云杉岭 晴空港 白云涧 高空桥 彩霞隘 星尘谷 远山镇 天空城'.split(' ')},
 {title:'松林夜车',goal:'拨动开关，点亮全部信号灯',win:'信号灯全亮，夜车出发',stages:'小溪站 松林坡 汽笛桥 林中谷 山茶站 樟木林 望星台 螺旋岭 长青镇 晨雾站'.split(' ')}
];
const pocketPad=value=>String(value).padStart(2,'0');
const pocketMeter=value=>`<span class="pocket-bars" role="img" aria-label="已通关 ${value} / 10">${Array.from({length:10},(_,i)=>'<i'+(i<value?' class="on"':'')+'></i>').join('')}</span>`;
const pocketLogo=`<svg class="pocket-logo" viewBox="0 0 57 9" aria-label="Pocket 8" role="img" fill="currentColor" shape-rendering="crispEdges"><path fill-rule="evenodd" d="M0 1h6v1h1v4H6v1H2v2H0zm2 2v2h3V3zM9 1h5v1h1v6h-1v1H9V8H8V2h1zm1 2v4h3V3zM17 1h6v2h-5v4h5v2h-6V8h-1V2h1zM24 1h2v3h1V3h1V2h1V1h2v2h-1v1h-1v2h1v1h1v2h-2V8h-1V7h-1V6h-1v3h-2zM32 1h7v2h-5v1h4v2h-4v1h5v2h-7zM40 1h7v2h-2v6h-3V3h-2zM51 0h5v1h1v3h-1v1h1v3h-1v1h-5V8h-1V5h1V4h-1V1h1zm1 2v1h3V2zm0 4v1h3V6z"/></svg>`;
const pocketIcons=[
 'M8 0h2v2h2v1h2v2H4V3h2V2h2zM5 6h2v3h4V6h2v3h2v2H3V9h2zM6 12h6v1H6zM5 14h8v2h3v2H2v-2h3zM0 6h3v2H0zM15 6h3v2h-3z',
 'M6 0h6v1h2v2h2v6h-1v2h-2v2H5v-2H3V9H2V3h2V1h2zM6 2v2H4v4h2V4h2V2zM7 14h4v1h1v2h-1v1H7v-1H6v-2h1z',
 'M0 3h8v2H7v3h3V5H9V3h5v2h-1v3h2v1h1v4H0zM2 5v3h3V5zM0 14h17v1h1v1h-3v2h-3v-2H6v2H3v-2H0zM11 0h3v1h-3zM15 1h3v1h-3z'
];
function pocketIcon(i){
 return `<svg viewBox="0 0 18 18" aria-hidden="true" fill="currentColor" shape-rendering="crispEdges"><path fill-rule="evenodd" d="${pocketIcons[i]}"/></svg>`;
}
function pocketPicture(i,play){
 const palette=['#163d2d','#527545','#a8bf65','#ecf5ad'];
 const path=(v,d)=>`<path fill="${palette[v]}" d="${d}"/>`;
 const box=(x,y,w=1,h=1)=>`M${x} ${y}h${w}v${h}h-${w}z`;
 const layer=(x,y,d)=>`<g transform="translate(${x} ${y})">${d}</g>`;
 const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
 const cloud=(x,y,v)=>layer(x,y,path(v,'M0 5h3V3h3V1h6V0h5v1h3v2h2v1h4v1h3v1H0zM6 7h8v1H6zM23 7h9v1h-9z'));
 const pine=(x,y,v)=>layer(x,y,path(v,'M5 0h1v3h1v2h1v2H7v1h2v2h1v1H8v1h1v2h2v2H6v3H5v-3H0v-2h2v-2h1v-1H1v-1h1V8h2V7H3V5h1V3h1z'));
 const moon=(x,y)=>layer(x,y,path(3,'M4 0h8v1h2v2h1v2h1v6h-1v2h-1v2h-2v1H4v-1H2v-2H1v-2H0V5h1V3h1V1h2z'));
 const mountains=path(1,'M0 48h6v-3h4v-3h3v-3h5v3h4v3h3v3h5v3h4v2h6v-3h4v-2h4v-3h4v-4h4v-4h6v3h3v2h4v4h3v2h7v3h5v-3h4v-2h4v-3h4v-2h5v3h3v2h5v3h6v-2h5v20H0z');
 let art='';
 if(i===0){
  art=path(1,box(0,0,120,80))+path(2,box(0,34,120,29))+
   path(2,repeat(39,j=>box((j*29+7)%117,(j*13+6)%33)))+moon(13,7)+
   path(3,'M45 11h1v2h2v1h-2v2h-1v-2h-2v-1h2zM66 6h1v1h1v1h-1v1h-1V8h-1V7h1zM108 18h1v2h2v1h-2v2h-1v-2h-2v-1h2z')+
   cloud(-7,22,2)+cloud(28,29,2)+cloud(102,27,2)+cloud(48,32,3)+
   path(3,'M0 31h16v1H0zM19 32h8v1h-8zM7 35h28v1H7zM39 35h4v1h-4zM0 40h74v1H0z')+
   path(1,'M0 43h4v-2h4v-2h5v2h4v2h3v2h4v2h5v1h9v-2h4v-1h3v-2h5v1h4v2h5v1h7v2h9v5H0z')+
   path(0,'M0 49h6v-2h5v1h6v2h4v1h8v1h20v2H0z')+path(3,box(0,53,120,2))+
   path(1,box(0,55,120,25))+path(2,box(0,55,120,4)+repeat(43,j=>box((23*j+1)%91,59+(j*7)%21,2+(j*13)%8)))+
   path(3,repeat(13,j=>box(10+(j*17)%18,54+j*2,4+(j*5)%9)))+
   path(0,'M0 78h7v-1h7v-1h4v1h12v1h8v1h12v1H0zM45 75h9v1h-9zM32 71h6v1h-6zM1 67h7v1H1z')+
   path(0,'M47 80v-4h5v-2h3v-3h7v-4h4v-7h5v-5h4v-3h4v-4h13v2h13v-4h15v34z')+
   path(1,'M55 75h5v-3h4v-2h4v-6h2v-3h3v-4h3v-4h6v3h-3v5h-3v3h-4v6h-4v2h-5v2h-3v2h-5zM74 76h4v-6h2v-3h4v-3h3v4h-2v4h-3v4h-4v3h-4zM93 66h3v-5h3v-3h7v3h-4v2h-3v4h-6zM103 75h4v-5h4v-7h7v2h-3v5h-4v5h-4v2h-4z')+
   path(2,'M68 58h4v-4h3v-3h4v-2h10v2h-8v3h-5v1h-3v4h-5zM58 71h5v-3h3v-3h2v5h-4v2h-6zM73 66h2v2h-2zM90 58h4v1h-4zM80 61h3v1h-3z')+
   pine(108,30,0)+pine(113,34,0)+pine(100,33,1)+
   path(0,'M96 42h2v-2h2v-2h3v-3h2v4h2v2h2v2h2v2h-2v7H96z')+path(3,'M99 44h8v6h-8z')+path(1,'M101 46h2v4h-2zM104 46h2v2h-2z')+
   // The lantern window is the same light source in the scene and in play.
   path(0,'M90 3h2v5h2v1h2v2h2v1h2v2h-2v8h2v-2h1v6h-4v5h1v7h1v7h1v6H81v-6h1v-7h1v-7h1v-5h-4v-6h1v2h2v-8h-2v-2h2v-1h2V9h2V8h3z')+
   path(3,'M85 15h11v7H85zM86 27h6v5h-6zM85 38h8v5h-8zM84 43h9v7h-9z')+
   path(2,'M86 11h3v-1h3v1h-2v1h-4zM93 27h2v5h-2zM93 38h3v6h1v6h-4zM82 23h17v1H82zM86 34h6v2h-6z')+
   path(1,'M89 29h2v3h-2zM89 39h2v3h-2zM95 15h1v7h-1zM87 15h1v7h-1z')+
   path(0,'M88 45h4v6h-4zM89 4h-5V1h5z')+
   (play?'':path(3,'M86 17H76v1H65v1H54v1H43v1H32v1H21v1H10v1H0v8h10v-1h11v-1h11v-1h11v-1h11v-2h11v-2h11v-2h10z')+
    path(0,'M39 36h2v1h2v1h1v-1h2v-1h2v1h-2v1h-1v1h-3v-1h-1v-1h-2zM53 31h2v1h1v1h1v-1h1v-1h2v1h-2v1h-1v1h-2v-1h-1v-1h-1z'));
  const ship=play?play.boat:27;
  art+=(play?.overlay||'')+layer(ship,64,path(0,'M-10 1H9v2H7v2H-6V4h-2V3h-2zM-1-16h1V1h-1zM0-15h5v2H0zM-3-14h2V0h-10v-4h2v-3h2v-3h2v-4zM0-12h3v3h2v3h2v2h1v4H0z')+
   path(3,'M-2-13v12h-8v-2h2v-3h2v-3h2v-4zM1-11h1v3h2v3h2v2h1v2H1zM-11 5h4v1h-4zM-4 5H9v1H-4z')+path(2,'M-6 2h9v1h-9zM-2 7h7v1h-7z'));
 }else if(i===1){
  art=path(2,box(0,0,120,80))+moon(80,8)+cloud(0,12,3)+cloud(91,19,3)+cloud(23,31,3)+cloud(59,35,3)+mountains+
   path(3,'M50 44h3v-4h4v-3h5v3h3v2h4v3h-4v-1h-5v-2h-4v3h-6zM10 43h3v-4h5v3h4v2h-5v-1h-3v2h-4z')+
   path(0,'M0 58h6v1h9v3h7v2h7v3h9v3h12v2h17v-3h10v-3h7v-2h8v-2h7v-2h6v-3h9v-2h6v25H0z')+
   path(2,'M0 65h6v-2h9v3h9v3h10v2h9v3h20v-1h8v-2h10v-2h9v-3h12v-2h8v-2h10v18H0z')+
   cloud(-5,69,3)+cloud(27,75,3)+cloud(66,71,3)+cloud(96,69,3)+
   repeat(7,j=>pine(93+j*4,61-(j*7)%17,0))+repeat(6,j=>pine(j*4-5,46+(j*5)%16,0));
  if(!play){
   art+=layer(44,6,path(0,'M-7 0H7v1h5v2h3v3h3v4h2v5h1v10h-1v5h-2v4h-3v3h-3v3h-2v3H7v4H-7v-4h-3v-3h-2v-3h-3v-3h-3v-4h-2v-5h-1V15h1v-5h2V6h3V3h3V1h5zM-7 48h2v4h10v-4h2v11H-7z')+
    path(1,'M-6 2H6v1h4v2h3v2h3v5h2v6h1v8h-2v4h-2v3h-3v3h-2v3H7v3H5v3H-5v-3h-2v-3h-3v-3h-2v-3h-3v-3h-2v-4h-2v-8h1v-6h2V7h3V5h3V3h4z')+
    path(3,'M-3 2H2v4h2v6h2v15H4v8H2v6h-5v-6h-2v-8h-1V12h1V6h2zM-11 5h3v2h-2v4h-2v5h-1v11h2v7h-2v-3h-2v-6h-2v-9h1v-4h2V8h3zM10 6h2v3h2v5h2v14h-2v4h-2v-7h1V14h-1v-4h-2zM-5 54H4v3h-9z')+
    path(0,'M-19 19h38v2h-38zM-18 23h36v1h-36zM-6 42H6v1H-6z')+
    path(2,'M-5 49H5v1H-5zM-3 55h1v2h-1zM2 55h1v2H2z'))+
    cloud(59,43,3)+cloud(1,38,3);
  }
 }else{
  art=path(2,box(0,0,120,80))+moon(16,9)+cloud(39,12,3)+cloud(85,18,3)+cloud(-6,25,3)+mountains+
   repeat(16,j=>pine(j*8-5,35+(j*7)%11,1))+
   path(2,box(0,55,120,25))+path(3,repeat(20,j=>box(j*31%118,60+j%20,8)))+
   path(0,box(0,56,120,3)+repeat(4,j=>layerBridge(j*34)));
  function layerBridge(x){
   return box(x,59,7,21)+box(x+7,59,3,7)+box(x+10,59,5,4)+box(x+15,59,5,2)+box(x+31,59,3,7)+box(x+26,59,5,4)+box(x+20,59,6,2);
  }
  art+=path(1,repeat(30,j=>box(j*4,57,2)))+
   layer(play?play.won?74:38:51,34,
    path(0,'M-52 5h51v14h-51zM0 0h17v2h-2v5h10V2h-2V0h9v2h-2v5h5v2h2v9h3v2H1V2H0z')+
    path(3,repeat(8,j=>box(-50+j*6,7,4,6))+box(4,3,7,6)+box(17,8,15)+box(31,11,2,4))+
    path(1,box(-50,15,48)+box(3,12,24,4))+
    path(0,repeat(8,j=>box(-46+j*10,18,5,4)))+
    path(3,repeat(8,j=>box(-45+j*10,19,3,2)))+
    path(3,'M26-3h4v-3h-5v-2h-6v-3h-8v-3H4v-2h-9v2h-4v2h-7v2h12v2H9v2h8v1h6v2z'))+
   pine(-4,43,0)+pine(2,48,0)+pine(110,39,0)+pine(104,48,0)+pine(116,47,0)+
   path(0,'M0 61h11v3h4v4h4v5h5v7H0zM120 60h-12v5h-5v4h-5v4h-4v7h26z');
 }
 return `<svg class="pocket-scape" viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true">${art}${i===1?play?.overlay||'':''}</svg>`;
}
// Trace each reflection until the ray reaches the boat, leaves the screen or repeats.
const pocketBays=[
 [[24,19]],[[42,19]],[[64,19],[64,41],[18,41]],
 [[62,19],[62,42],[27,42]],[[19,19],[19,39],[46,39]],
 [[66,19],[66,47],[14,47],[14,22],[39,22]],
 [[41,19],[41,44],[64,44],[64,14],[14,14]],
 [[65,19],[65,38],[15,38],[15,16],[39,16]],
 [[68,19],[68,60],[46,60],[46,36],[16,36]],
 [[68,19],[68,56],[50,56],[50,35],[13,35],[13,15],[32,15]]
];
const pocketFlights=['12101','01210','21012','12021','01201','20102','02012','11202','22010','10212'];
const pocketSignals=[2,8,16,9,10,5,12,21,22,7];
function pocketBeacons(mask){
 return (mask^(mask<<1)^(mask>>1))&31;
}
function pocketRound(i,record,solved=false){
 const level=Math.min(record.done,9),cursor=record.cursor;
 const hit=(n,x,y,title,icon,cls='')=>{
  const target=solved?`<span class="pocket-hit pocket-finished ${cls}" aria-hidden="true">${icon}</span>`:
   action('hit:'+n,icon,cursor===n,'pocket-hit '+cls,title);
  return `<span class="pocket-point" style="left:${x/1.2}%;top:${y*1.25}%">${target}</span>`;
 };
 if(i===0){
  const bends=pocketBays[level],boat=bends.at(-1)[0],turns=record.bits^[1,1,3,1,5,11,22,21,29,73][level];
  const mirrors=bends.map(([x,y],n)=>{
   const [ax,ay]=bends[n-1]||[90,19],[bx,by]=bends[n+1]||[boat,64];
   return ((bx-ax)*(by-ay)<0)^((turns>>n)&1);
  });
  let x=90,y=19,dx=-1,dy=0,beam='M90 19';
  const seen=new Set();
  while(x>=0&&x<120&&y>=0&&y<80&&(x!==boat||y!==64)){
   x+=dx;y+=dy;
   const n=bends.findIndex(([mx,my])=>mx===x&&my===y);
   if(n<0)continue;
   beam+=`L${x} ${y}`;
   const key=[n,dx,dy].join();
   if(seen.has(key))break;
   seen.add(key);
   [dx,dy]=mirrors[n]?[-dy,-dx]:[dy,dx];
  }
  const won=x===boat&&y===64;
  const overlay=`<path stroke="#163d2d" stroke-width="4" fill="none" d="${beam}L${x} ${y}"/><path stroke="#ecf5ad" stroke-width="2" fill="none" d="${beam}L${x} ${y}"/>`;
  const controls=bends.map(([mx,my],n)=>hit(n,mx,my,`转动 ${n+1} 号镜片，当前${mirrors[n]?'右高':'左高'}`,
   `<svg viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" transform="${mirrors[n]?'translate(10) scale(-1 1)':''}" d="M0 0h3v2h2v2h2v2h2v1h1v3H7V8H5V6H3V4H1V3H0z"/></svg>`)).join('');
  return {boat,overlay,controls,won,count:bends.length,verb:'转镜',select:'镜片',note:`镜片 ${pocketPad(cursor+1)} / ${pocketPad(bends.length)}　${mirrors[cursor]?'右高':'左高'}`};
 }
 if(i===1){
  const mail=pocketFlights[level],at=record.step,won=at===mail.length;
  const y=r=>16+23*r,x=n=>10+n*20;
  const envelope=(row,n)=>`<g transform="translate(${x(n+1)-7} ${y(row)-5})"><path fill="#163d2d" d="M0 0h14v10H0z"/><path fill="#ecf5ad" d="M1 1h12v8H1z"/><path fill="#163d2d" d="M1 2h2v1h2v1h1v1h2V4h1V3h2V2h2v2h-2v1H9v1H8v1H6V6H5V5H3V4H1z"/></g>`;
  const overlay=[...mail].map((r,n)=>n<at?'':envelope(+r,n)).join('')+
   `<g transform="translate(${x(at)} ${y(cursor)})"><path fill="#163d2d" d="M-5-10H5v2h2v3h1v7H6v3H4v3H3v4h-6V8h-1V5h-2V2h-2v-7h1v-3h2z"/><path fill="#ecf5ad" d="M-3-8h6v1h2v3h1v5H4v3H2v2h-4V4h-2V1h-2v-5h1v-3h2zM-1 9h2v1h-2z"/><path fill="#527545" d="M-1-8h2v3h1v6H1v4h-2V1h-1v-6h1z"/></g>`;
  return {overlay,won,count:3,verb:'前进',select:'高度',note:`已收 ${at} / 5 封信`,altitude:Number(mail[at])};
 }
 const lights=31^pocketBeacons(pocketSignals[level]^record.bits);
 const controls=Array.from({length:5},(_,n)=>{
  const on=!!(lights&(1<<n));
  return hit(n,16+n*22,24,`切换 ${n+1} 号信号灯和相邻的灯，当前${on?'亮':'灭'}`,on?'✦':'×','pocket-lamp '+(on?'lit':''));
 }).join('');
 return {controls,won:lights===31,count:5,verb:'拨灯',select:'信号灯',note:'左右相邻的灯也会切换'};
}
function pocketSlot(i,done){
 return {done,cursor:i===1?1:0,bits:0,step:0};
}
const pocketStorage='stylelab-pocket8-v1';
function pocketStart(){
 const s={i:0,cards:[3,1,0].map((done,i)=>pocketSlot(i,done)),playing:false,win:null,hint:'',temporary:false};
 try{
  const save=JSON.parse(localStorage.getItem(pocketStorage));
  const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  if(valid(save?.i,2)&&Array.isArray(save.cards)&&save.cards.length===3&&save.cards.every((r,i)=>
   r&&valid(r.done,10)&&valid(r.bits,127)&&valid(r.step,4)&&valid(r.cursor,pocketRound(i,r).count-1)&&!pocketRound(i,r).won)){
   s.i=save.i;
   s.cards=save.cards.map(({done,cursor,bits,step})=>({done,cursor,bits,step}));
  }
 }catch{s.temporary=true}
 return s;
}
function pocketSave(s){
 try{localStorage.setItem(pocketStorage,JSON.stringify({i:s.i,cards:s.cards}));s.temporary=false}
 catch{s.temporary=true}
}
defineInstance('pixel8',{
 title:'Pocket 8 · 卡带库',icon:'Library',tip:'左右换卡，按 A 续玩。转动镜片把灯塔的光引向帆船，按 B 回库核对十格进度。每张卡保留一份自动记录。',
 typeSamples:['.pocket-mission','.pocket-count'],
 start:pocketStart,
 adopt(s,m){s.i=m.n;s.playing=false;s.win=null;s.hint=''},
 render(s){
  const i=s.i,game=pocketGames[i],save=s.cards[i],record=s.win||save,playing=s.playing,done=save.done;
  const level=Math.min(record.done,9),round=playing?pocketRound(i,record,!!s.win):null;
  const sub=playing&&s.win?game.win:game.goal;
  const stage=game.stages[level],full=done===10,vertical=playing&&i===1;
  const verb=!playing?full?'重玩末关':done||record.step||record.bits?'继续游戏':'开始游戏':s.win?full?'回到卡带库':'下一关':round.verb;
  const mode=playing?game.title:'卡带库';
  const badge='第 '+pocketPad(level+1)+' 关';
  const button=(op,key,name,cls='')=>action(op,`<b>${key}</b>${name?' '+name:''}`,null,'pocket-key '+cls,(op==='a'?'A，':op==='back'?'B，':'')+name);
  const select=!playing?'卡带':round.select;
  const pad=playing&&(s.win||round.count===1)?'':`<div class="pocket-pad">${['prev','next'].map((op,j)=>action(op,`<i aria-hidden="true"></i>`,null,'pocket-key '+(vertical?'vertical':''),vertical?(j?'降低高度':'升高高度'):(j?'下一个':'上一个')+select)).join('')}</div>`;
  return `<div class="pocket-screen">
   <header>${pocketLogo}<b>${mode}</b><small>${s.temporary?'仅本次保留':'自动存档'}</small></header>
   <div class="pocket-panel">
    <div class="pocket-field" data-game="${i}">${pocketPicture(i,round)}${round?.controls||''}</div>
    <section class="pocket-info" aria-live="polite">
     <div class="pocket-stage"><b>${badge}</b>${playing&&!s.win?'':stage}</div>
     <h2>${playing?s.win?full?'全通关！':'过关！':stage:game.title}</h2>
     <p class="pocket-mission">${sub}</p>
     <div class="pocket-progress"><span class="pocket-count">已通关 <b>${pocketPad(done)} / 10</b></span>${pocketMeter(done)}</div>
    </section>
   </div>
   ${!playing?`<div class="pocket-rack" role="group" aria-label="选择卡带">${pocketGames.map(({title},j)=>action('card:'+j,pocketIcon(j)+`<span>${title}</span>`,i===j,'','选择'+title+'，已通关 '+s.cards[j].done+' 关')).join('')}</div>`:
    `<div class="pocket-note" role="status">${s.win?full?'回库后可重玩末关':`下一关　${game.stages[done]}`:s.hint||round.note}</div>`}
  </div>
  <div class="pocket-keys">${pad}${playing&&!(s.win&&full)?button('back','B','回库','pocket-back'):''}
   ${button('a','A',verb,'pocket-confirm')}</div>`;
 },
 act(s,op,n){
  const i=s.i,record=s.cards[i];
  s.hint='';
  if(!s.playing){
   if(op==='a')s.playing=true;
   else{s.i=op==='card'?n:(i+(op==='next'?1:2))%3;return op==='card'?'card:'+s.i:op}
  }else if(op==='back'||(s.win&&record.done===10)){
   s.playing=false;s.win=null;
  }else if(s.win)s.win=null;
  else{
   const round=pocketRound(i,record);
   if(op==='prev'||op==='next'){
    const delta=op==='next'?1:-1;
    record.cursor=i===1?Math.max(0,Math.min(2,record.cursor+delta)):(record.cursor+delta+round.count)%round.count;
   }else{
    if(op==='hit')record.cursor=n;
    if(i!==1)record.bits^=1<<record.cursor;
    else if(record.cursor===round.altitude)record.step++;
    else s.hint=record.cursor>round.altitude?'下一封信在上方':'下一封信在下方';
    if(pocketRound(i,record).won){
     s.win=record;
     s.cards[i]=pocketSlot(i,Math.min(record.done+1,10));
    }
   }
  }
  pocketSave(s);
  return op==='back'||op==='a'||s.win?'a':null;
 },
 key(s,e,root){
  if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
  const op={ArrowLeft:'prev',ArrowRight:'next',ArrowUp:'prev',ArrowDown:'next',a:'a',b:'back'}[e.key.length===1?e.key.toLowerCase():e.key];
  const button=op&&root.querySelector('[data-choice="'+op+'"]');
  if(!button)return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat)button.click();
  return true;
 },
 bind(s,root){
  const keys=e=>{if(e.target===document.body)this.key(s,e,root)};
  if(root.closest('main.study-stage'))document.addEventListener('keydown',keys);
  return ()=>{
   document.removeEventListener('keydown',keys);
   if(typeof syncPocketCover==='function')syncPocketCover(s);
  };
 }
});

// Instance: vision|lounge
defineInstance('vision',{
 title:'客厅布光 · 三处灯位与原景对照页',icon:'Aperture',tip:'点书桌、窗边或沙发的灯，选用途、调亮度。保存三盏灯的布光后，随时可以看原景或调回方案。',
 typeSamples:['.vision-bar [data-choice]','.vision-power output'],
 // Coordinates belong to the uncropped 3:2 photograph, including the light falloff.
 spots:[['书桌',32.10,39.75],['窗边',63.61,31.25],['沙发',52.15,59.28]],
 modes:[['观影',1,'#ac97ff'],['专注',2,'#8fdcff'],['会客',0,'#ffb56d']],
 start:()=>({spot:0,presets:[0,1,2],levels:[60,90,40],plain:false,save:null,notice:''}),
 cover(n){
  const initial=this.start();
  return {power:true,level:initial.levels[n],hue:this.modes[initial.presets[n]][1]};
 },
 adopt(s,m,view,i){
  const lamp=m.rooms?.[i]||this.cover(i);
  s.spot=i;s.levels[i]=lamp.power?lamp.level:0;
  s.presets[i]=this.modes.findIndex(([,tone])=>tone===lamp.hue);
  s.plain=false;s.notice='';
 },
 render(s){
  const value=s.levels[s.spot],current=this.spots[s.spot][0];
  const points=this.spots.map(([name,x,y],i)=>{
   const [mode,,color]=this.modes[s.presets[i]];
   return `<div class="vision-light" data-lamp="${i}" style="--x:${x}%;--y:${y}%;--tint:${color};--level:${s.levels[i]}">
     <i class="vision-spill"></i>
     ${action('spot:'+i,'<i></i><b>'+name+'</b>',i===s.spot,'vision-dot',name+'灯，'+mode+'，'+s.levels[i]+'%')}
    </div>`;
  }).join('');
  return `<div class="vision-view" data-plain="${s.plain}"><div class="vision-room">${points}</div></div>
   <header class="vision-file">
    <h2>客厅布光</h2>
    ${action('store',s.notice||'保存方案',null,'','保存方案'+(s.notice?'，'+s.notice:''))}
    ${action('load','调回方案',null,'',s.save?'调回方案':'保存后可调回方案',!s.save)}
    ${action('plain',s.plain?'看布光':'看原景',s.plain)}
   </header>
   <section class="vision-dock" aria-label="${current}灯光">
    <div class="vision-bar"><strong>${current}灯光</strong>${choices(this.modes.map(([name])=>name),s.presets[s.spot],'mode')}</div>
    <label class="vision-power">亮度
     <span style="--level:${value}">${slider('level',current+'灯光亮度',value)}</span><output>${value}%</output>
    </label>
   </section>`;
 },
 adjust(s,k,v,r){
  const i=s.spot,light=$('[data-lamp="'+i+'"]',r);
  s.levels[i]=v;
  light.style.setProperty('--level',v);
  $('.vision-dot',light).setAttribute('aria-label',this.spots[i][0]+'灯，'+this.modes[s.presets[i]][0]+'，'+v+'%');
  $('.vision-power span',r).style.setProperty('--level',v);
  $('output',r).textContent=v+'%';
  if(s.notice){
   s.notice='';
   const save=$('[data-choice=store]',r);
   save.textContent='保存方案';save.setAttribute('aria-label','保存方案');
  }
  if(s.plain){
   s.plain=false;
   $('.vision-view',r).dataset.plain='false';
   const compare=$('[data-choice=plain]',r);
   compare.textContent='看原景';compare.setAttribute('aria-pressed','false');
   if(typeof syncAnnotations==='function')syncAnnotations();
  }
 },
 act(s,op,n){
  if(op==='plain'){s.plain=!s.plain;return}
  if(op==='store'){
   s.save={spot:s.spot,levels:s.levels.slice(),presets:s.presets.slice()};
   s.notice='已保存';return;
  }
  s.plain=false;
  if(op==='load'){
   Object.assign(s,structuredClone(s.save));s.notice='已调回';return;
  }
  if(op==='spot')s.spot=n;
  if(op==='mode'){s.presets[s.spot]=n;s.notice=''}
 }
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
   ${action('visit',s.booked||s.edit?'来访券':'开放日预约',s.page==='visit','geo-visit')}</header>`;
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
    <h2 aria-live="polite">${s.booked?'预约成功':s.edit?'修改预约':'工作室开放日'}</h2>
    <div class="geo-session">
     ${row('日期','day',dates,s.day)}${row('时段','slot',times,s.slot)}
     <div role="group" aria-label="参观人数"><span>人数</span>${s.booked?'<b>'+s.count+' 人</b>':action('less','−',null,'','减少人数',s.count===1)+'<b>'+s.count+' 人</b>'+action('more','＋',null,'','增加人数',s.count===4)}</div>
    </div>
    <div class="geo-cta">${action('palette',ic('RefreshCw')+'换色',null,'','更换票面配色')}${s.edit?action('cancel','取消修改'):''}${action('reserve',s.booked?'修改预约':s.edit?'保存修改':'确认预约　→',s.booked)}</div>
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
  if(op==='reserve'){
   if(s.booked){
    const {day,slot,count,turns,palette}=s;
    s.edit={day,slot,count,turns:turns.slice(),palette};
   }else delete s.edit;
   s.booked=!s.booked;
  }
  if(op==='cancel'&&s.edit){
   Object.assign(s,s.edit);delete s.edit;s.booked=true;return 'reserve'
  }
  if(op==='slot'||op==='day')s[op]=n;
  if(op==='more'||op==='less'){
   s.count+=op==='more'?1:-1;
   if(s.count===1||s.count===4)return op==='more'?'less':'more';
  }
 }
});

// Instance: spectrum
defineInstance('spectrum',{
 title:'品牌资产配色',icon:'SwatchBook',tip:'点画板中的颜色或映射行定位引用，再选新色或输入色值。切换色组时锁定的颜色保持不变。用「原稿」对比前后，也可以撤销。',
 typeSamples:['.ai-row b','.ai-boards figcaption'],
 names:['主色','辅色','纸色','墨色'],
 themes:['苔原','海岸','暮光','森林'],
 palettes:[
  ['#306344','#F29A23','#FFF5D7','#292E26'],['#134DDC','#FF5C28','#FFF9ED','#1C1D27'],
  ['#6724BA','#FC4982','#FFEDE0','#311839'],['#026D70','#ED4F26','#DDF6E9','#142520']
 ],
 choices:['#134DDC','#0A8675','#EE8E17','#E34825','#DA267F','#7326D0','#141829','#FFF9ED'],
 start(){
  return {i:0,map:[...this.palettes[1]],lock:[false,false,false,true],locate:false,compare:false,undo:[],redo:[]};
 },
 adopt(s,m,view,index){
  if(m.n||m.local){
   const next=this.palettes[index];
   if(s.map.some((c,i)=>c!==next[i]))this.push(s);
   Object.assign(s,{i:0,map:[...next],lock:[false,false,false,true],locate:false,compare:false});
  }
 },
 snapshot(s){return {i:s.i,map:s.map.slice(),lock:s.lock.slice()}},
 push(s){
  s.undo.push(this.snapshot(s));
  if(s.undo.length>64)s.undo.shift();
  s.redo=[];
 },
 // All three pieces use the same four ink references, even when two RGB values match.
 art(k,colors){
  const ink=i=>`data-ink="${i}" fill="${colors[i]}"`;
  const base=`<path ${ink(2)} d="M0 0H${[340,550,920][k]}V340H0Z"/>`;
  const sun=`<path ${ink(1)} d="M-91 1A91 91 0 1 1 91 1C48 16 22-43-32-17Q-66 0-91 1"/>`;
  const waves=`<path ${ink(0)} d="M-104 14C-56 19-37-29 9-13S68 16 104 8Q102 22 99 31C48 43 31 7-6 6S-65 44-100 35Z
    M-96 46C-48 46-30 2 16 20Q68 46 93 41L81 62C44 71 15 28-24 47Q-51 62-81 67Z
    M-69 77C-28 67-20 47 12 57L69 73Q8 136-69 77"/>`;
  const badge=(x,y,z)=>`<g transform="translate(${x} ${y}) scale(${z})">${sun}${waves}</g>`;
  const word=(x,y,px)=>`<text ${ink(3)} x="${x}" y="${y}" font-size="${px}" font-weight="900" letter-spacing="-.07em">Swell</text>`;
  const titles=['主标志','名片','社交封面'];
  let drawing;
  if(k===0)drawing=badge(170,120,.9)+word(52,295,90);
  if(k===1)drawing=`<path ${ink(0)} d="M0 0H215V340H0Z"/>
   <circle ${ink(2)} cx="107" cy="170" r="82"/>${badge(107,167,.63)}
   ${word(246,83,52)}<text ${ink(3)} x="246" y="178" font-size="30" font-weight="700">Wei Lin</text>
   <text ${ink(3)} x="246" y="206" font-size="20">Creative Director</text>
   <path ${ink(1)} d="M246 232h265v4H246z"/>
   <g ${ink(3)} font-size="20"><text x="246" y="271">hello@swell.example</text><text x="246" y="298">Xiamen, CN</text></g>`;
  if(k===2)drawing=`<circle ${ink(1)} cx="738" cy="184" r="156"/>
   <path ${ink(3)} d="M459 94q33-8 50 4q10-20 43-25q-29 11-39 39q-19-17-54-18M512 128q20-5 32 2q8-12 28-15q-18 9-25 25q-17-10-35-12"/>
   <path ${ink(0)} d="M315 340C405 321 427 259 515 248S654 282 746 222Q836 158 920 186V340Z"/>
   <path ${ink(2)} d="M426 340C509 246 588 339 753 243Q852 188 920 213V230C841 199 772 282 689 300S530 309 476 340Z
    M680 340C780 313 816 224 920 253V271C836 246 797 313 728 340Z"/>
   <path ${ink(1)} d="M495 340C551 300 625 355 741 282C688 340 606 314 570 340Z"/>
   <text ${ink(3)} x="44" y="56" font-size="24" letter-spacing=".04em" font-weight="700">SWELL STUDIO</text>
   <g ${ink(0)} font-size="133" font-weight="900" letter-spacing="-.08em">
    <text x="36" y="176">New</text><text x="36" y="284">Wave</text></g>
   <circle ${ink(1)} cx="402" cy="271" r="13"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${[340,550,920][k]} 340" role="img" aria-label="Swell ${titles[k]}" font-family="Arial, sans-serif">${base}${drawing}</svg>`;
 },
 strip(p){
  return p.map(c=>`<i style="background:${c}"></i>`).join('');
 },
 render(s){
  const input=this.palettes[1],map=s.compare?input:s.map;
  const selected=s.i,locked=s.lock[selected],art=[0,1,2].map(k=>this.art(k,map));
  const refs=art.join('').split('data-ink="'+selected+'"').length-1;
  const dirty=s.map.some((c,i)=>c!==input[i]),allLocked=s.lock.every(Boolean);
  const topAction=(key,icon,title)=>action(key,ic(icon),null,'',title,!s[key].length||s.compare);
  const row=(name,i)=>{
   const hex=s.map[i],fixed=s.lock[i],key='ink:'+i;
   return `<div class="ai-row" data-active="${i===selected}">
    ${action(key,`<b>${name}</b><i style="background:${input[i]}"></i>${ic('ArrowRight')}<i style="background:${hex}"></i><code>${hex}</code>`,i===selected,'','定位'+name+'，'+input[i]+' 映射至 '+hex,s.compare)}
    ${action('lock:'+i,ic(fixed?'Lock':'LockOpen'),fixed,'',(fixed?'解锁':'锁定')+name,s.compare)}
   </div>`;
  };
  return `<header>
    <b class="ai-logo" aria-label="Adobe Illustrator">Ai</b><h2>Swell.ai</h2><small>RGB / ${s.compare?'原稿':'预览'}</small>
    ${topAction('undo','Undo2','撤销配色操作')}${topAction('redo','Redo2','重做配色操作')}
    ${action('compare',ic('SquareSplitHorizontal')+(s.compare?'新稿':'原稿'),s.compare,'ai-compare',s.compare?'查看修改稿':'对比原稿',!dirty)}
    ${action('export',ic('Download')+'<span>导出 SVG</span>',null,'ai-export','导出三张画板的 SVG',s.compare)}
   </header>
   <div class="ai-desk">
    <div class="ai-boards" data-locate="${s.locate&&!s.compare?selected:''}">
     ${art.map((svg,i)=>`<figure><figcaption>0${i+1}　${['主标志','名片','社交封面'][i]}</figcaption>${svg}</figure>`).join('')}
    </div>
    <div class="ai-status" role="status">${s.compare?'正在查看原稿':s.locate?this.names[selected]+' · 已定位 '+refs+' 处':dirty?'修改稿 · '+s.map.filter((v,i)=>v!==input[i]).length+' 色已替换':'3 张画板 · 4 种颜色'}</div>
   </div>
   <div class="ai-tools">
    <section class="ai-assignment">
     <div class="ai-heading"><strong>重新着色</strong>${action('locate',ic('Scan')+'定位',s.locate,'','定位'+this.names[selected]+'的所有引用',s.compare)}</div>
     <div class="ai-columns"><span>原色</span><span>新色</span></div>
     ${this.names.map(row).join('')}
    </section>
    <section class="ai-editor">
     <div class="ai-heading"><strong>${this.names[selected]}</strong>${locked?'<span>'+ic('Lock')+'已锁定</span>':''}</div>
     <div class="ai-swatches">${this.choices.map((hex,j)=>action('swatch:'+j,this.strip([hex]),map[selected]===hex,'','替换为 '+hex,locked||s.compare)).join('')}</div>
     <div class="ai-hex"><label>HEX <input type="text" aria-label="六位十六进制色值" autocomplete="off" spellcheck="false" data-adjust="hex" value="${s.map[selected]}" maxlength="7"${locked||s.compare?' disabled':''}></label>
      ${action('apply',ic('Check')+'应用',null,'','应用新色',locked||s.compare)}</div>
     <p role="alert" hidden>请输入六位色值，如 #125FEA</p>
    </section>
    <section class="ai-library">
     <strong>色组</strong>
     <div>${this.palettes.map((pal,j)=>action('theme:'+j,this.strip(pal),!allLocked&&pal.every((v,k)=>s.lock[k]||s.map[k]===v),'','应用'+this.themes[j]+'色组，保留锁定颜色',s.compare||allLocked)).join('')}</div>
    </section>
   </div>`;
 },
 save(s){
  const sizes=[[20,20,340],[390,20,550],[20,390,920]];
  const pieces=sizes.map(([x,y,w],i)=>this.art(i,s.map).replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" height="340" `)).join('');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="750" viewBox="0 0 960 750">${pieces}</svg>`],{type:'image/svg+xml'}));
  link.download='Swell-RGB.svg';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 },
 bind(s,r){
  const button=k=>$('[data-choice="'+k+'"]',r);
  const title=()=>{for(const b of $$('button[aria-label]',r))b.title=b.getAttribute('aria-label')};
  title();
  const refresh=(key,keyboard)=>{
   r.innerHTML=this.render(s);
   title();
   if(typeof syncAnnotations==='function')syncAnnotations();
   let node=button(key);
   if(!node||node.disabled)node=button('ink:'+s.i);
   node.focus({preventScroll:true});
   if(keyboard)node.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  const set=(map,lock=s.lock)=>{
   if(map.some((v,i)=>v!==s.map[i])||lock!==s.lock)this.push(s);
   Object.assign(s,{map,lock,locate:false});
  };
  r.oninput=()=>{
   $('[data-adjust=hex]',r).removeAttribute('aria-invalid');
   $('[role=alert]',r).hidden=true;
  };
  r.onkeydown=e=>{
   if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!e.target.dataset.adjust){
    e.preventDefault();button(e.shiftKey?'redo':'undo').click();
   }
   if(e.isComposing)return;
   if(e.key==='Enter'&&e.target.dataset.adjust==='hex'){e.preventDefault();button('apply').click()}
   if(e.key==='Escape'&&(s.locate||s.compare||e.target.dataset.adjust)){
    e.preventDefault();e.stopPropagation();
    if(s.compare)button('compare').click();
    else{s.locate=false;refresh('ink:'+s.i,true)}
   }
  };
  r.onclick=e=>{
   const hit=e.target.closest('[data-ink]'),target=e.target.closest('[data-choice]');
   if((!hit&&!target)||target?.disabled||hit&&s.compare)return;
   const key=hit?'ink:'+hit.dataset.ink:target.dataset.choice;
   const [op,k]=key.split(':'),n=Number(k),i=s.i;
   if(op==='export'){this.save(s);return}
   let next=key;
   if(op==='ink'){s.i=n;s.locate=n!==i||!s.locate}
   if(op==='locate')s.locate=!s.locate;
   if(op==='compare')s.compare=!s.compare;
   if(op==='lock')set(s.map,s.lock.map((v,j)=>j===n?!v:v));
   if(op==='theme')set(s.map.map((v,j)=>s.lock[j]?v:this.palettes[n][j]));
   if(op==='apply'||op==='swatch'){
    const field=$('[data-adjust=hex]',r);
    const hex=op==='apply'?field.value.trim().replace(/^#?/,'#').toUpperCase():this.choices[n];
    if(!/^#[0-9A-F]{6}$/.test(hex)){
     const alert=$('[role=alert]',r);
     field.setAttribute('aria-invalid','true');
     alert.hidden=false;
     field.focus({preventScroll:true});
     reveal();return;
    }
    set(s.map.map((v,j)=>j===i?hex:v));
   }
   if(op==='undo'||op==='redo'){
    const alt=op==='undo'?'redo':'undo';
    s[alt].push(this.snapshot(s));
    Object.assign(s,s[op].pop(),{locate:false});
    if(!s[op].length)next=alt;
   }
   refresh(next,!e.detail);
  };
  const reveal=()=>{
   const input=$('[data-adjust=hex]',r);
   if(input!==document.activeElement)return;
   const alert=$('[role=alert]',r);
   if(!alert.hidden)alert.scrollIntoView({block:'nearest',behavior:'instant'});
   input.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  window.addEventListener('resize',reveal);
  window.visualViewport?.addEventListener('resize',reveal);
  return ()=>{
   window.removeEventListener('resize',reveal);
   window.visualViewport?.removeEventListener('resize',reveal);
  };
 }
});

// Instance: reddit|habitat travel
defineInstance('reddit',{
title:'社区讨论串',icon:'MessageCircle',tip:'给帖子投票，展开不同观点，在一条评论下回复。回复只在本次预览中显示。',
 start:()=>({post:0,vote:0,reply:-1,drafts:['',''],threads:[[],[]],replies:{}}),
 adopt(s,m){
  s.replies[s.post]={threads:s.threads,drafts:s.drafts};
  Object.assign(s,s.replies[m.n]||{threads:[[],[]],drafts:['','']},{post:m.n,reply:-1,vote:m.votes?.[m.n]??0});
 },
 render(s){
  const [author,,time,title,,photo,votes]=postFeed[s.post];
  const users=['小川','陶小满'];
  const editor=i=>`<div class="thread-editor">
    <div class="case-row"><b>回复 u/${users[i]}</b>${action('cancel','收起')}</div>
    <div class="case-row"><input data-adjust="draft" value="${esc(s.drafts[i])}" aria-label="回复 u/${users[i]}" placeholder="写下你的看法" maxlength="80">${action('send:'+i,'回复',null,'','发送给'+users[i],!s.drafts[i].trim())}</div></div>`;
  const community=['InteriorDesign','Coffee','Travel','Photography','Cityscape','Architecture'][s.post];
  return `<header class="case-row"><b>r/${community}</b><small>u/${author}　·　${time}</small></header>
   <h2>${title}</h2>${artwork(photo,'thread-photo',true)}
   <div class="thread-votes case-wrap"><div>${action('vote:1',ic('ArrowUp'),s.vote===1,'','赞成')}<b>${votes+s.vote}</b>${action('vote:0',ic('ArrowDown'),s.vote===-1,'','反对')}</div>
   ${ic('MessageCircle')} ${2+s.threads.flat().length} 条评论</div>
   <div class="thread-tree">${[postReplies[s.post],['这里下雨的时候，屋子也会慢慢暗下来吧。','这只杯子的釉色真好。','蓝和橘放在一起很好看。','微距镜头拍的吗？','那天的雨一直下到深夜。','阴影也有一道弧线。'][s.post]].map((msg,i)=>`<article><b>u/${users[i]}</b><p>${msg}</p>
    ${s.threads[i].map(t=>'<p class="thread-reply">我　'+esc(t)+'</p>').join('')}
    ${s.reply===i?editor(i):action('reply:'+i,ic('MessageCircle')+(s.drafts[i]?'继续回复':'回复'),null,'','回复 u/'+users[i])}</article>`).join('')}</div>`;
 },
 adjust(s,k,v,r){s.drafts[s.reply]=v;$('[data-choice^="send"]',r).disabled=!v.trim()},
 act(s,op,n,r){
  if(op==='vote'){const v=n?1:-1;s.vote=s.vote===v?0:v}
  if(op==='reply'){
   s.reply=n;
   queueMicrotask(()=>$('.thread-editor',r)?.scrollIntoView({block:'nearest',behavior:'instant'}));
   return 'draft';
  }
  if(op==='send'||op==='cancel'){
   const i=s.reply;
   if(op==='send'&&s.drafts[i].trim()){s.threads[i].push(s.drafts[i].trim());s.drafts[i]=''}
   s.reply=-1;
   return 'reply:'+i;
  }
 },
 key(s,e,r){
  if(e.key!=='Escape'||s.reply<0||e.isComposing)return;
  e.preventDefault();e.stopPropagation();$('[data-choice=cancel]',r).click();return true;
 }
});

// Instance: weibo|habitat travel goods records rain city
defineInstance('weibo',{
 title:'摄影话题与转发',icon:'Camera',tip:'按话题看图，点开评论。写下转发语，核对原作者和内容，预览只保留在本页。',
 album(n){
  if(n===4)return [14,'rain0','rain2','rain1','city0','city1','city2','city3','rain3'];
  const pair=[[15,11],[12,9],[2,14],[3,1],[],[12,0]][n];
  return [...new Set([postFeed[n][5],...pair,12,13,14,15,3,2,1,0,7,9,11])].slice(0,9);
 },
 label(f){
  return artLabels[f]||({rain0:'前轮溅起水珠',rain1:'骑进梧桐树下的夜色',rain2:'穿过雨中的斑马线',rain3:'停在橱窗前的单车',
   city0:'骑过街角影院',city1:'檐下的玻璃窗',city2:'影院入口',city3:'散场后的放映厅'})[f];
 },
 photo(f){
  if(typeof f==='number')return artwork(f);
  const cell=Number(f.at(-1)),x=cell%2,y=cell>>1;
  return `<span class="lab-art" aria-hidden="true" style="--art:var(--media-${f.slice(0,-1)});--cx:${-100*x}%;--cy:${-100*y}%;--cell:${25+50*x}% ${25+50*y}%"></span>`;
 },
 start:()=>({i:4,frame:-1,comments:false,edit:false,posts:postFeed.map(()=>({liked:false,draft:'',text:''}))}),
 adopt(s,m,cover,index){
  Object.assign(s,{i:index,frame:-1,edit:false,comments:!!m.local?.comments});
  for(const [i,value] of Object.entries(m.likes||{}))s.posts[i].liked=value;
  for(const [i,value] of Object.entries(m.reposts||{}))s.posts[i].text=value?s.posts[i].draft.trim()||'转发微博':'';
 },
 render(s){
  const [author,role,time,title,body,,likes]=postFeed[s.i],post=s.posts[s.i];
  const photos=this.album(s.i);
  const quote=`<div class="topic-quote">${this.photo(photos[0])}<div><b>@${author}</b><p>${title}</p></div></div>`;
  const share=s.edit||post.text?`<section class="topic-share" aria-label="转发预览">
   ${s.edit?quote+'<textarea rows="2" data-adjust="draft" aria-label="转发语" placeholder="说说这组照片…" maxlength="100">'+esc(post.draft)+'</textarea>'+
    '<div class="case-row">'+action('cancel','收起')+action('post','生成转发预览')+'</div>':
    '<b>我的转发预览</b><p role="status">'+esc(post.text)+'</p>'+quote+'<div class="case-row">'+action('edit','修改转发语')+action('remove','撤回预览')+'</div>'}</section>`:'';
  const topics=[4,2,0,5,3,1].map((i,j)=>action('topic:'+i,(j+1)+'　#'+postTopics[i]+'#',s.i===i)).join('');
  return `<div class="topic-main"><header>${authorBadge(s.i)}<div><b>${author}${ic('BadgeCheck')}</b><small>${time}　·　${role}</small></div></header>
   <h2>#${postTopics[s.i]}#　${title}</h2><p>${body}</p>
    <div class="topic-photos">${s.frame<0?photos.map((f,i)=>action('photo:'+i,this.photo(f),null,'','第 '+(i+1)+' 张，'+this.label(f))).join(''):
      action('photo:'+s.frame,this.photo(photos[s.frame])+'<small>收起大图</small>',null,'topic-expand',this.label(photos[s.frame])+'，收起大图')}</div>
    <div class="topic-actions case-row">${action('share',ic('Repeat2')+' 转发',s.edit||!!post.text)}${action('comments',ic('MessageCircle')+' 评论',s.comments)}${action('like',ic('Heart',post.liked?'filled':'')+' '+(likes+Number(post.liked)),post.liked,'','喜欢，'+(likes+Number(post.liked))+' 赞')}</div>
    ${share}${s.comments?'<p class="topic-comment">'+postReplies[s.i]+'</p>':''}</div>
    <div class="topic-side"><b>本周热议</b>${topics}</div>`;
 },
 adjust(s,k,v){s.posts[s.i].draft=v},
 act(s,op,n,r){
  const post=s.posts[s.i];
  if(op==='topic'){s.i=n;s.frame=-1;s.comments=false;s.edit=false}
  if(op==='photo')s.frame=s.frame===n?-1:n;
  if(op==='like')post.liked=!post.liked;
  if(op==='comments')s.comments=!s.comments;
  if(op==='share'||op==='edit'||op==='cancel'||op==='post'||op==='remove'){
   if(op==='post')post.text=post.draft.trim()||'转发微博';
   if(op==='remove')post.text='';
   s.edit=op==='edit'||op==='share'&&!s.edit;
   queueMicrotask(()=>($('.topic-share',r)||$('.topic-actions',r))?.scrollIntoView({block:'nearest',behavior:'instant'}));
   return s.edit?'draft':'share';
  }
 },
 key(s,e,r){
  if(e.key!=='Escape'||!s.edit||e.isComposing)return;
  e.preventDefault();e.stopPropagation();$('[data-choice=cancel]',r).click();return true;
 }
});

// Instance: academic
// Each circular spine, full plate, detail and call slip shares the same copperplate.
const atlasVolumes=[
 {title:'林木',name:'橡枝与果实',latin:'Quercus',year:1887,plate:'07',code:'NH-01',keys:'橡树 橡实 橡果 栎树 叶片 oak',
  note:'叶缘起伏成圆裂片，枝梢下两颗橡实仍裹着鳞片状的壳斗。',details:[['叶脉','108 22 162 146'],['橡实','175 143 173 156']]},
 {title:'菌蕈',name:'红伞与菌褶',latin:'Amanita',year:1890,plate:'12',code:'NH-02',keys:'蘑菇 伞菌 菌盖 菌柄 鹅膏 mushroom',repair:true,
  note:'朱红的菌盖上散落着白色小片。右下的小伞微倾，露出放射状的菌褶。',details:[['菌盖','55 18 200 180'],['菌褶','206 155 190 171']]},
 {title:'海贝',name:'鹦鹉螺',latin:'Nautilus',year:1893,plate:'16',code:'NH-03',keys:'螺壳 贝壳 斑纹 旋纹 shell',
  note:'从壳心向外看，褐色条纹逐渐舒展，在最外一圈分出细枝。',details:[['螺心','104 92 155 139'],['壳纹','187 9 181 163']]},
 {title:'鳞翅',name:'凤蝶',latin:'Papilio',year:1896,plate:'24',code:'NH-04',keys:'蝴蝶 燕尾蝶 蝶翼 翅膀 尾突 butterfly swallowtail',
  note:'前翅的黑脉把淡黄底色分成扇格。沿后翅的蓝弧向内，可见一对朱红眼斑。',details:[['翅脉','226 15 173 156'],['眼斑','189 144 158 142']]}
];
const atlasNumber=i=>'卷'+'一二三四'[i];
function atlasLines(count,draw){
 return Array.from({length:count},(_,j)=>draw(j,j/(count-1))).join('');
}
function atlasPlate(i,spot=0,alt=''){
 const v=atlasVolumes[i],box=spot?v.details[spot-1][1]:'0 0 400 360';
 if(!v.print){
  const art=[atlasOak,atlasFungi,atlasShell,atlasWings][i]();
  const image=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="PLATE" fill="none" stroke-linejoin="round" stroke-linecap="round">
   <defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3.4" height="3.4" patternTransform="rotate(26)">
    <path d="M0 0V3.4M1 0V2" stroke="#261b0c" stroke-width=".55"/></pattern>
    <pattern id="dots" patternUnits="userSpaceOnUse" width="5" height="4">
     <path stroke="#221605" stroke-width="1" d="M1 1h.3M3.6 3h.2"/></pattern></defs>
   ${art}</svg>`;
  v.print=encodeURIComponent(image.replace(/(\.\d{3})\d+/g,'$1'));
 }
 const src=v.print.replace('PLATE',encodeURIComponent(box));
 return `<img alt="${alt}" draggable="false" src="data:image/svg+xml,${src}">`;
}

// Hand-tinted scales sit above the dark venation. Reuse one wing across the body axis.
function atlasWings(){
 const edge='M197 166Q142 106 94 109Q73 129 54 173C51 188 62 194 59 207Q73 210 67 224Q84 224 83 239Q97 239 100 253C111 254 114 257 110 273Q104 298 96 319Q94 332 101 330Q108 327 108 316L121 272Q134 262 141 279Q155 270 163 274Q174 267 171 249Q186 235 184 215Q192 203 197 166Z';
 const fore='M195 151C155 100 96 56 29 30Q11 23 13 40Q14 62 22 76Q18 90 32 108Q31 121 42 132Q40 145 54 156Q54 165 65 172Q67 186 82 188Q97 202 118 198Q151 195 196 177Z';
 const scales=`<path d="${edge}" fill="#25211c"/>
  <g fill="url(#saffron)" stroke="#332318" stroke-width="2">
   <path d="M190 160Q167 214 171 237Q178 222 181 204L193 163Z"/>
   <path d="M188 165Q163 198 150 234Q162 235 167 237Q167 215 188 165Z"/>
   <path d="M184 165L118 222Q131 233 146 234Q155 205 184 165Z"/>
   <path d="M181 162Q128 184 98 209L113 220Q126 212 181 162Z"/>
   <path d="M181 162Q111 166 79 193L95 206Q125 182 181 162Z"/>
   <path d="M178 161Q124 135 61 174L77 191Q104 174 178 161Z"/>
  </g>
  <path d="${edge}" fill="url(#hatch)" opacity=".34"/>
  <path d="M62 197Q81 196 89 211L80 209ZM86 215Q101 216 109 228L96 225ZM105 230Q117 227 128 238L114 237ZM126 239Q139 233 148 245L135 247Z" fill="#6d9c9b"/>
  <path d="M69 198L78 201M88 216l10 4M106 231l12 3M129 240l10 2" stroke="#b7dbcd" stroke-width="1.6"/>
  <g fill="#f5cf77" stroke="#181a16"><path d="M58 188Q55 203 68 205L64 199ZM71 209Q70 224 84 223L78 218ZM86 225Q84 238 98 238L94 233ZM102 240Q101 254 115 253L111 246ZM124 255Q130 267 140 263L136 259ZM145 263Q154 275 164 267L156 264Z"/></g>
  <path d="M114 262Q110 296 99 322" stroke="#bc9e5d"/>
  <path d="M143 246Q147 232 162 237Q175 244 168 260Q156 270 144 258Z" fill="#f3d382"/>
  <path d="M145 248C149 232 169 237 169 250Q162 268 147 258Z" fill="#b63318" stroke="#341d15" stroke-width="2"/>
  <path d="M146 247Q152 236 163 241Q150 240 152 256Z" fill="#ef7f35"/>
  <path d="M155 258Q159 249 167 245Q171 259 155 258Z" fill="#292723"/>
  <path d="${fore}" fill="#201f1a" stroke="#221b13" stroke-width="2"/>
  <g fill="url(#saffron)" stroke="#2b231b" stroke-width="1.6">
   <path d="M185 146Q113 69 35 40L55 52Q118 87 185 146Z"/>
   <path d="M164 135Q136 108 114 99Q128 116 124 125Q151 140 164 135Z"/>
   <path d="M107 94Q97 84 80 78Q89 97 83 103L111 118Q117 112 107 94Z"/>
   <path d="M76 79L51 61Q61 78 57 89L73 99Q82 97 76 79Z"/>
   <path d="M65 100L91 113L60 121L51 108Z"/>
   <path d="M98 117L115 128L73 142L61 125Q73 121 98 117Z"/>
   <path d="M119 130L130 142L88 158L75 146Z"/>
   <path d="M135 142Q153 139 161 145C143 150 119 157 105 170L92 160Z"/>
   <path d="M162 148Q156 166 152 172L110 172Q121 162 162 148Z"/>
   <path d="M168 151L182 153L186 166L158 173Z"/>
  </g>
  <g fill="#f0d18a"><path d="M18 36L28 42L22 52ZM23 56L32 57L28 69ZM27 79L41 87L35 96ZM35 106L47 117L40 123ZM45 133L57 143L50 147ZM56 154L70 156L64 163ZM72 173L85 173L81 181ZM90 184L107 183L103 190ZM113 185L132 180L126 188Z"/></g>
  <path d="${fore}" fill="url(#dots)" opacity=".38"/>
  <path d="${atlasLines(17,j=>`M${30+j*5} ${36+j*3}l${11+j/2} ${7+j/3}`)}" stroke="#c59551" opacity=".56" stroke-width=".8"/>
  <path d="${atlasLines(24,(j,t)=>`M188 ${158+t*12}Q${137+t*20} ${126+t*45} ${45+t*72} ${84+t*106}`)}" stroke="#3f291b" opacity=".52" stroke-width=".59"/>
  <path d="${atlasLines(32,(j,t)=>`M188 173Q${123+t*48} ${186+t*18} ${66+t*102} ${188+t*75-20*t*t}`)}" stroke="#573016" opacity=".47" stroke-width=".62"/>
  <path d="M191 147Q112 68 27 33M19 46Q26 85 51 130Q64 178 115 187L176 172M73 197Q117 241 158 235" stroke="#f4cc79" stroke-width=".92" opacity=".8"/>
  <path d="M198 133Q187 99 140 62" stroke="#27241e" stroke-width="2"/>
  <path d="M154 73Q146 63 138 60Q132 62 154 73" fill="#25231c"/>
  <path d="M193 150Q184 144 183 138M197 165L183 176L175 191M198 175L188 187L181 201" stroke="#1c1b17" stroke-width="2.3"/>`;
 return `<defs><linearGradient id="saffron" x2=".7" y2="1"><stop stop-color="#f2bd58"/><stop offset=".45" stop-color="#f5d383"/><stop offset="1" stop-color="#c1812d"/></linearGradient>
  <g id="left">${scales}</g></defs><use href="#left"/><use transform="translate(400 0) scale(-1 1)" href="#left"/>
  <path d="M199 253Q185 229 189 186Q178 155 192 140Q188 125 200 125Q212 125 208 140Q222 155 211 186Q215 229 201 253Z" stroke="#211712" stroke-width="2" fill="#26261f"/>
  <path d="M196 136Q183 130 195 127M204 136Q217 130 205 127M195 143Q183 162 196 189Q189 213 198 241M205 143Q217 162 204 189Q211 213 202 241" stroke="#d5a448" stroke-width="2.7"/>
  <path d="${atlasLines(8,(j,t)=>`M${190+4*t} ${186+j*7}q${10-4*t} 6 ${20-8*t} 0`)}" stroke="#d5b360" stroke-width="1.3"/>
  <path d="${atlasLines(20,j=>`M${192+j%5*3} ${143+Math.floor(j/5)*8}l-1 5`)}" stroke="#cd9761" opacity=".7"/>`;
}


// Lay down the alternating fluted stripes along a logarithmic spiral, from inside out.
function atlasShell(){
 const point=(angle,depth=0)=>{
  const r=204*Math.exp(-.127*(angle+depth*Math.PI*2));
  return (183+r*Math.cos(.6+angle)).toFixed(1)+' '+(151+r*Math.sin(.6+angle)).toFixed(1);
 };
 const coil=(from,to,depth=0)=>atlasLines(90,(_,t)=>'L'+point(from+(to-from)*t,depth));
 function turn(){
  const a=0,b=Math.PI*2;
  const belt='M'+point(a)+coil(a,b)+coil(b,a,1)+'Z';
  const rib=`M${point(a)}${coil(a,b)}`;
  const stripes=atlasLines(31,(k,t)=>{
   const x=a+Math.pow(t,1.14)*6.18,thick=.044+.03*Math.sin(k*2),tip=.61+.23*Math.cos(k*5);
   return `M${point(x)}Q${point(x+.12,.23)} ${point(x-.055,tip)}Q${point(x+.21,.18)} ${point(x+thick)}Z
    M${point(x+.03,.12)}Q${point(x+.13,.18)} ${point(x+.09,.48)}L${point(x+.03)}Z`;
  });
  const filaments=atlasLines(124,(_,t)=>{
   const x=a+Math.pow(t,1.14)*6.24;
   return `M${point(x)}Q${point(x+.125,.4)} ${point(x-.07,.92)}`;
  });
  return `<path d="${belt}" fill="url(#ivory)"/>
   <path d="${stripes}" fill="url(#copper)" opacity=".94"/>
   <path d="${filaments}" stroke="#704224" stroke-width=".51" opacity=".64"/>
   <path d="${belt}" fill="url(#dots)" opacity=".33"/>
   <path d="${atlasLines(15,(_,t)=>'M'+point(a,1-t*t*.3)+coil(a,b,1-t*t*.3))}" stroke="#472a1b" opacity=".57" stroke-width=".8"/>
   <path d="${rib}" stroke="#452715" stroke-width="1.58"/>
   <path d="M${point(a,.024)}${coil(a,b,.024)}" stroke="#fff2bd" stroke-width="1.3"/>`;
 }
 const turns=atlasLines(5,j=>`<use href="#whorl" transform="translate(183 151) scale(${Math.exp(-.127*(4-j)*Math.PI*2).toFixed(3)}) translate(-183 -151)"/>`);
 return `<defs>
  <radialGradient id="ivory" cx=".56" cy=".3" r=".7"><stop stop-color="#f6e5b8"/><stop offset=".57" stop-color="#f9eac8"/><stop offset=".83" stop-color="#dbb783"/><stop offset="1" stop-color="#945c37"/></radialGradient>
  <linearGradient id="copper" x2="0" y2="1"><stop stop-color="#72361c"/><stop offset=".45" stop-color="#c76429"/><stop offset="1" stop-color="#80311c"/></linearGradient>
  <linearGradient id="lip" x2=".8" y2=".45"><stop stop-color="#512615"/><stop offset=".6" stop-color="#c57845"/><stop offset=".84" stop-color="#f4d39e"/><stop offset="1" stop-color="#ebc389"/></linearGradient>
  <g id="whorl">${turn()}</g></defs>
  <path d="M${point(0)}C387 172 340 34 205 24L167 31L230 200Z" fill="url(#lip)" stroke="#53311c" stroke-width="2"/>
  <path d="${atlasLines(38,(k,t)=>`M${point(0,t)}Q${355-t*92} ${94+t*70} ${258-t*48} ${44+t*47}`)}" stroke="#632c18" opacity=".56"/>
  <path d="M${point(0)}Q382 109 261 43M345 259Q370 139 284 61" stroke="#ffefc4" stroke-width="2.4"/>
  ${turns}
  <path d="M${point(0)}Q296 222 271 208" stroke="#6b3319" stroke-width="3"/>
  <path d="M348 266Q298 224 271 210" stroke="#ffedc9" stroke-width="2.5"/>`;
}


function atlasOak(){
 const side='M0 0C-14 8-30-4-27-13C-25-20-14-18-15-25C-16-34-45-22-46-42C-47-57-28-49-29-59C-33-72-55-59-54-80C-53-97-32-84-31-94C-30-108-53-99-46-119C-41-134-20-115-22-133C-22-145-36-142-27-155C-21-163-14-149-11-158Q-12-175 0-179L0 0Z';
 const branches=[[-23,-10],[-40,-41],[-49,-78],[-40,-116],[-23,-151]];
 const veins=branches.map(([x,y],i)=>{
  const root=-5-i*26,curve=`M0 ${root}Q${x*.7} ${root-11} ${x} ${y}`;
  return `<path d="${curve}" stroke="#253322" stroke-width="2.8"/>
   <path d="${curve}" stroke="#ccc36a" stroke-width="1.3"/>
   <path d="${atlasLines(7,(k,t)=>`M${x*t} ${root+(y-root)*t}l-8 -14M${x*t} ${root+(y-root)*t}l-10 2`)}" stroke="#1f2d19" stroke-width=".8"/>`;
 }).join('');
 const leaf=`<path d="${side}" fill="url(#olive)" stroke="#28321b" stroke-width="1.75"/>
  <g clip-path="url(#lobes)"><path d="${side}" fill="url(#hatch)" opacity=".46"/>
   <path d="${atlasLines(90,j=>`M0 -${j*2}q-21 -18 -60 -21`)}" stroke="#242717" stroke-width=".58" opacity=".81"/>${veins}</g>`;
 const nut='M-25 5C-26 37-17 56-4 59L0 65L4 59C21 52 28 42 25 5Z',cup='M-28 6Q-32-20-3-24Q28-24 30 6Q20 26-13 21Q-28 18-28 6Z';
 return `<defs>
  <linearGradient id="olive" x2=".28" y2="1"><stop stop-color="#bbab56"/><stop offset=".35" stop-color="#718042"/><stop offset=".76" stop-color="#596136"/><stop offset="1" stop-color="#989247"/></linearGradient>
  <linearGradient id="fruit"><stop stop-color="#572d15"/><stop offset=".4" stop-color="#be7535"/><stop offset=".7" stop-color="#e4b46b"/><stop offset="1" stop-color="#73361d"/></linearGradient>
  <clipPath id="lobes"><path d="${side}"/></clipPath>
  <clipPath id="scales"><path d="${cup}"/></clipPath>
  <g id="leaf">${leaf}<g transform="scale(-1 .98) skewX(1)">${leaf}<path d="${side}" fill="#f5d06f" opacity=".23"/></g>
   <path d="M-3 22Q-6-33 0-173Q1-103 2 22Z" fill="#c9af6e" stroke="#47361c" stroke-width="1.5"/></g>
  <g id="nut"><path d="${nut}" fill="url(#fruit)" stroke="#35251a" stroke-width="2"/>
   <path d="${atlasLines(20,(j,t)=>`M${(t-.5)*47} 14Q${(t-.5)*48} 49 ${(t-.5)*9} 58`)}" stroke="#482311" stroke-width=".8" opacity=".74"/>
   <path d="${nut}" fill="url(#dots)" opacity=".37"/>
   <path d="${cup}" fill="#846337" stroke="#392311" stroke-width="2"/>
   <g clip-path="url(#scales)"><path d="${atlasLines(8,k=>atlasLines(11,j=>`M${j*6-32+(k%2)*3} ${k*6-25-(j-5)**2*.3}q4 0 4 7q-7 -1 -4 -7Z`))}" stroke="#392d1c" stroke-width="1.3" fill="#c29557"/></g></g>
  </defs>
  <path d="M51 332Q100 265 165 208Q214 158 299 103L306 106Q229 158 171 218Q110 277 61 339Z" fill="#91633f" stroke="#321e14" stroke-width="2"/>
  <path d="M57 332Q135 232 262 134M63 330Q124 250 190 195M81 287L102 271M68 322L89 292M108 272L133 244" stroke="#462f1b" stroke-width="2"/>
  <use href="#leaf" transform="translate(144 220) rotate(-84) scale(.75 .7)"/>
  <use href="#leaf" transform="translate(172 180) rotate(-42) scale(.87 .92)"/>
  <use href="#leaf" transform="translate(227 144) rotate(64) scale(.93 .86)"/>
  <use href="#leaf" transform="translate(203 169) rotate(15) scale(.82 .85)"/>
  <path d="M144 237Q184 179 255 192L299 204M220 190Q214 207 212 232" stroke="#4d341c" stroke-width="6"/>
  <path d="M144 235Q184 177 255 190L299 202M218 189Q212 205 210 231" stroke="#bda35a" stroke-width="2.4"/>
  <use href="#nut" transform="translate(291 212) rotate(-34) scale(1.06)"/>
  <use href="#nut" transform="translate(208 242) rotate(13) scale(1.15)"/>
  <path d="M154 223Q161 217 161 201Q153 190 151 206ZM88 280Q98 284 111 269Q107 266 100 269Z" stroke="#412c17" fill="#704322" stroke-width="1.4"/>`;
}


function atlasFungi(){
 const cap='M-136 0C-136-24-97-102-17-103C62-110 126-59 136-4C116 23 67 30 8 28C-56 30-118 18-136 0Z';
 const stalk='M-15 0Q-16 104-34 145Q-41 172-18 184Q2 190 22 180Q40 172 29 134Q12 74 14 0Z';
 const gills=atlasLines(83,(j,t)=>{
  const theta=Math.PI*2*t,x=Math.cos(theta),y=Math.sin(theta);
  return `M${x*126} ${y*34}Q${x*82+1} ${y*26} ${x*16} ${y*2}`;
 });
 const spots=atlasLines(73,(j,t)=>{
  const a=j*2.39996,r=Math.sqrt(t),x=Math.cos(a)*r*117,y=Math.sin(a)*r*64-35;
  return `<path transform="translate(${x} ${y}) scale(${.64+.4*Math.cos(j*5)} ${.57+.22*Math.sin(j)}) rotate(${16*Math.sin(j*4)})" d="M-8 1L-5-3L-2-3L0-6L7-4L9 1L4 3L1 2L-4 4Z"/>`;
 });
 const grasses=atlasLines(78,(j,t)=>{
  const x=41+314*t,y=307+Math.sin(j*8)*6+16*Math.sin(t*Math.PI),h=2+(Math.sin(j*7.1)+1)*(.4+Math.sin(j*1.73)**2)*19;
  return `M${x} ${y}q${Math.cos(j)*5} ${-.8*h} ${Math.sin(j*5)*17} ${-h}q${Math.cos(j*2)*6} 3 ${3-Math.sin(j*5)*17} ${h}Z`;
 });
 return `<defs>
  <radialGradient id="scarlet" cx=".35" cy=".32" r=".7"><stop stop-color="#e68949"/><stop offset=".56" stop-color="#c84922"/><stop offset=".92" stop-color="#822718"/><stop offset="1" stop-color="#481c14"/></radialGradient>
  <linearGradient id="cream"><stop stop-color="#836442"/><stop offset=".34" stop-color="#e5d0a1"/><stop offset=".58" stop-color="#f7eac5"/><stop offset="1" stop-color="#aa7c4b"/></linearGradient>
  <clipPath id="bonnet"><path d="${cap}"/></clipPath>
  <g id="stem"><path d="${stalk}" fill="url(#cream)" stroke="#482f17" stroke-width="2"/>
   <path d="${atlasLines(20,(_,t)=>`M${(t-.5)*28} 12Q${(t-.5)*30} 90 ${(t-.5)*64} 158`)}" stroke="#604624" stroke-width=".8" opacity=".68"/>
   <path d="${stalk}" fill="url(#dots)" opacity=".51"/>
   <path d="M-17 24Q-16 37-38 56L-28 55L-21 64L-6 58L1 66L8 61L16 64L25 57L36 60Q18 33 16 24Z" fill="url(#cream)" stroke="#5e391b" stroke-width="2"/>
   <path d="${atlasLines(20,(_,t)=>`M${(t-.5)*25} 28Q${(t-.5)*27} 44 ${(t-.5)*57} 55`)}M-29 141Q-17 157 29 143M-31 150Q-12 169 32 152M-30 157Q-20 174 29 159" stroke="#754919" stroke-width="1.28"/></g>
  <g id="cap"><path d="${cap}" fill="url(#scarlet)" stroke="#482317" stroke-width="2"/>
   <path d="${cap}" fill="url(#hatch)" opacity=".34"/>
   <g clip-path="url(#bonnet)"><path d="${atlasLines(83,(j,t)=>`M${(t-.5)*292} 30Q${(t-.5)*240} -36 ${(t-.5)*175} -78`)}" stroke="#592110" opacity=".46" stroke-width=".72"/>
   <g fill="#f5dfb3" stroke="#6d3219" stroke-width="1.3">${spots}</g>
   <path d="${cap}" fill="url(#dots)" opacity=".43"/></g></g>
  <g id="gills"><ellipse rx="132" ry="35" fill="#e7cca1" stroke="#3f1f13" stroke-width="2"/>
   <path d="${gills}" stroke="#69351c" stroke-width="1.8"/>
   <ellipse rx="126" ry="33" fill="url(#hatch)" opacity=".3" stroke="#f7e8bb" stroke-width="3"/></g>
  </defs>
  <path d="${atlasLines(32,(j,t)=>`M${56+Math.sin(j)*20+36*t} ${304+t*24}q142 16 ${266-70*t} 0`)}" stroke="#83532e" opacity=".63" stroke-width=".8"/>
  <g transform="translate(154 135) rotate(-5)">
   <use href="#gills"/><use href="#stem"/><use href="#cap" transform="translate(0 -4)"/>
  </g>
  <g transform="translate(287 206) rotate(14) scale(.65)">
   <use href="#cap" transform="translate(0 2) scale(1 .72)"/>
   <use href="#gills" transform="scale(1 1.37)"/><use href="#stem" transform="scale(1 .95)"/>
  </g>
  <path d="${grasses}" fill="#948147" stroke="#4a4220" stroke-width="1"/>
  <path d="${grasses}" fill="url(#hatch)" stroke="#726331" transform="translate(6 2)"/>`;
}


defineInstance('academic',{
 title:'自然史图谱检索与调阅',icon:'Library',tip:'检索图名或索书号，也可直接点书脊选卷。看过图版局部后加入调阅单，换卷时可对照原卷的缩图和索书号。',
 typeSamples:['.atlas-record p','.atlas-record dt'],
 start:()=>({i:3,spot:0,slip:-1,query:''}),
 adopt(s,m,view,index){s.i=index;s.spot=m.active?m.local?.chapter||0:0;s.query=''},
 matches(input){
  const fold=str=>str.normalize('NFKC').toLowerCase().replace(/[- .·]/g,'');
  const words=input.trim().split(/\s+/).map(fold);
  return atlasVolumes.flatMap((v,i)=>{
   const text=fold([atlasNumber(i),'第'+(i+1)+'卷','第'+'一二三四'[i]+'卷',v.title+'卷',v.name,v.latin,
    v.keys,v.year,v.code,'图版'+v.plate,...v.details.map(d=>d[0])].join('/'));
   return words.every(q=>text.includes(q))?[i]:[];
  });
 },
 results(input){
  const hits=this.matches(input);
  if(!hits.length)return '<p role="status">未找到匹配的卷册。换个图名或索书号试试。</p>';
  return hits.map(i=>{
   const v=atlasVolumes[i];
   return action('result:'+i,`<span>${atlasPlate(i)}</span><b>${atlasNumber(i)} · ${v.title}</b>${v.name}<em>${v.code}</em>`);
  }).join('');
 },
 render(s){
  const v=atlasVolumes[s.i],requested=atlasVolumes[s.slip],same=s.slip===s.i,query=s.query.trim();
  const shelf=atlasVolumes.map((volume,i)=>action('volume:'+i,`<span>${['I','II','III','IV'][i]}</span>
   <b>${volume.title}</b><i>${atlasPlate(i)}</i>`,s.i===i,'',atlasNumber(i)+'，'+volume.title+'，'+volume.name)).join('');
  const spots=['全图',...v.details.map(d=>d[0])],target=(s.spot+1)%spots.length;
  const ticket=requested?action('locate',`<i>${atlasPlate(s.slip)}</i><span><b>${atlasNumber(s.slip)} · ${requested.title}</b><em>${requested.code}</em></span>`,null,'atlas-recall','核对'+atlasNumber(s.slip)+'，'+requested.name+'，'+requested.code):'';
  const order=same?'':action('request',v.repair?'暂停调阅':requested?'换为'+atlasNumber(s.i):'加入调阅单',null,'atlas-order',v.repair?'修护中，暂停调阅':'',v.repair);
  return `<div class="atlas-top">
    <div class="atlas-name"><span>${ic('BookOpen')}夜读室特藏馆</span><h2>自然史图谱</h2></div>
    <div class="atlas-search" role="search">${ic('Search')}
     <input type="search" data-adjust="query" value="${esc(s.query)}" placeholder="检索图名、卷名或索书号" aria-label="检索图名、卷名或索书号" autocomplete="off">
     <button type="button" data-choice="clear" aria-label="清除检索"${query?'':' hidden'}>${ic('X')}</button>
    </div>
   </div>
   <div class="atlas-hits" aria-label="检索结果" role="group" aria-live="polite"${query?'':' hidden'}>${query?this.results(query):''}</div>
   <div class="atlas-desk">
    <div class="atlas-shelf" role="group" aria-label="图谱分卷">${shelf}</div>
    <div class="atlas-paper">
     <div class="atlas-imprint"><span>图版　${v.plate}</span><em>Vol. ${['I','II','III','IV'][s.i]}</em></div>
     ${action('detail',atlasPlate(s.i,s.spot,v.name+'，'+spots[s.spot]),null,'atlas-print','查看'+v.name+' · '+spots[target])}
     <i lang="la">${v.latin}</i>
     <div class="atlas-lenses" role="group" aria-label="查看图版局部">${choices(spots,s.spot,'spot')}</div>
    </div>
    <section class="atlas-record">
     <div aria-live="polite"><span>${atlasNumber(s.i)}　·　${v.title}</span><h3>${v.name}</h3></div>
     <p>${v.note}</p>
     <dl><div><dt>刊年</dt><dd>${v.year} 年</dd></div><div><dt>索书号</dt><dd>${v.code}</dd></div>
      <div><dt>馆藏</dt><dd class="atlas-status">${v.repair?'修护中':'在馆可调'}</dd></div></dl>
    </section>
   </div>
   <div class="atlas-slip" role="region" aria-label="馆内调阅单">
    <div class="atlas-policy"><b>馆内调阅单</b><span>每次一卷，不可外借</span></div>
    <div class="atlas-ticket" aria-live="polite">${ticket}</div>
    <div class="atlas-actions">${requested?action('withdraw','撤回',null,'','撤回'+atlasNumber(s.slip)+'的调阅单'):''}${order}</div>
   </div>`;
 },
 adjust(s,key,value,r){
  s.query=value;
  const list=$('.atlas-hits',r),empty=!value.trim();
  list.hidden=$('[data-choice=clear]',r).hidden=empty;
  list.innerHTML=empty?'':this.results(value);
  if(typeof syncAnnotations==='function')syncAnnotations();
 },
 act(s,op,n,r){
  const focusVolume=()=>{
   queueMicrotask(()=>$('.atlas-shelf',r)?.scrollIntoView({block:'nearest',behavior:'instant'}));
   return 'volume:'+s.i;
  };
  if(op==='volume'||op==='result'||op==='locate'){
   s.i=op==='locate'?s.slip:n;
   s.spot=op==='result'?atlasVolumes[s.i].details.findIndex(([name])=>s.query.includes(name))+1:0;
   s.query='';
   if(op!=='volume')return focusVolume();
  }
  if(op==='clear'){s.query='';return 'query'}
  if(op==='spot')s.spot=n;
  if(op==='detail')s.spot=(s.spot+1)%3;
  if(op==='request'&&!atlasVolumes[s.i].repair){
   s.slip=s.i;
   queueMicrotask(()=>$('.atlas-slip',r)?.scrollIntoView({block:'nearest',behavior:'instant'}));
   return 'locate';
  }
  if(op==='withdraw'){s.slip=-1;return atlasVolumes[s.i].repair?focusVolume():'request'}
 },
 key(s,e,r){
  if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return false;
  const field=e.target.matches('[data-adjust=query]'),op=e.target.closest('[data-choice]')?.dataset.choice;
  let key;
  if(field&&e.key==='Enter')key=$('.atlas-hits button',r)?.dataset.choice;
  if((field||op?.startsWith('result:'))&&s.query){
   if(e.key==='Escape')key='clear';
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    const rows=[$('input',r),...$$('.atlas-hits button',r)];
    e.preventDefault();e.stopPropagation();
    rows[(rows.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length].focus();
    return true;
   }
  }
  if(op?.startsWith('volume:')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   const i=Number(op.split(':')[1]);
   key='volume:'+({ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,Home:0,End:3}[e.key]);
  }
  if(!key)return false;
  e.preventDefault();e.stopPropagation();$('[data-choice="'+key+'"]',r).click();return true;
 }
});


// Instance: contrast
defineInstance('contrast',{
 title:'逐段阅读器',icon:'BookOpen',tip:'点书名换书或翻章，点 Aa 调整字号和行距。上下键逐段读，左右键换章。添加书签后，可从其他段落回签。',
 typeSamples:['.focus-paragraph p','.focus-sheet small'],
 start:()=>({i:0,at:readerBooks.map(()=>[0,0]),marks:[],size:1,lines:false,panel:''}),
 adopt(s,m){s.i=(2+m.n)%readerBooks.length;s.at[s.i]=[0,m.local?.focus??0];s.panel=''},
 render(s){
  const [chapter,para]=s.at[s.i],books=bookChapters[s.i],[name,...lines]=books[chapter],mark=s.marks[s.i];
  const here=mark&&mark[0]===chapter&&mark[1]===para,book=readerBooks[s.i][0],sizes=[18,23,30];
  const toggle=(key,label,title)=>`<button type="button" data-choice="${key}" aria-label="${title}" aria-expanded="${s.panel===key}">${label}${ic(s.panel===key?'ChevronUp':'ChevronDown')}</button>`;
  const resume=mark&&!here?action('resume','回签',null,'','回到书签，第 '+(mark[0]+1)+' 章第 '+(mark[1]+1)+' 段'):'';
  return `<div class="focus-bar">
    <div class="focus-library">
     ${toggle('shelf',ic('Library')+book,'书架与章节，当前为'+book)}
     <div class="focus-tools">
      ${resume}
      ${action('mark',ic('Bookmark',here?'filled':'')+'<span>'+(here?'已标记':'添加书签')+'</span>',!!here,'',here?'取消书签':'添加书签')}
      ${toggle('format','Aa <b>'+sizes[s.size]+'</b>','阅读设置，当前字号 '+sizes[s.size])}
     </div>
    </div>
    <div class="focus-shelf" ${s.panel==='shelf'?'':'hidden'}>
     <div class="focus-books" role="group" aria-label="切换书籍">${choices(readerBooks.map(b=>b[0]),s.i,'book')}</div>
     <div class="focus-chapters" role="group" aria-label="切换章节">
      ${action('back',ic('ArrowLeft')+'上章',null,'','上一章',!chapter)}
      <b>${name}</b>${action('forward','下章'+ic('ArrowRight'),null,'','下一章',chapter===books.length-1)}
     </div>
    </div>
    ${s.panel==='format'?`<div class="focus-format">
     <div role="group" aria-label="正文字号"><b>字号</b>${choices(sizes,s.size,'size')}</div>
     ${action('lines',s.lines?'✓ 宽行距':'标准行距',s.lines,'','使用宽行距')}
     ${action('close-tools','完成')}
    </div>`:''}
   </div>
   <section class="focus-sheet">
    <div class="focus-paragraph" tabindex="-1" role="group" aria-label="${name}，第 ${para+1} 段" aria-live="polite">
     <div class="focus-index">
      <small>第 ${chapter+1} / ${books.length} 章　·　${readerBooks[s.i][1]}</small>
      <b>第 ${para+1} / ${lines.length} 段${here?'　✓ 已标记':''}</b>
     </div>
     <h2>${name}</h2>
     <p style="--type:${sizes[s.size]}px;--lead:${s.lines?2:1.65}">${lines[para]}</p>
    </div>
   </section>
   <div class="focus-pages">
    ${action('prev',ic('ArrowUp')+'上一段',null,'','',!chapter&&!para)}
    ${action('next','下一段'+ic('ArrowDown'),null,'','',chapter===books.length-1&&para===lines.length-1)}
   </div>`;
 },
 act(s,op,n,r){
  const at=s.at[s.i],chapters=bookChapters[s.i];
  if(op==='shelf'||op==='format'){s.panel=s.panel===op?'':op;return}
  if(op==='close-tools'){const current=s.panel;s.panel='';return current}
  // Recheck the first line after the renderer restores the button without scrolling.
  const reading=['book','prev','next','back','forward','resume'].includes(op);
  if(reading)s.panel='';
  queueMicrotask(()=>{
   if(!r.isConnected||!r.contains(document.activeElement))return;
   const control=document.activeElement;
   if(!reading){control.scrollIntoView({block:'nearest',behavior:'instant'});return}
   const area=r.closest('.study-body')?.getBoundingClientRect()||{top:0,bottom:innerHeight};
   const sheet=$('.focus-sheet',r),paragraph=$('.focus-paragraph',r),copy=$('p',paragraph);
   const shelf=$('.focus-library',r).getBoundingClientRect();
   const first=copy.getBoundingClientRect().top+parseFloat(getComputedStyle(copy).lineHeight);
   const start=first-sheet.getBoundingClientRect().top+24<=area.bottom-area.top?sheet:paragraph;
   if(start.getBoundingClientRect().top<area.top+6||paragraph.getBoundingClientRect().bottom>area.bottom-6||
      (shelf.top<area.top&&shelf.bottom>area.top))
    start.scrollIntoView({block:'start',behavior:'instant'});
   const button=control.getBoundingClientRect();
   if(button.top<area.top||button.bottom>area.bottom||op==='resume')paragraph.focus({preventScroll:true});
  });
  if(op==='book'){s.i=n;return 'shelf'}
  if(op==='size')s.size=n;
  if(op==='lines')s.lines=!s.lines;
  if(op==='mark')s.marks[s.i]=s.marks[s.i]?.join()===at.join()?null:at.slice();
  if(op==='resume'){s.at[s.i]=s.marks[s.i].slice();return 'mark'}
  if(op==='back'||op==='forward'){at[0]+=op==='back'?-1:1;at[1]=0;return 'shelf'}
  if(op==='prev'&&--at[1]<0)at[1]=chapters[--at[0]].length-2;
  if(op==='next'&&++at[1]>=chapters[at[0]].length-1){at[0]++;at[1]=0}
  if((op==='prev'||op==='back')&&!at[0]&&!at[1])return 'next';
  if((op==='next'||op==='forward')&&at[0]===chapters.length-1&&at[1]===chapters[at[0]].length-2)return 'prev';
 },
 key(s,e,r){
  if(e.key==='Escape'&&s.panel){
   e.preventDefault();e.stopPropagation();$('[data-choice='+s.panel+']',r).click();return true;
  }
  const op={ArrowUp:'prev',ArrowDown:'next',ArrowLeft:'back',ArrowRight:'forward'}[e.key];
  if(!op||e.altKey||e.ctrlKey||e.metaKey)return false;
  e.preventDefault();e.stopPropagation();$('[data-choice='+op+']',r).click();return true;
 }
});

// Instance: midnight
defineInstance('midnight',{
 title:'服务心跳监控',icon:'Signal',tip:'选择服务，查看 23:44 至 23:59 的心跳。点右上角回到超时服务，核对峰值和恢复时间，再确认或撤销告警。',
 names:['网关','队列','检索','图片','同步','存储'],
 codes:['API','MQ','IDX','IMG','SYN','DB'],
 // Calendar day, service, timeout minute, recovered reading at 23:59 and the six peak latencies.
 events:[
  [17,5,52,46,[67,45,85,54,72,708]],
  [18,0,47,26,[906,63,78,92,49,26]],
  [19,2,56,55,[36,51,753,61,41,34]],
  [20,4,45,49,[59,72,83,75,821,37]],
  [21,1,53,39,[59,694,95,50,76,67]],
  [22,3,50,67,[46,60,70,964,44,37]],
  [23,0,58,29,[817,63,87,48,78,40]],
  [24,3,46,64,[18,55,92,782,80,31]],
  [25,4,51,43,[47,84,35,72,904,60]],
  [26,5,54,47,[76,27,64,101,52,766]],
  [27,0,48,28,[713,56,93,44,81,32]],
  [28,1,49,37,[48,684,36,73,24,61]],
  [29,2,54,53,[77,28,918,102,53,90]],
  [30,3,44,48,[20,57,94,832,82,33]]
 ],
 records(){
  return this.events.map(([date,node,minute,recovered,values])=>{
   const label='06.'+date,code=this.codes[node],time='23:'+minute;
   return {day:date-24,label,node,code,time,minute,peak:values[node],values,recovered,key:[label,code,time].join('/')};
  });
 },
 start:()=>({day:6,node:3,checked:[]}),
 adopt(s,m){
  const record=this.records().find(r=>r.key===m.local?.eventKey);
  if(record){s.day=record.day;s.node=record.node}
 },
 render(s){
  const records=this.records(),record=records.find(r=>r.day===s.day),i=s.node,fault=i===record.node;
  const ack=s.checked.includes(record.key),earlier=s.day<0;
  return `<header class="case-row"><h2>服务心跳<span> / </span>${record.label}</h2>
   ${action('alert',ack?'✓ 已确认 01':'! 待处理 01',null,ack?'pulse-alert is-checked':'pulse-alert','定位'+record.code+' 告警，'+(ack?'已确认':'待处理'))}</header>
   <div class="case-row pulse-scale"><b>峰值延迟 / ms</b><span>对数刻度</span><time>23:44–23:59</time></div>
   <div class="pulse-monitor" role="group" aria-label="各服务峰值延迟，单位毫秒">${this.names.map((name,j)=>{
    const num=record.values[j],level=50*Math.log10(num/10);
    return action('node:'+j,`<b>${num}</b><span style="--level:${level}%"></span><small>${this.codes[j]}</small>`,i===j,j===record.node?'pulse-fault':'',name+'，峰值延迟 '+num+' 毫秒'+(j===record.node?'，超时，已恢复':''));
   }).join('')}</div>
   <div class="pulse-log" data-event="${record.key}">
    <div class="case-row"><b>${this.names[i]} / ${this.codes[i]}</b><small>峰值 <strong>${record.values[i]} ms</strong></small></div>
    ${Array.from({length:16},(_,k)=>{
     const lost=fault&&44+k===record.minute;
     return `<i class="${lost?'lost':''}" title="23:${44+k} ${lost?'超时 '+record.peak+' ms':'正常'}"></i>`;
    }).join('')}
    <div class="case-row"><small>23:44</small><small>23:59</small></div>
    <div class="case-row" role="status">${fault?`<p><strong>${record.time} 请求超时</strong><span>23:${record.minute+1} 已恢复<em>23:59 ${record.recovered} ms</em></span></p>${action('acknowledge',ack?'撤销确认':'确认告警',ack)}`:'<p>16 / 16　心跳正常</p>'}</div>
   </div>
   <div class="pulse-dates">${action('week',earlier?'后 7 天 ›':'‹ 前 7 天',null,'pulse-shift',earlier?'查看 6 月 24 至 30 日':'查看 6 月 17 至 23 日')}
    <div class="pulse-week" role="group" aria-label="六月记录">${records.slice(earlier?0:7,earlier?7:14).map(r=>action('day:'+r.day,r.label.slice(-2),r.day===s.day,'','6 月 '+r.label.slice(-2)+' 日')).join('')}</div></div>`;
 },
 act(s,op,n){
  if(op==='day')s.day=n;
  if(op==='week')s.day+=s.day<0?7:-7;
  const record=this.records().find(r=>r.day===s.day);
  if(op==='day'||op==='week'||op==='alert')s.node=record.node;
  if(op==='node')s.node=n;
  if(op==='acknowledge'&&s.node===record.node)toggleChoice(s.checked,record.key);
 }
});

// Instance: maximal
defineInstance('maximal',{
 title:'OUT LOUD! 巡演 T 恤定制',icon:'Shapes',tip:'拖动贴纸或用方向键微调印花。试穿后选择衣色和尺码。复位只重排印花，确认替换才会更改袋中款式。',
 names:['YES!','星花','FRESH'],sizes:['S','M','L','XL'],
 design:()=>({i:0,paper:0,order:[2,1,0],pieces:[[454,94,11],[148,250,-10],[412,364,-8]]}),
 start(){return {...this.design(),fit:false,size:1,black:false,bag:null}},
 // Keep the print and garment together, independent of the editable pieces.
 garment({paper,order,pieces,size,black}){
  return {paper,order:order.slice(),pieces:pieces.map(p=>p.slice()),size,black};
 },
 inBag(s){return !!s.bag&&JSON.stringify(s.bag)===JSON.stringify(this.garment(s))},
 adopt(s,m,cover){
  if(!m.layer)return;
  const all=$$('.mx',cover),box=cover.getBoundingClientRect();
  if(!box.width||!box.height||all.length!==3)return;
  const order=all.map((el,i)=>[i,Number(el.style.zIndex)||0]).sort((a,b)=>a[1]-b[1]);
  s.order=order.map(pair=>pair[0]);s.i=s.order[2];s.fit=false;
  all.forEach((el,i)=>{
   if(!el.style.translate)return;
   const b=el.getBoundingClientRect();
   this.place(s,i,(b.x+b.width/2-box.x)*600/box.width,(b.y+b.height/2-box.y)*440/box.height);
  });
 },
 place(s,i,x,y){
  const a=s.pieces[i][2]*Math.PI/180,c=Math.abs(Math.cos(a)),t=Math.abs(Math.sin(a));
  const extent=(u,v)=>Math.ceil(i===0?Math.hypot(95*u,46*v)+3:i===1?75:92*u+36*v+3);
  const mx=extent(c,t),my=extent(t,c);
  s.pieces[i][0]=Math.max(mx,Math.min(600-mx,Math.round(x)));
  s.pieces[i][1]=Math.max(my,Math.min(440-my,Math.round(y)));
 },
 flower(){
  return Array.from({length:6},(_,i)=>'<rect x="-72" y="-13" width="144" height="26" rx="13" fill="#fd99ee" transform="rotate('+i*30+')"/>').join('')+'<circle r="23" fill="#fffce9"/><path d="M-11 5Q0 18 11 5 M-7 -9v7M7 -9v7"/>';
 },
 print(s,mini=false){
  const paper=['#ff602a','#d9fa3c','#dfa0fc'][s.paper];
  const decals=[
   '<ellipse rx="95" ry="46" fill="#d9ff28"/><text y="18" font-size="54" font-style="italic">YES!</text>',
   this.flower(),
   '<rect x="-92" y="-36" width="184" height="72" rx="8" fill="#fff9e7"/><text y="16" font-size="46" fill="#743ec3">FRESH</text>'
  ];
  const label=(mini?'袋中印花':s.fit?'试穿印花':'OUT LOUD 印花')+'，'+['橙红','荧黄','浅紫'][s.paper]+'底，最上层是'+this.names[s.order[2]];
  return `<svg ${mini?'':'data-print'} viewBox="0 0 600 440" role="img" aria-label="${label}" font-family="Arial Black,Arial,sans-serif" font-weight="1000" fill="#17151b">
    <rect width="600" height="440" fill="${paper}"/>
    <path stroke="#fef4d4" stroke-width="36" fill="none" d="M-60 365Q67 -12 173 282T393 173T676 231"/>
    <g letter-spacing="-12" stroke="#17151b" stroke-width="5"><text x="12" y="189" font-size="211">OUT</text><text x="10" y="370" font-size="176" textLength="567" lengthAdjust="spacingAndGlyphs">LOUD!</text></g>
    <g stroke="#17151b" stroke-width="4" text-anchor="middle" paint-order="stroke fill">${s.order.map(i=>{
     const [x,y,a]=s.pieces[i];return `<g data-ink="${i}" transform="translate(${x} ${y}) rotate(${a})">${decals[i]}</g>`;
    }).join('')}</g>
   </svg>`;
 },
 shirt(){
  return `<svg class="paste-shirt" viewBox="0 0 600 440" aria-hidden="true">
   <path fill="var(--cotton)" d="M251 24Q300 40 349 24L431 53Q450 58 459 74L543 189 461 239 423 183Q417 282 426 409Q300 422 174 409Q183 282 177 183L139 239 57 189 141 74Q150 58 169 53Z"/>
   <path fill="#000" opacity=".11" d="M177 183L139 239 126 231 161 177 168 59Q169 129 196 205L178 188 193 254 175 394Q181 277 177 183M423 183L461 239 439 209 432 61Q429 126 408 215L422 188 412 272 425 408Q418 265 423 183"/>
   <path fill="var(--rib)" d="M244 27L251 24Q300 40 349 24L356 27C347 88 253 88 244 27"/>
   <path fill="var(--cotton)" d="M255 26Q300 46 345 26C336 70 264 70 255 26"/>
   <path fill="#000" opacity=".22" d="M255 26Q300 46 345 26C336 70 264 70 255 26"/>
   <path stroke="var(--seam)" opacity=".5" stroke-width="1.4" fill="none" d="M240 29C251 94 349 94 360 29M166 55Q195 105 177 183M434 55Q405 105 423 183M64 179 145 229M536 179 455 229M175 398Q300 411 425 398"/>
   <path stroke="var(--seam)" opacity=".6" stroke-dasharray="2 2" fill="none" d="M62 182 143 232M538 182 457 232M175 402Q300 415 425 402"/>
  </svg>`;
 },
 fitting(s){
  const {bag}=s,same=this.inBag(s);
  return `<div class="paste-price"><b>巡演短袖</b><strong>¥ 129</strong></div>
   <div role="group" aria-label="衣色">${action('white','<i></i>本白',!s.black)}${action('black','<i></i>炭黑',s.black)}</div>
   <div role="group" aria-label="尺码">${choices(this.sizes,s.size,'size')}</div>
   ${action('bag',!bag?'加入购物袋':same?'移出购物袋':'替换袋中款式')}
   <div class="paste-bag" role="status">${bag?`${this.print(bag,true)}<span>已加入 · ${bag.black?'炭黑':'本白'} ${this.sizes[bag.size]}</span>${same?'':action('restore','还原',null,'','还原袋中印花、衣色和尺码')}` :''}</div>`;
 },
 render(s){
  return `<div class="paste-head case-row"><h2>OUT LOUD!</h2><small>巡演 T 恤定制</small>${action('fit',s.fit?'调整印花':'试穿 T 恤')}</div>
   <div class="paste-stage" data-fit="${s.fit}" data-black="${s.black}">${this.print(s)}${s.fit?this.shirt():s.pieces.map(([x,y,a],i)=>`<button data-piece="${i}" aria-label="移动${this.names[i]}贴纸" aria-pressed="${s.i===i}" data-choice="pick:${i}" style="left:${x/6}%;top:${y/4.4}%;rotate:${a}deg;z-index:${s.order.indexOf(i)+1}"></button>`).join('')}</div>
   <div class="paste-tools case-wrap" data-active="${s.i}">${s.fit?this.fitting(s):`<div class="paste-pieces" role="group" aria-label="选择贴纸">${choices(this.names,s.i,'piece')}</div>
    <div class="paste-pad" role="group" aria-label="微调当前贴纸">
     <b aria-live="polite">${this.names[s.i]} · 微调</b>${action('turn',ic('RotateCw')+' 15°',null,'','顺时针转动 15 度')}
     ${['←','→','↑','↓'].map((label,n)=>action('move:'+n,label,null,'',['左移','右移','上移','下移'][n])).join('')}
    </div>
    <div class="paste-edit">${action('paper','<i style="background:'+['#ff602a','#d9fa3c','#dfa0fc'][s.paper]+'"></i>换纸')}${action('reset','复位',null,'','复位印花和底色')}</div>`}</div>`;
 },
 act(s,op,n,r){
  if(op==='pick'||op==='piece'){s.i=n;s.order=s.order.filter(i=>i!==n).concat(n)}
  if(op==='paper')s.paper=(s.paper+1)%3;
  if(op==='turn'){const p=s.pieces[s.i];p[2]=(p[2]+15)%360;this.place(s,s.i,p[0],p[1])}
  if(op==='reset')Object.assign(s,this.design());
  if(op==='fit')s.fit=!s.fit;
  if(op==='size')s.size=n;
  if(op==='black'||op==='white')s.black=op==='black';
  if(op==='bag')s.bag=this.inBag(s)?null:this.garment(s);
  if(op==='restore'&&s.bag){Object.assign(s,this.garment(s.bag));s.i=s.order[2];return 'bag'}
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
   if(!drag.moved){
    drag.moved=true;ink.parentElement.append(ink);el.style.zIndex=4;
    for(const button of $$('[data-piece],.paste-pieces button',r))button.setAttribute('aria-pressed',Number(button.dataset.choice.split(':')[1])===i);
    $('.paste-tools',r).dataset.active=i;
    $('.paste-pad b',r).textContent=this.names[i]+' · 微调';
   }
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
