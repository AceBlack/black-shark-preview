import {portraits} from './portrait.js'
import * as T from './vendor/three.module.js'

// Render after the valley, sharing its renderer. Each vertex keeps its own
// trajectory from the valley floor to one of the three portrait studies.
export function constellation(renderer,invalidate){
  const scene=new T.Scene(),camera=new T.Camera()
  const atlas=new T.TextureLoader().load('media/team-studies.jpg',invalidate)
  const uniforms={brush:{value:new T.Vector3()},drag:{value:0},atlas:{value:atlas},pointer:{value:new T.Vector2()}}
  for(const key of ['progress','clock','aspect','density','releaseDrag','role','previous','blend','direction'])uniforms[key]={value:0}
  const common=`
    uniform float clock,progress,aspect,density;
    uniform vec2 pointer;
    uniform vec3 brush;
    uniform float blend,direction;
    varying vec3 light;
    varying float soft;
    float hash(float v){return fract(sin(v*13.757)*4358.12);}
    vec2 floorPoint(float a,float r,float phase){
      float roll=.11*sin(3.*a+.34*clock)+.06*sin(8.*a+phase)+.025*cos(19.*a-1.3*clock);
      float radius=r*(1.+roll);
      return vec2(cos(a)*radius,sin(a)*radius*.36+.026*sin(11.*r+3.*a+clock*.38));
    }
    void project(vec2 pos,float size){
      gl_Position=vec4(pos.x*2./aspect,pos.y*2.,0.,1.);
      gl_PointSize=max(1.,size*density);
    }
  `
  function field(count,program){
    const geometry=new T.BufferGeometry()
    const data=new Float32Array(count*3)
    for(let i=0;i<count;i++)data.set([i/count,Math.random(),Math.random()],i*3)
    geometry.setAttribute('position',new T.BufferAttribute(data,3))
    const mat=new T.ShaderMaterial({
      uniforms,transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,
      vertexShader:common+program,
      fragmentShader:`
      varying vec3 light;
      varying float soft;
      void main(){
        vec2 uv=gl_PointCoord-.5;
        float r=dot(uv,uv);
        gl_FragColor=vec4(light,mix(1.-smoothstep(.02,.23,r),exp(-r*14.),soft));
      }`
    })
    const points=new T.Points(geometry,mat)
    points.frustumCulled=false
    scene.add(points)
  }
  field(33000,`
    void main(){
      float ring=floor(position.x*55.);
      float phase=hash(ring);
      float pulse=sin(blend*3.14159265);
      float a=fract(position.x*55.)*6.283185+.022*clock*(.3+phase);
      float u=position.y,v=position.z;
      float grow=smoothstep(.855,1.216,progress);
      float r=.17+ring*.015+.049*pulse*sin(ring*.45-blend*7.);
      vec2 base=floorPoint(a,r,floor(ring*.16)*.22);
      float filament=step(.75,phase);
      float haze=step(.78,u);
      base+=vec2(u-.5,v-.5)*(.004+.063*haze);
      base*=.18+.82*grow;
      base.y+=-.489+.049*grow;
      base.x+=pointer.x*.052+direction*.032*pulse;
      float hit=brush.z*exp(-dot(base-brush.xy,base-brush.xy)*18.);
      base.y+=.043*hit*sin(r*15.+clock);
      float wave=pow(.5+.5*cos(a*5.+clock*.74+ring*.4),5.);
      float highlight=.08+wave*.79+filament*.5+.75*hit+pulse*.19;
      float lines=smoothstep(.873,1.086,progress-.05*r);
      soft=haze;
      float edge=1.-smoothstep(.32,.82,abs(base.x/aspect));
      light=vec3(.61,.8,1.)*highlight*lines*edge*(.45+.55*v)*(.23+.92*filament);
      if(haze>.5)light*=.23;
      project(base,(1.76+v*2.14)*(1.+haze*3.));
    }`)
  // Vertical filaments grow out of the floor in clusters. Keep the eyes clear.
  field(17500,`
    void main(){
      float rail=floor(position.x*50.);
      float key=hash(rail);
      float z=fract(position.x*50.+clock*(.017+key*.051));
      float climb=smoothstep(1.045,1.265,progress-.055*key);
      float x=(.165+.32*hash(floor(rail*.32))+.038*key)*sign(rail-24.5)*aspect;
      x+=pointer.x*.044+.014*sin(.13*clock+rail);
      vec2 pos=vec2(x,-.37+1.07*z*climb);
      pos.x+=x*.09*z+.004*(position.y-.5);
      float spark=pow(.5+.5*sin(z*26.-clock*1.7+rail),17.);
      float halo=step(.81,position.z);
      float mask=smoothstep(.02,.25,z)*smoothstep(.0,.22,1.-z);
      float intensity=(.044+.52*spark)*mask*climb*climb*key;
      soft=1.;
      light=vec3(.48,.75,1.)*intensity*(1.-.83*halo);
      project(pos,2.9+halo*9.);
    }`)
  const updatePortraits=portraits(scene,uniforms)
  return (progress,clock,w,h,x,y,team)=>{
    const aspect=w/h
    const density=renderer.domElement.height/800*Math.min(1.,aspect*1.35)
    for(const [key,value] of Object.entries({progress,clock,aspect,density,releaseDrag:team.release,role:team.index,previous:team.from,blend:team.mix,direction:team.direction}))uniforms[key].value=value
    updatePortraits(progress,team)
    uniforms.pointer.value.set(team.px,team.py)
    uniforms.brush.value.set(team.px*aspect,-team.py,team.velocity)
    uniforms.drag.value=team.drag
    renderer.autoClear=false
    renderer.render(scene,camera)
    renderer.autoClear=true
  }
}
