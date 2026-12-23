// Guides own their application state. The lab keeps one interchangeable model per scene.
const instances=new Map();
function defineInstance(id,view){
  if(instances.has(id))throw Error('Duplicate application '+id);
  instances.set(id,view);
}
function instanceState(id){
  const key='instance/'+id;
  if(!sessions.has(key))sessions.set(key,instances.get(id).start());
  return sessions.get(key);
}
function action(key,label,pressed,cls='',title='',disabled=false){
  return `<button type="button" data-choice="${key}" class="${cls}"${pressed==null?'':' aria-pressed="'+pressed+'"'}${title?' aria-label="'+esc(title)+'"':''}${disabled?' disabled':''}>${label}</button>`;
}
function choices(list,selected,op,cls=''){
  return list.map((label,i)=>action(op+':'+i,label,selected===i,cls)).join('');
}
function slider(key,label,value,min=0,max=100,step=1){
  return `<input type="range" aria-label="${label}" data-adjust="${key}" value="${value}" min="${min}" max="${max}" step="${step}">`;
}
function toggleChoice(list,key){
  if(list.includes(key))list.splice(list.indexOf(key),1);
  else list.push(key);
}
function savePrint(root){
  const board=$('svg[data-print]',root).cloneNode(true);
  const blob=new Blob([new XMLSerializer().serializeToString(board)],{type:'image/svg+xml'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download='StyleLab-'+root.dataset.case+'-poster.svg';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
function instanceHTML(item){
  const view=instances.get(item.id);
  const content=view.render(instanceState(item.id));
  return `<div class="product-shell skin" ${paintStyle(item)} data-product="${item.design.scene}" role="region" aria-label="${item.zh} · ${view.title}">
    <div class="pd-frame instance-frame"><div class="pd-app" data-case="${item.id}">${content}</div></div></div>`;
}
function mountInstance(root){
  const id=root.dataset.case,view=instances.get(id),s=instanceState(id);
  root.onclick=event=>{
    const target=event.target.closest('button[data-choice]');
    if(!target||target.disabled)return;
    const key=target.dataset.choice,[op,value]=key.split(':');
    const focus=view.act(s,op,Number(value),root)||key;
    root.innerHTML=view.render(s);
    if(typeof syncAnnotations==='function')syncAnnotations();
    const controls=$$('[data-choice]:enabled',root);
    const next=controls.find(b=>b.dataset.choice===focus)||$$('[data-adjust]:enabled',root).find(el=>el.dataset.adjust===focus)||
      controls.find(b=>b.dataset.choice.split(':')[0]===op)||controls[0];
    if(next)next.focus({preventScroll:true});
  };
  root.oninput=event=>{
    const el=event.target;
    if(!el.dataset.adjust)return;
    const key=el.dataset.adjust,value=el.type==='range'?Number(el.value):el.value;
    if(view.adjust)view.adjust(s,key,value,root);else s[key]=value;
  };
  root.onkeydown=event=>{
    if(view.key&&view.key(s,event,root))return;
    const field=event.target;
    if(event.key!=='Enter'||event.isComposing||!field.matches('input[type=text][data-adjust],input:not([type])[data-adjust]'))return;
    const submit=field.parentElement.querySelector('button[data-choice]:not(:disabled)');
    if(submit){event.preventDefault();submit.click()}
  };
  return view.bind?.(s,root);
}
