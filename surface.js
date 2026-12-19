import * as T from './vendor/three.module.js'

// Times, then four corner positions clockwise and the normal displacement
// at the midpoint of each edge, in units of the expanded frame.
const poses=[
  [0,    0,.23, .447,.23, .447,.735, 0,.735,  0,0,0,0],
  [.05,  0,.17, .447,.17, .447,.675, 0,.675,  0,0,0,0],
  [.11,  0,.16, .49,.17, .447,.665, 0,.665, -.005,-.017,0,0],
  [.27, .022,.14, .615,.20, .46,.675, 0,.665, -.02,-.048,-.005,-.01],
  [.36, .045,.08, .755,.18, .54,.74, 0,.66, .016,-.025,-.046,-.012],
  [.49, .07,.075, .865,.07, .71,.83, .005,.635, .045,.012,.006,-.008],
  [.56, .07,.12, .907,0, .82,.86, .026,.655, .029,.008,.029,.012],
  [.67, .025,.14, .971,-.015, .932,.85, .07,.81, -.029,-.024,.046,.02],
  [.78, -.006,.08, 1,0, .975,.927, .07,.961, -.032,-.006,-.008,.003],
  [.895,0,0, 1,0, 1,1, .029,1.034, 0,0,-.035,-.006],
  [1,0,0, 1,0, 1,1, 0,1, 0,0,0,0]
]
const mix=(a,b,t)=>a+(b-a)*t
function pose(t){
  const i=Math.max(1,poses.findIndex(row=>row[0]>=t))
  const a=poses[i-1],b=poses[i],prev=poses[Math.max(0,i-2)],next=poses[Math.min(poses.length-1,i+1)]
  const span=b[0]-a[0],f=(t-a[0])/span
  return a.map((value,k)=>{
    const left=(b[k]-prev[k])*span/(b[0]-prev[0])
    const right=(next[k]-value)*span/(next[0]-a[0])
    return mix(value,b[k],f*f*(3-2*f))+f*(1-f)*(left*(1-f)-right*f)
  })
}

// The clip path and the UV mesh sample the same curved surface.
export function surface(t,width,height){
  const [,ax,ay,bx,by,cx,cy,dx,dy,top,right,bottom,left]=pose(t)
  const sample=(u,v)=>{
    const x=mix(mix(ax,bx,u),mix(dx,cx,u),v)+4*v*(1-v)*mix(left,right,u)
    const y=mix(mix(ay,by,u),mix(dy,cy,u),v)+4*u*(1-u)*mix(top,bottom,v)
    return [x*width,y*height]
  }
  const border=[]
  for(let side=0;side<4;side++){
    for(let i=0;i<20;i++){
      const k=i/20
      border.push(side===0?sample(k,0):side===1?sample(1,k):side===2?sample(1-k,1):sample(0,1-k))
    }
  }
  const xs=border.map(p=>p[0]),ys=border.map(p=>p[1])
  const x=Math.min(...xs),y=Math.min(...ys)
  const w=Math.max(...xs)-x,h=Math.max(...ys)-y
  const local=(u,v)=>{
    const [px,py]=sample(u,v)
    return [(px-x)/w,(py-y)/h]
  }
  // Round the corners in UV space so they stretch along with the image.
  const rx=Math.min(.045,width*.018/w),ry=Math.min(.085,width*.018/h)
  const points=[]
  for(let j=0;j<4;j++){
    const u=j===0||j===3?rx:1-rx,v=j<2?ry:1-ry
    for(let k=0;k<=8;k++){
      const angle=(j+2+k/8)*Math.PI*.5
      points.push(local(u+rx*Math.cos(angle),v+ry*Math.sin(angle)))
    }
    for(let k=1;k<24;k++){
      const s=k/24,uu=mix(rx,1-rx,s),vv=mix(ry,1-ry,s)
      points.push(j===0?local(uu,0):j===1?local(1,vv):j===2?local(1-uu,1):local(0,1-vv))
    }
  }
  return {x,y,w,h,local,path:'M'+points.map(([u,v])=>u.toFixed(5)+' '+v.toFixed(5)).join('L')+'Z'}
}

export function createWarp(source){
  const layer=document.createElement('canvas')
  const gl=layer.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)return ()=>{}
  const renderer=new T.WebGLRenderer({canvas:layer,context:gl,alpha:true})
  const texture=new T.CanvasTexture(source)
  texture.generateMipmaps=false
  texture.minFilter=T.LinearFilter
  texture.colorSpace=T.SRGBColorSpace
  const geometry=new T.PlaneGeometry(2,2,40,28)
  const {position,uv}=geometry.attributes
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map:texture}))
  mesh.frustumCulled=false
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,4)
  camera.position.z=1
  layer.setAttribute('aria-hidden','true')
  source.after(layer)
  layer.hidden=true
  layer.addEventListener('webglcontextlost',()=>{layer.hidden=true;source.hidden=false})
  let lastShape
  return function draw(shape){
    const active=!!shape&&!gl.isContextLost()
    layer.hidden=!active
    source.hidden=active
    if(!active)return
    if(layer.width!==source.width||layer.height!==source.height)renderer.setSize(source.width,source.height,false)
    if(!source.width)return
    if(shape!==lastShape){
      lastShape=shape
      for(let i=0;i<uv.count;i++){
        const [u,v]=shape.local(uv.getX(i),1-uv.getY(i))
        position.setXYZ(i,2*u-1,1-2*v,0)
      }
      position.needsUpdate=true
    }
    texture.needsUpdate=true
    renderer.render(mesh,camera)
  }
}
