const timingAdvice='点选时刻或拖动时间轴。聚焦时间轴后，用左右方向键微调 1 ms。';

function pauseMotionLoop(api){
 const id=api.view.dataset.scene;
 if(api.s.n&&(api.find('.ml-stage')||id==='wave'||id==='marquee'))api.find('[data-act=play]')?.click();
}
// The CSS media query handles transitions, but not running Web Animations or
// scheduled text changes. Keep real waits and manually selected stills intact.
function syncMotionPlayback(){
 for(const view of $$('.sample.live:not([inert])')){
  const api=activity.get(view),impl=demos.get(view.dataset.scene);
  if(!api||!impl?.play)continue;
  api.timing?.preference();
  if(!softMotion.matches)continue;
  pauseMotionLoop(api);
  if(view.dataset.scene==='typing'&&api.s.busy)impl.play(api);
  api.s.finishInterpolation?.();
  for(const track of api.root.getAnimations({subtree:true})){
   if(track.playState==='running'&&Number.isFinite(track.effect.getComputedTiming().endTime))track.finish();
  }
 }
}
systemMotion.addEventListener('change',syncMotionPlayback);
new MutationObserver(syncMotionPlayback).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});

// Both versions share timestamps. Only the artwork, label and explanation change.
function motionCues(records,variant){
 return variant?records.map(([ms,,,label,note])=>[ms,label,note]):records;
}
// Scrubbing uses a separate, inert instance. Run the very same action once,
// then advance its Web Animations, discrete events and numeric values together.
function captureMotion(canvas,item,variant=0){
 canvas.innerHTML=sample(item,true);
 const view=canvas.firstElementChild;
 view.inert=true;
 const a=connect(view);
 if(variant)demos.get(item.id).setVariant(a,variant,0);
 if(a.find('.ml-stage')){a.s.detail=false;a.redraw()}
 a.root.classList.add('explicit');
 // A repeatable spray keeps the particles on their paths after seeking backwards.
 let seed=43;
 a.inspect={random:()=>((seed=seed*16807%2147483647)/2147483647)};
 const events=[];
 a.later=(run,time)=>events.push({run,time});
 a.cancel=()=>{events.length=0};
 // Establish the initial layout before measuring FLIP or starting CSS transitions.
 void a.root.offsetWidth;
 if(item.id==='shared'||item.id==='indicator'){
  const act=item.id==='shared'?'pic-2':'pick-1';
  demos.get(item.id).action(a,act,a.find('[data-act="'+act+'"]'));
 }else playMotion(a);
 const tracks=a.root.getAnimations({subtree:true});
 for(const track of tracks){track.pause();track.currentTime=0}
 events.sort((a,b)=>a.time-b.time);
 let next=0;
 return {
  // Both drawings have the same clock. Preserve the SVG namespace and the playhead.
  setVariant(index){demos.get(item.id).setVariant(a,index)},
  seek(ms){
   // DOM changes such as revealing a new card are discrete, not reversible.
   // Recreate only when crossing such an event backwards, never on every frame.
   if(next&&events[next-1].time>ms)return false;
   for(const track of tracks)track.currentTime=ms;
   a.inspect.draw?.(ms);
   while(next<events.length&&events[next].time<=ms)events[next++].run();
   return true;
  },
  destroy(){
   for(const track of tracks)track.cancel();
   a.destroy();
   canvas.replaceChildren();
  }
 };
}

function mountMotionPlayer(api,item,records,tools){
 const duration=records.at(-1)[0],live=api.view;
 let cues=records;
 const toggle=$('[data-timing]',tools),run=$('[data-run]',tools),speed=$('[data-speed]',tools);
 const canvas=document.createElement('div'),panel=document.createElement('div');
 canvas.className='timing-stage';
 canvas.setAttribute('role','img');
 panel.className='timing-panel';
 panel.hidden=true;
 panel.innerHTML=`<div class="timing-track">
   <button type="button" data-clock-play aria-label="播放时间轴">${ic('Play')}</button>
   <div class="timing-scrub">
    <input type="range" min="0" max="${duration}" step="1" value="0" aria-label="动效时间轴，单位毫秒">
    <div aria-hidden="true">${cues.slice(1,-1).map(([t])=>`<i style="left:${100*t/duration}%"></i>`).join('')}</div>
   </div>
   <span class="timing-readout"><b>0</b> / ${duration} ms</span>
  </div>
  <div class="timing-marks" role="group" aria-label="定位关键时刻">
   ${cues.map(([t,name])=>`<button type="button" data-cue="${t}" aria-label="${t} 毫秒，${name}"><span>${t} ms</span>${name}</button>`).join('')}
  </div>
  <p class="timing-note"></p>`;
 tools.append(panel);
 const clock=$('[data-clock-play]',panel),range=$('input',panel),stamp=$('.timing-readout b',panel);
 const marks=$$('[data-cue]',panel),note=$('.timing-note',panel);
 const listen=new AbortController(),options={signal:listen.signal};
 let recording=null,frame=null,at=0,last=0,point=-1;
 const label=toggle.innerHTML;
 const drawing=demos.get(item.id);
 const aside=tools.closest('#detail')?.querySelector('.detail-panel .try-tip,aside');
 let still,mode;
 if(drawing.modes){
  mode=document.createElement('button');
  mode.type='button';mode.hidden=true;mode.setAttribute('data-timing-mode','');
  mode.setAttribute('aria-label','切换动效版本');
  run.after(mode);
  mode.addEventListener('click',()=>{
   pause();
   drawing.setVariant(api,1-api.s.variant,at/duration);
   updateMode();recording.setVariant(api.s.variant);draw(at);
  },options);
 }
 function updateMode(){
  if(!mode)return;
  const i=api.s.variant;
  point=-1;
  cues=motionCues(records,i);
  mode.hidden=false;
  mode.innerHTML=ic('ArrowRightLeft')+'<span>'+drawing.modes[i]+'</span>';
  mode.setAttribute('aria-label','当前'+drawing.modes[i]+'，切换为'+drawing.modes[1-i]);
  marks.forEach((b,j)=>{
   const [ms,name]=cues[j];
   b.lastChild.textContent=name;
   b.setAttribute('aria-label',ms+' 毫秒，'+name);
  });
 }
 if(drawing.saveSVG&&aside){
  still=document.createElement('button');
  still.type='button';still.dataset.output='svg';
  still.innerHTML=ic('Image')+'保存 SVG 静帧';
  aside.append(still);
  still.addEventListener('click',()=>{
   const art=$('.kx-visual svg',recording?canvas:live);
   if(art)drawing.saveSVG(art);
  },options);
 }
 function snapshot(){
  recording?.destroy();
  recording=captureMotion(canvas,item,api.s.variant);
 }
 function draw(time){
  at=Math.max(0,Math.min(duration,time));
  const t=Math.round(at);
  if(!recording.seek(t)){snapshot();recording.seek(t)}
  range.value=t;
  stamp.textContent=t;
  range.style.setProperty('--elapsed',100*t/duration+'%');
  const n=cues.findLastIndex(([ms])=>ms<=t);
  if(n!==point){
   point=n;
   const [ms,name,description]=cues[n];
   marks.forEach((b,i)=>b.setAttribute('aria-current',i===n?'step':'false'));
   note.textContent=ms+' ms · '+description;
   canvas.setAttribute('aria-label',item.zh+'，'+ms+' 毫秒，'+name+'。'+description);
  }
  range.setAttribute('aria-valuetext',t+' 毫秒，'+cues[n][1]);
 }
 function pause(){
  if(frame!==null)cancelAnimationFrame(frame);
  frame=null;
  clock.innerHTML=at>=duration?ic('RotateCcw'):ic('Play');
  clock.setAttribute('aria-label',clock.disabled?'已减少动效，可拖动时间轴查看静帧':at>=duration?'重播时间轴':'播放时间轴');
 }
 function tick(now){
  if(softMotion.matches||document.hidden||!live.isConnected)return pause();
  draw(at+Math.max(0,now-last)*Number(speed.value));
  last=now;
  if(at>=duration)pause();
  else frame=requestAnimationFrame(tick);
 }
 function play(){
  if(frame!==null||softMotion.matches)return pause();
  if(at>=duration)draw(0);
  last=performance.now();
  clock.innerHTML=ic('Pause');
  clock.setAttribute('aria-label','暂停时间轴');
  frame=requestAnimationFrame(tick);
 }
 function preference(){
  clock.disabled=softMotion.matches;
  if(softMotion.matches||frame===null)pause();
 }
 function close(){
  if(!recording)return;
  pause();recording.destroy();recording=null;
  canvas.remove();
  if(mode)mode.hidden=true;
  live.hidden=false;
  run.hidden=false;panel.hidden=true;
  toggle.innerHTML=label;toggle.setAttribute('aria-expanded','false');
 }
 function open(time=cues[1][0]){
  if(!recording){
   pauseMotionLoop(api);
   updateMode();
   live.hidden=true;
   live.after(canvas);
   run.hidden=true;panel.hidden=false;
   toggle.innerHTML=ic('MousePointerClick')+'返回互动';
   toggle.setAttribute('aria-expanded','true');
   point=-1;snapshot();
  }
  draw(time);pause();preference();
 }
 toggle.addEventListener('click',()=>recording?close():open(),options);
 range.addEventListener('input',()=>{draw(range.valueAsNumber);pause()});
 clock.addEventListener('click',play);
 for(const b of marks)b.addEventListener('click',()=>{draw(Number(b.dataset.cue));pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},options);
 window.addEventListener('pagehide',pause,options);
 // FLIP is expressed in pixels. Re-measure when the preview width changes.
 const resize=item.id==='shared'?new ResizeObserver(()=>{if(recording){snapshot();draw(at)}}):null;
 resize?.observe(canvas);
 api.timing={open,close,pause,preference};
 api.onCleanup(()=>{
  listen.abort();resize?.disconnect();
  close();mode?.remove();panel.remove();still?.remove();delete api.timing;
 });
}
