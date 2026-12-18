// The same document is available without a server, via a direct URL, and inside the skill package.
const skillReader=$('#skill-reader');
const skillLocal=location.protocol==='file:';
const skillOpen=id=>`<button type="button" class="skill-open" data-skill="${id}" aria-label="阅读和下载 ${esc(skillArticles[id].markdown.split('\n')[0].slice(2))} Skill">${ic('BookOpen')}Skill</button>`;
function skillActions(id,lab=false){
 return `<div class="skill-actions">${skillOpen(id)}<button class="action solid" ${lab?'data-lab="copy"':'data-brief="'+id+'"'}>${ic('Copy')}复制提示词</button></div>`;
}
function skillAddress(id,ext){
 return new URL('skills/'+skillArticles[id].slug+'.'+ext,location.href).href;
}
// Only the generated StyleLab reference links are interactive. Keep other Markdown as escaped text.
function skillParagraph(text){
 return esc(text).replace(/\[([^\]\n]+)\]\((https:\/\/meidorei\.github\.io\/StyleLab\/[\w./#-]+)\)/g,
   '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}
function skillMarkup(item){
 const {slug,markdown}=skillArticles[item.id];
 const [title,intent,lead,...sections]=markdown.trim().split('\n\n');
 const [heading,english]=title.slice(2).split(/ \/ (?=[^\u4e00-\u9fff]+$)/);
 const colors=item.design?.colors;
 const urlLabel=skillLocal?'本机':'';
 const format=s=>s.startsWith('## ')?'<h3>'+esc(s.slice(3))+'</h3>':
  s.startsWith('- ')?'<ul>'+s.split('\n').map(line=>'<li>'+esc(line.slice(2))+'</li>').join('')+'</ul>':'<p>'+skillParagraph(s)+'</p>';
 return `<div class="dialog-top">
   <div class="dialog-cat">${ic('BookOpen')}<span>Skill</span><small>${catName(item.category)}</small></div>
   ${iconAction('X','关闭 Skill','data-skill-close')}
  </div>
  <div class="skill-content${colors?'':' skill-pattern'}">
   <header><code>stylelab-${slug}</code><h2 id="skill-title">${esc(heading)}${english?' <small lang="en">'+esc(english)+'</small>':''}</h2>
    <p>${esc(intent)}</p>
    ${colors?`<div class="skill-stripe" aria-hidden="true">${colors.map(c=>`<i style="background:${c}"></i>`).join('')}</div>`:
      `<div class="skill-trial"><strong>复现检查</strong>${esc(lead)}</div>`}
   </header>
   <div class="skill-tools">
    <button class="action solid" data-brief="${item.id}">${ic('Copy')}复制提示词</button>
    <a class="action" data-skill-zip href="${esc(skillAddress(item.id,'zip'))}" download="stylelab-${slug}.zip">${ic('Download')}下载 Skill</a>
   </div>
   <div class="skill-links">
    <button data-skill-link="md">${ic('Link')}复制${urlLabel}原文链接</button>
    <button data-skill-link="zip">${ic('Link')}复制${urlLabel}下载链接</button>
   </div>
   <small>${colors?'提示词含整页构图、窄屏重排与主题参数。解压 ZIP 后打开 assets/page.html 操作整页，打开 assets/example.html 查看标注和组件。':'复制可获得全文。解压后打开 assets/example.html 可离线操作。'}${skillLocal?'本机链接仅在原位置有效。':''}</small>
   <label class="skill-manual" hidden>浏览器未能自动复制，请手动复制下方已选内容。
    <textarea rows="5" readonly></textarea>
   </label>
   <article>${colors?format(lead):''}${sections.map(format).join('')}</article>
  </div>`;
}
let skillReturn=null,skillPreviousTitle='';
function copySkill(id){
 const markdown=designBrief(byId.get(id));
 return copyText(markdown,'提示词',()=>{
  if(!skillReader.open)showSkill(id,true);
  const field=$('.skill-manual textarea',skillReader);
  field.parentElement.hidden=false;
  field.value=markdown;
  field.focus();field.select();
 });
}
function showSkill(id,push=false){
 const item=byId.get(id);
 if(!item||!Object.hasOwn(skillArticles,id))return;
 hideNotice();
 if(push){
  skillReturn=location.href;
  history.pushState({skill:id,origin:skillReturn},'','#skill/'+id);
 }
 skillReader.dataset.item=id;
 skillReader.innerHTML=skillMarkup(item);
 if(!skillReader.open){
  skillPreviousTitle=document.title;
  skillReader.showModal();
 }
 document.title=$('#skill-title',skillReader).textContent+' · Skill · StyleLab';
 skillReader.scrollTop=0;
}
function closeSkill(write=true){
 hideNotice();
 const origin=skillReturn;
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
skillReader.addEventListener('cancel',e=>{e.preventDefault();closeSkill()});
skillReader.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button)return;
 if(button.hasAttribute('data-skill-close'))closeSkill();
 const ext=button.dataset.skillLink;
 if(ext)copyText(skillAddress(skillReader.dataset.item,ext),(skillLocal?'本机':'')+(ext==='md'?'原文链接':'下载链接'));
});
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-skill]');
 if(button)showSkill(button.dataset.skill,true);
});
