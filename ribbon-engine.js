import * as T from './vendor/three.module.js'
import {adaptiveDensity} from './density.js'

// A single rounded metal lamella, repeated along a moving centreline.
function blade(){
 const shape=new T.Shape(),r=.15,x=.64-r,y=.46-r
 shape.moveTo(-x,-y-r)
 shape.absarc(x,-y,r,-Math.PI/2,0)
 shape.absarc(x,y,r,0,Math.PI/2)
 shape.absarc(-x,y,r,Math.PI/2,Math.PI)
 shape.absarc(-x,-y,r,Math.PI,Math.PI*1.5)
 const geometry=new T.ExtrudeGeometry(shape,{depth:.047,bevelSize:.034,bevelThickness:.034,bevelSegments:5,curveSegments:6})
 geometry.center()
 return geometry
}
function enamel(){
 return new T.ShaderMaterial({
  vertexShader:`
   varying vec3 n,v,local;
   void main(){
     vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
     n=normalMatrix*mat3(instanceMatrix)*normal;
     v=-p.xyz;
     local=position;
     gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 n,v,local;
   void main(){
     vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
     float rim=pow(1.-max(dot(N,V),0.),3.);
     float sky=smoothstep(-.45,.9,R.y);
     float softbox=smoothstep(.56,.83,abs(R.x*.85+R.y*.48));
     float strip=1.-smoothstep(.015,.09,abs(R.z+.35*R.y-.4));
     float cavity=smoothstep(.62,.98,max(abs(local.x)/.674,abs(local.y)/.494));
     vec3 base=mix(vec3(.009,.014,.125),vec3(.045,.16,1.),.36+.64*N.y);
     base+=vec3(.08,.21,.95)*sky+vec3(.12,.03,.26)*max(0.,R.x);
     vec3 glow=vec3(.75,.85,1.)*(.78*softbox+.92*strip+.65*rim);
     vec3 color=(base+glow)*(.28+.72*cavity);
     gl_FragColor=vec4(color,1.);
   }`
 })
}
export function sculpture(root,playing){
 const canvas=root.querySelector('canvas')
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,40)
 camera.position.z=9.1
 const count=56,mesh=new T.InstancedMesh(blade(),enamel(),count)
 mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 const density=adaptiveDensity(),stamp=new T.Object3D()
 const mouse=new T.Vector2(),aim=new T.Vector2()
 let t=0,last=0,frame=0,visible=false,kick=0,p=0,size=0,box=root.offsetWidth
 const tau=Math.PI*2
 const draw=now=>{
  frame=0
  if(!visible||document.hidden)return
  const dt=Math.min(.045,(now-last)/1000)
  last=now
  const moving=playing()&&!document.querySelector('dialog[open]')
  if(moving){
   t+=dt
   mouse.lerp(aim,1-Math.exp(-dt*5))
   kick*=Math.exp(-dt*2.7)
  }
  const next=Math.round(Math.min(box*devicePixelRatio,innerWidth<760?900:1350)*density(now))
  if(next!==size){size=next;renderer.setSize(size,size,false)}
  mesh.rotation.set(.45+.15*Math.sin(t*.55)-mouse.y*.35+p*.57,-.48+mouse.x*.41+.19*Math.cos(t*.43)+p*1.2,-.32+.09*Math.sin(.44*t)+p*2.45)
  mesh.position.y=.06*Math.sin(t*1.35)
  for(let i=0;i<count;i++){
   const a=tau*i/count+t*.16,phase=a*3-t*.68
   const radius=1.49+.13*Math.sin(phase)+.18*p
   const pulse=kick*Math.cos(4*a-9*t)
   stamp.position.set(radius*Math.cos(a),radius*Math.sin(a),(.25+.35*p)*Math.sin(phase)+.14*pulse)
   // Point each face along the loop and twist the cross-section around its tangent.
   stamp.rotation.set(0,0,a)
   stamp.rotateX(-Math.PI/2+.22*Math.cos(phase))
   stamp.rotateZ(1.5*a-t*.9+.45*Math.sin(phase)+mouse.x*.75+pulse+2.8*p)
   stamp.scale.setScalar(.94+.08*Math.sin(phase)+.1*pulse-.19*p)
   stamp.updateMatrix()
   mesh.setMatrixAt(i,stamp.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
  renderer.render(scene,camera)
  root.classList.add('ready')
  if(moving)wake()
 }
 function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
 function point(e){
  const rect=canvas.getBoundingClientRect()
  aim.set((e.clientX-rect.left)/rect.width*2-1,(e.clientY-rect.top)/rect.height*2-1)
 }
 root.addEventListener('pointermove',point)
 root.addEventListener('pointerdown',e=>{point(e);if(playing())kick=1})
 root.addEventListener('pointerleave',()=>aim.set(0,0))
 root.addEventListener('pointercancel',()=>aim.set(0,0))
 new ResizeObserver(()=>{box=root.offsetWidth;wake()}).observe(root)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(root)
 for(const modal of document.querySelectorAll('dialog'))new MutationObserver(wake).observe(modal,{attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',wake)
 canvas.addEventListener('webglcontextlost',()=>root.classList.remove('ready'))
 canvas.addEventListener('webglcontextrestored',wake)
 return {update(value){p=value;wake()}}
}
