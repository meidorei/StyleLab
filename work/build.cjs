const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {Script}=require('node:vm')
const {css,js}=require('./parts.cjs')
const assets=require('./media.json')
const source=path.join(__dirname,'src')
// Capture from current source before reference images exist. Keep this input out of staging.
const referenceOnly=process.argv[2]==='--theme-previews'
const target=path.join(__dirname,referenceOnly?'qa/theme-source':'source-bundle','StyleLab')
const read=file=>fs.readFileSync(file,'utf8')
const get=file=>{
 const body=read(path.join(source,file))
 if(!body.trim())throw new Error('Empty source: '+file)
 return body
}
// Keep all stylesheets at the same depth so relative artwork URLs resolve.
const stylesheet=name=>'css/'+name.replaceAll('/','-')+'.css'
async function build(){
const files=new Map()
for(const name of css)files.set(stylesheet(name),get(name+'.css'))
const skillFiles=await require('./skills.cjs').addSkills(files,referenceOnly)
for(const name of js)if(name!=='skills/content')files.set('js/'+name+'.js',get(name+'.js'))
for(const {name} of assets){
 const file='media/'+name+'.webp'
 files.set(file,fs.readFileSync(path.join(source,file)))
}

const iconPath=path.join(path.dirname(process.execPath),'..','node_modules/lucide')
const lucide=require(iconPath)
const license=read(iconPath+'/LICENSE')
assert.ok(license.trim(),'Missing Lucide license')
const credits='<!--\nStyleLab · 本地可交互示例。页面内不需要任何网络服务。\n\nIcons · Lucide\n'+license.replaceAll('---','—')+'\nOriginal artwork was generated with the built-in image_gen tool. Local WebP assets and generation prompts\n'+assets.map(a=>'\n'+a.name+'.webp\n'+a.prompt).join('\n')+'\n-->'
const code=js.map(name=>files.get('js/'+name+'.js')).join('\n')
const keySet=new Set(read(__dirname+'/icons.txt').trim().split(/\s+/))
for(const m of code.matchAll(/\b(?:ic|icoBtn)\(['"]([\w]+)['"]/g))keySet.add(m[1])
const icons={}
for(const k of keySet) {
 if(!Array.isArray(lucide[k]))throw new Error('Unknown icon: '+k)
 icons[k]=lucide[k].map(([tag,attr])=>'<'+tag+' '+Object.entries(attr).map(([a,v])=>a+'="'+v+'"').join(' ')+'/>').join('')
}
const iconCode='const icons='+JSON.stringify(icons)+';'
new Script(iconCode+'\n'+code)
files.set('js/icons.js','// Lucide — license included in index.html.\n'+iconCode+'\n')
files.set('css/media.css',':root{\n'+assets.map(({name})=>'  --media-'+name+':url("../media/'+name+'.webp");').join('\n')+'\n}\n')

const links=['media',...css].map(n=>'<link rel="stylesheet" href="'+stylesheet(n)+'">').join('\n')
const scripts=['icons',...js].map(n=>'<script src="js/'+n+'.js"></script>').join('\n')
const template=get('index.html')
assert.ok(template.includes('<!-- styles -->')&&template.includes('<!-- scripts -->'),'Missing build markers')
files.set('index.html',template.replace('<!-- styles -->',()=>links).replace('<!-- scripts -->',()=>scripts+'\n'+credits))
assert.equal(files.size,css.length+js.length+assets.length+3+skillFiles,'Duplicate output path')
for(const [name,body] of files){
 const file=path.join(target,name)
 fs.mkdirSync(path.dirname(file),{recursive:true})
 fs.writeFileSync(file,body)
 assert.ok(fs.readFileSync(file).equals(Buffer.from(body)),'Output differs: '+name)
}
console.log(target,css.length+1,'CSS',js.length+1,'JS',assets.length,'artwork')
}
build().catch(error=>{console.error(error);process.exitCode=1})
