const path=require('node:path'),fs=require('node:fs');
const modules=path.join(path.dirname(process.execPath),'..','node_modules');
const {chromium}=require(path.join(modules,'playwright'));
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.join(__dirname,'source-bundle','StyleLab','index.html')).href
const launch=async(extraArgs=[])=>chromium.launch({executablePath:'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true,args:['--disable-background-networking','--no-first-run','--disable-default-apps','--disable-component-update','--disable-sync','--no-default-browser-check',...extraArgs]});
const prep=async (b,w=1440,h=960,options={},start=url)=>{
 const p=await b.newPage({viewport:{width:w,height:h},locale:'zh-CN',...options})
 p.on('pageerror',e=>console.error('pageerror:',e.stack))
 p.on('console',msg=>{if(['warning','error'].includes(msg.type()))console.log(msg.type(),msg.text().slice(0,150))})
 await p.route(/^https?:/,r=>{console.error('External request',r.request().url());r.abort()})
 await p.goto(start,{waitUntil:'load'})
 await p.waitForTimeout(260)
 return p;
}
const snap=(p,name,opt={})=>p.screenshot({path:path.join(__dirname,'qa',name+'.png'),animations:'disabled',...opt});
// Decode the split assets before tests that rapidly replace whole subtrees.
// Chromium may cancel an unpainted background when its last consumer is detached.
// Keep decoded images alive for the lifetime of the document, including long
// all-scenes runs where the browser can collect detached images between views.
const readArtwork=async p=>p.evaluate(async names=>{
 const images=await Promise.all(names.map(async name=>{
  const img=new Image();
  img.src='media/'+name+'.webp';
  await img.decode();
  if(!img.naturalWidth||!img.naturalHeight)throw Error('Empty artwork '+name);
  return img;
 }));
 document[Symbol.for('stylelab.test.artwork')]=images;
 return names.map(name=>name+'.webp');
},require('./media.json').map(m=>m.name));
module.exports={fs,path,modules,url,launch,prep,snap,readArtwork}
