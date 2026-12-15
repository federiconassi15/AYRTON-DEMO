import {count,packed} from './visibility.mjs'
import {pedal} from './pedal.mjs'
import {O,T,I,M,RX,RY,mm,pt,add,sub,mul,lerp,clamp,smooth,ease,mix,cos,sin,Mesh} from './geometry.mjs'
import {chassis,shadows} from './car.mjs'
import {motor} from './motor.mjs'
export function build(){
 let model=new Mesh();shadows(model)
 const offset=model.vertices.length
 chassis(model)
 // Static car only. Keep the independent moving engine free of chassis shadows.
 const buf=model.vertices
 if(buf.length-offset===count*13){
  const occ=atob(packed)
  for(let i=0,k=offset;i<count;i++,k+=13){
   const f=((occ.charCodeAt(i>>1)>>(4*(i&1)))&15)/15
   const vis=.49+.51*(f**.74)
   for(let j=6;j<9;j++)buf[k+j]*=vis
  }
 }
 motor(model);pedal(model);return model.finish()
}
export function assembly(x){
 const lift=ease(x,.31,.89),strip=ease(x,.064,.416),away=ease(x,.53,1)
 const car=T(-.6*away,-1.47*away,0)
 const body=M(car,T(.26*strip,strip*1.41,.03*strip))
 const center=[.86+.024*lift,.162+.866*lift,0]
 return {car,center,body,engine:M(T(...center),RY(-.38*away)),away,strip}
}
export const internal=['rotor','valves','impeller','flow','turbo']
export function transforms(model,state){
 const {x=0,explode=0,cut=0,rig=0,e,selection,solo,hidden}=state
 const a=assembly(x),groups=[]
 for(let i=0;i<model.parts.length;i++){
  const p=model.parts[i]
  if(solo&&x===0&&solo!==p.id)continue
  if(!!state.pedal!==(p.group==='pedal'))continue
  let matrix=a.car,alpha=1,hot=selection===p.id?1:0
  switch(p.group){
   case 'pedal':matrix=p.motion?p.motion(e):I;break
   case 'shade':
    if(p.parent==='engine'){matrix=a.engine;alpha=p.opacity*smooth(x,.59,.98)*(1-explode*.69)*(1-cut*.73);matrix=mm(matrix,T(0,-.344*explode))}
    else alpha=p.opacity*(1-smooth(x,.39,.69))
    break
   case 'car':alpha=(p.opacity??1)*(1-smooth(x,.545,.825));break
   case 'cover':matrix=a.body;alpha=(1-(state.open||0))*(1-smooth(x,.209,.345));break
   case 'rig':matrix=mm(a.engine,T(0,-.17*(1-rig)));alpha=rig;break
   case 'engine':{
    if(x<=.006&&!state.open&&!hidden?.has('fairing')&&!hidden?.has('sidepods'))continue
    matrix=M(a.engine,T(...mul(p.move,explode)),p.motion?p.motion(e):I)
    if(p.kind==='flow')alpha=cut*(1-explode)*p.light(e)
    else if(!internal.includes(p.kind))alpha=1-cut
    if(solo&&!(solo===p.id||solo===p.kind))alpha=0
    if(p.id===solo)alpha=1
    break
   }
  }
  if(alpha<.005||hidden?.has(p.id))continue
  groups.push({p,matrix,alpha,hot,i,point:pt(matrix,p.focus||p.center)})
 }
 // Solid depth first, then the soft shadow layer and fading assemblies.
 return groups.sort((a,b)=>pass(a)-pass(b))
}
const pass=o=>o.alpha>.998?0:o.p.group==='shade'?1:2
export function framing(x,explode=0,rig=0){
 let a=assembly(x),z=ease(x,0,.53),k=ease(x,.38,1)
 let at=lerp([-.195,.318,0],add(a.center,[0,.141,0]),z)
 at[1]-=rig*.094+explode*.023
 return {at,az:-.79+1.32*z-1.64*k,el:.268+.195*z-.122*k,span:3.08-1.41*z-.796*k+.93*explode+.163*rig,lens:2.81+.38*z}
}
