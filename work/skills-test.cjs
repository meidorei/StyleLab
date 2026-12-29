// Exercise the package as plain files and as a project site below /StyleLab/.
const assert=require('node:assert/strict');
const http=require('node:http');
const {fileURLToPath,pathToFileURL}=require('node:url');
const {launch,url,fs,path,modules}=require('./common.cjs');
const JSZip=require(path.join(modules,'jszip'));
const expected=require('./expected.cjs');
const root=process.argv[2]?path.resolve(process.argv[2]):path.dirname(fileURLToPath(url));
const local=pathToFileURL(path.join(root,'index.html')).href;
const file=rel=>fs.readFileSync(path.join(root,rel));
const read=rel=>file(rel).toString('utf8');

function projectSite(){
 const types={'.md':'text/markdown; charset=utf-8','.zip':'application/zip','.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
 const server=http.createServer((req,res)=>{
  const route=new URL(req.url,'http://localhost').pathname;
  const rel=route==='/StyleLab/'?'index.html':route.slice('/StyleLab/'.length);
  if(!route.startsWith('/StyleLab/')||!/^((css|js|media|skills)\/[\w/-]+\.(css|js|webp|md|zip)|index\.html)$/.test(rel)){
   res.writeHead(404).end();return;
  }
  fs.readFile(path.join(root,rel),(err,body)=>{
   if(err)res.writeHead(404).end();
   else res.writeHead(200,{'Content-Type':types[path.extname(rel)]}).end(body);
  });
 });
 return new Promise((resolve,reject)=>{
  server.on('error',reject);
  server.listen(0,'127.0.0.1',()=>resolve(server));
 });
}

async function allFiles(p,site){
 assert.equal(file('.nojekyll').length,0);
 const items=await p.evaluate(()=>{
  const records=[];
  for(const item of byId.values()){
   const {id,exampleType:category}=item,article=skillArticles[id],md=designBrief(item);
   if(Object.values(scenes).some(s=>md.includes(s[2]))||md.includes(item.tip))throw Error('Example in '+id);
   const el=document.createElement('div');
   el.innerHTML=skillMarkup(item);
   const headings=[...md.matchAll(/^## (.+)$/gm)].map(match=>match[1]);
   const menu=[...el.querySelectorAll('[data-skill-jump] option')].slice(2).map(o=>o.textContent);
   if(menu.join('\n')!==headings.join('\n')||el.querySelectorAll('[data-skill-section]').length!==headings.length)throw Error('Chapter menu '+id);
   if(category==='motion'){
    if('cues' in article||/时序拆解|data-skill-(?:frame|cue|mode)|timing-stage/.test(el.innerHTML))throw Error('Unexpected embedded player '+id);
    const chapter=[...el.querySelectorAll('.skill-chapter')].find(c=>c.querySelector('h3').textContent==='动效参数');
    const rows=md.split('## 动效参数\n\n')[1].split('\n\n## ')[0].split('\n\n')[1].split('\n').map(line=>line.slice(2));
    if(!chapter||rows.length<3||JSON.stringify([...chapter.querySelectorAll('li')].map(el=>el.textContent))!==JSON.stringify(rows))throw Error('Motion parameters '+id);
   }
   const online=Array.from(el.querySelectorAll('article a'),a=>{
    if(a.target!=='_blank'||!a.relList.contains('noopener')||!a.relList.contains('noreferrer'))throw Error('External link '+id);
    return [a.textContent,a.href];
   });
   if(md!==article.markdown)throw Error('Copy differs from reader '+id);
   const trial=el.querySelector('.skill-trial')?.lastChild.textContent;
   records.push({id,category,label:categoryLabel(item),...article,trial,online,transfer:styleNotes.get(id)?.transfer,prompt:skillInstallPrompt(id),zip:el.querySelector('[data-skill-zip]').href,body:el.querySelector('article').textContent});
  }
  return records;
 });
 assert.equal(items.length,expected.total);
 assert.equal(fs.readdirSync(path.join(root,'skills')).length,2*items.length);
 const unique=[new Set(),new Set(),new Set(),new Set(),new Set()];
 const examples=new Set(),trials=new Set(),thumbnails=new Set(),transfers=new Set();
 const points=new Map(fs.readFileSync(path.join(__dirname,'src/skills/patterns/timing.txt'),'utf8').split(/\r?\n/).filter(row=>row&&!row.startsWith('#')).map(row=>{const [id,...lines]=row.split('|');return [id,lines]}));
 assert.equal(points.size,expected.categories.motion);
 assert.equal([...points.values()].flat().length,217);
 const gallery='https://meidorei.github.io/StyleLab/';
 for(const {id,category,label,slug,markdown,zip,body,online,trial,prompt,transfer} of items){
  const name='stylelab-'+slug;
  assert.equal(slug,id.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()));
  assert.equal(zip,new URL('skills/'+slug+'.zip',local).href);
  const base='skills/'+slug;
  assert.equal(markdown,read(base+'.md'),id);
  assert.doesNotMatch(markdown,/个人钱包|余额卡面|流水名称|点击卡片翻|展览预约|放大照片，查看|实例宽度|交互示例|任务工作台|场景配色|应用到.+时，|undefined|TODO|file:\/\//);
  const [title,intent,,...chapters]=markdown.split('\n\n');
  const start=category==='motion'?chapters.indexOf('## 画面与起点'):0;
  if(category==='motion'){
   assert.equal(chapters[0],'## 接入已有项目',id+' motion integration');
   assert.ok(start>1&&chapters.slice(1,start).every(s=>s&&body.includes(s)),id+' project guidance');
   assert.equal(chapters[start+2],'## 动效参数',id+' motion parameters');
  }
  const [first,method,second,behavior]=chapters.slice(start);
  assert.ok(['下载','安装',title.slice(2),name+'.zip',name+'/SKILL.md'].every(s=>prompt.includes(s)),id+' installation prompt');
  assert.deepEqual(prompt.match(/(?:https?|file):\/\/\S+/gi),[gallery+base+'.zip'],id+' public ZIP');
  assert.ok([first,second].every(s=>s.startsWith('## ')));
  assert.ok(body.includes(method)&&body.includes(behavior),id);
  assert.equal(markdown.includes('## 配色起点'),category==='visual',id);
  assert.equal(markdown.includes('## 场景与取舍'),category==='visual',id);
  const check=markdown.split('## 验收\n\n')[1].split('\n\n')[0];
  const thumbnail=markdown.split('## 缩略预览\n\n')[1]?.split('\n\n')[0];
  assert.ok(thumbnail&&!thumbnails.has(thumbnail)&&body.includes(thumbnail),id+' unique thumbnail guidance');
  thumbnails.add(thumbnail);
  [title,intent,method,behavior,check].forEach((s,i)=>{assert.ok(s&&!unique[i].has(s),id+' repeated text '+s);unique[i].add(s)});
  const archive=await JSZip.loadAsync(file(base+'.zip'),{checkCRC32:true});
  const get=relative=>archive.file(name+'/'+relative).async('string');
  const skill=await get('SKILL.md'),yaml=await get('agents/openai.yaml');
  const [,actual,description,core,refs]=skill.match(/^---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n\n(.*?)\n\n## 按需查阅\n\n(.*)$/s);
  assert.ok(core.includes('## 缩略预览\n\n'+thumbnail),id+' portable preview');
  assert.equal(actual,name);
  assert.ok(name.length<64&&JSON.parse(description).includes(intent));
  assert.ok(JSON.parse(description).length<=1024&&!/[<>]/.test(JSON.parse(description)),id+' description');
  assert.doesNotMatch(skill,/\[TODO:/,id);
  const [,display,summary]=yaml.match(/^interface:\n  display_name: (.+)\n  short_description: (.+)\n$/);
  assert.equal(JSON.parse(display),title.slice(2));
  assert.ok(JSON.parse(summary).length>=25&&JSON.parse(summary).length<=64);
  const docs=[core],paths=['SKILL.md','agents/openai.yaml'];
  for(const [,heading,link] of refs.matchAll(/\[([^\]]+)\]\((references\/[a-z-]+\.md)\)/g)){
   paths.push(link);
   const ref=await get(link);
   assert.ok(ref.startsWith('# '+heading+'\n\n- '));
   docs.push('#'+ref.trimEnd());
  }
  assert.ok(paths.length>2,id);
  if(category==='visual'){
   const scene=core.split('## 场景与取舍\n\n')[1]?.split('\n\n## ')[0];
   assert.ok(transfer&&!transfers.has(transfer)&&scene?.includes(transfer)&&body.includes(transfer),id+' design transfer');
   transfers.add(transfer);
   for(const key of ['materials','components','adaptation'])assert.ok(paths.includes('references/'+key+'.md'),id);
   assert.ok(core.includes('## 交互反馈示例'),id+' feedback');
   assert.ok(['## 整页构图','## 主题基准','## 导航与控件','## 跨页示例与适配'].every(s=>markdown.includes(s)),id);
   const plan=core.match(/- 宽屏布局　[^\n]+\n- 窄屏重排　[^\n]+\n- 从宽屏到窄屏，.+字重 .+内容内边距约 \d+.+/);
   assert.ok(plan&&plan[0].split('\n').every(s=>body.includes(s.slice(2))),id+' composition');
   assert.doesNotMatch(markdown,/\bvar\(--|\{\{|\]\(assets\//);
   const assets=['assets/example.html','assets/theme.css','assets/preview.webp','assets/mobile.webp',
    'assets/page.html','assets/page.css','assets/page.js'];
   if(['glass','liquid','vision'].includes(id))assets.push('assets/backdrop.webp');
   const links=Array.from(refs.matchAll(/\]\((assets\/[a-z.]+)\)/g),m=>m[1]);
   assert.deepEqual(links.sort(),assets.sort(),id);
   paths.push(...assets);
   const page=await get('assets/page.html'),pageCSS=await get('assets/page.css'),pageJS=await get('assets/page.js');
   assert.ok(page.includes('href="page.css"')&&page.includes('src="page.js"'),id);
   assert.doesNotMatch(page+pageCSS+pageJS,/(?:preview|mobile)\.webp/i,id+' cannot use the reference screenshots as content');
   assert.doesNotMatch(page+pageCSS,/\{\{|https?:\/\/|@import|file:\/\//i);
   assert.doesNotMatch(pageJS,/\bfetch\(|XMLHttpRequest|file:\/\/|https?:\/\/(?!www\.w3\.org\/2000\/svg|opensource\.org|github\.com|lucide\.dev)/i);
   for(const [,key,file] of pageCSS.matchAll(/--media-([a-z-]+):url\("([a-z-]+\.webp)"\)/g)){
    const link='assets/'+file;
    if(file!=='backdrop.webp')paths.push(link);
    const data=await archive.file(name+'/'+link).async('nodebuffer');
    assert.ok(data.equals(fs.readFileSync(path.join(__dirname,'src/media',key+'.webp'))),id+' '+file);
   }
   const html=await get('assets/example.html'),css=await get('assets/theme.css');
   assert.ok(html.includes('href="theme.css"')&&html.includes('href="page.html"')&&html.includes('src="preview.webp"'),id);
   assert.ok(html.includes('backdrop.webp')===assets.includes('assets/backdrop.webp'),id);
   assert.doesNotMatch(css+html,/\{\{|https?:\/\/|@import|file:\/\//i);
   for(const [filename,folder] of [['preview.webp',''],['mobile.webp','mobile']]){
    const preview=await archive.file(name+'/assets/'+filename).async('nodebuffer');
    assert.equal(preview.toString('ascii',8,12),'WEBP');
    assert.ok(preview.equals(fs.readFileSync(path.join(__dirname,'src','skills','previews',folder,id+'.webp'))),id);
   }
  }else{
   assert.ok(paths.includes('references/integration.md'),id);
   const boundary=core.split('## 迁移后复测\n\n')[1];
   assert.ok(boundary&&body.includes(boundary),id+' applied checks');
   assert.ok(trial&&!trials.has(trial)&&trial===markdown.split('\n\n')[2],id+' trial');
   trials.add(trial);
   assert.ok(core.indexOf(behavior)<core.indexOf('## 画布与适配'),id+' implementation first');
   assert.doesNotMatch(markdown,/\{\{|\]\(assets\//);
   const example=core.match(/## 迁移示例\n\n([^\n]+)\n\n## 验收/)?.[1];
   assert.ok(example&&!examples.has(example)&&body.includes(example),id+' migration example');
   examples.add(example);
   const html=await get('assets/example.html'),css=await get('assets/effect.css'),js=await get('assets/effect.js');
   assert.ok(html.includes('<span>'+label+'</span>')&&JSON.parse(summary).startsWith(label+'。'),id+' gallery categories');
   assert.doesNotMatch(html+css+js+markdown+skill,/data-speed|--speed\b|播放速度|倍速|调速播放|半速|慢放|把速度调到/,id+' removed speed controls');
   const encoded=trial.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
   if(category==='motion'){
    assert.doesNotMatch(html+js+css,/时序拆解|data-timing|data-cue|timing-stage|timing-panel|captureMotion|motionCues|const cues=/,id+' portable controls');
    assert.ok(!html.includes(encoded)&&!html.includes('复现检查')&&html.includes('试一试')&&html.includes('data-run'),id+' demo only');
    if(core.includes('## 播放与结果')){
     const rule='.ml-figure .ml-object{scale:';
     const scale=parseFloat(css.split('.d-'+id+' '+rule)[1]||css.split(rule)[1]);
     assert.ok(Number.isFinite(scale)&&core.includes('图形缩至 '+Math.round(scale*100)+'%'),id+' task scale');
    }
    const parameters=markdown.split('## 动效参数\n\n')[1].split('\n\n## ')[0];
    assert.ok(core.includes('## 动效参数\n\n'+parameters)&&parameters.startsWith(behavior+'\n\n- 0 ms'),id+' complete motion parameters in package');
    const expectedPoints=points.get(id),lines=parameters.split('\n\n')[1].split('\n');
    assert.equal(lines.length,expectedPoints.length,id+' all keyframes');
    for(const [index,source] of expectedPoints.entries()){
     const [raw,other]=source.split(' ~ '),[ms,label,...note]=raw.split(' '),line=lines[index];
     assert.ok(line.startsWith('- '+ms+' ms · ')&&line.includes(label+'　'+note.join(' ')),id+' keyframe '+ms);
     if(other)assert.ok(line.includes(other.replace(' ','　')),id+' second version at '+ms);
    }
   }else assert.ok(html.includes(encoded),id+' trial missing from example');
   assert.ok(html.includes('href="effect.css"')&&html.includes('src="effect.js"')&&html.includes('data-reset'),id);
   assert.equal(html.includes('data-run>播放效果'),category==='motion',id);
   assert.ok(js.includes('const item={"id":"'+id+'"')&&css.includes('/* '+id+' */'),id);
   assert.doesNotMatch(html+css,/\{\{|https?:\/\/|@import|file:\/\//i);
   assert.doesNotMatch(js,/\bfetch\(|XMLHttpRequest|file:\/\/|https?:\/\/(?!www\.w3\.org\/2000\/svg|opensource\.org|github\.com|lucide\.dev)/i);
   const assets=['assets/example.html','assets/effect.css','assets/effect.js'];
   for(const [,file] of css.matchAll(/url\("([a-z]+\.webp)"\)/g)){
    const link='assets/'+file;
    assets.push(link);
    const data=await archive.file(name+'/'+link).async('nodebuffer');
    assert.ok(data.equals(fs.readFileSync(path.join(__dirname,'src/media',file))),id+' '+file);
   }
   const links=Array.from(refs.matchAll(/\]\((assets\/[a-z.]+)\)/g),m=>m[1]);
   assert.deepEqual(links.sort(),assets.sort(),id);
   paths.push(...assets);
  }
  assert.deepEqual(Object.keys(archive.files).sort(),paths.map(s=>name+'/'+s).sort());
  // The portable instructions and all local references must be intact before the optional public links.
  const targets=[['在线示例',gallery+'#demo/'+id]];
  if(category==='visual'){
   const previews=gallery+'work/src/skills/previews/';
   targets.push(['宽屏参考图',previews+id+'.webp'],['窄屏参考图',previews+'mobile/'+id+'.webp']);
  }else targets.push(['示例源码（ZIP）',gallery+base+'.zip']);
  assert.deepEqual(online,targets,id+' public targets');
  const instructions=markdown.trimEnd().split('\n\n').at(-1);
  const topics={visual:'材质',motion:'轨迹',layout:'间距',ux:'触发条件'};
  assert.ok(instructions.includes(topics[category])&&body.includes(instructions),id+' comparison guidance');
  assert.match(instructions,/^如能浏览网页，.+无法访问链接时，直接按本文规范实现和验收。$/);
  docs.push('## 图鉴对照（可选）',targets.map(([label,href])=>'['+label+']('+href+')').join(' · '),instructions);
  assert.equal(docs.join('\n\n')+'\n',markdown,id);
  for(const ext of ['md','zip']){
   const rel=base+'.'+ext;
   const res=await fetch(site+rel);
   assert.equal(res.status,200,rel);
   assert.ok(Buffer.from(await res.arrayBuffer()).equals(file(rel)),rel);
  }
 }
 assert.equal(examples.size,expected.total-expected.categories.visual);
 assert.equal(transfers.size,expected.categories.visual);
 assert.equal(trials.size,examples.size);
 console.log(items.length,'unique skills, all Markdown, ZIP, cross-references and project URLs passed');
}

async function testImplementationReaders(p){
 const original=p.viewportSize();
 for(const [width,height] of [[320,568],[360,640]]){
  await p.setViewportSize({width,height});
  const checked=await p.evaluate(async copy=>{
   let n=0,visual=0;
   for(const item of byId.values()){
    showSkill(item.id);
    const body=skillReader.querySelector('.skill-content'),viewport=body.getBoundingClientRect();
    const visible=selector=>{
     const box=body.querySelector(selector).getBoundingClientRect();
     return box.width>0&&box.height>0&&box.top>=viewport.top&&box.bottom<=viewport.bottom;
    };
    const style=item.category==='visual';
    if(skillReader.scrollWidth>skillReader.clientWidth||body.scrollWidth>body.clientWidth||!visible(style?'.skill-stripe':'.skill-trial')||!visible('.skill-tools'))throw Error(item.id+' first screen');
    const tools=Array.from(skillReader.querySelectorAll('.skill-tools .action'));
    if(tools.length!==2||!tools[0].matches('[data-brief]')||!tools[1].matches('[data-skill-download].solid')||
       tools[1].offsetWidth<=tools[0].offsetWidth||tools.some(el=>el.offsetTop!==tools[0].offsetTop||el.scrollWidth>el.clientWidth+1))throw Error(item.id+' action row');
    if(copy){
     const before=window.testClip.length;
     skillReader.querySelector('[data-brief]').click();
     await Promise.resolve();
     if(window.testClip.length!==before+1||window.testClip.at(-1)!==skillArticles[item.id].markdown)throw Error(item.id+' clipboard');
    }
    if(style)visual++;
    else n++;
   }
   closeSkill(false);
   return {n,visual};
  },width===360);
  assert.equal(checked.n,expected.total-expected.categories.visual);
  assert.equal(checked.visual,expected.categories.visual);
 }
 await p.setViewportSize(original);
 console.log('All readers show the palette or trial and actions at 320 and 360 and copy the full prompt');
}

async function testReader(p,start,offline){
 const click=s=>p.locator(s).first().click();
 const modal=p.locator('#skill-reader');
 const close=async()=>{await p.keyboard.press('Escape');await modal.waitFor({state:'hidden'})};
 const copied=()=>p.evaluate(()=>window.testClip.at(-1));
 const trigger=modal.getByRole('button',{name:'下载 Skill',exact:true});
 const options=modal.locator('#skill-download');
 const direct=options.getByRole('link',{name:'直接下载',exact:true});
 const install=options.getByRole('button',{name:'复制安装提示词',exact:true});
 const checkScroll=async()=>{
  assert.ok(await modal.evaluate(reader=>{
   const header=reader.querySelector('.dialog-top'),body=reader.querySelector('.skill-content');
   const bar=header.getBoundingClientRect(),area=body.getBoundingClientRect(),frame=reader.getBoundingClientRect();
   if(reader.scrollHeight>reader.clientHeight||area.top<bar.bottom||area.bottom>=frame.bottom||body.scrollTop!==0)return false;
   body.scrollTop=body.scrollHeight;
   const atEnd=body.scrollTop>0&&header.getBoundingClientRect().top===bar.top&&body.querySelector('article').getBoundingClientRect().bottom<=area.bottom;
   body.scrollTop=0;
   return atEnd;
  }),'Only the reader body scrolls, clear of the header and rounded corners');
 };
 const openOptions=async()=>{
  await trigger.click();await options.waitFor();
  assert.ok(await options.evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight));
 };
 const backToReader=async()=>{
  await options.waitFor({state:'hidden'});
  assert.ok(await trigger.evaluate(el=>el===document.activeElement));
 };
 const download=async slug=>{
  await openOptions();
  const name=(offline?'':'stylelab-')+slug+'.zip';
  assert.equal(await options.locator('#skill-zip-name').innerText(),name);
  const [zip]=await Promise.all([p.waitForEvent('download'),direct.click()]);
  assert.equal(zip.suggestedFilename(),name);
  assert.ok(fs.readFileSync(await zip.path()).equals(file('skills/'+slug+'.zip')));
  await backToReader();
 };
 await p.goto(start+'#skill/glass');
 await p.reload();
 await modal.waitFor();
 assert.match(await modal.locator('h2').innerText(),/Glassmorphism/);
 assert.match(await p.title(),/Glassmorphism.*Skill/);
 assert.equal(await modal.locator('.skill-links,[data-skill-link]').count(),0);
 assert.equal(await modal.locator('.skill-tools > *').count(),2);
 assert.ok(await options.isHidden());
 await checkScroll();
 const jump=modal.locator('[data-skill-jump]');
 await jump.selectOption({label:'交互反馈示例'});
 assert.equal(await modal.locator('.skill-heading h3:focus').innerText(),'交互反馈示例');
 const feedback=read('skills/glass.md').match(/## 交互反馈示例\n\n[^\n]+\n/)[0];
 await modal.locator('.skill-heading:has(h3:focus) button').click();
 assert.equal(await copied(),feedback,'only the selected Markdown section');
 await jump.selectOption({label:'缩略预览'});
 assert.equal(await modal.locator('.skill-heading h3:focus').innerText(),'缩略预览');
 await modal.locator('.skill-heading:has(h3:focus) button').click();
 assert.equal(await copied(),read('skills/glass.md').match(/## 缩略预览\n\n[^\n]+\n/)[0]);
 await jump.selectOption({label:'场景与取舍'});
 assert.equal(await modal.locator('.skill-heading h3:focus').innerText(),'场景与取舍');
 await modal.locator('.skill-heading:has(h3:focus) button').click();
 assert.equal(await copied(),read('skills/glass.md').match(/## 场景与取舍\n\n[\s\S]+?\n(?=\n## )/)[0]);
 await jump.selectOption('top');
 await checkScroll();
 await p.keyboard.press('PageDown');
 await p.waitForFunction(()=>skillReader.querySelector('.skill-content').scrollTop>0);
 await p.keyboard.press('Home');
 await p.waitForFunction(()=>skillReader.querySelector('.skill-content').scrollTop===0);
 await modal.locator('[data-skill-close]').focus();
 for(const selector of ['[data-brief]:not(.solid)','[data-skill-download].solid[aria-haspopup=dialog]']){
  await p.keyboard.press('Tab');
  assert.equal(await modal.locator(selector+':focus').count(),1,'Skill tab order '+selector);
 }
 await p.keyboard.press('Enter');await options.waitFor();
 assert.ok(await direct.evaluate(el=>el===document.activeElement));
 await p.keyboard.press('Tab');
 assert.ok(await install.evaluate(el=>el===document.activeElement));
 await p.keyboard.press('Escape');await backToReader();
 await openOptions();await p.mouse.click(4,4);await backToReader();
 await click('#skill-reader [data-brief]');
 assert.equal(await copied(),read('skills/glass.md'));
 await openOptions();await install.click();await backToReader();
 assert.equal(await copied(),await p.evaluate(()=>skillInstallPrompt('glass')));
 await download('glass');
 await close();
 await click('[data-open=glass]');
 const check=async selector=>{await click(selector);assert.equal(await copied(),read('skills/glass.md'))};
 await check('#detail [data-brief]');
 for(const width of [1121,981,940,901,820,761,390,320]){
  await p.setViewportSize({width,height:880});
  const bar=p.locator('#detail .dialog-top');
  assert.ok(await bar.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'navigation '+width);
 }
 await click('#detail [data-skill]');
 await modal.waitFor();
 assert.ok(p.url().endsWith('#skill/glass'));
 await openOptions();
 await p.goBack();await modal.waitFor({state:'hidden'});
 await p.goForward();await modal.waitFor();
 assert.ok(await options.isHidden());
 await close();await p.waitForURL(start+'#demo/glass');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.skill),'glass');
 await click('#detail [data-do=close]');
 await p.goto(start+'#compare');
 await click('[data-preset="glass neo clay"]');
 await check('.choice [data-brief=glass]');
 await click('.choice [data-skill=neo]');
 assert.match(await modal.locator('h2').innerText(),/Neumorphism/);
 await checkScroll();
 await click('[data-skill-close]');await p.waitForURL(start+'#compare');
 await p.goto(start+'#lab/glass/tasks?layout=board&lock=1');
 await check('[data-lab=copy]');
 await click('#lab [data-skill]');
 await modal.waitFor();
 await close();await p.waitForURL(start+'#lab/glass/tasks?layout=board&lock=1');
 assert.deepEqual(await p.evaluate(()=>[labState.scene,labState.mode,labState.theme]),['tasks','board','glass']);
 await p.goto(start+'#lab/glass/wallet');
 await check('[data-lab=copy]');
 for(const id of ['spring','responsive','swipe-confirm']){
  await p.goto(start+'#skill/'+id);
  await p.waitForSelector('#skill-reader[data-item="'+id+'"]');
  assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth),id+' reader overflow');
  await click('#skill-reader [data-brief]');
  assert.equal(await copied(),read('skills/'+id+'.md'));
  await download(id);
 }
 await p.goto(start+'#demo/compareSlider');
 await p.locator('#detail [data-brief]').press('Tab');
 assert.equal(await p.locator('#detail [data-skill=compareSlider].solid:focus').count(),1);
 await click('#detail [data-skill=compareSlider]');
 await modal.waitFor();
 assert.equal(await modal.locator('[data-skill-zip]').getAttribute('href'),new URL('skills/compare-slider.zip',start).href);
 assert.equal(await modal.locator('article a').first().getAttribute('href'),'https://meidorei.github.io/StyleLab/#demo/compareSlider');
 await openOptions();await install.click();await backToReader();
 const instruction=await copied();
 assert.ok(instruction.includes('https://meidorei.github.io/StyleLab/skills/compare-slider.zip'));
 await p.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked')};document.execCommand=()=>false});
 for(const [button,text] of [[modal.locator('[data-brief]'),read('skills/compare-slider.md')],[install,instruction]]){
  if(button===install)await openOptions();
  await button.click();
  assert.equal(await modal.locator('textarea').inputValue(),text);
  assert.ok(await modal.locator('textarea').evaluate(e=>e.selectionEnd===e.value.length&&e.selectionStart===0));
 }
 await close();await p.waitForURL(start+'#demo/compareSlider');
 await click('#detail [data-do=close]');
 await p.goto(start+'#skill/spring');
 await p.waitForSelector('#skill-reader[data-item=spring]');
 assert.match(await modal.innerText(),/阻尼/);
 await jump.selectOption({label:'动效参数'});
 const parameters=modal.locator('.skill-chapter').filter({has: p.getByRole('heading',{name:'动效参数',exact:true})});
 await parameters.locator('h3:focus').waitFor();
 assert.equal(await modal.locator('[data-skill-frame],.skill-frames,.timing-stage').count(),0);
 assert.match(await parameters.innerText(),/cubic-bezier\(\.24,\.72,\.45,1\)/);
 assert.deepEqual(await parameters.locator('li').evaluateAll(lines=>lines.map(line=>parseInt(line.textContent))),[0,331,515,920]);
 await parameters.locator('[data-skill-section]').click();
 const text=read('skills/spring.md').split('## 动效参数\n\n')[1].split('\n\n## ')[0];
 assert.equal(await modal.locator('textarea').inputValue(),'## 动效参数\n\n'+text+'\n','manual copy includes the curve and all keyframes');
 await jump.selectOption('top');
 await openOptions();
 await p.goto(start+'#skill/bento');
 await p.waitForSelector('#skill-reader[data-item=bento]');
 assert.ok(await options.isHidden());
 assert.match(await modal.innerText(),/跨列/);
 await close();
 await click('#theme');
 await p.goto(start+'#skill/spotify');
 await modal.waitFor();
 assert.doesNotMatch(await modal.innerText(),/播放|曲目|曲库/);
 assert.ok(await modal.evaluate(e=>e.scrollWidth<=e.clientWidth));
 await p.goto(start+'#skill/missing');await modal.waitFor({state:'hidden'});
 console.log(offline?'file:':'/StyleLab/','reader, navigation, copy, download, mobile and fallback passed');
}

(async()=>{
 const b=await launch(),server=await projectSite(),fail=[];
 try{
  const site='http://127.0.0.1:'+server.address().port+'/StyleLab/';
  assert.equal(await (await fetch(site)).text(),read('index.html'));
  for(const start of [local,site]){
   const p=await b.newPage({viewport:{width:1440,height:920},locale:'zh-CN',reducedMotion:'reduce'});
   p.setDefaultTimeout(5500);
   p.on('pageerror',e=>fail.push(e.message));
   await p.route(/^https?:/,route=>{
    // Keep the browser's document byte-identical to the build even on hosts
    // with local HTTP content injection. All subresources use the real server.
    if(start===site&&route.request().url()===site)return route.fulfill({path:path.join(root,'index.html'),contentType:'text/html; charset=utf-8'});
    if(start===site&&route.request().url().startsWith(site))return route.continue();
    fail.push(new URL(route.request().url()).origin);return route.abort();
   });
   await p.addInitScript(()=>{window.testClip=[];Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.testClip.push(t)}})});
   await p.goto(start);
   if(start===local)await allFiles(p,site);
   await testImplementationReaders(p);
   await testReader(p,start,start===local);
   await p.close();
  }
  assert.deepEqual(fail,[]);
 }finally{server.close();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
