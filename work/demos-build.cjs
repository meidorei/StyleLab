// 单独生成可复制的业务项目，不改写图鉴、Skill 或主站构建。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {Script} = require('node:vm');
const modules = path.resolve(path.dirname(process.execPath),'../node_modules');
const JSZip = require(path.join(modules,'jszip'));
const {projects,trials} = require('./src/demos/cases.js');
const root = path.join(__dirname,'src/demos');
const dest = path.join(__dirname,'qa/motion-demos');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const fixedDate = new Date(2026,0,1);
const fileOptions = {date:fixedDate,createFolders:false};
const bytes = zip => zip.generateAsync({type:'nodebuffer',compression:'DEFLATE'});

function validate() {
  const rows = read('../skills/motion.txt').trim().split(/\r?\n/).slice(1).map(line=>line.split('|'));
  assert.equal(rows.length,require('./expected.cjs').categories.motion);
  const targets = new Map(rows.map(([id,,title])=>[id,title.split(' /')[0]]));
  assert.deepEqual(trials.map(t=>t.id).sort(),[...targets.keys()].sort());
  assert.deepEqual(new Set(trials.map(t=>t.project)),new Set(Object.keys(projects)));
  for (const t of trials) {
    assert.equal(t.name,targets.get(t.id));
    assert.ok(Object.values(t).every(x=>x && x===x.trim()),t.id);
    assert.ok(read(t.project+'/index.html').includes('id="'+t.anchor+'"'),t.id+' missing target');
  }
}
async function build() {
  validate();
  const files = new Map();
  const suite = new JSZip();
  function add(relative,body) {
    assert.ok(!files.has(relative),relative);
    if (relative.endsWith('.js')) new Script(body,{filename:relative});
    files.set(relative,Buffer.from(body));
    suite.file('motion-demos/'+relative,body,fileOptions);
  }
  for (const name of ['index.html','directory.js','directory.css','base.css','cases.js']) {
    let text = read(name);
    if (name==='directory.js') text=text.replace('const packaged = false;', 'const packaged = true;');
    add(name,text);
  }
  for (const id of Object.keys(projects)) {
    const zip = new JSZip();
    const project = new Map();
    const html = read(id+'/index.html');
    for (const name of ['index.html','styles.css','app.js']) {
      const text = read(id+'/'+name)
        .replace(/\.\.\/\.\.\/media\/([a-z-]+\.webp)/g,(_match,file)=>{
          project.set('media/'+file,fs.readFileSync(path.resolve(root,'../media',file)));
          return 'media/'+file;
        })
        .replace(/\.\.\/(base\.css|tools\.js)/g,'$1');
      project.set(name,text);
    }
    for (const shared of ['base.css','tools.js']) {
      if (html.includes('../'+shared)) project.set(shared,read(shared));
    }
    for (const [name,body] of project) {
      add(id+'/'+name,body);
      zip.file(id+'/'+name,body,fileOptions);
    }
    add('packages/'+id+'.zip',await bytes(zip));
  }
  const bundle = await bytes(suite);
  // 复查上次输出，防止重新打包时覆盖直接在解压目录做的试验。
  const previous = fs.existsSync(dest+'.zip') ? await JSZip.loadAsync(fs.readFileSync(dest+'.zip'),{checkCRC32:true}) : null;
  for (const [name,body] of files) {
    const output=path.join(dest,name);
    if (!fs.existsSync(output)) continue;
    const current=fs.readFileSync(output);
    if (current.equals(body)) continue;
    const old=previous?.file('motion-demos/'+name);
    assert.ok(old && current.equals(await old.async('nodebuffer')), '检测到独立修改，已停止覆盖 '+output);
  }
  for (const [name,body] of files) {
    const target=path.join(dest,name);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,body);
    assert.ok(fs.readFileSync(target).equals(body),name);
  }
  fs.writeFileSync(dest+'.zip',bundle);
  console.log(dest,Object.keys(projects).length,'projects,',trials.length,'trials,',files.size,'files,',bundle.length,'bytes');
}
build().catch(e=>{console.error(e);process.exitCode=1});
