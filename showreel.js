// One opt-in player for the company and product films. The selected language
// is read at play time, including after a language change on the same page.
const player=document.querySelector('#showreel')
const video=player.querySelector('video')
const trigger=document.querySelector('[aria-controls="showreel"]')
const product=player.dataset.film==='visit'
const chapters=product?[
  [0,'Shared parking','共享车位'],[10,'Wayfinding & AR','导视与 AR'],
  [18,'Find your car','反向寻车'],[20.5,'Pay & leave','缴费放行']
]:[
  [0,'Black Shark','黑鲨智能科技'],[4.5,'Enterprise AI','企业 AI'],
  [14.5,'Custom software','定制软件'],[23.51,'Industry solutions','行业解决方案']
]
const last=product?30.26:34.66
const title=product?['There and back','来去之间']:['Give people time back','把时间还给人']
const category=product?['Smart parking & spaces','智慧停车与智慧空间']:['Black Shark','黑鲨智能科技']
const next=document.querySelector('#challenges')?['#challenges','Explore solutions ↓','选一个业务问题 ↓']:
  document.querySelector('#wayfinding')?['#wayfinding','Explore AR ↓','体验实景导视 ↓']:
  product?['#sharing','Shared parking ↓','了解共享停车 ↓']:['services.html','Our services ↗','了解我们的服务 ↗']
video.insertAdjacentHTML('beforebegin','<div class="film-heading"><h2 id="film-title"></h2><button type="button" class="film-close" autofocus></button></div>')
video.insertAdjacentHTML('afterend','<p class="film-error" role="status" hidden></p><div class="film-chapters"></div>')
const failure=player.querySelector('.film-error')
const row=player.querySelector('.film-chapters')
const jump=document.createElement('a')
let pending=null
function play(){
  video.play().catch(error=>{
    // Leave native controls available if a browser requires another tap.
    if(player.open&&error.name==='NotSupportedError')failure.hidden=false
  })
}
const buttons=chapters.map(([time])=>{
  const button=document.createElement('button')
  button.type='button'
  button.dataset.time=time
  const stamp=document.createElement('span')
  stamp.textContent='00:'+String(Math.round(time)).padStart(2,'0')
  button.append(stamp,document.createElement('span'))
  button.onclick=()=>{
    if(video.readyState)video.currentTime=time
    else pending=time
    play()
  }
  row.append(button)
  return button
})
row.append(jump)
video.onloadedmetadata=()=>{
  if(player.open&&pending!==null)video.currentTime=pending
  pending=null
}
function highlight(){
  const at=video.currentTime
  buttons.forEach((btn,i)=>{
    const selected=player.open&&at>=chapters[i][0]&&at<(chapters[i+1]?.[0]??last)
    btn.classList.toggle('current',selected)
    if(selected)btn.setAttribute('aria-current','step')
    else btn.removeAttribute('aria-current')
  })
}
trigger.addEventListener('click',()=>{
  const zh=document.documentElement.lang.startsWith('zh'),i=Number(zh)
  const heading=category[i]+'　/　'+title[i]
  player.querySelector('#film-title').textContent=heading
  player.querySelector('.film-close').textContent=zh?'关闭 ×':'Close ×'
  failure.textContent=zh?'影片暂时无法播放，请稍后重试。':'The film could not load. Please try again later.'
  failure.hidden=true
  jump.textContent=next[1+i]
  jump.href=next[0]+(!zh&&next[0].endsWith('.html')?'?lang=en':'')
  buttons.forEach((btn,k)=>btn.lastChild.textContent=chapters[k][1+i])
  video.lang=zh?'zh':'en'
  video.setAttribute('aria-label',heading)
  video.poster=product?'media/visit.webp':zh?'media/company-zh.webp':'media/company-en.webp'
  video.src=zh?video.dataset.zhFilm:video.dataset.enFilm
  player.showModal()
  highlight()
  play()
})
video.ontimeupdate=highlight
video.onerror=()=>{if(player.open)failure.hidden=false}
player.onclick=e=>{
  if(e.target.closest('.film-close,a'))player.close()
  if(e.target!==player)return
  const r=player.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)player.close()
}
player.addEventListener('close',()=>{
  pending=null
  video.pause()
  video.removeAttribute('src')
  video.removeAttribute('poster')
  video.load()
  highlight()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()})
addEventListener('pagehide',()=>{video.pause();player.close()})
