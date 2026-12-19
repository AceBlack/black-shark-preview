import {exitComparison} from './parking-flow.js'
import {earningsRing} from './parking-ring.js'
import {initialChinese,setLanguage} from './language.js'
import {pageControls} from './page-controls.js'
const $=s=>document.querySelector(s)
const pin=$('.pin'),scene=$('.scene'),pay=$('#pay'),replay=$('#replay')
const switches=[...document.querySelectorAll('.switches button')]
let detail=0,restarting=false
function selectStatus(index){
 detail=index
 switches.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
 wake()
}
switches.forEach((b,i)=>b.onclick=()=>selectStatus(i))
const events=[...document.querySelectorAll('.timeline button')]
const inputs=[...document.querySelectorAll('#income .ranges input')]
const compact=matchMedia('(max-width:760px),(max-aspect-ratio:4/5)')
const wide=matchMedia('(orientation:landscape) and (max-height:540px)')
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
let zh=initialChinese,stage='due',clip='',elapsed=0,selected=0
let model,visible=false,last=0,frame=0,blend=0
const tr=(en,cn)=>zh?cn:en
const playing=pageControls(language)
const flow=exitComparison(playing,tr)
function language(value){
 zh=value
 setLanguage(zh)
 flow.refresh()
 display()
 timeline()
 estimate()
 scroll()
}
function display(){
 const copy={
  reserve:tr('Bay reserved · A18','已预约 · A18 准备入位'),
  confirmed:tr('Payment received · ¥12','缴费成功 · 已收 ¥12'),
  approach:tr('Entry authorized','入位确认 · 抬杆中'),
  enter:tr('Reversing into bay','车辆倒入车位'),
  secure:tr('Parked · Lowering arm','已停稳 · 落杆中'),
  due:tr('2 h · ¥12 due','已停 2 小时 · 待付 ¥12'),
  paid:tr('¥12 paid · Raising arm','已付 ¥12 · 抬杆中'),
  depart:tr('Cleared to leave','已放行 · 车辆驶出'),
  clear:tr('Vehicle clear · Closing','车辆已驶离 · 落杆中'),
  free:tr('Available · ¥12 settled','车位空闲 · 已结算 ¥12')
 }
 const readout=$('#state')
 readout.textContent=copy[stage]
 readout.classList.toggle('authorized',!['due','secure'].includes(stage))
 if(playing())readout.animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:230})
 pay.textContent=stage==='free'?tr('Park again →','再次入位 →'):clip?tr('Skip animation','跳过动画'):tr('Simulate payment ↗','模拟缴费放行 ↗')
 replay.disabled=!!clip||stage==='free'
}
const garage=$('.garage'),tour=$('#tour'),presets=[...document.querySelectorAll('.examples button')]
const money=cents=>'¥'+(cents/100).toLocaleString(zh?'zh-CN':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
let visit,automatic=false,timeout=0,onscreen=false
function schedule(){
 clearTimeout(timeout)
 if(!playing())automatic=false
 tour.setAttribute('aria-pressed',String(automatic))
 tour.textContent=automatic?tr('Pause','暂停演示'):tr('Play the day','播放一天')
 if(automatic&&onscreen&&!document.hidden&&!$('dialog[open]')){
  timeout=setTimeout(()=>{
   if(selected===3){automatic=false;schedule();return}
   selected++
   timeline()
  },[2800,4200,5400,3200][selected])
 }
}
function timeline(){
 events.forEach((b,i)=>b.setAttribute('aria-pressed',String(selected===i)))
 $('.timeline').style.setProperty('--index',selected)
 garage.dataset.step=selected
 $('#sharing').classList.toggle('night',selected===3)
 visit?.select(selected)
 const rate=inputs[3].valueAsNumber,share=inputs[4].valueAsNumber
 const fee=2*rate*100,owner=2*rate*share
 const notes=[
  tr('The owner offers A18 from 09:00 to 18:00. The operator only accepts bookings that end before the owner returns.','业主白天开车上班，把 A18 开放到 18:00。物业只接收能在共享时段内结束的停车预约。'),
  tr('A visitor parks in A18. Billing starts at ¥'+rate+' per hour. The operator marks the bay occupied to prevent double bookings.','访客停稳后，A18 变为占用，暂停接单。系统从 10:00 开始按每小时 '+rate+' 元计费。'),
  tr('The visitor pays ¥'+2*rate+' for two hours. The owner receives '+share+'% and the operator gets the rest. A18 reopens once the car leaves.','访客停车 2 小时，支付 '+2*rate+' 元。业主按 '+share+'% 分成，其余归运营方。车辆离场后，A18 再次开放。'),
  tr('Sharing ends at 18:00. A18 is reserved for the owner again. Staff handle overstays under the agreed rules.','18:00 停止共享，A18 恢复为业主专用。若访客超时未离场，物业按事先约定的规则联系处理。')
 ]
 const note=$('#shift-note')
 note.textContent=notes[selected]
 const order=selected===0?[
  [tr('Available','开放时长'),'9'+tr(' h',' 小时')],
  [tr('Per hour','每小时收费'),'¥'+rate],
  [tr('Owner share','业主比例'),share+'%']
 ]:selected===1?[
  [tr('Arrival','入位时间'),'10:00'],
  [tr('Per hour','每小时收费'),'¥'+rate],
  [tr('Booked until','预计离场'),'12:00']
 ]:[
  [tr('Fee','停车费'),money(fee)],
  [tr('Owner','业主分成'),money(owner)],
  [tr('Operator','运营方分成'),money(fee-owner)]
 ]
 $('.order small').textContent=[tr('A18　/　Sharing terms','A18　/　共享规则'),tr('A18　/　Visit in progress','A18　/　计费中'),tr('A18　/　Example payout','A18　/　模拟订单分账'),tr('A18　/　Today’s payout','A18　/　今日分账')][selected]
 const amounts=[$('#visit-fee'),$('#visit-owner'),$('#visit-operator')]
 amounts.forEach((el,i)=>{
  el.previousElementSibling.textContent=order[i][0]
  el.textContent=order[i][1]
  if(playing()&&selected===2)el.animate([{opacity:.1,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:470,delay:i*110,fill:'backwards'})
 })
 if(playing())note.animate([{opacity:.1,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:350})
 schedule()
}
events.forEach((b,i)=>b.onclick=()=>{automatic=false;selected=i;timeline()})
tour.onclick=()=>{
 automatic=!automatic
 if(automatic&&selected===3){selected=0;timeline()}
 else schedule()
}
new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;schedule()},{threshold:.18}).observe(garage)
const loadGarage=new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)return
 loadGarage.disconnect()
 import('./parking-garage.js').then(({createGarage})=>{
  visit=createGarage(garage,playing)
  visit.select(selected)
 }).catch(error=>console.warn('Using the shared bay plan',error))
},{rootMargin:'400px'})
loadGarage.observe(garage)
const chart=earningsRing($('.chart canvas'),playing)
const watchPlayback=new MutationObserver(()=>{schedule();visit?.wake();chart.wake()})
watchPlayback.observe(document.body,{attributes:true,attributeFilter:['class']})
for(const panel of document.querySelectorAll('dialog'))watchPlayback.observe(panel,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',()=>{schedule();visit?.wake();chart.wake()})
function estimate(){
 const [days,hours,usage,rate,share]=inputs.map(el=>el.valueAsNumber)
 inputs.forEach((el,i)=>{
  const value=[days,hours,usage+'%','¥'+rate,share+'%'][i]
  el.previousElementSibling.value=value
  el.setAttribute('aria-valuetext',String(value))
  el.style.setProperty('--fill',100*(el.valueAsNumber-el.min)/(el.max-el.min)+'%')
 })
 const units=days*hours*usage // hundredths of an hour
 const total=units*rate,owner=Math.round(total*share/100)
 presets.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.days===days&&+b.dataset.hours===hours)))
 $('#paid').textContent=units/100+tr(' h',' 小时')
 $('#gross').textContent=money(total)
 $('#operator').textContent=money(total-owner)
 $('#earn').textContent=money(owner)
 $('#earn').classList.toggle('long',owner>=100000)
 $('#ratio').textContent=share+'%'
 $('#remainder').textContent=100-share+'%'
 chart.update(share,total>0)
}
presets.forEach(button=>button.onclick=()=>{
 inputs[0].value=button.dataset.days
 inputs[1].value=button.dataset.hours
 estimate()
})
inputs.forEach((el,i)=>el.oninput=()=>{estimate();if(i>=3)timeline()})
$('#defaults').onclick=()=>{inputs.forEach(el=>el.value=el.defaultValue);estimate();timeline()}

// Seconds on the demo clock. The arm stays vertical until the rear bumper
// has cleared the threshold or the reversing car has come to a complete stop.
const confirmEnd=.64,openEnd=1.76,roll=1.94,travelTime=2.78
const closeAt=roll+travelTime+.12,duration=closeAt+1.08
function pose(){
 let lift=0,drive=stage==='free'?1:0
 let pitch=0,ignition=0,flash=0,focus=0,reset=0
 if(clip){
  const t=elapsed,enter=clip==='in'
  const r=clamp((t-roll)/travelTime)
  const u=clamp((t-confirmEnd)/(openEnd-confirmEnd))
  const down=clamp((t-closeAt)/(duration-closeAt))
  // Ease into the motor stroke and settle against the stop.
  lift=(Math.cos(Math.PI*down)-Math.cos(Math.PI*u))*.5
  flash=smooth(t/.84)
  focus=smooth(t/.74)*(1-smooth((t-.78)/1.12))
  ignition=smooth((t-1.03)/.75)*(1-smooth((t-closeAt)/.68))
  if(enter){
   drive=(1-r)**2*(1+.38*r)
   pitch=-.017*Math.sin(Math.PI*smooth((r-.68)/.32))
   reset=restarting?1-smooth(t/.54):0
   if(reset)drive=0
  }else{
   drive=r*r*(1.96-.96*r)
   pitch=-.014*Math.sin(Math.PI*smooth(r/.44))
  }
  const next=t<confirmEnd?(enter?'reserve':'confirmed'):t<roll?(enter?'approach':'paid'):t<closeAt?(enter?'enter':'depart'):(enter?'secure':'clear')
  if(next!==stage){stage=next;display()}
 }
 return {lift,drive,stage,blend,detail,pitch,ignition,flash,focus,reset}
}
function finish(){
 stage=clip==='in'?'due':'free'
 clip=''
 display()
 wake()
}
function start(name){
 restarting=name==='in'&&stage==='due'
 clip=name
 elapsed=0
 last=performance.now()
 if(!playing())return finish()
 pose()
 wake()
}
pay.onclick=()=>clip?finish():start(stage==='free'?'in':'out')
replay.onclick=()=>start('in')
function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render)}
function render(now){
 frame=0
 if(!visible||document.hidden||$('dialog[open]'))return
 const dt=Math.min(.065,Math.max(0,(now-last)/1000))
 last=now
 if(clip){
  elapsed+=dt
  if(elapsed>=duration||!playing())finish()
 }
 const state=pose()
 if(model)model.draw(state,playing()?dt:0,now)
 if(!scene.classList.contains('ready')){
  scene.style.setProperty('--drive',state.drive*180+'%')
  scene.style.setProperty('--visible',(1-smooth((state.drive-.4)*2))*(1-blend)*(state.reset||1))
  scene.style.setProperty('--lift',-90*(blend>.5?Number(detail===1):state.lift)+'deg')
 }
 if(playing()&&(clip||model))wake()
}
function scroll(){
 const p=clamp(scrollY/(pin.parentElement.offsetHeight-pin.offsetHeight))
 blend=smooth((p-.13)/.64)
 const exit=smooth((p-.08)/.24),enter=smooth((p-.52)/.31)
 const shade=smooth((p-.2)/.42)
 pin.style.setProperty('--blend',shade)
 pin.style.setProperty('--wash',.72*Math.sin(Math.PI*shade)**2)
 for(const el of [$('.intro'),$('.console'),$('.play-film')]){
  el.style.opacity=1-exit
  el.style.visibility=exit===1?'hidden':'visible'
  el.style.transform='translateY('+(-42*exit*playing())+'px)'
 }
 const close=$('.closeup')
 close.style.opacity=enter
 close.style.visibility=enter?'visible':'hidden'
 const phone=compact.matches&&!wide.matches
 scene.style.transform=phone?'translateY('+blend*(pin.offsetHeight<670?44:30)+'%)':wide.matches?'none':'translateX('+(-65*blend)+'%)'
 wake()
}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(pin)
new MutationObserver(scroll).observe(document.body,{attributes:true,attributeFilter:['class']})
const playbackState=new MutationObserver(wake)
for(const panel of document.querySelectorAll('dialog'))playbackState.observe(panel,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',wake)
addEventListener('scroll',scroll,{passive:true})
addEventListener('resize',scroll)
selectStatus(0)
language(zh)
import('./parking-model.js').then(({createParking})=>{
 model=createParking(scene,wake)
 wake()
}).catch(error=>console.warn('Using the illustrated parking demo',error))
