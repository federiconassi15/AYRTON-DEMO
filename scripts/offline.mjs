// Bundle this small, acyclic, named-export module graph for an offline file URL.
import fs from 'node:fs'
import vm from 'node:vm'
const read=name=>fs.readFileSync('site/'+name,'utf8')
const uri=(file,mime)=>'data:'+mime+';base64,'+fs.readFileSync('site/'+file).toString('base64')
const modules=['geometry','visibility','dynamics','sound','car','motor','pedal','scene','shaders','software','display','app']
let js="'use strict';const bundle=Object.create(null);\n"
for(let key of modules){
 let src=read(key+'.mjs').replace(/^import (.+?) from '\.\/(.+?)\.mjs'/gm,(_,items,id)=>'const '+items.replace('* as ','')+'=bundle.'+id+';')
 src=src.replace(/^export /gm,'')
 const exports=key==='app'?[]:Object.keys(await import('../site/'+key+'.mjs'))
 js+='bundle.'+key+'=(()=>{\n'+src+'\nreturn {'+exports.join(',')+'}})();\n'
}
js=js.replace('./livery.png',uri('livery.png','image/png'))
new vm.Script(js)
const css=read('style.css').replace(/\.\/(inter-\d+.ttf)/g,(_,name)=>uri(name,'font/ttf'))
const html=read('index.html').replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+css+'</style>\n<!--\n'+read('OFL.txt')+'\n-->').replace('<script type="module" src="./app.mjs"></script>',()=>'<script>'+js+'</script>')
if(/(?:src|href)="\.\//.test(html))throw Error('Local dependency remains')
fs.writeFileSync(process.argv[2]||'FED-002-Exhibit.html',html)
