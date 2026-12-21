import * as T from './vendor/three.module.min.js'

// Street-level worlds share the globe's materials, but have their own terrain,
// foreground, lighting and camera. Build each one only on its first landing.
export function destination(i,kit){
 const {group,box,ball,cone,disk,rod,thread,hot,vec,lit,light,ink,snow,gold,fir,red,present,palm,random,mesh}=kit
 const scene=new T.Scene(),world=group(scene),moving=[],tau=2*Math.PI
 const railway=!!kit.station
 const horizon=railway?['#7999d3','#6dc4c0','#ee997a','#b882b1','#586ba3','#fa9873'][i]:['#ed9658','#e99467','#d06876','#ed9b85','#ffaa82','#f69a59'][i]
 const zenith=railway?['#0a153b','#101937','#39204e','#231435','#060c2f','#22214a'][i]:['#101836','#2c1840','#130f3f','#142956','#4d2f61','#2e1544'][i]
 const floor=railway?'#bcd4ec':['#895e55','#ad6848','#48795a','#2a8299','#568359','#bc7b4f'][i]
 scene.fog=new T.FogExp2(horizon,.012)
 scene.add(new T.HemisphereLight(0xffecdc,0xabadf0,1.52))
 const sun=new T.DirectionalLight(0xffd6a1,1.78);sun.position.set(-6,10,6);scene.add(sun)
 const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color(zenith)},b:{value:new T.Color(horizon)}},
 vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 a,b;
 void main(){float y=normalize(v).y;gl_FragColor=vec4(mix(b,a,smoothstep(-.12,.42,y)),1.);
 #include <colorspace_fragment>
 }`})
 mesh(scene,new T.SphereGeometry(104,48,32),sky)
 const moon=ball(scene,lit('#fff7cb'),2.3,railway&&i%2?-16:16,16,-48)
 hot(scene,moon.position.x,16,-45,16)
 const stars=[]
 for(let j=0;j<1100;j++)stars.push((random()-.5)*130,random()*37,-45-random()*25)
 const starGeo=new T.BufferGeometry()
 starGeo.setAttribute('position',new T.Float32BufferAttribute(stars,3))
 scene.add(new T.Points(starGeo,new T.PointsMaterial({color:0xfff7e2,size:.104,fog:false})))
 box(world,floor,140,.3,130,0,-.16,-10)
 function glow(x,y,z,c=0xffa443,power=9){
  const l=new T.PointLight(c,power,8);l.position.set(x,y,z);world.add(l)
 }
 function shadow(x,z,w,d){
  const s=disk(world,new T.MeshBasicMaterial({color:0x24152c,transparent:true,opacity:.22,depthWrite:false}),1,.008,x,.013,z)
  s.scale.set(w,1,d)
 }
 function bulbs(a,b,sag,n,colour=false){
  const pts=[]
  for(let j=0;j<=n;j++){
   const p=a.clone().lerp(b,j/n);p.y-=sag*Math.sin(Math.PI*j/n);pts.push(p)
   ball(world,colour?[lit('#ffcc51'),lit('#ff5c6e'),lit('#78efff')][j%3]:light,.078,p.x,p.y-.08,p.z)
   if(j%3===0)hot(world,p.x,p.y-.08,p.z,.51)
  }
  thread(world,ink,pts,.022)
 }
 function lamp(x,z){
  disk(world,ink,.18,.27,x,.14,z);disk(world,ink,.057,2.4,x,1.2,z)
  box(world,light,.33,.53,.33,x,2.54,z);cone(world,ink,.38,.34,x,2.96,z);hot(world,x,2.54,z,1.5)
  box(world,red,.51,.12,.14,x,2.04,z)
 }
 function windowPane(x,y,z,w,h){
  box(world,ink,w+.16,h+.17,.13,x,y,z)
  box(world,light,w,h,.14,x,y,z+.017)
  box(world,ink,.055,h,.05,x,y,z+.11)
  box(world,ink,w,.05,.05,x,y+.12,z+.11)
 }
 function stall(x,z,c){
  const g=group(world,x,0,z)
  box(g,'#763c2e',2.48,.97,1.18,0,.49,0)
  for(const d of [-1,1])box(g,'#582829',.1,2.24,.12,d*1.13,1.15,0)
  box(g,gold,2.63,.09,1.3,0,1,0)
  for(let k=0;k<9;k++){
   const u=(k-4)*.31
   box(g,k%2?snow:c,.312,.11,1.86,u,2.42,0).rotation.x=.19
   ball(g,k%2?snow:c,.157,u,2.24,.9)
   ball(g,light,.05,u,2.07,.87)
   if(i===5&&!railway){
    ball(g,red,.135,u,1.19,.28)
    for(const d of [-1,1])box(g,fir,.07,.22,.07,u+.07*d,1.37,.28).rotation.z=-d*.55
   }else present(g,u,1.16,.15,[fir,red,'#9b4693'][k%3])
  }
  shadow(x,z,1.7,.94)
 }
 function palmTree(x,z,h){
  const g=group(world,x,0,z);g.scale.setScalar(h);palm(g,0,0)
 }
 function hill(x,z,h,w,c){const o=cone(world,c,w,h,x,h/2,z);o.rotation.y=random();return o}
 function star(x,y,z,r){
  const s=new T.Shape()
  for(let j=0;j<10;j++){let a=j*Math.PI/5,b=j%2?r*.46:r;s[j?'lineTo':'moveTo'](Math.sin(a)*b,Math.cos(a)*b)}
  mesh(world,new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false}),light,x,y,z);hot(world,x,y,z+.1,r*4)
 }
 function evergreen(x,z,h){
  for(let j=0;j<4;j++){
   const r=h*(.33-j*.053),y=h*(.28+j*.165)
   cone(world,j%2?'#154634':'#19734c',r,.49*h,x,y,z)
   for(let k=0;k<16;k++){
    const a=k*tau/16+j
    ball(world,k%2?light:red,h*.024,x+.88*r*Math.sin(a),y-.19*h,z+.88*r*Math.cos(a))
   }
  }
  star(x,h*1.04,z,h*.115)
 }
 if(railway){
  kit.station(i,kit,{world,moving,bulbs,windowPane,lamp,glow,star,stall,evergreen})
 }else{
 const mountains=['#654567','#7d445d','#35485a','#404f73','#765479','#814660']
 for(let j=-9;j<=9;j++){
  const x=j*5,h=4+random()*6+(i===4?6:0)
  hill(x,-26-random()*5,h,7,mountains[i])
 }
 if(i!==3){
  for(let j=0;j<24;j++)box(world,j%2?'#ad8262':'#a6785e',4.25,.04,.69,0,0,8-j*.74)
  for(const d of [-1,1])for(let j=0;j<5;j++)lamp(d*5.4,3-j*4)
 }
 if(i===0){
  // A red arcaded square wrapped around a Christmas tree.
  for(const side of [-1,1]){
   box(world,'#9f392d',3,7,17,side*9,3.5,-4)
   box(world,ink,3.5,.34,17,side*9,7,-4)
   for(let j=0;j<6;j++)box(world,light,.09,1.25,.72,side*7.47,4.7,2-j*2.5)
   stall(side*4.6,-1.8,side>0?fir:red)
  }
  box(world,'#ac4635',18,6.7,2,0,3.35,-9)
  box(world,ink,19,.47,2.6,0,6.72,-9)
  for(const x of [-6,6]){
   box(world,'#bc5339',2.15,8.3,2,x,4.14,-8)
   cone(world,ink,1.77,3.2,x,9.87,-8);ball(world,light,.16,x,11.52,-8)
  }
  for(let j=-6;j<=6;j++){
   const x=j*1.31
   box(world,ink,1.02,1.81,.26,x,.91,-6.88)
   disk(world,ink,.51,.25,x,1.84,-6.88).rotation.x=Math.PI/2
   for(const y of [3.37,5.36]){
    windowPane(x,y,-6.84,.61,1.04)
    box(world,'#482432',1.16,.12,.61,x,y-.56,-6.66)
    box(world,gold,1.12,.065,.12,x,y-.17,-6.39)
   }
  }
  evergreen(0,-4.6,6.5)
  bulbs(vec(-8,7,0),vec(8,7,0),2.1,32)
  bulbs(vec(-7,6,-5),vec(7,6,-5),1.6,24)
 }else if(i===1){
  // A sunken cross-shaped sanctuary surrounded by candlelit stone paths.
  for(let j=0;j<2;j++){
   const g=group(world,0,0,-6);g.rotation.y=j*Math.PI/2
   box(g,'#ac523c',3.4,4.75,10,0,2.35,0)
   for(let k=0;k<4;k++)box(g,'#d28557',3.58,.16,10.17,0,.36+k*1.4,0)
   for(const d of [-1,1])for(let k=-1;k<=1;k++){
    box(g,ink,.38,1,.08,k,3.44,5.07*d)
    box(g,ink,.68,.23,.08,k,3.67,5.09*d)
    box(g,ink,.045,1.27,.38,1.72*d,2.65,3.3+k)
   }
  }
  box(world,ink,1.11,2.02,.14,0,1.01,-.9)
  for(let j=0;j<4;j++)box(world,'#d47a56',2.7,.17+.16*j,.42,0,.07+.08*j,.57-j*.41)
  for(const d of [-1,1])for(let j=0;j<13;j++){
   const z=5-j*.85,x=d*(2.55+.48*Math.sin(j*.58))
   const h=.28+random()*.45
   disk(world,snow,.116,h,x,h*.5,z)
   ball(world,light,.089,x,h+.1,z);hot(world,x,h+.13,z,.94)
   if(j%5===0)glow(x,h+.34,z)
  }
  for(let j=0;j<24;j++){
   const x=(j%2?1:-1)*(6+random()*4)
   const h=1+random()*4
   box(world,'#9e563b',2.6,h,2.83,x,h/2,4-j*.83).rotation.y=random()
  }
 }else if(i===2){
  for(const d of [-1,1])for(let j=0;j<6;j++)palmTree(d*(4.9+random()*2),1-j*3,4+random()*3)
  for(let j=-1;j<=1;j++){
   const x=j*4.55,z=j?-6:-4,r=j?1.72:3.13
   box(world,'#764328',.27,4,.3,x,2,z)
   const w=group(world,x,j?3.23:4.02,z)
   disk(w,ink,r,.18).rotation.x=Math.PI/2
   for(let k=0;k<24;k++){
    const a=k*tau/24
    for(let l=1;l<=3;l++){
     const dist=r*(l*.3)
     const o=ball(w,lit(['#fff6ac','#ff4961','#68e1e4','#ffb538','#96e675'][(l+k%2+j+1)%5]),1,Math.sin(a)*dist,Math.cos(a)*dist,.17)
     o.scale.set(.041*r,.144*r,.07);o.rotation.z=-a
    }
   }
   hot(w,0,0,.21,r*.83)
   moving.push(t=>w.rotation.z=t*(j?-.19:.16))
  }
  bulbs(vec(-6,5,1.6),vec(6,5,1.6),.74,28,true)
  for(let k=-2;k<=2;k++)star(k*2.1,1.3+Math.abs(k)*.27,-2.3,.34)
 }else if(i===3){
  // Harbour promenade with a moving ferry and sail roofs across the water.
  box(world,'#cd945f',38,.37,14,0,.055,8.1)
  for(let j=0;j<19;j++)box(world,'#815238',38,.03,.035,0,.25,1.35+j*.56)
  for(let k=-5;k<=5;k++){
   box(world,'#733f30',.19,1.12,.24,k*2,.62,1.35)
   ball(world,light,.12,k*2,1.26,1.35)
  }
  box(world,'#744529',22,.115,.13,0,1,1.35)
  for(const d of [-1,1])palmTree(d*5.1,1.8,5.6)
  box(world,'#bb8858',10,.81,3.7,1,.33,-9.1)
  for(let j=0;j<5;j++){
   const shell=cone(world,snow,2.05,5.6-j*.57,(j-2)*1.56+1,2.48-j*.19,-9.1)
   shell.rotation.z=.51;shell.scale.z=.68
  }
  for(const d of [-1,1]){
   const pts=[]
   for(let j=0;j<=28;j++){
    const x=j-17,y=2.6+(d===1?6:5)*Math.sin(j*Math.PI/28)
    pts.push(vec(x,y,-17))
    if(d===1)rod(world,ink,vec(x,2.5,-17),vec(x,y,-17),.052)
   }
   thread(world,ink,pts,.19)
  }
  box(world,ink,34,.35,.53,-3,2.5,-17)
  const boat=group(world,0,.27,-3.8)
  box(boat,'#cf4930',2.77,.46,1.05);box(boat,snow,2.34,.55,.95,0,.47,0)
  box(boat,light,2.12,.29,.98,0,.5,0);box(boat,ink,2.57,.12,1.02,0,.8,0)
  moving.push(t=>{boat.position.x=Math.sin(t*.28)*6;boat.rotation.z=Math.sin(t*2)*.035})
  for(let j=0;j<90;j++)box(world,'#86c6c7',.3+random()*.82,.03,.035,(random()-.5)*27,.012,-random()*11)
  bulbs(vec(-7,6,0),vec(7,6,0),1.6,26)
 }else if(i===4){
  for(let j=-4;j<=4;j++){
   const h=11+random()*5
   const peak=hill(j*4,-18,h,6,'#675878')
   cone(world,'#ffe1e3',2.21,h*.36,j*4,h*.824,-18).rotation.y=peak.rotation.y
  }
  for(let j=0;j<9;j++){
   const x=(j-4)*2.15,h=j===5?9:1.7+random()*3
   box(world,'#32648a',1.6,h,1.7,x,h*.5,-9)
   for(let y=.39;y<h;y+=.49)box(world,y%1>.7?light:'#77abbd',1.61,.11,1.72,x,y,-9)
  }
  for(const d of [-1,1])hill(6*d,-3,4.3,4.8,'#636936')
  for(let j=0;j<2;j++){
   const z=-1.5-j*.46
   rod(world,ink,vec(-10,7,z),vec(10,3,z),.034)
   const car=group(world,0,0,z)
   box(car,red,1.48,1.28,.94,0,-1,0);box(car,light,1.5,.59,.96,0,-.9,0)
   box(car,ink,.1,1,.99,0,-.87,0);box(car,ink,.1,.43,.12,0,-.19,0)
   moving.push(t=>{car.position.x=Math.sin(t*.37+j*Math.PI+.35)*6.9;car.position.y=5-.2*car.position.x})
  }
  for(const d of [-1,1]){palmTree(d*4.5,.4,4);stall(d*3.6,-.48,fir)}
 }else{
  for(let k=-3;k<=3;k++){
   const x=k*2.68,h=3.5+(k%2)*.52
   box(world,['#d86541','#f9bd43','#198985','#c34969'][(k+3)&3],2.64,h,2,x,h/2,-6)
   box(world,'#9f392d',2.76,.31,2.2,x,h,-6)
   box(world,ink,1,1.78,.18,x,.89,-4.98)
   windowPane(x,2.38,-4.94,.79,.56)
  }
  for(let j=0;j<3;j++){
   const z=-5+j*2.6,y=5.5+j*.42
   bulbs(vec(-8,y,z),vec(8,y,z),1.32,24,true)
   for(let k=0;k<19;k++){
    const x=(k-9)*.81
    const flag=box(world,[red,gold,'#2dbba4','#d2439a'][(k+j)%4],.68,.69,.03,x,y-.43-1.32*Math.cos(x*Math.PI/16),z)
    moving.push(t=>flag.rotation.x=.24*Math.sin(t*2+k))
   }
  }
  for(const d of [-1,1]){stall(d*2.79,-.55,d===1?red:fir);palmTree(d*5,-3,4.6)}
  for(let j=-2;j<=2;j++){
   const x=j*.55
   ball(world,red,.22,x,.24,-2);ball(world,'#c2304a',.16,x,.54,-2)
   cone(world,fir,.12,.31,x,.79,-2);ball(world,snow,.056,x,.54,-1.85)
  }
 }

 }
 // A guide waits beside the path. The raised arm waves on arrival.
 const g=group(world,1.06,railway ? .042 : i===3 ? .24 : 0,3.46)
 const coat=[red,'#286c97','#bc2d75','#157b68','#cc4d24','#594190'][i]
 const face=['#edb47b','#905030','#c48049','#ffd5a5','#c58862','#b56d49'][i]
 const shadowPad=disk(g,'#543e45',.48,.023,0,.017,0);shadowPad.scale.z=.66
 for(const d of [-1,1]){
  box(g,ink,.21,.45,.23,d*.164,.32,0)
  box(g,'#4b2c25',.247,.17,.38,d*.164,.12,.05)
 }
 disk(g,coat,.386,.68,0,.76,0)
 disk(g,snow,.394,.091,0,.46,0)
 for(let j=0;j<3;j++)ball(g,gold,.038,0,.61+j*.14,.39)
 ball(g,face,.398,0,1.43,0)
 for(const d of [-1,1]){
  ball(g,ink,.047,d*.135,1.43,.37)
  ball(g,'#f07960',.051,d*.221,1.35,.31)
 }
 thread(g,'#803c39',[vec(-.074,1.297,.363),vec(0,1.265,.364),vec(.074,1.297,.363)],.014)
 disk(g,gold,.335,.144,0,1.103,0)
 box(g,gold,.14,.391,.09,-.22,.956,.334)
 cone(g,coat,.435,.51,0,1.92,0)
 disk(g,snow,.432,.145,0,1.677,0)
 ball(g,snow,.114,0,2.17,0)
 rod(g,coat,vec(-.31,1,0),vec(-.52,.65,.05),.129)
 ball(g,face,.139,-.52,.62,.05)
 const wave=group(g,.32,.97,0)
 rod(wave,coat,vec(),vec(.38,.34,.08),.12);ball(wave,face,.136,.42,.4,.08)
 moving.push(t=>{wave.rotation.z=.38+.35*Math.sin(t*4);g.rotation.y=-.18+.08*Math.sin(t*1.4)})
 const gifts=group(world,-1.03,railway ? .042 : i===3 ? .26 : 0,3.37)
 gifts.scale.setScalar(2.55)
 present(gifts,0,.12,0,red);present(gifts,-.25,.12,-.12,fir);present(gifts,-.12,.36,-.04,'#7e4996')
 glow(-1,1.5,3.8,0xffaf59,5)
 const local=new T.PerspectiveCamera(44,1,.05,150)
 let yaw=0,pitch=.21,zoom=1,ratio=1
 return {
  layout(W,H,left,top,width,height){
   ratio=width/height
   local.fov=2*Math.atan(Math.max(.29,.40/ratio)*H/height)*180/Math.PI
   local.aspect=W/H;local.setViewOffset(W,H,-left/2,H/2-top-height/2,W,H)
  },
  reset(){yaw=0;pitch=.21;zoom=1},
  move(dx,dy){yaw=T.MathUtils.clamp(yaw-dx*.003,-.72,.72);pitch=T.MathUtils.clamp(pitch+dy*.002,.045,.6)},
  scale(f){zoom=T.MathUtils.clamp(zoom*f,.78,1.82)},
  tap(ray,x,y){
   ray.setFromCamera({x,y},local)
   return ray.intersectObject(g,true).length>0||ray.intersectObject(gifts,true).length>0
  },
  draw(renderer,t,entry){
   moving.forEach(fn=>fn(t))
   const d=(15+entry*7)/zoom
   local.position.set(d*Math.sin(yaw),2.37+d*Math.sin(pitch)+entry*4,d*Math.cos(yaw)*Math.cos(pitch))
   local.lookAt(0,2.37,0)
   renderer.render(scene,local)
  }
 }
}
