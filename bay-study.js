// The A18 example uses the same opening hours and rates as parking.html.
// No transaction, account or device is involved.
export function bookingDemo(zh){
  const root=document.querySelector('#bay-study')
  const result=root.querySelector('output')
  const timeline=root.querySelector('.bay-hours')
  const buttons=[...root.querySelectorAll('[data-arrival]')]
  const links=[...root.querySelectorAll('a')]
  const select=button=>{
    const start=Number(button.dataset.arrival),end=Number(button.dataset.leave)
    const valid=start>=9&&end<=18
    const amount=(end-start)*6
    const owner=(amount*.8).toFixed(2)
    for(const option of buttons)option.setAttribute('aria-pressed',option===button)
    // The visible day runs from 08:00 to 20:00.
    timeline.style.setProperty('--arrival',(start-8)*100/12+'%')
    timeline.style.setProperty('--duration',(end-start)*100/12+'%')
    timeline.classList.toggle('conflict',!valid)
    result.textContent=valid
      ?(zh?'可预约。停车费 '+amount+' 元，业主预计分得 '+owner+' 元。':'Available. The driver pays ¥'+amount+'. The owner’s estimated share is ¥'+owner+'.')
      :(zh?'18:00 起业主自用。预约超出开放时段一小时，需换个时间。':'The owner needs the bay at 18:00. This booking runs an hour over. Choose an earlier time.')
    for(const link of links){
      const url=new URL(link.href)
      url.searchParams.set('slot',start)
      link.href=url.href
    }
  }
  buttons.forEach(button=>button.onclick=()=>{
    select(button)
    // Keep the booking when the page language is changed or the link is shared.
    const here=new URL(location.href)
    here.searchParams.set('slot',button.dataset.arrival)
    here.hash='booking'
    history.replaceState(history.state,'',here)
  })
  const slot=new URL(location.href).searchParams.get('slot')
  select(buttons.find(b=>b.dataset.arrival===slot)||buttons[0])
}
