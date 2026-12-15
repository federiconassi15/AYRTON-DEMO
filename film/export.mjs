import fs from 'node:fs'
import {camera,PI} from '../site/geometry.mjs'
import {build,framing,transforms,assembly} from '../site/scene.mjs'
import {engine} from '../site/dynamics.mjs'
import * as shader from '../site/shaders.mjs'
const [path,mode='sample',start='0',end='1',stride='1']=process.argv.slice(2)
fs.mkdirSync(path,{recursive:true})
const model=build()
for(let key of ['vertices','indices'])fs.writeFileSync(path+'/'+key,model[key])
fs.writeFileSync(path+'/shaders.json',JSON.stringify(shader))
const fd=fs.openSync(path+'/frames','w')
function output(frame,state,cam,extra={}){
 let c=camera(cam,mode==='portrait'?9/16:16/9)
 const items=transforms(model,state).map(({p,matrix,alpha,hot})=>[p.start,p.count,alpha,hot,matrix])
 fs.writeSync(fd,JSON.stringify({frame,c,items,...extra})+'\n')
}
if(mode==='sample'){
 for(let [i,[x,explode,cut,rig,az,el,span]] of [[0,0,0,0,-.81,.265,3.14],[0,0,0,0,-.015,.17,3.02],[0,0,0,0,.81,.45,2.62],[1,0,0,0,-1.16,.376,.909],[1,1,0,0,-1.27,.28,1.835],[1,0,1,0,-.9,.26,.56],[1,0,0,1,-1.22,.25,1.002],[.315,0,0,0,.3,.43,1.62],[1,0,1,0,-1.92,.1,.497]].entries()){
  const e=engine();e.showAngle=1.5
  output(i,{x,explode,cut,rig,e},{...framing(x,explode,rig),az,el,span})
 }
}else{
 const film=mode==='portrait'?(await import('./portrait.mjs')).portrait:(await import('./timeline.mjs')).film
 for(let f=Number(start);f<Number(end);f+=Number(stride)){
  const {state,cam,...extra}=film(f);output(f,state,cam,extra)
 }
}
fs.closeSync(fd)
