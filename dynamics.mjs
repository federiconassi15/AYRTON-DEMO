import {sin,cos,TAU,PI,rad,clamp,smooth,mix} from './geometry.mjs'
export const R=.0254,L=.1, IDLE=1850, LIMIT=12300, dt=1/240, ratios=[0,2.7,1.98,1.56,1.284,1.086,.929], finalDrive=4.64, radius=.33
export const toSpeed=(rpm,gear)=>gear?rpm*TAU*radius/(60*ratios[gear]*finalDrive)*3.6:0
export const toRpm=(speed,gear)=>speed*ratios[gear]*finalDrive*60/(3.6*TAU*radius)
export const mod=(a,n)=>((a%n)+n)%n
export const strokes=['Power','Exhaust','Intake','Compression']
export function cylinder(angle,i,s){
 const bank=s*40*rad,offset=(i*120-40)*rad,phi=angle+offset,theta=phi-bank
 const phase=mod(angle-(240*i+(s===1?80:0))*rad,4*PI)
 const alpha=Math.asin(R*sin(theta)/L),height=R*cos(theta)+L*cos(alpha)
 return {bank,phi,theta,height,tilt:bank-alpha,phase,stroke:Math.floor(phase/PI),cam:angle/2,pin:[0,R*cos(phi),R*sin(phi)]}
}
export const lift=(phase,intake)=>.0085*Math.max(0,sin(clamp((phase/PI-(intake?2:1)))*PI))**1.65
const curve=[[0,75],[1800,127],[3600,197],[5600,318],[7400,397],[9450,428],[10800,415],[11700,403],[12300,391.25],[13000,352]]
export function envelope(rpm){
 for(let i=1;i<curve.length;i++)if(rpm<=curve[i][0]){
  const [a,t]=curve[i-1],[b,v]=curve[i];return mix(t,v,(rpm-a)/(b-a))
 }return 352
}
export function engine(){return {ignition:false,running:false,starter:0,rpm:0,throttle:0,angle:0,turbo:0,spool:0,map:1,torque:0,kw:0,load:.17,temp:25,gear:0,speed:0,shift:0,limit:false,time:0,slow:false,showAngle:0}}
export function start(e){if(!e.ignition||e.running||e.starter>0)return false;e.starter=.69;return true}
export function stop(e){e.running=false;e.starter=0;e.limit=false;e.throttle=0}
export function change(e,g){
 if(g<0||g>6||!Number.isInteger(g)||toRpm(e.speed,g)>LIMIT)return false
 if(e.gear!==g)e.shift=.128
 e.gear=g
 if(!g)e.speed=0
 return true
}
// One fixed tick. Speed integrates vehicle forces, with a clutch near launch and on shifts.
export function step(e,demand){
 e.time+=dt
 if(!e.ignition)stop(e)
 if(e.starter>0){e.starter=Math.max(0,e.starter-dt);if(!e.starter)e.running=true}
 e.shift=Math.max(0,e.shift-dt)
 e.throttle+=((e.running?clamp(demand):0)-e.throttle)*dt/(demand>e.throttle?.15:.102)
 const r=e.rpm,n=r/LIMIT,drive=e.gear>0
 e.limit=e.running&&(r>=12270||(e.limit&&r>11830))
 const gas=e.running&&!e.shift&&!e.limit?e.throttle:0
 const target=clamp(smooth(r,1850,7720)*(.22+.89*gas)+gas*n*.09)
 e.spool+=(target-e.spool)*dt/(target>e.spool?.246:.353)
 const mapTarget=e.running?.52+.48*Math.sqrt(gas)+1.5*e.spool**1.58*gas:1
 e.map=clamp(e.map+(mapTarget-e.map)*dt/.055,.5,2.5)
 const pressure=Math.max(0,e.map-1)
 const brake=16+32*n+24*n*n
 const torque=envelope(r)*gas*(.45+.55*pressure/1.5)
 const idle=e.running?clamp((IDLE-r)*.23+brake,0,168):0
 const input=torque+(1-gas)*idle+(e.starter?clamp((655-r)*.38+brake,0,57):0)
 let net=input-brake*(1-gas)
 if(!e.running&&!e.starter)net=-30-84*n
 e.torque=torque;e.kw=torque*r*TAU/60000
 let rpmNext=r+net/.148*60/TAU*dt
 if(!drive){
  rpmNext-=e.running?e.load*400*smooth(r,1800,6000)/.148*60/TAU*dt:0
  e.speed=0
 }else{
  const k=ratios[e.gear]*finalDrive,velocity=e.speed/3.6,locked=toRpm(e.speed,e.gear)
  const drag=(velocity>0?105:0)+(.67+.39*e.load)*velocity**2
  const engagement=e.running&&!e.shift?smooth(r,IDLE,3700):0
  const clutch=engagement*clamp((r-locked)*1.32,-245,530)
  const force=clamp(clutch*k*.93/radius,-8100,9000+velocity*45)
  e.speed=clamp((velocity+(force-drag)/(615+70*e.load)*dt)*3.6,0,toSpeed(LIMIT,e.gear))
  rpmNext-=clutch/.148*60/TAU*dt
 }
 e.rpm=clamp(rpmNext,0,LIMIT)
 e.temp+=((25+Number(e.running)*59+e.kw*.056)-e.temp)*dt/39
 e.angle+=(r+e.rpm)*.5*TAU/60*dt
 e.showAngle+=(r+e.rpm)*.5*TAU/60*dt*(e.slow?.005:1)
 e.turbo+=e.spool*115000*TAU/60*dt*(e.slow?.005:1)
 return e
}
