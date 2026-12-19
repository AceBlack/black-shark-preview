import {particlePool} from './footer-particles.js'
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x){
  x=clamp(x)
  return x*x*(3-2*x)
}
export function expertise(running){
  const flow=document.querySelector('.expertise-flow')
  const practice=document.querySelector('#practice')
  const brand=document.querySelector('.brand')
  const words=flow.querySelectorAll('.studio-type span')
  const title=flow.querySelector('.skill-head')
  const track=flow.querySelector('.deck-track')
  const grid=track.querySelector('.disciplines')
  const cards=[...grid.children]
  const ink=track.querySelector('.ink g')
  const [arc,sweep,loop]=ink.children
  const canvas=flow.querySelector('canvas')
  const drawPool=particlePool(canvas)
  const sheet=flow.querySelector('.contact-sheet')
  const invitation=canvas.parentElement
  let frame,px=0,py=0,x=0,y=0,last=0,position
  for(const card of cards){
    const [number,name,description]=card.children
    const face=document.createElement('div'),back=document.createElement('div')
    face.className='face'
    back.className='reverse'
    back.ariaHidden='true'
    const header=document.createElement('header'),label=document.createElement('strong')
    label.textContent=number.textContent
    number.remove()
    header.append(name,label)
    const copy=header.cloneNode(true)
    copy.ariaHidden='true'
    const body=document.createElement('section')
    body.append(...description.children)
    description.remove()
    face.append(header,body,copy)
    card.append(face,back)
  }
  function request(){frame??=requestAnimationFrame(update)}
  flow.onpointermove=e=>{
    if(e.pointerType!=='mouse')return
    px=e.clientX/innerWidth-.5
    py=e.clientY/innerHeight-.5
    request()
  }
  flow.onpointerleave=()=>{px=py=0;request()}
  function update(now){
    frame=null
    const motion=running()
    flow.classList.toggle('still',!motion&&matchMedia('(prefers-reduced-motion: reduce)').matches)
    const h=innerHeight
    const bounds=flow.getBoundingClientRect()
    const contact=sheet.getBoundingClientRect()
    brand.classList.toggle('on-blue',bounds.top<80&&contact.top>64)
    if(bounds.top>h||bounds.bottom<0){
      position=null
      practice.style.backgroundColor=''
      return
    }
    const top=title.getBoundingClientRect().top
    const area=track.getBoundingClientRect()
    const bottom=canvas.getBoundingClientRect()
    // Read card bounds together, before changing the SVG paths or transforms.
    const inDeck=area.top<h&&area.bottom>0
    const runway=inDeck?Math.max(1,area.height-track.firstElementChild.offsetHeight):1
    const width=inDeck?grid.clientWidth:0,height=inDeck?grid.clientHeight:0
    const rects=inDeck?cards.map(card=>({
      cw:card.offsetWidth,ch:card.offsetHeight,left:card.offsetLeft,top:card.offsetTop
    })):null
    const dt=Math.min(60,now-last)
    last=now
    x+=(px-x)*(1-Math.exp(-dt/130))
    y+=(py-y)*(1-Math.exp(-dt/130))
    // Use the same damped scroll coordinate for type, ink and card poses.
    const raw=area.top
    if(!motion||position==null||Math.abs(raw-position)>1.3*h)position=raw
    position+=(raw-position)*(1-Math.exp(-dt/85))
    const lag=position-raw
    if(motion&&Math.abs(lag)>.4)request()
    const heading=(top+lag)/h
    const blue=motion?clamp(1-heading/1.44)*ease((h-bounds.top)/(.72*h)):1
    flow.style.backgroundColor='rgb('+[3+25*blue,4+46*blue,7+243*blue].join(' ')+')'
    practice.style.backgroundColor=motion?flow.style.backgroundColor:''
    const enter=motion?ease((1.49-heading)/.66):1
    words.forEach((word,i)=>{
      const slide=(i?-1:1)*(1-enter)
      word.style.transform='translate3d('+(slide*11)+'vw,'+(lag*.34)+'px,0)'
      word.style.opacity=.035+.965*enter
    })
    if(inDeck){
      const turn=motion?-position/runway:1
      // The ink travels with the page behind the pinned cards. Reveal the
      // ends separately so each stroke enters and clears the frame in turn.
      ink.setAttribute('transform','translate(0 '+(-turn*990)+')')
      arc.style.strokeDasharray=ease((turn+.037)/.13)+' 2'
      sweep.style.strokeDasharray=ease((turn-.165)/.121)*(1-ease((turn-.364)/.245))+' 2'
      // A zero-length dash with a round cap would leave a stray dot.
      loop.style.visibility=turn>.73?'visible':'hidden'
      loop.style.strokeDasharray=ease((turn-.73)/.319)+' 2'
      const narrow=width<3*rects[0].cw
      const spread=ease((turn+.014)/.258)
      const fan=ease((turn+.082)/.124)*(1-spread)
      const follow=motion?ease((turn-.41)/.23):0
      for(const [i,card] of cards.entries()){
        const a=i-1.5
        const local=turn-.126-i*.051
        const flip=ease(local/.162)
        const settle=ease((local-.116)/.115)*(1-ease((local-.239)/.236))
        const lift=Math.sin(flip*Math.PI)
        const {cw,ch,left,top}=rects[i]
        const dx=(width/2-left-cw/2)*(1-spread)+a*cw*(narrow ? .16 : .62)*fan
        const drift=Math.sin(turn*27-i*.83)*.021*follow*(1-ease((turn-.84)/.16))
        const dy=(height/2-top-ch/2)*(1-spread)+ch*((a*a*.039-a*.021)*fan-.04*lift+drift)
        const rotation=a*8.9*fan+follow*x*2
        const yaw=180*(1-flip)-19*settle+x*15*follow
        const depth=cw*(.23*lift+.028*settle)
        card.style.transform='translate3d('+dx+'px,'+dy+'px,'+depth+'px) rotateZ('+rotation+'deg) rotateX('+(-y*11*follow+6*lift)+'deg) rotateY('+yaw+'deg)'
      }
    }
    const closing=clamp(1-contact.top/bottom.height)
    const animated=motion
    const entering=animated?clamp(bottom.top/h):0
    sheet.style.setProperty('--lift',animated?Math.max(0,1-ease((closing-.21)/.75)):0)
    invitation.style.setProperty('--close',animated?ease(closing/.94):0)
    invitation.style.setProperty('--reveal',ease(1-entering/.28))
    const visible=bottom.top<h&&bottom.bottom>0&&contact.top>0
    if(visible)drawPool(now,bottom.width,bottom.height,motion,ease(entering/.64))
    if(motion&&!document.hidden&&(visible||Math.abs(px-x)+Math.abs(py-y)>.002))request()
  }
  for(const event of ['scroll','resize','pageshow','visibilitychange'])window.addEventListener(event,request,{passive:true})
  new ResizeObserver(request).observe(flow)
  request()
  return request
}

