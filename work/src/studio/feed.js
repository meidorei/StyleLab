const feedNames={weui:'朋友圈',tiktok:'光影片段',discord:'摄影频道',douban:'摄影小组',netease:'云村',telegram:'动态频道',bili:'动态',webcore:'社区日志',zhihu:'问与答',red:'生活笔记',pinterest:'灵感板',weibo:'新鲜事',twitter:'动态',reddit:'社区话题',insta:'光影'};
const postFeed=[
  ['林栖','空间设计师','昨天 18:26','窗外的第二个房间','客厅向下落了一级，坐在沙发上，视线刚好掠过庭院里的苔藓。这个角度留给清晨。',12,126],
  ['陶小满','编辑','今天 08:10','把早晨交给咖啡','同样一杯浓缩，倒进青釉杯里，仿佛连清晨也变得清凉。',13,83],
  ['伍野','独立摄影师','周六 14:20','海岸线上的色卡','海水深处的蓝，墙面带一点红的橘色，还有落在松针上的光。',1,241],
  ['小川','植物观察员','周五 16:00','逆光下的花瓣','下午四点，橙色的花开得像一盏盏灯。贴近地面才能看到半透明的边缘。',15,57],
  ['阿岑','城市记录者','周二 19:05','雨停了，骑车去河边','沿着熟悉的巷子往回骑，路面反射着所有店铺的灯光。',14,169],
  ['许明','建筑师','周一 10:12','用拱门圈起一片天空','拱的半径决定了视线的高度。走过这座门，就是一片干净的天空。',2,205]
];
// Keep a question in one line when it fits, otherwise break at a natural pause.
const discussionPhrases=[
  ['怎样让小户型','看起来更开阔？'],['给咖啡馆配色，','应该从哪里开始？'],
  ['一张旅行照能','提取出几种主色？'],['怎样把逆光','拍得有层次？'],
  ['城市夜景中，','怎么安排画面重心？'],['建筑的留白','有什么用？']
];
const discussionTitles=discussionPhrases.map(pair=>pair.join(''));
const discussionHeadings=discussionPhrases.map(pair=>pair.map(part=>'<span class="post-phrase">'+part+'</span>').join(''));
const postTopics=['住宅改造','日常器物','旅途色彩','自然摄影','城市漫游','建筑笔记'];
const postDetails=[
  '高柜移到了背光的一侧，窗边只留一张矮几。木地板一直铺到窗框下沿，看起来，屋里和屋外就连在一起了。',
  '先看每天要摆上桌的杯子。青绿和咖啡的暖棕已经有很强的冷暖对比，桌布和墙面可以选接近牛奶的浅色。',
  '我把照片缩到很小，只保留面积最大的海蓝和墙面的杏橙。剩下的松绿用来做标记，这三种颜色就够画一张地图。',
  '先让明亮的花瓣落在一片更暗的叶影上，再把焦点移到透光的边缘。这样即使不压暗整张照片，花瓣也能从背景中分出来。',
  '我在路口等了一会儿，让一辆单车经过最亮的橱窗。车轮和倒影刚好相接，目光自然停留在这里。',
  '连续的墙面衬托了弧形开口。人沿墙移动时，天空一点点显露出来，光线和距离的改变比墙上的装饰更引人注意。'
];
const postReplies=['茶几的高度刚刚好，一点都没挡住窗外的绿。','条纹桌布配青釉杯，很想坐下来喝一杯。','松针的颜色可以留给地图里的小路。','靠近花瓣边缘的那圈光真漂亮。','路面反光像另一条街。','我喜欢拱门上那道弧形阴影。'];
function messageTime(){
  const now=new Date();
  return padNumber(now.getHours())+':'+padNumber(now.getMinutes());
}
function postConversation(s,i){
  const thread=s.notes[i],portrait=(i+2)%postFeed.length,local=s.comments[i];
  const {edit,removed,replying}=local,who=thread[0][0],draft=edit?edit.text:s.draft[i];
  const mode=edit?'编辑评论':replying?'回复 '+who:'';
  const tools=mode?`<div class="post-editing">
    <span>${ic(edit?'Pencil':'CornerUpLeft')}${esc(mode)}</span>
    ${edit?control('removeComment',edit.index,ic('Trash2')+'删除','','删除这条评论'):''}
    ${control('cancelComment','',ic('X')+'取消','','取消'+mode)}
    </div>`:removed.length?`<div class="post-editing" role="status">评论已删除 ${control('restoreComment','',ic('Undo2')+'撤销','','恢复刚删除的评论')}</div>`:'';
  const replies=thread.map(([user,text,time,edited,target],index)=>{
    const active=edit?.index===index;
    const stamp=time?'<small>'+time+(edited?' · 已编辑':'')+'</small>':'';
    const change=index?control('editComment',index,ic('Pencil'),'','编辑我的第 '+index+' 条评论',active,!!edit):
      control('replyTo',0,ic('CornerUpLeft')+'回复','','回复'+user,replying,!!edit);
    return `<div class="post-reply${index?' is-mine':''}${active?' is-editing':''}">${authorBadge(index?6:portrait)}
      <div><div class="post-signature"><b>${esc(user)}${stamp}</b>${change}</div>
      <p>${target?'<strong>@'+esc(target)+' </strong>':''}${esc(text)}</p></div></div>`;
  }).join('');
  return `<div class="post-comments">
    <div class="post-replies" role="log" aria-label="评论列表">${replies}</div>
    <div class="post-compose">
      ${tools}
      <form class="pd-row" data-form="reply">${authorBadge(6)}
       <textarea name="text" data-field="reply" rows="1" maxlength="120" aria-label="${esc(mode||'评论内容')}" enterkeyhint="send" placeholder="${esc(mode||'写一条评论')}…" class="pd-flex" required>${esc(draft).replace(/^\n/,'\n\n')}</textarea>
       <button class="pd-primary"${draft.trim()?'':' disabled'}>${ic(edit?'Check':'Send')}${edit?'保存':'发送'}</button>
      </form>
      <small class="post-meter"><span>评论仅在本页保留</span><output>${draft.length} / 120</output></small>
    </div>
  </div>`;
}
function feedEmpty(s,id){
  const follow=s.filter===1,questions=id==='zhihu';
  return `<div class="post-discover">
    <div class="pd-between"><h3>${follow?'还没有关注作者':questions?'还没有收藏问题':'还没有收藏动态'}</h3>${control('filter',0,'去发现'+ic('ArrowUpRight'),'pd-plain')}</div>
    <p>${follow?'看看这些作者最近的作品。':questions?'点书签收藏问题，留到以后再读。':'选一篇感兴趣的内容，点击书签保存。'}</p>
    <div>${[0,2,4].map(i=>{
      const [name,,,title,,pic]=postFeed[i];
      const subject=questions?discussionHeadings[i]:title;
      return `<div>${control('post',i,artwork(pic)+'<b>'+subject+'</b>','post-pick')}
        <div class="pd-between"><small>${name}</small>${follow?control('follow',i,ic('Plus')+' 关注','post-follow','关注'+name):glyphKey('mark',i,'Bookmark','收藏'+(questions?discussionTitles[i]:title),false)}</div></div>`;
    }).join('')}</div>
  </div>`;
}
function postAuthor(s,i){
  const [author,role,when]=postFeed[i],follow=s.follows.includes(i);
  return `<div class="pd-between post-byline">
    <div class="pd-row">${authorBadge(i)}<div><b>${author}</b><small><span>${role}</span> <span>${when}</span></small></div></div>
    ${control('follow',i,follow?ic('Check')+'已关注':ic('Plus')+'关注','post-follow',(follow?'取消关注':'关注')+author,follow)}</div>`;
}
function postActions(s,i,id,open=false){
  const title=id==='zhihu'?discussionTitles[i]:postFeed[i][3],count=postFeed[i][6],liked=s.liked.includes(i),saved=s.marks.includes(i);
  const vote=id==='reddit'||id==='zhihu';
  return `<div class="pd-between post-actions"><div class="pd-row">
    ${control('heart',i,ic(vote?'ArrowUp':'Heart',liked&&!vote?'filled':'')+(id==='zhihu'?'赞同 ':' ')+(count+Number(liked)-Number(id==='reddit'&&s.against.includes(i))),'post-heart',(vote?'赞同':'喜欢')+title,liked)}
    ${id==='reddit'?glyphKey('down',i,'ArrowDown','反对'+title,s.against.includes(i)):''}
    ${id==='weibo'?control('repost',i,ic('Repeat2')+(s.shared.includes(i)?'已转发':'转发'),'post-repost','本地模拟转发'+title,s.shared.includes(i)):''}
    ${control(open?'comment':'post',i,ic('MessageCircle')+s.notes[i].length+' 条评论','post-reveal',(open?'写评论':'展开'+title+'的评论')+'，共 '+s.notes[i].length+' 条')}
    </div>${glyphKey('mark',i,'Bookmark',saved?'取消收藏':id==='zhihu'?'收藏这个问题':'保存这条动态',saved)}</div>`;
}
// Each swatch keeps its source position in the full, unfiltered photograph.
const postColors=[
  [[5.5,26,"灯纸","#B98443"],[40,37,"旧木","#4C3A19"],[65,28,"树影","#455122"],[79,61,"青苔","#787B28"],[66,83,"日光","#BAA18C"]],
  [[11,57,"青釉","#276250"],[24,40,"咖啡","#5C3C1F"],[37,79,"碟底","#1A5347"],[66,23,"酥皮","#E5904A"],[78,59,"陶盘","#DEC2B3"]],
  [[24,16,"海蓝","#0763A6"],[14,66,"深水","#054B85"],[49,74,"礁石","#A48E7D"],[62,36,"松叶","#747B1C"],[79,66,"粉墙","#FCBA7D"]],
  [[11,65,"浅灰","#C5C3C2"],[21,30,"花影","#C44C01"],[37,25,"橙黄","#F78903"],[65,59,"透光","#F4ECE9"],[83,76,"绿茎","#6E6113"]],
  [[9,18,"橱窗","#1AC8AE"],[28,38,"灯光","#F0A45C"],[49,47,"雨衣","#B47909"],[77,48,"伞影","#4B3522"],[63,84,"倒影","#F06F47"]],
  [[18,32,"浅墙","#FCC47C"],[30,72,"门洞","#622D01"],[53,20,"蓝天","#699ECE"],[85,54,"土黄","#E09F60"],[73,85,"阴影","#B26D38"]]
];
const postArtwork=pic=>artwork(pic,'pd-art',true,'',pic===1?[67,50]:pic===13?[27,50]:photoSubjects[pic]);
function postPhoto(s,i,pic){
  const selected=s.tones[i],colors=postColors[i],[x,y,label,color]=colors[selected];
  const marker=`<i class="post-sample" aria-hidden="true" style="left:${x}%;top:${y}%"></i>`;
  const photo=s.zoom?artwork(pic,'pd-art',true,marker):postArtwork(pic);
  const toggle=`<span>${s.zoom?ic('Minimize2'):ic('Pipette')+'看配色'}</span>`;
  const picture=control('photo',i,photo+toggle,'post-picture',s.zoom?'收起图片':'查看全图与配色',s.zoom);
  if(!s.zoom)return picture;
  const tones=colors.map(([,,name,hex],k)=>control('tone',k,
    `<i style="--drop:${hex}">${k===selected?ic('Check'):''}</i>${name}`,'','查看'+name+'取色点 '+hex,k===selected));
  return `<div class="post-lightbox">${picture}
    <div class="post-colors" role="group" aria-label="照片取色">${tones.join('')}</div>
    <div class="post-swatch pd-between">
      <span aria-live="polite"><b style="--drop:${color}">${label}</b> <code>${color}</code></span>
      ${control('toneCopy',color,ic('Copy')+'复制<span>色值</span>','pd-plain','复制'+label+'色值 '+color)}
    </div>
  </div>`;
}
function feedArticle(s,i,id){
  const [,,,title,body,pic]=postFeed[i];
  const open=s.active===i,short=['twitter','weibo','reddit','zhihu'].includes(id);
  const subject=id==='zhihu'?discussionHeadings[i]:title;
  const questionFirst=id==='zhihu'&&!open;
  const image=open?postPhoto(s,i,pic):id==='weibo'?
    '<div class="post-contact">'+[i,(i+1)%6,(i+2)%6].map(j=>control('post',j,postArtwork(postFeed[j][5]),'','查看'+postFeed[j][3])).join('')+'</div>':
    control('post',i,postArtwork(pic),'post-picture',title);
  return `<article class="pd-post ${open?(short?'is-story':'is-photo')+(s.zoom?' enlarged':''):''}">
    ${id==='reddit'?'<div class="post-topic">r / '+postTopics[i]+'</div>':''}
    ${questionFirst?'':postAuthor(s,i)}
    ${image}
    <div class="post-words">
      <h3>${subject}</h3>${questionFirst?postAuthor(s,i):''}<p>${id==='zhihu'?postDetails[i]:body}</p>
      ${open?'<p>'+ (id==='zhihu'?body:postDetails[i])+'</p>':''}
      ${['twitter','weibo'].includes(id)?'<small class="post-tag">#'+postTopics[i]+'</small>':''}
    </div>
    ${postActions(s,i,id,open)}
    ${open?postConversation(s,i):''}
  </article>`;
}
function postShelf(s,i,id,tiles){
  const [,,,title,body,pic]=postFeed[i],answers=s.notes[i],topic=id==='zhihu'?discussionTitles[i]:title;
  const related=[[5,3],[0,2],[4,5],[2,1],[5,2],[0,4]][i];
  const art=control('post',i,postArtwork(pic),tiles?'post-tile':'post-picture','打开'+topic);
  const extract=answers.length>1?`<div class="post-extract"><small>${ic('MessageCircle')}我的评论</small><p>${esc(answers.at(-1)[1])}</p></div>`:'';
  return `<div class="post-single${tiles?' post-tiles':''}">
    <div><article class="pd-post">
      ${art}
      <div class="post-caption">${postAuthor(s,i)}<div class="post-words"><small>${postTopics[i]}</small>
        ${control('post',i,'<span>'+(id==='zhihu'?discussionHeadings[i]:topic)+'</span>'+ic('ArrowUpRight'),'post-title')}<p>${id==='zhihu'?postDetails[i]:body}</p></div>
        ${extract}${postActions(s,i,id)}
      </div></article></div></div>
    <aside class="post-related"><h4>${s.filter===1?'更多创作者':id==='zhihu'?'相关问题':tiles?'更多灵感':'相关动态'}</h4>
      <div>${related.map(n=>{
        const [author,,,name,,image]=postFeed[n];
        return control('post',n,artwork(image)+'<span><small>'+postTopics[n]+' · '+author+'</small><b>'+(id==='zhihu'?discussionHeadings[n]:name)+'</b></span>'+ic('ChevronRight'));
      }).join('')}</div></aside>`;
}
function postTiles(s,list){
  const pair=list.length===2;
  const tiles=list.map(i=>{
    const [author,,,title,,pic]=postFeed[i],saved=s.marks.includes(i);
    const button=glyphKey('mark',i,'Bookmark',(saved?'取消收藏':'收藏')+title,saved);
    const like=currentStyle().id==='red'?control('heart',i,ic('Heart',s.liked.includes(i)?'filled':'')+' '+(postFeed[i][6]+Number(s.liked.includes(i))),'tile-like','喜欢'+title,s.liked.includes(i)):'';
    const heading=title.replace(/^(.+)(第二个房间|骑车去河边|一片天空)$/,'<span>$1</span><span>$2</span>');
    return `<div>${control('post',i,postArtwork(pic)+'<b>'+heading+'</b>','post-tile')}
      <div class="pd-between"><small class="post-credit">${authorBadge(i)}${author}</small>${like}${button}</div></div>`;
  }).join('');
  const wall=`<div class="post-tiles ${pair?'post-pair':'post-wall'}" data-count="${list.length}">${tiles}</div>`;
  if(!pair)return wall;
  const ribbons=list.map(i=>{
    const title=postFeed[i][3];
    const colors=postColors[i].map(([,,name,hex],n)=>control('matchTone',i+'-'+n,
      `<i style="--drop:${hex}"></i><span>${name}</span>`,'',title+' · 查看'+name+'取色点 '+hex));
    return `<div class="post-ribbon" role="group" aria-label="${title}的配色">${colors.join('')}</div>`;
  }).join('');
  return wall+`<section class="post-compare" aria-label="照片配色对照">
    <div class="pd-between"><h4>${ic('Pipette')}配色对照</h4><small>点色块查看取色位置</small></div>
    <div>${ribbons}</div>
  </section>`;
}
function feedList(s){
  return postFeed.map((v,i)=>(s.start+i)%postFeed.length).filter(i=>!s.filter||(s.filter===1?s.follows:s.marks).includes(i));
}
product('feed',{
  create:()=>({active:-1,start:0,against:[],shared:[],scroll:0,zoom:false,fromPair:false,follows:[0,3],liked:[],filter:0,marks:[],draft:postFeed.map(()=>''),comments:postFeed.map(()=>({edit:null,replying:false,removed:[],scroll:null,reveal:null})),tones:postFeed.map(()=>0),notes:postFeed.map((_,i)=>[[postFeed[(i+2)%postFeed.length][0],postReplies[i]]])}),
  render(s,item){
    const id=item.id,tiles=item.design.treatment==='tiles',stories=item.design.treatment==='stories';
    const list=feedList(s);
    const turns=id==='tiktok'&&s.active>=0&&list.length>1?glyphKey('browse',-1,'ChevronLeft','上一条动态')+glyphKey('browse',1,'ChevronRight','下一条动态'):'';
    const bar=headbar(feedNames[id]||'邻里','MessagesSquare',s.active>=0?turns+control('back','',ic('ArrowLeft')+(turns?' 返回':id==='zhihu'?' 返回问题':' 返回动态'),'pd-plain'):tabs('filter',['发现','关注','收藏'],s.filter,'动态范围'));
    if(s.active>=0)return bar+'<div class="post-focus">'+feedArticle(s,s.active,id)+'</div>';
    const storyList=stories?'<div class="post-stories">'+list.map(i=>control('post',i,authorBadge(i)+'<span>'+postFeed[i][0]+'</span>')).join('')+'</div>':'';
    if(!list.length)return bar+feedEmpty(s,id);
    if(list.length===1)return bar+postShelf(s,list[0],id,tiles);
    if(tiles)return bar+postTiles(s,list);
    const more=s.filter?postFeed.map((_,i)=>i).filter(i=>!list.includes(i)):list;
    return bar+storyList+`<div class="post-stream"><div class="post-list">${list.map(i=>feedArticle(s,i,id)).join('')}</div>
    <aside class="post-aside"><h4>${s.filter&&more.length?'继续探索':'浏览话题'}</h4>${(more.length?more:list).map(i=>control('post',i,artwork(postFeed[i][5])+'<span>'+postTopics[i]+'<small>'+postFeed[i][0]+'</small></span>')).join('')}</aside></div>`;
  },
  mount(s,root){
    const list=$('.post-list',root),replies=$('.post-replies',root);
    if(list)list.scrollTop=s.scroll;
    if(!replies)return;
    const input=$('[data-field=reply]',root),local=s.comments[s.active];
    replies.scrollTop=local.scroll??replies.scrollHeight;
    // Reveal an earlier edit inside the thread without moving the whole page.
    if(local.reveal!=null){
      const row=replies.children[local.reveal].getBoundingClientRect(),box=replies.getBoundingClientRect();
      const start=row.top-box.top-6,end=row.bottom-box.bottom+6;
      if(start<0||end>0)replies.scrollTop+=Math.min(start,Math.max(0,end));
      local.scroll=replies.scrollTop;local.reveal=null;
    }
    function send(event){
      if(event.key!=='Enter'||event.shiftKey||event.isComposing||event.keyCode===229)return;
      event.preventDefault();if(input.value.trim())input.form.requestSubmit();
    }
    input.addEventListener('keydown',send);
    return ()=>input.removeEventListener('keydown',send);
  },
  act(s,op,k,item,root){
    const i=+k,list=$('.post-list',root);
    if(list)s.scroll=list.scrollTop;
    const local=s.comments[s.active],thread=s.notes[s.active];
    if(local)local.scroll=$('.post-replies',root)?.scrollTop;
    if(op==='replyTo'){local.replying=!local.replying;return 'field:reply'}
    if(op==='editComment'){local.edit={index:i,text:thread[i][1]};return 'field:reply'}
    if(op==='cancelComment'){
      if(local.edit)local.edit=null;else local.replying=false;
      return 'field:reply';
    }
    if(op==='removeComment'&&local.edit?.index===i&&i>0){
      local.removed.push({index:i,note:thread.splice(i,1)[0]});local.edit=null;local.replying=false;
      return 'restoreComment/';
    }
    if(op==='restoreComment'){
      const {index,note}=local.removed.pop();
      thread.splice(index,0,note);local.reveal=index;
      return 'editComment/'+index;
    }
    if(op==='matchTone'){
      const [index,tone]=k.split('-').map(Number);
      s.active=index;s.tones[index]=tone;s.zoom=true;s.fromPair=true;
      return 'tone/'+tone;
    }
    if(op==='post'){s.active=i;s.zoom=false;s.fromPair=false;return 'back/'}
    if(op==='browse'){
      const list=feedList(s),index=list.indexOf(s.active);
      s.active=list[(Math.max(index,0)+i+list.length)%list.length];
      s.zoom=false;
    }
    if(op==='photo')s.zoom=!s.zoom;
    if(op==='tone')s.tones[s.active]=i;
    if(op==='toneCopy'){copyText(k,'色值');return false}
    if(op==='comment'){
      const input=$('[data-field=reply]',root);
      input.focus({preventScroll:true});revealProductChange($('.post-compose',root));return false;
    }
    if(op==='back'){
      const old=s.active,posts=feedList(s);
      const pair=s.fromPair&&item.design.treatment==='tiles'&&posts.length===2;
      s.active=-1;s.fromPair=false;
      if(!posts.includes(old))return 'filter/'+s.filter;
      return pair?'matchTone/'+old+'-'+s.tones[old]:'post/'+old;
    }
    if(op==='filter'){s.filter=i;s.scroll=0}
    if(op==='heart'){
      s.against=s.against.filter(n=>n!==i);
      toggleIn(s.liked,i);
    }
    if(op==='down'){
      s.liked=s.liked.filter(n=>n!==i);
      toggleIn(s.against,i);
    }
    if(op==='repost')toggleIn(s.shared,i);
    if(op==='follow'||op==='mark'){
      const saved=op==='mark',filtered=s.active<0&&s.filter===(saved?2:1);
      const before=filtered?feedList(s):null;
      toggleIn(saved?s.marks:s.follows,i);
      if(filtered){
        const posts=feedList(s);
        if(!posts.length)return 'filter/'+s.filter;
        // If a card disappeared, focus its neighbour's picture, not another remove button.
        return 'post/'+(posts[Math.max(0,before.indexOf(i))]??posts.at(-1));
      }
    }
  },
  result(root,op){
    if(op==='post'||op==='browse')return root;
    if(!['back','mark','follow'].includes(op))return;
    const target=$(':focus',root);
    if(!target||!['post','filter','matchTone'].includes(target.dataset.op))return;
    const list=target.closest('.post-list');
    if(list){
      const box=list.getBoundingClientRect(),item=target.getBoundingClientRect();
      if(item.top<box.top)list.scrollTop+=item.top-box.top;
      else if(item.bottom>box.bottom)list.scrollTop+=item.bottom-box.bottom;
    }
    return target.closest('.post-wall>div,.post-pair>div,.post-single')||target;
  },
  input(s,key,value,root){
    const {edit}=s.comments[s.active];
    if(edit)edit.text=value;else s.draft[s.active]=value;
    $('.post-meter output',root).textContent=value.length+' / 120';
    $('[data-form=reply] button',root).disabled=!value.trim();
  },
  submit(s,form,data){
    const v=data.get('text').trim();if(!v)return false;
    const local=s.comments[s.active],thread=s.notes[s.active];
    if(local.edit){
      local.reveal=local.edit.index;
      const note=thread[local.edit.index];
      if(note[1]!==v){note[1]=v;note[3]=true}
      local.edit=null;
    }else{
      thread.push(['我',v,messageTime(),false,local.replying?thread[0][0]:'']);
      local.replying=false;local.scroll=null;s.draft[s.active]='';
    }
    return 'field:reply';
  }
});
const chatRooms=[
  ['叶宁','界面设计','我把首页标题和新配色放在一起了。','好看。标题的字号可以再试一版吗？','可以，试试这两档字号，看看哪版更舒服。'],
  ['莫凡','摄影小组','周六我们去拍海边的日落吧。','好，几点见？','四点半在青园站南出口见，一起走到海边。'],
  ['云朵','内容编辑','海岸那篇手记的封面题起好了吗？','想叫《沿海的慢车》。','很合适。封面试了两版，都留出了海平线。']
];
const chatSeeds=['主色怎么用？','消息怎么排？','还能用在哪？','字体怎么选？'];
const assistantHeadlines={
  zhihu:'你想了解哪一处设计？',
  claude:'从哪一处细节开始？',
  raycast:'查找设计建议'
};
const isAssistant=item=>item.design.treatment==='assistant'||['raycast','zhihu'].includes(item.id);
const isChannel=id=>['slack','discord','feishu','twitch'].includes(id);
const suggestedScene=item=>styleNotes.get(item.id).other==='chat'?item.design.scene:styleNotes.get(item.id).other;
const seedLabel=(id,i)=>id==='zhihu'&&+i===1?'问题和回答怎么排？':chatSeeds[i];
function replyText(text,item){
  const study=styleNotes.get(item.id),[ground,sheet,ink,signal]=item.design.colors;
  if(/配色|颜色|主色|色板/.test(text))return `用 ${signal} 标记主操作或选中项。正文用 ${ink}，放在 ${sheet} 面板上。让 ${ground} 从面板四周露出来。`;
  if(/排|消息|文字|字号/.test(text))return study.notes[1].text+'\n\n'+study.notes[2].text;
  if(/用在|其他|还能|另一|换/.test(text))return '可以试试「'+scenes[suggestedScene(item)][0]+'」。'+(study.other==='chat'?study.lead:study.transfer);
  if(/避免|注意|问题|易错/.test(text))return study.caution;
  return study.lead+'\n\n'+study.notes[0].text+'\n\n'+study.caution;
}
function askGuide(s,text,item){
  const font=/字体|字号|字重|行高|行距|字距|正文|标题|排版|font|typography/i.test(text);
  if(font&&!/配色|颜色|主色|色板/.test(text)){
    const app=$('.pd-app',productHost());
    const samples=typeRoles(app,sceneHeading(app));
    const width=app.closest('.product-shell').clientWidth;
    const intro=`${width}px 宽度下的字号、字重与行高`;
    const rows=samples.map(({role,family,size,weight,lineHeight})=>`${role}　${size}px，字重 ${weight}，${lineHeight}\n${family}`);
    s.bot.push([1,text],[0,[intro,...rows].join('\n\n'),item.id,null,samples]);
    return;
  }
  s.bot.push([1,text],[0,replyText(text,item),item.id]);
}
function chatSeed(s,k,item){
  const prompt=seedLabel(item.id,k);
  if(s.bot.at(-2)?.[1]!==prompt||s.bot.at(-1)?.[2]!==item.id||+k===3)askGuide(s,prompt,item);
}
function chatPalette(item,labels=false){
  const roles=['背景','表面','文字','主色','辅助'];
  const buttons=item.design.colors.map((hex,i)=>{
    const ink=`<i style="background:${hex}"></i>`;
    const label=labels?`<span>${roles[i]}<code>${hex.toUpperCase()}</code></span>`:'';
    return control('ink',hex,ink+label,'','复制'+roles[i]+' '+hex);
  });
  return `<span class="chat-palette${labels?' is-named':''}" role="group" aria-label="${item.zh}配色">${buttons.join('')}</span>`;
}
function chatTypes(samples){
  return `<span class="chat-types">${samples.map(({role,text,type,size,weight,lineHeight,family})=>
    `<span><small>${role} · 首选 ${esc(family.split(',')[0])}</small><span style="${esc(type)}">${esc(text)}</span><small>${size}px · 字重 ${weight} · ${lineHeight}</small></span>`
  ).join('')}</span>`;
}
function botReply(item,text,index,samples,request){
  const wantsCode=/\bcss\b|样式表|代码/i.test(request);
  const guide=styleNotes.get(item.id),palette=text.includes(item.design.colors[3]);
  const next=text.startsWith('可以试试「');
  const parts=text.split('\n\n',samples?1:undefined).map(part=>{
    const note=guide.notes.find(n=>n.text===part);
    const heading=note?.label||(part===guide.caution?'容易忽略的细节':'');
    return `<span class="chat-paragraph">${heading?'<strong>'+esc(heading)+'</strong>':''}${esc(part)}</span>`;
  }).join('');
  const options=wantsCode&&samples?control('types',index,ic('Code')+'复制排版 CSS'):wantsCode&&palette?control('tokens',item.id,ic('Code')+'复制 CSS 色板'):
    next?control('try',item.id,'打开'+scenes[suggestedScene(item)][0]+ic('ArrowUpRight')):'';
  return `<div class="chat-line theirs"><span><b class="chat-source">${ic('Sparkles')}${item.zh} · 设计助手</b>${parts}${samples?chatTypes(samples):palette?chatPalette(item,true):''}<span class="chat-response-actions">${control('quote',index,ic('Copy')+'复制回答')}${options}</span></span></div>`;
}
function conversationReply(room,text){
  if(/颜色|配色|色板|色调/.test(text))return [
    '好，就用这组颜色吧。标题你更喜欢哪一版？',
    '日落前半小时还有一点蓝调，正好可以对照这组颜色。到海边再试试。',
    '我也喜欢。把照片上的字移到页边，试试用留白衬出这片蓝。'
  ][room];
  if(/看展|这个展|展览|展厅|美术馆/.test(text))return ['我想看看展签上的中英文字排版。到时候一起去吧！','好啊，周六下午去美术馆，看完展一起去拍日落。','可以把看展的笔记放在旅行手记后面，做成这一期的尾声。'][room];
  if(/几点|时间|周六|明天/.test(text))return ['好，明天上午一起看首页。','拍日落的集合时间记在这里了。','我明天上午把封面发过来。'][room];
  if(/标题|文字|字号|排版/.test(text))return ['试试小一档的标题，给旁边的留白多分一点空间。','我把每张照片的拍摄时间补到图注里。','我把那行字放到照片上方，留出海平线。'][room];
  return ['我会和上一版一起对照，稍后看细节。','好，我先把集合点记在行程里。','好，顺便读一下这篇手记吧，看看题图合不合适。'][room];
}

function chatProof(s,item){
  if(s.room===0){
    const size=s.typeSize;
    if(studyItem?.id==='soft-glow'){
      const samples=[20,24].map((n,i)=>{
        const tag=size===n?'strong':'span';
        return control('headline',n,`<${tag} style="font-size:${n}px">沿途的光</${tag}><small>${i?'B':'A'} · ${n}px</small>`,'','选择 '+n+' 像素标题，随回复引用',size===n);
      });
      return `<span class="chat-insert chat-headline">
        <span class="chat-rule"><small>首页题签</small>${chatPalette(item)}</span>
        <span role="group" aria-label="选择回复引用的标题" class="glow-proofs">${samples.join('')}</span>
      </span>`;
    }
    const sizes=[20,24].map((n,i)=>control('headline',n,(i?'B':'A')+' · '+n+'px','','预览 '+n+' 像素标题',size===n));
    return `<span class="chat-insert chat-headline">
       <span class="chat-rule"><small>首页题签</small>${chatPalette(item)}</span>
       <strong style="font-size:${size}px">沿途的光</strong>
       <span role="group" aria-label="对照标题字号" class="chat-switch">${sizes.join('')}</span>
     </span>`;
  }
  if(s.room===2){
    const cover=`<span class="chat-title"><small>FIELDNOTES　06</small><strong>沿海的慢车</strong></span>`;
    const label=s.overprint?'改用留白':'试试叠字';
    return `<span class="chat-insert chat-print">
      <span class="chat-cover" data-overlay="${s.overprint}">${artwork(1,'',true)}${cover}</span>
      <span class="chat-options">${control('overprint','',ic('Type')+label)}${control('share','journal','读原文'+ic('ArrowUpRight'))}</span>
    </span>`;
  }
  if(!s.museum){
    const plan=`<span class="chat-date"><b>周六</b><time>16:30</time></span>
      <span><b>青园站南出口</b><small>步行去海边拍日落</small></span>`;
    return `<span class="chat-insert chat-plan"><span class="chat-meeting">${plan}</span>
      <span class="chat-options">${control('museum','',ic('Plus')+'顺路看展')}${control('meeting','',ic('Copy')+'复制约定')}</span></span>`;
  }
  const [date,,,title,,hall]=exhibitions[0],plan=sessions.get('tickets')?.plans[0],ticket=plan?.ticket;
  const time=ticket?.time??plan?.time??1;
  const end=entryTime(time,exhibitionWalks[0].at(-1)[0]+10);
  const label=plan?.editing?'继续改签':ticket?'查看票面':'选场次';
  return `<span class="chat-insert chat-plan">
    <span class="chat-meeting">
     <span class="chat-thumb">${exhibitionArt(item.id,0)}</span>
     <span><b>${title}</b><small>${date}<span class="chat-hall">　${hall}</span> · ${ticketTimes[time]}</small></span>
    </span>
    <small class="chat-then">${ic('Sunset')}${end} 出馆去海边</small>
    <span class="chat-options">${control('share','guide',ic('Navigation')+'到馆路线')}${control('share','tickets',label+ic('ArrowUpRight'))}</span>
  </span>`;
}
function chatDestination(key){
  const target=session(key);
  if(key==='tickets'){target.show=0;target.reverse=false}
  if(key==='journal')products.get(key).act(target,'feature',1);
  if(key==='guide'){
    if(target.to!==0||target.done){target.leg=0;target.to=0}
    target.done=false;target.running=true;
  }
}
function roomLinks(s,channel,id){
  return `<div class="chat-rooms" role="group" aria-label="会话"><h4>${id==='feishu'?'项目群':id==='twitch'?'直播频道':channel?'工作频道':'消息'}</h4>
    ${chatRooms.map(([name,team,,,last],i)=>{
      const pending=s.drafts[i]&&i!==s.room;
      const preview=pending?s.drafts[i]:(s.threads[i].at(-1)?.[1]||last);
      const text=`${authorBadge(i)}<span><b>${id==='feishu'?team:channel?'# '+team:name}</b>
        ${pending?'<em>'+ic('PenLine')+'草稿</em>':''}<small>${channel&&!pending?name+' · ':''}${esc(preview)}</small></span>`;
      return control('room',i,text,pending?'has-draft':'',(channel?team+' · ':'')+name+(pending?'，有草稿':''),s.room===i);
    }).join('')}</div>`;
}
function chatLine(self,msg,item,s,bot,index,style,time,samples,last){
  if(bot&&!self)return botReply(byId.get(style)||item,msg,index,samples,s.bot[index-1]?.[1]||'');
  const channel=isChannel(item.id);
  const stamp=bot?'':`<small class="chat-stamp">${time||'10:'+['18','21','23'][index]}${self&&time&&!channel?ic('Check'):''}</small>`;
  const author=channel?`<b class="chat-speaker">${self?'我':chatRooms[s.room][0]}${stamp}</b>`:'';
  const proof=last&&!self&&!bot?chatProof(s,item):'';
  const quote=studyItem?.id==='soft-glow'&&self&&[20,24].includes(samples)?
    `<small class="glow-quote">沿途的光　${samples===20?'A':'B'} · ${samples}px</small>`:'';
  const liked=s.hearts[s.room].includes(index),label=liked?'取消喜欢这条消息':'喜欢这条消息';
  const reaction=item.id==='soft-glow'&&!self?glyphKey('reaction',index,'Heart',label,liked):'';
  const count=2+Number(liked);
  const tally=item.id==='discord'&&index===0?control('reaction',index,ic('Heart',liked?'filled':'')+count,'chat-tally',label+'，已有 '+count+' 人喜欢',liked):'';
  return `<div class="chat-line ${self?'mine':'theirs'}">${!bot&&(!self||channel)?authorBadge(self?6:s.room):''}<span>${author}${quote}${esc(msg)}${channel?'':stamp}${tally}${proof}</span>${reaction}</div>`;
}
function chatHistory(list,item,s,bot){
  const lines=list.map(([self,msg,style,time,samples],i)=>chatLine(self,msg,item,s,bot,i,style,time,samples,i===list.length-1));
  if(lines.length<4)return lines.join('');
  const prior=lines.splice(0,lines.length-2);
  const label=bot?'之前的 '+prior.length/2+' 组问答':'更早的 '+prior.length+' 条消息';
  return `<details class="chat-history" open>
    <summary>${ic('History')}${label}${ic('ChevronDown')}</summary>
    ${prior.join('')}
  </details>
  <small class="chat-divider">${bot?'最新问答':prior.length===3?'本次对话':'最新消息'}</small>
  ${lines.join('')}`;
}
product('chat',{
  create:()=>({room:0,threads:[[],[],[]],hearts:[[],[],[]],bot:[],drafts:['','','',''],typeSize:24,overprint:false,museum:false,cleared:[]}),
  render(s,item){
    const bot=(studyItem&&isAssistant(item)),n=bot?3:s.room;
    const user=chatRooms[s.room],channel=isChannel(item.id),list=bot?s.bot:[[0,user[2]],[1,user[3]],[0,user[4]],...s.threads[n]];
    const rail=item.id==='discord'?'<nav class="community-rail" aria-label="频道快捷方式">'+
      chatRooms.map((row,i)=>control('shortcut',i,artwork([0,1,3][i]),'',row[1],s.room===i)).join('')+'</nav>':'';
    const rooms=bot?'':rail+roomLinks(s,channel,item.id);
    const reset=s.cleared[n]?control('recover','',ic('Undo2')+' 撤销重置','pd-plain'):control('clear','',ic('RotateCcw')+' 重置','pd-plain');
    const composer=`<form data-form="chat" class="chat-form">
      <textarea name="message" rows="1" maxlength="180" required autocomplete="off" aria-label="消息" enterkeyhint="send" data-field="message" placeholder="${bot?'询问配色、排版或常见问题':'发给'+(channel?user[1]:user[0])}">${esc(s.drafts[n]).replace(/^\n/,'\n\n')}</textarea>
      <button class="pd-primary" aria-label="发送"${s.drafts[n].trim()?'':' disabled'}>${ic(bot?'ArrowUp':'Send')}</button>
    </form>`;
    return `<div class="chat-stage ${bot?'bot':''}">${rooms}
     <div class="chat-window">${headbar(bot?(item.id==='zhihu'?'设计问答':'设计助手'):item.id==='feishu'?user[1]:channel?'# '+user[1]:user[0],bot?'Sparkles':'MessageCircle',reset,bot?'本地问答':channel?user[0]:user[1])}
     <div class="chat-scroll" role="log">${bot&&!list.length?
       `<div class="pd-empty">${item.id==='claude'?sv('48 48',fills(18,i=>'<path transform="rotate('+(i*20+(i%2?3:0))+' 24 24)" d="M22 25L'+(21+i%3)+' '+(1+i%4)+'h'+(3+i%3)+'L26 24Z" fill="currentColor"/>'),'chat-sun'):ic('Sparkles')}<h2>${assistantHeadlines[item.id]||'聊聊这个界面'}</h2>
       <p>${styleNotes.get(item.id).lead}</p>${chatPalette(item)}</div>`:
       chatHistory(list,item,s,bot)}</div>
     ${bot?'<div class="chat-suggestions">'+chatSeeds.map((_,i)=>control('seed',i,seedLabel(item.id,i))).join('')+'</div>':''}
     ${composer}<small class="chat-policy">${ic('LockKeyhole')}${bot?'回答来自本站风格指南 · ':''}对话仅在本次打开期间保留</small>
     </div></div>`;
  },
  mount(s,root){
    const log=$('.chat-scroll',root),history=$('.chat-history',root);
    const field=$('.chat-form textarea',root);
    const send=e=>{
      if(e.key!=='Enter'||e.isComposing||e.shiftKey||e.defaultPrevented)return;
      e.preventDefault();
      if(field.value.trim())field.form.requestSubmit();
    };
    field.addEventListener('keydown',send);
    let width=0,observer;
    const fade=()=>log.classList.toggle('has-more',!!history?.open&&log.scrollHeight-log.scrollTop>log.clientHeight+2);
    const reset=()=>{log.scrollTop=0;fade()};
    if(history){
      // Measure with the summary hidden. Keep a deliberately opened thread open on resize.
      const fit=()=>{
        const size=log.getBoundingClientRect().width;
        if(size===width){fade();return}
        const expanded=width&&history.open&&!history.classList.contains('fits');
        width=size;
        history.open=true;
        history.classList.add('fits');
        if(log.scrollHeight>log.clientHeight+2){
          history.classList.remove('fits');
          if(!expanded)history.open=false;
        }
        fade();
      };
      fit();
      observer=new ResizeObserver(fit);
      observer.observe(log);
      history.addEventListener('toggle',reset);
      log.addEventListener('scroll',fade,{passive:true});
    }
    return ()=>{
      field.removeEventListener('keydown',send);
      history?.removeEventListener('toggle',reset);
      log.removeEventListener('scroll',fade);
      observer?.disconnect();
    };
  },
  act(s,op,k,item,root,event){
    if(op==='ink'){copyText(k,'色值');return false}
    if(op==='quote'){copyText(s.bot[+k][1],'回答');return false}
    if(op==='tokens'){copyText(colorVariables(byId.get(k)),'CSS 色板');return false}
    if(op==='types'){copyText(typeCSS(s.bot[+k][4]),'排版 CSS');return false}
    if(op==='try'||op==='share'){
      if(op==='share')chatDestination(k);
      const id=op==='try'?k:item.id,scene=op==='try'?suggestedScene(byId.get(k)):k;
      followMessage(id,scene,event.target.closest('button'),(studyItem&&isAssistant(item))?'设计问答':chatRooms[s.room][isChannel(item.id)?1:0]);
      return false;
    }
    if(op==='meeting'){copyText('周六 16:30 · 青园站南出口集合，步行去海边拍日落。','约定');return false}
    const n=(studyItem&&isAssistant(item))?3:s.room;
    if(op==='reaction')toggleIn(s.hearts[s.room],+k);
    if(op==='room'||op==='shortcut'){s.room=+k;return}
    if(op==='recover'){
      const {messages,draft,choice,hearts}=s.cleared[n];
      if(hearts)s.hearts[n]=hearts;
      if(n===3)s.bot=messages;else s.threads[n]=messages;
      Object.assign(s,choice);s.drafts[n]=draft;s.cleared[n]=null;
      return 'clear/';
    }
    if(op==='clear'){
      const choice=[{typeSize:s.typeSize},{museum:s.museum},{overprint:s.overprint},{}][n];
      const messages=n===3?s.bot:s.threads[n];
      const hearts=s.hearts[n];
      if(messages.length||s.drafts[n]||hearts?.length||s.typeSize!==24&&n===0||s.museum&&n===1||s.overprint&&n===2)s.cleared[n]={messages,draft:s.drafts[n],choice,hearts};
      if(hearts)s.hearts[n]=[];
      if(n===3)s.bot=[];else s.threads[n]=[];
      if(n===0)s.typeSize=24;
      if(n===1)s.museum=false;
      if(n===2)s.overprint=false;
      s.drafts[n]='';
      return s.cleared[n]?'recover/':'clear/';
    }
    s.cleared[n]=null;
    if(op==='headline')s.typeSize=+k;
    if(op==='overprint')s.overprint=!s.overprint;
    if(op==='museum'){s.museum=true;return 'share/tickets'}
    if(op==='seed'){chatSeed(s,k,item);return 'seed/'+k}
  },
  input(s,key,value,root){
    const n=$('.bot',root)?3:s.room;
    s.drafts[n]=value;
    if(s.cleared[n]){
      s.cleared[n]=null;
      $('[data-op=recover]',root).outerHTML=control('clear','',ic('RotateCcw')+' 重置','pd-plain');
    }
    $('.chat-form button',root).disabled=!value.trim();
  },
  submit(s,form,data,item){
    const text=data.get('message').trim();if(!text)return false;
    const bot=(studyItem&&isAssistant(item));
    const time=messageTime();
    if(bot)askGuide(s,text,item);
    else{
      if(s.room===1&&/看展|这个展|展览|展厅|美术馆/.test(text))s.museum=true;
      const sent=[1,text,null,time];
      if(studyItem?.id==='soft-glow'&&s.room===0)sent.push(s.typeSize);
      s.threads[s.room].push(sent,[0,conversationReply(s.room,text),null,time]);
    }
    s.cleared[bot?3:s.room]=null;
    s.drafts[bot?3:s.room]='';return 'field:message';
  }
});
