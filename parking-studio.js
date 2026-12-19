import * as T from './vendor/three.module.js'
const pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const V=T.Vector3
function group(parent,x=0,y=0,z=0){
 const node=new T.Group()
 node.position.set(x,y,z)
 parent.add(node)
 return node
}
const surface=(color,metalness=.25,roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness})
const solid=color=>new T.MeshBasicMaterial({color})
const rubber=surface(0x12141c,.04,.68),graphite=surface(0x1b2030,.55,.28)
const cobalt=surface(0x1436fa,.43,.225),white=surface(0xe8eaf5,.17,.38),metal=surface(0xced5e0,.83,.22)
const cube=new T.BoxGeometry()
function mesh(parent,geometry,material,x,y,z){
 const node=new T.Mesh(geometry,material)
 node.position.set(x,y,z)
 node.castShadow=!material.isMeshBasicMaterial
 node.receiveShadow=true
 parent.add(node)
 return node
}
function block(parent,mat,x,y,z,w,h,d,r=0){
 if(!r){
  const obj=mesh(parent,cube,mat,x,y,z)
  obj.scale.set(w,h,d)
  return obj
 }
 // Round all twelve edges without changing the nominal dimensions.
 r=Math.min(w*.5,h*.5,d*.5,r)
 const g=new T.BoxGeometry(2,2,2,7,7,7)
 const {position,normal}=g.attributes,v=new V(),n=new V()
 const edge=x=>Math.sign(x)*Math.max(0,Math.abs(x)-1/7)
 const core=new V(w/2-r,h/2-r,d/2-r)
 for(let i=0;i<position.count;i++){
  v.fromBufferAttribute(position,i)
  n.set(edge(v.x),edge(v.y),edge(v.z)).normalize()
  v.set(Math.sign(v.x),Math.sign(v.y),Math.sign(v.z)).multiply(core).addScaledVector(n,r)
  position.setXYZ(i,v.x,v.y,v.z)
  normal.setXYZ(i,n.x,n.y,n.z)
 }
 return mesh(parent,g,mat,x,y,z)
}
function disk(parent,mat,x,y,z,r,d,n=36){
 const obj=mesh(parent,new T.CylinderGeometry(r,r,d,n),mat,x,y,z)
 obj.rotation.x=pi/2
 return obj
}
function bitmap(w,h,draw){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 return map
}
function studio(){
 const env=bitmap(1024,512,c=>{
  const g=c.createLinearGradient(0,0,0,512)
  for(const [stop,color] of [[0,'#d9e2fc'],[.21,'#a1a8bc'],[.34,'#393e51'],[.44,'#151827'],[.505,'#060816'],[.53,'#59638a'],[.67,'#a4abc3'],[1,'#525c7e']])g.addColorStop(stop,color)
  c.fillStyle=g;c.fillRect(0,0,1024,512)
  const strip=(x,y,w,h,color)=>{
   c.shadowBlur=22;c.shadowColor=color;c.fillStyle=color;c.fillRect(x,y,w,h)
  }
  strip(25,65,340,69,'#dce6fa')
  strip(48,139,257,6,'#f0f3ff')
  strip(348,108,45,130,'#b2c9ff')
  strip(418,107,46,65,'#94a9cc')
  strip(568,92,280,87,'#d1def7')
  strip(565,186,255,9,'#fff')
  strip(901,100,47,143,'#819cff')
  strip(10,242,984,3,'#cadbff')
 })
 env.mapping=T.EquirectangularReflectionMapping
 return env
}
function print(parent,text,x,y,z,w,h,color='#fff',size=86){
 const map=bitmap(512,128,c=>{
  c.font='bold '+size+'px Arial'
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,256,67,498)
 })
 return mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)
}
const shade=bitmap(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#000');g.addColorStop(.5,'#000b');g.addColorStop(1,'#0000')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
function shadow(parent,x,y,z,w,d,opacity){
 const obj=mesh(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,color:0x07102b,transparent:true,opacity,depthWrite:false}),x,y,z)
 obj.rotation.x=-pi/2
 return obj
}
// Merge rigid, untextured parts by finish. Leave lamps, decals and pivots independent.
function batch(parent){
 const groups=new Map()
 for(const obj of parent.children){
  if(!obj.isMesh||obj.material.map||!obj.geometry.attributes.normal)continue
  if(!groups.has(obj.material))groups.set(obj.material,[])
  groups.get(obj.material).push(obj)
 }
 const point=new V(),matrix=new T.Matrix3()
 for(const [material,parts] of groups){
  if(parts.length<2)continue
  const vertices=[],normals=[],indices=[]
  for(const part of parts){
   part.updateMatrix()
   matrix.getNormalMatrix(part.matrix)
   const {position,normal}=part.geometry.attributes,offset=vertices.length/3
   for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i).applyMatrix4(part.matrix).toArray(vertices,vertices.length)
    point.fromBufferAttribute(normal,i).applyMatrix3(matrix).normalize().toArray(normals,normals.length)
   }
   const index=part.geometry.index
   for(let i=0;i<(index?.count??position.count);i++)indices.push(offset+(index?index.getX(i):i))
   parent.remove(part)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setIndex(indices)
  mesh(parent,geo,material,0,0,0)
 }
}
const halo=bitmap(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 for(const [p,a] of [[0,1],[.12,.67],[.38,.22],[.67,.06],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
function glow(parent,x,y,z,w,h,color,strength){
 const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,opacity:strength,depthWrite:false,blending:T.AdditiveBlending}))
 sprite.position.set(x,y,z)
 sprite.scale.set(w,h,1)
 parent.add(sprite)
 return sprite
}
export {V,pi,smooth,group,surface,solid,rubber,graphite,cobalt,white,metal,mesh,block,disk,bitmap,studio,print,shadow,glow,batch}
