const {launch,prep}=require('./common.cjs');
(async()=>{const b=await launch();try{
 const p=await prep(b,1280,800,{reducedMotion:'reduce'});
 for(const lazy of ['none','contain','auto','auto-visited','none']){
  console.log(lazy, await p.evaluate(lazy=>{
   let style=document.querySelector('style#bench');if(!style){style=document.createElement('style');style.id='bench';document.head.append(style)}
   style.textContent=lazy==='none'?'':lazy==='contain'?'#gallery .cover{contain:layout style paint size}':lazy==='auto'?'#gallery .cover{content-visibility:auto;contain-intrinsic-block-size:auto 0}':'#gallery .cover:not(.touched){content-visibility:auto;contain-intrinsic-block-size:auto 0}';
   Array.from(document.querySelectorAll('.cover')).slice(0,20).forEach(el=>el.classList.add('touched'))
   const d=document.querySelector('#detail'),els=Array.from(document.querySelectorAll('[data-card]'));
   void document.body.offsetHeight;
   const a=[];
   for(const n of [0,1,4,6,14,36,71,92]){
    const t=performance.now();
    els[n].querySelector('[data-open]').click();void d.offsetHeight;const t2=performance.now();
    d.querySelector('[data-reset-scene]').click();d.querySelector('[data-do=close]').click();void document.body.offsetHeight;const t3=performance.now();
    a.push([Math.round(t2-t),Math.round(t3-t2)]);
   }
   return a
  },lazy))
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
