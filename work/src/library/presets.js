// A cover, its detail view and its full-size product share the same starting content.
const sceneSamples={
  balance:{count:3,start:{}},
  boarding:{count:2,start:{}},
  foil:{count:2,start:{}},
  tea:{count:3,start:{}},
  perfume:{count:3,start:{}},
  layers:{count:5,start:{}},
  valley:{count:2,start:{}},
  blend:{count:3,start:{}},
  bang:{count:3,start:{}},
  workshop:{count:3,start:{}},
  register:{count:3,start:{}},
  sensor:{count:3,start:{}},
  scrolls:{count:4,start:{}},
  folders:{count:3,start:{}},
  desktop:{count:2,start:{}},
  checklist:{count:3,start:{}},
  console:{count:3,start:{}},
  sky:{count:2,start:{}},
  weather:{count:4,start:{}},
  breath:{count:3,start:{}},
  aperture:{count:3,start:{}},
  radio:{count:3,start:{}},
  optics:{count:3,start:{}},
  fold:{count:4,start:{}},
  zine:{count:4,start:{}},
  focus:{count:3,start:{}},
  garden:{count:3,start:{}},
  parts:{count:5,start:{}},
  sweets:{count:5,start:{}},
  alloy:{count:4,start:{}},
  press:{count:4,start:{}},
  circuit:{count:3,start:{}},
  neon:{count:4,start:{}},
  botany:{count:3,start:{}},
  album:{count:6,start:{millennium:1}},
  twilight:{count:6,start:{}},
  issue:{count:6,start:{}},
  invoice:{count:3,start:{}},
  payment:{count:3,start:{}},
  journal:{count:6,start:{mono:2,editorial:0,'japan-edit':4,risograph:3,romance:1}},
  shop:{count:5,start:{minimal:4,muji:1,nordic:5}},
  books:{count:4,start:{academic:3,china:3,contrast:2}},
  sound:{count:4,start:{spotify:0,oled:2,neo:0,skeuo:2,y2k:0,vapor:0}},
  cinema:{count:4,start:{filmnoir:3,twitch:0}},
  feed:{count:6,start:{red:1,weibo:4}},
  notes:{count:3,start:{vscode:2,arc:1,webcore:0,notepaper:0,safari:0}},
  canvas:{count:4,start:{spectrum:1}},
  chat:{count:3,start:{discord:1}},
  report:{count:3,start:{'finance-terminal':1,midnight:1,'linear-eng':2}},
  guide:{count:3,start:{}},
  home:{count:3,start:{apple:1,vision:0,wellness:0}},
  tickets:{count:3,start:{vintage:2}},
  wallet:{count:3,start:{'bloom-glass':1}},
  quiz:{count:4,start:{'corporate-flat':1,playful:3}},
  tasks:{count:3,start:{primer:1}}
};
function previewIndex(item,offset=0){
  const {count,start}=sceneSamples[item.design.scene];
  // The classic lamp has its own cover. The gallery's five-photo carousel stays intact.
  if(item.id==='nordic')return start.nordic;
  return ((start[item.id]??0)+offset)%count;
}
function initialProduct(key){
  const state=products.get(key).create(),item=currentStyle();
  // A comparison starts from the scene's data, regardless of the first skin.
  if(!studyItem||item.design.scene!==key)return state;
  const v=previewIndex(item);
  if(['shop','journal','sound','cinema'].includes(key))state.i=v;
  if(key==='sound'&&item.id==='skeuo')state.volume=state.previousVolume=64;
  if(key==='sound'&&item.id==='neo')state.at=soundLen(v)*.32;
  if(key==='tickets')state.show=v;
  if(key==='quiz')state.start=v;
  if(key==='guide')state.to=v;
  if(key==='home'||key==='chat')state.room=v;
  if(key==='feed')state.start=v;
  if(key==='notes'){
    state.index=v;
    if(item.id==='vscode')state.format[v].numbered=true;
    if(item.id==='notion'){
      Object.assign(state.format[v],{photo:false,checklist:true,list:['拍下日出','记录色温'].map(name=>({name,done:false}))});
    }
  }
  if(key==='report'){state.metric=v;state.bars=barPreview(v)}
  if(key==='wallet')state.account=v;
  if(key==='canvas'){
    state.shape=v;state.palette=v;state.turn=v*12;
    if(item.id==='maximal')Object.assign(state,{shape:3,turn:-12,title:'MORE!'});
    if(item.id==='bauhaus')state.title='BAUHAUS';
    if(item.id==='spectrum')state.title='CHROMA';
  }
  return state;
}
// Most classic illustrations have independent controls. Fieldnotes also links to the reader.
function coverStep(button){
  const frame=button?.closest('.sample,.demo-card,.choice');
  return frame?Number($('.sc',frame)?.dataset.step)||0:0;
}
function restoreCoverStep(sample,step){
  const api=activity.get(sample);
  if(!step||!api)return;
  const item=byId.get(sample.dataset.scene);
  if(item.design.original&&item.id!=='editorial')return;
  api.s.n=step;
  api.redraw();
}
// Keep written content, likes, cart quantities and bookmarks when going back and forth.
function useCoverSelection(item,anchor){
  const {original,scene}=item.design;
  if(!anchor||(original&&item.id!=='editorial'))return;
  const n=coverStep(anchor);
  const direct=anchor.closest('[data-act="visit"]');
  const v=direct?.hasAttribute('data-tile')?Number(direct.dataset.tile):previewIndex(item,n);
  if(scene==='tasks'){
    if(!direct)return;
    const task=Number(direct.dataset.previewTask);
    labState.mode=taskLayouts[item.id]||'list';
    labState.add=!task;
    if(task)Object.assign(labState,{selected:task,expanded:task,view:'all'});
    return;
  }
  if(!direct&&!n&&sessions.has(scene))return;
  selectPreview(item,v,n,!!direct);
}
function selectPreview(item,v,offset=0,direct=false){
  const {scene}=item.design,s=session(scene);
  if(exhibits.has(scene))return exhibits.get(scene).select(s,v);
  switch(scene){
    case 'quiz':if(!s.answers.length)s.start=v;break;
    case 'journal':s.kyoto=direct&&item.id==='japan-edit';s.i=v;s.reading=!!direct;s.shelf=s.photo=false;break;
    case 'shop':s.i=v;s.view='product';s.detail=false;s.zoom=false;break;
    case 'books':if(direct||offset)openBook(s,v);else leaveBook(s);s.filter=0;break;
    case 'sound':case 'cinema':s.i=v;s.at=0;s.filter=0;s.run=!!direct;break;
    case 'feed':s.active=direct||offset?v:-1;s.zoom=false;s.filter=0;s.start=v;s.scroll=0;break;
    case 'notes':s.index=v;s.preview=false;break;
    case 'tickets':s.show=v;s.reverse=false;break;
    case 'report':s.metric=v;s.bars=barPreview(v);break;
    case 'wallet':s.account=v;s.row=-1;s.back=false;break;
    case 'guide':s.to=v;s.running=s.done=false;break;
    case 'chat':s.room=v;if(direct&&isAssistant(item))chatSeed(s,v,item);break;
    case 'home':s.room=v;break;
    case 'canvas':s.shape=v;s.turn=v*12;s.palette=v;s.visible=true;s.proof=false;break;
  }
}
const barPreview=n=>n===1;
