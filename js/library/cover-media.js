// Frame-by-frame previews never play sound or take over the gallery's scroll.
// The facets belong to the player shell, leaving every film frame intact.
function cinemaRidge(){
  return sv('640 116',`<circle cx="395" cy="72" r="49" fill="#ff97b2"/>
    <path fill="#7849bc" d="M0 66L107 16L187 73L247 46L336 84L449 48L503 64L588 14L640 51V116H0Z"/>
    <path fill="#fb89ca" d="M107 16L187 73L128 48L101 54ZM247 46L336 84L284 73ZM588 14L503 64L565 42Z"/>
    <path fill="#3e358c" d="M0 66L107 16L67 89L247 46L226 105L449 48L388 107L588 14L640 51V116H0Z"/>
    <path fill="#6473da" d="M0 66L107 16L38 72L67 89ZM247 46L158 114L67 89ZM449 48L316 109L226 105Z"/>
    <path fill="#5ed5ff" d="M0 66L107 16L48 53ZM67 89L247 46L137 80ZM388 107L588 14L484 73Z"/>
    <path fill="#242452" d="M0 49L158 114L231 69L362 101L493 61L533 81L640 30V116H0Z"/>
    <path fill="#50389b" d="M0 49L75 81L0 110ZM158 114L231 69L260 116ZM362 101L493 61L446 116ZM533 81L640 30L640 106Z"/>
    <path fill="#161737" d="M0 108L75 81L196 109L277 89L446 110L533 81L640 106V116H0Z"/>`,'mc-ridge');
}
function coverCinema(item,n,state){
  const id=item.id,s=state.local||{},frame=s.frame||0;
  const [title,kind,shots,captions]=shorts[n],time=mmss(frame*3)+' / '+mmss(shots.length*3);
  const comment=()=>bulletFor({i:n,at:frame*3,remarks:{[n]:[]}});
  const strip=['netflix','filmnoir','poly'].includes(id);
  const reel=id==='tiktok',bili=id==='bili',neon=id==='noir-neon';
  const next=reel?'':coverEdition('下一部 ›','next','切换短片，当前为'+title,'mc-change');
  const rewind=btn(ic('StepBack')+'<time>'+time+'</time>','rewind','上一个镜头，'+time,'mc-back');
  let side='',tools='',annotation='';
  if(strip){
    side=`<div class="mc-strip">${shots.map((shot,i)=>
      btn(artwork(shot),'shot-'+i,'第'+(i+1)+'镜，'+captions[i],'',i===frame)).join('')}</div>`;
  }else if(reel){
    const liked=!!state.likes?.[n];
    side=`<div class="mc-reel-edge">${btn(ic('Heart',liked?'filled':'')+'<b>'+((n+1)*26+Number(liked))+'</b>','heart','喜欢'+title,'',liked)}
      ${coverEdition('换片','next','下一部短片','mc-reel-next mc-change')}</div>`;
  }else if(id==='twitch'){
    side=`<div class="mc-live"><b>${ic('MessagesSquare')} 放映室</b>
      <span><b>小林</b>　${comment()}</span>${s.cheer?'<span><b>我</b>　好镜头！</span>':''}
      ${btn(s.cheer?'撤回':'好镜头！','cheer',s.cheer?'撤回我的留言':'在预览中留言，好镜头！')}</div>`;
  }else{
    const library=id==='steam';
    const rows=shorts.map(([name,type,pics],i)=>{
      if(!library&&i===n)return '';
      return btn(artwork(pics[0])+'<span>'+name+'<em>'+type+'</em></span>',coverPick(item,i),'切换为'+name,'',n===i);
    });
    side='<div class="mc-films">'+rows.join('')+'</div>';
    if(library){
      const saved=!!state.saved?.[n];
      tools=btn(saved?'已入库':'＋ 入库','save','收藏'+title,'mc-screen-tool',saved);
    }
  }
  if(bili||neon){
    const label=bili?'弹幕':'字幕';
    tools=btn(label+(s.muted?' 关':' 开'),'caption',label,'mc-screen-tool',!s.muted);
    if(!s.muted)annotation=bili?'<span class="mc-comment">'+comment()+'</span>':'<span class="mc-sub">'+captions[frame]+'</span>';
  }
  const mark=['netflix','youtube','poly'].includes(id)?'<span class="mc-step">'+ic('StepForward','filled')+'</span>':'';
  const details=reel||id==='filmnoir'?'<span>'+kind+' · '+captions[frame]+'</span>':'';
  const picture=btn(artwork(shots[frame],'mc-wide')+'<strong>'+title+'</strong>'+details+mark+annotation,'frame',
    title+'，'+captions[frame]+'，点击下一镜，左右键切换镜头','mc-screen mc-inline mc-go');
  return `<div class="mc-cinema${strip?' with-strip':''}" style="--played:${(frame+1)/shots.length*100}%">
    ${id==='poly'?cinemaRidge():''}<div class="mc-screening">${picture}<div class="mc-times">${rewind}${tools}${next}</div></div>${side}</div>`;
}

function coverSound(item,n,state){
  const id=item.id,s=state.local||{},at=s.at||0,duration=soundLen(n);
  const [title,artist,kind,photo]=songs[n],on=!!state.active;
  const tape=id==='cassette',comment=id==='netease',index=id==='oled';
  const reels=tape?'<span class="mc-reels" aria-hidden="true"><b></b><b></b></span>':'';
  const disc=id==='metal'?`<i style="--spin:${4/(s.speed||1)}s"></i>`:'<i></i>';
  const glyph='<span class="mc-audio-key">'+(on?ic('Pause','filled'):ic('Play','filled'))+'</span>';
  const play=btn(glyph,'preview',on?'暂停波形动画':'播放波形动画','mc-hit mc-go',on);
  let controls='',badge='<span>'+kind+'</span>';
  if(comment){
    badge=btn(ic('MessageCircle')+(s.notes?'收起':'乐评'),'song-note','显示这段的乐评','mc-song-note',!!s.notes);
  }else if(id==='metal'){
    badge=btn((s.speed||1)+'× '+ic('FastForward'),'speed','切换波形动画速度，当前 '+(s.speed||1)+' 倍','mc-speed');
  }else if(index){
    badge=`<div class="mc-tracklist">${songs.map(([name],i)=>btn(padNumber(i+1),coverPick(item,i),'选择'+name,'',i===n)).join('')}</div>`;
  }else if(id==='spotify'||id==='deep-bloom'){
    const liked=!!state.likes?.[n];
    badge=btn(kind+ic('Heart',liked?'filled':''),'heart','喜欢'+title,'mc-fav-track',liked);
  }else if(tape){
    controls=`<div class="mc-deck">${btn(ic('Rewind','filled'),'back-five','后退 5 秒')}${play}${btn(ic('FastForward','filled'),'ahead-five','前进 5 秒')}</div>`;
  }else{
    const part=passageAt({i:n,at});
    badge=btn((id==='analog'?'<i style="--turn:'+at/duration*280+'deg"></i>':'')+'<b>'+passageNames[part]+'</b>'+ic('SkipForward'),'phrase','跳至下一乐段','mc-phrase');
  }
  const track=coverEdition(`<strong>${title}</strong><small>${artist}</small>`,'next','下一首，当前为'+title,'mc-change');
  const note=comment&&s.notes?btn(songNotes[n],'note-cue','跳到乐评时间点','mc-lyric'):'';
  return `<div class="mc-top"><b>${ic('AudioLines')}${tape?'SIDE A':comment?'云音乐':'Side B'}</b>${badge}</div>
    <div class="mc-music" data-track="${n}"><div>${artwork(photo)}${disc}${reels}${tape?'':play}${note}</div>
      <div>${track}<div class="mc-wave" style="--at:${at/duration*100}%">${miniWave(32,n)}
        ${coverRange('seek','波形动画进度（秒）',duration,at)}</div>
        <div class="mc-transport"><time>${mmss(at)}</time><span>${mmss(duration)}</span></div>${controls}</div></div>`;
}
