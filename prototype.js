const $=s=>document.querySelector(s)
const tr=(en,cn)=>document.documentElement.lang==='zh'?cn:en
export function prototype(id,initialChoice=0){
  const coffee=id==='coffee'
  const options=coffee?[tr('Espresso','浓缩咖啡'),tr('Latte','拿铁'),tr('Mocha','摩卡')]:[tr('Mon','周一'),tr('Tue','周二'),tr('Wed','周三')]
  let chosen=initialChoice,done=false
  const choices=$('#choices'),confirm=$('#confirm')
  function render(){
    const option=options[chosen]
    const result=coffee?tr(option+' · $'+[3,5,6][chosen]+' · Pickup in '+[4,6,8][chosen]+' min',option+' · '+[3,5,6][chosen]+' 美元 · '+[4,6,8][chosen]+' 分钟后取餐'):
      tr('Start '+option+' → Design review '+['Tue','Wed','Thu'][chosen]+' → Release '+['Wed','Thu','Fri'][chosen],
         option+' 开工 → '+['周二','周三','周四'][chosen]+' 设计评审 → '+['周三','周四','周五'][chosen]+' 发布')
    $('#result').textContent=(done?(coffee?tr('Sample ticket #18 · ','模拟取餐号 18 · '):tr('Sample plan · ','模拟排期 · ')):'')+result
    confirm.textContent=done?tr('Reset','重新选择'):coffee?tr('Preview ticket','预览取餐单'):tr('Preview schedule','预览排期')
    ;[...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)))
  }
  choices.replaceChildren(...options.map((text,i)=>{
    const btn=document.createElement('button')
    btn.textContent=text
    btn.onclick=()=>{chosen=i;done=false;render()}
    return btn
  }))
  confirm.onclick=()=>{done=!done;if(!done)chosen=initialChoice;render()}
  render()
}
