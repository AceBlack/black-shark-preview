import {paymentDrawing,paymentMotion} from './bay-art.js'
// Illustrative workflows. All times, orders and locations are sample data.
const tr=(en,zh)=>document.documentElement.lang==='zh'?zh:en
const ink='var(--ink)',accent='var(--accent)',base='var(--base)'
function label(x,y,text,size=30,fill=ink,anchor='start'){
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}">${text}</text>`
}
function box(x,y,w,h,fill,r=20){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
}
function planner(){
  const days=tr(['Mon','Tue','Wed','Thu','Fri'],['周一','周二','周三','周四','周五'])
  const steps=tr(['Start','Review','Release'],['开工','设计评审','发布'])
  return `
    ${label(54,100,tr('Release week','发布周'),50)}
    ${label(900,97,tr('Start  Mon → Wed','开工日　周一 → 周三'),28,accent,'end')}
    <path d="M54 144H906" stroke="#ffffff40"/>
    ${days.map((day,i)=>`
      ${label(140+i*170,208,day,30,ink,'middle')}
      <path d="M${55+i*170} 242v305" stroke="#ffffff36" stroke-width="2" stroke-dasharray="4 8"/>
    `).join('')}
    <path d="M905 242v305" stroke="#ffffff36" stroke-width="2" stroke-dasharray="4 8"/>
    <g class="column">${box(58,161,164,389,'#97c9ff20',26)}
      ${box(116,220,48,5,accent,3)}</g>
    ${steps.map((step,i)=>`<g transform="translate(${65+i*170} ${252+i*102})">
      ${box(0,0,150,80,'#ffffff10',40)}
      <g class="shift">
        ${box(0,0,150,80,[ink,'#bcd6ff',accent][i],40)}
        ${label(75,50,step,28,base,'middle')}
      </g>
    </g>`).join('')}
    <g class="drag" opacity="0">
      <circle r="25" fill="#fff4"/>
      <path d="M0 0L12 54L24 34L47 30Z" fill="#10182b" stroke="white" stroke-width="4"/>
    </g>`
}

function pickup(){
  // Avoid blurring two full SVG subtrees on every frame on touch devices.
  // A radial falloff and nested rounded rects follow the same moving groups.
  const mobile=matchMedia('(pointer:coarse)').matches
  const shadow=mobile?'':'filter="url(#shadow)"'
  const cupShade=mobile?'<circle cx="15" cy="21" r="252" fill="url(#cupShade)"/>':''
  const ticketShade=mobile?Array.from({length:8},(_,i)=>{
    const d=(i-2)*4
    return box(15-d,21-d,364+2*d,456+2*d,'#0000000d',Math.max(2,6+d))
  }).join(''):''
  return `<defs>
    <radialGradient id="brew"><stop stop-color="#db9956"/><stop offset=".87" stop-color="#ab5926"/><stop offset=".96" stop-color="#e0a35e"/><stop offset="1" stop-color="#552007"/></radialGradient>
    <linearGradient id="ceramic" x2=".8" y2="1"><stop stop-color="#fff7df"/><stop offset=".68" stop-color="#ecdac0"/><stop offset="1" stop-color="#9a8163"/></linearGradient>
    <radialGradient id="cupShade"><stop offset=".77" stop-opacity=".35"/><stop offset=".88" stop-opacity=".18"/><stop offset="1" stop-opacity="0"/></radialGradient>
    <filter id="shadow" x="-50%" y="-50%" width="220%" height="220%"><feDropShadow dx="15" dy="21" stdDeviation="14" flood-opacity=".35"/></filter>
  </defs>
  <g class="cup"><g transform="translate(260 308)" ${shadow}>${cupShade}
    <circle r="221" fill="url(#ceramic)"/><circle r="212" fill="none" stroke="#fff8e6" stroke-width="3"/>
    <circle r="171" fill="#0002"/>
    <g transform="rotate(32)">
      ${box(116,-26,96,52,'url(#ceramic)',25)}
      <circle r="157" fill="url(#ceramic)"/><circle r="151" fill="#fff7e7"/><circle r="142" fill="url(#brew)"/>
      <g class="rosette" fill="#fff1ce">
        ${Array.from({length:7},(_,i)=>`<g transform="translate(0 ${-66+20*i}) scale(${.52+.49*Math.sin(i*.49)})">
          <path class="leaf" d="M0 22C-95 9 -103 -48 -72 -30Q-46 -4 0 22 M0 22C95 9 103 -48 72 -30Q46 -4 0 22"/>
        </g>`).join('')}
        <path class="stem" d="M0 106Q-6 17 -2 -65C-59 -111 -8 -122 0 -98C18 -124 48 -103 3 -65Q6 48 0 106"/>
      </g>
    </g>
  </g>
  </g>
  <g class="ticket"><g transform="translate(538 72) rotate(4 182 224)" ${shadow}>${ticketShade}
    ${box(0,0,364,456,'#fff7e8',6)}
    ${label(32,58,tr('Pickup ticket','取餐单'),32,base)}
    ${label(332,57,'08:12',26,base,'end')}
    <path d="M28 85H336M28 274H336" stroke="#66574b" stroke-dasharray="6 6"/>
    <g class="print">
      ${Array.from({length:35},(_,i)=>box(48+7.7*i,242,2+(i*7%5),16,base,0)).join('')}${label(182,225,'#18',134,base,'middle')}</g>
    ${label(32,330,tr('Latte','拿铁'),32,base)}
    ${label(332,330,'$5',32,base,'end')}
    ${box(23,361,318,69,accent,35)}
    ${label(182,406,tr('Ready at 08:18','预计 08:18 取餐'),30,base,'middle')}
  </g></g>`
}

function support(){
  const rows=[
    [370,65,525,tr('Can I still return this?','这笔订单还能退货吗？'),accent],
    [65,188,680,tr('Policy  /  7 days from delivery','退货条款　签收后 7 天内'),ink],
    [65,299,680,tr('Delivery  /  02 Jun or 04 Jun?','签收记录　6 月 2 日或 4 日？'),ink],
    [65,441,750,tr('Dates conflict. Ask a teammate.','签收日期不一致，交由人工核对。'),accent]
  ]
  return rows.map(([x,y,w,message,color],i)=>`
    <g transform="translate(${x} ${y})"><g class="typing" opacity="0">
        ${box(0,0,130,86,ink,43)}
        ${[0,1,2].map(n=>`<circle cx="${40+25*n}" cy="43" r="8" fill="${base}" style="--beat:${n*.15}s"/>`).join('')}
      </g><g class="message">
      ${box(0,0,w,92,color,46)}
      ${label(38,58,message,32,base)}
      ${i===3?label(w-52,60,'↗',38,base,'middle'):''}
    </g></g>`).join('')
}

function stores(){
  const route='M185 400H367Q412 400 412 355V213Q412 168 457 168H758'
  return `<defs><pattern id="blocks" patternUnits="userSpaceOnUse" width="134" height="85" patternTransform="rotate(-25)">
    ${box(3,3,127,78,'#ffffff0b',9)}${box(8,8,48,68,'#ffffff07',5)}</pattern></defs>
    <rect class="streets" x="-120" y="-60" width="1200" height="720" fill="url(#blocks)"/>
    <path d="${route}" stroke="#122a22" stroke-width="24" fill="none"/>
    <path d="${route}" stroke="#ffffff65" stroke-width="4" stroke-dasharray="7 8" fill="none"/>
    <path d="${route}" class="dispatch" pathLength="1" fill="none" stroke="${accent}" stroke-width="9" stroke-linecap="round"/>
    ${[[185,400,tr('Store · 1 pair','门店 · 1 双')],[758,168,tr('Online order','网店订单')],[630,423,tr('Warehouse · 0','仓库 · 缺货')]].map(([x,y,text],i)=>`
      <g transform="translate(${x} ${y})">
        <circle r="30" fill="${base}" stroke="${i===2?'#9aaaa3':accent}" stroke-width="4"/>
        ${i===2?'<path d="M-10 -10L10 10M-10 10L10 -10" stroke="#b9c4bc" stroke-width="4"/>':`<circle r="12" fill="${accent}"/>`}
        ${box(-145,-120,290,70,i===2?ink:accent,36)}
        ${label(0,-74,text,30,base,'middle')}
      </g>`).join('')}
    <g class="parcel" opacity="0">
      <circle r="36" fill="${base}" stroke="${accent}" stroke-width="3"/>
      <path d="M0 -22L20 -11V11L0 22L-20 11V-11Z" fill="${accent}"/>
      <path d="M-20 -11L0 0L20 -11M0 0V22M-10 -16L10 -6V3" fill="none" stroke="${base}" stroke-width="2"/>
    </g>
    <circle class="arrived" cx="758" cy="168" r="36" stroke="${accent}" stroke-width="3" fill="none"/>
    ${label(55,546,tr('Ship from store','从门店发货'),44)}`
}

export function mountScene(id){
  const scene=document.querySelector('.workflow')
  const [draw,description]={
    'bay-barrier':[paymentDrawing,tr('When the connection returns, two notifications for order A18–01 result in one entry and one release.','断网恢复后，同一订单的两次付款通知只记一笔账，下发一次放行指令。')],
    coffee:[pickup,tr('A latte ordered at 08:12 is ready six minutes later.','8 点 12 分预订一杯拿铁，预计六分钟后取餐。')],
    schedule:[planner,tr('Moving the start to Wednesday moves review to Thursday and release to Friday.','开工日从周一改到周三，评审移至周四，发布移至周五。')],
    retail:[stores,tr('The warehouse is out of stock. The store ships its last pair.','仓库缺货，门店为网店订单发出最后一双鞋。')],
    support:[support,tr('Two delivery dates conflict. The assistant asks a person to check.','两条签收记录不一致，助手请人工核对。')]
  }[id]
  scene.setAttribute('aria-label',tr('Illustration. ','示意动画。')+description)
  scene.innerHTML=`<svg viewBox="0 0 960 600" aria-hidden="true">${draw()}</svg>
    <figcaption>${tr('Illustrative workflow','流程示意')}　 /　${tr('Sample data','模拟数据')}</figcaption>`
  if(id==='bay-barrier'){
    scene.querySelector('figcaption').textContent=tr('Simulation · A18–01 has already been recorded, so the gate ignores the repeated notice.','模拟流程 · 系统查到订单 A18–01 已入账，再次收到通知时就跳过这笔订单。')
  }
  const paint=directors[id](scene)
  let visible=false,frame=0,last=0,progress=0,scrollCue=0,paused=false,canFinish=false
  const dialog=document.querySelector('dialog')
  // Scrolling can advance the shot immediately. At rest the shot finishes on
  // its own and holds the result until the reader leaves the frame.
  function tick(now){
    frame=0
    if(!visible||!canFinish||paused||dialog.open||document.hidden)return
    const dt=last?Math.min(64,now-last):0
    last=now
    progress=Math.min(1,Math.max(scrollCue,progress+dt/3350))
    paint(progress)
    if(progress<1)frame=requestAnimationFrame(tick)
  }
  function wake(){
    if(!frame&&visible&&canFinish&&!paused&&!dialog.open&&!document.hidden&&progress<1)frame=requestAnimationFrame(tick)
  }
  function preference(){
    paused=document.body.classList.contains('still')
    if(paused)paint(1)
    else wake()
  }
  new MutationObserver(preference).observe(document.body,{attributeFilter:['class']})
  new MutationObserver(wake).observe(dialog,{attributeFilter:['open']})
  document.addEventListener('visibilitychange',wake)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=.08
    scene.classList.toggle('visible',visible)
    if(!visible){
      last=progress=0
      if(!paused)paint(0)
    }else{
      if(!paused&&scrollCue>progress){
        progress=scrollCue
        paint(progress)
      }
      wake()
    }
  },{threshold:[0,.08]}).observe(scene)
  paint(0)
  preference()
  return offset=>{
    // Wait for most of the artwork before letting the clock take over.
    canFinish=offset===null||offset>-.32
    scrollCue=offset===null?0:smooth((offset+.7)/.91)
    if(!canFinish)last=0
    else wake()
    if(scrollCue>progress&&visible&&!paused&&!dialog.open){
      progress=scrollCue
      paint(progress)
    }
  }
}

const clamp=x=>Math.min(1,Math.max(0,x))
function smooth(t){
  const n=clamp(t)
  return n*n*(3-2*n)
}
const phase=(p,start,end)=>smooth((p-start)/(end-start))
const move=(node,x,y,extra='')=>node.setAttribute('transform',`translate(${x} ${y}) ${extra}`)
const fade=(node,t)=>node.setAttribute('opacity',t)

const directors={
  'bay-barrier':paymentMotion,
  schedule(scene){
    const bars=scene.querySelectorAll('.shift'),cursor=scene.querySelector('.drag'),column=scene.querySelector('.column')
    return p=>{
      const drag=phase(p,.14,.76)
      move(column,340*drag,0)
      bars.forEach(bar=>move(bar,340*drag,0))
      move(cursor,165+340*drag+60*phase(p,.76,.94),300+44*(1-phase(p,0,.12))+42*phase(p,.76,.96))
      fade(cursor,phase(p,0,.09)*(1-phase(p,.76,.94)))
    }
  },
  coffee(scene){
    const cup=scene.querySelector('.cup'),ticket=scene.querySelector('.ticket'),stamp=scene.querySelector('.print')
    const leaves=scene.querySelectorAll('.leaf'),stem=scene.querySelector('.stem')
    return p=>{
      const slide=1-phase(p,0,.6),lift=1-phase(p,.12,.72),print=phase(p,.64,.86)
      move(cup,-92*slide,30*slide,`rotate(${-22*slide} 260 308)`)
      move(ticket,58*lift,210*lift,`rotate(${9*lift} 180 300)`)
      leaves.forEach((leaf,i)=>{
        const t=phase(p,.07+i*.062,.32+i*.062)
        leaf.setAttribute('transform',`scale(${t} ${Math.sqrt(t)})`)
      })
      fade(stem,phase(p,.45,.72))
      fade(stamp,print)
      move(stamp,0,24*(1-print))
    }
  },
  support(scene){
    const messages=scene.querySelectorAll('.message'),dots=scene.querySelectorAll('.typing')
    return p=>messages.forEach((message,i)=>{
      const start=i*.236
      const t=phase(p,start,start+.158)
      fade(dots[i],i?phase(p,start-.115,start-.06)*(1-phase(p,start-.035,start)):0)
      move(message,(i?-34:42)*(1-t),26*(1-t))
      fade(message,i?t:.6+.4*t)
    })
  },
  retail(scene){
    const path=scene.querySelector('.dispatch'),parcel=scene.querySelector('.parcel')
    const streets=scene.querySelector('.streets'),arrival=scene.querySelector('.arrived')
    const length=path.getTotalLength()
    path.setAttribute('stroke-dasharray','1')
    return p=>{
      const t=phase(p,.04,.92),point=path.getPointAtLength(t*length)
      path.setAttribute('stroke-dashoffset',1-t)
      move(parcel,point.x,point.y)
      move(streets,68*(1-t),-32*(1-t))
      fade(parcel,phase(p,0,.08)*(1-phase(p,.88,1)))
      fade(arrival,phase(p,.84,.97))
    }
  }
}
