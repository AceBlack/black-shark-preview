// Orthographic projection of 100 radial segments. Each blue segment
// represents one percentage point. Keep the exact amounts in the DOM.
export function earningsRing(canvas,playing){
 const ctx=canvas.getContext('2d')
 const tau=Math.PI*2
 const pieces=Array.from({length:100},(_,i)=>{
  const a=tau*(i+.5)/100-Math.PI/2
  return {a,i,depth:Math.sin(a)}
 }).sort((a,b)=>a.depth-b.depth)
 let active=false,frame=0,last=0,entrance=0,target=80,share=80,empty=false
 let mouse=null,hover=0,pulse=1
 const ease=x=>Math.max(0,Math.min(1,x))**2*(3-2*Math.max(0,Math.min(1,x)))
 function face(points,color){
  ctx.beginPath()
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.closePath()
  ctx.fillStyle=color
  ctx.fill()
 }
 function draw(now){
  frame=0
  if(!active||document.hidden||document.querySelector('dialog[open]'))return
  const motion=playing(),dt=Math.min(.05,(now-last)/1000)
  last=now
  const width=canvas.clientWidth,height=canvas.clientHeight
  if(!width||!height)return
  const density=Math.min(devicePixelRatio*1.25,2,1500/width)
  const w=Math.round(width*density),h=Math.round(height*density)
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  ctx.setTransform(w/1000,0,0,w/1000,w/2,h/2)
  ctx.clearRect(-500,-400,1000,800)
  entrance=motion?Math.min(1,entrance+dt*.85):1
  const ramp=motion?1-Math.exp(-dt*9):1
  share+=(target-share)*ramp
  hover+=((mouse===null?0:1)-hover)*ramp
  pulse=motion?Math.min(1,pulse+dt*1.25):1
  const e=ease(entrance)
  ctx.save()
  ctx.translate(0,51)
  ctx.scale(1,.57)
  const shadow=ctx.createRadialGradient(0,0,235,0,0,500)
  shadow.addColorStop(0,'#21347600')
  shadow.addColorStop(.66,'#21347642')
  shadow.addColorStop(1,'#21347600')
  ctx.globalAlpha=e
  ctx.fillStyle=shadow
  ctx.fillRect(-500,-500,1000,1000)
  ctx.restore()
  for(const {i,a} of pieces){
   const grow=ease(entrance*2.05-i/100)
   if(!grow)continue
   const wave=mouse===null?0:Math.max(0,Math.cos(mouse-a))**18*hover
   const blue=!empty&&i<Math.round(share)
   const ripple=Math.max(0,1-Math.abs(pulse*1.56-i/100-.28)*4)
   const rise=(empty?14:blue?76:54)*grow+wave*33+12*ease(ripple)
   const base=43+(1-grow)*48
   function point(t,r,y){return [Math.cos(t)*r,.55*Math.sin(t)*r+y]}
   const end=a+.027,start=a-.027
   const slice=y=>[point(start,319,y),point(start,452,y),point(end,452,y),point(end,319,y)]
   const top=slice(base-rise),bottom=slice(base)
   const highlight=8*Math.cos(a*2+.1)+wave*8
   const tint=l=>blue?'hsl(230 96% '+(l+highlight)+'%)':'hsl(224 23% '+(l+25+highlight*.47)+'%)'
   ctx.globalAlpha=grow
   for(const j of [0,1,2,3]){
    const k=(j+1)%4
    if(top[k][0]>top[j][0])continue
    face([top[j],top[k],bottom[k],bottom[j]],tint([32,39,27,35][j]))
   }
   face(top,tint(empty?65:57))
   ctx.strokeStyle='rgba(255,255,255,.25)'
   ctx.lineWidth=1.15
   ctx.stroke()
  }
  ctx.globalAlpha=1
  if(pulse<1||entrance<1||Math.abs(share-target)>.02||Math.abs(hover-(mouse===null?0:1))>.02)wake()
 }
 function wake(){if(!frame&&active)frame=requestAnimationFrame(draw)}
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!playing())return
  const x=e.offsetX-canvas.clientWidth/2,y=(e.offsetY-canvas.clientHeight/2)/.55
  mouse=Math.hypot(x,y)>canvas.clientWidth*.24?Math.atan2(y,x):null
  wake()
 })
 canvas.onpointerleave=()=>{mouse=null;wake()}
 document.addEventListener('close',wake,true)
 new ResizeObserver(wake).observe(canvas)
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;wake()}).observe(canvas)
 return {wake,update(percent,hasFees){if(active&&entrance===1&&pulse>.55)pulse=0;target=percent;empty=!hasFees;wake()}}
}
