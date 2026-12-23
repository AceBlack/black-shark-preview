// The same selection drives the scroll story and the touch / keyboard controls.
export function companyHistory(playing){
 const root=document.querySelector('#history')
 const stage=root.querySelector('.history-stage'),visual=root.querySelector('.history-visual')
 const canvas=visual.querySelector('canvas'),scale=root.querySelector('.history-scale')
 const stops=[...scale.children],stories=[...root.querySelectorAll('article')]
 const [prev,next]=root.querySelectorAll('.history-arrows button')
 const last=stops.length-1
 const proposed=root.dataset.years?.split(' ')
 let index=0,visible=false,frame,scene,started=false,press=null,zh
 let dirty=true,lost=false,reading=false,viewWidth=innerWidth
 let mouseX=0,mouseY=0,shift=0
 if(proposed){
  root.querySelector('.history-note').hidden=false
  proposed.forEach((year,i)=>stories[i+1].querySelector('.history-mark').textContent=year)
 }
 root.classList.add('guided')
 const limit=n=>Math.min(last,Math.max(0,n))
 function select(i,animate=true){
  const before=index
  index=limit(i)
  scale.style.setProperty('--step',index)
  for(const [j,button] of stops.entries()){
   button.setAttribute('aria-pressed',j===index)
   stories[j].hidden=j!==index
  }
  prev.disabled=index===0
  next.disabled=index===last
  if(animate&&before!==index&&playing()){
   const direction=Math.sign(index-before)
   for(const [j,node] of [...stories[index].children].entries()){
    node.getAnimations().forEach(a=>a.cancel())
    node.animate([{opacity:0,transform:`translateY(${direction*(j===0?40:20)}px)`},{opacity:1,transform:'none'}],
     {duration:540,delay:j*43,fill:'backwards',easing:'cubic-bezier(.16,.78,.2,1)'})
   }
  }
  wake()
 }
 function align(restore=false){
  const length=root.offsetHeight-stage.offsetHeight
  if(length>1||restore){
   const top=scrollY+root.getBoundingClientRect().top+index/last*Math.max(0,length)
   scrollTo({top,behavior:'instant'})
  }
 }
 function jump(i){select(i);align()}
 stops.forEach((button,i)=>{
  button.onclick=()=>jump(i)
  button.onkeydown=e=>{
   const to={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:last}[e.key]
   if(to===undefined)return
   e.preventDefault()
   jump(to)
   stops[index].focus({preventScroll:true})
  }
 })
 prev.onclick=()=>jump(index-1)
 next.onclick=()=>jump(index+1)
 function leave(){mouseX=mouseY=0;press=null}
 stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button,a'))return
  press={x:e.clientX,y:e.clientY,id:e.pointerId}
  stage.setPointerCapture(e.pointerId)
 })
 stage.addEventListener('pointerup',e=>{
  if(e.pointerId!==press?.id)return
  const dx=e.clientX-press.x,dy=e.clientY-press.y
  press=null
  if(Math.abs(dx)>Math.max(44,1.25*Math.abs(dy)))jump(index-Math.sign(dx))
 })
 stage.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||!playing())return
  const rect=stage.getBoundingClientRect()
  mouseX=2*(e.clientX-rect.left)/rect.width-1
  mouseY=2*(e.clientY-rect.top)/rect.height-1
 })
 stage.addEventListener('pointercancel',leave)
 stage.addEventListener('pointerleave',leave)

 function measure(){
  const box=root.getBoundingClientRect(),h=stage.offsetHeight
  if(viewWidth===innerWidth)reading=box.top<innerHeight*.28&&box.bottom>innerHeight*.6
  const length=root.offsetHeight-h
  shift=Math.max(-1,Math.min(1,(box.top+Math.max(0,Math.min(length,-box.top)))/h))
  if(length>1){
   const i=limit(Math.round(-box.top/length*last))
   if(i!==index)select(i)
  }
 }
 function wake(){
  if(visible&&!frame&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function paint(now){
  frame=null
  if(!visible||document.hidden||document.querySelector('dialog[open]'))return
  if(dirty){dirty=false;measure()}
  if(!scene||lost)return
  const live=playing()
  scene(now,index,live?mouseX:0,live?mouseY:0,live?shift:0,live)
  if(live)wake()
 }
 new IntersectionObserver(([entry])=>{
  dirty=true
  visible=entry.isIntersecting
  if(!visible&&innerWidth===viewWidth)reading=false
  if(visible&&!started){
   started=true
   import('./history-art.js').then(({historyArt})=>{
    scene=historyArt(canvas)
    visual.classList.add('ready')
    wake()
   }).catch(()=>visual.classList.remove('ready'))
  }
  wake()
 },{rootMargin:'160px'}).observe(root)
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  visual.classList.remove('ready')
  lost=true
 })
 canvas.addEventListener('webglcontextrestored',()=>{
  lost=false
  if(scene)visual.classList.add('ready')
  wake()
 })
 function invalidate(){dirty=true;wake()}
 new ResizeObserver(invalidate).observe(stage)
 addEventListener('scroll',invalidate,{passive:true})
 // The preceding voyage changes by several screens on rotation.
 addEventListener('resize',()=>{
  if(viewWidth!==innerWidth){
   viewWidth=innerWidth
   if(reading)align(true)
  }
  invalidate()
 })
 document.addEventListener('visibilitychange',wake)
 document.addEventListener('close',wake,true)
 select(0,false)
 return chinese=>{
  dirty=true
  zh=chinese
  root.classList.toggle('no-motion',!playing())
  if(!playing())root.getAnimations({subtree:true}).forEach(a=>a.cancel())
  prev.ariaLabel=zh?'上一阶段':'Previous chapter'
  next.ariaLabel=zh?'下一阶段':'Next chapter'
  if(proposed){
   const dates=['2019',...proposed,zh?'至今':'Now']
   stops.forEach((s,i)=>s.firstElementChild.textContent=dates[i])
  }
  wake()
 }
}
