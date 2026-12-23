// Engineering illustrations. All geometry is original and scalable.
export function paymentPoster(poster,zh){
  poster.removeAttribute('aria-hidden')
  poster.innerHTML=`
    <small>01　/　${zh?'车位结算':'PAY AT THE BAY'}</small>
    <strong>A18</strong>
    <svg viewBox="0 0 400 342" aria-hidden="true">
      <defs>
        <pattern id="bay-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 3V0H3" stroke="#fff" opacity=".42" stroke-width="1.5"/>
        </pattern>
      </defs>
      <path fill="url(#bay-grid)" stroke="none" d="M0 0H400V342H0Z"/>
      <g fill="none" stroke-width="1" stroke-opacity=".5">
        <path d="M6 180H398M81 335V18M6 308H390" stroke-dasharray="5 8"/>
        <path d="M362 180A281 281 0 0 0 308 14M331 180A250 250 0 0 0 269 15"/>
        ${Array.from({length:10},(_,i)=>`<path d="M330 180h${i%3?10:20}" transform="rotate(-${i*4} 81 180)"/>`).join('')}
      </g>
      <g stroke-width="2">
        <rect x="24" y="145" width="56" height="151" rx="6" fill="#173cfa"/>
        <path d="M19 296h66v12H19Zm6-138h54M26 280h52"/>
        <rect x="32" y="208" width="40" height="36" rx="2"/>
        <path d="m44 225 6 6 11-13M40 260h23"/>
        <g class="bay-arm">
          <rect x="81" y="170" width="278" height="20" rx="3" fill="#163eff"/>
          ${Array.from({length:8},(_,i)=>`<path d="M${108+i*31} 170l-9 20h16l9-20Z" fill="#fff" stroke="none"/>`).join('')}
          <circle cx="81" cy="180" r="23" fill="#183bff"/>
          <circle cx="81" cy="180" r="15"/><circle cx="81" cy="180" r="5" fill="#fff"/>
        </g>
      </g>
    </svg>
    <p>${zh?'车主按车位号缴费。系统核对订单与车位，向对应道闸发出放行指令。':'The driver pays at the bay. The system matches the order to A18 and sends a command to its barrier.'}</p>`
}

export function paymentDrawing(){
  const zh=document.documentElement.lang==='zh'
  const label=(x,y,text,size,color='#edf5ff')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}">${text}</text>`
  return `
    <text x="48" y="65" font-size="25" fill="#83c4ff">02　/　${zh?'断网重试':'RECONNECT'}</text>
    <text x="46" y="137" font-size="49" fill="#f4f8ff">${zh?'通知重发，为什么只抬一次杆？':'Two notices. One release.'}</text>
    <g stroke="#83c4ff" fill="none" stroke-width="3">
      <path class="notice-path" d="M206 258 C334 258 302 337 416 337"/>
      <path class="notice-path" d="M206 409 C334 409 302 337 416 337"/>
      <path class="notice-path" d="M520 337H753"/>
    </g>
    ${[258,409].map(y=>`
      <rect x="52" y="${y-44}" width="159" height="88" rx="18" fill="#c9e4ff"/>
      ${label(131,y+12,'A18–01',34,'#051736')}`).join('')}
    <circle cx="468" cy="337" r="109" fill="#385cf6" opacity=".24"/>
    <circle cx="468" cy="337" r="88" fill="#173df5" stroke="#7dafff" stroke-width="3"/>
    <path class="verified" d="m431 334 27 29 51-53" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="12" pathLength="1"/>
    <g fill="#bbdaff">
      <rect x="706" y="305" width="58" height="140" rx="7"/>
      <path d="M698 442h74v10h-74z"/>
      <path d="M716 402h37v8h-37z" fill="#1531e5"/>
      <g class="release-arm">
        <rect x="735" y="327" width="172" height="20" rx="4"/>
        <path d="M776 327h15l-9 20h-15ZM816 327h15l-9 20h-15ZM856 327h15l-9 20h-15Z" fill="#1531e5"/>
      </g>
      <circle cx="735" cy="337" r="18" fill="#1838fc" stroke="#fff" stroke-width="4"/>
    </g>
    ${[0,1,2].map(()=>'<circle class="notice" r="10" fill="#a5ffe0" stroke="#0f37ff" stroke-width="4"/>').join('')}
    ${label(136,520,zh?'2 次通知':'2 notices',34)}
    ${label(468,520,zh?'1 笔入账':'1 entry',34)}
    ${label(800,520,zh?'1 次放行':'1 release',34)}`
}
export function paymentMotion(scene){
  const paths=[...scene.querySelectorAll('.notice-path')]
  const badges=scene.querySelectorAll('.notice'),arm=scene.querySelector('.release-arm')
  const check=scene.querySelector('.verified')
  const lengths=paths.map(path=>path.getTotalLength())
  const times=[[0,.41],[.19,.61],[.61,.91]]
  const ease=value=>{const s=Math.min(1,Math.max(0,value));return s*s*(3-2*s)}
  return progress=>{
    paths.forEach((path,i)=>{
      const [from,to]=times[i]
      const t=ease((progress-from)/(to-from))
      const point=path.getPointAtLength(lengths[i]*t)
      badges[i].setAttribute('transform',`translate(${point.x} ${point.y})`)
      badges[i].setAttribute('opacity',Math.min(1,Math.sin(Math.PI*t)*3))
      path.setAttribute('stroke-opacity',.22+.78*t)
    })
    check.setAttribute('stroke-dasharray',ease((progress-.37)/.21)+' 1')
    arm.setAttribute('transform',`rotate(${-58*ease((progress-.81)/.19)} 735 337)`)
  }
}
