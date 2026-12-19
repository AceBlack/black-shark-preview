const $=s=>document.querySelector(s)
const glass=$('.glass'),stack=$('.stack'),wave=$('.sound'),end=$('#start'),cards=[...document.querySelectorAll('.cover')]
const homeBrand=$('#home .brand'),homeNav=$('#home nav')
const issueList=$('.issue-list'),issueTitle=$('#challenges .section-title')
let active=true,zh=false,step=0,frame=0
const tr=(en,cn)=>zh?cn:en
const clamp=x=>Math.max(0,Math.min(1,x))
for(let i=0;i<=70;i++){
  const bar=document.createElement(i===35?'em':'span')
  const x=Math.abs(i-35)
  if(i!==35)bar.style.height=9+68*Math.sin(x*.136)**2*(.45+.55*Math.cos(i*9.8)**2)+'%'
  bar.style.setProperty('--beat',(.27+.49*Math.sin(i*7)**2)+'s')
  wave.append(bar)
}
function paint(){
  frame=0
  const h=innerHeight
  // Read all scroll positions before changing transforms.
  const box=glass.getBoundingClientRect()
  const line=active?1-clamp((h-end.getBoundingClientRect().top)/Math.min(h,end.offsetHeight)):0
  const positions=cards.map(cover=>active?clamp((cover.parentElement.getBoundingClientRect().top-h*.61)/(h*.39)):0)
  const list=issueList.getBoundingClientRect()
  const title=issueTitle.getBoundingClientRect()
  const overlap=el=>{
    const r=el.getBoundingClientRect()
    return [list,title].some(b=>b.left<r.right&&b.right>r.left&&b.top<r.bottom+4&&b.bottom>r.top-4)
  }
  const hideBrand=overlap(homeBrand),hideNav=overlap(homeNav)
  homeBrand.classList.toggle('over-issues',hideBrand)
  homeNav.classList.toggle('over-issues',hideNav)
  for(const [i,cover] of cards.entries()){
    const p=positions[i]
    cover.style.setProperty('--rise',p*p*36+'px')
    cover.style.setProperty('--swing',p*(i%2?12:-12)+'deg')
  }
  const view=active?clamp((h-box.top)/(h*.53+box.height*.5)):1
  const spread=view*view*(3-2*view)
  stack.style.setProperty('--gap',box.width*(.045+.132*spread)+'px')
  stack.style.setProperty('--tilt',(36+18*spread)+'deg')
  stack.style.setProperty('--turn',(-26+13*spread)+'deg')
  stack.style.setProperty('--light',(spread*65)+'%')
  end.querySelector('path').style.strokeDashoffset=line
}
function schedule(){
  if(!frame)frame=requestAnimationFrame(paint)
}
addEventListener('layout-painted',schedule)
addEventListener('resize',schedule)
glass.addEventListener('pointermove',e=>{
  if(!active||e.pointerType==='touch')return
  const r=glass.getBoundingClientRect()
  stack.style.setProperty('--turn',(-19+12*(e.clientX-r.left)/r.width)+'deg')
  stack.style.setProperty('--light',100*(e.clientX-r.left)/r.width+'%')
})
glass.addEventListener('pointerleave',schedule)

const steps=[...document.querySelectorAll('[data-step]')]
function renderStep(index){
  step=index
  const scenario=$('#task').selectedIndex
  const examples=[
    {
      title:tr('Can I change my delivery address?','订单还能改地址吗？'),
      labels:tr(['Lookup','Draft','Review'],['查询','起草','复核']),
      actions:tr(['Draft a reply','Check draft'],['起草回复','检查草稿']),
      answers:[
    tr('Order #2048 has been packed. The carrier has not collected it yet. Address changes need a staff member’s approval.','订单 #2048 已打包，快递尚未取件。修改地址需要工作人员确认。'),
    tr('Draft · “Please confirm your new delivery address. We’ll check with the warehouse before dispatch and let you know if the change is possible.”','回复草稿 · “请确认新的收货地址。我们会在发货前联系仓库，核实是否还能修改，再向您反馈。”'),
    tr('Ready for review. Check the new address and the pickup status with the warehouse. No reply has been sent.','等待人工复核。请向仓库核对新地址和揽收状态。回复尚未发送。')
      ]
    },
    {
      title:tr('Can I lend a demo device to a client?','演示机可以外借给客户吗？'),
      labels:tr(['Search','Source','Review'],['检索','依据','复核']),
      actions:tr(['Check the source','See what’s missing'],['查看依据','检查缺失信息']),
      answers:[
        tr('The equipment guide covers loans to colleagues. A separate section covers client demos.','《设备手册》把同事间借用和客户演示分开规定。助手找到了外借审批条款。'),
        tr('Sample equipment guide, §4.2 · A team lead must approve a client loan. Record the serial number and return date.','示例《设备手册》第 4.2 条 · 外借客户须由组长批准，登记设备序列号和归还日期。'),
        tr('The guide gives no maximum loan period. Ask the equipment manager before promising the client a return date.','手册没有说明最长外借期限。先向设备管理员核实，再和客户约定归还日期。')
      ]
    },
    {
      title:tr('Who’s doing what after the meeting?','会后谁来跟进？'),
      labels:tr(['Notes','Tasks','Review'],['纪要','提取','复核']),
      actions:tr(['Extract tasks','Check assignments'],['提取待办','核对分工']),
      answers:[
        tr('Meeting excerpt · “Lin will send the prototype by Thursday. We also need someone to book a user test.”','会议片段 · “小林周四前发出原型。还得找个人约用户试用。”'),
        tr('Send prototype · Lin · Thursday. Schedule user test · Owner and date unconfirmed.','发送原型 · 小林 · 周四前。安排用户试用 · 负责人和日期待定。'),
        tr('Ask the meeting host to assign the test and confirm a date. No tasks have been created or messages sent.','请主持人确认试用的负责人和日期。未创建实际任务，也没有向团队发送消息。')
      ]
    }
  ]
  const example=examples[scenario]
  $('#question').textContent=example.title
  $('#answer').textContent=example.answers[step]
  $('#advance').textContent=step===2?tr('Start again ↺','重新演示 ↺'):example.actions[step]+' →'
  steps.forEach((b,i)=>b.textContent=example.labels[i])
  steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===step)))
}
let timer
function autoplay(play){
  clearInterval(timer)
  timer=null
  if(play){
    if(step===2)renderStep(0)
    timer=setInterval(()=>{
      renderStep(step+1)
      if(step===2)autoplay(false)
    },4000)
  }
  glass.setAttribute('aria-pressed',String(play))
  glass.ariaLabel=play?tr('Pause AI demo','暂停 AI 演示'):tr('Play AI demo','播放 AI 演示')
}
$('#task').onchange=()=>{autoplay(false);renderStep(0)}
glass.onclick=()=>autoplay(!timer)
steps.forEach((b,i)=>b.onclick=()=>{autoplay(false);renderStep(i)})
$('#advance').onclick=()=>{autoplay(false);renderStep((step+1)%steps.length)}
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)autoplay(false)}).observe($('#ai'))
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoplay(false)})

export {prototype} from './prototype.js'
export function work(playing,chinese){
  active=playing
  zh=chinese
  autoplay(false)
  document.body.classList.toggle('rest',!playing)
  renderStep(step)
  schedule()
}

const issueButtons=[...document.querySelectorAll('.issue h3 button')]
const art=[...document.querySelectorAll('.issue-images img')]
issueButtons.forEach((button,index)=>button.onclick=()=>{
  if(button.getAttribute('aria-expanded')==='true')return
  issueButtons.forEach((item,i)=>{
    const current=i===index
    item.setAttribute('aria-expanded',String(current))
    item.setAttribute('aria-disabled',String(current))
    document.getElementById(item.getAttribute('aria-controls')).hidden=!current
    art[i].classList.toggle('current',current)
  })
  if(active){
    button.closest('.issue').querySelector('.issue-detail').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380})
  }
  // Keep both the selected question and its actions in view after collapsing a tall sibling.
  const top=homeNav.getBoundingClientRect().bottom+14
  const bounds=button.closest('.issue').getBoundingClientRect()
  const delta=Math.min(bounds.top-top,Math.max(0,bounds.bottom+10-innerHeight))
  if(Math.abs(delta)>1)scrollBy({top:delta,behavior:active?'smooth':'instant'})
})
