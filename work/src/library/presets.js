// A cover, its detail view and its full-size product share the same starting content.
const sceneSamples={
  journal:{count:6,start:{mono:2,editorial:0,'edit-min':2,'japan-edit':4,wabi:4,risograph:3,airbnb:1,minwarm:3,'swiss-edit':2,romance:1,sunset:5,botanical:3,kyoto:4}},
  shop:{count:5,start:{minimal:4,grey:2,organic:3,muji:1,earth:3,nordic:2,candy:3,holo:4,taobao:1,xianyu:2,jd:2,frost:4}},
  books:{count:4,start:{academic:3,china:3,contrast:2,douban:1,serif:1}},
  sound:{count:4,start:{spotify:0,netease:1,metal:2,analog:2,acid:1,'deep-bloom':3,neo:1,cyber:3,skeuo:2,y2k:1,vapor:3}},
  cinema:{count:4,start:{netflix:0,filmnoir:3,tiktok:2,bili:1,steam:2,twitch:3,youtube:1,'noir-neon':1}},
  feed:{count:6,start:{red:1,insta:3,astryx:2,pinterest:0,twitter:3,linkedin:5,weibo:4,millennium:2}},
  notes:{count:3,start:{vscode:2,arc:1,webcore:2,notepaper:1,'paper-warm':2,safari:1}},
  canvas:{count:4,start:{notpretty:1,craft:3,halftone:2,spectrum:1,blueprint:2}},
  chat:{count:3,start:{weui:0,discord:1,slack:2,telegram:1,perplexity:1,vzero:2}},
  report:{count:3,start:{'finance-terminal':1,ant:1,geist:2,midnight:1,trust:2,polaris:1,'linear-eng':2,'stripe-fin':1}},
  guide:{count:3,start:{outrun:1,'cyber-grid':2,deepsea:2,meituan:1}},
  home:{count:3,start:{apple:1,liquid:1,industrial:1,'retro-digital':1,vision:1,'moments-light':1,wellness:1}},
  tickets:{count:3,start:{nouveau:1,vintage:2}},
  wallet:{count:3,start:{revolut:2,'glass-dark':1,'bloom-glass':1}},
  quiz:{count:4,start:{'corporate-flat':1,jelly:2,playful:3}},
  tasks:{count:3,start:{linear:1,feishu:2,primer:1}}
};
function previewIndex(item,offset=0){
  const {count,start}=sceneSamples[item.design.scene];
  return ((start[item.id]??0)+offset)%count;
}
function initialProduct(key){
  const state=products.get(key).create(),item=currentStyle();
  if(item.design.scene!==key)return state;
  const v=previewIndex(item);
  if(['shop','journal','sound','cinema'].includes(key))state.i=v;
  if(key==='tickets')state.show=v;
  if(key==='quiz')state.start=v;
  if(key==='guide')state.to=v;
  if(key==='home'||key==='chat')state.room=v;
  if(key==='notes')state.index=v;
  if(key==='report'){state.metric=v;state.bars=barPreview(item,v)}
  if(key==='wallet')state.account=v;
  if(key==='canvas'){state.shape=v;state.palette=v;state.turn=v*12}
  return state;
}
// Keep written content, likes, cart quantities and bookmarks when going back and forth.
function useCoverSelection(item,anchor){
  const {original,scene}=item.design;
  if(!anchor||original)return;
  const container=anchor.closest('.sample,.demo-card,.choice,#detail');
  const stage=container?.querySelector('.sc');
  if(!stage)return;
  const n=+stage.dataset.step,v=previewIndex(item,n);
  const direct=anchor.closest('[data-act="visit"]');
  if(scene==='tasks'){
    if(direct)labState.add=true;
    return;
  }
  if(!direct&&!n&&sessions.has(scene))return;
  const s=session(scene);
  switch(scene){
    case 'quiz':if(!s.answers.length)s.start=v;break;
    case 'journal':s.i=v;s.reading=!!direct;s.shelf=false;break;
    case 'shop':s.i=v;s.view='product';s.detail=false;break;
    case 'books':s.book=direct||n?v:-1;s.filter=0;break;
    case 'sound':case 'cinema':s.i=v;s.at=0;s.filter=0;s.run=!!direct;break;
    case 'feed':s.active=direct||n?v:-1;s.filter=0;break;
    case 'notes':s.index=v;s.preview=false;break;
    case 'tickets':if(s.show!==v)s.reservation=null;s.show=v;break;
    case 'report':s.metric=v;s.bars=barPreview(item,v);break;
    case 'wallet':s.account=v;s.row=-1;s.back=false;break;
    case 'guide':s.to=v;s.running=s.done=false;break;
    case 'chat':case 'home':s.room=v;break;
    case 'canvas':s.shape=v;s.turn=v*12;s.palette=v;s.visible=true;break;
  }
}
const barPreview=(item,n)=>n===1||['dense','carbon','polaris'].includes(item.id);
