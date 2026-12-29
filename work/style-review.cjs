// Run after build.cjs. Capture the actual gallery order and the default guide for every style.
const assert=require('node:assert/strict');
const {Script}=require('node:vm');
const {fs,path,modules,launch,prep,readArtwork}=require('./common.cjs');
const sharp=require(path.join(modules,'sharp'));
const site=path.join(__dirname,'source-bundle/StyleLab');
const src=path.join(__dirname,'src/style-review');
const output=path.join(__dirname,'qa/style-review/index.html');
// A redesign is a property of the preview, independent of the current verdict.
const redesigned=new Set([
  'minimal','japan-edit','bento-ui','riso','candy','mesh','alipay','editorial','dark','pixel','ink',
  'bauhaus','flat','terminal','pop','aurora','retro','isometric','holo','cyber','memphis','aero','paper',
  'webcore','corporate-flat','finance-terminal','academic','risograph','reddit','midnight','craft',
  'wellness','liquid','china','noir-neon','acid','nouveau','bloom-glass','metal','cyber-grid','sunset',
  'spectrum','playful','brutal-mono','pixel8','safari','contrast','primer','neon-arcade','linear-eng','vision',
  'swiss-edit','skeuo-dark','claude','vscode','twitch','hand','notepaper',
  'nordic','organic','figma','grey'
]);
const read=file=>fs.readFileSync(file,'utf8');
const staged=file=>read(path.join(site,file));
const local=file=>read(path.join(src,file));
const instanceSteps=require('./instance-steps.cjs');
const reviewWidth=870;

// Measure the states that change the height of a guide. These clicks run only in
// a disposable browser, never against a visitor's live session or review notes.
const sceneSteps={
  wallet:'flip money',sound:'track:1 favorite parts',home:'power fan',
  journal:'read save page:1 page:2 page:3 page:4 page:5 page:0 read photo',
  books:'book mark chapter:1 mark',quiz:'answer:0 next answer:1',
  canvas:'color:2 sample',feed:'post mark',cinema:'track:2 favorite sub',
  report:'period:2 metric:1 rows',notes:'image preview',tasks:'layout:list inspect:3',
  chat:'room:1 museum',folders:'folder:0 pin:0 back cycle',twilight:'cycle save',
  balance:'cycle hold start',aperture:'cycle reference',sensor:'scan cycle scan',
  boarding:'seat:5 confirm cycle cycle',sweets:'pack index:2 pack',tea:'cycle cup:1 brew brew',
  register:'index:2 proof',blend:'cycle record cycle load',invoice:'index:1 billing:1 pay',
  garden:'index:1 pump',album:'cycle cover',alloy:'coat hold',zine:'clip shelf',
  fold:'cycle paper:2',checklist:'tick:1 cycle cycle cycle'
};
const styleSteps={
  ...instanceSteps,minimal:'color:2 bag spec bag spec',claude:'edit cancel '+instanceSteps.claude,jelly:'pressLight cord duration:15'
};

async function measurePreview(page,id){
  return page.evaluate(async ({id,steps,sceneSteps,width})=>{
    const scene=byId.get(id).design.scene;
    const stage=document.querySelector('#detail .study-stage');
    stage.style.width=width+'px';
    const heights=[stage.getBoundingClientRect().height];
    const custom=stage.querySelector('[data-case]'),task=scene==='tasks';
    const sequence=steps||sceneSteps[scene];
    if(!sequence)throw Error('Missing preview steps for '+id);
    for(const step of sequence.split(' ')){
      const [op,value]=step.split(':');
      const selector=custom?'[data-choice="'+step+'"]':
        '[data-'+(task?'task':'op')+'="'+op+'"]'+(value?'[data-'+(task?'id':'key')+'="'+value+'"]':'');
      const button=stage.querySelector(selector);
      if(!button||button.disabled)throw Error(id+' cannot measure '+step);
      button.click();
      await Promise.resolve();
      heights.push(stage.getBoundingClientRect().height);
    }
    stage.style.removeProperty('width');
    return Math.ceil(Math.max(...heights));
  },{id,steps:styleSteps[id],sceneSteps,width:reviewWidth});
}

async function thumbnail(buffer){
  const bytes=await sharp(buffer).resize({width:168}).webp({quality:86,smartSubsample:true}).toBuffer();
  return 'data:image/webp;base64,'+bytes.toString('base64');
}
async function capture(only){
  const browser=await launch();
  try{
    const page=await prep(browser,1440,3000,{reducedMotion:'reduce',colorScheme:'light'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await readArtwork(page);
    const ids=await page.evaluate(()=>$$('[data-group="visual"] [data-card]',$gallery).map(el=>el.dataset.card));
    assert.equal(new Set(ids).size,require('./expected.cjs').categories.visual);
    const pairs=[];
    for(const id of ids){
      if(only&&!only.has(id))continue;
      const cover=page.locator('#gallery [data-card="'+id+'"] .cover');
      await cover.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      const image=await cover.screenshot({animations:'disabled',caret:'hide'});
      pairs.push({id,cover:await thumbnail(image)});
    }
    for(const pair of pairs){
      const clip=await page.evaluate(async id=>{
        sessions.clear();
        openDetail(id,null,false);
        await document.fonts.ready;
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const box=$('.study-stage > :is(.skin,.task-product)',detail);
        const {x,y,width,height}=box.getBoundingClientRect();
        if((box.dataset.design||box.dataset.skin)!==id||width<800||height<300||y+height>detail.getBoundingClientRect().bottom){
          throw Error('Incomplete application '+id);
        }
        return {x:Math.ceil(x),y:Math.ceil(y),width:Math.floor(width)-1,height:Math.floor(height)-1};
      },pair.id);
      pair.app=await thumbnail(await page.screenshot({clip,animations:'disabled',caret:'hide'}));
    }
    // Keep the desktop and touch design sizes stable through the same sequence of actions.
    // Coarse pointers use larger text fields and buttons even at the fixed preview width.
    const touch=await prep(browser,1440,3000,{reducedMotion:'reduce',colorScheme:'light',hasTouch:true,isMobile:true});
    touch.on('pageerror',error=>errors.push(error.message));
    await readArtwork(touch);
    for(const [target,field] of [[page,'height'],[touch,'touchHeight']]){
      for(const pair of pairs){
        await target.evaluate(id=>{sessions.clear();openDetail(id,null,false)},pair.id);
        pair[field]=await measurePreview(target,pair.id);
      }
    }
    assert.deepEqual(errors,[]);
    return pairs;
  }finally{await browser.close()}
}

// Keep the interactive renderers and their assets in one portable file, without the site router.
function render(pairs){
  const ids=new Set(pairs.map(pair=>pair.id));
  assert.equal(ids.size,require('./expected.cjs').categories.visual);
  assert.equal(pairs.length,ids.size);
  for(const id of redesigned)assert.ok(ids.has(id),'Missing redesigned style '+id);
  for(const pair of pairs)for(const field of ['height','touchHeight']){
    assert.ok(Number.isInteger(pair[field])&&pair[field]>0,'Missing '+field+' for '+pair.id);
  }
  const html=staged('index.html'),app=staged('js/app.js');
  function section(start,end){
    const a=app.indexOf(start),b=app.indexOf(end,a+1);
    assert.ok(a>=0&&b>a,'Missing gallery code '+start);
    return app.slice(a,b);
  }
  const styles=Array.from(html.matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">/g),m=>staged(m[1]))
    .join('\n').replace(/\.\.\/(media\/[\w-]+\.webp)/g,(_,file)=>
      'data:image/webp;base64,'+fs.readFileSync(path.join(site,file)).toString('base64'));
  const library=Array.from(html.matchAll(/<script src="js\/([^"]+)"><\/script>/g),m=>m[1])
    .filter(name=>!['app.js','studio/shell.js','library/gallery.js'].includes(name)&&!name.startsWith('skills/'));
  const scripts=[
    ...library.map(name=>staged('js/'+name)),
    "const page='review',reviewWidth="+reviewWidth+";",
    section('const $gallery=', 'function measureCards'),
    section('async function copyText', '// Record the guide')
      .replace('(skillReader.open?skillReader:detail.open?detail:document.body)','document.body'),
    'const reviewPairs='+JSON.stringify(pairs.map(({id,cover,app,height,touchHeight})=>({id,cover,app,height,touchHeight,updated:redesigned.has(id)})))+';',
    local('review.js')
  ].join('\n');
  new Script(scripts,{filename:'style-review.js'});
  const logo=html.match(/<a class="brand"[^>]+>([\s\S]*?)<\/a>/)[1];
  const credits=html.slice(html.indexOf('<!--\nStyleLab'),html.lastIndexOf('-->')+3);
  assert.ok(credits.includes('Lucide'));
  const blocks={logo,styles:styles+'\n'+local('review.css'),scripts,credits};
  return local('index.html').replace(/<!-- (logo|styles|scripts|credits) -->/g,(_,key)=>blocks[key]);
}
async function build(){
  const pairs=await capture(),body=render(pairs);
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,body);
  assert.equal(read(output),body);
  console.log(pairs.length+' pairs · '+output);
}
if(require.main===module)build().catch(error=>{console.error(error);process.exitCode=1});
module.exports={capture,render,output,measurePreview};
