const measures=['访问量','订单数','回访率'];
const periods=['7 天','14 天','30 天'];
const splitReports=new Set(['darktech','command-ui','ant','geist','hud','midnight','polaris']);
const toMetric=(i,n)=>i===2?n.toFixed(1)+'%':numeric(Math.round(n));
function series(period,metric){
  return Array.from({length:[7,14,30][period]},(_,j)=>{
    const k=j-[7,14,30][period]+1;
    return [5300,270,62][metric]*(1+.21*Math.sin((k+2)*(metric+1))+.105*Math.cos(k*2.1)+k*.009);
  });
}
function metricSparkline(data){
  const vals=data.slice(-12),min=Math.min(...vals),max=Math.max(...vals);
  const points=vals.map((v,i)=>[2+i*116/(vals.length-1),27-24*(v-min)/Math.max(1,max-min)]);
  return sv('120 30','<path d="M'+points.join(' L')+'" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/>','pd-spark');
}
function metricMini(item,vals,n){
  const bars=barPreview(item,n),id=item.id;
  if(['dense','midnight','finance-terminal','command-ui'].includes(id)){
    return '<div class="mc-quotes">'+vals.slice(-3).map((v,i)=>{
      const change=v/vals[3+i]-1;
      return '<div><span>06.'+(28+i)+'</span><b>'+toMetric(n,v)+'</b><span>'+ic(change>0?'ArrowUp':'ArrowDown')+(Math.abs(change)*100).toFixed(1)+'%</span></div>';
    }).join('')+'</div>';
  }
  if(['polaris','salesforce','hud','ant'].includes(id)){
    const ratio=Math.round(series(0,2).at(-1));
    return '<div class="mc-dials"><span style="--ratio:'+ratio+'%"><b>'+ratio+'%</b></span>'+plotLine(vals,vals.length-1,bars)+'</div>';
  }
  return plotLine(vals,vals.length-1,bars)
}
function plotLine(list,selected,mode){
  const min=Math.min(...list)*.92,max=Math.max(...list)*1.02;
  const pts=list.map((n,i)=>[i/(list.length-1)*580+10,147-(n-min)/(max-min)*132]);
  const [x,y]=pts[selected];
  return sv('600 160',fills(4,i=>`<path d="M0 ${i*46+14}H600" stroke="var(--rule)" stroke-dasharray="4 4"/>`)+
    (mode?pts.map(([x,y],i)=>`<rect x="${x-7}" y="${y}" width="14" height="${155-y}" rx="2" fill="var(--signal)" opacity="${i===selected?1:.48}"/>`).join(''):
    `<path d="M${pts.join(' L')} V155 H10Z" fill="var(--signal)" opacity=".12"/>
     <path d="M${pts.join(' L')}" stroke="var(--signal)" stroke-linejoin="round" fill="none" stroke-width="3.3"/>
     <path d="M${x} 5V155" stroke="var(--dim)" stroke-dasharray="5 4"/><circle cx="${x}" cy="${y}" r="6" fill="var(--signal)" stroke="var(--sheet)" stroke-width="2"/>`),'pd-graph');
}
const chartCaption=(idx,metric,data)=>'06.'+padNumber(31-data.length+idx)+'　'+toMetric(metric,data[idx]);
product('report',{
  create:()=>({metric:0,period:0,bars:false,idx:6,reverse:true,rows:3}),
  render(s,item){
    const {metric,period,idx}=s,data=series(period,metric);
    const list=data.map((v,i)=>i);if(s.reverse)list.reverse();
    const dense=['dense','midnight','finance-terminal','carbon'].includes(item.id);
    return headbar('Overview','ChartNoAxesCombined',tabs('period',periods,period,'日期范围'),'六月 · 示例数据')+
      `<div class="pd-totals">${measures.map((m,i)=>{
        const data=series(period,i),total=data.reduce((a,b)=>a+b,0)/(i===2?data.length:1);
        const trend=['polaris','geist','salesforce','stripe-fin','ant','darktech','hud','finance-terminal','command-ui'].includes(item.id)?metricSparkline(data):'';
        return control('metric',i,`<small>${m}${i===2?'均值':''}</small><strong>${toMetric(i,total)}</strong>${trend}`,'','显示'+m,i===metric);
      }).join('')}</div>
      <div class="pd-box pd-trend">
        <div class="pd-between"><div><small>${measures[metric]} · 按日</small><b class="pd-day" aria-live="polite">${chartCaption(idx,metric,data)}</b></div>
        <div class="pd-row">${glyphKey('graph',0,'ChartSpline','折线图',!s.bars)}${glyphKey('graph',1,'ChartColumn','柱状图',s.bars)}</div></div>
        <div class="pd-chart">${plotLine(data,idx,s.bars)}${fieldRange('point','查看每日数据',idx,0,data.length-1)}</div>
        <div class="pd-between"><small>06.${padNumber(31-data.length)}</small><small>拖动查看每日数据</small><small>06.30</small></div>
      </div>
      <div class="pd-rows">
        <div>${control('date','','日期'+ic(s.reverse?'ArrowDown':'ArrowUp'),'','按日期排序')}${measures.map(m=>'<b>'+m+'</b>').join('')}</div>
        ${list.slice(0,s.rows+(dense?2:0)).map(j=>control('row',j,`<span>06.${padNumber(31-data.length+j)}</span>${measures.map((_,i)=>'<span>'+toMetric(i,series(period,i)[j])+'</span>').join('')}`,'','查看 6 月 '+(31-data.length+j)+' 日',idx===j)).join('')}
      </div>${control('rows','',s.rows>3?'收起明细':'展开全部明细 '+ic('ChevronDown'),'pd-plain')}`;
  },
  act(s,op,k){
    if(op==='metric')s.metric=+k;
    if(op==='period'){s.period=+k;s.idx=series(s.period,0).length-1;s.rows=3}
    if(op==='row')s.idx=+k;
    if(op==='date')s.reverse=!s.reverse;
    if(op==='graph')s.bars=!!+k;
    if(op==='rows')s.rows=s.rows>3?3:30;
  },
  input(s,key,v,root){
    const data=series(s.period,s.metric);s.idx=+v;
    $('.pd-graph',root).outerHTML=plotLine(data,s.idx,s.bars);
    $('.pd-day',root).textContent=chartCaption(s.idx,s.metric,data);
    $$('[data-op=row]',root).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.key)===s.idx));
  }
});
const moneyRows=[
  [['咖啡与面包','Coffee',-38,18],['设计稿酬','PenTool',3200,17],['音乐会员','Music',-18,14],['城市骑行','Bike',-5,13],['书店','BookOpen',-98,10]],
  [['旅行储备','Mountain',1500,18],['民宿订金','House',-460,17],['往返车票','Ticket',-322,15],['行李寄存','BriefcaseBusiness',-25,11]],
  [['转入储蓄','Wallet',2500,18],['转入储蓄','Wallet',1250,12],['转入储蓄','Wallet',800,5]]
];
product('wallet',{
  create:()=>({account:0,filter:0,hide:false,row:-1,back:false}),
  render(s,item){
    const suffix=['4829','7306','1022'][s.account];
    const amount=n=>s.hide?'••••••':'¥'+numeric(Math.abs(n));
    const rows=moneyRows[s.account],total=[2567,5230,9800][s.account]+rows.reduce((n,r)=>n+r[2],0);
    const income=rows.filter(r=>r[2]>0).reduce((n,r)=>n+r[2],0);
    const body=rows.map(([label,icon,n,date],i)=>s.filter===1&&n<0||s.filter===2&&n>0?'':control('money',i,`<span class="pd-ledger-icon">${ic(icon)}</span><span><b>${label}</b><small>06.${padNumber(date)}${s.row===i?'　·　尾号 '+suffix+'　·　已完成':''}</small></span><strong>${n>0?'+':'−'}${amount(n)}</strong>${ic(s.row===i?'ChevronUp':'ChevronDown')}`,'','展开'+label,s.row===i)).join('');
    return headbar('Pocket','Wallet',glyphKey('hide','',s.hide?'EyeOff':'Eye',s.hide?'显示金额':'隐藏金额',s.hide),'示例账本')+
    `<div class="pd-ledger">
      <div class="pd-stack">
        ${tabs('account',['日常','旅行','储蓄'],s.account,'切换账户')}
        ${control('flip','',s.back?`<span class="pd-eyebrow">POCKET / DEMO</span><strong>•••• ${suffix}</strong><span>仅为模拟账户，点击翻回</span>`:
          `<span class="pd-between">可用余额 ${ic('Wifi')}</span><strong>${amount(total)}</strong><span class="pd-between"><span>••••　••••　${suffix}</span>${ic('Repeat2')}</span>`,'pd-wallet','翻转账户卡片',s.back)}
        <div class="pd-between pd-flow"><div><small>本月收入</small><b>${amount(income)}</b></div><div><small>本月支出</small><b>${amount(income-rows.reduce((n,r)=>n+r[2],0))}</b></div></div>
      </div>
      <div class="pd-stack"><h3>收支记录</h3>${tabs('filter',['全部','收入','支出'],s.filter,'收支类型')}<div class="pd-ledger-list">${body||'<p class="pd-meta">这个账户还没有支出记录。</p>'}</div></div>
    </div>`;
  },
  act(s,op,k){
    if(op==='account'){s.account=+k;s.row=-1;s.back=false}
    if(op==='filter'){s.filter=+k;s.row=-1}
    if(op==='hide')s.hide=!s.hide;
    if(op==='flip')s.back=!s.back;
    if(op==='money')s.row=s.row===+k?-1:+k;
  }
});
