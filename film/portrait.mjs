import {film} from './timeline.mjs'
import {ease,lerp,add} from '../site/geometry.mjs'
import {assembly} from '../site/scene.mjs'
export function portrait(frame){
 const t=frame/60
 const sample=t<4?t+2:t<16.5?t+5.5:t<19?27.5+(t-16.5)*1.75:t<24?55+t-19:t<28?65+(t-24)*1.5:71+2*(t-28)
 let shot=film(Math.round(60*sample))
 const {state,cam}=shot,c=assembly(state.x)
 cam.shift=[0,0]
 if(t<4){
  const u=t/4
  Object.assign(cam,{at:[-.155,.313,0],az:-1.19-.241*u,el:.55+.56*u,span:6.92-1.54*u,lens:2.45})
 }else if(t<6.5){cam.span=.998-.39*ease(t,4,7.4);cam.lens=1.86}
 else if(t<8.5){cam.span=1.199-.781*ease(t,6.32,8.89);cam.lens=1.97}
 else if(t<16.5){
  const u=ease(state.x,.15,.78)
  cam.at=lerp([.447,.391,0],add(c.center,[0,.111,0]),u)
  cam.span=4.79-2.61*u
  cam.az=-.439-1.034*u
  cam.el=.425+.343*ease(state.x,0,.4)-.311*ease(state.x,.46,1)
  cam.lens=2.14
 }else if(t<19){
  cam.span=2.23+1.79*state.explode;cam.az=-1.263+.22*(t-16.5);cam.el=.53
 }else if(t<24){
  cam.span=2.166;cam.az=-.958-(t-19)*.213;cam.el=.392-.047*(t-19)
 }else if(t<28){
  const v=ease(state.x,.208,.88)
  cam.span=6.188-4.022*v;cam.az=1.287-2.563*v;cam.el=.894-.474*v
  cam.at=lerp([.16,.41,0],add(c.center,[0,.114,0]),v)
 }else{
  Object.assign(cam,{at:[.16,.41,0],az:1.287+.082*(t-28),el:.894,span:6.188,lens:2.93})
 }
 return {...shot,time:t}
}
