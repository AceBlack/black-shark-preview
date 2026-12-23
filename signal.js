// One simulated payment. Replays always carry the same ID, even after reconnection.
export function parkingExperiment(){
 const root=document.querySelector('#signal')
 const $=id=>root.querySelector('#'+id)
 const payment={id:'A18-01',cents:1200}
 const ledger=new Map()
 let zh,online=true,queued=0,received=0,commands=0
 const tr=(cn,en)=>zh?cn:en
 function receive(notice,count){
  received+=count
  if(ledger.has(notice.id))return
  ledger.set(notice.id,notice.cents)
  commands++
 }
 function render(){
  const posted=ledger.has(payment.id)
  root.classList.toggle('offline',!online)
  root.classList.toggle('lifted',posted)
  $('link-state').textContent=online?tr('断开网络','Disconnect'):tr('恢复网络','Reconnect')
  $('send-notice').textContent=received+queued?tr('重发同一笔','Resend notice'):tr('发送付款通知','Send notice')
  $('signal-network').textContent=online?tr('道闸在线','Gate online'):tr('道闸离线','Gate offline')
  $('signal-buffer').textContent=tr('待送达 ','Queued ')+queued
  $('received').textContent=received
  $('posted').textContent='¥'+((ledger.get(payment.id)||0)/100).toFixed(2)
  $('commands').textContent=commands
  let result
  if(!online&&!posted){
   result=tr('道闸还没收到付款凭据，暂不自动放行。急着离场时，需请值班人员核实。','The gate has no proof of payment. An attendant can check the payment if the driver needs to leave now.')
   if(queued)result=tr(queued+' 次通知等待送达，道闸暂未放行。恢复网络后再核对订单。',queued+' pending. The gate is waiting for payment verification. Reconnect to check the order.')
  }else if(!online){
   result=tr('这笔付款已核验。恢复网络后，待送达的通知会按同一笔订单核对。','Payment already verified. Queued notices will be checked against this order on reconnection.')
  }else if(received>1){
   result=tr('道闸收到 '+received+' 次通知，但订单号相同。只记一笔 12 元，只发一次放行指令。',received+' notices, one order ID. Only one ¥12 entry and one command to open the gate.')
  }else if(posted){
   result=tr('已核对订单号，入账 12 元并放行。再发一次，看看会不会重复入账。','Order verified. ¥12 recorded and gate opened. Try resending the notice to test for duplicate entries.')
  }else{
   result=tr('付款通知还没发出。可以先断开网络，也可以直接发送，比较两种结果。','Ready to send. Disconnect first, or send while online to compare the outcomes.')
  }
  $('signal-result').textContent=result
 }
 $('link-state').onclick=()=>{
  online=!online
  if(online&&queued){
   receive(payment,queued)
   queued=0
  }
  render()
 }
 $('send-notice').onclick=()=>{
  if(online)receive(payment,1)
  else queued++
  render()
 }
 $('reset-notices').onclick=()=>{
  ledger.clear()
  online=true
  queued=received=commands=0
  render()
 }
 return language=>{zh=language;render()}
}
