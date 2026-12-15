// A procedural, two-bank exhaust. The same DSP runs in an AudioWorklet and the film mix.
export class Voice {
 constructor(rate,seed=3519){
  this.rate=rate;this.seed=seed;this.hz=0;this.theta=0;this.blade=0;this.sweep=0
  this.r=0;this.t=0;this.s=0;this.gate=0;this.power=0;this.starter=0;this.old=0
  this.p=0;this.pop=0;this.lo=0;this.dc=0;this.pressure=0;this.input={}
 }
 target(o){
  if(this.input.throttle-o.throttle>.025||o.shift>this.input.shift||this.input.running&&!o.running){
   this.gate=Math.min(1,this.gate+this.s*.58)
   if(this.t>.24||!o.running)this.pop=.54
  }
  if(o.running&&!this.input.running)this.pop=.45
  this.input=o
 }
 sample(){
  let e=this.input,dt=1/this.rate,sm=dt*140,sin=Math.sin
  this.r+=(e.rpm-this.r)*sm;this.t+=(e.throttle-this.t)*sm;this.s+=(e.spool-this.s)*sm
  this.power+=((e.running&&!e.limit&&!e.shift?1:0)-this.power)*dt*390
  this.starter+=((e.starter>0?1:0)-this.starter)*dt*130
  this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0
  let noise=this.seed/2147483648-1
  const n=this.r/12300,amp=this.power*(.34+.44*this.t+.22*n)
  this.theta=(this.theta+dt*this.r/60*(1+noise*.009+.0025*sin(this.theta*3.141593)))%2
  // Three shared pins. The displaced bank follows 80 crank degrees later.
  let a=this.theta*1.5,b=a-1/3,u=a-Math.floor(a),v=b-Math.floor(b)
  let p=this.theta*3.14159265
  let pulses=(Math.exp(-u*16.5)+.87*Math.exp(-v*15.3)-.117)*(.94+.07*sin(p)+.08*noise)
  let core=.35*sin(6*p)+.31*sin(3*p-.63)+.096*sin(9*p+1.24)+.074*sin(12*p)+.043*sin(18*p+.42)
  let edge=pulses*(.88+.52*this.t)+core+.12*sin(2*p)*(.78-n)
  this.lo+=(edge-this.lo)*dt*(3800+9800*this.t+4200*n)
  this.blade=(this.blade+dt*6.283185*(398+this.s*1840))%6.283185
  this.sweep=(this.sweep+dt*6.283185*(191+this.r*.244))%6.283185
  this.pressure+=(noise-this.pressure)*dt*8220
  let hiss=noise-this.pressure
  let spool=this.s*(.061*sin(this.blade)+.012*sin(this.blade*2.08)+.058*this.pressure)
  let gear=this.starter*(.12*sin(this.sweep)+.078*noise+.15*sin(p*6))
  let release=this.gate*(.22*hiss+.081*sin(this.blade*2))
  let impact=this.pop*(.47*noise+.79*sin(22*this.pop))
  this.gate*=1-6*dt;this.pop*=1-31*dt
  let x=amp*(this.lo*.89+.30*edge+.031*noise)+spool+gear+release+impact+Math.min(1,n*8)*(.026*sin(p*24)+.042*this.pressure)
  this.dc+=(x-this.dc)*dt*132
  return .69*Math.tanh((x-this.dc)*1.61)
 }
}
export function audioRig(){
 let ctx,node,master,enabled=false,level=.52,prev=0
 async function enable(on){
  if(!ctx&&on){
   ctx=new AudioContext()
   master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
   try{
    if(!ctx.audioWorklet)throw Error('Use audio fallback')
    const body=Voice.toString()+"\nclass Exhaust extends AudioWorkletProcessor{constructor(){super();this.v=new Voice(sampleRate);this.port.onmessage=e=>this.v.target(e.data)}process(i,o){if(this.v.input.rpm!==undefined){const a=o[0][0];for(let j=0;j<a.length;j++)a[j]=this.v.sample()}return true}}registerProcessor('exhaust',Exhaust)"
    const url=URL.createObjectURL(new Blob([body],{type:'text/javascript'}))
    try{await ctx.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}
    node=new AudioWorkletNode(ctx,'exhaust',{numberOfInputs:0,outputChannelCount:[1]})
   }catch{
    let voice=new Voice(ctx.sampleRate);node=ctx.createScriptProcessor(1024,0,1)
    node.update=e=>voice.target({...e})
    node.onaudioprocess=e=>{let b=e.outputBuffer.getChannelData(0);if(voice.input.rpm!==undefined)for(let i=0;i<b.length;i++)b[i]=voice.sample()}
   }
   node.connect(master)
  }
  if(ctx){if(on)await ctx.resume();master.gain.setTargetAtTime(on?level:0,ctx.currentTime,.018)}
  enabled=on
 }
 function click(pitch=575){
  if(!enabled)return
  const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime
  o.frequency.setValueAtTime(pitch,t);o.frequency.exponentialRampToValueAtTime(pitch*.29,t+.068)
  v.gain.setValueAtTime(.125,t);v.gain.exponentialRampToValueAtTime(.0001,t+.14)
  o.connect(v);v.connect(master);o.start();o.stop(t+.15)
 }
 return {enable,click,get enabled(){return enabled},volume(v){level=v;if(enabled)master.gain.setTargetAtTime(level,ctx.currentTime,.025)},
  tick(e){if(enabled&&ctx.currentTime-prev>.009){prev=ctx.currentTime;if(node.port)node.port.postMessage(e);else node.update(e)}},
  pause(){if(ctx)ctx.suspend()},resume(){if(enabled)ctx.resume()},close(){if(ctx)ctx.close()}}
}
