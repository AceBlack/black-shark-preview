import * as T from './vendor/three.module.js'

import {portraitRelief} from './portrait-relief.js'

// The soft surface and the discrete grains share a relief, view and light sweep.
// Each pose is registered to the eye and nose positions in its atlas tile.
const pose=`
  uniform sampler2D atlas,relief;
  uniform float clock,progress,aspect,density,role,previous,blend,direction,outgoing;
  uniform vec2 pointer;
  uniform vec3 brush;
  uniform float drag,releaseDrag;
  varying vec2 sampleUV;
  varying float strength,shine,coverage;
  float bell(vec2 p){return exp(-dot(p,p));}
  vec2 portrait(vec2 st,float grain){
    float narrow=1.-smoothstep(.75,1.25,aspect);
    float id=mix(role,previous,outgoing);
    sampleUV=vec2((id+st.x)/3.,st.y);
    vec4 field=texture2D(relief,vec2((id+clamp(st.x,.004,.996))/3.,st.y));
    float z=field.r/3.;
    vec2 slope=field.gb*2.-1.;
    vec3 normal=vec3(slope,sqrt(max(.001,1.-dot(slope,slope))));
    float delay=.055*sin(st.y*15.+st.x*5.)+.042*cos(st.x*24.);
    float crossing=blend+delay*.32;
    float stage=mix(1.-smoothstep(.205,.995,crossing),smoothstep(.0,.79,crossing),outgoing);
    float entry=smoothstep(1.112,1.343,progress);
    float fade=mix(smoothstep(.23,.82,crossing),1.-smoothstep(.165,.746,crossing),outgoing);
    float side=direction*(1.-2.*outgoing);
    float pull=mix(drag,releaseDrag,outgoing)*(1.-stage);
    float yaw=pointer.x*.54+.075*sin(clock*.57)+side*stage*.68+.32*(1.-entry)+pull*.36;
    float size=min(.83,aspect*1.18);
    vec2 p=(st-.5)*size;
    float pitch=-pointer.y*.21+.018*sin(clock*.74);
    mat2 turn=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw));
    mat2 tilt=mat2(cos(pitch),-sin(pitch),sin(pitch),cos(pitch));
    vec3 view=vec3(p,(z-.155)*size*.91);
    view.xz=turn*view.xz;
    view.yz=tilt*view.yz;
    normal.xz=turn*normal.xz;
    normal.yz=tilt*normal.yz;
    p=view.xy*(1.+.27*view.z);
    p.y+=.006*sin(clock*.66)+.024;
    p.x-=aspect*.124*(1.-narrow);
    p.y-=mix(.061,-.02,narrow);
    p.x+=size*(side*.49*stage+pull*.25+.14*(1.-entry));
    vec2 delta=p-brush.xy;
    float localLight=bell(delta*5.25)*brush.z;
    p+=localLight*vec2(-delta.y,delta.x)*(.06+grain*.32);
    float scan=mix(1.16,-.24,entry);
    float reveal=smoothstep(1.14,1.33,progress+.057*(.5-st.y)+delay*.15);
    strength=fade*reveal*smoothstep(.035,.29,st.y)*(1.-smoothstep(.94,1.,st.y));
    coverage=smoothstep(.075,.155,z)*strength*strength;
    float wave=exp(-abs(st.x-.82+entry*.36-.08*sin(st.y*7.))*12.);
    float beam=.69-stage*.59+.049*cos(st.y*8.)+.055*sin(clock*.84);
    float glint=exp(-pow(abs(st.x-beam)*6.8,2.));
    shine=localLight*.82+wave*(1.-entry)*2.7+exp(-abs(st.y-scan)*12.)*.74;
    shine+=glint*(.64+sin(stage*3.14159)*2.9)+.083*sin(st.x*6.2+clock*.84);
    // Light in view space. Both the lit edge and the terminator travel
    // across the relief as the head turns, independent of the source photo.
    float sweep=.46*sin(clock*.52+id*2.)+pointer.x*1.87;
    vec3 light=normalize(vec3(sweep,.39-pointer.y*.68,.34));
    vec3 halfDir=normalize(light+vec3(0.,0.,1.));
    // Trace the incoming light in the local relief. The brow and nose can
    // cast a soft shadow across the neighbouring sockets and cheek.
    vec3 ray=light;
    ray.yz=transpose(tilt)*ray.yz;
    ray.xz=transpose(turn)*ray.xz;
    float occlusion=0.;
    for(int i=1;i<=6;i++){
      float t=float(i)*.019;
      vec2 probe=clamp(st+ray.xy*t,vec2(.005),vec2(.995));
      float height=texture2D(relief,vec2((id+probe.x)/3.,probe.y)).r/3.;
      occlusion=max(occlusion,smoothstep(.003,.013+t*.18,height-z-ray.z*t/.91));
    }
    float visibility=1.-.73*occlusion;
    float diffuse=smoothstep(-.09,.94,dot(normal,light))*visibility;
    float spec=pow(max(0.,dot(normal,halfDir)),32.);
    float rim=pow(1.-clamp(normal.z,0.,1.),2.);
    vec2 tip=vec2(.50+.161*(id-1.),.555);
    float bridge=bell((st-tip)*vec2(24.,15.));
    float brow=bell((st-tip-vec2(.008,.13))*vec2(11.,13.));
    float cheek=bell((st-vec2(.5+.047*(id-1.)+.117*tanh(sweep*3.),.55))*vec2(9.,7.));
    float key=bell(vec2((st.x-tip.x-.11*sweep)*9.,(st.y-.625)*4.));
    float jaw=bell((st-vec2(.51+.04*(id-1.),.34))*vec2(5.,12.));
    float temple=bell((st-vec2(.5+.15*tanh(3.*sweep),.69))*vec2(10.,8.));
    float neckX=.5-.047*(id-1.)+.113*tanh(sweep*4.);
    float neck=bell((st-vec2(neckX,.278))*vec2(38.,9.));
    shine=shine*.30+diffuse*(.20+.72*temple)+.94*spec*key*visibility;
    shine+=bridge*(.50+1.65*diffuse)+brow*key*(.35+1.58*diffuse);
    float back=pow(max(0.,dot(normal,normalize(vec3(-sweep,.02,-.14)))),2.);
    shine+=cheek*(.17+1.34*diffuse)+(.24+.82*jaw)*rim;
    shine+=back*(.41+1.38*jaw)+.49*jaw*diffuse+neck*1.27;
    float veil=smoothstep(.125,.395,st.y)*(1.-smoothstep(.72,.89,st.y));
    strength*=(.075+.925*veil)*(.64+.36*diffuse+.27*neck);
    float drift=sin(st.y*59.+clock*.73)*cos(st.x*47.-clock*.51);
    p+=vec2(drift,sin(47.*st.x+clock*.82))*.00084;
    return p;
  }
`

export function portraits(scene,uniforms){
  const relief={value:portraitRelief()}
  const resolution=innerWidth<700?112:158
  const points=new T.BufferGeometry()
  const data=new Float32Array(resolution*resolution*3)
  for(let i=0;i<resolution*resolution;i++){
    // Offset alternate rows. The relief bends this lattice around the face.
    const row=Math.floor(i/resolution)
    data.set([(i%resolution+.25+.5*(row%2))/resolution,(row+.5)/resolution,Math.random()],3*i)
  }
  points.setAttribute('position',new T.BufferAttribute(data,3))
  const surface=new T.PlaneGeometry(1,1,112,116)
  const layers=[0,1].map(outgoing=>{
    const group=new T.Group()
    const options={uniforms:{...uniforms,relief,outgoing:{value:outgoing}},transparent:true,
      blending:T.AdditiveBlending,depthWrite:false,depthTest:false}
    const face=new T.Mesh(surface,new T.ShaderMaterial({...options,
      // Attenuate the floor only where the relief has solidified.
      blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
      vertexShader:pose+`
        void main(){
          vec2 p=portrait(uv,0.);
          gl_Position=vec4(p.x*2./aspect,p.y*2.,0.,1.);
        }`,
      fragmentShader:`
        uniform sampler2D atlas;
        varying vec2 sampleUV;
        varying float strength,shine,coverage;
        void main(){
          float value=textureLod(atlas,sampleUV,2.38).r;
          // Compensate for light already baked into each study, keeping
          // the darkest hair and surrounding black outside the lit surface.
          float base=textureLod(atlas,sampleUV,5.).r;
          float albedo=value*clamp(.45/(base+.08),.67,1.85);
          vec3 ice=mix(vec3(.32,.52,.76),vec3(.87,.84,1.),value);
          gl_FragColor=vec4(ice*pow(albedo,1.19)*(.14+.49*max(shine,0.))*strength*strength,.64*coverage);
        }`
    }))
    const grains=new T.Points(points,new T.ShaderMaterial({...options,
      vertexShader:pose+`
        varying vec3 colour;
        void main(){
          // Sample a curved, staggered lattice. Only change which locations
          // get a grain, never the correspondence between relief and image.
          vec2 st=position.xy;
          float face=mix(role,previous,outgoing)-1.;
          vec2 offset=st-vec2(.5+face*.05,.54);
          float dome=bell(offset*vec2(3.8,3.));
          st+=offset*dome*vec2(.18,.13);
          vec2 nose=st-vec2(.5+.161*face,.55);
          st.y+=.024*bell(nose*vec2(16.,7.))-.023*bell((offset+vec2(0.,.17))*vec2(6.,9.));
          st.x+=.021*face*bell(nose*vec2(13.,6.));
          float seed=position.z;
          vec2 dst=portrait(st,1.);
          float delay=.043*seed-.026*texture2D(atlas,sampleUV).r+.018*sin(13.*st.x+2.*st.y);
          float rise=smoothstep(1.02+.078*st.y,1.219+.064*st.y,progress-delay);
          float travel=sin(rise*3.141592);
          float strand=floor(st.x*96.);
          float phase=6.283185*fract(strand*.618034)+.15*(seed-.5);
          float r=.19+.61*st.x;
          float angle=phase+rise*2.45+.19*sin(clock*.68+st.y*6.);
          vec2 origin=vec2(r*cos(angle),-.442+.31*r*sin(angle));
          vec2 pos=mix(origin,dst,rise);
          float turbulence=sin(phase*19.+st.y*11.+clock);
          pos+=travel*vec2(.10*sin(3.*angle+st.y*7.+clock*.73),.064*turbulence);
          float dissolve=sin(3.14159*blend);
          pos+=dissolve*vec2(.12*(seed-.5)+direction*.057*sin(st.y*10.+blend*5.),.039*turbulence);
          float mist=step(.94,seed);
          pos+=vec2(cos(seed*106.+clock),sin(seed*127.+clock*.64))*(.00026+.014*mist);
          float lum=textureLod(atlas,sampleUV,1.35).r;
          float base=textureLod(atlas,sampleUV,5.).r;
          float albedo=lum*clamp(.43/(base+.075),.51,2.05);
          float energy=mix(albedo,.34* smoothstep(.025,.19,lum),.41)*(.67+.27*seed);
          float flash=exp(-abs(rise-.86)*10.)*(1.-smoothstep(.9,1.,rise));
          float dust=.11*travel*(.4+.6*seed);
          float opacity=energy*(strength*max(.0,.21+shine)+flash*.38)+dust;
          opacity*=1.-outgoing*smoothstep(.67,.84,blend);
          colour=mix(vec3(.41,.7,1.),vec3(.95,.87,1.),lum)*opacity;
          colour*=mix(2.37,.12,mist);
          gl_Position=vec4(pos.x*2./aspect,pos.y*2.,0.,1.);
          gl_PointSize=max(1.,density*(3.48+.55*seed+mist*7.5+travel*3.)*(1.+.42*flash));
        }`,
      fragmentShader:`
        varying vec3 colour;
        void main(){
          vec2 p=gl_PointCoord-.5;
          gl_FragColor=vec4(colour,exp(-dot(p,p)*11.));
        }`
    }))
    grains.frustumCulled=face.frustumCulled=false
    group.renderOrder=1
    group.add(face,grains)
    scene.add(group)
    return group
  })
  return (p,state)=>{
    layers[0].visible=p>1.018
    layers[1].visible=p>1.018&&state.mix<.85&&state.index!==state.from
  }
}
