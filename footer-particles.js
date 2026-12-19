// World units are particle spacings. Keep a swept pointer path so even one
// very fast mouse event transfers momentum along the whole stroke.
export function particlePool(canvas){
  const ctx=canvas.getContext('2d')
  const strokes=[],eddies=[],splashes=[]
  let lastStroke=-Infinity,lastSpeed=0,dirX=0,dirY=0,distance=0
  let prev,active=false,burst=0,points=[],step,cols,rows,heads,links,last=0,elapsed=0
  const panel=canvas.parentElement
  const handheld=matchMedia('(pointer:coarse) and (max-width: 960px)')
  panel.addEventListener('pointermove',e=>{
    if(!active)return
    const rect=panel.getBoundingClientRect()
    const next={x:e.clientX-rect.left,y:e.clientY-rect.top,t:e.timeStamp}
    if(prev&&next.t-prev.t<180&&strokes.length<64)strokes.push([prev,next])
    prev=next
  },{passive:true})
  for(const event of ['pointerleave','pointercancel','pointerup'])panel.addEventListener(event,()=>{prev=null})

  function seed(w,h){
    step=handheld.matches?Math.max(8,h/60,Math.sqrt(w*h/2200)):Math.max(8,h/72,Math.sqrt(w*h/7100))
    cols=Math.ceil(w/step)+3
    rows=Math.ceil(h/step)+3
    eddies.length=splashes.length=0
    points=[]
    for(let j=0;j<h*.585/step;j++)for(let i=0;i<w/step;i++){
      const x=i+.22+.5*(j%2),y=h/step-j-.4
      const id=points.length
      const phase=id*2.39996
      const variation=Math.sin(id*83.97+Math.cos(id*37.35)*14)
      points.push({x:x+.13*variation,y:y+.17*Math.sin(phase),vx:0,vy:0,phase,
        radius:.52+.072*variation,spin:phase,kind:id%7})
    }
    heads=new Int32Array(cols*rows)
    links=new Int32Array(points.length)
  }

  // Integrate a stroke in short pieces. A particle near the centre is
  // carried along, while the two flanks peel off with opposite spins.
  function push(a,b){
    const dx=(b.x-a.x)/step,dy=(b.y-a.y)/step
    const length=Math.hypot(dx,dy)
    if(length<.015)return
    const tx=dx/length,ty=dy/length
    const speed=Math.min(1,length*58/(Math.max(5,b.t-a.t)*rows))
    const fresh=a.t-lastStroke>130
    const turn=fresh?0:Math.max(0,1-dirX*tx-dirY*ty)
    const surge=Math.max(0,speed-(fresh?0:lastSpeed))
    const radius=Math.min(cols*.26,rows*.235)*(.65+.78*speed)
    const stride=Math.ceil(length/(radius*.45))
    const segment=length/stride
    if(fresh)distance=radius
    for(let i=0;i<stride;i++){
      const x0=a.x/step+dx*(i+.5)/stride,y0=a.y/step+dy*(i+.5)/stride
      const bias=Math.sin(x0*.31+elapsed)*Math.cos(y0*.28-elapsed*.35)
      distance+=segment
      // Shed asymmetric vortices at the two edges of the wake. A reversal
      // leaves the previous pair moving instead of cancelling their spin.
      if(speed>.14&&(distance>radius*.84||(i===0&&turn>.38))){
        distance=0
        for(const sign of [-1,1]){
          const offset=sign*radius*(.57+.13*sign*bias)
          const power=speed*(1+.55*turn+.56*surge)*(1+.45*sign*bias)
          eddies.push({x:x0-ty*offset,y:y0+tx*offset,
            vx:tx*.27*speed,vy:ty*.27*speed-.14*speed,
            r:radius*(.84+.16*sign*bias),spin:sign*power})
        }
        if(eddies.length>10)eddies.splice(0,2)
      }
      for(const p of points){
        const x=(p.x-x0)/radius,y=(p.y-y0)/radius
        const r2=x*x+y*y
        if(r2>1)continue
        const side=tx*y-ty*x
        const curl=Math.sin(p.x*.54-p.y*.27+elapsed)+.46*Math.cos(p.x*.23+p.y*.65)
        const gain=segment/radius*(.09+.91*speed)*(1-r2)**1.6*rows*.094
        const lift=.67+.68*curl+.56*bias+.18*Math.sin(p.phase)
        p.vx+=gain*(tx*.52+x*3.25-side*ty*1.7+curl*y+bias*.84)
        p.vy+=gain*(ty*.64+y*3.1+side*tx*1.7-lift-curl*x)
      }
    }
    lastStroke=b.t;lastSpeed=speed;dirX=tx;dirY=ty
  }

  function advect(dt,h){
    for(let i=eddies.length-1;i>=0;i--){
      const e=eddies[i]
      e.x+=e.vx*dt;e.y+=e.vy*dt
      e.spin*=Math.exp(-dt*.077)
      if(Math.abs(e.spin)<.035){eddies.splice(i,1);continue}
      const force=.011*h*e.spin*dt
      for(const p of points){
        const x=(p.x-e.x)/e.r,y=(p.y-e.y)/e.r
        const d=x*x+y*y
        if(d>=1)continue
        const strength=force*(1-d)**2
        p.vx-=strength*y
        p.vy+=strength*x
      }
    }
  }

  // Only a fast downstroke into the pool can throw up a secondary crest.
  // Cluster neighbouring impacts to avoid firing a jet for every collision.
  function splash(x,y,vx,vy,h){
    if(splashes.length>=5)return
    const radius=h*.115
    if(splashes.some(s=>Math.abs(s.x-x)<radius*1.5))return
    splashes.push({x,life:14})
    const side=vx<0?-1:1
    for(const p of points){
      const dx=(p.x-x)/radius,dy=(p.y-y)/radius
      const r2=dx*dx+dy*dy
      if(r2>1||p.vy>vy*.55)continue
      const power=(1-r2)**2*Math.min(h*.038,vy*1.3)
      p.vx+=power*(dx*.85+side*.24)
      p.vy-=power*(.9+.23*Math.sin(p.phase))
    }
  }

  // A free surface with gravity, short-range pressure and viscosity.
  // Rebuild the neighbourhood after each pass so the splash can fold over.
  function simulate(w,h,dt){
    advect(dt,h)
    for(let i=splashes.length-1;i>=0;i--){
      if((splashes[i].life-=dt)<=0)splashes.splice(i,1)
    }
    const drag=Math.exp(-.006*dt)
    const gravity=Math.min(h,55)*.00057
    const limit=h*.069
    for(const p of points){
      const speed=Math.hypot(p.vx,p.vy)
      const damp=drag/Math.max(1,speed/limit)
      p.vx*=damp
      p.vy=p.vy*damp+gravity*dt
      p.x+=p.vx*dt;p.y+=p.vy*dt
      p.spin+=(p.vx*.48-p.vy*.28+.01*Math.sin(p.phase+elapsed))*dt
    }
    const passes=handheld.matches?2:3
    for(let pass=0;pass<passes;pass++){
      heads.fill(-1)
      for(let i=0;i<points.length;i++){
        const p=points[i]
        if(p.x<.15||p.x>w-.15)p.vx*=-.55
        if(p.y<.1){
          p.vx+=.42*p.vy*Math.sin(.32*p.x+elapsed)
          p.vy=Math.abs(p.vy)*(.15+.12*Math.cos(p.x*.5))
        }
        if(p.y>h-.18)p.vy=-Math.abs(p.vy)*.12
        p.x=Math.min(w-.15,Math.max(.15,p.x))
        p.y=Math.min(h-.18,Math.max(.1,p.y))
        const key=(1+Math.floor(p.y/1.24))*cols+1+Math.floor(p.x/1.24)
        for(let row=-cols;row<=cols;row+=cols)for(let k=key+row-1;k<=key+row+1;k++){
          for(let n=heads[k];n>=0;n=links[n]){
            const q=points[n],dx=p.x-q.x,dy=p.y-q.y
            const d2=dx*dx+dy*dy
            if(d2>1.53||d2<.000001)continue
            const d=Math.sqrt(d2),pressure=Math.max(0,p.radius+q.radius-d)/d
            const vx=p.vx-q.vx,vy=p.vy-q.vy
            if(!pass&&p.y>h*.38&&p.y<h*.78&&vy*dy<0&&Math.abs(vy)>h*.018){
              const falling=vy>0?p:q
              if(falling.vy>h*.016)splash(falling.x,falling.y,falling.vx,falling.vy,h)
            }
            const approach=Math.min(0,dx*vx+dy*vy)/d2
            const kick=.82*Math.max(1,h/58)*pressure*dt-.35*approach-.026*(1.24-d)
            const viscosity=.14*(1.24-d)*dt
            const fx=dx*kick-vx*viscosity,fy=dy*kick-vy*viscosity
            p.vx+=fx;p.vy+=fy;q.vx-=fx;q.vy-=fy
            p.x+=dx*pressure*.36;p.y+=dy*pressure*.36
            q.x-=dx*pressure*.36;q.y-=dy*pressure*.36
          }
        }
        links[i]=heads[key]
        heads[key]=i
      }
    }
  }

  return (now,w,h,motion,entry)=>{
    if(!ctx)return
    active=motion
    if(!motion||now-last>240){prev=null;strokes.length=0;eddies.length=splashes.length=0}
    const scale=Math.min(devicePixelRatio,1.6)
    if(!points.length||canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
      canvas.width=Math.round(w*scale)
      canvas.height=Math.round(h*scale)
      seed(w,h)
    }
    // Bound catch-up after a slow frame so simulation work cannot snowball.
    const dt=Math.min(handheld.matches?1.5:3,(now-last)*.06)
    last=now
    if(motion){
      for(const pair of strokes)push(...pair)
      burst=Math.max(entry,burst*Math.exp(-dt*.035))
      elapsed+=dt*.015
      const steps=handheld.matches?Math.min(2,Math.ceil(dt*1.4)):Math.ceil(dt*Math.max(1.4,rows/50))
      for(let i=0;i<steps;i++)simulate(w/step,h/step,dt/steps)
    }else burst=0
    strokes.length=0
    ctx.setTransform(scale,0,0,scale,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.fillStyle='#fff'
    for(const p of points){
      const u=p.x*step/w,v=p.y*step/h
      const center=(u-.5)*2
      const spread=Math.exp(-center*center*7)
      const sides=Math.pow(Math.abs(center),6)
      const rim=Math.max(0,burst-entry)
      const crest=entry*(.08+.57*spread+.05*Math.sin(17*u+entry*6)) +rim*(.25*spread+1.14*sides)
      const lift=h*crest*Math.max(0,1-v)*1.34
      const x=p.x*step+entry*w*.048*Math.sin(8*v+u*7)*spread-rim*center*sides*w*.018*(1-v)
      const y=p.y*step-lift
      const speed=Math.min(1,Math.hypot(p.vx,p.vy))
      const size=step*(.16+.055*Math.cos(p.phase)+.057*speed+.04*entry)
      const angle=p.spin+entry*5*u
      const c=scale*Math.cos(angle),s=scale*Math.sin(angle)
      ctx.setTransform(c,s,-s,c,x*scale,y*scale)
      if(!p.kind||p.kind===1&&speed>.4){
        ctx.fillRect(-size*1.45,-size*.23,size*2.9,size*.46)
        ctx.fillRect(-size*.23,-size*1.45,size*.46,size*2.9)
      }else ctx.fillRect(-size,-size,size*2,size*2)
    }
  }
}
