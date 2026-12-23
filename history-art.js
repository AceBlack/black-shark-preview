import * as T from './vendor/three.module.js'

// A shared studio rig for the machined mark, database, gate, pin and chat bubble.
export function historyArt(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,40)
 camera.position.z=10
 const light={value:0},tau=2*Math.PI
 const palettes=['#bacfff','#1535ff','#051443','#effaff']
 const finishes=palettes.map((color,i)=>new T.ShaderMaterial({
  uniforms:{clock:light,pigment:{value:new T.Color(color).convertLinearToSRGB()},ink:{value:i}},
  vertexShader:`
   varying vec3 normalV,pointV,local;
   void main(){
    local=position;
    vec4 eye=modelViewMatrix*vec4(position,1.);
    pointV=eye.xyz;
    normalV=normalMatrix*normal;
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   varying vec3 normalV,pointV,local;
   uniform float clock,ink;
   uniform vec3 pigment;
   float strip(float x,float width){return 1.-smoothstep(0.,width,abs(x));}
   void main(){
    vec3 n=normalize(normalV+vec3(local.xy*.075,0.));
    vec3 v=normalize(vec3(-pointV.xy*.82,-pointV.z));
    vec3 r=reflect(-v,n);
    float k=sin(clock*.41)*.19;
    float fres=pow(1.-clamp(dot(n,v),0.,1.),2.);
    float band=r.y+r.x*.38+pointV.y*.3+k;
    float top=strip(band-.58,.41)*.65+strip(band-.39,.085)*.32;
    float soft=strip(r.x-.6+r.y*.62+pointV.x*.23-k,.5);
    float side=strip(r.x+r.y*.43+.8,.12);
    float rim=strip(r.y+.8+k,.27);
    float diff=max(0.,dot(n,normalize(vec3(-.55,.72,.4))));
    float lit=clamp(.33+diff*.42+pointV.y*.18+.12*r.y,.05,1.);
    vec3 c=pigment*lit+vec3(.005,.014,.077);
    c+=vec3(.085,.18,.9)*(.14+rim*.76+fres*.65+max(-pointV.y,0.)*.13);
    c+=vec3(.87,.95,1.)*(top+side*.9+soft*.5+fres*.36)*(ink==2.0 ? .42 : 1.0);
    if(ink==1.) c+=vec3(0.,.09,.35);
    if(ink==3.) c=mix(c,vec3(.62,.85,1.),.56);
    gl_FragColor=vec4(c,1.);
   }`
 }))
 const shapes=[]
 function model(ax,ay,az){
  const group=new T.Group()
  group.rotation.set(ax,ay,az)
  const pivot=new T.Group()
  pivot.add(group)
  scene.add(pivot)
  const item={group,pivot,parts:[]}
  shapes.push(item)
  return item
 }
 function piece(item,geo,finish,x=0,y=0,z=0){
  const mesh=new T.Mesh(geo,finishes[finish])
  mesh.position.set(x,y,z)
  item.group.add(mesh)
  item.parts.push({mesh,base:mesh.position.clone()})
  return mesh
 }
 function slab(path,d,r=.035){
  const geometry=new T.ExtrudeGeometry(path,{depth:d,curveSegments:22,bevelThickness:r,bevelSize:r,bevelSegments:5})
  geometry.center()
  return geometry
 }
 function rounded(w,h,r){
  const path=new T.Shape(),x=w/2,y=h/2
  path.moveTo(-x+r,-y)
  path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r)
  path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y)
  path.lineTo(-x+r,y);path.quadraticCurveTo(-x,y,-x,y-r)
  path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y)
  return path
 }
 // Trace the outline used by brand/fin.svg in local coordinates.
 const fin=new T.Shape()
 fin.moveTo(-30,-24)
 fin.bezierCurveTo(-13,-13,1,6,7,27)
 fin.bezierCurveTo(15,21,22,12,25,1)
 fin.lineTo(-7,-18);fin.lineTo(27,-5)
 fin.bezierCurveTo(29,-12,30,-19,30,-27)
 fin.bezierCurveTo(11,-19,-9,-19,-30,-27)
 fin.closePath()
 const wafer=slab(fin,.33,.34).scale(.045,.045,.045)
 const face=slab(fin,2.75,.92).scale(.045,.045,.045)
 function logo(end){
  const body=model(end?-.16:.19,end?-.18:.56,end?-.12:.095)
  const count=end?5:14
  for(let i=0;i<count;i++){
   const outer=!i||i===count-1
   piece(body,outer?face:wafer,outer?(end?1:0):i%3===0?0:1,0,0,(i-(count-1)*.5)*(end?.145:.086))
  }
 }
 logo(false)
 const data=model(.43,-.25,-.34)
 const disc=new T.Shape()
 disc.absarc(0,0,1.06,0,tau)
 const layer=slab(disc,.28,.055),spacer=slab(disc,.052,.014)
 for(let j=-1;j<=1;j++){
  const plate=piece(data,layer,0,0,.70*j,0)
  plate.rotation.x=-Math.PI/2
  for(let i=-1;i<=1;i++)piece(data,new T.SphereGeometry(.043,12,12),1,.36+i*.15,.70*j,Math.sqrt(1.11**2-(.36+i*.15)**2))
  if(j<1)piece(data,spacer,1,0,.70*j+.35,0).rotation.x=-Math.PI/2
 }
 const gate=model(.29,-.52,.07)
 function box(w,h,d,r,color,x,y,z){
  return piece(gate,slab(rounded(w,h,Math.min(w,h)*.13),d,r),color,x,y,z)
 }
 box(2.92,.15,1.14,.04,2,0,-.93,0)
 box(2.75,.035,1.01,.014,0,0,-.81,0)
 box(.51,1.32,.58,.06,0,-1.02,-.08,0)
 box(.52,.29,.59,.045,1,-1.02,.45,0)
 box(.35,.36,.035,.02,2,-1.02,-.22,.32)
 box(.24,.05,.044,.01,3,-1.02,-.16,.35)
 const boom=box(2.43,.22,.12,.027,0,.1,.5,.43)
 for(let i=0;i<5;i++){
  const stripe=new T.Mesh(slab(rounded(.216,.218,.012),.14,.018),finishes[1])
  stripe.position.set(-.73+i*.42,0,.012)
  boom.add(stripe)
 }
 const axle=piece(gate,new T.CylinderGeometry(.205,.205,.22,64),2,-1.02,.45,.54)
 axle.rotation.x=Math.PI/2
 piece(gate,new T.CylinderGeometry(.15,.15,.23,64),1,-1.02,.45,.56).rotation.x=Math.PI/2
 const pin=model(.17,-.45,.14)
 const locationShape=new T.Shape()
 locationShape.moveTo(0,-1.34)
 locationShape.bezierCurveTo(-.16,-1.14,-1.02,-.22,-1.02,.34)
 locationShape.bezierCurveTo(-1.02,1.68,1.02,1.68,1.02,.34)
 locationShape.bezierCurveTo(1.02,-.22,.16,-1.14,0,-1.34)
 const hole=new T.Path()
 hole.absarc(0,.33,.48,0,tau,false)
 locationShape.holes.push(hole)
 const slice=slab(locationShape,.044,.035)
 for(let i=-3;i<=3;i++)piece(pin,slice,Math.abs(i)===3?0:1,0,0,i*.15)
 const assistant=model(-.20,.46,.16)
 const chat=rounded(2.42,1.82,.58)
 chat.curves.shift()
 // Return along the lower edge through the speech tail.
 chat.curves.pop()
 chat.moveTo(-1.21,-.33)
 chat.quadraticCurveTo(-1.21,-.86,-.77,-.91)
 chat.lineTo(-.81,-1.33)
 chat.lineTo(-.22,-.91);chat.lineTo(.63,-.91)
 for(const x of [-.62,0,.62]){
  const path=new T.Path()
  path.absarc(x,0,.21,0,tau,true)
  chat.holes.push(path)
 }
 piece(assistant,slab(chat,.31,.064),0,0,0,.23)
 piece(assistant,slab(rounded(2.4,1.82,.56),.23,.065),1,0,.22,-.26)
 logo(true)
 // A sparse field of lights keeps a visual connection to the previous portrait.
 const stars=new T.BufferGeometry(),v=[]
 for(let j=0;j<480;j++){
  const a=j*2.39996,r=1.6+(j%37)/37*1.29
  v.push(Math.sin(a)*r,Math.cos(a)*r,Math.sin(j*4.15)*1.8)
 }
 stars.setAttribute('position',new T.Float32BufferAttribute(v,3))
 const dust=new T.Points(stars,new T.PointsMaterial({size:1.55,sizeAttenuation:false,color:0x6c8cff,transparent:true,opacity:.55}))
 scene.add(dust)
 let last=0,t=0,selected=-1,px=0,py=0,width=0,height=0
 const weights=shapes.map(()=>0)
 return (now,index,x,y,shift,live)=>{
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w<1||h<1)return
  if(w!==width||h!==height){
   width=w;height=h
   const dpr=Math.min(devicePixelRatio||1,1.75,1350/w,1120/h)
   renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false)
   const unit=Math.min(w/4.4,h/3.93)
   camera.left=-(camera.right=w/(2*unit))
   camera.bottom=-(camera.top=h/(2*unit))
   camera.updateProjectionMatrix()
  }
  const dt=Math.min(.055,Math.max(0,(now-last)/1000))
  last=now
  if(live)t+=dt
  const instant=selected<0||!live
  selected=index
  const smoothing=instant?1:1-Math.exp(-6*dt)
  px+=(x-px)*smoothing;py+=(y-py)*smoothing
  light.value=t
  dust.rotation.set(py*.13,px*.23,.023*t)
  shapes.forEach(({pivot,parts},j)=>{
   const active=index===j
   const k=weights[j]=instant?+active:Math.max(0,Math.min(1,weights[j]+dt*(active?1.65:-3.7)))
   pivot.visible=k>0
   if(!pivot.visible)return
   const ease=k*k*(3-2*k),reveal=1-ease
   const distance=active?reveal:-reveal
   pivot.rotation.set(.085*Math.sin(t*.69)+py*.27+shift*.36,.22*Math.sin(t*.46)+px*.42+distance*1.35,.04*Math.sin(t*.63)+distance*.34)
   pivot.position.set(distance*2.3,Math.sin(t*.95)*.069+shift*.28,0)
   pivot.scale.setScalar(Math.max(.001,ease))
   parts.forEach(({mesh,base},i)=>{
    mesh.position.copy(base)
    mesh.position.z+=((i/parts.length)-.5)*distance*1.9
    if(j===0||j===5||j===3)mesh.position.z+=base.z*.32*Math.sin(t*1.08+i*.1)
    if(mesh===boom){
     const angle=.28+.23*Math.sin(t*.91)
     boom.rotation.z=angle
     boom.position.x=-1.02+1.12*Math.cos(angle)
     boom.position.y=.45+1.12*Math.sin(angle)
    }
   })
  })
  renderer.render(scene,camera)
 }
}
