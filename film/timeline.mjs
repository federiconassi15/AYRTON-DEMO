import {PI,TAU,T,cos,sin,clamp,smooth,ease,mix,lerp,pt,add,sub,mul} from '../site/geometry.mjs'
import {assembly,framing} from '../site/scene.mjs'
import {engine,step,start,stop,change,dt,cylinder} from '../site/dynamics.mjs'
export const FPS=60,seconds=75
export function trace(){
 let e=engine(),list=[]
 for(let i=0;i<seconds/dt+1;i++){
  const t=i*dt
  if(i===46*240)e.ignition=true
  if(i===47*240)start(e)
  if(i===54*240)change(e,1)
  if(i>54*240&&e.rpm>11000&&e.gear<6&&!e.shift)change(e,e.gear+1)
  if(i===64*240){stop(e);e.ignition=false;change(e,0)}
  e.slow=true
  const demo=4*PI*ease(t,34,43.6)
  list.push({...e,showAngle:e.showAngle+demo,turbo:e.turbo+demo*2.85})
  let gas=.90*ease(t,49.8,51.58)*(1-ease(t,52.3,52.68))+ease(t,54,54.89)*(1-ease(t,63.02,63.7))
  step(e,gas)
 }
 return list
}
let track
export function film(frame){
 if(!track)track=trace()
 const t=clamp(frame/FPS,0,seconds),e=track[Math.round(t/dt)]
 let x=clamp((t-14)/8)-clamp((t-65)/6)
 let explode=ease(t,26,31.9)*(1-ease(t,32.15,35.9))
 let cut=ease(t,33.18,34.87)*(1-ease(t,43.5,44.98))+ease(t,56.9,57.88)*(1-ease(t,60.9,62.07))
 let rig=ease(t,44.4,45.95)*(1-ease(t,63.9,65))
 let state={x,explode,cut,rig,e}
 const a=assembly(x),anchor=a.center,defaultCam=framing(x,explode,rig)
 let cam=defaultCam,dof=0,wash=0,focus=null
 const view=(at,az,el,span,dx=0,dy=0,lens=2.85)=>{cam={at,az,el,span,shift:[dx,dy],lens}}
 const rel=(local,...args)=>view(pt(a.engine,local),...args)
 const easeT=(a,b)=>ease(t,a,b)
 if(t<6.5){
  const u=t/6.5
  view([-.108,.319,0],-.12-.63*u,.068+.137*u,3.64-.38*u,.025,-.165,3.35)
  wash=1-smooth(t,.23,2.4)
 }else if(t<9.5){
  const u=(t-6.5)/3
  view([-.139,.793,-.98],-2.65+.786*u,.205-.139*u,.49-.101*u,.22-.17*u,-.02,2.6);dof=21
 }else if(t<12){
  const u=(t-9.5)/2.5
  view([-.334,.43,.01],.96+.38*u,.49+.18*u,.52-.126*u,0,0,2.51);dof=22
 }else if(t<14){
  const u=(t-12)/2
  view([-1.353,.313,1.009],-.57+.62*u,.17-.16*u,.561-.332*u,0,0,2.4);dof=19
 }else if(t<22){
  const w=ease(x,0,.39),z=ease(x,.38,1),h=ease(x,.3,.76)
  view(lerp([.646,.385,0],add(anchor,[0,.12,0]),h),.141+.551*w-1.947*z,.253+.347*w-.203*z,1.87-.34*w-.6*z,.041*z,.016,2.46+.47*z)
 }else if(t<26){
  let k=(t-22)/4
  rel([0,.12,0],-1.255-.683*k,.397-.227*k,.93-.017*k,.041+.296*easeT(22,24),.016,2.93)
 }else if(t<33){
  const u=(t-26)/7
  rel([0,.12,0],-1.938+.8*u,.17+.218*sin(u*PI),.913+.995*easeT(26,31.76),.337*(1-easeT(26,30)),.016,2.93)
 }else if(t<36){
  const u=(t-33)/3
  rel([-.052-.102*explode,.076+.01*explode,.331+.522*explode],-1.32-.411*u,.262-.277*u,.295-.147*u,0,0,3.4);dof=18
 }else if(t<40.75){
  let u=(t-36)/4.75
  rel([0,.067,0],-1.944+.561*u,.025+.202*u,.592+.07*u,0,.067,3.11)
 }else if(t<43.5){
  const u=(t-40.75)/2.75
  rel([-.072,.091,.058],-.97-.246*u,.098+.223*u,.259+.074*u,0,0,2.2);dof=15
 }else if(t<50){
  let k=easeT(43.5,46.6),u=(t-43.5)/6.5
  rel([0,.068-.033*k,0],-1.55+.58*u,.4-.21*k,.78+.233*k,.336*k,0,2.79)
 }else if(t<52.6){
  const u=(t-50)/2.6
  state.pedal=true
  view([0,.121,-.044],-.789+.412*u,.382+.084*u,.438-.039*u,.21,0,2.7);dof=10
 }else if(t<57){
  let u=(t-52.6)/4.4
  rel([0,.035,0],-.73-.711*u,.324+.187*u,1.055-.028*u,.34,.044)
 }else if(t<61.55){
  let u=(t-57)/4.55
  rel([0,.029,0],-1.45-.864*u,.517-.329*u,1.07-.161*easeT(57,59),.307,.06)
 }else if(t<65){
  let u=(t-61.55)/3.45
  rel([0,.04+.08*easeT(64,65),0],.4-1.655*easeT(61.55,65),.176+.221*u,1.07-.14*u,.34-.30*easeT(64,65),.018)
 }else if(t<71){
  const z=ease(x,.32,1),w=ease(x,0,.4)
  view(lerp([-.126,.357,0],add(anchor,[0,.12,0]),ease(x,.163,.73)),.64+.1*w-1.995*z,.228+.28*w-.111*z,3.39-1.76*w-.7*z,.04*z,.018,2.93)
 }else{
  let u=(t-71)/4
  view([-.126,.357,0],.64-.32*u,.228-.055*u,3.39+.29*u,0,.018)
  wash=easeT(71.37,72.88)
 }
 if(e.rpm&&t>47&&!state.pedal){
  let q=(.18+.82*e.throttle)*.00051+.0019*Math.exp(-((t-47.77)**2)/.024)
  cam.at=add(cam.at,[sin(t*84)*q,cos(t*122)*q,0])
 }
 return {state,cam,dof,wash,time:t,signals:{rpm:e.rpm,throttle:e.throttle,map:e.map,gear:e.gear,kw:e.kw,torque:e.torque,speed:e.speed,stroke:cylinder(e.showAngle,0,-1).stroke,phase:cylinder(e.showAngle,0,-1).phase,limit:e.limit,spool:e.spool}}
}

