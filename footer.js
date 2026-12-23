// Mounted before the page modules translate text and bind the scroll scenes.
{
 const page=location.pathname.split('/').pop()||'index.html'
 const next={
  'index.html':['about.html','About us','关于我们'],
  'about.html':['projects.html','Projects','行业案例'],
  'parking.html':['spaces.html','Smart spaces','智慧空间'],
  'spaces.html':['projects.html','Projects','行业案例'],
  'projects.html':['services.html','Services','服务与交付'],
  'services.html':['software.html','Custom software','定制软件'],
  'software.html':['solutions.html','AI solutions','企业 AI 解决方案'],
  'solutions.html':['labs.html','AI Labs','AI 实验室'],
  'labs.html':['contact.html','Contact us','联系我们'],
  'contact.html':['index.html','Home','首页']
 }
 const studio=[
  ['about.html#practice','Company','公司介绍'],['about.html#history','Our story','发展历程'],['about.html#team','Our team','团队介绍'],
  ['about.html#expertise','Expertise','技术优势'],['projects.html','Projects','行业案例']
 ]
 const services=[
  ['solutions.html','AI solutions','企业 AI 解决方案'],['software.html','Custom software','定制软件'],['spaces.html','Smart spaces','智慧空间'],['parking.html','Smart parking','智慧停车'],['labs.html','AI Labs','AI 实验室'],
  ['services.html#process','Our process','合作流程'],['services.html#faq','FAQ','常见问题']
 ]
 const link=([url,en,zh])=>`<a href="${url}" data-zh="${zh}">${en}</a>`
 const dest=next[page]||next['index.html']
 const end=document.querySelector('.site-end')
 end.innerHTML=`
 <div class="end-inner">
   <div class="end-links"><small data-zh="关于黑鲨">Black Shark</small>${studio.map(link).join('')}</div>
   <div class="end-links"><small data-zh="业务与合作">Services</small>${services.map(link).join('')}</div>
   <div class="end-action">
     <strong data-zh="联系黑鲨">Get in touch.</strong>
     <div class="channels" data-channels></div>
   </div>
   <div class="end-line"><a href="index.html">BLACK SHARK</a><a href="#" data-zh="返回顶部 ↑">Back to top ↑</a></div>
   <div class="end-legal">
    <span data-owner></span>
    <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer" hidden data-icp></a>
    <button data-privacy aria-haspopup="dialog" data-zh="隐私说明">Privacy notice</button>
   </div>
 </div>
 <a class="end-next" href="${dest[0]}"><small data-zh="下一页">Next page</small><span data-zh="${dest[2]}">${dest[1]}</span><span aria-hidden="true">⟶</span></a>`
}

// Clear the fixed header while footer links are passing underneath it.
{
 const nav=document.querySelector('nav')
 const footer=document.querySelector('.end-inner')
 let band
 function watchHeader(){
  band?.disconnect()
  const bottom=Math.ceil(nav.getBoundingClientRect().bottom)+8
  if(getComputedStyle(nav).position!=='fixed'){
   document.documentElement.removeAttribute('data-footer-edge')
   return
  }
  band=new IntersectionObserver(([entry])=>{
   document.documentElement.toggleAttribute('data-footer-edge',entry.isIntersecting)
  },{rootMargin:'0px 0px -'+Math.max(0,innerHeight-bottom)+'px 0px'})
  band.observe(footer)
 }
 watchHeader()
 addEventListener('resize',watchHeader)
}
