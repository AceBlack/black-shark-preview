// Render before the page modules bind their menu and language controls.
{
  const page=location.pathname.split('/').pop()||'index.html'
  const detail=page==='projects.html'&&new URLSearchParams(location.search).has('project')
  // Only visitors from the product story get a shortcut back to their scenario.
  const query=new URLSearchParams(location.search)
  if((page==='labs.html'||page==='parking.html')&&query.get('from')==='bay-barrier'){
    const slot=query.get('slot')
    const back=document.querySelector('nav .talk')
    back.href='projects.html?project=bay-barrier'+(['10','13','17'].includes(slot)?'&slot='+slot+'#booking':'')
    back.classList.add('return-project')
    back.dataset.zh='← 复盘'
    back.textContent='← Story'
    document.querySelector('nav').classList.add('from-project')
  }
  const main=[
    ['index.html','Home','首页'],
    ['about.html','About us','关于我们'],
    ['solutions.html','AI solutions','企业 AI 解决方案'],
    ['software.html','Custom software','定制软件'],
    ['parking.html','Smart parking','智慧停车'],
    ['spaces.html','Smart spaces','智慧空间'],
    ['labs.html','AI Labs','AI 实验室'],
    ['projects.html','Projects','行业案例'],
    ['services.html','Services','服务与交付'],
    ['contact.html','Let’s talk','聊聊项目']
  ]
  const chapters=[
    ['index.html#challenges','Business needs','业务问题与方案'],
    ['index.html#ai','AI demos','AI 应用演示'],
    ['labs.html#quote','Quote assistant','AI 报价助手'],
    ['labs.html#signal','Outage test','断网实验'],
    ['about.html#practice','Company profile','公司介绍'],
    ['about.html#history','Our story','发展历程'],
    ['about.html#team','Team','团队介绍'],
    ['about.html#expertise','Expertise','技术优势'],
    ['services.html#process','Our process','合作流程'],
    ['services.html#faq','FAQ','常见问题']
  ]
  function link([url,en,zh],index){
    const [file,hash]=url.split('#')
    const current=page===file
    const href=current&&!detail?'#'+(hash||''):url
    return `<a href="${href}" style="--item:${index}" ${current&&!hash?(detail?'aria-current="location"':'aria-current="page"'):''} data-zh="${zh}">${en}</a>`
  }
  const menu=document.querySelector('#menu')
  menu.innerHTML=`<div class="destinations">${main.map(link).join('')}</div>
    <div class="shortcuts">${chapters.map(link).join('')}</div>
    <button id="lang" data-zh="English">中文</button>`
  const trigger=document.querySelector('[data-panel="menu"]')
  const dialog=menu.closest('dialog')
  trigger.setAttribute('aria-haspopup','dialog')
  trigger.setAttribute('aria-controls','menu')
  function sync(){
    const expanded=dialog.open&&!menu.hidden
    trigger.setAttribute('aria-expanded',expanded)
    if(expanded)menu.scrollTop=0
  }
  sync()
  const observer=new MutationObserver(sync)
  observer.observe(dialog,{attributes:true,attributeFilter:['open']})
  observer.observe(menu,{attributes:true,attributeFilter:['hidden']})
  document.querySelector('#language').onclick=()=>document.querySelector('#lang').click()
}

// CSS timelines retain their phase when scrolled out of view.
{
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.toggleAttribute('data-offscreen',!entry.isIntersecting)
  },{rootMargin:'96px'})
  document.querySelectorAll('.sound,.stack-art,.air,.still-life,.poster').forEach(node=>observer.observe(node))
}

// These chapters start at the top of the document and pin for several screens.
// Keep the same progress on rotation. A keyboard or toolbar changes only height.
{
  const stage=document.querySelector('#voyage > .sky,.build > .bench,.flight > .stage,.journey > .pin,.showcase > .pin')
  if(stage){
    const length=()=>stage.parentElement.offsetHeight-stage.offsetHeight
    let width=innerWidth,range=length(),cursor=scrollY
    addEventListener('scroll',()=>{
      if(innerWidth===width)cursor=scrollY
    },{passive:true})
    addEventListener('resize',()=>{
      const next=length()
      if(innerWidth!==width&&matchMedia('(pointer:coarse)').matches&&range>0&&cursor>0&&cursor<=range){
        scrollTo({top:cursor/range*next,behavior:'instant'})
      }
      width=innerWidth
      range=next
      cursor=scrollY
    })
  }
}
