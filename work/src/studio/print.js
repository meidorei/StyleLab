const fieldNotes=[
  ['Alpine','山谷醒来的时候','多洛米蒂','05:40',0,'第一道光越过山脊，落在最远的一座岩壁上。松林还浸在蓝色里，脚下小路的水汽沾湿了鞋面。','往回走时我们特意绕过木桥，等一阵风把雾吹散。对面的山屋开了窗，玻璃正好映出身后的整片雪峰。'],
  ['Riviera','一艘白帆的距离','地中海岸','12:20',1,'从码头到旧城有两条路。靠近水面的那条更长，沿途却可以看见远处的小船怎样跟着风改变方向。','午后，松树的影子慢慢靠上橙色的屋墙。我们把买来的柠檬搁在窗沿上，开始画那条总也画不完的海岸线。'],
  ['Terra','拱门之间的光','沙漠之城','16:50',2,'正午时分，地面只剩下两种颜色。浅色的墙把热浪挡在门外，门里是长长的阴影和一方小小的水池。','等到门口的光斑移到台阶的另一端，我们再出发。从巷尾向回看，所有的拱门刚好叠成一道细线。'],
  ['Verdant','沿着茶山的等高线','江南丘陵','07:15',3,'沿着坡道向上，浅绿的新叶从脚边一层层铺开。这里没有路标，只有一棵树替每天清晨的步行标记终点。','村里的第一班车从山脚下开过，风把轻微的引擎声带到坡顶。我们在树下坐了很久，等阳光填满最后一条沟壑。'],
  ['Still','借一扇窗看庭院','京都北山','09:10',12,'旅馆的客厅没有挂画。整面墙只开了一扇低窗，雨打在屋檐上，苔藓把窗外的石头连成一片。','主人端来一小壶焙茶。注水的时候，窗边那道折在地板上的光缓缓退了几寸。'],
  ['Afterglow','雨停之后再出发','上海街角','19:05',14,'马路刚被晚雨洗过，红色的灯光落到单车的车轮上。每一次转弯，车影都会在积水里停留一小会儿。','沿着骑楼往前走，是一家只在晚上开门的面馆。等到最后一班电车经过，巷子又恢复了原来的颜色。']
];
const journalCaptions=[
  '山脊上的第一束光','松荫下的港湾','拱门投下的影子','雾中的茶垄','雨后的一方庭院','夜雨与车灯'
];
const journalQuotes=[
  '山屋的窗户，正好装下整片雪峰。','一张还没有画完的海岸线。','转过巷口，拱门叠成一道细线。',
  '那棵树是每次清晨散步的终点。','这一扇窗，替代了客厅里所有的画。','我们跟着最后一班电车走了两站路。'
];
const journalDetails=[
  '山路旁有一只铁皮牛铃，半埋在草里。有人把它挂回栅栏上，我们走出很远，还能听见它和身后的脚步一前一后地响。',
  '在一个背风的拐角，卖旧书的老人把书摊推到阳光下。翻开一本航海图集，纸上有一道折痕，从我们站的地方一直通到岛上。',
  '我用手背碰了碰铜门环，又很快缩回来。门后传来水声，一个小男孩正拿着半只瓢，耐心地给池边的薄荷浇水。',
  '采茶人提起竹篮给我们看。篮底垫着一块蓝布，上面是天亮以来摘到的第一把芽。她指了指坡顶，说那里的叶子要晚两天才好。',
  '坐到靠窗的蒲团上，才看见石头边沿积了一小汪雨水。一片枫叶落下来，水面上的屋檐被揉成几道细纹。',
  '我在报亭下躲过最后一阵雨。报摊上那张透明薄膜被风吹得鼓起来，透过它看对面红绿灯，颜色晃成了一团。'
];
const kyotoWalk=[
 [12,'北山庭院','09:20','借一扇窗看庭院','廊下，光在移动',
  '旅馆的客厅没有挂画。整面拉门退进墙里，柱子与屋檐刚好框住一方庭院。坐到靠窗的蒲团上，才发现石头之间还有一条细窄的水路。',
  '等茶凉了，苔藓上的亮斑也挪到了廊下。庭师把落叶扫到院角，只留下石灯旁的两片。没有别的客人来，我们多坐了一刻钟。',
  '从木廊看枯山水，靠左侧坐能看到藏在石隙间的水路。入内需脱鞋。','40 分钟'],
 [3,'山间茶室','11:30','一盏茶的时间','沿着茶山的等高线',
  '一排茶树的尽头是下一排的起点。我们沿小路向上，茶室低矮的屋顶从树梢露出来。门上的铜铃只响了一声，主人就推开了窗。',
  '第一泡茶盛在白瓷的小杯子里。喝过第二泡，才听出窗外那些细碎的声响，是采茶人把新叶放进了背篓。回程顺着山脊走，风从背后赶来。',
  '从北侧的石阶上山，经过茶园后沿木栅走到茶室。靠窗座位能看到整片山坡。','60 分钟'],
 [14,'雨后小巷','17:00','暮色里的街巷','倒影从脚下经过',
  '雨停了，街上的人还撑着伞。店家掀开半幅帘子，灯光照出门前的一小块干地。我们把地图收进口袋，跟着一辆送花的单车拐进小巷。',
  '湿漉漉的石板上，每间小店都多了一扇窗。车轮压过水洼，橙色的招牌碎成几片，等波纹散尽，又能读出店名。巷尾，末班车刚刚亮灯。',
  '从市集南口步行到河岸。傍晚沿屋檐内侧慢走，留意雨后路面的倒影。','30 分钟']
];
// Two pages at each stop. The gallery rotates from the morning spread.
const kyotoPages=[
  [2,0,'Dusk','17:00','灯光照亮檐下的一小块干地。'],
  [0,1,'Shade','09:40','茶凉时，苔藓上的光斑也移到了廊下。'],
  [1,1,'Leaf','12:00','风从背后赶来。'],
  [2,1,'Rain','17:20','橙色的招牌碎成几片，又在水中合上。'],
  [0,0,'Still','09:20','整面拉门退进墙里。'],
  [1,0,'Tea','11:30','山间茶室的屋顶露了出来。']
];
function journalIssue(kyoto){
  if(!kyoto)return {fieldNotes,journalQuotes,journalCaptions,journalDetails,journalLenses};
  return {
    fieldNotes:kyotoPages.map(([i,page,name,time])=>{
      const [photo,place,,title,caption,first,last]=kyotoWalk[i];
      return [name,page?caption:title,place,time,photo,first,last];
    }),
    journalQuotes:kyotoPages.map(row=>row[4]),
    journalCaptions:kyotoPages.map(([i])=>kyotoWalk[i][4]),
    journalDetails:kyotoPages.map(([i])=>kyotoWalk[i][7]),
    journalLenses:kyotoPages.map(([i])=>journalLenses[[4,3,5][i]])
  };
}
function savedArticles(s,{fieldNotes,journalQuotes}){
  const filled=s.saved.length>0,picks=filled?[...s.saved].reverse():[s.i];
  const title=filled?s.saved.length+' 篇':'本期选读';
  const entries=picks.map(i=>{
    const [en,name,place,time,image]=fieldNotes[i];
    const meta=`<span class="pd-index-text">
      <small>Nº ${padNumber(i+1)}　${place} · ${time}</small>
      <i>${en}</i><b>${name}</b>
      <span>“${journalQuotes[i]}”</span>
      <em>${s.opened.includes(i)?'重读全文':'阅读全文'} ${ic('ArrowUpRight')}</em>
    </span>`;
    return `<div class="pd-clipping">
      ${control('page',i,scenePhoto(image,'pd-art')+meta,'pd-saved','阅读全文，'+name)}
      ${glyphKey('pick',i,'Bookmark',(filled?'取消收藏':'收藏')+name,filled)}
    </div>`;
  }).join('');
  const readNext=fieldNotes.map((v,i)=>(s.i+i+1)%fieldNotes.length).find(i=>!picks.includes(i));
  return `<div class="pd-between pd-index-head"><h3>收藏的文章</h3><small>${title}</small></div>
    <div class="pd-index${picks.length===1?' is-featured':''}">
      ${filled?'':'<p>还没有收藏。可以先读这篇，也可以点书签把它留在这里。</p>'}
      ${entries}
    </div>
    ${readNext===undefined?'':control('page',readNext,'<small>同刊推荐</small><b>'+fieldNotes[readNext][1]+'</b><span>'+fieldNotes[readNext][2]+'</span>'+ic('ArrowRight'),'pd-next-note')}`;
}
// Coordinates are percentages of a single 3:2 photo in the offline image sheet.
const journalLenses=[
  [['雪峰',69,23,2.6,'晨光只照亮了山脊朝东的一面。'],['雾海',38,78,2.5,'蓝色的山谷里，雾从松林间慢慢升起。']],
  [['白帆',31,28,3,'船尾留下两条细细的白线。'],['松荫',75,52,2.4,'松枝下的屋子，藏着一座面朝大海的阳台。']],
  [['门洞',30,73,2.1,'一道弧线把墙面分成了冷暖两半。'],['转角',62,55,2.4,'斜墙尽头的蓝天只剩一只尖角。']],
  [['坡顶',81,35,1.58,'茶垄绕过树干，沿着山势向下铺开。'],['小径',55,69,2.8,'一条土色的小路，在新叶间拐了两道弯。']],
  [['茶席',38,78,2.4,'茶桌一半在光里，一半还留在屋檐下。'],['庭石',78,55,2.45,'从窗边望出去，石头连起了两片绿荫。']],
  [['单车',46,56,1.95,'轮子刚好穿过红灯在地面的倒影。'],['伞影',79,48,2.45,'人们沿着街角走远，雨伞的边沿还带着光。']]
];
function journalPhoto(s,{fieldNotes,journalLenses,journalCaptions}){
  const i=s.photoAt,[en,title,place,time,image]=fieldNotes[i],views=journalLenses[i];
  const [,x,y,scale,note]=views[s.lens-1]||['',50,50,1,journalCaptions[i]];
  const shift=v=>Math.max((1-scale)*25,Math.min((scale-1)*25,(50-v)*scale/2));
  const frames=fieldNotes.map(([,,where,,art],j)=>control('frame',j,scenePhoto(art),'','查看'+where+'的照片',i===j)).join('');
  return `<figure class="pd-photo pd-contact">
    <div class="pd-between"><h3>${en}</h3>${control('photo','',ic('Minimize2')+' 返回文章','pd-plain')}</div>
    <div class="journal-lens" style="--dx:${shift(x)}%;--dy:${shift(y)}%;--zoom:${scale*1.012}">${scenePhoto(image,'pd-art',true)}</div>
    <figcaption>
      <span>Fig. ${padNumber(i+1)}　${place} · ${time}</span>
      ${tabs('lens',['全景',...views.map(v=>v[0])],s.lens,'查看照片细节')}
      <span aria-live="polite">${note}</span>
    </figcaption>
    <div class="journal-frames" role="group" aria-label="本期照片">${frames}</div>
    ${i===s.i?'':control('feature',i,'<small>阅读全文</small><b>'+title+'</b>'+ic('ArrowRight'),'pd-next-note')}
  </figure>`;
}
function journalTurn(s,d,fieldNotes){
  const [en,title,place]=fieldNotes[(s.i+d+fieldNotes.length)%fieldNotes.length];
  const anchor=`<span>${place}</span>`;
  return control('flip',d,d<0?ic('ArrowLeft')+anchor:anchor+ic('ArrowRight'),'journal-turn',(d<0?'上一篇':'下一篇')+'，'+title+' '+en);
}
function journalLinks(s,item){
  if(item.id==='pinterest'&&!s.reading){
    const tiles=fieldNotes.map(([name,title,place,,image],i)=>
      control('feature',i,scenePhoto(image)+'<b>'+place+'</b><small>'+title+'</small>','',title+'，阅读全文',s.i===i)).join('');
    return `<section class="journal-pins"><h3>本期影集</h3><div>${tiles}</div></section>`;
  }
  return '';
}
product('journal',{
  create:()=>({i:0,reading:false,press:0,saved:[],shelf:false,photo:false,photoAt:0,lens:0,opened:[]}),
  render(s,item){
    const issue=journalIssue(s.kyoto),{fieldNotes,journalDetails,journalQuotes,journalCaptions}=issue;
    const [en,title,place,time,image,intro,body]=fieldNotes[s.i],booked=s.saved.includes(s.i);
    const header=headbar('Fieldnotes.','Compass',control('shelf','',s.shelf?ic('ArrowLeft')+' 返回杂志':ic('Bookmark')+' 收藏 · '+s.saved.length,'pd-plain',s.shelf?'返回杂志':'查看收藏的文章'),item.id==='minimal'&&!s.shelf&&!s.photo?'':'旅行手记 · 第 06 期');
    if(s.shelf)return header+savedArticles(s,issue);
    if(s.photo)return header+journalPhoto(s,issue);
    const proof=studyItem?.id==='risograph';
    const edition=proof?tabs('proof',['叠印','蓝版','红版','原图'],s.press,'摄影印色','journal-tones'):'';
    return header+`<div class="pd-journal ${s.reading?'is-reading':''}" data-print="${proof?s.press:0}">
      <div class="pd-story">
        <div class="pd-eyebrow">Nº ${padNumber(s.i+1)}　/　${place} · ${time}</div>
        <h2>${en}</h2><h3>${title}</h3>${edition}
        <p>${intro}</p>${s.reading?'<p>'+journalDetails[s.i]+'</p><p>'+body+'</p>':''}
        ${s.reading?'<blockquote>'+journalSeal(s.i)+'<span>“'+journalQuotes[s.i]+'”</span></blockquote>':''}
        <div class="pd-row">${control('read','',s.reading?ic('ArrowLeft')+' 收起正文':'继续阅读 '+ic('ArrowUpRight'),s.reading?'pd-plain':'pd-primary')}
        ${s.reading?control('save','',ic('Bookmark',booked?'filled':'')+(booked?'已收藏':'收藏'),'journal-save pd-plain',booked?'取消收藏文章':'收藏文章',booked):glyphKey('save','','Bookmark',booked?'取消收藏文章':'收藏文章',booked)}
        ${s.reading?glyphKey('quote','','Copy','复制引文和出处'):''}</div>
      </div>
      <figure class="pd-photo">
        ${control('photo','',scenePhoto(image,'pd-art',true)+'<span>'+ic('Maximize2')+'</span>','pd-enlarge','查看照片，'+journalCaptions[s.i])}
        <figcaption><span>${journalCaptions[s.i]}</span><span>Fig. ${padNumber(s.i+1)}</span></figcaption>
      </figure>
    </div>
    ${journalLinks(s,item)}
    ${item.id==='minimal'?'<small class="journal-issue">旅行手记　/　第 06 期</small>':''}
    <div class="pd-between pd-issues">
      ${journalTurn(s,-1,fieldNotes)}
      <div class="pd-row">${fieldNotes.map((v,i)=>control('page',i,padNumber(i+1),s.saved.includes(i)?'is-kept':'','阅读'+v[1]+(s.saved.includes(i)?'，已收藏':''),i===s.i)).join('')}</div>
      ${journalTurn(s,1,fieldNotes)}
    </div>`;
  },
  act(s,op,k){
    if(op==='proof')s.press=+k;
    if(op==='shelf'){s.shelf=!s.shelf;s.photo=false}
    if(op==='photo'){s.photo=!s.photo;s.photoAt=s.i;s.lens=0}
    if(op==='frame'){s.photoAt=+k;s.lens=0}
    if(op==='lens')s.lens=+k;
    if(op==='quote'){
      const {fieldNotes,journalQuotes}=journalIssue(s.kyoto);
      const [,title,place,time]=fieldNotes[s.i];
      copyText('“'+journalQuotes[s.i]+'”\n——《'+title+'》 · '+place+' '+time+' · Fieldnotes 第 06 期','手记引文');
      return false;
    }
    if(op==='pick'){
      toggleIn(s.saved,+k);
      return 'pick/'+(s.saved.at(-1)??s.i);
    }
    if(op==='save')toggleIn(s.saved,s.i);
    if(op==='read'){
      s.reading=!s.reading;
      if(s.reading&&!s.opened.includes(s.i))s.opened.push(s.i);
    }
    if(op==='page'||op==='flip'||op==='feature'){
      s.i=op==='flip'?(s.i+(+k)+fieldNotes.length)%fieldNotes.length:+k;
      s.reading=s.reading||s.shelf||op==='feature';s.shelf=s.photo=false;
      if(s.reading&&!s.opened.includes(s.i))s.opened.push(s.i);
      if(s.reading)return 'read/';
    }
  }
});
const readerBooks=[
  ['山间来信','闻山','随笔',0],
  ['风的颜色','陈夏','旅行',1],
  ['夜行手记','周枝','城市',14],
  ['庭院小景','白榆','建筑',12]
];
const bookChapters=[
  [
    ['雪线以下','我从山下的小邮局买来一叠信纸。店员说，每天十点会有一辆绿车来取信，过了这个点，就得把想说的话多留一夜。','柜台上有一本硬皮簿，记着这条路上的天气。翻到最早那一页，厚厚的雪把车拦在了山下，有人用铅笔在旁边添了一行小字，说邮差是踩着滑雪板来的。','今天没有赶上车。松林里下了一场短促的雨，我在信纸背面画下雨停后露出来的山峰，打算明天再寄给你。'],
    ['木桥的声音','木桥上有两块颜色更深的板子。每当有人从上面走过，坐在厨房里的人就知道，客人离家门口只剩十来步。','午后我借了一把扫帚清理落叶，才知道板子下面有一小截是悬空的。屋主说每年都要换几根朽木，唯独这两块，来修桥的人总是绕过去。','我沿着溪水走到桥的另一头，回过身，试着听自己来时的动静。水声这么响，那两块木板却依旧清楚得像晚餐前的铃声。'],
    ['最后一封信','临走的那天，屋主让我选一张明信片。我挑的那张拍在冬天，白茫茫一片，只有屋角下半截褪色的红门。','我向他借了一支笔。他递来的还是第一晚登记住址时那一支，笔帽上有两排细小的牙印。明信片只够写三行字，最后一行我留给了返程的车次。','现在我坐在车里，正从那扇门前经过。春天把屋子的轮廓都藏进了绿叶里，门还是原来那种红。']
  ],[
    ['白帆','码头上的帆还没有张开。摊主用两个贝壳压住桌布，另一个角不时被风翻起来，露出木板上的旧漆。','岸边有个孩子在学打结。先用拇指绕出一个不大不小的圈，另一头的绳子再从圈里钻出来。他把绳头抛给我，让我站在石阶上试一试风有多大。','船离开岸边的时候，我才看清帆上缝着一只蓝鸟。转过防波堤，白帆和白墙连成一片，只剩那只鸟在屋顶上滑行。'],
    ['橙色长街','地图上这条街很短，真正走起来却花了半个下午。每经过一道拱门，眼前的橙色就会变一点，像把颜料一遍遍调稀。','街心有一家修伞的小铺。师傅把新糊好的白伞撑在门边晾晒。风从狭窄的街口灌进来，几柄伞轻轻地转动，伞面朝向哪一面墙，就染上哪一种橙。','黄昏时，孩子们把球踢进巷子。皮球一路弹跳，一半被照得透亮，一半裹在阴影里。'],
    ['绿浪','列车穿过茶园，窗外的绿有时是深的，有时是浅的。仔细看，才知道是风把一整排叶片翻到了背面。','坐我对面的姑娘把脸贴在玻璃上，说她小时候就住在这片茶园后面。每次听见汽笛，她就跑上坡顶去数车厢。今天她也数了一回，只是从车里往外数。','在小站下车，我买了一杯今年的新茶。杯子捧在手心里，那片起伏的山坡，忽然有了气味。']
  ],[
    ['末班电车','十一点零七分，站台旁的花店还亮着灯。店主把几束向日葵搬到门里，空出来的地方刚好够两个人并肩躲雨。','另一个人的鞋子已经湿透。他把鞋跟提起来，轮流倒掉里面的水。我替他扶了一会儿伞，他低头说了句谢谢，又把手里那份干燥的晚报分了一半给我。','车进站了。我们从同一片屋檐下跑出来，一个向前门，一个向后门。玻璃上两道斜斜的水痕在转弯时交到一起。'],
    ['夜班窗口','老街只剩一扇售面的小窗。坐下后看不见厨师的脸，只看得见卷起的袖子，还有从汤锅上方掠过的长筷。','窗台上整齐地码着一摞蓝边碗。每过几分钟，街对面就有一辆货车慢慢倒进仓库。车灯从窗沿扫过去，蓝边在墙上一道接一道地亮起来。','吃完面，我把碗推回窗口。一声清脆的碰响过后，里面递出一杯温水。整个晚上，我们没有说第二句话。'],
    ['清晨四点','天将亮的时候，路口最先醒来的是报亭。卷帘升到一半，送报的人已经把捆好的报纸从缝隙推了进去。','报亭里的人戴上眼镜，先看最下面那一栏天气预报。过了一会儿，他从门后提出一桶水，浇了浇铁架上的两盆薄荷。我把收了一夜的伞也撑开晾在旁边。','我在河边坐到路灯熄灭。看惯了霓虹，才发现桥栏刷的是浅蓝色，和河面上第一缕天光几乎一样。']
  ],[
    ['框景','这间屋子里最费心的地方，是南墙上那扇很低的窗。站着看只能见到一角屋檐，等人坐下，庭院里的石头和苔藓才一同出现。','我试着把坐垫往左挪了半尺。枫树的主干从边框外探进来，远处的石灯反而消失了。沿墙并排铺开的三张席子，原来各自对着一幅不同的画。','窗框的下沿与坐垫之间，恰好留出搁一张茶几的高度。端起杯子，手不会挡住远处那一小片光。'],
    ['廊下','从书房到正屋，直走不过十步。旧宅偏偏把廊子绕到院子的另一边，让人先经过一株枇杷，再看见门。','廊子转弯处的两根柱子没有排在一条直线上。我拿脚步量了量，外侧宽出小半步，恰好能容一个端着托盘的人侧身让过迎面而来的客人。','雨天最能明白这条路的用处。屋檐把雨水送进石槽，沿途一阵密、一阵疏，脚下始终是干的。'],
    ['一方天光','院墙很高。太阳每天下午翻过墙头，照到白灰抹成的北墙上，把一块温柔的亮色送回室内。','修墙时，屋主请师傅留下最后一层抹灰的刀痕。清早看去几乎察觉不到。等到斜光一到，细小的凸起各自有了影子，白墙便有了织物一般的纹理。','木匠在这里做了一张窄书桌。桌上没有直射的光，翻开一本书，纸页的颜色从午后到傍晚慢慢变暖。']
  ]
];
// The binding follows the selected edition, independent of the reader's current place.
const bookBindings={
  light:'glass liquid vision arc aero frost mica foil aura mesh stripe',
  print:'pop dot print bold block loud iso acid',
  figure:'swiss bauhaus carbon industrial editor',
  window:'clay soft toy bento flat round weui bubble',
  console:'terminal hud engine neon blue',
  sound:'tape rack chrome vinyl retro',
  field:'leaf warm japan wash nouveau lux',
  cinema:'stage night noir reel tiles stories',
  notes:'sketch script notebook',
  wave:'synth poly pixel',
  type:'press mono clean article line'
};
function bookBinding(item){
  if(['paper','ink','academic','china','contrast','nordic','vintage','japan-edit','craft','artdeco','steam'].includes(item.id))return 'special';
  return Object.keys(bookBindings).find(key=>bookBindings[key].split(' ').includes(item.design.treatment))||'modern';
}
function bookCover(s,n,binding){
  const [title,author,,image]=readerBooks[n];
  const flag=s.marks[n].length?' <span class="book-ribbon" aria-hidden="true"></span>':'';
  return `<span class="pd-cover${n%2?' cover-reverse':''}" data-jacket="${binding}" data-volume="${padNumber(n+1)}">${scenePhoto(image)}<strong>${title}</strong><small>${author}</small>${flag}</span>`;
}
function bookEntry(s,n,binding,bookmark=null){
  const [title,author,kind]=readerBooks[n],at=bookmark?.chapter??s.at[n];
  const chapters=bookChapters[n],[chapter,...copy]=chapters[at],read=s.opened.includes(n),done=s.finished.includes(n);
  const state=done?'已读完':read?'读至第 '+(at+1)+' 章':kind+' · 全 '+chapters.length+' 章';
  const progress=chapters.map((_,i)=>`<i class="${done||read&&i<=at?'lit':''}"></i>`).join('');
  const label=bookmark?'从书签继续':s.last<0?'开始试读':'继续阅读';
  const info=s.filter?`<span class="pd-book-ref">
    <small>${kind}　/　${bookmark?'第 '+(bookmark.para+1)+' 段':'全 '+chapters.length+' 章'}</small><b><i>第 ${at+1} 章</i>${chapter}</b>
    <span>${copy[bookmark?.para??0]}</span><em>${label} ${ic('ArrowRight')}</em>
    </span>`:`<b>${chapter}</b><small>${done?ic('Check'):''}${state}</small><span class="pd-book-progress" aria-hidden="true">${progress}</span>`;
  const older=bookmark&&bookmark!==s.marks[n][0];
  return control(older?'reopen':s.filter&&!bookmark?'resume':'book',older?n+'-'+at:n,bookCover(s,n,binding)+info,'pd-volume',
    '阅读'+title+'，'+author+'，第 '+(at+1)+' 章，'+chapter+(bookmark?'，第 '+(bookmark.para+1)+' 段':'')+(done?'，已读完':''));
}
function chapterIndex(s){
  const i=s.book,at=s.at[i];
  return `<div class="pd-contents" role="group" aria-label="章节目录">${bookChapters[i].map(([title],n)=>{
    const mark=s.marks[i].some(note=>note.chapter===n);
    return control('goto',n,`<b>${mark?ic('Bookmark','filled'):padNumber(n+1)}</b> <span>${title}</span>`,'','第 '+(n+1)+' 章 '+title+(mark?'，已标记':''),n===at);
  }).join('')}</div>`;
}
function bookShelf(s,binding){
  const last=readerBooks[s.last],n=last?s.last:0;
  const count=s.filter?s.marks.filter(notes=>notes.length).length:readerBooks.length;
  const total=s.marks.reduce((sum,notes)=>sum+notes.length,0);
  const status=s.filter?'已标记 '+count+' 本'+(total>count?' · '+total+' 处':''):s.finished.length?'读完 '+s.finished.length+' / '+count+' 本':count+' 本';
  const library=currentStyle().id;
  const header=headbar(({academic:'夜读室',china:'拾页 · 藏书',contrast:'拾页'})[library]||'拾页','BookOpen',tabs('filter',['全部','有书签'],s.filter,'书架筛选'))+
    `<div class="pd-between pd-books-heading"><h2>${s.filter?'我的书签':'我的书架'}</h2><small>${status}</small></div>`;
  if(!count)return header+`<div class="pd-first-book">
    <p>${ic('Bookmark')} 阅读时点亮书签，摘录喜欢的段落。</p>
    <div class="pd-shelf has-bookmarks">${bookEntry(s,n,binding)}</div></div>`;
  const volumes=`<div class="pd-shelf${s.filter?' has-bookmarks':''}">${readerBooks.map((book,i)=>s.filter?s.marks[i].map(mark=>bookEntry(s,i,binding,mark)).join(''):bookEntry(s,i,binding)).join('')}</div>`;
  if(studyItem&&!s.filter&&['academic','china'].includes(library)){
    const index=last?n:library==='china'?3:0,at=s.at[index];
    const volume=readerBooks[index],chapter=bookChapters[index][at];
    const mark=s.marks[index].find(v=>v.chapter===at);
    const others=readerBooks.map(([name,author],j)=>j===index?'':control('book',j,'<b>'+name+'</b> <small>'+author+'</small>','spine-link')).join('');
    return header+`<section class="reading-desk">
      <div class="desk-volume">${bookEntry(s,index,binding)}</div>
      <article><small>${volume[1]}　／　第 ${at+1} 章</small>
       <h3>${chapter[0]}</h3><p>${mark?'<mark>'+chapter[mark.para+1]+'</mark>':chapter[1]}</p>
       ${control(last?'resume':'book',index,(last?'继续阅读':'展开此卷')+ic('ArrowRight'),'desk-read')}</article>
      <div class="desk-spines">${others}</div></section>`;
  }
  if(!s.filter&&!last&&library==='china'){
    const index=3;
    return header+'<div class="seal-pick">'+bookEntry(s,index,binding)+'<div><small>首卷　/　庭院</small><h3>'+bookChapters[index][0][0]+'</h3><p>'+chapterExcerpt(bookChapters[index][0])+'</p>'+control('book',index,'展开此卷 '+ic('ArrowRight'),'pd-plain')+'</div></div>'+
      '<div class="pd-shelf more-volumes">'+readerBooks.slice(0,3).map((_,i)=>bookEntry(s,i,binding)).join('')+'</div>';
  }
  if(s.filter||!last)return header+volumes;
  const heading=bookChapters[n][s.at[n]][0];
  const label=s.finished.includes(n)&&s.at[n]===bookChapters[n].length-1?'重读终章':'继续阅读';
  return header+volumes+control('resume',n,ic('BookOpen')+'<span><b>'+label+'</b><span>'+last[0]+' · '+heading+'</span></span>'+ic('ArrowRight'),'pd-resume');
}
function chapterExcerpt(chapter){
  const last=chapter.at(-1);
  const part=last.slice(last.lastIndexOf('。',last.length-2)+1);
  return part.length>=16?part:last;
}
function bookExcerpt(s){
  const i=s.book,chapters=bookChapters[i],at=s.at[i];
  const mark=s.end?s.marks[i][0]:s.marks[i].find(note=>note.chapter===at);
  const index=mark?.chapter??at,chapter=chapters[index];
  return {index,chapter,mark,text:mark?chapter[mark.para+1]:chapterExcerpt(chapter)};
}
function bookEnd(s,binding){
  const n=s.book,chapters=bookChapters[n],{index,chapter:excerpt,mark,text}=bookExcerpt(s);
  const next=readerBooks.map((_,i)=>(n+i+1)%readerBooks.length).find(i=>!s.finished.includes(i));
  const first=mark&&index===0?'':control('goto',0,ic('BookOpen')+' 从头再读','pd-plain');
  const copy=control('excerpt','',ic('Copy')+' 复制摘录','pd-plain');
  const link=!mark?'':control('goto',index,ic('Bookmark','filled')+' 回看书签 · '+chapters[index][0],'pd-plain');
  return headbar('拾页','BookOpen',control('back','','返回书架','pd-plain'))+
    `<div class="pd-finish"><div class="pd-volume pd-binding">${bookCover(s,n,binding)}</div>
     <div class="pd-stack">
       <div class="pd-finish-status">${ic('CircleCheck')} 已读完 · 共 ${chapters.length} 章</div>
       <h3>${excerpt[0]}<small>第 ${index+1} 章摘录</small></h3>
       <blockquote>“${text}”</blockquote>
       <div class="pd-actions">${first}${copy}${link}</div>
     </div></div>`+
    (next===undefined?'':control('resume',next,'<small>下一本</small><b>'+readerBooks[next][0]+'</b><span>'+readerBooks[next][1]+'</span>'+ic('ArrowRight'),'pd-next-note'));
}
function leaveBook(s){
  if(s.book>=0){
    if(s.fromMark!=null)s.at[s.book]=s.fromMark;
    else s.last=s.book;
  }
  s.book=-1;s.end=false;s.fromMark=null;
}
function openBook(s,i,bookmark=null){
  leaveBook(s);
  s.book=i;
  if(!s.opened.includes(i))s.opened.push(i);
  if(bookmark){s.fromMark=s.at[i];s.at[i]=bookmark.chapter}
}
function excerptTools(copy,mark){
  const choices=copy.slice(1).map((body,i)=>control('passage',i,(i+1)+' 段','','摘录第 '+(i+1)+' 段',mark.para===i)).join('');
  return `<div class="pd-quote-tools" role="group" aria-label="书签摘录">
    <span>摘录</span>${choices}${control('copyMark','',ic('Copy')+'<span>复制</span>','','复制本段和出处')}
  </div>`;
}
product('books',{
  create:()=>({book:-1,last:-1,at:readerBooks.map(()=>0),marks:readerBooks.map(()=>[]),size:18,filter:0,opened:[],finished:[],fromMark:null,end:false}),
  render(s,item){
    const i=s.book,book=readerBooks[i];
    if(!book)return bookShelf(s,bookBinding(item));
    if(s.end)return bookEnd(s,bookBinding(item));
    const n=s.at[i],chapters=bookChapters[i],copy=chapters[n],marked=s.marks[i].find(note=>note.chapter===n);
    const mark=control('mark','',ic('Bookmark',marked?'filled':'')+'<span>'+(marked?'已标记':'书签')+'</span>','pd-plain pd-mark',marked?'移除本章书签':'标记本章',!!marked);
    const next=n===chapters.length-1?control('finish','','读完'+ic('Check'),'pd-primary'):
      control('chapter',n+1,'下章'+ic('ChevronRight'),'pd-plain');
    return headbar(book[0],'BookOpen',control('back','','返回书架','pd-plain')+mark)+chapterIndex(s)+
      `<article class="pd-reader" style="font-size:${s.size}px">
       <small>${book[1]}　/　${book[2]}　·　第 ${n+1} 章</small><h3>${copy[0]}</h3>
       ${marked?excerptTools(copy,marked):''}
       ${copy.slice(1).map((body,j)=>'<p>'+(marked?.para===j?'<mark>'+body+'</mark>':body)+'</p>').join('')}
       <div class="pd-folio" aria-label="第 ${n+1} 章，共 ${chapters.length} 章">${padNumber(n+1)} / ${padNumber(chapters.length)}</div>
      </article>
      <div class="pd-between pd-readbar">${control('chapter',n-1,ic('ChevronLeft')+'上章','pd-plain','',null,n===0)}
        <div class="pd-typesize"><small>字号</small>${lockedStep('size',s.size,15,25,'字号')}</div>
        ${next}</div>`;
  },
  act(s,op,k){
    if(op==='excerpt'||op==='copyMark'){
      const i=s.book,{chapter,text}=bookExcerpt(s);
      copyText('“'+text+'”\n——'+readerBooks[i][1]+'《'+readerBooks[i][0]+'》 · '+chapter[0],'书中摘录');
      return false;
    }
    if(op==='book'||op==='resume'||op==='reopen'){
      const [i,chapter]=String(k).split('-').map(Number);
      const mark=op==='reopen'?s.marks[i].find(note=>note.chapter===chapter):op==='book'&&s.filter?s.marks[i][0]:null;
      openBook(s,i,mark);
      return 'goto/'+s.at[i];
    }
    if(op==='back'){
      const i=s.book,at=s.at[i],mark=s.marks[i].findIndex(note=>note.chapter===at);
      leaveBook(s);
      if(s.filter&&mark>0)return 'reopen/'+i+'-'+at;
      return s.filter&&!s.marks[i].length?'filter/1':'book/'+i;
    }
    if(op==='finish'){
      if(!s.finished.includes(s.book))s.finished.push(s.book);
      s.end=true;s.fromMark=null;s.filter=0;
      return 'back/';
    }
    if(op==='mark'||op==='passage'){
      const notes=s.marks[s.book],chapter=s.at[s.book],at=notes.findIndex(note=>note.chapter===chapter);
      if(at!==-1)notes.splice(at,1);
      if(op==='passage'||at<0)notes.unshift({chapter,para:op==='passage'?+k:0});
    }
    if(op==='chapter'||op==='goto'){
      if(s.at[s.book]!==+k)s.fromMark=null;
      s.at[s.book]=+k;s.end=false;
      return 'goto/'+k;
    }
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
const exhibitBlurbs=[
  '从圆与方开始，沿着一条不断偏移的轴线，观察海报中形状、留白与重心的变化。',
  '穿过三组声场。脚步改变音高，墙面的光谱跟着声音一起起伏。',
  '从一张未裁开的印张到装订成册的书，沿长廊看一遍折页、套印与装帧。'
];
function showPoster(n,id,proof=''){
  const art=exhibitionArt(id,n);
  const [paper,,,ink]=byId.get(id).design.colors;
  const a=luminance(ink)+.05,b=luminance(paper)+.05;
  const dot=Math.max(a,b)/Math.min(a,b)>=3?'var(--signal)':'var(--on-ground)';
  return `<div class="pd-poster art-${n} custom-print"><div class="pd-between"><span>STUDIO　/　0${n+1}</span><span>${exhibitions[n][0]}</span></div>
    <div class="pd-print-shape">${art}</div>${proof}
    ${!n&&id==='swiss'?'<strong class="forum-type">Helvetica.</strong>':!n&&id==='brutal'?'<strong>Bold Moves.</strong>':id==='china'?`<strong class="exhibit-scroll">${exhibitions[n][3]}</strong>`:`<strong>${exhibitions[n][2]}<em style="--dot:${dot}">.</em></strong>`}</div>`;
}
const exhibitionWalks=[
  [[0,'几何原型','从同一枚圆形的六种裁切看起。'],[10,'海报长墙','退后三步，找出改变画面重心的留白。'],[25,'构图桌','移动透明色片，给海报排一次版。']],
  [[0,'脚下的音阶','沿发光的格子向前走，听音高的变化。'],[10,'光谱隧道','在同一面墙旁，分别听一次高频和低频。'],[20,'回声室','静坐片刻，看余音怎样从光带里消失。']],
  [[0,'一张大纸','顺着印刷标记，找出相邻的两个页码。'],[15,'套印台','在灯箱上叠起两张单色印样。'],[30,'装帧书桌','摊开线装手作本，看看折痕藏在哪里。']]
];
function entryTime(time,delay){
  const [h,m]=ticketTimes[time].split(':').map(Number);
  return padNumber(h+Math.floor((m+delay)/60))+':'+padNumber((m+delay)%60);
}
function exhibitionTabs(s){
  const names=exhibitions.map((x,i)=>{
    const name=x[4].replace('设计','').replace('独立','');
    return control('show',i,(s.plans[i].ticket?ic('Check'):'')+name,'',name+(s.plans[i].ticket?'，已有体验票':''),i===s.show);
  });
  return '<div class="pd-tabs" data-switch="show" role="group" aria-label="展览">'+names.join('')+'</div>';
}
function ticketRoute(index,time,step){
  const route=exhibitionWalks[index],end=entryTime(time,route.at(-1)[0]+10);
  const notes=[
    ['沿圆心画一条线，哪一张看起来最稳？','用手遮住一侧，再放开。留白少了，视线先落在哪儿？','只移动红色片，试着用它把两块空白连起来。'],
    ['先快走，再慢走。留意声音的高低和间隔各有什么变化。','追踪最亮的那条色带，试着听出它对应的音高。','在入口拍一次手，数一数最后一层回声持续了几秒。'],
    ['试着对折印样，看看相距最远的两页在何时相遇。','把两层十字标记对齐，再错开一点，看边缘怎么变色。','沿书脊寻找针脚。打开到中间，看看线从哪里穿过。']
  ];
  const rows=route.map(([t,title,note],i)=>{
    const active=step===i,duration=(route[i+1]?.[0]??t+10)-t;
    const row=`<time>${entryTime(time,t)}</time><i></i><b>${title}</b>${ic(active?'ChevronUp':'ChevronDown')}`;
    const extra=active?`<div class="visit-note"><small>${note}</small>
      <p>${notes[index][i]}</p><span>${exhibitions[index][5]} · 停留约 ${duration} 分钟</span></div>`:'';
    return `<li data-open="${active}"><button type="button" data-op="stop" data-key="${i}" aria-expanded="${active}">${row}</button>${extra}</li>`;
  });
  return `<div class="pd-stub-top">${ic('Route')}<b>参观路线</b><span>约 ${route.at(-1)[0]+10} 分钟</span></div>
    <ol class="pd-visit">${rows.join('')}</ol>
    <div class="pd-visit-end"><span>预计 ${end} 结束</span>${itineraryButton()}</div>`;
}
function itineraryButton(){
  return control('itinerary','',ic('Copy')+' 复制行程','pd-copy-visit','复制展览时间、人数、票价和参观路线');
}
function itineraryText(index,{time,count}){
  const [date,,,title,,hall,price]=exhibitions[index];
  const route=exhibitionWalks[index];
  return [
    `PAPER HALL · 《${title}》 · 本地体验票`,
    `${date} ${ticketTimes[time]} 入场 · ${hall} · ${count} 人 · 合计 ¥${price*count}`,
    ...route.map(([t,name])=>entryTime(time,t)+' '+name),
    `预计 ${entryTime(time,route.at(-1)[0]+10)} 结束`
  ].join('\n');
}
function admissionStub(index,ticket,reverse,id,step){
  const [date,,name,,,hall,price]=exhibitions[index],{time,count}=ticket;
  const serial=date.replace('.','')+padNumber(time+1)+padNumber(count);
  const graphic=exhibitionArt(id,index);
  const face=`<div class="pd-stub-top" role="status">${ic('CircleCheck')}<b>已生成体验票</b><span>${hall}</span></div>
    <div class="pd-admit"><div><small>${date} 入场</small><b>${ticketTimes[time]}</b></div><div><small>人数</small><b>${count} 人</b></div><div><small>合计</small><b>¥${count*price}</b></div></div>
    <div class="pd-tear">
      <div class="pd-code"><i aria-hidden="true">${Array.from(serial,n=>`<i style="--digit:${n}"></i>`).join('')}</i>
        <small><span>PH–${serial}</span>${itineraryButton()}</small>
      </div>
      <div aria-hidden="true" class="pd-imprint">${graphic}<span>${name} · 0${index+1}</span></div>
    </div>`;
  return `<div class="pd-stub" data-side="${reverse?'route':'entry'}">${reverse?ticketRoute(index,time,step):face}</div>
    <div class="pd-ticket-actions">
      ${control('reverse','',reverse?ic('Ticket')+' 返回票面':ic('Route')+' 参观路线','pd-plain')}
      ${control('edit','',ic('PenLine')+' 修改预约','pd-plain pd-revise')}
    </div>`;
}
function entryForm(plan,price){
  const {time,count,ticket}=plan;
  const amount=price*count;
  return `<div class="pd-times"><small>选择入场时间</small>${tabs('time',ticketTimes,time,'入场时间')}</div>
    <div class="pd-between pd-admission-price"><b>¥${price} / 人</b>${lockedStep('count',count,1,6,'人数')}</div>
    ${control('reserve','',(ticket?'保存修改':'预约入场')+' · ¥'+amount+ic(ticket?'Check':'ArrowUpRight'),'pd-primary')}
    ${ticket?control('cancel','',ic('Undo2')+' 保留原票 · '+ticketTimes[ticket.time]+' / '+ticket.count+' 人','pd-cancel'):'<small class="pd-local">仅生成本地体验票，不扣款</small>'}`;
}
product('tickets',{
  create:()=>({show:0,plans:exhibitions.map(()=>({time:1,count:1,ticket:null,editing:false,step:0})),reverse:false}),
  render(s,item){
    const [date,day,,title,,hall,price]=exhibitions[s.show],plan=s.plans[s.show];
    const issued=plan.ticket&&!plan.editing;
    const deco=item.id==='artdeco',paper=item.id==='vintage';
    const proof=issued&&(deco||paper)?control('validate','',plan.checked?(deco?'已入场':'票根已撕'):(deco?'盖入场章':'撕下票根'),'entry-proof',plan.checked?'还原模拟票':'模拟检票',!!plan.checked):'';
    return headbar('PAPER HALL','Ticket',exhibitionTabs(s))+
    `<div class="pd-tickets">${showPoster(s.show,item.id,proof)}
     <div class="pd-stack">
      <span class="pd-eyebrow">${day} · ${date}　/　${hall}</span><h2>${title}</h2>
      <p class="pd-exhibit-blurb">${exhibitBlurbs[s.show]}</p>
      ${issued?admissionStub(s.show,plan.ticket,s.reverse,item.id,plan.step):entryForm(plan,price)}
     </div></div>`;
  },
  act(s,op,k,item){
    const plan=s.plans[s.show];
    if(op==='validate')plan.checked=!plan.checked;
    if(op==='reserve')plan.checked=false;
    if(op==='show'){s.show=+k;s.reverse=false}
    if(op==='time')plan.time=+k;
    if(op==='count')plan.count=+k;
    if(op==='itinerary'){copyText(itineraryText(s.show,plan.ticket),'参观行程');return false}
    if(op==='stop')plan.step=plan.step===+k?-1:+k;
    if(op==='reverse'){
      s.reverse=!s.reverse;
      if(s.reverse&&plan.step===-1)plan.step=0;
    }
    if(op==='reserve'||op==='cancel'){
      if(op==='reserve')plan.ticket={time:plan.time,count:plan.count};
      else Object.assign(plan,plan.ticket);
      plan.editing=false;s.reverse=false;s.theme=item.id;
      return 'reverse/';
    }
    if(op==='edit'){plan.editing=true;s.reverse=false;return 'time/'+plan.time}
  }
});
