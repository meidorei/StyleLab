// The standalone conversation keeps its links and drafts within the same document.
function showAttachment(key,state,root){
  const panel=document.createElement('dialog')
  panel.className='pd-box chat-attachment'
  panel.setAttribute('aria-labelledby','attachment-title')
  const [heading,...paragraphs]=key==='tickets'?[exhibitions[0][3],exhibitions[0][0]+' · '+exhibitions[0][5]]:
    attachments[key]
  panel.innerHTML='<h3 id="attachment-title">'+esc(heading)+'</h3>'+
    paragraphs.map(text=>'<p>'+esc(text)+'</p>').join('')+
    (key==='tickets'?'<div role="group" aria-label="选择时间">'+ticketTimes.map((time,i)=>
      '<button type="button" class="pd-plain" data-time="'+i+'" aria-pressed="'+(i===(state.visitTime??1))+'">'+time+'</button>').join('')+'</div>':'')+
    '<button type="button" class="pd-primary" autofocus>'+(key==='tickets'?'记入约定':'返回对话')+'</button>'
  let time=state.visitTime??1
  for(const choice of $$('[data-time]',panel))choice.onclick=()=>{
    time=Number(choice.dataset.time)
    for(const button of $$('[data-time]',panel))button.setAttribute('aria-pressed',String(button===choice))
  }
  $('.pd-primary',panel).onclick=()=>panel.close('ok')
  panel.onclose=()=>{
    panel.remove()
    if(key==='tickets'&&panel.returnValue==='ok'){
      state.visitTime=time
      updateProduct('share/tickets')
    }
  }
  root.append(panel)
  panel.showModal()
}
