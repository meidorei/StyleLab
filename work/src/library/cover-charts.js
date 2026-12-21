// The dial and its range share a centre. Redraw only the arc while dragging.
function coverGauge(value){
  const arc='M16 100a84 84 0 0 1 168 0';
  return sv('200 200',`<g stroke-width="20">
    <path d="${arc}" stroke="var(--rule)"/>
    <path d="${arc}" stroke="var(--signal)" pathLength="100" stroke-dasharray="${value} 100"/>
    <path d="${arc}" stroke="var(--ground)" stroke-width="22" pathLength="60" stroke-dasharray=".85 1.15"/></g>
    <text x="100" y="98" font-size="36" font-weight="700" text-anchor="middle" fill="var(--pen)">${value}%</text>`,'mc-gauge');
}
function coverMeter(n,s){
  const value=s.level??[68,42,86][n];
  return `<div class="mc-dial">${coverGauge(value)}${coverRange('level','调整仪表读数',100,value,value+'%')}</div>
    ${coverEdition(['功率','推力','电量'][n],'next','切换仪表','mc-go mc-change')}`;
}
function coverPlot(item,values,day,bars,mean){
  const id=item.id;
  const dots=id==='linear-eng',stairs=id==='darktech';
  const column=bars&&id!=='swiss-grid'||dots;
  const [lo,hi]=chartScale(values,column&&!dots);
  const span=values.length-1,step=320/(span+1),pad=column?step*.39:7;
  const yAt=v=>94-85*(v-lo)/(hi-lo);
  const pts=values.map((v,i)=>[pad+i*(320-2*pad)/span,yAt(v)]);
  const [x,y]=pts[day];
  const rule=mean?`<path class="pd-mean-line" d="M0 ${yAt(dailyMean(values))}H320"/>`:'';
  const graph=body=>sv('320 100',body+rule,'pd-graph mc-series')
    .replace('<svg ','<svg preserveAspectRatio="none" ');
  // A round stroke cap stays circular when the plot stretches to fit its panel.
  const dot=(x,y,color,size)=>`<path d="M${x} ${y}h.01" stroke="${color}" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:${size}cqw"/>`;
  if(dots){
    return graph(pts.map(([x,y],i)=>fills(9,k=>
      dot(x,92-k*10,92-k*10>=y?(i===day?'var(--pen)':'var(--signal)'):'var(--rule)',i===day?2.05:1.5))).join(''));
  }
  const grid=fills(4,i=>`<path d="M0 ${4+i*30}H320" stroke="var(--rule)" stroke-width=".8"/>`);
  if(column){
    return graph(grid+pts.map(([x,y],i)=>{
      const w=step*.55;
      return `<rect x="${x-w/2}" y="${y}" width="${w}" height="${94-y}" fill="var(--signal)" opacity="${i===day?1:.42}"/>`;
    }).join(''));
  }
  const line=stairs?'M'+pts.map(([x,y],i)=>i?'H'+x+'V'+y:[x,y]).join(' '):'M'+pts.join(' L');
  const strong=id==='swiss-grid',fade='cover-fade-'+id;
  const paint=`<defs><linearGradient id="${fade}" x1="0" x2="0" y1="0" y2="1">
    <stop stop-color="var(--signal)" stop-opacity=".45"/>
    <stop offset="1" stop-color="var(--signal)" stop-opacity="0"/></linearGradient></defs>`;
  const area=strong||stairs?'':paint+`<path d="${line} V94 H${pad}Z" fill="url(#${fade})"/>`;
  const marker=strong?`<rect x="${x-6}" y="${y-6}" width="12" height="12" fill="var(--pen)"/>`:
    dot(x,y,'var(--signal)',2.95)+dot(x,y,'var(--sheet)',1.65);
  return graph((strong?'':grid)+area+
    `<path d="${line}" stroke="var(--signal)" stroke-linejoin="${strong?'miter':'round'}" stroke-width="${strong?6:3}"/>
    <path d="M${x} ${y}V96" stroke="var(--pen)" stroke-dasharray="3 3"/>`+marker);
}
function coverQuote(id,values,day){
  const length=values[day]/Math.max(...values)*100;
  if(id==='finance-terminal')return metricSparkline(values.slice(day-4,day+1));
  return `<i style="--length:${length}%"></i>`;
}
