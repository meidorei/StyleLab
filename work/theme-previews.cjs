// Capture from current source, including new styles with no existing preview files.
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const {launch,prep,readArtwork,modules,fs,path}=require('./common.cjs')
const sharp=require(path.join(modules,'sharp'))
const assert=require('node:assert/strict')
const target=path.join(__dirname,'src/skills/previews')
const index=path.join(target,'measurements.json')

async function capture(){
 execFileSync(process.execPath,[path.join(__dirname,'build.cjs'),'--theme-previews'],{windowsHide:true,stdio:'inherit'})
 const start=pathToFileURL(path.join(__dirname,'qa/theme-source/StyleLab/index.html')).href
 const browser=await launch()
 try{
  const page=await prep(browser,1440,3000,{reducedMotion:'reduce',colorScheme:'light',deviceScaleFactor:1},start)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await readArtwork(page)
  const styles=await page.evaluate(()=>[...designs.keys()])
  assert.equal(styles.length,require('./expected.cjs').categories.visual)
  const ids=process.argv.length>2?process.argv.slice(2):styles
  for(const id of ids)assert.ok(styles.includes(id),'Unknown theme '+id)
  const data=fs.existsSync(index)&&ids.length<styles.length?JSON.parse(fs.readFileSync(index,'utf8')):{}
  fs.mkdirSync(path.join(target,'mobile'),{recursive:true})
  for(const [mode,width] of [['wide',1440],['mobile',390]]){
   await page.setViewportSize({width,height:3000})
   // Always start from an empty in-memory scene, without any saved edits or selections.
   for(const id of ids){
    const {clip,metrics}=await page.evaluate(async id=>{
     sessions.clear()
     openDetail(id,null,false)
     const box=document.querySelector('.study-stage > :is(.skin,.task-product)')
     if((box?.dataset.design||box?.dataset.skin)!==id)throw Error('Wrong design '+id)
     await document.fonts.ready
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
     const {x,y,width,height}=box.getBoundingClientRect()
     const parent=detail.getBoundingClientRect()
     if(width<(innerWidth>800?800:300)||height<300||y+height>parent.bottom||box.scrollWidth>box.clientWidth+1)throw Error('Incomplete view '+id)
     const app=box.querySelector('.pd-app,.task-page')
     const type=typeRoles(app,sceneHeading(app)).map(({role,size,weight,lineHeight})=>[role,size,weight,lineHeight])
     // These pages have a separate display line besides the guide's standard title.
     const display=app.querySelector('.shop-feature h2,.bot .pd-empty h2')
     if(display){
      const {fontSize,fontWeight,lineHeight}=getComputedStyle(display)
      const size=parseFloat(fontSize),leading=parseFloat(lineHeight)/size
      type.push([display.closest('.bot')?'引导标题':'款式标识',+size.toFixed(1),fontWeight,
       Number.isFinite(leading)?+leading.toFixed(2)+' 倍行高':'默认行高'])
     }
     const css=getComputedStyle(app),gap=css.rowGap==='normal'?getComputedStyle(app.querySelector('.task-items')||app).rowGap:css.rowGap
     const metrics={width:box.clientWidth,padding:css.paddingLeft,gap,radius:css.borderTopLeftRadius,type}
     return {clip:{x:Math.ceil(x),y:Math.ceil(y),width:Math.floor(width)-1,height:Math.floor(height)-1},metrics}
    },id)
    const image=await page.screenshot({clip,animations:'disabled',caret:'hide'})
    const webp=await sharp(image).webp({quality:88,smartSubsample:true}).toBuffer()
    assert.ok(webp.length>3000,id)
    assert.deepEqual(errors,[])
    fs.writeFileSync(path.join(target,mode==='wide'?'':'mobile',id+'.webp'),webp)
    data[id]??={}
    data[id][mode]=metrics
   }
   console.log('Captured',mode,ids.length,'theme previews')
  }
  const entries=styles.filter(id=>data[id]).map(id=>'  "'+id+'": '+JSON.stringify(data[id]))
  fs.writeFileSync(index,'{\n'+entries.join(',\n')+'\n}\n')
 }finally{await browser.close()}
}
capture().catch(error=>{console.error(error);process.exitCode=1})
