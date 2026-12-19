import {initialChinese as zh,setLanguage} from './language.js'
import {pageControls} from './page-controls.js'

const $=s=>document.querySelector(s)
const tr=(en,cn)=>zh?cn:en
const services=[
  {
    id:'design',name:tr('Product design','产品设计与原型'),
    title:tr('Test the idea','验证产品想法'),
    intro:tr('Can a new customer place a pickup order without asking for help? We map the steps, build a clickable prototype and watch where people hesitate.','新顾客能不能自己完成一笔自提订单？我们先画出从选品到取餐的步骤，再让顾客试用原型，找出他们犹豫的地方。'),
    deliver:tr('User flow, clickable prototype and a list of changes for the first release.','用户流程图、可点击原型、试用记录和首版功能清单。'),
    example:tr('Try the pickup flow','体验咖啡点单'),link:'projects.html?project=coffee'
  },{
    id:'software',name:tr('Custom software','定制应用与内部系统'),
    title:tr('Keep work in sync','让团队同步协作'),
    intro:tr('When the start date moves, who tells the reviewer? We connect the schedule, task owners and change history so everyone works from the same plan.','项目延期，谁来通知评审人？我们把排期、任务负责人和变更记录放在一起，让团队看到同一份进度表。'),
    deliver:tr('A working application, role permissions, an import template and API documentation.','可运行的应用、角色权限表、数据导入模板和接口文档。'),
    example:tr('Explore the planner','查看团队排期台'),link:'software.html#planner'
  },{
    id:'ai',name:tr('AI assistants','企业知识与 AI 助手'),
    title:tr('Answers with sources','让回答有据可查'),
    intro:tr('Support needs the order record and the right policy. An assistant checks approved sources, cites the evidence and flags conflicts for a person to resolve.','客服判断一笔退货是否符合条件，需要同时看订单和条款。助手从授权资料里查找依据并起草回复，遇到冲突就交给人工核对。'),
    deliver:tr('A search and drafting prototype, source list, test questions and review rules.','检索与回复原型、资料来源清单、典型问题测试集和人工复核规则。'),
    example:tr('See the support demo','查看客服演示'),link:'labs.html#demo'
  },{
    id:'support',name:tr('Launch & support','上线与持续迭代'),
    title:tr('Learn from real use','上线后持续改进'),
    intro:tr('If customers leave at checkout, we compare support feedback with the steps they completed. Then we test one change and check whether more people finish.','顾客选完商品却没有付款，是取餐时间不清楚，还是门店选择太复杂？我们结合操作记录和反馈，逐项验证改动是否有效。'),
    deliver:tr('Launch checklist, event definitions, issue log and a plan for the next release.','上线检查表、关键事件定义、问题记录和下一轮迭代计划。'),
    example:tr('See the pilot process','了解试运行流程'),link:'#process'
  }
]
$('.directory').innerHTML=services.map((item,i)=>`
  <a href="#${item.id}"><small>0${i+1}</small>${item.name}<span aria-hidden="true">↘</span></a>`).join('')
$('#offerings').innerHTML=services.map((item,i)=>`
  <section class="offer" id="${item.id}">
    <div class="eyebrow">0${i+1}　 /　${item.name}</div>
    <h2>${item.title}</h2>
    <p>${item.intro}</p>
    <h3>${tr('What you get','可交付成果')}</h3>
    <p>${item.deliver}</p>
    <div class="actions">
      <a class="start-contact" href="contact.html">${tr('Contact us','联系我们')} ↗</a>
      <a href="${item.link}">${item.example} ↗</a>
    </div>
  </section>`).join('')
setLanguage(zh)
const running=pageControls()

// Four faces of one product, from wireframe to usage report.
const rect=(x,y,w,h,color,r=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${r}"/>`
const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
function screen(target,drawing){
  $(target).innerHTML=`<svg viewBox="0 0 600 388">
    <path d="M0 51H600" stroke="currentColor" opacity=".25"/>
    ${repeat(3,i=>`<circle cx="${27+i*17}" cy="26" r="4.4" fill="currentColor"/>`)}
    ${rect(500,21,69,9,'currentColor')}
    ${drawing}</svg>`
}
const blue='#2746ff',dark='#141624',milk='#e3e8ff'
screen('.wireframe',`
  ${rect(32,82,300,273,'#ffffff12',16)}
  <g stroke="white" fill="none" stroke-width="2.5">
    <rect x="32" y="82" width="300" height="273" rx="16"/>
    <path d="M38 89L326 348M326 89L38 348" opacity=".6"/>
    <circle cx="182" cy="218" r="84" fill="#2545fa"/>
    <path d="M120 259L177 166L236 259ZM120 259H237"/>
  </g>
  ${rect(367,93,177,27,'white')}
  ${repeat(4,i=>rect(367,158+i*24,i===3?128:200,11,'#ffffff90'))}
  ${rect(367,284,149,59,'white',30)}
  <path d="M415 314H466M449 297L466 314L449 331" stroke="${blue}" stroke-width="4" fill="none"/>
  <path class="pointer" d="M454 318L468 373L480 352L505 345Z" stroke="white" stroke-width="3" fill="${dark}"/>`)
screen('.timeline',`
  ${repeat(6,i=>`<path d="M${130+79*i} 83V360" stroke="#c4c9e8"/>`)}
  ${repeat(4,i=>`<g transform="translate(0 ${87+71*i})">${rect(28,17,66,12,dark)}${rect(145+74*i,0,[126,217,130,183][i],46,[blue,'#a2b4ff',dark,blue][i],24)}</g>`)}
  <path class="today" d="M320 69V369" stroke="#ff643d" stroke-width="4"/>`)
screen('.signal',repeat(58,i=>{
  const h=10+Math.pow(Math.sin(i*.17),2)*180*Math.exp(-Math.pow((i-29)/23,2))
  return `<rect class="wave" x="${40+i*9}" y="${212-h/2}" width="5" height="${h}" rx="3" fill="${i%5===0?'#74eaff':'#cbd2ff'}" style="--beat:${-i*.11}s"/>`
}))
screen('.chart',`
  ${repeat(5,i=>`<path d="M32 ${100+i*60}H566" stroke="#ffffff42"/>`)}
  <path class="trend" d="M32 322C152 325 140 178 236 218S302 261 391 161S456 177 556 93" stroke="white" stroke-width="8" stroke-linecap="round" fill="none" pathLength="1"/>
  <circle cx="556" cy="93" r="14" fill="white"/>`)

const art=$('.stack-art'),planes=$('.planes'),sheets=[...document.querySelectorAll('.sheet')].reverse()
const offers=[...document.querySelectorAll('.offer')]
const compact=matchMedia('(max-width:800px)')
const dialog=$('dialog')
let frame=0,px=0,py=0,hover=-1
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>t*t*(3-2*t)
function draw(){
  frame=0
  const small=compact.matches
  const focus=innerHeight*(small?.71:.51)
  const weights=offers.map(el=>{
    const r=el.getBoundingClientRect()
    return smooth(clamp(1-Math.abs(r.top+r.height/2-focus)/r.height))
  })
  const opened=Math.max(...weights)
  const moving=running()&&!dialog.open
  const x=moving?px:0,y=moving?py:0
  const w=art.clientWidth
  planes.style.transform=`rotateX(${58-43*opened-y*5}deg) rotateY(${x*8-12*opened}deg) rotateZ(${-31+34*opened+x*4}deg)`
  sheets.forEach((sheet,i)=>{
    const t=weights[i]
    const lift=moving&&hover===i?.075:0
    const z=(1.5-i)*.143*(1-opened)+t*.125-(opened-t)*(.09+.026*i)+lift
    sheet.style.transform=`translate3d(${w*(i-1.5)*.056*(opened-t)}px,0,${z*w}px)`
    sheet.style.opacity=1-(opened-t)*.83
  })
  art.style.setProperty('--glint',50+x*34+'%')
}
function request(){if(!frame)frame=requestAnimationFrame(draw)}
addEventListener('scroll',request,{passive:true})
addEventListener('resize',request)
addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!running())return
  px=e.clientX/innerWidth*2-1
  py=e.clientY/innerHeight*2-1
  request()
})
document.querySelectorAll('.directory a').forEach((link,i)=>{
  link.onmouseenter=link.onfocus=()=>{hover=i;request()}
  link.onmouseleave=link.onblur=()=>{hover=-1;request()}
})
new MutationObserver(request).observe(document.body,{attributeFilter:['class']})
new MutationObserver(request).observe(dialog,{attributeFilter:['open']})
draw()

const outcomes=[
  [tr('Pickup at 08:18','预计 08:18 取餐'),tr('Add ticket 18 to the queue and notify the customer when it is ready.','将 18 号单加入制作队列，完成后通知顾客。')],
  [tr('New pickup time 08:23','取餐时间改为 08:23'),tr('Add five minutes to ticket 18. Send the updated time to the customer.','将 18 号单顺延 5 分钟，把新的取餐时间同步给顾客。')],
  [tr('Sold out. Choose another drink.','拿铁已售罄，请重选'),tr('Mark the latte as unavailable. Keep it out of the queue and do not charge the customer.','标记拿铁售罄，本次选择不进入制作队列，不扣款。')]
]
const scenarios=[...document.querySelectorAll('.scenarios button')]
function preview(index){
  scenarios.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)))
  $('.ticket strong').textContent=outcomes[index][0]
  $('.ticket p').textContent=outcomes[index][1]
  if(running())$('.ticket').animate([{opacity:.6,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
}
scenarios.forEach((button,i)=>button.onclick=()=>preview(i))
preview(0)
