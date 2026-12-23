let noticeTimer;
function notify(message){
  clearTimeout(noticeTimer);
  const tip=$('#notice');
  tip.textContent=message;
  tip.hidden=false;
  noticeTimer=setTimeout(()=>tip.hidden=true,2000);
}

// A chat attachment stays inside the same preview and belongs to the current review.
function followMessage(id,scene){
  endStudy();
  Object.assign(labState,{theme:id,scene});
  detail.hidden=true;
  delete labHost.dataset.viewHeight;
  labHost.hidden=$('#conversation').hidden=false;
  $('.study-stage',labHost).innerHTML=productHTML();
  mountProduct();
  $('#conversation').focus({preventScroll:true});
}

(() => {
  document.documentElement.style.setProperty('--review-width',reviewWidth+'px');
  const sheet=$('#pairs'),stage=$('.study-stage',detail),note=$('#note');
  const initial=structuredClone(labState),states=new Map();
  // Retire only the previous style-review rounds. Other StyleLab data is unrelated.
  const key=id=>'style-review-v3-'+id;
  try{
    for(const {id} of reviewPairs){
      localStorage.removeItem('stylelab-style-review-v1-'+id);
      localStorage.removeItem('stylelab-style-review-v2-'+id);
    }
  }catch{/* Storage may be unavailable for a local file. */}
  const revised=new Set(['japan-edit','mesh','alipay','dark','pixel','ink']);
  const rows=reviewPairs.map(({id})=>{
    const item=byId.get(id),saved=storage.get(key(id),null);
    return {id,name:item.zh,scene:item.design.scene,sceneName:studyScene(item)[0],
      choice:['保留','重做'].includes(saved?.choice)?saved.choice:'待评',
      note:typeof saved?.note==='string'?saved.note:''};
  });
  let index=-1,columns=1,hover;
  for(const el of $$('[data-icon]'))el.innerHTML=ic(el.dataset.icon);
  $('#total').textContent=rows.length;
  // The short caption keeps the product name. The inspector and accessible label use the full title.
  const caption=name=>esc(name).replace(/^([A-Za-z]+) (.+)$/,'$1<span> $2</span>');
  sheet.innerHTML=reviewPairs.map(({id,cover,app},i)=>
    '<div class="review-pair" role="option" aria-selected="false" id="pair-'+id+'" data-index="'+i+'" data-id="'+id+'">'+
    '<span class="review-images"><img draggable="false" src="'+cover+'" alt="首页卡片">'+
    '<img draggable="false" src="'+app+'" alt="应用实例"></span>'+
    '<span class="review-name">'+caption(rows[i].name)+'</span></div>').join('');
  const tiles=[...sheet.children];

  // Pick a whole number of rows and columns. Every pair keeps both complete images.
  function arrange(){
    const w=sheet.clientWidth,h=sheet.clientHeight;
    const labelHeight=w*h/rows.length>=1950?15:0;
    sheet.classList.toggle('compact',!labelHeight);
    let best=-Infinity;
    for(let n=1;n<=rows.length;n++){
      const lines=Math.ceil(rows.length/n);
      const width=w/n,height=h/lines;
      const size=Math.min((width-(labelHeight?10:8))/2,(height-(labelHeight?5:4)-labelHeight)*1.6);
      const score=size*rows.length/(n*lines);
      if(score>best){
        columns=n;best=score;
      }
    }
    sheet.style.setProperty('--cols',columns);
    sheet.style.setProperty('--rows',Math.ceil(rows.length/columns));
  }
  new ResizeObserver(arrange).observe(sheet);
  arrange();

  // Fit the design viewport, not the live document. A receipt, a new paragraph or
  // an expanded control must not change the size or origin of the rest of the UI.
  for(const node of [$gallery,detail,labHost]){
    const frame=node.parentElement;
    let overflow=0,offset=0,origin=0;
    function position(y){
      offset=Math.min(overflow,Math.max(0,y));
      node.style.top=(origin-offset)+'px';
    }
    function fit(){
      if(!node.offsetHeight)return;
      if(!node.dataset.viewHeight)node.dataset.viewHeight=node.offsetHeight;
      const height=Number(node.dataset.viewHeight);
      const ratio=Math.min(frame.clientWidth/node.offsetWidth,frame.clientHeight/height);
      node.style.setProperty('--scale',ratio);
      origin=(frame.clientHeight-height*ratio)/2;
      overflow=Math.max(0,node.offsetHeight*ratio+origin-frame.clientHeight);
      position(offset);
    }
    const observer=new ResizeObserver(fit);
    observer.observe(node);
    observer.observe(frame);
    if(node===$gallery)continue;
    // Free-form notes and conversations can outgrow any premeasured example.
    // Keep their scale too. Reveal extra content with focus or at the frame edge.
    frame.addEventListener('pointermove',e=>{
      if(node.hidden||overflow<1||e.buttons)return;
      const fraction=(e.clientY-frame.getBoundingClientRect().top)/frame.clientHeight;
      if(fraction<.1||fraction>.9)position(fraction<.1?0:overflow);
    });
    node.addEventListener('focusin',e=>{
      if(overflow<1)return;
      const box=e.target.getBoundingClientRect(),bounds=frame.getBoundingClientRect();
      if(box.bottom>bounds.bottom)position(offset+box.bottom-bounds.bottom+6);
      else if(box.top<bounds.top)position(offset+box.top-bounds.top-6);
    });
  }

  function leave(){
    if(index<0)return;
    if(studyItem)endStudy();else stopProduct();
    states.set(rows[index].id,{data:new Map(sessions),layout:studyLayout,tasks:{...labState}});
    sessions.clear();
    disconnect($gallery);
    stage.replaceChildren();
    $('.study-stage',labHost).replaceChildren();
    tiles[index].setAttribute('aria-selected','false');
  }
  function mount(row,resume){
    detail.hidden=false;
    labHost.hidden=$('#conversation').hidden=true;
    beginStudy(byId.get(row.id),null,resume);
    stage.innerHTML=studyHTML();
    mountStudy();
  }
  function show(next,reset=false){
    clearTimeout(hover);
    if(next===index&&!reset)return;
    if(document.activeElement===note)note.blur();
    leave();
    index=next;
    const row=rows[index],item=byId.get(row.id);
    const tile=tiles[index];
    sheet.setAttribute('aria-activedescendant',tile.id);
    tile.setAttribute('aria-selected','true');
    $('#name').textContent=row.name;
    $('#ordinal').textContent=(index+1)+' / '+rows.length;
    $('#english').textContent=item.en;
    $('#scene').textContent=row.sceneName;
    $('#family').textContent=styleFamilies[item.design.family];
    $('#name').title=styleNotes.get(row.id).lead;
    $('#name').classList.toggle('updated-style',reviewPairs[index].updated);
    $('#name').classList.toggle('revised-style',revised.has(row.id));
    $('#palette').innerHTML=item.design.colors.map(c=>'<i style="background:'+c+'"></i>').join('');
    if(reset)states.delete(row.id);
    const resume=states.get(row.id);
    if(resume)for(const [scene,state] of resume.data)sessions.set(scene,state);
    for(const prop in labState)delete labState[prop];
    Object.assign(labState,resume?.tasks||structuredClone(initial));
    $gallery.innerHTML='<article class="demo-card" data-card="'+row.id+'"><div class="cover">'+sample(item,true)+'</div></article>';
    connectExample($('.sample',$gallery));
    const {height:desktopHeight,touchHeight}=reviewPairs[index];
    const height=matchMedia('(pointer:coarse)').matches?touchHeight:desktopHeight;
    detail.dataset.viewHeight=height;
    detail.style.setProperty('--preview-height',height+'px');
    $('.review-focus').classList.toggle('tall-preview',height>reviewWidth*1.2);
    mount(row,resume);
    note.setAttribute('aria-label',row.name+'评审意见');
    note.value=row.note;
    note.scrollTop=0;
    syncVerdict();
  }
  $('#conversation').onclick=()=>{
    stopProduct();
    $('.study-stage',labHost).replaceChildren();
    mount(rows[index],{});
  };
  $('#restart').onclick=()=>show(index,true);

  function identify(row,i){
    const tile=tiles[i];
    const priority=revised.has(row.id);
    tile.classList.toggle('revised-style',priority);
    tile.dataset.status=row.choice;
    tile.classList.toggle('has-note',!!row.note);
    tile.setAttribute('aria-label',[row.name,priority?'重点更新':'',row.sceneName,row.choice,row.note].filter(Boolean).join('，'));
  }
  function syncVerdict(){
    for(const button of $$('[data-verdict]')){
      const selected=button.dataset.verdict===rows[index].choice;
      button.setAttribute('aria-pressed',String(selected));
      button.title=selected?'再次选择恢复待评':button.dataset.verdict;
    }
  }
  function progress(){
    const kept=rows.filter(r=>r.choice==='保留').length,redo=rows.filter(r=>r.choice==='重做').length;
    $('#kept').textContent='保留 '+kept;
    $('#redo').textContent='重做 '+redo;
    $('#review-count').textContent='已评 '+(kept+redo)+' / '+rows.length;
    $('progress').max=rows.length;
    $('progress').value=kept+redo;
  }
  function save(){
    const row=rows[index];
    identify(row,index);
    const ok=storage.set(key(row.id),{choice:row.choice,note:row.note});
    const sync=$('#sync');
    sync.classList.toggle('warning',!ok);
    sync.textContent=ok?'已保存在本浏览器':'未能保存，请导出评审';
  }
  for(const button of $$('[data-verdict]'))button.onclick=()=>{
    const row=rows[index],choice=button.dataset.verdict;
    row.choice=row.choice===choice?'待评':choice;
    syncVerdict();progress();save();
  };
  note.oninput=()=>{rows[index].note=note.value;save()};
  $('#export').onclick=()=>{
    const link=document.createElement('a'),savedAt=new Date().toISOString();
    const totals=Object.fromEntries(['保留','重做','待评'].map(k=>[k,rows.filter(row=>row.choice===k).length]));
    const json=JSON.stringify({schema:'stylelab.style.review/1',savedAt,totals,items:rows},null,2);
    link.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    link.download='StyleLab-新版主题风格评审-'+savedAt.slice(0,10)+'.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };

  // Only settle on a tile after the pointer stops. Crossing other rows on the way
  // to the live previews or the note field must not change the review target.
  sheet.onpointermove=e=>{
    clearTimeout(hover);
    if(!e.isPrimary)return;
    if(sheet.hasPointerCapture(e.pointerId)){
      const tile=document.elementFromPoint(e.clientX,e.clientY)?.closest('.review-pair');
      if(tile)show(+tile.dataset.index);
    }else if(!e.buttons&&e.pointerType!=='touch'){
      const tile=e.target.closest('.review-pair');
      if(tile)hover=setTimeout(()=>show(+tile.dataset.index),150);
    }
  };
  sheet.onpointerleave=()=>clearTimeout(hover);
  sheet.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const tile=e.target.closest('.review-pair');
    if(!tile)return;
    sheet.setPointerCapture(e.pointerId);
    show(+tile.dataset.index);
    sheet.focus({preventScroll:true});
  };
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||
       e.target.closest('#gallery,#detail,#lab,textarea,input,select,[contenteditable]'))return;
    const target={ArrowLeft:index-1,ArrowRight:index+1,ArrowDown:index+columns,ArrowUp:index-columns,
      Home:0,End:rows.length-1}[e.key];
    if(target===undefined)return;
    e.preventDefault();
    sheet.focus({preventScroll:true});
    show(Math.max(0,Math.min(rows.length-1,target)));
  });
  rows.forEach(identify);
  progress();
  const start=new URLSearchParams(location.search).get('style');
  show(Math.max(0,rows.findIndex(row=>row.id===start)));
})();
