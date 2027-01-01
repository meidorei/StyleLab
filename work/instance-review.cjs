// Local application review. The gallery build and the other review files stay untouched.
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const assert=require('node:assert/strict');
const {Script}=require('node:vm');
const site=path.resolve(__dirname,'..');
const src=path.join(__dirname,'src/instance-review');
const output=path.join(__dirname,'qa/instance-review');
const read=file=>fs.readFileSync(file,'utf8');
const schema='stylelab.instance.review/1';
const ids=new Set(read(path.join(__dirname,'src/skills/visual.txt')).trim().split(/\r?\n/)
  .filter(line=>line&&!line.startsWith('#')).map(line=>line.split('|')[0]));
assert.equal(ids.size,require('./expected.cjs').categories.visual);

// A separate, optional snapshot. The editable feedback file is never bundled.
function assessment(){
  const file=path.join(output,'codex.json');
  if(!fs.existsSync(file))return null;
  const report=load(file);
  assert.ok(report.reviewer==='Codex'&&report.items.every(row=>row.choice!=='待评'&&row.note.trim()&&
    typeof row.direction==='string'&&row.direction.trim()),'Incomplete instance assessment');
  return report;
}

// As in theme-page.cjs, keep the live controls but leave out the site's router.
function reviewPage(root=site,report=assessment()){
  const html=read(path.join(root,'index.html'));
  const app=read(path.join(root,'js/app.js'));
  function section(start,end,source=app){
    const a=source.indexOf(start),b=source.indexOf(end,a+1);
    assert.ok(a>=0&&b>a,'Missing gallery code '+start+' … '+end);
    return source.slice(a,b);
  }
  const helpers=[
    "const page='review';",
    'const codexReport='+JSON.stringify(report).replace(/</g,'\\u003c')+';',
    section('const $gallery=', 'function measureCards'),
    // The picker and search need the category helpers, without the gallery's filter listeners.
    section('const inCategory=', 'const categoryLabel=',read(path.join(root,'js/library/gallery.js'))),
    section('const shortCategory=', 'let noticeTimer'),
    section('const categoryTokens=', 'function filtered('),
    section('async function copyText', '// Record the guide')
      .replace('(skillReader.open?skillReader:detail.open?detail:document.body)','document.body'),
    read(path.join(src,'rechecks.js')),read(path.join(src,'feedback.js')),read(path.join(src,'review.js'))
  ].join('\n');
  new Script(helpers,{filename:'instance-review.js'});
  const resources=tag=>tag.replace(/(href|src)="(css|js)\//g,'$1="../../../$2/');
  const styles=html.match(/<link rel="stylesheet"[^>]+>/g);
  const scripts=html.match(/<script src="js\/[^"]+"><\/script>/g)
    .filter(tag=>!/^<script src="js\/(?:skills\/|app\.|studio\/shell\.|library\/gallery\.)/.test(tag));
  const logo=html.match(/<a class="brand"[^>]+>([\s\S]*?)<\/a>/)[1];
  const credits=html.slice(html.indexOf('<!--\nStyleLab'),html.lastIndexOf('-->')+3);
  assert.ok(credits.includes('Lucide'));
  const blocks={
    styles:resources(styles.join('\n'))+'\n<style>\n'+read(path.join(src,'review.css'))+'\n</style>',
    logo,scripts:resources(scripts.join('\n'))+'\n<script>\n'+helpers+'\n</script>\n'+credits
  };
  return read(path.join(src,'index.html')).replace(/<!-- (styles|logo|scripts) -->/g,(_,key)=>blocks[key]);
}
function build(){
  const body=reviewPage(),file=path.join(output,'index.html');
  fs.mkdirSync(output,{recursive:true});
  fs.writeFileSync(file,body);
  assert.equal(read(file),body);
  console.log(file);
}

function valid(items){
  return Array.isArray(items)&&items.length===ids.size&&new Set(items.map(i=>i?.id)).size===ids.size&&
    items.every(i=>i&&ids.has(i.id)&&[i.name,i.scene,i.sceneName].every(s=>typeof s==='string'&&s.length>0&&s.length<100)&&
      ['保留','重做','待评'].includes(i.choice)&&typeof i.note==='string'&&i.note.length<=3000);
}
function load(file){
  if(!fs.existsSync(file))return {schema,revision:0,items:[]};
  const data=JSON.parse(read(file));
  assert.ok(data.schema===schema&&Number.isSafeInteger(data.revision)&&valid(data.items),'Unexpected feedback file');
  return data;
}
function write(file,input,report=false){
  const reset=input?.reset===true;
  if(!reset&&!valid(input?.items))return [400,{message:'实例列表或评审内容有误。'}];
  if(report&&(reset||input.items.some(r=>r.choice==='待评'||typeof r.direction!=='string'||r.direction.length>100))){
    return [400,{message:'请检查评审结论和建议方向。'}];
  }
  const previous=load(file);
  if(input.revision!==previous.revision)return [409,{message:'其他页面已保存新意见。请先导出本页反馈，再刷新查看。'}];
  const revision=previous.revision+1,savedAt=new Date().toISOString();
  if(reset){
    if(!previous.items.length)return [400,{message:'没有可重置的意见。'}];
    const folder=path.join(path.dirname(file),'backups');
    fs.mkdirSync(folder,{recursive:true});
    const backup=path.join(folder,'feedback-'+savedAt.replace(/[:.]/g,'-')+'-r'+previous.revision+'.json');
    fs.copyFileSync(file,backup,fs.constants.COPYFILE_EXCL);
    assert.equal(read(backup),read(file));
  }
  const items=(reset?previous:input).items.map(({id,name,scene,sceneName,choice,note,direction})=>
    ({id,name,scene,sceneName,choice:reset?'待评':choice,note:reset?'':note,...(report?{direction}:{})}));
  const totals=Object.fromEntries(['保留','重做','待评'].map(k=>[k,items.filter(row=>row.choice===k).length]));
  const temp=file+'.'+process.pid+'.tmp';
  fs.writeFileSync(temp,JSON.stringify({schema,revision,savedAt,totals,items},null,2)+'\n',{flag:'wx',flush:true});
  fs.renameSync(temp,file);
  return [200,{revision,savedAt}];
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.webp':'image/webp','.zip':'application/zip','.md':'text/markdown; charset=utf-8'};
function createPreview(folder=output,root=site){
  return http.createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Frame-Options','SAMEORIGIN');
    res.setHeader('Referrer-Policy','no-referrer');
    const send=(status,body={})=>{
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(body));
    };
    const host='127.0.0.1:'+req.socket.localPort;
    if(req.headers.host!==host)return send(403);
    const url=req.url.split('?')[0];
    try{
      if(url==='/review-data'||url==='/codex-edits'){
        const report=url==='/codex-edits';
        const file=path.join(folder,report?'codex-edits.json':'feedback.json');
        if(['cross-site','same-site'].includes(req.headers['sec-fetch-site']))return send(403);
        if(req.method==='GET')return send(200,load(file));
        if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403);
        let size=0;
        const chunks=[];
        for await(const chunk of req){
          size+=chunk.length;
          if(size>4*1024*1024)return send(413);
          chunks.push(chunk);
        }
        let input;
        try{input=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return send(400)}
        return send(...write(file,input,report));
      }
      if(!['GET','HEAD'].includes(req.method))return send(405);
      let resource;
      if(url==='/')resource=path.join(folder,'index.html');
      else if(/^\/(?:index\.html|js\/(?:[\w-]+\/)*[\w-]+\.js|css\/[\w-]+\.css|media\/[\w-]+\.webp|skills\/[\w-]+\.(?:md|zip))$/.test(url))resource=path.join(root,url.slice(1));
      if(!resource||!fs.existsSync(resource))return send(404);
      res.writeHead(200,{'Content-Type':types[path.extname(resource)]});
      if(req.method==='HEAD')return res.end();
      fs.createReadStream(resource).on('error',()=>res.destroy()).pipe(res);
    }catch{
      if(!res.headersSent)send(500,{message:'无法读写评审文件，请先导出备份。'});
    }
  });
}
if(require.main===module){
  build();
  if(!process.argv.includes('--build')){
    createPreview().listen(41788,'127.0.0.1',()=>console.log('http://127.0.0.1:41788/'));
  }
}
module.exports={reviewPage,createPreview};
