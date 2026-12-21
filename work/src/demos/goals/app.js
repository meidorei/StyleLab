'use strict';
const targets = [
  {name:'步行',value:6240,max:10000,step:1120,unit:'步',color:'#14684b'},
  {name:'骑行',value:4.2,max:10,step:2,unit:'公里',color:'#cf5d24'},
  {name:'拉伸',value:24,max:30,step:6,unit:'分钟',color:'#4756aa'}
];
const initial = targets.map(t=>t.value);
let selected = 0;
let period = 0;
const format = value => value.toLocaleString('zh-CN');
$('#metrics').innerHTML = targets.map(t => `<button><span><i style="background:${t.color}"></i>${t.name}</span><b></b></button>`).join('');
function drawGoals() {
  $('#rings').innerHTML = targets.map((t,i)=>{
    const r = 78 - i*20;
    const stroke = 100 * t.value/t.max;
    $$('#metrics b')[i].textContent = Math.round(stroke)+'%';
    return `<g fill="none" stroke-width="13" transform="rotate(-90 90 90)">
      <circle cx="90" cy="90" r="${r}" stroke="#e8eeea"/>
      <circle cx="90" cy="90" r="${r}" pathLength="100" stroke="${t.color}" stroke-dasharray="${stroke} 100"/></g>`;
  }).join('');
  selectOne($$('#metrics button'),$$('#metrics button')[selected]);
  const t = targets[selected];
  $('#reading').textContent = format(t.value)+' / '+format(t.max)+' '+t.unit;
  $('#decrease').disabled = t.value===0;
  $('#increase').disabled = t.value===t.max;
  $('#goalState').textContent = t.name + (t.value===t.max ? '目标已达成' : '还差 '+format(+(t.max-t.value).toFixed(1))+' '+t.unit);
  drawRank();
}
$$('#metrics button').forEach((b,i)=> b.onclick = () => { selected=i; drawGoals(); });
function adjust(sign) {
  const t=targets[selected];
  t.value=Math.max(0,Math.min(t.max,+(t.value+sign*t.step).toFixed(1)));
  drawGoals();
}
$('#increase').onclick=()=>adjust(1);
$('#decrease').onclick=()=>adjust(-1);
$('#reset').onclick=()=>{ targets.forEach((t,i)=>t.value=initial[i]); selected=0; drawGoals(); };

const friends = [
  ['我','#10634b',[29000,40320,106800]],['陈露','#a64b33',[37500,32500,100100]],
  ['方澈','#405395',[31200,44400,124900]],['许星','#896327',[28900,28900,98600]]
];
function drawRank() {
  const rows = friends.map(([name,color,nums],id) => ({id,name,color,steps:nums[period]+(!id && period!==1 ? targets[0].value : 0)}));
  const max = period===2?150000:50000;
  $('#leaders').innerHTML = rows.sort((a,b)=>b.steps-a.steps||a.id-b.id).map(r =>
    `<li data-person="${r.id}"><div class="between">${r.name}<b>${format(r.steps)}</b></div><span><i style="--color:${r.color};width:${100*r.steps/max}%"></i></span></li>`).join('');
  selectOne($$('#period button'),$$('#period button')[period]);
  $('#ranking h2').textContent = $$('#period button')[period].textContent+' · 好友步数榜';
}
$$('#period button').forEach((b,i)=>b.onclick=()=>{ period=i; drawRank(); });

const dates = new Set([1,2,5,6,7,9,11,12,14,16,17,19,20,22,23,24,25,26,27]);
$('#weekdays').innerHTML = [...'一二三四五六日'].map(d=>'<span>'+d+'</span>').join('');
$('#days').innerHTML = Array.from({length:28},(_,i)=>`<button aria-label="第${i+1}天">${i+1}</button>`).join('');
function calendar() {
  $$('#days button').forEach((b,i)=>b.setAttribute('aria-pressed',String(dates.has(i+1))));
  $('#checkin').textContent = dates.has(28)?'撤销今日打卡':'今日打卡';
  let n = 0;
  while (dates.has(28-n)) n++;
  $('#streak').innerHTML = (n>=7?'<b>7 天</b>连续七天徽章 · ':'')+'共打卡 '+dates.size+' 天';
}
function changeDay(n) {
  if (dates.has(n)) dates.delete(n);
  else dates.add(n);
  calendar();
}
$('#checkin').onclick=()=>changeDay(28);
$$('#days button').forEach((b,i)=>b.onclick=()=>changeDay(i+1));
const amount=$('#amount');
let saved=1000;
function drink(){
  const value=+amount.value;
  $('#cup').style.setProperty('--level',value/20+'%');
  $('#level').textContent=value/20+'%';
  $('#liters').textContent=format(value)+' ml';
  $('#receipt').textContent='本次已记录 '+format(saved)+' ml'+(value!==saved?' · 调整尚未保存':'');
  $('#save').disabled=value===saved;
  $('#addDrink').disabled=value===2000;
}
amount.oninput=drink;
$('#save').onclick=()=>{ saved=+amount.value; drink(); };
$('#addDrink').onclick=()=>{ amount.value=+amount.value+250; drink(); };
drink();
drawGoals();
calendar();
