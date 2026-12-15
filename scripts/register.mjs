import {build,transforms} from '../site/scene.mjs'
import {engine} from '../site/dynamics.mjs'
const model=build(),e=engine(),poses=new Map()
for(const st of [{},{open:1},{x:1,rig:1},{x:1,cut:1},{pedal:true}]){
 for(const obj of transforms(model,{e,...st}))if(!poses.has(obj.p.id))poses.set(obj.p.id,obj.matrix)
}
const parts=model.parts.map(p=>({id:p.id,name:p.title,group:p.group,subassembly:p.kind,description:p.info,materials:p.materials,triangles:p.count/3,
 boundsMetres:[p.min,p.max],localCenter:p.center,viewTarget:p.focus||p.center,
 separationMetres:p.move,transform:p.motion?String(p.motion):'rigid in parent frame',firstVisiblePose:poses.get(p.id)}))
console.log(JSON.stringify(parts,null,2))
