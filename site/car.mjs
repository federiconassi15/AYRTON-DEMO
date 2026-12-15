import {PI,TAU,Y,X,Z,O,both,mul,add,sub,lerp,cos,sin,M,T,RX,RY,RZ,spline,clamp,smooth,mix,unit,cross} from './geometry.mjs'
// Stations in metres from the centre of the envelope. +X is aft.
export const FI=-1.353,RI=FI+2.875
const sp=(t,p)=>Math.sign(t)*Math.pow(Math.abs(t),p)
const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
const line=(g,fn,r=.0013,m='iron',n=24)=>g.hose(range(n,fn),r,m,6,1)
const label=(g,id,fn,n=12,m=6)=>g.decal(id,null,null,null,fn,n,m)
function bolt(g,p,d,r=.005,col='steel'){
 g.lathe(p,d,[[-r*.49,r],[0,r],[r*.24,r*.83],[r*.24,0]],col,9)
 g.cylinder(add(p,mul(d,.23*r)),add(p,mul(d,.28*r)),.42*r,'dark',6)
}
function section(rows,x){
 let lo=0,hi=1,r
 for(let j=0;j<20;j++){let v=(lo+hi)*.5;r=spline(rows,v);if(r[0]<x)lo=v;else hi=v}
 return r
}
function wheel(g,rear,s){
 const x=rear?RI:FI,y=rear?.331:.313,z=s*(rear?.835:.912),h=rear?.207:.1492,o=[x,y,z]
 const a=mul(Z,s),P=(u,v,w)=>[x+u,y+v,z+s*w],face=s===1?'Left':'Right'
 g.part((rear?'rear':'front')+s,face+(rear?' rear':' front')+' slick','A 13-inch wheel leaves room for a tall sidewall. '+(rear?'The broad rear slick puts torque on the road.':'The front carries braking and steering loads.'),'car')
 // Closed bead, convex moulded sidewall, rolled shoulder and gently crowned slick.
 let section=[[-.023,.164],[-.013,.176],[-.009,.187],[-.006,.191],[-.006,.194],[-.003,.202],[0,.222],[.0005,.24],[-.0005,.259],[-.003,y-.037],[-.007,y-.027],[-.012,y-.019],[-.019,y-.012],[-.028,y-.0065],[-.04,y-.003],[-.054,y-.0015]]
 let outer=section.map(([d,r])=>[d+h,r])
 let prof=[...outer.map(([d,r])=>[-d,r]),...[-.55,-.25,0,.25,.55].map(q=>[q*h,y-.001*q*q]),...outer.slice().reverse()]
 g.lathe(o,a,prof,'tyre',96)
 for(let [dz,r,t,m] of [[-.007,.19,.0012,'rubber'],[-.003,.203,.0008,'black'],[-.002,y-.035,.0008,'rubber'],[-.0015,.209,.00065,'rubber']])g.ring(P(0,0,h+dz),a,r,t,m,64,5)
 for(let j of [0,1]){
  label(g,5-j,(u,v)=>{let r=(rear?.281:.272)-v*.053,t=s*(u-.5)*(j?1.09:2.08)+j*PI+(rear?.23:-.12)
   return P(r*sin(t),r*cos(t),h+.0023-3.23*(r-.239)**2)},56,4)
 }
 const lip=h-.009,b=h-(rear?.071:.049)
 g.lathe(o,a,[[-h+.012,.164],[-h+.02,.174],[lip-.012,.166],[lip-.006,.178],[lip,.178],[lip+.001,.17],[lip-.005,.164],[lip-.016,.16],[b,.157],[b-.028,.143],[-h+.02,.149],[-h+.012,.164]],'enamel',72)
 g.ring(P(0,0,lip),a,.173,.0017,'iron',72,5)
 g.ring(P(0,0,b+.012),a,.157,.0022,'rim',64,5)
 for(let i=0;i<6;i++)g.group(M(T(...P(0,0,b)),RZ(i*PI/3+.28)),()=>{
  g.shell([[.026,-.036,.036,.014,.003*s],[.057,-.021,.021,.015,.003*s],[.094,-.014,.014,.012,-.005*s],[.137,-.012,.012,.011,-.004*s],[.161,-.026,.026,.014,.003*s]],'rim',.42,16,2)
  g.hose([[.051,0,.018*s],[.081,0,.011*s],[.126,0,.008*s],[.15,0,.014*s]],.0022,'enamel',6,2)
  g.cylinder([.047,0,.016*s],[.047,0,.021*s],.006,'black',8)
 })
 g.lathe(o,a,[[b-.047,.049],[b-.014,.055],[b+.01,.055],[b+.02,.047],[b+.02,.033],[b+.014,.032],[b+.014,0]],'rim',40)
 g.ring(P(0,0,b+.017),a,.034,.002,'steel',42,5)
 g.cylinder(P(0,0,b+.014),P(0,0,b+.034),.03,s>0?'ruby':'navy',6)
 g.lathe(o,a,[[b+.032,.023],[b+.037,.0225],[b+.037,.016],[b+.023,.015]],'steel',32)
 g.cylinder(P(0,0,b+.034),P(0,0,b+.035),.016,'dark',22)
 g.cylinder(P(-.071,.143,b+.018),P(-.064,.128,b+.033),.0032,'brass',7)
 g.cylinder(P(-.065,.13,b+.031),P(-.063,.126,b+.036),.0042,'black',7)
 const d=b-.045
 g.part('brake'+(rear?'R':'F')+s,face+(rear?' rear':' front')+' brake','The ventilated carbon disc turns with the axle inside a fixed caliper. Hide the slick to inspect it.','car')
 // The upright, centre bearing and threaded stub remain when the wheel is removed.
 const base=rear?-.178:-.118
 g.lathe(o,a,[[base,.024],[base,.046],[d-.046,.043],[d-.039,.062],[d-.024,.063],[d-.02,.046],[d+.006,.046],[d+.009,.04],[d+.009,.028],[d+.012,.028],[d+.012,0]],'iron',34)
 g.ring(P(0,0,d+.01),a,.036,.002,'steel',32,6)
 g.lathe(o,a,[[d+.011,.024],[d+.018,.025],[d+.019,.019],[b+.013,.018],[b+.013,.012],[d+.025,.011]],'steel',30)
 for(let row=0;row<6;row++)g.ring(P(0,0,d+.024+row*.005),a,.018,.0015,'alloy',24,4)
 g.cylinder(P(0,0,d+.021),P(0,0,d+.027),.012,'dark',20)
 g.lathe(o,a,[[d-.026,.043],[d-.026,.133],[d-.016,.133],[d-.015,.115],[d-.01,.115],[d-.009,.133],[d,.133],[d,.066],[d+.004,.063],[d+.004,.043]],'iron',56)
 for(let r of [.081,.118,.128])g.ring(P(0,0,d),a,r,.0009,'cast',48,4)
 for(let j=0;j<18;j++){
  const t=TAU*j/18
  g.cylinder(P(.107*cos(t),.107*sin(t),d),P(.107*cos(t),.107*sin(t),d+.001),.0032,'dark',6)
  if(j%2===0)bolt(g,P(.062*cos(t),.062*sin(t),d+.005),a,.0048,'brass')
 }
 g.group(M(T(...P(.107,.028,d-.009)),RZ(.254)),()=>{
  g.box(O,[.045,.121,.056],'brass',.011)
  for(let j of both)g.cylinder([0,.034*j,0],[0,.034*j,.03*s],.018,'bronze',12)
  g.box([.013,0,.028*s],[.012,.074,.006],'iron',.002)
 })
}
function aerofoil(g,x,y,w,chord,thick,pitch,mat,z=0){
 const surface=(f,h=0,offset=0)=>{
  let a=chord*(f-.5),b=thick*(h*(.89-.45*f)-2.34*f*(1-f))+offset
  return [x+a*cos(pitch)-b*sin(pitch),y+a*sin(pitch)+b*cos(pitch)]
 }
 g.patch(56,20,(u,v)=>[...surface((1-cos(u*TAU))*.5,sin(u*TAU)),z+(v-.5)*w],mat,true)
 return (u,v,side=1)=>[...surface(v,side*Math.sqrt(4*v*(1-v)),side*.0016),z+(u-.5)*w]
}
function nosework(g){
 g.part('tub','Carbon monocoque','The low driving position and carbon composite tub keep frontal area small. The pedals sit behind the front axle.','car')
 const rows=[[-2.197,.084,.111,.063],[-2.184,.073,.128,.081],[-2.125,.066,.148,.096],[-1.935,.061,.189,.119],[-1.703,.059,.257,.142],[-1.402,.059,.335,.164],[-1.12,.061,.409,.205],[-.826,.068,.473,.25],[-.608,.069,.506,.287],[-.491,.069,.514,.304]]
 const p=.574
 function hull(x,t,d=0){
  let [,l,h,r]=section(rows,x)
  return [x,(l+h)*.5+((h-l)*.5+d)*sp(cos(t),p),(r+d)*sp(sin(t),p)]
 }
 function deck(x,z,d=.002){
  const [,l,h,r]=section(rows,x)
  return [x,l+(h-l)*.5*(1+Math.max(0,1-Math.abs(z/r)**(2/p))**(p*.5))+d,z]
 }
 g.shell(rows,'white',p,72,5)
 // Red wedge wraps down to the undertray, with its point at the centreline.
 for(let s of both){
  g.patch(42,19,(u,v)=>{
   let t=u*PI,front=-1.316+.352*Math.abs(sp(sin(t),p))+.06*(1-cos(t))
   return hull(mix(front,-.49,v),t*s,.0016)
  },'red')
  line(g,u=>hull(-1.388,s*u*PI,.0015),.0014,'iron',35)
  line(g,u=>hull(-.584,s*u*PI,.0027),.0012,'ruby',32)
  for(let x of [-1.398,-.594])for(let t of [.436,1.56])bolt(g,hull(x,s*t,.003),[0,cos(t),s*sin(t)],.0065)
 }
 function top(i,x,w,h,d=.0026){label(g,i,(u,v)=>deck(x+(.5-v)*h,(u-.5)*w,d),24,10)}
 top(19,-2.116,.114,.021)
 top(17,-2.015,.104,.093)
 top(2,-1.827,.188,.225)
 top(0,-1.66,.196,.044)
 top(18,-1.565,.128,.116)
 top(3,-1.332,.253,.091,.0047)
 top(23,-.81,.124,.048,.0049)
 g.shell([[-1.59,.05,.083,.162],[-.75,.044,.08,.28],[-.555,.041,.08,.664],[-.49,.041,.08,.753],[.81,.041,.08,.753],[1.11,.043,.082,.603],[1.31,.064,.109,.474],[1.772,.154,.174,.417]],'carbon',.26,36,1)
 g.shell([[-.502,.064,.212,.296],[.08,.063,.224,.315],[.482,.071,.276,.329]],'carbon',.43,28,2)
 g.part('front-aero','Front wing','A pair of adjustable flaps above the main plane controls front load. The endplates limit spanwise flow.','car')
 aerofoil(g,-1.967,.102,1.497,.343,.023,.155,'white')
 for(let s of both){
  const flap=aerofoil(g,-1.789,.167,.621,.156,.014,.341,'white',s*.436)
  label(g,16,(u,v)=>flap(.5+(u-.5)*.49,.49+(.5-v)*.62),12,8)
  const rows=[[-2.136,.069,.096,.005,.751*s],[-2.119,.038,.122,.005,.751*s],[-2.017,.035,.157,.005,.751*s],[-1.866,.035,.226,.005,.751*s],[-1.74,.036,.318,.005,.751*s],[-1.704,.039,.334,.005,.751*s],[-1.692,.046,.319,.005,.751*s]]
  g.shell(rows,'white',.27,20,3)
  // Carbon on the inside, white outer face.
  g.patch(8,29,(u,v)=>{let [x,a,b]=spline(rows,v);return [x,mix(a+.001,b-.001,u),.758*s]},'white')
  g.patch(3,29,(u,v)=>{let [x,a,b]=spline(rows,v);return [x,mix(a+.001,b-.001,u),.745*s]},'carbon')
  line(g,u=>{let [x,,y]=spline(rows,u);return [x,y,.752*s]},.0031,'alloy')
  g.box([-1.911,.035,.75*s],[.421,.009,.018],'bronze',.003)
  g.decal(19,[-1.934,.095,.76*s],[.308*s,0,0],[0,.056,0])
  for(let i=0;i<4;i++)for(let j of [0,1])bolt(g,[-1.83+i*.014,.144+j*.017+i*.002,s*.759],mul(Z,s),.0033)
  for(let z of [.206,.68])bolt(g,[-1.748,.18,z*s],[-.29,.957,0],.004)
 }
}
function suspension(g){
 g.part('links','Suspension','Double wishbones locate each upright. The front uses pull rods and the rear uses push rods.','car')
 for(let rear of [false,true])for(let s of both){
  const x=rear?RI:FI,z=s*(rear?.67:.797),dir=mul(Z,s)
  const link=(a,b,w,d)=>{
   const A=unit(sub(b,a)),B=unit(cross(A,Y)),C=cross(A,B)
   g.patch(12,4,(u,v)=>add(lerp(a,b,v),add(mul(B,w*cos(u*TAU)),mul(C,d*sin(u*TAU)))),'carbon',true)
   for(let j of [0,1]){
    const p=j?a:b,q=lerp(p,j?b:a,.064)
    g.cylinder(p,q,w*.87,'iron',10,w*.78)
    g.cylinder(lerp(p,q,.8),q,w*.92,'steel',8)
   }
  }
  for(let j of [0,1]){
   const y=.165+.215*j,p=[x,y+.018,z]
   for(let d of both){
    const l=rear?(d<0?-.275:.169):(d<0?-.166:.297)
    let b=[x+l,rear?.163+.19*j:.142+(d<0?.117:.177)*j,s*(rear?.114:d<0?.137:.202)]
    link(b,p,.015,.008)
    g.cylinder(add(b,mul(dir,-.011)),add(b,mul(dir,.02)),.019,'rim',12)
    bolt(g,add(b,mul(dir,.023)),dir,.0075)
   }
  }
  link([x-.056,.244,s*(rear?.12:.15)],[x-.072,.288,z],.009,.006)
  link([x+.065,rear?.422:.107,s*(rear?.108:.168)],[x,rear?.163:.405,z],.0125,.011)
  g.cylinder([x,.179,z],[x,.399,z],.026,'iron',12)
  g.cylinder([x,y0(rear),z*.896],[x,y0(rear),z],.052,'carbon',18)
  g.shell([[x-.16,.208,.346,.046,z*.927],[x-.092,.189,.359,.041,z*.928],[x-.01,.191,.368,.06,z*.947]],'carbon',.55,18,2)
  g.box([x-.161,.28,z*.927],[.004,.116,.072],'dark',.002)
  g.hose([[x+.195,.188,.181*s],[x+.117,.203,z*.65],[x+.015,.211,z*.87],[x+.033,.318,z*.947],[x+.065,.337,z]],.0048,'rubber',7)
 }
}
const y0=rear=>rear?.331:.313
function transmission(g){
 g.part('gearbox','Six-speed transaxle','A three-shaft layout allowed a lower crank centre. The manual gearbox drives the rear axle.','car')
 g.shell([[1.16,.104,.346,.153],[1.24,.104,.396,.161],[1.349,.109,.389,.136],[1.516,.121,.437,.159],[1.637,.159,.391,.113],[1.84,.216,.32,.067]],'iron',.59,32)
 for(let s of both){
  let a=mul(Z,s)
  g.lathe([RI,.331,0],a,[[.107,.11],[.161,.111],[.175,.105],[.18,.071],[.205,.067],[.234,.053],[.25,.04],[.261,.045],[.273,.032]],'iron',24)
  for(let j=0;j<8;j++){
   let t=TAU*j/8
   bolt(g,[RI+.084*cos(t),.331+.084*sin(t),s*.181],a,.007,'alloy')
  }
  g.cylinder([RI,.331,s*.245],[RI,.331,s*.786],.019,'steel',16)
  for(let j=0;j<5;j++)g.ring([RI,.331,s*(.213+.011*j)],a,.046-.003*j,.005,'rubber',20,6)
  for(let j=0;j<4;j++)g.box([1.267+j*.041,.244,.139*s],[.011,.209,.017],'cast',.003)
  g.hose([[1.089,.188,s*.272],[1.264,.2,s*.297],[1.482,.218,s*.285],[1.705,.227,s*.269],[1.811,.23,s*.26]],.04,'bronze',24)
  const tail=[1.81,.23,.26*s]
  g.lathe(tail,X,[[-.024,.039],[0,.04],[.002,.039],[.002,.035],[-.046,.034]],'steel',32)
  g.cylinder([1.808,.23,.26*s],[1.809,.23,.26*s],.035,'dark',32)
  for(let j of [0,1])g.hose([[1.129,.288,s*(.149+.035*j)],[1.239,.358,.191*s],[1.319,.382,.15*s],[1.464,.373,.172*s],[1.676,.335,s*(.089+.035*j)]],.0065,j?'rim':'steel',7)
  for(let z of [.163,.372])g.shell([[1.226,.074,.098,.004,z*s],[1.797,.063,.17,.004,z*s]],'carbon',.25,10,1)
 }
 g.box([1.842,.284,0],[.041,.083,.121],'rim',.01)
 g.box([1.865,.284,0],[.012,.063,.099],'ruby',.005)
 for(let j=-2;j<=2;j++)g.box([1.872,.284, j*.018],[.002,.053,.003],'red')
}
function rearAero(g){
 g.part('rearwing','Rear wing','Endplates support a multi-element wing above the gearbox. Wing angle trades drag for downforce.','car')
 for(let s of both){
  const z=s*.493
  g.shell([[1.829,.274,.344,.008,s*.075],[1.888,.304,.708,.009,s*.075],[1.925,.408,.739,.009,s*.075],[1.976,.68,.753,.008,s*.075]],'carbon',.3,14,1)
  let panel=[[1.771,.413,.908,.006,z],[1.786,.386,.929,.006,z],[1.817,.379,.935,.006,z],[2.143,.376,.94,.006,z],[2.181,.382,.94,.006,z],[2.197,.399,.926,.006,z]]
  g.shell(panel,'red',.172,18,1)
  g.patch(4,panel.length-1,(u,v,i,j)=>{let [x,a,b]=panel[j];return [x,mix(a+.001,b-.001,u),.4865*s]},'carbon')
  g.decal(1,[2.013,.652,s*.502],[s*.191,0,0],[0,.217,0])
  for(let [x,y] of [[1.82,.742],[1.861,.733],[1.93,.74],[2.05,.778],[2.096,.831],[2.135,.892],[1.863,.437],[2.024,.45]])bolt(g,[x,y,s*.5],mul(Z,s),.0042,'ruby')
  line(g,u=>[1.777+.417*u,.927+.011*u,s*.493],.002,'ruby')
 }
 aerofoil(g,1.916,.761,.982,.283,.027,.175,'red')
 let flap=aerofoil(g,2.088,.855,.979,.201,.015,.824,'white')
 label(g,3,(u,v)=>flap(.5+(u-.5)*.775,.52+(.5-v)*.68),24,9)
 label(g,0,(u,v)=>flap(.5-(u-.5)*.709,.52+(.5-v)*.59,-1),24,9)
 aerofoil(g,1.96,.464,.982,.296,.024,.191,'carbon')
 g.box([2.157,.931,0],[.009,.017,.975],'carbon',.002)
 g.box([2.044,.804,0],[.021,.096,.008],'white',.003)
}
function ducts(g){
 g.part('rad','Radiators','The sidepod inlets guide air through finned heat exchangers. The water circuit cools the heads and block.','car')
 for(let s of both){
  g.group(M(T(-.24,.232,.512*s),RZ(-.376)),()=>{
   g.box(O,[.049,.276,.321],'dark',.009)
   for(let j=0;j<26;j++)g.box([-.027,-.116+j*.0092,.001],[.006,.0028,.312],'iron')
   for(let j of both)g.box([0,.128*j,0],[.067,.023,.321],'steel',.008)
   for(let z of [-.11,-.037,.037,.11])g.box([-.03,0,z],[.005,.238,.003],'rim')
  })
  for(let high of [0,1]){
   const y=.124+high*.18
   g.hose([[-.202,y,.517*s],[-.096,y,.603*s],[.211,y,.625*s],[.461,y,.52*s],[.606,y,.298*s]],.017,high?'rim':'alloy',12)
   for(let x of [.026,.097,.171])g.cylinder([x,y,.621*s],[x+.009,y,.621*s],.021,'steel',10)
  }
 }
 g.part('sidepods','Sidepods','An open intake leads to each radiator. The outer walls taper inwards ahead of the rear wheels.','cover')
 for(let s of both){
  // Round the four corners, leaving planar floor, flanks and shoulders.
  function path(u,[x,b,t,i,o,r]){
   const k=Math.min(7,Math.floor(u*8)),v=8*u-k,a=v*PI/2,c=r*cos(a),d=r*sin(a)
   const [y,z]=[[t,mix(i+r,o-r,v)],[t-r+c,o-r+d],[mix(t-r,b+r,v),o],[b+r-d,o-r+c],[b,mix(o-r,i+r,v)],[b+r-c,i+r-d],[mix(b+r,t-r,v),i],[t-r+d,i+r-c]][k]
   return [x,y,z*s]
  }
  let mouth=[-.537,.082,.39,.291,.73,.027],lip=[-.54,.098,.377,.304,.716,.021]
  let approach=[[-.239,.104,.364,.34,.683,.016],[-.398,.102,.369,.322,.702,.017],[-.519,.1,.374,.309,.713,.02],lip]
  g.patch(64,12,(u,v)=>path(u,spline(approach,v)),'black',true)
  g.patch(64,4,(u,v)=>path(u,spline([lip,[-.546,.089,.385,.298,.724,.025],mouth],v)),'white',true)
  const stations=[mouth,[-.514,.076,.4,.29,.744,.026],[-.45,.073,.407,.286,.751,.022],[-.21,.073,.41,.284,.753,.019],[.228,.073,.411,.28,.753,.018],[.53,.073,.41,.254,.753,.017],[.832,.073,.406,.229,.752,.019],[.919,.074,.401,.217,.728,.023],[1.062,.081,.383,.207,.638,.03],[1.197,.103,.362,.165,.49,.032],[1.305,.131,.316,.145,.382,.029]]
  let split=u=>{let [,y,z]=path(u,stations[4]);return .794-.149*clamp((y-.081)/.324)+.23*(.753-Math.abs(z))}
  for(let m of [0,1])g.patch(64,m?17:29,(u,v)=>{
   const f=m?mix(split(u),1.305,v):mix(-.537,split(u),v)
   let r=section(stations,f)
   if(!m&&v<.23){
    let x=mix(-.537,mix(-.537,split(u),.23),(.22+.78*v/.23)*v/.23);r=section(stations,x)
   }
   return path(u,r)
  },m?'red':'white',true)
  let end=stations.at(-1)
  g.patch(64,1,(u,v)=>v?path(u,end):[1.305,.231,.25*s],'red',true)
  // Recessed exit grille with a raised trailing lip.
  const side=(x,y,d=0)=>[x,y,s*(section(stations,x)[4]+d)]
  label(g,17,(u,v)=>side(-.313+(u-.5)*.136*s,.292-v*.125,.003),10,6)
  label(g,16,(u,v)=>side(.219+(u-.5)*.635*s,.309-v*.153,.003),28,5)
  line(g,u=>side(.052,.09+.285*u,.002),.0014,'iron',8)
  for(let y of [.105,.368])line(g,u=>side(.055+.295*u,y,.002),.00095,'steel',10)
  line(g,u=>side(.35,.105+.263*u,.002),.001,'steel',9)
  for(let x of [-.444,.059,.342,.707])bolt(g,side(x,.086,.005),mul(Z,s),.0058)
  for(let j=0;j<5;j++){
   let x=.83+.049*j
   g.group(M(T(x,section(stations,x)[2],s*(.478-j*.009)),RZ(-.11)),()=>{
    g.box(O,[.028,.004,.191],'ruby',.001)
    g.box([-.005,.002,0],[.009,.008,.19],'red',.002)
   })
  }
  for(let j=0;j<6;j++){
   let x=-.412+j*.222
   bolt(g,[x,section(stations,x)[2]+.002,.692*s],Y,.0049)
  }
  line(g,u=>{let [x,,y,,,r]=spline(stations,.223+.493*u);return [x,y+.001,s*(.751-1.6*r)]},.001,'steel')
  label(g,3,(u,v)=>{let x=-.125+(u-.5)*.49*s;return [x,section(stations,x)[2]+.002,s*(.519+(v-.5)*.09)]},16,3)
 }
}
function cowling(g){
 g.part('fairing','Engine cover','The low spine drops behind the roll hoop and blends into the gearbox. Extract the engine to lift away the bodywork.','cover')
 // Roof, arris at the side of the spine, swept flank and return along the lower edge.
 const rows=[[.125,.588,.059,.235,.406],[.158,.667,.079,.26,.409],[.212,.702,.094,.291,.412],[.37,.705,.102,.309,.416],[.623,.682,.107,.342,.418],[.894,.636,.112,.367,.417],[1.116,.575,.104,.344,.396],[1.304,.502,.087,.292,.367],[1.512,.45,.071,.209,.347],[1.705,.397,.055,.15,.317],[1.809,.358,.044,.094,.302]]
 function panel(x,t,s,d=0){
  let [,top,w,span,b]=section(rows,x),y,z
  if(t<0){let a=(t+1)*PI*.5;y=top-.04*(1-cos(a));z=w*sin(a)}
  else if(t<=1){y=mix(top-.04,b,t);z=mix(w,span,t)-.017*sin(t*PI)}
  else {let a=(t-1)*PI*.5;y=b-.014*(1-cos(a));z=span+.017*sin(a)}
  return [x,y+d*.65,s*(z+d)]
 }
 for(let s of both){
  const edge=t=>1.244-.201*smooth(t,-1,.37)+.119*smooth(t,.37,1.08)
  for(let m of [0,1])g.patch(36,m?21:44,(u,v)=>{
   const t=-1+3*u,x=m?mix(edge(t),1.809,v):mix(.125,edge(t),v)
   return panel(x,t,s)
  },m?'red':'white')
  for(let [x,c] of [[.125,'white'],[1.809,'red']])g.patch(36,1,(u,v)=>v?panel(x,-1+u*3,s):[x,section(rows,x)[4]-.012,0],c)
  const foot=[[.29,.061,.41,.305],[.506,.065,.411,.326],[.822,.074,.411,.36],[1.102,.098,.392,.348],[1.219,.173,.372,.304],[1.283,.21,.361,.286]]
  g.patch(12,21,(u,v)=>{let [x,b,h,w]=spline(foot,v);return [x,mix(b,h,u),s*w]},'red')
  line(g,u=>panel(.279+u*1.155,.995,s,.0014),.0015,'iron',38)
  line(g,u=>panel(.289,-.981+1.93*u,s,.0013),.0013,'steel',20)
  // All lettering follows the surface, even where the roof falls away.
  const sticker=(i,x,width,y,ht)=>label(g,i,(u,v)=>panel(x+s*(u-.5)*width,y+(v-.5)*ht,s,.003),30,9)
  sticker(3,.638,.622,.265,.405)
  sticker(18,.509,.139,.715,.315)
  sticker(20,.695,.195,.622,.103)
  sticker(0,.808,.44,.805,.212)
  for(let x of [.334,.891,1.151])bolt(g,panel(x,.965,s,.004),[0,.585,.811*s],.0053)
 }
 g.shell([[1.25,.285,.379,.298],[1.398,.322,.359,.231],[1.631,.301,.342,.17],[1.809,.279,.318,.106]],'red',.44,28,2)
}
function cockpit(g){
 g.part('cockpit','Cockpit','A reclined seat and a manual gear lever sit between the narrow carbon sidewalls. A shallow wind deflector shields the driver.','car')
 for(let s of both){
  const rim=[[-.501,.071,.512,.094,s*.208],[-.417,.07,.5,.067,s*.242],[-.265,.071,.476,.056,s*.255],[-.076,.071,.467,.052,s*.263],[.058,.074,.497,.063,s*.256],[.146,.077,.568,.091,s*.232],[.227,.079,.595,.124,s*.183]]
  g.shell(rim,'white',.414,28,5)
  let deck=[[-.493,.51,.157*s],[-.359,.491,.19*s],[-.119,.47,.207*s],[.023,.485,.195*s],[.089,.525,.17*s],[.128,.561,.139*s]]
  g.patch(6,23,(u,v)=>{let [x,y,z]=spline(deck,v);return [x,y-(1-u)*.197,z*s*s*.987]},'carbon')
  g.hose(deck,.009,'enamel',10,5)
  // Wing mirrors with an inset glass face, pivot, bezel and two mounting screws.
  g.cylinder([-.369,.471,s*.281],[-.341,.502,s*.406],.007,'rim',10)
  g.cylinder([-.364,.473,s*.292],[-.358,.481,s*.321],.011,'iron',10)
  g.shell([[-.411,.511,.529,.03,s*.431],[-.391,.495,.552,.066,s*.431],[-.351,.492,.552,.072,s*.431],[-.329,.494,.549,.07,s*.431]],'red',.51,20,3)
  g.shell([[-.33,.497,.547,.067,s*.431],[-.326,.497,.547,.067,s*.431]],'rim',.42,16,1)
  g.shell([[-.326,.501,.544,.064,s*.431],[-.324,.501,.544,.064,s*.431]],'chrome',.42,16,1)
  bolt(g,[-.365,.503,.372*s],mul(Z,-s),.005)
 }
 g.shell([[.124,.069,.551,.299],[.214,.068,.59,.312],[.302,.067,.527,.318],[.441,.067,.41,.327]],'white',.55,32,3)
 g.shell([[-.48,.11,.214,.203],[-.193,.113,.229,.202],[-.054,.129,.288,.208],[.074,.159,.411,.192],[.145,.223,.519,.167]],'rubber',.43,28)
 g.shell([[.076,.398,.531,.114],[.124,.423,.577,.124],[.181,.419,.578,.106]],'black',.56,20)
 for(let s of both){
  let belt=[[-.164,.25,.059*s],[-.083,.315,.104*s],[.034,.414,.123*s],[.093,.509,.105*s],[.146,.531,.081*s]]
  const web=(v,u,d=0)=>add(spline(belt,v),[-d,d,(u-.5)*.045*s])
  g.patch(6,32,(u,v)=>web(v,u),'blue')
  for(let k of [.07,.93])line(g,u=>web(u,k,.001),.0008,'navy')
  label(g,26,(u,v)=>web(.35+u*.224,v,.002))
  for(let v of [.275,.789]){
   g.group(M(T(...web(v,.5,.002)),RZ(.92)),()=>{
    g.box(O,[.035,.006,.058],'gold',.002)
    g.box([0,.004,0],[.016,.005,.038],'navy',.001)
   })
  }
  g.hose([[-.212,.26,.047*s],[-.183,.272,.114*s],[-.126,.31,.183*s]],.016,'blue',8)
 }
 g.cylinder([-.198,.271,0],[-.22,.298,0],.035,'steel',18)
 g.cylinder([-.22,.298,0],[-.224,.303,0],.028,'red',18)
 g.cylinder([-.196,.236,.174],[-.242,.408,.171],.007,'chrome')
 g.lathe([-.242,.403,.171],Y,[[0,.011],[.011,.016],[.029,.017],[.038,.011],[.041,0]],'enamel',18)
 // Fairing around the base of the rollover structure.
 g.shell([[.094,.461,.577,.137],[.126,.487,.68,.131],[.164,.486,.713,.126],[.208,.484,.713,.116],[.291,.503,.7,.109]],'white',.46,32)
 for(let s of both){
  g.hose([[.109,.587,.074*s],[.112,.627,.071*s],[.123,.673,.065*s]],.0104,'dark',10)
  g.hose([[.156,.681,.094*s],[.168,.744,.081*s],[.185,.793,.068*s],[.192,.812,.049*s],[.194,.82,.019*s],[.194,.821,0]],.013,'white',12,4)
  g.hose([[.194,.812,.039*s],[.221,.758,.051*s],[.278,.691,.08*s]],.014,'white',12)
  g.shell([[.168,.699,.765,.015,s*.085],[.191,.693,.795,.017,s*.079],[.252,.693,.732,.012,s*.081]],'white',.56,22,3)
  g.decal(21,[.204,.727,.099*s],[s*.075,0,0],[0,.026,0])
  for(let y of [.56,.645])bolt(g,[.103,y,s*.04],mul(X,-1),.004)
  // Nameplate and small Brazilian flag.
  g.decal(22,[-.132,.438,s*.314],[s*.192,0,0],[0,.019,0])
  g.box([-.257,.438,s*.313],[.042,.024,.002],'green')
  g.patch(1,1,(u,v)=>[-.257+(u+v-1)*.018,.438+(u-v)*.01,.315*s],'yellow')
  g.cylinder([-.257,.438,.315*s],[-.257,.438,.316*s],.0058,'navy',10)
 }
 // Wind deflector on a dark seal, transparent glazing submitted after opaque parts.
 function wind(u,v){
  let a=(u-.5)*PI
  return [-.32-(.37-.14*v)*cos(a),.487+.023*cos(a)+v*(.017+.082*cos(a)),(.202-.016*v)*sin(a)]
 }
 line(g,u=>wind(u,0),.007,'enamel',40);line(g,u=>wind(u,1),.0025,'steel',40)
 for(let t of [.04,.15,.25,.35,.5,.65,.75,.85,.96])bolt(g,add(wind(t,0),[0,.006,0]),Y,.004)
 g.part('screen','Wind deflector','A curved strip of clear material rises above the nose and diverts airflow over the cockpit.','car',{opacity:.32})
 g.patch(44,8,wind,'plexi')
 g.part('steering','Steering and instruments','A compact analogue-era wheel uses a quick-release hub. Small switches and a separate instrument binnacle leave the rim clear.','car')
 g.box([-.479,.314,0],[.041,.232,.389],'carbon',.011)
 g.cylinder([-.586,.336,0],[-.333,.413,0],.017,'steel')
 g.group(M(T(-.485,.413,0),RZ(.24)),()=>{
  g.box(O,[.049,.16,.346],'carbon',.021)
  g.box([.023,.036,0],[.014,.077,.204],'rim',.006)
  g.box([.032,.04,0],[.007,.043,.179],'lcd',.002)
  g.decal(29,[.036,.041,0],[0,0,-.157],[0,.022,0])
  for(let i=-6;i<=6;i++)g.cylinder([.029,.07,i*.012],[.035,.07,i*.012],.0032,i<1?'green':i<4?'gold':'ruby',8)
  for(let s of both){
   for(let y of [-.04,.022]){
    let z=s*.126
    g.cylinder([.021,y,z],[.033,y,z],.017,'steel',12)
    g.cylinder([.032,y,z],[.037,y,z],.013,'dark',12)
    g.cylinder([.037,y,z],[.054,y+.008,z],.004,'chrome',8)
   }
   for(let y of [-.041,.051])bolt(g,[.026,y,s*.15],X,.004)
  }
 })
 g.group(M(T(-.328,.416,0),RZ(.32)),()=>{
  g.ring(O,X,.123,.014,'rubber',72,12)
  g.ring([.009,0,0],X,.117,.0011,'iron',64,5)
  g.patch(8,10,(u,v)=>{let t=(u-.5)*.108,a=v*TAU,r=.123+.0147*cos(a);return [.0147*sin(a),r*cos(t),r*sin(t)]},'yellow')
  for(let i of [0,1.81,-1.81])g.group(RX(PI+i),()=>{
   g.shell([[-.006,-.013,.11,.01],[.004,-.012,.11,.01]],'rim',.49,8,1)
   g.patch(6,9,(u,v)=>[.006,.017+v*.097,(u-.5)*(.038-.015*sin(v*PI)+.008*v)],'enamel')
   g.cylinder([.005,.074,0],[.007,.074,0],.006,'black',12)
   if(i){g.cylinder([.007,.103,0],[.016,.103,0],.013,'steel',16)
    g.cylinder([.016,.103,0],[.023,.103,0],.009,i>0?'red':'green',16)}
  })
  g.lathe(O,X,[[-.055,.019],[-.047,.031],[-.019,.034],[-.011,.043],[.008,.043],[.011,.038],[.011,0]],'rim',32)
  for(let i=0;i<6;i++)bolt(g,[.012,.032*cos(i*PI/3),.032*sin(i*PI/3)],X,.0038,'alloy')
  g.cylinder([.012,0,0],[.015,0,0],.019,'brass',12)
  g.cylinder([.015,0,0],[.017,0,0],.0145,'black',16)
  g.decal(23,[.018,0,0],[0,0,-.021],[0,.009,0])
 })
}
function helmet(g){
 g.part('helmet','Helmet · 12','An empty helmet in the yellow, green and blue colours of Ayrton Senna, the 1988 world champion.','car',{focus:[-.12,.798,-.988],extent:.39})
 g.group(M(T(-.12,0,-.988),RY(.29)),()=>{
  g.lathe(O,Y,[[0,0],[0,.166],[.005,.168],[.017,.159],[.02,.079],[.027,.023],[.027,0]],'rim',48)
  g.cylinder([0,.019,0],[0,.655,0],.0125,'chrome',24)
  g.lathe(O,Y,[[.627,.013],[.645,.021],[.66,.089],[.67,.116],[.679,.116],[.679,0]],'black',38)
  const rows=[[.675,.137,.107,-.023],[.694,.158,.119,-.023],[.736,.159,.124,-.018],[.773,.151,.13,-.009],[.81,.146,.131,-.005],[.855,.128,.122,-.002],[.894,.102,.099,0],[.921,.067,.064,0],[.933,.031,.028,0],[.936,0,0,0]]
  function point(u,v,w=0){
   let [y,x,z,b]=spline(rows,v),t=u*TAU
   return [(x+w)*cos(t)+b,y+(1-v)**3*.014*cos(t),(z+w)*sin(t)]}
  g.patch(64,46,(u,v)=>point(u,v),'yellow',true)
  for(let [b,e,c] of [[.001,.053,'black'],[.057,.068,'navy'],[.173,.187,'green'],[.19,.259,'navy'],[.52,.536,'navy'],[.538,.599,'green'],[.605,.614,'navy']])
   g.patch(60,4,(u,v)=>point(u,b+v*(e-b),.0014),c,true)
  const visor=(u,v,d=.005)=>point(.241+u*.518,.294+.221*v+.026*(2*u-1)**4,d)
  g.patch(48,9,(u,v)=>visor(u,v),'glass')
  line(g,u=>visor(u,0,.0056),.0025,'black',40)
  g.patch(48,3,(u,v)=>visor(u,.813+.205*v,.006),'navy')
  for(let s of both){
   let a=mul(Z,s),b=s>0?.344:.656
   label(g,25,(u,v)=>visor((b-.241-(u-.5)*.167)/.518,1-.158*v,.007),22,3)
   g.cylinder([.001,.8,s*.125],[.001,.8,s*.137],.014,'black',18)
   bolt(g,[.001,.8,s*.138],a,.009)
   g.cylinder([-.058,.788,s*.12],[-.058,.788,s*.133],.006,'chrome',12)
   for(let j=0;j<3;j++)g.box([-.045+j*.012,.699,.12*s],[.004,.012,.002],'dark')
  }
  for(let j=-2;j<=2;j++){
   let p=point(.5+.011*j,.132,.002)
   g.box(p,[.003,.009,.006],'black',.001)
  }
  label(g,0,(u,v)=>point(.5-(u-.5)*.159,.685-.052*v,.002),20,5)
 })
}
export function chassis(g){
 nosework(g);cockpit(g);ducts(g);cowling(g);rearAero(g);transmission(g);suspension(g)
 for(let b of [true,false])for(let s of both)wheel(g,b,s)
 helmet(g)
}
export function shadows(g){
 function blob(id,o,w,d,a,group='floor'){
  g.part(id,'','','shade',{opacity:a,parent:group})
  g.patch(1,1,(u,v)=>add(o,[(u-.5)*w,0,(v-.5)*d]),'shadow')
 }
 blob('wash',[0,0,0],7,3.8,.21)
 blob('tubShadow',[0,.002,0],5.53,2.1,.79)
 blob('panShadow',[.11,.002,0],3.83,2.48,.61)
 blob('wingShadow',[-1.992,0,0],.783,2.61,.48)
 for(let [x,z] of [[FI,.912],[RI,.835]])for(let s of both){
  blob('ground'+x+s,[x,0,s*z],1.09,.82,.59)
  blob('contact'+x+s,[x,0,s*z],.423,x<0?.45:.61,.95)
 }
 blob('bottom',[-.07,0,0],3.05,2.22,.92)
 blob('rearDiffuser',[1.58,0,0],1.61,1.78,.53)
 blob('floor',[.016,0,0],5.81,3.56,.166)
 blob('nose',[-1.42,0,0],2.26,.953,.64)
 blob('display',[-.12,0,-.988],.66,.47,.53)
 blob('engineAO',[0,-.245,0],1.6,1.72,.24,'engine')
 blob('engineBase',[0,-.245,0],.96,1.14,.28,'engine')
}
