const shopGoods=[
  ['Mori 01','蘑菇台灯','照明',369,8,'一束温暖的漫射光，陪你度过漫长的阅读时间。','陶土红','金属烤漆 · 24 cm'],
  ['Loop 02','圆耳咖啡杯','餐桌',98,9,'握在手心的饱满圆弧，釉色在阳光下变得通透。','深海蓝','釉面陶瓷 · 310 ml'],
  ['Wave 03','随行收音机','声音',459,10,'转动刻度，在熟悉的频道里发现新的旋律。','燕麦白','编织面网 · 18 cm'],
  ['Bud 04','双层花器','餐桌',155,11,'把一枝花放到光里，让桌面多一点琥珀色。','琥珀橙','手工吹制 · 22 cm'],
  ['Sono 05','头戴式耳机','声音',899,16,'轻盈包覆双耳，用一段音乐找回自己的节奏。','雾银灰','铝合金 · 268 g']
];
function addTotal(qty){return qty.reduce((a,b,i)=>a+b*shopGoods[i][3],0)}
product('shop',{
  create:()=>({i:0,view:'product',qty:shopGoods.map(()=>0),group:0,liked:[],detail:false}),
  render(s,item){
    const count=s.qty.reduce((a,b)=>a+b,0),g=shopGoods[s.i];
    const header=headbar('Forme','ShoppingBag',
      control('catalog','',s.view==='catalog'?'商品详情':'全部商品','pd-plain')+
      control('cart','',ic('ShoppingBag')+' '+count,'pd-plain','购物袋，'+count+' 件商品',s.view==='cart'),'日常好物');
    if(s.view==='done')return header+`<div class="pd-empty" role="status">${ic('PackageCheck')}<h3>已完成模拟结算</h3><p>共 ${s.done} 件商品，合计 ¥${numeric(s.total)}。演示不会创建订单或扣款。</p>${control('back','','返回商品','pd-primary')}</div>`;
    if(s.view==='cart')return header+`<div class="pd-between"><h3>购物袋</h3>${control('back','',ic('ArrowLeft')+' 继续挑选','pd-plain')}</div>`+
    (!count?'<div class="pd-empty">'+ic('ShoppingBag')+'<p>购物袋还是空的</p>'+control('catalog','','去选购','pd-primary')+'</div>':
    s.qty.map((n,i)=>n?`<div class="shop-line">${artwork(shopGoods[i][4],'pd-art')}<div><b>${shopGoods[i][1]}</b><small>¥${shopGoods[i][3]}</small></div>
      <div class="pd-step">${control('less',i,ic(n===1?'Trash2':'Minus'),'pd-icon','减少一件'+shopGoods[i][1])}<output>${n}</output>${control('more',i,ic('Plus'),'pd-icon','增加一件'+shopGoods[i][1],null,n>=20)}</div></div>`:'').join('')+
      `<div class="pd-between shop-total"><b>合计 ¥${numeric(addTotal(s.qty))}</b>${control('pay','','模拟结算 '+ic('ArrowRight'),'pd-primary')}</div>`);
    const groups=['全部','照明','餐桌','声音','喜欢'];
    if(s.view==='catalog'){
      const list=shopGoods.map((item,i)=>s.group===0||groups[s.group]===item[2]||(s.group===4&&s.liked.includes(i))?control('item',i,
        artwork(item[4],'pd-art')+'<b>'+item[1]+'</b><span>¥'+item[3]+'</span>','shop-thumb'):'').join('');
      return header+tabs('group',groups,s.group,'商品分类')+(list?'<div class="shop-catalog">'+list+'</div>':'<div class="pd-empty">'+ic('Heart')+'<p>选择商品旁的心形图标，喜欢的好物就会出现在这里。</p></div>');
    }
    return header+`<div class="shop-feature">
      <div class="shop-hero">${artwork(g[4],'pd-art',true)}
       ${glyphKey('heart','','Heart',s.liked.includes(s.i)?'取消喜欢':'喜欢这件商品',s.liked.includes(s.i))}
      </div>
      <div class="pd-stack"><div class="pd-eyebrow">${g[2]}　/　${padNumber(s.i+1)} — 05</div>
        <h2>${g[0]}</h2><h3>${g[1]}</h3><p>${g[5]}</p>
        <div class="shop-details">${control('spec','',g[6]+' · 商品规格'+ic(s.detail?'Minus':'Plus'),'','',s.detail)}${s.detail?'<p>'+g[7]+'</p>':''}</div>
        <div class="pd-between"><strong>¥${g[3]}</strong>${control('add','',ic('Plus')+(s.qty[s.i]?'再加一件 · '+s.qty[s.i]:'加入购物袋'),'pd-primary','',null,s.qty[s.i]>=20)}</div>
      </div>
    </div>
    <div class="shop-rail">${shopGoods.map((p,i)=>control('item',i,artwork(p[4])+'<span>'+p[1]+'</span>','',p[1],s.i===i)).join('')}</div>`;
  },
  act(s,op,k){
    if(op==='catalog')s.view=s.view==='catalog'?'product':'catalog';
    if(op==='cart')s.view=s.view==='cart'?'product':'cart';
    if(op==='back')s.view='product';
    if(op==='group')s.group=+k;
    if(op==='item'){s.view='product';s.i=+k;s.detail=false}
    if(op==='heart')toggleIn(s.liked,s.i);
    if(op==='spec')s.detail=!s.detail;
    if(op==='add')s.qty[s.i]++;
    if(op==='less')s.qty[k]--;
    if(op==='more')s.qty[k]++;
    if(op==='pay'){s.total=addTotal(s.qty);s.done=s.qty.reduce((a,b)=>a+b);s.qty.fill(0);s.view='done';return 'back/'}
  }
});
