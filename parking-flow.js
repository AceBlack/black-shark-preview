import {simulate} from './parking-queue.js'

const $=selector=>document.querySelector(selector)
const fmt=t=>[Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':')
const smooth=t=>t*t*(3-2*t)
function makeLane(section,tr){
 const road=section.querySelector('.lane'),counter=section.querySelector('.lane-title span')
 const arm=document.createElement('div')
 arm.className='gate'
 road.append(arm)
 const sprites=Array.from({length:12},()=>{
  const car=document.createElement('div')
  car.className='flow-car'
  road.append(car)
  return car
 })
 let last=''
 return (cars,t,spacing)=>{
  const front=cars.findIndex(car=>car.clear>t)
  const current=cars[front]
  const queued=cars.filter(c=>c.arrived<=t&&c.start>t).length
  const passed=front<0?cars.length:front
  const message=tr(queued+' waiting · '+passed+' through','排队 '+queued+' 辆 · 已通过 '+passed+' 辆')
  if(last!==message){counter.textContent=message;last=message}
  const previous=cars[passed-1]
  const remaining=current?current.clear-t:Infinity
  const release=smooth(Math.max(0,1-remaining/1.4))
  const raised=current&&remaining<2.3?smooth(Math.min(1,(2.3-remaining)/.9)):
   previous&&t-previous.clear<1?1-smooth(t-previous.clear):0
  arm.style.transform='scaleY('+(1-.94*raised)+')'
  road.classList.toggle('clear',raised>.6)
  for(const [j,sprite] of sprites.entries()){
   const i=passed+j-1,car=cars[i]
   const visible=car&&front>=0&&(j?car.arrived<=t:t-car.clear<1.3)
   sprite.hidden=!visible
   if(!visible)continue
   const x=j===0?1.4+(t-car.clear)*2.5:
    j===1?1.4*release:1-j+release
   // Approach from the left. A car already in the queue moves forward
   // only when the previous vehicle leaves the gate.
   const entry=smooth(Math.min(1,(t-car.arrived)/1.65))
   const position=x-Math.max(0,x+8.4)*(1-entry)
   sprite.style.transform='translate3d('+position*spacing+'px,0,0)'
   sprite.style.opacity=j===0?Math.max(0,1-(t-car.clear)/1.3):entry
   sprite.classList.toggle('paid',car.paid)
   sprite.classList.toggle('stopped',j>0&&remaining>1.4)
  }
 }
}

export function exitComparison(playing,tr){
 const lanes=[...document.querySelectorAll('.scenario')].map(section=>makeLane(section,tr))
 const fields=[...document.querySelectorAll('#exit-flow .ranges input')]
 const scrub=$('#flow-clock'),button=$('#run-flow'),clock=$('#elapsed')
 const lane=$('.lane')
 let spacing=0,models,end,time=240,preview=true,running=false,visible=false,frame=0,last
 function update(){
  lanes.forEach((paint,i)=>paint(models[i].cars,time,spacing))
  const stamp=fmt(time)
  if(clock.textContent!==stamp)clock.textContent=stamp
  scrub.value=Math.floor(time)
  scrub.setAttribute('aria-valuetext',stamp)
  scrub.style.setProperty('--fill',100*time/end+'%')
 }
 function label(){
  button.textContent=running?tr('Pause','暂停'):time>=end?tr('Replay','重播'):tr('Play','播放')
  button.setAttribute('aria-pressed',String(running))
  button.disabled=!playing()
 }
 function refresh(){
  const [count,delay,share]=fields.map(field=>field.valueAsNumber)
  fields.forEach((field,i)=>{
   field.previousElementSibling.value=field.value+['',tr(' s',' 秒'),'%'][i]
   field.style.setProperty('--fill',100*(field.valueAsNumber-field.min)/(field.max-field.min)+'%')
  })
  models=[simulate(count,delay,0),simulate(count,delay,share)]
  end=Math.ceil(models[0].clear)
  scrub.max=end
  time=Math.min(time,end)
  const seconds=n=>Number(n.toFixed(1))+tr(' s',' 秒')
  const [before,after]=models
  $('#before-wait').textContent=seconds(before.mean)
  $('#after-wait').textContent=seconds(after.mean)
  $('#queue-note').textContent=before.mean-after.mean>.05?
   tr('Average wait falls by '+seconds(before.mean-after.mean)+' per vehicle in this example.','按当前假设，每辆车平均少排队 '+seconds(before.mean-after.mean)+'。'):
   tr('The average wait is unchanged with these settings.','按当前假设，两种方式的平均排队时间相同。')
  label()
  update()
 }
 function tick(now){
  frame=0
  if(!canRun())return
  time=Math.min(end,time+Math.min(80,now-last)*end/20000)
  last=now
  if(time>=end){running=false;label()}
  update()
  if(running)frame=requestAnimationFrame(tick)
 }
 const canRun=()=>visible&&running&&!document.hidden&&!$('dialog[open]')&&playing()
 function resume(){
  if(!playing())running=false
  if(canRun()&&!frame){last=performance.now();frame=requestAnimationFrame(tick)}
  label()
 }
 button.onclick=()=>{
  if(!running&&(time>=end||preview))time=0
  preview=false
  running=!running
  update()
  resume()
 }
 scrub.oninput=()=>{running=false;preview=false;time=scrub.valueAsNumber;label();update()}
 fields.forEach(el=>el.oninput=()=>{running=false;refresh()})
 new ResizeObserver(()=>{
  spacing=lane.clientWidth*.099
  update()
 }).observe(lane)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe($('.simulation'))
 const watch=new MutationObserver(resume)
 watch.observe(document.body,{attributes:true,attributeFilter:['class']})
 for(const panel of document.querySelectorAll('dialog'))watch.observe(panel,{attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',resume)
 return {refresh}
}
