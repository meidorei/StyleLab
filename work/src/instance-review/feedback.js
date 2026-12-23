function downloadReview(data){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  link.download='StyleLab-应用实例评审-'+(data.reviewer?'Codex-':'')+data.savedAt.slice(0,10)+'.json';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}

// Keep revisions to a Codex assessment separate from the personal review, including drafts.
function reviewFeedback(rows,onReset,report){
  const remote=location.protocol==='http:'&&location.hostname==='127.0.0.1'&&location.pathname==='/';
  const schema='stylelab.instance.review/1',key=report?'instance-codex-edits-v1':'instance-review-v1';
  const endpoint=report?'/codex-edits':'/review-data';
  const save=$('#save'),backup=$('#export'),reset=$('#reset'),dialog=$('#reset-dialog');
  const cancel=$('#cancel'),confirm=$('#confirm'),hint=$('#backup-hint');
  const labels=['保留','重做','待评'];
  let revision=0,version=0,written=0,timer,upload,blocked=false;
  function status(label,error=''){
    $('#sync').textContent=label;
    $('#sync').classList.toggle('error',!!error);
    $('#warning').hidden=!error;
    $('#warning').textContent=error;
    reset.disabled=!!report||blocked||!rows.some(row=>row.choice!=='待评'||row.note);
  }
  function restore(items){
    for(const saved of items||[]){
      const item=report?savedAssessment(saved):saved;
      const row=rows.find(r=>r.id===item.id);
      if(row&&labels.includes(item.choice)&&typeof item.note==='string'){
        row.choice=item.choice;row.note=item.note;
        if(report&&typeof item.direction==='string')row.direction=item.direction;
      }
    }
  }
  function download(){
    const savedAt=new Date().toISOString();
    const totals=Object.fromEntries(labels.map(k=>[k,rows.filter(row=>row.choice===k).length]));
    downloadReview({...report,schema,revision,savedAt,totals,items:rows});
  }
  // A tab with an outdated revision must not overwrite another tab's changes or draft.
  function draft(){
    const data={revision,items:rows};
    if(!remote)return storage.set(key,data);
    try{
      if(written===version)sessionStorage.removeItem(key);
      else sessionStorage.setItem(key,JSON.stringify(data));
      return true;
    }catch{return false}
  }
  async function post(payload){
    const body=JSON.stringify({revision,...payload});
    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
      body,keepalive:new Blob([body]).size<60000});
    const data=await response.json();
    if(!response.ok){
      if(response.status===409)blocked=true;
      throw Error(data.message||'保存失败，请重试或导出备份。');
    }
    revision=data.revision;
  }
  function failure(error){
    status(blocked?'保存冲突':'未保存到本机',error instanceof TypeError?
      '本机预览连接中断，请导出 JSON 备份，或在恢复连接后点「保存反馈」。':error.message);
  }
  function commit(){
    clearTimeout(timer);
    if(blocked)return false;
    if(!remote){
      if(!draft()){status('未能保存','浏览器无法保存评审意见，请导出 JSON 备份。');return false}
      written=version;status('已存本浏览器');return true;
    }
    if(upload)return upload;
    if(written===version)return true;
    upload=(async()=>{
      try{
        while(written!==version){
          const sending=version;
          await post({items:rows});
          written=sending;draft();
        }
        status('已保存到本机');
        return true;
      }catch(error){failure(error);return false}
      finally{upload=null}
    })();
    return upload;
  }
  function dirty(delay=0){
    version++;
    if(!remote)return commit();
    draft();
    if(blocked)return;
    status('保存中…');
    clearTimeout(timer);timer=setTimeout(commit,delay);
  }
  async function load(){
    if(remote){
      let local;
      try{local=JSON.parse(sessionStorage.getItem(key))}catch{}
      try{
        const response=await fetch(endpoint,{cache:'no-store'});
        const data=await response.json();
        if(!response.ok||data.schema!==schema)throw Error('无法读取评审文件');
        revision=data.revision;restore(data.items);
        status(revision?'已保存到本机':'本机自动保存');
        // A new application can change its title without changing a review or its revision.
        const same=local?.items?.map(item=>report?savedAssessment(item):item).every(item=>rows.some(row=>row.id===item.id&&
          row.choice===item.choice&&row.note===item.note&&(!report||row.direction===item.direction)));
        if(local&&!same){
          restore(local.items);
          if(local.revision===revision)dirty();
          else{
            blocked=true;
            status('保存冲突','本页有未写入的草稿，本机也有新意见。请先导出备份，再刷新。');
          }
        }else if(local)draft();
      }catch{
        blocked=true;restore(local?.items);
        status('读取失败','未能读取本机反馈。请先导出本页草稿，再检查本机预览并刷新。');
      }
    }else{
      const local=storage.get(key,null);
      restore(local?.items);status(local?'已存本浏览器':'浏览器草稿');
      save.textContent='导出反馈';backup.hidden=true;
    }
    save.disabled=backup.disabled=false;
  }
  save.addEventListener('click',async()=>{
    if(!remote||blocked){backup.click();return}
    if(!revision&&!version)version++;
    if(await commit())notify('应用实例反馈已保存到本机');
  });
  backup.addEventListener('click',()=>{
    download();
    if(blocked&&window.confirm('请确认已下载 JSON 备份。确认后重新读取本机意见，取消则保留本页草稿。')){
      try{sessionStorage.removeItem(key)}catch{}
      location.reload();
    }
  });
  window.addEventListener('pagehide',()=>{if(written!==version)commit()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&written!==version)commit()});
  if(report)return {load,dirty,commit};
  reset.addEventListener('click',()=>{
    $('#scope').textContent='全部 '+rows.length+' 个实例都会回到「待评」，包括筛选后隐藏的意见。其他评审记录不受影响。';
    hint.textContent=remote?'重置前会在本机 backups 目录保留完整的 JSON 备份。':'请先下载 JSON 备份，确认保存后再重置。';
    confirm.textContent=remote?'备份并重置':'下载备份';
    confirm.dataset.ready=String(remote);
    dialog.showModal();
  });
  cancel.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('cancel',e=>{if(cancel.disabled)e.preventDefault()});
  confirm.addEventListener('click',async event=>{
    if(event.detail>1)return;
    if(confirm.dataset.ready==='false'){
      download();confirm.dataset.ready='true';confirm.textContent='确认重置';
      hint.textContent='请确认 JSON 文件已保存。若下载未完成，请取消重置。';
      cancel.focus();return;
    }
    confirm.disabled=cancel.disabled=true;
    try{
      if(!await commit())return;
      const clear=rows.map(row=>({...row,choice:'待评',note:''}));
      if(remote)await post({reset:true});
      else if(!storage.set(key,{revision,items:clear})){
        status('重置失败','浏览器未能保存，原反馈未重置。');return;
      }
      restore(clear);onReset();
      status(remote?'已保存到本机':'已存本浏览器');
      notify('全部实例已恢复待评');
    }catch(error){failure(error)}
    finally{
      confirm.disabled=cancel.disabled=false;dialog.close();
      if(reset.disabled)save.focus({preventScroll:true});
    }
  });
  return {load,dirty,commit};
}
