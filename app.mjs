import {O,PI,TAU,rad,camera,screen,mul,add,sub,lerp,clamp,smooth,mix,pt} from './geometry.mjs'
import {build,framing,transforms,assembly} from './scene.mjs'
import {display} from './display.mjs'
import {engine,step,start,stop,change,dt,cylinder,strokes,mod,LIMIT} from './dynamics.mjs'
import {audioRig} from './sound.mjs'
import {software} from './software.mjs'
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)]
const text=(id,t)=>{const a=$(id);if(a.textContent!==String(t))a.textContent=t}
const show=(id,on)=>{$(id).hidden=!on},press=(id,on)=>$(id).setAttribute('aria-pressed',String(on))
const view=$('view'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),sound=audioRig()
const e=engine(),state={x:0,open:0,explode:0,rig:0,cut:0,e,selection:null,solo:null,hidden:new Set()}
let mode='home',want=0,modeTarget=0,spin=!reduce.matches,motionless=reduce.matches
let bench=false,flow=false,turn=true,tag=false,grip=0,key=0,pressTime=0,throttleTarget=0
let liftTarget=0,viewpoint=null,zoom=1,heading=0,tilt=0,pan=O,drift=0,selected=null,scene,model,vis=[],cam,lastTime=0,acc=0,live=true,dirty=true,timer
let sample=0,count=0,autofps=0,lastGauge=0,drawn=false
const controls=new Map(),moving=()=>Math.abs(want-state.x)>.00001
const frame=()=>new Promise(requestAnimationFrame)
function notify(s){clearTimeout(timer);text('notice',s);timer=setTimeout(()=>text('notice',''),2500)}
function release(){grip=key=pressTime=throttleTarget=0}
function auto(v){
 spin=v;dirty=true
 $('playIcon').setAttribute('d',spin?'M9 5v14m6-14v14':'M8 5l11 7-11 7Z')
 $('autoplay').setAttribute('aria-label',spin?'Pause orbit':'Play orbit')
}
function clearFocus(){
 selected=null;state.selection=null;show('detail',false);$('parts').value='';dirty=true
}
function bodywork(on){
 liftTarget=+on;press('bodywork',on);text('bodywork',on?'Fit bodywork':'Lift bodywork');dirty=true
}
function reset(focus=true){
 viewpoint=null;$('angleView').value='default' 
 zoom=1;heading=tilt=0;pan=O;drift=0;dirty=true
 if(focus)clearFocus()
}
function restore(){
 state.hidden.clear();state.solo=null;bodywork(false);clearFocus();show('show',false)
 all('[data-solo]').forEach(a=>a.setAttribute('aria-pressed','false'));reset()
}
function tags(on){
 tag=on;press('tags',on);$('labels').replaceChildren();dirty=true
 if(!on)return
 let ids=want?['intake','coverB','crank','turboB','coolerA','sump']:['helmet','front1','rearwing','cockpit','front-aero','sidepods']
 for(let id of ids){
  const p=model.parts.find(p=>p.id===id),b=document.createElement('button')
  b.className='tag';b.textContent=p.title;b.dataset.part=id;b.onclick=()=>inspect(p);$('labels').append(b)
 }
}
function inspect(p){
 if(!p||moving()||bench||p.group==='shade')return
 if(mode==='home')go('car')
 if(p.group==='engine'&&!want){notify('Explore the engine to inspect individual parts');return}
 if(p.kind==='flow')return
 if(p.group==='cover'&&liftTarget)bodywork(false)
 state.hidden.delete(p.id)
 if(p.id.startsWith('brake')){state.hidden.add(p.id.replace('brakeF','front').replace('brakeR','rear'));show('show',true)}
 if(state.solo&&![p.id,p.kind].includes(state.solo))restore()
 if(mode==='cut'&&!['valves','rotor','turbo','impeller'].includes(p.kind))go('engine')
 auto(false);tags(false);reset(false);selected=p;state.selection=p.id
 $('parts').value=p.id
 text('partgroup',(want?'Power unit':'MP4/4')+'   /   '+(p.kind||'Chassis'))
 text('partname',p.title);text('info',p.info);show('detail',true);show('isolate',true)
 text('isolate',state.solo===p.id?'Restore':'Isolate');sound.click(685);dirty=true
}
function populate(){
 const parts=$('parts');parts.replaceChildren(new Option(want?'Select engine part':'Select car part',''))
 for(let p of model.parts)if((want?p.group==='engine':['car','cover'].includes(p.group))&&p.kind!=='flow')parts.add(new Option(p.title,p.id))
}
function panels(){
 const busy=moving(),home=mode==='home',ext=mode==='car',exam=!(home||bench)
 document.body.dataset.mode=mode
 for(let id of ['intro','actions','caption'])show(id,home&&!busy)
 show('workspace',!home&&!busy);show('back',!home||busy);show('tools',!busy);show('track',busy)
 text('back',busy?(want?'←  Cancel extraction':'↗  Extract again'):ext?'←  Exhibition':'←  Return to car')
 show('nameplate',exam);show('partsbar',exam);show('focusbar',exam&&want);show('modes',want);show('exterior',ext);show('angles',ext)
 show('apart',mode==='explode');show('cycle',mode==='cut');show('bench',bench)
 text('subtitle',ext?'1988   /   Chassis':'1988   /   Power unit')
 text('title',ext?'McLaren MP4/4':'Honda RA168E')
 for(let el of all('#modes button')){
  const on=el.dataset.mode===mode;el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on))
 }
 show('shifts',mode==='drive');show('road',true)
 if(!busy)populate()
 if(!motionless&&(!busy||!drawn))for(let id of ['intro','actions','workspace'])if(!$(id).hidden)$(id).animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.8,.25,1)'})
}
function go(next){
 let previous=bench,oldWant=want
 mode=next;want=+!['home','car'].includes(next);bench=['bench','drive'].includes(next)
 modeTarget=next==='explode'?Number($('distance').value)/100:0
 flow=next==='cut';turn=!motionless;text('turn',turn?'Pause':'Play')
 if(!bench&&previous){stop(e);e.ignition=false}
 if(next==='drive'&&!e.gear)change(e,1)
 if(next!=='drive')change(e,0)
 release();restore();tags(false);auto(next==='home'&&!motionless);sound.click(want?451:305)
 if(motionless)state.x=want
 if(oldWant!==want)cam=cam||null
 panels();sync()
}
function sync(){
 const firing=e.running||e.starter>0
 press('ignition',e.ignition);press('inset',flow);press('slow',e.slow)
 $('start').disabled=!e.ignition;text('start',firing?'Stop':'Start')
 text('status',e.limit?'Limiter':e.shift?'Shifting':e.starter?'Cranking':e.running?(e.throttle>.01?'Running':'Idle'):e.ignition?'Ready':'Ignition off')
 $('minus').disabled=e.gear<2;$('plus').disabled=e.gear>=6
 text('gear',e.gear||'N');text('speed',e.gear?Math.round(e.speed):'—')
 text('rev',Math.round(e.rpm).toLocaleString('en-US'))
 text('boost',e.map.toFixed(2));text('power',Math.round(e.kw));text('torque',Math.round(e.torque))
 text('turbo',Math.round(e.spool*115000).toLocaleString('en-US'));text('temp',Math.round(e.temp))
 text('percent',Math.round(e.throttle*100)+'%')
 $('needle').style.transform='rotate('+(-130+260*e.rpm/LIMIT)+'deg)'
 $('arc').style.strokeDasharray=(100*e.rpm/LIMIT)+' 100'
}
function gear(d){
 if(mode!=='drive'||e.gear+d<1||e.gear+d>6)return
 if(!change(e,e.gear+d))notify('Downshift would exceed 12,300 rpm')
 else sound.click(267)
 sync()
}
function toggleMotion(v){motionless=v;$('reduce').checked=v;document.body.classList.toggle('still',v);auto(!v&&mode==='home');turn=!v;text('turn',turn?'Pause':'Play');dirty=true}
function bind(){
 for(let [id,m] of Object.entries({explore:'engine',extract:'engine',inspect:'car',home:'home'}))$(id).onclick=()=>go(m)
 $('back').onclick=()=>go(moving()&&!want?'engine':'home')
 all('#modes button').forEach(el=>el.onclick=()=>go(el.dataset.mode))
 $('tags').onclick=()=>tags(!tag)
 $('bodywork').onclick=()=>{
  if(state.solo)restore()
  clearFocus();tags(false);bodywork(!liftTarget)
 }
 $('angleView').onchange=()=>{
  const id=$('angleView').value
  auto(false);restore();tags(false);$('angleView').value=id
  const views={
   profile:[[0,.386,0],0,.052,2.77,7.5],
   front:[[-1.761,.218,0],-1.159,.251,1.51,2.65],
   cockpit:[[-.303,.431,.012],1.143,.671,.647,2.13],
   rear:[[1.602,.436,0],.971,.354,1.87,2.74],
   overhead:[[0,.295,0],0,1.508,2.88,5.4],
   brake:[[-1.353,.313,.98],-.444,.22,.539,2.41],
   motor:[[.846,.277,0],.512,.767,1.278,2.7]
  }
  viewpoint=views[id]
  if(id==='brake'){state.hidden.add('front1');show('show',true)}
  if(id==='motor')bodywork(true)
 }
 $('parts').onchange=ev=>{let p=model.parts.find(p=>p.id===ev.target.value);p?inspect(p):reset()}
 $('close').onclick=()=>reset()
 $('show').onclick=restore
 $('hide').onclick=()=>{if(!selected)return;state.hidden.add(selected.id);state.solo=null;show('show',true);reset()}
 $('isolate').onclick=()=>{if(!selected)return;if(state.solo===selected.id)return restore();state.solo=selected.id;show('show',true);text('isolate','Restore');dirty=true}
 all('[data-solo]').forEach(btn=>btn.onclick=()=>{
  const solo=btn.dataset.solo,v=state.solo!==solo;restore();tags(false)
  if(v){state.solo=solo;btn.setAttribute('aria-pressed','true');show('show',true);zoom=mode==='explode'?.47:.66}
 })
 $('reset').onclick=()=>{auto(false);reset()}
 $('autoplay').onclick=()=>auto(!spin)
 $('distance').oninput=ev=>{modeTarget=+ev.target.value/100;text('percentage',ev.target.value+'%');dirty=true}
 $('turn').onclick=()=>{turn=!turn;text('turn',turn?'Pause':'Play');dirty=true}
 $('angle').oninput=ev=>{turn=false;text('turn','Play');e.showAngle=ev.target.value*rad;dirty=true}
 $('inset').onclick=()=>{flow=!flow;sync();dirty=true}
 $('slow').onclick=()=>{e.slow=!e.slow;sync();dirty=true}
 $('ignition').onclick=()=>{e.ignition=!e.ignition;if(!e.ignition){stop(e);release()}sound.click(805);sync()}
 $('start').onclick=()=>{if(e.running||e.starter){stop(e);release()}else start(e);sync()}
 $('minus').onclick=()=>gear(-1);$('plus').onclick=()=>gear(1)
 $('loadset').oninput=ev=>{e.load=ev.target.value/100;text('loading',ev.target.value+'%')}
 $('pedal').onpointerdown=ev=>{
  ev.preventDefault();if(!e.running){notify('Switch on ignition, then start the engine');return}
  $('pedal').setPointerCapture(ev.pointerId);pressTime=performance.now();grip=ev.clientY;throttleTarget=.17
 }
 $('pedal').onpointermove=ev=>{
  if(!grip||Math.abs(ev.clientY-grip)<3&&pressTime)return
  pressTime=0;throttleTarget=clamp(.17+(ev.clientY-grip)/($('pedal').clientHeight*.61))
 }
 for(let name of ['pointerup','pointercancel','lostpointercapture'])$('pedal').addEventListener(name,release)
 $('audio').onclick=async()=>{
  try{
   await sound.enable(!sound.enabled);press('audio',sound.enabled);$('audio').setAttribute('aria-label',sound.enabled?'Sound on':'Sound off')
   $('audio').querySelector('span').textContent=sound.enabled?'Sound on':'Sound off'
   $('waves').setAttribute('d',sound.enabled?'M15 8Q19 12 15 16M19 5Q25 12 19 19':'m16 9 6 6m0-6-6 6')
   sound.click();if(sound.enabled)notify('Sound on · synthesized engine')
  }catch{notify('Audio unavailable in this browser')}
 }
 $('about').onclick=()=>{release();$('guide').showModal()}
 $('volume').oninput=ev=>sound.volume(ev.target.value/100)
 $('quality').onchange=ev=>{scene.quality(ev.target.value);dirty=true}
 $('reduce').onchange=ev=>toggleMotion(ev.target.checked)
 reduce.addEventListener('change',ev=>toggleMotion(ev.matches));toggleMotion(reduce.matches)
 $('perf').onchange=ev=>{show('fps',ev.target.checked);text('fps','Measuring…');dirty=true}
 for(let i=0;i<62;i++){
  const l=document.createElementNS('http://www.w3.org/2000/svg','path')
  l.setAttribute('d','M120 4V'+(i%5===0?19:12));l.setAttribute('transform','rotate('+(-130+i*260/61)+' 120 114)')
  l.setAttribute('stroke',i>=57?'#da2d19':i>=7&&i<=10?'#151615':'#8c8f89');$('ticks').append(l)
 }
 window.addEventListener('blur',()=>{release();controls.clear()})
 document.addEventListener('visibilitychange',()=>{release();lastTime=0;if(document.hidden)sound.pause();else sound.resume()})
 window.addEventListener('resize',()=>{dirty=true})
 view.oncontextmenu=ev=>ev.preventDefault()
 view.onpointerdown=ev=>{
  if(moving())return
  view.setPointerCapture(ev.pointerId);auto(false);controls.set(ev.pointerId,{x:ev.clientX,y:ev.clientY,travel:0})
  if(controls.size>1)for(let p of controls.values())p.travel=12
 }
 view.onpointermove=ev=>{
  let p=controls.get(ev.pointerId);if(!p)return
  const dx=ev.clientX-p.x,dy=ev.clientY-p.y
  let other=[...controls.values()].find(z=>z!==p)
  if(other){
   const d0=Math.hypot(p.x-other.x,p.y-other.y),d1=Math.hypot(ev.clientX-other.x,ev.clientY-other.y)
   zoom=clamp(zoom*d0/Math.max(1,d1),.115,3.8)
  }
  if(cam&&(ev.shiftKey||ev.buttons===2||other)){
   const k=cam.span/innerHeight/(other?2:1)
   pan=add(pan,add(mul(cam.r,-dx*k),mul(cam.u,dy*k)))
  }else{
   heading-=dx*.006;tilt+=dy*.006
   tilt=clamp(tilt,-(want?1.83:.265),1.25)
  }
  p.travel+=Math.hypot(dx,dy);p.x=ev.clientX;p.y=ev.clientY;dirty=true
 }
 view.onpointerup=ev=>{
  const p=controls.get(ev.pointerId);controls.delete(ev.pointerId)
  if(p&&p.travel<6&&!moving()&&!bench){const target=scene.pick(ev.clientX,ev.clientY);if(target)inspect(target);else clearFocus()}
 }
 view.onlostpointercapture=view.onpointercancel=ev=>controls.delete(ev.pointerId)
 view.onwheel=ev=>{ev.preventDefault();auto(false);zoom=clamp(zoom*Math.exp(clamp(ev.deltaY,-150,150)*.00145),.115,3.8);dirty=true}
 window.onkeydown=ev=>{
  if($('guide').open||['INPUT','SELECT'].includes(ev.target.tagName))return
  const k=ev.key.toLowerCase()
  if(k==='escape'){selected?reset():go('home');return}
  if(k==='r'){reset();auto(false);return}
  if(bench&&(k==='w'||k==='arrowup'||ev.target===$('pedal')&&[' ','enter'].includes(k))){ev.preventDefault();if(e.running)key=1;return}
  if(mode==='drive'&&['q','e','+','-'].includes(k)){if(!ev.repeat)gear(k==='q'||k==='-'?-1:1);return}
  if(k==='+'||k==='='||k==='-')zoom=clamp(zoom*(k==='-'?1.12:.9),.115,3.8)
  else if(k==='arrowleft'||k==='arrowright')heading+=k==='arrowright'?.13:-.13
  else if(k==='arrowup'||k==='arrowdown')tilt=clamp(tilt+(k==='arrowup'?.09:-.09),want?-1.83:-.265,1.25)
  else return
  ev.preventDefault();auto(false);dirty=true
 }
 window.onkeyup=ev=>{if(['w','arrowup',' ','enter'].includes(ev.key.toLowerCase()))key=0}
}
function toward(a,b,k){return Math.abs(b-a)<.0004?b:mix(a,b,k)}
function cameraFor(width,height){
 let aspect=width/height,v=framing(state.x,state.explode,state.rig),mobile=width<=760||height<=530,portrait=aspect<1.05
 const a=assembly(state.x)
 if(viewpoint&&mode==='car'&&!selected)[v.at,v.az,v.el,v.span,v.lens]=viewpoint
 v.az+=heading+(mode==='home'?.77*Math.sin(drift):drift);v.el=clamp(v.el+tilt,state.x===1?-1.52:.028,1.52)
 let shift=[0,0],z=state.x,home=mode==='home'
 let carScale=Math.max(1.05,1.83/aspect),engScale=Math.max(1.23,1.5/aspect)
 if(mobile){
  carScale=Math.max(1.29,1.73/aspect);engScale=Math.max(1.54,1.35/aspect)
  if(bench&&portrait)engScale=Math.max(1.93,1.45/aspect)
  shift=[0,bench&&portrait?.082:-.04]
 }else{
  shift=[mix(.071,bench?.035:.054,z),mix(-.058,.01,z)]
  if(bench)engScale=Math.max(1.43,2.1/aspect)
 }
 v.span*=mix(carScale,engScale,z)
 if(viewpoint&&!selected){shift=portrait?[0,-.024]:[.052,-.014]}
 if(selected){
  const item=vis.find(t=>t.p===selected)
  if(item){
   v.at=item.point
   let extent=selected.extent||selected.size
   v.span=Math.max(want?.231:.37,extent*(want?1.97:1.45))*Math.max(1,1.21/aspect)
   if(!want){
    const id=selected.id,side=id.endsWith('-1')?-1:1
    if(id==='steering'||id==='cockpit'){v.at=[-.297,.421,.032];v.az=1.19+heading;v.el=clamp(.65+tilt,.02,1.5);v.span=(id==='steering'?.74:1.02)*Math.max(1,.96/aspect)}
    if(id==='helmet'){v.az=-2.3+heading;v.el=clamp(.155+tilt,.02,1.5)}
    if(/^(front|rear|brake).*1$/.test(id)){v.az=(side>0?-.38:-PI+.38)+heading;v.el=clamp(.178+tilt,.02,1.5)}
    
   }
   shift=mobile?(portrait?[0,.146]:[-.2,-.088]):[-.089,-.05]
  }
 }else if(state.solo==='rotor'||state.solo==='valves'){
  v.at=add(a.center,[0,state.solo==='valves'?.189+state.explode*.247:.036-state.explode*.06,0])
 }
 v.at=add(v.at,pan);v.span*=zoom
 v.shift=shift
 return v
}
let pos
function update(t){
 const elapsed=Math.min(.18,(t-(lastTime||t))/1000);lastTime=t
 if(!live||document.hidden)return requestAnimationFrame(update)
 let advance=dirty||state.open!==liftTarget||spin||bench||moving()||state.explode!==modeTarget||state.cut!==+flow||state.rig!==+bench||mode==='cut'&&turn||e.rpm>0||!$('fps').hidden
 if(!advance){
  if(scene.cpu&&cam&&!state.still){state.still=true;vis=scene.render(cam,state,null)}
  sample=t;count=0;return requestAnimationFrame(update)
 }
 state.still=false
 dirty=false
 const fast=motionless?1:1-Math.exp(-elapsed*9),med=motionless?1:1-Math.exp(-elapsed*6)
 state.open=toward(state.open,liftTarget,fast);state.explode=toward(state.explode,modeTarget,fast);state.cut=toward(state.cut,+flow,fast);state.rig=toward(state.rig,+bench,fast)
 if(moving()){
  const x=state.x
  if(want||state.explode<.04&&state.rig<.04&&state.cut<.04)state.x=motionless?want:clamp(x+(want?1:-1)*elapsed/4.85)
  text('tracking',want?(x<.3?'Releasing bodywork':x<.68?'Lifting the RA168E':'Positioning the engine'):(x>.4?'Returning the engine':'Closing the bodywork'))
  $('travel').style.transform='scaleX('+(want?x:1-x)+')'
  if((x-.22)*(state.x-.22)<0||(x-.74)*(state.x-.74)<0)sound.click(295)
  if(!moving()){state.x=want;panels();sound.click(718)}
 }
 if(spin)drift+=elapsed*(want?.138:.064)
 if(pressTime)throttleTarget=clamp(.17+(performance.now()-pressTime)/890)
 acc+=elapsed
 while(acc>=dt){
  step(e,bench?Math.max(key,throttleTarget):0)
  if(mode==='cut'&&turn&&e.rpm===0){e.showAngle+=dt*1.65;e.turbo+=dt*6.9}
  acc-=dt
 }
 sound.tick(e)
 if(t-lastGauge>40){
  if(bench)sync()
  if(mode==='cut'){
   let d=cylinder(e.showAngle,0,-1)
   $('angle').value=d.phase/rad;text('phase',strokes[d.stroke])
  }
  lastGauge=t
 }
 const close=!!(selected||zoom<.79||viewpoint&&!['profile','overhead'].includes($('angleView').value))
 document.body.classList.toggle('closeup',close)
 let v=cameraFor(innerWidth,innerHeight)
 if(!pos||motionless)pos=v
 else{
  let k=controls.size?fast:med
  const dist=mod(v.az-pos.az+PI,TAU)-PI
  pos.az+=dist*k
  for(let n of ['span','el','lens'])pos[n]=toward(pos[n],v[n],k)
  pos.at=lerp(pos.at,v.at,k);pos.shift=lerp(pos.shift,v.shift,k)
  if(Math.abs(dist)>.0003||Math.abs(pos.el-v.el)>.0004||Math.abs(pos.span-v.span)>.00035||Math.hypot(...sub(pos.at,v.at))>.00017||Math.hypot(...sub(pos.shift,v.shift))>.0004)dirty=true
 }
 cam=camera(pos,innerWidth/innerHeight)
 vis=scene.render(cam,state,bench?$('pedal').getBoundingClientRect():null)
 if(tag)for(let btn of $('labels').children){
  let s=vis.find(i=>i.p.id===btn.dataset.part)
  btn.hidden=!s;if(!s)continue
  let [x,y]=screen(cam,s.point)
  btn.style.left=clamp(x*innerWidth,10,innerWidth-btn.offsetWidth+6)+'px';btn.style.top=clamp(y*innerHeight,88,innerHeight-120)+'px'
 }
 if(!drawn){drawn=true;$('progress').value=5;$('load').style.opacity=0;setTimeout(()=>show('load',false),410)}
 if(!sample)sample=t
 count++
 if(t-sample>1100){
  autofps=count*1000/(t-sample);text('fps',autofps.toFixed(1)+' fps · '+(scene.cpu?'CPU':'WebGL 2'))
  scene.adapt(autofps);sample=t;count=0
 }
 requestAnimationFrame(update)
}
async function boot(){
 const img=new Image()
 text('stage','Reading the livery');$('progress').value=1
 img.src='./livery.png';await img.decode()
 $('progress').value=2;text('stage','Building the chassis and engine');await frame();await frame()
 model=build();$('progress').value=3;text('stage','Preparing studio lighting');await frame();await frame()
 try{scene=display(view,model,img)}catch(err){
  if(!view.getContext('2d'))throw err
  scene=software(view,model,img);$('quality').title='Compatibility renderer active'
 }
 $('progress').value=4;bind();panels()
 view.addEventListener('webglcontextlost',ev=>{ev.preventDefault();live=false;release();notify('Graphics context lost. Restoring…')})
 view.addEventListener('webglcontextrestored',()=>{scene=display(view,model,img);live=dirty=true;notify('Restored')})
 window.addEventListener('pagehide',ev=>{if(!ev.persisted){live=false;scene.destroy();sound.close()}})
 requestAnimationFrame(update)
}
boot().catch(err=>{console.error(err);text('stage','The exhibit could not load. Check the asset files and graphics settings.');show('retry',true)})
