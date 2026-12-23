import {company} from './company.js'
// Shared by the HTML renderer and in-page language switch.
const pages={
 index:[
  ['Black Shark | AI Solutions & Custom Software','Black Shark helps growing businesses find answers in internal documents, reduce repeat data entry and guide visitors with wayfinding and parking systems.'],
  ['黑鲨智能科技｜中小企业 AI 解决方案与定制软件开发','黑鲨智能科技为中小企业和传统行业提供企业 AI、定制软件、空间导视与智慧停车服务。从查资料、重复录入、场内找路和出口排队等问题入手，了解如何做试点、验证效果。']],
 about:[
  ['About Black Shark | Our Engineering Team','Founded in 2019, Black Shark helps small and midsize businesses use AI and custom software and delivers integrated parking and wayfinding systems.'],
  ['关于我们｜黑鲨智能科技','河南黑鲨智能科技有限公司成立于 2019 年。团队以软件开发为核心，为中小企业提供企业 AI、定制软件，以及智慧停车、空间导视与 AR 实景导航的软硬件一体化交付。']],
 parking:[
  ['Smart Parking | Individual Bay Barriers & Shared Parking | Black Shark','Explore Black Shark’s per-bay barrier system. Simulate vehicle entry, payment and release, then estimate an owner’s share of parking fees.'],
  ['智慧停车｜单车位道闸与共享停车｜黑鲨智能科技','了解黑鲨自研单车位道闸系统，通过三维演示体验车辆入位、独立计费和缴费放行，查看商业综合体共享停车运营模式及业主分成试算。']],
 spaces:[
  ['Smart Spaces | Wayfinding, AR & Parking | Black Shark','Connect signage, interactive directories and mobile maps with AR navigation. Explore indoor wayfinding, interpretive tours and smart parking for complex venues.'],
  ['智慧空间｜导视系统、AR 实景导航与智慧停车｜黑鲨智能科技','从现场勘测、标牌规划到触屏导视和手机地图，了解黑鲨如何为商业综合体、医院与展馆设计室内导视系统、AR 实景导航、互动讲解和智慧停车方案。']],
 solutions:[
  ['AI Solutions for Small and Midsize Businesses | Black Shark','See how AI can help sales teams prepare quotes, find current procedures and review returns. Compare sample workflows and estimate staff time saved.'],
  ['企业 AI 解决方案｜黑鲨智能科技','从门店采购报价、企业知识库到售后服务，了解中小企业如何用 AI 连接现有系统，减少重复录入与查找，保留人工复核，并估算试点节省的工时。']],
 software:[
  ['Custom Software & Business Systems | Black Shark','Connect sales and warehouse systems to avoid retyping orders. See how to plan a pilot, handle updates and test custom software before rollout.'],
  ['定制软件开发与业务系统集成｜黑鲨智能科技','了解黑鲨如何对接销售和仓库的现有系统，减少订单重复录入与变更漏记。查看接口评估、试点验收、AI 辅助报价和团队排期原型。']],
 labs:[
  ['AI Labs | Sales Quotes, Support and Workflows | Black Shark','Try a sample sales quote. Check price sources, resolve missing details and approve a draft. Explore support, knowledge search, automation and a parking outage simulation.'],
  ['AI 实验室｜报价助手、智能客服与工作流｜黑鲨智能科技','试用 AI 报价助手，从门店采购询价中提取型号和数量，核对价目表、补齐规格并复核报价草稿。还可体验智能客服、知识检索、自动化和道闸断网实验。']],
 services:[
  ['Product Design, Development & Support | Black Shark','Compare deliverables for prototyping, software engineering, AI assistants and ongoing support. See how a pilot works and what to prepare for a project.'],
  ['产品设计、软件开发与交付服务｜黑鲨智能科技','了解产品设计与原型验证、定制应用、企业 AI 助手和上线维护的交付内容。查看试运行流程、验收方法与常见合作问题。']],
 contact:[
  ['Contact Black Shark | Talk to Our Team','Contact the Black Shark team by email, X, phone or WeChat to discuss enterprise AI, custom software, smart parking or wayfinding.'],
  ['联系我们｜黑鲨智能科技','通过微信、公众号、电话、邮箱或 X 联系河南黑鲨智能科技有限公司，咨询企业 AI、定制软件、智慧停车和空间导视项目。']],
 projects:[
  ['Our Products, Prototypes & Case Studies | Black Shark','Explore our individual parking barrier and digital wayfinding, try two software prototypes and read independent analyses of Allbirds and Ada.'],
  ['自研产品与行业案例｜黑鲨智能科技','了解黑鲨自研单车位道闸和智慧空间导视，体验咖啡预点单与团队排期原型，阅读 Allbirds 和 Ada 的第三方公开案例解读。']]
}
const stories={
 'bay-barrier':[
  ['Individual Parking Barrier | Black Shark Engineering','Follow a parking session from payment at the bay to a single release command. Try a network outage and see how owners can offer unused hours.'],
  ['单车位道闸｜黑鲨智能科技自研产品复盘','黑鲨自研单车位道闸，把停车缴费从出口分散到各个车位。通过三维模型和交互模拟，了解车位结算、断网重试、放行核验与闲时共享。']],
 coffee:[
  ['Morning Pickup | Mobile Ordering Prototype | Black Shark','Compare drinks, prices and pickup estimates in a mobile ordering concept. Preview a sample ticket without placing an order.'],
  ['咖啡预点单｜移动端点单概念原型｜黑鲨智能科技','切换饮品，比较价格与等待时间，预览模拟取餐单。体验如何在顾客付款前展示取餐时间，帮助顾客判断是否来得及。']],
 schedule:[
  ['Studio Planner | Scheduling Prototype | Black Shark','Move the start day in a three-day project and see how the design review and release shift. Preview the team schedule in a working prototype.'],
  ['团队排期台｜项目管理概念原型｜黑鲨智能科技','体验设计、评审、发布三个节点联动的团队排期原型。选择开工日，查看评审与发布日期如何随计划调整。']],
 retail:[
  ['Allbirds Store Fulfillment | Case Analysis | Black Shark','A review of Shopify’s public Allbirds case study. Explore how store inventory, fulfillment windows and daily limits support online sales.'],
  ['Allbirds 门店发货｜零售案例解读｜黑鲨智能科技','根据 Shopify 公开案例，了解 Allbirds 如何分阶段开放门店库存，通过接单时段和日单量上限协调线上订单与店内销售。']],
 support:[
  ['Ada AI Customer Support | Case Analysis | Black Shark','An independent look at OpenAI’s Ada story. Explore how resolution is assessed, why sources matter and when to involve a human reviewer.'],
  ['Ada 智能客服｜AI 案例解读｜黑鲨智能科技','根据 OpenAI 公开案例，了解 Ada 如何评估客服对话的解决质量。以退货咨询为例，探讨核对资料和转交人工的时机。']]
}
export const routes=Object.keys(pages).map(k=>k+'.html').concat(Object.keys(stories).map(k=>'projects.html?project='+k))
export function metadata(url){
 const key=url.pathname.split('/').pop().replace(/\.html$/,'')||'index'
 const id=url.searchParams.get('project')
 const story=key==='projects'&&Object.hasOwn(stories,id)
 const zh=url.searchParams.get('lang')!=='en'
 const [title,description]=(story?stories[id]:pages[key])[Number(zh)]
 const base=new URL('./',url).href
 const cn=base+(key==='index'?'':key+'.html')+(story?'?project='+id:'')
 const en=cn+(story?'&':'?')+'lang=en'
 const canonical=zh?cn:en
 const language=zh?'zh-Hans':'en'
 const name=zh?'黑鲨智能科技':'Black Shark'
 const image=base+'brand/share-'+(zh?'zh':'en')+'.png'
 const alt=zh?'黑鲨智能科技 · 定制软件与 AI 应用':'Black Shark · Custom software and AI applications'
 const graph={'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':base+'#studio',name:'黑鲨智能科技',alternateName:['Black Shark',company.en],legalName:company.zh,foundingDate:'2019',telephone:'+86'+company.phone,email:company.email,url:base,logo:base+'brand/icon-512.png'},
  {'@type':'WebSite','@id':base+'#website',name,url:base,inLanguage:['en','zh-Hans'],publisher:{'@id':base+'#studio'}},
  {'@type':key==='about'?'AboutPage':key==='contact'?'ContactPage':key==='projects'&&!story?'CollectionPage':'WebPage','@id':canonical+'#page',url:canonical,isPartOf:{'@id':base+'#website'},name:title,description,inLanguage:language,image}
 ]}
 const meta={description,'og:title':title,'og:description':description,'og:type':'website','og:site_name':name,'og:url':canonical,'og:locale':zh?'zh_CN':'en_US','og:image':image,'og:image:width':'1200','og:image:height':'630','og:image:alt':alt,'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':image,'twitter:image:alt':alt}
 return {title,meta,canonical,alternate:{en,'zh-Hans':cn,'x-default':cn},graph}
}
export function applyMetadata(){
 const {title,meta,canonical,alternate,graph}=metadata(new URL(location.href))
 document.title=title
 function upsert(selector,tag,attributes){
  const el=document.head.querySelector(selector)||document.createElement(tag)
  for(const [k,v] of Object.entries(attributes))el.setAttribute(k,v)
  if(!el.isConnected)document.head.append(el)
  return el
 }
 for(const [name,content] of Object.entries(meta)){
  const attr=name.startsWith('og:')?'property':'name'
  upsert('meta['+attr+'="'+name+'"]','meta',{[attr]:name,content})
 }
 upsert('link[rel=canonical]','link',{rel:'canonical',href:canonical})
 for(const [hreflang,href] of Object.entries(alternate))upsert('link[hreflang="'+hreflang+'"]','link',{rel:'alternate',hreflang,href})
 upsert('#site-data','script',{type:'application/ld+json',id:'site-data'}).textContent=JSON.stringify(graph)
}
