import * as T from './vendor/three.module.js'
import {adaptiveDensity} from './density.js'
import {V,pi,smooth,group,surface,solid,rubber,graphite,cobalt,white,metal,mesh,block,disk,bitmap,studio,print,shadow,glow,batch} from './parking-studio.js'
import {carModel} from './parking-car.js'

export function barrier(parent){
 const cabinet=group(parent,-1.628,0,2.755)
 const led=solid(0xffba48),obsidian=surface(0x0a101c,.46,.19)
 const rim=surface(0x667188,.84,.28)
 shadow(cabinet,0,.007,0,1.58,1.14,.72)
 shadow(cabinet,0,.01,0,1.07,.94,.9)
 block(cabinet,rubber,0,.038,0,.746,.074,.676,.028)
 block(cabinet,graphite,0,.092,0,.718,.087,.65,.034)
 block(cabinet,rim,0,.14,0,.617,.04,.55,.017)
 block(cabinet,graphite,0,.195,0,.542,.108,.482,.026)
 block(cabinet,cobalt,0,.838,0,.574,1.209,.506,.052)
 block(cabinet,graphite,0,1.438,0,.56,.022,.49,.01)
 block(cabinet,cobalt,0,1.492,0,.574,.09,.504,.04)
 block(cabinet,obsidian,0,1.536,0,.452,.012,.366,.005)
 block(cabinet,graphite,0,.864,-.25,.457,.99,.027,.013)
 for(const side of [-1,1]){
  const panel=group(cabinet,.284*side,.794,0)
  panel.rotation.y=pi/2*side
  block(panel,graphite,0,0,0,.388,1.007,.01,.005)
  block(panel,cobalt,0,0,.005,.374,.993,.011,.005)
  for(let i=0;i<8;i++){
   block(panel,obsidian,0,-.398+i*.033,.012,.272,.019,.012,.006)
   block(panel,rim,0,-.391+i*.033,.019,.26,.003,.004)
  }
  for(const y of [-.446,.448])for(const x of [-.14,.14])disk(panel,rim,x,y,.016,.012,.006,8)
  print(panel,'A18',0,.055,.015,.354,.2,'#f1f7ff',120)
  batch(panel)
  for(const z of [-.264,.264]){
   const nut=disk(cabinet,metal,side*.302,.148,z,.026,.026,6)
   nut.rotation.x=0
  }
 }
 // A recessed face, lens, backlit identifier and smoked display.
 block(cabinet,metal,-.026,.91,.25,.478,.967,.036,.018)
 block(cabinet,graphite,-.026,.91,.269,.466,.956,.028,.014)
 block(cabinet,obsidian,-.026,.939,.284,.423,.826,.022,.011)
 block(cabinet,led,-.041,1.344,.297,.31,.016,.006)
 print(cabinet,'A18',-.054,1.199,.299,.392,.177,'#f9fcff',118)
 print(cabinet,'BLACK SHARK',0,.342,.256,.424,.092,'#fff',71)
 for(const [r,z,mat] of [[.05,.302,rim],[.04,.309,rubber],[.027,.314,obsidian],[.012,.32,cobalt]]){
  disk(cabinet,mat,-.03,.641,z,r,.012)
 }
 const status=bitmap(512,288,()=>{})
 mesh(cabinet,new T.PlaneGeometry(.38,.214),new T.MeshBasicMaterial({map:status}),-.027,.913,.299)
 block(cabinet,graphite,.299,1.204,.143,.293,.287,.345,.05)
 const pivot=group(cabinet,.361,1.204,.391)
 const beam=group(pivot)
 const tape=bitmap(1536,84,c=>{
  c.fillStyle='#ecf0fd';c.fillRect(0,0,1536,84)
  c.fillStyle='#133bff'
  for(let i=0;i<6;i++){
   const x=38+i*242
   c.beginPath();c.moveTo(x,0);c.lineTo(x+107,0)
   c.lineTo(x+159,84);c.lineTo(x+52,84);c.fill()
  }
 })
 tape.anisotropy=4
 const film=new T.MeshStandardMaterial({map:tape,metalness:.16,roughness:.3})
 block(beam,white,1.33,0,0,2.656,.181,.104,.022)
 for(const side of [-1,1]){
  mesh(beam,new T.PlaneGeometry(2.43,.133),film,1.395,0,.0528*side).rotation.y=side===1?0:pi
  block(beam,rim,1.396,.077,.045*side,2.46,.009,.012)
  block(beam,led,1.4,-.091,.05*side,2.447,.016,.009)
 }
 block(beam,graphite,1.378,-.106,0,2.56,.036,.092,.015)
 block(beam,rubber,2.647,-.012,0,.086,.213,.125,.026)
 block(beam,led,2.623,-.012,0,.013,.187,.128)
 block(beam,graphite,.08,0,0,.324,.254,.139,.051)
 for(const [mat,z,r,d] of [[graphite,-.088,.186,.103],[rim,.055,.185,.065],[obsidian,.093,.172,.023],[led,.106,.142,.01],[graphite,.114,.122,.016],[metal,.127,.092,.018],[obsidian,.14,.072,.012]]){
  disk(pivot,mat,0,0,z,r,d,56)
 }
 for(let i=0;i<6;i++)disk(pivot,metal,.157*Math.cos(i*pi/3),.157*Math.sin(i*pi/3),.108,.009,.012,6)
 print(pivot,'BS',0,0,.15,.144,.069,'white',100)
 batch(beam);batch(pivot);batch(cabinet)
 const ring=glow(pivot,0,0,.154,.68,.68,0xffae33,.26)
 const pulse=glow(beam,0,-.092,.067,.56,.37,0xa5ffde,0)
 const top=glow(cabinet,-.041,1.345,.318,.61,.14,0xffae33,.37)
 let previous=''
 return (lift,stage,flash)=>{
  pivot.rotation.z=lift*1.544
  pulse.position.x=.19+flash*2.39
  pulse.material.opacity=Math.sin(pi*flash)*1.25
  if(stage===previous)return
  previous=stage
  const display={meter:'TIME',confirmed:'PAID',reserve:'IN',due:'¥12',paid:'PAID',depart:'GO',enter:'IN',approach:'IN',secure:'A18',clear:'OK',free:'FREE'}[stage]
  const color=stage==='meter'?'#74eeff':stage==='due'||stage==='secure'?'#ffac36':'#63ffb0'
  led.color.set(color)
  for(const obj of [ring,top])obj.material.color.set(color)
  const c=status.image.getContext('2d')
  c.fillStyle='#060b14';c.fillRect(0,0,512,288)
  c.font='bold 174px Arial';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=color;c.shadowColor=color;c.shadowBlur=19;c.fillText(display,256,151,474)
  status.needsUpdate=true
 }
}

export function createParking(root,wake){
 const canvas=root.querySelector('canvas')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene()
 scene.environment=studio()
 const camera=new T.OrthographicCamera(-4,4,4,-4,.1,60)
 const key=new T.DirectionalLight(0xfffaff,1.52)
 key.position.set(5,9,4)
 key.castShadow=true
 key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-5,right:5,top:6,bottom:-6,near:1,far:25})
 key.shadow.normalBias=.012
 key.shadow.bias=-.00024
 scene.add(key,new T.HemisphereLight(0xf1f7ff,0x777eda,.81))
 const rim=new T.DirectionalLight(0xb5d1ff,.92)
 rim.position.set(-4,3,-6)
 const kicker=new T.DirectionalLight(0xc4dbff,.115)
 kicker.position.set(-5,4,-4)
 scene.add(kicker)
 scene.add(rim)
 const world=group(scene)
 const bay=group(world)
 const asphalt=surface(0x565f78,.39,.54)
 block(bay,asphalt,0,-.098,.32,4.28,.185,6.99,.052)
 block(bay,graphite,0,-.209,.32,4.19,.077,6.90,.026)
 block(bay,metal,0,-.25,.32,4.02,.021,6.73,.01)
 shadow(bay,0,-.433,.32,6.83,9.42,.37)
 shadow(bay,0,-.31,.32,5.68,8.85,.41)
 for(const side of [-1,1]){
  block(bay,white,1.387*side,.002,-.095,.068,.01,5.5)
  block(bay,graphite,.73*side,.076,-2.0,.81,.157,.165,.037)
  for(const dx of [-.215,.215])block(bay,white,.73*side+dx,.155,-2,.153,.014,.146)
  for(let j=0;j<6;j++)block(bay,metal,side*1.806,.002,1.66-j*.7,.153,.009,.016)
  block(bay,graphite,1.77*side,.002,-.41,.005,.009,5.34)
  block(bay,metal,1.92*side,.002,3.37,.012,.009,.42)
  shadow(bay,.73*side,.007,-2.03,1.38,.62,.57)
 }
 block(bay,white,0,.001,-2.82,2.842,.01,.068)
 const paintMark=print(bay,'A18',0,.012,3.38,1.745,.466,'#fff',116)
 paintMark.rotation.x=-pi/2
 batch(bay)
 const spill=bitmap(256,128,c=>{
  const gradient=c.createRadialGradient(128,64,0,128,64,128)
  gradient.addColorStop(0,'white');gradient.addColorStop(1,'#fff0')
  c.scale(1,.5);c.translate(0,64)
  c.fillStyle=gradient;c.fillRect(0,-64,256,256)
 })
 function reflection(x,z,w,d){
  const m=new T.MeshBasicMaterial({map:spill,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
  const obj=mesh(bay,new T.PlaneGeometry(w,d),m,x,.011,z)
  obj.rotation.x=-pi/2
  return obj
 }
 const wash=reflection(-1.2,3.1,1.72,1.25)
 const track=[-1,1].map(s=>reflection(s*1.39,-1.93,1.07,1.72))
 const vehicle=group(bay)
 const move=carModel(vehicle)
 // Retire the far end of the plinth before the lens pushes in. At the
 // driveway edge, only geometry that has crossed the line dissolves.
 const retreat={value:-5},restart={value:0}
 const materials=new Map(),moving=new Set()
 vehicle.traverse(part=>moving.add(part))
 bay.traverse(node=>{
  if(!node.isMesh)return
  const car=moving.has(node)
  const shade=car&&node.material.transparent&&node.rotation.x===-pi/2
  const id=node.material.id+'-'+car
  if(!materials.has(id)){
   const mat=node.material.clone()
   mat.customProgramCacheKey=()=>shade?'contact':car?'vehicle':'floor'
   mat.onBeforeCompile=shader=>{
    shader.uniforms.retreat=retreat
    shader.uniforms.restart=restart
    shader.vertexShader='varying float depthZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      depthZ=(modelMatrix*vec4(position,1.)).z;`)
    shader.fragmentShader='varying float depthZ; uniform float retreat, restart;\n'+shader.fragmentShader.replace('void main() {',`void main() {
      float band = retreat - depthZ;
      ${car?'band = max(band, max(depthZ - 3.59, restart - depthZ));':''}
      ${shade?'if(depthZ>3.76)discard;':''}
      float noise = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
      if (band > 0.0 && noise < smoothstep(0.0,.76,band)) discard;`)
    if(car&&!mat.transparent)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=mix(outgoingLight,vec3(.11,.37,1.5),smoothstep(-.23,.31,band));
      #include <opaque_fragment>`)
   }
   materials.set(id,mat)
  }
  node.material=materials.get(id)
 })
 const lift=barrier(world)
 const sample=adaptiveDensity()
 renderer.shadowMap.autoUpdate=false
 let pointerX=0,pointerY=0,pan=0,bob=0,detailAngle=0,dirty=true,w=0,h=0,drag,offset=0,target=0,tilt=0,time=0,previousPose=null
 const look=new V()
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  canvas.setPointerCapture(e.pointerId)
  drag=[e.clientX,e.clientY]
 }
 canvas.onpointermove=e=>{
  if(!drag&&e.pointerType==='mouse'){
   const rect=canvas.getBoundingClientRect()
   pointerX=(e.clientX-rect.left)/rect.width-.5
   pointerY=(e.clientY-rect.top)/rect.height-.5
  }
  if(!drag||!e.isPrimary)return
  target+=(e.clientX-drag[0])*.009
  if(e.pointerType==='mouse')tilt=Math.max(-.22,Math.min(.57,tilt+(e.clientY-drag[1])*.004))
  drag=[e.clientX,e.clientY]
  wake()
 }
 canvas.onpointerleave=()=>{pointerX=pointerY=0}
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.ondblclick=()=>{tilt=target=0;wake()}
 canvas.addEventListener('webglcontextlost',()=>root.classList.remove('ready'))
 canvas.addEventListener('webglcontextrestored',()=>{dirty=true;previousPose=null;wake()})
 new ResizeObserver(()=>{dirty=true;wake()}).observe(root)
 function draw({lift:angle,drive,stage,blend,detail,pitch,ignition,flash,focus,reset},dt,now){
  const goal=Number(detail===1)
  detailAngle=dt?detailAngle+T.MathUtils.clamp(goal-detailAngle,-dt/1.02,dt/1.02):goal
  if(renderer.getContext().isContextLost())return
  const density=Math.min(Math.max(devicePixelRatio,1.32),2,1640/root.clientWidth)*sample(now)
  if(dirty||w!==Math.round(root.clientWidth*density)){
   w=Math.round(root.clientWidth*density)
   h=Math.round(root.clientHeight*density)
   if(!w||!h)return
   renderer.setSize(w,h,false)
   dirty=false
  }
  if(!drag)time+=dt
  offset+=(target-offset)*(dt?1-Math.exp(-dt*10):1)
  pan+=dt?(pointerX-pan)*(1-Math.exp(-dt*4)): -pan
  bob+=dt?(pointerY-bob)*(1-Math.exp(-dt*4)): -bob
  const close=smooth(blend)
  const dolly=focus*(1-close)
  const arm=angle*(1-close)+smooth(detailAngle)*close
  const zoom=1-smooth(arm)*.064*(1-close)+.019*dolly
  const aspect=w/h
  const portrait=smooth((1.17-aspect)*4)
  const normal=Math.max((9.76-.56*portrait)/aspect,6.58+1.52*smooth((tilt-.1)/.38))
  const open=smooth(arm)
  const detailSpan=Math.max((4.48-.35*open)/aspect,3.32+1.43*open)
  const span=(normal*(1-close)+detailSpan*close)/zoom
  camera.top=span/2;camera.bottom=-span/2
  camera.right=aspect*span/2;camera.left=-camera.right
  camera.updateProjectionMatrix()
  const yaw=(.921+offset+Math.sin(time*.4)*.061+.23*pan)*(1-close)+(.405+Math.sin(time*.62)*.09+.35*pan+.22*Math.sin(offset))*close-.265*dolly
  const elevation=(.53+.147*portrait+tilt+.022*Math.sin(time*.67))*(1-close)+.24*close+.13*bob-.085*dolly
  look.set((-.21-1.195*detailAngle)*close-.17*dolly,
   .61+.43*close+arm*(.57+.41*close),.32+2.6*close+.49*dolly+.29*arm*(1-close))
  camera.position.set(Math.sin(yaw)*Math.cos(elevation),Math.sin(elevation),Math.cos(yaw)*Math.cos(elevation)).multiplyScalar(16).add(look)
  camera.lookAt(look)
  renderer.shadowMap.needsUpdate=!previousPose||previousPose.arm!==arm||previousPose.drive!==drive||previousPose.blend!==blend
  previousPose={arm,drive,blend}
  const fade=smooth((blend-.14)/.46)
  retreat.value=-5.4+10.18*fade
  restart.value=reset?3.49-7.3*reset:-5
  vehicle.visible=drive<.88&&retreat.value<Math.min(4.4,3.05+drive*7.85)
  bay.visible=fade<1
  bay.position.y=-smooth((blend-.24)/.36)*.66
  move(drive,stage,pitch,ignition,Math.max(retreat.value,restart.value))
  const green=stage!=='due'&&stage!=='secure'
  wash.material.color.set(green?0x4bffab:0xff9925)
  wash.material.opacity=(green?.43:.25)+.32*Math.sin(pi*flash)
  for(const streak of track){
   streak.position.z=-2.2+4.56*drive
   streak.material.color.set(0x477eff)
   streak.material.opacity=.77*ignition
  }
  lift(arm,close>.5?['due','paid','free'][detail]:stage,close>.5?smooth(detailAngle*1.35):flash)
  renderer.render(scene,camera)
  root.classList.add('ready')
 }
 return {draw}
}
