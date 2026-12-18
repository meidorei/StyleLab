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
   const {id,category}=item,article=skillArticles[id],md=designBrief(item);
   if(Object.values(scenes).some(s=>md.includes(s[2]))||md.includes(item.tip))throw Error('Example in '+id);
   const el=document.createElement('div');
   el.innerHTML=skillMarkup(item);
   const online=Array.from(el.querySelectorAll('article a'),a=>{
    if(a.target!=='_blank'||!a.relList.contains('noopener')||!a.relList.contains('noreferrer'))throw Error('External link '+id);
    return [a.textContent,a.href];
   });
   if(md!==article.markdown)throw Error('Copy differs from reader '+id);
   const trial=el.querySelector('.skill-trial')?.lastChild.textContent;
   records.push({id,category,...article,trial,online,zip:el.querySelector('[data-skill-zip]').href,body:el.querySelector('article').textContent});
  }
  return records;
 });
 assert.equal(items.length,expected.total);
 assert.equal(fs.readdirSync(path.join(root,'skills')).length,2*items.length);
 const unique=[new Set(),new Set(),new Set(),new Set(),new Set()];
 const examples=new Set(),trials=new Set();
 const gallery='https://meidorei.github.io/StyleLab/';
 for(const {id,category,slug,markdown,zip,body,online,trial} of items){
  const name='stylelab-'+slug;
  assert.equal(slug,id.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()));
  assert.equal(zip,new URL('skills/'+slug+'.zip',local).href);
  const base='skills/'+slug;
  assert.equal(markdown,read(base+'.md'),id);
  assert.doesNotMatch(markdown,/个人钱包|余额卡面|流水名称|点击卡片翻|展览预约|放大照片，查看|实例宽度|交互示例|任务工作台|场景配色|应用到.+时，|undefined|TODO|file:\/\//);
  const [title,intent,,first,method,second,behavior]=markdown.split('\n\n');
  assert.ok([first,second].every(s=>s.startsWith('## ')));
  assert.ok(body.includes(method)&&body.includes(behavior),id);
  assert.equal(markdown.includes('## 配色起点'),category==='visual',id);
  const check=markdown.split('## 验收\n\n')[1].split('\n\n')[0];
  [title,intent,method,behavior,check].forEach((s,i)=>{assert.ok(s&&!unique[i].has(s),id+' repeated text '+s);unique[i].add(s)});
  const archive=await JSZip.loadAsync(file(base+'.zip'),{checkCRC32:true});
  const get=relative=>archive.file(name+'/'+relative).async('string');
  const skill=await get('SKILL.md'),yaml=await get('agents/openai.yaml');
  const [,actual,description,core,refs]=skill.match(/^---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n\n(.*?)\n\n## 按需查阅\n\n(.*)$/s);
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
   for(const key of ['materials','components','adaptation'])assert.ok(paths.includes('references/'+key+'.md'),id);
   assert.ok(['## 整页构图','## 主题基准','## 导航与控件','## 跨页示例与适配'].every(s=>markdown.includes(s)),id);
   const plan=core.match(/- 宽屏布局　[^\n]+\n- 窄屏重排　[^\n]+\n- 从宽屏到窄屏，.+字重 .+内容内边距约 \d+.+/);
   assert.ok(plan&&plan[0].split('\n').every(s=>body.includes(s.slice(2))),id+' composition');
   assert.doesNotMatch(markdown,/\bvar\(--|\{\{|\]\(assets\//);
   const assets=['assets/example.html','assets/theme.css','assets/preview.webp','assets/mobile.webp',
    'assets/page.html','assets/page.css','assets/page.js'];
   if(['glass','liquid','glass-dark','vision'].includes(id))assets.push('assets/backdrop.webp');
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
   assert.ok(trial&&!trials.has(trial)&&trial===markdown.split('\n\n')[2],id+' trial');
   trials.add(trial);
   assert.ok(core.indexOf(behavior)<core.indexOf('## 画布与适配'),id+' implementation first');
   assert.doesNotMatch(markdown,/\{\{|\]\(assets\//);
   const example=core.match(/## 迁移示例\n\n([^\n]+)\n\n## 验收/)?.[1];
   assert.ok(example&&!examples.has(example)&&body.includes(example),id+' migration example');
   examples.add(example);
   const html=await get('assets/example.html'),css=await get('assets/effect.css'),js=await get('assets/effect.js');
   const encoded=trial.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
   assert.ok(html.includes(encoded),id+' trial missing from example');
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
 assert.equal(trials.size,examples.size);
 console.log(items.length,'unique skills, all Markdown, ZIP, cross-references and project URLs passed');
}

async function testImplementationReaders(p){
 const original=p.viewportSize();
 for(const [width,height] of [[320,568],[360,640]]){
  await p.setViewportSize({width,height});
  const checked=await p.evaluate(async copy=>{
   let n=0;
   for(const item of byId.values()){
    if(item.category==='visual')continue;
    showSkill(item.id);
    const visible=selector=>{
     const box=skillReader.querySelector(selector).getBoundingClientRect(),modal=skillReader.getBoundingClientRect();
     return box.width>0&&box.height>0&&box.top>=modal.top&&box.bottom<=modal.bottom;
    };
    if(skillReader.scrollWidth>skillReader.clientWidth||!visible('.skill-trial')||!visible('.skill-tools'))throw Error(item.id+' first screen');
    if(copy){
     const before=window.testClip.length;
     skillReader.querySelector('[data-brief]').click();
     await Promise.resolve();
     if(window.testClip.length!==before+1||window.testClip.at(-1)!==skillArticles[item.id].markdown)throw Error(item.id+' clipboard');
    }
    n++;
   }
   closeSkill(false);
   return n;
  },width===360);
  assert.equal(checked,expected.total-expected.categories.visual);
 }
 await p.setViewportSize(original);
 console.log('All implementation readers show the trial and actions at 320 and 360 and copy the full prompt');
}

async function testReader(p,start,offline){
 const click=s=>p.locator(s).first().click();
 const modal=p.locator('#skill-reader');
 const close=async()=>{await p.keyboard.press('Escape');await modal.waitFor({state:'hidden'})};
 const copied=()=>p.evaluate(()=>window.testClip.at(-1));
 await p.goto(start+'#skill/glass');
 await p.reload();
 await modal.waitFor();
 assert.match(await modal.locator('h2').innerText(),/Glassmorphism/);
 assert.match(await p.title(),/Glassmorphism.*Skill/);
 assert.equal((await modal.locator('[data-skill-link=md]').innerText()).includes('本机'),offline);
 await click('#skill-reader [data-brief]');
 assert.equal(await copied(),read('skills/glass.md'));
 for(const ext of ['md','zip']){
  await click('[data-skill-link='+ext+']');
  assert.equal(await copied(),new URL('skills/glass.'+ext,start).href);
 }
 const [download]=await Promise.all([p.waitForEvent('download'),click('[data-skill-zip]')]);
 assert.ok(fs.readFileSync(await download.path()).equals(file('skills/glass.zip')));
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
 await p.goBack();await modal.waitFor({state:'hidden'});
 await p.goForward();await modal.waitFor();
 await close();await p.waitForURL(start+'#demo/glass');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.skill),'glass');
 await click('#detail [data-do=close]');
 await p.goto(start+'#compare');
 await click('[data-preset="glass neo clay"]');
 await check('.choice [data-brief=glass]');
 await click('.choice [data-skill=neo]');
 assert.match(await modal.locator('h2').innerText(),/Neumorphism/);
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
  const [zip]=await Promise.all([p.waitForEvent('download'),click('[data-skill-zip]')]);
  assert.ok(fs.readFileSync(await zip.path()).equals(file('skills/'+id+'.zip')));
 }
 await p.goto(start+'#demo/compareSlider');
 await click('#detail [data-skill=compareSlider]');
 await modal.waitFor();
 assert.equal(await modal.locator('[data-skill-zip]').getAttribute('href'),new URL('skills/compare-slider.zip',start).href);
 assert.equal(await modal.locator('article a').first().getAttribute('href'),'https://meidorei.github.io/StyleLab/#demo/compareSlider');
 await p.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked')};document.execCommand=()=>false});
 await click('#skill-reader [data-brief]');
 assert.equal(await modal.locator('textarea').inputValue(),read('skills/compare-slider.md'));
 assert.ok(await modal.locator('textarea').evaluate(e=>e.selectionEnd===e.value.length&&e.selectionStart===0));
 await close();await p.waitForURL(start+'#demo/compareSlider');
 await click('#detail [data-do=close]');
 await p.goto(start+'#skill/spring');
 await p.waitForSelector('#skill-reader[data-item=spring]');
 assert.match(await modal.innerText(),/阻尼/);
 await p.goto(start+'#skill/bento');
 await p.waitForSelector('#skill-reader[data-item=bento]');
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
