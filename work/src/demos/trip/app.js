'use strict';
const days = [
  {names:['海湾码头','松林','旧灯塔','展览馆'],image:1,time:599,minutes:42},
  {names:['云岭客栈','石桥','茶园','观景台'],image:3,time:620,minutes:58}
];
const points = [[45,131],[150,67],[261,98],[395,42]];
let day = 0;
let reverse = false;
let index = 0;
let planned = false;
const plan = requestSlot($('#planState'),$('#cancelPlan'),$('#retryPlan'));
const sync = requestSlot($('#syncState'),$('#cancelSync'),$('#retrySync'));
const booking = requestSlot($('#seat'),null,$('#retrySeat'));
const clock = value => [Math.floor(value/60),value%60].map(n=>String(n).padStart(2,'0')).join(':');
function draw() {
  const names = days[day].names;
  const current = reverse ? points.length-1-index : index;
  $('#route').textContent = reverse ? names.at(-1)+' → '+names[0] : names[0]+' → '+names.at(-1);
  $('#path').setAttribute('points',planned ? points.join(' ') : '');
  $('#stops').innerHTML = points.map(([x,y],i) =>
    `<circle cx="${x}" cy="${y}" r="${i===current?9:5}" fill="${i===current?'#b24220':'#175774'}" stroke="white" stroke-width="2"/>
    <text x="${x}" y="${y-17}" text-anchor="middle" font-size="16" fill="#163d49">${names[i]}</text>`).join('');
  $('#advance').disabled = !planned || index===3;
}
function describe() {
  return days[day].minutes+' 分钟 · '+(index===3?'已抵达':'当前在')+days[day].names[reverse?3-index:index];
}
function clearRoute() {
  index = 0;
  planned = false;
  plan.stop('指定起终点后规划路线');
  draw();
}
function changeDay(i) {
  day = i;
  reverse = false;
  selectOne($$('#days button'),$$('#days button')[i]);
  $('#banner').className = 'photo q'+days[i].image;
  $('#departure').textContent = clock(days[i].time);
  sync.stop(days[i].synced || '尚未同步');
  clearRoute();
}
$$('#days button').forEach((b,i)=> b.onclick=()=>changeDay(i));
$('#reverse').onclick = () => { reverse=!reverse; clearRoute(); };
$('#plan').onclick = () => {
  clearRoute();
  plan.start('正在规划路线…',()=>{ planned=true; draw(); return describe(); },1700);
};
$('#advance').onclick = () => { index=Math.min(index+1,3); draw(); plan.stop(describe()); };
$('#expand').onclick = e => {
  const open = $('#map').classList.toggle('full');
  e.target.textContent = open?'收起地图':'展开地图';
  e.target.setAttribute('aria-expanded',String(open));
};
for (const name of ['earlier','later']) $('#'+name).onclick = () => {
  const data = days[day];
  data.time = (data.time + (name==='earlier'?-1:1)+1440)%1440;
  $('#departure').textContent = clock(data.time);
  data.synced = '集合时间已修改，请重新同步';
  sync.stop(data.synced);
};
$('#sync').onclick = () => sync.start('正在同步日程…',()=>{
  const now = new Date().toTimeString().slice(0,5);
  return days[day].synced = '已同步 '+clock(days[day].time)+' 的集合安排 · '+now;
});
$('#passes').innerHTML = ['周末通票','往返船票','展馆门票'].map((item,i)=>
  `<div class="pass"><span>拾途旅行　/　双日行程</span><b>${item}</b><span>林川　·　ST–260${i+1}　·　1 人</span></div>`).join('');
$('#all').onclick = e => {
  const open = $('#passes').classList.toggle('open');
  e.target.setAttribute('aria-expanded',String(open));
  e.target.textContent = open?'收起票券':'全部票券';
};
$('#reserve').onclick = () => {
  $('#release').hidden = false;
  $('#reserve').disabled = true;
  booking.start('正在核对周末讲解名额…',()=> '预约成功 · 周六 15:00 · A18',1700);
};
$('#release').onclick = () => {
  booking.stop('尚未预约');
  $('#reserve').disabled = false;
  $('#release').hidden = true;
  $('#reserve').focus();
};
changeDay(0);
booking.stop('尚未预约');
