// Gallery controls use the studio's fixtures and values, with state held by this card.
const lightScenes={
  m3:[['阅读',85,2],['夜灯',15,0]],
  solar:[['日出',35,0],['正午',100,2],['日落',15,0]],
  vision:[['观影',25,1],['专注',95,2],['会客',90,0]]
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
  const rotary=['german','skeuo-dark'].includes(id);
  if(rotary){
    const preset=id==='german'?btn('归位','reset-dial','恢复这个房间的初始灯光','mc-setting'):'';
    return `<div class="mc-dimmer-panel" ${style}>
      <div class="mc-bright">${tint('')}${brightness}${preset}</div>
      <span class="lamp-dimmer" aria-hidden="true" style="--turn:${level*2.8}deg"><i></i><b></b></span>
      ${coverRange('light',id==='skeuo-dark'?cueLabel(n+1)+'预演亮度':roomNames[n]+'灯光亮度',100,level,level+'%')}</div>`;
  }
  const settings=lightScenes[id];
  const shortcut=settings?.map(([label,value,tone],i)=>
    btn(label,'lighting-'+i,label+'，亮度 '+value+'%','',(id==='vision'||level===value)&&room.hue===tone)).join('');
  const fan=btn(ic('Wind')+(room.fan?'送风中':'循环扇')+'<i></i>','fan','循环扇','mc-fan',room.fan);
  if(id==='apple'){
    const steps=fills(4,i=>btn('','level-'+i,'亮度 '+(i+1)*25+'%','',level===(i+1)*25));
    return `<div class="mc-homekit" ${style}>
      <div class="mc-accessories">${tint(hue)}${fan}</div>
      <div class="mc-bright">${brightness}<div class="mc-vertical">${steps}${ic('Sun')}</div></div></div>`;
  }
  if(id==='vision'){
    const [name,x,y]=instances.get(id).spots[n];
    const power=btn('<i></i>','preview',name+'灯光开关','mc-hit mc-go',room.power);
    const next=coverEdition(name+' ﹀','next','切换灯位，当前'+name,'mc-change');
    return `<div class="mc-vision" ${style}>
      <div ${lampStage(room,'mc-lamp')}><div class="vision-pin" style="left:${x}%;top:${y}%">${power}</div></div>
      <div class="mc-orbit">${next}<div class="mc-bright">${tint('')}${brightness}</div>
        <div class="mc-presets">${shortcut}</div></div></div>`;
  }
  if(id==='liquid'){
    return `<div class="mc-round" ${style}><div class="mc-bright">${tint('')}${brightness}</div>
      ${shortcut?'<div class="mc-presets">'+shortcut+'</div>':''}</div>`;
  }
  const switches=shortcut||fan;
  return `<div class="mc-switches" ${style}><div class="mc-bright">${brightness}
      <div class="mc-levels">${fills(4,i=>btn('<i></i>','level-'+i,'亮度 '+(i+1)*25+'%','',level===(i+1)*25))}</div></div>
    <div class="mc-modes">${tint(hue)}<div class="mc-presets">${switches}</div></div></div>`;
}
function changeLight(room,id,act,n){
  if(act==='reset-dial'){Object.assign(room,roomPreset(n));return}
  if(act==='fan'){room.fan=!room.fan;return}
  if(act==='preview'){room.power=!room.power;return}
  if(act==='hue'){room.hue=(room.hue+1)%(id==='vision'?lightScenes.vision.length:lighting.length);room.power=true;return}
  const level=room.power?room.level:0;
  let value;
  if(act==='brightness')value=nextLevel(level,[25,50,75,100]);
  else if(act.startsWith('level-'))value=(Number(act.slice(6))+1)*25;
  else if(act.startsWith('lighting-'))[,value,room.hue]=lightScenes[id][+act.slice(9)];
  else if(act==='brighter'||act==='dimmer'){
    value=Math.max(0,Math.min(100,level+(act==='brighter'?10:-10)));
  }else return false;
  room.power=!!value;
  if(value)room.level=value;
}

function pocketCover(n){
  const game=pocketGames[n],done=instanceState('pixel8').cards[n].done;
  const label=`${game.title}，已通关 ${done} 关，换下一张卡带`;
  return `<div class="pocket-label">
    ${btn(pocketPicture(n),'sleeve',label,'mc-change mc-go')}
    <div class="pocket-strip">
      ${pocketLogo}
      <strong>${game.title}</strong>
      <span>${done===10?'全关完成':'第 '+pocketPad(done+1)+' 关'}</span>
      ${pocketMeter(done)}
      <div>${btn('<i></i>','prev','上一张卡带')}${btn('<i></i>','next','下一张卡带')}</div>
    </div>
  </div>`;
}
// Closing a game refreshes the visible label without changing the shared home scene.
function syncPocketCover(s){
  const view=$('#gallery .sample.live[data-scene=pixel8]');
  const api=view&&activity.get(view);
  if(api){api.step(s.i);api.redraw();changedCover(api.s)}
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
  const legend=id==='stripe'?'可用余额':'••••　••••　'+suffix;
  const face=coverEdition(`<strong>${amount(total)}</strong><small>${legend}</small>`,'preview','翻看账单','mc-go');
  const privacy=btn(ic(hidden?'EyeOff':'Eye'),'hide',hidden?'显示金额':'隐藏金额','mc-privacy');
  const card=`<div class="mc-wallet">${face}${privacy}</div>`;
  if(id==='stripe'){
    const payments=entries.slice(0,2).map(r=>btn(
      `<span>${r.label}</span><b>${transfer(r.value)}</b><em>已完成 ✓</em>`,'bill-'+r.id,'','mc-bill')).join('');
    return `<div class="mc-payments">${card}<div>${payments}</div></div>`;
  }
  const income=entries.reduce((sum,r)=>sum+Math.max(0,r.value),0);
  const metrics=[['收入',income],['支出',income-net],['结余',net]];
  if(id==='alipay'){
    const switchIcon=sv('24 24','<g stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9H22M5 15H11"/></g>');
    const accountKey=coverEdition(switchIcon+'银行卡','next','切换银行卡，当前尾号 '+suffix,'mc-change');
    const actions=metrics.slice(0,2).map(([label],i)=>{
      const match=entries.find(e=>i?e.value<0:e.value>0);
      return match?btn(ic(i?'ArrowUpRight':'ArrowDown')+label,'bill-'+match.id,'查看最近一笔'+label):'';
    }).join('');
    const ledger=coverEdition(ic('ListChecks')+'账单','preview','翻看账单','mc-go');
    return `<div class="mc-pay">${ledger}${actions}${accountKey}</div>
      <div class="mc-wallet mc-balance-card">${privacy}<span>${account.name}账户余额（元）</span>
      <strong>${amount(total)}</strong><small>尾号 ${suffix}</small></div>`;
  }
  return card+`<div class="mc-balance">${metrics.slice(0,2).map(([label,value],i)=>{
    const match=entries.find(e=>i?e.value<0:e.value>0);
    const summary=`<span>${label}</span><b>${amount(value)}</b>`;
    return match?btn(summary+ic('ChevronRight'),'bill-'+match.id,'查看最近一笔'+label):'<span>'+summary+'</span>';
  }).join('')}</div>`;
}

// The five columns and the guide share one run order, failure stage and repair state.
function buildSnapshot(state){
  const view=instances.get('linear-eng'),done=instanceState('linear-eng').done;
  const runs=view.runs.map((branch,i)=>{
    const failure=view.failure(i,done),phase=failure?.phase;
    const label=failure?['准备','编译','布局'][phase]+'失败':'构建通过';
    return {number:'#'+(418-i),branch,phase,label,note:failure?.issue||(done.includes(i)?'重试成功，全部检查通过':'依赖、样式与布局检查通过')};
  });
  const index=(state.n+1)%runs.length,run=runs[index];
  const bad=runs.filter(r=>r.phase!=null).length,date='06.'+(30-index);
  const label=date+' '+run.number+' '+run.branch+'，'+run.label+'，'+run.note;
  const summary=state.active;
  const title=summary?'近 5 次 · studio / web':date+' · studio / web';
  const line=summary?(runs.length-bad)+' / 5 通过':run.number;
  const status=summary?(bad?bad+' 次失败':'全部通过'):run.label;
  const note=summary?(bad?runs.filter(r=>r.phase!=null).map(r=>r.number+' '+r.label).join('　'):'五轮检查均已通过'):run.note;
  const info=`<b>${line}</b><code>${summary?'':run.branch}</code><em>${status}</em>`;
  const cells=runs.map(({number,phase},k)=>`<span class="build-column${!summary&&k===index?' selected':''}${phase!=null?' failed':''}">
    <b>${number}</b>${fills(3,j=>j===phase?'<i class="failed-step">×</i>':j>phase?'<i>–</i>':'<i class="passed-step"></i>')}</span>`).join('');
  return {title,info,cells,label,note,index,failed:summary?!!bad:run.phase!=null};
}
function buildCover(state){
  const {title,info,cells,label,note,index,failed}=buildSnapshot(state);
  const head=coverEdition('构建记录<span>'+title+'</span>','next','下一轮构建，当前为'+label,'mc-change');
  const detail=coverEdition(info,'preview',state.active?'查看所选构建':'回到区间汇总','mc-go');
  return `<div class="build-cover" data-error="${failed}">
    ${head}${detail}
    <div class="build-matrix">
      <span class="build-steps"><i></i>准备<span>编译</span><span>布局</span></span>
      <div class="build-runs"><div aria-hidden="true">${cells}</div>
        ${coverRange('day','选择构建记录',4,4-index,label)}</div>
    </div>
    <output>${note}</output>
  </div>`;
}
function scrubBuild(api,range){
  // Leave the native input mounted so dragging across columns retains pointer capture.
  api.step((8-Number(range.value))%5);
  api.s.active=false;
  const {title,info,cells,label,note,failed}=buildSnapshot(api.s);
  api.find('.build-cover').dataset.error=failed;
  api.find('.mc-change span').textContent=title;
  api.find('.mc-change').setAttribute('aria-label','下一轮构建，当前为'+label);
  api.find('.mc-go').innerHTML=info;
  api.find('.mc-go').setAttribute('aria-label','回到区间汇总');
  api.find('.build-runs>div').innerHTML=cells;
  api.find('output').textContent=note;
  range.setAttribute('aria-valuetext',label);
}
function pulseCoverRange(state){
  const records=instances.get('midnight').records().slice(state.active?0:7);
  const block=state.local?.block||0,start=Math.max(0,records.length-3*(block+1));
  const visible=records.slice(start,start+3),selected=visible.findIndex(record=>record.key===state.local?.eventKey);
  return {visible,start,index:selected<0?2:selected,count:records.length,block};
}
function pulseCover(state){
  const {visible,start,index,count,block}=pulseCoverRange(state);
  const {label,code,peak,time}=visible[index],first=block===Math.ceil(count/3)-1;
  const prev=btn(first?'最近三天 ›':'‹ 更早记录','earlier',first?'回到最近三天':'查看更早的心跳记录','mc-order');
  const next=coverEdition('服务心跳　'+(index+1)+' / 3','next','切至下一项','mc-change');
  const value=btn('<strong>'+peak+' ms</strong><span>'+label+' '+time+' · '+code+'<br>近 '+count+' 天 · 峰值</span>',
    'preview',label+' '+time+' '+code+' 峰值 '+peak+' 毫秒，切换至近 '+(state.active?7:14)+' 天','mc-go mc-inline');
  const rows=visible.map((record,i)=>{
    const ticks=fills(16,j=>'<i'+(j+44===record.minute?' class="miss"':'')+'></i>');
    return btn('<span>'+record.label+'</span><b>'+record.code+'</b><em class="heartbeats">'+ticks+'</em>',
      'day-'+(start+i),record.label+' '+record.time+' '+record.code+' 超时 '+record.peak+' ms','',index===i);
  }).join('');
  return '<div class="mc-top">'+prev+next+'</div><div class="mc-data">'+value+'</div><div class="mc-quotes">'+rows+'</div>';
}
function changePulseCover(api,act){
  const state=api.s,s=state.local;
  if(act==='preview'){state.active=!state.active;s.block=0}
  const {count,block,index,start,visible}=pulseCoverRange(state);
  if(act==='earlier')s.block=(block+1)%Math.ceil(count/3);
  const target=act==='earlier'?pulseCoverRange(state).visible[2]:
    act.startsWith('day-')?visible[Number(act.slice(4))-start]:
    act==='next'?visible[(index+1)%3]:visible[index];
  s.eventKey=target.key;
  api.step((pulseCoverRange(state).index+1)%3);
  api.redraw(act);
}
function coverMetricTabs(item,n,s){
  const tabs=measures.map((label,i)=>{
    const act=i===(n+1)%measures.length?'next':coverPick(item,i);
    return btn(label,act,'显示'+label,'',n===i);
  }).join('');
  return `<div class="mc-top"><div class="mc-metrics">${tabs}</div>${coverMetricTitle(item.id,n,s)}</div>`;
}
function coverMetrics(item,n,s,vals){
  const id=item.id,index=s.day??vals.length-1;
  if(id==='finance-terminal'){
    const start=vals.length-3;
    const days=[start,start+1,start+2];
    const rows=days.map((day,i)=>{
      const [symbol,value,delta,line,date]=tradingRows[i];
      const amount=(delta>0?'+':'')+(s.units?delta.toFixed(2):(100*delta/(value-delta)).toFixed(2)+'%');
      return btn(`<span>${symbol}</span><time datetime="${date.replace('.','-')}">${date}</time>${metricSparkline(line.slice(-vals.length))}<b>${value.toFixed(2)}</b>
        <span data-direction="${delta>0?'up':'down'}">${amount}</span>`,
        'day-'+day,'查看 '+symbol+' '+date+' '+amount,'',i===n);
    }).join('');
    return `<div class="mc-quotes">${rows}</div>`;
  }
  const bounds=id==='darktech';
  let tools='';
  if(bounds){
    const point=(label,value)=>{
      const day=vals.indexOf(value);
      return btn(`${label}<b>${toMetric(n,value)}</b>`,'day-'+day,'定位'+label+'，'+chartCaption(day,n,vals),'',s.day===day);
    };
    tools=`<div class="mc-extremes">${point('最低',Math.min(...vals))}
      ${btn('日均<b>'+toMetric(n,dailyMean(vals))+'</b>','mean','日均参考线','',!!s.mean)}
      ${point('最高',Math.max(...vals))}</div>`;
  }
  const bars=s.bars??barPreview(n);
  const graph=coverPlot(item,vals,index,bars,s.mean);
  return `<div class="mc-chart${s.grid?' show-grid':''}">${tools}<div class="mc-plot">${graph}${coverRange('day','选择日期查看'+reportMeasures(id)[n],vals.length-1,index,chartCaption(index,n,vals))}</div></div>`;
}
function coverMetricTitle(id,n,s){
  const tool=(text,action,label,on)=>btn(text,action,label,'mc-order',on);
  switch(id){
    case 'finance-terminal':return tool((s.units?'增减量':'涨跌幅')+ic('ArrowDownUp'),'units','切换增减量与涨跌幅',!!s.units);
    case 'swiss-grid':return tool(ic('Grid3X3'),'grid','切换图表对齐网格',!!s.grid);
  }
  const bars=s.bars??barPreview(n);
  const line=id==='darktech'?'阶梯图':'折线图';
  return btn(ic(bars?'ChartColumn':'ChartSpline')+(bars?'柱状图':line),'chart','切换为'+(bars?line:'柱状图'),'mc-order');
}

function coverTasks(id,shown,state){
  const labels=['首页层级','导航原型','主题配色','移动端交互','评审记录'];
  if(id==='primer'){
    const issues=['窄屏导航折行','补充页面示例','图标触控范围'].map((title,i)=>({id:i+1,title,status:0,group:i===1?'docs':'bug'}));
    shown=issues.slice(state.n).concat(issues.slice(0,state.n));
  }
  const phase=t=>state.phases?.[t.id]??t.status;
  const change=(task,content,cls='')=>{
    const k=phase(task);
    const action=id==='primer'?(k===2?'重新打开':'关闭'):'切换任务状态';
    return `<button type="button" class="${cls}" data-act="phase-${task.id}" data-preview-task="${task.id}" data-phase="${k}"
      aria-label="${action}，${task.title}，${statusNames[k]}${id==='atlassian'?'，负责人'+issueOwners[state.owners?.[task.id]??issueOwner(task)]:''}">${content}</button>`;
  };
  const task=shown[0],k=phase(task);
  const badge=k=>ic(['Circle','CircleDot','CircleCheck'][k]);
  const next=html=>coverEdition(html,'next','切换任务','mc-change');
  if(id==='atlassian'){
    const lanes=statusNames.map((_,i)=>shown.filter(t=>phase(t)===i));
    const headings=statusNames.map((name,i)=>`<span class="${i===k?'current':''}" data-total="${lanes[i].length}">${name}</span>`).join('');
    const issue=t=>{
      const key='<i></i>DES-'+(38+t.id);
      const owner=state.owners?.[t.id]??issueOwner(t);
      const foot=`<span>${key}${authorBadge(owner)}</span><small>${issueOwners[owner]} · ${t.group}</small>`;
      return change(t,'<b>'+labels[t.id-1]+'</b>'+foot,t===task?'mc-go mc-inline':'mc-inline');
    };
    return `<div class="mc-board">${next(headings)}
      ${lanes.map(rows=>`<div data-total="${rows.length}">${rows.map(issue).join('')}</div>`).join('')}</div>`;
  }
  const list=(style,heading,row)=>`<div class="mc-task-list ${style}">${next(heading)}<div>${shown.map((t,i)=>
    change(t,row(t,labels[t.id-1],phase(t)),i?'mc-inline':'mc-inline mc-go')).join('')}</div></div>`;
  if(id==='linear'){
    const cycle=sv('20 20','<circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="2" stroke-dasharray="13 3 24 3 4 3"/><path d="M10 5a5 5 0 0 1 0 10Z" fill="currentColor"/>');
    return list('mc-cycle',cycle+'本轮任务 <span>Cycle '+(task.id+6)+'</span>',(t,name)=>
      `<i class="mc-priority" data-level="${[1,3,2,1,2][t.id-1]}"></i><span>DES-${38+t.id}</span><i class="mc-state"></i><b>${name}</b>${authorBadge(t.id-1)}`);
  }
  if(id==='feishu'){
    const owner=sv('20 20','<circle cx="10" cy="6" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M3 18a7 6 0 0 1 14 0" stroke="currentColor" stroke-width="1.8"/>');
    return list('mc-sheet',`<b>Ａ 任务</b><b>${owner} 负责人</b><b>◉ 状态</b>`,(t,name,p)=>
      `<b>${name}</b><div>${authorBadge(t.id-1)}${postFeed[t.id-1][0]}</div><span>${statusNames[p]}</span>`);
  }
  if(id==='primer'){
    const open=shown.filter(t=>phase(t)!==2).length;
    return list('mc-issues','ui-kit　'+open+' Open <span>'+ (shown.length-open)+' Closed</span>',(t,name,p)=>
      `${ic(p===2?'CircleCheck':'CircleDot')}<b>${t.title}</b><span>#${163-t.id}</span><em data-tag="${t.group}">${t.group}</em>`);
  }
  return list('','设计计划',(t,name,p)=>badge(p)+'<b>'+name+'</b>');
}

function coverRoute(item,n,s){
  const id=item.id,leg=s.leg??-1,mode=s.mode??(id==='uber'?2:1);
  const [title,,distance,minutes]=guides[n];
  const map=routeMap(n,mode,leg,item.design.treatment);
  const navigate=btn(map,'leg',leg===2?'看全程':leg>=0?'下一段路':'沿路线出发','mc-map mc-go mc-inline');
  const next=coverEdition('<strong>'+title+'</strong>','next','切换目的地，当前为'+title,'mc-change');
  const vehicle=[ic('Footprints'),ic('Bike'),ic('Car')][mode];
  const detail=id==='uber'?coverEdition(vehicle+transit[mode]+' · '+minutes[mode]+' 分','preview','切换为'+transit[(mode+1)%transit.length],'mc-mode'):
    id==='outrun'?'':'<small>'+(leg>=0?routeLegs[n][leg][0]+' m':distance)+'</small>';
  return navigate+'<div class="mc-travel">'+next+detail+'</div>';
}

function coverLesson(id,n,state){
  if(id==='duo'){
    const done=n+1;
    const path=fills(4,i=>{
      const state=i<done?'done':i===done?'current':'locked';
      const mark=i===3?'<path d="M6 4h12v7a6 6 0 0 1-5 6v2h4v2H7v-2h4v-2a6 6 0 0 1-5-6Z" fill="currentColor"/><path d="M7 6H3q0 7 5 7m9-7h4q0 7-5 7" stroke="currentColor" stroke-width="2"/>':
        i<done?'<path d="m5 12 5 5 9-10" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>':
        '<path d="m12 3 2.9 5.9 6.6 1-4.8 4.7 1.1 6.6-5.8-3.1-5.8 3.1 1.1-6.6-4.8-4.7 6.6-1Z" stroke="currentColor" stroke-width="2" fill="currentColor" stroke-linejoin="round"/>';
      return `<span class="mc-level ${state}">${sv('24 24',mark)}${state==='current'?'<b>开始</b>':''}</span>`;
    });
    const fruit=['青苹果','黄香蕉','红樱桃','紫葡萄'][n];
    const label=fruit+'，'+(done===4?'四关已完成，重新挑战':'已完成 '+done+' 关，点亮下一关');
    return btn(path+instances.get(id).fruit(n,''),'next',label,'mc-figure mc-inline mc-change mc-go');
  }
  if(id==='corporate-flat'){
    const done=!!state.done,task='阅读团队手册';
    const figure=quizArt(id,+done,'',true);
    const day='<span class="join-day"><i></i><i></i><i></i>DAY 01</span>';
    const check='<span class="join-box">'+(done?ic('Check'):'')+'</span><span>阅读<span class="join-team">团队</span>手册</span>';
    return day+'<b class="join-title">入职<br>第一天</b>'+
      btn(figure,'next',done?'翻回手册，取消完成':'翻过手册，标记已读','mc-figure mc-inline mc-change',done)+
      btn(check,'check',task,'mc-go join-check',done);
  }
  const arcade=id==='neon-arcade';
  const cue=arcade?instances.get(id).sequence({round:0,seed:n}):[];
  if(id==='playful'){
    const garden=instances.get(id),mood=garden.coverMood[n];
    const dot='<i aria-hidden="true" class="mc-mood-dot" style="--tone:'+garden.petals[mood]+'"></i>';
    return btn(garden.flower(mood)+dot,'next','当前'+garden.moods[mood]+'，切换心情','mc-figure mc-inline mc-change mc-go');
  }
  const label=arcade?'换一组方向，当前为'+cue.map(i=>'左上下右'[i]).join('、'):'切换表情';
  const signal=arcade?'<output aria-live="polite">'+cue.map(i=>'<b>'+'←↑↓→'[i]+'</b>').join('')+'</output>':'';
  const figure=quizArt(id,n,'',true);
  const main=btn(figure+signal,'next',label,'mc-figure mc-inline mc-change mc-go');
  if(arcade)return main+'<div class="arcade-pad">'+['←','↑','↓','→'].map((a,i)=>btn(a,'arrow-'+i,'首拍选'+ '左上下右'[i],'',i===cue[0])).join('')+'</div>';
  return main;
}
