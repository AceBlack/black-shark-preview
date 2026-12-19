import {surface,createWarp} from './surface.js'
import {createReel} from './reel.js'

const find=s=>document.querySelector(s)
const section=find('#studio'), stroke=find('#stroke'), statement=find('.statement')
const guide=find('.height-guide'),brand=find('.brand'),heading=find('#studio-title')
const film=find('#film'), reel=find('#reel'), outline=find('#outline')
const watch=find('.watch')
let shape,warp
let startY=0,endY=0
const canvas=reel.querySelector('canvas')
const indicator=find('#position'), marks=film.querySelectorAll('.marks')
const mobile=matchMedia('(max-width:760px),(max-aspect-ratio:4/5)')
const touchScroll=matchMedia('(pointer:coarse)')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>x*x*(3-2*x)
let running=true,zh=false,clock=0,cover,last=0,playFrame=0
let visible=false,frame=0,eased=scrollY,prevTime=0,hide,open=0

function lineProgress(t){
  // Distances along the spline at the title, first crossing, loop and final curl.
  const stops=[[0,0],[.055,.136],[.37,.31],[.72,.738],[.91,.94],[1,1]]
  for(let i=1;i<stops.length;i++){
    const [end,value]=stops[i], [start,previous]=stops[i-1]
    if(t<=end)return previous+(value-previous)*clamp((t-start)/(end-start))
  }
  return 1
}
function play(now){
  playFrame=0
  if(!visible||document.hidden)return
  cover??=createReel(canvas,refresh)
  if(last)clock+=Math.min(.1,(now-last)*.001)
  last=now
  cover.draw(clock,zh)
  if(shape){
    warp??=createWarp(canvas)
    warp?.(shape)
  }
  if(running)playFrame=requestAnimationFrame(play)
}
function refresh(){
  last=0
  cancelAnimationFrame(playFrame)
  playFrame=requestAnimationFrame(play)
}
function layout(now){
  frame=0
  const win=innerHeight,small=mobile.matches
  const animate=running&&!reduced.matches
  const y=scrollY
  // Keep native links, touch and keyboard scrolling. Ease only the painted layers.
  const dt=prevTime?Math.min(50,now-prevTime):16
  prevTime=now
  if(touchScroll.matches||!animate||Math.abs(y-eased)>win*.95)eased=y
  else eased+=(y-eased)*(1-Math.exp(-dt/(small?48:92)))
  if(Math.abs(y-eased)<.35)eased=y
  const lag=y-eased
  // Touch scroll runs on the compositor. Don't offset the entire page again.
  if(!touchScroll.matches){
    document.documentElement.style.setProperty('--drift',lag+'px')
    document.documentElement.style.setProperty('--pin',y+'px')
  }
  const top=section.getBoundingClientRect().top
  const title=heading.getBoundingClientRect()
  const logo=brand.getBoundingClientRect()
  brand.classList.toggle('over-text',title.top<logo.bottom+6&&title.bottom>logo.top-6)
  const w=section.clientWidth
  const at=film.getBoundingClientRect().top
  const fullH=guide.offsetHeight
  const width=film.clientWidth
  // Use the preview's position rather than absolute page offsets, so
  // wrapping a translated paragraph doesn't detach the small frame.
  const initialW=width*.447
  const initialH=initialW*.5625
  const dock=(win-fullH)*.73
  const start=dock+.23*fullH
  const range=Math.max(fullH*1.32,win*.79)
  startY=eased+at-start
  endY=startY+range
  const t=small?1:clamp((start-at)/range)
  open=animate?t:Number(t>.52)

  // Start slowly, accelerate around the loop, then run out past the right edge.
  const draw=small?(.125*win-top)/(.96*win):(.184*win-top)/(.48*w)
  const ink=small?clamp(draw):lineProgress(draw)
  stroke.style.strokeDashoffset=animate?1-ink:0
  stroke.style.visibility=ink===0&&animate?'hidden':'visible'
  const copyOffset=animate?Math.max(-.09*w,Math.min(w*.04,top*(small?.15:.125))):0
  statement.style.opacity=small?1:1-smooth(clamp((open-.29)/.11))
  statement.style.visibility=!small&&open>.4?'hidden':'visible'
  statement.style.transform='translateY('+copyOffset+'px)'

  const expanded=small||open===1
  const limit=film.clientHeight-fullH-win*.093
  let boxWidth=expanded?width:initialW,boxHeight=expanded?fullH:initialH
  let offset=expanded&&!small?Math.max(0,Math.min(limit,dock-at)):0
  let left=0
  shape=null
  if(open>0&&open<1){
    shape=surface(open,width,fullH)
    const correction=(initialH-.505*fullH)*(1-smooth(open))
    boxWidth=shape.w
    boxHeight=shape.h+correction
    offset=dock-at+shape.y
    left=shape.x
    if(!warp&&cover)warp=createWarp(canvas)
    outline.setAttribute('d',shape.path)
  }
  reel.classList.toggle('warping',!!shape)
  reel.style.clipPath=shape?'url(#stretch)':'none'
  reel.style.borderRadius=shape?'0':'min(1.55vw,24px)'
  reel.style.width=boxWidth+'px'
  reel.style.height=boxHeight+'px'
  reel.style.left=left+'px'
  reel.style.top=offset+'px'
  if(!shape)warp?.(null)
  else if(!playFrame)warp?.(shape)
  const tint=small?0:1-smooth(clamp((open-.29)/.4))
  reel.style.setProperty('--tint',tint)
  reel.style.setProperty('--compact',small?0:1-smooth(clamp(open/.17)))
  film.style.setProperty('--open',smooth(clamp((open-.88)/.12)))
  film.style.setProperty('--caption',small?1:smooth(clamp((open+.085)/.105)))
  film.style.setProperty('--play-size',smooth(clamp((open-.65)/.22)))
  const center=expanded?offset+fullH/2:Math.max(dock+fullH/2-at,win*.995-at-(start-at)*.85)
  watch.style.top=center+'px'
  film.style.setProperty('--film-base',(offset+boxHeight)+'px')
  marks[0].style.top=(offset-Math.max(22,width*.028))+'px'
  marks[1].style.top=(offset+boxHeight+Math.max(12,width*.014))+'px'
  indicator.style.setProperty('--y',400*clamp(y/Math.max(1,document.documentElement.scrollHeight-win))+'%')
  window.dispatchEvent(new Event('layout-painted'))
  if(eased!==y)schedule()
  else prevTime=0
}
function schedule(){
  if(!frame)frame=requestAnimationFrame(layout)
}
// A single desktop wheel gesture can finish the unfurl. Never intercept
// native scrolling, and give the next gesture immediate control.
let timer,settling=0
function cancelSettle(){
  clearTimeout(timer)
  cancelAnimationFrame(settling)
  settling=0
}
addEventListener('wheel',e=>{
  cancelSettle()
  if(!running||touchScroll.matches||mobile.matches||reduced.matches||e.ctrlKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return
  const down=e.deltaY>0
  timer=setTimeout(()=>{
    const from=scrollY
    const range=endY-startY
    const progress=(from-startY)/range
    if(!running||!range||progress<.035||progress>.965)return
    const to=down?Math.min(endY+8,document.documentElement.scrollHeight-innerHeight):startY-8
    const duration=350+470*Math.abs(to-from)/range
    const start=performance.now()
    function travel(now){
      const t=clamp((now-start)/duration)
      scrollTo({top:from+(to-from)*smooth(t),behavior:'instant'})
      settling=t<1?requestAnimationFrame(travel):0
    }
    settling=requestAnimationFrame(travel)
  },130)
},{passive:true})
for(const type of ['pointerdown','touchstart','keydown','resize','blur'])addEventListener(type,cancelSettle,{passive:true})
addEventListener('scroll',()=>{
  indicator.classList.add('scrolling')
  clearTimeout(hide)
  hide=setTimeout(()=>indicator.classList.remove('scrolling'),700)
  schedule()
},{passive:true})
touchScroll.addEventListener('change',()=>{
  document.documentElement.style.removeProperty('--drift')
  document.documentElement.style.removeProperty('--pin')
  schedule()
})
addEventListener('resize',schedule)
document.addEventListener('visibilitychange',refresh)
new ResizeObserver(schedule).observe(section)
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible)reel.classList.add("preview")
  refresh()
}).observe(reel)

export function studio(active,chinese){
  running=active
  zh=chinese
  if(!running)cancelSettle()
  reel.ariaLabel=zh?'播放企业宣传片，时长 40 秒':'Play the company film, 40 seconds'
  schedule()
  refresh()
}
