const guides=[
  ['玻璃美术馆','滨江路 18 号','1.8 km',[24,9,6],[407,69],'M88 245L154 212V143L252 116L332 151L407 69'],
  ['白塔公园','梧桐街 6 号','2.6 km',[35,14,10],[435,236],'M88 245L154 212L237 247L344 213L435 236'],
  ['南山书局','春日巷 42 号','950 m',[13,6,4],[153,80],'M88 245L54 159L84 116L153 80']
];
function routeMap(n,mode=0){
  const [, , , ,[x,y],d]=guides[n];
  return sv('520 320',
    '<path d="M-20 84L165 7L214 53L91 96L115 147L15 189Z M350 187L414 128L530 179V235L450 204L398 235Z" fill="var(--second)" opacity=".35"/>'+
    '<path d="M202 -30Q282 43 286 135T371 361" stroke="var(--second)" stroke-width="32" opacity=".7"/>'+
    fills(8,i=>`<path d="M${i*86-140} 0l159 360M-50 ${i*61}l640 -186" stroke="var(--sheet)" stroke-width="9"/>`)+
    '<path d="M0 5L253 118L523 36M6 269L148 215L264 259L520 184M275 320L192 245L433 0" stroke="var(--sheet)" stroke-width="19"/>'+
    `<path d="${d}" stroke="var(--pen)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" stroke="var(--signal)" stroke-width="6" stroke-dasharray="${[7,15,0][mode]}" stroke-linecap="round" stroke-linejoin="round"/>
    <circle r="9" cx="88" cy="245" fill="var(--sheet)" stroke="var(--pen)" stroke-width="5"/>
    <g transform="translate(${x},${y})"><path d="M0 0Q-19 -19 -19 -34A19 19 0 1 1 19 -34Q19 -19 0 0" fill="var(--pen)"/><circle cy="-34" r="7" fill="var(--sheet)"/></g>`,'pd-map');
}
const transit=['步行','骑行','乘车'];
product('guide',{
  create:()=>({to:0,mode:1,running:false,done:false}),
  render(s){
    const [title,address,distance,times]=guides[s.to];
    return headbar('附近','MapPin',control('next','',ic('Shuffle')+' 换个目的地','pd-plain'),'周末散步')+
     `<div class="pd-guide"><div class="pd-mapbox">${routeMap(s.to,s.mode)}
       <div class="pd-trip"><span>青园站</span>${ic('ArrowRight')}<b>${title}</b></div></div>
       <div class="pd-stack">
       ${s.done?'<div class="pd-empty">'+ic('Flag')+'<h3>已到达'+title+'</h3>'+control('restart','','重新规划','pd-primary')+'</div>':
       `<h3>${s.running?'正在模拟行程':'想去哪里？'}</h3>
       ${s.running?`<p>从青园站出发，${transit[s.mode]}至${title}。</p><b>${address}</b>`:
       `<div class="pd-stops">${guides.map(([place,addr],i)=>control('to',i,ic('MapPin')+'<span><b>'+place+'</b><small>'+addr+'</small></span>'+(i===s.to?ic('Check'):''),'','',s.to===i)).join('')}</div>
       ${tabs('mode',transit,s.mode,'出行方式')}`}
       <div class="pd-between"><strong>约 ${times[s.mode]} 分钟</strong><small>${distance}</small></div>
       ${control('trip','',s.running?'模拟到达':'模拟出发 '+ic('Navigation'),'pd-primary')}`}
       </div></div>`;
  },
  act(s,op,k){
    if(op==='to')s.to=+k;
    if(op==='mode')s.mode=+k;
    if(op==='next'){s.to=(s.to+1)%3;s.running=s.done=false}
    if(op==='trip'){if(s.running)s.done=true;else s.running=true}
    if(op==='restart')s.done=s.running=false;
  }
});
const lighting=['#ffb467','#a98df6','#71c9eb','#7cddac'];
const roomNames=['客厅','书房','卧室'];
const lampNames=['暖橘','薰衣草','天青','薄荷'];
function remainingLight(room){
  return room.auto?Math.max(0,Math.ceil((room.until-Date.now())/1000)):0;
}
function updateLight(room){
  if(room.auto&&!remainingLight(room)){room.power=room.auto=false;room.until=0}
}
product('home',{
  create:()=>({room:0,rooms:roomNames.map((_,i)=>({power:i!==2,level:68-i*8,hue:i,until:0,auto:false,fan:false}))}),
  render(s,item){
    const r=s.rooms[s.room];updateLight(r);
    return headbar('栖居','House',tabs('room',roomNames,s.room,'选择房间'))+
    `<div class="pd-home">
      <div class="pd-lamp" style="--lamp:${lighting[r.hue]};--power:${r.power?r.level/100:0}">
        <div class="lamp-status">${ic('Lightbulb')}<b>${roomNames[s.room]} · 主灯</b></div>
        <div class="lamp-model"><i></i><span></span></div>
        ${control('power','',ic('Power')+(r.power?'已开启':'已关闭'),'lamp-toggle','主灯电源',r.power)}
      </div>
      <div class="pd-device"><div class="pd-box">
        <div class="pd-between"><span>亮度</span>${ic('Sun')}</div>
        <strong class="pd-level">${r.level}%</strong>${fieldRange('level','主灯亮度',r.level,1,100)}
      </div>
      <div class="pd-box"><div class="pd-between"><b>灯光颜色</b><small>${lampNames[r.hue]}</small></div>
        <div class="lamp-colors">${lighting.map((c,i)=>control('hue',i,'<i style="background:'+c+'">'+(i===r.hue?ic('Check'):'')+'</i>','',lampNames[i],i===r.hue)).join('')}</div></div>
      ${[['fan','Wind','循环扇'],['auto','Moon','睡眠定时']].map(([key,glyph,name])=>
        control(key,'',ic(glyph)+'<span>'+name+'<small>'+(r[key]?(key==='auto'?remainingLight(r)+' 秒后熄灯':'送风中'):'关闭')+'</small></span><i></i>','pd-box device-switch',name,r[key])).join('')}</div>
    </div>`;
  },
  act(s,op,k){
    const r=s.rooms[s.room];
    if(op==='room')s.room=+k;
    if(op==='power'){r.power=!r.power;r.auto=false}
    if(op==='fan')r.fan=!r.fan;
    if(op==='auto'){
      r.auto=!r.auto;
      if(r.auto){r.power=true;r.until=Date.now()+30000}
    }
    if(op==='hue'){r.hue=+k;r.power=true}
  },
  mount(s,root){
    const room=s.rooms[s.room];
    if(!room.auto)return;
    const timer=setInterval(()=>{
      updateLight(room);
      if(!room.auto){updateProduct();return}
      $('[data-op=auto] small',root).textContent=remainingLight(room)+' 秒后熄灯';
    },250);
    return ()=>clearInterval(timer)
  },
  input(s,field,v,root){
    const room=s.rooms[s.room];room.level=+v;
    $('.pd-level',root).textContent=v+'%';
    $('.pd-lamp',root).style.setProperty('--power',room.power?v/100:0);
  }
});
const rounds=[
  ['哪种风格常用粗黑边和硬投影？',['玻璃拟态','新粗野主义','日式侘寂'],1,'新粗野主义用实线轮廓与不模糊的投影，把元素从背景中抬起。'],
  ['要让用户快速比较多行价格，优先用什么？',['表格','瀑布流','横向轮播'],0,'统一的列宽和数字对齐让用户可以沿同一条轴比较数值。'],
  ['使用半透明面板时，需要特别检查什么？',['图标的数量','插画的主题','文字与背景的对比度'],2,'透过面板的图像会变化，应在最亮和最暗的背景上都检查文字。'],
  ['哪一种反馈方便撤回刚刚的删除操作？',['空状态','撤销提示','进度环'],1,'在一段时间内提供清楚的撤销入口，可以让用户主动纠正误操作。']
];
product('quiz',{
  create:()=>({n:0,start:0,answers:[]}),
  render(s){
    const question=i=>rounds[(s.start+i)%rounds.length];
    const row=s.n<rounds.length&&question(s.n),score=s.answers.filter((v,i)=>v===question(i)[2]).length,ans=s.answers[s.n];
    const top=headbar('设计小课','GraduationCap',control('restart','',ic('RotateCcw')+' 重来','pd-plain'));
    if(!row)return top+`<div class="pd-empty">${ic('Trophy')}<h2>答对 ${score} / ${rounds.length} 题</h2><p>${score===rounds.length?'全部答对了。':'回顾题目，看看每种方案的选择依据。'}</p>${control('restart','','再练一次','pd-primary')}</div>`;
    return top+`<div class="pd-quiz"><div class="pd-quiz-art"><div>${smile()}</div><b>${padNumber(s.n+1)} / ${padNumber(rounds.length)}</b></div>
      <div class="pd-stack"><div class="pd-quiz-progress">${rounds.map((_,i)=>'<i class="'+(i<=s.n?'lit':'')+'"></i>').join('')}</div><h3>${row[0]}</h3>
      ${row[1].map((text,i)=>control('answer',i,'<b>'+['A','B','C'][i]+'</b><span>'+text+'</span>'+(ans==null?'':i===row[2]?ic('Check'):i===ans?ic('X'):''),'pd-box quiz-option','',ans===i,ans!=null)).join('')}
      ${ans==null?'':`<p role="status"><b>${ans===row[2]?'答对了！':'再看一下。'}</b>${row[3]}</p>${control('next','',(s.n===3?'查看结果':'下一题')+ic('ArrowRight'),'pd-primary')}`}
      </div></div>`;
  },
  act(s,op,k){
    if(op==='restart'){s.n=0;s.answers=[]}
    if(op==='answer'&&s.answers[s.n]==null){s.answers.push(+k);return 'next/'}
    if(op==='next'){s.n++;return s.n<rounds.length?'answer/0':'restart/'}
  }
});
