import {initialChinese,setLanguage} from './language.js'
import {pageControls} from './page-controls.js'

const $=s=>document.querySelector(s)
setLanguage(initialChinese)
const playing=pageControls(setLanguage)

// Four folded faces share a nose and seams. Project the fold in the same
// coordinate system as the flight trail to keep it attached during turns.
const faces=[...document.querySelectorAll('.glider polygon')]
const intro=$('.launch'),dialog=$('dialog')
const trail=$('.trail'),paper=$('#paper'),fold=$('#fold')
let frame=0,t=playing()?0:1.25,last=0,visible=true,painted=false
let x=0,y=0,vx=0,vy=0,aimX=0,aimY=0,touch=null
const clamp=n=>Math.max(-1,Math.min(1,n))
const air=$('.air'),wing=$('#wing')
let kick=0,lift=0,previous=null,wakeX=0,wakeY=0
function draw(now){
  frame=0
  if(!visible||$('dialog[open]')||document.hidden){last=0;return}
  const live=playing()
  if(!live&&painted){last=0;return}
  const dt=last?Math.min(.05,(now-last)/1000):0
  last=live?now:0
  t+=dt
  kick*=Math.exp(-5*dt)
  lift*=Math.exp(-4*dt)
  // Integrate in short steps so the turn settles equally on 60 and 120 Hz screens.
  for(let remaining=dt;remaining>0;remaining-=1/120){
    const h=Math.min(remaining,1/120)
    vx+=((aimX-x)*62-vx*11)*h
    vy+=((aimY-y)*62-vy*11)*h
    x+=vx*h
    y+=vy*h
  }
  const travel=live?Math.max(0,clamp(scrollY/intro.offsetHeight)):0
  // The nose leads the turn. The wings and wake settle on different time scales.
  const entry=live?Math.max(0,1-t/1.25)**3:0
  const turn=clamp(vx*.19+kick)
  const pitch=clamp(vy*.2+lift)
  const yaw=x*.15+.085*Math.sin(t*.93)+turn*.09
  const bank=.14*y+.24*turn+.12*Math.sin(t*1.28)-travel*.34-entry*.36
  const roll=.06*Math.sin(t*.84)+.082*y+.14*pitch+.07*turn-travel*.32-entry*.28
  const dx=x*57+19*Math.sin(t*.79)+travel*travel*520-entry*260
  const dy=y*45+21*Math.sin(t*1.58)-travel*165+entry*204
  const depth=.94+.032*Math.sin(t*.91)+.035*turn-entry*.47
  function project(a,b,z){
    const u=a-350,v=b-300
    const w=v*Math.sin(bank)+z*Math.cos(bank)
    const scale=depth*1200/(1200+u*Math.sin(yaw)-w*Math.cos(yaw))
    const px=u*Math.cos(yaw)+w*Math.sin(yaw),py=v*Math.cos(bank)-z*Math.sin(bank)
    return [(350+dx+(px*Math.cos(roll)-py*Math.sin(roll))*scale).toFixed(2),
      (300+dy+(px*Math.sin(roll)+py*Math.cos(roll))*scale).toFixed(2)]
  }
  const tip=project(621,93,0),left=project(80,218,55),right=project(492,513,60)
  const spine=project(296,454,-118),a=project(275,305,0),b=project(403,370,-48)
  const triangles=[[tip,spine,b],[tip,a,spine],[tip,left,a],[tip,b,right]]
  triangles.forEach((corners,i)=>faces[i].setAttribute('points',corners.join(' ')))
  paper.setAttribute('x2',(.84+bank*.75).toFixed(3))
  fold.setAttribute('y2',(.68-bank*.7).toFixed(3))
  wing.setAttribute('x1',(.18-bank*.82).toFixed(3))
  const lag=1-Math.exp(-dt*3.6)
  wakeX+=(dx-wakeX)*lag
  wakeY+=(dy-wakeY)*lag
  const loop=177+wakeX*.34, rise=461+wakeY*.36
  const tailX=+spine[0]-74+(wakeX-dx)*.58
  const tailY=+spine[1]+82+(wakeY-dy)*.58
  trail.setAttribute('d',`M-220 662 C-70 414 ${loop} 660 ${loop} ${rise} c0 -115 -176 -31 -81 40 Q${tailX} ${tailY} ${spine.join(' ')}`)
  trail.style.opacity=1-entry
  painted=true
  if(live)request()
}
function request(){if(!frame)frame=requestAnimationFrame(draw)}
function steer(e){
  if(e.isPrimary===false||!playing())return
  const r=intro.getBoundingClientRect()
  // Only a sweep near the wings produces a gust. Normalize by the SVG size
  // and elapsed time so higher pointer sampling rates do not add more force.
  const box=air.getBoundingClientRect()
  const u=(e.clientX-box.left)/box.width,v=(e.clientY-box.top)/box.height
  const near=Math.max(0,1-Math.hypot(u-.5,v-.5)*1.95)
  if(previous&&previous.id===e.pointerId&&e.timeStamp-previous.time<100){
    const dt=Math.max(1,e.timeStamp-previous.time)*.001
    const gain=near*(1-Math.exp(-dt*22))
    kick+=gain*(clamp((u-previous.u)/dt*.35)-kick)
    lift+=gain*(clamp((v-previous.v)/dt*.35)-lift)
  }
  if(e.type==='pointerdown'&&near>.15)lift=-.95
  previous={id:e.pointerId,time:e.timeStamp,u,v}
  if(e.pointerType==='touch'){
    if(e.type==='pointerdown')touch={id:e.pointerId,x:e.clientX,y:e.clientY}
    if(touch?.id!==e.pointerId)return
    aimX=clamp((touch.x/r.width*2-1)*.7+(e.clientX-touch.x)/90)
    aimY=clamp(((touch.y-r.top)/r.height*2-1)*.65+(e.clientY-touch.y)/90)
  }else{
    aimX=clamp((e.clientX-r.left)/r.width*2-1)
    aimY=clamp((e.clientY-r.top)/r.height*2-1)
  }
}
function release(){previous=null;touch=null;aimX=aimY=0}
intro.addEventListener('pointerdown',steer)
intro.addEventListener('pointermove',steer)
intro.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release()})
for(const name of ['pointerleave','pointercancel'])intro.addEventListener(name,release)
addEventListener('blur',release)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(intro)
for(const node of [document.body,dialog,$('#connections')])new MutationObserver(()=>{release();request()}).observe(node,{attributes:true,attributeFilter:['open','class']})
document.addEventListener('visibilitychange',request)
request()

// Switch the fixed wordmark as the blue section passes its baseline.
const brand=$('.brand')
function syncBrand(){
  const rect=brand.getBoundingClientRect()
  brand.classList.toggle('on-blue',intro.getBoundingClientRect().bottom>rect.top+rect.height/2)
}
addEventListener('scroll',syncBrand,{passive:true})
addEventListener('resize',syncBrand)
syncBrand()
