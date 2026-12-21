const shopGoods=[
  ['Mori 01','蘑菇台灯','照明',369,8,'一束温暖的漫射光，陪你度过漫长的阅读时间。','陶土红','金属烤漆 · 24 cm'],
  ['Loop 02','圆耳咖啡杯','餐桌',98,9,'握在手心的饱满圆弧，釉色在阳光下变得通透。','深海蓝','釉面陶瓷 · 310 ml'],
  ['Wave 03','随行收音机','声音',459,10,'转动刻度，在熟悉的频道里发现新的旋律。','燕麦白','编织面网 · 18 cm'],
  ['Bud 04','双层花器','餐桌',155,11,'把一枝花放到光里，让桌面多一点琥珀色。','琥珀橙','手工吹制 · 22 cm'],
  ['Sono 05','头戴式耳机','声音',899,16,'轻盈包覆双耳，用一段音乐找回自己的节奏。','雾银灰','铝合金 · 268 g'],
  ['Luna.','半月台灯','照明',459,'luna','调一束暖光，看看灯罩下的明暗变化。','苔绿色','哑光铝 · 28 cm']
];
const productDetails=[
  ['高度','灯罩向下收口，把光聚在手边的书页上，适合床头或窄桌。'],
  ['容量','圆形把手能伸进两根手指，杯口略外翻，釉面从杯沿延伸到内壁。'],
  ['宽度','织物网罩与哑光旋钮分开布置，桌面摆放时从正面即可调台。'],
  ['高度','透明内胆收紧花茎，外层保留光线穿过玻璃时的暖色轮廓。'],
  ['重量','可调头梁配包耳式软垫，金属外壳带细磨砂表面。'],
  ['高度','圆顶将灯光收在桌面上，内壁漫反射，灯杆下方保留照明范围。']
];
const finishes=['#d94621','#213e92','#dacbaa','#db8f24','#c4c3c4','#7d8c68'];
function productPhoto(image,extra='',describe=false,level=80){
  if(image!=='luna')return artwork(image,extra,describe);
  return `<span class="lab-art studio-luna ${extra}" style="--level:${level/100}" ${describe?'role="img" aria-label="半月灯罩的苔绿色台灯"':'aria-hidden="true"'}>
   <i><span></span><b></b><em></em></i></span>`;
}
const shoppablePhotos=new Set(['red','insta','airbnb']);
function addTotal(qty){return qty.reduce((a,b,i)=>a+b*shopGoods[i][3],0)}
function shopSpecs(index,open){
  const [,,,,,,finish,info]=shopGoods[index], [material,size]=info.split(' · ');
  const [measurement,description]=productDetails[index];
  return `<div class="shop-details">
    <button type="button" data-op="spec" data-key="" aria-expanded="${open}"${open?' aria-controls="shop-material"':''}>
      <span><i style="--finish-tone:${finishes[index]}"></i>${finish}</span>
      <span>商品规格 ${ic(open?'Minus':'Plus')}</span>
    </button>
    ${open?`<div class="shop-material" id="shop-material">
     <dl><div><dt>材质</dt><dd>${material}</dd></div><div><dt>${measurement}</dt><dd>${size}</dd></div></dl>
     <p>${description}</p>
    </div>`:''}
  </div>`;
}
function shopItems(qty,complete=false){
  return qty.map((n,i)=>{
    if(!n)return '';
    const [brand,name,,price,image,,finish,material]=shopGoods[i];
    const amount=`<b>¥${numeric(n*price)}</b>`;
    const art=productPhoto(image,'pd-art');
    if(complete)return `<div class="shop-line">${art}<div><b>${name}</b><small>${finish} · <span>¥${price} × ${n}</span></small></div>${amount}</div>`;
    return `<div class="shop-line">
      ${control('item',i,art,'shop-edit','查看'+name)}
      <div class="shop-description"><small>${brand}</small><b>${name}</b>
       <small><i style="--finish-tone:${finishes[i]}"></i>${finish} · ${material.split(' · ')[1]}</small>
       <div class="pd-step">${control('less',i,ic(n===1?'Trash2':'Minus'),'pd-icon',n===1?'移除'+name:'减少一件'+name)}<output>${n}</output>${control('more',i,ic('Plus'),'pd-icon','增加一件'+name,null,n>=20)}</div>
      </div><div class="shop-amount">${amount}${n===1?'':'<small>¥'+price+' / 件</small>'}</div>
    </div>`;
  }).join('');
}
function basketUndo(s){
  if(s.removed==null)return '';
  return `<div class="shop-undo" role="status"><small>已移除${shopGoods[s.removed][1]}</small>${control('undo','',ic('Undo2')+' 撤销')}</div>`;
}
const parcelLabels=['星光缎带','花笺封印','几何腰封'];
function giftDesign(item,choice){
  if(choice!=null)return choice;
  const style=item.design.treatment;
  if(['warm','leaf','script','nouveau','wash','sketch','japan','archive','seal','press','cut','vinyl','print'].includes(style))return 1;
  if(['dark','clean','industrial','mono','swiss','pixel','block','contrast','neon','terminal','blue','tape','bold','bauhaus','acid','editor','engine','hud','carbon','iso'].includes(style))return 2;
  return 0;
}
function giftLabel(s){
  return s.wrap?'礼物包装 · '+parcelLabels[s.paper]:'简装';
}
function giftChoice(item,n){
  return `<div class="shop-gift" data-paper="${n}">
     ${parcelGraphic(n,item)}
     <div class="gift-label"><small>礼盒样式</small><b>${parcelLabels[n]}</b>
       <div role="group" aria-label="礼盒样式">${parcelLabels.map((name,i)=>control('paper',i,
          sv('32 32',`<g fill="currentColor" transform="translate(16 16)">${parcelMark(i)}</g>`),'',name,i===n)).join('')}
       </div>
     </div>
   </div>`;
}
function giftCard(n,wish,write=false){
  const text=write?`<textarea rows="3" data-field="wish" aria-label="赠礼卡片" maxlength="56" placeholder="给收礼人的一句话…">${esc(wish).replace(/^\n/,'\n\n')}</textarea>`:
    `<p class="shop-note">${esc(wish)}</p>`;
  const tag=write?'span':'div';
  return `<${tag} class="shop-letter" data-paper="${n}">${parcelStamp(n)}${text}</${tag}>`;
}
function shopBasket(s,count,item){
  const paper=giftDesign(item,s.paper);
  const kinds=s.qty.filter(Boolean).length;
  const left=shopGoods.map((_,i)=>i).filter(i=>!s.qty[i]).sort((a,b)=>Number(s.liked.includes(b))-Number(s.liked.includes(a))).slice(0,2);
  const pair=left.length&&kinds===1?`<div class="shop-pair"><h4>搭配看看</h4><div>${left.map(i=>{
    const [,name,,price,pic]=shopGoods[i];
    return control('item',i,productPhoto(pic)+'<span>'+name+'<small>¥'+price+'</small></span>'+ic('ArrowUpRight'));
  }).join('')}</div></div>`:'';
  return `<div class="pd-between shop-cart-head"><h3>购物袋 <small>${kinds} 款</small></h3>${control('back','',ic('ArrowLeft')+' 继续挑选','pd-plain')}</div>`+
    (!count?basketUndo(s)+shopEmpty(s):`<div class="shop-basket">
      <section class="shop-bag">${shopItems(s.qty)}${basketUndo(s)}${s.wrap?giftChoice(item,paper):''}${pair}</section>
      <section class="shop-summary">
        <div class="pd-between"><b>包装方式</b>${ic('Package')}</div>
        ${tabs('wrap',['简装','礼物包装'],s.wrap,'包装方式')}
        ${s.wrap?`<label class="shop-message"><span class="gift-title">赠礼卡片 <small>选填</small><span aria-hidden="true"><b>${s.wish.length}</b> / 56</span></span>
          ${giftCard(paper,s.wish,true)}</label>`:'<small>使用原装纸盒，减少额外包材。</small>'}
        <div class="shop-total"><div class="pd-between"><small>共 ${count} 件</small><b>¥${numeric(addTotal(s.qty))}</b></div>
          ${control('pay','','模拟结算 '+ic('ArrowRight'),'pd-primary')}</div>
      </section></div>`);
}
function shopConfirmation(s,item,review){
  return `<section class="shop-confirm" role="status">
   <div class="shop-success">${ic('CircleCheck')}<div><h3>${review?'上次结算清单':'已完成模拟结算'}</h3><small>本次仅在本地计算，未创建订单或扣款。</small></div></div>
   <div class="shop-purchased">${shopItems(s.paid,true)}</div>
   <div class="shop-pack" data-paper="${s.paper}">${s.wrap?parcelGraphic(s.paper,item):ic('Package')}<b>${giftLabel(s)}</b></div>
   ${s.wrap&&s.wish.trim()?giftCard(s.paper,s.wish):''}
   <div class="pd-between shop-total"><span>合计 <small>${s.done} 件</small></span><b>¥${numeric(s.total)}</b></div>
   <div class="shop-finish">${control('receipt','',ic('Copy')+' 复制清单','pd-plain')}${control('back','',(review?'返回上一页':'返回商品')+' '+ic('ArrowRight'),'pd-primary')}</div>
  </section>`;
}
function shopReceipt(s){
  const items=s.paid.map((n,i)=>n?shopGoods[i][1]+' · '+shopGoods[i][6]+' × '+n+'   ¥'+numeric(n*shopGoods[i][3]):'').filter(Boolean);
  return ['Forme · 模拟结算清单',...items,giftLabel(s),s.wrap?s.wish.trim():'','合计 ¥'+numeric(s.total)].filter(Boolean).join('\n');
}
function shopSpotlight(s,i){
  const [brand,name,type,price,pic,description,finish,material]=shopGoods[i],liked=s.liked.includes(i);
  const action=s.qty[i]?control('bag',i,ic('ShoppingBag')+' 查看购物袋 · '+s.qty[i],'pd-primary'):control('quick',i,ic('Plus')+'加入购物袋','pd-primary');
  return `<div class="shop-spotlight">
    ${control('item',i,productPhoto(pic,'pd-art',true)+'<span>查看详情 '+ic('ArrowUpRight')+'</span>','shop-thumb','查看'+name)}
    <div class="pd-stack">
      <div class="pd-between"><small class="pd-eyebrow">${type}　/　${brand}</small>${glyphKey('like',i,'Heart',liked?'取消喜欢':'喜欢这件商品',liked)}</div>
      <h2>${name}</h2><p>${description}</p>
      <div class="shop-finish-meta"><span><i style="--finish-tone:${finishes[i]}"></i>${finish}</span><span>${material}</span></div>
      <div class="pd-between"><strong>¥${price}</strong>${action}</div>
    </div>
  </div>`;
}
function shopEmpty(s,favorites=false){
  const picks=[...new Set([...s.liked,...shopGoods.map((_,i)=>(s.i+i)%shopGoods.length)])];
  return `<div class="shop-empty"><div>${ic(favorites?'Heart':'ShoppingBag')}<b>${favorites?'还没有喜欢的商品':'购物袋还是空的'}</b></div>
   <p>${favorites?'打开一件商品，点亮心形图标就能收藏。':s.liked.length?'喜欢的单品排在前面，点开查看详情。':'从这些单品开始挑选。'}</p>
   <div class="shop-picks">${picks.slice(0,3).map(i=>control('item',i,productPhoto(shopGoods[i][4],'pd-art')+'<b>'+shopGoods[i][1]+'</b><small>¥'+shopGoods[i][3]+'</small>')).join('')}</div>
   ${control(favorites?'group':'catalog',favorites?0:'',(favorites?'浏览全部':'去选购')+' '+ic('ArrowRight'),'pd-primary')}
  </div>`;
}
product('shop',{
  create:()=>({i:0,view:'product',qty:shopGoods.map(()=>0),group:0,liked:[],detail:false,zoom:false,wrap:0,paper:null,wish:'',last:null,removed:null,center:[50,50],light:80}),
  render(s,item){
    const count=s.qty.reduce((a,b)=>a+b,0),g=shopGoods[s.i];
    const finished=s.view==='done'||s.view==='receipt';
    const header=headbar('Forme','ShoppingBag',
      (s.last&&!finished?glyphKey('previous','','History','查看上次结算清单'):'')+
      control('catalog','',s.view==='catalog'?'商品详情':'全部商品','pd-plain')+
      control('cart','',ic('ShoppingBag')+' '+count,'pd-plain','购物袋，'+count+' 件商品',s.view==='cart'),'日常好物');
    if(finished)return header+shopConfirmation(s.last,item,s.view==='receipt');
    if(s.view==='cart')return header+shopBasket(s,count,item);
    const groups=['全部','照明','餐桌','声音','喜欢'];
    if(s.view==='catalog'){
      const list=shopGoods.map((_,i)=>i).filter(i=>s.group===0||groups[s.group]===shopGoods[i][2]||(s.group===4&&s.liked.includes(i)));
      const top=header+tabs('group',groups,s.group,'商品分类');
      if(!list.length)return top+shopEmpty(s,true);
      if(list.length===1)return top+shopSpotlight(s,list[0]);
      const direct=shoppablePhotos.has(item.id);
      const likes=item.id==='insta'&&!s.group?control('likes','',
        `<span class="shop-liked-stack">${s.liked.slice(-2).map(i=>productPhoto(shopGoods[i][4])).join('')}${ic('Heart',s.liked.length?'filled':'')}</span><b>我的喜欢</b><span>${s.liked.length} 件</span>`,
        'shop-thumb shop-liked','查看喜欢的商品，'+s.liked.length+' 件'):'';
      return top+`<div class="shop-catalog${direct?' shop-social':''}">`+list.map(i=>{
        const [,name,,price,image]=shopGoods[i],liked=s.liked.includes(i);
        const product=control('item',i,productPhoto(image,'pd-art')+'<b>'+name+'</b><span>¥'+price+'</span>','shop-thumb',name+' ¥'+price,s.i===i);
        if(!direct)return product;
        const like=glyphKey('like',i,'Heart',(liked?'取消喜欢':'喜欢')+name,liked);
        return `<div class="shop-listing">${product}${like}</div>`;
      }).join('')+likes+'</div>';
    }
    return header+`<div class="shop-feature">
      <div class="shop-hero"><div class="shop-image ${s.zoom?'is-zoomed':''}"${s.zoom?' tabindex="0" role="group" aria-label="放大商品图，拖动或用方向键查看细节"':''} style="--x:${s.center[0]}%;--y:${s.center[1]}%">${productPhoto(g[4],'pd-art',true,s.light)}</div>
       ${s.zoom?'<span class="shop-pan">'+ic('Move')+'拖动查看</span>':''}
       ${control('zoom','',s.zoom?ic('ZoomOut'):ic('ZoomIn'),'pd-icon',s.zoom?'还原商品图':'查看商品细节',s.zoom)}
       ${glyphKey('heart','','Heart',s.liked.includes(s.i)?'取消喜欢':'喜欢这件商品',s.liked.includes(s.i))}
      </div>
      <div class="pd-stack"><div class="pd-eyebrow">${g[2]}　/　${padNumber(s.i+1)} — ${padNumber(shopGoods.length)}</div>
        <h2>${g[0]}</h2><h3>${g[1]}</h3><p>${g[5]}</p>
        ${g[4]==='luna'?`<label class="luna-trial"><span>试灯</span>${fieldRange('light','台灯亮度',s.light)}<output>${s.light}%</output></label>`:''}
        ${shopSpecs(s.i,s.detail)}
        <div class="pd-between shop-buy"><strong>¥${numeric(g[3])}</strong>${control('add','',s.qty[s.i]>=20?'已达上限':ic('Plus')+(s.qty[s.i]?'加购 · 袋中 '+s.qty[s.i]+' 件':'加入购物袋'),'pd-primary','',null,s.qty[s.i]>=20)}</div>
        ${s.qty[s.i]?control('bag',s.i,ic('ShoppingBag')+' 查看购物袋 · ¥'+numeric(addTotal(s.qty))+ic('ArrowRight'),'shop-bag-link'):''}
      </div>
    </div>
    <div class="shop-rail">${shopGoods.map((p,i)=>control('item',i,productPhoto(p[4])+'<span>'+p[1]+'</span>','',p[1],s.i===i)).join('')}</div>`;
  },
  act(s,op,k,item){
    if(op==='receipt'){copyText(shopReceipt(s.last),'结算清单');return false}
    if(op==='previous'){s.fromReceipt=s.view;s.view='receipt';return 'back/'}
    if(op==='back'&&s.view==='receipt'){s.view=s.fromReceipt;return 'previous/'}
    if(op==='paper')s.paper=+k;
    if(op==='bag'){s.view='cart';return 'cart/'}
    if(op==='quick'){s.i=+k;s.qty[s.i]=1;s.removed=null;s.zoom=s.detail=false;return 'bag/'+k}
    if(op==='like'){
      toggleIn(s.liked,+k);
      if(s.group===4&&!s.liked.includes(+k))return s.liked.length?'like/'+s.liked[0]:'group/4';
      return 'like/'+k;
    }
    if(op==='wrap')s.wrap=+k;
    if(op==='undo'){s.qty[s.removed]=1;const key='less/'+s.removed;s.removed=null;return key}
    if(op==='catalog'){s.view=s.view==='catalog'?'product':'catalog';if(s.view==='catalog')s.group=0}
    if(op==='cart'){s.view=s.view==='cart'?'product':'cart'}
    if(op==='back')s.view='product';
    if(op==='group')s.group=+k;
    if(op==='likes'){s.group=4;return 'group/4'}
    if(op==='item'){s.view='product';s.i=+k;s.detail=false;s.zoom=false}
    if(op==='heart')toggleIn(s.liked,s.i);
    if(op==='spec')s.detail=!s.detail;
    if(op==='zoom'){s.zoom=!s.zoom;s.center=[50,50]}
    if(op==='add'){s.removed=null;s.qty[s.i]=Math.min(20,s.qty[s.i]+1)}
    if(op==='less'){
      s.qty[k]--;
      if(s.qty[k]===0){s.removed=+k;return 'undo/'}
    }
    if(op==='more')s.qty[k]++;
    if(op==='pay'){
      s.last={paid:s.qty.slice(),total:addTotal(s.qty),done:s.qty.reduce((a,b)=>a+b),wrap:s.wrap,
        paper:giftDesign(item,s.paper),wish:s.wrap?s.wish:''};
      s.qty.fill(0);
      Object.assign(s,{view:'done',removed:null,detail:false,zoom:false,wrap:0,paper:null,wish:''});
      return 'back/';
    }
  },
  input(s,field,value,root){
    if(field==='light'){
      s.light=+value;
      $('.shop-image .studio-luna',root).style.setProperty('--level',s.light/100);
      $('.luna-trial output',root).textContent=value+'%';
    }
    if(field==='wish'){
      s.wish=value;
      $('.shop-message b',root).textContent=value.length;
    }
  },
  mount(s,root){
    const el=$('.shop-image.is-zoomed',root);
    if(!el)return;
    let start;
    const events=new AbortController();
    const on=(type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
    function position(x,y){
      s.center=[x,y].map(v=>Math.min(100,Math.max(0,v)));
      el.style.setProperty('--x',s.center[0]+'%');
      el.style.setProperty('--y',s.center[1]+'%');
    }
    on('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      start={pointer:e.pointerId,x:e.clientX,y:e.clientY,center:s.center};
      el.setPointerCapture(e.pointerId);
    });
    on('pointermove',e=>{
      if(e.pointerId!==start?.pointer)return;
      position(start.center[0]-(e.clientX-start.x)*100/(el.clientWidth*.65),
        start.center[1]-(e.clientY-start.y)*100/(el.clientHeight*.65));
    });
    on('lostpointercapture',()=>{start=null});
    on('keydown',e=>{
      const dir={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]}[e.key];
      if(dir){e.stopPropagation();e.preventDefault();position(s.center[0]+dir[0],s.center[1]+dir[1])}
    });
    return ()=>events.abort();
  }
});
