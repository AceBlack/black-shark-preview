import * as T from './vendor/three.module.js'

// Reuse the valley colour buffer once the team chapter fills the viewport.
export function teamLens(renderer,target){
  const screen=new T.Scene(),camera=new T.Camera()
  const trail=Array.from({length:6},()=>new T.Vector2())
  const uniforms={frame:{value:target.texture},trail:{value:trail},aspect:{value:1},amount:{value:0}}
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      uniform sampler2D frame;
      uniform vec2 trail[6];
      uniform float aspect,amount;
      varying vec2 coord;
      void main(){
        vec2 ratio=vec2(aspect,1.);
        vec2 p=(coord-.5)*ratio;
        vec2 warp=vec2(0.);
        float peak=0.,weight=0.;
        if(amount>.001){
          for(int i=0;i<5;i++){
            vec2 v=trail[i]-trail[i+1];
            vec2 d=p-trail[i+1];
            float t=clamp(dot(d,v)/max(.000001,dot(v,v)),0.,1.);
            d-=t*v;
            float power=(1.-(float(i)+1.-t)*.15)*smoothstep(.001,.095,length(v));
            float r=length(d)/(.012+.041*power);
            float band=exp(-r*r*1.7);
            float influence=power*band;
            peak=max(peak,influence);
            weight+=influence;
            warp+=influence*(v*.48+d*1.4);
          }
        }
        warp*=peak/max(.0001,weight);
        vec2 st=coord-amount*warp/ratio;
        vec3 sharp=textureLod(frame,st,0.).rgb;
        vec3 soft=textureLod(frame,st,2.).rgb;
        vec3 glow=textureLod(frame,st,4.6).rgb;
        vec3 colour=mix(sharp,soft,.11)+.26*max(glow-.078,0.);
        colour+=amount*peak*(1.-peak)*min(glow,vec3(.24))*.57;
        colour*=1.-.37*min(1.,length(warp)*13.)*amount;
        gl_FragColor=vec4(colour,1.);
      }`
  }))
  quad.frustumCulled=false
  screen.add(quad)
  let last=-1
  return (state,time,aspect)=>{
    const dt=time-last
    if(last<0||dt>.22||!state.tracking){
      for(const point of trail)point.set(state.px*aspect,-state.py)
      uniforms.amount.value=0
    }else if(dt>0){
      trail[0].set(state.px*aspect,-state.py)
      for(let i=5;i>0;i--)trail[i].lerp(trail[i-1],1-Math.exp(-dt*19))
      uniforms.amount.value=Math.min(1,trail[0].distanceTo(trail[5])*12.)
    }
    last=time
    uniforms.aspect.value=aspect
    renderer.setRenderTarget(null)
    renderer.render(screen,camera)
  }
}
