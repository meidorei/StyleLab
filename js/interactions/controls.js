// Independent controls for the catalog, comparison pane and detail dialog.
add('ux',`
ink-switch|墨滴开关|Ink Switch|把扩散的墨色限制在胶囊内部，圆点的位置同时传达开关状态。|点击开关，比较墨色铺满和收回时的变化。|系统设置 模式切换|EFEEE5 161A15 C4EA78 FFFFFF
detent|刻度旋钮|Detent Dial|环形刻度和离散刻点让旋钮每转一格都有清晰的落点。|沿外圈转动，或从中心拖动。也可以用方向键逐格调整音量。|音频设备 仪表|292B30 45484E E2E3E6 FFB873
odometer|滚轮步进器|Odometer Stepper|数字固定等宽，让变化的位数沿加减方向滚入。|试着从 09 加到 10，或按减号反向滚动。|数量选择 计时器|E0E7FA FFFFFF 1A2B56 3462FA
leaf-tabs|翻页标签|Leaf Tabs|标签与纸张使用相同的颜色，选中项自然接到对应内容。|依次选择三个标签，查看不同的旅行笔记。|内容浏览 资料夹|F4C985 FFF2D4 F69D82 212118
tide-progress|潮汐进度|Tide Progress|用起伏的波峰表现液面，数字给出精确的进度。|拖动下方滑块，改变水位和百分比。|完成进度 饮水记录|DEF3F9 80D8EF 1181B1 163C58
strike|划线清单|Stroke Checklist|笔划沿着文字展开，勾选与取消保持相同的节奏。|勾选任意一行，试试全部完成后再取消。|待办 清单|FDF6E6 253D35 D8E7BE FF9656
pebble|石子评分|Pebble Rating|不规则形状逐颗点亮，文字解释档位的含义。|点选一到五颗石子，修改你的评分。|用户反馈 满意度|193D31 375F51 E9FEA1 F6FADA
notches|档位滑块|Notch Slider|每个刻度对应明确档位，已选范围会以另一种颜色标出。|点按档位或左右拖动，选择新的风速。|控制面板 设备|F0F1F5 181D28 D0D2DF 6A57D2
strength|强度指示器|Strength Meter|用字符组合样例演示分级反馈，文字与色条同时变化。|切换样例，或编辑演示文字。请勿输入真实密码。|输入反馈 表单|E9E8FA 2B2752 DE6A52 28704F
chips|标签输入|Chip Input|输入内容确认后成为可移除的独立标签，并保留键盘焦点。|输入标签并回车或点加号。点标签移除，空输入时也能按退格删除。|筛选 表单|EAEDF1 FFFFFF CFE4FA 193C65
plans|方案选择|Plan Picker|把价格和核心权益放在同一位置，勾选标记跟随当前方案。|在个人与团队两档之间切换，查看费用。|订阅 定价|23232F 343344 DAD1FF FFFFFF
copy-morph|复制按钮|Copy Morph|复制后以勾号和简短文字替换原图标，稍后自动复原。|点击复制按钮，将示例色值放入剪贴板。|色板 代码片段|E9E5D8 FFFDFA 285647 C3EF9A
plane-send|纸飞机发送|Paper Plane Send|把发送动作和离开的纸飞机连在一起，用回执说明结果。|编辑短句后发送，查看本地模拟回执。|聊天 短信|CFDEF9 FFFFFF 305FDC 1B2A47
download-ring|下载进度环|Download Ring|在按钮周围绘制进度，把开始、暂停和完成放在同一触点。|点击模拟下载，中途再点暂停或继续。不会写入文件。|文件管理 离线缓存|172132 25344C 79DDC8 F5FAFF
pin-shake|验证码反馈|Code Shake|输入满四位后就地反馈结果，错误时保留输入方便修改。|试试任意四位数字，再用演示码 1234 通过。|输入校验 表单|F5F2EB FFFFFF 23342F D45638
bell|通知铃|Bell Toggle|用铃铛的摆动和文字同时提示订阅状态。|按铃开启或关闭演示通知，不会请求系统权限。|订阅 提醒|FFE0AA FFB235 3D2A1A FFF5D9
`);
const controlFrame=(body,caption='')=>`<div class="mc-box">${body}${caption?'<small>'+caption+'</small>':''}</div>`;
const controlRange=(name,value,max,cls='')=>`<input type="range" class="${cls}" aria-label="${name}" min="0" max="${max}" value="${value}">`;
const momentSwitch=(s,name,inside,cls='')=>`<button type="button" aria-label="${name}" class="${cls}" data-act="toggle" role="switch" aria-checked="${!!s.n}">${inside}</button>`;
const liveValue=(a,text)=>{a.find('output').textContent=text};
demo('ink-switch',s=>controlFrame(momentSwitch(s,'专注模式','<i></i><b></b>'),'专注模式　'+(s.n?'开':'关')),{
 stable:true,action(a){
  a.step(1-a.s.n);a.find('button').setAttribute('aria-checked',!!a.s.n);a.find('small').textContent='专注模式　'+(a.s.n?'开':'关')
 }
});
demo('detent',()=>controlFrame(`<div class="mc-knob" style="--v:7">${fills(11,i=>`<i class="${i<=7?'lit':''}" style="--i:${i}"></i>`)}<b></b>${controlRange('音量',7,10)}</div>`,'音量　<output>70</output>'),{
 mount(a){
  const input=a.find('input');
  bindRotary(a.find('.mc-knob'),input,130);
  input.setAttribute('aria-valuetext','70%');
 },
 on:{input(a,e){
  a.find('.mc-knob').style.setProperty('--v',e.target.value);
  a.all('.mc-knob i').forEach((tick,i)=>tick.classList.toggle('lit',i<=+e.target.value));
  e.target.setAttribute('aria-valuetext',e.target.value*10+'%');
  liveValue(a,e.target.value*10)
 }}
});
demo('odometer',s=>controlFrame(`<div class="mc-step">${icoBtn('Minus','minus','减少一位')}<output class="${s.dir||''}">${String(s.v??9).padStart(2,'0')}</output>${icoBtn('Plus','plus','增加一位')}</div>`,'同行人数　/　01 – 20'),{
 action(a,act){
  const s=a.s,delta=act==='plus'?1:-1;
  s.dir=delta>0?'mc-up':'mc-down';s.v=Math.max(1,Math.min(20,(s.v??9)+delta));a.redraw();
  const end=s.v===20||s.v===1;
  if(end){a.find('[data-act="'+(s.v===20?'minus':'plus')+'"]').focus({preventScroll:true});a.find('[data-act="'+act+'"]').disabled=true}
 }
});
const notebook=[
 ['山野','高地来信',0,'日出前攀上山脊，第一束光落在雪线上。'],
 ['海边','潮水的方向',1,'海风越过松树，白帆慢慢划向远处。'],
 ['城市','雨落京都',12,'檐下的雨停了，庭院里只剩水滴声。']
];
demo('leaf-tabs',s=>controlFrame(`<div class="mc-pages" style="--page:var(--p${s.n})"><div>${notebook.map(([t],i)=>`<button data-act="pick-${i}" aria-pressed="${i===s.n}" style="background:var(--p${i})">${t}</button>`).join('')}</div><section>${artwork(notebook[s.n][2])}<p>NOTES　/　0${s.n+1}<b>${notebook[s.n][1]}</b><span>${notebook[s.n][3]}</span></p></section></div>`));
demo('tide-progress',()=>controlFrame(`<div class="mc-tide" style="--water:62%"><i></i><output>62%</output></div>${styledRange('water','水位百分比',62,0,100,'%')}`),{
 on:{input(a,e){syncRange(e.target);const t=e.target.value+'%';const tide=a.find('.mc-tide');tide.style.setProperty('--water',t);tide.classList.toggle('full-tide',t==='100%');liveValue(a,t)}}
});
demo('strike',s=>{
 const done=s.done??[true,false,false];
 return controlFrame('<div class="mc-list">'+['检查版面','选取封面','发布周刊'].map((t,i)=>`<button data-act="${i}" aria-pressed="${done[i]}"><i>${ic('Check')}</i><span>${t}</span></button>`).join('')+'</div>','今日任务　<output>'+done.filter(Boolean).length+' / 3</output>')
},{action(a,k,el){
 const done=a.s.done??=[true,false,false];done[k]=!done[k];el.setAttribute('aria-pressed',done[k]);liveValue(a,done.filter(Boolean).length+' / 3')
}});
demo('pebble',s=>{
 const n=s.val??3;
 return controlFrame('<div class="mc-rank">'+fills(5,i=>`<button data-act="rank-${i+1}" aria-label="${i+1} 分" aria-pressed="${i+1===n}" class="${i<n?'lit':''}">${i+1}</button>`)+'</div>',['很不满意','有待改进','还不错','很喜欢','非常满意'][n-1]+'　·　'+n+' / 5')
},{action(a,k){a.s.val=+k.slice(5);a.redraw()}});
demo('notches',()=>controlFrame(`<div class="mc-scale" style="--v:3">${fills(6,i=>`<span class="${i===3?'at':''}">${i}</span>`)}${controlRange('风速档位',3,5)}</div>`,'风速　<output>3 档</output>'),{
 on:{input(a,e){const v=+e.target.value,text=v?v+' 档':'关闭';a.find('.mc-scale').style.setProperty('--v',v);a.all('.mc-scale span').forEach((el,i)=>el.classList.toggle('at',i===v));liveValue(a,text);e.target.setAttribute('aria-valuetext',text)}}
});
const strengthExamples=['cloud','Studio26','Tea!Time#25'];
function gradeExample(a){
 const v=a.find('input').value;
 const score=v.length?1+Number(v.length>=8)+Number(/\d/.test(v)&&/[A-Za-z]/.test(v))+Number(/[^A-Za-z\d]/.test(v)&&v.length>=10):0;
 a.step(score);liveValue(a,['待输入','简单','一般','较丰富','丰富'][score]);
 a.all('.mc-grade i').forEach((el,i)=>el.classList.toggle('lit',i<score))
}
demo('strength',()=>controlFrame(`<div class="mc-grade"><label>字符样例　·　勿填真实密码<output></output></label><div class="row"><input type="text" aria-label="演示文字" value="Studio26" maxlength="24" autocomplete="off">${icoBtn('Shuffle','swap','换一个样例')}</div><div class="row">${fills(4,()=>'<i></i>')}</div></div>`),{
 mount:gradeExample,on:{input:gradeExample},action(a){const input=a.find('input');input.value=strengthExamples[(strengthExamples.indexOf(input.value)+1)%3];gradeExample(a)}
});
function addChip(a){
 const input=a.find('input'),v=input.value.trim(),all=a.s.chips??=['摄影','设计'];
 if(!v||all.includes(v)||all.length>=4){liveValue(a,all.length>=4?'最多四个标签':v?'已有此标签':'请先输入内容');input.focus();return}
 all.push(v);a.redraw();a.find('input').focus({preventScroll:true})
}
demo('chips',s=>controlFrame(`<div class="mc-chips"><div class="row">${(s.chips??['摄影','设计']).map((t,i)=>btn(esc(t)+ic('X'),'rm-'+i,'移除'+t)).join('')}</div><div class="row"><input type="text" aria-label="添加标签" maxlength="6" autocomplete="off" placeholder="新标签…">${icoBtn('Plus','add','添加标签')}</div></div>`,'<output>输入后按回车　·　最多 4 个</output>'),{
 action(a,k,el){
  if(k==='add')return addChip(a);
  (a.s.chips??=['摄影','设计']).splice(+k.slice(3),1);
  el.remove();
  a.all('[data-act^="rm-"]').forEach((b,i)=>b.dataset.act='rm-'+i);
  liveValue(a,'输入后按回车　·　最多 4 个');a.find('input').focus({preventScroll:true})
 },
 on:{keydown(a,e){if(e.isComposing||!e.target.matches('input'))return;if(e.key==='Enter'){e.preventDefault();addChip(a)}if(e.key==='Backspace'&&!e.target.value)a.all('[data-act^="rm-"]').at(-1)?.click()}}
});
demo('plans',s=>controlFrame(`<div class="mc-plans">${[['个人','1 席位','19'],['团队','5 席位','69']].map(([name,num,price],i)=>`<button data-act="pick-${i}" aria-pressed="${s.n===i}"><span>${name} ${s.n===i?ic('CircleCheck'):ic('Circle')}</span><b>¥${price}</b>${num}</button>`).join('')}</div>`,'每月合计　¥'+(s.n?69:19)));
demo('copy-morph',()=>controlFrame(btn('<i></i>#285647 <span>'+ic('Copy')+'</span>','copy','复制色值 #285647')+'<small role="status">点按复制色值</small>'),{
 mount(a){a.onCleanup(()=>{delete a.s.copyRequest})},
 async action(a,k,button){
  a.cancel();
  const request=a.s.copyRequest=Symbol(),value=button.textContent.trim();
  const current=()=>a.s.copyRequest===request&&button.isConnected;
  const icon=button.querySelector('span'),status=a.find('small');
  icon.innerHTML=ic('Copy');status.textContent='正在复制…';
  try{
   await navigator.clipboard.writeText(value)
  }catch{
   if(!current())return;
   status.textContent='请手动复制色值';window.prompt('请复制以下内容',value);return
  }
  if(!current())return;
  icon.innerHTML=ic('Check');status.textContent='已复制色值';
  a.later(()=>{icon.innerHTML=ic('Copy');status.textContent='点按复制色值'},1800)
 }
});
demo('plane-send',s=>controlFrame(`${s.n?'<div class="mc-sent"><span>'+esc(s.msg)+'</span><small>'+ic('CheckCheck')+'已模拟发送</small></div>':''}
 <div class="mc-compose row"><input type="text" aria-label="演示消息" autocomplete="off" maxlength="32" value="${s.n?'':'周六一起去看展？'}" placeholder="写条消息…">${icoBtn('Send','go','发送演示消息')}</div>`,s.n?'':'本地模拟 · 消息不会发出'),{
 action(a){
  const el=a.find('input'),msg=el.value.trim();
  if(!msg){
   el.setAttribute('aria-invalid','true');el.placeholder='请先填写消息';el.focus({preventScroll:true});return;
  }
  a.s.msg=msg;a.step(1);a.find('button').disabled=true;el.readOnly=true;a.root.classList.add('sending');
  a.later(()=>{a.root.classList.remove('sending');a.redraw();a.find('input').focus({preventScroll:true})},softMotion.matches?0:550);
 },
 on:{
  keydown(a,e){if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input')){e.preventDefault();a.find('button').click()}},
  input(a,e){e.target.removeAttribute('aria-invalid');e.target.placeholder='写条消息…'}
 }
});
demo('download-ring',()=>controlFrame(btn(sv('100 100','<circle cx="50" cy="50" r="45" pathLength="100" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>')+'<span>'+ic('Download')+'</span>','go','模拟下载'),'<output>模拟下载　·　24 MB</output>'),{
 action(a,k,el){
  const s=a.s;a.cancel();s.running=!s.running;if(s.n===100)a.step(0);
  function tick(){
   if(s.running)a.step(Math.min(s.n+2,100));
   if(s.n===100)s.running=false;
   const text=s.n===100?'已完成，重新下载':s.running?'暂停下载':'继续下载';
   liveValue(a,s.n+'%　·　'+text);el.setAttribute('aria-label','模拟下载，'+text);el.style.setProperty('--v',s.n);
   el.querySelector('span').innerHTML=ic(s.n===100?'Check':s.running?'Pause':'Play');
   if(s.running)a.later(tick,90)
  }
  tick()
 }
});
function checkMockCode(a){
 const el=a.find('input'),v=el.value=el.value.replace(/\D/g,'').slice(0,4);
 a.all('.mc-code i').forEach((c,i)=>{c.textContent=v[i]||'';c.classList.toggle('active',i===v.length)});
 const status=v.length<4?0:v==='1234'?1:2;a.step(status);
 liveValue(a,['演示码　1 2 3 4','验证通过','请重试　·　演示码 1234'][status]);
 if(status===2)el.select()
}
demo('pin-shake',()=>controlFrame(`<div class="mc-code">${fills(4,()=>'<i></i>')}<input type="text" aria-label="四位演示码 1234" inputmode="numeric" autocomplete="off" maxlength="4"></div>`,'<output>演示码　1 2 3 4</output>'),{mount:checkMockCode,on:{input:checkMockCode}});
demo('bell',s=>controlFrame(momentSwitch(s,'提醒',ic(s.n?'BellRing':'Bell')+'<i></i>'),s.n?'已开启提醒':'点按开启提醒'));
