const measures=['访问量','订单数','回访率'];
const reportMeasures=(id=studyItem?.id)=>id==='linear-eng'?['测试用例','构建次数','缓存命中率']:measures;
const periods=['7 天','14 天','30 天'];
const splitReports=new Set(['darktech','hud','midnight']);
const toMetric=(i,n)=>i===2?n.toFixed(1)+'%':numeric(Math.round(n));
function series(period,metric){
  return Array.from({length:[7,14,30][period]},(_,j)=>{
    const k=j-[7,14,30][period]+1;
    const raw=[5300,270,62][metric]*(1+.21*Math.sin((k+2)*(metric+1))+.105*Math.cos(k*2.1)+k*.009);
    return metric===2?+raw.toFixed(1):Math.round(raw);
  });
}
function metricSparkline(data){
  const vals=data,min=Math.min(...vals),max=Math.max(...vals);
  const points=vals.map((v,i)=>[2+i*116/(vals.length-1),27-24*(v-min)/Math.max(1,max-min)]);
  return sv('120 30','<path d="M'+points.join(' L')+'" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/>','pd-spark');
}
function metricPreview(id,data){
  return ['darktech','hud','linear-eng','finance-terminal'].includes(id)?metricSparkline(data):'';
}
function metricMini(item,vals,n){
  const bars=barPreview(n),id=item.id;
  if(['midnight','finance-terminal'].includes(id)){
    return '<div class="mc-quotes">'+vals.slice(-3).map((v,i)=>{
      const change=v/vals[3+i]-1;
      return '<div><span>06.'+(28+i)+'</span><b>'+toMetric(n,v)+'</b><span>'+ic(change>0?'ArrowUp':'ArrowDown')+(Math.abs(change)*100).toFixed(1)+'%</span></div>';
    }).join('')+'</div>';
  }
  if(id==='hud'){
    const ratio=Math.round(vals.reduce((a,b)=>a+b)/vals.length/Math.max(...vals)*100);
    return '<div class="mc-dials"><span style="--ratio:'+ratio+'%"><b>'+ratio+'%<em>日均 / 峰值</em></b></span>'+plotLine(vals,vals.length-1,bars)+'</div>';
  }
  return plotLine(vals,vals.length-1,bars)
}
function chartScale(data,bars){
  const min=bars?0:Math.min(...data)*.92,max=Math.max(...data)*1.035;
  const step=10**Math.floor(Math.log10(max-min)-.5);
  return [Math.floor(min/step)*step,Math.ceil(max/step)*step];
}
const reportDate=(n,i)=>'06.'+padNumber(31-n+i);
const plotInset=(n,bars)=>bars?Math.min(44,390/n)/2+2:9;
const plotX=(i,n,pad)=>pad+i/(n-1)*(600-pad*2);
const dailyMean=data=>data.reduce((sum,value)=>sum+value,0)/data.length;
function plotLine(list,selected,bars,mean=false,id=''){
  const [min,max]=chartScale(list,bars);
  const w=Math.min(44,390/list.length),pad=plotInset(list.length,bars);
  const pts=list.map((n,i)=>[plotX(i,list.length,pad),152-(n-min)/(max-min)*144]);
  const [x,y]=pts[selected];
  const avg=152-(dailyMean(list)-min)/(max-min)*144;
  const rule=mean?`<path class="pd-mean-line" d="M0 ${avg}H600"/>`:'';
  if(id==='linear-eng'&&!bars){
    const r=Math.min(5,146/list.length);
    const dots=pts.map(([cx,cy],i)=>fills(10,j=>{
      const y=152-j*16;
      return `<circle cx="${cx}" cy="${y}" r="${r}" fill="var(--signal)" opacity="${y<cy?.14:i===selected?1:.64}"/>`
    })).join('');
    return sv('600 160',dots+rule+`<circle class="is-point" cx="${x}" cy="${y}" r="6" fill="var(--pen)"/>`,'pd-graph');
  }
  if(id==='midnight'&&bars){
    const blocks=pts.map(([cx,cy],i)=>fills(Math.max(1,Math.round((152-cy)/9)),j=>
      `<path d="M${cx-w/2} ${149-j*9}h${w}" stroke="var(--signal)" stroke-width="6" opacity="${i===selected?1:.49}"/>`)).join('');
    return sv('600 160',blocks+rule+`<rect class="is-point" x="${x-w/2}" y="${y}" width="${w}" height="3" fill="var(--pen)"/>`,'pd-graph');
  }
  return sv('600 160',fills(5,i=>`<path d="M0 ${i*36+8}H600" stroke="var(--pen)" opacity=".14" stroke-dasharray="4 4"/>`)+
    (bars?pts.map(([x,y],i)=>`<rect class="${i===selected?'is-point':''}" x="${x-w/2}" y="${y}" width="${w}" height="${152-y}" rx="2" fill="var(--signal)" opacity="${i===selected?1:.34}"/>`).join('')+rule:
    `<path d="M${pts.join(' L')} V152 H${pad}Z" fill="var(--signal)" opacity=".10"/>
     <path class="pd-series" d="M${pts.join(' L')}" stroke="var(--signal)" stroke-linejoin="round" fill="none" stroke-width="3.3"/>
     ${rule}<path d="M${x} 5V155" stroke="var(--dim)" stroke-dasharray="5 4"/><circle cx="${x}" cy="${y}" r="12" fill="var(--signal)" opacity=".19"/><circle class="is-point" cx="${x}" cy="${y}" r="6" fill="var(--signal)" stroke="var(--sheet)" stroke-width="2"/>`),'pd-graph');
}
const chartCaption=(idx,metric,data)=>reportDate(data.length,idx)+'　'+toMetric(metric,data[idx]);
function dayChange(idx,data){
  if(!idx)return '区间首日';
  const change=(data[idx]/data[idx-1]-1)*100;
  return '较前日 '+(change>0?'+':'')+change.toFixed(1)+'%';
}
function dateBand(s,n){
  const x=plotX(s.idx,n,plotInset(n,s.bars))/6;
  return `<div class="pd-dateband" aria-hidden="true" style="--cursor:${x}%">
    <span>${x>37?reportDate(n,0):''}</span><b>${reportDate(n,s.idx)}</b><span>${x<63?'06.30':''}</span></div>`;
}
function deltaText(s,data){
  const {idx,metric,mean}=s;
  // Compare the displayed numbers. The return rate is a difference in percentage points.
  const precision=metric===2?10:1;
  const diff=mean?(Math.round(data[idx]*precision)-Math.round(dailyMean(data)*precision))/precision
    :idx?data[idx]-data[idx-1]:0;
  const direction=diff>0?'up':diff<0?'down':'flat';
  const units=studyItem?.id==='linear-eng'?[' 个',' 次',' 个百分点']:[' 次',' 单',' 个百分点'];
  const text=mean?diff?'较日均 '+(diff>0?'+':'')+numeric(diff)+units[metric]:'与日均持平':dayChange(idx,data);
  return `<small class="pd-delta" data-change="${direction}">${direction==='flat'?'':ic(direction==='up'?'ArrowUp':'ArrowDown')}${text}</small>`;
}
function reportBounds(s,data){
  const mean=toMetric(s.metric,dailyMean(data));
  const compare=control('mean','',`<span>日均</span><b>${mean}</b><i aria-hidden="true"></i>`,'',
    (s.mean?'隐藏':'显示')+reportMeasures()[s.metric]+'日均参考线 '+mean,!!s.mean);
  const peaks=['最低','最高'].map((label,i)=>{
    const value=i?Math.max(...data):Math.min(...data),idx=data.indexOf(value),date=reportDate(data.length,idx);
    return control('peak',idx,`<span>${ic(i?'TrendingUp':'TrendingDown')}${label}</span><b>${toMetric(s.metric,value)}</b><time>${date}</time>`,
      '','定位'+date+'的'+label+reportMeasures()[s.metric],s.idx===idx);
  });
  return `<div class="pd-extent">${peaks[0]}${compare}${peaks[1]}</div>`;
}
function reportFooter(s,n){
  const open=s.rows>3;
  const toggle=control('rows','',open?'收起明细 '+ic('ChevronUp'):'展开全部明细 · '+n+' 天 '+ic('ChevronDown'),'pd-plain pd-all-days','',open);
  if(!open||n<=7)return toggle;
  return `<div class="pd-report-footer">${toggle}
    <div class="pd-week" role="group" aria-label="按周浏览明细">
      ${glyphKey('week',-1,'ChevronLeft','上一组日期')}
      <output aria-live="polite"></output>
      ${glyphKey('week',1,'ChevronRight','下一组日期')}
    </div></div>`;
}
function firstReportRow(table){
  const row=table.children[1];
  return Math.min(table.childElementCount-8,Math.max(0,Math.round(table.scrollTop/(row.offsetHeight||1))));
}
function syncReportWeek(table,root){
  const start=firstReportRow(table),n=table.childElementCount-1;
  const pager=$('.pd-week',root),count=`${start+1}–${start+7} / ${n} 天`;
  const output=$('output',pager);
  if(output.value!==count)output.value=count;
  // Keep keyboard focus on the arrow when the first or last week is reached.
  pager.firstElementChild.setAttribute('aria-disabled',start===0);
  pager.lastElementChild.setAttribute('aria-disabled',start===n-7);
}
// Keep one week visible. Measure the actual header and rows so the sticky
// labels never cover half a day at a theme's particular font and control size.
function revealReportDay(root){
  const table=$('.pd-rows.is-full',root);
  if(!table||table.scrollHeight<=table.clientHeight)return;
  const day=$('[data-op=row][aria-pressed=true]',table);
  if(!day)return;
  const header=table.firstElementChild.offsetHeight;
  const top=day.offsetTop-header,bottom=day.offsetTop+day.offsetHeight;
  if(top<table.scrollTop-1||bottom>table.scrollTop+table.clientHeight+1){
    const index=[...table.children].indexOf(day);
    table.scrollTop=table.children[Math.max(1,index-3)].offsetTop-header;
  }
}
function fitReportWeek(table){
  if(table.childElementCount<=8)return;
  const height=table.children[8].offsetTop+table.offsetHeight-table.clientHeight;
  table.style.setProperty('--week-height',height+'px');
  table.style.setProperty('--head-height',table.firstElementChild.offsetHeight+'px');
}
function reportRows(s,item,values){
  const dense=['midnight','finance-terminal'].includes(item.id);
  const n=values[0].length,limit=Math.min(n,s.rows+(dense?2:0));
  const order=Array.from({length:n},(_,i)=>s.reverse?n-i-1:i);
  const start=Math.max(0,Math.min(n-limit,order.indexOf(s.anchor??s.idx)-Math.floor(limit/2)));
  return order.slice(start,start+limit).map(j=>{
    const cells=values.map((series,i)=>toMetric(i,series[j]));
    const trail=values[s.metric].slice(Math.max(0,j-5),j+1);
    const detail=item.id==='finance-terminal'&&trail.length>1?metricSparkline(trail):'';
    const names=cells.map((value,i)=>reportMeasures()[i]+value).join('，');
    return control('row',j,`<span>${reportDate(n,j)}${detail}</span>${cells.map((value,i)=>`<span${i===s.metric?' class="pd-cell"':''}>${value}</span>`).join('')}`,
      '','6 月 '+(31-n+j)+' 日，'+names,s.idx===j);
  }).join('');
}
function reportChart(s,data,item){
  const [lo,hi]=chartScale(data,s.bars);
  const axis=[hi,(hi+lo)/2,lo].map(val=>'<span>'+toMetric(s.metric,val)+'</span>').join('');
  const label=chartCaption(s.idx,s.metric,data);
  return `<div class="pd-plot"><div class="pd-axis" aria-hidden="true">${axis}</div>
    <div class="pd-chart">${plotLine(data,s.idx,s.bars,s.mean,item.id)}
    ${fieldRange('point','查看每日数据',s.idx,0,data.length-1,1,label)}</div>${dateBand(s,data.length)}</div>`;
}
product('report',{
  create:()=>({metric:0,period:0,bars:false,mean:false,idx:6,reverse:true,rows:3}),
  render(s,item){
    const {metric,period,idx}=s,values=measures.map((_,i)=>series(period,i)),data=values[metric];
    const pale=contrastRatio(item.design.colors[1],item.design.colors[3])<2.8;
    return headbar(studyItem?.id==='linear-eng'?'构建监控':'经营概览','ChartNoAxesCombined',tabs('period',periods,period,'日期范围'),'06.'+padNumber(31-data.length)+' – 06.30')+
      `<div class="pd-totals">${reportMeasures().map((m,i)=>{
        const data=values[i],total=data.reduce((a,b)=>a+b,0)/(i===2?data.length:1);
        const trend=metricPreview(item.id,data);
        return control('metric',i,`<small>${m}${i===2?'均值':''}</small><strong>${toMetric(i,total)}</strong>${trend}`,'','显示'+m+' '+toMetric(i,total),i===metric);
      }).join('')}</div>
      <div class="pd-box pd-trend${pale?' is-pale':''}">
        <div class="pd-between"><div class="pd-reading"><small>${reportMeasures()[metric]} · 按日</small><b class="pd-day" aria-live="polite">${chartCaption(idx,metric,data)}</b>${deltaText(s,data)}</div>
        <div class="pd-row">${glyphKey('graph',0,'ChartSpline','折线图',!s.bars)}${glyphKey('graph',1,'ChartColumn','柱状图',s.bars)}</div></div>
        ${reportChart(s,data,item)}
        ${reportBounds(s,data)}
      </div>
      <div class="pd-rows${s.rows>3?' is-full':''}">
        <div>${control('date','','日期'+ic(s.reverse?'ArrowDown':'ArrowUp'),'','按日期'+(s.reverse?'升序':'降序')+'排列')}${reportMeasures().map((m,i)=>control('column',i,m,'','对照'+m,metric===i)).join('')}</div>
        ${reportRows(s,item,values)}
      </div>${reportFooter(s,data.length)}`;
  },
  act(s,op,k,item,root){
    const table=$('.pd-rows',root);
    const paged=s.rows>3&&s.period;
    s.first=paged&&['metric','mean','graph','column','row'].includes(op)?firstReportRow(table):null;
    if(op==='week'){
      const start=firstReportRow(table),last=table.childElementCount-8;
      s.first=Math.max(0,Math.min(last,start+7*Number(k)));
      if(s.first===start)return false;
      const row=$('[data-op=row][aria-pressed=true]',table);
      const offset=[...table.children].indexOf(row)-1-start;
      s.idx=Number(table.children[1+s.first+(offset>=0&&offset<7?offset:0)].dataset.key);
      s.anchor=null;
    }
    if(op==='metric'||op==='column')s.metric=+k;
    if(op==='period'){s.period=+k;s.idx=series(s.period,0).length-1;s.rows=3}
    if(op==='row'){s.anchor??=s.idx;s.idx=+k}
    else if(['peak','period','rows'].includes(op))s.anchor=null;
    if(op==='peak')s.idx=+k;
    if(op==='date'){s.reverse=!s.reverse;s.anchor=null}
    if(op==='mean')s.mean=!s.mean;
    if(op==='graph')s.bars=!!+k;
    if(op==='rows')s.rows=s.rows>3?3:30;
  },
  mount(s,root){
    if(s.rows<=3||!s.period)return;
    const table=$('.pd-rows',root);
    fitReportWeek(table);
    if(s.first!=null)table.scrollTop=table.children[s.first+1].offsetTop-table.firstElementChild.offsetHeight;
    // Focusing a sticky header can scroll the table. Keep the selected day in view.
    revealReportDay(root);
    const refresh=()=>{s.first=firstReportRow(table);syncReportWeek(table,root)};
    refresh();
    table.addEventListener('scroll',refresh);
    const observer=new ResizeObserver(()=>{fitReportWeek(table);refresh()});
    observer.observe(table.firstElementChild);
    observer.observe(table.children[1]);
    return ()=>{observer.disconnect();table.removeEventListener('scroll',refresh)};
  },
  input(s,key,v,root,item){
    s.anchor=null;
    const values=measures.map((_,i)=>series(s.period,i)),data=values[s.metric];s.idx=+v;
    $('.pd-graph',root).outerHTML=plotLine(data,s.idx,s.bars,s.mean,item.id);
    const caption=chartCaption(s.idx,s.metric,data);
    $('.pd-day',root).textContent=caption;
    $('.pd-delta',root).outerHTML=deltaText(s,data);
    $('.pd-dateband',root).outerHTML=dateBand(s,data.length);
    $$('[data-op=peak]',root).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.key)===s.idx));
    $('[data-field=point]',root).setAttribute('aria-valuetext',caption);
    if(s.rows===3){
      $$('.pd-rows>button',root).forEach(row=>row.remove());
      $('.pd-rows',root).insertAdjacentHTML('beforeend',reportRows(s,item,values));
    }else{
      $$('[data-op=row]',root).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.key)===s.idx));
      revealReportDay(root);
    }
  }
});
