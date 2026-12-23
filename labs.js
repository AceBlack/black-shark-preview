import {quoteAssistant} from './quote.js?v=2'
import {parkingExperiment} from './signal.js'
import {chapterCue} from './chapters.js?v=2'
import {initialChinese,setLanguage} from './language.js'
import {pageControls} from './page-controls.js'

const $=s=>document.querySelector(s)
const scenarios=[
 [
 ['Can you change the delivery address?','能帮我换个收货地址吗？'],
 ['Order status','订单状态'],
 [['Awaiting dispatch','尚未发货'],['Dispatch guide §2 · Address changes require identity verification.','发货指南第 2 条 · 改址前需要核验身份。'],['Ask the customer to verify their identity before submitting a change.','请客户先完成身份核验，再由客服提交改址申请。'],['Prepare verification','准备核验'],['A verification request is ready for review. The address is unchanged.','已拟好核验请求，收货地址保持不变。']],
 [['In transit','运输中'],['Dispatch guide §3 · Only the carrier can reroute a parcel in transit.','发货指南第 3 条 · 发货后需联系承运商。'],['Route this to logistics. Confirm feasibility before promising a new destination.','转给物流同事查询能否改派，暂不向客户承诺结果。'],['Prepare handoff','生成转交单'],['Logistics draft · Check whether the carrier can reroute this shipment.','物流工单草稿 · 请向承运商核实此单能否改派。']]
 ],
 [
 ['Can a new colleague get a spare laptop?','新同事可以领备用电脑吗？'],['Available documentation','可查阅资料'],
 [['Current handbook','现行手册'],['Equipment policy §4 · Manager approval is required for a loan.','设备管理规范第 4 条 · 借用备用设备需主管审批。'],['Include the person’s name and return date in the request to their manager.','准备领用人和归还日期，向主管提出借用申请。'],['Draft request','创建草稿'],['Loan request · Add the borrower and return date before submitting.','借用申请草稿 · 请在提交前补齐领用人和归还日期。']],
 [['Archived notes only','只有历史记录'],['The previous equipment policy has expired.','旧版设备管理规范已失效。'],['Ask IT for the current policy before advising the new hire.','现有资料不足以确认，建议先向 IT 核实最新规定。'],['Ask for clarification','起草询问'],['Draft · Could IT confirm the current loan policy and approval steps?','询问草稿 · 请 IT 确认现行备用设备借用规定和审批流程。']]
 ],
 [
 ['Turn the launch meeting into tasks.','把上线会议纪要整理成待办。'],['Meeting notes','会议记录'],
 [['Owner and date agreed','已确认负责人和日期'],['Minutes · Lin will check checkout by Friday.','会议纪要 · 小林周五前完成支付流程验收。'],['Create a checkout test and assign it to Lin for Friday.','拆出支付验收任务，负责人小林，截止周五。'],['Preview task','预览任务'],['Pending review · Test checkout / Lin / Friday.','待复核 · 验收支付流程 / 小林 / 周五。']],
 [['No owner assigned','未指定负责人'],['Minutes · Test checkout by Friday.','会议纪要 · 周五前完成支付流程验收。'],['Keep the task unassigned and ask the meeting lead who owns it.','暂不指派任务，请主持人确认谁负责支付验收。'],['Draft follow-up','起草追问'],['Draft · Who will own checkout testing before Friday?','追问草稿 · 周五前的支付验收由谁负责？']]
 ]]
let zh=initialChinese,task=0,option=0,approved=false
const tr=pair=>pair[Number(zh)]
const buttons=[...document.querySelectorAll('.choices button')]
function render(){
 const [question,label,...variants]=scenarios[task]
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===task))
 $('.workbench h3').textContent=tr(question)
 $('.workbench label').textContent=tr(label)
 $('#condition').replaceChildren(...variants.map((v,i)=>new Option(tr(v[0]),i,false,i===option)))
 const [,source,draft,action,result]=variants[option]
 $('#source').textContent=tr(source)
 $('#draft').textContent=tr(draft)
 $('#confirm').textContent=approved?tr(['Reset','重新体验']):tr(action)
 $('#result').textContent=approved?tr(result):''
}
buttons.forEach((b,i)=>b.onclick=()=>{task=i;option=0;approved=false;render()})
$('#condition').onchange=e=>{option=Number(e.target.value);approved=false;render()}
$('#confirm').onclick=()=>{approved=!approved;render()}
const updateSignal=parkingExperiment()
const updateQuote=quoteAssistant()
function language(value){
 zh=value
 setLanguage(zh)
 updateSignal(zh)
 updateQuote(zh)
 render()
 chapter=-1
 request()
}
const playing=pageControls(language)
const chapters=[
 [['Understand','理解问题'],['Identify each item and quantity in the inquiry. Ask about missing specifications.','从采购邮件里提取型号和数量。规格不全时，先向客户追问。']],
 [['Find evidence','查找依据'],['Check effective dates and flag prices that disagree across documents.','核对价目表有效期，把同一型号下不同的价格标出来。']],
 [['Human review','人工确认'],['Sales checks the source and quantity on each line before creating a draft.','销售逐条确认价格来源和采购数量，再生成报价草稿。']]
]
const wave=$('.wave'),bars=[]
for(let i=-26;i<=26;i++){
 const bar=document.createElement(i?'span':'strong')
 if(i)bars.push(bar)
 else bar.textContent='✦'
 wave.append(bar)
}
const canvas=$('canvas'),ctx=canvas.getContext('2d'),stage=$('.stage'),flight=$('.flight')
const layers=[...document.querySelectorAll('.sheet')],stack=$('.stack'),copy=$('.copy'),explain=$('.explain')
const cue=chapterCue(copy,explain,playing)
let layerWidth,w,h,range,chapter=-1,t=0,last=0,frame=0,x=0,y=0,tx=0,ty=0
function resize(){
 layerWidth=stack.clientWidth
 w=stage.clientWidth;h=stage.clientHeight;range=flight.offsetHeight-h
 const scale=Math.min(devicePixelRatio,1.6)
 if(canvas.width!==Math.floor(w*scale))canvas.width=Math.floor(w*scale)
 if(canvas.height!==Math.floor(h*scale))canvas.height=Math.floor(h*scale)
 ctx.setTransform(scale,0,0,scale,0,0)
 request()
}
function field(progress){
 ctx.clearRect(0,0,w,h)
 const middle=w<801&&h>w ? .74 : .64
 for(let j=0;j<20;j++){
  ctx.fillStyle='rgba(96,143,255,'+(.13+j*.016)+')'
  for(let i=0;i<150;i++){
   const u=i/149,px=w*u
   const phase=u*7+j*.09+t*.52
   const py=h*(middle+.16*Math.sin(phase)+.08*Math.sin(phase*1.6+j*.05)+.004*j+.09*progress)
   const dx=px-(x+1)*w/2,dy=py-(y+1)*h/2
   const d2=dx*dx+dy*dy
   if(d2>=25600){ctx.fillRect(px,py,1+j*.036,1+j*.036);continue}
   const k=1-Math.sqrt(d2)/160
   ctx.fillRect(px+k*k*16*Math.sin(j*7+i),py+k*k*32*Math.cos(i*3+j),1+j*.036,1+j*.036)
  }
 }
}
const unit=n=>Math.max(0,Math.min(1,n))
function draw(now){
 frame=0
 if(document.hidden||$('dialog').open||scrollY>flight.offsetHeight){last=0;return}
 const live=playing(),dt=last?Math.min(.05,(now-last)/1000):0
 last=live?now:0
 if(live)t+=dt
 const ease=1-Math.exp(-dt*5)
 if(live){x+=(tx-x)*ease;y+=(ty-y)*ease}
 const p=unit(scrollY/range),intro=unit(p*6),step=Math.min(2,Math.floor(unit((p-.16)/.84)*3))
 cue(step,unit((p-.16)/.84)*3,intro>.5)
 if(step!==chapter){
  chapter=step
  $('.explain h2').textContent=tr(chapters[step][0])
  $('.explain p').textContent=tr(chapters[step][1])
 }
 const active=live?intro:0
 const bob=Math.sin(t*.88)
 stack.style.transform=`translateY(${bob*3}%) rotateX(${52+y*8+Math.sin(t*.65)*3-active*9}deg) rotateY(${-7+x*10+(live?p*10:0)}deg) rotateZ(${-14+x*6+active*10}deg)`
 stack.style.setProperty('--shine',x*40+bob*19+'%')
 layers.forEach((layer,i)=>{
  const focus=i===2-step
  layer.style.transform=`translate3d(${(i-1)*(5+active*2)}%,0,${(i-1)*layerWidth*(.21+active*.045)}px)`
  layer.style.opacity=focus?1:1-intro*.66
 })
 bars.forEach((bar,i)=>{
  const u=i%26/25
  bar.style.transform='scaleY('+(.06+Math.sin(u*Math.PI)**2*(.35+.34*Math.sin(i*.49-t*3)+.28*Math.cos(i*4+t*2)))+')'
 })
 field(p)
 if(live)request()
}
function request(){if(!frame)frame=requestAnimationFrame(draw)}
stage.onpointermove=e=>{tx=e.clientX/w*2-1;ty=e.clientY/h*2-1}
stage.onpointercancel=stage.onpointerleave=()=>{tx=ty=0}
stage.onpointerup=e=>{if(e.pointerType!=='mouse')tx=ty=0}
addEventListener('resize',resize)
addEventListener('scroll',request,{passive:true})
document.addEventListener('visibilitychange',request)
for(const node of [document.body,$('dialog')])new MutationObserver(request).observe(node,{attributes:true,attributeFilter:['class','open']})
resize()
language(zh)
