// The website and film use the same walk through a fictional gallery.
import * as T from './vendor/three.module.js'
import {group,mesh,block,solid,surface,bitmap,shadow,studio,batch,smooth} from './parking-studio.js'

export function createWayfinding(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.04,52)
 scene.environment=studio()
 scene.background=new T.Color(0xc6d8ff)
 scene.fog=new T.FogExp2(0xbfd1f2,.022)
 scene.add(new T.HemisphereLight(0xfafaff,0x7988c2,1.55))
 const sun=new T.DirectionalLight(0xfff6e8,2.1)
 sun.position.set(-4,7,3)
 scene.add(sun)
 const shell=group(scene)
 const aluminium=surface(0xb4c0d6,.74,.24),dark=surface(0x18203b,.4),slate=surface(0x475372,.33)
 const plaster=surface(0xd7dbe1,.1,.54),light=solid(0xf9ffff),glass=surface(0x37578b,.71,.16)
 const blue=solid(0x153ef1),lime=solid(0xc5ff64)
 const panel=(parent,width,height,x,y,z,w,h,draw,alpha=false)=>{
  const map=bitmap(w,h,draw)
  map.anisotropy=4
  const material=new T.MeshBasicMaterial({map,transparent:alpha})
  return mesh(parent,new T.PlaneGeometry(width,height),material,x,y,z)
 }
 // Stone joints, reflected light strips and contact shading share a single floor atlas.
 const floor=panel(shell,10,20,0,0,-2,1024,2048,c=>{
  const g=c.createLinearGradient(0,0,1024,0)
  for(const [t,color] of [[0,'#202c49'],[.16,'#526588'],[.37,'#9aa8bf'],[.5,'#bec8d6'],[.63,'#96a7c2'],[.84,'#455677'],[1,'#303959']])g.addColorStop(t,color)
  c.fillStyle=g;c.fillRect(0,0,1024,2048)
  for(let i=0;i<9;i++)for(let j=0;j<16;j++){
   c.fillStyle='rgba(255,255,255,'+(.045*(1+Math.sin(151*i+j*56)))+')'
   c.fillRect(i*128,j*128,127,127)
   c.strokeStyle='#18264a46';c.strokeRect(i*128,j*128,128,128)
  }
  for(const x of [187,330,694,837]){
   c.shadowBlur=48;c.shadowColor='#def5ff';c.fillStyle='#ffffff58';c.fillRect(x,0,13,2048)
  }
  c.shadowBlur=0
  for(let i=0;i<72000;i++){
   c.fillStyle=i%2?'#ffffff15':'#10173410'
   c.fillRect(512+512*Math.sin(i*647.2),1024+1024*Math.sin(i*127.3),1,1)
  }
 })
 floor.rotation.x=-Math.PI/2
 block(shell,slate,0,4.45,-2,10,.2,20)
 for(let i=0;i<40;i++){
  const z=7-i*.48
  block(shell,plaster,0,4.24,z,9,.23,.37)
 }
 for(const side of [-1,1]){
  for(const x of [1.78,3.21])block(shell,light,side*x,4.1,-2,.115,.038,19)
  block(shell,dark,side*3.56,3.78,-2,.85,.53,19)
  block(shell,light,side*3.18,3.53,-2,.135,.05,19)
  block(shell,glass,side*3.85,1.8,-2,.1,3.6,19)
  block(shell,aluminium,side*3.67,.12,-2,.33,.24,19)
  for(let i=0;i<9;i++){
   const z=6-i*2
   block(shell,aluminium,side*3.73,1.8,z,.14,3.6,.06)
   if(i%2===0){
    block(shell,plaster,side*3.5,1.78,z,.74,3.56,.72,.042)
    block(shell,light,side*3.122,1.8,z,.02,3.3,.043)
    shadow(shell,side*3.48,.01,z,3.5,2.2,.76)
   }else{
    for(let k=-6;k<=6;k++)block(shell,slate,side*3.64,1.8,z+k*.148,.1,3.6,.034)
   }
  }
 }
 // The shopfront is an architectural landmark, without any client identity.
 block(shell,plaster,0,2,-10.38,9,4.4,.5)
 block(shell,dark,0,1.85,-9.95,5.9,3.7,.42)
 block(shell,glass,0,1.35,-9.64,5.66,2.58,.2)
 for(let j=-1;j<=1;j++)block(shell,aluminium,1.12*j,1.34,-9.51,.045,2.68,.1)
 const bookLabel=(c,w,h)=>{
  c.fillStyle='#111932';c.fillRect(0,0,w,h)
  c.fillStyle='white';c.font='500 70px Arial';c.textAlign='center';c.fillText('B O O K S',w/2,90)
 }
 panel(shell,3.6,.85,0,3.14,-9.7,576,136,bookLabel)
 for(const x of [-2,2]){
  block(shell,light,x,2.6,-9.4,1.42,.06,.32)
  for(let i=0;i<5;i++){
   block(shell,aluminium,x,.21+i*.48,-9.42,1.4,.05,.4)
   for(let j=0;j<15;j++){
    const h=.3+.1*Math.sin(i*3+j*2)
    block(shell,[blue,slate,plaster,light][(j*7+i*3)%4],x+(j-7)*.09,.24+i*.48+h/2,-9.43,.077,h,.23)
   }
  }
 }
 const sign=group(scene,0,3.05,1.1)
 for(const side of [-1,1])block(sign,aluminium,side*1.32,.75,0,.035,1.12,.035)
 block(sign,dark,0,0,0,3.67,.77,.17,.055)
 panel(sign,3.6,.7,0,0,.09,1296,252,c=>{
  c.fillStyle='#143eff';c.fillRect(0,0,1296,252)
  c.fillStyle='white';c.font='bold 132px Arial';c.fillText('2F',56,173)
  c.fillRect(277,38,3,176)
  c.font='500 107px sans-serif';c.fillText('书店   Books',348,162)
  c.strokeStyle='#bcff56';c.lineWidth=23
  c.beginPath();c.moveTo(1068,131);c.lineTo(1143,56);c.lineTo(1218,131);c.moveTo(1143,56);c.lineTo(1143,207);c.stroke()
 })
 const kiosk=group(scene,1.45,0,0)
 kiosk.rotation.y=-.24
 shadow(kiosk,0,.018,0,2.8,1.66,.8)
 block(kiosk,dark,0,.055,0,1.15,.11,.66,.043)
 block(kiosk,aluminium,0,1.06,0,1,2.05,.245,.09)
 block(kiosk,dark,0,1.06,.046,.996,2.04,.198,.075)
 block(kiosk,blue,0,.44,.15,.93,.04,.01)
 panel(kiosk,.905,1.454,0,1.291,.15,560,900,c=>{
  c.fillStyle='#f5f7ff';c.fillRect(0,0,560,900)
  c.fillStyle='#153eff';c.fillRect(0,0,560,211)
  c.fillStyle='#fff';c.font='bold 42px Arial';c.fillText('2F',38,64)
  c.font='51px sans-serif';c.fillText('书店   Books',38,157)
  c.fillStyle='#bac8ec'
  for(const x of [0,405])for(const y of [250,492,646])c.fillRect(x,y,155,134)
  c.fillStyle='#143eff';c.fillRect(184,250,192,86)
  c.fillStyle='#fff';c.font='bold 25px Arial';c.fillText('BOOKS',234,303)
  c.fillStyle='#1b44ff';c.fillRect(274,344,12,350)
  c.beginPath();c.arc(280,705,27,0,7);c.fill()
  c.fillStyle='#101935';c.fillRect(0,806,560,94)
  c.fillStyle='#fff';c.font='32px Arial';c.fillText('LIFT A      ↑      BOOKS',96,865)
 })
 batch(shell)
 const chevrons=[]
 for(let i=0;i<10;i++){
  const node=group(scene,0,.04,0)
  for(const side of [-1,1])block(node,lime,side*.194,0,0,.504,.025,.171,.01).rotation.y=-.67*side
  batch(node)
  chevrons.push(node)
 }
 const pin=group(scene,0,1.79,-7.17)
 panel(pin,2.34,.62,0,0,0,702,186,c=>{
  c.fillStyle='#c4ff58';c.beginPath();c.roundRect(0,0,702,186,93);c.fill()
  c.fillStyle='#0d1632';c.font='600 85px sans-serif';c.fillText('↑   书店  Books',62,123)
 },true)
 block(pin,lime,0,-.85,0,.028,1.1,.028)
 return (w,h,stage,t,travel=null)=>{
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
  const a=Math.min(stage,1),b=Math.max(stage-1,0),ar=smooth((b-.18)/.61)
  const mix=(s,k,v)=>s+(k-s)*a+(v-k)*b
  const sway=.065*Math.sin(t*.74)
  camera.aspect=w/h
  camera.fov=47+Math.max(0,1.4-camera.aspect)*14
  if(travel===null){
   camera.position.set(mix(-.84,.92,0)+sway,mix(1.58,1.37,1.56),mix(6.58,2.61,-1.07))
   camera.lookAt(mix(.28,1.42,0),mix(2.02,1.22,1.03)+.026*Math.cos(t*.8),mix(-1,0,-6.8))
  }else{
   // The film travels past the kiosk in a single dolly move.
   camera.position.set(-.94+.87*travel,1.61,7.44-10*travel)
   camera.lookAt(.31-1.88*ar,2.07-1.76*ar,-1.25-5.3*travel)
  }
  camera.updateProjectionMatrix()
  pin.visible=ar>0
  pin.scale.setScalar(ar)
  pin.position.y=1.74+.055*Math.sin(t*2)
  for(let i=0;i<chevrons.length;i++){
   const q=(i+t*1.66)%10
   const node=chevrons[i]
   node.position.z=-1.42-q*.61
   node.scale.setScalar(ar*smooth(q)*smooth(10-q))
   node.visible=ar>0
  }
  renderer.render(scene,camera)
 }
}
