const fieldNotes=[
  ['Alpine','山谷醒来的时候','多洛米蒂','05:40',0,'第一道光越过山脊，落在最远的一座岩壁上。松林还浸在蓝色里，脚下小路的水汽沾湿了鞋面。','往回走时我们特意绕过木桥，等一阵风把雾吹散。对面的山屋开了窗，玻璃正好映出身后的整片雪峰。'],
  ['Riviera','一艘白帆的距离','地中海岸','12:20',1,'从码头到旧城有两条路。靠近水面的那条更长，沿途却可以看见远处的小船怎样跟着风改变方向。','午后，松树的影子慢慢靠上橙色的屋墙。我们把买来的柠檬搁在窗沿上，开始画那条总也画不完的海岸线。'],
  ['Terra','拱门之间的光','沙漠之城','16:50',2,'正午时分，地面只剩下两种颜色。浅色的墙把热浪挡在门外，门里是长长的阴影和一方小小的水池。','等到门口的光斑移到台阶的另一端，我们再出发。从巷尾向回看，所有的拱门刚好叠成一道细线。'],
  ['Verdant','沿着茶山的等高线','江南丘陵','07:15',3,'沿着坡道向上，浅绿的新叶从脚边一层层铺开。这里没有路标，只有一棵树替每天清晨的步行标记终点。','村里的第一班车从山脚下开过，风把轻微的引擎声带到坡顶。我们在树下坐了很久，等阳光填满最后一条沟壑。'],
  ['Still','借一扇窗看庭院','京都北山','09:10',12,'旅馆的客厅没有挂画。整面墙只开了一扇低窗，雨打在屋檐上，苔藓把窗外的石头连成一片。','主人端来一小壶焙茶。注水的时候，窗边那道折在地板上的光缓缓退了几寸。'],
  ['Afterglow','雨停之后再出发','上海街角','19:05',14,'马路刚被晚雨洗过，红色的灯光落到单车的车轮上。每一次转弯，车影都会在积水里停留一小会儿。','沿着骑楼往前走，是一家只在晚上开门的面馆。等到最后一班电车经过，巷子又恢复了原来的颜色。']
];
product('journal',{
  create:()=>({i:0,reading:false,saved:[],shelf:false}),
  render(s,item){
    const [en,title,place,time,image,intro,body]=fieldNotes[s.i],booked=s.saved.includes(s.i);
    const header=headbar('Fieldnotes.','Compass',control('shelf','',ic('Bookmark')+' 收藏 · '+s.saved.length,'pd-plain','查看收藏的文章',s.shelf),'旅行手记');
    if(s.shelf)return header+`<div class="pd-between"><h3>收藏的文章</h3>${control('shelf','',ic('ArrowLeft')+' 返回杂志','pd-plain')}</div>`+(s.saved.length?s.saved.map(i=>control('page',i,artwork(fieldNotes[i][4])+'<b>'+fieldNotes[i][1]+'</b>'+ic('ArrowRight'),'pd-saved')).join(''):'<div class="pd-empty">'+ic('Bookmark')+'<p>阅读时点一下书签，就可以在这里找到文章。</p></div>');
    return header+`<div class="pd-journal ${s.reading?'is-reading':''}">
      <div class="pd-story">
        <div class="pd-eyebrow">Nº ${padNumber(s.i+1)}　/　${place} · ${time}</div>
        <h2>${en}</h2><h3>${title}</h3>
        <p>${intro}</p>${s.reading?'<p>'+body+'</p>':''}
        <div class="pd-row">${control('read','',s.reading?ic('ArrowLeft')+' 收起正文':'继续阅读 '+ic('ArrowUpRight'),'pd-primary')}
        ${glyphKey('save','', 'Bookmark',booked?'取消收藏文章':'收藏文章',booked)}</div>
      </div>
      ${artwork(image,'pd-art',true)}
    </div>
    <div class="pd-between pd-issues">
      ${glyphKey('flip',-1,'ArrowLeft','上一篇')}
      <div class="pd-row">${fieldNotes.map((v,i)=>control('page',i,padNumber(i+1),'','阅读'+v[1],i===s.i)).join('')}</div>
      ${glyphKey('flip',1,'ArrowRight','下一篇')}
    </div>`;
  },
  act(s,op,k){
    if(op==='shelf')s.shelf=!s.shelf;
    if(op==='save')toggleIn(s.saved,s.i);
    if(op==='read')s.reading=!s.reading;
    if(op==='page'||op==='flip'){
      s.i=op==='page'?+k:(s.i+(+k)+fieldNotes.length)%fieldNotes.length;
      s.reading=false;s.shelf=false;
    }
  }
});
const readerBooks=[
  ['山间来信','闻山','随笔',0,[0,3,4]],
  ['风的颜色','陈夏','旅行',1,[1,2,3]],
  ['夜行手记','周枝','城市',14,[5,4,2]],
  ['庭院小景','白榆','建筑',12,[4,2,0]]
];
product('books',{
  create:()=>({book:-1,at:[0,0,0,0],marks:[-1,-1,-1,-1],size:18,filter:0}),
  render(s){
    const i=s.book,book=readerBooks[i];
    if(!book)return headbar('拾页','BookOpen',tabs('filter',['全部','有书签'],s.filter,'书架筛选'))+
      `<div class="pd-between"><h2>我的书架</h2><small>${s.filter?s.marks.filter(n=>n>=0).length:4} 本</small></div>`+
      (s.filter&&s.marks.every(n=>n<0)?'<div class="pd-empty">'+ic('BookOpen')+'<p>阅读时添加书签，从这里回到上次标记的章节。</p>'+control('filter',0,'浏览全部','pd-primary')+'</div>':
      '<div class="pd-shelf">'+readerBooks.map(([title,author,kind,image],n)=>s.filter&&s.marks[n]<0?'':control('book',n,
      `<span class="pd-cover">${artwork(image)}<strong>${title}</strong><small>${author}</small>${s.marks[n]>=0?ic('Bookmark','filled'):''}</span><b>${title}</b><small>${kind} · ${s.filter?'书签': '第'} ${(s.filter?s.marks[n]:s.at[n])+1} 章</small>`,'pd-volume')).join('')+'</div>');
    const n=s.at[i],copy=fieldNotes[book[4][n]],marked=s.marks[i]===n;
    return headbar(book[0],'BookOpen',control('back','','返回书架','pd-plain')+glyphKey('mark','','Bookmark',marked?'移除书签':'标记本章',marked))+
      `<div class="pd-reader" style="font-size:${s.size}px"><small>${book[1]}　/　第 ${n+1} 章</small><h3>${copy[1]}</h3><p>${copy[5]}</p><p>${copy[6]}</p></div>
      <div class="pd-between pd-readbar">${control('chapter',n-1,ic('ChevronLeft')+'上章','pd-plain','',null,n===0)}${lockedStep('size',s.size,15,25,'字号')}${control('chapter',n+1,'下章'+ic('ChevronRight'),'pd-plain','',null,n===2)}</div>`;
  },
  act(s,op,k){
    if(op==='book'){s.book=+k;if(s.filter)s.at[s.book]=s.marks[s.book]}
    if(op==='back')s.book=-1;
    if(op==='mark')s.marks[s.book]=s.marks[s.book]===s.at[s.book]?-1:s.at[s.book];
    if(op==='chapter')s.at[s.book]=+k;
    if(op==='size')s.size=+k;
    if(op==='filter')s.filter=+k;
  }
});
const exhibitions=[
  ['03.28','SAT','Form','形与形之间','平面设计展','A 厅',68],
  ['04.12','SUN','Sound','听见色彩','声音装置展','B 厅',88],
  ['05.16','SAT','Paper','一张纸的旅行','独立出版展','长廊',48]
];
const ticketTimes=['10:30','14:00','16:30'];
function showPoster(n){
  return `<div class="pd-poster art-${n}"><div class="pd-between"><span>STUDIO　/　0${n+1}</span><span>${exhibitions[n][0]}</span></div>
    <div class="pd-print-shape">${fills(6,i=>'<i style="--n:'+i+'"></i>')}</div>
    <strong>${exhibitions[n][2]}<em>.</em></strong></div>`;
}
product('tickets',{
  create:()=>({show:0,time:1,count:1,reservation:null}),
  render(s){
    const [date,day,,title,kind,hall,price]=exhibitions[s.show],ticket=s.reservation;
    return headbar('PAPER HALL','Ticket',tabs('show',exhibitions.map(x=>x[4].replace('设计','').replace('独立','')),s.show,'展览'))+
    `<div class="pd-tickets">${showPoster(s.show)}
     <div class="pd-stack">
     <span class="pd-eyebrow">${day} · ${date}　/　${hall}</span><h2>${title}</h2>
     ${ticket?`<div class="pd-box pd-stub" role="status"><b>${ic('CircleCheck')} 已生成体验票</b><p>${ticketTimes[ticket.time]} 入场 · ${ticket.count} 人　/　¥${ticket.count*price}</p><div></div><small>NO. ${date.replace('.','')}${ticket.time+1}0${ticket.count}　·　仅供演示</small></div>${control('edit','','修改预约','pd-plain')}`:
     `<div><small>选择入场时间</small>${tabs('time',ticketTimes,s.time,'入场时间')}</div>
     <div class="pd-between"><b>¥${price} / 人</b>${lockedStep('count',s.count,1,6,'人数')}</div>
     ${control('reserve','','模拟预约 · ¥'+price*s.count+ic('ArrowUpRight'),'pd-primary')}`}
     </div></div>`;
  },
  act(s,op,k){
    if(op==='show'){s.show=+k;s.reservation=null}
    if(op==='time')s.time=+k;
    if(op==='count')s.count=+k;
    if(op==='reserve'){s.reservation={time:s.time,count:s.count};return 'edit/'}
    if(op==='edit'){s.reservation=null;return 'reserve/'}
  }
});
