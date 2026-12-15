const songs=[
 ['Echo Drift','向晚','01 · 轻电子',4,[0,7,12,14,12,7,3,7,5,12,15,17,12,7,5,3]],
 ['Cosmos','无花果','02 · 轻爵士',5,[0,4,7,11,9,7,4,2,5,9,12,16,14,11,7,4]],
 ['Knot','环路','03 · 节拍',6,[0,12,3,7,10,7,12,3,0,12,5,7,17,14,7,5]],
 ['First Light','山眠','04 · 氛围',7,[7,12,14,12,9,4,2,4,0,7,12,16,14,12,7,4]]
];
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
    const note=seq[(j+(j>=32?4:0))%16]+(j>=48?5:0);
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
      queueMicrotask(()=>{if(root.isConnected&&labState.scene==='sound')updateProduct()});return;
    }
  }
  const timeline=$('[data-field=position]',root),stamp=$('.pd-time',root);
  const sync=()=>{
    s.at=Math.max(0,Math.min(length,readTime()));stamp.textContent=mmss(s.at);
    timeline.value=s.at;
    if(gain)gain.gain.setTargetAtTime(s.volume/100,labAudio.currentTime,.03);
    if(!isAudio)filmFrame(root,s);
    if(s.at>=length){s.run=false;updateProduct('play/');return}
    frame=requestAnimationFrame(sync);
  };
  frame=requestAnimationFrame(sync);
  return ()=>{cancelAnimationFrame(frame);if(node){node.stop();node.disconnect();gain.disconnect()}};
}
function playhead(s,length){
  return `<div class="pd-seek"><span class="pd-time">${mmss(s.at)}</span>${fieldRange('position','播放进度',s.at,0,length,.05)}<span>${mmss(length)}</span></div>`;
}
function seekProduct(s,field,value,root){
  if(field==='position'){
    s.at=+value;
    $('.pd-time',root).textContent=mmss(s.at);
    if(labState.scene==='cinema')filmFrame(root,s);
    if(s.run){stopProduct();mountProduct()}
  }
  if(field==='volume'){s.volume=+value;$('.pd-vol',root).textContent=value+'%'}
  if(field==='caption')s.caption=value;
}
function trackAction(s,op,k){
  if(op==='play')s.run=!s.run;
  if(op==='favorite')toggleIn(s.liked,s.i);
  if(op==='skip'||op==='track'){
    s.i=op==='track'?+k:(s.i+(+k)+4)%4;s.at=0;
  }
}
product('sound',{
  create:()=>({i:0,at:0,volume:42,run:false,liked:[],filter:0}),
  render(s,item){
    const [name,artist,kind,pic]=songs[s.i],liked=s.liked.includes(s.i);
    return headbar('Side B','AudioLines',tabs('filter',['曲库','喜欢 · '+s.liked.length],s.filter,'曲目范围'),'原创试听')+
    `<div class="pd-music">
      <div class="pd-deck ${s.run?'is-live':''}">${artwork(pic,'pd-art',true)}<i></i></div>
      <div class="pd-player">
        <div class="pd-between"><small class="pd-eyebrow">${kind}</small>${glyphKey('favorite','','Heart',liked?'取消喜欢':'喜欢这首歌',liked)}</div>
        <h2>${name}</h2><p>${artist}　·　卧室录音集</p>
        ${playhead(s,soundLen(s.i))}
        <div class="pd-transport">${glyphKey('skip',-1,'SkipBack','上一首')}${control('play','',ic(s.run?'Pause':'Play','filled'),'pd-play',s.run?'暂停':'播放音乐')}${glyphKey('skip',1,'SkipForward','下一首')}</div>
        <div class="pd-volume-bar">${ic(s.volume?'Volume2':'VolumeX')}${fieldRange('volume','音量',s.volume)}<span class="pd-vol">${s.volume}%</span></div>
      </div>
    </div>
    ${s.filter&&!s.liked.length?'<p class="pd-meta">还没有喜欢的曲目。点歌名旁的爱心试试。</p>':
      '<div class="pd-queue">'+songs.map(([title,author,,art],i)=>s.filter&&!s.liked.includes(i)?'':control('track',i,artwork(art)+'<span><b>'+title+'</b><small>'+author+'</small></span>'+(s.i===i?ic('AudioLines'):''),'',title+' · '+author,s.i===i)).join('')+'</div>'}`;
  },
  act(s,op,k){if(op==='filter')s.filter=+k;else trackAction(s,op,k)},
  input:seekProduct,mount:(s,root)=>runTrack(s,root,true)
});
const shorts=[
  ['追光列车','旅途',[14,1,2,0,3,7],['雨停时出发','海风从左边吹来','回廊里听见脚步','第一束晨光','漫长的绿色','今晚的终点']],
  ['独处指南','生活',[12,13,11,15,5,7],['推窗','一杯咖啡','收拾桌面','花正盛开','停留片刻','夜色温柔']],
  ['物的练习','静物',[6,9,8,10,11,16],['曲面','圆弧','透光','织物','折射','声音']],
  ['街角来信','城市',[2,13,4,1,14,7],['光落在屋顶','半杯清晨','迎面而来','离岸公路','夜骑','未读的信']]
];
function filmFrame(root,s){
  const n=Math.min(5,Math.floor(s.at/3));
  const viewport=$('.pd-viewfinder',root);
  if(viewport.dataset.frame===String(n))return;
  viewport.dataset.frame=n;
  $('.pd-film-art',viewport).innerHTML=artwork(shorts[s.i][2][n],'',true);
  $('.pd-subtitle',viewport).textContent=s.sub?shorts[s.i][3][n]:'';
}
function screenMessages(item,list){
  const text=list.at(-1)||'好喜欢这一幕';
  if(item.id==='bili')return '<span class="pd-bullet" aria-live="polite">'+esc(text)+'</span>';
  if(item.id==='tiktok')return '<span class="pd-reel-tip">'+ic('ChevronsUpDown')+' 上下滑动切换</span>';
  return '';
}
function filmDiscussion(item,list,draft){
  const bullet=item.id==='bili',channel=item.id==='twitch';
  const unit=bullet?'弹幕':'留言';
  const history=list.slice(-4).map(msg=>'<p>'+ic('UserRound')+esc(msg)+'</p>').join('');
  return `<div class="pd-discussion">
    ${channel?'<b>'+ic('MessagesSquare')+' 放映室聊天</b>':''}
    ${!bullet||list.length?'<div class="pd-local-log" role="log">'+(history||'<small>还没有留言，聊聊这一幕吧。</small>')+'</div>':''}
    <form class="pd-row" data-form="comment"><input class="pd-flex" name="msg" data-field="caption" value="${esc(draft)}" aria-label="画面${unit}" placeholder="写一条本地${unit}" maxlength="28" required><button class="pd-plain">${bullet?'发弹幕':'留言'}</button></form>
   </div>`
}
function mountFilm(s,root,item){
  const stop=runTrack(s,root,false);
  const log=$('.pd-local-log',root);
  if(log)log.scrollTop=log.scrollHeight;
  if(item.id!=='tiktok')return stop;
  const screen=$('.pd-viewfinder',root),listeners=new AbortController();
  const on=(name,fn)=>screen.addEventListener(name,fn,{signal:listeners.signal});
  let first;
  on('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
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
  create:()=>({i:0,at:0,run:false,sub:true,liked:[],filter:0,remarks:[[],[],[],[]],caption:''}),
  render(s,item){
    const [title,genre,pics,subtitles]=shorts[s.i],n=Math.min(5,Math.floor(s.at/3));
    const live=['bili','twitch','tiktok','youtube'].includes(item.id);
    const discussion=live?filmDiscussion(item,s.remarks[s.i],s.caption):'';
    return headbar('浮光放映室','Film',tabs('filter',['短片','我的片单'],s.filter,'短片筛选'))+
    `<div class="pd-cinema">
      <div class="pd-stack">
       <div class="pd-viewfinder ${s.run?'is-live':''}" data-frame="${n}">
        <div class="pd-film-art">${artwork(pics[n],'',true)}</div>
        <strong>${title}</strong><span class="pd-subtitle">${s.sub?subtitles[n]:''}</span>
        ${control('play','',ic(s.run?'Pause':'Play','filled'),'pd-watch',s.run?'暂停':'播放无声短片')}
        ${screenMessages(item,s.remarks[s.i])}
       </div>
       ${playhead(s,18)}
       <div class="pd-between"><small>${genre} · 无声影集</small><div class="pd-actions">${item.id==='tiktok'?glyphKey('skip',-1,'SkipBack','上一部'):''}${glyphKey('sub','','Captions','字幕',s.sub)}${glyphKey('favorite','','Bookmark','加入我的片单',s.liked.includes(s.i))}${glyphKey('skip',1,'SkipForward','下一部')}</div></div>
       ${item.id==='twitch'?'':discussion}
      </div>
      <div class="pd-film-side">${item.id==='twitch'?discussion:''}<div class="pd-films">${shorts.map(([name,type,images],i)=>s.filter&&!s.liked.includes(i)?'':control('track',i,artwork(images[0])+'<span><b>'+name+'</b><small>'+type+' · 00:18</small></span>','',name,s.i===i)).join('')||'<p class="pd-meta">点击书签，把喜欢的短片加入片单。</p>'}</div></div>
    </div>`;
  },
  act(s,op,k){if(op==='sub')s.sub=!s.sub;else if(op==='filter')s.filter=+k;else trackAction(s,op,k)},
  submit(s,key,data){if(!data.get('msg').trim())return false;s.remarks[s.i].push(data.get('msg').trim());s.caption='';return 'field:caption'},
  input:seekProduct,mount:mountFilm
});
