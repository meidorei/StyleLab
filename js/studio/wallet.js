// Rows are stored newest first. Use the complete ledger for balances, even when filtered.
const moneyRows=[
  [['咖啡与面包','Coffee',-38,18,'餐饮'],['设计稿酬','PenTool',3200,17,'工作'],['音乐会员','Music',-18,14,'订阅'],['城市骑行','Bike',-5,13,'交通'],['书店','BookOpen',-98,10,'阅读']],
  [['旅行储备','Mountain',1500,18,'转入'],['民宿订金','House',-460,17,'住宿'],['往返车票','Ticket',-322,15,'交通'],['行李寄存','BriefcaseBusiness',-25,11,'服务']],
  [['转入储蓄','Wallet',2500,18,'转入'],['转入储蓄','Wallet',1250,12,'转入'],['转入储蓄','Wallet',800,5,'转入']]
];
const walletAccounts=['日常','旅行','储蓄'];
function readAccount(index){
  const rows=moneyRows[index],opening=[2567,5230,9800][index];
  const net=rows.reduce((n,r)=>n+r[2],0),suffix=['4829','7306','1022'][index];
  const total=opening+net;
  let balance=total;
  const entries=rows.map(([label,icon,value,date,group],id)=>{
    const after=balance;
    balance-=value;
    return {id,label,icon,value,date,group,before:balance,after};
  });
  return {name:walletAccounts[index],entries,suffix,opening,net,total};
}
function balanceHistory(account,s,amount){
  const {opening,entries}=account;
  if(s.hide)return `<div class="pd-history is-private">
    <div><b>余额走势</b><span>${ic('LockKeyhole')} 金额已隐藏</span></div>
    ${control('reveal','',ic('Eye')+'显示金额与走势','pd-private-chart')}
    <div class="pd-history-axis"><span>06.01</span><span>06.${padNumber(entries[0].date)}</span></div>
  </div>`;
  const points=[{date:1,after:opening},...entries.slice().reverse()];
  const values=points.map(p=>p.after),lo=Math.min(...values),hi=Math.max(...values);
  const last=points.at(-1),current=entries[s.row]||last;
  const x=d=>+(7+(d-1)*306/(last.date-1)).toFixed(1);
  const y=v=>+(69-(v-lo)*60/Math.max(hi-lo,1)).toFixed(1);
  const path=points.map((p,i)=>(i?'L':'M')+x(p.date)+' '+y(p.after)).join(' ');
  const px=x(current.date),py=y(current.after);
  return `<div class="pd-history">
    <div><b>余额走势</b><span>06.${padNumber(current.date)} <strong>${amount(current.after)}</strong></span></div>
    ${sv('320 78',`<defs><linearGradient id="ledger-haze" x2="0" y2="1">
      <stop stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/>
      </linearGradient></defs>
      <path d="M7 8H313 M7 39H313 M7 70H313" stroke="currentColor" opacity=".2" stroke-dasharray="3 5"/>
      <path d="${path}V76H7Z" fill="url(#ledger-haze)"/>
      <path d="${path}" stroke="currentColor" stroke-linejoin="round" stroke-width="2.4"/>
      ${points.map(p=>`<circle cx="${x(p.date)}" cy="${y(p.after)}" r="2.4" fill="currentColor"/>`).join('')}
      <path d="M${px} ${py}V76" stroke="currentColor" stroke-dasharray="2 3" opacity=".65"/>
      <circle cx="${px}" cy="${py}" r="7" fill="currentColor" opacity=".19"/>
      <circle cx="${px}" cy="${py}" r="4.5" fill="currentColor" stroke="var(--sheet)" stroke-width="2"/>`,'pd-history-graph')}
    <div class="pd-history-axis"><span>06.01</span><span>06.${padNumber(last.date)}</span></div>
   </div>`;
}
function ledgerBreakdown(account,s,amount,income){
  const expense=income-account.net;
  const share=Math.round(100*account.net/income);
  return `<div class="pd-breakdown"${s.hide?'':' style="--share:'+share+'%"'}>
    <div class="pd-between"><b>本月收支</b><small>${s.hide?'比例已隐藏':'结余占收入的 '+share+'%'}</small></div>
    <div class="pd-spending" aria-hidden="true">${s.hide?'':'<i></i><i></i>'}</div>
    <div class="pd-between"><span>结余 <b>${amount(account.net)}</b></span><span>支出 <b>${amount(expense)}</b></span></div>
    ${control('filter',2,'查看支出明细'+ic('ArrowRight'))}
  </div>`;
}
function ledgerEmpty(account,amount){
  const transfers=account.entries.length;
  const others=walletAccounts.map((name,i)=>{
    const outgoing=moneyRows[i].filter(row=>row[2]<0);
    if(!outgoing.length)return '';
    return control('outgoing',i,`${ic(i?'Mountain':'Coffee')}<span>${name}账户<small>${outgoing.length} 笔支出</small></span><b>${amount(outgoing.reduce((a,t)=>a-t[2],0))}</b>${ic('ChevronRight')}`);
  }).join('');
  return `<div class="pd-empty pd-no-debits">
    <div class="pd-savings-art" aria-hidden="true">${ic('Wallet')}</div>
    <h4>${account.name}账户本月没有支出</h4>
    ${control('filter',0,'查看全部记录 · '+transfers+' 笔转入'+ic('ArrowRight'))}
    <div class="pd-other-debits"><small>其他账户的支出</small>${others}</div>
  </div>`;
}
function ledgerEntry(entry,account,s,amount){
  const {id,label,icon,value,date,group,before,after}=entry;
  const open=s.row===id,flow=value>0?'in':'out',signed=(value>0?'+':'−')+amount(value);
  const panel='receipt-'+id;
  const detail=open?`<div class="pd-receipt" id="${panel}">
    <div class="pd-receipt-meta"><span>${ic('CreditCard')}${account.name}账户 · ${account.suffix}</span>
      <b>${ic('CircleCheck')}已完成</b></div>
    <div class="pd-balance-change"><div><small>交易前余额</small><b>${amount(before)}</b></div>
      ${ic('ArrowRight')}<div><small>交易后余额</small><b>${amount(after)}</b></div>
    </div>
  </div>`:'';
  return `<div class="pd-transaction" data-flow="${flow}" data-expanded="${open}">
    <button type="button" data-op="money" data-key="${id}" aria-expanded="${open}"${open?' aria-controls="'+panel+'"':''}>
      <span class="pd-ledger-icon" data-icon-name="${icon}">${ic(icon)}</span>
      <span class="pd-ledger-label"><b>${label}</b><small>06.${padNumber(date)}<i></i>${group}</small></span>
      <strong>${signed}</strong><span class="pd-disclosure">${ic('ChevronDown')}</span>
    </button>${detail}</div>`;
}
product('wallet',{
  create:()=>({account:0,filter:0,hide:false,row:-1,back:false}),
  render(s,item){
    const account=readAccount(s.account),{name,entries,suffix,opening,net,total}=account;
    const amount=n=>s.hide?'••••••':'¥'+numeric(Math.abs(n));
    const income=entries.reduce((n,row)=>n+Math.max(0,row.value),0);
    const visible=entries.filter(({value})=>!s.filter||(s.filter===1?value>0:value<0));
    const body=visible.map(entry=>ledgerEntry(entry,account,s,amount)).join('');
    const turn=`<span class="pd-card-turn" aria-hidden="true">${ic('Repeat2')}<span>${s.back?'看余额':'看结余'}</span></span>`;
    const card=s.back?
      `<span class="pd-between">本月结余 ${ic('ChartNoAxesCombined')}</span><strong>${amount(net)}</strong>
       <span class="pd-between pd-ledger-basis"><span>月初余额<b>${amount(opening)}</b></span>${ic('ArrowRight')}<span>当前余额<b>${amount(total)}</b></span>${turn}</span>`:
      `<span class="pd-between">${item.id==='glass'?'Aurora · 可用余额':'可用余额'}<span class="pd-card-chip" aria-hidden="true"></span></span><strong>${amount(total)}</strong><span class="pd-between"><span>••••　••••　${suffix}</span>${turn}</span>`;
    return headbar('Pocket','Wallet',glyphKey('hide','',s.hide?'EyeOff':'Eye',s.hide?'显示金额':'隐藏金额',s.hide),'六月账本')+
    `<div class="pd-ledger">
      <div class="pd-stack pd-account">
        ${tabs('account',walletAccounts,s.account,'切换账户')}
        ${control('flip','',cardEngraving(item)+card,'pd-wallet',s.back?'本月结余 '+amount(net)+'，月初余额 '+amount(opening)+'，翻回余额面':name+'账户 '+suffix+'，可用余额 '+amount(total)+'，翻转查看本月结余',s.back)}
        ${item.id==='bloom-glass'?`<div class="balance-ribbon">${[income,income-net].map((n,i)=>control('filter',s.filter===i+1?0:i+1,'<span>'+(i?'支出':'收入')+'</span><i style="--length:'+n/Math.max(1,income,income-net)*100+'%"></i><b>'+amount(n)+'</b>','',s.filter===i+1?'查看全部交易':'只看'+(i?'支出':'收入'),s.filter===i+1)).join('')}</div>`:''}
        <div class="pd-flow"><div><small>${ic('ArrowDownLeft')} 本月收入</small><b>${amount(income)}</b></div><div><small>${ic('ArrowUpRight')} 本月支出</small><b>${amount(income-net)}</b></div></div>
        ${balanceHistory(account,s,amount)}
      </div>
      <div class="pd-stack pd-records"><div class="pd-between"><h3>收支记录</h3><small>06 月 · ${visible.length} 笔</small></div>
        ${tabs('filter',['全部','收入','支出'],s.filter,'收支类型')}
        <div class="pd-ledger-list">${body||ledgerEmpty(account,amount)}</div>
        ${s.filter===1&&visible.length===1?ledgerBreakdown(account,s,amount,income):''}
      </div>
    </div>`;
  },
  act(s,op,k){
    if(op==='account'){s.account=+k;s.row=-1;s.back=false}
    if(op==='filter'){s.filter=+k;s.row=-1}
    if(op==='outgoing'){s.account=+k;s.row=-1;s.back=false;return 'account/'+k}
    if(op==='hide')s.hide=!s.hide;
    if(op==='reveal'){s.hide=false;return 'hide/'}
    if(op==='flip')s.back=!s.back;
    if(op==='money')s.row=s.row===+k?-1:+k;
  }
});
