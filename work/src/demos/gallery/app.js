'use strict';
const shows = [
  ['山与海', '沿着山脊，走到海风吹来的地方。', [
    ['破晓','雪线刚刚亮起，山脚的林子还在雾里。'],['岬角','海面没有船，红瓦下有人收起了遮阳伞。'],
    ['正午','一面向阳，一面背光。墙角留下了午后的第一道弧。'],['雨后','茶园里只有这一棵树，早晨的水汽停在树冠下。']]],
  ['烟火日常','在寻常街巷里，收集光的痕迹。',[
    ['窗边','沙发旁的小桌空着，窗框圈住了一整座花园。'],['早班','在第一班电车到站之前，点一杯浓缩。'],
    ['过街','一辆车从巷口经过，车轮切开倒映的灯牌。'],['金色花园','在一小片逆光里，花瓣显得很薄。']]]
];
let edition = 0;
let active = 0;
let back = false;
const picture = i => `<span class="photo q${i}" aria-hidden="true"></span>`;
function choose(i) {
  edition = i;
  const [title, summary, works] = shows[i];
  document.body.classList.toggle('city', !!i);
  selectOne($$('#edition button'), $$('#edition button')[i]);
  $('#exhibit').textContent = title;
  $('#volume').textContent = 'WEEKEND  /  0' + (i + 1);
  $('#summary').textContent = summary;
  $('#collage').innerHTML = [2,0,1].map(picture).join('');
  $('#frames').innerHTML = works.map(([name],n) =>
    `<button class="plain" data-work="${n}">${picture(n)}<strong>0${n+1}　${name}</strong></button>`).join('');
}
function display(i, reverse = false) {
  active = (i + 4) % 4;
  back = reverse;
  const [title, story] = shows[edition][2][active];
  $('#workTitle').textContent = title;
  $('#card').innerHTML = back ? `<span><b>${title} · ${edition ? '沈微' : '林川'}</b>${story}</span>` : picture(active);
  $('#card').setAttribute('aria-label', back ? story + '　查看照片' : title + '　查看作品说明');
  $('#page').textContent = (active+1) + ' / 4 · ' + (back ? '看照片' : '看说明');
}
function openWork(i) {
  display(i);
  $('#viewer').showModal();
}
$$('#edition button').forEach((b,i) => b.onclick = () => choose(i));
$('#enter').onclick = () => openWork(0);
$('#frames').onclick = e => {
  const item = e.target.closest('button');
  if (item) openWork(+item.dataset.work);
};
$('#close').onclick = () => $('#viewer').close();
$('#card').onclick = () => display(active, !back);
$('#prev').onclick = () => display(active - 1);
$('#next').onclick = () => display(active + 1);
$('#viewer').onkeydown = e => {
  if (e.key === 'ArrowRight') display(active+1);
  if (e.key === 'ArrowLeft') display(active-1);
};
choose(0);
