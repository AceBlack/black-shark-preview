import {initialChinese,setLanguage} from './language.js'
import {pageControls} from './page-controls.js'
const $=s=>document.querySelector(s)
const sites=[
 [['Garage','Directory','Store'],['地下车库','楼层导视屏','目标店铺'],
  ['Link garage zones and store listings. Save the parking location so shoppers can retrace their steps after a visit.','把地库分区与商场店铺目录接起来。进入商场时记下停车位置，购物结束后从店铺反向寻车。'],
  ['Pilot check · Can shoppers return to the right level and bay?', '试点核对 · 能否从店铺返回正确楼层和车位？']],
 [['Outpatient lobby','Check-in','Waiting area'],['门诊大厅','科室报到台','候诊区'],
  ['Translate the department on an appointment into a building, floor and check-in point. Show visitors which lift reaches that floor.','把预约单上的科室对应到楼栋、楼层和报到台，告诉初次来院的访客该乘哪部电梯。'],
  ['Pilot check · Does the route reflect a temporary department move?', '试点核对 · 科室临时搬迁后，报到地点是否已更新？']],
 [['Venue gate','Concourse','Seating block'],['场馆入口','看台通道','座席分区'],
  ['Match the seating block on a ticket to an entrance. Let spectators preview the route before arriving at a busy venue.','用票面上的看台分区匹配入口，观众出发前就能预览路线，减少到场后反复问路。'],
  ['Pilot check · Does the gate match the ticket for this event?', '试点核对 · 活动更换入口后，路线是否与当场票面一致？']],
 [['Visitor centre','Exhibit','Next stop'],['游客中心','展陈点位','下一站'],
  ['Pair a visitor map with audio commentary. After each stop, show the next exhibit and nearby visitor facilities.','在游览地图上串联景点和语音讲解。听完一站，游客可以继续找下一个展点，或查看附近服务设施。'],
  ['Pilot check · Can visitors skip a closed exhibit?', '试点核对 · 展厅临时关闭，能否绕行到下一站？']],
 [['Arrivals','Transfer hall','Platform'],['到达层','换乘大厅','目标站台'],
  ['Connect indoor and outdoor wayfinding. Mark level changes and transfer corridors at each decision point.','把室外入口和室内换乘通道放进同一条路线，在关键岔口标出楼层变化和换乘方向。'],
  ['Pilot check · Are changes of level clear at every transfer?', '试点核对 · 每个换乘点是否都标明楼层变化？']]
]
const buttons=[...document.querySelectorAll('.sectors button')]
let zh=initialChinese,selected=0
const lifts=[...document.querySelectorAll('.lift-demo button')]
let statusKnown=true
function answer(){
 lifts.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===Number(!statusKnown))))
 const message=statusKnown?
  ['Sample route · Stay on level 1, pass the information desk and take lift A to level 2. The shop is on your left.', '模拟回复 · 沿一层走廊经过服务台，乘 A 区电梯到二层，出电梯左手边就是店铺。']:
  ['Sample reply · I can’t confirm whether lift A is available. Please check with the information desk before heading upstairs.', '模拟回复 · 目前无法确认 A 区电梯是否可用。请先到一层服务台确认可用的电梯和路线。']
 $('#answer').textContent=message[+zh]
}
lifts.forEach((btn,i)=>btn.onclick=()=>{statusKnown=i===0;answer()})
function display(){
 const site=sites[selected]
 buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)))
 document.querySelectorAll('.stops span').forEach((el,i)=>{
  el.textContent=site[+zh][i]
  if(playing())el.animate([{transform:'translateY(12px)',opacity:0},{transform:'none',opacity:1}],{duration:400,delay:85*i,fill:'backwards',easing:'ease-out'})
 })
 $('#need').textContent=site[2][+zh]
 $('#examples').textContent=site[3][+zh]
 answer()
}
buttons.forEach((el,i)=>el.onclick=()=>{selected=i;display()})
const playing=pageControls(value=>{zh=value;setLanguage(zh);display();refresh()})
setLanguage(zh)
display()
const brand=$('body>.brand')
const header=$('body>nav')
const keepClear=[...document.querySelectorAll('.bay-top,.inputs,.bay-actions,.floor-tools,.destinations-map,.directions,.way-steps,.way-frame,.way-intro,#wayfinding h2,.way-detail,.way-services>div,#parking h2,.sectors,.lift-demo')]
function wordmark(){
 const brandBox=brand.getBoundingClientRect()
 const y=brandBox.bottom
 const headerBox=header.getBoundingClientRect()
 const boxes=keepClear.map(e=>e.getBoundingClientRect())
 const overlaps=box=>boxes.some(b=>b.width&&b.top<box.bottom+3&&b.bottom>box.top-3&&b.left<box.right&&b.right>box.left)
 const paper=$('#portfolio').getBoundingClientRect()
 const footer=$('.end-inner').getBoundingClientRect()
 const bay=$('.bay-demo').getBoundingClientRect()
 const overBay=bay.top<=y&&bay.bottom>=y&&bay.left<brandBox.right
 header.classList.toggle('yield-space',overlaps(headerBox))
 brand.classList.toggle('yield-space',overlaps(brandBox))
 brand.classList.toggle('on-paper',!overBay&&[paper,footer,$('#wayfinding').getBoundingClientRect(),$('#sharing').getBoundingClientRect()].some(r=>r.top<=y&&r.bottom>=y))
}
addEventListener('scroll',wordmark,{passive:true})
addEventListener('resize',wordmark)
wordmark()
const geometryObserver=new ResizeObserver(wordmark)
for(const el of keepClear)geometryObserver.observe(el)

const tr=(en,cn)=>zh?cn:en
const placeButtons=[...document.querySelectorAll('.destinations-map button')]
const floorButtons=[...document.querySelectorAll('[data-level]')]
let model,destination=1,back=false,view='split',available=false
const canvas=$('.atlas canvas')
canvas.addEventListener('webglcontextlost',()=>{available=false;routeCopy()})
canvas.addEventListener('webglcontextrestored',()=>{available=true;routeCopy()})
function routeCopy(){
 placeButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(destination===i)))
 floorButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(view===i)))
 const itinerary=['B1 A18',tr('Lift A','A 区电梯'),placeButtons[destination].textContent]
 $('#itinerary').textContent=(back?itinerary.reverse():itinerary).join(' → ')
 $('#reverse').textContent=back?tr('To store ⇄','去店铺 ⇄'):tr('Find car ⇄','反向寻车 ⇄')
 $('#explode').textContent=view==='split'?tr('Stack','合拢'):tr('Expand','展开')
 const hint=tr('Drag to rotate · Select a floor to isolate it','拖动旋转 · 点楼层单独查看')
 let info=hint
 if(!available)info=tr('Illustrative map · Follow the text directions','地图示意 · 路线请看文字指引')
 else if(view===2&&destination===0)info=tr('The café is on 1F. Expand to see the route.','咖啡店位于 1F，展开可看完整路线。')
 else if(view===1&&destination!==0)info=tr('Lift A passes 1F without a stop.','乘 A 区电梯直达，途经 1F 无需换乘。')
 else if(view===0)info=tr('A18 · The lime car marks your bay','A18 · 亮绿色车辆为您的停车位置')
 $('#map-info').textContent=info
}
function showRoute(replay=false){
 routeCopy()
 model?.update({destination,back,view,replay})
}
placeButtons.forEach((el,i)=>el.onclick=()=>{destination=i;back=false;view='split';showRoute(true)})
floorButtons.forEach((el,i)=>el.onclick=()=>{view=view===i?'split':i;showRoute(true)})
$('#explode').onclick=()=>{view=view==='split'?'stack':'split';showRoute(true)}
$('#turn').onclick=()=>model.turn()
$('#reverse').onclick=()=>{back=!back;view='split';showRoute(true)}
$('#reset-view').onclick=()=>{model.reset();view='split';destination=1;back=false;showRoute(true)}
import('./mall.js').then(({mall})=>{
 model=mall($('.atlas'),playing)
 available=true
 $('.floor-tools').hidden=false
 showRoute(true)
}).catch(error=>console.warn('Using the static map',error))

let step=0
const period=$('#window'),hours=$('#hours')
function parking(){
 const duration=Number(hours.value),cost=duration*6,finish=(9+duration)+':00'
 const conflict=period.selectedIndex===0&&duration>3
 const states=[
  [tr('Owner parking','业主自用'),tr('Set a time window and test a visitor stay.','选择业主空闲时段，模拟一辆访客车停多久。'),tr('Offer bay','开放共享')],
  [tr('Available to visitors','车位已开放'),tr('The visitor requests 09:00 – '+finish+'. The bay stays private outside the shared hours.','访客申请 09:00 至 '+finish+' 停车。共享时段以外，车位仍归业主自用。'),tr('Park visitor car','访客入位')],
  [tr('Parked · ¥'+cost+' due','已入位 · 待付 ¥'+cost),tr('At '+finish+', the visitor settles '+duration+' h at A18 before driving to the exit.','到 '+finish+'，停车 '+duration+' 小时。访客在 A18 完成结算，再开往出口。'),tr('Simulate payment','模拟缴费')],
  [tr('Paid · Barrier open','已缴费 · 道闸放行'),tr('Payment is linked to A18. The exit can check it without taking a second payment.','A18 车位订单已结清，出口核验缴费状态，无需再次收费。'),tr('Exit & split fee','离场并分账')],
  [tr('Owner share · ¥','业主分成 · ¥')+(cost*.8).toFixed(2),tr('Of ¥'+cost+', the operator receives ¥'+(cost*.2).toFixed(2)+'. The bay is free again.','本单共 ¥'+cost+'，运营方分得 ¥'+(cost*.2).toFixed(2)+'。车位已空出。'),tr('Try another stay','再试一次')]
 ]
 const [title,copy,action]=states[step]
 $('.bay-demo').dataset.step=step
 $('#bay-title').textContent=title
 $('#bay-copy').textContent=conflict?tr('This stay exceeds the owner’s window. Shorten it or extend the window.','停车时长超出业主开放时段，请缩短停车时间或延长开放时段。'):copy
 $('#bay-next').textContent=action
 $('#bay-next').disabled=conflict
 period.disabled=hours.disabled=step!==0
 $('#bay-reset').hidden=step===0
}
period.onchange=hours.onchange=parking
$('#bay-next').onclick=()=>{step=(step+1)%5;parking()}
$('#bay-reset').onclick=()=>{step=0;parking()}
function refresh(){routeCopy();parking();wordmark()}
refresh()

new IntersectionObserver(([entry])=>entry.target.toggleAttribute('data-offscreen',!entry.isIntersecting)).observe($('.payflow'))

// One illustrative indoor route. No device sensors are read.
const wayFrame=$('.way-frame'),wayCanvas=wayFrame.querySelector('canvas')
const wayButtons=[...document.querySelectorAll('.way-steps button')]
let contextLost=false,drawWay,mode=0,position=0,origin=0,elapsed=1,clock=0,prev=0,ticket=0,inSight=false
function schedule(){
 if(!ticket&&!contextLost&&inSight&&drawWay&&mode!==3&&!document.hidden)ticket=requestAnimationFrame(paintWay)
}
function paintWay(now){
 ticket=0
 if(contextLost||!inSight||mode===3||document.hidden)return
 const animate=playing()&&!$('dialog[open]')
 const dt=Math.min((now-prev)/1000,.06)
 prev=now
 if(animate)clock+=dt
 elapsed=animate?Math.min(1,elapsed+dt/.94):1
 position=origin+(mode-origin)*(elapsed*elapsed*(3-2*elapsed))
 const scale=Math.min(1.65,devicePixelRatio,1420/wayFrame.clientWidth)
 drawWay(Math.round(wayFrame.clientWidth*scale),Math.round(wayFrame.clientHeight*scale),position,clock)
 wayFrame.classList.add('ready')
 if(animate)schedule()
}
wayButtons.forEach((button,i)=>button.onclick=()=>{
 if(mode===i)return
 origin=position
 elapsed=mode===3?1:0
 mode=i
 wayButtons.forEach((item,j)=>{
  item.setAttribute('aria-pressed',String(j===i))
  const panel=document.getElementById(item.getAttribute('aria-controls'))
  panel.hidden=i!==j
  if(i===j&&playing())panel.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:360})
 })
 wayFrame.classList.toggle('plan',i===3)
 schedule()
})
function openAR(){
 if(location.hash==='#ar'){
  wayButtons[2].click()
  elapsed=1
 }
}
openAR()
addEventListener('hashchange',openAR)
const preloadWay=new IntersectionObserver(([entry],observer)=>{
 if(!entry.isIntersecting)return
 observer.disconnect()
 import('./wayfinding-scene.js').then(({createWayfinding})=>{
  drawWay=createWayfinding(wayCanvas)
  schedule()
 }).catch(error=>console.warn('Using the illustrated floor map',error))
},{rootMargin:'350px'})
preloadWay.observe(wayFrame)
new IntersectionObserver(([entry])=>{inSight=entry.isIntersecting;schedule()}).observe(wayFrame)
new ResizeObserver(schedule).observe(wayFrame)
const motionChanges=new MutationObserver(schedule)
motionChanges.observe(document.body,{attributes:true,attributeFilter:['class']})
for(const panel of document.querySelectorAll('dialog'))motionChanges.observe(panel,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',schedule)
wayCanvas.addEventListener('webglcontextlost',()=>{contextLost=true;wayFrame.classList.remove('ready')})
wayCanvas.addEventListener('webglcontextrestored',()=>{contextLost=false;schedule()})
