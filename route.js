// Preserve the full home/about reveal on a fresh visit. On internal visits
// the browser can animate the two documents without delaying navigation.
{
  const root=document.documentElement
  const path=url=>url?.split(/[?#]/)[0]
  const previous=window.navigation?.activation?.from?.url||document.referrer
  const internal=previous&&new URL(previous).origin===location.origin
    &&performance.getEntriesByType('navigation')[0]?.type!=='reload'
  if(internal)root.classList.add('internal')
  // A link into another document should reveal its target in the first frame.
  // Restore smooth scrolling for subsequent in-page links.
  if(location.hash&&performance.getEntriesByType('navigation')[0]?.type==='navigate'){
    root.classList.add('deep-link')
    addEventListener('pageshow',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      root.classList.remove('deep-link')
    })),{once:true})
  }
  const project=url=>path(url)?.endsWith('/projects.html')
  const paused=()=>document.querySelector('#motion')?.classList.contains('paused')
    ||matchMedia('(prefers-reduced-motion: reduce)').matches
  addEventListener('pageswap',event=>{
    if(!event.viewTransition)return
    const next=event.activation?.entry?.url
    if(paused()||path(next)===path(location.href))event.viewTransition.skipTransition()
  })
  addEventListener('pagereveal',event=>{
    if(!event.viewTransition)return
    if(paused()||project(previous)&&project(location.href))event.viewTransition.skipTransition()
    else root.classList.add('native-swap')
  })
  if(project(previous)&&project(location.href)&&internal)root.classList.add('project-swap')
}
