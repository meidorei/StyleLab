// Poster graphics are shared by the live editor, gallery covers and offline SVG exports.
const posterChoices=['日蚀','阶梯','轨道','花序'];
function posterPalette(item){
  const [ground,sheet,ink,a,b]=item.design.colors;
  const accent={
    maximal:[ground,ink,'#6d2d91',a],bauhaus:['#1b3b88',sheet,b,'#fe5630'],
    blueprint:['#dbeeff','#103988','#2871be','#c36913'],figma:['#e9ddff','#302152','#6437bc','#ed6a48'],
    craft:['#f7dfaa','#482724','#aa442c','#286460'],notpretty:[ground,ink,b,a],
    halftone:['#ffe7d1',ink,'#b3282f','#08797b'],spectrum:['#4c206a',ink,'#fcd34d',a]
  };
  // Keep both printing inks distinct when changing the stock, including on export.
  if(item.id==='riso')return [
    [sheet,ink,a,ink],['#fff2de','#202668','#2142b5',b],
    [ink,sheet,'#ff7764','#ffe9b2'],['#ffd6cb','#17265a','#d12d29','#314ab6']
  ];
  if(item.id==='acid')return [
    [sheet,ink,a,b],[ground,a,b,'#e6e6e0'],[ink,ground,b,'#7e9c0c'],['#32224a',ink,'#bbFF13','#d3a3fa']
  ];
  // A neutral primary and text can be almost identical. Give these stocks
  // distinct light and dark impressions instead of dropping a printed layer.
  if(['minimal','mono','twitter','filmnoir','uber'].includes(item.id)){
    const cool=['twitter','uber'].includes(item.id);
    const mid=cool?'#708399':item.id==='mono'?'#808080':'#958c7d';
    const stone=item.id==='filmnoir'?'#766142':cool?'#ccd8e2':item.id==='mono'?'#dddddd':'#cac4b5';
    return [[sheet,ink,a,b],[a,overColor(a),mid,b],[ink,sheet,b,stone],[mid,overColor(mid),sheet,a]];
  }
  if(item.id==='contrast')return [
    [sheet,ink,a,b],[a,ground,'#037889','#363636'],[ink,sheet,'#06439d','#4e6500'],[b,ground,'#361c96','#807500']
  ];
  const inverse=item.design.treatment==='swiss'?[ink,sheet,item.id==='swiss-edit'?b:'#858585',a]:item.id==='blueprint'?['#fff3db','#0b397c','#ab571a','#3689cb']:[ink,sheet,b,a];
  const base=item.id==='maximal'?[sheet,ink,'#81268c',a]:[sheet,ink,a,b];
  return [base,[a,overColor(a),b,ink],inverse,accent[item.id]||[ground,overColor(ground),b,a]]
    .map(([paper,text,shape,detail])=>[paper,text,posterInk(paper,shape),posterInk(paper,detail)]);
}

// Keep near-neutral lines legible without dulling complementary hues.
function posterInk(paper,color){
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const surface=rgb(paper),ink=rgb(color);
  if(ink.some((v,i)=>Math.abs(v-surface[i])>=120))return color;
  const target=overColor(paper)==='#ffffff'?255:0;
  let value=color;
  for(let j=1;j<=8&&+contrastRatio(paper,value)<1.58;j++){
    value='#'+ink.map(v=>Math.round(v+(target-v)*j/10).toString(16).padStart(2,'0')).join('');
  }
  return value;
}

// Each family changes the construction of the same four motifs. Keep the drawing
// self-contained so a downloaded SVG works offline as a separate document.
function posterSeries(item,n,[paper,ink,figure,trim]){
  const look=item.id==='youtube'?'reel':item.design.treatment;
  const tone=i=>[figure,trim,ink][i%3];
  const radial=(count,body)=>fills(count,i=>`<g transform="rotate(${360*i/count})">${body(i)}</g>`);
  const disc=(r,color,x=0,y=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const orbit=(rx,ry,color,w=3)=>`<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  const stack=body=>fills(6,i=>`<g transform="translate(0 ${110-i*44})">${body(i,266-i*37,tone(i))}</g>`);
  const marks=`<g fill="none" stroke="${ink}" stroke-width="2">${fills(4,i=>`<path transform="translate(200 219) rotate(${i*90})" d="M-151 -128V-151H-128"/>`)}</g>`;
  if(look==='foil'){
    const gleam=i=>[figure,trim,ink,trim,figure,paper][i%6];
    const edge=`stroke="${ink}" stroke-width="1"`;
    const gleams=`<g fill="${ink}"><path d="M64 76Q66 98 86 99Q65 102 64 122Q62 100 42 99Q62 98 64 76"/>
      <path d="M327 284Q331 320 365 321Q330 323 327 357Q326 323 290 321Q326 319 327 284"/></g>`;
    let art;
    if(n===0)art=radial(60,i=>`<path d="M-8 -137L-2 -17H2L8 -137Z" fill="${gleam(Math.floor(i/2))}"/>`)+disc(62,paper,23,-10)+disc(41,ink,23,-10)+disc(10,paper,23,-10);
    if(n===1)art=stack((i,w,t)=>`<path d="M-138 19L-120 -19H${w-120}L${w-138} 19Z" fill="${t}" ${edge}/>
      <path d="M-121 -16H${w-125}L-132 14Z" fill="${gleam(i+2)}"/><path d="M-110 -11H${w-129}" stroke="white" stroke-width="3"/>`);
    if(n===2)art=radial(6,i=>orbit(134,56,ink,22)+orbit(134,56,gleam(i),19)+orbit(129,51,paper,3))+disc(20,ink);
    if(n===3)art=radial(24,i=>`<path d="M0 0Q-62 -76 -10 -143Q18 -66 0 0" fill="${gleam(i)}" ${edge}/><path d="M-10 -139Q-38 -80 -17 -50" fill="none" stroke="#fff" stroke-width="2.5"/>`)+disc(27,ink)+disc(12,paper);
    return ['IRIDESCENCE',art,gleams];
  }
  if(['mesh','aura'].includes(look)){
    const hue=i=>i%5===0?ink:i%2?trim:figure;
    const shape=(i,form)=>`<${form} stroke="${hue(i)}" stroke-width="${i%5?2:3}" fill="none" stroke-opacity=".9"/>`;
    const backdrop=`<g fill="${figure}" opacity=".38">${fills(25,i=>`<circle cx="${210+i*3}" cy="${206-i*3}" r="${137-i*5}" opacity=".078"/>`)}</g>`;
    let art;
    if(n===0)art=disc(124,figure)+fills(27,i=>`<circle cx="${i*1.55}" cy="${-i*.95}" r="${132-i*4}" stroke="${i%5?trim:ink}" stroke-width="2.7" fill="none"/>`)+disc(44,paper,46,-19);
    if(n===1)art=fills(26,i=>`<g transform="translate(${i*3-34} ${i*9-117}) rotate(${i*.8-12})">${shape(i,`rect x="-${56+i*2}" y="-15" width="${112+i*4}" height="30" rx="15"`)}</g>`);
    if(n===2)art=radial(26,i=>shape(i,'ellipse cx="30" rx="116" ry="62"'))+disc(22,ink);
    if(n===3)art=radial(36,i=>shape(i,'path d="M0 -27C-123 -94 -19 -181 0 -128C27 -76 44 -40 0 -27Z"'))+disc(21,figure);
    return [look==='mesh'?'COLOR FIELDS':'AURORA',art,backdrop];
  }
  if(['glass','vision','liquid','frost','mica','aero','arc','stripe','native','assistant'].includes(look)){
    const name=look==='liquid'?'LIQUID OPTICS':look==='frost'?'FROST':'REFRACTION';
    const pane=(geometry,fill)=>`<${geometry} fill="${fill}" fill-opacity=".46" stroke="${ink}" stroke-opacity=".79" stroke-width="1.7"/>`;
    const backdrop=`<g fill="${figure}" opacity=".26">${fills(18,i=>`<circle cx="${240-i*4}" cy="${178+i*3}" r="${130-i*6}" fill-opacity=".18"/>`)}</g>`;
    let art;
    if(n===0)art=disc(123,figure,-15)+fills(11,i=>pane(`circle cx="${i*9-47}" cy="${-16+i*3}" r="${62+i*3}"`,i%4===0?ink:trim));
    if(n===1)art=disc(64,figure,64,-56)+disc(40,trim,-75,80)+fills(7,i=>
      pane(`rect x="${i*20-139}" y="${88-i*36}" width="${258-i*19}" height="55" rx="14"`,i%2?figure:trim));
    if(n===2)art=radial(14,i=>pane('ellipse rx="140" ry="53" cx="0" cy="0"',i%2?paper:trim))+disc(44,figure);
    if(n===3)art=radial(16,i=>pane('ellipse cx="0" cy="-64" rx="42" ry="78"',i%2?figure:trim))+disc(26,ink);
    return [name,art,backdrop];
  }
  if(['leaf','japan','wash','seal','warm','sketch','script','nouveau','cut'].includes(look)){
    const sun=['seal','wash','japan'].includes(look);
    const stroke=`stroke="${ink}" stroke-width="1.65" fill="none"`;
    let art;
    if(n===0)art=disc(126,figure)+disc(99,trim,31,-31)+fills(8,i=>`<path d="M-107 ${54+i*8}Q-48 ${23+i*11} 9 ${54+i*8}T104 ${54+i*8}" ${stroke}/>`);
    if(n===1)art=disc(41,sun?figure:trim,77,-85)+fills(6,i=>{
      const y=i*38-76,w=130-i*19;
      return `<path d="M-141 ${y}Q-89 ${y-64} -47 ${y-36}T${w} ${y-11}L${w+7} ${y+24}Q-64 ${y+46} -141 ${y+13}Z" fill="${[trim,figure,ink][i%3]}" stroke="${paper}" stroke-width="1.9"/>`;
    });
    if(n===2)art=disc(64,figure,-18,2)+radial(7,i=>`<path d="M-118 -16C-76 -153 96 -108 133 8S-99 97 -118 -16Z" stroke="${i%2?trim:ink}" stroke-width="3" fill="none"/>`);
    if(n===3)art=radial(12,i=>`<path d="M0 0Q-56 -83 -12 -143Q38 -101 0 0Z" fill="${i%2?figure:trim}" stroke="${paper}" stroke-width="1.3"/>
      <path d="M0 0Q-17 -60 -12 -121" ${stroke}/>`)+disc(22,ink);
    const seal=sun?`<rect x="33" y="70" width="26" height="37" fill="${figure}"/><path stroke="${paper}" stroke-width="2.6" d="M39 77H53V101H39ZM46 77V102M39 85H53M39 92H53"/>`:'';
    return [sun?'四时  /  SEASONS':'FIELD NOTES',art,seal];
  }
  if(['lux','deco','noir','archive','press','article','print','notebook'].includes(look)){
    const classic=['lux','deco','noir'].includes(look);
    const frame=`<g fill="none" stroke="${ink}" stroke-width="1.4"><rect x="24" y="65" width="352" height="307"/>
      ${classic?'<rect x="29" y="70" width="342" height="297"/>':''}</g>`;
    let art;
    if(n===0)art=disc(131,figure)+disc(113,trim,16)+radial(42,()=>`<path d="M0 -139V-108" stroke="${ink}" stroke-width="2"/>`)+disc(76,paper,37);
    if(n===1)art=stack((i,w,t)=>`<path d="M-${w/2} 21V-16L-${w/2-6} -23H${w/2-6}L${w/2} -16V21Z" fill="${t}"/>
       <path d="M-${w/2-11} -15H${w/2-11}M-${w/2-11} -9H${w/2-11}" stroke="${paper}" stroke-width="2.5"/>`)+
       `<path d="M0 -142V142" stroke="${paper}" stroke-width="5"/>`;
    if(n===2)art=radial(11,i=>orbit(138,68,i%3?ink:figure,i%3?1.4:4))+disc(39,trim)+disc(22,paper);
    if(n===3)art=radial(20,i=>`<path d="M0 0Q-47 -67 0 -141Q47 -67 0 0ZM0 -31V-123" stroke="${ink}" stroke-width="2" fill="${i%2?figure:trim}"/>`)+disc(29,paper)+disc(17,ink);
    return [classic?'ÉDITION   /   NUMÉRO':'FORM & TYPE',art,frame];
  }
  if(['terminal','engine','blue','neon','synth','hud','dark','editor'].includes(look)){
    const grid=`<g stroke="${ink}" opacity=".19" stroke-dasharray="2 5" stroke-width="1.5">
      ${fills(11,i=>`<path d="M${50+i*30} 69V369M50 ${69+i*30}H350"/>`)}</g>`;
    let art;
    if(n===0)art=disc(115,figure)+`<g transform="translate(24 0)">${fills(14,i=>orbit(114-i*6,114-i*6,i%3?ink:trim,2.25))}</g>`;
    if(n===1)art=stack((i,w,t)=>`<path d="M-136 17H${w-136}V-16H-136Z" stroke="${ink}" stroke-width="2.5" fill="${t}" fill-opacity=".65"/>
      <path d="M-130 13H${w-146}" stroke="${paper}" stroke-width="21" stroke-dasharray="2 6" transform="translate(0 -12)"/>
      <path d="M${w-124} 0H139" stroke="${ink}" stroke-dasharray="3 5" stroke-width="1.6"/>
      <circle cx="138" r="3.4" fill="${ink}"/>`);
    if(n===2)art=radial(5,i=>orbit(143,51,i%3?ink:trim,4)+disc(10,figure,143))+disc(39,figure)+orbit(52,52,ink,1.6);
    if(n===3)art=radial(16,i=>`<path d="M0 -21L-26 -91L0 -145L26 -91Z" stroke="${ink}" fill="${i%2?trim:figure}" fill-opacity=".52" stroke-width="2.2"/>`)+disc(17,ink);
    return ['VECTOR  /  SYS.0'+(n+1),art,(item.id==='darktech'?'':marks)+grid];
  }
  if(['rack','soft','tape','chrome','industrial','iso'].includes(look)){
    let art;
    if(n===0)art=disc(137,trim)+radial(36,()=>`<path d="M0 -123V-137" stroke="${ink}" stroke-width="4"/>`)+disc(109,figure)+disc(94,paper,13)+disc(65,ink,24);
    if(n===1)art=stack((i,w,t)=>`<path fill="${t}" d="M-136 -8H${w-151}V21H-136Z"/>
      <path fill="${ink}" d="M${w-151} -8l18 -14V7l-18 14Z"/>
      <path fill="${t}" d="M-136 -8l18 -14H${w-133}l-18 14Z"/>
      <path fill="#fff" opacity=".43" d="M-136 -8l18 -14H${w-133}l-18 14Z"/>
      <path d="M-131 -4V17" stroke="${paper}" stroke-width="3"/>`);
    if(n===2)art=fills(12,i=>`<g transform="translate(0 ${i*16-88})">${orbit(109,42,tone(i),6)}</g>`);
    if(n===3)art=radial(16,i=>`<path d="M-6 -25Q-43 -120 -5 -143L20 -135Q-7 -74 13 -31Z" fill="${tone(i)}" stroke="${paper}" stroke-width="2"/>`)+disc(36,ink)+disc(17,paper);
    return ['OBJECT NO. 0'+(n+1),art,marks];
  }
  if(['pixel','retro'].includes(look)){
    // Rasterise the motif into a finite grid of vector tiles, with deliberate gaps.
    const tiles=fills(17,y=>fills(17,x=>{
      const dx=x-8,dy=y-8,d=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
      if(n!==1&&d>8.25)return '';
      let color;
      if(n===0)color=Math.hypot(dx-2,dy+1)<5?ink:dx>0?trim:figure;
      if(n===1&&x<=y+1)color=tone(Math.floor(y/3));
      if(n===2&&Math.abs(Math.cos(3*angle))*5+2.6>d)color=dx*dy<0?trim:ink;
      if(n===3&&Math.abs(Math.cos(4*angle))*5+3.2>d)color=d<2?ink:dx*dy<0?figure:trim;
      return color?`<rect x="${dx*16-7}" y="${dy*16-7}" width="14" height="14" fill="${color}"/>`:'';
    }));
    return ['BITMAP 17 × 17',tiles,''];
  }
  if(['vinyl','stage','night','reel','stories','steam','channel'].includes(look)){
    let art;
    if(n===0)art=disc(143,trim)+fills(16,i=>orbit(138-i*5,138-i*5,ink,1.5))+disc(72,figure,13,-16)+disc(11,paper);
    if(n===1)art=fills(13,i=>`<rect x="${i*21-135}" y="${92-i*18}" width="16" height="${36+i*18}" rx="8" fill="${tone(Math.floor(i/3))}"/>
      <rect x="${i*21-135}" y="${71-i*18}" width="16" height="11" fill="${ink}"/>`);
    if(n===2)art=radial(9,i=>`<g transform="translate(0 32)">${orbit(130,50,tone(i),5)}</g>`)+disc(27,figure);
    if(n===3)art=radial(24,i=>`<rect x="-10" y="${i%2?-114:-140}" width="20" height="${i%2?83:109}" rx="10" fill="${tone(i)}"/>`)+disc(19,ink);
    return ['FREQUENCY',art,''];
  }
  if(['clay','round','toy','bubble','forum','tiles','sale','weui','flat','bento'].includes(look)){
    let art;
    if(n===0)art=disc(135,figure)+disc(95,trim,41)+disc(64,ink,-22,-15)+disc(12,paper,-49,-42);
    if(n===1)art=stack((i,w,t)=>`<rect x="-134" y="-20" width="${w}" height="40" rx="20" fill="${t}"/>
      <path d="M-112 -10H${w-158}" stroke="${paper}" opacity=".55" stroke-linecap="round" stroke-width="5"/>`);
    if(n===2)art=radial(3,i=>orbit(135,64,tone(i),11)+disc(13,ink,137))+disc(42,figure);
    if(n===3)art=radial(10,i=>`<ellipse rx="38" ry="63" cy="-77" fill="${tone(i)}"/>`)+disc(56,paper)+disc(39,ink);
    return ['SOFT SHAPES',art,''];
  }
  if(['dot','loud','pop','bold','block'].includes(look)){
    const line=`stroke="${ink}" stroke-width="5" stroke-linejoin="round"`;
    let art;
    if(n===0)art=`<circle r="136" fill="${trim}" ${line}/><circle cx="30" cy="-18" r="102" fill="${figure}" ${line}/>`+disc(45,ink,-3,15);
    if(n===1)art=stack((i,w,t)=>`<path d="M-134 -22H${w-134}V21H-134Z" fill="${t}" ${line}/><circle cx="-113" r="9" fill="${paper}" ${line}/>`);
    if(n===2)art=radial(3,i=>orbit(136,69,ink,23)+orbit(136,69,tone(i),14))+disc(42,ink)+disc(31,paper);
    if(n===3)art=radial(12,i=>`<path d="M0 0L-31 -107L0 -141L31 -107Z" fill="${i%2?trim:figure}" ${line}/>`)+disc(40,ink)+disc(31,paper);
    return ['NOISY FORMS',art,marks];
  }
  // A strict column grid for the remaining geometric and functional styles.
  const grid=`<g stroke="${ink}" stroke-width="1.3" opacity=".18">${fills(6,i=>`<path d="M${27+i*69} 65V373"/>`)}</g>`;
  let art;
  if(n===0)art=disc(134,figure)+`<path d="M0 -134A134 134 0 0 1 0 134Z" fill="${trim}"/>`+disc(67,ink,-28);
  if(n===1)art=stack((i,w,t)=>`<path fill="${t}" d="M-135 20H${w-135}V-20H-135Z"/>`);
  if(n===2)art=radial(3,i=>orbit(139,49,tone(i),8))+disc(30,ink);
  if(n===3)art=radial(8,i=>`<path d="M0 0L-37 -90A37 37 0 1 1 37 -90Z" fill="${tone(i)}" stroke="${paper}" stroke-width="2"/>`)+disc(38,ink);
  return ['GRID SYSTEM',art,grid];
}
const posterFamilies=[
  'Arial, Microsoft YaHei, sans-serif','Segoe UI, Microsoft YaHei, sans-serif',
  'Georgia, Songti SC, SimSun, serif','Consolas, Courier New, Microsoft YaHei, monospace'
];
function posterTitleType(item,choice=0){
  if(choice)return posterFamilies[choice];
  const {id,design:{treatment:look}}=item;
  if(['acid','notpretty'].includes(id))return 'Impact, Arial Black, Microsoft YaHei, sans-serif';
  if(['brutal-mono','darktech','blueprint'].includes(id)||['editor','blue','engine','terminal','pixel','hud','tape','retro','industrial','synth','neon','mono'].includes(look))return posterFamilies[3];
  if(['maximal','riso'].includes(id)||['dot','block','pop','bold','loud','stage','vinyl','reel'].includes(look))return 'Arial Black, Microsoft YaHei, sans-serif';
  if(['paper','halftone'].includes(id)||['cut','leaf','warm','print','lux','japan','press','archive','wash','script','seal','nouveau','deco','noir','article'].includes(look))return posterFamilies[2];
  if(['sketch','notebook'].includes(look))return 'Segoe Print, KaiTi, cursive';
  if(['mica','glass','soft','vision','foil','clay','frost','arc','night','native','liquid','aura','round','toy'].includes(look))return posterFamilies[1];
  return posterFamilies[0];
}
function posterLettering(s,item,title,font){
  const {id,design:{treatment:look}}=item;
  const display=!s.type&&['acid','brutal-mono'].includes(id);
  const weight=s.type?700:id==='acid'?400:['maximal','notpretty'].includes(id)?900:['lux','deco','press','wash','nouveau'].includes(look)?500:700;
  const anchor=['deco','nouveau','lux','japan','wash','script','leaf','noir','seal'].includes(look)?'middle':'start';
  const spaced=!s.type&&['deco','lux','clean','japan','engine','noir','seal','leaf'].includes(look);
  const spacing=spaced?3:id==='acid'?1:-1;
  // Measure the chosen local face, including CJK fallback. The SVG stores its own
  // text length so the exported baseline survives substitution on another device.
  const ctx=posterLettering.context??=document.createElement('canvas').getContext('2d');
  ctx.font=weight+' 100px '+font;
  const metrics=ctx.measureText(title),width=Math.max(metrics.width,metrics.actualBoundingBoxRight+metrics.actualBoundingBoxLeft,1);
  const height=metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent;
  const maxWidth=display?347:350;
  const size=Math.min(display?98:90,(maxWidth-spacing*title.length)*100/width,9400/Math.max(height,1));
  const length=display?Math.min(maxWidth,width*1.28):Math.min(maxWidth,Math.max(size*width/100+spacing*(title.length-1),1));
  const baseline=Math.min(483,445+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)*size/200);
  const italic=id==='acid'&&!s.type?' transform="translate(0 431) skewX(-12) translate(0 -431)"':'';
  return `font-family="${font}" font-weight="${weight}" x="${anchor==='middle'?200:display?24:23}" y="${baseline.toFixed(2)}" text-anchor="${anchor}" font-size="${size.toFixed(2)}" letter-spacing="${spacing}" textLength="${length.toFixed(2)}" lengthAdjust="spacingAndGlyphs"${italic}`;
}
function posterStickers(s,paper,ink,figure,trim){
  const places=[
    [[68,123,-13],[312,286,12],[82,327,9]],
    [[323,124,16],[89,233,-18],[276,321,-7]],
    [[301,317,20],[127,110,-8],[295,142,12]]
  ][s.stickers||0];
  const layer=(i,content)=>{
    const [x,y,angle]=places[i];
    return `<g transform="translate(${x} ${y}) rotate(${angle})" stroke="${ink}" stroke-width="3">${content}</g>`;
  };
  const burst=fills(24,i=>{
    const a=Math.PI*i/12,r=i%2?36:53;
    return (i?'L':'M')+Math.round(r*Math.cos(a))+' '+Math.round(r*Math.sin(a));
  });
  return layer(0,`<path d="${burst}Z" fill="${trim}"/><g fill="${ink}"><circle cx="-10" cy="-5" r="3"/><circle cx="10" cy="-5" r="3"/></g><path d="M-14 9Q0 24 14 9" stroke-width="5" fill="none"/>`)+
    layer(1,`<rect x="-61" y="-26" width="128" height="62" fill="${ink}"/><rect x="-65" y="-31" width="128" height="62" fill="${paper}"/><text y="14" text-anchor="middle" stroke="none" font-size="41" font-weight="900">YES!</text><path d="M-48 21H46" stroke-width="4"/>`)+
    layer(2,`<ellipse rx="53" ry="28" fill="${figure}"/><path d="M-27 0H26M11 -13L26 0 11 13" fill="none" stroke="${paper}" stroke-width="8"/>`);
}
function constructionMarks(){
  return `<g stroke="#3172c4" stroke-width="1.3" stroke-dasharray="5 4" fill="none" pointer-events="none">
    <path d="M200 54V383M28 219H372M42 61L358 377M42 377L358 61"/>
    <circle cx="200" cy="219" r="132"/><rect x="68" y="87" width="264" height="264"/></g>`;
}
// Leave the entire selection inside the two rules, including its resize handles.
function vectorOffset(scale,x=0,y=0){
  const radius=Math.ceil(158*scale/100);
  const fit=(value,limit)=>Math.round(Math.max(-limit,Math.min(limit,value)));
  return {dx:fit(x,190-radius),dy:fit(y,165-radius)};
}
function posterSVG(s,item,editing=false){
  const id=item.id;
  const [paper,ink,figure,trim]=posterPalette(item)[s.palette];
  const images=[
    `<circle r="136" fill="${figure}"/><path d="M0-136a136 136 0 0 1 0 272Z" fill="${trim}"/><circle r="67" cy="-20" fill="${ink}"/>`,
    fills(6,i=>`<path d="M-145 ${130-i*40} H${131-i*41} v-42 H-145Z" fill="${[figure,trim,ink][i%3]}"/>`),
    fills(9,i=>`<ellipse rx="148" ry="49" transform="rotate(${i*20})" stroke="${i%3===0?trim:ink}" stroke-width="3" fill="none"/>`)+`<circle r="39" fill="${figure}"/>`,
    fills(12,i=>`<ellipse ry="72" rx="33" cy="-71" transform="rotate(${i*30})" fill="${i%2?figure:trim}" stroke="${ink}" stroke-width="2"/>`)+`<circle r="42" fill="${paper}" stroke="${ink}" stroke-width="3"/>`
  ];
  let background='',name='OPEN STUDIO';
  if(id==='paper'||(id==='craft'&&s.shape!==3)){
    name='CUT / FOLD';
    const layer=(path,fill)=>`<path d="${path}" fill="#331c24" opacity=".25" transform="translate(4 8)"/>
      <path d="${path}" fill="${fill}" stroke="${paper}" stroke-width="1.4"/>`;
    images[0]=layer('M0 -139A139 139 0 1 0 .1 -139Z',figure)+layer('M0 -139A139 139 0 0 1 0 139Z',trim)+layer('M-57 -9a65 65 0 1 0 130 0a65 65 0 1 0 -130 0',ink);
    images[1]=fills(6,i=>layer(`M-138 ${127-i*39}l${265-i*35} -2 6 -57 -${270-i*35} 4Z`,[figure,trim,ink][i%3]));
    images[2]=fills(7,i=>`<g transform="rotate(${i*26})">${layer('M-140 0Q-73 -66 140 0Q-54 78 -140 0',i%2?trim:figure)}</g>`)+`<circle r="29" fill="${ink}"/>`;
    images[3]=fills(12,i=>`<g transform="rotate(${i*30})">${layer('M-1 0Q-64 -61 -10 -146Q55 -115 -1 0',i%3?figure:trim)}</g>`)+`<circle r="44" fill="${ink}"/>`;
  }else if(id==='riso'){
    name='INK 01 + 02';
    const split=(first,second)=>`<g fill="${figure}">${first}</g><g fill="${trim}" opacity=".87" style="mix-blend-mode:${s.palette===2?'screen':'multiply'}" transform="translate(6 -5)">${second}</g>`;
    images[0]=split('<circle cx="-43" r="102"/>','<circle cx="37" r="102"/><circle cx="-54" cy="-77" r="27"/>');
    const stairs=n=>fills(6,i=>i%2===n?`<path d="M-136 ${133-i*43}h${262-i*41}v-60H-136Z"/>`:'');
    images[1]=split(stairs(0),stairs(1));
    const orbit=ink=>fills(5,i=>`<ellipse rx="141" ry="55" transform="rotate(${i*36})" fill="none" stroke="${ink}" stroke-width="7"/>`);
    images[2]=split(orbit(figure),`<g transform="rotate(12)">${orbit(trim)}</g><circle r="42"/>`);
    const flower=()=>fills(8,i=>`<ellipse ry="79" rx="41" cy="-61" transform="rotate(${i*45})"/>`);
    images[3]=split(flower(),`<g transform="rotate(22.5) scale(.92)">${flower()}</g>`)+`<circle r="31" fill="${paper}"/>`;
    background=`<g transform="translate(200 219)" fill="none" stroke-width="1.6">${fills(4,i=>`<g transform="rotate(${i*90})"><path d="M-141 -135h12m-6 -6v12" stroke="${figure}"/><circle r="5" cx="-133" cy="-136" stroke="${trim}"/></g>`)}</g>`;
  }else if(id==='poly'){
    name='FACETS';
    const planes=[figure,trim,ink,trim,figure];
    const fan=(r,count,x,y)=>fills(count,i=>{
      const point=n=>[Math.round(r*Math.cos(n*2*Math.PI/count)),Math.round(r*Math.sin(n*2*Math.PI/count))];
      return `<path d="M${x} ${y}L${point(i)} ${point(i+1)}Z" fill="${planes[i%5]}" opacity="${i%2?1:.64}"/>`;
    });
    images[0]=fan(144,18,-31,42)+fan(74,9,15,-18);
    images[1]=fills(6,i=>`<g transform="translate(-137 ${130-i*42})"><path d="M0 0H${270-i*40}v-42H0Z" fill="${planes[i%5]}"/><path d="M0 0L${270-i*40} -42H0Z" fill="${planes[(i+2)%5]}" opacity=".72"/></g>`);
    images[2]=fills(6,i=>`<path transform="rotate(${i*30})" d="M-143 0L0 -64L143 0L0 64Z" fill="none" stroke="${planes[i%5]}" stroke-width="5"/>`)+fan(54,8,17,14);
    images[3]=fills(10,i=>`<g transform="rotate(${i*36})"><path d="M0 0L-40 -90L0 -150Z" fill="${figure}"/><path d="M0 0L40 -90L0 -150Z" fill="${trim}"/></g>`)+fan(49,10,-12,3);
  }else if(id==='acid'){
    name='AFTER HOURS';
    background=`<g transform="translate(324 29) skewX(-18)" fill="${ink}">${fills(8,i=>`<rect width="4" height="17" x="${i*7-64}" y="-8"/>`)}</g>`;
  }else if(id==='brutal-mono'){
    name='BLOCK_0'+(s.shape+1);
    background=`<path d="M24 50H376M24 382H376" stroke="${ink}" stroke-width="6"/>`;
  }else if(id==='blueprint'){
    name='PLATE / 400 × 510';
    background=`<g stroke="${ink}" opacity=".21">${fills(19,i=>`<path d="M${20+i*20} 62V376M14 ${65+i*17}H386" stroke-width="${i%4? .75:1.5}"/>`)}</g>
      <g stroke="${trim}" stroke-width="1.5" stroke-dasharray="8 5"><path d="M200 58V380M12 219H388"/><circle cx="200" cy="219" r="121" fill="none"/></g>`;
  }else if(id==='halftone'){
    name='TWO INKS';
    background=`<g stroke="${trim}" stroke-linecap="round" stroke-dasharray=".1 11" opacity=".65">${fills(27,i=>`<path d="M${i%2?29:24} ${72+i*11}H375" stroke-width="${2+(i%14)*.32}"/>`)}</g>`;
  }else if(id==='maximal'){
    name='MORE / MORE';
    background=`<g fill="none" stroke="${trim}" stroke-width="6">${fills(9,i=>`<path d="M26 ${91+i*31}Q200 ${25+i*31} 374 ${91+i*31}"/>`)}</g>`;
  }else if(id==='notpretty'){
    name='ROUGH CUT';
    background=`<path d="M22 90L371 59L345 164L84 128Z" fill="${trim}"/><path d="M47 316L349 276L358 368L34 341Z" fill="${item.design.colors[0]}"/>`;
  }else if(id==='craft'){
    name='PAPER CUTS';
    images[3]=fills(10,i=>`<g transform="rotate(${i*36})"><path d="M0 0Q-94 -107 0 -151Q74 -69 0 0Z" fill="${ink}" opacity=".18" transform="translate(4 5)"/><path d="M0 0Q-94 -107 0 -151Q74 -69 0 0Z" fill="${i%2?trim:figure}"/><path d="M0 0L0 -151Q74 -69 0 0Z" fill="white" opacity=".18"/></g>`)+`<circle r="39" fill="${paper}"/>`;
  }else if(id==='spectrum'){
    name='COLOR STUDIES';
    images[1]=fills(6,i=>`<g transform="translate(${i*30-75} ${90-i*36})"><rect x="-69" y="-30" width="138" height="60" rx="30" fill="${[paper,figure,trim,ink,figure,ink][i]}" stroke="${ink}" stroke-width="2"/><circle cx="39" r="30" fill="${[ink,trim,paper,figure,paper,trim][i]}"/></g>`);
    if(s.wire)images[s.shape]=images[s.shape].replace(/<(rect|path|circle|ellipse) /g,`<$1 style="fill:none;stroke:${ink};stroke-width:3" `);
  }else if(id==='figma'){
    name='VECTOR STUDIES';
    const paths=['M50 50C-1 3 82-21 65 24Q61 36 50 50','M50 50V0A50 50 0 0 1 100 50Z',
     'M50 50V0Q100 0 50 50','M50 50Q0 0 50 0A25 25 0 0 1 50 50'];
    const colors=s.palette?[figure,trim,ink,trim,figure,trim,ink,trim]:
     ['#ff6041','#ff9e35','#ffce57','#34cb83','#09b0ec','#1676f3','#9748fc','#f34aa2'];
    const count=s.shape===1?4:8;
    images[s.shape]='<g transform="translate(-150 -150) scale(3)">'+
      fills(count,i=>`<path transform="rotate(${i*360/count} 50 50)" d="${paths[s.shape]}" fill="${colors[i*8/count]}" fill-opacity=".94"/>`)+'</g>';
  }else if(id!=='bauhaus'){
    const series=posterSeries(item,s.shape,[paper,ink,figure,trim]);
    [name,images[s.shape],background]=series;
  }
  // Selection handles belong to the editor, never to the exported artwork.
  const handles=editing&&id==='darktech'?`<g stroke="${overColor(paper)==='#000000'?'#133a79':'#6eecff'}" stroke-width="2.6" fill="none" pointer-events="none">
    ${fills(4,i=>`<path transform="rotate(${i*90})" d="M-150 -127V-150H-127"/>`)}</g>`:editing&&id==='figma'?`<g fill="white" stroke="#0079e8" stroke-width="2.2">
    <rect x="-150" y="-150" width="300" height="300" fill="none" pointer-events="none"/>
    ${fills(4,i=>`<g transform="rotate(${i*90})" data-transform="scale" style="cursor:${i%2?'nesw':'nwse'}-resize">
      <rect x="-158" y="-158" width="16" height="16"/><rect x="-174" y="-174" width="48" height="48" fill="transparent" stroke="none"/></g>`)}
    </g>`:'';
  // Keep the corners of the stepped block inside the two rules at any angle.
  const rad=s.turn*Math.PI/180;
  const fit=s.shape!==1?1:id==='spectrum'?.9:1/(Math.abs(Math.cos(rad))+Math.abs(Math.sin(rad)));
  const title=s.title.trim()||'FORM';
  const {dx,dy}=id==='figma'?vectorOffset(s.scale,s.dx,s.dy):{dx:0,dy:0};
  const center=editing&&id==='figma'?`<g data-transform="move" style="cursor:move">
    <circle r="28" fill="transparent"/><circle r="9" fill="white" stroke="#0079e8" stroke-width="2"/>
    <path d="M-5 0H5M0-5V5" stroke="#0079e8" stroke-width="2"/></g>`:'';
  const font=posterTitleType(item,s.type);
  const lettering=posterLettering(s,item,title,font);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 510" width="400" height="510" role="img" aria-label="${esc(title)} · ${s.visible?posterChoices[s.shape]:'无图形'}">
    <rect width="400" height="510" fill="${paper}"/>
    <g fill="${ink}" font-family="${font}" font-weight="${id==='maximal'||id==='notpretty'?'900':'700'}">
      ${background}<text x="24" y="39" font-size="14">${esc(name)}</text><text x="374" y="39" font-size="14" text-anchor="end">ED. 0${s.shape+1}</text>
      <path d="M24 53H376M24 385H376" stroke="${ink}" stroke-width="2"/>
      ${s.visible?`<g transform="translate(${200+dx} ${219+dy}) scale(${s.scale/100})">
        <g transform="rotate(${s.turn}) scale(${fit})">${images[s.shape]}</g>
        ${editing?'<circle data-transform="turn" r="149" fill="transparent"/>':''}${handles}${center}</g>`:''}
      ${id==='maximal'&&!s.bare?posterStickers(s,paper,ink,figure,trim):''}
      ${editing&&id==='bauhaus'&&s.grid?constructionMarks():''}
      <text ${lettering}>${esc(title)}</text>
    </g></svg>`;
}
