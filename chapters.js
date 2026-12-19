// Shared by the pinned software and AI scenes. Only the text moves when
// changing chapters, so the scene stays aligned with the scroll position.
export function chapterCue(intro,panel,playing){
 const counter=panel.querySelector('small')
 const bars=document.createElement('span')
 bars.className='chapter-progress'
 bars.setAttribute('aria-hidden','true')
 for(let i=0;i<3;i++)bars.append(document.createElement('span'))
 counter.after(bars)
 const content=[panel.querySelector('h2'),panel.querySelector('p')]
 let current=-1,animations=[],position=-1,showing
 const stop=()=>{
   for(const a of animations)a.cancel()
   animations=[]
 }
 new MutationObserver(()=>{if(!playing())stop()}).observe(document.querySelector('#motion'),{attributes:true,attributeFilter:['class']})
 function updateProgress(progress){
   if(position===progress)return
   position=progress
   for(let i=0;i<3;i++)bars.children[i].style.setProperty('--amount',Math.min(1,Math.max(0,progress-i)))
 }
 return (next,progress,visible)=>{
   // Finish a handoff even when the wheel comes to rest between chapters.
   if(visible!==showing){
     showing=visible
     intro.inert=visible
     panel.setAttribute('aria-hidden',String(!visible))
   }
   const previous=current
   if(next!==current){
     stop()
     current=next
     counter.textContent='0'+(next+1)+' / 03'
     if(previous!==-1&&playing()){
       const direction=next>previous?1:-1
       animations=content.map((node,i)=>node.animate([
         {opacity:.15,transform:'translateY('+direction*(i?16:24)+'px)'},
         {opacity:1,transform:'translateY(0)'}
       ],{duration:390,delay:i*45,fill:'backwards',easing:'cubic-bezier(.2,.74,.22,1)'}))
     }
   }
   updateProgress(playing()?progress:next+1)
 }
}
