import {renderConnections} from './connections.js'
import {applyMetadata} from './seo.js'
export function setLanguage(zh){
  document.documentElement.lang=zh?'zh':'en'
  const current=new URL(location.href)
  if(zh)current.searchParams.delete('lang')
  else current.searchParams.set('lang','en')
  if(current.href!==location.href)history.replaceState(history.state,'',current)
  applyMetadata()
  renderConnections(zh)
  document.querySelectorAll('[data-zh]').forEach(el=>{
    const current=el.innerHTML
    el.dataset.en??=current
    const translated=zh?el.dataset.zh:el.dataset.en
    if(current!==translated)el.innerHTML=translated
  })
  for(const link of document.querySelectorAll('a[href*=".html"]')){
    const url=new URL(link.href)
    if(url.origin!==location.origin)continue
    if(zh)url.searchParams.delete('lang')
    else url.searchParams.set('lang','en')
    if(link.href!==url.href)link.href=url.href
  }
}
export const initialChinese=new URLSearchParams(location.search).get('lang')!=='en'
