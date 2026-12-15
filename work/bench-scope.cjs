const {launch,prep,fs,path}=require('./common.cjs');
const {pathToFileURL}=require('node:url');
(async()=>{const b=await launch();try{
 const selectors={hero:'.hero-object',headphones:'.d-minimal .headset',aurora:'.d-glass,.d-fluent,.sw-glass,[data-skin=glass],[data-skin=fluent]',travel:'.sc .photo::before',sunny:'.weather-card .sunny'};
 const html=fs.readFileSync('outputs/index.html','utf8');
 const scoped=html.replace(/:root\{--media-.*?;\}/s,m=>m.slice(6,-1).split('\n').map(t=>selectors[t.split(':')[0].slice(8)]+'{'+t+'}').join('\n'));
 const f=path.resolve('work/qa/scope.html');fs.writeFileSync(f,scoped)
 const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
 await p.goto(pathToFileURL(f).href,{waitUntil:'load'});
 await p.waitForTimeout(450);
 console.log(await p.evaluate(()=>[...document.querySelectorAll('.hero-object,.headset,.d-glass,.sunny,.sc .photo')].slice(0,5).map(e=>[e.className,getComputedStyle(e,e.matches('.photo')?'::before':null).backgroundImage.length])))
 for(const lazy of ['none','auto','none']){
 console.log(lazy, await p.evaluate(lazy=>{
  let style=document.querySelector('style#bench');if(!style){style=document.createElement('style');style.id='bench';document.head.append(style)}
  style.textContent=lazy==='none'?'':'#gallery .cover{content-visibility:auto;contain-intrinsic-block-size:auto 0}';
  const d=document.querySelector('#detail'),els=Array.from(document.querySelectorAll('[data-card]'));void document.body.offsetHeight;
  const a=[];
  for(const n of [0,1,4,6,14,36,71,92]){
   const t=performance.now();els[n].querySelector('[data-open]').click();void d.offsetHeight;const t2=performance.now();
   d.querySelector('[data-reset-scene]').click();d.querySelector('[data-do=close]').click();void document.body.offsetHeight;const t3=performance.now();
   a.push([Math.round(t2-t),Math.round(t3-t2)]);
  }
  return a
 },lazy))
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
