import {explorer} from './explorer.js'
import * as T from './vendor/three.module.js'

// A shallow basin with ridges on either side of the flight path.
function landscape(clock){
  const grid=new T.PlaneGeometry(60,56,436,384).rotateX(-Math.PI/2)
  const vertices=grid.attributes.position
  // Keep the same mountain silhouettes across visits.
  let state=24873
  function sample(){
    state=(Math.imul(1664525,state)+1013904223)>>>0
    return state/4294967296
  }
  const table=Float32Array.from({length:65536},sample)
  function noise(x,z){
    let a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b
    const n=(i,j)=>table[(i&255)+((j&255)<<8)]
    return (n(a,b)*(1-u)+n(a+1,b)*u)*(1-v)+(n(a,b+1)*(1-u)+n(a+1,b+1)*u)*v
  }
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),z=vertices.getZ(i)
    const shear=x+.62*Math.sin(.45*z)+.38*noise(x,z)
    let slope=0
    for(let f=.18;f<7;f*=2.13)slope+=Math.abs(noise(shear*f,z*f*.7)-.5)/f
    const ridge=Math.max(0,Math.abs(x)-4+1.5*Math.sin(z*.5+x*.24))
    const bluff=Math.min(1,ridge*.6)
    const shelf=bluff*Math.max(0,1.8*slope-2.45)*.58
    const height=(Math.min(ridge*.49,4.5)*(.37+slope*.32)+shelf*.85)*Math.exp(-.005*z*z)
    vertices.setY(i,height+.043*slope+.018*sample())
  }
  grid.computeVertexNormals()
  return new T.Mesh(grid,new T.ShaderMaterial({
    uniforms:{clock},
    vertexShader:`
    varying vec3 pos,n;
    void main(){
      pos=position;n=normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    varying vec3 pos,n;
    uniform float clock;
    float hash2(vec2 p){
      vec3 v=fract(p.xyx*.1031);
      v+=dot(v,v.yzx+33.33);
      return fract((v.x+v.y)*v.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),u=fract(p);
      u=u*u*(3.-2.*u);
      return mix(mix(hash2(i),hash2(i+vec2(1,0)),u.x),
                 mix(hash2(i+vec2(0,1)),hash2(i+1.),u.x),u.y);
    }
    void main(){
      float radius=length(pos.xz);
      vec3 hash=fract(gl_FragCoord.xyx*.1031);
      hash+=dot(hash,hash.yzx+33.33);
      float grain=fract((hash.x+hash.y)*hash.z);
      float light=max(.0,dot(normalize(n),normalize(vec3(0.,5.,0.)-pos)));
      float ridge=smoothstep(.15,1.8,pos.y);
      float value=(.105+.765*exp(-radius*radius*.022))*(.165+.835*light);
      value*=1.-.71*ridge;
      value+=ridge*pow(light,4.)*.094;
      // Wind-packed snow, exposed rock faces and drifting powder sit at different scales.
      vec2 stone=pos.xz+pos.y*vec2(.7,1.4);
      float drift=noise(pos.xz*vec2(.65,1.6));
      float ridges=noise(stone*vec2(4.,17.)+drift*4.);
      float cracks=noise(stone*vec2(12.,39.)+ridges*1.9);
      float cap=smoothstep(.44,.96,n.y+.31*(ridges-.5));
      float rock=.18+pow(ridges,3.)*.62+cracks*.51+cap*.55;
      value*=mix(.94+.13*drift,.28+.7*rock,ridge)+(grain-.5)*(.052+.29*ridge);
      vec2 fog=vec2(pos.x+.46*clock,pos.z);
      float veil=noise(fog*vec2(.56,.61))+.35*noise(fog*vec2(.77,2.3));
      value+=smoothstep(.45,1.3,veil)*.066*(1.-smoothstep(.1,1.7,pos.y))*smoothstep(1.4,6.,radius);
      value*=1.-smoothstep(9.,22.,radius);
      vec2 contact=pos.xz-vec2(-.04,.037);
      value*=1.-.57*exp(-contact.x*contact.x*8.-contact.y*contact.y*19.);
      value*=1.-.64*exp(-pow(abs(abs(contact.x)-.17)*11.,2.)-contact.y*contact.y*45.);
      gl_FragColor=vec4(vec3(.00273,.00335,.00518)+vec3(.89,.955,.965)*value,1.);
    }`
  }))
}

export function basin(scene){
  const clock={value:0},land=landscape(clock),suit=explorer()
  scene.add(land,suit,new T.HemisphereLight(0xecf2f5,0xa8a9ab,2.08))
  const light=new T.PointLight(0xf4ffff,120)
  light.position.set(-2,5,-2)
  const fill=new T.DirectionalLight(0xf4faff,1.97)
  fill.position.set(2,4,5)
  scene.add(light,fill)
  const stone=new T.IcosahedronGeometry(1,1)
  const vertices=stone.attributes.position
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i)
    const radius=.87+.18*Math.sin(x*5+z*3)*Math.cos(y*4-z*7)
    vertices.setXYZ(i,x*radius,y*radius,z*radius)
  }
  stone.computeVertexNormals()
  const material=new T.MeshStandardMaterial({color:0x737576,flatShading:true})
  const rocks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material,4900)
  const fragments=new T.InstancedMesh(stone,new T.MeshStandardMaterial({color:0x525657,flatShading:true}),135)
  const obj=new T.Object3D(),cluster=new T.Vector3()
  for(let i=0;i<rocks.count+fragments.count;i++){
    const a=Math.random()*6.283,r=1.05+Math.random()**.73*8.6
    const floating=i<fragments.count
    const size=.006+(floating ? .154 : .026)*Math.random()**4
    obj.position.set(Math.sin(a)*r,floating?Math.random()*13:.093,Math.cos(a)*r)
    if(!floating&&i%14!==0){
      obj.position.copy(cluster)
      obj.position.x+=.44*(Math.random()-.5)
      obj.position.z+=.36*(Math.random()-.5)
    }else cluster.copy(obj.position)
    obj.rotation.set(a,r,a+r)
    obj.scale.set(size,size*.7,size*1.3)
    obj.updateMatrix()
    if(floating)fragments.setMatrixAt(i,obj.matrix)
    else rocks.setMatrixAt(i-fragments.count,obj.matrix)
  }
  scene.add(rocks,fragments)
  return (visible,time,fold)=>{
    clock.value=time
    suit.userData.pose(time,fold)
    land.visible=rocks.visible=suit.visible=fragments.visible=visible
    fragments.rotation.y=.042*time
    fragments.position.y=.3*Math.sin(time*.92)
  }
}
