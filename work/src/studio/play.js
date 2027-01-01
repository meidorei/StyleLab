const guides=[
  ['玻璃美术馆','滨江路 18 号','1.8 km',[24,9,6],[407,69],'M88 245L154 212V143L252 116L332 151L407 69'],
  ['白塔公园','梧桐街 6 号','2.6 km',[35,14,10],[435,236],'M88 245L154 212L237 247L344 213L435 236'],
  ['南山书局','春日巷 42 号','950 m',[13,6,4],[153,80],'M88 245L54 159L84 116L153 80']
];
const routeSteps=[
  ['沿青园路向北','过滨江桥向东','从美术馆南门进入'],
  ['从青园站东口出发','穿过白塔桥','沿梧桐街抵达公园'],
  ['沿小河街向北','转入春日巷','到达南山书局门前']
];
// Each instruction points to a real segment of the drawn route.
const routeLegs=[
  [[460,'M88 245L154 212V143',154,143],[970,'M154 143L252 116L332 151',332,151],[370,'M332 151L407 69',407,69]],
  [[540,'M88 245L154 212',154,212],[1260,'M154 212L237 247L344 213',344,213],[800,'M344 213L435 236',435,236]],
  [[250,'M88 245L54 159',54,159],[420,'M54 159L84 116',84,116],[280,'M84 116L153 80',153,80]]
];
function mapTrees(style){
  const tree=style==='pixel'?'<path d="M-7 4V-4H-4V-8H4V-4H7V4H2V8H-2V4Z"/>':
    ['wash','leaf','japan','seal','warm','archive'].includes(style)?'<path d="M0 -10L7 1H4L9 6H1V9H-1V6H-9L-4 1H-7Z"/>':
    '<circle r="6.5"/><path d="M-1 3H1V10H-1Z"/>';
  return `<g class="map-trees">${[[12,138],[29,144],[45,134],[177,7],[193,15],[120,260],[135,248],[143,272],[373,176],[399,169],[414,180]].map(([x,y])=>`<g transform="translate(${x},${y})">${tree}</g>`).join('')}</g>`;
}
function routeMap(n,mode=0,step=-1,style='',dispatch=false,trip=null){
  const [, , , ,[x,y],route]=guides[n],d=trip?.route??route;
  const [ox,oy]=trip?.origin??[88,245];
  const roads='M-35 0L73 57L136 33L213 44L372 2L552 47M-26 106L84 116L153 80L236 75L332 151L539 106M-20 189L54 159L154 143L252 116L332 151L407 69L551 63M-42 312L88 245L154 212L237 247L344 213L435 236L552 177M-10 283L99 291L221 328L370 278L449 335M13 -55L84 116L54 159L88 245L118 343M128 -40L153 80L154 212L196 372M205 -63L236 75L252 116L228 193L237 247L273 362M362 -90L407 69L443 144L435 236L506 387M332 151L344 213L370 278M513 -22L487 124L529 241';
  const river='M252 -110Q208 18 286 93T301 211Q267 282 345 420';
  const parks='M-7 113L68 126L45 151L-7 173ZM346 165L429 147L429 221L353 205ZM155 -12L203 -19L211 31L159 25ZM100 256L144 228L156 289L108 282Z';
  const buildings=[[126,167,36,32],[191,177,47,50],[191,99,41,21],[120,104,28,15],[389,102,41,22],[390,21,64,33],[475,102,27,47],[58,50,43,22],[450,258,55,30],[32,215,50,45]];
  const labels=`<g class="map-labels"><text x="28" y="86">春日巷</text><text x="172" y="195">青园路</text>
    <text x="255" y="${trip&&n===2?103:82}">滨江桥</text><text x="294" y="${trip&&n===1?145:191}">白塔桥</text>
    <text x="392" y="270">梧桐街</text>${trip?'':'<text x="42" y="282">青园站</text>'}</g>`;
  const focus=routeLegs[n][step];
  const progress=focus?`<path d="${focus[1]}" stroke="var(--route-edge,var(--pen))" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${focus[1]}" stroke="var(--signal)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(${focus[2]},${focus[3]})">
      <circle r="23" fill="var(--signal)" opacity=".25"/><circle r="11" fill="var(--brand-marker,var(--signal))" stroke="var(--sheet)" stroke-width="4"/>
      ${dispatch?'<g transform="rotate(32)"><rect x="-10" y="-18" width="20" height="36" rx="6" fill="#111" stroke="#fff" stroke-width="2"/><path d="M-7 -9H7L5 -4H-5ZM-6 7H6L7 11H-7Z" fill="white"/></g>':'<circle r="4" fill="var(--on-signal)"/>'}
    </g>`:'';
  return sv('520 320',`<g class="map-blocks" fill="var(--pen)" opacity=".085">
    ${buildings.map(([x,y,w,h])=>`<rect transform="rotate(-12 ${x} ${y})" x="${x-w/2}" y="${y-h/2}" rx="4" width="${w}" height="${h}"/>`).join('')}</g>
    <path d="${parks}" fill="var(--parks,var(--second))" opacity=".5"/>
    <path d="${river}" stroke="var(--water,var(--second))" stroke-width="47" opacity=".68"/>
    <path d="${river}" stroke="var(--sheet)" stroke-dasharray="6 12" stroke-width="1.2" opacity=".68"/>
    ${style?mapTrees(style):''}
    <path class="map-curb" d="${roads}" stroke="var(--pen)" stroke-width="14" opacity=".08"/>
    <path d="${roads}" stroke="var(--sheet)" stroke-width="11"/>
    <path d="M155 212L292 176L450 140L540 143M88 245L117 146L80 13M370 278L525 268" stroke="var(--sheet)" stroke-width="5"/>
    ${labels}
    ${style?`<path d="${d}" stroke="var(--sheet)" stroke-width="16" opacity=".84" stroke-linecap="round" stroke-linejoin="round"/>`:''}
    <g opacity="${focus ? .6 : 1}"><path d="${d}" stroke="var(--route-edge,var(--pen))" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" stroke="var(--signal)" stroke-width="7" stroke-dasharray="${[3,14,0][mode]} ${[10,8,0][mode]}" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${progress}<circle class="map-origin" r="10" cx="${ox}" cy="${oy}" fill="var(--sheet)" stroke="var(--pen)" stroke-width="5"/>
    <g transform="translate(${x},${y})"><g class="map-pin"><path d="M0 0Q-19 -19 -19 -34A19 19 0 1 1 19 -34Q19 -19 0 0" fill="var(--marker,var(--pen))" stroke="var(--sheet)" stroke-width="3"/><circle cy="-34" r="7" fill="var(--sheet)"/></g></g>`,trip?'ride-plan':'pd-map');
}
const transit=['步行','骑行','乘车'];
const routeIcon=i=>[ic('Landmark'),ic('Trees'),ic('BookOpen')][i];
function cityMap(s,item,leg){
  const pins=s.running||s.done?'':guides.map(([name,,,,[x,y]],i)=>{
    if(s.to===i)return '';
    return `<span class="pd-map-place" style="left:${x/520*100}%;top:${y/320*100}%">${control('pin',i,routeIcon(i),'','选择'+name)}</span>`;
  }).join('');
  return `<div class="pd-map-plan">${routeMap(s.to,s.mode,leg,item.design.treatment,item.id==='uber')}${pins}</div>
    <span class="pd-north" aria-hidden="true">N${sv('18 21','<path d="M9 1L17 20L9 16L1 20Z" fill="currentColor"/><path d="M9 4L15 18L9 15Z" fill="var(--sheet)"/>')}</span>`;
}
// Round the cumulative estimates so the three legs always add up to the trip.
function routeTimings(s){
  const legs=routeLegs[s.to],total=legs.reduce((sum,[meters])=>sum+meters,0);
  let elapsed=0,walked=0;
  return legs.map(([meters])=>{
    walked+=meters;
    const minutes=Math.round(walked/total*guides[s.to][3][s.mode]),duration=minutes-elapsed;
    elapsed=minutes;
    return {duration,minutes,walked};
  });
}
function routeStop(s,i){
  const [place,address,distance]=guides[i],active=s.to===i;
  return control('to',i,`<i>${routeIcon(i)}</i>
    <span><b>${place}</b><small>${address}</small></span>
    <span class="stop-distance">${active?ic('CircleCheck'):distance}</span>`,'',place+' · '+distance,active);
}
function transitMode(i){
  return [ic('Footprints'),ic('Bike'),ic('Car')][i]+transit[i];
}
function routeSummary(s){
  const [title,address,distance,times]=guides[s.to],timings=routeTimings(s);
  return `<div class="pd-arrived" role="status">
    <div>${ic('CircleCheck')}<span>行程完成</span></div>
    <h3>已到达${title}</h3><p>${address}</p>
    <div class="pd-itinerary"><div><small>出行方式</small><b>${transitMode(s.mode)}</b></div>
      <div><small>全程</small><b>${distance}</b></div><div><small>预计用时</small><b>${times[s.mode]} 分钟</b></div>
    </div>
    <ol class="pd-route-steps">${routeSteps[s.to].map((step,i)=>'<li><b>'+ic('Check')+'</b>'+step+'<small>'+timings[i].duration+' 分钟</small></li>').join('')}</ol>
  </div>${control('restart','',ic('RotateCcw')+'重新规划','pd-primary')}`;
}
product('guide',{
  create:()=>({to:0,mode:1,running:false,done:false,leg:0}),
  render(s,item){
    const [title,address,distance,times]=guides[s.to],timings=routeTimings(s);
    const leg=s.running&&!s.done?s.leg:-1;
    const steps=routeSteps[s.to],legs=routeLegs[s.to];
    const hint=leg<0?`<span>青园站</span>${ic('ArrowRight')}<b>${title}</b>`:
      `<span class="pd-leg-mark">${padNumber(leg+1)}</span><b>${steps[leg]}</b><span>${numeric(legs[leg][0])} m · ${timings[leg].duration} 分钟</span>`;
    return headbar('附近','MapPin',control('next','',ic('Shuffle')+' 换个目的地','pd-plain'),'周末散步')+
     `<div class="pd-guide"><div class="pd-mapbox">${cityMap(s,item,leg)}
       <div class="pd-trip">${hint}${s.done?ic('Flag'):''}</div></div>
       <div class="pd-stack">
       ${s.done?routeSummary(s):
       `<div class="pd-between"><h3>${s.running?title:'想去哪里？'}</h3>${s.running?control('restart','',ic('ArrowLeft')+' 变更','pd-plain pd-replan'):''}</div>
       ${s.running?`<small class="pd-route-label">${transitMode(s.mode)} · ${address}</small><ol class="pd-route-steps pd-turns">${steps.map((step,i)=>
         `<li>${control('leg',i,`<b>${padNumber(i+1)}</b><span>${step}<small>${numeric(legs[i][0])} m · ${timings[i].duration} 分钟</small></span>${ic(i===2?'Flag':i?'CornerRightDown':'Navigation')}`,'','在地图上查看'+step,leg===i)}</li>`).join('')}</ol>`:
       `<div class="pd-stops">${guides.map((_,i)=>routeStop(s,i)).join('')}</div>
        ${tabs('mode',transit.map((_,i)=>transitMode(i)),s.mode,'出行方式')}`}
       ${s.running?`<div class="pd-journey">
          <div class="pd-between"><b>至此约 ${timings[leg].minutes} 分钟</b><small>累计 ${numeric(timings[leg].walked)} m</small></div>
          <div aria-hidden="true">${legs.map(([meters],i)=>`<i style="flex:${meters}" class="${i<leg?'passed':i===leg?'current':''}"></i>`).join('')}</div>
        </div>`:''}
        <div class="pd-between"><strong>约 ${times[s.mode]} 分钟</strong><small>全程 ${distance}</small></div>
       ${control('trip','',s.running?'我已到达 '+ic('Flag'):'查看路线 '+ic('Navigation'),'pd-primary')}`}
       </div></div>`;
  },
  act(s,op,k){
    if(op==='pin'){s.to=+k;return 'to/'+k}
    if(op==='to')s.to=+k;
    if(op==='mode')s.mode=+k;
    if(op==='next'){s.to=(s.to+1)%3;s.running=s.done=false}
    if(op==='leg')s.leg=+k;
    if(op==='trip'){if(s.running){s.done=true;return 'restart/'}s.running=true;s.leg=0;return 'leg/0'}
    if(op==='restart')s.done=s.running=false;
  }
});
const lighting=['#ffb467','#a98df6','#71c9eb','#7cddac'];
const roomNames=['客厅','书房','卧室'];
const roomPreset=i=>({power:i!==2,level:68-i*8,hue:i,until:0,auto:false,fan:false});
function lampStage(room,cls){
  const power=room.power?room.level/100:0;
  return `class="${cls} lamp-stage" data-lit="${room.power}" style="--lamp:${lighting[room.hue]};--power:${power}"`;
}
const lampNames=['暖橘','薰衣草','天青','薄荷'];
function remainingLight(room){
  return room.auto?Math.max(0,Math.ceil((room.until-Date.now())/1000)):0;
}
function updateLight(room){
  if(room.auto&&!remainingLight(room)){room.power=room.auto=false;room.until=0}
}
const dimmerDesigns=new Set(['neo','skeuo','skeuo-dark','metal','grey','german']);
// Dedicated fixtures also appear on their own covers. Other scenes borrow the style's material.
function roomFixture({id,design:{scene,treatment}}){
  if(scene==='home'||['glass','neo','skeuo','aero','material','organic','pixel','jelly','soft-glow','metal','grey','playful'].includes(id))return 'pd-lamp';
  const finishes={
    dome:'swiss flat bauhaus native mono bold block clean contrast line',
    linen:'wash print leaf sketch seal warm japan archive script cut notebook press',
    gallery:'glass frost vision mica foil mesh arc aero aura',
    halo:'hud blue neon engine terminal synth night acid stage pixel dark steam reel vinyl',
    jewel:'lux deco nouveau noir',
    pebble:'toy pop loud dot round stories sale weui forum bubble tiles',
    work:'enterprise carbon editor channel service article tape rack stripe assistant retro',
    facet:'poly iso'
  };
  const shape=Object.keys(finishes).find(key=>finishes[key].split(' ').includes(treatment));
  return shape?'pd-lamp fixture-'+shape:'pd-lamp';
}
function lampBrightness(r,item){
  const rotary=dimmerDesigns.has(item.id);
  const dial=rotary?`<span class="lamp-dimmer" aria-hidden="true" title="转动外圈或从中央拖动调节亮度" style="--turn:${(r.level-1)/99*280}deg">
    <i></i><b></b></span>`:'';
  return `<div class="pd-box lamp-readout${rotary?' with-dimmer':''}">
    <div class="pd-between"><b>${r.power?'亮度':'开灯亮度'}</b>${ic('Sun')}</div>
    <strong class="pd-level">${r.level}%</strong>${dial}
    ${styledRange('level','主灯亮度',r.level,1,100,'%')}
  </div>`;
}
// Room state remains shared when the lab switches the instrument around it.
const lightPrograms={
  vision:[['观影','Film',12,1],['专注','Aperture',84,2],['会客','Users',68,0]],
  wellness:[['晨起','Sun',78,3],['阅读','BookOpen',56,0],['晚安','Moon',12,0]]
};
function roomPanel(s,item){
  const {id}=item,r=s.rooms[s.room],programs=lightPrograms[id];
  const strip=(cls,body)=>'<div class="room-panel '+cls+'">'+body+'</div>';
  if(id==='bento-ui')return strip('room-tiles',s.rooms.map((room,i)=>{
    updateLight(room);
    const reading=room.power?room.level+'%':'关',label=roomNames[i]+'设备'+(studyItem?.id===id?'，'+reading:'');
    return '<div class="bento-room" data-current="'+(s.room===i)+'">'+control('room',i,roomNames[i]+'<b>'+reading+'</b>','',label,s.room===i)+control('tile',i,ic(room.power?'Lightbulb':'Moon'),'',roomNames[i]+'主灯',room.power)+'</div>';
  }).join(''));
  if(id==='apple')return strip('room-group','<b>全屋照明</b><span role="status">'+s.rooms.filter(room=>room.power).length+' / 3 盏开启</span>'+
    control('group',1,'全部打开')+control('group',0,'全部关闭'));
  if(id==='skeuo-dark')return strip('room-memory',ic('Radio')+'<b>记忆档</b>'+
    control('storeLight','',ic('Plus')+' 写入')+control('recallLight','',r.saved?lampNames[r.saved.hue]+' · '+r.saved.level+'%':'未写入','','恢复记忆亮度与灯色',null,!r.saved));
  if(id==='pixel8')return strip('room-steps',control('step',-1,ic('Minus'),'','降低一档亮度')+
    '<div class="room-gauge" aria-hidden="true"><i style="width:'+Math.ceil(r.level/10)*10+'%"></i></div>'+
    control('step',1,ic('Plus'),'','提升一档亮度'));
  if(programs)return strip('room-programs',programs.map(([name,icon,level,hue],i)=>
    control('program',i,ic(icon)+name+'<small>'+level+'%</small>','','',r.power&&r.level===level&&r.hue===hue)).join(''));
  return '';
}
function lightMeter(){
  const scale=fills(41,i=>`<path d="M160 41v${i%8===0?15:i%2===0?9:6}" stroke-width="${i%8===0?2.8:1.3}" stroke="${i>32?'#b23517':'#372613'}" transform="rotate(${i*2.65-53} 160 202)"/>`);
  const labels=fills(6,i=>`<text font-size="15" transform="rotate(${i*21.2-53} 160 202)" x="160" y="34">${i*20}</text>`);
  return `<div class="lamp-meter" aria-hidden="true"><svg viewBox="0 0 320 200" fill="#312413" font-family="Arial" font-weight="700" text-anchor="middle">
    ${scale}${labels}<path d="M39 111A151 151 0 0 1 281 111" fill="none" stroke="#392c21" stroke-width="2"/>
    <path d="M240 74A151 151 0 0 1 281 111" fill="none" stroke="#af3b1d" stroke-width="6"/>
    <text x="160" y="101" font-size="19" letter-spacing="3">LIGHT</text><text x="160" y="131" font-size="25">%</text>
    <path class="meter-needle" d="M157 202L159 30H161L163 202Z" fill="#ba2813"/>
    <path d="M91 200L104 175Q160 152 216 175L229 200Z" fill="#312d28"/>
    <circle cx="160" cy="193" r="16" fill="#0c0b09" stroke="#afa698" stroke-width="2"/></svg></div>`;
}
function roomPalette(r){
  return `<div class="pd-box"><div class="pd-between"><b>灯光颜色</b><small>${lampNames[r.hue]}</small></div>
    <div class="lamp-colors">${lighting.map((c,i)=>control('hue',i,'<i style="background:'+c+'">'+(i===r.hue?ic('Check'):'')+'</i>','',lampNames[i],i===r.hue)).join('')}</div></div>`;
}
function sleepStatus(r){
  if(!r.auto)return r.power?'未开启':'开灯并计时';
  const left=remainingLight(r);
  return '还剩 '+padNumber(Math.floor(left/60))+':'+padNumber(left%60);
}
function jellyNightLight(s,r){
  const value=r.power?r.level:0;
  const timer=control('auto','',ic('Moon')+'<span>定时熄灯<small>'+sleepStatus(r)+'</small></span><i></i>','device-switch','',r.auto);
  const minutes=r.auto?r.delay/60:r.minutes??30;
  const times=[5,15,30].map(n=>control('duration',n,n+' 分钟','','',n===minutes)).join('');
  return headbar('蘑菇夜灯','Lightbulb',tabs('room',roomNames,s.room,'选择房间'))+
    `<div class="pd-home" style="--lamp-color:${lighting[r.hue]}">
      <div ${lampStage(r,'pd-lamp')}>
        <div class="jelly-fixture">
          ${control('pressLight','','<i></i><span></span>','lamp-model lamp-toggle','轻按开关灯，横拖或按方向键调亮度',r.power)}
          ${control('cord','','<i></i>','lamp-cord','拉珠换灯色，当前'+lampNames[r.hue])}
        </div>
      </div>
      <div class="pd-device">
        <div class="pd-box lamp-readout">
          <div class="pd-between"><b role="status">${r.power?'亮度':'已熄灯'}</b><strong class="pd-level">${value}%</strong></div>
          ${styledRange('level','夜灯亮度',value,0,100,'%')}
        </div>
        ${roomPalette(r)}
        <div class="pd-box sleep-timer">${timer}<div class="sleep-times" role="group" aria-label="熄灯时长">${times}</div></div>
      </div>
    </div>`;
}
// The cap and slider show the same value. Keep the last non-zero setting for the next tap.
function showJellyLevel(root,value){
  const range=$('[data-field=level]',root),stage=$('.pd-lamp',root);
  range.value=value;syncRange(range);
  $('.pd-level',root).textContent=value+'%';
  if(stage.dataset.lit!==String(!!value))$('.lamp-readout b',root).textContent=value?'亮度':'已熄灯';
  stage.dataset.lit=String(!!value);
  stage.style.setProperty('--power',value/100);
  $('.lamp-model',root).setAttribute('aria-pressed',!!value);
}
function setJellyLevel(room,root,value){
  room.power=!!value;
  if(value)room.level=value;
  else{room.auto=false;room.until=0}
  showJellyLevel(root,value);
  const toggle=$('[data-op=auto]',root);
  toggle.setAttribute('aria-pressed',room.auto);
  $('small',toggle).textContent=sleepStatus(room);
}
function bindJelly(room,root){
  const shade=$('.lamp-model',root),api={root:shade,s:{}};
  const current=()=>room.power?room.level:0;
  const limit=v=>Math.max(0,Math.min(100,Math.round(v)));
  const gesture=dragStudy({
    target:'.lamp-model',
    move(a,d){
      if(d.horizontal==null)d.horizontal=Math.abs(d.px)>=Math.abs(d.py);
      if(d.horizontal)showJellyLevel(root,limit(current()+d.dx));
    },
    finish(a,d,cancel){
      if(cancel||!d.horizontal)showJellyLevel(root,current());
      else setJellyLevel(room,root,limit(current()+d.dx));
    },
    keys(a,direction){setJellyLevel(room,root,limit(current()+(['Left','Down'].includes(direction)?-5:5)))}
  });
  const events=new AbortController();
  for(const [name,handle] of Object.entries(gesture.on))shade.addEventListener(name,e=>handle(api,e),events);
  shade.addEventListener('click',e=>{
    if(api.s.drag||e.detail&&api.s.swallow)e.stopPropagation();
    api.s.swallow=false;
  },events);
  return ()=>{
    if(api.s.drag)gesture.on.pointercancel(api,{pointerId:api.s.drag.id});
    events.abort();
  };
}
function roomAction(s,op,k,item){
  const r=s.rooms[s.room];
  if(op==='group')for(const room of s.rooms){room.power=!!+k;room.auto=false}
  if(op==='tile'){const room=s.rooms[+k];room.power=!room.power;room.auto=false}
  if(op==='cord'){r.hue=(r.hue+1)%lighting.length;r.power=true}
  if(op==='step'){r.level=Math.min(100,Math.max(1,(Math.ceil(r.level/10)+Number(k))*10));r.power=true}
  if(op==='storeLight')r.saved={hue:r.hue,level:r.level};
  if(op==='recallLight'&&r.saved)Object.assign(r,r.saved,{power:true});
  if(op==='program'){
    const [, ,level,hue]=lightPrograms[item.id][+k];
    Object.assign(r,{level,hue,power:true,auto:false});
  }
}
product('home',{
  create:()=>({room:0,rooms:roomNames.map((_,i)=>roomPreset(i))}),
  render(s,item){
    s.rooms.forEach(updateLight);
    const r=s.rooms[s.room];
    if(studyItem?.id==='jelly')return jellyNightLight(s,r);
    const overview=studyItem?.id==='bento-ui',roomsFirst=overview||studyItem?.id==='apple';
    return headbar(({vision:'空间光场',wellness:'昼夜节律',apple:'我的家庭',pixel8:'LEVEL','skeuo-dark':'灯光控制台','bento-ui':overview?'栖居 · 房间照明':'房间总览'})[item.id]||'栖居','House',item.id==='bento-ui'?'':tabs('room',roomNames,s.room,'选择房间'))+
    `<div class="pd-home" style="--lamp-color:${lighting[r.hue]};--remaining:${remainingLight(r)/(r.delay||30)*100}%">
      ${roomsFirst?roomPanel(s,item):''}
      <div ${lampStage(r,roomFixture(item))}>
        <div class="lamp-status">${ic('Lightbulb')}<b>${roomNames[s.room]} · 主灯</b></div>
        ${item.id==='skeuo-dark'?lightMeter():'<div class="lamp-model"><i></i><span></span></div>'}
        ${control('power','',ic('Power')+(r.power?'已开启':'已关闭'),'lamp-toggle','主灯电源',r.power)}
      </div>
      <div class="pd-device">${lampBrightness(r,item)}
      ${roomPalette(r)}
      ${[['fan','Wind','循环扇'],['auto','Moon','睡眠定时']].map(([key,glyph,name])=>
        control(key,'','<span class="device-dial">'+ic(glyph)+'</span><span>'+name+'<small>'+(r[key]?(key==='auto'?remainingLight(r)+' 秒后熄灯':'送风中'):key==='auto'?'30 秒熄灯':'已关闭')+'</small></span><i></i>','pd-box device-switch',key==='auto'?(r.auto?'取消睡眠定时':name+'，30 秒后熄灯'):name,r[key])).join('')}</div>
      ${roomsFirst?'':roomPanel(s,item)}
    </div>`;
  },
  act(s,op,k,item,root){
    const r=s.rooms[s.room];roomAction(s,op,k,item);
    if(op==='room')s.room=+k;
    if(op==='pressLight'){
      setJellyLevel(r,root,r.power?0:r.level);
      return false;
    }
    if(op==='power'){r.power=!r.power;r.auto=false}
    if(op==='fan')r.fan=!r.fan;
    if(op==='duration'){
      if(r.auto&&r.delay===+k*60)return false;
      r.minutes=+k;
    }
    if(op==='auto'||op==='duration'&&r.auto){
      if(op==='auto')r.auto=!r.auto;
      r.delay=studyItem?.id==='jelly'?(r.minutes??30)*60:30;
      r.until=r.auto?Date.now()+r.delay*1000:0;
      if(r.auto)r.power=true;
    }
    if(op==='hue'){r.hue=+k;r.power=true}
  },
  mount(s,root,item){
    const room=s.rooms[s.room],dial=$('.lamp-dimmer',root);
    if(dial)bindRotary(dial,$('[data-field=level]',root));
    const unbind=studyItem?.id==='jelly'?bindJelly(room,root):null;
    if(!s.rooms.some(r=>r.auto))return unbind;
    const timer=setInterval(()=>{
      if(!s.rooms.some(r=>r.auto)){clearInterval(timer);return}
      const expired=s.rooms.some(r=>r.auto&&!remainingLight(r));
      if(expired&&studyItem?.id==='jelly'){
        if(room.auto&&!remainingLight(room))setJellyLevel(room,root,0);
        s.rooms.forEach(updateLight);
        return;
      }
      if(expired){updateProduct();return}
      if(!room.auto)return;
      const status=$('[data-op=auto] small',root);
      const text=studyItem?.id==='jelly'?sleepStatus(room):remainingLight(room)+' 秒后熄灯';
      if(status.textContent!==text)status.textContent=text;
      if(studyItem?.id!=='jelly')$('[data-op=auto]',root).style.setProperty('--remaining',Math.max(0,room.until-Date.now())/((room.delay||30)*10)+'%');
    },250);
    return ()=>{clearInterval(timer);unbind?.()}
  },
  input(s,field,v,root,item){
    const room=s.rooms[s.room];
    if(studyItem?.id==='jelly')return setJellyLevel(room,root,+v);
    room.level=+v;
    $('.pd-level',root).textContent=v+'%';
    const gauge=$('.room-gauge i',root);
    if(gauge)gauge.style.width=Math.ceil(room.level/10)*10+'%';
    if(studyItem?.id==='bento-ui'&&room.power){
      const tile=$('.bento-room[data-current=true] [data-op=room]',root);
      $('b',tile).textContent=v+'%';
      tile.title=roomNames[s.room]+'设备，'+v+'%';
      tile.setAttribute('aria-label',tile.title);
    }
    const presets=lightPrograms[currentStyle().id];
    if(presets)$$('.room-programs button',root).forEach((btn,i)=>{
      const [, ,level,hue]=presets[i];
      btn.setAttribute('aria-pressed',room.power&&room.level===level&&room.hue===hue);
    });
    $('.lamp-dimmer',root)?.style.setProperty('--turn',(v-1)/99*280+'deg');
    syncRange($('[data-field=level]',root));
    $('.pd-lamp',root).style.setProperty('--power',room.power?v/100:0);
  }
});
const rounds=[
  ['哪种风格常用粗黑边和硬投影？',['玻璃拟态','新粗野主义','日式侘寂'],1,'新粗野主义用实线轮廓与不模糊的投影，把元素从背景中抬起。'],
  ['想一眼比出三场票价，哪种布局更合适？',['表格','瀑布流','横向轮播'],0,'把票价排在同一列，数字右对齐，最低价和最高价就容易找了。'],
  ['使用半透明面板时，需要特别检查什么？',['图标的数量','插画的主题','文字与背景的对比度'],2,'透过面板的图像会变化，应在最亮和最暗的背景上都检查文字。'],
  ['刚删错了文件，哪种反馈能帮你找回它？',['空状态','撤销提示','进度环'],1,'删除后马上给出「撤销」，用户就能在原处恢复文件。']
];
function quizHeading(title){
  return title.replace(/粗黑边和硬投影|三场票价|半透明面板|帮你找回它/,'<span class="quiz-phrase">$&</span>');
}
const roundTopics=['轮廓与投影','信息布局','色彩对比','撤回操作'];
// Feedback uses the visitor's choice and a small, working design specimen.
const roundHints=[
  ['玻璃拟态靠透光与模糊表现层次。','','侘寂常用低饱和色和自然肌理。'],
  ['','瀑布流的卡片高低错落，价格分散。','轮播要来回切换才能看到各项价格。'],
  ['精简图标无法解决文字被背景吞没的问题。','换插画主题，背景明暗仍然会变。',''],
  ['空状态只能说明列表已经清空。','','进度环能显示进度，无法恢复内容。']
];
function lessonSample(topic,s){
  const key=s.sample;
  const switcher=(names,label)=>tabs('sample',names,key,label,'lesson-switch');
  if(topic===0){
    const captions=['半透明底 · 背景模糊','3 px 描边 · 5 px 硬投影','米色纸面 · 细线分隔'];
    return `<div class="lesson-specimen" data-edge="${key}" aria-live="polite">
      <span>${ic('Film')}周末放映会</span><em>${captions[key]}</em></div>
      ${switcher(['玻璃','新粗野','侘寂'],'对照三种边缘处理')}`;
  }
  if(topic===1){
    const rows=[['晨场',28],['午场',36],['夜场',32]];
    const entries=rows.map(([name,cost],index)=>`<span>${key?artwork([4,5,7][index]):''}${name}<strong>¥${cost}</strong></span>`);
    const pick=(i,arrow,label)=>glyphKey('slide',i,arrow,label);
    return `<div class="lesson-prices" data-layout="${key}" aria-live="polite">
      ${key===0?'<span class="lesson-column-head">放映场次<span>单张票价</span></span>':''}
      ${key===2?pick(-1,'ChevronLeft','上一场')+entries[s.slide]+pick(1,'ChevronRight','下一场'):entries.join('')}</div>
      ${switcher(['表格','瀑布流','轮播'],'用不同布局比较价格')}`;
  }
  if(topic===2){
    const scene=key?7:0;
    return `<div class="lesson-contrast" data-dark="${!!key}" aria-live="polite">
      ${artwork(scene)}<span>${ic(key?'Moon':'Sun')}${artLabels[scene]}</span></div>
      ${switcher(['亮背景','暗背景'],'检查不同背景上的文字')}`;
  }
  return `<div class="lesson-undo" aria-live="polite">
    <span>${ic(key?'FileText':'Trash2')}<strong>放映清单</strong></span>
    <span class="lesson-snack">${key?'已恢复':'已删除'}${control('undo','',key?'再删一次':ic('Undo2')+'撤销','',(key?'再次删除':'撤销删除')+'放映清单')}</span>
  </div>`;
}
function quizEmblem(item,topic,index,total,mood='',score=0){
  if(item.id==='neon-arcade'){
    return '<div class="quiz-emblem">'+quizArt(item.id,topic,mood)+'</div><b class="coin-score">'+String(score*100).padStart(4,'0')+'</b>';
  }
  if(item.id==='pixel'){
    const stage=mood==='win'?index+1:index;
    return `<div class="camp-progress" data-phase="${stage}" data-lit="${mood==='win'}">
      ${pixelTown().replace('class="full"','class="camp-view"')}${campFire}<span>PIXEL CAMP</span></div>
      <b>${padNumber(index+1)} / ${padNumber(total)}</b>`;
  }
  if(item.id==='duo'&&!mood){
    return `<div class="lesson-path" aria-label="第 ${index+1} 关">${fills(total,j=>'<i class="'+(j===index?'current':j<index?'past':'')+'">'+ic(j===index?'Star':j<index?'Check':j===total-1?'Trophy':'Lock')+'</i>')}</div>
      <div class="quiz-emblem">${quizArt(item.id,topic,mood)}</div><b>${padNumber(index+1)} / ${padNumber(total)}</b>`;
  }
  return `<div class="quiz-emblem">${quizArt(item.id,topic,mood)}</div><b>${padNumber(index+1)} / ${padNumber(total)}</b>`;
}
function quizSummary(s,item,score,question){
  const firstMiss=s.answers.findIndex((value,i)=>question(i)[2]!==value);
  const reviews=s.answers.map((value,i)=>{
    const [title,choices,correct,explanation]=question(i),ok=value===correct;
    const entry=(key,right)=>`<div class="pd-review-pick ${right?'is-right':'is-wrong'}">
      <strong>${'ABC'[key]}</strong><span><small>${right?(ok?'你的选择 · 正确':'正确答案'):'你的选择'}</small>${choices[key]}</span></div>`;
    return `<details class="pd-review ${ok?'is-right':'is-wrong'}"${i===(firstMiss<0?0:firstMiss)?' open':''}>
      <summary>${ic(ok?'CircleCheck':'CircleX')}<span><small>${padNumber(i+1)} · ${roundTopics[(s.start+i)%rounds.length]} · ${ok?'正确':'待复习'}</small><b>${quizHeading(title)}</b></span>${ic('ChevronDown')}</summary>
      <div><div class="pd-review-keys">${ok?'':entry(value,false)}${entry(correct,true)}</div><p>${roundHints[(s.start+i)%rounds.length][value]}${explanation}</p></div>
    </details>`;
  }).join('');
  const perfect=firstMiss<0;
  return `<div class="pd-results"><div class="pd-quiz-art"><div>${quizArt(item.id,(s.start+(perfect?3:firstMiss))%rounds.length,perfect?'win':'think')}</div>
    <h3>答对 ${score} / ${rounds.length} 题</h3>
    ${perfect?control('restart','','再练一次 '+ic('RotateCcw'),'pd-primary'):control('retry','','重练错题 · '+(rounds.length-score)+' 题 '+ic('ArrowRight'),'pd-primary')}</div>
    <div class="pd-review-list"><div class="pd-between"><h3>答题回顾</h3><small>${perfect?(s.retry?'错题已全部订正':'全部答对了'):'展开查看解析'}</small></div>${reviews}</div></div>`;
}
product('quiz',{
  create:()=>({n:0,start:0,answers:[],retry:null}),
  render(s,item){
    const question=i=>rounds[(s.start+i)%rounds.length];
    const row=s.n<rounds.length&&question(s.n),score=s.answers.filter((v,i)=>v===question(i)[2]).length,ans=s.answers[s.n];
    const reset=row||score<rounds.length?control('restart','',ic('RotateCcw')+' 重来','pd-plain'):'';
    const top=headbar('设计小课','GraduationCap',reset,s.retry&&row?'错题练习':'');
    if(!row)return top+quizSummary(s,item,score,question);
    const order=s.retry||rounds.map((_,i)=>i),index=order.indexOf(s.n);
    const progress=order.map(i=>{
      const state=s.answers[i]==null?(i===s.n?'lit':''):s.answers[i]===question(i)[2]?'is-right':'is-wrong';
      return `<i class="${state}"></i>`;
    }).join('');
    const topic=(s.start+s.n)%rounds.length,correct=ans===row[2];
    const mark=quizEmblem(item,topic,index,order.length,ans==null?'':correct?'win':'think',score);
    const answers=row[1].map((text,i)=>{
      const feedback=ans==null?'':i===row[2]?'correct':i===ans?'incorrect':'';
      return control('answer',i,'<b>'+'ABC'[i]+'</b><span>'+text+'</span>'+(feedback?ic(feedback==='correct'?'Check':'X'):''),
        'pd-box quiz-option'+(feedback?' is-'+feedback:''),'',ans===i,ans!=null);
    }).join('');
    const body=`<div class="pd-stack"><div class="pd-quiz-progress">${progress}</div><h3>${quizHeading(row[0])}</h3>${answers}</div>`;
    if(ans==null)return top+`<div class="pd-quiz"><div class="pd-quiz-art">${mark}</div>${body}</div>`;
    return top+`<div class="pd-quiz is-answered">
      ${body}
      <div class="quiz-why ${correct?'is-right':'is-wrong'}" role="status">
        <b>${correct?ic('CircleCheck')+'答对了！':ic('CircleX')+'你选了 '+'ABC'[ans]+'，正确答案是 '+'ABC'[row[2]]}</b>
        <p>${roundHints[topic][ans]}${row[3]}</p>
        ${correct?'':'<small class="lesson-tip">再看一下'+['三种放映会标题的边缘','三场票价在不同布局里的位置','标题在明暗背景上的效果','删除提示里的操作'][topic]+'。</small>'}
      </div>
      <div class="pd-quiz-art quiz-example" data-topic="${topic}">
        <div class="quiz-emblem-row">${mark}<strong>${roundTopics[topic]}</strong></div>
        ${lessonSample(topic,s)}
      </div>
      ${control('next','',(index===order.length-1?'查看结果':'下一题')+ic('ArrowRight'),'pd-primary')}
    </div>`;
  },
  act(s,op,k){
    if(op==='restart'){s.n=0;s.answers=[];s.retry=null;return 'answer/0'}
    if(op==='retry'){
      s.retry=s.answers.flatMap((v,i)=>v===rounds[(s.start+i)%rounds.length][2]?[]:[i]);
      for(const i of s.retry)s.answers[i]=null;
      s.n=s.retry[0];return 'answer/0';
    }
    if(op==='answer'&&s.answers[s.n]==null){
      s.answers[s.n]=+k;
      s.sample=Number((s.start+s.n)%rounds.length===0);
      s.slide=0;
      return 'next/';
    }
    if(op==='sample')s.sample=+k;
    if(op==='slide')s.slide=(s.slide+Number(k)+3)%3;
    if(op==='undo')s.sample=1-s.sample;
    if(op==='next'){
      s.n=s.retry?(s.retry[s.retry.indexOf(s.n)+1]??rounds.length):s.n+1;
      if(s.n<rounds.length)return 'answer/0';
      return s.answers.some((v,i)=>v!==rounds[(s.start+i)%rounds.length][2])?'retry/':'restart/';
    }
  }
});
