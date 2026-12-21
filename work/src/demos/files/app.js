'use strict';
const assets = [
  ['蘑菇台灯','灯具,橙色','#eb602d',248],
  ['弧柄马克杯','餐具,蓝色','#273eb7',218],
  ['口袋收音机','音响,便携','#84937e',289],
  ['玻璃花瓶','花器,橙色','#c5852e',193]
].map(([name,tags,color,kb],id) => ({name,tags,color,kb,id}));
const preview = file => `<span class="photo q${file.id}"></span>`;
$('#assets').innerHTML = assets.map(f => `<label><input type="checkbox" value="${f.id}" checked>${preview(f)}<b>${f.name}</b></label>`).join('');
const chosen = () => $$('#assets :checked').map(c => assets[c.value]);
const output = $('#output');
const job = requestSlot($('#status'),$('#cancel'),$('#retry'));
const source = new Image();
source.src = '../../media/goods.webp';
function download(name, text) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
}
function result(action, files) {
  const total = files.reduce((n,f) => n+f.kb,0);
  const list = files.map(f => f.name).join('、');
  const tags = [...new Set(files.flatMap(f=>f.tags.split(',')))];
  switch (action) {
    case 'inspect': output.innerHTML = files.map(f => `<p>${f.name} · ${f.kb} KB · 正方形</p>`).join(''); break;
    case 'tags': output.textContent = tags.join(' · '); break;
    case 'layout': output.innerHTML = `<div class="grid">${files.map(preview).join('')}</div>`; break;
    case 'palette': output.innerHTML = files.map(f => `<p><i style="background:${f.color}"></i>${f.color}　${f.name}</p>`).join(''); break;
    case 'pixels': {
      output.replaceChildren();
      for (const file of files) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 18;
        canvas.setAttribute('aria-label',file.name);
        const size = source.naturalWidth/2;
        canvas.getContext('2d').drawImage(source,file.id%2*size,Math.floor(file.id/2)*size,size,size,0,0,18,18);
        output.append(canvas);
      }
      break;
    }
    case 'stats': output.innerHTML = `<b>${files.length} 件 · ${total} KB</b>${tags.length} 个标签 · 平均 ${Math.round(total/files.length)} KB`; break;
    case 'export': {
      output.innerHTML = `<p>${list}</p><button>保存清单</button>`;
      $('button',output).onclick = () => download('商品清单.txt',files.map(f => f.name+' · '+f.tags+' · '+f.kb+' KB').join('\n'));
      break;
    }
  }
  return '已处理 ' + files.length + ' 件素材';
}
const verbs = {inspect:'检查图片',tags:'合并标签',layout:'拼合画册',palette:'提取配色',pixels:'渲染像素图',stats:'排队生成报表',export:'生成清单'};
for (const button of $$('#actions button')) button.onclick = () => {
  const files = chosen();
  const action = button.dataset.job;
  selectOne($$('#actions button'),button);
  output.textContent = files.map(f=>f.name).join('、');
  job.start('正在'+verbs[action]+'…', () => result(action,files),1800);
};

const checks = ['缩略图','商品描述','文件校验'].map(name => ({name,state:'未检查'}));
function drawChecks() {
  const running = checks.some(c=>c.state==='检查中');
  const done = checks.every(c=>c.state==='已通过');
  $('#abort').hidden = !running;
  $('#run').disabled = running || !chosen().length;
  $('#record').disabled = !done;
  $('#report').textContent = done ? '全部通过，可以交付' : running ? '等待所有检查完成' :
    checks.some(c=>c.state==='未通过') ? '未通过的项目可单独重试' : '还未检查';
  $('#checks').innerHTML = checks.map((c,i) => `<div class="between"><span>${c.name}</span><span>${c.state} ${c.state==='未通过' ? '<button data-index="'+i+'">重试</button>' : ''}</span></div>`).join('');
}
function runCheck(c,i) {
  c.state = '检查中';
  c.timer = setTimeout(() => {
    const failed = failOnce && i === 2;
    if (failed) failOnce = false;
    c.state = failed ? '未通过' : '已通过';
    drawChecks();
  },[700,1200,1900][i]);
}
function resetChecks() {
  for (const c of checks) {
    clearTimeout(c.timer);
    c.state = '未检查';
  }
  drawChecks();
}
$('#run').onclick = () => { checks.forEach(runCheck); drawChecks(); };
$('#checks').onclick = event => {
  const button = event.target.closest('button');
  if (button) {
    const i = +button.dataset.index;
    runCheck(checks[i],i);
    drawChecks();
  }
};
$('#abort').onclick = resetChecks;
$('#record').onclick = () => download('交付记录.txt',chosen().map(f=>f.name).join('、')+'\n'+checks.map(c=>c.name+' · '+c.state).join('\n'));
function sync() {
  const count = chosen().length;
  $('#selection').textContent = '已选 '+count+' / 4';
  selectOne($$('#actions button'),null);
  for (const button of $$('#actions button')) button.disabled = !count;
  job.stop(count ? '请选择处理方式' : '请先选择素材');
  output.textContent = '暂无处理结果';
  resetChecks();
}
$('#assets').onchange = sync;
sync();
