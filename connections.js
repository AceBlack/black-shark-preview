import {company,codes,destinations} from './company.js'

// Paths share a 32-unit viewBox so the same glyphs work in the footer and dialog.
const glyphs={
 wechat:`<path fill-rule="evenodd" d="M13 4C6.9 4 2 8 2 13c0 2.8 1.6 5.3 4.1 7l-1 3.6 4.2-2.1c1 .3 2 .5 3 .5a8 8 0 0 1-.4-2.5c0-4.8 4.6-8.6 10-8.6l1.8.1C22.5 7 18.2 4 13 4Zm-4 5.3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm7.5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/>
 <path fill-rule="evenodd" d="M21.9 12.4c5 0 8.8 3.2 8.8 7.1 0 2.2-1.3 4.2-3.4 5.6l.9 3-3.5-1.8a11 11 0 0 1-2.8.4c-4.9 0-8.7-3.2-8.7-7.2s3.8-7.1 8.7-7.1ZM19 16.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Zm6 0a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z"/>`,
 official:`<circle cx="16" cy="16" r="3.1"/><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="M10 10a8.5 8.5 0 0 0 0 12m12 0a8.5 8.5 0 0 0 0-12M6.4 6.4a13.6 13.6 0 0 0 0 19.2m19.2 0a13.6 13.6 0 0 0 0-19.2"/>`,
 phone:`<path d="M5 4.2 10 3c1-.2 1.6.2 2 1l2.3 5.7c.3.9.1 1.5-.5 2.1l-3 2.5a21 21 0 0 0 7 7l2.7-3.1c.5-.6 1-.8 1.9-.5L28 20c.8.3 1.2 1.1 1 2l-1.2 5c-.3 1.2-1.2 2-2.5 2C13 28 4 18.9 3 6.7 3 5.4 3.8 4.5 5 4.2Z"/>`,
 email:`<g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2.5"><rect x="3" y="6.5" width="26" height="19" rx="3.5"/><path d="m4 9 12 9L28 9"/></g>`,
 x:`<path fill-rule="evenodd" d="M3 3h8.1l6.5 9.1L25.5 3H29l-9.8 11.2L29.8 29h-8.1l-7.1-10L6 29H2.5L13 16.9ZM7.5 5.3l15.4 21.4h2.5L10 5.3Z"/>`,
 telegram:`<path d="M2.8 14.2 27 4.6c1.8-.7 2.7.4 2.4 2.3l-4 19.1c-.3 1.5-1.4 2-2.7 1.2l-10-7.3c-.8-.6-.7-1 0-1.7L24 8.8c.5-.6.1-.9-.6-.4L9 17.3a2 2 0 0 1-1.8.2L3 16.2c-1.6-.5-1.6-1.4-.2-2Z"/>`
}
const icon=id=>`<svg viewBox="0 0 32 32" aria-hidden="true">${glyphs[id]}</svg>`
const dialog=document.createElement('dialog')
dialog.id='connections'
dialog.setAttribute('aria-labelledby','connect-title')
document.body.append(dialog)
const tr=(en,zh)=>document.documentElement.lang==='zh'?zh:en
const name=id=>({
 wechat:tr('WeChat','微信'),official:tr('WeChat Official Account','微信公众号'),
 email:tr('Email','电子邮箱'),phone:tr('Phone','电话'),x:'X',telegram:'Telegram'
})[id]
const order=()=>tr(['email','x','phone','wechat','official','telegram'],['wechat','official','phone','email','x','telegram'])
function buttons(){
 return order().map(id=>{
  const label=name(id)
  const title=id==='telegram'?label+tr(' · Coming soon',' · 暂未开放'):label
  const short=id==='official'?tr('Official','公众号'):id==='email'?tr('Email','邮箱'):label
  return `<button type="button" data-channel="${id}" aria-haspopup="dialog" aria-label="${title}">
    <span class="channel-disc">${icon(id)}</span><span class="channel-label">${short}</span></button>`
 }).join('')
}
export function renderConnections(zh){
 document.querySelector('[data-owner]').textContent='© '+(zh?company.zh:company.en)
 const icp=document.querySelector('[data-icp]')
 icp.hidden=!zh
 icp.textContent=zh?company.icp:''
 for(const row of document.querySelectorAll('[data-channels]')){
  row.setAttribute('role','group')
  row.ariaLabel=tr('Contact channels','联系方式')
  wireRow(row)
 }
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const motion=()=>!reduced.matches&&!document.querySelector('#motion.paused')

// Move the painted disc, keeping each button's hit area stationary.
function wireRow(row){
 row.innerHTML=buttons()
 for(const button of row.children){
  const disc=button.querySelector('.channel-disc')
  function follow(e){
   if(e.pointerType==='touch'||!motion())return
   const box=button.getBoundingClientRect()
   const dx=Math.max(-1,Math.min(1,(e.clientX-box.left)*2/box.width-1))
   const dy=Math.max(-1,Math.min(1,(e.clientY-box.top)*2/box.height-1))
   disc.style.setProperty('--pull-x',dx.toFixed(2))
   disc.style.setProperty('--pull-y',dy.toFixed(2))
  }
  function reset(){
   disc.style.removeProperty('--pull-x')
   disc.style.removeProperty('--pull-y')
  }
  button.onpointermove=follow
  button.onpointerleave=button.onpointercancel=reset
 }
}

let source,travel
// Native modal focus, Escape and scroll locking stay in force through the return.
function launchPoint(){
 const origin=source?.querySelector('.channel-disc')||source
 const box=origin?.getBoundingClientRect()
 if(!box?.width||box.bottom<0||box.top>innerHeight)return 'translateY(24px) scale(.9)'
 const x=box.left+box.width/2-innerWidth/2,y=box.top+box.height/2-innerHeight/2
 return `translate3d(${x}px,${y}px,0) scale(.16) rotate(${Math.sign(x)*5}deg)`
}
function dismiss(){
 if(!dialog.open||dialog.hasAttribute('data-leaving'))return
 if(!motion()){
  travel?.cancel()
  return dialog.close()
 }
 dialog.setAttribute('data-leaving','')
 // An immediate Escape should retrace the in-flight card without snapping to full size.
 if(travel?.playState==='running'&&travel.currentTime>0){
  travel.onfinish=()=>dialog.close()
  travel.updatePlaybackRate(-1.65)
  return
 }
 travel?.cancel()
 travel=dialog.animate([
  {transform:'none',opacity:1},
  {transform:'scale(.94)',opacity:.84,offset:.36},
  {transform:launchPoint(),opacity:0}
 ],{duration:280,easing:'cubic-bezier(.46,.02,.72,.52)'})
 travel.onfinish=()=>dialog.close()
}
dialog.oncancel=e=>{e.preventDefault();dismiss()}
dialog.onclose=()=>{
 if(dialog.open)return
 dialog.removeAttribute('data-leaving')
 travel=null
 source=null
}
function present(view,title,content){
 const entering=!dialog.open
 travel?.cancel()
 dialog.removeAttribute('data-leaving')
 dialog.toggleAttribute('data-animated',motion())
 dialog.dataset.view=view
 dialog.innerHTML=`<div class="connect-inner">
   <div class="connect-bar"><span>BLACK SHARK</span>
   <button type="button" aria-label="${tr('Close','关闭')}" data-dismiss>×</button></div>
   <h2 id="connect-title" tabindex="-1">${title}</h2>${content}</div>`
 if(entering)dialog.showModal()
 dialog.scrollTop=0
 dialog.querySelector('h2').focus({preventScroll:true})
 if(entering&&motion()){
  travel=dialog.animate([
   {transform:launchPoint(),opacity:0,borderRadius:'50%'},
   {opacity:1,offset:.42},
   {transform:'translateY(-3px) scale(1.012)',offset:.78},
   {transform:'none'}
  ],{duration:510,easing:'cubic-bezier(.19,.78,.22,1)'})
 }
}
function chooser(){
 present('choose',tr('Get in touch.','联系黑鲨'),'<div class="channels"></div>')
 wireRow(dialog.querySelector('.channels'))
}
function detail(id){
 const hint={
  wechat:tr('Copy this ID. In WeChat, tap +, then Add Contacts and paste it in the search field.','复制微信号，在微信右上角点「+」，选择「添加朋友」后粘贴搜索。'),
  official:tr('Copy this name. Search in WeChat and select the Official Accounts tab.','复制名称，打开微信「搜一搜」，选择「公众号」并粘贴搜索。'),
  email:tr('Scan or tap below to start an email.','扫码或点击下方按钮写邮件。'),
  phone:tr('Scan or tap below to open your dialler.','扫码或点击下方按钮拨打电话。'),
  x:tr('Scan or tap below to visit our X profile.','扫码或点击下方按钮访问我们的 X 主页。'),
  telegram:tr('This channel isn’t open yet. Reach us by email in the meantime.','Telegram 暂未开放，欢迎先通过微信或邮件联系我们。')
 }[id]
 const cta={phone:tr('Call','拨打电话'),email:tr('Write an email','写邮件'),x:tr('Visit X','访问 X')}
 const value=id==='x'?'@'+company.x:id==='phone'?tr('+86','')+company.phone:company[id]
 const direct=destinations[id]
 const display=id==='phone'?tr('+86 ','')+company.phone.replace(/(\d{3})(\d{4})(\d{4})/,'$1 $2 $3'):value
 const graphic=codes[id]?`<img decoding="async" src="${codes[id]}" alt="${name(id)}${tr(' QR code','二维码')}">`:`<span class="connect-symbol">${icon(id)}</span>`
 const action=direct?`<a href="${direct}" ${id==='x'?'target="_blank" rel="noopener noreferrer"':''}>${cta[id]} ↗</a>`:''
 present(id,name(id),`<div class="connect-detail">
  <div class="connect-art ${codes[id]?'has-code':''}">${graphic}</div>
  <div class="connect-text">
   ${value?`<strong dir="ltr" data-raw="${value}">${display}</strong>`:''}
   <p>${hint}</p>
   <div class="connect-actions">
   ${action}
   ${value?`<button data-copy aria-live="polite">${tr('Copy','复制')+({wechat:tr(' ID','微信号'),official:tr(' name','名称'),phone:tr(' number','号码'),email:tr(' address','地址'),x:tr(' handle','账号')})[id]}</button>`:`<button data-channel="email">${icon('email')} ${name('email')}</button>`}
   </div>
   <span role="status"></span>
  </div>
 </div><button data-switch>← ${tr('All channels','全部联系方式')}</button>`)
 // Let the code finish decoding before revealing it, including on a slow first visit.
 const image=dialog.querySelector('.connect-art img')
 if(image){
  image.decode().then(()=>image.classList.add('decoded')).catch(()=>{
   if(!image.isConnected)return
   const art=image.parentElement
   art.classList.remove('has-code')
   art.innerHTML=`<span class="connect-symbol">${icon(id)}</span>`
   dialog.querySelector('.connect-text p').textContent=tr('QR code unavailable. Use the options below.','二维码加载失败，请使用下方按钮。')
  })
 }
}
async function copy(button){
 const strong=dialog.querySelector('strong')
 try{
  await navigator.clipboard.writeText(strong.dataset.raw)
  button.textContent=tr('Copied ✓','已复制 ✓')
 }catch{
  if(!strong.isConnected)return
  strong.textContent=strong.dataset.raw
  const selection=getSelection()
  selection.selectAllChildren(strong)
  dialog.querySelector('[role=status]').textContent=tr('Select the highlighted text and copy it manually.','自动复制不可用，请手动复制上方选中的内容。')
 }
}
document.addEventListener('click',event=>{
 const target=event.target.closest('button')
 if(event.target===dialog||target?.hasAttribute('data-dismiss'))return dismiss()
 if(!target)return
 const data=target.dataset
 if(!dialog.open&&('connect' in data||'privacy' in data||data.channel))source=target
 if(data.channel)detail(data.channel)
 else if('connect' in data||'switch' in data)chooser()
 else if('privacy' in data)privacy()
 else if('copy' in data)copy(target)
})

function privacy(){
 const sections=tr([
  ['Visiting this site','To deliver pages and keep the site running, the web server receives your IP address, request time, page address and browser information. The site uses no advertising trackers. Language is specified in the page URL. Demos run in your browser. There is no enquiry form.'],
  ['Contacting us','Contact codes are stored on this site. Copy writes only the displayed details to your clipboard. Opening a link or scanning a code may launch another service, which handles your data under its own privacy policy.'],
  ['Your messages','When you contact us, we use the number, address, account details and message you share to answer your enquiry and discuss the project. Please leave out passwords, ID documents and confidential customer records.'],
  ['Retention and requests','We keep access logs only as needed for operation and troubleshooting, and enquiry records for follow-up. When no longer needed, records are deleted or anonymised unless a longer period is required by law. Contact us by email to ask about your data, request access, a copy, correction or deletion, or withdraw consent.']
 ],[
  ['访问网站','为加载页面和排查故障，服务器会接收 IP 地址、访问时间、请求的页面及浏览器信息。本站不使用广告追踪，语言由页面网址指定。交互演示在浏览器内运行，网站不设咨询表单。'],
  ['使用联系方式','二维码保存在本站。只有点击复制时，网站才会把显示的联系方式写入剪贴板。扫码或打开链接可能会跳转到其他应用或平台，后续信息处理适用相应服务的隐私规则。'],
  ['与我们沟通','当你主动联系时，我们会使用你提供的电话号码、邮箱、社交账号和消息内容，回复咨询并沟通项目。请勿发送密码、证件照片或含有客户隐私的原始业务资料。'],
  ['保存与个人权利','访问日志仅在网站运行和故障排查所需的时间内保存，咨询记录仅保留至跟进结束。目的达成后，我们会删除或匿名化相关信息，法律另有保存要求的除外。你可以通过邮件了解处理情况，申请查阅、复制、更正、删除个人信息或撤回同意。']
 ])
 present('privacy',tr('Privacy notice','隐私说明'),`<p>${tr(company.en,company.zh)}</p>${sections.map(([title,text])=>`<h3>${title}</h3><p>${text}</p>`).join('')}
 <div class="connect-actions"><button data-channel="email">${icon('email')} ${tr('Privacy enquiries','隐私问题联系邮箱')}</button></div>`)
}
