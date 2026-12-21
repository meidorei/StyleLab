// Gallery gestures belong to the object, independently of the tools in its full page.
function exhibitCover(item,s){
  const key=item.design.scene,model=exhibits.get(key),local=s.local||{};
  const state={...model.create(),i:s.n,cover:true,...local};
  model.choose?.(state);
  if(key==='botany'&&!s.linked){state.i=s.n===2?1:0;state.info=s.n===1}
  const art=exhibitPicture(key,state);
  const link=s.linked?btn(ic('ArrowUpRight'),'visit','在实验室中打开'+item.zh,'ex-link mc-go'):'';
  const pin=key==='album'&&!s.linked?btn('','pin','换图钉并扫亮相框','ex-pin-key'):'';
  const slider=key==='optics'&&!s.linked?coverRange('lens','横拖透镜',100,state.x):'';
  const modes=s.linked?[]:key==='focus'?focusNames:key==='payment'?['付款','收款']:[];
  const picks=modes.map((label,i)=>btn('','pick-'+i,label+'模式','ex-mode ex-mode-'+i,i===s.n)).join('');
  const hint=key==='botany'?'查看花笺与下一朵花':key==='album'?'翻到下一张照片':model.label(state);
  return `<div class="mc ex-cover" data-mini="${key}"><div class="mc-window">
    ${btn(art,'next',hint,'mc-change mc-go ex-picture')}${slider}${pin}${picks}${link}</div></div>`;
}
function shiftLens(api,x){
  api.s.local.x=x;
  api.find('.ex-picture').innerHTML=exhibitPicture('optics',{i:api.s.n,x});
}
function turnExhibit(api,key,act){
  const s=api.s,local=s.local??={},count=exhibits.get(key).count;
  const previous=s.n;
  if(act.startsWith('pick-'))api.step(+act.slice(5));
  else if(act==='pin')local.pin=local.pin?0:1;
  else api.step((s.n+(act==='prev'?-1:1)+count)%count);
  api.redraw();
  if(previous!==s.n&&key==='radio')move(api,'.ex-radio-pointer',{translate:[(radioStations[previous][0]-radioStations[s.n][0])*2.4+'px 0','0 0']},350);
  if(key==='album')move(api,'.ex-shine',{translate:['-110% 0','110% 0']},670);
  if(key==='press')move(api,'.ex-imprint',{translate:['-21px 7px','12px -2px','0 0']},330);
  if(key==='sweets')move(api,'.ex-sugar',{rotate:['-27deg','6deg','0deg']},430);
  if(key==='alloy')move(api,'.ex-chrome',{translate:['-8% 5%','0 0']},520);
  if(key==='fold')move(api,'.ex-paper',{scale:[.78,1]},350);
  if(key==='focus')move(api,'.ex-drawing>g:first-of-type',{scale:['.88 1.1','1.06 .96','1']},430);
  if(key==='circuit')move(api,'.ex-wire',{strokeDasharray:['0 1600','1600 0']},720);
  if(key==='twilight')move(api,'.ex-sun',{translate:['-6px -27px','0 0']},560);
  if(key==='neon')move(api,'.ex-tube',{opacity:[.4,1,.66,1]},310);
}
