// Gallery controls use the studio's fixtures and values, with state held by this card.
const lightScenes={
  m3:[['阅读',85,2],['夜灯',15,0]],
  wellness:[['清晨',80,3],['入眠',20,1]],
  solar:[['日出',35,0],['正午',100,2],['日落',15,0]],
  vision:[['观影',25,1],['专注',95,2]]
};
function jellyLamp(n,room){
  const level=room.power?room.level:0;
  const power=btn('','preview','轻按开关灯，左右拖动或按方向键调亮度','mc-hit mc-go',room.power);
  const cord=btn('','hue','拉珠换灯色，当前'+lampNames[room.hue],'mc-cord');
  const reading=btn(ic('Sun')+'<strong>'+level+'%</strong>','brightness','切换亮度档位，当前 '+level+'%');
  const change=coverEdition(roomNames[n],'next','切换房间，当前为'+roomNames[n],'mc-change');
  return `<div ${lampStage(room,'mc-lamp mc-jelly')}>
    <div class="mc-bright">${reading}${change}</div>
    <div class="lamp-model"><i></i><span></span>${power}${cord}</div>
  </div>`;
}
// Keep the lamp under the pointer until release. A cancelled scroll restores
// the previous power state as well as the brightness remembered while off.
const jellyDimmer=dragStudy({
  target:'#gallery .mc-jelly .mc-hit',
  move(api,d){
    if(!d.room){
      if(Math.abs(d.px)<Math.abs(d.py))return;
      d.room=coverRoom(api.s,previewIndex(byId.get('jelly'),api.s.n));
      d.level=d.room.level;
      d.power=d.room.power;
    }
    const value=Math.round((d.power?d.level:0)+2*d.dx);
    setCoverLight(api,d.room,Math.max(0,Math.min(100,value)));
  },
  finish(api,d,cancel){
    if(cancel&&d.room){
      d.room.level=d.level;
      setCoverLight(api,d.room,d.power?d.level:0);
    }
  }
}).on;
function coverLight(id,n,room){
  const level=room.power?room.level:0,hue=lampNames[room.hue];
  const brightness=btn('<strong>'+level+'%</strong>','brightness','切换亮度档位，当前 '+level+'%');
  const dot='<i></i>',tint=label=>btn(dot+label,'hue','切换灯色，当前'+hue,'mc-lamp-color');
  const style=`style="--lamp:${lighting[room.hue]};--lit:${level}%"`;
  const rotary=['german','industrial','skeuo-dark','retro-digital'].includes(id);
  if(rotary){
    const preset=id==='german'?btn('归位','reset-dial','恢复这个房间的初始灯光','mc-setting'):
      id==='industrial'?btn('强光','boost','调至全亮，再按恢复','mc-setting'):
      id==='retro-digital'?btn('夜灯','night','调至夜间亮度，再按恢复','mc-setting'):'';
    return `<div class="mc-dimmer-panel" ${style}>
      <div class="mc-bright">${tint('')}${brightness}${preset}</div>
      <span class="lamp-dimmer" aria-hidden="true" style="--turn:${level*2.8}deg"><i></i><b></b></span>
      ${coverRange('light',roomNames[n]+'灯光亮度',100,level,level+'%')}</div>`;
  }
  const settings=lightScenes[id];
  const shortcut=settings?.map(([label,value,tone],i)=>
    btn(label,'lighting-'+i,label+'，亮度 '+value+'%','',level===value&&room.hue===tone)).join('');
  const fan=btn(ic('Wind')+(room.fan?'送风中':'循环扇')+'<i></i>','fan','循环扇','mc-fan',room.fan);
  const step=delta=>btn(ic(delta>0?'Plus':'Minus'),delta>0?'brighter':'dimmer',delta>0?'调亮一档':'调暗一档');
  if(['liquid','vision','wellness','moments'].includes(id)){
    return `<div class="mc-round" ${style}><div class="mc-bright">${tint('')}${brightness}</div>
      ${shortcut?'<div class="mc-presets">'+shortcut+'</div>':''}</div>`;
  }
  const switches=['pixel8','moments-light'].includes(id)?step(-1)+step(1):shortcut||fan;
  return `<div class="mc-switches" ${style}><div class="mc-bright">${brightness}
      <div class="mc-levels">${fills(4,i=>btn('<i></i>','level-'+i,'亮度 '+(i+1)*25+'%','',level===(i+1)*25))}</div></div>
    <div class="mc-modes">${tint(hue)}<div class="mc-presets">${switches}</div></div></div>`;
}
function changeLight(room,id,act,n){
  if(act==='reset-dial'){Object.assign(room,roomPreset(n));return}
  if(act==='fan'){room.fan=!room.fan;return}
  if(act==='preview'){room.power=!room.power;return}
  if(act==='hue'){room.hue=(room.hue+1)%lighting.length;room.power=true;return}
  const level=room.power?room.level:0;
  let value;
  if(act==='brightness')value=nextLevel(level,[25,50,75,100]);
  else if(act==='boost'||act==='night'){
    const target=act==='boost'?100:10;
    if(level===target){
      const {power,level:restored}=room.previous??roomPreset(n);
      room.power=power;room.level=restored;delete room.previous;
      return;
    }
    room.previous={power:room.power,level:room.level};
    value=target;
  }
  else if(act.startsWith('level-'))value=(Number(act.slice(6))+1)*25;
  else if(act.startsWith('lighting-'))[,value,room.hue]=lightScenes[id][+act.slice(9)];
  else if(act==='brighter'||act==='dimmer'){
    const step=id==='pixel8'?10:5;
    value=Math.max(0,Math.min(100,level+(act==='brighter'?step:-step)));
  }else return false;
  room.power=!!value;
  if(value)room.level=value;
}

// All summaries, transactions and dates come from the same ledger, including when masked.
function coverWallet(item,account,state){
  const {total,entries,net,suffix}=account,{hidden,active,local:s={}}=state;
  const amount=v=>'¥'+(hidden?'••••':numeric(v));
  const transfer=v=>(hidden?'':v<0?'−':'+')+amount(Math.abs(v));
  const id=item.id,row=entries[s.entry||0];
  if(active){
    return `<div class="mc-ledger">
      ${coverEdition(`<b>${ic(row.icon)} ${row.label}</b><time>06.${padNumber(row.date)}</time>`,'preview','返回卡面','mc-go')}
      ${coverEdition(`<strong>${transfer(row.value)}</strong><small>余额　${amount(row.before)} → ${amount(row.after)}</small>`,'entry','上一笔账单')}</div>`;
  }
  const legend=id==='alipay'?'可用余额':id==='revolut'?'账户余额':'••••　••••　'+suffix;
  const face=coverEdition(`<strong>${amount(total)}</strong><small>${legend}</small>`,'preview','翻看账单','mc-go');
  const privacy=btn(ic(hidden?'EyeOff':'Eye'),'hide',hidden?'显示金额':'隐藏金额','mc-privacy');
  const card=`<div class="mc-wallet">${face}${privacy}</div>`;
  const recent=entries.slice(0,2).map(r=>btn(
    `${ic(r.icon)}<span>${r.label}</span><b>${transfer(r.value)}</b>`,'bill-'+r.id,'','mc-bill')).join('');
  if(id==='stripe'||id==='glass-dark'){
    return `<div class="mc-accounts">${card}<div class="mc-recent"><b>最近交易</b>${recent}</div></div>`;
  }
  if(id==='revolut'){
    const line=hidden?ic('LockKeyhole'):metricSparkline([account.opening,...entries.map(e=>e.after).reverse()]);
    const peek=`<span>06.${padNumber(row.date)}　${amount(row.after)}</span>${line}${ic('ChevronLeft')}`;
    return card+btn(peek,'entry','查看前一笔交易后的余额','mc-history');
  }
  const income=entries.reduce((sum,r)=>sum+Math.max(0,r.value),0);
  const metrics=[['收入',income],['支出',income-net],['结余',net]];
  if(id==='bloom-glass'){
    const [label,value]=metrics[s.metric||0];
    const segments=hidden?'':`<i style="--share:${value/income*100}%"></i>`;
    return card+btn(`本月${label}${segments}<b>${amount(value)}</b>${ic('ChevronsUpDown')}`,'breakdown','切换收入、支出和结余','mc-share');
  }
  return card+`<div class="mc-balance">${metrics.slice(0,2).map(([label,value],i)=>{
    const match=entries.find(e=>i?e.value<0:e.value>0);
    const summary=`<span>${label}</span><b>${amount(value)}</b>`;
    return match?btn(summary+ic('ChevronRight'),'bill-'+match.id,'查看最近一笔'+label):'<span>'+summary+'</span>';
  }).join('')}</div>`;
}

// A report can lead with a comparison, a selected day, or a table of recent dates.
function coverMetrics(item,n,s,vals){
  const id=item.id,index=s.day??vals.length-1;
  if(s.table||['dense','midnight','finance-terminal','command-ui'].includes(id)){
    const start=vals.length-(s.earlier?6:3);
    const days=[start,start+1,start+2];
    if(s.rank)days.sort((a,b)=>vals[b]-vals[a]);
    const rows=days.map(day=>{
      const delta=vals[day]/vals[day-1]-1;
      const diff=Math.abs(vals[day]-vals[day-1]);
      const amount=s.units?(n===2?diff.toFixed(1)+' 点':numeric(diff)):(Math.abs(delta)*100).toFixed(1)+'%';
      const bar=coverQuote(id,vals,day);
      return btn(`<span>${reportDate(vals.length,day)}</span>${bar}<b>${toMetric(n,vals[day])}</b>
        <span data-direction="${delta>0?'up':'down'}">${ic(delta>0?'ArrowUp':'ArrowDown')}${amount}</span>`,
        'day-'+day,'查看'+chartCaption(day,n,vals),'',s.day===day);
    }).join('');
    return `<div class="mc-quotes">${rows}</div>`;
  }
  const bounds=['ant','geist','hud','darktech','polaris','stripe-fin'].includes(id);
  const tabs=['pro-dark','carbon','trust','swiss-grid','linear-eng','salesforce'].includes(id);
  let tools='';
  if(bounds){
    const point=(label,value)=>{
      const day=vals.indexOf(value);
      return btn(`${label}<b>${toMetric(n,value)}</b>`,'day-'+day,'定位'+label+'，'+chartCaption(day,n,vals),'',s.day===day);
    };
    tools=`<div class="mc-extremes">${point('最低',Math.min(...vals))}
      ${btn('日均<b>'+toMetric(n,dailyMean(vals))+'</b>','mean','日均参考线','',!!s.mean)}
      ${point('最高',Math.max(...vals))}</div>`;
  }else if(tabs){
    tools=`<div class="mc-metrics">${measures.map((label,i)=>{
      const data=series(vals.length===7?0:1,i);
      const graph=['linear-eng','salesforce','pro-dark'].includes(id)?metricSparkline(data):'';
      return btn(label+graph,coverPick(item,i),'显示'+label,'',n===i);
    }).join('')}</div>`;
  }
  const bars=s.bars??barPreview(item,n);
  const graph=coverPlot(item,vals,index,bars,s.mean);
  return `<div class="mc-chart${s.grid?' show-grid':''}">${tools}<div class="mc-plot">${graph}${coverRange('day','选择日期查看'+measures[n],vals.length-1,index,chartCaption(index,n,vals))}</div></div>`;
}
function coverMetricTitle(id,n,s){
  const tool=(text,action,label,on)=>btn(text,action,label,'mc-order',on);
  switch(id){
    case 'dense':return tool((s.rank?'按数值':'按日期')+ic('ArrowDownUp'),'rank','切换最近三天的排序方式',!!s.rank);
    case 'midnight':return tool(s.earlier?'最近三天 ›':'‹ 前三天','earlier','切换最近两组三天的记录',!!s.earlier);
    case 'finance-terminal':return tool((s.units?'增减量':'涨跌幅')+ic('ArrowDownUp'),'units','切换增减量与涨跌幅',!!s.units);
    case 'stripe-fin':case 'command-ui':return tool(ic('TrendingUp')+'看异动','largest-change','定位变动幅度最大的一天');
    case 'polaris':case 'carbon':return tool(s.table?ic('ChartColumn')+'看图表':ic('List')+'看明细','table','切换近三天明细和图表',!!s.table);
    case 'hud':case 'linear-eng':return tool(ic('ChevronLeft')+'前一天','previous-day','向前逐日查看数值');
    case 'swiss-grid':return tool(ic('Grid3X3')+(s.grid?'收起网格':'显示网格'),'grid','切换图表对齐网格',!!s.grid);
    case 'pro-dark':return tool(ic('ChartSpline')+(s.mean?'隐藏日均线':'日均线'),'mean','切换日均参考线',!!s.mean);
    case 'salesforce':return tool(s.day!=null?'区间汇总':'最新一天','latest','查看最新一天和区间汇总');
  }
  const bars=s.bars??barPreview(byId.get(id),n);
  const line=id==='geist'?'棒棒糖图':id==='darktech'?'阶梯图':'折线图';
  return btn(ic(bars?'ChartColumn':'ChartSpline')+(bars?'柱状图':line),'chart','切换为'+(bars?line:'柱状图'),'mc-order');
}

function changeMetricDay(id,s,act,vals){
  if(act==='table'||act==='earlier'){
    s[act]=!s[act];
    delete s.day;
  }else if(act==='latest'){
    if(s.day!=null)delete s.day;
    else s.day=vals.length-1;
  }else if(act==='previous-day'){
    s.day=(s.day??vals.length-1)-1;
    if(s.day<0)s.day=vals.length-1;
  }else{
    const start=id==='command-ui'?vals.length-3:1;
    const delta=i=>Math.abs(vals[i]/vals[i-1]-1);
    let peak=start;
    for(let i=start+1;i<vals.length;i++)if(delta(i)>delta(peak))peak=i;
    if(s.day===peak)delete s.day;
    else s.day=peak;
  }
}

function coverTasks(id,shown,state){
  const s=state.local||{},phase=t=>state.phases?.[t.id]??t.status;
  const group=i=>shown.filter(t=>phase(t)===i);
  const done=group(2).length;
  const change=(task,content)=>{
    const k=phase(task);
    const label=id==='primer'?(k===2?'重新打开':'关闭')+task.title:'切换任务状态，'+task.title+'，'+statusNames[k];
    return `<button type="button" data-act="phase-${task.id}" data-preview-task="${task.id}" data-phase="${k}"
      aria-label="${label}">${content}</button>`;
  };
  const rows=shown.map(task=>{
    const status=phase(task);
    if(id==='primer')return change(task,ic(status===2?'CircleCheck':'CircleDot')+'<em>#'+(100+task.id)+'</em><b>'+task.title+'</b><span>'+(status===2?'已关闭':'开放中')+'</span>');
    return change(task,ic(['Circle','CircleDot','CircleCheck'][status])+'<b>'+task.title+'</b><span>'+statusNames[status]+'</span>');
  }).join('');
  let list=rows,tool='';
  if(id==='atlassian'){
    list=`<div class="mc-lanes">${statusNames.map((label,i)=>{
      const tasks=group(i);
      const card=t=>change(t,`<b>${t.title}</b><small>#${100+t.id}<em>${t.group}</em></small>`);
      return `<div><b>${label}　${tasks.length}</b>${tasks.map(card).join('')}</div>`;
    }).join('')}</div>`;
  }else if(id==='fluent2'){
    const task=shown[s.task||0];
    const index=shown.map((t,i)=>btn(t.title,'select-task-'+i,'','',task===t)).join('');
    const status=phase(task);
    list=`<div class="mc-task-split"><div>${index}</div><div><small>#${100+task.id}　/　${task.group}</small>
      <b>${task.title}</b>${change(task,statusNames[status]+ic('ArrowRight'))}</div></div>`;
  }else if(id==='saas'){
    tool=btn(ic(s.list?'LayoutGrid':'List'), 'task-layout',s.list?'切换为卡片':'切换为列表');
  }else if(id==='ding'){
    tool=btn(s.previous?'撤回':'全部完成','finish-tasks');
  }else if(id==='feishu'){
    list=`<div class="mc-task-counts">${statusNames.map((v,i)=>'<span>'+v+' '+group(i).length+'</span>').join('')}</div>`+rows;
  }
  const arc=id==='linear'?` style="--done:${done/3*100}%;--started:${(done+group(1).length)/3*100}%"`:'';
  const summary=id==='linear'?`<span>${group(1).length} 进行中</span><span>${done} 已完成</span>`:`${done}/3 完成`;
  const progress=`<progress value="${done}" max="3" aria-label="本组进度"></progress><output>${summary}</output>`;
  return `<div class="mc-tasks${s.list?' mc-rows':''}">${list}<div class="mc-task-foot"${arc}>
    ${coverEdition(progress,'prev',id==='linear'?group(1).length+' 项进行中，'+done+' 项已完成，上一组任务':'上一组任务','mc-go')}${tool}</div></div>`;
}

function coverRoute(item,n,s){
  const id=item.id,leg=s.leg??-1,step=leg>=0,mode=s.mode??(id==='uber'?2:1);
  const [title,,distance,minutes]=guides[n];
  const duration=step?routeTimings({to:n,mode})[leg].duration:minutes[mode];
  const line=(step?(leg+1)+'/3 · '+numeric(routeLegs[n][leg][0])+' m':distance)+' · '+transit[mode]+' '+duration+' 分钟';
  const stop=step?routeSteps[n][leg]:title;
  const map=routeMap(n,mode,leg,item.design.treatment);
  const navigate=btn(map,'leg',leg===2?'看全程':step?'下一段路':'沿路线出发','mc-map');
  let options='';
  if(id==='uber'){
    const icons=[ic('Footprints'),ic('Bike'),ic('Car')];
    options=transit.map((name,i)=>btn(icons[i]+name+'<b>'+minutes[i]+' 分</b>','travel-'+i,'选择'+name,'',i===mode)).join('');
  }else if(id==='meituan'){
    options=guides.map(([name,,dist],i)=>btn(name+'<b>'+dist+'</b>',coverPick(item,i),'前往'+name,'',i===n)).join('');
  }else if(id==='cyber-grid'){
    options=routeLegs[n].map(([dist],i)=>btn('0'+(i+1)+'<b>'+dist+' m</b>','leg-'+i,routeSteps[n][i],'',i===leg)).join('');
  }
  const controls=options?'<div class="mc-route-options">'+options+'</div>':
    id==='deepsea'?btn(ic('Map')+'路名','labels','显示路名','mc-streets',!!s.labels):
    btn(ic('Navigation')+(step?'看全程':'开始导航'),'start-route','','mc-streets',step);
  const change=coverEdition('<strong>'+stop+'</strong>','next','切换目的地，当前为'+title,'mc-change');
  const modeButton=coverEdition('<small>'+line+'</small>','preview','切换为'+transit[(mode+1)%transit.length],'mc-go');
  return navigate+controls+'<div class="mc-travel">'+change+modeButton+'</div>';
}

function coverLesson(item,n,state){
  const s=state.local||{},id=item.id;
  const [question,options,answer,why]=rounds[n],done=s.answer!=null,correct=s.answer===answer;
  const count=Object.values(state.solved||{}).filter(Boolean).length;
  const status=id==='neon-arcade'?'得分 '+count*100:id==='duo'?'已掌握 '+count+' 题':'设计小课';
  const progress=rounds.map((_,i)=>btn(padNumber(i+1),coverPick(item,i),'切换到第'+(i+1)+'题',
    state.solved?.[i]?'solved':'',n===i)).join('');
  const order=padNumber(n+1)+' / '+padNumber(rounds.length);
  const head=`<div class="mc-top"><b>${ic('GraduationCap')}${status}</b>
    ${id==='corporate-flat'||id==='neon-arcade'?'<div class="mc-rounds">'+progress+'</div>':''}
    ${coverEdition(order,'next','下一题','mc-change')}</div>`;
  if(state.active&&!done){
    const answers=options.map((choice,i)=>btn('<b>'+'ABC'[i]+'</b>'+choice,'answer-'+i)).join('');
    return head+`<div class="mc-question">${coverEdition('<b>'+question+'</b>','preview','返回课程','mc-go')}${answers}</div>`;
  }
  const theme=['认识风格','巧用布局','文字与背景','撤销与反馈'][n];
  const prompt=id==='neon-arcade'?'开始挑战':id==='playful'?'翻开题卡':id==='duo'?'开始练习':'试一题';
  const label=done?correct?'下一题':'再试一次':prompt;
  const type=done?`<b>${correct?'答对了':'答案是'+options[answer]}</b><span class="mc-quote">${why}</span>`:
    `<strong>${theme}</strong>`;
  const art=quizArt(id,n,done?correct?'win':'think':'');
  return head+btn(`<span>${type}<span class="mc-begin">${label} ${ic('ArrowRight')}</span></span>${art}`,
    'preview',done?(correct?'答对了':'答案是'+options[answer])+'。'+why+' '+label:label+'，'+theme,'mc-learn mc-go mc-inline');
}
