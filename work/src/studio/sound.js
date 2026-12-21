const songs=[
 ['Echo Drift','向晚','01 · 轻电子',4,[0,7,12,14,12,7,3,7,5,12,15,17,12,7,5,3]],
 ['Cosmos','无花果','02 · 轻爵士',5,[0,4,7,11,9,7,4,2,5,9,12,16,14,11,7,4]],
 ['Knot','环路','03 · 节拍',6,[0,12,3,7,10,7,12,3,0,12,5,7,17,14,7,5]],
 ['First Light','山眠','04 · 氛围',7,[7,12,14,12,9,4,2,4,0,7,12,16,14,12,7,4]]
];
const noteAt=(seq,j)=>seq[(j+(j>=32?4:0))%16]+(j>=48?5:0);
const soundLen=i=>[32,28,24,36][i];
const mmss=t=>padNumber(Math.floor(t/60))+':'+padNumber(Math.floor(t%60));
let labAudio;
// Produce a small offline phrase on demand. No external audio files, mic access or autoplay.
function phrase(ctx,i){
  const rate=24000,duration=soundLen(i),buffer=ctx.createBuffer(1,duration*rate,rate);
  const data=buffer.getChannelData(0),beat=duration/64;
  const root=[196,220,164.81,174.61][i];
  for(let j=0;j<64;j++){
    const start=Math.round(rate*j*beat),seq=songs[i][4];
    const note=noteAt(seq,j);
    const hz=root*2**(note/12),freq=Math.PI*2*hz;
    for(let k=0;k<rate*1.7&&k+start<data.length;k++){
      const t=k/rate,fade=Math.min(1,32*t)*Math.exp(-3.7*t);
      const bell=(Math.sin(freq*t)+.22*Math.sin(freq*t*2.002)+.1*Math.sin(freq*t*3))*fade;
      const bass=j%4===0?.7*Math.sin(freq*t/2)*Math.min(1,t*16)*Math.exp(-2.5*t):0;
      data[start+k]+=.115*(bell+bass)*Math.min(1,(data.length-start-k)/2400);
    }
  }
  return buffer;
}
function runTrack(s,root,isAudio){
  if(!s.run)return;
  const length=isAudio?soundLen(s.i):18;
  if(s.at>=length)s.at=0;
  let start=performance.now(),offset=s.at,frame,node,gain;
  let readTime=()=>offset+(performance.now()-start)/1000;
  if(isAudio){
    try{
      const ctx=labAudio??=new AudioContext();
      ctx.resume().catch(()=>{if(root.isConnected&&s.run){s.run=false;updateProduct();notify('浏览器阻止了音频，请再次点击播放')}});
      if(s.cache?.id!==s.i)s.cache={id:s.i,buffer:phrase(ctx,s.i)};
      node=ctx.createBufferSource();node.buffer=s.cache.buffer;
      gain=ctx.createGain();gain.gain.value=s.volume/100;node.connect(gain).connect(ctx.destination);
      start=ctx.currentTime;readTime=()=>offset+ctx.currentTime-start;
      node.start(0,offset);
    }catch{
      s.run=false;notify('当前浏览器不支持音频播放');
      queueMicrotask(()=>{if(root.isConnected&&activeScene()==='sound')updateProduct()});return;
    }
  }
  const timeline=$('[data-field=position]',root),stamp=$('.pd-time',root);
  const sync=()=>{
    s.at=Math.max(0,Math.min(length,readTime()));stamp.textContent=mmss(s.at);
    syncHead(timeline,s.at);
    if(gain)gain.gain.setTargetAtTime(s.volume/100,labAudio.currentTime,.03);
    if(!isAudio)filmFrame(root,s);
    else markPassage(root,s);
    if(s.at>=length){
      if(isAudio&&s.repeat)s.at=0;
      else s.run=false;
      const el=document.activeElement;
      const focus=root.contains(el)?el.dataset.field?'field:'+el.dataset.field:el.dataset.op+'/'+el.dataset.key:'';
      updateProduct(focus);return;
    }
    frame=requestAnimationFrame(sync);
  };
  frame=requestAnimationFrame(sync);
  return ()=>{cancelAnimationFrame(frame);if(node){node.stop();node.disconnect();gain.disconnect()}};
}
function syncHead(timeline,seconds){
  timeline.value=seconds;
  const disc=timeline.closest('.pd-music')?.querySelector('.audio-disc');
  if(disc)disc.style.setProperty('--at',seconds/timeline.max*360+'deg');
  timeline.parentElement.style.setProperty('--progress',seconds/timeline.max*100+'%');
  if(timeline.getAttribute('aria-valuetext')!==mmss(seconds))timeline.setAttribute('aria-valuetext',mmss(seconds));
}
function playhead(s,length,song){
  const bars=song?`<span class="pd-phrase" aria-hidden="true">${fills(64,i=>'<i style="height:'+Math.round(22+noteAt(song,i)*3.5)+'%"></i>')}</span>`:'';
  return `<div class="pd-seek"><span class="pd-time">${mmss(s.at)}</span>
    <span class="pd-timeline" style="--progress:${s.at/length*100}%">${bars}
    ${fieldRange('position','播放进度',s.at,0,length,.05,mmss(s.at))}</span><span>${mmss(length)}</span></div>`;
}
function volumeControl(s){
  const label=s.volume?'静音':'恢复音量';
  return `<div class="pd-volume-bar">${glyphKey('mute','',s.volume?'Volume2':'VolumeX',label,s.volume===0)}
    <span class="pd-timeline" style="--progress:${s.volume}%">${fieldRange('volume','音量',s.volume,0,100,1,s.volume+'%')}</span>
    <span class="pd-vol">${s.volume}%</span>${control('repeat','',ic('Repeat2')+'<span>单曲</span>','pd-icon',s.repeat?'关闭单曲循环':'单曲循环',s.repeat)}</div>`;
}
function seekProduct(s,field,value,root){
  if(field==='position'){
    s.at=+value;
    $('.pd-time',root).textContent=mmss(s.at);
    syncHead($('[data-field=position]',root),s.at);
    if(activeScene()==='cinema')filmFrame(root,s);
    else markPassage(root,s);
    if(s.run){stopProduct();mountProduct()}
  }
  if(field==='volume'){
    s.volume=+value;
    if(s.volume)s.previousVolume=s.volume;
    $('.pd-vol',root).textContent=value+'%';
    const range=$('[data-field=volume]',root),mute=$('[data-op=mute]',root);
    range.parentElement.style.setProperty('--progress',value+'%');
    range.setAttribute('aria-valuetext',value+'%');
    if(mute.getAttribute('aria-pressed')!==String(!s.volume)){
      mute.innerHTML=ic(s.volume?'Volume2':'VolumeX');
      mute.setAttribute('aria-pressed',!s.volume);
      mute.setAttribute('aria-label',mute.title=s.volume?'静音':'恢复音量');
    }
  }
  if(field==='caption')s.drafts[s.i]=value;
}
function setTrack(s,i){
  if(s.i===i)return;
  if(s.positions)s.positions[s.i]=s.at<18?s.at:0;
  s.i=i;s.at=s.positions?.[i]??0;
}
function trackAction(s,op,k){
  if(op==='play'){if(s.at>=(activeScene()==='cinema'?18:soundLen(s.i)))s.at=0;s.run=!s.run}
  if(op==='filter'){
    s.filter=+k;
    if(s.filter&&s.liked.length&&!s.liked.includes(s.i)&&!s.run)setTrack(s,s.liked[0]);
  }
  if(op==='favorite'||op==='collect'){
    const i=op==='favorite'?s.i:+k;
    toggleIn(s.liked,i);
    if(s.filter&&!s.run&&s.liked.length&&!s.liked.includes(s.i))setTrack(s,s.liked[0]);
    if(op==='collect')return 'track/'+k;
  }
  if(op==='mute'){
    if(s.volume)s.previousVolume=s.volume;
    s.volume=s.volume?0:s.previousVolume;
  }
  if(op==='skip'){
    if(s.filter&&s.liked.length>1){
      const n=s.liked.indexOf(s.i);
      setTrack(s,s.liked[n<0?0:(n+(+k)+s.liked.length)%s.liked.length]);
    }else{
      s.filter=0;setTrack(s,(s.i+(+k)+4)%4);
    }
  }
  if(op==='track')setTrack(s,+k);
}
function playList(s,isAudio,tracks=songs){
  const list=isAudio?tracks:shorts,order=s.filter?s.liked:list.map((_,i)=>i);
  const duration=i=>isAudio?soundLen(i):18;
  const picks=list.map(([name,,images,pic],i)=>s.liked.includes(i)?'':control('collect',i,
    `${artwork(isAudio?pic:images[0])}<span><b>${name}</b><small><span>${isAudio?tracks[i][1]:shorts[i][1]} · </span>${mmss(duration(i))}</small></span>${ic('Plus')}`,'','收藏'+name)).join('');
  if(!order.length){
    return `<div class="pd-uncollected">
      <div>${ic(isAudio?'Heart':'Bookmark')}${isAudio?'从曲库挑选第一首喜欢的歌':'从这里加入第一部短片'}</div>
      <div class="pd-pick-list">${picks}</div>
    </div>`;
  }
  const saved=`<div class="${isAudio?'pd-queue':'pd-films'}" role="group" aria-label="${isAudio?'曲目':'短片'}列表">${order.map(i=>{
    const [name,by,images,pic]=list[i],selected=s.i===i;
    const at=isAudio?0:selected?s.at:s.positions[i];
    const resume=!selected&&at>0,author=resume?'续看 · '+mmss(at):by+' · '+mmss(duration(i));
    const art=isAudio?pic:images[frameAt(at)];
    const progress=isAudio?'':`<i aria-hidden="true" class="pd-film-progress" style="--watched:${at/18*100}%"></i>`;
    const state=selected?(s.run?'正在播放':'当前选择'):'';
    const indicator=selected?`<i class="pd-now${s.run?' is-live':''}" aria-hidden="true">${s.run?'<i></i><i></i><i></i><i></i>':ic('Play','filled')}</i>`:'';
    const marked=s.liked.includes(i)?ic(isAudio?'Heart':'Bookmark','filled pd-picked'):'';
    return control('track',i,`<span class="pd-media-thumb">${artwork(art)}${indicator}${progress}</span>
      <span class="pd-track-label"><b>${name}</b><small>${author}</small></span>${marked}`,'',name+' · '+by+(state?'，'+state:'')+(marked?'，已收藏':'')+(resume?'，从 '+mmss(at)+' 续看':''),selected);
  }).join('')}</div>`;
  if(!s.filter)return saved;
  const total=mmss(order.reduce((sum,i)=>sum+duration(i),0));
  const unit=isAudio?'首':'部',title=order.length+unit+' · '+total;
  return `<div class="pd-collection ${isAudio?'collection-audio':'collection-film'}" style="--shelf-size:${order.length}">
    <div class="pd-saved-set"><div class="pd-between"><b>${isAudio?'我的歌单':'已收藏'}</b><small>${title}</small></div>${saved}</div>
    ${picks?`<div class="pd-uncollected"><div>${ic('ListPlus')}${isAudio?'添加到喜欢':'加入片单'}</div>
      <div class="pd-pick-list">${picks}</div></div>`:''}
  </div>`;
}
// Match the four groups of 16 notes in phrase(). Timestamps move with the track length.
const passageNames=['起句','反复','变奏','升调'];
const passageAt=s=>Math.min(3,Math.floor(s.at*4/soundLen(s.i)));
function markPassage(root,s){
  if(!s.parts)return;
  const index=passageAt(s),panel=$('.pd-passages',root);
  if(panel&&panel.dataset.part!==String(index)){
    panel.dataset.part=index;
    $$('[data-op=cue]',panel).forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  }
}
function passages(s){
  const current=passageAt(s),length=soundLen(s.i);
  return `<div class="pd-passages" role="group" aria-label="分段试听" data-part="${current}">${passageNames.map((name,i)=>{
    const start=mmss(length*i/4);
    const bars=fills(16,n=>'<i style="height:'+Math.round(16+noteAt(songs[s.i][4],16*i+n)*3.6)+'%"></i>');
    return control('cue',i,`<span>${name}</span><span class="pd-motif" aria-hidden="true">${bars}</span><time>${start}</time>`,'','试听'+name+'，从 '+start+' 开始',i===current);
  }).join('')}</div>`;
}
function albumCover(item,i){
  const look=item.design.treatment,[title,,,pic,notes]=songs[i];
  const cover=(edition,mark='')=>artwork(pic,'pd-art',true,
    `<span class="record-imprint jacket-${edition}" aria-hidden="true">${mark}</span>`);
  const number=padNumber(i+1);
  if(['wash','japan','seal'].includes(look))return cover('seal','<b>'+['夜行','秋英','银结','初光'][i]+'</b><i>乙</i>');
  if(['lux','nouveau','deco'].includes(look))return cover('gilt','<b>'+title+'</b>');
  if(['press','archive','warm','sketch','cut','notebook','script','noir','print'].includes(look))return cover('print','<b>'+title+'</b><span>B / '+number+'</span>');
  if(['leaf','solar'].includes(look))return cover('garden','<b>'+title+'</b>');
  if(['swiss','bauhaus','iso','flat','block','bold','poly'].includes(look))return cover('graphic','<b>'+number+'</b>');
  if(['industrial','carbon','engine','hud','terminal','blue','editor','neon'].includes(look))return cover('monitor',
    `<b>B–${number}</b><span class="pd-motif">${notes.map(note=>'<i style="height:'+(18+4.7*note)+'%"></i>').join('')}</span>`);
  if(['dot','pop','loud','toy','pixel','clay'].includes(look))return cover('label','<b>B'+number+'</b>');
  if(['retro','aero'].includes(look))return cover('window','<b>'+title+'</b><i></i>');
  if(['glass','vision','liquid','arc','frost','mica','foil','mesh','chrome','aura'].includes(look))return cover('sheen');
  return artwork(pic,'pd-art',true);
}
const songNotes=[
  '旋律在这里转了个弯，像夜里错身而过的车灯。',
  '前半段绕过的几个音，又轻轻地落了回来。',
  '忽高忽低的音符交错着，像两股绳子越拧越紧。',
  '这一段的音高慢慢抬起来，像窗边透进第一道光。'
];
function listenNotes(s){
  const list=s.remarks[s.i];
  return `<div class="pd-listen">
    <div class="pd-between"><b>${ic('MessageCircle')}听歌手记</b><small>${list.length} 条 · 点时间回听</small></div>
    <div class="pd-local-log" role="log" aria-label="手记列表">${list.map(({text,at},i)=>`<div class="pd-film-line">
      ${authorBadge(i?6:s.i)}<span><small>${i?'我':songs[s.i][1]}</small><p>${esc(text)}</p></span>
      ${control('listen',at,ic('Play','filled')+mmss(at),'','从 '+mmss(at)+' 开始回听')}</div>`).join('')}</div>
    <form class="pd-row" data-form="note"><input class="pd-flex" data-field="caption" aria-label="听歌手记" name="msg" maxlength="100" value="${esc(s.drafts[s.i])}" placeholder="给这一刻写句话…" required><button class="pd-plain">${ic('PenLine')}记下</button></form>
  </div>`;
}
function saveTimedNote(s,key,data){
  const text=data.get('msg').trim();if(!text)return false;
  s.remarks[s.i].push({text,at:s.at});s.drafts[s.i]='';return 'field:caption';
}
// A collection keeps the same four recordings and playback state across designs.
function recordLibrary(id){
  const names={
    neo:['Blue hour','High tide','Golden sun','Evergreen'],
    vapor:['Sunset','Midnight','Mirage','Afterglow'],
    y2k:['Nova','Haze','Aura','Flash']
  }[id];
  if(!names)return songs;
  return songs.map(([,artist,kind,pic,notes],i)=>[names[i],id==='neo'?'Studio Echo':id==='y2k'?'Star Mix':artist,kind,id==='neo'?i:pic,notes]);
}
function recordDeck(item,s,track){
  const {id}=item,[name,,,pic]=track;
  if(id==='neo'||id==='oled')return artwork(pic,'pd-art',true);
  if(id==='skeuo')return `<div class="audio-dial" aria-hidden="true" style="--level:${s.volume}">
    <span></span><b></b></div><div class="audio-led"><small>VOLUME</small><output>${s.volume}</output>
    <div aria-hidden="true">${fills(16,i=>'<i class="'+(i<Math.round(s.volume*.16)?'lit':'')+'"></i>')}</div></div>`;
  if(id==='y2k')return `<div class="audio-disc" aria-hidden="true" style="--at:${s.at/soundLen(s.i)*360}deg"><span>✦</span></div>`;
  if(id==='vapor')return `<div class="audio-sky" data-sky="${s.i}" style="--horizon:${s.horizon||0}%">
    <i></i><span></span><b>${name}</b><small>W A V E　/　FM 0${s.i+1}</small>
    ${fieldRange('horizon','移动落日和网格消失点',s.horizon||0,-32,32)}</div>`;
  return albumCover(item,s.i)+(id==='spotify'?'':'<i></i>')+
    (id==='cassette'?'<span class="pd-reels" aria-hidden="true"><i></i><i></i></span>':'');
}
function audioPage(s,item){
  const {id}=item,tracks=recordLibrary(id),track=tracks[s.i],[name,artist,kind]=track;
  const label=({neo:'Studio Echo',skeuo:'立体声控制台',vapor:'Wave FM',y2k:'Star Mix',oled:'正在播放',spotify:'正在播放',cassette:'磁带手记'})[id]||'Side B';
  const header=headbar(label,'AudioLines',tabs('filter',['曲库','喜欢 · '+s.liked.length],s.filter,'曲目范围'));
  const deck=`<div class="pd-deck ${s.run?'is-live':''}">${recordDeck(item,s,track)}</div>`;
  const title=`<div class="track-credit"><h2>${name}</h2><p>${artist}</p></div>`;
  const buttons=`<div class="pd-actions">${control('parts','',ic('AudioLines')+(id==='neo'?'':'分段听'),'pd-parts-switch',s.parts?'收起分段试听':'打开分段试听',s.parts)}${glyphKey('favorite','','Heart',s.liked.includes(s.i)?'取消喜欢':'喜欢这首歌',s.liked.includes(s.i))}</div>`;
  const seek=playhead(s,soundLen(s.i),['oled','spotify','vapor','cassette'].includes(id)?track[4]:null);
  const controls=`<div class="pd-transport">${glyphKey('skip',-1,'SkipBack','上一首')}${control('play','',ic(s.run?'Pause':'Play','filled'),'pd-play',s.run?'暂停':'播放音乐',s.run)}${glyphKey('skip',1,'SkipForward','下一首')}</div>`;
  const compact=id==='neo'||id==='oled';
  const top=compact?`<div class="track-header">${deck}${title}${buttons}</div>`:
    `<div class="pd-between"><small class="pd-eyebrow">${kind}</small>${buttons}</div>${title}`;
  return header+`<div class="pd-music" data-track="${s.i}">${compact?'':deck}
    <div class="pd-player">${top}${seek}${controls}${volumeControl(s)}${s.parts?passages(s):''}</div></div>
    ${playList(s,true,tracks)}${id==='cassette'?listenNotes(s):''}`;
}
function soundInput(s,field,value,root){
  if(field==='horizon'){
    s.horizon=+value;
    $('.audio-sky',root).style.setProperty('--horizon',value+'%');
    return;
  }
  seekProduct(s,field,value,root);
  if(field==='volume'&&$('.audio-dial',root)){
    $('.audio-dial',root).style.setProperty('--level',value);
    $('.audio-led output',root).textContent=value;
    $$('.audio-led i',root).forEach((dot,i)=>dot.classList.toggle('lit',i<Math.round(s.volume*.16)));
  }
}
product('sound',{
  create:()=>({i:0,at:0,volume:42,previousVolume:42,run:false,repeat:false,parts:false,liked:[],filter:0,
    drafts:songs.map(()=>''),remarks:songNotes.map((text,i)=>[{text,at:soundLen(i)*(i===3?.75:.5)}])}),
  render:audioPage,
  act(s,op,k){
    if(op==='repeat')s.repeat=!s.repeat;
    else if(op==='parts')s.parts=!s.parts;
    else if(op==='cue'){s.at=soundLen(s.i)*(+k)/4;s.run=true}
    else if(op==='listen'){s.at=+k;s.run=true;return 'play/'}
    else return trackAction(s,op,k);
  },
  submit:saveTimedNote,input:soundInput,
  mount(s,root){
    const dial=$('.audio-dial',root),disc=$('.audio-disc',root);
    if(dial)bindRotary(dial,$('[data-field=volume]',root));
    if(disc)bindRotary(disc,$('[data-field=position]',root),180);
    const notes=$('.pd-listen .pd-local-log',root);
    if(notes)notes.scrollTop=notes.scrollHeight;
    return runTrack(s,root,true);
  }
});
const shorts=[
  ['追光列车','旅途',[14,1,2,0,3,7],['雨停时出发','海风从左边吹来','回廊里听见脚步','第一束晨光','漫长的绿色','今晚的终点']],
  ['独处指南','生活',[12,13,11,15,5,7],['推窗','一杯咖啡','收拾桌面','花正盛开','停留片刻','夜色温柔']],
  ['物的练习','静物',[6,9,8,10,11,16],['曲面','圆弧','透光','织物','折射','声音']],
  ['街角来信','城市',[2,13,4,1,14,7],['光落在屋顶','半杯清晨','迎面而来','离岸公路','夜骑','未读的信']]
];
const frameAt=t=>Math.min(5,Math.floor(t/3));
function filmFrame(root,s){
  const n=frameAt(s.at);
  const thumb=$('.pd-films [aria-pressed=true] .pd-media-thumb',root);
  if(thumb)$('.pd-film-progress',thumb).style.setProperty('--watched',s.at/18*100+'%');
  const viewport=$('.pd-viewfinder',root);
  if(viewport.dataset.frame===String(n))return;
  viewport.dataset.frame=n;
  $('.pd-scene-num',root).textContent=padNumber(n+1)+' / 06';
  const line=$('.pd-bullet',root);
  if(line)line.textContent=bulletFor(s);
  $$('[data-op=chapter]',root).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.key)===n));
  const pic=shorts[s.i][2][n];
  $('.pd-film-art',viewport).innerHTML=artwork(pic,'',true);
  if(thumb)$('.lab-art',thumb).outerHTML=artwork(pic);
  $('.pd-subtitle',viewport).textContent=s.sub?shorts[s.i][3][n]:'';
}
function bulletFor(s){
  const n=frameAt(s.at),list=s.remarks[s.i];
  const lines=[
    ['车轮上还挂着水珠','白帆快划出画面了','想听脚步在这里回响','第一束光落在山尖','像一圈圈绿色的年轮','那盏灯是给谁留的呢'],
    ['早晨从这个窗口开始','连杯沿的影子都好看','桌上只剩这一点光','花瓣透着蓝天的颜色','好想把这一刻留下','晚上也给自己留盏灯'],
    ['猜猜这根线有几个结','杯耳也画了一个圆','灯罩把整面墙染暖了','纹理像一张小地图','光在玻璃里又拐了个弯','最后是安静的声音'],
    ['光和影切出两条街','写到这里咖啡还热着','这阵风吹进信里了','海风会把信带去哪儿','雨好像已经停了','那扇窗还亮着呢']
  ];
  return list.findLast(r=>frameAt(r.at)===n)?.text||lines[s.i][n];
}
function screenMessages(item,s){
  const text=bulletFor(s);
  if(item.id==='twitch'&&s.remarks[s.i].length)return '<span class="pd-bullet" aria-live="polite">'+esc(text)+'</span>';
  return '';
}
function filmDiscussion(item,list,draft){
  const channel=item.id==='twitch';
  const history=list.map(({text,at})=>`<div class="pd-film-line">
    ${control('replay',at,ic('Play','filled')+mmss(at),'','回看 '+mmss(at)+' 的画面')}<span><small>${channel?'我 · ':''}镜头 ${padNumber(1+frameAt(at))}</small><p>${esc(text)}</p></span></div>`).join('');
  return `<div class="pd-discussion">
    ${channel?'<b>'+ic('MessagesSquare')+' 放映室聊天</b>':''}
    <div class="pd-local-log" role="log">${channel?'<div class="pd-viewers"><p><b>mori</b>　这束光绝了</p><p><b>Yuna</b>　刚刚好！</p></div>':''}${history}</div>
    <form class="pd-row" data-form="comment"><input class="pd-flex" name="msg" data-field="caption" value="${esc(draft)}" aria-label="画面留言" placeholder="写下此刻的留言" maxlength="28" required><button class="pd-plain">${ic('Send')}留言</button></form>
   </div>`
}
function mountFilm(s,root,item){
  const stop=runTrack(s,root,false);
  const log=$('.pd-local-log',root);
  if(log)log.scrollTop=log.scrollHeight;
  if(item.id!=='filmnoir')return stop;
  const screen=$('.pd-viewfinder',root),listeners=new AbortController();
  const on=(name,fn)=>screen.addEventListener(name,fn,{signal:listeners.signal});
  let first;
  on('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||e.pointerType==='touch'||e.target.closest('button'))return;
    first={x:e.clientX,y:e.clientY,id:e.pointerId};
    screen.setPointerCapture(e.pointerId);
  });
  on('pointerup',e=>{
    if(e.pointerId!==first?.id)return;
    const dy=e.clientY-first.y,dx=e.clientX-first.x;first=null;
    if(Math.abs(dy)<42||Math.abs(dy)<=Math.abs(dx))return;
    trackAction(s,'skip',dy<0?1:-1);
    updateProduct('',true);
  });
  on('pointercancel',()=>{first=null});
  return ()=>{stop?.();listeners.abort()}
}
product('cinema',{
  create:()=>({i:0,at:0,run:false,sub:true,positions:shorts.map(()=>0),chapters:null,liked:[],filter:0,remarks:shorts.map(()=>[]),drafts:shorts.map(()=>'')}),
  render(s,item){
    const [title,genre,pics,subtitles]=shorts[s.i],n=frameAt(s.at);
    const expanded=s.chapters??item.id==='filmnoir';
    const frames=control('frames','',`<b class="pd-scene-num">${padNumber(n+1)} / 06</b>${ic(expanded?'ChevronUp':'ChevronDown')}`,'pd-index-switch',expanded?'收起镜头列表':'展开镜头列表',expanded);
    const live=item.id==='twitch';
    const discussion=live?filmDiscussion(item,s.remarks[s.i],s.drafts[s.i]):'';
    const filmMark=live?'<span class="cinema-live">LIVE</span>':item.id==='filmnoir'?'<span class="noir-reel">REEL　'+padNumber(s.i+1)+'</span>':'';
    return headbar('浮光放映室','Film',tabs('filter',['短片','我的片单'],s.filter,'短片筛选'))+
    `<div class="pd-cinema" data-track="${s.i}">
      <div class="pd-stack">
       <div class="pd-viewfinder ${s.run?'is-live':''}" data-frame="${n}">
        <div class="pd-film-art">${artwork(pics[n],'',true)}</div>
        ${filmMark}<strong>${title}</strong><span class="pd-subtitle">${s.sub?subtitles[n]:''}</span>
        ${control('play','',ic(s.run?'Pause':'Play','filled'),'pd-watch',s.run?'暂停':'播放无声短片')}
        ${screenMessages(item,s)}
       </div>
       ${playhead(s,18)}
       ${expanded?`<div class="pd-chapters" role="group" aria-label="选择镜头">${pics.map((pic,i)=>control('chapter',i,artwork(pic)+'<span>'+mmss(i*3)+'</span>','',mmss(i*3)+' '+subtitles[i],n===i)).join('')}</div>`:''}
       <div class="pd-between"><div class="pd-scene-copy"><small>${genre} · 无声影集</small>${frames}</div><div class="pd-actions">${item.id==='filmnoir'?glyphKey('skip',-1,'SkipBack','上一部'):''}${glyphKey('sub','','Captions','字幕',s.sub)}${glyphKey('favorite','','Bookmark',s.liked.includes(s.i)?'从我的片单移除':'加入我的片单',s.liked.includes(s.i))}${glyphKey('skip',1,'SkipForward','下一部')}</div></div>
       ${item.id==='twitch'?'':discussion}
      </div>
      <div class="pd-film-side">${item.id==='twitch'?discussion:''}${playList(s,false)}</div>
    </div>`;
  },
  act(s,op,k,item,root){
    if(op==='replay'){s.at=+k;s.run=false}
    else if(op==='frames')s.chapters=!$('.pd-chapters',root);
    else if(op==='chapter')s.at=+k*3;
    else if(op==='sub')s.sub=!s.sub;
    else return trackAction(s,op,k);
  },
  submit:saveTimedNote,
  input:seekProduct,mount:mountFilm
});
