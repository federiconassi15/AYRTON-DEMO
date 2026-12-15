import {M,RZ,RY,RX,T,Y,O,Z,X,PI,TAU,cos,sin,add,mul,both} from './geometry.mjs'
export function pedal(g){
 g.part('footplate','Throttle pivot','Return spring and heel stop.','pedal')
 g.box([0,-.013,0],[.118,.019,.147],'rim',.008)
 for(let s of both){
  g.box([s*.041,.006,0],[.013,.044,.08],'steel',.006)
  g.cylinder([s*.047,.016,0],[s*.055,.016,0],.014,'gold',6)
  g.cylinder([s*.052,.016,0],[s*.056,.016,0],.008,'chrome',8)
  for(let j of both)g.cylinder([s*.037,-.004,.055*j],[s*.037,.001,.055*j],.007,'chrome',6)
 }
 g.cylinder([-.044,.016,0],[.044,.016,0],.01,'steel')
 for(let j=-5;j<=5;j++)g.ring([j*.005,.016,0],X,.014,.002,'chrome',20,6)
 g.part('pedal','Accelerator','Hold, or drag downward to set the throttle opening. Release to lift.','pedal',{motion:e=>M(T(0,.016),RX(-.21-e.throttle*.55))})
 g.box([0,.12,0],[.024,.23,.024],'iron',.007)
 g.box([0,.143,.016],[.086,.199,.013],'alloy',.006)
 for(let s of both)g.box([s*.04,.143,.021],[.005,.183,.006],'chrome',.002)
 for(let i=0;i<6;i++)for(let j of both){
  const pos=[j*.017,.067+i*.029,.023]
  g.cylinder(pos,add(pos,[0,0,.001]),.0095,'dark',20)
  g.ring(pos,Z,.0098,.0016,'chrome',22,6)
 }
 g.box([0,.151,.023],[.003,.166,.003],'red',.001)
}
