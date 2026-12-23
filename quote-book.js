// Local demonstration. Prices are integer fen (CNY), never floating-point amounts.
export const sheets={
  june:{code:'PL-06',from:'2026-06-01',until:'2026-06-30',prices:{S2:26800,P1:58000,R58:320,R80:450}},
  may:{code:'PL-05',from:'2026-05-01',until:'2026-05-31',prices:{S2:28500,P1:62000,R58:300,R80:420}},
  store:{code:'ST-06',from:'2026-06-08',until:'2026-06-30',prices:{P1:52800}}
}
export const orderDate='2026-06-12'
export const examples=['complete','missing','conflict']

export function inquiry(example,zh){
  const width=example==='missing'?'':'80 mm '
  const extra=example==='conflict'
    ?zh?'小票机还有一份门店价，请核实。':' Please check the separate store price for the printers too.'
    :''
  return (zh
    ?`新店开业，需要 4 台 S2 扫码器、2 台 P1 小票机和 30 卷 ${width}热敏纸。请报单价和总价。`
    :`Please quote unit prices and a total for 4 S2 scanners, 2 P1 receipt printers and 30 rolls of ${width}thermal paper for our new store.`)+extra
}

// Match only the supported sample emails. Keep the original wording for review.
export function itemPhrases(mail){
  return [
    /\d+ (?:台 S2 扫码器|S2 scanners)/,
    /\d+ (?:台 P1 小票机|P1 receipt printers)/,
    /\d+ (?:卷 (?:\d+ mm )?热敏纸|rolls of (?:\d+ mm )?thermal paper)/
  ].map(pattern=>mail.match(pattern)?.[0]??'')
}
export function readInquiry(mail){
  const phrases=itemPhrases(mail)
  return {
    qty:phrases.map(text=>text.match(/^\d+/)?.[0]??''),
    width:phrases[2].match(/(58|80) mm/)?.[1]??'',store:/门店价|store price/.test(mail)
  }
}

export function newQuote(example,zh=true){
  if(!examples.includes(example))example='complete'
  const request=readInquiry(inquiry(example,zh))
  return {example,request,qty:[...request.qty],width:request.width,priceSource:request.store?'':'june',
    version:'june',approved:[false,false,false]}
}
export function quantityOK(raw){
  return /^[1-9]\d{0,3}$/.test(raw)
}
export function calculate(state){
  const archive=state.version==='may'
  const codes=['S2','P1',state.width?'R'+state.width:'']
  const lines=codes.map((code,index)=>{
    const source=archive?'may':index===1?state.priceSource:'june'
    const sheet=sheets[source]
    const price=sheet?.prices[code]??null
    const qty=state.qty[index]
    const total=price!==null&&quantityOK(qty)?Number(qty)*price:null
    const canReview=total!==null&&orderDate>=sheet.from&&orderDate<=sheet.until
    const approved=canReview&&state.approved[index]
    return {qty,code,source,price,total,canReview,approved}
  })
  const checked=lines.filter(line=>line.approved)
  return {archive,lines,count:checked.length,ready:checked.length===lines.length,
    confirmed:checked.reduce((sum,line)=>sum+line.total,0)}
}
export function changeQuote(state,action,value,index){
  if(action==='version'){
    if(value==='june'||value==='may')state.version=value
    return
  }
  if(state.version!=='june')return
  if(action==='width'){
    if(state.request.width||!['','58','80'].includes(value)||value===state.width)return
    state.width=value
    state.approved[2]=false
    return
  }
  if(action==='source'&&state.request.store&&['','june','store'].includes(value)&&state.priceSource!==value){
    state.priceSource=value
    state.approved[1]=false
  }
  if(![0,1,2].includes(index))return
  if(action==='qty'&&state.qty[index]!==value){
    state.qty[index]=value
    state.approved[index]=false
  }
  if(action==='approve'&&calculate(state).lines[index].canReview){
    state.approved[index]=!state.approved[index]
  }
}
export function money(fen,zh){
  return (zh?'¥':'CNY ')+(fen/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
}
