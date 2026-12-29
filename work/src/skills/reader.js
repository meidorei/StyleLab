// The same document is available without a server, via a direct URL, and inside the skill package.
const skillReader=$('#skill-reader');
const skillTitle=id=>skillArticles[id].markdown.split('\n')[0].slice(2);
const skillOpen=(id,primary=false)=>`<button type="button" class="skill-open ${primary?'action solid':'skill-secondary'}" data-skill="${id}" aria-label="阅读和下载 ${esc(skillTitle(id))} Skill">${ic('BookOpen')}Skill</button>`;
function skillActions(id,lab=false){
 return `<div class="skill-actions">
  <button type="button" class="skill-secondary" ${lab?'data-lab="copy"':'data-brief="'+id+'"'}>${ic('Copy')}复制提示词</button>
  ${skillOpen(id,true)}
 </div>`;
}
function skillZipUrl(slug,base=location.href){
 return new URL('skills/'+slug+'.zip',base).href;
}
function skillInstallPrompt(id){
 const {slug}=skillArticles[id],name='stylelab-'+slug;
 // A prompt may be pasted on another device, even when the reader is offline.
 const url=skillZipUrl(slug,'https://meidorei.github.io/StyleLab/');
 return `请帮我安装 StyleLab 的「${skillTitle(id)}」Skill。
${url}

请先说明当前工具支持的安装位置和安装影响，等我确认后再下载。将压缩包保存为 ${name}.zip，解压并核对 ${name}/SKILL.md，然后将整个 ${name} 文件夹放入确认的 Skill 目录。若已有同名 Skill，请先征得我同意再替换。安装后验证是否可用，并告诉我安装路径和调用方式。`;
}
// Only the generated StyleLab reference links are interactive. Keep other Markdown as escaped text.
function skillParagraph(text){
 return esc(text).replace(/\[([^\]\n]+)\]\((https:\/\/meidorei\.github\.io\/StyleLab\/[\w./#-]+)\)/g,
   '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}
// Keep exact Markdown slices for section-level copying, including list items.
function skillSections(markdown){
 return markdown.trimEnd().split(/\n\n(?=## )/).slice(1).map(raw=>{
  const [title,...paragraphs]=raw.split('\n\n');
  return {title:title.slice(3),paragraphs,raw};
 });
}
function skillMarkup(item){
 const {slug,markdown}=skillArticles[item.id];
 // Local files can keep their on-disk name even when a download name is provided.
 const zipName=(location.protocol==='file:'?'':'stylelab-')+slug+'.zip';
 const [title,intent,lead]=markdown.split('\n\n');
 const sections=skillSections(markdown);
 const topics=[['','章节目录'],['top','回到开头'],...sections.map(({title},i)=>[String(i),title])];
 const [heading,english]=title.slice(2).split(/ \/ (?=[^\u4e00-\u9fff]+$)/);
 const colors=item.design?.colors;
 const format=s=>s.startsWith('- ')?'<ul>'+s.split('\n').map(line=>'<li>'+esc(line.slice(2))+'</li>').join('')+'</ul>':'<p>'+skillParagraph(s)+'</p>';
 const renderSection=({title,paragraphs},i)=>`<section class="skill-chapter">
   <div class="skill-heading"><h3 tabindex="-1">${esc(title)}</h3>
    <button type="button" data-skill-section="${i}" aria-label="复制${esc(title)}" title="复制本节">${ic('Copy')}<span>复制本节</span></button>
   </div>
   ${paragraphs.map(format).join('')}
  </section>`;
 return `<div class="dialog-top">
   <div class="dialog-cat">${ic('BookOpen')}<span>Skill</span><small>${catName(galleryCategory(item,detail.open?dialogScope:cat))}</small></div>
   <div class="skill-directory">${selectField('跳到章节','data-skill-jump',topics,'')}</div>
   ${iconAction('X','关闭 Skill','data-skill-close')}
  </div>
  <div class="skill-content${colors?'':' skill-pattern'}" role="region" aria-label="Skill 正文" tabindex="-1">
   <header><code>stylelab-${slug}</code><h2 id="skill-title">${esc(heading)}${english?' <small lang="en">'+esc(english)+'</small>':''}</h2>
    <p>${esc(intent)}</p>
    ${colors?`<div class="skill-stripe" aria-hidden="true">${colors.map(c=>`<i style="background:${c}"></i>`).join('')}</div>`:
      `<div class="skill-trial"><strong>复现检查</strong>${esc(lead)}</div>`}
   </header>
   <div class="skill-tools">
    <button class="action" data-brief="${item.id}">${ic('Copy')}复制提示词</button>
    <button class="action solid" data-skill-download aria-haspopup="dialog" aria-controls="skill-download">${ic('Download')}下载 Skill</button>
   </div>
   <small>${colors?'解压后打开 assets/page.html 操作整页，打开 assets/example.html 查看标注和组件。':'解压后打开 assets/example.html 可离线操作，也可调节画布宽度。'}</small>
   <label class="skill-manual" hidden>浏览器未能自动复制，请手动复制下方已选内容。
    <textarea rows="5" readonly></textarea>
   </label>
   <article>${colors?format(lead):''}${sections.map(renderSection).join('')}</article>
  </div>
  <dialog id="skill-download" aria-labelledby="skill-download-title">
   <div class="skill-download-head">
    <h3 id="skill-download-title">下载 Skill</h3>
    ${iconAction('X','关闭下载选项','data-download-close')}
   </div>
   <a class="action solid" data-skill-zip href="${esc(skillZipUrl(slug))}" download="${zipName}" autofocus
      aria-labelledby="skill-direct-label" aria-describedby="skill-zip-name">
    ${ic('Download')}<span><strong id="skill-direct-label">直接下载</strong><small id="skill-zip-name">${zipName}</small></span>
   </a>
   <button class="action" data-skill-install aria-labelledby="skill-install-label" aria-describedby="skill-install-hint">
    ${ic('Bot')}<span><strong id="skill-install-label">复制安装提示词</strong><small id="skill-install-hint">发给 AI 助手，确认后安装</small></span>
   </button>
  </dialog>`;
}
let skillReturn=null,skillPreviousTitle='';
function copySkill(id,installPrompt=false,section=null){
 const md=skillArticles[id].markdown;
 const text=installPrompt?skillInstallPrompt(id):section===null?md:skillSections(md)[section].raw+'\n';
 if(skillReader.open)$('.skill-manual',skillReader).hidden=true;
 return copyText(text,installPrompt?'安装提示词':section===null?'提示词':'本节内容',()=>{
  if(!skillReader.open)showSkill(id,true);
  const field=$('.skill-manual textarea',skillReader);
  field.parentElement.hidden=false;
  field.value=text;
  field.focus();field.select();
 });
}
function showSkill(id,push=false){
 const item=byId.get(id);
 if(!item||!Object.hasOwn(skillArticles,id))return;
 hideNotice();
 pauseCovers();
 if(push){
  skillReturn=location.href;
  history.pushState({skill:id,origin:skillReturn},'','#skill/'+id);
 }
 $('#skill-download[open]',skillReader)?.close();
 skillReader.dataset.item=id;
 skillReader.innerHTML=skillMarkup(item);
 const download=$('#skill-download',skillReader);
 clickBackdrop(download,()=>download.close());
 if(!skillReader.open){
  skillPreviousTitle=document.title;
  skillReader.showModal();
 }
 document.title=$('#skill-title',skillReader).textContent+' · Skill · StyleLab';
 $('.skill-content',skillReader).focus({preventScroll:true});
}
function closeSkill(write=true){
 hideNotice();
 const origin=skillReturn;
 $('#skill-download[open]',skillReader)?.close();
 skillReader.close();skillReader.replaceChildren();
 document.title=skillPreviousTitle;
 if(!write){skillReturn=null;return}
 if(origin&&history.state?.skill)history.back();
 else history.replaceState(null,'',detail.open?'#demo/'+activeId:page==='lab'?labAddress():'#'+page);
}
function skillRoute(hash,previous){
 const id=hash.startsWith('skill/')&&hash.slice(6);
 if(id&&byId.has(id)){
  // Forward restores the same live view underneath. A fresh deep link has no such view.
  skillReturn=previous&&history.state?.origin===previous?previous:null;
  showSkill(id);return true
 }
 const returning=skillReturn===location.href;
 if(skillReader.open)closeSkill(false);
 skillReturn=null;
 return returning;
}
skillReader.addEventListener('cancel',e=>{
 if(e.target!==skillReader)return;
 e.preventDefault();closeSkill();
});
function jumpSkillChapter(heading){
 const body=$('.skill-content',skillReader);
 if(!heading){body.scrollTop=0;body.focus({preventScroll:true});return}
 body.scrollTop+=heading.getBoundingClientRect().top-body.getBoundingClientRect().top-16;
 heading.focus({preventScroll:true});
}
skillReader.addEventListener('change',e=>{
 const select=e.target;
 if(!select.hasAttribute('data-skill-jump')||!select.value)return;
 const index=select.value;
 select.value='';syncField(select);
 const heading=index==='top'?null:$$('.skill-heading h3',skillReader)[Number(index)];
 // A native picker restores focus to its select after firing change.
 if(select.contains(document.activeElement)){
  requestAnimationFrame(()=>{
   if(skillReader.open&&select.contains(document.activeElement))jumpSkillChapter(heading);
  });
 }else jumpSkillChapter(heading);
});
skillReader.addEventListener('click',e=>{
 const button=e.target.closest('button,[data-skill-zip]');
 if(!button)return;
 if(button.hasAttribute('data-skill-close'))return closeSkill();
 if(button.hasAttribute('data-skill-section'))return copySkill(skillReader.dataset.item,false,Number(button.dataset.skillSection));
 if(button.hasAttribute('data-skill-download')){
  hideNotice();
  $('#skill-download',skillReader).showModal();
  return;
 }
 const download=button.closest('#skill-download');
 if(download){
  download.close();
  if(button.hasAttribute('data-skill-install'))copySkill(skillReader.dataset.item,true);
 }
});
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-skill]');
 if(button)showSkill(button.dataset.skill,true);
});
