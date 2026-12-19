import * as T from './vendor/three.module.js'

// Separate rigid pieces from the pressure garment so that the helmet tracks
// the storm, the shoulders breathe and both boots stay planted.
export function explorer(){
  const suit=new T.Group()
  const torso=new T.Group(),head=new T.Group()
  const arms=[new T.Group(),new T.Group()]
  torso.position.y=.91
  head.position.y=1.445-.91
  suit.add(torso)
  torso.add(head,...arms)
  let positions=[],colours=[],indices=[]
  const fabricMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.025})
  const ceramic=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.22})
  function bake(parent,pivot,mat=fabricMat){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    geo.setIndex(indices)
    geo.translate(-pivot.x,-pivot.y,-pivot.z)
    geo.computeVertexNormals()
    parent.add(new T.Mesh(geo,mat))
    positions=[];colours=[];indices=[]
  }
  const white=0xeaeef2, graphite=0x717577,grey=0xaaaeb0
  function shell(colour,sections,shape=1,fold=0){
    const rgb=new T.Color(colour),base=positions.length/3,N=24
    const curve=n=>Math.sign(n)*Math.pow(Math.abs(n),shape)
    for(let j=0;j<sections.length;j++){
      const [y,x,z,rx,rz]=sections[j]
      for(let i=0;i<N;i++){
        const a=i*Math.PI*2/N, ripples=fold*Math.sin(71*y+2*a+2.7*Math.sin(a*2+y*19)+.7*Math.cos(47*y))
        positions.push(x+rx*curve(Math.sin(a))*(1+ripples),y+fold*.06*Math.cos(2*a+y*42),z+rz*curve(Math.cos(a))*(1+ripples))
        colours.push(rgb.r,rgb.g,rgb.b)
        const k=base+j*N+i,l=base+j*N+(i+1)%N
        if(j)indices.push(k-N,l-N,k,k,l-N,l)
      }
    }
  }
  function ring(c,x,y,z,w,h,d){
    shell(c,[[y-h,x,z,0,0],[y-h,x,z,w,d],[y+h,x,z,w,d],[y+h,x,z,0,0]],.76)
  }
  function fabric(c,sections){
    const rows=[]
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],b=sections[i]
      const steps=Math.ceil((b[0]-a[0])*72)
      for(let j=0;j<steps;j++)rows.push(a.map((v,k)=>v+(b[k]-v)*j/steps))
    }
    shell(c,[...rows,sections.at(-1)],.91,.023)
  }
  // Pressure garment, harness and tapered life-support housing.
  fabric(grey,[[.79,0,0,.175,.12],[.94,0,0,.196,.147],[1.06,0,0,.17,.129],[1.36,0,0,.224,.16],[1.43,0,0,.132,.116]])
  bake(torso,torso.position)
  ring(graphite,0,1.018,0,.188,.035,.148)
  shell(graphite,[[.89,0,.121,.061,.045],[1.11,0,.14,.175,.087],[1.405,0,.133,.185,.075],[1.426,0,.126,.146,.067],[1.43,0,.126,0,0]],.36)
  shell(white,[[.962,0,.184,.047,.025],[1.1,0,.196,.119,.065],[1.235,0,.19,.147,.088],[1.37,0,.185,.151,.069],[1.39,0,.18,0,0]],.49)
  // Recessed latch, raised spine, collar coupling and side fasteners.
  ring(graphite,0,1.305,.262,.067,.012,.008)
  ring(white,0,1.305,.271,.049,.004,.006)
  ring(grey,0,1.165,.27,.013,.066,.006)
  ring(graphite,0,1.424,.15,.044,.036,.046)
  for(const s of [-1,1]){
    ring(grey,.16*s,1.27,.19,.023,.072,.029)
    ring(white,.145*s,1.064,.18,.018,.028,.034)
    shell(graphite,[[.849,s*.069,.14,.024,.022],[1.047,s*.15,.127,.029,.043],[1.39,s*.178,.12,.024,.049],[1.442,s*.145,0,.025,.072]])
    bake(torso,torso.position,ceramic)
    const x=s*.238,ankle=s<0?-.225:.15,z=s<0?.044:-.056
    fabric(0xc8cbca,[[.17,ankle,z,.062,.076],[.31,ankle,z,.09,.101],[.47,s*.144,z,.086,.094],[.59,s*.138,z-.025,.099,.108],[.78,s*.119,0,.111,.124],[.92,s*.105,0,.107,.126],[.97,s*.092,0,.08,.09]])
    // Shaped gaiters, reinforced heels and independently turned boot soles.
    ring(grey,ankle,.194,z,.079,.021,.091)
    ring(white,ankle,.218,z,.077,.009,.091)
    bake(suit,suit.position)
    const foot=new T.Group()
    foot.position.set(ankle,0,z)
    foot.rotation.y=s<0?1.04:-.21
    suit.add(foot)
    shell(0x4a4f53,[[0,0,-.054,.082,.151],[.032,0,-.057,.087,.154],[.047,0,-.057,.084,.153],[.051,0,-.055,0,0]],.46)
    shell(0x83898a,[[.043,0,-.056,.084,.149],[.075,0,-.055,.081,.148],[.103,0,-.047,.074,.13],[.139,0,-.006,.071,.093],[.185,0,0,.067,.079]],.61)
    ring(graphite,0,.142,.006,.076,.018,.089)
    ring(0x41474e,0,.08,.084,.052,.026,.012)
    bake(foot,suit.position,ceramic)
    const arm=arms[s<0?0:1]
    const joint=new T.Vector3(x,1.348,0)
    arm.position.copy(joint).sub(torso.position)
    arm.scale.set(.88,.975,.92)
    const hand=x+(s<0?-.093:.048)
    fabric(0xc5c8ca,[[.882,hand,0,.049,.063],[1.027,x+s*.064,.018,.076,.077],[1.12,x+s*.045,.012,.056,.061],[1.325,x,0,.084,.103],[1.4,x*.91,0,.067,.075],[1.437,x*.84,0,.008,.025]])
    bake(arm,joint)
    ring(grey,x,1.349,0,.079,.018,.098)
    ring(white,x,1.362,0,.079,.006,.097)
    ring(graphite,x+s*.05,1.037,.015,.076,.038,.081)
    ring(graphite,hand,.891,0,.054,.031,.066)
    ring(white,hand,.901,0,.057,.008,.069)
    shell(grey,[[.75,hand+s*.02,-.02,.038,.058],[.82,hand,0,.044,.059],[.872,hand,0,.041,.045]])
    for(let f=0;f<4;f++){
      const zf=(f-1.5)*.027
      const y=.685+.02*Math.abs(f-1)
      shell(0x797f83,[[y,hand+s*.008,zf-.024,.011,.009],[y+.021,hand+s*.025,zf-.022,.02,.012],[.78,hand+s*.018,zf-.01,.025,.014]])
    }
    shell(graphite,[[.732,hand-s*.035,-.074,.012,.014],[.776,hand-s*.033,-.052,.023,.02],[.83,hand,-.025,.024,.022]])
    bake(arm,joint)
  }
  ring(graphite,0,1.434,0,.17,.032,.164)
  ring(white,0,1.46,0,.165,.013,.164)
  bake(torso,torso.position,ceramic)
  for(const s of [-1,1]){
    ring(grey,.15*s,1.572,0,.031,.053,.056)
    ring(graphite,.173*s,1.584,.005,.012,.028,.036)
  }
  const dome=[]
  for(let i=0;i<=22;i++){
    const a=Math.PI*i/22
    dome.push([1.596-.163*Math.cos(a),0,-.012,.168*Math.sin(a),.175*Math.sin(a)])
  }
  shell(white,dome)
  ring(graphite,0,1.538,-.01,.163,.01,.175)
  bake(head,new T.Vector3(0,1.445,0),ceramic)
  const visor=new T.ShaderMaterial({
    vertexShader:`
    varying vec3 N;
    void main(){
      N=normalize(normalMatrix*normal);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    varying vec3 N;
    void main(){
      vec3 n=normalize(N);
      float shine=pow(max(0.,dot(n,normalize(vec3(-.52,.62,.62)))),12.);
      vec3 ice=mix(vec3(.01,.46,.57),vec3(.03,1.,1.),smoothstep(-.6,.36,n.y));
      gl_FragColor=vec4(ice+shine+pow(1.-abs(n.z),4.)*.59,1.);
    }`
  })
  const glass=new T.Mesh(new T.SphereGeometry(1,32,16),visor)
  glass.scale.set(.127,.052,.102)
  glass.position.set(0,.261,.055)
  glass.rotation.x=.46
  head.add(glass)
  const hoop=new T.Mesh(new T.TorusGeometry(.147,.013,8,48),new T.MeshBasicMaterial({color:0xf8ffff}))
  hoop.rotation.x=1.22
  hoop.position.set(0,.242,.023)
  head.add(hoop)
  const hoseMaterial=new T.MeshStandardMaterial({color:0x39434b,roughness:.48})
  for(const side of [-1,1]){
    const route=new T.CatmullRomCurve3([
      new T.Vector3(side*.13,1.407,.153),
      new T.Vector3(side*.208,1.296,.119),
      new T.Vector3(side*.204,1.105,.102),
      new T.Vector3(side*.112,.984,.187)
    ])
    const hose=new T.Mesh(new T.TubeGeometry(route,18,.013,7),hoseMaterial)
    hose.position.y=-torso.position.y
    torso.add(hose)
  }
  suit.position.y=.087
  suit.rotation.y=.16
  suit.userData.pose=(t,fold)=>{
    const breath=Math.sin(t*1.98),wind=Math.sin(t*1.14+.35*Math.sin(t*2.5))
    torso.rotation.z=-.061+.012*wind
    torso.rotation.x=-.064+.014*breath
    torso.rotation.y=.044+.029*wind
    head.rotation.x=.079+.025*breath+.08*fold
    head.rotation.y=-.13+.12*Math.sin(t*.74)
    arms[0].rotation.z=-.045+.024*wind
    arms[1].rotation.z=.014+.018*wind
    arms[0].rotation.x=.059+.026*breath
    arms[1].rotation.x=-.035-.016*breath
  }
  return suit
}
