// Gallery charts pick one visual reading per style. Keep the date slider on the
// same axis as the points, including in the two gauges with a small history strip.
function coverGauge(id,values,day,showMean){
  const radial=id==='polaris',peak=Math.max(...values),ratio=values[day]/peak;
  const arc=radial?'M100 24a70 70 0 1 1-.01 0':'M18 121a82 82 0 0 1 164 0';
  const progress=(value,stroke,width,attrs='')=>
    `<path d="${arc}" pathLength="100" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${value*100} 100" ${attrs}/>`;
  const needle=amount=>{
    const a=(radial?2*amount-.5:1+amount)*Math.PI;
    const point=r=>[100+r*Math.cos(a),(radial?94:121)+r*Math.sin(a)];
    return `M${point(radial?55:65)}L${point(radial?87:98)}`;
  };
  const scale=radial?'':`<path d="${arc}" stroke="var(--ground)" stroke-width="23" pathLength="50" stroke-dasharray="1 1"/>`;
  const mean=showMean?`<path class="pd-mean-line" d="${needle(dailyMean(values)/peak)}"/>`:'';
  const pts=values.map((v,i)=>[12+176*i/(values.length-1),216-25*v/peak]);
  return sv('200 224',progress(1,'var(--rule)',19)+progress(ratio,'var(--signal)',19)+scale+mean+
    `<g fill="var(--pen)" text-anchor="middle"><text x="100" y="${radial?99:120}" font-size="36" font-weight="750">${Math.round(100*ratio)}%</text>
      <text x="100" y="${radial?127:154}" font-size="20">当日 / 峰值</text></g>
      <path d="M${pts.join(' L')}" stroke="var(--signal)" stroke-width="3"/>
      <circle cx="${pts[day][0]}" cy="${pts[day][1]}" r="6" fill="var(--pen)"/>`,'pd-graph mc-gauge');
}
function coverPlot(item,values,day,bars,mean){
  const id=item.id;
  if(id==='polaris'||id==='hud')return coverGauge(id,values,day,mean);
  const dots=id==='linear-eng',cascade=id==='stripe-fin',stairs=id==='darktech',stems=id==='geist'&&!bars;
  const column=bars&&!cascade&&!dots&&!['swiss-grid','pro-dark'].includes(id)||dots||id==='salesforce';
  const [lo,hi]=chartScale(values,column&&!dots||stems);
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
      const w=step*(id==='carbon' ? .76 : id==='salesforce' ? .37 : .55);
      const h=94-y,round=id==='salesforce'?w/2:id==='ant'?3:0;
      const cap=id==='carbon'?`<path d="M${x-w/2} ${y}h${w}" stroke="var(--signal)" stroke-width="3"/>`:'';
      return `<rect x="${x-w/2}" y="${y}" width="${w}" height="${h}" rx="${round}" fill="var(--signal)" opacity="${i===day ? 1 : id==='carbon' ? .18 : .42}"/>`+cap;
    }).join(''));
  }
  if(stems)return graph(pts.map(([x,y],i)=>
    `<path d="M${x} ${y}V94" stroke="var(--pen)" stroke-width="${i===day?4:1.5}"/>`+dot(x,y,'var(--pen)',i===day?3.1:1.85)).join(''));
  const line=stairs?'M'+pts.map(([x,y],i)=>i?'H'+x+'V'+y:[x,y]).join(' '):'M'+pts.join(' L');
  const strong=id==='swiss-grid',light=id==='pro-dark',fade='cover-fade-'+id;
  const paint=`<defs><linearGradient id="${fade}" x1="0" x2="${cascade?1:0}" y1="0" y2="1">
    <stop stop-color="${cascade?'var(--second)':'var(--signal)'}" stop-opacity="${cascade ? .95 : .45}"/>
    <stop offset="1" stop-color="var(--signal)" stop-opacity="${cascade ? .45 : 0}"/></linearGradient></defs>`;
  const area=strong||stairs?'':paint+`<path d="${line} V94 H${pad}Z" fill="url(#${fade})"/>`;
  const marker=strong?`<rect x="${x-6}" y="${y-6}" width="12" height="12" fill="var(--pen)"/>`:
    dot(x,y,'var(--signal)',2.95)+dot(x,y,'var(--sheet)',1.65);
  return graph((strong||light||cascade?'':grid)+area+
    `<path d="${line}" stroke="var(--signal)" stroke-linejoin="${strong?'miter':'round'}" stroke-width="${strong?6:3}"/>
    <path d="M${x} ${y}V96" stroke="var(--pen)" stroke-dasharray="3 3"/>`+marker);
}
function coverQuote(id,values,day){
  const length=values[day]/Math.max(...values)*100;
  if(id==='finance-terminal')return metricSparkline(values.slice(day-4,day+1));
  if(id==='command-ui'){
    const delta=values[day]/values[day-1]-1;
    const max=Math.max(...values.slice(-3).map((v,i)=>Math.abs(v/values[values.length-4+i]-1)));
    return `<i data-trend="${delta>=0?'up':'down'}" style="--length:${Math.abs(delta)/(max||1)*50}%"></i>`;
  }
  return `<i style="--length:${length}%"></i>`;
}
