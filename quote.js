import {calculate,changeQuote,inquiry,itemPhrases,money,newQuote,orderDate,quantityOK,sheets} from './quote-book.js'

export function quoteAssistant(){
  const root=document.querySelector('#quote')
  const $=selector=>root.querySelector(selector)
  const switches=[...root.querySelectorAll('[data-example]')]
  const version=$('#q-version'),option=$('#q-option'),action=$('#q-make')
  const title=$('#q-title'),desk=$('#quote-desk')
  const query=new URL(location.href).searchParams
  let zh,phrases,model=newQuote(query.get('example')),draft=false
  const tr=(cn,en)=>zh?cn:en
  const price=n=>n===null?'—':money(n,zh)
  const name=i=>[tr('手持扫码器','Scanner'),tr('小票机','Receipt printer'),tr('热敏纸','Thermal paper')][i]
  const unit=(i,n=1)=>i===2?tr('卷',Number(n)===1?'roll':'rolls'):tr('台',Number(n)===1?'unit':'units')
  const animate=node=>{
    if(!document.body.classList.contains('still')&&node.animate){
      node.animate([{opacity:.24,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:340,easing:'cubic-bezier(.2,.72,.25,1)'})
    }
  }
  // The curves continue the blue light trails in the lab's opening scene.
  $('.quote-stream g').innerHTML=Array.from({length:36},(_,i)=>
    `<path d="M-36 ${214+i*7} C290 ${808-i*4} 313 ${396-i*12} 580 ${384-i*5} S883 ${503+i*7} 1110 ${116+i*5}" opacity="${.18+.43*Math.sin(i/36*Math.PI)}"/>`
  ).join('')

  const icons=[
    '<path d="M6 16v-5l-2-1V5l2-2h13l2 2v5l-2 1h-5l-3 10H6zM5 7h16M8 11h6"/>',
    '<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 13h12v8H6zM9 17h6M6 10.5h1"/>',
    '<ellipse cx="12" cy="7" rx="8" ry="4"/><ellipse cx="12" cy="7" rx="2.4" ry="1.2"/><path d="M4 7v10a8 4 0 0 0 16 0V7m0 0h2v10h-2"/>'
  ]
  const rows=icons.map((icon,i)=>{
    const row=document.createElement('div')
    row.className='q-row'
    row.innerHTML=`<div class="q-product">
        <svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>
        <div><strong></strong><small></small></div>
      </div>
      <div class="q-qty">
        <button class="q-minus">−</button>
        <input type="text" inputmode="numeric" autocomplete="off" spellcheck="false">
        <button class="q-plus">+</button>
      </div>
      <button class="q-price" aria-expanded="false" aria-controls="q-source-${i}"><span></span><small></small></button>
      <div class="q-sub"><small></small><span></span></div>
      <button class="q-check" aria-pressed="false"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-9"/></svg></button>
      <div class="q-edit" hidden></div>
      <div class="q-error" id="q-error-${i}" hidden></div>
      <div class="q-source" id="q-source-${i}" hidden></div>`
    $('#q-lines').append(row)
    const find=sel=>row.querySelector(sel)
    const input=find('input'),check=find('.q-check'),toggle=find('.q-price'),source=find('.q-source')
    const minus=find('.q-minus'),plus=find('.q-plus'),error=find('.q-error')
    input.setAttribute('aria-describedby',error.id)
    input.oninput=()=>change('qty',input.value,i)
    input.onkeydown=e=>{
      if(e.key==='Enter')input.blur()
    }
    const adjust=delta=>{
      const qty=quantityOK(input.value)?Number(input.value)+delta:1
      change('qty',String(Math.max(1,Math.min(9999,qty))),i)
    }
    minus.onclick=()=>adjust(-1)
    plus.onclick=()=>adjust(1)
    check.onclick=()=>change('approve',null,i)
    toggle.onclick=()=>{
      source.hidden=!source.hidden
      toggle.setAttribute('aria-expanded',!source.hidden)
      find('.q-price small').textContent=tr('来源','Source')+(source.hidden?' ↘':' ↗')
      if(!source.hidden)animate(source)
      track()
    }
    return (line,archive,resetDetails)=>{
      const valid=quantityOK(line.qty),product=name(i)
      const spec=i===2?(model.width?model.width+' mm':tr('纸宽待确认','Size needed')):line.code
      find('.q-product strong').textContent=product
      find('.q-product small').textContent=spec
      if(input.value!==line.qty)input.value=line.qty
      input.disabled=archive
      input.setAttribute('aria-invalid',!valid)
      input.ariaLabel=product+tr('数量',' quantity')
      minus.disabled=archive||(valid&&Number(line.qty)===1)
      plus.disabled=archive||(valid&&Number(line.qty)===9999)
      minus.ariaLabel=tr('减少','Decrease ')+product
      plus.ariaLabel=tr('增加','Increase ')+product
      const edited=find('.q-edit')
      edited.hidden=!valid||line.qty===model.request.qty[i]
      edited.textContent=edited.hidden?'':tr('数量已调整。邮件原文为“'+phrases[i]+'”。','Quantity changed. The email says “'+phrases[i]+'”.')
      error.hidden=valid
      error.textContent=valid?'':tr('请输入 1 至 9999 的整数。','Enter a whole number from 1 to 9,999.')
      const formatted=price(line.price)
      find('.q-price span').textContent=formatted
      find('.q-price small').textContent=tr('来源','Source')+(source.hidden?' ↘':' ↗')
      toggle.ariaLabel=product+' '+formatted+' '+tr('查看单价来源','View price source')
      find('.q-sub small').textContent=tr('小计','Subtotal')
      find('.q-sub span').textContent=price(line.total)
      check.ariaLabel=tr('复核','Approve ')+product
      check.disabled=!line.canReview
      check.setAttribute('aria-pressed',line.approved)
      if(resetDetails){
        source.hidden=true
        toggle.setAttribute('aria-expanded','false')
        find('.q-price small').textContent=tr('来源 ↘','Source ↘')
      }
      const sheet=sheets[line.source]
      const evidence=[]
      if(line.price!==null){
        const book=line.source==='store'?tr('门店专用表','Store price list'):tr('通用价目表','Standard price list')
        evidence.push(book+' '+sheet.code+' · '+sheet.from+' — '+sheet.until)
        evidence.push(line.code+'　'+formatted+' / '+unit(i))
        if(archive)evidence.push(tr('已超过有效期，仅供对照。','Expired before the inquiry date. Reference only.'))
      }else if(i===2){
        evidence.push(tr('询价没有写纸宽，无法确定货号。请先确认 58 mm 或 80 mm。','The inquiry does not specify the paper width. Confirm 58 mm or 80 mm before pricing.'))
      }
      if(i===1&&model.request.store&&!archive){
        evidence.push(tr('两份资料在询价当天均有效，需销售核实适用范围。','Both lists apply on the inquiry date. Sales must verify which terms apply.'))
        for(const key of ['june','store']){
          const s=sheets[key]
          if(line.source!==key)evidence.push(s.code+' · '+s.from+' — '+s.until+' · P1　'+price(s.prices.P1))
        }
      }
      evidence.push(tr('询价原文','Inquiry')+'　“'+phrases[i]+'”')
      source.textContent=evidence.join('\n')
    }
  })

  // The opening scene spans several viewport heights. Anchor a rotation to
  // the visible part of this worksheet instead of keeping its old scrollY.
  const nav=document.querySelector('nav')
  let viewportWidth=innerWidth,reading=null,pending=0
  function remember(){
    pending=0
    if(innerWidth!==viewportWidth)return
    const bounds=root.getBoundingClientRect()
    reading=null
    if(bounds.top>innerHeight*.25||bounds.bottom<innerHeight*.55)return
    const edge=nav.getBoundingClientRect().bottom+18
    const reviewing=draft||desk.contains(document.activeElement)||model.approved.some(Boolean)
    if((bounds.top>=-30&&!reviewing)||desk.getBoundingClientRect().top>innerHeight*.48){
      reading=root
      return
    }
    reading=desk
    for(const block of root.querySelectorAll('.q-row, .q-final-line, .q-summary')){
      if(block.offsetHeight&&block.getBoundingClientRect().top<=edge+36)reading=block
    }
  }
  function track(){
    if(!pending)pending=requestAnimationFrame(remember)
  }
  addEventListener('scroll',track,{passive:true})
  addEventListener('resize',()=>{
    if(viewportWidth===innerWidth)return
    viewportWidth=innerWidth
    if(reading&&reading.offsetHeight){
      const edge=reading===root?0:nav.getBoundingClientRect().bottom+18
      const top=Math.max(root.getBoundingClientRect().top,reading.getBoundingClientRect().top-edge)
      scrollBy({top,behavior:'instant'})
    }
    track()
  })
  function change(kind,value,index){
    changeQuote(model,kind,value,index)
    render()
  }
  function options(){
    const missing=model.example==='missing'
    const labels=missing
      ?[['',tr('选择已确认的纸宽','Select width')],['58','58 mm'],['80','80 mm']]
      :[['',tr('选择核实后的价格','Select price')],['june',tr('通用表','Standard')+' · '+price(sheets.june.prices.P1)],['store',tr('门店表','Store')+' · '+price(sheets.store.prices.P1)]]
    option.replaceChildren(...labels.map(([value,text])=>new Option(text,value)))
  }
  function preview(summary){
    const box=$('#q-preview')
    const intro=tr('您好，根据本次询价，商品报价如下。','Thank you for your inquiry. Here is our proposed quote.')
    box.innerHTML=`<p>${intro}</p>${summary.lines.map((line,i)=>`<div class="q-final-line">
      <div><strong>${name(i)} · ${i===2?model.width+' mm':line.code}</strong>
        <small>${line.qty} ${unit(i,line.qty)} × ${price(line.price)} <span>· ${sheets[line.source].code}</span></small></div>
      <strong class="q-line-total">${price(line.total)}</strong></div>`).join('')}
      <p>${tr('以上仅为商品金额，运费和交期另行确认。','Totals cover items only. Freight and delivery dates are subject to confirmation.')}</p>`
  }
  function render(resetDetails=false){
    track()
    const summary=calculate(model)
    const {archive,lines,count,confirmed,ready}=summary
    for(const button of switches)button.setAttribute('aria-pressed',button.dataset.example===model.example)
    version.value=model.version
    title.textContent=draft?tr('报价草稿','Quote draft'):tr('报价明细','Quote review')
    $('.q-list').hidden=draft
    $('#q-draft-id').hidden=!draft
    $('#q-draft-id').textContent=orderDate+'  /  CNY'
    $('.q-meter').style.setProperty('--checked',(count/lines.length*100)+'%')
    $('#q-review').hidden=draft
    $('#q-preview').hidden=!draft
    $('.q-follow a[href="#demo"]').hidden=draft
    $('#q-handoff').hidden=!draft
    const notice=$('#q-alert')
    notice.hidden=draft||(!archive&&model.example==='complete')
    notice.classList.toggle('settled',!archive&&lines.every(line=>line.price!==null))
    option.hidden=archive
    const missing=model.example==='missing'
    option.value=missing?model.width:model.priceSource
    $('#q-alert label').textContent=archive
      ?tr('这份价目表已过期，仅供对照。切回 6 月可继续复核。','This list has expired. Return to June to continue reviewing.')
      :missing
        ?model.width?tr('已选热敏纸宽度','Selected paper width'):tr('请向客户确认热敏纸宽度。','Confirm the paper width with the buyer.')
        :model.priceSource?tr('已选 P1 适用价格','Price selected for P1'):tr('P1 有两个有效单价，请核实适用的价目表。','Two prices for P1 are valid. Check which list applies.')
    if(draft)preview(summary)
    else rows.forEach((row,i)=>row(lines[i],archive,resetDetails))
    $('#q-amount-label').textContent=draft?tr('商品总额','Item total'):archive?tr('历史版本','Past prices'):tr('已复核金额','Approved total')
    $('#q-amount').textContent=archive?'PL-05':price(confirmed)
    let status=tr('已复核 '+count+' / 3 项','Checked '+count+' of 3')
    if(draft)status=tr('模拟草稿 · 未发送','Demo draft · Not sent')
    else if(archive)status=tr('不用于报价','Reference only')
    else if(lines.some(line=>!quantityOK(line.qty)))status=tr('请检查数量','Check quantities')
    else if(lines.some(line=>line.price===null))status=tr('有 1 项待核实','1 item needs details')
    else if(!count)status=tr('点 ✓ 逐项复核','Use ✓ to check each item')
    $('#q-state').textContent=status
    action.disabled=!archive&&!ready
    action.textContent=draft?tr('返回复核','Edit quote'):archive?tr('回到现行版','Use current list'):tr('生成报价草稿 ↗','Create draft ↗')
  }
  function populate(resetDetails){
    options()
    const mail=$('#q-email'),text=inquiry(model.example,zh)
    phrases=itemPhrases(text)
    mail.replaceChildren()
    let cursor=0
    for(const phrase of phrases){
      const at=text.indexOf(phrase,cursor)
      if(!phrase||at<0)continue
      const mark=document.createElement('mark')
      mark.textContent=phrase
      mail.append(text.slice(cursor,at),mark)
      cursor=at+phrase.length
    }
    mail.append(text.slice(cursor))
    render(resetDetails)
  }
  function start(example){
    model=newQuote(example,zh)
    draft=false
    populate(true)
    const url=new URL(location.href)
    if(model.example==='complete')url.searchParams.delete('example')
    else url.searchParams.set('example',model.example)
    url.hash='quote'
    history.replaceState(history.state,'',url)
    animate($('.q-mail'))
    animate($('#q-lines'))
  }
  switches.forEach(b=>b.onclick=()=>{if(b.dataset.example!==model.example)start(b.dataset.example)})
  version.onchange=()=>change('version',version.value)
  option.onchange=()=>change(model.example==='missing'?'width':'source',option.value)
  function showTop(){
    const top=desk.getBoundingClientRect().top
    const margin=document.querySelector('nav').getBoundingClientRect().bottom+18
    if(top<margin-6)scrollBy({top:top-margin,behavior:'instant'})
    title.focus({preventScroll:true})
  }
  $('#q-reset').onclick=()=>{start(model.example);showTop()}
  action.onclick=()=>{
    if(model.version==='may')change('version','june')
    else if(calculate(model).ready){
      draft=!draft
      render()
      animate(draft?$('#q-preview'):$('#q-lines'))
    }
    showTop()
  }
  return chinese=>{
    const switching=zh!==undefined
    const bounds=desk.getBoundingClientRect()
    const keep=switching&&bounds.top<innerHeight*.25&&bounds.bottom>innerHeight*.5
    zh=chinese
    populate(false)
    if(keep)scrollBy({top:desk.getBoundingClientRect().top-bounds.top,behavior:'instant'})
  }
}
