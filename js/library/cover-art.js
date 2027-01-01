// Gallery gestures belong to the object, independently of the tools in its full page.
function festivalStar(i){
  const tint=['#ffce2b','#a6eeec','#ff9052','#bcb3ff','#8ae486'][i];
  return `<svg viewBox="0 0 260 220" class="festival-star" aria-hidden="true">
    <g fill="none" stroke="#461435" stroke-linecap="round" stroke-width="12"><path fill="${tint}" d="M53 134C2 30 250 5 207 141"/><path d="M51 138C-2 17 261-11 209 138" stroke="#fff5de" stroke-width="5"/></g>
    <g stroke="#461435" stroke-width="5" stroke-linejoin="round">
      <path fill="${tint}" d="M110 42Q130-2 150 42L167 72L210 78Q247 82 219 111L190 140L196 178Q203 214 168 196L130 177L92 196Q56 213 64 177L70 140L40 111Q12 82 50 78L93 72Z"/>
      <rect x="25" y="98" width="39" height="68" rx="18" fill="#ff438a" transform="rotate(-16 45 135)"/>
      <rect x="196" y="98" width="39" height="68" rx="18" fill="#ff438a" transform="rotate(16 215 135)"/>
      <path d="M105 95v14M155 95v14M108 124q22 37 44 0" stroke-width="9" stroke-linecap="round" fill="none"/>
    </g><path d="M112 59l10-22M42 113l-1 8" stroke="white" stroke-width="8" stroke-linecap="round"/>
    <path fill="#fffced" d="m20 16 5 15 15 5-15 5-5 15-5-15-15-5 15-5zm216 134 6 16 16 6-16 6-6 16-6-16-16-6 16-6z"/>
  </svg>`;
}
function billingCover(i){
  const income=i%2===1,month=i>=2?'五月':'六月';
  const ledger=instances.get('alipay'),entries=ledger.bills[i],[name,amount]=entries[0];
  const total=entries.reduce((sum,row)=>sum+row[1],0);
  return `<span class="ex-art" data-art="payment"><span class="bill-face">
    <span>账单　/　${month}</span><span>${income?'收入':'支出'} (元)</span><b>${ledger.cash(total)}</b>
    <span><i aria-hidden="true" data-kind="${income?'credit':'food'}">${name[0]}</i>${name}<b>${income?'+':'−'}${ledger.cash(amount)}</b></span>
   </span></span>`;
}
const coverTempos=[96,120,144,72];
function tempoCover(s){
  const bpm=coverTempos[s.n],presets=[72,96,120,144];
  const readout=`<span class="mc-tempo-value"><strong>${bpm}</strong>BPM</span>`;
  const steps=presets.map(value=>btn(value,'pick-'+coverTempos.indexOf(value),'每分钟 '+value+' 拍','',bpm===value)).join('');
  return `<div class="mc ex-cover" data-mini="alloy"><div class="mc-window">
    <div class="mc-tempo">${btn(readout,'next','下一档速度，当前每分钟 '+bpm+' 拍','mc-go mc-change')}
    <span class="mc-tempo-steps">${steps}</span></div></div></div>`;
}
function exhibitCover(item,s){
  if(item.id==='metal')return tempoCover(s);
  const key=item.design.scene,model=exhibits.get(key),local=s.local||{};
  const state={...model.create(),i:key==='album'?previewIndex(item,s.n):s.n,cover:true,...local};
  model.choose?.(state);
  const cover=instances.get(item.id)?.cover?.(s.n,state);
  const art=cover?'<span class="ex-art" data-art="'+key+'">'+cover.html.replaceAll('XID','ex'+(++exhibitSerial))+'</span>':key==='payment'?billingCover(s.n):key==='sweets'?
    '<span class="ex-art" data-art="sweets"><span class="soda-cover"><b>POP<br>WAVE!</b>'+festivalStar(s.n)+'<i>夏日音乐节　08 / '+(16+s.n)+'</i></span></span>':exhibitPicture(key,state);
  const link=s.linked?btn(ic('ArrowUpRight'),'visit','在实验室中打开'+item.zh,'ex-link mc-go'):'';
  const pin=key==='album'&&!s.linked?btn('','pin','换图钉并扫亮相框','ex-pin-key'):'';
  const modes=s.linked?[]:key==='focus'?focusNames:key==='payment'?['支出','收入'].map(v=>(s.n>=2?'五月':'六月')+v):[];
  const picks=modes.map((label,i)=>btn(key==='payment'?label.slice(2):'','pick-'+i,label+'模式','ex-mode ex-mode-'+i,i===(key==='payment'?s.n%2:s.n))).join('');
  const hint=key==='sweets'?'切换音乐节日期，8 月 '+(16+s.n)+' 日':key==='payment'?'查看下一组账单':key==='album'?'翻到下一张照片':model.label(state);
  return `<div class="mc ex-cover" data-mini="${key}"><div class="mc-window">
    ${btn(art,'next',cover?.label||hint,'mc-change mc-go ex-picture')}${pin}${picks}${link}${s.linked?'':cover?.controls||''}</div></div>`;
}
const ferryCoverDrag=dragStudy({
  target:'#gallery .d-liquid .ex-picture',
  move(api,d){instances.get('liquid').pull(api.root,d.px,d.py)},
  finish(api,d,cancel){
    if(instances.get('liquid').release(api.root,d.px,d.py,cancel))turnExhibit(api,'optics','next');
  }
}).on;
function ferryCoverKey(api,e){
  if(api.s.linked||api.s.drag||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  turnExhibit(api,'optics','next');
}
function turnExhibit(api,key,act){
  const s=api.s,local=s.local??={},count=demos.get(api.view.dataset.scene).count;
  const previous=s.n;
  if(act.startsWith('pick-'))api.step((key==='payment'&&s.n>=2?2:0)+Number(act.slice(5)));
  else if(act==='pin')local.pin=local.pin?0:1;
  else api.step((s.n+(act==='prev'?-1:1)+count)%count);
  api.redraw();
  if(key==='optics')move(api,'.ferry-route',{transform:['rotateY(-68deg)','rotateY(4deg)','none']},350);
  if(previous!==s.n&&key==='radio')move(api,'.ex-radio-pointer',{translate:[(radioStations[previous][0]-radioStations[s.n][0])*2.4+'px 0','0 0']},350);
  if(key==='album')move(api,'.ex-shine',{translate:['-110% 0','110% 0']},670);
  if(key==='press')move(api,'.ex-imprint',{translate:['-21px 7px','12px -2px','0 0']},330);
  if(key==='sweets')move(api,'.festival-star',{rotate:['-27deg','6deg','0deg']},430);
  if(key==='alloy'&&previous!==s.n)move(api,'.mc-tempo-steps [aria-pressed=true]',{translate:[(coverTempos[previous]-coverTempos[s.n])/24*100+'% 0','0 0']},220);
  if(key==='fold')move(api,'.market-current',{translate:['0 8px','0 -4px','0 0']},260);
  if(key==='focus')move(api,'.ex-drawing>g:first-of-type',{scale:['.88 1.1','1.06 .96','1']},430);
  if(key==='circuit')move(api,'.ex-wire',{strokeDasharray:['0 1600','1600 0']},720);
  if(key==='neon')move(api,'.alley-film',{opacity:[.68,1]},230);
}
