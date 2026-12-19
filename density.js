// Adjust only the 3D backing buffer. CSS size, text and physics stay independent.
// Long stalls (e.g. tab switching) don't count. Require sustained headroom
// before increasing quality to avoid frequent GPU buffer reallocations.
export function adaptiveDensity(){
  let level=0,slow=0,fast=0,previous=0
  const factors=[1,.85,.72]
  return function sample(now){
    const dt=now-previous
    previous=now
    if(Math.min(innerWidth,innerHeight)>820)level=0
    else if(dt>0&&dt<240){
      slow=dt>35?slow+1:Math.max(0,slow-2)
      fast=dt<21?fast+1:Math.max(0,fast-5)
      if(slow>=12||fast>=180){
        level=Math.max(0,Math.min(2,level+(slow>=12?1:-1)))
        slow=fast=0
      }
    }else slow=fast=0
    return factors[level]
  }
}
