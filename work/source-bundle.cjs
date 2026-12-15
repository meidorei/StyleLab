const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const target=path.join(__dirname,'source-bundle','StyleLab')
const src=path.join(__dirname,'src')
const inline=fs.readFileSync(path.join(__dirname,'../outputs/index.html'),'utf8')
const read=f=>fs.readFileSync(path.join(src,f),'utf8')
const write=(name,txt)=>{const f=path.join(target,name);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,txt)}
const {css,js}=require('./parts.cjs')
const media=require('./media.json').map(m=>m.name)
const icons=inline.match(/^const icons=\{.*\};$/m)[0]
const credit=inline.slice(inline.lastIndexOf('<!--'),inline.lastIndexOf('-->')+3)
assert.ok(credit.includes('Lucide')&&credit.includes('image_gen'))
const mediaStyle=':root{\n'+media.map(m=>'  --media-'+m+':url("../media/'+m+'.webp");').join('\n')+'\n}\n'
// Browsers resolve relative URLs from CSS variables at the consuming stylesheet.
const stylesheet=name=>'css/'+name.replaceAll('/','-')+'.css'
assert.equal(new Set(css.map(stylesheet)).size,css.length)
const links=['media',...css].map(n=>'<link rel="stylesheet" href="'+stylesheet(n)+'">').join('\n')
const scripts=['icons',...js].map(n=>'<script src="js/'+n+'.js"></script>').join('\n')
const html=read('index.html').replace('<!-- styles -->',()=>links).replace('<!-- scripts -->',()=>scripts+'\n'+credit.replace('Embedded WebP assets','Local WebP assets'))
write('index.html',html)
write('js/icons.js','// Lucide — license included in index.html.\n'+icons+'\n')
write('css/media.css',mediaStyle)
for(const f of css){const t=read(f+'.css');assert.ok(inline.includes(t));write(stylesheet(f),t)}
for(const f of js){const t=read(f+'.js');assert.ok(inline.includes(t));write('js/'+f+'.js',t)}
for(const f of media){const data=fs.readFileSync(path.join(src,'media',f+'.webp'));assert.ok(inline.includes(data.toString('base64')));write('media/'+f+'.webp',data)}
console.log('Source matched to packaged files:',css.length+1,'CSS',js.length+1,'JS',media.length,'artwork')
