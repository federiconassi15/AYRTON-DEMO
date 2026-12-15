import {PI,TAU,Y,X,Z,O,both,mul,add,sub,lerp,cos,sin,M,T,RX,RY,RZ,spline} from './geometry.mjs'
const FI=-1.42,RI=1.455
function wheel(g,rear,s){
 const x=rear?RI:FI,y=rear?.33:.313,z=s*(rear?.835:.912),h=rear?.209:.155,o=[x,y,z]
 const a=mul(Z,s),P=(u,v,w)=>[x+u,y+v,z+s*w]
 g.part((rear?'rear':'front')+s,(rear?'Rear':'Front')+' slick','A tall, compliant sidewall surrounds a 13-inch rim. The rear footprint carries the drive torque.','car')
 g.lathe(o,a,[[-h+.012,.164],[-h,.205],[-h,.249],[-h+.006,y-.033],[-h+.016,y-.012],[-h+.029,y-.002],[-h+.05,y],[0,y+.001],[h-.05,y],[h-.029,y-.002],[h-.016,y-.012],[h-.006,y-.033],[h-.001,.249],[h,.205],[h-.012,.164]],'tyre',88)
 for(let r of [.185,.198,y-.036])g.ring(P(0,0,h-.001),a,r,.0018,'rubber',64,5)
 for(let j=0;j<2;j++){
  g.decal(5-j,null,null,null,(u,v)=>{let r=.259-v*.041,t=s*(u-.5)*(j? .98:1.75)+j*PI
   return P(r*sin(t),r*cos(t),h+.0006)},40,2)
 }
 g.lathe(o,a,[[-h+.011,.16],[h-.01,.159],[h-.004,.161],[h-.003,.171],[h-.007,.175],[h-.016,.171],[h-.022,.152],[h-.042,.142],[-h+.011,.145]],'rim',64)
 g.ring(P(0,0,h-.005),a,.17,.002,'steel',64,5)
 g.lathe(o,a,[[h-.082,0],[h-.082,.135],[h-.06,.135],[h-.06,.064],[h-.028,.048],[h-.022,0]],'iron',42)
 g.ring(P(0,0,h-.058),a,.124,.002,'cast',48,4)
 for(let i=0;i<6;i++)g.group(M(T(...P(0,0,h-.034)),RZ(i*PI/3+.12)),()=>{
   g.shell([[.023,-.032,.032,.019],[.068,-.017,.017,.014],[.131,-.014,.014,.011],[.159,-.024,.024,.012]],'rim',.38,12,1)
   g.cylinder([.055,0,0],[.055,0,.019*s],.005,'alloy',6)
 })
 g.lathe(o,a,[[h-.053,.058],[h-.015,.049],[h-.01,.037],[h-.01,0]],'rim',32)
 g.cylinder(P(0,0,h-.014),P(0,0,h+.001),.034,s===1?'red':'blue',6)
 g.cylinder(P(0,0,h+.002),P(0,0,h+.005),.022,'chrome',24)
 g.cylinder(P(0,0,h+.0055),P(0,0,h+.006),.016,'black',18)
 g.box(P(.098,.033,h-.057),[.044,.101,.027],'gold',.008)
}
function wing(g,base,width,chord,thick,pitch,mat){
 g.group(M(T(...base),RZ(pitch)),()=>{
  g.patch(64,18,(a,b)=>{let t=TAU*a,f=(1-cos(t))/2;return [chord*(f-.5),thick*(sin(t)*(.79-.33*f)-2.4*f*(1-f)),width*(b-.5)]},mat,true)
 })
}
function suspension(g){
 g.part('links','Suspension','Double wishbones locate each upright. The front uses pull rods and the rear uses push rods.','car')
 for(let rear of [false,true])for(let s of both){
  const x=rear?RI:FI,z=s*(rear?.66:.779),w=s*(rear?.114:.189)
  for(let j of [0,1]){
   let y=.172+.186*j,p=[x,y+.025,z]
   for(let d of both){
    let b=[x+d*(rear?.237:.303),y,w]
    g.cylinder(b,p,.014,'carbon',12,.011)
    g.cylinder(b,lerp(b,p,.105),.016,'steel',10)
    g.cylinder(p,lerp(b,p,.9),.012,'alloy',10)
   }
  }
  g.cylinder([x-.056,.271,w],[x-.07,.268,z],.009,'carbon',10)
  g.cylinder([x+.065,rear?.426:.127,w],[x,rear?.184:.39,z],.014,'rim',12)
  g.cylinder([x-.066,.261,z*.93],[x-.066,.261,z],.052,'carbon',18)
  g.box([x-.106,.27,z*.92],[.04,.116,.077],'rubber',.012)
 }
}
function helmet(g){
 // A stationary, empty helmet on a museum plinth next to the cockpit.
 g.part('helmet','Helmet · 12','A tribute to the yellow, green and blue design worn by Ayrton Senna. He won his first world title in this car in 1988.','car')
 g.group(M(T(-.12,0,-.988),RY(.29)),()=>{
  g.cylinder(O,[0,.019,0],.177,'rim',52,.169)
  g.cylinder([0,.019,0],[0,.655,0],.019,'chrome',24)
  g.cylinder([0,.638,0],[0,.666,0],.062,'black',36,.12)
  g.cylinder([0,.665,0],[0,.68,0],.118,'rim',46)
  let a=[[.675,.127,.111],[.71,.149,.124],[.803,.144,.129],[.864,.129,.124],[.922,.069,.069],[.934,.001,.001]]
  function point(u,v,w=0){
   let [y,x,z]=spline(a,v),t=u*TAU
   return [(x+w)*cos(t)-.021*(1-v),y+(1-v)*.01*cos(t),(z+w)*sin(t)]}
  g.patch(60,40,(u,v)=>point(u,v),'yellow',true)
  for(let [b,e,c] of [[0,.045,'black'],[.205,.291,'navy'],[.52,.62,'green']])
   g.patch(60,6,(u,v)=>point(u,b+v*(e-b),.002),c,true)
  g.patch(46,8,(u,v)=>point(.255+u*.49,.308+.214*v,.005),'glass')
  g.patch(46,2,(u,v)=>point(.255+u*.49,.512+.05*v,.006),'black')
  for(let s of both){g.cylinder([-.023,.799,s*.126],[-.023,.799,s*.139],.014,'steel',16)
   g.cylinder([-.023,.799,s*.14],[-.023,.799,s*.142],.008,'black',8)}
 })
}
export function chassis(g){
 const nose=[[-2.2,.09,.143,.078],[-2.157,.068,.168,.104],[-1.88,.063,.234,.134],[-1.46,.06,.33,.182],[-1.13,.061,.419,.233],[-.79,.069,.49,.282],[-.571,.084,.524,.304]]
 g.part('tub','Carbon monocoque','The low driving position and carbon composite tub keep the frontal area small. The pedals sit behind the front axle.','car')
 g.shell(nose,'white',.52,84,11)
 g.shell([[-1.59,.05,.083,.162],[-.8,.044,.08,.298],[-.63,.045,.089,.701],[.762,.045,.089,.732],[1.13,.053,.085,.625],[1.68,.115,.145,.43]],'carbon',.24,32,1)
 g.shell([[-.581,.061,.28,.293],[.12,.062,.28,.322],[.49,.067,.29,.327]],'carbon',.51,30,1)
 // Swept signal-red chevron on the nose.
 const sample=(x,z)=>{let a=0,b=1,p
  for(let i=0;i<15;i++){let t=(a+b)/2;p=spline(nose,t);if(p[0]<x)a=t;else b=t}
  return [x,(p[1]+p[2])*.5+.5*(p[2]-p[1])*Math.max(0,1-Math.abs(z/p[3])**(2/.52))**(.52/2)+.0027,z]}
 g.patch(40,28,(u,v)=>{let z=(u-.5)*.49;return sample(-1.35+Math.abs(z)*1.48+v*(.78-Math.abs(z)*1.48),z)},'red')
 g.decal(15,0,0,0,(u,v)=>add(sample(-1.57+(v-.5)*-.239,(u-.5)*.215),[0,.001,0]),22,22)
 g.decal(0,0,0,0,(u,v)=>add(sample(-1.8+(v-.5)*-.048,(u-.5)*.204),[0,.001,0]),18,4)
 g.decal(10,0,0,0,(u,v)=>add(sample(-.931+(v-.5)*-.083,(u-.5)*.37),[0,.002,0]),22,6)
 for(let x of [-1.937,-1.051]){
  let w=x< -1.3?.119:.229
  g.hose(Array.from({length:21},(_,i)=>add(sample(x,(i-10)*w*.1),[0,.001,0])),.0017,'iron',6,1)
  for(let s of both){
   let p=add(sample(x+.018,s*w*.815),[0,.002,0])
   g.cylinder(p,add(p,[0,.004,0]),.008,'steel',10)
   g.cylinder(add(p,[0,.004,0]),add(p,[0,.005,0]),.003,'black',6)
  }
 }
 g.part('front-aero','Front wing','The inverted aerofoil creates front load. Adjustable flaps change the balance between the two axles.','car')
 wing(g,[-2.024,.103,0],1.512,.343,.025,.205,'white')
 wing(g,[-1.844,.164,0],1.507,.136,.014,.342,'carbon')
 for(let s of both){
  g.shell([[-2.195,.044,.112,.006,s*.76],[-2.14,.043,.15,.006,s*.76],[-1.905,.043,.22,.006,s*.76],[-1.764,.068,.257,.006,s*.76]],'red',.27,18,1)
  g.decal(7,[-1.912,.133,s*.767],[s*.21,0,0],[0,.058,0])
  for(let i=0;i<4;i++)g.cylinder([-2.125+i*.084,.077+.017*i,.763*s],[-2.125+i*.084,.077+.017*i,.769*s],.004,'chrome',8)
 }
 g.part('cockpit','Cockpit','A small wheel, a deeply reclined seat and a manual shift lever sit between the narrow carbon sidewalls.','car')
 for(let s of both){
  g.shell([[-.594,.077,.52,.094,s*.211],[-.46,.08,.487,.061,s*.24],[-.098,.089,.449,.054,s*.257],[.128,.076,.476,.071,s*.254],[.25,.071,.524,.093,s*.241]],'white',.49,26,4)
  g.hose([[-.59,.512,s*.171],[-.431,.481,s*.205],[-.081,.45,s*.215],[.126,.475,s*.202],[.237,.537,s*.147]],.015,'black',12)
  g.cylinder([-.406,.45,s*.266],[-.374,.522,s*.401],.009,'rim',10)
  g.shell([[-.437,.512,.571,.043,s*.431],[-.402,.498,.574,.072,s*.431],[-.358,.502,.569,.071,s*.431]],'red',.6,22)
  g.box([-.356,.538,s*.431],[.005,.051,.121],'chrome',.002)
  g.hose([[-.22,.297,.129*s],[.039,.365,.129*s],[.144,.529,.086*s]],.025,'blue',10)
 }
 g.shell([[.17,.064,.502,.327],[.247,.067,.548,.342],[.462,.063,.534,.338]],'white',.56,36)
 g.shell([[-.445,.124,.297,.203],[-.08,.124,.31,.205],[.081,.16,.421,.194],[.19,.25,.542,.17]],'rubber',.42,30)
 g.shell([[.129,.439,.602,.119],[.199,.46,.636,.126],[.296,.47,.609,.106]],'black',.58,20)
 g.cylinder([-.66,.327,0],[-.394,.435,0],.026,'steel')
 g.group(M(T(-.393,.435,0),RZ(.38)),()=>{
  g.ring(O,X,.123,.015,'rubber',52,8)
  for(let i=0;i<3;i++){let t=i*TAU/3+.13;g.cylinder(O,[0,.119*cos(t),.119*sin(t)],.014,'rim',10)}
  g.cylinder([-.012,0,0],[.016,0,0],.046,'enamel')
  g.cylinder([.015,0,0],[.02,0,0],.023,'gold',8)
 })
 g.hose([[.274,.493,-.156],[.285,.737,-.087],[.289,.794,-.052],[.289,.806,0],[.289,.794,.052],[.285,.737,.087],[.274,.493,.156]],.021,'black',14)
 g.hose([[.286,.743,0],[.407,.55,0]],.02,'steel')
 g.box([-.561,.424,0],[.043,.164,.325],'carbon',.018)
 g.box([-.536,.459,0],[.011,.053,.17],'black',.004)
 for(let i=-5;i<=5;i++)g.cylinder([-.531,.47,i*.014],[-.526,.47,i*.014],.004,i<1?'green':'red',9)
 g.cylinder([-.19,.269,.193],[-.23,.419,.193],.008,'steel')
 g.cylinder([-.226,.408,.193],[-.233,.441,.193],.016,'rim')
 for(let j of both)g.box([.084,.438,.104*j],[.035,.069,.059],'gold',.008)
 g.part('rad','Radiators','Sidepod openings guide air through heat exchangers. The water circuit cools the heads and block.','car')
 for(let s of both){
  g.box([-.531,.218,.526*s],[.084,.247,.362],'black',.029)
  g.group(M(T(-.323,.199,.503*s),RZ(-.62)),()=>{
   g.box(O,[.077,.278,.303],'iron',.016)
   for(let j=0;j<20;j++)g.box([.043,-.114+j*.012,s*.001],[.009,.004,.297],'alloy')
   for(let j of both)g.box([0,.128*j,0],[.089,.027,.297],'steel',.01)
  })
  g.hose([[-.323,.1,.547*s],[-.143,.12,.622*s],[.2,.116,s*.63],[.537,.127,s*.518],[.634,.23,s*.385]],.019,'rim',12)
  g.hose([[-.207,.274,.464*s],[-.113,.212,.46*s],[.04,.201,.49*s],[.387,.19,.542*s],[.589,.274,s*.341]],.018,'alloy',12)
  for(let j=0;j<10;j++)g.box([-.576,.119+.022*j,s*.53],[.009,.006,.328],'iron')
 }
 g.part('sidepods','Sidepods','Cooling ducts and tapered bodywork manage the path of air around the wide rear tyres.','cover')
 for(let s of both){
  const pos=(x,top,w,z)=>[x,.079,top,w,z*s]
  g.shell([pos(-.569,.362,.206,.521),pos(-.47,.378,.222,.523),pos(-.237,.384,.23,.523),pos(.26,.39,.226,.527),pos(.668,.394,.211,.523),pos(.96,.358,.162,.477),pos(1.151,.324,.095,.379),pos(1.339,.274,.061,.317)],'white',.263,64,7)
  g.box([-.572,.221,s*.525],[.02,.246,.352],'dark',.009)
  for(let j=0;j<4;j++)g.box([-.585,.131+j*.059,s*.525],[.012,.003,.349],'iron')
  g.decal(0,[.052,.23,s*.758],[.703*s,0,0],[0,.113,0])
  g.decal(3,[-.097,.391,s*.531],[.335*s,0,0],[0,0,-.052*s])
  for(let i=0;i<7;i++){
   let x=-.38+i*.146,y=.386+i*.00186
   g.cylinder([x,y-.012,s*.693],[x,y+.002,s*.693],.006,'iron',10)
   g.cylinder([x,y+.002,s*.693],[x,y+.003,s*.693],.004,'chrome',8)
  }
  for(let j=0;j<7;j++)g.box([.395+j*.036,.393,s*.571],[.013,.005,.206],'rim')
  // Intake siamesed into the upper surface of the ducts.
  g.shell([[.414,.37,.48,.083,s*.534],[.598,.36,.481,.081,s*.54],[.741,.33,.424,.058,s*.521],[.839,.312,.362,.04,s*.488]],'white',.45,22)
  g.box([.411,.423,s*.534],[.007,.086,.14],'black',.003)
 }
 g.part('fairing','Engine cover','The fairing rises just behind the roll hoop and tapers into the gearbox. Explore the engine to lift it away.','cover')
 const tail=[[.228,.49,.648,.118],[.332,.359,.744,.142],[.458,.089,.754,.335],[.661,.091,.714,.379],[.898,.105,.651,.378],[1.14,.124,.553,.316],[1.34,.157,.488,.21],[1.609,.206,.414,.135],[1.755,.246,.369,.084]]
 g.shell(tail,'red',.63,76,8)
 for(let s of both){
  // Curved white lower valance follows the cowling.
  const side=(u,v)=>{let [x,a,b,w]=spline(tail,u),t=v;return [x,(a+b)/2+(b-a)*.5*Math.sign(cos(t))*Math.abs(cos(t))**.63,s*(.003+w*Math.abs(sin(t))**.63)]}
  g.patch(26,38,(u,v)=>side(.215+.64*u,1.37+u*.67+v*.93),'white')
  g.decal(1,null,null,null,(u,v)=>side(.39+s*(u-.5)*.097,.807+v*.56),12,16)
  g.decal(6,null,null,null,(u,v)=>side(.592+s*(u-.5)*.182,.94+v*.264),24,8)
  g.hose([[.425,.385,.293*s],[.666,.404,s*.374],[.937,.393,s*.371],[1.11,.361,s*.331]],.0033,'iron',6)
 }
 g.part('rearwing','Rear wing','Endplates support a multi-element wing above the gearbox. Wing angle trades drag for downforce.','car')
 for(let s of both){
  g.shell([[1.736,.391,.442,.011,.11*s],[1.912,.29,.577,.012,.11*s],[1.986,.41,.777,.012,.11*s]],'carbon',.32,14,1)
  g.shell([[1.813,.48,.68,.007,.492*s],[1.848,.373,.77,.007,.492*s],[2.109,.364,.93,.007,.492*s],[2.194,.37,.94,.007,.492*s]],'red',.16,18,1)
  g.decal(1,[2.01,.636,s*.501],[s*.204,0,0],[0,.21,0])
  g.decal(5,[2.021,.441,s*.501],[s*.245,0,0],[0,.034,0])
  for(let j=0;j<6;j++)g.cylinder([1.885+j*.048,.643+j*.032,s*.499],[1.885+j*.048,.643+j*.032,s*.503],.005,'chrome',8)
 }
 wing(g,[1.964,.646,0],.977,.322,.03,.35,'white')
 wing(g,[2.107,.821,0],.978,.257,.019,.88,'white')
 wing(g,[2.014,.414,0],.98,.241,.021,.185,'carbon')
 g.decal(3,[2.078,.83,0],[0,0,.826],[.09,.109,0])
 g.decal(0,[2.125,.808,0],[0,0,-.754],[.075,.094,0])
 g.part('gearbox','Six-speed transaxle','A three-shaft layout allowed a lower crank centre. The manual gearbox drives the rear axle.','car')
 g.shell([[1.18,.109,.346,.155],[1.29,.108,.41,.141],[1.458,.147,.46,.166],[1.584,.195,.413,.139],[1.83,.237,.344,.073]],'iron',.59,26)
 g.cylinder([RI,.33,-.77],[RI,.33,.77],.028,'steel',16)
 for(let s of both)g.cylinder([1.153,.208,s*.256],[1.8,.219,s*.284],.043,'bronze',16,.033,false)
 suspension(g)
 for(let b of [true,false])for(let s of both)wheel(g,b,s)
 helmet(g)
}
export function shadows(g){
 function blob(id,o,w,d,a,group='floor'){
  g.part(id,'','','shade',{opacity:a,parent:group})
  g.patch(1,1,(u,v)=>add(o,[(u-.5)*w,0,(v-.5)*d]),'shadow')
 }
 blob('wash',[0,0,0],7,3.8,.21)
 blob('tubShadow',[0,.002,0],5.35,1.94,.76)
 blob('panShadow',[.11,.002,0],3.4,2.1,.57)
 blob('wingShadow',[-1.992,0,0],.783,2.25,.39)
 for(let [x,z] of [[FI,.912],[RI,.835]])for(let s of both){
  blob('ground'+x+s,[x,0,s*z],1.09,.82,.59)
  blob('contact'+x+s,[x,0,s*z],.423,x<0?.45:.61,.95)
 }
 blob('display',[-.12,0,-.988],.66,.47,.53)
 blob('engineAO',[0,-.245,0],1.6,1.72,.24,'engine')
 blob('engineBase',[0,-.245,0],.96,1.14,.28,'engine')
}
