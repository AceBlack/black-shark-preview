import * as T from './vendor/three.module.js'
import {pi,smooth,group,surface,solid,graphite,white,metal,mesh,block,disk,bitmap,studio,print,shadow,glow,batch} from './parking-studio.js'
import {barrier} from './parking-model.js'
import {carModel,carFinish} from './parking-car.js'
import {adaptiveDensity} from './density.js'

const lime=0xbeff64,blue=0x2048ff
const colorways=[lime,0x74eeff,lime,0xffcd76]

function buildDeck(scene,signal){
 const deck=group(scene)
 const concrete=surface(0xb0bcda,.19,.55),pavement=surface(0x505b78,.29,.47)
 const stripe=surface(0x344cff,.2,.4),light=solid(0xecfcff)
 shadow(deck,0,-.66,.45,15.1,11.84,.5)
 shadow(deck,0,-.46,.45,13,10.95,.55)
 block(deck,graphite,0,-.245,.42,10.48,.27,8.46,.108)
 block(deck,pavement,0,-.094,.42,10.57,.18,8.56,.076)
 block(deck,concrete,0,1.425,-3.64,10.5,2.86,.35,.059)
 block(deck,stripe,0,1.06,-3.451,10.5,.51,.055)
 block(deck,graphite,0,.156,-3.448,10.5,.317,.066)
 block(deck,white,0,2.871,-3.64,10.52,.055,.36,.019)
 for(const y of [2.34,2.55]){
  block(deck,metal,0,y,-3.34,10.42,.09,.105,.044)
  for(let i=-4;i<=4;i+=2)block(deck,graphite,i,y,-3.335,.073,.13,.151,.021)
 }
 for(const x of [-4.98,-1.665,1.665,4.98]){
  block(deck,concrete,x,1.528,-3.047,.451,3.064,.635,.044)
  block(deck,stripe,x,1.061,-3.047,.458,.527,.649,.017)
  block(deck,graphite,x,.25,-3.043,.479,.51,.68,.028)
  for(let i=0;i<3;i++)block(deck,metal,x,.127+.13*i,-2.699,.383,.034,.02)
  block(deck,white,x,.002,-.092,.053,.01,5.668)
 }
 for(const [i,x] of [-3.33,0,3.33].entries()){
  print(deck,'A1'+(7+i),x,1.798,-3.409,2.22,.755,'#122049',117)
  const id=print(deck,'A1'+(7+i),x,.012,3.329,1.93,.548,'#fff',119)
  id.rotation.x=-pi/2
  for(const s of [-1,1]){
   block(deck,graphite,x+.655*s,.07,-1.961,.78,.14,.17,.019)
   block(deck,white,x+.655*s,.145,-1.961,.39,.013,.16)
  }
  block(deck,graphite,x,2.815,-3.246,2.41,.169,.352,.028)
  block(deck,light,x,2.777,-3.053,2.2,.074,.04)
  glow(deck,x,2.775,-3,3.3,.49,0xb9e2ff,.55)
  shadow(deck,x,.005,-2.844,4.72,2.3,.39)
 }
 for(let i=-6;i<=6;i++)block(deck,concrete,i*.775,.001,4.08,.48,.008,.045)
 for(const s of [-1,1]){
  block(deck,signal,1.455*s,.009,-.037,.058,.012,5.46)
  block(deck,signal,1.25*s,.009,2.676,.46,.012,.059)
  block(deck,signal,1.25*s,.009,-2.75,.46,.012,.059)
 }
 block(deck,signal,0,1.055,-3.404,2.886,.17,.034)
 batch(deck)
 const tile=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.16})
 const zone=mesh(deck,new T.PlaneGeometry(2.86,5.46),tile,0,.001,-.036)
 zone.rotation.x=-pi/2
 const waves=[0,1,2].map(()=>{
  const pulse=group(deck)
  for(const s of [-1,1])block(pulse,signal,s*.25,.007,0,.597,.012,.083).rotation.y=-s*.554
  batch(pulse)
  return pulse
 })
 return (time,progress)=>{
  tile.color.copy(signal.color)
  tile.opacity=.13+Math.sin(time*2)*.035
  waves.forEach((node,i)=>{
   node.position.z=1.57-i*.68-(time*.56%1)*.68
   node.scale.setScalar(progress*smooth((node.position.z+.48)*2)*smooth((1.615-node.position.z)*2))
  })
 }
}

// Outer bays reuse the visitor's buffers, with their own paint finishes.
function vehicles(scene){
 const car=group(scene)
 const drive=carModel(car)
 drive(0,'due',0,0,-6)
 for(const s of [-1,1]){
  const neighbor=car.clone()
  neighbor.position.x=s*3.33
  const paint=surface(s===1?0x314065:0xdee4f4,.64,.25)
  neighbor.traverse(node=>{if(node.material===carFinish)node.material=paint})
  scene.add(neighbor)
 }
 const finish=carFinish.clone()
 const plane=new T.Plane(new T.Vector3(0,0,-1),4.671)
 const replacements=new Map()
 car.traverse(obj=>{
  if(!obj.material)return
  const mat=obj.material
  if(!replacements.has(mat)){
   const copy=mat===carFinish?finish:mat.clone()
   copy.clippingPlanes=[plane]
   copy.clipShadows=true
   replacements.set(mat,copy)
  }
  obj.material=replacements.get(mat)
 })
 const gate=barrier(scene)
 return (progress,owner,step)=>{
  const travel=smooth((progress-.212)/.58)
  const lift=smooth(progress/.21)-smooth((progress-.795)/.205)
  car.visible=progress>.21
  finish.color.set(owner?blue:0xb5c5da)
  drive(1-travel,step===2?'depart':'enter',0,lift,-6)
  const display=step===1?(progress<1?'enter':'meter'):step===3?'secure':step===2&&progress>0?'paid':'free'
  gate(lift,display,lift)
 }
}
function beacon(scene,signal){
 const mark=group(scene,0,2.37,.336)
 const face=bitmap(256,256,()=>{})
 const label=new T.MeshBasicMaterial({map:face,transparent:true,depthWrite:false})
 const edge=surface(0xbfcdfa,.89,.23)
 disk(mark,edge,0,0,0,.622,.18,64)
 disk(mark,signal,0,0,.092,.568,.035,64)
 mesh(mark,new T.PlaneGeometry(.92,.92),label,0,0,.112)
 const cone=mesh(mark,new T.ConeGeometry(.145,.23,4),signal,0,-.704,0)
 cone.rotation.z=pi
 const aura=glow(mark,0,0,-.1,2.25,2.25,lime,.58)
 let old=-1
 return (step,scale,time,camera)=>{
  if(old!==step){
   old=step
   const c=face.image.getContext('2d')
   c.clearRect(0,0,256,256)
   c.strokeStyle=c.fillStyle='#101938'
   c.lineWidth=15;c.lineJoin='round';c.lineCap='round'
   c.beginPath()
   if(step===3){
    c.moveTo(28,118);c.lineTo(128,35);c.lineTo(228,118)
    c.moveTo(57,100);c.lineTo(57,214);c.lineTo(199,214);c.lineTo(199,100)
    c.moveTo(128,214);c.lineTo(128,154);c.stroke()
   }else if(step===1){
    c.arc(128,128,89,0,2*pi);c.moveTo(128,68);c.lineTo(128,128);c.lineTo(173,150);c.stroke()
   }else{
    c.font='bold 228px Arial';c.textAlign='center';c.textBaseline='middle'
    c.fillText(step===0?'P':'¥',128,139)
   }
   face.needsUpdate=true
  }
  mark.quaternion.copy(camera.quaternion)
  mark.position.y=2.52+.089*Math.sin(time*2.22)
  mark.scale.setScalar(scale)
  aura.material.color.copy(signal.color)
 }
}
export function createGarage(root,playing){
 const canvas=root.querySelector('canvas')
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.localClippingEnabled=true
 const scene=new T.Scene()
 scene.environment=studio()
 const camera=new T.OrthographicCamera(-8,8,6,-6,.1,60)
 const sky=new T.HemisphereLight(0xeef3ff,0x7d88ff,1.06)
 const key=new T.DirectionalLight(0xfff4ef,1.59)
 key.position.set(5,8,5)
 const rim=new T.DirectionalLight(0x8ae5ff,.96)
 rim.position.set(-6,5,-3)
 scene.add(sky,key,rim)
 const signal=solid(lime),tint=new T.Color(lime)
 const deck=buildDeck(scene,signal),cars=vehicles(scene),symbol=beacon(scene,signal)
 const sample=adaptiveDensity()
 let step=0,arrival=0,elapsed=0,progress=0,owner=false,visible=false,frame=0,last=0,time=0
 let yaw=.61,drag=null,offset=0,hover=0,night=0
 const wake=()=>{if(visible&&!frame&&!document.hidden)frame=requestAnimationFrame(render)}
 function render(now){
  frame=0
  if(!visible||document.hidden||document.querySelector('dialog[open]')||renderer.getContext().isContextLost())return
  const motion=playing(),dt=Math.max(0,Math.min((now-last)/1000,.068))
  last=now
  const density=Math.min(1.8,Math.max(1.15,devicePixelRatio),1350/root.clientWidth)*sample(now)
  const w=Math.round(root.clientWidth*density),h=Math.round(root.clientHeight*density)
  if(!w||!h)return
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
  time+=motion?dt:0
  arrival=motion?Math.min(1,arrival+dt*.85):1
  elapsed+=motion?dt:2
  const occupied=step===1||step===3
  // If a visitor and owner are selected consecutively, let the first
  // vehicle clear the entrance before the other one reverses in.
  if(progress===0||!motion)owner=step===3
  const target=occupied&&owner===(step===3)?1:0
  progress=motion?T.MathUtils.clamp(target,progress-dt/1.84,progress+dt/1.84):target
  const approach=motion?1-Math.exp(-dt*5):1
  night+=(Number(step===3)-night)*approach
  signal.color.lerp(tint.set(colorways[step]),approach)
  sky.intensity=1.06-.72*night
  key.intensity=1.59-1.45*night
  rim.intensity=.96+.45*night
  yaw+=([.61,.418,.718,.46][step]+offset+hover-yaw)*approach
  const reveal=1-smooth(arrival)
  const azimuth=yaw+.039*Math.sin(time*.52)+.33*reveal
  const elevation=.542+.055*Math.sin(time*.37)+.056*night+.29*reveal
  const span=Math.max(14.75,11.43*w/h)*(1+.19*reveal)
  camera.left=-span/2;camera.right=span/2
  camera.top=span*h/w/2;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  camera.position.set(Math.sin(azimuth)*Math.cos(elevation)*21,Math.sin(elevation)*21+1.02,Math.cos(azimuth)*Math.cos(elevation)*21+.31)
  camera.lookAt(0,1.02,.31)
  deck(time,1-smooth(progress*2))
  cars(progress,owner,step)
  symbol(step,smooth(elapsed/.46),time,camera)
  renderer.render(scene,camera)
  root.classList.add('ready')
  if(motion)wake()
 }
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  canvas.setPointerCapture(e.pointerId);drag=e.clientX
 }
 canvas.onpointermove=e=>{
  if(!e.isPrimary)return
  if(drag!==null){
   offset=T.MathUtils.clamp(offset+(e.clientX-drag)*.006,-1.36,.45)
   drag=e.clientX
  }else if(e.pointerType==='mouse'&&playing())hover=(e.offsetX/canvas.clientWidth-.5)*.26
  wake()
 }
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.onpointerleave=()=>{hover=0}
 canvas.ondblclick=()=>{offset=hover=0;wake()}
 canvas.addEventListener('webglcontextlost',()=>root.classList.remove('ready'))
 canvas.addEventListener('webglcontextrestored',wake)
 document.addEventListener('close',wake,true)
 new ResizeObserver(wake).observe(root)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(root)
 return {wake,select(index){
  if(index!==step){step=index;elapsed=0;offset=0}
  wake()
 }}
}
