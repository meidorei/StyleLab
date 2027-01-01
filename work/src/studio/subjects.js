// Full-size counterparts of the illustrations in visual.js. Reuse the original artwork
// where the layers, geometry and motion of the small drawing define the style.
const subjectInput=(key,unit='')=>(s,field,value,root)=>{
  s[field]=+value;
  refreshPicture(root,key,s);
  const range=$('[data-field="'+field+'"]',root);
  $('output',range.closest('label')).textContent=value+unit;
};

// Exhibit: boarding
const legCities=['上海','大阪'],legTimes=[['09:30','13:00'],['16:10','17:40']];
const seatNo=(s,n=s.i)=>(n?15:12)+Math.floor(s.seats[n]/6)+'ABCDEF'[s.seats[n]%6];
exhibit('boarding',{
 count:2,initial:()=>({seats:[0,5],confirmed:[false,false]}),label:()=> '切换去程和返程',
 picture:({i})=>`<span class="pass-route"><strong>✈　Airway <small>${i?'返程':'去程'}</small></strong>
  <span><b>${i?'OSA':'SHA'}<em>${legTimes[i][0]}</em></b><i>${ic('Plane')}<em>2h 30m</em></i><b>${i?'SHA':'OSA'}<em>${legTimes[i][1]}</em></b></span></span>`,
 page(s,art){
  const n=s.i,taken=[8,11,15];
  return art+`<div class="ex-stack">${exTitle(seatNo(s),legCities[n]+' → '+legCities[1-n]+' · '+(s.confirmed[n]?'已选座':'选择座位'))}
   ${exTools('<div class="pass-seats">'+fills(18,j=>{
    const code=(n?15:12)+Math.floor(j/6)+'ABCDEF'[j%6],busy=taken.includes(j);
    return control('seat',j,busy?'×':code,'',code+(busy?' 已占用':''),j===s.seats[n],busy);
   })+'</div>'+exAction('confirm',s.confirmed[n]?'重新选择':'确认座位',null,'','ex-primary'))}
   ${exStatus(['去程','返程'].map((t,k)=>t+' '+(s.confirmed[k]?seatNo(s,k):'待确认')).join('　·　'))}</div>`;
 },
 apply(s,op,j){if(op==='seat'){s.seats[s.i]=j;s.confirmed[s.i]=false}else s.confirmed[s.i]=!s.confirmed[s.i]}
});

// Exhibit: foil
const foilStages=['主场','夜场'],foilID=['A–08','B–16'];
exhibit('foil',{
 count:2,initial:()=>({angle:32,slots:[false,false]}),label:s=>s.i?'还原票面':'模拟验票',
 picture:s=>`<span class="foil-bed" style="--shine:${s.angle}%"><span><b>Holo Pass ${ic('Aperture')}</b><small>ADMIT ONE　/　${foilID[s.gate||0]}</small><i></i><small>STUDIO 03　 /　ALL ACCESS</small>
 ${s.i?'<em>已验票</em>':''}</span></span>`,
 choose(s){s.slots[s.gate||0]=!!s.i},
 page(s,art){
  const k=s.gate||0;
  return art+`<div class="ex-stack">${exTitle(foilID[k],foilStages[k]+' · '+(k?'21:00':'19:30'))}
  ${exRange('angle','反光位置',s.angle,0,100,'%')}${exTools(exChoices(foilStages,k,'gate')+exAction('cycle',s.i?'撤销验票':'模拟验票',null,'','ex-primary'))}
  ${exStatus('已核验　'+(foilID.filter((_,i)=>s.slots[i]).join('、')||'暂无'))}</div>`;
 },
 apply(s,op,k){s.gate=k;s.i=+s.slots[k]},
 input:subjectInput('foil','%')
});

// Exhibit: tea
const teaMenu=[['Matcha','抹茶','海苔与奶香',75,2,'茶筅点拂'],['Oolong','乌龙','桂花与蜜香',95,5,'浸泡 45 秒'],['Sencha','煎茶','嫩叶与鲜甜',70,3,'浸泡 60 秒']];
exhibit('tea',{
 count:3,initial:()=>({cup:0,stage:0}),choose:s=>s.stage=0,label:()=> '换一款茶叶',
 picture:({i,stage})=>`<span class="tea-field" style="--herb:${['#35593b','#945729','#688243'][i]}"><i></i>${stage===2?'<b></b>':herbBranch().replace('botanic','tea-branch')}</span>`,
 page(s,art){
  const [en,cn,taste,heat,g,steep]=teaMenu[s.i],qty=1+s.cup;
  return `<div class="ex-stack">${exTitle(en,cn+' · '+taste)}
   ${exTools(exChoices(teaMenu.map(t=>t[1]),s.i)+exChoices(['一人','两人','三人'],s.cup,'cup'))}
   <div class="tea-recipe">${heat}°C　 ${qty*100} ml　 ${g*qty} g</div>
   ${exAction('brew',['温杯，注水',steep,'重新冲泡'][s.stage],null,'','ex-primary')}
   ${exStatus(['取茶 · 干叶','已注水 · '+steep,'茶汤已备好'][s.stage])}</div>`+art;
 },
 apply(s,op,k){if(op==='cup'){s.cup=k;s.stage=0}else s.stage=(s.stage+1)%3}
});

// Exhibit: perfume
const scentList=[['Éclat','#dcb77f','佛手柑','鸢尾','雪松'],['Brume','#ccced2','青柠','白茶','海盐'],['Rosée','#dc9888','荔枝','玫瑰','琥珀']];
exhibit('perfume',{
 count:2,initial:()=>({bottle:0,layer:0,liked:[]}),label:s=>s.i?'合上瓶盖':'开盖查看香调',
 picture:({i,bottle:k})=>`<span class="perfume-lit shape-${k}" style="--foil:${scentList[k][1]}"><span><i class="${i?'uncapped':''}"></i><b>${scentList[k][0][0]}</b><small>PARIS</small></span></span>`,
 page(s,art){
  const k=s.bottle,notes=scentList[k];
  return `<div class="ex-stack"><small class="perfume-word">M A I S O N</small>${exTitle(notes[0],s.i?['前调','中调','后调'][s.layer]+' · '+notes[2+s.layer]:'EAU DE PARFUM')}
   ${exTools(exChoices(['金色','银色','玫瑰金'],k,'scent')+(s.i?exChoices(['前调','中调','后调'],s.layer,'layer'):exAction('cycle','揭开瓶盖'))+
     exAction('save',s.liked.includes(k)?'移出试香单':'加入试香单',s.liked.includes(k)))}
   ${exStatus('试香单　'+(s.liked.map(n=>exAction('scent',scentList[n][0],n===k,n)).join('')||'尚未挑选'))}</div>`+art;
 },
 apply(s,op,k){if(op==='scent'){s.bottle=k;s.layer=s.i=0}else if(op==='save')toggleIn(s.liked,s.bottle);else s.layer=k}
});

// Exhibit: layers
exhibit('layers',{
 count:5,initial:()=>({i:2,material:0,gap:3}),label:s=>s.i===4?'回到第一层':'在顶面叠加一层',
 picture:({i,material,gap})=>`<span class="slab-paper">${sv('72 66',fills(i+1,j=>'<g transform="translate(0 '+(2+3*i-j*gap)+')">'+slab(j)+'</g>'),'stack-vector')}</span>`.replaceAll('#a99afa',['#a99afa','#ff987f','#42c3a8'][material]),
 page:(s,art)=>art+`<div class="ex-stack">${exTitle(padNumber(s.i+1),'Layers · 叠层结构')}
  ${exTools(exChoices(['雾紫','珊瑚','青瓷'],s.material,'material')+'<div class="ex-choices">'+exAction('index','减一层',null,(s.i+4)%5)+exAction('cycle','叠一层')+'</div>'+exAction('separate',s.gap?'合拢':'展开结构',!!s.gap))}
  ${exRange('gap','层间距',s.gap,0,4)}</div>`,
 apply(s,op,k){if(op==='material')s.material=k;else s.gap=s.gap?0:4},
 input(s,field,value,root){
  subjectInput('layers')(s,field,value,root);
  const toggle=$('[data-op=separate]',root);
  toggle.textContent=s.gap?'合拢':'展开结构';
  toggle.setAttribute('aria-pressed',!!s.gap);
 }
});

// Exhibit: valley
exhibit('valley',{
 count:2,initial:()=>({pan:0,depth:5}),label:()=> '交替日暮与星夜',
 picture:({i,pan,depth})=>`<span class="cut-valley ${i?'evening':''}" style="--pan:${pan/10}%;--cut:${depth/5}px">${paperValley().replace('full paper-layers','valley-layers')}</span>`,
 page:(s,art)=>art+`<div class="ex-stack">${exTitle(s.i?'星夜':'日暮','五层彩纸 · 透光灯箱')}
  ${exRange('pan','纸层横移',s.pan,-24,24)}${exRange('depth','投影深度',s.depth,0,10)}
  ${exTools(exAction('cycle',s.i?'回到日暮':'亮灯')+exAction('save','存下构图')+(s.saved?exAction('load',s.saved.i?'还原星夜':'还原日暮'):''))}</div>`,
 apply(s,op){if(op==='save')s.saved={i:s.i,pan:s.pan,depth:s.depth};else Object.assign(s,s.saved)},
 input:subjectInput('valley')
});

// Exhibit: blend
const flowStops=[['flow.','#6559d8','#ff839f','#ffdfa4'],['tide.','#4069d5','#25cdd4','#c5fbea'],['dusk.','#802f7b','#ff8554','#ffe484']];
exhibit('blend',{
 count:3,initial:()=>({x:76,y:24}),label:()=> '切换渐变，拖动调整光点',
 picture:({i,x,y})=>{
  const [title,a,b,c]=flowStops[i];
  return `<span class="blend-well" style="--x:${x}%;--y:${y}%;--a:${a};--b:${b};--c:${c}"><b>${title}</b><i>${sv('100 100','<g fill="none" stroke="white" opacity=".7"><ellipse cx="50" cy="50" rx="49" ry="25" transform="rotate(-34 50 50)"/><circle cx="50" cy="50" r="26"/><ellipse cx="50" cy="50" rx="38" ry="21" transform="rotate(-34 50 50)"/></g><circle cx="50" cy="50" r="13" fill="#5a3b9a"/><path d="M50 39Q51 49 61 50Q51 51 50 61Q49 51 39 50Q49 49 50 39" fill="white"/>')}</i></span>`
 },
 page:(s,art)=>art+'<div class="ex-stack">'+exTitle(flowStops[s.i][0],'三色网格 · 移动光点调色')+
  exTools(exChoices(flowStops.map(a=>a[0]),s.i)+exRange('x','横向',s.x,11,89,'%')+exRange('y','纵向',s.y,14,86,'%')+
  exAction('record','记录光点')+(s.memory?exAction('load','还原 '+flowStops[s.memory.i][0]+'　'+s.memory.x+' / '+s.memory.y):''))+'</div>',
 apply(s,op){if(op==='record')s.memory={x:s.x,y:s.y,i:s.i};else Object.assign(s,s.memory)},
 input:subjectInput('blend','%'),
 mount(s,root){
  const pad=$('.ex-picture',root),ac=new AbortController();
  let from,drag=false;
  function move(e){
   if(from==null||from.id!==e.pointerId)return;
   if(!drag&&Math.hypot(e.clientX-from.x,e.clientY-from.y)<=4)return;
   drag=true;
   const rect=pad.getBoundingClientRect();
   for(const [field,v] of [['x',(e.clientX-rect.x)/rect.width],['y',(e.clientY-rect.y)/rect.height]]){
    const range=$('[data-field="'+field+'"]',root);
    range.value=Math.round(v*100);
    s[field]=+range.value;
    $('output',range.closest('label')).textContent=range.value+'%';
   }
   refreshPicture(root,'blend',s);
  }
  function listen(type,fn){pad.addEventListener(type,fn,{signal:ac.signal})}
  listen('pointerdown',e=>{if(e.isPrimary&&e.button===0){drag=false;from={x:e.clientX,y:e.clientY,id:e.pointerId};pad.setPointerCapture(e.pointerId)}});
  listen('pointermove',move);
  for(const name of ['pointerup','lostpointercapture','pointercancel'])listen(name,()=>from=null);
  listen('click',e=>{if(drag&&e.detail){e.preventDefault();e.stopPropagation()}drag=false});
  return ()=>ac.abort()
 }
});

// Exhibit: bang
const comicWords=['WOW!','POP!','YAY!'],comicPaper=['#ff466d','#7bdeff','#ff9eb3'];
exhibit('bang',{
 count:3,initial:()=>({shade:0,strip:[]}),label:()=> '换一句拟声词',
 picture:({i,shade})=>`<span class="comic-frame" style="--comic:${comicPaper[shade]}">${exSvg('<path d="'+burstPath(320,200,[116,104,133][i],187,[13,9,18][i],-.1)+'" transform="translate(-169 0) scale(1.53 1)" stroke="#1d1127" stroke-width="7" stroke-linejoin="round" fill="'+['#ffe04d','#8a69ff','#37dae0'][i]+'"/>')}<b>${comicWords[i]}</b></span>`,
 page:(s,art)=>art+'<div class="ex-stack">'+exTitle(comicWords[s.i],['惊叹','爆裂','欢呼'][s.i]+' · 第 '+Math.min(3,s.strip.length+1)+' 格')+
  exTools(exChoices(['桃红','湖蓝','桃粉'],s.shade,'shade')+exAction('add',s.strip.length===3?'重新分镜':'加入分镜')+(s.strip.length?exAction('undo','撤回一格'):''))+'</div>'+
  '<div class="comic-strip">'+fills(3,k=>{const cell=s.strip[k];return cell?'<b style="background:'+comicPaper[cell.shade]+'">'+comicWords[cell.i]+'</b>':'<span>0'+(k+1)+'</span>'})+'</div>',
 apply(s,op,k){if(op==='shade')s.shade=k;else if(op==='undo')s.strip.pop();else if(s.strip.length===3)s.strip=[];else s.strip.push({i:s.i,shade:s.shade})}
});

// Exhibit: workshop
const workshopList=[['PLAY','形状与节奏','周六','#f3d9fa'],['FORM','拼贴与构成','周日','#66e0c9'],['MAKE','印章与图案','周三','#ee9cff']];
exhibit('workshop',{
 count:3,initial:()=>({time:0,booked:[-1,-1,-1]}),label:()=> '切换创意课',
 picture:({i})=>`<span class="party-bill" style="--paper:${workshopList[i][3]};--twist:${i*12-8}deg"><i></i><i></i><i></i><b>${workshopList[i][0]}</b><small>CREATIVE WORKSHOP</small>${exSvg('<path d="M23 300q25-54 50 0t50 0t50 0t50 0" fill="none" stroke="#251436" stroke-width="15"/>')}</span>`,
 page(s,art){
  const [name,theme,day]=workshopList[s.i],t=['10:30','14:00','16:30'],saved=s.booked[s.i];
  return '<div class="ex-stack">'+exTitle(name,theme+' · '+day)+exTools(exChoices(t,s.time,'time')+
   exAction('book',saved===s.time?'取消预约':saved<0?'预约席位':'改到所选场次',null,'','ex-primary')+
   (saved>=0?exStatus(name+'　'+day+' '+t[saved]+'　·　席位 B0'+(s.i+1)):'<small>每场 12 人　·　材料已备好</small>'))+'</div>'+art
 },
 apply(s,op,k){if(op==='time')s.time=k;else s.booked[s.i]=s.booked[s.i]===s.time?-1:s.time}
});

// Exhibit: register
const risoModes=['双色叠印','靛蓝版','朱红版'];
exhibit('register',{
 count:3,initial:()=>({shift:1}),label:()=> '逐版检查套印',
 picture:({i,shift})=>`<span class="duo-print plate-${i}" style="--shift:${shift}cqw"><i></i><em></em><strong>Riso<br>club.</strong><small>02—09<br>PRINT FAIR</small></span>`,
 page:(s,art)=>art+'<div class="ex-stack">'+exTitle(risoModes[s.i],'靛蓝 × 朱红 · 双色孔版')+
  exTools(exChoices(['合版','靛蓝','朱红'],s.i)+exRange('shift','红版偏移',s.shift,-8,8,' mm')+
   '<div class="ex-choices">'+exAction('zero','套准')+exAction('proof','存一张印样')+'</div>'+
   (s.proof!=null?exAction('load','调回印样　'+s.proof+' mm'):''))+'</div>',
 input(s,field,value,root){s.i=0;subjectInput('register',' mm')(s,field,value,root);$('.ex-title',root).textContent=risoModes[0];$$('.ex-choices:first-child button',root).forEach((el,k)=>el.setAttribute('aria-pressed',k===0))},
 apply(s,op){if(op==='proof')s.proof=s.shift;else s.shift=op==='load'?s.proof:0;s.i=0}
});

// Exhibit: sensor
const crystals=['晶体','棱镜','星核'];
function scanResult(s){
  const last=s.history[0];
  return last?.i===s.i&&last.gain===s.gain?last:null;
}
const scanLabel=s=>crystals[s.i]+' · '+(scanResult(s)?'MATCH '+s.history[0].result+'%':'未扫描');
exhibit('sensor',{
 count:3,initial:()=>({gain:72,history:[]}),label:()=> '更换扫描标本',
 picture:s=>{
  const done=scanResult(s);
  return `<span class="trace-field ${done?'traced':''}"><small>SYS / 004　　 ONLINE</small>${exSvg('<path d="M112 124V73h48m320 0h48v51m0 152v51h-48m-320 0h-48v-51" stroke="#3dfefc" stroke-width="6"/><g transform="translate(320 200) rotate('+s.i*26+')" fill="#00edee18" stroke="#7affff" stroke-width="2">'+fills(9,j=>'<path transform="rotate('+j*(7+s.i*4)+') scale('+(1-j*.044)+')" d="M0 -138L104 30 9 136 -80 42Z"/>')+'</g>')}<i style="--power:${s.gain}%"></i></span>`
 },
 page(s,art){
  return art+'<div class="ex-stack">'+exTitle('TARGET_0'+(s.i+1),scanLabel(s))+
   exTools(exChoices(crystals,s.i)+exRange('gain','灵敏度',s.gain,10,100,'%')+exAction('scan','开始扫描',null,'','ex-primary')+
   exStatus(s.history.map(o=>crystals[o.i]+'　'+o.gain+'%　 /　'+o.result+'%').join('<br>')||'暂无采样'))+'</div>'
 },
 input(s,f,v,r){subjectInput('sensor','%')(s,f,v,r);$('.ex-note',r).textContent=scanLabel(s)},
 apply(s){s.history.unshift({i:s.i,gain:s.gain,result:100-Math.abs([72,46,88][s.i]-s.gain)});s.history.length=Math.min(3,s.history.length)}
});

// Exhibit: scrolls
const poemBook=['清泉穿过石隙，远处的山还在雾中。','细雨渐密，水面收去了岸边的影子。','一叶帆转过沙洲，江上只留一线晚照。','风停得很早，初雪落满空山。'];
exhibit('scrolls',{
 count:4,initial:()=>({saved:[],reading:false}),label:()=> '翻阅下一卷',
 picture:({i,saved})=>`<span class="wash-fan" style="--scroll-paper:${inkScrolls[i][2]}">${inkMount({uid:'XID',n:i})}<b>${inkScrolls[i][0]}</b>${saved.includes(i)?'<i>藏</i>':''}</span>`,
 page:(s,art)=>art+'<div class="ex-stack">'+exTitle(inkScrolls[s.i][0],'远山集　卷'+inkScrolls[s.i][1])+
  exTools(exAction('read',s.reading?'收起题跋':'展开题跋',s.reading)+(s.reading?'<p>'+poemBook[s.i]+'</p>':'')+
   exAction('seal',s.saved.includes(s.i)?'移除藏印':'钤印入藏',s.saved.includes(s.i))+
   '<div class="ex-choices">'+s.saved.map(i=>exAction('index',inkScrolls[i][0],s.i===i,i)).join('')+'</div>')+'</div>',
 apply(s,op){if(op==='read')s.reading=!s.reading;else toggleIn(s.saved,s.i)}
});

// Exhibit: folders
const filePlaces=['媒体','文稿','下载'];
exhibit('folders',{
 count:3,initial:()=>({folder:-1,list:false,pins:[]}),label:()=> '切换文件库',
 choose(s){s.folder=-1},
 picture:({i})=>`<span class="file-places">${filePlaces.map((label,j)=>'<span class="'+(i===j?'at':'')+'">'+ic(['Image','FileText','Download'][j])+label+'</span>').join('')}</span>`,
 page(s,art){
  const folders=folderSets[s.i],f=folders[s.folder];
  const files=f?f.slice(3).map((name,i)=>control('pin',i,ic(f[2])+esc(name)+ic(s.pins.includes(name)?'Star':'Plus'),'file-item',(s.pins.includes(name)?'取消固定':'固定')+name,s.pins.includes(name))).join(''):
   folders.map(([name,count],k)=>control('folder',k,'<i></i>'+name+(s.list?'<small>'+count+' 项</small>':''),'file-item','打开'+name)).join('');
  const title=f&&studyItem?.id==='fluent'?'<div class="file-path">'+glyphKey('back','','ArrowLeft','返回'+filePlaces[s.i])+exTitle('<span>'+filePlaces[s.i]+'　/　</span>'+f[0],'最近项目')+'</div>':
    '<div class="pd-between">'+exTitle(f?f[0]:filePlaces[s.i],f?filePlaces[s.i]+' / 最近项目':folders.length+' 个文件夹')+
    (f?glyphKey('back','','ArrowLeft','返回目录'):glyphKey('list','',s.list?'LayoutGrid':'List',s.list?'网格':'列表'))+'</div>';
  return art+'<div class="ex-stack">'+title+
    exTools('<div class="file-drawer '+(f||s.list?'rows':'')+'">'+files+'</div>')+
    (s.pins.length?exStatus('已固定　'+s.pins.map((name,k)=>exAction('unpin',name+' ×',null,k)).join(' ')):'')+'</div>'
 },
 apply(s,op,k){
  if(op==='folder')s.folder=k;
  if(op==='back')s.folder=-1;
  if(op==='list')s.list=!s.list;
  if(op==='pin')toggleIn(s.pins,folderSets[s.i][s.folder][k+3]);
  if(op==='unpin')s.pins.splice(k,1)
 }
});

// Exhibit: desktop
const padNames=['Trip.txt','Pack.txt'],padText=['WEEKEND PLAN\n08:15　Old town\n10:30　Photo walk','PACKING LIST\nCamera\nNotebook'];
exhibit('desktop',{
 count:2,initial:()=>({draft:[...padText],files:[...padText],message:''}),choose:s=>s.message='',label:()=> '切换桌面文件',
 picture:s=>'<span class="desk-icons">'+padNames.map((name,i)=>'<span class="'+(s.i===i?'at':'')+'">'+ic('FileText')+name+'</span>').join('')+'</span>',
 page:({i,draft,files,message},art)=>art+'<div class="desk-window">'+exTitle(padNames[i]+(draft[i]!==files[i]?' *':''),'Notepad · '+(i?'行李清单':'旅行计划'))+
  exTools('<div class="ex-choices">'+exAction('save','保存')+exAction('undo','恢复')+exAction('stamp','插入日期')+'</div>')+
  '<textarea maxlength="240" rows="6" spellcheck="false" aria-label="文稿内容" data-field="text">'+esc(draft[i]).replace(/^\n/,'\n\n')+'</textarea>'+
  exStatus(message||draft[i].length+' / 240')+'</div>',
 input(s,f,v,root){s.draft[s.i]=v;s.message='';$('.ex-status',root).textContent=v.length+' / 240';$('.ex-title',root).textContent=padNames[s.i]+(v===s.files[s.i]?'':' *')},
 apply(s,op){
  if(op==='save'){s.files[s.i]=s.draft[s.i];s.message='已保存 '+padNames[s.i]}
  if(op==='undo'){s.draft[s.i]=s.files[s.i];s.message='已恢复上次保存的内容'}
  if(op==='stamp'){const date=new Date().toLocaleDateString('zh-CN');s.message='空间不足';if(s.draft[s.i].length+date.length<240){s.draft[s.i]+='\n'+date;s.message=''}}
 }
});

// Exhibit: checklist
const scratchPages=[['今日小事','画一张速写','喝杯热咖啡','出门走走'],['周末采购','草莓','手工纸','面包'],['出行准备','洗照片','收好画笔','带上相机']];
exhibit('checklist',{
 count:3,initial:()=>({marks:[[0],[],[]],items:scratchPages.map(arr=>arr.slice(1)),draft:['','','']}),label:()=> '翻到下一张便签',
 picture:({marks,i,items})=>`<span class="pen-sketch">${ic(['Coffee','Leaf','Mountain'][i])}<b>${marks[i].length} / ${items[i].length}</b></span>`,
 page(s,art){
  const i=s.i,items=s.items[i],marks=s.marks[i];
  return art+'<div class="ex-stack">'+exTitle('✳ '+scratchPages[i][0],['日常','采购','出行'][i]+' · 第 '+(i+1)+' 页')+
   exTools(items.map((name,k)=>control('tick',k,ic(marks.includes(k)?'Check':'Square')+'<span>'+esc(name)+'</span>','pen-item','',marks.includes(k))).join('')+
    '<form data-form="quick"><input data-field="new" maxlength="28" aria-label="小事内容" placeholder="记下一件小事" value="'+esc(s.draft[i])+'"><button type="submit" class="ex-btn">添加一项</button></form>')+'</div>'
 },
 input(s,field,value){s.draft[s.i]=value},
 submit(s){const v=s.draft[s.i].trim();if(v){s.items[s.i].push(v);s.draft[s.i]=''}return 'field:new'},
 apply(s,op,k){toggleIn(s.marks[s.i],k)}
});

// Exhibit: console
const localJobs=[['preview --local','组件预览','Loaded components','Preview complete','Ready in 0.8s'],['check --styles','主题检查','Read palette','12 tokens','Passed in 0.3s'],['build --demo','构建预览','Read templates','Rendered 6 pages','Done in 1.2s']];
exhibit('console',{
 count:3,initial:()=>({history:[0],verbose:false}),label:()=> '选择下一个模拟任务',
 picture:s=>`<span class="terminal-line">${ic('Terminal')} console <b>➜ ${['preview','check','build'][s.i]} ▋</b></span>`,
 page(s,art){
  const job=localJobs[s.i];
  return art+exTitle(job[0],'LOCAL · '+job[1])+'<div class="term-results" role="status">'+
  s.history.map(i=>'<p>$ '+localJobs[i][0]+'</p>'+localJobs[i].slice(s.verbose?2:4).map(line=>'<div>✓ '+line+'</div>').join('')).join('')+'<b>❯ _</b></div>'+
   exTools(exChoices(['预览','检查','构建'],s.i)+exAction('run','运行',null,'','ex-primary')+exAction('verbose','详细输出',s.verbose)+exAction('clear','清屏'))
 },
 apply(s,op){if(op==='run'){s.history.unshift(s.i);s.history=s.history.slice(0,3)}else if(op==='clear')s.history=[];else s.verbose=!s.verbose}
});

// Exhibit: sky
exhibit('sky',{
 count:2,initial:()=>({drops:4,cloud:32}),label:()=> '切换晴雨',
 picture:({i,drops,cloud})=>`<span class="vista-scene ${i?'wet':''}" style="--cloud:${cloud/100}"><i></i><i></i><b>${ic(i?'CloudRain':'CloudSun')}</b>${fills(drops,j=>'<em style="left:'+([8,65,77,28,52,39,17,90][j])+'%;top:'+([24,14,58,71,7,11,58,22][j])+'%;width:'+([11,7,14,6,4,5,8,4][j])+'%"></em>')}</span>`,
 page:(s,art)=>art+'<div class="ex-stack">'+exTitle(s.i?'雨后森林':'晴空草坡',s.i?'阵雨 · 青灰雨幕':'晴天 · 蓝色天光')+
   exTools(exRange('drops','气泡',s.drops,0,8)+exRange('cloud','云量',s.cloud,0,100,'%')+exAction('save','应用到桌面',null,'','ex-primary')+
   (s.saved?exAction('load','恢复桌面　'+(s.saved.i?'阵雨':'晴天')+' · '+s.saved.drops+' 枚气泡'):''))+'</div>',
 input(s,f,v,r){subjectInput('sky',f==='cloud'?'%':'')(s,f,v,r)},
 apply(s,op){if(op==='save')s.saved={i:s.i,drops:s.drops,cloud:s.cloud};else Object.assign(s,s.saved)}
});

// Exhibit: balance
const balanceLimits=[96,6,29];
const balancePoints=trendPaths.map(path=>path.match(/\d+ \d+/g).map(pair=>pair.split(' ').map(Number)));
function readBalance(s){
  const points=balancePoints[s.i];
  const {amount,rate,start,end}=balanceSeries[s.i],x=s.point/balanceLimits[s.i]*340;
  const r=Math.max(1,points.findIndex(p=>p[0]>=x)),[left,a]=points[r-1],[right,b]=points[r];
  const y=a+(b-a)*(x-left)/(right-left);
  const price=amount-(amount-amount/(1+rate/100))*(y-end)/(start-end);
  return {x,y,price,at:balanceTick(s.i,s.point)};
}
function balanceDelta(s,price){
  if(!s.anchor)return '可固定当前读数，移动游标比较差额。';
  const d=Math.round((price-s.anchor.price)*100)/100;
  return '相对 '+s.anchor.at+'　'+(d<0?'−':'+')+'$'+formatBalance(Math.abs(d));
}
exhibit('balance',{
 count:3,initial:()=>({point:96,anchor:null}),label:()=> '切换时间范围',
 choose(s){s.point=balanceLimits[s.i];s.anchor=null},
 picture(s){
  const {x,y}=readBalance(s),path=trendPaths[s.i];
  return sv('360 110',`<defs>${exGradient('fill',['#4affbb55','#4affbb00'],'x2="0%" y2="100%"')}</defs>
   <g transform="translate(10 5)"><path d="M0 15H340M0 45H340M0 75H340" stroke="#fff" stroke-dasharray="2 5" opacity=".18"/>
    <path d="${path}V100H0Z" fill="url(#XIDfill)"/><path d="${path}" stroke="#4affbb" stroke-width="2" stroke-linejoin="round"/>
    ${s.anchor?'<circle cx="'+s.anchor.x+'" cy="'+s.anchor.y+'" r="4" stroke="#ffd277" stroke-width="2"/>':''}
    <path d="M${x} ${y}V99" stroke="#92ffda" stroke-dasharray="3 4"/><circle cx="${x}" cy="${y}" r="8" fill="#4affbb44"/>
    <circle cx="${x}" cy="${y}" r="4" fill="#4affbb"/></g>`,'ex-drawing')
 },
 page(s,art){
  const {price,at}=readBalance(s),limit=balanceLimits[s.i];
  return '<header>'+exTitle('$'+formatBalance(price),'Total balance　·　'+at)+
    exChoices(['1D','1W','1M'],s.i)+'</header><div class="balance-chart">'+art+
    fieldRange('point','余额曲线读数',s.point,0,limit,1,at+' $'+formatBalance(price))+'</div>'+
    '<div class="balance-axis">'+[[0,24,48,72,96],[0,2,4,6],[0,7,14,21,29]][s.i].map(j=>'<span>'+balanceTick(s.i,j)+'</span>').join('')+'</div>'+
    exTools(exAction('hold',s.anchor?'取消固定':'固定读数',!!s.anchor)+
     exAction('start','期初')+exAction('end','期末')+exStatus(balanceDelta(s,price)))
 },
 apply(s,op){if(op==='hold')s.anchor=s.anchor?null:readBalance(s);else s.point=op==='start'?0:balanceLimits[s.i]},
 input(s,key,v,root,item,el){
  s.point=+v;
  const {at,price}=readBalance(s),amount='$'+formatBalance(price);
  refreshPicture(root,'balance',s);
  $('.ex-title',root).textContent=amount;
  $('.ex-note',root).textContent='Total balance　·　'+at;
  $('.ex-status',root).textContent=balanceDelta(s,price);
  el.setAttribute('aria-valuetext',at+' '+amount);
 }
});
