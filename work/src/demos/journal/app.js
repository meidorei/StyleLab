'use strict';
const posts = [
  ['林晓','把庭院借给一扇窗','在小巷尽头，找到一间能看见青苔的阅读室。'],
  ['北辰','拐角咖啡店的第一炉面包','七点开门，越过吧台能看到刚出炉的可颂。'],
  ['乔海','骑车回家，沿着雨后的街','从新桥到南门，一共穿过四个街区。'],
  ['子安','花园里的橙色周末','沿着河边走，城南的花园开始开放了。'],
  ['小乔','安静的午后阅读室','坐在窗边的木桌旁，手边有茶，背后是书。'],
  ['小青','一张咖啡地图','走过六家小店，记下我们最喜欢的窗边座位。'],
  ['知远','雨天的晚班车','骑楼下的路灯照亮了还开着门的杂货铺。'],
  ['六月','留住阳光的野花','社区花园的周末志愿者还缺两个人。'],
  ['文杳','光影与留白','午后的天井里，地板上有一道移动的光。']
].map(([author,title,body],id) => ({author,title,body,id,likes:128-id*9,on:false}));
const hints = ['搜索咖啡店','找一处周末花园','查找阅读室 ☕'];
let hint = 0;
let offset = 0;
let shown = 3;
let query = '';
const results = () => posts.slice(offset).concat(posts.slice(0,offset)).filter(p => (p.title+p.body+p.author).includes(query));
function updateLike(item, post) {
  item.setAttribute('aria-pressed',String(post.on));
  item.textContent = (post.on ? '♥ ' : '♡ ') + (post.likes + Number(post.on));
  item.setAttribute('aria-label', (post.on?'取消点赞':'点赞') + post.title + '，' + (post.likes+Number(post.on)));
}
function article(post) {
  const node = document.createElement('article');
  node.className = 'panel';
  node.dataset.id = post.id;
  node.innerHTML = `<div class="photo q${post.id%4}"></div><div>
    <div class="between"><small>${post.author}</small><button class="like"></button></div>
    <h2>${post.title}</h2><p>${post.body}</p><p role="status"></p></div>`;
  const button = $('.like',node);
  updateLike(button,post);
  button.onclick = () => {
    clearTimeout(post.timer);
    post.on = !post.on;
    updateLike(button,post);
    $('[role=status]',node).textContent = '';
    post.timer = setTimeout(() => {
      const target = $('#stories [data-id="'+post.id+'"]');
      if (failOnce) {
        failOnce = false;
        post.on = !!post.confirmed;
        if (target) {
          updateLike($('.like',target),post);
          $('[role=status]',target).textContent = '保存失败，已恢复原点赞状态';
        }
      } else post.confirmed = post.on;
    },500);
  };
  return node;
}
function list(append = false) {
  const entries = results().slice(0,shown);
  if (!append) $('#stories').replaceChildren();
  for (const p of entries.slice($('#stories').childElementCount)) $('#stories').append(article(p));
  $('#more').hidden = entries.length >= results().length;
  return entries.length ? '已显示 ' + entries.length + ' / ' + results().length + ' 篇手记' : '没有找到手记，试试其他关键词';
}
const searchJob = requestSlot($('#count'),$('#cancel'),$('#retry'));
function load(term, rotate) {
  searchJob.start(rotate ? '正在更新推荐…' : '正在查找…', () => {
    query = term;
    shown = 3;
    offset = rotate ? (offset+3)%posts.length : 0;
    return list();
  });
}
$('#refresh').onclick = () => { $('#query').value=''; load('',true); };
$('#search').onsubmit = e => { e.preventDefault(); load($('#query').value.trim(),false); };
$('#clear').onclick = () => {
  query = $('#query').value = '';
  shown = 3;
  offset = 0;
  searchJob.stop(list());
};
$('#tip').onclick = () => {
  hint = (hint+1)%hints.length;
  $('#query').placeholder = hints[hint];
  $('#query').focus();
};
$('#more').onclick = () => {
  const old = shown;
  shown += 3;
  searchJob.stop(list(true));
  $('#stories').children[old]?.querySelector('button').focus();
};
const reply = requestSlot($('#reply'),$('#stop'),$('#again'));
$('#question').onsubmit = e => {
  e.preventDefault();
  const text = $('#message').value.trim();
  if (!text) return $('#message').focus();
  const prompt = document.createElement('p');
  prompt.textContent = text;
  $('#chat').replaceChildren(prompt);
  reply.start('编辑正在回复…', () => {
    const match = posts.find(x => ['阅读','花园','雨','咖啡','面包'].some(k => text.includes(k) && x.title.includes(k)));
    const answer = document.createElement('b');
    answer.textContent = match ? '推荐阅读《'+match.title+'》。'+match.body : '这期还没有相关手记，可以问问咖啡或花园。';
    $('#chat').append(answer);
    return '已回复';
  },1800);
};
$('#query').placeholder = hints[0];
$('#count').textContent = list();
