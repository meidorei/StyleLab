// Each loader is built out of small CSS shapes. No timers or network jobs run on page load.
const loaderStudies=`
fold-sheet|纸张折叠|Paper Fold|用三角折角和明暗交替表现纸面翻折。|DCE7F9 214798 789DEA FFFFFF|4
signal-return|信号回转|Signal Return|三道弧线向外依次点亮，再向圆心退回。|1E2129 76E4C7 448378|3
tide-ring|潮环|Tide Ring|错开细环的缩放时间，形成向外传递的潮汐。|D9F6F6 176772 38AEB6|4
stack-blocks|叠块|Stack Blocks|三个等距的平面依次抬升，落下后重新对齐。|FCEADE BF4B25 FF8256|3
beat-bounce|节拍弹跳|Beat Bounce|落地时短暂压扁，弹起时沿运动方向拉伸。|FFDF66 312511 F8F1D5|3
floating-type|浮字|Floating Text|把延迟分配到每个字母，让阅读方向与波动方向一致。|F8DCED 752455 E04199|7
dot-field|点阵波|Dot Field|以横纵坐标之和决定起始时间，让光点沿对角线移动。|0C241B CDFB87 579D5D|25
sand-turn|翻转沙漏|Sand Turn|上半部分逐渐变空，翻转后的下半部分接续相同节奏。|F5EFE0 6C4F2F D8842C|2
draft-card|文稿骨架|Article Skeleton|预先占据标题和段落的空间，用微光提示内容正在读取。|E9EEF3 384F68 D3DCE9 FFFFFF|5
clock-hands|时针|Clock Hands|长短两针使用不同周期，让等待时间具有可辨认的节拍。|F4F4EC 282923 DE522C|2
orbit-pair|双星绕行|Orbit Pair|用两条倾斜轨道和不同颜色区分两个运动物体。|1A1433 FF8E96 9B99FE|2
level-bars|电平|Level Bars|变化的条形高度交错起伏，适合音频初始化。|E7E4FF 5036C5 987CFF|9
square-lap|绕方|Square Track|沿正方形的四条直边匀速移动，让转角成为节拍。|223347 E3F0FF FFA554|1
pendulum|摆锤|Pendulum|首尾小球分别摆出，中间小球保持位置，产生动量传递的错觉。|F0E4CD 443321 C86B35|5
nested-squares|回字|Nested Squares|多层方框依次旋转四分之一圈，留白随之改变。|182925 C2EDCC 80BCA2|4
gap-ring|缺环|Broken Ring|对称的缺口以不同速度旋转，让圆心保持安静。|FAE6D9 AB4019 E98447|2
pixel-snake|方阵蛇|Pixel Snake|边缘像素按顺序闪动，尾部通过透明度逐级减弱。|15161D 8FF4EF 6F83DA|9
flip-tile|翻块|Flip Tile|方片沿两条不同的轴交替翻转，侧面短暂收成一条线。|E9EAB3 263C2A 709154|1
`;
function runStudy(a,start){
 const button=a.find('button'),label=a.find('.ml-status');
 a.step(+start);button.setAttribute('aria-pressed',start);button.setAttribute('aria-label',start?'暂停动画':'播放动画');
 label.innerHTML=ic(start?'Pause':'Play')+(start?'暂停':'播放');
}
for(const row of loaderStudies.trim().split('\n')){
 const [id,zh,en,desc,palette,count]=row.split('|'),[ground,ink,accent]=palette.split(' ');
 add('motion',[id,zh,en,desc,'点按播放或暂停，展开后可以调整速度，也可以重置。','加载反馈 过渡动画',palette,'UI Moments loader loading 加载器'].join('|'));
 demo(id,()=>`<button class="ml-stage" data-act="play" aria-label="播放动画" aria-pressed="false" style="background:#${ground};color:#${ink};--highlight:#${accent}"><span class="ml-object" aria-hidden="true">${fills(+count,i=>`<i style="--i:${i};--wave:${Math.floor(i/5)+i%5}">${id==='floating-type'?'LOADING'[i]:''}</i>`)}</span><span class="ml-status">${ic('Play')}播放</span></button>`,{
  action:a=>runStudy(a,!a.s.n),play(a){if(a.s.n)a.find('.ml-object').getAnimations({subtree:true}).forEach(anim=>{anim.currentTime=0});else runStudy(a,true)}
 })
}
