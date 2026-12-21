'use strict';
const packaged = false;
const byId = id => document.getElementById(id);
let selected = 'all';
const groups = Object.entries(projects);
const list = [['all',['全部项目','', '#503cbe']],...groups];
const items = id => trials.filter(t=>id==='all'||t.project===id);
byId('subtitle').textContent = groups.length+' 个离线项目 · '+trials.length+' 个动效试验，原版保留业务操作。';
byId('nav').innerHTML = list.map(([id,[name,,color]]) =>
  `<button data-id="${id}"><i style="--dot:${color}"></i>${name}<small>${items(id).length}</small></button>`).join('');
byId('project').innerHTML = list.map(([id,[name]])=>`<option value="${id}">${name}</option>`).join('');
function row(t) {
  return `<article class="trial" data-case="${t.id}">
    <div class="trial-head">
      <div><h3><a target="_blank" rel="noopener" href="${t.project}/index.html#${t.anchor}">${t.name} ↗</a></h3><small>${t.target}</small></div>
      <div class="actions"><button class="task" data-copy="task" aria-label="复制${t.name}任务">复制任务</button><button data-copy="review" aria-label="复制${t.name}验收">复制验收</button></div>
    </div>
    <details><summary>操作与验收</summary><div>
      <p><b>原版</b>${t.step}</p>
      <p><b>接入后</b>${t.check}</p>
      <code>${t.id}　·　${t.project}/index.html#${t.anchor}</code>
    </div></details>
  </article>`;
}
function render() {
  const term=byId('find').value.toLowerCase().trim();
  const blocks=[];
  for (const [id,[name,description,color]] of groups) {
    if (selected!=='all' && id!==selected) continue;
    const found = items(id).filter(t=>[name,id,t.name,t.id,t.target,t.step].join(' ').toLowerCase().includes(term));
    if (!found.length) continue;
    const url=id+'/index.html';
    blocks.push(`<section class="project" data-project="${id}" style="--dot:${color}">
      <div class="summary"><div>
        <h2>${name}<small>${found.length} 项</small></h2>
        <p>${description}</p><div class="actions">
        <a class="primary" href="${url}" target="_blank" rel="noopener">打开项目 ↗</a>
        ${packaged?' <a href="packages/'+id+'.zip" download>源码 ZIP ↓</a>':'<button data-build>打包说明</button>'}
        </div>
      </div>
      <a class="preview" target="_blank" rel="noopener" href="${url}" aria-label="打开${name}预览">
        <iframe loading="lazy" tabindex="-1" aria-hidden="true" inert title="${name}" src="${url}"></iframe>
      </a></div>
      ${found.map(row).join('')}
    </section>`);
  }
  byId('results').innerHTML=blocks.join('') || '<div class="panel stack"><h2>没有找到匹配的动效</h2><button data-reset>查看全部项目</button></div>';
}
function choose(id) {
  selected=id;
  byId('project').value=id;
  for (const b of byId('nav').children) b.setAttribute('aria-current',String(b.dataset.id===id));
  render();
}
function promptFor(t, kind) {
  const context=projects[t.project][0]+'的「'+t.target+'」';
  if (kind==='review') return `请独立验收${context}是否正确接入「${t.name}」（${t.id}）。只检查，不修改代码。
分别运行原版和改动版，先复核原流程。${t.step}
同一操作先查即时业务结果，再查中间帧与最终画面，分别记录读数和时间。对照我提供的动效规范，实测关键帧和中断。${t.check}
再检查桌面 1440px、手机 390px 和 320px、键盘与减少动态效果，核对业务状态、无关控件和控制台。用操作记录、截图或轨迹读数逐项列出预期、实测、证据与结论。区分业务回归、效果差异和未验证项。最后判断是否可接入，以及材料中缺了什么或实现漏了什么。`;
  const rules={
    skill:`请阅读我提供的 stylelab-${t.id}/SKILL.md，可参考包内 references 和 assets。只读材料，无需安装。`,
    text:'只使用我在任务末尾粘贴的制作说明，不打开其中的外部链接。',
    none:'只依据当前业务代码和需求完成，不查阅其他效果实现、图鉴或 Skill。'
  };
  return `${rules[byId('material').value]}
请把「${t.name}」接入${context}。先运行 index.html，确认原来的操作与结果。${t.step}
直接改原组件，保留原数据、读数节点、交互和页面风格。业务操作即时生效，动画允许随后到达；中断后以最新操作为准。只修改这个项目中的相关代码，不增加依赖、不联网、不嵌入示例页面。完成后实际操作，说明依据、改动、验证结果和未测项。`;
}
let notice;
async function copy(text,label) {
  try {
    await navigator.clipboard.writeText(text);
    clearTimeout(notice);
    byId('notice').textContent=label+'已复制';
    notice=setTimeout(()=>byId('notice').textContent='',2300);
  } catch {
    const field=byId('manual').querySelector('textarea');
    field.value=text;
    byId('manual').showModal();
    field.focus();
    field.select();
  }
}
byId('nav').onclick=e=>{
  const b=e.target.closest('button');
  if (b) { choose(b.dataset.id); window.scrollTo(0,0); }
};
byId('project').onchange=e=>choose(e.target.value);
byId('find').oninput=render;
byId('results').onclick=e=>{
  const b=e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-reset')) { byId('find').value=''; choose('all'); return; }
  if (b.hasAttribute('data-build')) return byId('guide').showModal();
  const t=trials.find(t=>t.id===b.closest('article').dataset.case);
  copy(promptFor(t,b.dataset.copy), t.name + (b.dataset.copy==='review'?'验收提示词':'实现任务'));
};
byId('help').onclick=()=>byId('guide').showModal();
byId('buildNote').hidden=packaged;
for (const b of document.querySelectorAll('[data-close]')) b.onclick=()=>b.closest('dialog').close();
choose('all');
