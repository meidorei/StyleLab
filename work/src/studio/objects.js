// Each exhibit owns its illustration, selection and working model. Only the active
// product mounts listeners. The package builder extracts one section per page.
const exhibits=new Map();
let exhibitSerial=0;
function exhibit(key,definition){
  const create=()=>({i:0,...definition.initial?.()});
  const select=(s,i)=>{s.i=i;definition.choose?.(s)};
  const model={...definition,create,select};
  exhibits.set(key,model);
  product(key,{
    create,mount:definition.mount,input:definition.input,submit:definition.submit,
    render(s){
      const picture=control('cycle','',exhibitPicture(key,s),'ex-picture',definition.label(s));
      return '<div class="ex-page ex-'+key+'">'+definition.page(s,picture)+'</div>';
    },
    act(s,op,k,item,root){
      if(op==='cycle'||op==='index')select(s,op==='cycle'?(s.i+1)%definition.count:+k);
      else return definition.apply(s,op,+k,root);
    }
  });
}
function exhibitPicture(key,s){
  // Scoped paint servers keep simultaneous instances in the gallery and guide independent.
  const html=exhibits.get(key).picture(s).replaceAll('XID','ex'+(++exhibitSerial));
  return '<span class="ex-art" data-art="'+key+'">'+html+'</span>';
}
function refreshPicture(root,key,s){
  $('.ex-picture',root).innerHTML=exhibitPicture(key,s);
  $('.ex-picture',root).setAttribute('aria-label',exhibits.get(key).label(s));
}
const exSvg=body=>sv('640 400',body,'ex-drawing');
const exGradient=(name,colors,attrs='')=>`<linearGradient id="XID${name}" ${attrs}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const exTitle=(name,detail)=>`<div class="ex-heading"><h2 class="ex-title">${name}</h2><p class="ex-note">${detail}</p></div>`;
const exAction=(op,label,pressed=null,key='',cls='')=>control(op,key,label,'ex-btn '+cls,'',pressed);
const exChoices=(labels,selected,op='index')=>'<div class="ex-choices">'+labels.map((text,i)=>exAction(op,text,selected===i,i)).join('')+'</div>';
const exTools=html=>'<div class="ex-tools">'+html+'</div>';
const exStatus=html=>'<div class="ex-status" role="status">'+html+'</div>';
const exRange=(name,title,value,min,max,unit='')=>`<label class="ex-range"><span>${title}</span>${fieldRange(name,title,value,min,max)}<output>${value}${unit}</output></label>`;

// Exhibit: radio
const radioStations=[[987,'城市漫游'],[903,'晨间爵士'],[1046,'夜航故事']];
function radioName(f){return radioStations.find(([v])=>v===f)?.[1]||'手动调谐'}
function radioFace({i,f=radioStations[i][0]}){
  const orange=80+(f-880)*2.4;
  const scale=fills(101,j=>`<path d="M${80+j*4.8} 81v${j%5?10:j%10?16:23}" stroke="#353636" stroke-width="${j%5?1:2}"/>`);
  const ring=fills(41,j=>`<path d="M455 143v${j%5?7:13}" stroke="#474844" stroke-width="2" transform="rotate(${j*7-140} 455 234)"/>`);
  return exSvg(`<defs>${exGradient('face',['#f9f8f3','#deded7'],'x2="0" y2="1"')}${exGradient('knob',['#fffffa','#cecec5'],'x2=".6" y2="1"')}
    <pattern id="XIDholes" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="7" r="3.8" fill="#fff"/><circle cx="6" cy="6" r="3.7" fill="#343633"/></pattern></defs>
    <rect width="640" height="400" fill="#c6c4bb"/><rect x="29" y="36" width="582" height="343" rx="17" fill="#53514a" class="ex-shadow"/>
    <rect x="28" y="24" width="584" height="343" rx="17" fill="url(#XIDface)" stroke="#fff" stroke-width="2"/>
    ${scale}<path d="M68 79H572" stroke="#333" stroke-width="2"/><g fill="#282925" font-family="Arial" font-size="20" text-anchor="middle">${fills(11,j=>`<text x="${80+j*48}" y="69">${88+j*2}</text>`)}</g>
    <path class="ex-radio-pointer" d="M${orange} 49v65" stroke="#f14f0d" stroke-width="5"/><rect x="67" y="139" width="258" height="182" rx="8" fill="url(#XIDholes)"/>
    ${ring}<circle cx="455" cy="241" r="71" fill="#24251d" opacity=".5" class="ex-shadow"/><circle cx="455" cy="234" r="70" fill="url(#XIDknob)" stroke="#a9a99f" stroke-width="3"/>
    <circle cx="455" cy="232" r="64" stroke="white" stroke-opacity=".65" stroke-width="2"/>
    <path d="M455 169v23" stroke="#ef5619" stroke-width="6" transform="rotate(${(f-980)*1.4} 455 234)"/>
    <text x="455" y="337" fill="#22231d" font-family="Arial" font-size="22" font-weight="bold" text-anchor="middle">FM　${(f/10).toFixed(1)}</text>`);
}
exhibit('radio',{
  count:3,initial:()=>({f:987,memory:[903]}),choose:s=>s.f=radioStations[s.i][0],
  label:s=>'切换预设电台，当前 '+(s.f/10).toFixed(1)+' MHz',picture:radioFace,
  page:(s,art)=>art+`<div class="ex-stack">${exTitle(radioName(s.f),'FM · 调频接收机')}${exRange('fm','频率',s.f,880,1080)}
    ${exTools(exChoices(radioStations.map(([v])=>(v/10).toFixed(1)),radioStations.findIndex(([v])=>v===s.f))+
      exAction('store',s.memory.includes(s.f)?'移出记忆':'记住频率',s.memory.includes(s.f)))}
    <div class="ex-memory">已记忆 · MHz<div class="ex-choices">${s.memory.map(v=>exAction('recall',(v/10).toFixed(1),s.f===v,v)).join('')||'暂无电台'}</div></div></div>`,
  apply(s,op,v){if(op==='store')toggleIn(s.memory,s.f);else s.f=v},
  mount(s,root){
    const input=$('[data-field=fm]',root);
    const refresh=()=>{
      const text=(s.f/10).toFixed(1)+' MHz';
      $('.ex-range output',root).textContent=text;
      input.setAttribute('aria-valuetext',text);
    };
    refresh();
    input.addEventListener('input',()=>{
      s.f=+input.value;
      refreshPicture(root,'radio',s);refresh();
      $('.ex-title',root).textContent=radioName(s.f);
      const temp=document.createElement('div');
      temp.innerHTML=exhibits.get('radio').page(s,'');
      for(const sel of ['.ex-tools','.ex-memory'])$(sel,root).replaceWith($(sel,temp));
    });
  }
});

// Exhibit: optics
function lensArt({i,x=51,zoom=1.6,plain=false}){
  const cx=156+x*3.28;
  const colors=[['#1223b1','#64d9ff','#fcfcff','#fe573f'],['#23064d','#a46aff','#fdd2ef','#fff'],['#092f3a','#2edebc','#fff4bc','#ff833c']][i];
  const bands=fills(15,j=>`<rect x="-500" y="${-440+j*95}" width="1800" height="96" fill="${colors[j%4]}"/>`);
  return exSvg(`<defs><g id="XIDbands" transform="rotate(-32 320 200)">${bands}</g>
    <clipPath id="XIDlens"><circle cx="${cx}" cy="200" r="143"/></clipPath>
    ${exGradient('edge',['#ffffff','#8497c9','#ffffff','#5063b4','#ffffff'],'x2=".3" y2="1"')}
    <radialGradient id="XIDrim"><stop offset=".72" stop-color="white" stop-opacity="0"/><stop offset=".93" stop-color="#fff" stop-opacity=".35"/><stop offset=".98" stop-color="#244593" stop-opacity=".48"/><stop offset="1" stop-color="#fff"/></radialGradient></defs>
    <use href="#XIDbands"/>${plain?'':`<circle cx="${cx}" cy="212" r="152" fill="#112268" fill-opacity=".27" class="ex-shadow"/>
    <g clip-path="url(#XIDlens)"><g transform="translate(${cx} 200) rotate(-32)">
    ${fills(11,j=>{
      const y=(j-5)*95+(320-cx)*.53+25,mid=y*zoom;
      return `<path d="M-175 ${y}Q0 ${2*mid-y} 175 ${y}V800H-175Z" fill="${colors[(j+2)%4]}"/>`;
    })}</g></g><circle cx="${cx}" cy="200" r="144" fill="url(#XIDrim)" stroke="url(#XIDedge)" stroke-width="7"/>
    <path d="M${cx-119} 152a128 128 0 0 1 159-74M${cx+120} 242a128 128 0 0 1-82 80" stroke="white" stroke-width="6" stroke-linecap="round" opacity=".9"/>`}`);
}
exhibit('optics',{
  count:3,initial:()=>({x:51,zoom:1.6}),label:()=> '下一张折射底图',picture:lensArt,
  page:(s,art)=>`<div class="ex-optical">${art}${exRange('position','镜片位置',s.x,0,100,'%')}</div>
    <div class="ex-stack">${exTitle(s.plain?'原图':s.zoom.toFixed(1)+' ×','光学实验 · 斜向色带')}
    ${exTools(exChoices(['海蓝','极光','薄荷'],s.i)+exChoices(['1.2 ×','1.6 ×','2.0 ×'],[1.2,1.6,2].indexOf(s.zoom),'zoom')+exAction('original',s.plain?'恢复折射':'查看原图',!!s.plain))}</div>`,
  apply(s,op,k){if(op==='original')s.plain=!s.plain;else{s.zoom=[1.2,1.6,2][k];s.plain=false}},
  input(s,key,v,root){s.x=+v;refreshPicture(root,'optics',s);$('output',root).textContent=v+'%'}
});

// Exhibit: fold
const petalColors=[['#ec6c4e','#ffac83','#a8392c'],['#a14163','#fd9db0','#60223a'],['#478b97','#a1dbcc','#22646a']];
function foldedBloom({i,paper=0}){
  const [red,light,dark]=petalColors[paper],n=[10,1,3,6][i];
  const petals=(num,r,off)=>fills(num,j=>`<g transform="rotate(${j*360/num+off}) scale(${r})" class="ex-paper">
    <path d="M0 9L-46-67L-29-134L0-162L33-126L45-72Z" fill="${red}"/>
    <path d="M0 9L-46-67L-29-134L0-162Z" fill="${light}"/><path d="M0 9L0-72L45-72Z" fill="${dark}" opacity=".58"/>
    <path d="M0 9V-158" stroke="#fff4ca" stroke-width="1.5"/></g>`);
  return exSvg(`<defs><filter id="XIDgrain"><feTurbulence baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter></defs>
    <rect width="640" height="400" fill="#f1d7ad"/><path d="M0 282L214 400H0ZM640 0H493L640 79Z" fill="#e8c392"/>
    <g transform="translate(317 ${n===1?246:202})"><g class="ex-paper">
    ${[-63,61,133,-130].map((angle,j)=>`<g transform="rotate(${angle})"><path d="M0 0Q-102-130 0-${j%2?222:250}Q99-130 0 0" fill="#467565"/><path d="M0 0Q-102-130 0-${j%2?222:250}Z" fill="#79a48b"/></g>`).join('')}</g>
    ${petals(n,1,-8)}${i===0?petals(8,.68,12):''}<g class="ex-paper"><circle r="40" fill="#f7ad33"/><path d="M0-40A40 40 0 0 0 0 40Z" fill="#ffdc72"/>${fills(10,j=>`<circle cy="-25" r="3" fill="#80442c" transform="rotate(${j*36})"/>`)}</g></g>
    <rect width="640" height="400" filter="url(#XIDgrain)" opacity=".17" style="mix-blend-mode:multiply"/>`);
}
exhibit('fold',{
  count:4,initial:()=>({paper:0,i:1}),label:()=> '折叠到下一步',picture:foldedBloom,
  page:(s,art)=>`<div class="ex-stack">${exTitle(['整花展开','对折花瓣','拼合三瓣','围合花冠'][s.i],['花蕊压住瓣根，展开两层花冠。','沿着浅色中线向内折，保留尖角。','将三片纸的尖端朝外，根部相叠。','补齐空隙，把花心向下压平。'][s.i])}
    ${exTools(exChoices(['朱砂','莓红','松石'],s.paper,'paper')+`<div class="ex-choices">${exAction('index','上一步',null,(s.i+3)%4)}${exAction('cycle',s.i?'下一折':'重新折',null,'','ex-primary')}</div>`)}
    <progress aria-label="折花进度" value="${s.i||4}" max="4"></progress></div>${art}`,
  apply(s,op,k){s.paper=k}
});

// Exhibit: zine
const zinePages=[['BAD','TYPE','错版也要读','让两个不合拍的字重碰面，把最大的字挪到纸边。再看它们之间的空白能不能拼出第三个字。'],['NO','RULES','街角贴纸','撕掉最上面的旧贴纸，底下露出半个字。新的一层跟着断口继续往前排。'],['LOUD','INK','一桶粉墨','印刷机停了一拍，粉墨先过纸，黑墨迟到两毫米。留下那条边，下一版也用它。'],['CUT','HERE','剪报练习','剪下一句话，换一本刊物读。让锯齿留在纸上，记住它从哪里离开。']];
exhibit('zine',{
  count:4,initial:()=>({saved:[]}),label:()=> '翻看下一页',
  picture:({i})=>exSvg(`<rect width="640" height="400" fill="${['#cdff13','#ff74be','#fff1d4','#88eed8'][i]}"/>
    <path d="M-10 335L660 55" stroke="#3548ff" stroke-width="127"/><g fill="#100c10" font-family="Arial Black,Arial" font-weight="1000">
    <text x="14" y="191" font-size="226" textLength="560" lengthAdjust="spacingAndGlyphs" transform="rotate(-5 280 120)">${zinePages[i][0]}</text>
    <text x="64" y="357" fill="white" stroke="#111" stroke-width="6" font-size="210" textLength="550" lengthAdjust="spacingAndGlyphs">${zinePages[i][1]}</text></g>
    <g transform="translate(${[475,120,360,245][i]} 196) rotate(${[14,-12,19,-6][i]})"><path d="M-110-40H115L98-15L116 4L94 21L107 41H-119L-99 12L-121-11Z" fill="#ff398e" stroke="#171118" stroke-width="4"/>
    <text text-anchor="middle" y="15" fill="#101010" font-family="Georgia" font-weight="bold" font-size="48" font-style="italic">Issue 0${i+1}</text></g>`),
  page:(s,art)=>art+`<article class="ex-stack">${exTitle(zinePages[s.i][2],zinePages[s.i][3])}
    ${exTools(exAction('clip',s.saved.includes(s.i)?'取出剪报':'剪下本页',s.saved.includes(s.i))+exAction('shelf','剪报夹 · '+s.saved.length,!!s.shelf))}
    </article><div class="ex-index">${(s.shelf?s.saved:[0,1,2,3]).map(j=>exAction('index','0'+(j+1)+' '+zinePages[j][2],s.i===j,j)).join('')||'剪报夹还是空的，先剪下喜欢的页。'}</div>`,
  apply(s,op){if(op==='clip')toggleIn(s.saved,s.i);else s.shelf=!s.shelf}
});

// Exhibit: focus
const focusTimes=[25,5,15],focusNames=['专注','短休','长休'];
const focusClock=t=>padNumber(Math.floor(t/60))+':'+padNumber(t%60);
function focusDial({i,cover=false,left=focusTimes[i]*60}){
  const [bg,fg,ink]=[['#dfebd5','#abd5a8','#173e2b'],['#f1e5ff','#dac3fa','#40254e'],['#ffebda','#ffba9f','#522813']][i];
  const face=cover&&i===0?'#8ec494':fg;
  const ticks=cover&&i?fills(i===1?5:15,j=>{
    const x=320+(j-(i===1?2:7))*(i===1?20:10);
    return `<rect x="${x-2}" y="221" width="4" height="${j%5===0?13:8}" rx="2" fill="${ink}" opacity=".68"/>`;
  }):'';
  return exSvg(`<rect width="640" height="400" fill="${bg}"/><g transform="translate(0 ${cover?0:38})"><g fill="${face}">`+
    `${i===0?fills(12,j=>`<circle cx="320" cy="${cover?60:85}" r="${cover?43:58}" transform="rotate(${j*30} 320 162)"/>`)+`<circle cx="320" cy="162" r="${cover?112:92}"/>`:i===1?'<rect x="177" y="22" width="286" height="280" rx="79"/>':'<ellipse cx="320" cy="161" rx="205" ry="129"/>'}</g>${ticks}
    <g fill="${ink}" font-family="Arial" text-anchor="middle"><text x="320" y="182" font-size="76" letter-spacing="-4" font-weight="bold">${focusClock(left)}</text>
    ${cover?focusNames.map((name,j)=>`<rect x="${117+139*j}" y="323" width="128" height="56" rx="28" fill="${j===i?ink:fg}"/><text x="${181+139*j}" y="360" font-size="25" fill="${i===j?bg:ink}">${name}</text>`).join(''):''}</g></g>`);
}
function resetFocus(s){s.left=focusTimes[s.i]*60;s.until=0}
function endFocus(s){
  s.history.unshift(focusNames[s.i]+' · '+focusClock(focusTimes[s.i]*60-s.left));resetFocus(s);
}
exhibit('focus',{
  count:3,initial:()=>({left:1500,history:[]}),choose:resetFocus,
  picture:focusDial,label:s=>'切换计时模式，剩余 '+focusClock(s.left),
  page:(s,art)=>art+`<div class="ex-stack">${exTitle(focusNames[s.i]+'时段',s.until?'计时中 · 切换模式将重置计时':'每轮 '+focusTimes[s.i]+' 分钟')}
    ${exTools(exChoices(focusNames,s.i)+`<div class="ex-choices">${exAction('start',s.until?'暂停':s.left===focusTimes[s.i]*60?'开始':'继续',null,'','ex-primary')}${s.until||s.left<focusTimes[s.i]*60?exAction('finish','结束本轮'):''}</div>`)}
    ${exStatus('完成 '+s.history.length+' 轮'+(s.history.length?'　最近 '+s.history[0]:''))}</div>`,
  apply(s,op){if(op==='finish')endFocus(s);else s.until=s.until?0:Date.now()+s.left*1000},
  mount(s,root){
    if(!s.until)return;
    const tick=setInterval(()=>{
      const left=Math.max(0,Math.ceil((s.until-Date.now())/1000));
      if(s.left===left)return;
      s.left=left;refreshPicture(root,'focus',s);
      if(!left){endFocus(s);updateProduct('start/')}
    },250);
    return ()=>clearInterval(tick);
  }
});

// Exhibit: garden
const sunHours=['正午','黄昏','日出'],solarWatts=[420,18,145],sunStarts=['12','18','06'];
function sunGarden({i,lamp,pump,cover}){
  const [sky,air,sun,land]=[['#69cfd3','#faffcf','#fffbbb','#287364'],['#404d92','#ffac7a','#ffd779','#213e50'],['#ffb583','#fff5ca','#fff9d0','#367467']][i];
  const plants=fills(7,j=>`<g transform="translate(${64+84*j} ${333+(j%3)*28}) rotate(${j*27%54-24}) scale(${j%2?.65:1})"><path d="M0 0Q-4-108 22-144" stroke="#225839" stroke-width="6"/>
    ${fills(5,k=>`<path d="M${k*2} ${-k*24}q${k%2?65:-77} 3 ${k%2?82:-88}-53q${k%2?-80:65} -5 ${k%2?-82:88} 53" fill="${['#26764f','#4f973b','#174e41','#aac940','#72b448'][k]}"/>`)}</g>`);
  return exSvg(`<defs>${exGradient('sky',[sky,air],'x2="0" y2="1"')}</defs>
    <rect width="640" height="400" fill="url(#XIDsky)"/>
    ${cover?'':'<path d="M45 177Q307 -108 597 224" stroke="#fffbd1" stroke-dasharray="6 10" stroke-width="3" opacity=".8"/>'}
    <circle cx="${[386,553,80][i]}" cy="${[69,177,142][i]}" r="53" fill="${sun}"/>
    <path d="M0 257Q160 82 377 239T640 169V400H0" fill="${land}" opacity=".44"/><path d="M0 266Q175 218 390 248T640 212V400H0" fill="${land}"/>
    <path d="M107 328V218a165 165 0 0 1 330 0v110Z" fill="#b9ffdb" fill-opacity=".3" stroke="#fffee0" stroke-width="10"/>
    <path d="M195 313V216Q194 92 272 53Q354 107 354 216V312M108 214H436M142 119H404M272 53V218" stroke="#fffee0" stroke-width="5"/>
    <path d="M272 132v54" stroke="#193835" stroke-width="4"/><circle cx="272" cy="205" r="27" fill="${lamp?'#fff7a3':'#558164'}" style="filter:${lamp?'drop-shadow(0 0 24px yellow)':'none'}"/>
    <path d="M230 200Q272 128 314 200Z" fill="#165f58"/>
    ${!cover&&lamp?'<path d="M250 210 125 357H418L294 210Z" fill="#fff68a" opacity=".48"/>':''}${plants}
    ${!cover&&pump?`<g fill="#bcf8ff" stroke="#258696" stroke-width="2">${fills(6,n=>`<path transform="translate(${112+n*46} ${252+n%2*34})" d="M0 -14Q-17 9 0 10Q17 9 0 -14Z"/>`)}</g>`:''}
    <g transform="translate(411 221) skewX(-18)"><rect width="211" height="109" rx="4" fill="#164864" stroke="#f2e8cb" stroke-width="6"/>
    <path d="M42 0V109M84 0V109M126 0V109M168 0V109M0 36H211M0 72H211" stroke="#9de1d9" stroke-width="3"/><path d="M0 0H136L74 109H0Z" fill="#76e1d5" opacity=".25"/></g>
    <path d="M0 343H640V400H0Z" fill="#143733" opacity=".85"/><path d="M385 343H613L${[589,361,729][i]} 400H${[365,102,523][i]}" fill="#051f29" opacity=".62"/>
    ${cover?`<g fill="#edffda" text-anchor="middle" font-family="Arial" font-size="24" font-weight="bold"><text x="320" y="381">${sunHours[i]}　☀　${solarWatts[i]} W</text></g>`:''}`);
}
const gardenWatts={pump:75,lamp:36};
const gardenLoad=slot=>(slot.pump?gardenWatts.pump:0)+(slot.lamp?gardenWatts.lamp:0);
exhibit('garden',{
  count:3,
  initial(){
    const plan=[{pump:true,lamp:false},{pump:true,lamp:true},{pump:false,lamp:false}];
    return {plan,...plan[0]};
  },
  choose:s=>Object.assign(s,s.plan[s.i]),
  label:s=>'切换日照时段，当前'+sunHours[s.i]+'发电 '+solarWatts[s.i]+' 瓦',picture:sunGarden,
  page(s,art){
    const spend=gardenLoad(s),net=solarWatts[s.i]-spend;
    // Each scheduled window lasts one hour. Only those three windows contribute to the estimate.
    const total=s.plan.reduce((sum,slot,i)=>sum+solarWatts[i]-gardenLoad(slot),0);
    const saved=s.saved&&s.plan.every((slot,i)=>slot.pump===s.saved[i].pump&&slot.lamp===s.saved[i].lamp);
    const device=(op,name,icon)=>exAction(op,
      ic(icon)+'<b>'+name+'</b><span>'+gardenWatts[op]+' W</span><i aria-hidden="true"></i>',s[op]);
    const summary=op=>[2,0,1].filter(i=>s.plan[i][op]).map(i=>sunHours[i]).join('、')||'关闭';
    const paired=studyItem?.id==='solar';
    const reading=paired?`<div class="garden-readings" aria-live="polite">${exTitle(solarWatts[s.i]+' W',sunHours[s.i]+'发电')}
      <div class="garden-battery"><strong>${total} Wh</strong><span>当日电池净增</span></div></div>`:exTitle(solarWatts[s.i]+' W','温室光伏发电');
    return `<header>${reading}
      <div class="ex-choices" role="group" aria-label="安排供电时段">${[2,0,1].map(i=>
        exAction('index',sunHours[i]+'<span>'+sunStarts[i]+':00</span>',s.i===i,i)).join('')}</div>
      </header>${art}
      <div class="ex-stack">
        <div class="garden-draw"><b>${sunHours[s.i]}用电</b><b>${spend} W</b></div>
        ${exTools(device('pump','灌溉泵','Droplets')+device('lamp','补光灯','Lightbulb'))}
        ${exStatus(ic('BatteryFull')+(net>=0?'存入电池':'电池供电')+'<b>'+Math.abs(net)+' W</b>')}
      </div>
      <div class="garden-plan" aria-live="polite">
        <div><strong>${paired?'电池收支计划':'电池净增 '+total+' Wh'}</strong><p>每段 1 小时，共 3 段</p></div>
        <div><p>灌溉　${summary('pump')}</p><p>补光　${summary('lamp')}</p></div>
        <div>${control('restore','','恢复','ex-btn',s.saved?'恢复已保存的计划':'保存计划后可恢复',null,!s.saved||saved)}
        ${control('save','',saved?ic('Check')+'已保存':'保存计划','ex-btn ex-primary','',null,saved)}</div>
      </div>`;
  },
  apply(s,op){
    if(op==='save')s.saved=s.plan.map(slot=>({...slot}));
    else if(op==='restore'){
      s.plan=s.saved.map(slot=>({...slot}));
      Object.assign(s,s.plan[s.i]);
    }else{
      s.plan[s.i][op]=s[op]=!s[op];
      return;
    }
    return 'index/'+s.i;
  }
});

// Exhibit: parts
const partNames=[['GX–01','铝合金','喷砂氧化'],['GX–02','不锈钢','微孔冲压'],['GX–03','铝合金','滚花车削'],['GX–04','树脂','哑光注塑'],['GX–05','碳钢','发黑处理']];
exhibit('parts',{
  count:5,picture:({i})=>`<span class="ex-machine part-${i}"><span class="ex-panel"><i class="ex-holes"></i><i class="ex-screw"></i><i class="ex-dial"></i><i class="ex-slot"></i></span><span class="ex-serial">${partNames[i][0]}　/　FM</span></span>`,
  label:()=> '查看收音机下一处材质',
  page(s,art){
    const item=j=>`<div class="ex-spec">${partNames[j].map(text=>'<span>'+text+'</span>').join('')}</div>`;
    return art+`<div class="ex-stack">${exTitle(partNames[s.i][0],['机身外壳','扬声器网罩','调音旋钮','模式拨杆','固定螺钉'][s.i])}
      ${item(s.i)}${exTools(exAction('mark',s.mark==null?'设为对照基准':'清除对照',s.mark!=null)+(s.mark==null?'':item(s.mark)))}</div>
      <div class="ex-index">${exChoices(['外壳','网罩','旋钮','拨杆','螺钉'],s.i)}</div>`;
  },
  apply(s){if(s.mark!=null)delete s.mark;else{s.mark=s.i;s.i=(s.i+1)%5}}
});

// Exhibit: sweets
const flavors=['草莓牛奶','蜜桃夹心','覆盆子','香橙奶油','葡萄软糖'],sugar=['#f73979','#ff8160','#dd1761','#ff982c','#ad68cc'];
function bonbon({i}){
  const pigment=sugar[i];
  return exSvg(`<defs><radialGradient id="XIDgloss" cx=".36" cy=".26" r=".74"><stop stop-color="white" stop-opacity=".65"/><stop offset=".45" stop-color="#fff" stop-opacity=".03"/><stop offset=".87" stop-color="#ab124e" stop-opacity=".24"/><stop offset="1" stop-color="#ffacc7" stop-opacity=".7"/></radialGradient>
    ${exGradient('pink',['#fff2e9','#ffaabe'],'x2=".35" y2="1"')}</defs>
    <rect width="640" height="400" fill="url(#XIDpink)"/>
    <ellipse cx="323" cy="333" rx="172" ry="26" fill="#c53867" opacity=".28" class="ex-shadow"/>
    <g transform="translate(320 198) rotate(-16)">
    ${[1,-1].map(v=>`<g transform="scale(${v} 1)" class="ex-paper"><path d="M105-8L226-96L247-57L233-34L265 7L235 37L242 88L128 25Z" fill="${pigment}" stroke="#fff8ea" stroke-width="7"/>
    <path d="M143 2L228-88L245-55ZM143 2L263 6L234 37ZM143 2L243 85L180 58Z" fill="#fff7ea" opacity=".82"/><rect x="126" y="-30" width="28" height="62" rx="12" fill="#ffd484"/></g>`).join('')}
    <g transform="rotate(${i*23})" class="ex-sugar"><circle r="148" fill="#fff8df" class="ex-paper"/>
    ${fills(9,j=>`<path d="M0 0Q63-17 83-119A145 145 0 0 1 119-83Q82-10 0 0" fill="${pigment}" transform="rotate(${j*40})"/>`)}
    <circle r="146" fill="url(#XIDgloss)" stroke="#fff9e8" stroke-width="7"/></g>
    <path d="M-104-73Q-59-132 4-120" stroke="#fff" stroke-linecap="round" stroke-width="15" opacity=".88"/><circle cx="-115" cy="-47" r="8" fill="#fff"/></g>
    ${[[92,94],[535,308],[466,47],[145,357]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0-25Q3-3 21 0Q3 3 0 25Q-3 3-21 0Q-3-3 0-25" fill="#fff"/>`).join('')}`);
}
exhibit('sweets',{
  count:5,initial:()=>({box:[]}),label:s=>flavors[s.i]+'，换个口味',picture:bonbon,
  page(s,art){
    const full=s.box.length===4;
    return `<div class="ex-stack">${art}${exChoices(flavors,s.i)}</div><div class="ex-stack">
      ${exTitle(s.wrap?'礼盒已系好':flavors[s.i],'自选糖盒 · '+s.box.length+' / 4')}
      <div class="ex-box">${fills(4,j=>j<s.box.length?control('take',j,'<i style="--sugar:'+sugar[s.box[j]]+'"></i>','','取出'+flavors[s.box[j]],null,!!s.wrap):'<span></span>')}</div>
      ${exTools(exAction(full?'wrap':'pack',s.wrap?'解开缎带':full?'系上缎带':'装入一颗',null,'','ex-primary')+(s.wrap?exStatus(s.box.map(j=>flavors[j]).join(' · ')):''))}</div>`;
  },
  apply(s,op,k){if(op==='wrap')s.wrap=!s.wrap;else if(!s.wrap){if(op==='take')s.box.splice(k,1);else if(s.box.length<4)s.box.push(s.i)}}
});

// Exhibit: alloy
const mediaKeys=[
 ['播放','M281 129Q264 119 264 140V260Q264 281 281 271L390 209Q407 200 390 191Z'],
 ['暂停','M260 134H301V266H260ZM339 134H380V266H339Z'],
 ['停止','M256 136H384V264H256Z'],
 ['下一首','M251 139L355 200L251 261ZM360 139H389V261H360Z']
];
function keyProof({i,light=34,matte=false}){
  const finish=matte?['#859aab','#d4e1eb','#899baa','#becbd6']:['#4f6576','#f5fcff','#a2b8c4','#364f62','#859daf','#fbffff','#617683'];
  return exSvg(`<defs>${exGradient('face',finish,'gradientTransform="rotate('+(light-90)+' .5 .5)"')}
    ${exGradient('edge',['#ebf6fc','#384c60','#9ab7ca','#324a5c'],'x2=".15" y2="1"')}</defs>
    <rect width="640" height="400" fill="#111b29"/>
    <rect x="191" y="71" width="258" height="258" rx="61" fill="#050b14" stroke="#354455" stroke-width="2"/>
    <rect x="199" y="79" width="242" height="242" rx="54" fill="url(#XIDface)" stroke="url(#XIDedge)" stroke-width="5"/>
    <path d="${mediaKeys[i][1]}" stroke="#11202e" stroke-linejoin="round" stroke-width="8" fill="#11202e"/>`);
}
exhibit('alloy',{
  count:mediaKeys.length,picture:keyProof,label:s=>'切换按键，当前为'+mediaKeys[s.i][0],initial:()=>({light:34}),
  page:(s,art)=>art+`<div class="ex-stack">${exTitle(mediaKeys[s.i][0],'按键打样 · '+(s.matte?'雾银':'镜银'))}
    ${exRange('light','入射角',s.light,0,180,'°')}${exTools(exAction('coat',s.matte?'切回镜银':'试雾银',!!s.matte)+exAction('hold','留样')+
    (s.fixed?exAction('recall','调回 '+mediaKeys[s.fixed.i][0]+' · '+s.fixed.light+'°'):''))}</div>`,
  input(s,key,v,root){s.light=+v;$('output',root).textContent=v+'°';refreshPicture(root,'alloy',s)},
  apply(s,op){if(op==='coat')s.matte=!s.matte;else if(op==='hold')s.fixed={i:s.i,light:s.light,matte:s.matte};else Object.assign(s,s.fixed)}
});

// Exhibit: press
const printOffset=[6,14,-10,0];
function printFlower({i,plate=0}){
  const petals=fills(11,j=>`<g transform="rotate(${j*360/11})"><path d="M0 0C-72-89-110-224-26-259Q28-292 43-212Q76-113 0 0Z" fill="currentColor"/>
    ${fills(8,n=>`<path d="M0-23Q${n*8-32}-105 ${n*10-50}-${176+(n%4)*15}" stroke="${plate===1?'white':'#101214'}" stroke-width="2.8"/>`)}</g>`);
  return exSvg(`<rect width="640" height="400" fill="${plate?'#eeeae6':'#111315'}"/>
    <g transform="translate(418 179) skewX(-13) rotate(-18)"><g color="${plate?'#101214':'#bc75ff'}">${plate===2?'':petals}</g>
    <g class="ex-imprint" transform="translate(${printOffset[i]} ${-printOffset[i]})" color="#c2ff00">${plate===1?'':petals}</g>
    <circle r="49" fill="#101214"/>${fills(40,j=>`<circle r="3" cy="${7+j%4*10}" fill="#c2ff00" transform="rotate(${j*137})"/>`)}</g>
    <g transform="translate(22 367) skewX(-12)" stroke="${plate?'#fff':'#101214'}" stroke-width="12" paint-order="stroke" fill="${plate?'#1a1122':'#c2ff00'}"><text x="0" y="0" font-size="112" font-family="Arial Black,Arial" font-weight="1000" letter-spacing="-9">ACID</text></g>
    <path d="M27 43H85M56 14V72M560 355H618M589 326V384" stroke="${plate?'#000':'#fff'}" stroke-width="4"/>`);
}
exhibit('press',{
  count:4,label:()=> '切换套印偏移',picture:printFlower,initial:()=>({plate:0}),
  page:(s,art)=>`<header>${exTitle((printOffset[s.i]>0?'+':'')+printOffset[s.i]+' px','双色制版 / 花序')}${exTools(exChoices(['合印','黑版','荧光版'],s.plate,'plate'))}</header>
    ${art}<div class="ex-stack"><b>定位十字</b>${exChoices(printOffset.map(n=>n+' px'),s.i)}${exAction('proof','打样',null,'','ex-primary')}${exStatus(s.proof||'选择印版和偏移量')}</div>`,
  apply(s,op,k){if(op==='plate')s.plate=k;else{s.plate=0;s.proof='已合印 · '+printOffset[s.i]+' px '+(printOffset[s.i]?'错位':'对齐')}}
});

// Exhibit: circuit
const wireRoutes=[[[80,280],[200,280],[200,160],[360,160],[360,80],[520,80],[520,200],[440,200],[440,320],[560,320]],[[80,280],[200,280],[200,160],[360,160],[360,240],[280,240],[280,320],[400,320],[400,280],[560,280]]];
function signalPath({i,fork=0}){
  const points=wireRoutes[fork],at=3+i*3,[x,y]=points[at];
  const path=points.slice(0,at+1).join(' ');
  return exSvg(`<defs><pattern width="40" height="40" patternUnits="userSpaceOnUse" id="XIDgrid"><path d="M0 40V0H40" stroke="#633fbc" stroke-width="2"/><circle r="3" fill="#b6a7f7"/></pattern></defs>
    <rect width="640" height="400" fill="#11082d"/><rect width="640" height="400" fill="url(#XIDgrid)"/>
    <path d="M0 80H120V200H40M640 120H600V240H560M240 0V80H320M320 400V360H80M40 320H160" stroke="#7045fd" opacity=".6" stroke-width="5"/>
    <polyline points="${points.join(' ')}" stroke="#a99bd8" stroke-dasharray="6 9" stroke-width="4"/>
    <polyline points="${path}" stroke="#ff34eb" stroke-width="12" class="ex-wire" stroke-linejoin="round"/>
    <polyline points="${path}" stroke="#ffc3fc" stroke-width="3"/>
    ${points.filter((_,j)=>j%3===0).map(([a,b],j)=>j*3<=at?
      `<circle cx="${a}" cy="${b}" r="16" stroke="#112052" stroke-width="3" fill="#40fef4"/>`:
      `<g class="wire-wait"><circle cx="${a}" cy="${b}" r="21" fill="#140c32"/><circle cx="${a}" cy="${b}" r="20" stroke="#ff80eb" stroke-dasharray="24 7.42" stroke-linecap="round" stroke-width="5"/></g>`).join('')}
    <circle cx="${x}" cy="${y}" r="28" stroke="#40fef4" stroke-width="3" class="wire-active"/>
    <g fill="#8dfef0" font-family="monospace" font-size="23"><text x="48" y="248">IN</text><text x="530" y="369">OUT</text></g>`);
}
exhibit('circuit',{
  count:3,initial:()=>({fork:0}),label:s=>s.i===2?'重新发送':'接通下一段',picture:signalPath,
  page:(s,art)=>art+`<div class="ex-stack">${exTitle('0'+(s.i+1)+' / 03',s.i===2?'信号已送达':'脉冲已到达第 '+(s.i+1)+' 站')}
    ${exTools(exChoices(['上行回路','下行回路'],s.fork,'fork')+exAction('cycle',s.i===2?'重新发送':'接通下一段',null,'','ex-primary'))}
    <ol class="ex-path">${['接入','中继','输出'].map((v,i)=>'<li>'+(s.i>=i?'● ':'○ ')+v+'</li>').join('')}</ol></div>`,
  apply(s,op,k){s.fork=k;s.i=0}
});

// Exhibit: neon
function alley({i,rain=1}){
  const pink=i===0||i===2,cyan=i<2,a=pink?'#ff339a':'#453044',b=cyan?'#1cf4ea':'#22424a';
  return exSvg(`<defs>${exGradient('wall',['#040718','#20102d','#09121d'],'x2="0" y2="1"')}
    ${exGradient('wet',['#080717',b,'#10142a',a,'#0b0a17'])}</defs>
    <rect width="640" height="400" fill="url(#XIDwall)"/><path d="M0 0H147L285 105V315H0M640 0H508L328 125V315H640" fill="#080811"/>
    <path d="M0 82L270 167V278L0 307ZM380 170L640 55V310L380 282Z" fill="url(#XIDwet)" opacity=".18"/>
    ${fills(9,j=>`<path d="M${24+j*29} ${88+j*10}V305M${409+j*32} ${160-j*11}V310" stroke="#090916" stroke-width="8"/>`)}
    <g transform="translate(91 12) skewY(8)" color="${a}" class="ex-tube"><rect width="112" height="236" rx="15" fill="#241028" stroke="currentColor" stroke-width="7"/>
    <text font-family="serif" font-size="84" font-weight="bold" fill="currentColor" x="14" y="102">夜</text><text font-family="serif" font-weight="bold" font-size="84" fill="currentColor" x="14" y="201">雨</text></g>
    <g transform="translate(371 126) skewY(-17)" class="ex-tube" color="${b}"><path d="M0 0H269M0 80H269M15 98V160" stroke="currentColor" stroke-width="6"/><text x="14" y="60" font-size="52" font-family="Arial" font-weight="bold" letter-spacing="8" fill="currentColor">OPEN</text></g>
    <path d="M0 320L301 266L640 312V400H0Z" fill="url(#XIDwet)" opacity=".33"/>
    ${fills(46,j=>`<path d="M${(j%2?455:152)+Math.sin(j*4)*31} ${293+j*2.4}h${Math.sin(j)*59+29}" stroke="${j%2?b:a}" stroke-width="${2+j%4}" opacity=".76" class="ex-tube" style="color:${j%2?b:a}"/>`)}
    ${fills(rain*61,j=>`<path d="M${j*113%655} ${j*51%394}l-5 18" stroke="#e7d4fb" stroke-width="1.4" opacity=".34"/>`)}`);
}
exhibit('neon',{
  count:4,initial:()=>({rain:1}),label:()=> '切换巷口灯组',picture:alley,
  page:(s,art)=>art+`<div class="ex-stack">${exTitle(['雨巷','青色街口','夜雨灯箱','熄灯'][s.i],'夜景布光 · '+['无雨','细雨','骤雨'][s.rain])}
    ${exTools(exAction('pink','夜雨灯箱',!(s.i&1))+exAction('cyan','青色侧灯',!(s.i&2))+exChoices(['无雨','细雨','骤雨'],s.rain,'rain'))}
    <div class="ex-choices">${exAction('save','保存灯光')}${s.saved?exAction('compare',s.before?'返回保存场景':'对照原景'):''}</div>${s.saved?exStatus('已保存 · '+['双灯','侧灯','招牌','熄灯'][s.saved.i]):''}</div>`,
  apply(s,op,k){if(op==='save'){s.saved={i:s.i,rain:s.rain};s.before=false}
    else if(op==='compare'){s.before=!s.before;Object.assign(s,s.before?{i:0,rain:1}:s.saved)}
    else if(op==='rain')s.rain=k;else s.i^=op==='pink'?1:2}
});

// Exhibit: botany
const bloomNames=['鸢尾','金百合','水仙'],bloomNotes=['初夏 · 蝶形花瓣向外舒展','盛夏 · 金色花药垂在花心','早春 · 杯状花冠托住晨露'];
function flowerFrame({i,info=false}){
  const color=['#9a5a78','#c88026','#eac661'][i];
  const branch=`<path d="M290 389C16 300 67 17 202 64S81 206 136 114M231 383C-5 315 4 181 109 215S176 352 93 282" stroke="#275847" stroke-width="6"/>
    ${[[146,207,-35],[100,177,-60],[178,309,-32],[218,343,0],[217,119,72],[68,316,-14],[147,95,-70],[252,351,8]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0Q-68-35-18-102Q27-72 0 0Z" fill="#487b5d" stroke="#244739" stroke-width="3"/><path d="M0 0Q-17-48-18-98" stroke="#d3b46d" stroke-width="3"/></g>`).join('')}`;
  return exSvg(`<rect width="640" height="400" fill="#1b493e"/><path d="M28 400V200A292 188 0 0 1 612 200V400" fill="#f8eaca" stroke="#cfa354" stroke-width="6"/>
    <path d="M44 400V200A276 172 0 0 1 596 200V400M53 400V200A267 163 0 0 1 587 200V400" stroke="#93612a" stroke-width="3"/>
    ${branch}<g transform="translate(640) scale(-1 1)">${branch}</g>
    <circle cx="320" cy="164" r="113" fill="#e9cd8f" stroke="#976933" stroke-width="3"/><circle cx="320" cy="164" r="103" stroke="#fdf2d4" stroke-width="4"/>
    <path d="M320 391Q290 291 320 145" stroke="#285440" stroke-width="8"/>
    <g transform="translate(320 160) rotate(${i*24})">${fills(6,j=>`<g transform="rotate(${j*60})"><path d="M0 0C-26-27-70-75-12-116Q0-126 12-116C58-76 32-34 0 0" fill="${j%2?'#fcf3d8':color}" stroke="#3e4430" stroke-width="3"/><path d="M0 0Q-17-65 0-108Q19-64 0 0" fill="#edb352" stroke="#67482a" stroke-width="2"/></g>`)}
    <circle r="21" fill="#6e4724" stroke="#efbe50" stroke-width="8"/></g>
    <rect x="130" y="310" width="380" height="61" rx="30" fill="#1c4c3c" stroke="#c7974f" stroke-width="4"/>
    <text x="320" y="350" text-anchor="middle" font-size="${info?24:31}" fill="#ffedc3" font-family="serif">${info?bloomNotes[i]:bloomNames[i]+'　花笺'}</text>`);
}
exhibit('botany',{
  count:3,initial:()=>({book:[]}),picture:flowerFrame,label:()=> '下一种花',
  page:(s,art)=>art+`<div class="ex-stack">${exTitle(bloomNames[s.i],s.info?bloomNotes[s.i]:'花历 · '+['六月','八月','三月'][s.i])}
    ${exTools(exAction('info','展开花笺',!!s.info)+exAction('press',s.book.includes(s.i)?'移出标本册':'压入标本册',s.book.includes(s.i)))}
    ${exChoices(['三月','六月','八月'],[2,0,1].indexOf(s.i),'month')}
    ${exStatus('标本册　'+(s.book.map(j=>exAction('index',bloomNames[j],s.i===j,j)).join('')||'尚未收录'))}</div>`,
  apply(s,op,k){if(op==='info')s.info=!s.info;else if(op==='month')s.i=[2,0,1][k];else toggleIn(s.book,s.i)}
});

// Exhibit: album|travel habitat
const filmCells=[1,15,0,14,2,12],filmTitles=['蓝色假期','花开的声音','夏日雪线','午夜散步','沙之城','庭院深处'];
exhibit('album',{
  count:6,initial(){
    const first=studyItem?.id==='millennium'?previewIndex(studyItem):0;
    return {i:first,cover:first,trim:0,pin:0};
  },label:()=> '翻到下一张照片',
  picture:({i,trim=0,pin=0})=>`<span class="ex-print-photo" data-frame="${trim}"><i>✧</i><i>✦</i><span class="ex-polaroid">${scenePhoto(filmCells[i])}<span class="ex-shine"></span></span>
    <span class="ex-pin" style="--pin:${pin?'#63faff':'#ff63be'}"></span><span class="ex-y2k">Summer ✧ 2K</span></span>`,
  page:(s,art)=>`<header>${exTitle(filmTitles[s.i],s.i===s.cover?'相册封面':'底片 0'+(s.i+1)+' / 06')}${exAction('cover',s.i===s.cover?'已设为封面':'选作封面',s.i===s.cover)}</header>
    ${art}<div class="ex-stack">${exTools(exChoices(['银边','激光粉'],s.trim,'trim')+exChoices(['粉图钉','蓝图钉'],s.pin,'pin'))}
    <div class="ex-film">${filmCells.map((v,j)=>control('index',j,scenePhoto(v)+(s.cover===j?'<span class="ex-cover-star">'+(studyItem?.id==='millennium'?'当前封面':'★')+'</span>':''),'',filmTitles[j]+(s.cover===j?'，相册封面':''),j===s.i)).join('')}</div>
    ${exAction('index','从封面开始浏览',null,s.cover)}</div>`,
  apply(s,op,k){if(op==='cover')s.cover=s.i;else s[op]=k}
});

// Exhibit: twilight
const hourColors=[['#e56358','#ffa452','#ffe1a4'],['#c15169','#fa754b','#ffcd85'],['#9b467a','#fe7049','#ffc16d'],['#65428e','#e55768','#ff9860'],['#40377e','#9a5497','#e8847f'],['#181e59','#5f4393','#ac6091']];
const hourLabel=i=>['17:40','17:55','18:10','18:25','18:40','18:55'][i];
function sunsetView({i}){
  const sky=hourColors[i],sunX=400+i*13,shade=['#a33c43','#913449','#74335c','#51295b','#382653','#201f47'][i];
  return exSvg(`<defs>${exGradient('sky',sky,'x2="0" y2="1"')}${exGradient('tile',[sky[2],sky[0]],'x2="0" y2="1"')}</defs>
    <rect width="640" height="400" fill="url(#XIDsky)"/>
    <circle cx="${sunX}" cy="${116+i*32}" r="67" fill="#fff4c8" class="ex-sun"/>
    <path d="M0 197L108 147L275 208L390 190L515 214L640 154V340H0" fill="${shade}" opacity=".55"/>
    <g fill="${shade}">${fills(22,j=>{
      const h=35+(j*39)%83;
      return `<rect x="${j*30}" y="${290-h}" width="34" height="${h}"/>${i>=3?`<path d="M${j*30+5} ${301-h}h9" stroke="#ffcd7c" stroke-width="5"/>`:''}`;
    })}</g><rect y="279" width="640" height="121" fill="url(#XIDtile)"/>
    <path d="M0 226H640" stroke="#34203b" stroke-width="10"/>
    ${fills(9,j=>`<path d="M${j*90+5} 226v56l-${99+i*33} 130" stroke="#34203b" stroke-width="10" opacity=".79"/>`)}
    <path d="M54 95q18-8 29 6q8-18 31-19M123 57q13-5 23 4q10-14 24-14" stroke="#492440" stroke-width="5" stroke-linecap="round"/>`);
}
exhibit('twilight',{
  count:6,initial:()=>({saved:[]}),picture:sunsetView,label:()=> '看下一刻天色',
  page:(s,art)=>art+`<div class="ex-stack">${exTitle(hourLabel(s.i),['金色斜阳','暖橙','落日','薄暮','蓝调时刻','入夜'][s.i])}
    ${exTools(exRange("sun","观测时刻",s.i,0,5)+exAction('save',s.saved.includes(s.i)?'移除观测':'记录天色',s.saved.includes(s.i)))}</div>
    <div class="ex-index">${s.saved.map(j=>exAction('index','<i class="ex-sky" style="background:linear-gradient(90deg,'+hourColors[j].join(',')+')"></i>'+hourLabel(j),s.i===j,j)).join('')||'记录天色后，可点色样回到观测时刻。'}</div>`,
  input(s,key,value,root){s.i=+value;refreshPicture(root,'twilight',s);
    const tmp=document.createElement('div');tmp.innerHTML=exhibits.get('twilight').page(s,'');
    for(const sel of ['.ex-heading','.ex-tools .ex-btn','.ex-index'])$(sel,root).replaceWith($(sel,tmp));
    $('.ex-range output',root).textContent=hourLabel(s.i);
    $('input',root).setAttribute('aria-valuetext',hourLabel(s.i));
  },
  mount(s,root){$('.ex-range output',root).textContent=hourLabel(s.i);$('input',root).setAttribute('aria-valuetext',hourLabel(s.i))},
  apply(s){toggleIn(s.saved,s.i);s.saved.sort()}
});

// Exhibit: issue|travel habitat
const spreads=[
  ['Form','沙墙的负形',2,'中庭没有一扇门。正午的光切过拱顶，在墙上留下一道有重量的弧线。'],
  ['Ridge','群山之间',0,'在第一缕阳光抵达前，山脊只有一种颜色。几分钟后，远处的岩层先显出纹理。'],
  ['Tide','一页海岸',1,'海湾是蓝色的版心，远处白帆的大小刚好标出这片蓝的尺度。'],
  ['Line','沿坡而行',3,'茶树沿等高线铺开。一条斜穿而过的小路，打断绿意的重复。'],
  ['Still','庭院的空白',12,'把视线降低一点，窗台便成了地平线。石头的影子刚好落在留白的中央。'],
  ['City','街角的雨',14,'灯光在湿地上拉开一条红线，单车沿着它慢慢驶进暗部。']
];
exhibit('issue',{
  count:6,initial:()=>({mark:-1}),label:()=> '翻阅下一篇',
  picture:({i})=>`<span class="ex-editorial"><span>0${i+1}</span>${scenePhoto(spreads[i][2])}<span>${spreads[i][0]}.</span><span>Fotografie　/　${spreads[i][1]}</span></span>`,
  page:(s,art)=>`<div class="ex-stack">${art}${exChoices(spreads.map((_,i)=>'0'+(i+1)),s.i)}</div>
    <article class="ex-stack">${exTitle(spreads[s.i][1],spreads[s.i][3])}
    ${exTools(exAction('mark',s.i===s.mark?'清除书签':'标记此篇',s.i===s.mark)+exAction('cycle','下一篇')+
      (s.mark>=0?exAction('index','从《'+spreads[s.mark][1]+'》继续',null,s.mark):''))}</article>`,
  apply(s){s.mark=s.i===s.mark?-1:s.i}
});

// Exhibit: invoice
const pricePlans=['个人','协作','工作室'],planPrice=[12,36,85];
exhibit('invoice',{
  count:3,label:()=> '切换订阅方案',initial:()=>({annual:false}),choose:s=>s.paid=false,
  picture:({i,annual=false})=>`<span class="ex-stripe" style="filter:hue-rotate(${i*9}deg)"><i></i><span>${pricePlans[i]}计划</span><span>¥${planPrice[i]*(annual?10:1)}<em> / ${annual?'年':'月'}</em></span><span>✓　${[1,5,15][i]} 个席位</span></span>`,
  page(s,art){
    const due=planPrice[s.i]*(s.annual?10:1);
    if(studyItem?.id==='stripe'){
      const seats=[1,5,15][s.i],feature=['个人项目与云端同步','团队项目与共享组件','多团队空间与权限管理'][s.i];
      const plan=`<span class="ex-art"><span class="ex-stripe plan-pass"><i></i>
        <strong>${seats} <em>个席位</em></strong><b>${feature}</b>
        <span class="plan-seats" aria-hidden="true">${fills(seats,()=>'<u></u>')}</span></span></span>`;
      const benefits=s.paid?'<div class="ex-picture">'+plan+'</div>':control('cycle','',plan,'ex-picture',seats+' 个席位，'+feature+'，切换方案');
      const unit=planPrice[s.i],cycle=s.annual?'12 个月':'1 个月';
      return benefits+`<div class="ex-stack">${exTitle(pricePlans[s.i]+'计划',s.paid?'支付成功 · 模拟收据':'订阅结算 · 仅作演示')}
       ${s.paid?'':exTools(exChoices(pricePlans,s.i)+exChoices(['按月','按年 · 免两月'],+s.annual,'billing'))}
       ${exStatus('<span>'+cycle+' × ¥'+unit+(s.annual?'　− ¥'+unit*2:'')+'</span><strong>'+(s.paid?'已付':'合计')+' <b>¥'+due+'.00</b></strong>')}
       ${s.paid?exTools(exAction('back','返回修改')):exAction('pay','模拟支付',null,'','ex-primary')}</div>`;
    }
    return art+`<div class="ex-stack">${exTitle(pricePlans[s.i]+'计划',s.paid?'支付成功 · 模拟收据':'订阅结算 · 仅作演示')}
      ${exTools(s.paid?exAction('back','返回修改'):exChoices(pricePlans,s.i)+exChoices(['按月','按年 · 免两月'],+s.annual,'billing'))}
      ${exStatus((s.annual?'12 个月':'1 个月')+'　¥'+planPrice[s.i]+' / 月'+(s.annual?'　− ¥'+2*planPrice[s.i]:'')+'<br>'+(s.paid?'已付':'合计')+'　¥'+due+'.00')}
      ${s.paid?'':exAction('pay','模拟支付 ¥'+due,null,'','ex-primary')}</div>`;
  },
  apply(s,op,k){if(op==='billing')s.annual=!!k;else s.paid=op==='pay'}
});

// Exhibit: payment
function serviceCode({i,receipt}){
  const bars=fills(54,j=>`<rect x="${140+j*7}" y="121" width="${1+j*11%6}" height="81"/>`);
  const blocks=fills(196,j=>(j*13+j%14*5+Math.floor(j/13))%11<5?`<rect x="${253+j%14*10}" y="${213+Math.floor(j/14)*10}" width="9" height="9"/>`:'');
  return exSvg(`<rect width="640" height="400" fill="#1475ed"/><rect x="83" y="82" width="474" height="299" rx="25" fill="white"/>
    <g text-anchor="middle" font-family="Arial, sans-serif" font-weight="600" fill="white" font-size="29">
    <text x="224" y="53" opacity="${i===1?0.72:1}">付款</text><text x="416" y="53" opacity="${i===1?1:.72}">收款</text>
    <rect x="${i===1?396:204}" y="65" width="40" height="5" rx="2"/>
    ${i===2?`<text x="320" y="213" fill="#1475ed" font-size="72">✓</text><text x="320" y="270" fill="#1a3044">${receipt?'模拟'+(receipt.delta>0?'收款':'付款')+'完成':'付款凭证示例'}</text>`:
      `<g fill="#10223b">${i===0?bars:'<text x="320" y="134" font-size="25">当面收款</text>'}<g transform="${i===1?'translate(-130 -153) scale(1.4)':''}">${blocks}</g></g>
      <rect x="268" y="${i===1?218:261}" width="104" height="43" fill="white" rx="8"/><text x="320" y="${i===1?248:291}" fill="#155dc9" font-size="24">示例码</text>`}</g>`);
}
exhibit('payment',{
  count:3,label:()=> '切换收付款示例',picture:serviceCode,initial:()=>({amount:0,balance:200}),
  choose(s){s.receipt=null;s.error=false},
  page(s,art){
    const v=[8,18,50][s.amount],r=s.receipt;
    return art+`<div class="ex-stack">${exTitle(['付款','收款','模拟凭证'][s.i],'仅作演示 · 不可扫码')}
      ${exTools(exChoices(['付款','收款'],s.i)+
        (s.i===2?exAction('index','返回付款码',null,0):exChoices(['¥8','¥18','¥50'],s.amount,'price')+exAction('confirm','确认模拟'+(s.i?'收款':'付款'),null,'','ex-primary')))}
      ${exStatus(s.i===2&&r?'模拟'+(r.delta>0?'收款 +':'付款 −')+'¥'+Math.abs(r.delta)+'<br>余额 ¥'+r.before+' → ¥'+s.balance:
        (s.i===2?'凭证样例 · 未入账<br>':'')+'演示余额 ¥'+s.balance+(s.error?' · 余额不足':''))}</div>`;
  },
  apply(s,op,k){
    s.error=false;
    if(op==='price')s.amount=k;
    else if(s.i!==2){
      const delta=(s.i?1:-1)*[8,18,50][s.amount];
      if(s.balance+delta<0){s.error=true;return}
      s.receipt={before:s.balance,delta};s.balance+=delta;s.i=2;
    }
  }
});


// Exhibit: weather
const cityOutlook=[
  ['今天','太阳雨',24,48,'午后有短时阵雨，出门带伞。'],
  ['周二','晴间多云',26,12,'午后阳光较强，适合傍晚散步。'],
  ['周三','小雨',22,86,'早高峰有雨，提前安排出行。'],
  ['周四','阴天',23,28,'云层较厚，白天温差小。']
];
function forecastArt({i}){
  return exSvg(`<defs>${exGradient('sky',['#9f8afa','#6452da'],'x2=".6" y2="1"')}
    <radialGradient id="XIDsun" cx=".32" cy=".28" r=".73"><stop stop-color="#fff9a2"/><stop offset=".48" stop-color="#ffc530"/><stop offset="1" stop-color="#ed7930"/></radialGradient>
    <radialGradient id="XIDcloud" cx=".4" cy=".25" r=".8"><stop stop-color="white"/><stop offset=".57" stop-color="#edeaff"/><stop offset="1" stop-color="#a09adf"/></radialGradient></defs>
    <rect width="640" height="400" fill="url(#XIDsky)"/>
    ${i<2?`<g transform="translate(433 144)" class="ex-paper"><circle r="79" fill="url(#XIDsun)"/>
    ${fills(12,j=>`<path d="M0-101V-116" stroke="#ffd952" stroke-linecap="round" stroke-width="19" transform="rotate(${j*30})"/>`)}</g>`:''}
    <g transform="translate(${i<2?0:39} ${i===3?9:0})" class="ex-paper">
    <path d="M166 276C61 255 106 111 190 133C219 30 366 41 380 152C484 138 493 269 404 276Z" fill="url(#XIDcloud)"/>
    <g fill="#443459"><ellipse cx="239" cy="185" rx="9" ry="14"/><ellipse cx="326" cy="185" rx="9" ry="14"/></g>
    <path d="M264 204Q282 230 302 204" stroke="#543962" stroke-width="8" stroke-linecap="round"/>
    <g fill="#f3a3b6"><ellipse cx="219" cy="210" rx="17" ry="9"/><ellipse cx="348" cy="210" rx="17" ry="9"/></g>
    ${i%2===0?fills(i===2?5:3,j=>`<path transform="translate(${162+j*(i===2?61:109)} ${293+j%2*22})" d="M0 0Q-31 44 0 44Q31 44 0 0" fill="#70e5ff"/>`):''}</g>`);
}
exhibit('weather',{
  count:4,picture:forecastArt,label:()=> '查看次日预报',initial:()=>({plans:[]}),
  page(s,art){
    const [day,sky,c,prob,advice]=cityOutlook[s.i],temp=s.f?Math.round(c*1.8+32):c;
    return `<header>${exTitle(temp+(s.f?' °F':' °C'),'东京 · '+day+'　'+sky+'　降水概率 '+prob+'%')}${exAction('degrees',s.f?'切换摄氏':'切换华氏')}</header>
      ${art}<div class="ex-stack">${exTools(exChoices(cityOutlook.map(d=>d[0]),s.i)+exAction('plan',s.plans.includes(s.i)?'取消出行':'加入出行计划',s.plans.includes(s.i)))}
      <p>${advice}</p>${exStatus('计划出行　'+(s.plans.map(j=>cityOutlook[j][0]).join('、')||'还没选日期'))}</div>`;
  },
  apply(s,op){if(op==='degrees')s.f=!s.f;else{toggleIn(s.plans,s.i);s.plans.sort()}}
});

// Exhibit: breath
const breathPhases=['吸气','呼气'],breathRates=[3,4,5];
function breathFace(s){
  const label=s.done?'完成':s.run?breathPhases[s.phase]:s.paused?'已暂停':'准备';
  const r=s.run?(s.phase?105:155):130;
  return exSvg(`<defs>${exGradient('aura',['#4334a1','#4ae5d3','#366ad0','#8757db'],'x2=".7" y2="1"')}
    <radialGradient id="XIDglow"><stop stop-color="#3ac4b8"/><stop offset="1" stop-color="#0b1231"/></radialGradient></defs>
    <rect width="640" height="400" fill="url(#XIDglow)"/><path d="M-45 296C125-79 178 291 403 99S691 129 739 284" stroke="url(#XIDaura)" stroke-width="132" style="filter:blur(39px)"/>
    ${fills(46,j=>`<circle cx="${37*j%640}" cy="${j*j*41%400}" r="1.5" fill="#fff" opacity=".52"/>`)}
    <g class="ex-lung"><circle cx="320" cy="200" r="${r}" fill="#15163188" stroke="#affff8" stroke-width="3"/>
    <circle cx="320" cy="200" r="${r+13}" stroke="#ffffff77" stroke-width="2"/></g>
    <text x="320" y="217" font-size="52" font-weight="bold" text-anchor="middle" fill="#fff">${label}</text>`);
}
function clearBreath(s){Object.assign(s,{run:false,tick:0,phase:0,done:false,paused:false})}
exhibit('breath',{
  count:3,initial:()=>({tick:0,phase:0}),choose:clearBreath,label:()=> '调整呼吸节奏',picture:breathFace,
  page:(s,art)=>`<div class="ex-stack">${exTitle('极光呼吸','每段 '+breathRates[s.i]+' 秒 · 3 轮')}
    ${exTools(exChoices(['3 秒','4 秒','5 秒'],s.i)+exAction('run',s.run?'暂停':s.done?'再练一次':s.paused?'继续':'开始',null,'','ex-primary')+exAction('restart','重置'))}
    ${exStatus('已完成 '+Math.floor(s.tick/(2*breathRates[s.i]))+' / 3 轮')}</div>${art}`,
  apply(s,op){if(op==='restart')clearBreath(s);else{if(s.done)clearBreath(s);s.run=!s.run;s.paused=!s.run}},
  mount(s,root){
    if(!s.run)return;
    const span=breathRates[s.i];
    const breathe=()=>{
      if(matchMedia('(prefers-reduced-motion: reduce)').matches||(labState.scene&&labState.motion==='none'))return;
      const rings=$('.ex-lung',root);
      const motion=rings.animate({scale:[s.phase?155/105:105/155,1]},{duration:span*1000,easing:'ease-in-out'});
      motion.currentTime=(s.tick%span)*1000;
    };
    breathe();
    const timer=setInterval(()=>{
      s.tick++;
      if(s.tick>=6*span){s.run=false;s.done=true;updateProduct('run/');return}
      if(s.tick%span===0){s.phase=1-s.phase;refreshPicture(root,'breath',s);breathe()}
      $('.ex-status',root).textContent='已完成 '+Math.floor(s.tick/(span*2))+' / 3 轮　'+breathPhases[s.phase]+' '+(span-s.tick%span)+' 秒';
    },1000);
    return ()=>clearInterval(timer);
  }
});

// Exhibit: aperture|travel
const lensStops=[2.8,5.6,11],shutterSpeeds=[8000,4000,2000,1000,500,250,125,60,30,15,8,4,2];
function apertureArt({i,guides}){
  // The body, dimensions and apparent entrance pupil share a 4.5-unit/mm scale.
  const pupil=50/lensStops[i],hole=pupil*4.5/2;
  return exSvg(`<defs><pattern id="XIDmesh" width="80" height="80" patternUnits="userSpaceOnUse">
      <path d="M0 20H80M0 40H80M0 60H80M20 0V80M40 0V80M60 0V80" stroke="#92cbfa" opacity=".14"/>
      <path d="M80 0H0V80" stroke="#92cbfa" stroke-width="2" opacity=".32"/></pattern></defs>
    <rect width="640" height="400" fill="#103988"/><rect width="640" height="400" fill="url(#XIDmesh)"/>
    <g stroke="#eefaff" stroke-width="2.8" stroke-linejoin="round">
      <path d="M80 111H184L226 58H384L426 111H587Q600 111 600 124V328H69V122Q69 111 80 111ZM69 165H600M108 111V89H164V111M474 111V90H532V111M480 186H557V218H480Z"/>
      <path d="M84 311H584M220 104H390M90 165V311M115 105V94M127 105V94M139 105V94M151 105V94" opacity=".75" stroke-width="1.6"/>
      <g transform="translate(305 193)">
        <circle r="130.5" fill="#103988"/><circle r="117"/><circle r="95" fill="#25559b"/>
        ${fills(60,j=>`<path d="M0 -117v${j%5?7:15}" stroke-width="${j%5?1.5:3}" transform="rotate(${j*6})"/>`)}
        ${fills(8,j=>`<path d="M0 -${hole}H${Math.sqrt(95*95-hole*hole)}" stroke-width="2" transform="rotate(${j*45})"/>`)}
        <circle r="${hole}" fill="#061e4b" stroke="#ffd36d" stroke-width="4"/>
      </g>
    </g>
    ${guides?`<g stroke="#aad9ff" stroke-width="1.8">
      <path d="M54 193H461M305 22V341" stroke-dasharray="12 6 3 6"/>
      <path d="M53 58H210M53 328H64M59 58V328M53 63L65 53M53 333L65 323M69 335V373M600 335V373M69 360H261M405 360H600M64 372L74 348M595 372L605 348"/>
      <path d="M${305+hole} 193L456 285H580" stroke="#ffd36d"/>
      <g fill="#dbf4ff" stroke="none" font-family="Consolas,monospace" font-size="27" text-anchor="middle">
        <text x="334" y="368">118 mm</text><text transform="translate(41 193) rotate(-90)">60 mm</text>
        <text x="516" y="274" font-size="24" fill="#ffda84">Ø${pupil.toFixed(1)} mm</text>
      </g></g>`:''}`);
}
// Fixed ISO and scene lighting. Simulate relative exposure on the same display-encoded image.
function apertureSample(label,stop,speed){
  const light=(lensStops[0]/lensStops[stop])**2*500/shutterSpeeds[speed];
  return `<figure><div style="filter:brightness(${light**(1/2.2)})">${artwork(0,'',true)}</div>
    <figcaption><b>${label}</b><span>ƒ/${lensStops[stop]} · 1/${shutterSpeeds[speed]}</span></figcaption></figure>`;
}
function compareAperture(s){
  const ratio=(lensStops[s.ref]/lensStops[s.i])**2;
  const offset=n=>Math.log2(ratio*shutterSpeeds[s.base]/shutterSpeeds[n]);
  const closest=shutterSpeeds.reduce((a,_,b)=>Math.abs(offset(b))<Math.abs(offset(a))?b:a,0);
  return {ratio,closest,ev:+offset(s.speed).toFixed(1)};
}
exhibit('aperture',{
  count:3,initial:()=>({guides:true,speed:4,ref:1,base:4}),
  label:s=>'切换光圈，当前 ƒ/'+lensStops[s.i]+'，入瞳直径 '+(50/lensStops[s.i]).toFixed(1)+' 毫米',picture:apertureArt,
  page(s,art){
    const {ratio,ev,closest}=compareAperture(s);
    const match=ev===0?'曝光已匹配':s.speed!==closest?'匹配曝光':Math.abs(ev)>.5?'超出快门范围':'已取最近档';
    return art+`<div class="ex-stack">
      <div class="aperture-heading">${exTitle('ƒ/'+lensStops[s.i],'50 mm 定焦 · ISO 100')}
        ${exAction('line',ic('Ruler')+'尺寸线',s.guides)}</div>
      <div class="aperture-row" role="group" aria-label="光圈档位"><b>光圈</b>${exChoices(lensStops,s.i)}</div>
      <div class="aperture-row" role="group" aria-label="快门时间"><b>快门</b><div class="aperture-shutter">
        ${control('faster','',ic('Minus'),'ex-btn','缩短曝光时间',null,!s.speed)}
        <output>1/${shutterSpeeds[s.speed]} s</output>
        ${control('slower','',ic('Plus'),'ex-btn','延长曝光时间',null,s.speed===shutterSpeeds.length-1)}</div></div>
      </div>
      <div class="aperture-frames" role="group" aria-label="同景曝光模拟">
        ${apertureSample('基准',s.ref,s.base)}${apertureSample('当前',s.i,s.speed)}</div>
      <div class="ex-tools">
        ${exStatus(`<span>光圈进光量<b>${ratio.toFixed(2)} 倍</b></span><span>曝光差<b>${ev>0?'+':''}${ev} EV</b></span>`)}
        <div class="ex-choices">${exAction('reference','设为基准')}
        ${control('match','',match,'ex-btn ex-primary','',null,s.speed===closest)}</div>
      </div>`;
  },
  apply(s,op){
    if(op==='line')s.guides=!s.guides;
    if(op==='reference'){s.ref=s.i;s.base=s.speed}
    if(op==='slower'||op==='faster'){
      s.speed+=op==='slower'?1:-1;
      if(s.speed===0)return 'slower/';
      if(s.speed===shutterSpeeds.length-1)return 'faster/';
    }
    if(op==='match'){s.speed=compareAperture(s).closest;return 'index/'+s.i}
  }
});
