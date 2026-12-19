import {adaptiveDensity} from './density.js'
import * as T from './vendor/three.module.js'

function keyGeometry(width){
 const shape=new T.Shape()
 const r=.16,x=width/2-r,y=.47-r
 shape.moveTo(-x,-y-r)
 shape.lineTo(x,-y-r)
 shape.absarc(x,-y,r,-Math.PI/2,0)
 shape.lineTo(x+r,y)
 shape.absarc(x,y,r,0,Math.PI/2)
 shape.lineTo(-x,y+r)
 shape.absarc(-x,y,r,Math.PI/2,Math.PI)
 shape.lineTo(-x-r,-y)
 shape.absarc(-x,-y,r,Math.PI,Math.PI*1.5)
 const geo=new T.ExtrudeGeometry(shape,{depth:.41,bevelSize:.065,bevelThickness:.08,bevelSegments:8,curveSegments:10})
 geo.center()
 // Taper the sides toward the typing surface.
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const z=pos.getZ(i)
  pos.setXY(i,pos.getX(i)*(1-(z+.285)*.19/width),pos.getY(i)*(1-(z+.285)*.19))
 }
 geo.computeVertexNormals()
 return geo
}
function legend(text,light,wide){
 const bitmap=document.createElement('canvas')
 bitmap.height=256;bitmap.width=wide?560:256
 const ctx=bitmap.getContext('2d')
 ctx.fillStyle=light?'#ffffff':'#161821'
 ctx.font=(wide?'bold 114px':'bold 138px')+' Arial, sans-serif'
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText(text,bitmap.width/2,133)
 const map=new T.CanvasTexture(bitmap)
 map.anisotropy=4
 map.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.PlaneGeometry(wide?1.72:.76,.76),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
}
export function keyboard(host,playing){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const world=new T.Scene(),group=new T.Group(),camera=new T.PerspectiveCamera(30,1,.1,50)
 camera.position.z=9
 world.add(group,new T.HemisphereLight(0xffffff,0xa5a9d5,1.65))
 const sun=new T.DirectionalLight(0xfff9f4,2.25)
 sun.position.set(-3,6,7)
 world.add(sun)
 const rim=new T.DirectionalLight(0x9fbbff,2.4)
 rim.position.set(4,1,-2)
 world.add(rim)
 const shapes=[keyGeometry(.94),keyGeometry(2.09)]
 const paints=[0xedeef5,0x20212b,0x1236fc].map(color=>new T.MeshStandardMaterial({color,roughness:.36,metalness:.09}))
 const keys=[]
 const shadow=document.createElement('canvas')
 shadow.width=shadow.height=128
 const ctx=shadow.getContext('2d'),fade=ctx.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'#090d3dc0');fade.addColorStop(.45,'#0b0e404f');fade.addColorStop(1,'#090d3d00')
 ctx.fillStyle=fade;ctx.fillRect(0,0,128,128)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false})
 const shadowGeo=new T.PlaneGeometry(2.25,2.25)
 const layout=[[-1,1,'esc',1],[0,1,'{'],[1,1,'}'],[-1,0,'⌘'],[0,0,'</>',2],[1,0,'+'],[-1,-1,'⇧',1],[.5,-1,'return  ↵',2,1]]
 layout.forEach(([x,y,text,color=0,wide=0],i)=>{
  const key=new T.Mesh(shapes[wide],paints[color])
  const label=legend(text,color,wide)
  label.position.z=.287
  key.add(label)
  const contact=new T.Mesh(shadowGeo,shade)
  contact.position.set(x*1.15+.1,y*1.15-.12,-.37)
  if(wide)contact.scale.x=1.5
  group.add(contact,key)
  keys.push({key,x,y,i,press:0,speed:0,contact})
 })
 const pointer=new T.Vector2(4,4),ray=new T.Raycaster()
 let frame=0,last=0,time=0,dx=0,dy=0,p=0,visible=true,hovered
 const density=adaptiveDensity()
 const targets=keys.map(k=>k.key)
 let quality=1,dirty=true
 function resize(){
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  const ratio=Math.min(devicePixelRatio,1.7*quality)
  const canvas=renderer.domElement
  if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setDrawingBufferSize(w,h,ratio)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function draw(now){
  frame=0
  if(!visible||document.hidden||document.querySelector('dialog').open){last=0;return}
  const live=playing(),dt=last?Math.min(.05,(now-last)*.001):0
  const factor=density(now)
  if(dirty||factor!==quality){dirty=false;quality=factor;resize()}
  last=live?now:0
  time+=dt
  const gain=1-Math.exp(-dt*6),inside=Math.abs(pointer.x)<=1
  dx+=((inside?pointer.x:0)-dx)*gain
  dy+=((inside?pointer.y:0)-dy)*gain
  const spread=live?Math.sin(p*Math.PI):0
  group.scale.setScalar(Math.min(1,camera.aspect)*(.935-spread*.14))
  group.rotation.set(-.59+.13*dy+.07*Math.sin(time*.74)-spread*.18,-.28+.22*dx+spread*.62,.31+.055*Math.cos(time*.83)-spread*.53)
  group.position.y=.055*Math.sin(time*1.22)
  if(inside&&live)ray.setFromCamera(pointer,camera)
  const hit=inside&&live?ray.intersectObjects(targets,false)[0]?.object:null
  if(hit!==hovered){
   hovered=hit
   if(hit){
    const k=keys.find(item=>item.key===hit)
    k.speed=Math.min(k.speed,-2.2)
   }
  }
  for(const k of keys){
   const {key,x,y,i,contact}=k
   const wave=Math.sin(time*1.4+i*1.72)
   const z=(i===4?.31:.05)+wave*.046+spread*(.15+.36*Math.sin(i*2+p*7))
   for(let rest=dt;rest>0;rest-=1/120){
    const h=Math.min(rest,1/120)
    k.speed+=((-Number(hit===key)*.12-k.press)*180-k.speed*16)*h
    k.press+=k.speed*h
   }
   key.position.set(x*(1.15+.27*spread),y*(1.15+.27*spread),z+k.press)
   contact.position.x=key.position.x+.09
   contact.position.y=key.position.y-.1
   key.rotation.set(spread*.23*Math.cos(i),spread*.21*Math.sin(i),spread*.16*Math.cos(i*3))
  }
  renderer.render(world,camera)
  if(live)request()
 }
 function point(e){
  if(!e.isPrimary)return
  const rect=host.getBoundingClientRect()
  pointer.set((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height)
 }
 host.addEventListener('pointermove',point)
 host.addEventListener('pointerdown',e=>{
  point(e)
  if(!playing()||!e.isPrimary||e.button!==0)return
  ray.setFromCamera(pointer,camera)
  const hit=ray.intersectObjects(targets,false)[0]?.object
  if(hit)keys.find(k=>k.key===hit).speed=-4
 })
 function reset(){pointer.set(4,4);hovered=null}
 for(const event of ['pointerleave','pointercancel','lostpointercapture'])host.addEventListener(event,reset)
 host.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')reset()})
 addEventListener('blur',reset)
 new ResizeObserver(()=>{dirty=true;request()}).observe(host)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;request()}).observe(host)
 for(const node of [document.body,document.querySelector('dialog')])new MutationObserver(request).observe(node,{attributes:true,attributeFilter:['class','open']})
 document.addEventListener('visibilitychange',request)
 host.replaceChildren(renderer.domElement)
 request()
 return {update(value){p=value;request()}}
}
