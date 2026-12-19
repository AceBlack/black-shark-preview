import {adaptiveDensity} from './density.js'
import * as T from './vendor/three.module.js'
import {simulation} from './dynamics.js'

import {wake} from './wake.js'

const palettes=[
  [[.012,.046,.84],0x15161d],[[.8,.97,.025],0x191c14],
  [[.97,.014,.06],0x1d1617],[[.57,.018,.86],0x19151e],[[1,.8,.01],0x1b1913]
]
const count=18
const colors=[0,1,2,1,0,0,2,1,0,0,2,1,1,2,2,0,0,1]
function jacks(bodies){
  // Revolve the entire section, including the rounded lip and recessed bore.
  const profile=[[.35,0],[.35,.36],[.35,.47],[.35,.68],[.35,1.012],[.346,1.027],[.335,1.038],[.32,1.042],[.134,1.042],[.12,1.038],[.11,1.024],[.11,.99],[.11,.86],[.11,.54],[0,.54]]
  const shape=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),matchMedia("(max-width: 760px)").matches?32:48)
  const accent=new T.Vector3(...palettes[0][0])
  const material=new T.ShaderMaterial({
    uniforms:{accent:{value:accent},centres:{value:bodies.map(b=>b.p)}},
    vertexShader:`
      uniform vec3 centres[18];
      varying vec3 N,P;
      varying float shade,kind,finish;
      void main(){
        vec3 wp=(instanceMatrix*vec4(position,1.)).xyz;
        N=mat3(instanceMatrix)*normal;
        P=wp;
        kind=instanceColor.r;
        finish=instanceColor.g;
        float occlusion=0.;
        for(int i=0;i<18;i++){
          vec3 d=centres[i]-wp;
          float dd=dot(d,d);
          occlusion+=max(dot(N,d)+.38,0.)/(.18+dd*dd);
        }
        float bore=1.;
        if(length(position.xz)<.124) bore=smoothstep(.69,1.09,position.y);
        float base=mix(.48,1.,smoothstep(.29,.6,position.y));
        shade=base*bore*exp(-.74*occlusion)*(.21+.79*smoothstep(-3.3,1.92,wp.z));
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`
      varying vec3 N,P;
      varying float shade,kind,finish;
      uniform vec3 accent;
      float boxLight(vec3 r,vec3 axis,float width,float height,float blur){
        vec3 side=normalize(cross(axis,vec3(0.,1.,0.)));
        vec3 up=cross(side,axis);
        vec2 uv=abs(vec2(dot(r,side),dot(r,up)))/max(.001,dot(r,axis));
        return (1.-smoothstep(width,width+blur,uv.x))*(1.-smoothstep(height,height+blur,uv.y));
      }
      void main(){
        vec3 n=normalize(N);
        vec3 eye=normalize(vec3(0.,0.,10.)-P);
        vec3 r=reflect(-eye,n);
        float key=dot(n,normalize(vec3(-.22,.77,.68)));
        float diff=.29+.69*smoothstep(-.84,1.,key)+.075*max(0.,n.x);
        float rim=pow(1.-max(0.,dot(n,eye)),3.);
        float gloss=finish;
        vec3 pigment=kind<.5?mix(accent,vec3(.65),.135*(1.-gloss)):kind<1.5?vec3(.895,.891,.89):vec3(.068,.068,.078);

        float blur=mix(.34,.065,gloss);
        float spec=boxLight(r,normalize(vec3(-.85,.55,.15)),.05,.68,blur)*.85
                 +boxLight(r,normalize(vec3(.86,.45,-.26)),.045,.7,blur)*.76
                 +boxLight(r,normalize(vec3(.23,1.,.09)),.87,.19,blur)*.38
                 +boxLight(r,normalize(vec3(-.36,-.7,-.85)),.5,.08,blur)*.25;
        spec*=mix(.042,kind<.5?.66:kind<1.5?.49:.94,gloss);
        vec3 c=pigment*diff+vec3(spec+rim*.113);
        gl_FragColor=vec4(c*shade+vec3(.007,.007,.012),1.);
      }`
  })
  const mesh=new T.InstancedMesh(shape,material,count*6)
  mesh.frustumCulled=false
  const axes=Array.from({length:6},(_,i)=>new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3().setComponent(i>>1,i%2?1:-1)))
  const matrix=new T.Matrix4(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1)
  colors.forEach((c,i)=>axes.forEach((_,j)=>mesh.setColorAt(i*6+j,new T.Color(c,[1,2,5,7,9,12,14].includes(i)?1:0,0))))
  function sync(){
    bodies.forEach((body,i)=>axes.forEach((axis,j)=>{
      mesh.setMatrixAt(i*6+j,matrix.compose(body.p,q.multiplyQuaternions(body.q,axis),scale))
    }))
    mesh.instanceMatrix.needsUpdate=true
  }
  return {mesh,sync,accent}
}

export function createScene(stage,autoplay){
  const renderer=new T.WebGLRenderer({canvas:stage.querySelector('canvas'),antialias:true,alpha:false})
  const ink=new T.Color(0x15161d), encoded=ink.clone().convertLinearToSRGB()
  const camera=new T.PerspectiveCamera(24,1,.1,40)
  camera.position.z=10
  const scene=new T.Scene(),world=simulation(count),model=jacks(world.bodies)
  scene.add(model.mesh)
  const target=new T.WebGLRenderTarget(1,1)
  target.samples=renderer.capabilities.isWebGL2?4:0
  const trail=wake(target.texture)
  let revealing=!!document.querySelector("#loading:not([hidden])")
  let width,height,playing=autoplay,visible=true,frame=0,stamp=0,elapsed=autoplay&&!revealing?0:2
  function render(){
    model.sync()
    camera.zoom=1+1.24*Math.exp(-elapsed*2.95)+.1*Math.min(1,scrollY/innerHeight)
    camera.updateProjectionMatrix()
    const refract=trail.active(width/height)
    renderer.setRenderTarget(refract?target:null)
    renderer.setClearColor(refract?encoded:ink)
    renderer.render(scene,camera)
    if(refract){
      renderer.setRenderTarget(null)
      renderer.render(trail.pass,camera)
    }
  }
  const density=adaptiveDensity()
  let lastWidth,lastHeight,lastRatio,quality=1
  function resolution(){
    const ratio=Math.min(devicePixelRatio,1.65*quality,Math.sqrt(2060000/(lastWidth*lastHeight)))
    renderer.setDrawingBufferSize(lastWidth,lastHeight,ratio)
    target.setSize(renderer.domElement.width,renderer.domElement.height)
  }
  function resize(draw=true){
    const w=stage.clientWidth,h=stage.clientHeight
    if(!w||!h||(lastWidth===w&&lastHeight===h&&lastRatio===devicePixelRatio))return
    lastWidth=w;lastHeight=h;lastRatio=devicePixelRatio
    const aspect=w/h
    const oldW=width,oldH=height
    height=Math.max(4.16,4.05/aspect)
    width=height*aspect
    camera.aspect=aspect
    camera.fov=2*Math.atan(height/20)*180/Math.PI
    trail.reset()
    resolution()
    if(!oldW){
      world.place(width,height)
      for(let i=0;i<36;i++)world.step(1/120,width,height)
    }else if(Math.abs(oldW/oldH-aspect)>.38){
      // Map the long and short axes together, preserving momentum and spin.
      // No cold start or physics warm-up when the viewport rotates.
      const swap=(oldW>oldH)!==(width>height)
      for(const {p,v} of world.bodies){
        const x=p.x/oldW,y=p.y/oldH
        p.x=(swap?(width>height?y:-y):x)*width
        p.y=(swap?(width>height?-x:x):y)*height
        if(swap){const sign=width>height?1:-1;v.set(sign*v.y,-sign*v.x,v.z)}
      }
      previous=null
      stamp=0
    }
    if(draw)render()
  }
  let dirty=false
  function tick(now){
    if(dirty){dirty=false;resize(false)}
    const dt=stamp?Math.min(.065,(now-stamp)/1000):.016
    const factor=density(now)
    if(factor!==quality){quality=factor;resolution()}
    stamp=now
    elapsed+=dt
    const steps=Math.ceil(dt*100)
    for(let i=0;i<steps;i++)world.step(dt/steps,width,height)
    render()
    frame=requestAnimationFrame(tick)
  }
  function schedule(){
    cancelAnimationFrame(frame)
    stamp=0
    if(playing&&visible&&!document.hidden&&!revealing)frame=requestAnimationFrame(tick)
  }
  let previous=null,palette=0
  function locate(e){
    const rect=stage.getBoundingClientRect()
    const u=(e.clientX-rect.left)/rect.width,v=1-(e.clientY-rect.top)/rect.height
    return {u,v,x:(u-.5)*width/camera.zoom,y:(v-.5)*height/camera.zoom,time:e.timeStamp}
  }
  function move(e){
    if(!playing||!e.isPrimary)return
    const point=locate(e)
    const gap=previous?point.time-previous.time:Infinity
    if(!previous||gap>360)trail.reset()
    if(previous){
      const seconds=Math.max(.005,Math.min(.05,gap/1000))
      const speed=Math.hypot(point.x-previous.x,point.y-previous.y)/seconds
      if(speed>.25){
        const now=performance.now()
        world.sweep(previous.x,previous.y,point.x,point.y,seconds,now)
        if(gap>360)trail.add(previous.u,previous.v,speed*.55,now-45)
        trail.add(point.u,point.v,speed,now)
      }
    }
    previous=point
  }
  stage.addEventListener('pointermove',move)
  stage.addEventListener('pointerdown',e=>{if(e.isPrimary)previous=locate(e)})
  function release(){previous=null}
  for(const event of ['pointerleave','pointercancel','lostpointercapture'])stage.addEventListener(event,release)
  stage.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release()})
  addEventListener('blur',release)
  stage.addEventListener('click',e=>{
    const {x,y}=e.detail===0?{x:0,y:0}:locate(e)
    palette=(palette+1)%palettes.length
    const [accent,background]=palettes[palette]
    model.accent.set(...accent)
    ink.setHex(background)
    encoded.copy(ink).convertLinearToSRGB()
    if(playing)world.burst(x,y)
    else render()
  })
  window.addEventListener('studio-reveal',()=>{
    revealing=false
    schedule()
    if(!playing)return
    elapsed=0
    world.bodies.forEach(({v,w},i)=>{
      v.z+=(i%3-1)*1.5
      w.multiplyScalar(2)
    })
  },{once:true})
  stage.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault()
      if(!e.repeat)stage.click()
    }
  })
  renderer.compile(trail.pass,camera)
  resize()
  new ResizeObserver(()=>{
    dirty=true
    if(visible&&(!playing||revealing)){dirty=false;resize()}
  }).observe(stage)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible&&dirty&&!playing){dirty=false;resize()}schedule()}).observe(stage)
  document.addEventListener('visibilitychange',schedule)
  return {play(value){playing=value;schedule()}}
}
