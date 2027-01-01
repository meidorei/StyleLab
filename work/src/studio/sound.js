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
  const timer=$('.sleep-readout',root),left=timer&&s.sleep>0?s.sleep:0;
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
      if(left)node.stop(start+left);
    }catch{
      s.run=false;notify('当前浏览器不支持音频播放');
      queueMicrotask(()=>{if(root.isConnected&&activeScene()==='sound')updateProduct()});return;
    }
  }
  const timeline=$('[data-field=position]',root),stamp=$('.pd-time',root),note=$('.tape-stamp time',root);
  const sync=()=>{
    const time=readTime();
    s.at=Math.max(0,Math.min(length,left?Math.min(offset+left,time):time));stamp.textContent=mmss(s.at);
    syncHead(timeline,s.at);
    if(note&&!s.edits[s.i]&&s.stamps[s.i]==null&&note.textContent!==stamp.textContent)note.textContent=stamp.textContent;
    if(left){
      s.sleep=Math.max(0,left-(time-offset));
      const caption=sleepCaption(s);
      if(timer.textContent!==caption)timer.textContent=caption;
    }
    if(timer&&s.sleep)timer.parentElement.style.setProperty('--left',sleepRing(s));
    if(gain)gain.gain.setTargetAtTime(s.volume/100*(left?Math.min(1,s.sleep):1),labAudio.currentTime,.03);
    if(!isAudio)filmFrame(root,s);
    else markPassage(root,s);
    if(s.at>=length||left&&!s.sleep){
      if(timer&&(s.sleep===-1||left&&!s.sleep)){
        s.sleep=0;s.run=false;s.sleepDone=true;
      }else if(left){
        if(!s.repeat&&(!s.filter||mediaCollection(s).length>1))trackAction(s,'skip',1);
        s.at=0;
      }else if(isAudio&&s.repeat)s.at=0;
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
  const player=timeline.closest('.pd-music'),disc=player?.querySelector('.audio-disc');
  if(disc)disc.style.setProperty('--at',seconds/timeline.max*360+'deg');
  const reels=player?.querySelector('.pd-reels');
  if(reels)reels.style.setProperty('--wind',seconds*120+'deg');
  timeline.parentElement.style.setProperty('--progress',seconds/timeline.max*100+'%');
  if(timeline.getAttribute('aria-valuetext')!==mmss(seconds))timeline.setAttribute('aria-valuetext',mmss(seconds));
}
// Keep the pointer's 50 ms resolution while making each key press visible on the seconds display.
function bindTrackSeek(range,segments){
  const part=range.max/segments;
  const seek=seconds=>{
    const before=range.value;
    range.value=seconds;
    if(range.value!==before)range.dispatchEvent(new Event('input',{bubbles:true}));
  };
  range.setAttribute('aria-description','方向键逐秒调整，Page Up 和 Page Down 分段定位');
  range.onkeydown=e=>{
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
    const current=+range.value;
    const target={ArrowLeft:current-1,ArrowDown:current-1,ArrowUp:current+1,ArrowRight:current+1,
      PageUp:(Math.floor(current/part)+1)*part,PageDown:(Math.ceil(current/part)-1)*part}[e.key];
    if(target!=null){e.preventDefault();seek(target)}
  };
  return seek;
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
    if(s.sleep===-1) $('.sleep-key',root)?.style.setProperty('--left',sleepRing(s));
    if(s.run&&$('.sleep-readout',root)&&s.at===soundLen(s.i)){
      s.run=false;
      if(s.sleep===-1){s.sleep=0;s.sleepDone=true}
      updateProduct('field:position');
    }else if(s.run){stopProduct();mountProduct()}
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
// Only editions with the same track list share likes. Lab styles always use songs.
function mediaCollection(s){
  const id=studyItem?.id;
  if(id==='vapor')return s.stations??=[];
  if(id==='neo'||id==='y2k')return (s.releases??={})[id]??=[];
  return s.liked;
}
function trackAction(s,op,k){
  const liked=mediaCollection(s);
  if(op==='play'){if(s.at>=(activeScene()==='cinema'?18:soundLen(s.i)))s.at=0;s.run=!s.run}
  if(op==='filter'){
    s.filter=+k;
    if(s.filter&&liked.length&&!liked.includes(s.i)&&!s.run)setTrack(s,liked[0]);
  }
  if(op==='favorite'||op==='collect'){
    const i=op==='favorite'?s.i:+k;
    toggleIn(liked,i);
    if(s.filter&&!s.run&&liked.length&&!liked.includes(s.i))setTrack(s,liked[0]);
    if(op==='collect')return 'track/'+k;
  }
  if(op==='mute'){
    if(s.volume)s.previousVolume=s.volume;
    s.volume=s.volume?0:s.previousVolume;
  }
  if(op==='skip'){
    if(s.filter&&liked.length>1){
      const n=liked.indexOf(s.i);
      setTrack(s,liked[n<0?0:(n+(+k)+liked.length)%liked.length]);
    }else{
      s.filter=0;setTrack(s,(s.i+(+k)+4)%4);
    }
  }
  if(op==='track')setTrack(s,+k);
}
function playList(s,isAudio,tracks=songs,compact=false){
  const liked=mediaCollection(s);
  const list=isAudio?tracks:filmLibrary(),order=s.filter?liked:list.map((_,i)=>i);
  const duration=i=>isAudio?soundLen(i):18;
  const picks=list.map(([name,,images,pic],i)=>liked.includes(i)?'':control('collect',i,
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
    const byline=compact?'<span>'+by+' · </span>':by+' · ';
    const resume=!selected&&at>0,author=resume?'续看 · '+mmss(at):byline+mmss(duration(i));
    const art=isAudio?pic:images[frameAt(at)];
    const progress=isAudio?'':`<i aria-hidden="true" class="pd-film-progress" style="--watched:${at/18*100}%"></i>`;
    const state=selected?(s.run?'正在播放':'当前选择'):'';
    const indicator=selected?`<i class="pd-now${s.run?' is-live':''}" aria-hidden="true">${s.run?'<i></i><i></i><i></i><i></i>':ic('Play','filled')}</i>`:'';
    const marked=liked.includes(i)?ic(isAudio?'Heart':'Bookmark','filled pd-picked'):'';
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
function discPassage(s){
  const part=passageAt(s),length=soundLen(s.i)/4;
  return passageNames[part]+'　'+mmss(part*length)+' – '+mmss((part+1)*length);
}
function markPassage(root,s){
  if(studyItem?.id==='y2k'){
    const label=$('.disc-passage',root),text=discPassage(s);
    if(label.textContent!==text)label.textContent=text;
  }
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
  const list=s.remarks[s.i],edit=s.edits[s.i],stamp=edit?.at??s.stamps[s.i];
  return `<div class="pd-listen">
    <div class="pd-between"><b>${ic('PenLine')}听歌手记</b><small>${list.length} 条 · 点时间回听</small></div>
    <div class="pd-local-log" role="log" aria-label="手记列表">${list.map(({text,at},i)=>`<div class="pd-film-line">
      ${authorBadge(i?6:s.i)}<span><small>${i?'我':songs[s.i][1]}${i?control('revise',i,'编辑','','编辑 '+mmss(at)+' 的手记',i===edit?.i):''}</small><p>${esc(text)}</p></span>
      ${control('listen',at,ic('Play','filled')+mmss(at),'','从 '+mmss(at)+' 开始回听')}</div>`).join('')}</div>
    <form data-form="note">
      <div class="pd-between"><small class="tape-stamp">${edit?'编辑':stamp!=null?'已定位':'当前'}　<time>${mmss(stamp??s.at)}</time></small>${edit?control('cancelNote','','取消编辑'):''}</div>
      <div class="pd-row"><input class="pd-flex" data-field="caption" aria-label="听歌手记" name="msg" maxlength="100" value="${esc(edit?.text??s.drafts[s.i])}" placeholder="给这一刻写句话…" required><button class="pd-plain">${edit?'保存':'记下'}</button></div>
    </form>
  </div>`;
}
function saveTimedNote(s,key,data){
  const text=data.get('msg').trim();if(!text)return false;
  const edit=s.edits?.[s.i];
  if(edit){
    s.remarks[s.i][edit.i].text=text;
    delete s.edits[s.i];
  }else{
    s.remarks[s.i].push({text,at:s.stamps?.[s.i]??s.at});
    s.drafts[s.i]='';
    if(s.stamps)delete s.stamps[s.i];
  }
  return 'field:caption';
}
// A collection keeps the same four recordings and playback state across designs.
function adoptListeningCover(s,item,mini,step){
  const radio=item.id==='vapor',i=previewIndex(item,mini?.n??step);
  s.i=i;s.run=false;s.filter=0;
  s.at=radio?0:Math.min(soundLen(i),mini?.local?.at??0);
  if(radio)s.horizon=mini?.tune==null?null:Math.max(-32,Math.min(32,mini.tune*.8));
}
// Frequencies are keyed by recording. The dial and seek keys follow broadcast order.
const waveStations=[
  ['Sunset',98],['Midnight',102],['Mirage',106],['Afterglow',90]
];
const bandOrder=[3,0,1,2];
const radioOffset=i=>(waveStations[i][1]-98)*4;
const radioLabel=i=>'FM '+waveStations[i][1].toFixed(1);
function stationList(s){
  const liked=mediaCollection(s);
  const chosen=bandOrder.filter(i=>!s.filter||liked.includes(i));
  const other=bandOrder.filter(i=>!chosen.includes(i));
  const buttons=(list,save)=>list.map(i=>{
    const [name]=waveStations[i],current=!save&&s.i===i,kept=liked.includes(i);
    const mark=save?ic('Plus'):kept?ic('Bookmark','filled pd-picked'):'';
    return control(save?'collect':'track',i,`<span class="station-label">${radioLabel(i)}</span><span>${name}</span>${mark}
      ${current?'<i class="pd-now" aria-hidden="true"></i>':''}`,'',(save?'存台 ':'收听 ')+radioLabel(i)+' '+name+(kept?'，已存':''),save?null:current);
  }).join('');
  return `<div class="station-bank" role="group" aria-label="电台列表">
    ${chosen.length?`<div class="pd-saved-set">${buttons(chosen,false)}</div>`:'<p>选一个频道存到这里</p>'}
    ${other.length?`<div class="pd-pick-list">${buttons(other,true)}</div>`:''}</div>`;
}
function stationAt(value){
  return bandOrder.reduce((a,b)=>Math.abs(value-radioOffset(b))<Math.abs(value-radioOffset(a))?b:a);
}
function tuneSky(input){
  const offset=+input.value,i=stationAt(offset),sky=input.parentElement;
  sky.style.setProperty('--horizon',Math.max(-32,Math.min(32,offset))+'%');
  sky.style.setProperty('--dial',offset+'%');
  sky.dataset.sky=i;
  $('b',sky).textContent=waveStations[i][0];
  $('small',sky).textContent=radioLabel(i)+' MHz';
  input.setAttribute('aria-valuetext',radioLabel(i)+' '+waveStations[i][0]);
}
function bindTuner(s,input){
  function tune(i){
    s.horizon=null;
    if(!mediaCollection(s).includes(i))s.filter=0;
    setTrack(s,i);
    updateProduct('field:horizon');
  }
  // Preview freely under the pointer, then snap once. The range stays mounted during capture.
  input.onchange=()=>tune(stationAt(+input.value));
  input.onpointercancel=()=>{
    input.value=radioOffset(s.i);
    tuneSky(input);
  };
  input.onkeydown=event=>{
    const direction={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-1,PageUp:1,Home:-4,End:4}[event.key];
    if(!direction)return;
    event.preventDefault();
    tune(bandOrder[Math.max(0,Math.min(3,bandOrder.indexOf(s.i)+direction))]);
  };
}
function sleepCaption(s){
  if(s.sleep===-1)return '本曲结束停止';
  if(!s.sleep)return s.sleepDone?'定时已停止':'定时停止';
  const left=mmss(Math.ceil(s.sleep));
  if(s.run)return left+' 后停止';
  return s.sleepStarted?'已暂停 · '+left:'待播放 · '+s.minutes+' 分';
}
function sleepRing(s){
  const left=s.sleep===-1?1-s.at/soundLen(s.i):s.sleep/(s.minutes*60);
  return Math.min(100,Math.max(0,left*100||0)).toFixed(2)+'%';
}
function sleepTimer(s){
  const button=`<button type="button" class="sleep-key" data-op="sleep" data-key="" aria-expanded="${!!s.showTimer}" data-timed="${!!s.sleep}" style="--left:${sleepRing(s)}">
    ${ic('Moon')}<span class="sleep-readout">${sleepCaption(s)}</span></button>`;
  const options=[[-1,'本曲结束'],[5,'5 分钟'],[15,'15 分钟'],[30,'30 分钟']];
  return button+(s.showTimer?`<div class="sleep-options" role="group" aria-label="播放多久后停止">
    ${options.map(([minutes,label])=>control('timer',minutes,label,'','',!!s.sleep&&s.minutes===minutes)).join('')}
    ${s.sleep?control('timer',0,'取消定时'):''}</div>`:'');
}
function recordLibrary(id){
  const names={
    neo:['Blue hour','High tide','Golden sun','Evergreen'],
    y2k:['Nova','Haze','Aura','Flash']
  }[id];
  if(!names)return songs;
  return songs.map(([,artist,kind,pic,notes],i)=>[names[i],id==='neo'?'Studio Echo':id==='y2k'?'Star Mix':artist,kind,id==='neo'?i:pic,notes]);
}
// The four passage starts are fixed around the rim. The centre keeps its linear fine adjustment.
function bindDisc(disc,range,s,seek){
  if(disc.onpointerdown)return;
  const length=+range.max;
  let drag,hintTimer;
  const turn=e=>{
    if(e.pointerId!==drag?.id)return;
    if(drag.center){
      const dx=e.clientX-drag.left,dy=drag.top-e.clientY;
      if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>=4)drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
      if(drag.axis)seek(drag.at+length*(drag.axis==='x'?dx:dy)/drag.width);
      return;
    }
    const x=e.clientX-drag.x,y=drag.y-e.clientY;
    if(Math.hypot(x,y)<drag.width*.17)return;
    // Account for the rounding of touch coordinates at the four cardinal points.
    const angle=Math.atan2(Math.abs(x)<2?0:x,Math.abs(y)<2?0:y);
    const fraction=(angle/(2*Math.PI)+1)%1;
    // A tap at twelve means zero. A clockwise drag finishing a turn can reach the end.
    drag.last=!fraction&&drag.last>=.75?1:fraction;
    seek(drag.last*length);
  };
  disc.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||drag||range.disabled)return;
    const box=disc.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2;
    drag={x,y,id:e.pointerId,width:box.width,left:e.clientX,top:e.clientY,at:+range.value,
      center:Math.hypot(e.clientX-x,e.clientY-y)<box.width*.17};
    if(!s.rimHintSeen){
      const hint=$('.disc-hint',disc);
      s.rimHintSeen=true;hint.hidden=false;
      hintTimer=setTimeout(()=>{hint.hidden=true},2300);
    }
    disc.setPointerCapture(e.pointerId);
    range.focus({preventScroll:true});
    e.preventDefault();
    turn(e);
  };
  disc.onpointermove=turn;
  disc.onpointerup=disc.onpointercancel=disc.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
  return ()=>clearTimeout(hintTimer);
}
function recordDeck(item,s,track){
  const {id}=item,[,,,pic]=track;
  if(id==='neo'||id==='oled')return artwork(pic,'pd-art',true);
  if(id==='skeuo')return `<div class="audio-dial" aria-hidden="true" style="--level:${s.volume}">
    <span></span><b></b></div><div class="audio-led"><small>VOLUME</small><output>${s.volume}</output>
    <div aria-hidden="true">${fills(16,i=>'<i class="'+(i<Math.round(s.volume*.16)?'lit':'')+'"></i>')}</div></div>`;
  if(id==='y2k')return `<div class="audio-disc" aria-hidden="true" style="--at:${s.at/soundLen(s.i)*360}deg"><i class="disc-elapsed"></i><span>✦</span><em class="disc-hint" hidden>沿盘缘选段 · 拖盘心微调</em></div>`;
  if(studyItem&&id==='vapor')return `<div class="audio-sky" data-sky="${s.i}" style="--horizon:${s.horizon??radioOffset(s.i)}%;--dial:${radioOffset(s.i)}%">
    <i></i><span></span><b>${waveStations[s.i][0]}</b><small>${radioLabel(s.i)} MHz</small>
    <div class="fm-dial" aria-hidden="true">${bandOrder.map(i=>'<em style="left:'+(50+radioOffset(i))+'%">'+waveStations[i][1]+'</em>').join('')}</div>
    ${fieldRange('horizon','横拖落日调台，左右键切换频道',radioOffset(s.i),-50,50,1,radioLabel(s.i)+' '+waveStations[s.i][0])}</div>`;
  return albumCover(item,s.i)+(id==='spotify'?'':'<i></i>')+
    (id==='cassette'?`<span class="pd-reels" aria-hidden="true" style="--wind:${s.at*120}deg"><i></i><i></i></span>`:'');
}
function audioPage(s,item){
  const {id}=item,tracks=studyItem?recordLibrary(id):songs,track=tracks[s.i],[name,artist,kind]=track;
  const liked=mediaCollection(s);
  const radio=studyItem?.id==='vapor',tape=studyItem?.id==='cassette',night=studyItem?.id==='oled',kept=liked.includes(s.i);
  const label=!studyItem?'正在播放':({neo:'Studio Echo',skeuo:'立体声控制台',vapor:'Wave FM',y2k:'Star Mix',oled:'夜听',spotify:'正在播放',cassette:'磁带手记'})[id]||'Side B';
  const lists=radio?['全部','已存 · '+liked.length]:['曲库','喜欢 · '+liked.length];
  const header=headbar(label,radio?'Radio':'AudioLines',tabs('filter',lists,s.filter,radio?'电台范围':'曲目范围'));
  const deck=`<div class="pd-deck ${s.run?'is-live':''}">${recordDeck(item,s,track)}</div>`;
  const disc=studyItem?.id==='y2k';
  const credit=disc?`<p class="disc-passage">${discPassage(s)}</p>`:`<p>${artist}${radio||tape?' · '+kind.split(' · ')[1]:''}</p>`;
  const title=`<div class="track-credit"><h2>${name}</h2>${credit}</div>`;
  const favorite=radio?control('favorite','',ic('Bookmark',kept?'filled':'')+(kept?'已存':'存台'),'save-station',kept?'移除当前电台':'存台',kept):
    glyphKey('favorite','','Heart',kept?'取消喜欢':'喜欢这首歌',kept);
  const buttons=`<div class="pd-actions">${control('parts','',ic('AudioLines')+(['neo','oled','cassette'].includes(id)?'':'分段听'),'pd-parts-switch',s.parts?'收起分段试听':'打开分段试听',s.parts)}${favorite}</div>`;
  const seek=playhead(s,soundLen(s.i),['oled','spotify','vapor','cassette'].includes(id)?track[4]:null);
  const wind=n=>tape?control('wind',n,ic(n<0?'Rewind':'FastForward','filled')+'5s','tape-wind',(n<0?'后退':'前进')+' 5 秒'):'';
  const controls=`<div class="pd-transport">${glyphKey('skip',-1,'SkipBack',radio?'上一台':'上一首')}${wind(-5)}${control('play','',ic(s.run?'Pause':'Play','filled'),'pd-play',s.run?'暂停':'播放音乐',s.run)}${wind(5)}${glyphKey('skip',1,'SkipForward',radio?'下一台':'下一首')}${night?sleepTimer(s):''}</div>`;
  const compact=id==='neo'||id==='oled';
  const top=compact?`<div class="track-header">${deck}${title}${buttons}</div>`:
    radio||id==='cassette'?`<div class="pd-between">${buttons}</div>${title}`:
    `<div class="pd-between"><small class="pd-eyebrow">${kind}</small>${buttons}</div>${title}`;
  return header+`<div class="pd-music" data-track="${s.i}">${compact?'':deck}
    <div class="pd-player">${top}${seek}${controls}${volumeControl(s)}${s.parts?passages(s):''}</div></div>
    ${radio?stationList(s):playList(s,true,tracks,tape||night||disc)}${tape?listenNotes(s):''}`;
}
function soundInput(s,field,value,root){
  if(field==='horizon')return tuneSky($('[data-field=horizon]',root));
  if(field==='caption'&&s.edits[s.i]){
    s.edits[s.i].text=value;
    return;
  }
  seekProduct(s,field,value,root);
  const label=$('.tape-stamp',root);
  if(label&&!s.edits[s.i]){
    if(field==='caption'){
      if(value.trim())s.stamps[s.i]??=s.at;else delete s.stamps[s.i];
      label.firstChild.textContent=s.stamps[s.i]!=null?'已定位　':'当前　';
    }
    $('time',label).textContent=mmss(s.stamps[s.i]??s.at);
  }
  if(field==='volume'&&$('.audio-dial',root)){
    $('.audio-dial',root).style.setProperty('--level',value);
    $('.audio-led output',root).textContent=value;
    $$('.audio-led i',root).forEach((dot,i)=>dot.classList.toggle('lit',i<Math.round(s.volume*.16)));
  }
}
product('sound',{
  create:()=>({i:0,at:0,volume:42,previousVolume:42,run:false,repeat:false,parts:false,liked:[],filter:0,
    edits:[],stamps:[],drafts:songs.map(()=>''),remarks:songNotes.map((text,i)=>[{text,at:soundLen(i)*(i===3?.75:.5)}])}),
  render:audioPage,
  act(s,op,k,item){
    if(studyItem?.id==='oled'&&(op==='play'||op==='cue')){
      s.sleepDone=false;
      if(s.sleep>0)s.sleepStarted=true;
    }
    if(op==='repeat')s.repeat=!s.repeat;
    else if(op==='parts')s.parts=!s.parts;
    else if(op==='cue'){s.at=soundLen(s.i)*(+k)/4;s.run=true}
    else if(op==='listen'){s.at=+k;s.run=true;return 'play/'}
    else if(op==='wind'){
      s.at=Math.min(soundLen(s.i),Math.max(0,s.at+Number(k)));
      if(s.at===soundLen(s.i))s.run=false;
    }else if(op==='revise'||op==='cancelNote'){
      if(op==='cancelNote'||s.edits[s.i]?.i===+k)delete s.edits[s.i];
      else s.edits[s.i]={i:+k,...s.remarks[s.i][+k]};
      return 'field:caption';
    }else if(op==='sleep')s.showTimer=!s.showTimer;
    else if(op==='timer'){
      s.minutes=+k;s.sleep=+k<0?-1:+k*60;s.sleepStarted=s.run;s.showTimer=s.sleepDone=false;
      return 'sleep/';
    }else if(op==='skip'&&studyItem?.id==='vapor'){
      const liked=mediaCollection(s);
      const order=s.filter&&liked.length>1?bandOrder.filter(i=>liked.includes(i)):bandOrder;
      if(order===bandOrder)s.filter=0;
      s.horizon=null;
      setTrack(s,order[(order.indexOf(s.i)+Number(k)+order.length)%order.length]);
    }else{
      if(studyItem?.id==='vapor'&&['track','filter','collect','favorite'].includes(op))s.horizon=null;
      return trackAction(s,op,k);
    }
  },
  submit:saveTimedNote,input:soundInput,
  mount(s,root){
    const dial=$('.audio-dial',root),disc=$('.audio-disc',root),sky=$('[data-field=horizon]',root);
    const range=$('[data-field=position]',root),seek=bindTrackSeek(range,passageNames.length);
    let clearHint;
    if(dial)bindRotary(dial,$('[data-field=volume]',root));
    if(disc){
      if(studyItem?.id==='y2k')clearHint=bindDisc(disc,range,s,seek);
      else bindRotary(disc,range,180);
    }
    if(sky)bindTuner(s,sky);
    const notes=$('.pd-listen .pd-local-log',root);
    if(notes)notes.scrollTop=notes.scrollHeight;
    const stop=runTrack(s,root,true);
    return ()=>{clearHint?.();stop?.()};
  }
});
const shorts=[
  ['追光列车','旅途',[14,1,2,0,3,7],['雨停时出发','海风从左边吹来','回廊里听见脚步','第一束晨光','漫长的绿色','今晚的终点']],
  ['独处指南','生活',[12,13,11,15,5,7],['推窗','一杯咖啡','收拾桌面','花正盛开','停留片刻','夜色温柔']],
  ['物的练习','静物',[6,9,8,10,11,16],['曲面','圆弧','透光','织物','折射','声音']],
  ['街角来信','城市',[2,13,4,1,14,7],['光落在屋顶','半杯清晨','迎面而来','离岸公路','夜骑','未读的信']]
];
// Lead the monochrome edition with the night street. Its strip, captions and film use one cut.
const noirShorts=shorts.map(([name,kind,shots,labels],i)=>{
  if(i!==3)return shorts[i];
  const order=[4,1,2,3,0,5];
  return [name,kind,order.map(i=>shots[i]),order.map(i=>labels[i])];
});
function filmLibrary(id=studyItem?.id){
  return id==='filmnoir'?noirShorts:shorts;
}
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
  const pic=filmLibrary()[s.i][2][n];
  $('.pd-film-art',viewport).innerHTML=artwork(pic,'',true);
  if(thumb)$('.lab-art',thumb).outerHTML=artwork(pic);
  $('.pd-subtitle',viewport).textContent=s.sub?filmLibrary()[s.i][3][n]:'';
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
  bindTrackSeek($('[data-field=position]',root),filmLibrary()[s.i][2].length);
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
    const [title,genre,pics,subtitles]=filmLibrary()[s.i],n=frameAt(s.at);
    const expanded=s.chapters??item.id==='filmnoir';
    const frames=control('frames','',`<b class="pd-scene-num">${padNumber(n+1)} / 06</b>${ic(expanded?'ChevronUp':'ChevronDown')}`,'pd-index-switch',expanded?'收起镜头列表':'展开镜头列表',expanded);
    const live=item.id==='twitch';
    const discussion=live?filmDiscussion(item,s.remarks[s.i],s.drafts[s.i]):'';
    const channel=studyItem?.id==='twitch';
    const cheers=channel?control('cheer','',ic('Heart',s.cheers?.[s.i]?'filled':'')+' 喝彩　'+(128+(s.cheers?.[s.i]||0)),'film-cheer'):'';
    const filmMark=live?'<span class="cinema-live">LIVE</span>':item.id==='filmnoir'?'<span class="noir-reel">REEL　'+padNumber(s.i+1)+'</span>':'';
    return headbar(channel?'浮光 · 一起看':'浮光放映室','Film',tabs('filter',['短片','我的片单'],s.filter,'短片筛选'))+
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
      <div class="pd-film-side">${discussion}${cheers}${channel?'':playList(s,false)}</div>
      ${channel?'<div class="screening-line">'+playList(s,false)+'</div>':''}
    </div>`;
  },
  act(s,op,k,item,root){
    if(op==='cheer'){s.cheers??={};s.cheers[s.i]=(s.cheers[s.i]||0)+1}
    else if(op==='replay'){s.at=+k;s.run=false}
    else if(op==='frames')s.chapters=!$('.pd-chapters',root);
    else if(op==='chapter')s.at=+k*3;
    else if(op==='sub')s.sub=!s.sub;
    else return trackAction(s,op,k);
  },
  submit:saveTimedNote,
  input:seekProduct,mount:mountFilm
});
