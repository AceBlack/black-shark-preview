import {showFilm,zoomLinks} from './project-film.js?v=7'
import {initialChinese,setLanguage} from './language.js'
import {pageControls} from './page-controls.js'
import {bookingDemo} from './bay-study.js'
import {prototype} from './prototype.js'

const $=s=>document.querySelector(s)
const zh=initialChinese
const tr=(en,cn)=>zh?cn:en
const projects=[
  {
    id:'bay-barrier',
    title:tr('Individual parking barrier','单车位道闸'),
    label:tr('Black Shark product · 3D render and simulation','黑鲨自研 · 三维模型与流程模拟'),
    question:tr('Why make every driver pay at the same exit?','缴费这一步，能挪到出口之前吗？'),
    copy:tr('When a show ends, one driver looking for a payment code can hold up a whole lane. We built a barrier for each bay so drivers can pay in parallel. The system matches the payment to the right bay before releasing the car.','散场后，前车停下来找付款码，后面的车也得跟着等。黑鲨为每个车位配上独立道闸，把订单与车位号绑定。车主在原地缴费，系统核对订单后抬杆，多辆车就能同时结算。')
  },{
    id:'coffee',
    title:tr('Morning Pickup','咖啡预点单'),
    label:tr('Concept demo · Mobile ordering','概念演示 · 移动端点单'),
    question:tr('Can I pick up a latte before my train?','赶地铁前，来得及取一杯拿铁吗？'),
    copy:tr('With five minutes to spare, a commuter can pick an espresso in four minutes or wait six for a latte. The menu shows price and wait side by side. The ticket keeps the drink, pickup number and wait time in one place.','只有五分钟，浓缩咖啡要等四分钟，拿铁要等六分钟。菜单把等待时间放在价格旁，顾客下单前就能做决定。选好后，取餐单上可以一起核对饮品、取餐号和等待时间。')
  },{
    id:'support', source:'OpenAI', url:'https://openai.com/business/customer-stories/ada/',
    title:tr('Ada AI Customer Support','Ada 智能客服'),
    label:tr('Public case study · Support · OpenAI','公开案例 · 客服 · 来源 OpenAI'),
    question:tr('Did the customer actually get an answer?','没有转人工，就算解决了吗？'),
    copy:tr('Ada found that customers could leave a chat without an answer or a handoff. It began scoring conversations for relevance, accuracy and safety. Its agent combines company knowledge and tools to investigate requests.','Ada 发现，有些对话没有转人工，顾客的问题却依然没解决。团队开始检查答复是否切题、准确、安全，并让助手结合企业资料和工具查证信息。'),
    note:tr('For returns, show the delivery date and policy together. If the dates conflict, pass the evidence to a person before promising a refund.','以退货为例，建议把签收记录和适用条款并排展示。遇到时间记录冲突，就把两份依据交给人工核对，暂缓承诺退款。')
  },{
    id:'retail', source:'Shopify', url:'https://www.shopify.com/case-studies/allbirds',
    title:tr('Allbirds Store Fulfillment','Allbirds 门店发货'),
    label:tr('Public case study · Retail · Shopify','公开案例 · 零售 · 来源 Shopify'),
    question:tr('What if the last pair is in a store?','仓库断码了，门店还有最后一双呢？'),
    copy:tr('A warehouse stockout used to hide pairs that stores could ship. After a pilot, Allbirds rolled out store fulfillment in four waves. Each store could set hours and a daily order limit.','过去，仓库缺货就意味着线上顾客买不到，即使门店还有库存。Allbirds 先做试点，再分四批开放门店发货。各店可设置接单时段和每日上限。'),
    note:tr('Start with a single store. Test what happens when an item sells at the till just as an online order arrives. Decide who can reassign the order and notify the shopper.','先选一家店测试一个细节。如果线上订单进来时，最后一双鞋刚在柜台售出，谁来改派订单，又由谁通知顾客？')
  },{
    id:'schedule',
    title:tr('Studio Planner','团队排期台'),
    label:tr('Concept demo · Project planning','概念演示 · 项目管理'),
    question:tr('If we start on Wednesday, can we still ship on Friday?','周三才开工，周五还能发布吗？'),
    copy:tr('A launch date lives in one spreadsheet and the review in another. This prototype links design, review and release so that changing the start day moves both milestones. Start on Wednesday and the review moves to Thursday, with release on Friday.','设计改了开工日，评审和发布却还留在旧日历里。这个原型把三个节点放到同一份计划中，把开工日从周一移到周三，评审就排到周四，发布也随之移到周五。')
  }
]
setLanguage(zh)
const url=id=>'projects.html?project='+id+(zh?'':'&lang=en')
const id=new URLSearchParams(location.search).get('project')
const current=projects.find(item=>item.id===id)
const footer=$('.site-end')
if(current){
  $('#listing').hidden=true
  $('article').hidden=false
  $('article h1').textContent=current.title
  $('.advance').before(footer)
  const cover=$('.still-life img')
  cover.srcset=`media/${current.id}-800.webp 800w, media/${current.id}.webp 1536w`
  cover.sizes='(max-width: 900px) 90vw, 72vw'
  cover.src='media/'+current.id+'.webp'
  $('.synopsis small').textContent=current.label
  $('.synopsis h2').textContent=current.question
  $('.body-copy').textContent=current.copy
  const bay=current.id==='bay-barrier'
  if(bay){
    document.documentElement.classList.add('bay-detail')
    $('.queue-link').hidden=false
    $('#bay-study').hidden=false
    bookingDemo(zh)
  }else if(current.url){
    $('#public').hidden=false
    $('#public p').textContent=current.note
    $('#public a').href=current.url
    $('#public a').textContent=tr('Read the '+current.source+' story ↗','阅读 '+current.source+' 原文 ↗')
  }else{
    $('#prototype').hidden=false
    $('.test-goal').textContent=current.id==='coffee'
      ?tr('You have five minutes. Compare an espresso and a latte, then check the wait on the ticket.','只有五分钟，浓缩咖啡和拿铁哪杯来得及？切换饮品，再预览取餐单核对。')
      :tr('Move design from Monday to Wednesday. Does the review shift to Thursday and release to Friday?','把开工日从周一改到周三，看看评审和发布是否顺延到周四和周五。')
    // Start with the latte or Wednesday shown at the end of the preceding animation.
    prototype(current.id,current.id==='coffee'?1:2)
  }
  const following=projects[(projects.indexOf(current)+1)%projects.length]
  $('.advance').href=url(following.id)
  $('.advance span').textContent=following.title
  $('.advance img').src='media/'+following.id+'.webp'
  $('.study h2').textContent=bay?tr('When can A18 be shared?','空出的车位，谁能用？'):current.url?tr('Our design recommendation','黑鲨的设计建议'):current.id==='coffee'?tr('Choose a drink','选择饮品'):tr('Set a start date','选择开工日')
  $('.jump').textContent=bay?tr('Try a booking →','试试共享时段 →'):current.url?tr('Design notes →','查看设计建议 →'):tr('Try the demo →','体验演示 →')
  showFilm(current.id)
}else{
  $('.tally span').textContent=String(projects.length+1).padStart(2,'0')
  $('#grid').innerHTML=projects.filter(item=>item.id!=='bay-barrier').map(item=>`
    <a class="tile" href="${url(item.id)}">
      <div class="frame"><img decoding="async" loading="lazy" srcset="media/${item.id}-800.webp 800w, media/${item.id}.webp 1536w" sizes="(max-width: 760px) 94vw, 48vw" src="media/${item.id}.webp" alt=""></div>
      <small>${item.label}</small>
      <h2>${item.title}</h2>
      <p class="case-question">${item.question}</p>
    </a>`).join('')
}
zoomLinks(pageControls())
