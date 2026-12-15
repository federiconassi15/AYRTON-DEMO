import test from 'node:test'
import assert from 'node:assert/strict'
import {PI,TAU,Y,O,T,mul,pt,RX,add,sub,camera} from '../site/geometry.mjs'
import {R,L,dt,IDLE,LIMIT,start,stop,change,engine,step,cylinder,lift,mod,toSpeed,toRpm,envelope} from '../site/dynamics.mjs'
import {build,framing,transforms} from '../site/scene.mjs'
import {Voice} from '../site/sound.mjs'
import {film,trace} from '../film/timeline.mjs'
import {software} from '../site/software.mjs'
import fs from 'node:fs'
const model=build(),near=(x,y,d=.000001)=>assert.ok(Math.abs(x-y)<d,x+' vs '+y)
const run=(e,n,gas=0)=>{for(let i=0;i<Math.round(n/dt);i++)step(e,gas);return e}
test('stroke, wrist pin and rod closure for both banks',()=>{
 near(6*PI*(.079/2)**2*.0508*1e6,1494,.5)
 for(let s of [-1,1])for(let i=0;i<3;i++){
  let h=[]
  for(let k=0;k<=720;k++){
   let c=cylinder(k*PI/180,i,s)
   const tip=add(c.pin,pt(RX(c.tilt),mul(Y,L)))
   near(Math.hypot(...sub(tip,pt(RX(c.bank),mul(Y,c.height)))),0)
   near(c.cam,k*PI/360);h.push(c.height)
   for(let intake of [true,false]){
    let v=lift(c.phase,intake);assert(v>=0&&v<=.0086)
    if(c.stroke!==(intake?2:1))near(v,0)
   }
  }
  near(Math.max(...h)-Math.min(...h),.0508)
 }
})
test('actual cam transforms rotate through 360° per 720°, poses close at two revolutions',()=>{
 let e=engine(),pose=angle=>{e.showAngle=angle;return transforms(model,{x:1,e}).find(g=>g.p.id==='camA1').matrix}
 let a=pose(0),b=pose(TAU),c=pose(TAU*2)
 near(a[5],-b[5]);for(let i=0;i<16;i++)near(a[i],c[i])
})
test('interlocks, cold start, idle governor, rev cut, release and shutdown',()=>{
 const e=engine();assert(!start(e));e.ignition=true;assert(start(e));assert(!start(e))
 run(e,.3);assert(e.rpm>500&&!e.running);run(e,1.8);near(e.rpm,IDLE,1)
 let peak=0,pressure=0,limit=false
 for(let i=0;i<1900;i++){step(e,1);assert(e.map<=2.5&&e.rpm<=LIMIT);peak=Math.max(peak,e.rpm);pressure=Math.max(pressure,e.map);limit||=e.limit;assert.equal(e.speed,0)}
 assert(peak>12270&&pressure>2&&limit)
 run(e,4,0);near(e.rpm,IDLE,5);assert(e.throttle<.001)
 e.ignition=false;run(e,4,1);assert(!e.running&&e.rpm===0)
})
test('power curve and unequal response to brake load',()=>{
 near(envelope(LIMIT)*LIMIT*TAU/60000,504,.25)
 const e=engine();e.ignition=true;start(e);run(e,2)
 let f={...e,load:.98};run(e,2,1);run(f,2,1);assert(e.rpm>f.rpm+5000)
})
test('gear speed, clutch, over-rev rejection, neutral reset and pressure lag',()=>{
 const e=engine();e.ignition=true;start(e);run(e,2);change(e,1);run(e,.25,1)
 assert(e.map<1.17);assert(e.gear===1);assert(!change(e,7))
 for(let i=1;i<=6;i++)near(toRpm(toSpeed(9200,i),i),9200)
 run(e,5,1);assert(e.speed>90);assert(change(e,2))
 run(e,3,1);assert(e.speed>130);assert(!change(e,1));assert.equal(e.gear,2);change(e,0);assert.equal(e.speed,0)
})
test('CPU and GL share valid group boundaries, physical scales, unique parts and reversibility',()=>{
 assert(model.vertices.every(Number.isFinite));assert(model.indices.every(v=>v<model.vertices.length/13))
 const ids=model.parts.map(p=>p.id)
 assert.equal(new Set(ids).size,ids.length);assert.equal(model.parts.reduce((n,p)=>p.count+n,0),model.indices.length)
 let e=engine()
 for(let x of [0,.16,.28,.59,.79,1]){
  const a=transforms(model,{e,x})
  assert(a.every(t=>t.matrix.every(Number.isFinite)))
  transforms(model,{e,x:1-x});assert.deepEqual(transforms(model,{e,x}),a)
 }
 const only=transforms(model,{e,x:1,solo:'rotor'}).filter(t=>t.p.group==='engine')
 assert(only.length>=13&&only.every(t=>t.p.kind==='rotor'))
 const a=transforms(model,{e,x:1,explode:1})
 assert(a.find(t=>t.p.id==='coverA').point[2]<-.56&&a.find(t=>t.p.id==='sump').point[1]<.65)
})
test('instrument and audio trace repeat exactly, film cuts can be sought out of order',()=>{
 let a=film(3267);film(77);assert.deepEqual(a,film(3267))
 let t=trace(),v=new Voice(48000),v2=new Voice(48000),peak=0
 for(let i=0;i<t.length;i+=3){
  v.target(t[i]);v2.target(t[i])
  for(let j=0;j<20;j++){let s=v.sample();assert.equal(v2.sample(),s);assert(Number.isFinite(s));peak=Math.max(Math.abs(s),peak)}
 }
 assert(peak>.15&&peak<.71);assert.equal(t[53*240].speed,0);assert(t[63*240].speed>180)
})
test('compatibility renderer draws and picks parts at a phone and desktop aspect',()=>{
 const stub={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},drawImage(){},getImageData(){return {data:new Uint8ClampedArray([0,0,0,255])}}}
 const canvas={getContext:()=>stub};globalThis.document={createElement:()=>canvas}
 const r=software(canvas,model,{width:1,height:1}),e=engine()
 for(let [w,h,x] of [[390,844,0],[1280,720,1]]){
  globalThis.innerWidth=w;globalThis.innerHeight=h
  let c=framing(x);c.span*=Math.max(1.3,1.75*h/w)
  const ms=performance.now()
  for(let i=0;i<6;i++)r.render(camera(c,w/h),{e,x},null)
  let ids=new Set()
  for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){let p=r.pick(i,j);if(p)ids.add(p.id)}
  console.log(w,h,Math.round(performance.now()-ms)+' ms for 6 frames + pick grid, '+ids.size+' groups');assert(ids.size>=6)
 }
 r.destroy()
})
test('all local module imports and reference assets exist in production',()=>{
 for(let f of fs.readdirSync('site').filter(x=>/\.(mjs|css|html)$/.test(x))){
  let txt=fs.readFileSync('site/'+f,'utf8')
  for(let mt of txt.matchAll(/\.\/([\w-]+\.(?:png|mjs|css|ttf))/g))assert(fs.existsSync('site/'+mt[1]),mt[1])
  assert(!txt.includes('localhost'))
 }
})

import {Mesh} from '../site/geometry.mjs'
import {chassis,FI,RI} from '../site/car.mjs'
import {count,packed} from '../site/visibility.mjs'
test('wheelbase, track, car lighting and new wheel carriers agree with the mesh',()=>{
 const g=new Mesh();chassis(g)
 assert.equal(g.vertices.length/13,count)
 assert.equal(atob(packed).length,Math.ceil(count/2))
 const part=id=>model.parts.find(p=>p.id===id)
 for(let s of [-1,1]){
  const front=part('front'+s),rear=part('rear'+s)
  near(front.center[0],FI);near(rear.center[0],RI);near(RI-FI,2.875)
  near(front.center[2],.912*s,.003);near(rear.center[2],.835*s,.003)
  near(front.min[1],0);near(rear.min[1],0)
  for(let id of ['brakeF','brakeR'])assert(part(id+s).count>3000)
 }
})
test('removing the covers exposes the installed engine. Car isolation and brake inspection are reversible',()=>{
 const e=engine(),pose={x:0,e}
 const closed=transforms(model,pose),open=transforms(model,{...pose,open:1})
 assert(!closed.some(t=>t.p.group==='engine'))
 assert(!open.some(t=>t.p.group==='cover'))
 assert(open.some(t=>t.p.id==='crank'))
 assert.deepEqual(transforms(model,{...pose,solo:'steering'}).map(t=>t.p.id),['steering'])
 const b=transforms(model,{...pose,hidden:new Set(['front1'])})
 assert(b.some(t=>t.p.id==='brakeF1')&&!b.some(t=>t.p.id==='front1'))
 assert.deepEqual(transforms(model,pose),closed)
})
test('all 4500 authored film camera samples, poses and instrument values are finite and bounded',()=>{
 for(let f=0;f<4500;f++){
  const {state,cam,signals,time}=film(f)
  assert.equal(time,f/60)
  assert([...cam.at,cam.az,cam.span,cam.el,cam.lens,...Object.values(signals).filter(x=>typeof x==='number')].every(Number.isFinite))
  assert(cam.span>0&&state.x>=0&&state.x<=1&&signals.rpm<=LIMIT)
 }
})
