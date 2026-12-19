// Silent moving cover for the scroll transition. All frames come from the
// company film. Only load them as the reel comes into view, never the MP4.
export function createReel(canvas,refresh){
  const c=canvas.getContext('2d')
  if(!c)return {draw(){}}
  const cache=new Map()
  function image(name){
    if(!cache.has(name)){
      const frame=new Image()
      frame.decoding='async'
      frame.onload=refresh
      frame.src=name
      cache.set(name,frame)
    }
    return cache.get(name)
  }
  function paint(src,t,alpha){
    if(!src.naturalWidth)return
    const w=canvas.width,h=canvas.height
    const scale=1.12+.09*Math.sin(t*.51)
    const width=w*scale,height=width*9/16
    c.globalAlpha=alpha
    c.drawImage(src,(w-width)*.5+.9*(width-w)*.5*Math.sin(t*.43),
      (h-height)*.5+.26*(height-h)*Math.sin(t*.61),width,height)
    c.globalAlpha=1
  }
  function draw(t,zh){
    const width=Math.min(1440,Math.max(720,Math.ceil(innerWidth*2/18)*18))
    if(canvas.width!==width){
      canvas.width=width
      canvas.height=width*5/9
    }
    const frames=[zh?'media/company-zh.webp':'media/company-en.webp','media/reel-particles.webp','media/reel-bloom.webp']
    const index=Math.floor(t/3.4)%frames.length
    const dt=t%3.4
    const base=image(frames[index])
    if(base.naturalWidth)paint(base,t,1)
    if(dt>1.9){
      const next=image(frames[(index+1)%frames.length])
      const f=Math.max(0,(dt-2.64)/.76)
      if(f>0)paint(next,t,f*f*(3-2*f))
    }
  }
  return {draw}
}
