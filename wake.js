import * as T from './vendor/three.module.js'

// Store a short, time-based path. Segments connect sparse pointer samples
// even if the cursor crossed several objects between consecutive renders.
export function wake(texture){
  const path=Array.from({length:13},()=>new T.Vector4())
  const uniforms={picture:{value:texture},trail:{value:path},aspect:{value:1}}
  const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D picture;
      uniform vec4 trail[13];
      uniform float aspect;
      void main(){
        vec2 scale=vec2(aspect,1.)/min(1.,aspect);
        vec2 offset=vec2(0.);
        float weight=0.;
        for(int i=0;i<12;i++){
          vec4 a=trail[i],b=trail[i+1];
          if(a.z<=0.)break;
          vec2 d=(v-a.xy)*scale, line=(b.xy-a.xy)*scale;
          float t=clamp(dot(d,line)/max(.000001,dot(line,line)),0.,1.);
          vec2 diff=d-t*line;
          float size=mix(a.z,b.z,t);
          float radius=.016+.092*size;
          float r=length(diff)/radius;
          float k=size*(1.-smoothstep(.48,1.,r));
          vec2 bend=diff*(1.2+sin(6.*r)*.37)+.018*line/(.015+length(line));
          offset+=bend*k*k;
          weight+=k*k;
        }
        vec2 shift=offset/(max(.12,weight)*scale)*min(1.,sqrt(weight));
        vec2 uv=v-shift;
        vec3 c=texture2D(picture,uv).rgb;
        c.r=texture2D(picture,uv-shift*.14).r;
        c.b=texture2D(picture,uv+shift*.15).b;
        gl_FragColor=vec4(c,1.);
      }`
  }))
  pass.frustumCulled=false
  const samples=[]
  function add(u,v,speed,now){
    if(samples.length&&now-samples[0].time<14)samples.shift()
    samples.unshift({u,v,power:Math.min(1,speed*.09),time:now})
    samples.length=Math.min(samples.length,path.length)
  }
  function active(aspect){
    uniforms.aspect.value=aspect
    const now=performance.now()
    if(!samples.length||now-samples[0].time>520)return false
    for(let i=0;i<path.length;i++){
      const {u,v,power,time}=samples[Math.min(i,samples.length-1)]
      const age=Math.min(1,(now-time)/520)
      path[i].set(u,v,i<samples.length?power*(1-age*age):0,0)
    }
    return true
  }
  return {pass,add,active,reset(){samples.length=0}}
}
