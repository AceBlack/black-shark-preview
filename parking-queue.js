// A deterministic FIFO queue. The 300 s interval is half-open. All allowed
// batch sizes are multiples of ten, so every allowed percentage is exact.
export function simulate(count,delay,share){
 const interval=300/count
 let clear=0,total=0
 const cars=Array.from({length:count},(_,i)=>{
  const arrived=i*interval
  const paid=Math.round((i+1)*share/100)>Math.round(i*share/100)
  const start=Math.max(arrived,clear)
  total+=start-arrived
  clear=start+5+(paid?0:delay)
  return {arrived,start,clear,paid}
 })
 return {cars,clear,mean:total/count}
}
