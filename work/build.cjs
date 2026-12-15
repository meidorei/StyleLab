const fs=require('node:fs'),path=require('node:path'), {createHash}=require('node:crypto')
const iconPath=path.join(path.dirname(process.execPath),'..','node_modules/lucide')
const lucide=require(iconPath)
const read=(p)=>fs.existsSync(p)?fs.readFileSync(p,'utf8'):''
const write=(p,s)=>fs.writeFileSync(p,s)
const source=path.join(__dirname,'src')
const get=f=>read(path.join(source,f))
const assets=require('./media.json')
const license=read(iconPath+'/LICENSE')
const media=assets.map(a=>'--media-'+a.name+':url("data:image/webp;base64,'+fs.readFileSync(path.join(source,'media',a.name+'.webp')).toString('base64')+'");').join('\n')
const credits='<!--\nStyleLab · 本地可交互示例。页面内不需要任何网络服务。\n\nIcons · Lucide\n'+license.replaceAll('---','—')+'\nOriginal artwork was generated with the built-in image_gen tool. Embedded WebP assets and generation prompts\n'+assets.map(a=>'\n'+a.name+'.webp\n'+a.prompt).join('\n')+'\n-->'
const parts=require('./parts.cjs')
const bundle=type=>parts[type].map(name=>{
 const file=name+'.'+type
 const body=get(file)
 if(!body.trim())throw new Error('Missing source: '+file)
 return body
}).join('\n')
const css=bundle('css')
const js=bundle('js')
const keySet=new Set(read(__dirname+'/icons.txt').trim().split(/\s+/))
for(const m of js.matchAll(/\b(?:ic|icoBtn)\(['"]([\w]+)['"]/g))keySet.add(m[1])
const icons={}
for(const k of keySet) {
 if(!Array.isArray(lucide[k]))throw new Error('Unknown icon: '+k)
 icons[k]=lucide[k].map(([tag,attr])=>'<'+tag+' '+Object.entries(attr).map(([a,v])=>a+'="'+v+'"').join(' ')+'/>').join('')
}
const iconCode='const icons='+JSON.stringify(icons)+';'
const script='(()=>{\n'+iconCode+'\n'+js+'\n})();'
new Function(script)
const html=get('index.html').replace('<!-- styles -->',()=>'<style>\n:root{'+media+'}\n'+css+'\n</style>').replace('<!-- scripts -->',()=>'<script>\n'+script+'\n</script>\n'+credits)
const output=path.join(__dirname,'../outputs/index.html')
write(output,html)
console.log(output,fs.statSync(output).size,'bytes',createHash('sha256').update(html).digest('hex').slice(0,12))

