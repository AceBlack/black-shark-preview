// The two numbers and the light travelling between them share a single clock.
// No order leaves the page. Only the short visible sequence needs animation frames.
const unit=n=>Math.min(1,Math.max(0,n))
function ease(n){
  n=unit(n)
  return n*n*(3-2*n)
}

export function weave(canvas){
  const ctx=canvas.getContext('2d')
  if(!ctx)return ()=>{}
  let w=0,h=0,base,tracks
  function fit(){
    const rect=canvas.getBoundingClientRect()
    const ratio=Math.min(devicePixelRatio,2,Math.sqrt(1200000/(rect.width*rect.height)))
    w=rect.width
    h=rect.height
    canvas.width=Math.round(w*ratio)
    canvas.height=Math.round(h*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    base=ctx.createLinearGradient(0,0,w,0)
    for(const [x,color] of [[0,'#456afa'],[.22,'#0b34ff'],[.42,'#80ccff'],[.56,'#2347ff'],[.73,'#1638ff'],[1,'#75abff']]){
      base.addColorStop(x,color)
    }
    const n=Math.round(Math.min(160,Math.max(78,w*.22)))
    tracks=Array.from({length:n+1},(_,i)=>{
      const u=i/n
      return {u,x:w*(.08+.84*u),r:Math.sin(Math.PI*u)**.86}
    })
  }
  function light(x,r,color){
    const glow=ctx.createRadialGradient(x,0,0,x,0,r)
    glow.addColorStop(0,color)
    glow.addColorStop(1,'transparent')
    ctx.fillStyle=glow
    ctx.fillRect(x-r,-r,r*2,r*2)
  }
  return (time,resize)=>{
    if(!w||resize)fit()
    ctx.clearRect(0,0,w,h)
    ctx.save()
    ctx.translate(0,h*.48)
    ctx.globalCompositeOperation='lighter'
    const arc=Math.min(h*.225,w*.31)
    const t=(time-Math.max(0,time-3950)**2/1800)*.001
    const travel=(time-840)/1200, retry=(time-3060)/970
    const head=retry>=0?retry:travel
    const strength=ease(head*9+1)*ease((1.15-head)*7)
    const x=w*(.08+.84*unit(head))
    if(strength>0){
      ctx.globalAlpha=strength
      light(x,Math.min(w*.23,h*.35),'#154bfa99')
      ctx.globalAlpha=1
    }
    // Project a twisted sheet of filaments. Its edges meet at two fixed terminals.
    for(const a of tracks){
      const phase=a.u*8.4-1.04*t
      const wave=Math.exp(-((a.u-head)**2)*55)*strength
      a.center=arc*a.r*(.58*Math.sin(phase-.5)+.26*Math.sin(phase*.55+t)+.12*wave)
      a.roll=phase*.95+.9*Math.sin(phase*.73+t*.7)+.45*wave
      a.radius=arc*a.r*(.89+.2*Math.cos(phase+1)+.24*wave)
    }
    const lines=w<340?54:88
    const pulse=ctx.createLinearGradient(x-w*.19,0,x+w*.11,0)
    pulse.addColorStop(0,'transparent')
    pulse.addColorStop(.45,'#2d7dff')
    pulse.addColorStop(.63,'#b6efff')
    pulse.addColorStop(1,'transparent')
    for(let j=0;j<=lines;j++){
      const v=j/lines
      const rim=j===0||j===lines
      ctx.beginPath()
      for(const a of tracks){
        const angle=a.roll+v*3.75
        const z=Math.cos(angle)
        const y=a.center+a.radius*(.83*Math.sin(angle)+.24*(v-.5))
        ctx.lineTo(a.x+z*a.radius*.22,y*(1+.14*z))
      }
      ctx.lineWidth=rim?1.3:.88
      ctx.globalAlpha=rim?1:.24+.38*v*v
      ctx.strokeStyle=base
      ctx.stroke()
      if(strength>0){
        ctx.globalAlpha=strength*(rim?1:.68)
        ctx.strokeStyle=pulse
        ctx.stroke()
      }
    }
    for(const end of [.08,.92]){
      const amount=1+strength*ease(1-Math.abs(x/w-end)*8)
      ctx.globalAlpha=.84
      light(w*end,Math.min(52,w*.075)*amount,'#1654ff')
      ctx.globalAlpha=1
      light(w*end,10*amount,'#85d7ff')
      ctx.fillStyle='#fff'
      ctx.beginPath()
      ctx.arc(w*end,0,2.6*amount,0,Math.PI*2)
      ctx.fill()
    }
    ctx.restore()
  }
}

export function orderSync(playing){
  const shot=document.querySelector('.order-shot')
  const replay=shot.querySelector('#order-replay')
  const digits=shot.querySelectorAll('.order-qty')
  const captions=shot.querySelectorAll('figcaption span')
  const draw=weave(shot.querySelector('canvas'))
  const dialog=document.querySelector('dialog')
  const duration=4850
  let exposure=0,frame=0,last=0,time=playing()?0:duration,resize=true

  function render(){
    draw(time,resize)
    resize=false
    digits.forEach((node,i)=>{
      const roll=ease((time-(i?1870:440))/440)
      node.style.setProperty('--roll',-100*roll+'%')
    })
    // The outgoing caption disappears before the next one slides into place.
    const stage=time>=4110?2:time>=2330?1:0
    const age=time-[0,2330,4110][stage]
    const left=[2330,4110,Infinity][stage]-time
    const enter=stage?ease(age/170):1
    const exit=ease(left/120)
    captions.forEach((node,i)=>{
      node.style.opacity=i===stage?enter*exit:0
      if(i===stage)node.style.transform='translateY('+(exit-enter)*.6+'em)'
    })
    shot.dataset.stage=String(stage)
  }
  function tick(now){
    if(last)time=Math.min(duration,time+now-last)
    last=now
    render()
    frame=time<duration?requestAnimationFrame(tick):0
  }
  function refresh(){
    cancelAnimationFrame(frame)
    last=frame=0
    replay.hidden=!playing()
    if(!exposure||document.hidden||dialog.open)return
    if(resize||!playing()||time===duration)render()
    if(exposure>=.55&&playing()&&time<duration)frame=requestAnimationFrame(tick)
  }
  replay.onclick=()=>{time=0;refresh()}
  new IntersectionObserver(([entry])=>{
    exposure=entry.isIntersecting?Math.max(.001,entry.intersectionRatio):0
    refresh()
  },{threshold:[0,.55]}).observe(shot)
  new ResizeObserver(()=>{resize=true;refresh()}).observe(shot)
  // The pinned scene above occupies 310svh. On rotation keep the same shot
  // in view, even when the new viewport is shorter than the heading + shot.
  const section=shot.closest('section')
  let width=innerWidth,anchor=false
  function remember(){
    if(width!==innerWidth)return
    const rect=shot.getBoundingClientRect()
    anchor=section.getBoundingClientRect().top<=24&&rect.bottom>innerHeight*.42&&rect.top<innerHeight*.81
  }
  remember()
  addEventListener('scroll',remember,{passive:true})
  addEventListener('resize',()=>{
    if(width!==innerWidth&&anchor){
      const top=section.getBoundingClientRect().top
      const rect=shot.getBoundingClientRect()
      const rail=document.querySelector('nav').getBoundingClientRect().bottom
      const center=(innerHeight+rail-rect.height)/2
      scrollBy({top:rect.bottom-top<=innerHeight?top:rect.top-center,behavior:'instant'})
    }
    width=innerWidth
    remember()
  })
  const controls=new MutationObserver(refresh)
  controls.observe(document.querySelector('#motion'),{attributes:true,attributeFilter:['class']})
  controls.observe(dialog,{attributes:true,attributeFilter:['open']})
  document.addEventListener('visibilitychange',refresh)
}
