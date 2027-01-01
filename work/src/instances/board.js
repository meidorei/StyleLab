// The guide and its standalone page use the same board. Search and scroll stay local.
guideBoards.set('atlassian',{
  selected:2,lane:1,query:'',owner:null,filters:false,menu:false,
  follow(t,reset=false){
    this.selected=labState.selected=t.id;
    this.lane=t.status;
    this.menu=false;
    if(reset){
      this.owner=null;this.query='';this.filters=false;
      labState.expanded=null;labState.view='all';
    }
  },
  onTask(a,t){
    this.menu=false;
    if(a.task==='layout')t=labState.tasks.find(item=>item.id===labState.selected);
    if(a.task==='filter')this.filters=true;
    if(!t||!labState.tasks.includes(t))return;
    if(!['step','toggle','phase','inspect','owner','priority','restore','category','layout'].includes(a.task))return;
    this.follow(t,a.task==='restore');
    if(!visibleTasks(labState).includes(t))labState.view='all';
    if(this.owner!=null&&issueOwner(t)!==this.owner)this.owner=null;
  },
  avatar(i){
    return `<span class="board-face" data-person="${i}">${issueOwners[i]}</span>`;
  },
  toolbar(progress){
    const view=labState.view;
    const filters=[['all','全部'],['open','未完成'],['done','已完成']];
    if(['todo','doing'].includes(view))filters.push([view,statusNames[phaseViews.indexOf(view)]]);
    const show=this.filters||view!=='all';
    return `<div class="task-filters board-tools">
      <label class="board-find">${ic('Search')}<input type="search" aria-label="搜索任务标题或编号" placeholder="搜索任务" value="${esc(this.query)}" autocomplete="off"></label>
      <div class="board-people" role="group" aria-label="按负责人筛选">${[3,2,1,0].map(i=>
        `<button type="button" data-board="person" data-id="${i}" title="负责人 · ${issueOwners[i]}" aria-label="负责人 · ${issueOwners[i]}" aria-pressed="${this.owner===i}">${this.avatar(i)}</button>`).join('')}</div>
      <button type="button" data-board="filters" title="按完成情况筛选" aria-label="按完成情况筛选" aria-expanded="${show}">${ic('ListFilter')}</button>
      ${progress}
    </div>${show?`<div class="task-filters board-filters" role="group" aria-label="完成情况">${filters.map(([key,label])=>`<button data-task="filter" data-kind="${key}" aria-pressed="${view===key}">${label}</button>`).join('')}</div>`:''}`;
  },
  card(t){
    const title=esc(t.title),selected=this.selected===t.id,expanded=selected&&labState.expanded===t.id;
    const done=t.status===2,owner=issueOwner(t),priority=issueLevel(t)+1,ref='DES-'+(38+t.id);
    const next=['开始处理','标记完成','重新打开'][t.status];
    const action=`<div class="board-actions">
      <button type="button" data-board="status" aria-expanded="${this.menu}" aria-label="更改阶段，当前${statusNames[t.status]}">${statusNames[t.status]}${ic('ChevronDown')}</button>
      ${taskButton('step',next+' '+t.title,'',t.id,'board-next',next+ic(done?'Undo2':'ArrowRight'))}
    </div>${this.menu?taskStages(t):''}`;
    const details=expanded?taskDetails(t,'board')+`<div class="board-edit">
      ${taskButton('priority','切换优先级，当前 P'+priority,'Flag',t.id,'','P'+priority)}
      ${taskButton('owner','切换负责人，当前为'+issueOwners[owner],'User',t.id,'',issueOwners[owner])}
      ${taskButton('delete','删除 '+t.title,'Trash2',t.id,'task-delete')}</div>`:'';
    return `<article class="task-entry board-card" data-item="${t.id}" data-progress="${t.status}" data-active="${selected}">
      <div class="board-head">
        <button type="button" data-board="choose" data-id="${t.id}" aria-pressed="${selected}" aria-label="选择 ${ref} ${title}"><span class="task-name">${title}</span></button>
        <button type="button" class="board-more" data-task="inspect" data-id="${t.id}" title="任务详情" aria-label="${expanded?'收起':'展开'} ${title}的详情" aria-expanded="${expanded}"${expanded?' aria-controls="task-detail-'+t.id+'"':''}>${ic('Ellipsis')}</button>
      </div>
      <span class="board-tag" data-group="${taskGroups.indexOf(t.group)}">${esc(t.group)}</span>
      <div class="board-meta">
        ${taskButton('toggle',(done?'重新打开 ':'完成 ')+t.title,done?'SquareCheck':t.status===1?'Flag':'Square',t.id,'board-check','<span>'+ref+'</span>')}
        <span aria-label="优先级 P${priority}">P${priority}</span>${this.avatar(owner)}
      </div>
      ${expanded?details:selected?action:''}
    </article>`;
  },
  results(tasks){
    const q=this.query.trim().toLowerCase();
    const matches=tasks.filter(t=>(this.owner===null||issueOwner(t)===this.owner)&&
      (!q||t.title.toLowerCase().includes(q)||('des-'+(38+t.id)).includes(q)));
    if(!matches.length)return labState.tasks.length?
      `<div class="task-empty">${ic('Search')}<b>没有匹配的任务</b><button data-board="clear">清除搜索和筛选</button></div>`:taskEntries([],labState,'board');
    if(!matches.some(t=>t.id===this.selected)){
      const first=matches.find(t=>t.status===this.lane)||matches[0];
      this.selected=first.id;this.lane=first.status;this.menu=false;
    }
    const groups=statusNames.map((_,i)=>matches.filter(t=>t.status===i));
    return `<div class="board-tabs" role="group" aria-label="切换任务阶段">${statusNames.map((v,i)=>
      `<button type="button" data-board="lane" data-id="${i}" aria-pressed="${this.lane===i}">${v} <span>${groups[i].length}</span></button>`).join('')}</div>
      <div class="board-lanes">${groups.map((list,i)=>
        `<section class="board-lane" data-lane="${i}" aria-label="${statusNames[i]}，${list.length} 项">
          <h4><i></i>${statusNames[i]}<span>${list.length}</span></h4>
          ${list.map(t=>this.card(t)).join('')||'<div class="lane-void">'+(q||this.owner!=null||labState.view!=='all'?'本列没有匹配的任务':['待办已清空','还没有开始的任务','完成的任务会移到这里'][i])+'</div>'}
        </section>`).join('')}</div>`;
  },
  // Native scrolling also lets a vertical gesture continue down the guide.
  selectLane(index){
    this.lane=index;
    this.tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===index));
  },
  align(){
    const track=this.track;
    if(!track||!track.clientWidth||track.scrollWidth<=track.clientWidth)return;
    track.scrollLeft=track.children[this.lane].offsetLeft-track.children[0].offsetLeft;
  },
  connect(page){
    this.track=$('.board-lanes',page);
    this.tabs=$$('.board-tabs button',page);
    const track=this.track;
    if(!track)return;
    this.align();
    track.onscroll=()=>{
      if(track!==this.track||track.scrollWidth<=track.clientWidth)return;
      const step=track.children[1].offsetLeft-track.children[0].offsetLeft;
      if(step)this.selectLane(Math.max(0,Math.min(2,Math.round(track.scrollLeft/step))));
    };
    track.onfocusin=e=>{
      const lane=e.target.closest('.board-lane');
      if(lane&&track.scrollWidth>track.clientWidth){
        this.selectLane(+lane.dataset.lane);
        this.align();
      }
    };
  },
  unmount(){
    this.observer?.disconnect();
    this.observer=this.track=this.tabs=null;
  },
  mount(host){
    this.unmount();
    const page=$('.project-board',host);
    if(!page)return;
    const input=$('.board-find input',page);
    this.connect(page);
    this.observer=new ResizeObserver(()=>this.align());
    this.observer.observe(page);
    const refresh=()=>{
      this.menu=false;
      $('.task-items',page).innerHTML=this.results(visibleTasks(labState));
      this.lane=labState.tasks.find(t=>t.id===this.selected)?.status??this.lane;
      this.connect(page);
      this.selectLane(this.lane);
    };
    input.oninput=()=>{this.query=input.value;refresh()};
    page.onclick=e=>{
      const button=e.target.closest('[data-board]');if(!button)return;
      const key=button.dataset.board,id=+button.dataset.id;
      if(key==='lane'){this.selectLane(id);this.align();return}
      if(key==='person'){
        this.owner=this.owner===id?null:id;
        for(const b of $$('.board-people button',page))b.setAttribute('aria-pressed',+b.dataset.id===this.owner);
        refresh();return;
      }
      if(key==='choose'){
        const item=labState.tasks.find(t=>t.id===id);
        this.follow(item);labState.expanded=null;
      }
      if(key==='status')this.menu=!this.menu;
      if(key==='filters'){
        this.filters=button.getAttribute('aria-expanded')!=='true';
        if(!this.filters)labState.view='all';
      }
      if(key==='clear'){this.query='';this.owner=null;this.filters=false;labState.view='all'}
      replaceLabProduct(null,false);
      const target=key==='clear'?'.board-find input':'[data-board="'+key+'"]'+(key==='choose'?'[data-id="'+id+'"]':'');
      const next=$(target,host);
      next?.focus({preventScroll:true});
      if(key==='choose'||key==='status')revealProductChange(next?.closest('.board-card'));
    };
    page.onkeydown=e=>{
      const tab=e.target.matches('[data-board=lane]');
      if(tab&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
        e.preventDefault();e.stopPropagation();
        const i=e.key==='Home'?0:e.key==='End'?2:(+e.target.dataset.id+(e.key==='ArrowLeft'?2:1))%3;
        this.tabs[i].focus({preventScroll:true});this.tabs[i].click();
      }
      if(e.key!=='Escape'||labState.add||labState.pending!=null)return;
      const toggle=this.menu?$('[data-board=status]',page):$('.board-more[aria-expanded=true]',page);
      if(toggle){e.preventDefault();e.stopPropagation();toggle.click()}
      else if(this.query||this.owner!=null||this.filters||labState.view!=='all'){
        e.preventDefault();e.stopPropagation();
        this.query='';this.owner=null;this.filters=false;labState.view='all';
        replaceLabProduct(null,false);$('.board-find input',host).focus({preventScroll:true});
      }
    };
  }
});
