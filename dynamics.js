import {Vector3 as V, Quaternion} from './vendor/three.module.js'

// Seven overlapping spheres approximate a jack. Impulses at arm tips
// translate a glancing collision into spin about its centre of mass.
const arms=[new V(),...Array.from({length:6},(_,i)=>new V().setComponent(i>>1,i%2?.71:-.71))]
const delta=new V(),va=new V(),vb=new V(),torque=new V(),rotation=new Quaternion()
function collide(a,b){
  if(a.p.distanceToSquared(b.p)>4.9)return
  for(const ra of a.tips)for(const rb of b.tips){
    delta.subVectors(b.p,a.p).add(rb).sub(ra)
    const d2=delta.lengthSq()
    if(d2>=.76**2||d2<1e-7)continue
    const d=Math.sqrt(d2),n=delta.multiplyScalar(1/d)
    a.p.addScaledVector(n,-.24*(.76-d))
    b.p.addScaledVector(n,.24*(.76-d))
    va.crossVectors(a.w,ra).add(a.v)
    vb.crossVectors(b.w,rb).add(b.v)
    const speed=va.sub(vb).dot(n)
    if(speed<0)continue
    const impulse=1.42*speed/(2+3*(torque.crossVectors(ra,n).lengthSq()+torque.crossVectors(rb,n).lengthSq()))
    a.v.addScaledVector(n,-impulse)
    b.v.addScaledVector(n,impulse)
    a.w.addScaledVector(torque.crossVectors(ra,n),-3*impulse)
    b.w.addScaledVector(torque.crossVectors(rb,n),3*impulse)
  }
}

export function simulation(count){
  const bodies=Array.from({length:count},(_,i)=>{
    const q=new Quaternion().setFromAxisAngle(new V(Math.sin(i+1),.6,Math.cos(i*3)).normalize(),1+i*1.31)
    const spin=new V(Math.cos(i*2.1),Math.sin(i*3.5),.5*Math.cos(i*5)).normalize().multiplyScalar(1.03+.39*Math.sin(i*8))
    return {lastHit:-Infinity,p:new V(),q,v:new V(),w:spin.clone(),spin,tips:arms.map(v=>v.clone())}
  })
  let time=0
  function place(width,height){
    bodies.forEach(({p,v},i)=>{
      let x=(i%3-1)*1.86+.28*Math.sin(i*5),y=(i%6<3?1:-1)*.85+.32*Math.cos(i*4)
      if(i===1)y=.26
      if(i===4)y=-1.6
      if(width<height)[x,y]=[y,x]
      p.set(x*width/(width>height?7:4),y*height/(width>height?4:7),1.55-1.6*Math.floor(i/6))
      v.set(0,0,0)
    })
  }
  // Sweep a virtual fingertip along each input segment. Test projected arm
  // centres, then apply the impulse at the nearest arm, not the body origin.
  function sweep(x,y,endX,endY,seconds,now){
    const dx=endX-x,dy=endY-y,len=Math.hypot(dx,dy)
    if(len<.0001)return
    const speed=Math.min(16,len/seconds)
    for(const body of bodies){
      const {p,v,w,tips}=body
      if(p.z<-.85||now-body.lastHit<85)continue
      let closest=.61,hit=null
      for(const tip of tips){
        const scale=10/(10-p.z-tip.z)
        const ax=(p.x+tip.x)*scale-x,ay=(p.y+tip.y)*scale-y
        const t=Math.max(0,Math.min(1,(ax*dx+ay*dy)/(len*len)))
        const rx=ax-t*dx,ry=ay-t*dy
        const distance=Math.hypot(rx,ry)/scale
        if(distance<closest){
          closest=distance
          delta.set(rx,ry,-.28).normalize()
          hit=tip
        }
      }
      if(!hit)continue
      const impulse=(.39+speed*.18)*(1-closest*.83)*Math.min(1,.65+p.z*.28)
      va.set(dx/len,dy/len,0).multiplyScalar(.86).addScaledVector(delta,.77)
      v.addScaledVector(va,impulse)
      vb.copy(hit).addScaledVector(delta,-.3)
      w.addScaledVector(torque.crossVectors(vb,va),impulse*1.65)
      body.lastHit=now
    }
  }
  function burst(x,y){
    bodies.forEach(({p,v,w,spin},i)=>{
      delta.set(p.x-x*(1-p.z*.1),p.y-y*(1-p.z*.1),p.z-.8)
      const power=3.25/(1+.32*delta.lengthSq())
      v.multiplyScalar(.35).addScaledVector(delta.normalize(),power)
      w.addScaledVector(spin,(i%2?-1:1)*(power+.65))
    })
  }
  function step(dt,width,height){
    time+=dt
    bodies.forEach(({p,q,v,w,spin,tips},i)=>{
      // A soft central field keeps the sculpture afloat with no hard walls.
      va.set(-p.x*3.2/width,-p.y*3.5/height,-p.z*.95)
      va.x+=.62*Math.cos(time*.77+i*3)+.08*p.y
      va.y+=.65*Math.sin(time*.65+i*6)-.08*p.x
      va.z+=.5*Math.sin(time*.8+i*4)
      // Recollect scattered pieces smoothly outside the central cluster.
      va.x-=Math.sign(p.x)*Math.max(0,Math.abs(p.x)-width*.38)*6
      va.y-=Math.sign(p.y)*Math.max(0,Math.abs(p.y)-height*.38)*6
      va.x-=Math.sign(p.x)*Math.max(0,Math.abs(p.x)-width*.29)*1.5
      va.z-=Math.sign(p.z)*Math.max(0,Math.abs(p.z)-2)*7
      v.addScaledVector(va,dt).multiplyScalar(1-dt*.99)
      // Longer coasting after impacts. The outer pieces turn faster than the core.
      const drive=.61+.35*Math.sin(time*.86+i*2.71)+.23*Math.abs(p.x)
      va.copy(spin).multiplyScalar(drive)
      va.y+=.34*Math.cos(time*.57+i)
      w.lerp(va,dt*1.32)
      v.clampLength(0,6)
      w.clampLength(0,6)
      p.addScaledVector(v,dt)
      q.premultiply(rotation.setFromAxisAngle(va.copy(w).normalize(),w.length()*dt)).normalize()
      tips.forEach((tip,j)=>tip.copy(arms[j]).applyQuaternion(q))
    })
    for(let i=0;i<count;i++)for(let j=0;j<i;j++)collide(bodies[i],bodies[j])
  }
  return {bodies,place,step,sweep,burst}
}
