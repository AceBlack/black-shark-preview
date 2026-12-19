import * as T from './vendor/three.module.js'

// Reconstruct a world ray from the perspective camera and integrate the lit
// powder only as far as the closest opaque flake, suit or mountain.
export function atmosphere(camera,depth,uniforms){
  const volume=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const scene=new T.Scene(),ortho=new T.Camera()
  const side=32
  const noise=new T.Data3DTexture(Uint8Array.from({length:side**3},()=>Math.random()*256),side,side,side)
  noise.format=T.RedFormat
  noise.wrapS=noise.wrapT=noise.wrapR=T.RepeatWrapping
  noise.magFilter=noise.minFilter=T.LinearFilter
  noise.needsUpdate=true
  const source=new T.Vector3(),inverse=new T.Matrix4()
  Object.assign(uniforms,{
    air:{value:volume.texture},noiseField:{value:noise},sceneDepth:{value:depth},
    inverseVP:{value:inverse},eye:{value:camera.position},lamp:{value:source}
  })
  const sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
    varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
    precision highp sampler3D;
    uniform sampler3D noiseField;
    uniform sampler2D sceneDepth;
    uniform mat4 inverseVP;
    uniform float clock,fold,fall,start;
    uniform vec3 eye,lamp;
    varying vec2 coord;
    void main(){
      vec4 stopAt=inverseVP*vec4(coord*2.-1.,texture2D(sceneDepth,coord).x*2.-1.,1.);
      vec3 ray=stopAt.xyz/stopAt.w-eye;
      float limit=length(ray);
      ray/=limit;
      float closest=-dot(eye.xz,ray.xz)/max(.03,dot(ray.xz,ray.xz));
      float from=max(.1,closest-8.5);
      float stepSize=max(0.,min(closest+7.,limit)-from)/24.;
      float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      vec3 p=eye+ray*(from+stepSize*jitter);
      vec3 wind=vec3(.47,.19+.09*sin(clock*.67),-.14);
      float visibility=1.,scatter=0.;
      for(int i=0;i<24;i++){
        vec3 d=lamp-p;
        float h=max(0.,d.y);
        float radius=.54+.091*h;
        float dist2=dot(d.xz,d.xz);
        float cone=exp(-dist2/(radius*radius))*smoothstep(-.6,.5,d.y);
        float shaft=cone*(1.24+3.6/(1.+h))*smoothstep(.15,3.8,p.y);
        float halo=2.3/(1.+dot(d,d)*1.65);
        vec3 q=p*.061+wind*clock*.046;
        float n=texture(noiseField,q).r;
        float billow=texture(noiseField,q*2.8+vec3(0.,.018*clock,.04*n)).r;
        float density=.55+.66*n*n+.34*billow;
        float ground=exp(-max(0.,p.y)*.81)*smoothstep(-.5,.1,p.y);
        float core=exp(-.45*(dist2+pow(abs(p.y-7.6+fold),2.)));
        float haze=.015*start+.042*core+.042*ground*start;
        float extinction=1.-exp(-density*haze*stepSize);
        float illumination=start*(shaft*6.25+halo*2.5+.29+ground*.32)+core*.89;
        scatter+=visibility*illumination*extinction;
        visibility*=1.-extinction;
        p+=ray*stepSize;
      }
      gl_FragColor=vec4(scatter,1.-visibility,0.,1.);
    }`
  }))
  sheet.frustumCulled=false
  scene.add(sheet)
  return renderer=>{
    const {width,height}=renderer.domElement
    const ratio=Math.min(.45,480/height,880/width)
    volume.setSize(Math.round(width*ratio),Math.round(height*ratio))
    inverse.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    source.set(0,uniforms.spark.value*2-1,0).applyMatrix4(inverse).sub(camera.position)
    source.multiplyScalar(-camera.position.z/source.z).add(camera.position)
    renderer.setRenderTarget(volume)
    renderer.render(scene,ortho)
  }
}
