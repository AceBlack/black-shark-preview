import {initialChinese,setLanguage} from './language.js'
import {work,prototype} from './work.js'
import {studio} from './studio.js'
const $=s=>document.querySelector(s)
const player=$('#showreel'),dialog=$('dialog'), motion=$('#motion'), stage=$('#stage')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
setLanguage(initialChinese)
let zh=initialChinese, running=!reduced.matches, animation
function update(){
  motion.classList.toggle('paused',!running)
  motion.ariaLabel=running?(zh?'暂停动画':'Pause motion'):(zh?'播放动画':'Play motion')
  if(!stage.classList.contains('fallback'))stage.ariaLabel=zh?'切换颜色并弹开几何件':'Change colour and scatter shapes'
  $('#close').ariaLabel=zh?'关闭':'Close'
  studio(running&&!$('dialog[open]'),zh)
  work(running&&!$('dialog[open]'),zh)
  animation?.play(running&&!$('dialog[open]'))
}
motion.onclick=()=>{running=!running;update()}
reduced.onchange=()=>{running=!reduced.matches;update()}
function openPanel(id){
  const demo=id==='coffee'||id==='schedule'
  $('#prototype').hidden=!demo
  if(demo)prototype(id)
  $('#menu').hidden=id!=='menu'
  $('#method').hidden=id!=='method'
  $('#panel-title').textContent=demo?(id==='coffee'?(zh?'咖啡预点单 · 原型':'Order ahead · Prototype'):(zh?'团队排期 · 原型':'Team planning · Prototype')):id==='method'?(zh?'合作方式':'Our approach'):(zh?'菜单':'Menu')
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  $('#close').focus({preventScroll:true})
  update()
}
document.querySelectorAll('[data-panel]').forEach(el=>el.onclick=()=>openPanel(el.dataset.panel))
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a'))dialog.close()}
dialog.onclose=update
for(const modal of [player,$('#connections')])new MutationObserver(update).observe(modal,{attributes:true,attributeFilter:['open']})
$('#lang').onclick=()=>{
  zh=!zh
  setLanguage(zh)
  if(!dialog.open)update()
  dialog.close()
}
function fallback(){
  stage.classList.add('fallback')
  for(const attr of ['role','tabindex','aria-label'])stage.removeAttribute(attr)
  $('canvas').hidden=true
  motion.hidden=false
  animation?.play(false)
}
update()
try{
  const {createScene}=await import('./kinetics.js')
  window.arrival?.(85)
  animation=createScene(stage,running)
  $('canvas').addEventListener('webglcontextlost',fallback)
  update()
}catch(error){console.warn(error);fallback()}
finally{window.arrival?.(100)}
