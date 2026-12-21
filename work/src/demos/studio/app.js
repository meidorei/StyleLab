'use strict';
let contour=0;
let color=0;
let tool=0;
const inks=['#a23922','#225343','#293e78'];
const marks=[];
const shapes = [
  '<rect x="-11" y="-11" width="22" height="22" rx="3"/>',
  '<path d="M0-14Q-20 10 0 12Q20 10 0-14Z"/>',
  '<circle r="11"/>'
];
const flower = Array.from({length:12},(_,i)=>`<circle cy="-70" r="41" transform="rotate(${i*30})"/>`).join('')+'<circle r="74"/>';
const emblems=[flower,'<circle r="105"/>','<rect x="-98" y="-98" width="196" height="196" rx="21"/>'];
function render() {
  $('#emblem').setAttribute('fill',inks[color]);
  $('#emblem').innerHTML=emblems[contour];
  $('#ownerText').textContent=$('#owner').value;
  $('#signature').setAttribute('visibility',$('#sign').checked?'visible':'hidden');
  $('#sample').innerHTML=`<svg viewBox="-16 -16 32 32" width="32" fill="${inks[color]}">${shapes[tool]}</svg>`;
  $('#marks').innerHTML=marks.map(m=>`<g transform="translate(${m.x} ${m.y})" fill="${m.ink}">${shapes[m.tool]}</g>`).join('');
  $('#undo').disabled=!marks.length;
  $('#stamp').disabled=marks.length===12;
  $('#note').textContent='已盖 '+marks.length+' / 12 枚';
}
function choices(selector,update) {
  const buttons=$$(selector+' button');
  buttons.forEach((b,i)=>b.onclick=()=>{ selectOne(buttons,b); update(i); render(); });
  selectOne(buttons,buttons[0]);
}
choices('#outline',i=>contour=i);
choices('#ink',i=>color=i);
choices('#tool',i=>tool=i);
function add(x,y) {
  if (marks.length===12) return;
  marks.push({x:Math.round(Math.max(14,Math.min(x,346))),y:Math.round(Math.max(14,Math.min(y,446))),tool,ink:inks[color]});
  render();
}
$('#print').onclick=e=>{
  const point=new DOMPoint(e.clientX,e.clientY).matrixTransform($('#print').getScreenCTM().inverse());
  add(point.x,point.y);
};
$('#stamp').onclick=()=>add(310-(marks.length%4)*30,406-Math.floor(marks.length/4)*32);
$('#undo').onclick=()=>{ marks.pop(); render(); };
$('#owner').oninput=render;
$('#sign').onchange=render;
$('#export').onclick=()=>{
  const svg = new XMLSerializer().serializeToString($('#print'));
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  a.download='藏书票.svg';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  $('#note').textContent='已生成藏书票.svg';
};
render();
