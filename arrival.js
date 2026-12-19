// Drive the counter from start-up milestones, reserving 100 for the first frame.
window.arrival=(()=>{
  const cover=document.querySelector('#loading')
  if(document.documentElement.classList.contains('internal')||matchMedia('(prefers-reduced-motion: reduce)').matches)return null
  if(new URLSearchParams(location.search).get('lang')!=='en')cover.setAttribute('aria-label','加载中')
  cover.hidden=false
  const meter=cover.querySelector('.meter div')
  const reels=[100,10,1].map(unit=>{
    const strip=document.createElement('span')
    strip.textContent=Array.from({length:100/unit+1},(_,i)=>i%10).join('\n')
    cover.querySelector('.digits').append(strip)
    return {strip,unit}
  })
  let start=performance.now(),limit=62,progress=0,frame
  function dismiss(){
    cancelAnimationFrame(frame)
    if(!document.body.classList.contains("entering"))window.dispatchEvent(new Event("studio-reveal"))
    cover.remove()
    document.body.classList.remove('entering')
    document.removeEventListener('keydown',skip)
    clearTimeout(timeout)
  }
  function skip(e){
    if(e.key==='Escape'||e.key==='Tab')dismiss()
  }
  const timeout=setTimeout(dismiss,8000)
  document.addEventListener('keydown',skip)
  function roll(now){
    const t=Math.min(1,Math.max(0,(now-start)/720))
    progress=Math.max(progress,Math.min(limit,100*t*t*(3-2*t)))
    meter.style.transform='scaleX('+progress/100+')'
    for(const {strip,unit} of reels){
      const x=progress/unit
      const shift=Math.floor(x)+Math.max(0,1-(1-x%1)*Math.min(unit,6))
      strip.style.transform='translateY(-'+shift+'em)'
    }
    if(progress<100){frame=requestAnimationFrame(roll);return}
    cover.classList.add('fold')
    setTimeout(()=>{
      if(!cover.isConnected)return
      document.body.classList.add('entering')
      window.dispatchEvent(new Event('studio-reveal'))
      setTimeout(dismiss,920)
    },350)
  }
  frame=requestAnimationFrame(roll)
  return value=>{limit=value}
})()
