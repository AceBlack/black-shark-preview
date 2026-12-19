import {initialChinese} from './language.js'

const $=s=>document.querySelector(s)
export function pageControls(changeLanguage){
  let zh=initialChinese
  const tr=(en,cn)=>zh?cn:en
  const dialog=$('dialog'),motion=$('#motion')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let running=!reduced.matches
  function refresh(){
    document.body.classList.toggle('still',!running)
    motion.classList.toggle('paused',!running)
    motion.ariaLabel=running?tr('Pause motion','暂停动画'):tr('Play motion','播放动画')
  }
  refresh()
  motion.onclick=()=>{running=!running;refresh()}
  reduced.onchange=()=>{running=!reduced.matches;refresh()}
  $('#close').ariaLabel=tr('Close','关闭')
  document.querySelectorAll('[data-panel]').forEach(button=>button.onclick=()=>{
    $('#menu').hidden=false
    $('#panel-title').textContent=tr('Menu','菜单')
    dialog.showModal()
    dialog.scrollTop=0
    $('#close').focus({preventScroll:true})
  })
  $('#close').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a'))dialog.close()}
  $('#lang').onclick=()=>{
    const target=new URL(location.href)
    if(zh)target.searchParams.set('lang','en')
    else target.searchParams.delete('lang')
    if(!changeLanguage)return location.replace(target)
    zh=!zh
    history.replaceState(null,'',target)
    changeLanguage(zh)
    $('#close').ariaLabel=tr('Close','关闭')
    refresh()
    dialog.close()
  }
  return ()=>running
}
