const postFeed=[
  ['林栖','空间设计师','昨天 18:26','窗外的第二个房间','把客厅的地面放低一点，椅子就刚好和庭院里的苔藓齐平。这个角度留给清晨。',12,126],
  ['陶小满','编辑','今天 08:10','把早晨交给咖啡','同样的一杯浓缩，放到蓝色的杯子里，仿佛连清晨也变得清凉。',13,83],
  ['伍野','独立摄影师','周六 14:20','海岸线上的色卡','海水深处的蓝、房屋带一点红的橘色，还有落在松针上的光。',1,241],
  ['小川','植物观察员','周五 16:00','逆光下的花瓣','下午四点，橙色的花开得像一盏盏灯。贴近地面才能看到半透明的边缘。',15,57],
  ['阿岑','城市记录者','周二 19:05','雨停了，骑车去河边','沿着熟悉的巷子往回骑，路面反射着所有店铺的灯光。',14,169],
  ['许明','建筑师','周一 10:12','用拱门圈起一片天空','拱的半径决定了视线的高度。走过这座门，就是一片干净的天空。',2,205]
];
const discussionTitles=['怎样让小户型看起来更开阔？','给咖啡馆配色，应该从哪里开始？','一张旅行照能提取出几种主色？','怎样把逆光拍得有层次？','城市夜景中，怎么安排画面重心？','建筑的留白有什么用？'];
function authorBadge(i){return artwork(postFeed[i][5],'pd-avatar')}
function feedArticle(s,i,id){
  const [author,role,when,title,body,pic,count]=postFeed[i],liked=s.liked.includes(i),savedPost=s.marks.includes(i);
  const open=s.active===i,short=['twitter','weibo','reddit','linkedin','zhihu'].includes(id);
  return `<article class="pd-post">
    <div class="pd-between">
      <div class="pd-row">${authorBadge(i)}<div><b>${author}</b><small>${role} · ${when}</small></div></div>
      ${control('follow',i,s.follows.includes(i)?'已关注':'+ 关注','post-follow','',s.follows.includes(i))}
    </div>
    ${!short||open?control('post',i,artwork(pic,'pd-art',true),'post-picture',open?'返回动态':title):''}
    <div class="post-words">
      <h3>${id==='zhihu'?discussionTitles[i]:title}</h3><p>${body}</p>
    </div>
    <div class="pd-between"><div class="pd-row">
      ${control('heart',i,ic(id==='reddit'?'ArrowUp':'Heart',liked?'filled':'')+' '+(count+Number(liked)),'post-heart','喜欢'+title,liked)}
      ${control('post',i,ic('MessageCircle')+(open?'收起评论':'评论 '+s.notes[i].length),'','',open)}
    </div>${glyphKey('mark',i,'Bookmark','保存这条动态',savedPost)}</div>
    ${open?`<div class="post-comments"><div aria-live="polite">${s.notes[i].map(([user,txt])=>'<p><b>'+esc(user)+'</b>'+esc(txt)+'</p>').join('')}</div>
      <form class="pd-row" data-form="reply"><input name="text" data-field="reply" maxlength="120" aria-label="评论内容" value="${esc(s.draft[i])}" placeholder="写一条本地评论" class="pd-flex" required><button class="pd-primary">发布</button></form>
    </div>`:''}
  </article>`;
}
product('feed',{
  create:()=>({active:-1,follows:[0,3],liked:[],filter:0,marks:[],draft:postFeed.map(()=>''),notes:postFeed.map(()=>[])}),
  render(s,item){
    const id=item.id,tiles=item.design.treatment==='tiles',stories=item.design.treatment==='stories';
    const list=postFeed.map((v,i)=>i).filter(i=>!s.filter||(s.filter===1?s.follows:s.marks).includes(i));
    const bar=headbar(tiles?'拾图':'邻里','MessagesSquare',s.active>=0?control('back','',ic('ArrowLeft')+' 返回动态','pd-plain'):tabs('filter',['发现','关注','收藏'],s.filter,'动态范围'));
    if(s.active>=0)return bar+'<div class="post-focus">'+feedArticle(s,s.active,id)+'</div>';
    const storyList=stories?'<div class="post-stories">'+postFeed.map(([name],i)=>control('post',i,authorBadge(i)+'<span>'+name+'</span>')).join('')+'</div>':'';
    if(!list.length)return bar+'<div class="pd-empty">'+ic('Bookmark')+'<p>这里暂时没有动态。</p>'+control('filter',0,'去发现','pd-primary')+'</div>';
    if(tiles)return bar+'<div class="post-tiles">'+list.map(i=>`<div>${control('post',i,artwork(postFeed[i][5],'pd-art')+'<b>'+postFeed[i][3]+'</b>','post-tile')}<div class="pd-between"><small>${postFeed[i][0]}</small>${glyphKey('mark',i,'Bookmark','收藏'+postFeed[i][3],s.marks.includes(i))}</div></div>`).join('')+'</div>';
    return bar+storyList+`<div class="post-stream"><div class="post-list">${list.slice(0,3).map(i=>feedArticle(s,i,id)).join('')}</div>
    <aside class="post-aside"><h4>${s.filter?'我的动态':'继续探索'}</h4>${list.map(i=>control('post',i,authorBadge(i)+'<span>'+postFeed[i][3]+'<small>'+postFeed[i][0]+'</small></span>')).join('')}</aside></div>`;
  },
  act(s,op,k){
    const i=+k;
    if(op==='post'){s.active=s.active===i?-1:i;return s.active===-1?'post/'+k:'back/'}
    if(op==='back'){const old=s.active;s.active=-1;return 'post/'+old}
    if(op==='filter')s.filter=i;
    if(op==='heart')toggleIn(s.liked,i);
    if(op==='follow')toggleIn(s.follows,i);
    if(op==='mark')toggleIn(s.marks,i);
  },
  input(s,key,value){s.draft[s.active]=value},
  submit(s,form,data){
    const v=data.get('text').trim();if(!v)return false;
    s.notes[s.active].push(['我',v]);s.draft[s.active]='';return 'field:reply';
  }
});
const chatRooms=[
  ['叶宁','界面设计','我把首页的配色换成了暖白色。','好看。标题的字号可以再试一版吗？','可以，我把两版放在一起发你。'],
  ['莫凡','摄影小组','周六我们去拍海边的日落吧。','好，几点见？','四点半在车站见，留一点时间走到海边。'],
  ['云朵','内容编辑','新一期的旅行手记起好标题了吗？','想叫《沿海的慢车》。','很合适，我来排一版封面。']
];
const chatSeeds=['帮我选一个主色','给出排版建议','试试另一种风格'];
function replyText(text,item){
  if(/颜色|配色|色/.test(text)&&!text.includes('风格'))return '可以从 '+item.design.colors[3]+' 开始，只把它用在主操作和当前选项上。正文用 '+item.design.colors[2]+'，面板用 '+item.design.colors[1]+'。';
  if(/排版|文字|字号/.test(text))return '让标题、正文和注释形成三层。可以从 32、16、13 像素开始，先调行距，再决定是否要加分隔线。';
  if(/另一|其他|换/.test(text))return '试试把同一段对话放进「'+(item.id==='swiss'?'手绘风格':'瑞士风格')+'」里。用左侧的风格选择器切换，消息会保留。';
  return '以「'+item.zh+'」为例，'+item.desc+' 这是一条离线示例回复，试试输入“配色”或“排版”。';
}
product('chat',{
  create:()=>({room:0,threads:[[],[],[]],bot:[],drafts:['','','',''],showRooms:false}),
  render(s,item){
    const bot=item.design.treatment==='assistant'||item.id==='raycast',n=bot?3:s.room;
    const user=chatRooms[s.room],list=bot?s.bot:[[0,user[2]],[1,user[3]],[0,user[4]],...s.threads[n]];
    const rooms=bot?'':`<div class="chat-rooms"><h4>${['slack','discord'].includes(item.id)?'工作频道':'消息'}</h4>${chatRooms.map(([name,team],i)=>control('room',i,authorBadge(i)+'<span><b>'+name+'</b><small>'+team+'</small></span>','',name,s.room===i)).join('')}</div>`;
    const composer=`<form data-form="chat" class="chat-form"><input name="message" maxlength="180" required autocomplete="off" value="${esc(s.drafts[n])}" aria-label="消息" data-field="message" placeholder="${bot?'试试询问配色或排版':'输入一条本地消息'}"><button class="pd-primary" aria-label="发送">${ic('ArrowUp')}</button></form>`;
    return `<div class="chat-stage ${bot?'bot':''}">${rooms}
     <div class="chat-window">${headbar(bot?'设计助手':user[0],bot?'Sparkles':'MessageCircle',control('clear','',ic('RotateCcw')+' 重置','pd-plain'),'离线演示')}
     <div class="chat-scroll" role="log">${bot&&!list.length?'<div class="pd-empty">'+ic('Sparkles')+'<h2>今天想设计什么？</h2><p>使用内置示例，看看「'+item.zh+'」如何呈现一段对话。</p></div>':list.map(([self,msg])=>`<div class="chat-line ${self?'mine':'theirs'}">${!self&&!bot?authorBadge(s.room):''}<span>${esc(msg)}</span></div>`).join('')}</div>
     ${bot?'<div class="chat-suggestions">'+chatSeeds.map((text,i)=>control('seed',i,text)).join('')+'</div>':''}
     ${composer}<small>本地模拟 · 消息仅留在本次预览</small>
     </div></div>`;
  },
  mount(s,root){const log=$('.chat-scroll',root);log.scrollTop=log.scrollHeight},
  act(s,op,k,item){
    if(op==='room')s.room=+k;
    if(op==='seed'){const v=chatSeeds[k];s.bot.push([1,v],[0,replyText(v,item)]);return 'field:message'}
    if(op==='clear'){
      if(item.design.treatment==='assistant'||item.id==='raycast'){s.bot=[];s.drafts[3]=''}
      else{s.threads[s.room]=[];s.drafts[s.room]=''}
    }
  },
  input(s,key,value,root){s.drafts[$('.bot',root)?3:s.room]=value},
  submit(s,form,data,item){
    const text=data.get('message').trim();if(!text)return false;
    const bot=item.design.treatment==='assistant'||item.id==='raycast';
    (bot?s.bot:s.threads[s.room]).push([1,text],[0,bot?replyText(text,item):['收到，我再看看。','好，那就这样约定了。','我先记下来。'][s.room]]);
    s.drafts[bot?3:s.room]='';return 'field:message';
  }
});
