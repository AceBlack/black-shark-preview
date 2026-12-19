import * as T from './vendor/three.module.js'
import {adaptiveDensity} from './density.js'

const ice=0xdbe6ff,white=0xffffff,glass=0x4871ec,blue=0x1c38ed,ink=0x142672,lime=0xc5ff45
const V=T.Vector3
function slab(w,d,r){
 const s=new T.Shape(),x=w/2-r,y=d/2-r
 s.moveTo(-x,-d/2)
 s.absarc(x,-y,r,-Math.PI/2,0)
 s.absarc(x,y,r,0,Math.PI/2)
 s.absarc(-x,y,r,Math.PI/2,Math.PI)
 s.absarc(-x,-y,r,Math.PI,Math.PI*1.5)
 const g=new T.ExtrudeGeometry(s,{depth:.12,bevelThickness:.04,bevelSize:.04,bevelSegments:3,curveSegments:5})
 g.center()
 g.rotateX(-Math.PI/2)
 return g
}
function label(text){
 const bitmap=document.createElement('canvas')
 bitmap.width=192;bitmap.height=96
 const ctx=bitmap.getContext('2d')
 ctx.fillStyle='#0c1955'
 ctx.beginPath();ctx.roundRect(2,2,188,92,36);ctx.fill()
 ctx.strokeStyle='#aecaff';ctx.lineWidth=3;ctx.stroke()
 ctx.fillStyle='white';ctx.font='bold 60px Arial';ctx.textBaseline='middle';ctx.textAlign='center'
 ctx.fillText(text,96,52)
 const map=new T.CanvasTexture(bitmap)
 map.colorSpace=T.SRGBColorSpace
 const sprite=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false}))
 sprite.scale.set(1.32,.66,1)
 sprite.renderOrder=10
 return sprite
}
function roofSign(text,x,y,z,width,color){
 const bitmap=document.createElement('canvas')
 bitmap.width=384;bitmap.height=112
 const c=bitmap.getContext('2d')
 c.fillStyle=color;c.fillRect(0,0,384,112)
 c.fillStyle='#fff';c.font='bold 77px Arial';c.textAlign='center';c.textBaseline='middle'
 c.fillText(text,192,60)
 const map=new T.CanvasTexture(bitmap)
 map.colorSpace=T.SRGBColorSpace
 const plane=new T.Mesh(new T.PlaneGeometry(width,width*112/384),new T.MeshBasicMaterial({map}))
 plane.rotation.x=-Math.PI/2
 plane.position.set(x,y,z)
 return plane
}
function architecture(){
 const box=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,1)
 const deck=slab(10,6.4,.48)
 const finish=new T.MeshStandardMaterial({roughness:.42,metalness:.09})
 const temp=new T.Object3D()
 return [0,1,2].map(i=>{
  const group=new T.Group(),blocks=[],leaves=[]
  const add=(x,y,z,w,h,d,c,angle=0)=>blocks.push([x,y,z,w,h,d,c,angle])
  const base=new T.Mesh(deck,new T.MeshStandardMaterial({color:i===0?0x415198:0xbdcef6}))
  base.position.y=-.1
  group.add(base)
  const trim=new T.Mesh(deck,new T.MeshStandardMaterial({color:i?0x3355d1:0x132977}))
  trim.position.y=-.205
  trim.scale.set(.987,.47,.985)
  group.add(trim)
  const marker=label(['B1','1F','2F'][i])
  marker.position.set(-4.46,.22,2.96)
  group.add(marker)
  // Recessed fascia, shop windows, mullions and illuminated cornices.
  function shop(x,z,w,d,h,c,sign){
   add(x,.032,z,w+.12,.064,d+.12,0x7485bc)
   add(x,h/2,z,w-.08,h,d-.08,c)
   add(x,h+.045,z,w,.1,d,white)
   add(x,h+.113,z,w-.15,.04,d-.15,ice)
   add(x,.15,z,w,.12,d,ink)
   for(const side of [-1,1]){
    for(let j=0;j<Math.ceil(w/.47);j++){
     add(x-w/2+.09+j*.47,h/2, z+side*(d/2-.02),.038,h,.06,ice)
    }
    add(x+side*(w/2-.02),h/2,z,.055,h,.07,ice)
   }
   add(x,h*.76,z+Math.sign(-z)*d/2,w*.47,.14,.07,sign)
   if(w>2 && !(i===2 && x>0) && !(i===1 && x<0)){
    add(x-.42,h+.19,z,.8,.14,.55,white)
    for(let j=0;j<4;j++)add(x-.66+j*.15,h+.27,z,.062,.025,.4,0x8c9bc1)
   }
  }
  function tree(x,z,k=1){
   add(x,.1,z,.46,.18,.46,white)
   add(x,.35,z,.08,.58,.08,ink)
   leaves.push([x,.69*k,z,.29*k,.39*k,.29*k,0x14ac99])
   leaves.push([x+.12,.81*k,z-.04,.2*k,.25*k,.22*k,0x86e8ad])
  }
  if(!i){
   for(const side of [-1,1]){
    for(let j=-4;j<=4;j++)add(j*1.1,.015,side*2,.035,.03,1.95,white)
    for(let j=0;j<8;j++){
     const x=(j-3.5)*1.1,z=side*2
     const start=side===1&&j===1
     if(start){
      add(x,.03,z,1.02,.05,1.95,blue)
      add(x-.46,.18,1,.09,.36,.09,0xff8c25)
      add(x,.32,1,.93,.058,.06,lime)
     }
     if(!start&&(j+(side===1?0:1))%3===0)continue
     const c=start?lime:[white,glass,0xff6d52,ice][j%4]
     add(x,.20,z,.73,.27,1.55,c)
     add(x,.38,z,.64,.17,.94,ink)
     add(x,.48,z,.61,.07,.69,c)
     for(const m of [-1,1])add(x+m*.24,.21,z+.78,.17,.085,.04,white)
    }
   }
   for(let j=-7;j<=7;j++)add(j*.6,.018,0,.3,.01,.035,white)
  }else{
   shop(-3.2,-1.92,2.94,1.94,.84,glass,white)
   shop(-.53,-2.04,1.98,1.69,.81,0x294aad,0xff965d)
   shop(2.65,-1.95,3.66,1.86,i===2?1.03:.82,blue,lime)
   shop(-3.48,1.9,2.19,1.92,.78,0x668df6,white)
   shop(3.14,1.97,2.81,1.73,.78,i===2?glass:ink,0xffbb5a)
   if(i===2){
    group.add(roofSign('CINEMA',2.65,1.171,-1.95,2.72,'#1932c9'))
    group.add(roofSign('BOOKS',3.14,.923,1.97,2.03,'#17265b'))
    // Glazed roof over the upper gallery.
    for(let j=0;j<6;j++){
     const h=.15+.14*Math.sin(Math.PI*j/5)
     add(-4.19+j*.392,1+h/2,-1.92,.365,h,1.28,0x6aaeff)
    }
    for(let j=0;j<5;j++)tree(-1.8+j*.74,2.52,.75+.19*(j%2))
    add(-.36,.07,2.52,3.8,.12,.65,0x5497a2)
   }else{
    group.add(roofSign('CAFÉ',-3.2,.984,-1.92,1.92,'#eb6332'))
    for(let j=0;j<5;j++)add(-4.33+j*.565,.68,-.78,.53,.075,.4,j%2?white:0xff7e44)
    for(let j=0;j<3;j++){
     add(-1.36+j*1.06,.24,2.47,.54,.07,.44,0xffba78)
     add(-1.36+j*1.06,.13,2.47,.09,.25,.09,ink)
     for(const dx of [-.37,.37])add(-1.36+j*1.06+dx,.1,2.47,.18,.2,.23,glass)
    }
   }
   // Central stair and twin hand rails.
   for(let j=0;j<12;j++)add(-1.57+j*.156,.06+j*.033,1.45,.16,.1+j*.066,.68,white)
   for(const z of [1.09,1.82])add(-.72,.62,z,2.04,.07,.065,blue,.4)
   for(const x of [-4.18,4.18])tree(x,.05)
  }
  // Lift bank set back from the central walkway.
  add(0,.43,-.59,1.08,.86,.64,ink)
  add(0,.9,-.59,1.15,.1,.73,white)
  for(const x of [-.19,.19])add(x,.36,-.26,.34,.68,.035,ice)
  add(0,.78,-.25,.29,.056,.04,lime)
  for(const [geometry,list] of [[box,blocks],[sphere,leaves]]){
   if(!list.length)continue
   const instances=new T.InstancedMesh(geometry,finish,list.length)
   list.forEach(([x,y,z,w,h,d,c,a=0],n)=>{
    temp.position.set(x,y,z);temp.rotation.z=a;temp.scale.set(w,h,d);temp.updateMatrix()
    instances.setMatrixAt(n,temp.matrix)
    instances.setColorAt(n,new T.Color(c))
   })
   group.add(instances)
  }
  return group
 })
}

export function mall(root,playing){
 const canvas=root.querySelector('canvas')
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-7,7,7,-7,.1,90)
 const world=new T.Group(),floors=architecture()
 world.add(...floors)
 scene.add(world,new T.HemisphereLight(0xfaffff,0x95a5ff,1.85))
 const key=new T.DirectionalLight(0xfffaff,2.15)
 key.position.set(2,9,4)
 scene.add(key)
 const blueLight=new T.DirectionalLight(0x7389ff,1.5)
 blueLight.position.set(-4,4,-6)
 scene.add(blueLight)
 const markerGeometry=new T.SphereGeometry(1,16,10)
 const segmentGeometry=new T.CylinderGeometry(1,1,1,10)
 const material=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthTest:false,depthWrite:false})
 const edge=material(0x0a2465,.83),trail=material(lime),head=material(white)
 function part(g,m,order){
  const node=new T.Mesh(g,m)
  node.renderOrder=order
  world.add(node)
  return node
 }
 const segments=Array.from({length:6},()=>[part(segmentGeometry,edge,1),part(segmentGeometry,trail,2)])
 const pins=[part(markerGeometry,trail,3),part(markerGeometry,trail,3)]
 const cursor=part(markerGeometry,head,4)
 const signal=part(markerGeometry,material(0xd8ff68,.32),5)
 const posts=Array.from({length:4},()=>new T.Mesh(new T.CylinderGeometry(.092,.105,1,10),new T.MeshStandardMaterial({color:ice})))
 world.add(...posts)
 cursor.scale.setScalar(.148)
 const up=new V(0,1,0),delta=new V()
 const points=Array.from({length:7},()=>new V())
 let route=[],view='split',width=0,height=0,dirty=true,visible=false,frame=0,last=0
 let yaw=-.62,goal=yaw,tilt=.49,angle=tilt,drag=null,drift=0,progress=0,time=0,zoom=1
 const density=adaptiveDensity()
 let transition=0
 const startHeights=[-1.37,0,1.37]
 const endHeights=[...startHeights]
 floors.forEach((floor,i)=>floor.position.y=startHeights[i])
 const ease=x=>x*x*(3-2*x)
 const clamp=x=>Math.min(1,Math.max(0,x))
 function update({destination,back,view:mode,replay}){
  if(view!==mode||!route.length){
   transition=0
   floors.forEach((floor,i)=>{
    startHeights[i]=floor.position.y
    endHeights[i]=typeof mode==='number'?(i-mode)*13:(i-1)*(mode==='split'?3.45:1.37)
   })
  }
  view=mode
  const [f,x,z]=[[1,-3.2,-.57],[2,3.1,.89],[2,2.65,-.81]][destination]
  route=[[0,-2.75,2],[0,-2.75,0],[0,0,0],[f,0,0],[f,x,0],[f,x,z]]
  if(typeof mode==='number'){
   if(mode===1&&f===2)route=[[1,0,0]]
   else route=route.filter(pt=>pt[0]===mode)
  }
  if(back)route.reverse()
  if(replay)progress=0
  wake()
 }
 function line(node,a,b,length,r){
  delta.subVectors(b,a)
  node.position.copy(a).addScaledVector(delta,length*.5)
  node.scale.set(r,delta.length()*length,r)
  node.quaternion.setFromUnitVectors(up,delta.normalize())
 }
 function drawRoute(){
  for(const [a,b] of segments)a.visible=b.visible=false
  pins.forEach(m=>m.visible=false)
  cursor.visible=signal.visible=false
  if(!route.length)return
  const single=typeof view==='number'
  let total=0
  route.forEach(([i,x,z],j)=>{
   const pt=points[j]
   pt.set(x,floors[i].position.y+.16,z)
   if(j)total+=pt.distanceTo(points[j-1])
  })
  let remaining=Math.min(1,progress)*total
  let travel=(progress>1?(progress-1)%1:progress)*total
  cursor.position.copy(points[0])
  for(let i=1;i<route.length;i++){
   const a=points[i-1],b=points[i],d=b.distanceTo(a)
   const amount=T.MathUtils.clamp(remaining/d,0,1)
   if(amount>0){
    const [outline,fill]=segments[i-1]
    outline.visible=fill.visible=true
    line(outline,a,b,amount,.11)
    line(fill,a,b,amount,.068)
    if(travel>=0)cursor.position.lerpVectors(a,b,Math.min(1,travel/d))
   }
   remaining-=d
   travel-=d
  }
  cursor.visible=signal.visible=true
  signal.position.copy(cursor.position)
  signal.scale.setScalar(.23+.045*Math.sin(8*time))
  pins.forEach((m,i)=>{
   m.visible=true
   m.position.copy(points[i?route.length-1:0])
   m.scale.setScalar((i?.18:.14)+(single?.02:0)+.025*Math.sin(time*4))
  })
 }
 function draw(now){
  frame=0
  if(!visible||document.hidden||renderer.getContext().isContextLost()||document.querySelector('dialog[open]'))return
  const dt=Math.max(0,Math.min(.05,(now-last)/1000))
  last=now
  const moving=playing()&&!document.querySelector('dialog[open]')
  const k=moving?1-Math.exp(-dt*6):1
  if(moving&&!drag)time+=dt
  const scale=Math.min(devicePixelRatio,1.9,1480/root.clientWidth)*density(now)
  if(dirty||width!==Math.round(root.clientWidth*scale)){
   width=Math.round(root.clientWidth*scale)
   height=Math.round(root.clientHeight*scale)
   renderer.setSize(width,height,false)
   dirty=false
  }
  const single=typeof view==='number'
  const split=view==='split'
  transition=moving?Math.min(1.26,transition+dt):1.26
  floors.forEach((floor,i)=>{
   // Top peels away first, with the garage following slightly later.
   const phase=clamp((transition-(split?2-i:i)*.105)/.94)
   const lift=1-Math.pow(1-phase,3)*Math.cos(phase*2.65)
   floor.position.y=T.MathUtils.lerp(startHeights[i],endHeights[i],lift)
   const scale=1-ease(clamp((Math.abs(floor.position.y)-3.55)/5.8))
   floor.scale.setScalar(scale)
   floor.visible=scale>0
  })
  posts.forEach((post,i)=>{
   const h=floors[2].position.y-floors[0].position.y
   post.visible=h<4.4
   post.position.set(i%2?4.67:-4.67,(floors[0].position.y+floors[2].position.y)*.5,i<2?2.81:-2.81)
   post.scale.set(clamp((4.4-h)/1.65),Math.max(.1,h-.28),clamp((4.4-h)/1.65))
  })
  if(moving&&!drag){goal+=drift*dt;drift*=Math.exp(-dt*5)}
  yaw+=(goal-yaw)*k
  angle+=((single?1.03:tilt)-angle)*k
  world.rotation.y=yaw+.075*Math.sin(time*.45)
  camera.position.set(0,28*Math.sin(angle),28*Math.cos(angle))
  camera.lookAt(0,.27,0)
  zoom+=((single?1.05:split?1:1.12)-zoom)*k
  const aspect=width/height
  const span=Math.max(13.55/aspect,13.9)/zoom
  camera.top=span/2;camera.bottom=-span/2
  camera.left=-span*aspect/2;camera.right=-camera.left
  camera.updateProjectionMatrix()
  if(!moving)progress=1
  else if(transition>.42)progress+=dt/(single?1.45:3.1)
  drawRoute()
  renderer.render(scene,camera)
  root.classList.add('loaded')
  if(moving)wake()
 }
 function wake(){if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  canvas.setPointerCapture(e.pointerId)
  drag=[e.clientX,e.clientY,e.timeStamp]
  drift=0
 }
 canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const dx=(e.clientX-drag[0])*.009
  goal+=dx
  if(e.pointerType==='mouse')tilt=T.MathUtils.clamp(tilt+(e.clientY-drag[1])*.004,.22,.88)
  drift=T.MathUtils.clamp(dx*1000/Math.max(8,e.timeStamp-drag[2]),-2,2)
  drag=[e.clientX,e.clientY,e.timeStamp]
  wake()
 }
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.addEventListener('webglcontextlost',()=>{
  root.classList.remove('loaded')
  root.parentElement.querySelector('.floor-tools').hidden=true
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  root.parentElement.querySelector('.floor-tools').hidden=false
  wake()
 })
 new ResizeObserver(()=>{dirty=true;wake()}).observe(root)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(root)
 new MutationObserver(wake).observe(document.body,{attributes:true,attributeFilter:['class']})
 const panels=new MutationObserver(wake)
 for(const panel of document.querySelectorAll('dialog'))panels.observe(panel,{attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',wake)
 return {update,turn(){goal+=Math.PI/2;wake()},reset(){goal=-.62;tilt=.49;drift=0;wake()}}
}
