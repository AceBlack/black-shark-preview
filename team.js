const roles=[
  ['D','Product design','产品设计',
    'Our designers sit down with the people who will use the product. We turn one task into a clickable prototype and watch where people hesitate.',
    '设计师和一线使用者一起梳理日常操作，把一个任务做成可点击的原型。哪一步让人犹豫，我们就从哪里改起。'],
  ['E','Engineering','软件工程',
    'Our engineers connect the interface to your existing systems. We test what happens when two orders arrive together or a connection drops halfway through.',
    '工程师把界面接到现有系统。两笔订单同时进来，或提交到一半突然断网，我们会逐一验证系统如何处理。'],
  ['A','Applied AI','AI 应用',
    'Our AI engineers build search and drafting tools around your own documents. We test whether answers cite the right source and when a person should take over.',
    'AI 工程师根据团队的资料搭建检索和起草工具，逐条核对回答的依据，并和业务人员一起确定何时转交人工。']
]

export function teamControls(panel,request){
  const get=s=>panel.querySelector(s)
  const arrow=get('.crew-arrow'),steps=[...panel.querySelectorAll('.crew-steps button')]
  const count=get('.crew-count span'),name=get('h3'),detail=get('.crew-detail'),initial=get('.crew-initial')
  const state={index:0,from:0,mix:1,direction:1,px:0,py:0,velocity:0,drag:0,release:0}
  let language,animate,active=false,elapsed=0,down=null,manual=false,pending=0
  let aimX=0,aimY=0,hover=false,drag=0,shown=0,reverse=false
  function direction(left){
    reverse=left
    arrow.classList.toggle('reverse',left)
    arrow.ariaLabel=left?(language?'上一个团队分工':'Previous role'):(language?'下一个团队分工':'Next role')
  }
  function describe(index){
    shown=index
    const role=roles[index]
    count.textContent=String(index+1).padStart(3,'0')
    name.textContent=role[language?2:1]
    detail.textContent=role[language?4:3]
    initial.textContent=role[0]
    get('.portrait-fallback').style.backgroundPositionX=index*50+'%'
    steps.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index))
      button.ariaLabel=roles[i][language?2:1]
    })
    direction(reverse)
  }
  function move(delta,user=true){
    if(!active||!delta)return
    manual=user
    elapsed=0
    if(animate&&state.mix<1){
      pending=(pending+delta)%roles.length
      return
    }
    state.release=state.drag
    state.drag=0
    state.from=state.index
    state.direction=Math.sign(delta)
    state.index=(state.index+delta+roles.length)%roles.length
    state.mix=animate?0:1
    if(!animate)describe(state.index)
    request()
  }
  steps.forEach((el,i)=>el.onclick=()=>{pending=0;move(i-state.index)})
  panel.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      move(e.key==='ArrowRight'?1:-1)
    }
  }
  panel.onpointermove=e=>{
    const rect=panel.getBoundingClientRect()
    if(down?.id===e.pointerId)drag=Math.max(-1,Math.min(1,(e.clientX-down.x)/rect.width*2))
    if(e.pointerType!=='mouse')return
    aimX=(e.clientX-rect.left)/rect.width-.5
    aimY=(e.clientY-rect.top)/rect.height-.5
    hover=!e.target.closest('.crew-steps')
    if(animate&&hover)direction(aimX<0)
  }
  function release(){
    down=null
    drag=0
    panel.classList.remove('pressed')
  }
  panel.onpointerleave=()=>{hover=false;aimX=aimY=0}
  panel.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('.crew-steps'))return
    down={id:e.pointerId,x:e.clientX,y:e.clientY}
    panel.setPointerCapture(e.pointerId)
    panel.classList.add('pressed')
  }
  panel.onpointercancel=panel.onlostpointercapture=release
  panel.onpointerup=e=>{
    if(down?.id!==e.pointerId)return
    const dx=down.x-e.clientX,dy=down.y-e.clientY
    release()
    if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)*1.2)move(Math.sign(dx))
    else if(Math.hypot(dx,dy)<12)move(e.clientX<panel.clientWidth*.5?-1:1)
  }
  arrow.onclick=e=>{if(!e.detail)move(reverse?-1:1)}
  function follow(dt){
    const k=1-Math.exp(-dt*12)
    const dx=aimX-state.px,dy=aimY-state.py
    state.px+=k*dx
    state.py+=k*dy
    state.drag+=(drag-state.drag)*k
    const force=hover?Math.min(1,.14+Math.hypot(dx,dy)*5):0
    state.velocity+=(force-state.velocity)*(1-Math.exp(-dt*7))
    // Keep the eyes visible when inspecting the face.
    const distance=Math.hypot((state.px+.12)*panel.clientWidth/panel.clientHeight,state.py+.04)
    const scale=.48+.52*Math.min(1,distance/.32)
    arrow.style.scale=scale*(down!=null ? .78 : 1+state.velocity*.12)
    if(hover){
      arrow.style.backgroundColor='rgb(32 52 255 / '+Math.min(1,.22+distance*3)+')'
      arrow.style.left=Math.min(93,Math.max(7,50+100*state.px))+'%'
      arrow.style.top=Math.min(93,Math.max(7,50+100*state.py))+'%'
    }else{
      arrow.removeAttribute('style')
      if(reverse)direction(false)
    }
  }
  function transition(dt){
    const duration=pending ? .68 : 1.18
    state.mix=animate?Math.min(1,state.mix+dt/duration):1
    const t=state.mix
    if(t>=.43&&shown!==state.index)describe(state.index)
    const exit=t<.43
    for(const el of [name,count,detail,initial]){
      const lag=el===detail ? .10 : el===name ? .05 : 0
      const u=exit?Math.max(0,1-t/.38):Math.min(1,Math.max(0,(t-.43-lag)/.39))
      const f=u*u*(3-2*u)
      const shift=(exit?-1:1)*state.direction*(1-f)**2
      el.style.opacity=f
      el.style.transform='translateX('+shift*(el===initial?45:20)+'px)'
      if(el===initial){
        const cut=Math.round((1-f)*100)
        el.style.clipPath='polygon(0 '+cut+'%,100% '+cut+'%,100% 100%,0 100%)'
        el.style.filter='none'
      }else el.style.filter=f===1?'none':'blur('+(1-f)*4+'px)'
    }
    if(t===1&&pending){
      const next=pending
      pending=0
      move(next)
    }
  }
  return (p,dt,zh,running,ease,leaving)=>{
    animate=running
    if(language!==zh){language=zh;describe(shown)}
    if(p<1.09&&!active)return state
    const visible=p>=1.206
    if(visible!==active){
      panel.inert=!visible
      active=visible
      elapsed=0
      if(!visible){
        release()
        pending=0
        hover=false
        aimX=aimY=0
        arrow.removeAttribute('style')
        direction(false)
      }
    }
    const enter=ease(1.094,1.235)
    panel.style.opacity=enter
    get('h2').style.transform='translateX('+(animate?(1-enter)*45:0)+'vw)'
    get('.crew-meta').style.opacity=detail.style.opacity=ease(1.13,1.254)
    initial.style.opacity=ease(1.22,1.32)
    state.tracking=animate&&hover
    if(animate)follow(dt)
    else if(arrow.style.left){
      arrow.removeAttribute('style')
      direction(false)
    }
    if(!animate){
      state.px=state.py=state.velocity=state.drag=state.release=0
    }
    if(state.mix<1)transition(dt)
    if(!leaving&&state.mix===1&&active&&running&&!manual&&!panel.contains(document.activeElement)&&down==null&&p>1.32){
      elapsed+=dt
      if(elapsed>7)move(1,false)
    }
    state.shown=shown
    return state
  }
}
