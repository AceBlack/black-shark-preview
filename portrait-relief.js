import * as T from './vendor/three.module.js'

// Coordinates in the three square studies, measured from the top left.
// The side views have different visible cheek widths and jaw lines.
const studies=[
  {center:.48,eyes:[.29,.427,.43,.375],nose:[.342,.475],mouth:[.363,.56],chin:[.39,.637],ear:.716},
  {center:.50,eyes:[.40,.39,.597,.385],nose:[.501,.488],mouth:[.502,.58],chin:[.5,.65],ear:null},
  {center:.53,eyes:[.567,.367,.719,.383],nose:[.677,.46],mouth:[.678,.552],chin:[.649,.635],ear:.316}
]

export function portraitRelief(){
  const n=160, data=new Uint8Array(3*n*n*4)
  studies.forEach(({center,eyes,nose,mouth,chin,ear},tile)=>{
    const [lx,ly,rx,ry]=eyes,[nx,ny]=nose
    const heights=new Float32Array(n*n)
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=(i+.5)/n,y=1-(j+.5)/n
      const bump=(cx,cy,w,h)=>Math.exp(-(((x-cx)/w)**2+((y-cy)/h)**2))
      const jaw=Math.max(0,Math.min(1,(y-.43)*4))
      const r=((x-center-(chin[0]-center)*jaw*.65)/(.27-.054*jaw))**2+((y-.37)/.37)**2
      let z=.205*Math.sqrt(Math.max(.018,1-r*.82))
      z+=.077*bump(center,.8,.158,.18)
      for(const [ex,ey] of [[lx,ly],[rx,ry]]){
        z-=.022*bump(ex,ey,.062,.032)
        z+=.014*bump(ex,ey-.046,.076,.029)
        z+=.025*bump(ex+(ex-nx)*.21,ey+.083,.084,.057)
      }
      z+=.032*bump(nx+(y-ny)*(tile-1)*.23,ny-.055,.033,.085)
      z+=.046*bump(nx,ny,.039,.032)
      z+=.023*bump(...mouth,.085,.047)+.029*bump(...chin,.09,.046)
      z-=.008*bump(...mouth,.066,.008)
      if(ear)z+=.032*bump(ear,.472,.038,.064)
      heights[j*n+i]=z
    }
    const encode=v=>Math.round(255*Math.max(0,Math.min(1,v)))
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const k=j*n+i
      const dx=(heights[i?k-1:k]-heights[i<n-1?k+1:k])*n*.5
      const dy=(heights[j?k-n:k]-heights[j<n-1?k+n:k])*n*.5
      const scale=.5/Math.hypot(dx,dy,1)
      data.set([encode(heights[k]*3),encode(.5+dx*scale),encode(.5+dy*scale),255],4*(j*3*n+tile*n+i))
    }
  })
  const map=new T.DataTexture(data,3*n,n)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
