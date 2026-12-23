import {orderSync} from './order-sync.js'
import {chapterCue} from './chapters.js?v=2'
import {initialChinese,setLanguage} from './language.js'
import {pageControls} from './page-controls.js'

const $=s=>document.querySelector(s)
let zh=initialChinese
const tr=(en,cn)=>zh?cn:en
const start=$('#start'),rounds=$('#rounds')
function plan(){
 const days=tr(['Mon','Tue','Wed','Thu','Fri'],['周一','周二','周三','周四','周五'])
 const date=n=>(n>=5?tr('next ','下'):'')+days[n%5]
 const first=start.selectedIndex,count=Number(rounds.value),end=first+count+1
 const grid=$('.calendar')
 grid.replaceChildren(document.createElement('em'))
 for(let i=0;i<10;i++){
  const label=document.createElement('span')
  label.textContent=tr(days[i%5].slice(0,2),days[i%5])
  grid.append(label)
 }
 const rows=[['design',first,1,tr('Design','设计')],['review',first+1,count,tr('Review','评审')],['release',end,1,tr('Ship','发布')]]
 rows.forEach(([name,day,length,label],i)=>{
  const bar=document.createElement('strong')
  bar.style.gridArea=(i+2)+' / '+(day+2)+' / auto / span '+length
  bar.className=name
  bar.textContent=label
  const legend=document.createElement('em')
  legend.textContent=label
  legend.style.gridRow=i+2
  grid.append(legend)
  grid.append(bar)
 })
 $('#summary').textContent=tr(
  'Start '+date(first)+' · '+count+' review '+(count===1?'round':'rounds')+' · Ship '+date(end)+'. '+(end>4?'After the Friday deadline.':'On time for Friday.'),
  date(first)+'开工，'+count+' 轮评审，'+date(end)+'发布。'+(end>4?'比本周五晚 '+(end-4)+' 个工作日。':'能赶上本周五。'))
}
start.onchange=rounds.onchange=plan
$('#reset').onclick=()=>{start.selectedIndex=2;rounds.selectedIndex=0;plan()}
const playing=pageControls(language)
orderSync(playing)
const intro=$('.intro'),details=$('.details'),bench=$('.bench'),build=$('.build')
const cue=chapterCue(intro,details,playing)
let progress=0,chapter=-1,scene
function language(value){
 zh=value
 setLanguage(zh)
 chapter=-1
 plan()
 scrollStory()
}
function scrollStory(){
 progress=Math.min(1,Math.max(0,scrollY/(build.offsetHeight-bench.offsetHeight)))
 const position=Math.max(0,(progress-.19)/.27)
 const step=Math.min(2,Math.floor(position))
 cue(step,position,progress>.11)
 if(chapter!==step){
  chapter=step
  $('.details h2').textContent=tr(['Customer apps','Team tools','Integrations'],['客户应用','团队工具','系统对接'])[step]
  $('.details p').textContent=tr([
   'Show available pickup times before checkout. When the kitchen falls behind, update the estimate for the next customer.',
   'Sort orders by pickup time, show who’s handling each one and flag orders that are about to run late.',
   'Connect checkout to inventory. If the network drops, retry pending updates when it returns without deducting stock twice.'
  ],[
   '顾客下单前就能看到取餐时间。门店忙不过来时，后续顾客看到的等待时间也随之更新。',
   '把订单按取餐时间排好，标明谁在处理。快超时的订单优先提醒店员。',
   '让收银和库存系统同步。遇到网络中断，记录未同步的订单，恢复后再补传，避免重复扣库存。'
  ])[step]
 }
 scene?.update(progress)
}
language(zh)
addEventListener('scroll',scrollStory,{passive:true})
addEventListener('resize',scrollStory)
import('./keycaps.js?v=2').then(({keyboard})=>{
 scene=keyboard($('.keys'),playing)
 scrollStory()
}).catch(error=>console.warn('Using static preview',error))
