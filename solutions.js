import {initialChinese,setLanguage} from './language.js'
import {pageControls} from './page-controls.js'

const $=s=>document.querySelector(s)
const buttons=[...document.querySelectorAll('.choices button')]
const ranges=[...document.querySelectorAll('.estimate input')]
const select=$('#condition')
let zh=initialChinese,choice=new URLSearchParams(location.search).get('workflow')==='knowledge'?1:0,variant=0
const workflows=[
 {
  ask:['“Can you ship 200 sets of the same bearings by Friday?”','“上次那款轴承，200 套，周五能发吗？”'],
  before:['Sales searches old emails for the model, copies prices from a spreadsheet and calls the warehouse to check stock.','销售翻邮件找型号，打开表格抄价格，再打电话问仓库还有多少货。'],
  metric:['Time per quote, missing fields and manual corrections.','每份报价耗时、漏填字段和人工修改次数。'],
  cases:[
   [['Only 150 sets available','库存只有 150 套'],['The customer confirmed model B. Inventory shows 150 sets, leaving 50 short.','客户已确认 B 型号。库存系统显示可用 150 套，还缺 50 套。'],['“Would you accept two shipments? We’re checking when the remaining 50 sets will be ready.”','“您能接受分批发货吗？我们正在确认剩余 50 套的补货时间。”'],['Sales checks replenishment with the warehouse before promising a ship date.','销售向仓库确认补货日期，再和客户约定发货时间。']],
   [['Two previous models','历史订单有两个型号'],['The last two orders list models A and B. The email gives a quantity but no model.','最近两笔订单分别是 A 和 B 型号。邮件写明了数量，没写型号。'],['“Was it model A or model B? We’ll check availability once you confirm.”','“请问您需要 A 型号还是 B 型号？确认后我们就为您核对库存。”'],['Sales confirms the model before looking up a price.','销售核实型号，避免套用另一款的价格。']],
   [['Stock and price confirmed','库存充足，价格已核实'],['Model B has 240 sets available. The current price list shows ¥80 per set.','B 型号可用 240 套，有效价目表显示单价 80 元。'],['“200 sets of model B at ¥80 each total ¥16,000. Proposed shipment on Friday.”','“B 型号 200 套，单价 80 元，合计 16,000 元，拟于周五发货。”'],['Sales verifies discounts and dispatch capacity before sending the quote.','销售核对客户折扣和周五发货能力，确认后发送报价。']]
  ]
 },{
  ask:['“Which packing checklist do we use for this order?”','“这批货该用哪一版包装清单？”'],
  before:['New staff search shared folders and ask a supervisor which document is current.','新员工翻共享文件夹，找到几份同名文件，还得问老师傅哪一版能用。'],
  metric:['Search time, correct citations and escalations.','查找用时、引用正确率和需要请示的次数。'],
  cases:[
   [['One approved version','有明确的生效版本'],['The document register lists revision 4 as active. Revision 3 is archived.','文件台账显示第 4 版已生效，第 3 版已归档。'],['“See Packing Checklist, revision 4, section 2 for the current label template.”','“请查看《包装清单》第 4 版第 2 节，内附现行标签模板。”'],['The operator opens the cited section and checks the order for special requirements.','操作员打开原文，核对订单是否另有特殊要求。']],
   [['Conflicting versions','两个版本都标为有效'],['Two approved files specify different label templates.','两份文件都标为有效，要求使用的标签模板却不同。'],['“Please ask document control to confirm the current template. Both references are attached.”','“请文控负责人确认当前模板，已附上两份文件的对应条款。”'],['The document owner resolves the conflict and archives the obsolete copy.','文件负责人核实适用版本，将过期文件归档。']]
  ]
 },{
  ask:['“Can I still return my order?”','“这笔订单现在还能退吗？”'],
  before:['Agents switch between order history, carrier tracking and store policies before writing a reply.','客服在订单、物流和门店政策之间来回切换，核对完再逐字写回复。'],
  metric:['Time to first reply, correction rate and repeat contacts.','首次回复用时、回复纠错率和重复咨询次数。'],
  cases:[
   [['Delivery date verified','签收时间一致'],['Both records show delivery five days ago. The sample store policy allows seven days to request a return.','订单和物流记录都显示五天前签收。示例门店规定七天内可申请退货。'],['“You’re within the application window. Could you confirm the item’s condition?”','“目前仍在申请期限内，请您确认商品的使用和包装情况。”'],['An agent checks product exclusions and condition before approving a return.','客服核对商品状态和例外条款，再决定是否同意退货。']],
   [['Conflicting delivery dates','签收日期冲突'],['The order shows delivery eight days ago. The carrier says six. The dates fall on either side of the seven-day limit.','订单显示八天前签收，物流显示六天前，刚好跨过示例门店的七天期限。'],['“We’re checking the delivery record and will follow up once it’s confirmed.”','“我们正在核对签收记录，确认后会跟您联系。”'],['An agent checks proof of delivery. No automatic rejection or refund.','客服查验签收凭证，系统暂不拒绝申请或退款。']]
  ]
 }
]
function showCase(){
 const item=workflows[choice],row=item.cases[variant]
 for(const [id,copy] of Object.entries({ask:item.ask,before:item.before,metric:item.metric,facts:row[1],draft:row[2],review:row[3]}))$('#'+id).textContent=copy[+zh]
 if(playing())document.querySelectorAll('.response>div').forEach((node,i)=>node.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:440,delay:i*85,fill:'backwards',easing:'ease-out'}))
}
function workflow(){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choice)))
 select.replaceChildren(...workflows[choice].cases.map(([label])=>new Option(label[+zh])))
 select.selectedIndex=variant
 showCase()
}
buttons.forEach((b,i)=>b.onclick=()=>{choice=i;variant=0;workflow()})
select.onchange=()=>{variant=select.selectedIndex;showCase()}
function estimate(){
 const [count,before,after]=ranges.map(el=>{
  el.previousElementSibling.value=el.value
  el.style.setProperty('--level',(el.valueAsNumber-el.min)/(el.max-el.min)*100+'%')
  return el.valueAsNumber
 })
 const hours=count*(before-after)/60
 const number=document.createElement('strong')
 number.textContent=Math.abs(hours).toLocaleString(zh?'zh-CN':'en-US',{maximumFractionDigits:1})
 $('#saving').replaceChildren(number,zh?(hours<0?'小时 / 月 · 增加':'小时 / 月 · 节省'):(hours<0?'extra hours per month':'hours saved per month'))
}
ranges.forEach(el=>el.oninput=estimate)
const playing=pageControls(language)
function language(value){
 zh=value
 setLanguage(zh)
 workflow()
 estimate()
}
language(zh)

const pin=$('.pin'),object=$('.object'),opening=$('.opening'),bridge=$('.bridge')
const compact=matchMedia('(max-width:760px) and (orientation:portrait),(max-aspect-ratio:4/5)')
const line=$('#pilot path')
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
let scene,p=0
const headers=[$('body>.brand'),$('body>nav')]
const controls=[...document.querySelectorAll('.choices, #condition, .estimate input, #pilot .go')]
function clearControls(){
 const rects=controls.map(node=>node.getBoundingClientRect())
 for(const node of headers){
  const box=node.getBoundingClientRect()
  node.classList.toggle('clear-control',rects.some(r=>r.top<box.bottom+5&&r.bottom>box.top-5&&r.left<box.right&&r.right>box.left))
 }
}
function scroll(){
 clearControls()
 p=clamp(scrollY/(pin.parentElement.offsetHeight-pin.offsetHeight))
 const mix=smooth((p-.18)/.61),dark=smooth((p-.23)/.45)
 pin.style.setProperty('--p',p)
 pin.style.setProperty('--dark',dark)
 const exit=smooth((p-.08)/.29),enter=smooth((p-.55)/.27)
 opening.style.opacity=1-exit
 opening.style.visibility=exit===1?'hidden':'visible'
 bridge.style.visibility=enter===0?'hidden':'visible'
 bridge.style.opacity=enter
 const moving=playing()
 opening.style.transform='translateY('+(-55*exit*moving)+'px)'
 bridge.style.transform='translateY('+(55*(1-enter)*moving)+'px)'
 object.style.transform='translateX('+(compact.matches?0:-44*mix)+'vw) scale('+(1+(moving?.24:0)*Math.sin(Math.PI*mix))+')'
 line.style.strokeDashoffset=moving?1-clamp((innerHeight-$('#pilot').getBoundingClientRect().top)/innerHeight):0
 scene?.update(mix)
}
scroll()
addEventListener('scroll',scroll,{passive:true})
addEventListener('resize',scroll)
new ResizeObserver(clearControls).observe($('#workflows'))
new MutationObserver(scroll).observe(document.body,{attributes:true,attributeFilter:['class']})
import('./ribbon-engine.js').then(({sculpture})=>{
 scene=sculpture(object,playing)
 scroll()
}).catch(err=>console.warn('Static AI artwork',err))
