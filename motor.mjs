import {X,Y,Z,T,M,RX,RY,RZ,O,TAU,PI,rad,mm,pt,add,sub,mul,cos,sin,lerp,both,clamp,spline} from './geometry.mjs'
import {R,L,cylinder,lift,mod} from './dynamics.mjs'
const spacing=.102, side=s=>s===1?'B':'A'
function screw(g,p,axis,r=.0053,mat='alloy'){
 g.cylinder(p,add(p,mul(axis,r*.78)),r,mat,6)
}
function ribs(g,x,n,r,z,mat='alloy'){
 for(let j=0;j<n;j++)g.box([x+j*.017,r,z],[.003,.022,.026],mat,.001)
}
export function motor(g){
 function part(id,title,info,move,kind='case',extra={}){
  return g.part(id,title,info,'engine',{move,kind,...extra})
 }
 part('sump','Dry sump','A shallow sump collects oil for scavenging to a separate reservoir. The low crank centre helps reduce the height of the whole installation.',[0,-.413,0])
 g.shell([[-.2,-.085,-.055,.084],[-.166,-.099,-.053,.104],[.131,-.096,-.054,.105],[.194,-.077,-.054,.087]],'iron',.28,20,1)
 g.box([0,-.057,0],[.408,.013,.224],'alloy',.006)
 for(let s of both)for(let i=-5;i<=5;i++)screw(g,[i*.035,-.063,.104*s],[0,-1,0])
 for(let j=-4;j<=4;j++)g.box([.009,-.097,j*.019],[.268,.007,.006],'steel')
 part('block','Cylinder block','The ductile-iron casting supports two banks at 80°. Six 79 mm bores and a 50.8 mm stroke give a nominal 1,494 cm³.',[0,-.068,0])
 g.shell([[-.194,-.053,.052,.09],[-.171,-.053,.069,.101],[.178,-.053,.069,.101],[.195,-.053,.048,.095]],'cast',.32,22,1)
 for(let s of both)g.group(RX(s*40*rad),()=>{
  g.box([0,.086,0],[.349,.099,.111],'cast',.012)
  g.box([0,.135,0],[.36,.008,.125],'iron',.003)
  for(let i=-1;i<=1;i++){
   let x=i*spacing+s*.011
   g.cylinder([x,.061,0],[x,.14,0],.047,'steel',26,.045,false)
   g.ring([x,.14,0],Y,.042,.002,'chrome',30,5)
   for(let j=-1;j<2;j++)g.box([x+j*.03,.077,s*.056],[.008,.099,.015],'steel',.002)
  }
 })
 for(let s of both)for(let i=-5;i<=5;i++){
  g.box([i*.034,.001,s*.101],[.006,.095,.011],'steel',.002)
  screw(g,[i*.034,.014,s*.107],mul(Z,s))
 }
 part('crank','Crankshaft','Three shared throws turn a 25.4 mm offset into a 50.8 mm stroke. Pin layout and uneven firing intervals are teaching assumptions.',[0,-.261,0],'rotor',{motion:e=>RX(e.showAngle)})
 for(let i=0;i<3;i++){
  let x=(i-1)*spacing
  g.group(M(T(x),RX((i*120-40)*rad)),()=>{
   g.cylinder([-.026,R,0],[.026,R,0],.0145,'chrome',24)
   for(let s of both){
    g.cylinder([s*.024,0,0],[s*.055,0,0],.018,'chrome',24)
    g.group(M(T(s*.03,0,0),RZ(PI/2)),()=>{
     g.shell([[-.044,-.016,.016,.006],[-.038,-.03,.03,.008],[-.017,-.026,.026,.008],[.018,-.016,.016,.007],[.033,-.014,.014,.006],[.041,-.005,.005,.006]],'steel',.57,16,2)
     g.cylinder([-.022,.003,0],[-.022,.003,-.008*s],.006,'iron',10)
    })
   }
  })
 }
 g.cylinder([-.216,0,0],[-.154,0,0],.019,'chrome',28)
 g.cylinder([.154,0,0],[.21,0,0],.019,'steel',28)
 g.lathe(O,X,[[-.227,.006],[-.227,.041],[-.224,.043],[-.208,.043],[-.207,.018]],'gold',32)
 for(let j=0;j<20;j++)g.group(RX(j*TAU/20),()=>g.box([-.216,.043,0],[.016,.005,.007],'brass'))
 part('clutch','Clutch pack','Friction plates transfer torque from the crank to a simulated six-speed transmission. The removed pack shows the rear interface.',[.341,-.102,0],'rotor',{motion:e=>RX(e.showAngle)})
 g.lathe(O,X,[[.196,0],[.196,.09],[.202,.094],[.213,.094],[.214,.074],[.242,.071],[.247,.05],[.247,0]],'steel',48)
 for(let j=0;j<12;j++)g.group(RX(j*TAU/12),()=>{
  screw(g,[.214,.084,0],X,.005,'gold');g.box([.246,.039,0],[.008,.04,.008],'iron')
 })
 for(let x of [.219,.227,.235])g.ring([x,0,0],X,.072,.002,'bronze',44,5)
 part('intake','Intake plenum','The plenum distributes cooled charge air to two banks. A two-stage butterfly throttle controls the flow.',[0,.599,0],'intake')
 g.shell([[-.203,.233,.3,.047],[-.165,.222,.327,.072],[.115,.222,.326,.075],[.185,.235,.309,.056],[.203,.25,.29,.035]],'alloy',.59,32)
 g.box([0,.303,0],[.378,.009,.149],'steel',.004)
 g.box([-.002,.328,0],[.245,.006,.071],'iron',.003)
 g.decal(6,[-.018,.332,0],mul(X,.154),mul(Z,-.033))
 for(let i=-4;i<=4;i++)for(let s of both)screw(g,[i*.04,.307,s*.066],Y,.004)
 g.lathe([.133,0,0],Y,[[.314,0],[.326,.025],[.344,.025],[.345,.018],[.354,.018],[.354,0]],'brass',28)
 for(let s of both){
  const bank=RX(s*40*rad), tag=side(s)
  part('head'+tag,'Cylinder head · '+tag,'Each aluminium head carries twelve valves. The compact combustion chamber uses a 32° included valve angle.',[0,.212,.244*s])
  g.group(bank,()=>{
   g.box([0,.166,0],[.368,.052,.143],'alloy',.008)
   for(let i=-5;i<=5;i++){
    g.box([i*.032,.166,s*.071],[.008,.042,.01],'cast',.003)
    screw(g,[i*.032,.164,s*.076],mul(Z,s),.004,'chrome')
   }
   for(let i=-1;i<=1;i++)for(let j of both)g.cylinder([i*.104,.14,.026*j],[i*.104,.194,.026*j],.021,'iron',12)
  })
  part('cover'+tag,'Cam cover · '+tag,'Lightweight magnesium alloy covers enclose the double overhead camshafts. The raised lettering is a reconstruction.',[0,.444,.53*s])
  g.group(bank,()=>{
   g.box([0,.2,0],[.387,.022,.16],'rim',.007)
   for(let j of both)g.shell([[-.195,.199,.23,.033,.039*j],[-.17,.202,.253,.039,.039*j],[.15,.202,.253,.039,.039*j],[.19,.202,.233,.035,.039*j]],'enamel',.59,20,2)
   g.box([0,.245,0],[.298,.012,.104],'rim',.006)
   g.decal(6,[0,.255,0],mul(X,.226*s),mul(Z,-.039*s))
   g.decal(8,[0,.256,.033*s],mul(X,.106*s),mul(Z,-.012*s))
   for(let j of both)for(let k=-4;k<=4;k++)screw(g,[k*.04,.208,j*.074],Y,.0044,'gold')
   for(let x of [-.123,0,.123])g.cylinder([x,.201,-.047*s],[x,.255,-.047*s],.01,'steel',12)
  })
  for(let q of both){
   const intake=q<0,kind=intake?'Intake':'Exhaust',tilt=40*s+16*s*q
   const cbase=pt(bank,[0,.219,.038*q*s])
   part('cam'+tag+q,kind+' cam · '+tag,'One cam revolution takes two crank revolutions. Offset lobes open the '+kind.toLowerCase()+' valves during the corresponding stroke.',[0,.332+q*.029,s*(.415+q*.075)],'valves',
    {motion:e=>M(T(...cbase),RX(e.showAngle*.5+tilt*rad))})
   g.cylinder([-.2,0,0],[.179,0,0],.009,'chrome',20)
   for(let i=0;i<3;i++)for(let j of both){
    let x=(i-1)*spacing+s*.011+j*.016
    const a=PI-((i*240+(s>0?80:0))*rad+(intake?2.5:1.5)*PI)/2
    g.group(RX(a),()=>{
     g.patch(22,1,(u,v)=>{let r=.013+.008*Math.max(0,cos(u*TAU))**5;return [x+(v-.5)*.012,r*cos(TAU*u),r*sin(TAU*u)]},'steel',true)
     g.cylinder([x-.006,0,0],[x+.006,0,0],.0128,'alloy',16)
    })
   }
   g.lathe(O,X,[[-.19,.006],[-.19,.029],[-.191,.031],[-.19,.033],[-.18,.033],[-.18,0]],'gold',30)
   g.ring([-.19,0,0],X,.023,.001,'brass',24,5)
   for(let k=0;k<6;k++)g.group(RX(k*TAU/6),()=>{
    g.cylinder([-.19,.018,0],[-.191,.018,0],.005,'iron',10)
    screw(g,[-.191,.012,0],[-1,0,0],.0025)
   })
   for(let j=0;j<18;j++)g.group(RX(TAU*j/18),()=>g.box([-.185,.033,0],[.01,.004,.006],'steel'))
   for(let i=0;i<3;i++){
    let x=(i-1)*spacing+s*.011
    part('valve'+tag+i+q,kind+' valves · '+tag+(i+1),'A pair of '+kind.toLowerCase()+' valves lifts together. Timing is idealised without overlap for clarity.',[0,.276,s*(.315+.024*q)],'valves',
     {motion:e=>M(bank,T(x,.146,q*s*.018),RX(16*q*s*rad),T(0,-lift(cylinder(e.showAngle,i,s).phase,intake)))})
    for(let j of both){
     g.lathe([j*.016,0,0],Y,[[0,0],[0,.013],[.002,.013],[.007,.003],[.045,.003],[.045,.009],[.048,.009],[.048,0]],'chrome',14)
     for(let k=0;k<4;k++)g.ring([j*.016,.024+k*.005,0],Y,.007,.0015,'iron',12,4)
    }
   }
  }
  for(let i=0;i<3;i++){
   let x=(i-1)*spacing+s*.011,key=tag+(i+1)
   part('rod'+key,'Connecting rod · '+key,'This link transmits gas force to the crankpin. Its small end follows the piston and its big end traces a circle.',[0,.048,s*.123],'rotor',{motion:e=>{const c=cylinder(e.showAngle,i,s);return M(T(x,c.pin[1],c.pin[2]),RX(c.tilt))}})
   g.lathe(O,X,[[-.009,.014],[-.009,.021],[.009,.021],[.009,.014],[-.009,.014]],'steel',24)
   g.group(RZ(PI/2),()=>g.shell([[.012,-.014,.014,.015],[.033,-.007,.007,.01],[.074,-.005,.005,.008],[.099,-.009,.009,.01]],'alloy',.48,12,2))
   g.cylinder([-.014,L,0],[.014,L,0],.011,'steel',16)
   for(let j of both)screw(g,[0,-.014,.014*j],[0,-1,0],.004)
   part('piston'+key,'Piston · '+key,'A flat crown travels 50.8 mm per stroke. Its position comes from the actual crank angle and a fixed-length rod.',[0,.13,s*.183],'rotor',{motion:e=>M(bank,T(x,cylinder(e.showAngle,i,s).height))})
   g.lathe(O,Y,[[-.024,.031],[-.024,.038],[-.021,.039],[-.005,.039],[.009,.039],[.012,.037],[.012,0]],'alloy',32)
   for(let k=0;k<3;k++)g.ring([0,.008-k*.0045,0],Y,.0386,.0012,'iron',32,5)
   g.cylinder([-.0397,0,0],[.0397,0,0],.009,'iron',14)
   g.cylinder([-.04,0,0],[.04,0,0],.006,'black',14)
   part('charge'+key,'Combustion · '+key,'The amber pulse marks the start of the power stroke. Blue denotes incoming charge.',O,'flow',{motion:e=>M(bank,T(x,cylinder(e.showAngle,i,s).height+.015)),light:e=>1-smoothPhase(cylinder(e.showAngle,i,s).phase)})
   g.cylinder([0,0,0],[0,.002,0],.037,'fire',24)
   part('runner'+key,'Intake runner · '+key,'Cooled air enters through this curved passage. Two PGM-FI injectors per cylinder meter fuel.',[0,.469,.074*s],'intake')
   const path=[[x,.264,0],[x,.266,s*.074],[x,.224,s*.093],[x,.172,s*.076],[x,.139,s*.097]]
   g.hose(path,.021,'alloy',14,5)
   g.cylinder([x,.243,s*.089],[x,.27,s*.107],.008,'gold',12)
   g.cylinder([x+.014,.239,s*.089],[x+.014,.267,s*.107],.006,'blue',10)
   const exhaust=[[x,.107,.166*s],[x,.106,.23*s],[x,.047,.259*s],[x,.002-i*.019,.255*s],[.133,.008-i*.021,.279*s],[.156,.022,.317*s]]
   part('exhaust'+key,'Exhaust primary · '+key,'A dedicated primary routes spent gas toward the turbine on this bank. Pipe lengths and bends are illustrative.',[.087,-.066,s*(.276+i*.046)],'pipes')
   g.hose(exhaust,.016,'bronze',14,5)
   g.cylinder(exhaust[0],lerp(exhaust[0],exhaust[1],.38),.022,'steel',12)
   for(let intake of [true,false]){
    let flow=intake?path:exhaust
    part((intake?'in':'out')+key,(intake?'Intake':'Exhaust')+' flow · '+key,'An illustrative travelling pulse marks the open-valve stroke.',O,'flow',
      {light:e=>Math.max(0,sin(PI*clamp(cylinder(e.showAngle,i,s).phase/PI-(intake?2:1))))*.92,
       motion:e=>T(...spline(flow,clamp(cylinder(e.showAngle,i,s).phase/PI-(intake?2:1))))})
    g.cylinder([-.003,0,0],[.003,0,0],.007,intake?'fresh':'fire',10)
    part((intake?'feed':'gas')+key,(intake?'Charge':'Gas')+' path · '+key,'This coloured line approximates the route of the gas.',O,'flow',
      {light:e=>.08+.38*Math.max(0,sin(PI*clamp(cylinder(e.showAngle,i,s).phase/PI-(intake?2:1))))})
    g.hose(flow,.0023,intake?'fresh':'fire',6,5)
   }
  }
  part('loom'+tag,'Fuel rail & ignition · '+tag,'Fuel passes through a heat exchanger before injection. Capacitor discharge ignition supplies the spark.',[0,.537,s*.218],'intake')
  g.cylinder([-.176,.27,s*.11],[.176,.27,s*.11],.008,'brass',14)
  for(let i=-1;i<=1;i++)g.hose([[-.165,.136,s*.172],[-.127,.254+i*.006,s*.142],[.104*i,.247,s*.115],[.105*i,.222,s*.111]],.005,'black',8,6)
  turbo(g,part,s)
 }
 stand(g)
}
const smoothPhase=p=>clamp(p/1.26)**.65
function turbo(g,part,s){
 const tag=side(s),z=.331*s,y=.066
 part('turbo'+tag,'Turbocharger · '+tag,'Exhaust gas drives a ceramic turbine. The common shaft spins the compressor, raising intake pressure before the intercooler.',[.036,.01,.522*s],'turbo')
 const o=[.066,y,z]
 g.lathe(o,X,[[-.082,.041],[-.074,.063],[-.041,.081],[-.021,.074],[-.016,.039],[.042,.035],[.047,.063],[.077,.067],[.117,.05],[.117,.03]],'iron',36)
 g.ring([.021,y,z],X,.066,.028,'alloy',46,14)
 g.ring([.146,y,z],X,.051,.026,'bronze',42,12)
 g.lathe(o,X,[[-.112,.045],[-.112,.053],[-.102,.054],[-.074,.054],[-.058,.061],[-.054,.042],[-.108,.04],[-.112,.045]],'chrome',42)
 g.ring([-.046,y,z],X,.047,.004,'alloy',40)
 for(let i=0;i<9;i++){
  let t=i*TAU/9
  screw(g,[-.012,y+.067*cos(t),z+.067*sin(t)],[-1,0,0],.0045,'steel')
 }
 g.cylinder([.177,y,z],[.274,y,z],.042,'hot',28,.038,false)
 g.ring([.274,y,z],X,.039,.003,'bronze',28)
 g.cylinder([.194,y,z],[.195,y,z],.04,'black',28)
 g.lathe([.085,0,z],Y,[[.111,.01],[.127,.018],[.16,.018],[.164,.025],[.17,.025],[.172,.02],[.181,.017],[.185,.009],[.185,0]],'brass',22)
 for(let j of [0,1])g.ring([.085,.16+.01*j,z],Y,.023,.002,'chrome',24,6)
 g.ring([.146,y,z],X,.076,.002,'hot',42,6)
 for(let j=0;j<10;j++){
  const t=TAU*j/10
  screw(g,[.164,y+.056*cos(t),z+.056*sin(t)],X,.005,'gold')
 }
 g.hose([[.085,.187,z],[.093,.204,s*.292],[.07,.197,s*.23],[.065,.149,s*.194]],.006,'steel',10)
 part('wheel'+tag,'Compressor · '+tag,'Curved blades accelerate the air. Rotation follows the turbo spool model. The real turbine used ceramic blades and ball bearings.',[-.102,.01,.522*s],'impeller',{motion:e=>M(T(-.032,y,z),RX(e.turbo*s))})
 g.cylinder([-.021,0,0],[.024,0,0],.006,'gold',10,.014)
 g.cylinder([.022,0,0],[.027,0,0],.041,'steel',30)
 for(let j=0;j<12;j++)g.group(RX(j*TAU/12),()=>{
  g.patch(5,5,(u,v)=>[.021-.028*(1-u*u)*v,.007+.033*u,.016*u*u-.006*v],'chrome')
 })
 part('cooler'+tag,'Intercooler · '+tag,'Air-to-air cores reject compression heat. The real installation included a temperature-control bypass. Connections are shortened here.',[-.255,.002,s*.37],'cooler')
 g.group(M(T(-.255,.075,.288*s),RY(s*.24)),()=>{
  g.box(O,[.07,.168,.184],'iron',.006)
  for(let i=-5;i<=5;i++)g.box([-.036,0,i*.015],[.004,.158,.005],'steel')
  for(let i=-12;i<=12;i++)g.box([-.038,i*.006,0],[.005,.002,.175],'alloy')
  for(let j of both)g.box([0,j*.089,0],[.085,.027,.194],'alloy',.01)
 })
 part('duct'+tag,'Charge pipes · '+tag,'Compressor discharge travels to the cooler, then returns to the plenum through the upper duct.',[-.213,.209,s*.316],'pipes')
 g.hose([[.026,y,z+s*.068],[.028,.136,s*.405],[-.059,.175,s*.405],[-.12,.154,s*.403],[-.156,.098,s*.378],[-.241,.048,s*.343]],.025,'alloy',16,6)
 for(let z0 of [.397,.402])g.ring([-.024,.17,z0*s],X,.025,.002,'rim',24,6)
 g.hose([[-.251,.163,s*.275],[-.249,.217,s*.272],[-.226,.267,s*.218],[-.178,.277,s*.145],[-.144,.277,s*.05]],.03,'alloy',18,6)
 g.cylinder([-.166,.277,s*.124],[-.154,.277,s*.08],.033,'black',18)
 g.ring([-.162,.277,s*.105],Z,.033,.002,'chrome',26)
 g.cylinder([-.251,.164,s*.275],[-.25,.197,s*.274],.032,'rubber',18)
 g.ring([-.251,.18,s*.275],Y,.032,.002,'chrome',26)
 g.hose([[-.141,-.035,s*.08],[-.128,-.044,s*.169],[-.033,-.039,s*.241],[.076,.034,z]],.008,'rim',10,5)
 for(let j of [0,1])g.cylinder([-.15+j*.041,-.035,s*.101],[-.15+j*.041,-.035,s*.149],.013,j?'red':'blue',6)
}
function stand(g){
 g.part('rig','Test cradle','The bench applies an adjustable simulated braking torque. Select Drivetrain to add a virtual vehicle load.','rig')
 for(let s of both){
  g.box([0,-.23,.174*s],[.616,.029,.054],'rim',.01)
  g.box([s*.211,-.214,0],[.046,.028,.391],'steel',.006)
  for(let q of both){
   g.cylinder([s*.179,-.21,.161*q],[s*.135,-.045,.094*q],.016,'steel')
   g.cylinder([s*.166,-.162,.142*q],[s*.146,-.09,.113*q],.021,'rim')
   g.cylinder([s*.268,-.22,.174*q],[s*.268,-.21,.174*q],.013,'gold',8)
  }
 }
 g.box([0,-.193,.192],[.221,.056,.019],'black',.006)
 g.decal(8,[0,-.193,.202],mul(X,.136),mul(Y,.021))
}
