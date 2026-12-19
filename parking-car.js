import * as T from './vendor/three.module.js'
import {V,pi,smooth,group,surface,solid,rubber,graphite,cobalt,metal,mesh,block,disk,print,shadow,glow,batch} from './parking-studio.js'

const paint=surface(0xafb9cc,.77,.235),glass=surface(0x162135,.69,.14)
paint.envMapIntensity=1.12
glass.envMapIntensity=.96
const dark=surface(0x090b13,.23,.32),silver=surface(0x949fb4,.76,.29)
const whiteLED=solid(0xdaf5ff),rearLED=solid(0xff2248)
const axle=1.435,radius=.364

function line(parent,mat,points,r,segments=20){
 const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
 return mesh(parent,new T.TubeGeometry(curve,segments,r,7),mat,0,0,0)
}
function loft(parent,mat,rows){
 const positions=[],indices=[],width=rows[0].length
 rows.forEach((row,i)=>row.forEach((point,j)=>{
  positions.push(...point)
  if(i&&j){
   const n=i*width+j,k=n-width
   indices.push(k-1,n-1,n,k-1,n,k)
  }
 }))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 return mesh(parent,g,mat,0,0,0)
}

// Body stations follow the shoulders. Sample each arch by angle to keep the
// rolled lip smooth where it meets the vertical edge of the wheel opening.
function coachwork(body){
 const sections=new T.CatmullRomCurve3([
  [-2.31,.856,.853],[-2.22,.926,.928],[-1.79,1.003,.976],[-1.43,1.015,.995],
  [-.94,.98,.972],[-.32,.959,.948],[.6,.963,.915],[1.38,1.002,.897],
  [1.77,.991,.848],[2.14,.933,.742],[2.28,.858,.681]
 ].map(([z,w,h])=>new V(w,h,z))).getPoints(90)
 const records=[...sections]
 for(const z of [-axle,axle])for(let j=0;j<=36;j++){
  const depth=z+.407*Math.cos(j*pi/36)
  const i=sections.findIndex(p=>p.z>=depth),a=sections[i-1],b=sections[i]
  records.push(a.clone().lerp(b,(depth-a.z)/(b.z-a.z)))
 }
 records.sort((a,b)=>a.z-b.z)
 function ring({x:w,y:h,z}){
  const dz=Math.abs(z)-axle
  const edge=Math.abs(dz)<.40701?radius+Math.sqrt(Math.max(0,.407**2-dz**2)):.165
  const flare=smooth((edge-.165)/.20),haunch=smooth(1-Math.abs(dz)/.78)
  const belt=h-.118+.07*haunch
  const outer=w+.012*flare
  const bottom=Math.min(edge,belt-.024)
  const side=[
   [0,h],[w*.27,h-.004],[w*.49,h-.014],[w*.616,h-.029],
   [w*.677,h-.033],[w*.717,h-.017+haunch*.018],[w*.79,h-.012+haunch*.028],
   [w*.865,h-.025+haunch*.032],[w*.925,h-.05+haunch*.038],
   [w*.973,belt+.024],[w,belt],[w-.004,belt-.014],
   [w-.022+.024*flare,belt*.68+bottom*.32],
   [w-.045+.052*flare,belt*.36+bottom*.64],
   [outer-.044*(1-flare),bottom+.034],[outer-.066*(1-flare),bottom],
   [outer-.119,bottom-.004]
  ]
  const curve=smooth((Math.abs(z)-1.88)/.4)*Math.sign(z)
  const all=[...side.slice(1).reverse().map(([x,y])=>[-x,y]),...side]
  return all.map(([x,y])=>[x,y,z-curve*(x/w)**4*.19])
 }
 const rows=records.map(ring)
 loft(body,paint,rows)
 // Curved end caps and lower valances follow the same plan outline as the hood.
 for(const end of [-1,1]){
  const front=end===1,z=front?2.28:-2.31,w=front?.858:.856
  const bumper=(x,y,extra=0)=>[x,y,z+end*(extra-.19*(x/w)**4)]
  const face=[]
  for(let i=0;i<=36;i++){
   const x=(i-18)*w/18
   face.push([[.17,-.095],[.212,-.025],[.36,-.015],[.48,-.033],[.56,-.016],[.605,.002],[front?.665:.835,0],[front?.684:.852,-.032]].map(([y,d])=>bumper(x,y-.055*(x/w)**4,d)))
  }
  loft(body,paint,end===1?face:face.reverse())
  const lip=Array.from({length:17},(_,i)=>bumper((i-8)*.104,.178,.005))
  line(body,dark,lip,.035)
  for(const side of [-1,1]){
   const strip=(mat,y,points,r,d)=>line(body,mat,points.map(([x,dy])=>bumper(x*side,y+dy,d)),r)
   if(front){
    strip(dark,.61,[[.25,0],[.54,.002],[.73,.008],[.842,.004]],.055,.013)
    strip(whiteLED,.628,[[.27,0],[.57,0],[.73,.007],[.852,.014]],.012,.071)
    for(let j=0;j<3;j++)strip(whiteLED,.593,[[.45+j*.084,0],[.505+j*.084,.002]],.008,.069)
    strip(graphite,.374,[[.64,0],[.741,.022],[.786,.102]],.049,.012)
   }else{
    strip(dark,.723,[[0,0],[.49,0],[.729,.014],[.85,.058]],.057,.018)
    strip(rearLED,.73,[[0,0],[.49,0],[.729,.014],[.85,.058]],.016,.075)
    strip(rearLED,.69,[[.55,0],[.736,.012],[.835,.047]],.009,.068)
   }
  }
  block(body,dark,0,.298,z,1.15,.146,.04,.02)
  for(let i=0;i<3;i++)block(body,graphite,0,.254+i*.042,z+.022*end,1.1,.012,.014)
  block(body,graphite,0,.47,z,.484,.121,.026,.012)
  const tag=print(body,'BLACK SHARK',0,.47,z+.016*end,.437,.103,'white',73)
  if(!front)tag.rotation.y=pi
 }
 block(body,dark,0,.214,0,1.68,.12,4.25,.05)
 for(const s of [-1,1]){
  block(body,graphite,.933*s,.19,0,.075,.085,2.095,.032)
  line(body,metal,[[.97*s,.228,-1],[.972*s,.222,-.4],[.969*s,.24,.6],[.977*s,.269,1]],.009)
  for(const z of [-axle,axle]){
   const lip=[]
   for(let j=0;j<=36;j++){
    const a=j*pi/36
    lip.push([s*((z<0?1.026:1.013)-.035*Math.cos(a)**2),radius+.401*Math.sin(a),z+.401*Math.cos(a)])
   }
   line(body,graphite,lip,.012,36)
   const liner=disk(body,dark,.835*s,radius,z,.36,.056)
   liner.rotation.set(0,0,pi/2)
  }
  for(const z of [-.24,.907,-.99]){
   const x=Math.abs(z)>.7?.982:.959
   line(body,graphite,[[x*s,.841,z],[x*s,.76,z],[s*(x-.018),.621,z-.02],[s*(x-.04),.388,z-.038],[s*(x-.054),.231,z-.045]],.0055)
  }
  for(const z of [-.759,.023]){
   block(body,dark,.96*s,.737,z,.016,.039,.178,.008)
   block(body,metal,.971*s,.742,z,.01,.021,.151,.005)
  }
 }
}

function greenhouse(body){
 // The roof, windscreen and side windows meet at a common curved cant rail.
 const path=new T.CatmullRomCurve3([
  [-1.948,.741,.974],[-1.63,.72,1.107],[-1.1,.692,1.35],[-.76,.684,1.438],
  [-.28,.68,1.476],[.164,.693,1.448],[.393,.706,1.375],[.883,.754,1.097],[1.249,.823,.903]
 ].map(([z,w,y])=>new V(w,y,z)))
 const samples=path.getPoints(64)
 const roof=[],sides=[[],[]]
 for(const {x:w,y:h,z} of samples){
  const row=[]
  for(let j=-10;j<=10;j++)row.push([w*j/10,h-.038*(j/10)**2,z])
  roof.push(row)
  sides.forEach((rows,i)=>{
   const s=i===0?-1:1
   const y=.928-z*.034
   rows.push([[s*w,h-.038,z],[s*(w+.019),h-.066,z],[s*.855,y+.018,z],[s*.875,y-.044,z]])
  })
 }
 loft(body,glass,roof)
 loft(body,paint,roof.slice(24,40).map(row=>row.map(([x,y,z])=>[x,y+.006,z])))
 sides.forEach((rows,i)=>{
  const s=i===0?-1:1
  loft(body,glass,s>0?rows:rows.map(r=>r.slice().reverse()))
  line(body,paint,rows.map(r=>r[0]),.035,48)
  line(body,dark,rows.slice(3,-2).map(r=>r[1]),.013,44)
  line(body,graphite,rows.map(r=>r[2]),.022,40)
  line(body,metal,rows.map(r=>[r[2][0]+.017*s,r[2][1]-.009,r[2][2]]),.008,40)
  for(const [start,end] of [[0,18],[29,32],[50,64]]){
   const panel=rows.slice(start,end+1).map(r=>r.map(([x,y,z])=>[x+.009*s,y,z]))
   loft(body,start===29?graphite:paint,s>0?panel:panel.map(r=>r.reverse()))
  }
  line(body,graphite,[[.82*s,.962,.789],[.955*s,1.01,.735],[1.054*s,1.026,.708]],.03)
  const mirror=group(body,1.058*s,1.056,.713)
  mirror.rotation.y=.26*s
  block(mirror,graphite,0,0,0,.216,.094,.14,.046)
  block(mirror,paint,0,.026,.008,.22,.067,.139,.033)
  block(mirror,silver,0,-.003,-.068,.168,.062,.012,.006)
  block(mirror,whiteLED,0,.008,.079,.161,.009,.008)
 })
}

// Build one wheel in local XY, then share its buffers at all four hubs.
function alloy(){
 const wheel=new T.Group()
 const tire=new T.LatheGeometry([
  [.242,-.10],[.306,-.114],[.344,-.11],[.361,-.087],[radius,-.058],
  [radius,.058],[.361,.087],[.349,.109],[.317,.118],[.281,.115],[.247,.108],[.231,.092]
 ].map(p=>new T.Vector2(...p)),56)
 mesh(wheel,tire,rubber,0,0,0).rotation.x=pi/2
 for(const [r,t,mat,z] of [[.314,.003,graphite,.117],[.271,.004,dark,.112],[.254,.009,metal,.11],[.224,.009,dark,.102]]){
  mesh(wheel,new T.TorusGeometry(r,t,6,52),mat,0,0,z)
 }
 disk(wheel,dark,0,0,.012,.247,.06)
 disk(wheel,silver,0,0,.048,.194,.014)
 for(let j=0;j<10;j++){
  const a=j*pi/5
  const part=group(wheel)
  part.rotation.z=a
  block(part,graphite,0,.146,.096,.046,.208,.022).rotation.z=-.15
  block(part,metal,-.013,.15,.111,.019,.206,.009).rotation.z=-.15
  if(j%2===0)block(part,metal,-.046,.178,.11,.013,.148,.008).rotation.z=.271
  while(part.children.length)wheel.attach(part.children[0])
  wheel.remove(part)
 }
 disk(wheel,graphite,0,0,.117,.069,.021)
 disk(wheel,metal,0,0,.131,.037,.012)
 disk(wheel,dark,0,0,.138,.027,.008)
 batch(wheel)
 return wheel
}
export function carModel(parent){
 const car=group(parent),body=group(car)
 const wheels=[],template=alloy()
 shadow(car,0,.018,0,3.22,6.67,.87)
 shadow(car,0,.019,0,2.53,5.37,.86)
 coachwork(body)
 greenhouse(body)
 const lights=[]
 for(const s of [-1,1]){
  for(const z of [-axle,axle]){
   const hub=group(car,s*.89,radius,z)
   const wheel=template.clone()
   hub.add(wheel)
   block(hub,cobalt,.148*s,.008,.068,.059,.189,.035,.015)
   wheels.push({wheel,hub,s,z})
   shadow(car,.903*s,.014,z,.72,1.04,.96)
  }
  lights.push(glow(body,.59*s,.636,2.32,.79,.23,0x8ed8ff,.3))
  lights.push(glow(body,.634*s,.74,-2.349,.81,.26,0xff1231,.4))
 }
 batch(body)
 return (drive,stage,pitch,ignition,cut)=>{
  const travel=drive*7.85,turn=Math.max(0,travel-4.48)
  car.position.set(.075*turn**2,0,-.11+travel)
  car.rotation.y=Math.atan(.15*turn)
  body.rotation.x=pitch
  body.position.y=-Math.abs(pitch)*.23
  lights.forEach((light,i)=>{
   const z=light.position.z+car.position.z
   const intensity=i%2?(stage==='enter'?.9:.29):.18+ignition*.78
   light.material.opacity=intensity*smooth((z-cut+.1)/.46)*smooth((3.86-z)/.38)
  })
  for(const {wheel,hub,s,z} of wheels){
   hub.rotation.y=s*pi/2+(z>0?.32*smooth((travel-3.65)/1.5):0)
   wheel.rotation.z=s*travel/radius
  }
 }
}

export {paint as carFinish}
