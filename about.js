import {companyHistory} from './history.js'
import {expertise} from './expertise.js'
import {teamControls} from './team.js'
import {initialChinese,setLanguage} from './language.js'
const $=s=>document.querySelector(s)
const dialog=$('dialog'),motion=$('#motion'),sky=$('.sky'),canvas=$('.sky canvas')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let zh=initialChinese,running=!reduced.matches
let revealing=!!document.querySelector("#loading:not([hidden])")
let frame,previousProgress,progress,time=0,last=0,draw,x=-2,y=-2,mx=-2,my=-2
const updateExpertise=expertise(()=>running)
const historyPanel=companyHistory(()=>running)
const crew=teamControls($('.crew'),request)
function language(){
  setLanguage(zh)
  for(const link of document.querySelectorAll('[data-profile]')){
    link.href='media/Black-Shark-Profile-'+(zh?'zh':'en')+'.'+link.dataset.profile
  }
  $('#prev').ariaLabel=zh?'上一项':'Previous'
  $('#next').ariaLabel=zh?'下一项':'Next'
  $('#close').ariaLabel=zh?'关闭':'Close'
}
language()
function refresh(){
  previousProgress=null
  updateExpertise()
  historyPanel(zh)
  $('.crew').classList.toggle('motion-off',!running)
  motion.classList.toggle('paused',!running)
  motion.ariaLabel=running?(zh?'暂停动画':'Pause motion'):(zh?'播放动画':'Play motion')
  request()
}
motion.onclick=()=>{running=!running;refresh()}
reduced.onchange=()=>{running=!reduced.matches;refresh()}
document.querySelectorAll('[data-panel]').forEach(button=>button.onclick=()=>{
  $('#menu').hidden=false
  $('#panel-title').textContent=zh?'菜单':'Menu'
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  $('#close').focus({preventScroll:true})
})
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a'))dialog.close()}
dialog.onclose=refresh
for(const modal of [$('#showreel'),$('#connections')])modal.addEventListener('close',refresh)
$('#lang').onclick=()=>{zh=!zh;language();refresh();dialog.close()}

const slides=[...document.querySelectorAll('.slides article')]
const roles=[...document.querySelectorAll('.practice-roles button')]
let index=0,drag,leaving=false
function selectSlide(next,direction=0){
  if(next===index)return
  slides[index].hidden=true
  roles[index].setAttribute('aria-pressed','false')
  index=next
  roles[index].setAttribute('aria-pressed','true')
  const slide=slides[index]
  slide.hidden=false
  if(!running||!direction)return
  const timing={duration:620,easing:'cubic-bezier(.19,.75,.2,1)'}
  const edge=direction>0?'0 100% 0 0':'0 0 0 100%'
  slide.querySelector('img').animate([
    {clipPath:'inset('+edge+' round 16px)',transform:'scale(1.04)'},
    {clipPath:'inset(0 round 16px)',transform:'none'}
  ],timing)
  slide.querySelector('div').animate([
    {opacity:0,transform:'translateX('+direction*36+'px)'},
    {opacity:1,transform:'none'}
  ],{...timing,delay:80,fill:'backwards'})
}
function shift(direction){
  selectSlide((index+direction+slides.length)%slides.length,direction)
}
roles.forEach((button,i)=>{
  button.onclick=()=>selectSlide(i,Math.sign(i-index))
  button.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    shift(e.key==='ArrowLeft'?-1:1)
    roles[index].focus({preventScroll:true})
  }
})
$('#prev').onclick=()=>shift(-1)
$('#next').onclick=()=>shift(1)
$('.slides').onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
  e.currentTarget.setPointerCapture(e.pointerId)
}
$('.slides').onpointercancel=$('.slides').onlostpointercapture=e=>{
  if(drag?.id===e.pointerId)drag=null
}
$('.slides').onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=drag.x-e.clientX,dy=drag.y-e.clientY
  drag=null
  if(Math.abs(dx)>Math.max(40,Math.abs(dy)))shift(Math.sign(dx))
}
const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    reveal.unobserve(entry.target)
    if(running)entry.target.animate([{opacity:0,transform:'translateY(56px)'},{opacity:1,transform:'none'}],{duration:820,easing:'cubic-bezier(.19,.75,.2,1)'})
  }
})
document.querySelectorAll('#practice h2,.slides').forEach(el=>reveal.observe(el))

function request(){frame??=requestAnimationFrame(render)}
function render(now){
  frame=null
  const w=sky.clientWidth,h=sky.clientHeight
  const distance=$('#voyage').offsetHeight-h
  const target=Math.min(distance,Math.max(0,scrollY))/(3.3*h)
  if(document.hidden||$('dialog[open]'))return
  const dt=Math.min(.065,(now-last)/1000)
  if(!running||progress==null||Math.abs(target-progress)>.56||Math.abs(target-progress)<.0003)progress=target
  else progress+=(target-progress)*(1-Math.exp(-13*dt))
  const p=progress
  if(scrollY>=distance+h-1&&previousProgress===p)return
  if(running&&!revealing){
    time+=dt
    if(mx<0){x=y=-2}
    else if(x<0){x=mx;y=my}
    else{
      const damp=1-Math.exp(-15*dt)
      x+=(mx-x)*damp;y+=(my-y)*damp
    }
    request()
  }
  last=now
  function ease(a,b){
    const f=Math.min(1,Math.max(0,(p-a)/(b-a)))
    return f*f*(3-2*f)
  }
  const start=ease(0,.185),fold=ease(0,.52)**.58,fall=ease(.29,.81),end=ease(.65,1.05)
  const title=1-ease(.006,.109)
  $('h1').style.opacity=$('.voyage-links').style.opacity=title
  $('.voyage-links').style.visibility=title?'visible':'hidden'
  const team=crew(p,dt,zh,running,ease,scrollY>=distance)
  // Follow the last visible caption once per descent, then leave the reader in control.
  if(scrollY<distance-h*.12)leaving=false
  if(scrollY>=distance&&!leaving){
    leaving=true
    selectSlide(team.shown??0)
  }
  draw?.(time,fold,fall,x,y,w,h,start,end,title,p,team)
  if(previousProgress===p)return
  previousProgress=p
  if(!draw)$('.sky img').style.opacity=(.65+.35*start)*(1-end*.87)
  $('.sky img').style.transform='translateY('+(24*(1-start)-10*fold+25*fall)+'%) scale('+(1.31-.49*fold-.32*fall)+')'
  const motionScale=reduced.matches?0:1
  // The two captions leave in sequence. Each incoming line has its own delay.
  for(const [i,el] of document.querySelectorAll('#identity p').entries()){
    const enter=ease(.08,.155)
    const exit=i?ease(.604,.705):ease(.544,.658)
    el.style.opacity=enter*(1-Math.pow(exit,2))
    el.style.transform='translateX('+((i?1:-1)*(1-enter)*18)+'%) translateX('+(-exit*(i?94:53)*motionScale)+'vw)'
  }
  for(const [i,line] of document.querySelectorAll('#story span').entries()){
    const offset=(i>2 ? .058 : 0)+(i%3)*.013
    const enter=ease(.644+offset,.811+offset)
    const exit=ease(.942+offset,1.104+offset)
    line.style.opacity=enter*(1-exit*exit)
    line.style.transform='translateX('+((1-enter)*(i<3?87:66)-exit*(i<3?63:92))*motionScale+'vw)'
  }
}
window.addEventListener('pointermove',e=>{
  if(!e.isPrimary||scrollY>sky.clientHeight*5.2)return
  mx=e.clientX/innerWidth;my=e.clientY/innerHeight
})
window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')mx=my=-2})
window.addEventListener('pointercancel',()=>{mx=my=-2})
document.documentElement.onpointerleave=()=>{mx=my=-2}
for(const event of ['scroll','resize','pageshow','visibilitychange'])window.addEventListener(event,request)
canvas.addEventListener('webglcontextlost',()=>{draw=null;sky.classList.remove("ready");previousProgress=null;request()})
addEventListener('studio-reveal',()=>{revealing=false;request()},{once:true})
refresh()
try{
  const {orbit}=await import('./orbit.js')
  await document.fonts.load("440 400px Geist")
  draw=orbit(canvas,request)
  sky.classList.add("ready")
  previousProgress=null
  request()
}catch(error){console.warn(error)}
finally{window.arrival?.(100)}
