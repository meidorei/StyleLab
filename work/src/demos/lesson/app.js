'use strict';
let parts=12;
let spread=false;
function drawArea() {
  const r=77, alpha=Math.PI/parts, x=r*Math.sin(alpha), y=r*Math.cos(alpha);
  const segment=`M0 0 L${-x} ${-y} A${r} ${r} 0 0 1 ${x} ${-y}Z`;
  $('#area svg').innerHTML=Array.from({length:parts},(_,i)=>{
    const angle=spread ? i%2*180 : i*360/parts;
    const cx=spread ? 200+(i-(parts-1)/2)*x : 200;
    const cy=spread ? 92+(i%2?-1:1)*y/2 : 92;
    return `<path d="${segment}" fill="${i%2?'#82bbd6':'#33579b'}" stroke="white" stroke-width=".8" transform="translate(${cx} ${cy}) rotate(${angle})"/>`;
  }).join('');
  $('#arrange').textContent=spread?'还原成圆':'拼成一排';
  $('#formula').textContent=spread?'面积仍为 πr²':'每块圆心角 '+360/parts+'°';
  selectOne($$('#area button:not(#arrange)'),$$('#area button')[parts===12?0:1]);
}
$$('#area .group button').forEach((b,i)=>b.onclick=()=>{ parts=(1+i)*12; drawArea(); });
$('#arrange').onclick=()=>{ spread=!spread; drawArea(); };

let layers=2;
let solution=false;
function drawVolume() {
  const blocks=[];
  for (let z=0;z<layers;z++) for (let i=0;i<3;i++) for (let j=0;j<3;j++) {
    const x=200+(i-j)*24, y=55+layers*12+(i+j)*12-z*24;
    blocks.push(`<g data-cell="${i}-${j}-${z}" transform="translate(${x} ${y})" stroke="white" stroke-width="1" stroke-linejoin="round">
      <path fill="#91d4bc" d="M0 -12 24 0 0 12 -24 0Z"/>
      <path fill="#398577" d="M-24 0 0 12V36L-24 24Z"/>
      <path fill="#205e5e" d="M0 12 24 0V24L0 36Z"/></g>`);
  }
  $('#volume svg').innerHTML=blocks.join('');
  $('#answer').textContent=solution?'9 × '+layers+' = '+9*layers+' 个':'每层 3 × 3 个';
  $('#count').textContent=solution?'隐藏答案':'查看答案';
  selectOne($$('#volume .group button'),$$('#volume button')[layers-1]);
}
$$('#volume .group button').forEach((b,i)=>b.onclick=()=>{ layers=i+1; solution=false; drawVolume(); });
$('#count').onclick=()=>{ solution=!solution; drawVolume(); };

function chain() {
  const value=+$('#height').value;
  $('#offset').value=value+' mm';
  const nodes=Array.from({length:8},(_,i)=>[39+46*i,92-value*(7-i)/7]);
  $('#chain svg').innerHTML=`<path d="M20 92H380" stroke="#8595ad" stroke-dasharray="4 4"/>
    <polyline points="${nodes.join(' ')}" stroke="#354876" stroke-width="6" fill="none"/>`+
    nodes.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="12" fill="${i?'#3c6097':'#cd5a39'}"/>`).join('');
}
$('#height').oninput=chain;
$('#lift').onclick=()=>{ $('#height').value=60; chain(); };
$('#flat').onclick=()=>{ $('#height').value=0; chain(); };
let finished=false;
function race() {
  const distance=+$('#length').value;
  $('#meters').value=distance+' cm';
  $('#distance svg').innerHTML=['#2f5a9c','#288777','#a9512e','#724f9c'].map((color,i)=>
    `<g transform="translate(0 ${32+i*40})"><text x="14" y="6" fill="#384961" font-size="16">${'ABCD'[i]}</text>
    <path d="M54 0h${distance}m0 -12v24" stroke="#bbc8d4" stroke-width="3"/>
    <rect x="${42+(finished?distance:0)}" y="-9" width="24" height="18" rx="5" fill="${color}"/></g>`).join('');
  $('#finish').disabled=finished;
  $('#start').disabled=!finished;
}
$('#length').oninput=race;
$('#finish').onclick=()=>{ finished=true; race(); };
$('#start').onclick=()=>{ finished=false; race(); };
drawArea();
drawVolume();
chain();
race();
