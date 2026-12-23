import {paymentPoster} from './bay-art.js'
import {mountScene} from './project-scenes.js'
const $=s=>document.querySelector(s)
const themes={
  'bay-barrier':['#050c22','#eaf2ff','#80c2ff','A18','BLACK SHARK / PARKING'],
  coffee:['#1b1512','#ffe7c8','#ff7638','Morning','PICKUP / № 18'],
  support:['#171327','#eee6ff','#b99afa','Hello.','ADA / SUPPORT'],
  retail:['#10221e','#e6f5d7','#c1f46f','In store','ALLBIRDS / RETAIL'],
  schedule:['#10182b','#e7ecff','#88baff','Week','STUDIO / PLANNER']
}

// Keep the neighbouring covers in the same camera move, including a partially visible row.
export function zoomLinks(playing){
  let layer
  function reset(){
    layer?.remove()
    layer=null
    document.body.classList.remove('departing')
  }
  addEventListener('pageshow',reset)
  document.querySelectorAll('.tile,.advance').forEach(link=>link.addEventListener('click',event=>{
    if(!playing()||event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    event.preventDefault()
    if(layer)return
    if(link.matches('.advance')&&document.documentElement.classList.contains('reel')){
      layer=turnPage(link)
      return
    }
    const target=link.querySelector('img')
    const box=target.parentElement.classList.contains('frame')?target.parentElement:target
    const focus=box.getBoundingClientRect()
    const x=focus.left+focus.width/2,y=focus.top+focus.height/2
    const scale=Math.max(innerWidth/focus.width,innerHeight/focus.height)*1.31
    const tilt=Math.max(-1,Math.min(1,(innerWidth/2-x)/(innerWidth*.26)))
    const duration=link.matches('.advance')?780:1070
    const scene=document.createElement('div')
    const tint=themes[new URL(link.href).searchParams.get('project')][0]
    layer=document.createElement('div')
    layer.className='flight'
    layer.setAttribute('aria-hidden','true')
    layer.style.background=tint
    layer.append(scene)
    for(const frame of document.querySelectorAll('.frame,.advance img')){
      const r=frame.getBoundingClientRect()
      if(!r.width||frame!==box&&(r.top>innerHeight||r.bottom<0))continue
      const source=frame.querySelector('img')||frame
      const img=source.cloneNode()
      img.loading='eager'
      const crop=document.createElement('div')
      crop.style.cssText='position:absolute;overflow:hidden'
      img.style.transform=getComputedStyle(source).transform
      Object.assign(crop.style,{left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px',borderRadius:getComputedStyle(frame).borderRadius})
      crop.append(img)
      scene.append(crop)
      if(frame===box){
        // Keep the centre sharp as the edges disappear into the case colour.
        img.animate([{transform:img.style.transform},{transform:'scale(1.12)'}],
          {duration,fill:'forwards',easing:'ease-in'})
        const shade=document.createElement('div')
        shade.style.cssText='position:absolute;inset:0;background:radial-gradient(ellipse,transparent 9%,'+tint+' 65%)'
        crop.append(shade)
        shade.animate([{opacity:0},{opacity:0,offset:.66},{opacity:1}],{duration,fill:'both'})
      }
    }
    document.body.append(layer)
    document.body.classList.add('departing')
    scene.style.transformOrigin=x+'px '+y+'px'
    // Accelerate into the selected cover. The row banks towards the clicked side.
    const camera=[
      [0,0,0],[.24,0,0],[.36,.009,0],[.47,.035,.12],[.57,.092,.45],
      [.68,.21,1.35],[.78,.41,2.65],[.89,.73,2.1],[1,1,0]
    ].map(([offset,t,angle])=>{
      const dx=(innerWidth/2-x)*t,dy=(innerHeight/2-y)*t
      return {offset,transform:`translate3d(${dx}px,${dy}px,0) rotate(${angle*tilt}deg) scale(${1+(scale-1)*t})`}
    })
    scene.animate(camera,{duration,fill:'forwards'})
    layer.animate([{backgroundColor:'transparent'},{backgroundColor:'transparent',offset:.74},{backgroundColor:tint}],{duration,fill:'both'})
    scene.animate([{opacity:1,offset:.8},{opacity:.78,offset:.89},{opacity:0}],
      {duration,fill:'both'}).onfinish=()=>location.assign(link.href)
  }))
}

// Take the preview out of the scrolling track so its expansion cannot change the scroll range.
function turnPage(link){
  const [base,ink]=themes[new URL(link.href).searchParams.get('project')]
  const page=link.cloneNode(true)
  page.removeAttribute('href')
  page.setAttribute('aria-hidden','true')
  page.classList.add('turning')
  const x=link.getBoundingClientRect().left
  document.body.append(page)
  document.body.classList.add('departing')
  const timing={duration:1140,fill:'both'}
  page.animate([
    {transform:'translateX('+x+'px)',backgroundColor:'#f0f0fa',easing:'cubic-bezier(.52,0,.16,1)'},
    {transform:'translateX(0)',backgroundColor:'#f0f0fa',offset:.63,easing:'ease-in-out'},
    {transform:'translateX(0)',backgroundColor:base}
  ],timing).onfinish=()=>location.assign(link.href)
  page.querySelector('small').animate([{opacity:1},{opacity:0}],{duration:160,fill:'both'})
  page.querySelector('img').loading='eager'
  page.querySelector('img').animate([{opacity:.12},{opacity:.18,offset:.55},{opacity:0}],timing)
  page.querySelector('span').animate([
    {color:'#272733'},{color:'#333341',offset:.6},{color:ink,offset:.86},{color:ink,opacity:0}
  ],timing)
  return page
}

// Only deliberate extra scrolling at the end should carry the reader into the next case.
function nextGesture(link,atEnd){
  let amount=0,frame=0,last=0,timer
  function update(value){
    amount=value
    link.style.setProperty('--fill',value)
  }
  function clear(){
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    frame=0
    update(0)
  }
  function release(now){
    if(!atEnd()||amount<=0)return clear()
    update(Math.max(0,amount-Math.max(0,now-last)/720))
    last=now
    frame=requestAnimationFrame(release)
  }
  addEventListener('wheel',event=>{
    if(event.ctrlKey||event.metaKey||event.defaultPrevented||document.querySelector('dialog[open]')||
       document.body.classList.contains('departing'))return
    const sideways=Math.abs(event.deltaX)>Math.abs(event.deltaY)
    const delta=(sideways?event.deltaX:event.deltaY)*[1,16,innerHeight][event.deltaMode]
    if(!delta)return
    if(!atEnd()||delta<0){
      if(amount)clear()
      if(sideways&&document.documentElement.classList.contains('reel')){
        event.preventDefault()
        scrollBy({top:delta,behavior:'instant'})
      }
      return
    }
    event.preventDefault()
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    update(Math.min(1,amount+Math.min(140,delta)/920))
    if(amount>=1){
      link.click()
      return
    }
    timer=setTimeout(()=>{last=performance.now();frame=requestAnimationFrame(release)},210)
  },{passive:false})
  addEventListener('pageshow',clear)
  addEventListener('resize',clear)
}

// Original print studies, drawn in layers so the scroll can separate the shapes.
function artwork(id){
  const arcs=Array.from({length:16},(_,i)=>{
    const y=100+i*11
    if(id==='coffee')return `<ellipse cx="200" cy="${y}" rx="${141-i*2.8}" ry="47"/>`
    if(id==='support')return `<rect x="${36+i*6}" y="${38+i*10}" width="238" height="172" rx="65"/>`
    if(id==='retail')return `<path d="M30 ${y}l170 -78 170 78 -170 78Z"/>`
    return `<rect x="${32+8*i}" y="${36+18*i}" width="206" height="52" rx="26"/>`
  })
  return arcs.map((a,i)=>`<g style="--i:${i-8}">${a}</g>`).join('')
}

export function showFilm(id){
  const [base,ink,accent,word,caption]=themes[id]
  const html=document.documentElement,article=$('article'),track=$('.track'),study=$('.study')
  html.classList.add('detail')
  html.style.setProperty('--base',base)
  html.style.setProperty('--ink',ink)
  html.style.setProperty('--accent',accent)
  $('.poster strong').textContent=word
  $('.poster span').textContent=caption
  if(id==='bay-barrier')paymentPoster($('.poster'),html.lang==='zh')
  else $('.poster svg').innerHTML=artwork(id)
  study.setAttribute('aria-label',$('.study h2').textContent)
  const workflow=$('.workflow'),cueScene=mountScene(id)
  const desktop=matchMedia('(min-width: 901px) and (min-height: 600px) and (pointer: fine)')
  const intro=$('.intro'),hero=$('.still-life'),poster=$('.poster')
  const blur=$('#film-blur feGaussianBlur')
  const hint=$('.hint')
  let blurRadius=0
  function streak(speed){
    const radius=Math.min(8,Math.max(0,Math.round((speed-.55)*1.45)))
    if(blurRadius===radius)return
    blurRadius=radius
    track.classList.toggle('sweeping',radius>0)
    blur.setAttribute('stdDeviation',radius+' 0')
  }
  let distance=0,position=0,frame=0,previous=0
  let starts=[],stops=[],lastWidth=0,lastHeight=0
  const panels=[...track.children]
  const advance=$('.advance')
  nextGesture(advance,()=>distance>0&&position>=distance-3&&scrollY>=distance-2)
  const clamp=x=>Math.max(0,Math.min(1,x))
  function paint(time){
    frame=0
    if(!distance){
      if(lastWidth===innerWidth&&lastHeight===innerHeight)position=scrollY
      return
    }
    const goal=Math.min(distance,Math.max(0,scrollY))
    const dt=previous?Math.max(1,Math.min(60,time-previous)):16
    previous=time
    const delta=(goal-position)*(1-Math.exp(-dt/79))
    position+=delta
    streak(Math.abs(delta)/dt)
    if(Math.abs(goal-position)<.4){position=goal;previous=0;streak(0)}
    else request()
    const speed=Math.max(-1,Math.min(1,delta/dt/5))
    const center=position+innerWidth/2
    // Give the media an independent camera while the text stays on its baseline.
    const travel=node=>Math.max(-1,Math.min(1,(center-node.offsetLeft-node.offsetWidth/2)/innerWidth*1.6))
    const fade=clamp(position/(hero.offsetLeft*.55))
    track.style.transform='translate3d('+(-position)+'px,0,0)'
    intro.style.transform='translateX('+(position*.49)+'px)'
    intro.style.opacity=1-fade*fade*(3-2*fade)
    intro.style.pointerEvents=fade>.95?'none':''
    hero.style.setProperty('--drift',travel(hero))
    hero.style.setProperty('--speed',speed)
    poster.style.setProperty('--phase',travel(poster))
    poster.style.setProperty('--speed',speed)
    const sceneOffset=(center-workflow.offsetLeft-workflow.offsetWidth/2)/innerWidth
    cueScene(sceneOffset)
    for(const panel of [workflow,study]){
      const offset=travel(panel)
      // Adjacent frames share a baseline. The outer edge lags slightly as
      // the panel enters, and the foreground passes at a different speed.
      const edge=Math.max(0,Math.abs(offset)-.32)/.68
      panel.style.setProperty('--offset',offset)
      panel.style.setProperty('--inset',edge*edge)
      panel.style.setProperty('--speed',speed)
    }
    advance.style.setProperty('--reveal',clamp(1-(distance-position)/advance.offsetWidth))
    const edge=poster.offsetLeft-position
    document.body.classList.toggle('poster-under-brand',edge<innerWidth*.14&&edge+poster.offsetWidth>innerWidth*.05)
    hint.style.opacity=1-clamp(position/innerWidth*6)
  }
  function request(){
    if(!frame)frame=requestAnimationFrame(paint)
  }
  let measuring=0,layoutDirty=false
  function queueMeasure(){
    if(!measuring)measuring=requestAnimationFrame(measure)
  }
  function measure(){
    measuring=0
    const active=desktop.matches&&!document.body.classList.contains('still')
    const switching=(distance>0)!==active
    // Safari toolbar changes need no new layout for the vertical article.
    if(!layoutDirty&&!switching&&!active&&lastWidth===innerWidth&&matchMedia('(pointer:coarse)').matches){
      lastHeight=innerHeight
      return
    }
    layoutDirty=false
    // The browser has already reflowed the page when resize fires. Locate the
    // reader using the previous layout, including when resizing in small steps.
    const cursor=position
    const restore=stops.length&&(switching||lastWidth!==innerWidth)
    // In the vertical layout, follow the top of the visible artwork.
    // Its centre can move more than a screen when a phone rotates.
    const vertical=restore&&!switching&&!active
    const old=vertical?starts:stops
    let index=0,part=0
    if(restore){
      while(index<old.length-2&&cursor>old[index+1])index++
      part=clamp((cursor-old[index])/Math.max(1,old[index+1]-old[index]))
      if(switching)part=Math.round(part)
    }
    lastWidth=innerWidth
    lastHeight=innerHeight
    html.classList.toggle('reel',active)
    distance=active?Math.max(0,track.scrollWidth-document.documentElement.clientWidth):0
    article.style.height=active?(distance+innerHeight)+'px':''
    if(!active&&(switching||!stops.length)){
      streak(0)
      cueScene(null)
      document.body.classList.remove('poster-under-brand')
      for(const node of [track,intro,hero,poster,workflow,study,advance,hint])node.removeAttribute('style')
    }
    const end=active?distance:Math.max(0,html.scrollHeight-innerHeight)
    if(!active){
      starts=panels.map(node=>Math.min(end,node.getBoundingClientRect().top+scrollY))
      starts[0]=0
      starts.push(end)
    }
    stops=panels.map(node=>{
      const middle=active?node.offsetLeft+(node.offsetWidth-innerWidth)/2:
        node.getBoundingClientRect().top+scrollY+(node.offsetHeight-innerHeight)/2
      return Math.min(end,Math.max(0,middle))
    })
    stops[0]=0
    stops[stops.length-1]=end
    const next=vertical?starts:stops
    if(restore)scrollTo({top:next[index]+part*(next[index+1]-next[index]),behavior:'instant'})
    position=scrollY
    if(active)request()
  }
  function visit(panel){
    if(!distance){
      if(id==='bay-barrier'&&panel===study){
        const top=Math.max($('nav').getBoundingClientRect().bottom+20,(innerHeight-panel.offsetHeight)/2)
        scrollTo({top:scrollY+panel.getBoundingClientRect().top-top,behavior:'instant'})
      }else panel.scrollIntoView({block:'center'})
      return
    }
    scrollTo({top:stops[panels.indexOf(panel)],behavior:'instant'})
  }
  $('.jump').onclick=()=>{
    study.focus({preventScroll:true})
    visit(study)
  }
  track.onfocusin=e=>{
    if(!distance||!e.target.matches(':focus-visible'))return
    const panel=e.target.closest('.intro,.study,.site-end,.advance')
    if(panel)visit(panel)
  }
  addEventListener('scroll',()=>{
    if(distance)request()
    else if(lastWidth===innerWidth)position=scrollY
  },{passive:true})
  addEventListener('resize',queueMeasure)
  // Web fonts and translated copy can move the panel tops after first paint.
  // Refresh the old positions while they are still in the current orientation.
  function invalidateStops(){
    if(distance)return
    layoutDirty=true
    queueMeasure()
  }
  document.fonts.ready.then(invalidateStops)
  new ResizeObserver(invalidateStops).observe(track)
  desktop.onchange=queueMeasure
  new MutationObserver(queueMeasure).observe($('#motion'),{attributes:true,attributeFilter:['class']})
  measure()
  if(id==='bay-barrier'&&location.hash==='#booking'){
    visit(study)
    position=scrollY
  }
}
