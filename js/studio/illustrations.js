// Draw the motifs in the current palette, both on the cover and inside the product.
function exhibitionArt(id,n){
  const signal='var(--signal)',ink='var(--pen)',accent='var(--second)',paper='var(--ground)';
  const disk=(x,y,r,paint)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${paint}"/>`;
  const wheel=(count,body,cx=160,cy=120)=>fills(count,i=>`<g transform="translate(${cx} ${cy}) rotate(${i*360/count})">${body}</g>`);
  const art=content=>sv('320 240',content,'print-art');
  const reflection=body=>body+`<g transform="translate(320 0) scale(-1 1)">${body}</g>`;
  if(id==='swiss'&&!n)return art(`<g transform="translate(0 79)">
    ${disk(40,40,39,'#e53f21')}<path d="M83 79A77 77 0 0 1 160 2V79Z" fill="#141414"/>
    <path d="M164 2H241A77 77 0 0 1 164 79Z" fill="#e53f21"/>${disk(282,40,37,'#141414')}
    <ellipse cx="293" cy="40" rx="22" ry="34" fill="#f4f1e8"/></g>`);
  if(id==='brutal'&&!n){
    const rays=fills(24,i=>{const r=i%2?83:109;return (Math.cos(i*Math.PI/12)*r).toFixed(1)+','+(Math.sin(i*Math.PI/12)*r).toFixed(1)+' '});
    return art(`<g transform="translate(186 115) rotate(-14)" stroke="#171421" stroke-width="6" stroke-linejoin="round">
     <polygon points="${rays}" transform="translate(2 9)" fill="#171421"/><polygon points="${rays}" fill="#fe91bd"/>
     <circle r="66" fill="#fffbee"/><ellipse rx="6" ry="16" cx="-24" cy="-20" fill="#171421"/><ellipse rx="6" ry="16" cx="24" cy="-20" fill="#171421"/>
     <path d="M-38 8Q-10 60 38 10M-44 14l13-11M31 4l14 14" stroke-linecap="round"/></g><path fill="#171421" d="M45 8Q46 44 79 45Q44 46 43 78Q40 46 8 44Q40 44 45 8Z"/>`)
  }
  if(id==='swiss'||id==='uber'){
    const geometry=[
      'M12 228V12H228A216 216 0 0 1 12 228 M174 228A134 134 0 0 1 308 94V228Z',
      'M10 8H46V232H10Z M57 8H103V232H57Z M115 8H175V232H115Z M187 8H307L231 232H187Z',
      'M8 232V18L222 232Z M100 8H308V216Z'
    ];
    return art(`<path fill="${ink}" d="${geometry[n]}"/>`+(!n?disk(258,53,39,ink):''));
  }
  if(id==='brutal'){
    const burst=fills(24,i=>{
      const r=i%2?57:100,a=i*Math.PI/12;
      return (112+Math.sin(a)*r).toFixed(1)+','+(118-Math.cos(a)*r).toFixed(1)+' ';
    });
    return art(`<g stroke="${ink}" stroke-width="6" stroke-linejoin="round">${[
      `<polygon points="${burst}" fill="${signal}"/>${disk(217,124,80,accent)}<path d="M167 115L215 157L265 96" stroke-width="17"/>`,
      `<path d="M18 75L163 7V190L18 227Z" fill="${accent}"/>${fills(5,i=>`<rect x="${96+35*i}" y="${[72,32,62,16,51][i]}" width="47" height="146" rx="23" fill="${signal}" transform="rotate(13 190 111)"/>`)}`,
      fills(4,i=>`<path d="M105 26H232L268 62V209H105Z M232 26V62H268" fill="${i%2?accent:signal}" transform="rotate(${i*14-24} 120 175) translate(${i*5-44} -4)"/>`)
    ][n]}</g>`);
  }
  if(id==='bauhaus'){
    const blue='#254798';
    const prints=[
      disk(113,121,106,signal)+`<path d="M113 14H306V228H113Z" fill="${accent}"/><path fill="${blue}" d="M113 15A106 106 0 0 1 113 227Z"/>`,
      fills(7,i=>`<path d="M${35+i*41} ${[92,64,23,47,77,38,101][i]}V${[156,181,219,194,166,194,148][i]}" stroke="${[accent,ink,signal,blue,ink,accent,signal][i]}" stroke-width="34"/>`),
      `<path fill="${blue}" d="M12 36L159 82V225L12 180Z"/><path fill="${signal}" d="M159 82L308 36V180L159 225Z"/>
        <path fill="${accent}" d="M57 7L159 82V225L57 152Z"/><path fill="${ink}" d="M159 82L235 9V152L159 225Z"/>`
    ];
    return art(prints[n]);
  }
  if(id==='china'){
    const sun=disk([214,80,242][n],[67,79,52][n],[53,48,41][n],signal);
    const forms=[
      `<rect x="51" y="27" width="180" height="181" fill="none" stroke="${accent}" stroke-width="3"/>
        <path d="M36 171L119 97L271 195H38Z" fill="${ink}"/><path d="M66 194L166 126L294 194" fill="${accent}"/>`,
      fills(9,i=>`<path d="M6 ${119+i*11}C111 ${206+i*3},192 ${i*20} 312 ${93+i*13}" stroke="${i%3?ink:accent}" stroke-width="3"/>`),
      fills(13,i=>`<path transform="rotate(${(i-6)*9} 159 223)" d="M159 225V161L143 74Q159 61 175 74L164 161L159 225" fill="${i%3?paper:accent}" stroke="${ink}" stroke-width="2"/>`)+disk(159,219,6,signal)
    ];
    return art(sun+forms[n]);
  }
  if(id==='holo'){
    const halo=[signal,'#58c9ff','#f4ffff',accent];
    return art(fills(24,i=>`<ellipse transform="rotate(${i*[7.5,11,4][n]} 160 119)" cx="160" cy="119" rx="${[112,103,108][n]}" ry="${[48,18,68][n]}" stroke="${halo[i%4]}" stroke-width="5"/>`)+
      `<path fill="white" d="M252 22q2 32 31 34q-29 3-31 34q-3-31-31-34q28-2 31-34M44 148q2 23 23 24q-21 2-23 24q-2-22-23-24q21-1 23-24"/>`);
  }
  if(['pop','memphis','notpretty'].includes(id)){
    const zig=`<path d="M15 172l33-33l33 33l33-33l33 33l33-33l33 33l33-33l33 33" fill="none" stroke="${ink}" stroke-width="13"/>`;
    const print=[
      disk(215,125,87,signal)+`<path d="M37 186L87 24L198 204Z" fill="${accent}"/>`+zig,
      fills(6,i=>`<rect x="${22+46*i}" y="${[98,67,31,64,20,81][i]}" width="36" height="${[77,118,182,147,172,109][i]}" rx="18" fill="${i%2?signal:accent}"/>`)+zig,
      `<path d="M38 25L224 44L201 222L15 205Z" fill="${signal}"/><path d="M110 74L265 12L307 159L167 222Z" fill="${accent}"/>
        <path d="M137 101L234 62M147 130L261 85M158 156L268 113M167 182L223 160" stroke-width="9"/>`
    ];
    const spots=fills(4,j=>fills(5,i=>disk(51+14*i,33+14*j,4,ink)));
    return art(`<g stroke="${ink}" stroke-width="5">${print[n]}</g>${spots}${disk(278,186,25,ink)}
      <path d="M263 186H293M278 171V201" stroke="${paper}" stroke-width="6"/>`);
  }
  if(id==='halftone'||id==='risograph'||id==='riso'){
    const dots=fills(10,j=>fills(11,i=>disk(13+i*13,99+j*13,id==='halftone'?1+j*.54:3,ink)));
    const color=id==='risograph'?signal:accent;
    const motif=[
      disk(163,108,96,color)+`<path d="M69 210L179 25L291 210Z" fill="${ink}"/>`,
      fills(8,i=>`<ellipse cx="${59+i*29}" cy="120" rx="38" ry="${45+Math.abs(3-i)*12}" stroke="${color}" stroke-width="14"/>`),
      fills(4,i=>`<rect x="${56+i*40}" y="28" width="102" height="177" fill="${i%2?ink:color}" transform="rotate(${i*9-11} 159 121)"/>`)
    ][n];
    return art(dots+`<g style="mix-blend-mode:multiply">${motif}</g>
      <g stroke="${ink}" stroke-width="3" transform="translate(9 -3)">${motif.replaceAll('fill=','fill-opacity="0" fill=').replaceAll(`stroke="${color}"`,'stroke="var(--pen)"').replaceAll('stroke-width="14"','stroke-width="3"')}</g>`);
  }
  if(id==='artdeco'){
    const fan=reflection(fills(7,i=>`<path d="M160 229L${14+i*20} ${128-i*15}V${149-i*12}L160 229" fill="${i%3===0?accent:'none'}"/>`));
    const arch=fills(6,i=>`<path d="M${52+13*i} 226V120a${108-i*13} ${108-i*13} 0 0 1 ${216-i*26} 0V226"/>`);
    return art(`<g stroke="${signal}" stroke-width="2">${[arch+fan,fan+wheel(32,'<path d="M0 -40V-67" />',160,103)+disk(160,103,33,signal),arch+reflection('<path d="M160 225L8 81V204L160 225L67 140V176Z" fill="var(--second)"/>')][n]}</g>`);
  }
  if(id==='luxury'){
    return art(`<g stroke="${signal}" stroke-width="1.2">${fills([11,17,9][n],i=>`<ellipse rx="${[116,51,95][n]}" ry="${[61,92,51][n]}" transform="translate(${n===1?78+i*10:160} 120) rotate(${n===1?-24:12*i-60})"/>`)}
      <path d="M160 84Q160 120 188 120Q160 120 160 156Q160 120 132 120Q160 120 160 84" fill="${signal}"/></g>`);
  }
  if(id==='nouveau'||id==='romance'){
    const stem=`<path d="M160 235C35 199 126 31 37 76C-12 101 90 162 51 98C141 137 45 187 160 235 M160 235C42 210 21 192 18 151Q37 185 80 182" fill="${signal}"/>`;
    const petals=fills(7,i=>`<path d="M160 134Q118 92 160 17Q206 83 160 134Z M160 130V45" transform="rotate(${(i-3)*[23,29,18][n]} 160 134)" fill="${i%2?paper:accent}"/>`);
    return art(`<g stroke="${ink}" stroke-width="2.6">${reflection(stem)}${petals}${disk(160,134,14,signal)}
      <path d="M160 149V232M152 231Q160 164 106 142Q102 192 152 231M168 231Q160 164 214 142Q218 192 168 231" fill="${accent}"/></g>`);
  }
  if(id==='vintage'){
    const x=[150,111,210][n];
    return art(disk(x,118,102,signal)+fills(8,i=>`<path stroke="${paper}" stroke-width="${i+2}" d="M5 ${108+i*15}H315"/>`)+
      `<path fill="${accent}" d="M9 198L110 115L259 228H9Z M74 228L239 144L311 198V228Z"/>
       <path stroke="${ink}" stroke-width="4" d="M5 230H315M5 222H315"/>`);
  }
  const item=byId.get(id),look=item.design.treatment;
  const botanic=['leaf','seal','wash','japan','warm','sketch','script','cut'].includes(look);
  const press=['notebook','press','print','noir','archive','article'].includes(look);
  const neon=['engine','blue','dark','terminal','hud','neon','synth','editor'].includes(look);
  const glass=['foil','glass','mesh','arc','mica','liquid','aero','vision','aura','stripe','frost'].includes(look);
  const device=['rack','soft','tape','iso','chrome','industrial'].includes(look);
  const pixels=['pixel','retro'].includes(look);
  const album=['stage','vinyl','reel','night','channel','stories','steam'].includes(look);
  const bubbly=['tiles','bubble','flat','clay','toy','round','weui','forum','sale','native','bento'].includes(look);
  const tone=i=>[signal,accent,ink][i%3];
  const frame=`<g stroke="${ink}" stroke-width="2"><path d="M12 39V11H40M280 11H308V39M308 201V229H280M40 229H12V201"/></g>`;
  if(n===0){
    // A print on the theme of the circle, in the same series as the live poster tool.
    const [,drawing]=posterSeries(item,0,[paper,ink,signal,accent]);
    const marks=neon?frame:press?`<rect x="20" y="12" width="280" height="216" stroke="${ink}" stroke-width="2"/>`:'';
    return art(marks+`<g transform="translate(160 120) scale(.75)">${drawing}</g>`);
  }
  if(n===1){
    if(glass){
      // Curved translucent membranes suspended along a single sound axis.
      return art(disk(204,119,97,accent)+disk(94,124,70,signal)+fills(11,i=>
        `<ellipse transform="translate(${38+i*24} 120) rotate(${-26+5*i})" rx="28" ry="${107-Math.abs(i-5)*12}" stroke="${ink}" stroke-width="2.1" fill="${i%3?paper:accent}" fill-opacity=".37"/>`));
    }
    if(pixels||device){
      const bars=pixels?13:17,step=pixels?21:16;
      const heights=[5,4,6,8,11,5,3,8,10,6,3,5,3,5,8,6,4];
      const body=fills(bars,i=>{
        const h=heights[i],x=25+i*step;
        return `<path d="M${x} 208V${213-h*16}" stroke="${h>=8?signal:h>=4?ink:accent}" stroke-width="${step-4}" stroke-dasharray="12 4"/>
          <path d="M${x} ${194-h*16}v-8" stroke="${signal}" stroke-width="${step-4}"/>`;
      });
      return art(body+(pixels?'':`<path d="M10 226H310" stroke="${ink}" stroke-width="3"/>`));
    }
    if(neon){
      const grid=fills(9,i=>`<path d="M35 ${23+i*24}H285M${60+i*25} 12V228"/>`);
      const wave=(i,height)=>`<path d="M22 ${height}C46 ${height} 41 ${height-i*.5} 65 ${height-i*.5}S92 ${height+i*.5} 116 ${height+i*.5}S135 ${height-i} 159 ${height-i}S185 ${height+i} 209 ${height+i}S233 ${height-i*.4} 257 ${height-i*.4}S279 ${height} 300 ${height}" stroke="${i===100?signal:ink}" stroke-width="${i===100?6:1.6}"/>`;
      return art(frame+`<g stroke="${ink}" opacity=".2" stroke-dasharray="3 3">${grid}</g>`+fills(12,i=>wave(61-i*5,76+i*9))+wave(100,120)+disk(159,20,9,accent));
    }
    if(press){
      return art(fills(21,i=>`<path d="M12 ${38+i*8}C118 ${286-i*9} 193 ${-12+i*8} 308 ${216-i*8}" stroke="${i%3===1?signal:ink}" stroke-width="${i%4?2:5}"/>`)+disk(100,64,33,accent)+disk(211,178,26,signal));
    }
    if(botanic){
      return art(disk(204,92,74,signal)+fills(10,i=>`<path d="M8 ${165+i*7}C95 ${92+i*8} 174 ${118+i*12} 308 ${62+i*12}" stroke="${i%4?ink:accent}" stroke-width="${i%4?2.5:5}"/>`)+
        `<path d="M47 140Q24 100 13 99Q10 128 47 140M49 137Q88 124 87 77Q47 84 49 137" fill="${accent}" stroke="${ink}" stroke-width="2"/>`);
    }
    if(album){
      return art(disk(130,120,108,ink)+fills(10,i=>`<circle cx="130" cy="120" r="${56+i*5}" stroke="${paper}" stroke-opacity=".5" stroke-width="1.8"/>`)+
        disk(130,120,49,signal)+disk(130,120,9,paper)+`<path d="M196 33Q270 119 196 207M231 17Q321 120 231 223" stroke="${accent}" stroke-width="13"/>`);
    }
    return art(fills(9,i=>{
      const height=[52,118,84,151,217,135,82,143,49][i];
      return `<rect x="${18+i*32}" y="${120-height/2}" width="${bubbly?30:24}" rx="${bubbly?15:0}" height="${height}" fill="${tone(i)}"/>`;
    }));
  }
  // Independent publishing. The folds, print registration or binding are the motif.
  if(botanic||press){
    const pages=fills(6,i=>`<path d="M160 220Q100 ${175+i*5} 23 ${204-i*7}V${51-i*7}Q118 ${34-i*6} 160 61Z"
      fill="${i===5?paper:i%2?signal:accent}" stroke="${ink}" stroke-width="2.5"/>`);
    const strokes=fills(6,i=>`<path d="M49 ${64+i*14}Q78 ${52+i*14} 129 ${81+i*14}" stroke="${i%2?ink:signal}" stroke-width="3"/>`);
    return art(reflection(pages+strokes)+disk(235,77,25,signal));
  }
  if(glass||album||bubbly){
    return art(fills(5,i=>`<g transform="translate(${59+i*27} ${50-i*3}) rotate(${-13+i*6} 49 108)">
      <rect x="0" y="0" width="107" height="154" rx="${bubbly?15:3}" fill="${tone(i)}" fill-opacity="${glass?.46:1}" stroke="${ink}" stroke-width="2"/>
      <path d="M14 32H89M14 136H43" stroke="${paper}" stroke-width="4"/>
      ${disk(55,87,34,ink)}${disk(62,88,19,paper)}</g>`));
  }
  if(neon||device){
    return art((neon?frame:'')+fills(4,i=>`<g transform="translate(42 ${20+i*36})">
      <path d="M1 38L123 -7L235 37L112 83Z" fill="${tone(3-i)}" stroke="${paper}" stroke-width="2" fill-opacity="${neon?.65:1}"/>
      <path d="M30 38L125 5M43 42L138 10M59 45L90 35" stroke="${paper}" stroke-width="3"/></g>`));
  }
  return art(fills(4,i=>{
    const y=i%2?64:14;
    return `<path fill="${tone(i)}" d="M${20+i*70} ${y}l70 ${i%2?-50:50}v155l-70 ${i%2?50:-50}Z"/>`;
  }));
}

function quizArt(id,n=0,mood='',cover=false){
  const [a,b,c,p]=['var(--signal)','var(--second)','var(--pen)','var(--sheet)'];
  const art=body=>{
    const badge=mood==='win'?`<path d="m-13 0 8 8 17-18" />`:`<path d="M-9-6c1-12 21-11 18 0Q8-3 3 0Q0 2 0 5M0 13v1"/>`;
    const mark=`<g transform="translate(195 165) rotate(9)"><circle r="27" fill="${p}" stroke="${c}" stroke-width="3"/>
      <g fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${badge}</g></g>`;
    return sv('240 220',body+(mood&&!cover?mark:''),'lesson-art');
  };
  const glint=(x,y,size,fill)=>`<path transform="translate(${x} ${y}) scale(${size})" d="M0 -25Q2 -2 24 0Q2 3 0 25Q-3 2 -24 0Q-2 -2 0 -25" fill="${fill}"/>`;
  const twinkle=glint(200,39,.84,a)+glint(26,157,.62,c)+glint(49,55,.54,b);
  const look=byId.get(id)?.design?.treatment;
  if(id==='pixel'||id==='pixel8'||id==='neon-arcade'){
    const stars=fills(4,i=>`<path transform="translate(${[22,191,179,40][i]} ${[45,155,26,176][i]})" fill="${i%2?b:a}" d="M8 0H16V8H24V16H16V24H8V16H0V8H8Z"/>`);
    return art(stars+`<g transform="translate(30 12) scale(10)" stroke="${c}" stroke-width=".8" stroke-linejoin="miter">
      <path d="M3 2H15V4H18V9H16V11H13V12H11V15H14V18H4V15H7V12H5V11H2V9H0V4H3Z
      M3 6H2V8H3V9H4V7H3Z M15 6H16V8H15V9H14V7H15Z" fill-rule="evenodd" fill="${b}"/>
      <path d="M3 2H15V9H14V11H12V12H6V11H4V9H3Z" fill="${a}"/>
      <path d="M8 4H10V6H12V8H10V10H8V8H6V6H8Z" stroke="none" fill="${p}"/>
      <path d="M5 15H13V17H5Z" stroke="none" fill="${a}"/></g>`);
  }
  if(id==='flat'||id==='corporate-flat')return art(`<circle cx="119" cy="110" r="96" fill="${p}"/>
    <path fill="${a}" d="M27 159Q44 90 103 97L150 127L162 200H68Z"/>
    <path fill="${b}" d="M69 33Q106 5 128 48L137 69L126 72V88Q114 93 106 86L99 111L70 96L83 72Z"/>
    <path fill="${c}" d="M71 84Q36 69 56 51Q34 34 64 23Q80 0 103 19Q138 9 126 44L90 44V59Q70 43 83 71Z"/>
    <g class="lesson-sheet"><path fill="${cover&&n%2?a:c}" d="M117 173L144 90L221 109L196 192Z"/><path stroke="${p}" stroke-width="6" d="${cover&&n%2?'M150 129l12 16 33-20':'M153 114L199 125M149 128L182 136'}"/></g>
    <path fill="${b}" d="M38 145L112 164Q143 135 151 152L141 178Q136 184 119 184L46 182Z"/>${glint(193,48,1.25,b)}`);
  if(id==='mesh')return art(`<g transform="rotate(${n*15-25} 120 110)">${fills(14,i=>`<ellipse cx="${74+i*7}" cy="110" rx="50" ry="86" fill="${i>5?a:b}" fill-opacity=".18" stroke="${p}" stroke-width="1.25" transform="rotate(${i*7} ${74+i*7} 110)"/>`)}</g>${glint(143,84,1.3,p)}${glint(110,123,.6,p)}`);
  if(id==='jelly'||id==='candy'){
    const heart='M120 204C-67 85 73 -23 120 62C174 -23 298 85 120 204Z';
    return art(twinkle+`<path d="${heart}" fill="${c}" opacity=".2" transform="translate(1 9)"/>
      <path d="${heart}" fill="${a}"/><path d="${heart}" fill="white" opacity=".25" transform="translate(12 2) scale(.9 .87)"/>
      <path d="M51 86Q54 56 80 57M55 108L56 110M157 53Q172 45 185 63" stroke="white" stroke-width="11" stroke-linecap="round"/>`);
  }
  if(id==='duo'||id==='playful'){
    const face=`<path d="${mood==='win'?'M80 114Q89 95 98 114M142 114Q151 95 160 114':'M89 106V118M151 106V118'}" stroke="${c}" stroke-linecap="round" stroke-width="${mood==='win'?8:12}" fill="none"/>
      <path d="${mood==='think'?'M112 149Q124 138 136 144':'M101 137Q120 '+(n%2?172:161)+' 139 137'}" stroke="${c}" stroke-linecap="round" stroke-width="7" fill="none"/>
      <path d="M67 130H79M161 130H173" stroke="${p}" stroke-opacity=".7" stroke-linecap="round" stroke-width="8"/>`;
    const body=id==='duo'?`<path d="M121 71C-19 -4 25 199 90 197Q120 187 150 197C223 201 250 -10 121 71Z" fill="${a}"/>
      <path d="M120 61Q117 7 178 8Q174 55 120 61" fill="${c}"/><path d="M65 95Q72 72 94 77" stroke="${p}" stroke-width="10" stroke-linecap="round"/>`:
      fills(10,i=>`<circle cx="120" cy="43" r="36" fill="${b}" transform="rotate(${i*36} 120 111)"/>`)+`<circle cx="120" cy="111" r="73" fill="${b}"/>`;
    const fold=id==='playful'&&cover?`<path d="M52 52Q55 15 95 18Q77 17 73 42Q69 57 52 52Z" fill="${c}" opacity=".16"/>
      <path d="M51 49C46 28 58 5 91 14Q74 18 70 36Q66 51 51 49Z" fill="${b}"/>
      <path d="M51 49C46 28 58 5 91 14Q74 18 70 36Q66 51 51 49Z" fill="white" opacity=".44"/>`:'';
    return art(twinkle+`<g transform="rotate(${n%2?7:-7} 120 110)">${body}${fold}${face}</g>`);
  }
  if(['bold','loud','block','dot','pop'].includes(look))return smile(mood);
  // A style's illustration follows its type and materials, even when the lesson
  // is opened from a different product in the studio.
  const turn=(n%4)*14;
  const group=(body,angle,stroke=c,w=3)=>`<g transform="rotate(${angle} 120 110)" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round">${body}</g>`;
  if(['terminal','engine','blue','hud','editor','neon','synth','acid','poly'].includes(look)){
    const box=`<path d="M120 25L194 68V154L120 197L46 154V68Z M46 68L120 111L194 68M120 111V197"/>`;
    const faces=`<path d="M120 25L194 68L120 111L46 68Z" fill="${a}" fill-opacity=".38"/>
      <path d="M46 68L120 111V197L46 154Z" fill="${b}" fill-opacity=".28"/>
      <path d="M46 154L120 111L194 154M120 25V111" stroke-dasharray="5 4" opacity=".8"/>`;
    return art(`<path d="M14 57V16H49M188 16H226V56M14 163V204H49M226 163V204H188" stroke="${c}" stroke-width="3"/>
      <g stroke="${a}" stroke-width="2.6">${faces}${box}${fills(4,i=>`<path d="M46 ${83+i*19}L120 ${126+i*19}L194 ${83+i*19}" stroke-opacity=".38"/>`)}</g>
      <circle cx="120" cy="111" r="8" fill="${b}" stroke="${p}" stroke-width="3"/>
      <path d="M78 ${53+turn}L120 ${29+turn}L162 ${53+turn}" stroke="${c}" stroke-width="5"/>`);
  }
  if(['glass','liquid','aura','vision','aero','mica','frost','foil','arc','clay','mesh','stripe','assistant','native'].includes(look)){
    return art(`<circle cx="${71+turn}" cy="58" r="49" fill="${b}"/>
      <circle cx="${155-turn}" cy="135" r="70" fill="${a}"/>
      <circle cx="50" cy="163" r="31" fill="${b}"/>
      ${group(fills(5,i=>`<rect x="${72-i*8}" y="${38+i*11}" width="141" height="105" rx="23" fill="${p}" fill-opacity=".18" stroke-opacity=".6"/>`)+
        `<path d="M60 149H161M60 164H126" stroke-width="7" stroke-linecap="round"/>
        ${glint(84,111,.75,p)}`,n%2?11:-13,p,2)}${glint(188,33,.85,c)}`);
  }
  if(['wash','japan','leaf','seal','solar','warm','nouveau','script','cut'].includes(look)){
    const branch=`<path d="M79 193Q143 98 169 19M117 127Q106 78 79 68M135 101Q156 68 190 82" stroke="${c}" stroke-width="3.8"/>
      <path d="M111 139Q58 134 46 76Q107 89 111 139M121 112Q79 68 113 32Q138 86 121 112" fill="${a}"/>
      <path d="M106 154Q157 108 199 129Q165 168 106 154M143 85Q180 37 210 62Q184 93 143 85" fill="${c}"/>
      <path d="M146 79Q136 39 177 14Q184 66 146 79" fill="${a}"/>`;
    return art(`<circle cx="94" cy="100" r="79" fill="${b}" fill-opacity=".46"/>
      <path d="M27 195H177M38 204H110" stroke="${a}" stroke-width="2.5"/>${group(branch,turn-21,'none',0)}
      <path d="M29 35H51V57H29Z" stroke="${a}" stroke-width="3"/><path d="M38 37V55M31 46H49" stroke="${a}" stroke-width="2"/>`);
  }
  if(['press','article','archive','notebook','sketch','clean'].includes(look)){
    return art(group(`<path d="M16 48H108L120 59L132 48H224V180H133L120 189L106 180H16Z" fill="${a}"/>
      <path d="M27 36Q73 22 120 44Q161 22 213 36V164Q161 152 120 176Q77 152 27 164Z" fill="${p}"/>
      <path d="M120 44V176" stroke-opacity=".5"/>
      <path d="M47 58H96M47 76H81" stroke="${a}" stroke-width="6"/>
      ${fills(5,i=>`<path d="M46 ${99+i*11}H${i===4?83:102} M139 ${99+i*11}H${i===4?179:194}" stroke-width="2.5" opacity=".64"/>`)}
      <path d="M168 31H188V88L178 77L168 88Z" fill="${a}"/>${glint(145,67,.54,b)}`,-8+turn/3,c,3));
  }
  if(['lux','deco','noir','print'].includes(look)){
    return art(`<path d="M120 5L219 106L120 210L21 106Z" stroke="${a}" stroke-width="2.5"/>
      <circle cx="120" cy="107" r="79" stroke="${c}" stroke-width="1.8"/>
      ${fills(20,i=>`<path transform="rotate(${18*i+turn} 120 107)" d="M120 99Q98 55 120 35Q142 55 120 99" stroke="${i%2?c:a}" stroke-width="1.8" fill="${a}" fill-opacity=".08"/>`)}
      <circle cx="120" cy="107" r="25" fill="${p}" stroke="${a}" stroke-width="2.8"/>${glint(120,107,.75,a)}`);
  }
  if(['stage','vinyl','night','reel','stories','tape','rack','chrome','industrial','retro','steam','soft'].includes(look)){
    const plate=`<rect x="23" y="21" width="194" height="178" rx="17" fill="${p}" stroke="${c}" stroke-width="4"/>
      <circle cx="120" cy="110" r="72" fill="${c}" opacity=".12"/>
      ${fills(25,i=>`<path d="M120 29V${i%4?36:44}" transform="rotate(${i*12-144} 120 110)" stroke="${c}" stroke-width="3"/>`)}
      <circle cx="120" cy="110" r="59" fill="${p}" stroke="${c}" stroke-width="3.5"/>
      <circle cx="120" cy="110" r="50" fill="${a}" fill-opacity=".18"/>
      <path d="M120 67V109" stroke="${c}" stroke-linecap="round" stroke-width="8" transform="rotate(${turn*4-75} 120 110)"/>
      <circle cx="120" cy="110" r="13" fill="${a}"/>${fills(3,i=>`<rect x="${99+i*15}" y="180" width="12" height="6" fill="${i<=n?a:c}"/>`)}`;
    return art(plate);
  }
  if(['channel','line','bubble','tiles','forum','weui','toy','round','sale'].includes(look)){
    return art(group(`<path d="M176 20Q202 20 202 46V99Q202 125 176 125H103L70 144L72 125H50Q24 125 24 99V46Q24 20 50 20Z" fill="${a}"/>
      <path d="M178 96Q208 96 208 125V154Q208 179 178 179L184 201L141 179H109Q83 179 83 154V125Q83 96 112 96Z" fill="${p}"/>
      <path d="M52 52H154M52 72H116" stroke="var(--on-signal)" stroke-width="7" stroke-linecap="round"/>
      ${fills(3,i=>`<circle cx="${119+i*25}" cy="138" r="8" fill="${i===n%3?a:b}" stroke-width="0"/>`)}`,-8+turn/3,c,3));
  }
  if(['swiss','mono','bauhaus','bento','contrast'].includes(look)){
    return art(group(`<circle cx="76" cy="66" r="43" fill="${a}"/><path d="M125 23H209V109H125Z" fill="${c}"/>
      <path d="M33 196L117 114V196Z" fill="${c}"/>${fills(6,i=>`<path d="M125 ${121+i*14}H209" stroke="${a}" stroke-width="7"/>`)}`,n*90,'none',0));
  }
  return art(group(`<rect x="37" y="30" width="158" height="158" fill="${p}" stroke-width="3" rx="8"/>
      ${fills(4,i=>`<path d="M${54+i*40} 34V184M41 ${49+i*40}H192" stroke-opacity=".21" stroke-width="1.6"/>`)}
      <path d="M121 147L68 84L65 59L158 68L175 84L141 141Z" fill="${a}"/>
      <path d="M68 60L115 107" stroke="var(--on-signal)" stroke-width="5"/>
      <circle cx="115" cy="107" r="9" stroke="var(--on-signal)" fill="${a}"/>
      <path d="M109 142L160 91L182 114L131 165Z" fill="${b}"/>`,turn*.45-9));
}

// Keep an author's portrait recognisable when their photograph or post changes.
const portraits=[
  ['#acdcca','#2c3945','#f8bd94','#fc6a44','M14 33C8 12 24 4 35 7C49 9 53 20 50 34L44 29L40 17Q28 28 18 24L17 34Z'],
  ['#f9d88a','#854531','#ffcca2','#4451a5','M12 30Q11 5 33 6Q52 6 52 31L46 30L42 23L37 24L34 16L32 24H17V31Z'],
  ['#b8d3ff','#28283a','#db925f','#156356','M13 31Q5 24 13 18Q11 8 21 10Q27 0 36 7Q48 3 48 15Q59 18 50 32L45 30L43 22L38 24L27 20Q24 25 16 24L17 32Z'],
  ['#f6c1bd','#492834','#f9b987','#84315d','M11 37Q9 7 31 7Q52 7 53 35L45 31Q34 26 29 17Q26 26 18 28L17 34Z'],
  ['#c8b4ff','#302944','#c98258','#ec764c','M12 32L11 16L21 12L17 4L33 8L42 3L44 11L54 12L49 31L45 31L43 19L16 24L17 30Z'],
  ['#81c7d8','#343335','#fed3a8','#203c7b','M12 30Q9 7 29 7Q47 4 52 21L49 31H45L41 19Q35 24 21 20L17 31Z'],
  ['#b2bbff','#292948','#ffc29b','#6655eb','M13 32Q8 10 24 9Q36 2 44 10Q54 10 51 32L46 30L43 21L34 23L34 18L24 24L17 23L17 31Z']
];
function authorBadge(index){
  const [paper,hair,skin,shirt,fringe]=portraits[index];
  const specs=index===0||index===5,braids=index===1||index===3;
  return sv('64 64',`<path fill="${paper}" d="M0 0h64v64H0z"/>
    ${braids?`<rect x="10" y="11" width="44" height="44" rx="14" fill="${hair}"/>`:''}
    <path d="M5 66Q6 49 32 49Q58 49 59 66Z" fill="${shirt}"/>
    <g fill="${skin}"><rect x="26" y="39" width="12" height="16" rx="6"/><circle cx="16" cy="33" r="5"/><circle cx="48" cy="33" r="5"/><rect x="16" y="11" width="32" height="36" rx="15"/></g>
    <path d="${fringe}" fill="${hair}"/>
    <g stroke="#2c2230" stroke-linecap="round" stroke-width="2.5"><path d="M25 30v2m14-2v2M29 38q3 3 6 0"/>
     ${specs?'<g stroke-width="1.8"><circle cx="24" cy="31" r="6"/><circle cx="40" cy="31" r="6"/><path d="M30 31h4"/></g>':''}</g>`,'pd-avatar');
}

// The card number and the balance always sit outside the engraving.
function cardEngraving({id,design:{treatment:finish}}){
  if(['glass','bloom-glass','stripe','alipay'].includes(id))return '';
  const art=body=>sv('180 180',body,'card-engraving');
  const ink=(d,opacity=1)=>`<path d="${d}" fill="currentColor" opacity="${opacity}"/>`;
  const stroke=(d,width=1)=>`<path d="${d}" stroke="currentColor" stroke-width="${width}"/>`;
  const circle=(x,y,r,opacity=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" opacity="${opacity}"/>`;
  const lines=(n,fn,w)=>stroke(fills(n,fn),w);
  switch(finish){
    case 'clean':case 'mono':case 'line':case 'contrast':
      return '';
    case 'lux':case 'deco':case 'archive':
      return art(lines(13,i=>`M${9+i*6} 181V99A${81-i*6} ${81-i*6} 0 0 1 ${171-i*6} 99V181`,1.2)+ink('M90 68L99 106L90 134L81 106Z'));
    case 'leaf':case 'nouveau':case 'solar':case 'script':
      return art(stroke('M28 185C32 111 93 38 192 26',3)+fills(7,i=>`<g transform="translate(${38+i*14} ${143-i*25+1.78*i*i}) rotate(${-62+i*7})">${ink('M0 0Q-2-37 40-45Q35-8 0 0ZM5 3Q19 35 52 31Q32 3 5 3Z',.88)}</g>`));
    case 'wash':case 'japan':case 'seal':case 'warm':case 'print':case 'sketch':
      return art(circle(103,73,27)+ink('M0 189L0 151L89 89L123 109L180 62V189Z',.57)+
        ink('M28 181L124 117L136 121L180 97V184Z')+lines(5,i=>`M16 ${104-i*5}h${47-i*7}`));
    case 'pixel':case 'retro':case 'tape':
      return art(ink('M39 123V93H55V77H69V61H81V48H119V61H131V77H145V92H161V123Z',.75)+
        ink('M0 135H24V119H52V99H76V117H92V132H115V117H132V101H156V89H180V180H0Z')+
        ink('M11 52H47V42H37V32H21V42H11ZM135 27H162V35H135ZM87 16H94V23H87Z'));
    case 'terminal':case 'hud':case 'engine':case 'blue':case 'neon':case 'carbon':case 'editor':
      return art(lines(7,i=>`M${14+i*12} 188V${134+i*6}l53-53V${39+i*7}h53`,1.6)+
        circle(120,39,4)+circle(156,60,4)+circle(67,81,4)+circle(139,117,4)+ink('M7 59h36v3H7zM7 66h23v3H7z'));
    case 'synth':case 'noir':case 'stage':case 'vinyl':case 'steam':case 'reel':
      return art(circle(99,89,70,.47)+lines(11,i=>`M8 ${38+i*11}h164`,2)+
        circle(99,89,27)+circle(99,89,31,.35));
    case 'rack':case 'industrial':case 'chrome':
      return art(lines(11,i=>`M${38+i*14} -5l-55 190`,6));
    case 'bauhaus':case 'swiss':case 'press':case 'flat':case 'block':case 'bold':case 'iso':case 'cut':case 'poly':
      return art(ink('M20 16H114A94 94 0 0 1 20 110ZM85 174H181V78Z')+ink('M20 118H77V175H20ZM123 16H181V74Z',.45));
    case 'aura':case 'glass':case 'aero':case 'mica':case 'vision':case 'arc':case 'foil':case 'mesh':case 'liquid':case 'frost':
      return art(lines(17,i=>`M-8 ${144+i*3}C${45+i*3} ${104-i*5} 115 ${148+i*2} 192 ${2+i*4}`,1.2));
    case 'toy':case 'pop':case 'dot':case 'loud':case 'acid':case 'clay':
      return art(fills(8,i=>fills(8,j=>circle(10+23*i,12+23*j,Math.max(1,(i+j)*.87)))));
    case 'enterprise':case 'service':case 'article':case 'channel':case 'assistant':case 'notebook':
      return art(lines(10,i=>`M${9+i*13} 172v-${45+(i%4)*10+i*6}`,8));
    default:
      return art(fills(11,i=>`<circle stroke="currentColor" stroke-width="${1+i*.35}" cx="148" cy="135" r="${15+i*12}"/>`));
  }
}

// A single paper motif is repeated across the three planes, on the seal and on the gift note.
function parcelMark(n){
  const petals=(k,path)=>fills(k,i=>`<path transform="rotate(${i*360/k})" d="${path}"/>`);
  if(n===0)return `<path d="M0 -11Q1 -2 11 0Q2 1 0 11Q-1 1 -11 0Q-2 -1 0 -11Z"/>`;
  if(n===1)return petals(6,'M0 -1Q-7 -9 0 -11Q7 -9 0 -1Z');
  return `<path d="M-10 1L0 -10V1Z M10 -1L0 10V-1Z"/><circle cx="6" cy="-6" r="4"/><circle cx="-6" cy="6" r="4"/>`;
}
function parcelGraphic(n,item){
  const style=item.design.treatment,print=['press','flat','swiss','bold','block','pixel','pop','loud','bauhaus','print','cut'].includes(style);
  const stroke=print?'var(--pen)':'var(--fine)';
  const line=print?1.8:.8;
  const repeat=(rows,cols)=>{
    const mark=parcelMark(n);
    return fills(rows,i=>fills(cols,j=>`<g transform="translate(${12.5+25*j} ${12.5+25*i}) scale(${n===1 ? .68 : .61})">${mark}</g>`));
  };
  const face=(height,dir,shade)=>{
    const stripe=n===0?14:n===1?4:28;
    const band=`<rect width="${stripe}" height="${height}" x="${50-stripe/2}" fill="var(--ribbon)"/>`;
    const edge=n===2?`<path stroke="var(--on-ribbon)" d="M39 0V${height} M61 0V${height}" stroke-width="1.2" stroke-dasharray="3 3"/>`:'';
    return `<rect width="100" height="${height}" fill="var(--parcel)" stroke="${stroke}" stroke-width="${line}" />
      <g fill="var(--parcel-print)" opacity="${[.53,.8,.68][n]}">${repeat(height/25,4)}</g>
      ${dir!==2||n!==2?band+edge:''}${dir===0&&n!==2?`<g transform="rotate(90 50 50)">${band}</g>`:''}
      ${shade?`<rect width="100" height="${height}" fill="#0f1024" opacity="${shade}"/>
        <path d="M0 10H100" stroke="${stroke}" stroke-width="1.5"/><rect width="100" height="4" y="11" fill="#090819" opacity=".1"/>`:''}`;
  };
  const bow=`<path d="M104 57Q79 68 73 80L62 73L50 76Q55 62 99 50 M101 56Q125 69 139 74L143 67L156 65Q128 51 109 50" fill="var(--ribbon)"/>
    <g fill="var(--ribbon)" stroke="${stroke}" stroke-width="${line}" stroke-linejoin="round">
      <path d="M102 58C47 60 37 35 61 28Q76 23 101 48Z M100 56C149 61 162 36 148 26Q130 11 98 50Z"/>
      <path d="M96 55C58 55 49 37 63 37Q76 36 96 55 M109 55Q134 26 144 33Q156 47 109 55Z" fill="#100824" stroke="none" opacity=".27"/>
      <rect x="94" y="44" width="16" height="16" rx="4" transform="rotate(8 102 52)"/>
    </g>
    <path d="M59 30Q75 21 97 46 M107 44Q132 12 148 28 M96 46L108 48" stroke="#fff" stroke-width="2.5" opacity=".38" stroke-linecap="round"/>`;
  const seal=`<circle cx="50" cy="50" r="24" fill="var(--seal)" stroke="var(--seal-edge)" stroke-width="2"/>
    <circle cx="50" cy="50" r="19" stroke="var(--seal-edge)" stroke-dasharray="3 2"/>
    <g transform="translate(50 50) scale(1.22)" fill="var(--seal-edge)">${parcelMark(n)}</g>`;
  return sv('206 162',`<path d="M8 113L95 64L205 108L117 156Z" fill="var(--pen)" opacity=".1"/>
    <g transform="matrix(.99 .40 0 .96 8 61)">${face(50,1,.08)}</g>
    <g transform="matrix(.89 -.45 0 .96 107 101)">${face(50,2,.24)}</g>
    <g transform="matrix(.99 .40 -.89 .45 97 16)">${face(100,0,0)}${n?seal:''}</g>
    <path d="M8 61L107 101L196 56" stroke="${print?stroke:'#ffffff75'}" stroke-width="${line}"/>
    ${n===0?bow:''}`,'parcel-art');
}
function parcelStamp(n){
  return sv('64 48',`<g transform="translate(37 24) rotate(8)">
   <rect x="-17" y="-20" width="34" height="40" rx="2" fill="var(--seal)" stroke="var(--ribbon)" stroke-width="2" stroke-dasharray="2 2"/>
   <rect x="-13" y="-16" width="26" height="32" stroke="var(--seal-edge)" stroke-width=".8"/>
   <g fill="var(--seal-edge)">${parcelMark(n)}</g>
  </g><g opacity=".68" stroke="var(--pen)" stroke-width="1.2">
    ${fills(3,i=>`<path transform="translate(0 ${i*4})" d="M3 24Q9 19 15 24T28 24"/>`)}
  </g>`,'parcel-stamp');
}

// Six postmarks for the six locations in Fieldnotes.
function journalSeal(n){
  const scene=[
    '<circle cx="25" cy="27" r="5"/><path d="m12 50 16-20 8 10 9-17 23 28M22 38l7 1 4-3m7-3 6 1 3-4M27 52l9-12m2 12 8-13 9 13"/>',
    '<path d="M17 51q6-5 12 0t12 0 12 0 11 0M24 42h34l-6 6H30zm15-24v20H26zm4 4v16h11zM15 34q5-5 10 0 4-5 9-5"/><circle cx="56" cy="25" r="4"/>',
    '<circle cx="51" cy="22" r="5"/><path d="M17 50V24l29 10v16M23 50v-9a8 8 0 0 1 16 0v9m7-12 15-7v19M36 50v-9q0-6-6-7M19 52h42"/>',
    '<path d="M12 39q15-3 29 6m-21 5q16-9 47-12m-38 15q20-10 36-10M42 53l19-5M49 31v10m0-5-6-4m6 6 6-6m-12 1c-13 0-11-11-5-11 2-9 15-9 18 0 9-2 11 12-1 11"/><circle cx="24" cy="27" r="4"/>',
    '<path d="M15 49h50M19 49V30h42v19M17 29l22-10 24 10zM33 30v19m-6-19v19m25-19v19M20 43h12m0-5H20m19 11v-6c-5-2-3-8 2-8s7 6 2 8v6m1-2h7M21 53h38"/>',
    '<circle cx="24" cy="43" r="8"/><circle cx="55" cy="43" r="8"/><path d="m24 43 9-12 7 12zm16 0 9-12H33l-3-4m14-3h4l7 19M27 27h7M19 32l3-6m15-2 3-6m16 11 3-6M23 55h31"/>'
  ][n];
  return sv('80 80',`<g stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="40" cy="40" r="37"/><circle cx="40" cy="40" r="33" stroke-width="1" stroke-dasharray="1 3"/>
    ${scene}<path d="M22 60h7m22 0h7"/></g><text x="40" y="64" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="700" fill="currentColor">${padNumber(n+1)}</text>`,'journal-seal');
}
