import {teamLens} from './team-lens.js'
import {constellation} from './constellation.js'
import {atmosphere} from './atmosphere.js'
import {adaptiveDensity} from './density.js'
import * as T from './vendor/three.module.js'
import {basin} from './basin.js'

// Rasterise the whole wordmark once, keeping a consistent cap height and baseline.
function wordmark(){
  const image=document.createElement('canvas')
  image.width=3072
  image.height=400
  const ctx=image.getContext('2d')
  ctx.font='440 400px Geist, Arial'
  const chars=[...'BLACK SHARK']
  const advance=c=>c===' '?90:ctx.measureText(c).width+32
  ctx.scale(3072/chars.reduce((sum,c)=>sum+advance(c),0),1)
  ctx.fillStyle='#fff'
  let x=16
  for(const c of chars){
    ctx.fillText(c,x,344)
    x+=advance(c)
  }
  const map=new T.CanvasTexture(image)
  map.anisotropy=4
  return map
}

function swarm(uniforms,wind=false,highlights=null){
  const geo=new T.BufferGeometry()
  const count=highlights?0:wind?1450:(innerWidth<700?9500:16800)
  const coords=new Float32Array(count*3)
  for(let i=0;i<count;i++)coords.set([i/count,Math.random(),Math.random()],3*i)
  if(highlights){
    const luminous=[]
    const source=highlights.geometry.attributes.position
    for(let i=0;i<source.count;i++){
      const seed=source.getX(i),size=source.getY(i)
      if(size>.9987||seed*6%1<.00016)luminous.push(seed,size,source.getZ(i))
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(luminous,3))
  }else geo.setAttribute('position',new T.BufferAttribute(coords,3))
  const material=new T.ShaderMaterial({
    uniforms,defines:wind?{WIND:1}:highlights?{HALO:1}:{},
    transparent:wind||!!highlights,depthWrite:!wind&&!highlights,
    blending:highlights?T.AdditiveBlending:T.NormalBlending,
    vertexShader:`
    uniform float clock,fold,fall,pixel,aspect;
    uniform vec4 trace[8];
    varying vec3 tint;
    varying float glow,angle,opacity,stretch;
    varying vec2 axis;
    mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    // Two counter-rotating eddies plus a divergence-free, time-varying field.
    vec3 flow(vec3 p,float t){
      vec3 a=p-vec3(.47*sin(t),.34*cos(1.4*t),.32);
      vec3 b=p+vec3(.5*cos(t),.24*sin(1.7*t),.17);
      vec3 v=cross(vec3(.38,.74,1.),a)*exp(-1.46*dot(a,a))
            -cross(vec3(.91,-.43,.79),b)*exp(-1.62*dot(b,b));
      return v+.21*sin(3.8*p.yzx+vec3(t,-t,t*.78))
              +.11*cos(6.3*p.zxy+vec3(-t,t*.84,t));
    }
    // Each stream follows a moving centreline. Larger grains lag behind its leading edge.
    vec3 current(float u,float lane,float t){
      float a=u+lane;
      vec3 path=vec3(.72*sin(a+t*.72)+.25*cos(2.*u-t),
                     .59*cos(u*2.+lane-t*.8)+.26*sin(a+t*.91),
                     .64*cos(a-t*.63)+.24*sin(3.*u+lane));
      path.xy=turn(.64*sin(t*.83)+path.z*.73)*path.xy;
      return path;
    }
    void main(){
      float t=clock*.48;
      float seed=position.x, size=position.y, depth=position.z;
      float dust=step(.988,seed);
      float lane=mod(floor(seed*6.),3.)*2.094395;
      float lag=fract(seed*6.);
      float head=t*(1.48+.22*cos(lane))+lane+.35*sin(2.7*t+lane);
      float u=head-lag*6.283185;
      float density=.5+.5*cos(u*3.-t+lane);
      float spread=.06+.23*(1.-density)+.24*lag;
      float phase=depth*6.283185;
      float gust=sin(t*2.8+lane+lag*2.);
      float width=spread*(.24+pow(fract(size*39.7),2.)*1.34);
      vec3 p=current(u,lane,t);
      vec3 spiral=vec3(sin(phase),cos(phase),cos(depth*37.+t));
      spiral.xy=turn(4.*u+t*2.+p.z)*spiral.xy;
      p+=width*spiral;
      // Midpoint integration keeps neighbouring grains together as the flow folds.
      float dt=.17+.044*depth;
      for(int i=0;i<5;i++){
        float tau=t*1.7-float(5-i)*dt;
        vec3 mid=p+.5*dt*flow(p,tau);
        p+=dt*flow(mid,tau+.5*dt);
      }
      p*=.9;
      p+=.045*sin(p.zxy*6.+vec3(t,-t,t*2.));
      p.xz=turn(t*.45)*p.xz;
      p.yz=turn(.45*sin(t*.79))*p.yz;
      p*=1.+.48*pow(depth,9.);
      p.xy+=vec2(.16,.085)*gust;
      vec3 world=p*(1.64-.79*fold)+dust*spiral*4.8;
      #ifdef WIND
        // Sparse foreground squalls. Recycle each flake outside the dense core.
        float drift=fract(seed+clock*(.26+.29*depth)+.07*sin(clock*2.+depth));
        float crosswind=(fract(depth*91.)-.5)*3.45;
        world=vec3((.5-drift)*6.8,crosswind+.21*sin(8.*drift+t*4.+phase),depth*3.3-.7);
        world.xy=turn(-.49-.34*sin(t*2.1))*world.xy;
        world+=flow(world*.68,t*1.7)*.64;
        world.xy*=1.-.45*fold;
      #endif
      float distanceToCore=length(world.xy);
      world.y+=7.98-.77*fall-.79*fold-.67*(1.-smoothstep(.52,1.,aspect))*(1.-fold);
      vec4 mv=modelViewMatrix*vec4(world,1.);
      vec4 clip=projectionMatrix*mv;
      vec2 uv=clip.xy/clip.w*.5+.5;
      vec2 wake=vec2(0.);
      for(int i=0;i<8;i++){
        vec2 d=(uv-trace[i].xy)*vec2(aspect,1.);
        float speed=min(1.,length(trace[i].zw)*32.);
        float power=exp(-dot(d,d)*45.)*(1.-float(i)*.108);
        wake+=(trace[i].zw+vec2(-d.y,d.x)*(.065+.43*speed)+d*.085)*power;
      }
      float hit=length(wake);
      uv+=wake*(.18+depth*.84);
      clip.xy=(uv*2.-1.)*clip.w;
      float key=exp(-lag*10.)+pow(density,4.)*.48;
      glow=max(step(.9987,size),1.-step(.00016,lag))*(1.-dust);
      float spec=.275+.091*p.z+.04*p.y+.36*key+.09*sin(phase+clock*2.);
      spec+=.12*exp(-length(p.xy)*2.);
      tint=vec3(.76,.83,.84)*clamp(spec,.21,1.)*(.82+.18*depth);
      tint+=vec3(.49,.56,.58)*(.65*glow+hit*2.);
      if(lag<.00016)tint=vec3(.02,1.,1.);
      angle=phase+t;
      opacity=1.;
      vec2 drag=flow(p,t*1.7).xy+wake*6.;
      axis=normalize(vec2(drag.x,-drag.y)+.16*vec2(cos(angle),sin(angle))+.00001);
      stretch=1.+.16*size+min(1.4,hit*6.+length(drag)*pow(size,5.));
      float diameter=pixel*(.022+.057*size*size+.026*glow)/max(1.,-mv.z);
      #ifdef WIND
        float heading=.49+.34*sin(t*2.1)+.25*cos(8.*drift+t*4.+phase);
        axis=vec2(cos(heading),-sin(heading));
        stretch=1.6+pow(depth,4.)*4.1+hit*12.;
        diameter=pixel*(.024+.054*size)/max(1.,-mv.z);
        opacity=(.09+.38*size)*(1.-smoothstep(.58,2.35,distanceToCore))*(1.-fold);
        tint=vec3(.75,.82,.85);
      #endif
      #ifdef HALO
        diameter*=4.2;
        stretch=1.;
        clip.z-=.00017*clip.w;
      #endif
      gl_PointSize=max(1.45,diameter*stretch);
      gl_Position=clip;
    }
`,
    fragmentShader:`
    varying vec3 tint;
    varying float glow,angle,opacity,stretch;
    varying vec2 axis;
    void main(){
      vec2 v=gl_PointCoord-.5;
      v=vec2(dot(v,axis),dot(v,vec2(-axis.y,axis.x))*stretch);
      float r=length(v);
      #ifdef HALO
        gl_FragColor=vec4(vec3(.73,.94,1.),.29*exp(-r*r*28.));
      #elif defined(WIND)
        if(r>.47)discard;
        gl_FragColor=vec4(tint,opacity*exp(-r*r*19.));
      #else
        // Opaque depth-tested grains keep a defined silhouette even in dense regions.
        float theta=atan(v.y,v.x);
        float edge=.394+.023*sin(theta*5.+angle)+.014*cos(theta*3.-angle);
        if(r>edge)discard;
        vec2 normal=vec2(v.x*axis.x-v.y*axis.y,v.x*axis.y+v.y*axis.x);
        float facet=floor(5.*theta+angle);
        float light=.93+.41*normal.x-.54*normal.y+.036*sin(facet*17.);
        float rim=smoothstep(edge-.095,edge,r);
        light+=rim*.085;
        gl_FragColor=vec4(tint*light,1.);
      #endif
    }`
  })
  const cloud=new T.Points(geo,material)
  cloud.frustumCulled=false
  return cloud
}

export function orbit(canvas,invalidate){
  const renderer=new T.WebGLRenderer({canvas})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.16,130)
  const target=new T.WebGLRenderTarget(1,1,{samples:devicePixelRatio>1.5?0:2})
  target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
  target.texture.generateMipmaps=true
  target.texture.minFilter=T.LinearMipmapLinearFilter
  // A damped pointer history drives both the projected particles and the refracted wordmark.
  const trace=Array.from({length:8},()=>new T.Vector4(-3,-3,0,0))
  const uniforms={trace:{value:trace},map:{value:target.texture},logo:{value:wordmark()}}
  for(const key of ['aspect','clock','pixel','fold','fall','start','end','title','spark'])uniforms[key]={value:0}
  const terrain=basin(scene)
  const renderAir=atmosphere(camera,target.depthTexture,uniforms)
  const gusts=swarm(uniforms,true)
  const grains=swarm(uniforms)
  scene.add(grains,gusts,swarm(uniforms,false,grains))
  scene.background=new T.Color(0x090b10)
  const screen=new T.Scene(),ortho=new T.Camera()
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    uniform sampler2D map,logo,air;
    uniform float aspect,start,fold,fall,end,title,spark;
    uniform vec4 trace[8];
    varying vec2 coord;
    void main(){
      vec2 uv=coord;
      vec2 warp=vec2(0.);
      for(int i=0;i<8;i++){
        vec2 d=(coord-trace[i].xy)*vec2(aspect,1.);
        float k=exp(-dot(d,d)*100.)*(1.-float(i)*.11);
        warp+=k*(trace[i].zw+vec2(-d.y,d.x)*.32*min(1.,length(trace[i].zw)*36.));
      }
      uv-=warp*.84;
      vec2 q=(uv-.5)*vec2(aspect,1.);
      vec3 col=texture2D(map,uv).rgb;
      col*=1.02;
      col+=vec3(.045,.05,.05)*start*(1.-smoothstep(.12,.39,length(q-vec2(0.,-.18))));
      col*=mix(1.,smoothstep(.0,.14,start),.97*(1.-smoothstep(.26,.53,uv.y)));
      float focus=exp(-dot(q-vec2(0.,.29),q-vec2(0.,.29))*6.);
      col+=vec3(.065,.07,.082)*focus;
      vec2 ray=vec2(q.x,uv.y-spark);
      float flare=length(ray);
      vec2 mist=texture2D(air,uv).rg;
      vec3 bloom=textureLod(map,uv,3.).rgb*.56+textureLod(map,uv,5.).rgb*.44;
      col*=1.-mist.g*.51;
      col+=vec3(.78,.91,.96)*(mist.r*(1.-.73*col.g)+start*(exp(-flare*13.)*.49+exp(-flare*51.)*.96));
      col+=max(vec3(0.),bloom-.19)*.42*(1.-.94*start);
      col=mix(col,vec3(0.,1.,1.),1.-smoothstep(.004,.011,abs(ray.x)+.65*abs(ray.y)));
      col*=1.-.86*smoothstep(.32,1.06,length(q*vec2(.75,1.)));
      float floorGlow=exp(-dot(q-vec2(0.,-.38),q-vec2(0.,-.38))*19.);
      col*=mix(1.,.015+.68*floorGlow,smoothstep(.0,.42,end));
      col*=1.-smoothstep(.66,1.,end);
      col=mix(col,vec3(.006,.008,.012),smoothstep(.88,1.,end));
      // Leave room for the diagonal captions on narrow screens.
      float caption=(1.-smoothstep(.15,.64,coord.x))*smoothstep(.51,.74,coord.y);
      col*=1.-.75*caption*start*(1.-smoothstep(.86,1.05,aspect));
      col*=1.-.48*start*(1.-smoothstep(.04,.29,uv.y));
      col+=vec3(.006,.007,.011);
      if(title>0.){
        vec2 st=uv-warp*.28;
        float height=min(.325,aspect*.143);
        st.y=(st.y-.074+(1.-title)*.13)/height+.11;
        st.x=(st.x-.042)/.916;
        vec4 ink=texture2D(logo,st);
        if(st.x>0.&&st.x<1.&&st.y>0.&&st.y<1.)col=mix(col,vec3(1.),ink.a*title);
      }
      gl_FragColor=vec4(col,1.);
    }`
  }))
  quad.frustumCulled=false
  screen.add(quad)
  let lastX=-2,lastY=-2,previous=-1,side=0
  // Upload the valley and suit to a tiny offscreen target during mobile
  // startup, before the first scroll needs their meshes and shaders.
  if(matchMedia('(pointer:coarse)').matches){
    camera.position.set(0,5,14)
    camera.lookAt(0,3,0)
    uniforms.aspect.value=1
    uniforms.pixel.value=1
    terrain(true,0,.42)
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
  }
  const density=adaptiveDensity()
  const renderTeam=constellation(renderer,invalidate)
  const refract=teamLens(renderer,target)
  return (time,fold,fall,x,y,w,h,start,end,title,progress,team)=>{
    const scale=Math.min(devicePixelRatio,2.5*density(performance.now()),Math.sqrt(5600000/(w*h)))
    if(canvas.width!==Math.floor(w*scale)||canvas.height!==Math.floor(h*scale)){
      renderer.setDrawingBufferSize(w,h,scale)
      target.setSize(canvas.width,canvas.height)
    }
    if(progress>=1.125){
      renderer.setRenderTarget(target)
      renderer.setClearColor(0x030407)
      renderer.clear()
      renderTeam(progress,time,w,h,x,y,team)
      refract(team,time,w/h)
      return
    }
    const aspect=w/h
    const dt=Math.min(.06,time-previous)
    if(dt>0){
      for(let i=7;i>0;i--)trace[i].lerp(trace[i-1],1-Math.exp(-dt*19))
      const inside=x>=0&&lastX>=0
      trace[0].set(x,1-y,inside?T.MathUtils.clamp(x-lastX,-.05,.05):0,inside?T.MathUtils.clamp(lastY-y,-.07,.07):0)
      lastX=x;lastY=y;previous=time
    }
    const spark=1.16-.88*fall
    const pixel=canvas.height
    for(const [key,value] of Object.entries({aspect,clock:time,pixel,fold,fall,start,end,title,spark}))uniforms[key].value=value
    side+=((x<0?0:x-.5)-side)*(1-Math.exp(-dt*6))
    camera.aspect=aspect
    camera.position.set(side*(.62+fold*1.6),6.5-2*start+fold*4+fall*24,5.75+fold*16+fall*19-1.42*start*(1.-fold))
    const portrait=1-T.MathUtils.smoothstep(aspect,.58,1.05)
    const aim=6.68-start*3.3+fold*.35+fall*4+end*13
    camera.lookAt(0,aim+start*(1.-fold)*(.68-portrait*1.09),0)
    camera.updateProjectionMatrix()
    gusts.visible=fold<.995
    terrain(start>.002,time,fold)
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderAir(renderer)
    renderer.setRenderTarget(null)
    renderer.render(screen,ortho)
    if(progress>.85)renderTeam(progress,time,w,h,x,y,team)
  }
}
