import * as T from '../vendor/three.module.min.js'
import {fuse,canvas} from '../scenery.js'

// The landmark answers a tap (scenes.js builds the court and calls nightShift below); the secret hides nearby. See quest.js.
export const landmark={id:'nightshift',said:'Men carved by day, they say. Angels did twice as much by night.',clue:'The mason by the church is worn out. Tap the church and let him sleep on it.',dur:12.4,still:6}
export const secret={id:'bees',said:'Bees circled a newborn here. His name says: the bees know their king.',clue:'Five golden courtiers hum above the roof. Whom are they waiting for?'}
export const hide=bees

const TAU=Math.PI*2,{clamp,lerp}=T.MathUtils
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t)
const back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2
// Up at a, down again at b, taking `d` seconds each way.
const hold=(t,a,b,d=.4)=>ease(t,a,a+d)*(1-ease(t,b-d,b))
const a=new T.Vector3(),b=new T.Vector3(),m4=new T.Matrix4(),q4=new T.Quaternion(),q5=new T.Quaternion(),eu=new T.Euler(),size=new T.Vector3()
// Runs [when,what] pairs in order, however long a frame takes.
function cues(list){let k=0;return {reset(){k=0},run(t){while(k<list.length&&t>=list[k][0])list[k++][1]()}}}

// ---------- 1. The night shift ----------
// The churches were cut from the top down out of one single rock. Legend says that it went so fast
// because angels picked up the tools at nightfall and did twice the men's work before morning.
// So the finished church turns back into rock, a mason gives up and falls asleep, and small
// angels carve the whole of it under a passing moon. In the morning he can hardly believe it.
export function nightShift({scene,world,kit,sparks,lights}){
 const {group,ball,box,cone,disk,rod,mesh,lit,vec}=kit
 const DUR=landmark.dur,rand=k=>{const s=Math.sin(k*91.3+1.7)*43758.5;return s-Math.floor(s)}
 window.Carols?.define?.({
  shiftRock:(t,{hiss,strike})=>{hiss(t,{f:180,q:.7,vol:.09,dur:1.2});[0,.22,.44,.66,.88].forEach((d,i)=>strike(62+i*7,t+d,.12,'BASS'))},
  shiftTink:(t,{strike,hiss})=>{strike(1480,t,.05,'WOOD');strike(2210,t+.01,.03);hiss(t,{f:3200,q:1,vol:.02,dur:.05})},
  shiftYawn:(t,{glide})=>{glide(t,300,410,.35,.03,'triangle');glide(t+.33,410,170,.75,.03,'triangle')},
  // Many small chisels fall into step and become a tune.
  shiftNight:(t,{strike,hz})=>{const tune=[74,77,79,81,84,81,79,77,79,81,84,86,89,86,84,81,84,86,89,91];for(let i=0;i<40;i++){strike(hz(tune[i%20]),t+i*.095,.028);if(i%2)strike(1700+i%3*210,t+i*.095,.012,'WOOD')}},
  shiftRest:(t,{strike,hz})=>[93,89,86,81,77].forEach((n,i)=>strike(hz(n),t+i*.13,.035)),
  shiftDawn:(t,{strike,hz})=>[[50,62,69],[53,65,72],[57,69,74,81]].forEach((c,j)=>c.forEach((n,k)=>strike(hz(n),t+j*.34+k*.04,.055,'BOX')))
 })
 // The raw rock: rough blocks, packed so tightly that they look like one.
 const g=new T.BoxGeometry(1.36,1.24,1.36,2,2,2),P=g.attributes.position
 for(let k=0;k<P.count;k++){const x=P.getX(k),y=P.getY(k),z=P.getZ(k),s=x*7.3+y*5.1+z*9.7;P.setXYZ(k,x+.09*Math.sin(s),y+.07*Math.sin(s*1.7),z+.09*Math.cos(s*1.3))}
 const rough=g.toNonIndexed();rough.computeVertexNormals();g.dispose()
 const cells=[],add=(x,y,z,layer,s=1)=>{const k=cells.length,r=rand(k),out=Math.atan2(x+(r-.5)*3,z+13);cells.push({x,y,z,s,turn:Math.floor(r*4)*Math.PI/2,rise:.15+layer*.2+r*.25,cut:3.75+(3-layer)*.86+rand(k+.4)*.8,vx:Math.sin(out)*(1.6+r*2),vz:1.6+rand(k+.7)*2.6,spin:4+r*6})}
 for(let layer=0;layer<4;layer++)for(let i=0;i<8;i++)for(let j=0;j<8;j++)add((i-3.5)*1.27,.72+layer*1.13,-11.65+j*1.27,layer)
 for(const x of [-.62,.62])for(const z of [-1.5,-.7])add(x,.36,z,0,.98) // over the steps
 const rock=new T.InstancedMesh(rough,new T.MeshStandardMaterial({color:'#ffffff',flatShading:true,roughness:.9}),cells.length),tint=new T.Color()
 cells.forEach((c,k)=>rock.setColorAt(k,tint.set(['#a9573f','#b0604a','#9c4c39','#b56a4c'][k*7%4]).multiplyScalar(.92+rand(k+3)*.16)))
 rock.instanceMatrix.setUsage(T.DynamicDrawUsage);rock.frustumCulled=false;rock.visible=false;scene.add(rock)
 function carve(t){
  cells.forEach((c,k)=>{
   const up=back(part(t,c.rise,c.rise+.4)),f=part(t,c.cut,c.cut+.7),fly=f*.7,w=c.turn
   a.set(c.x+c.vx*fly,c.y-(1-up)*.9+3*fly-7.5*fly*fly,c.z+c.vz*fly)
   q4.setFromEuler(eu.set(c.spin*fly,w+c.spin*fly*.6,0))
   rock.setMatrixAt(k,m4.compose(a,q4,size.setScalar(c.s*Math.max(0,up)*(1-f)*(f?.72:1))))
  })
  rock.instanceMatrix.needsUpdate=true
 }
 // How far down the carving has come.
 const face=t=>lerp(5,.6,part(t,3.9,7.3))

 // Night falls over everything, and the moon hurries across it.
 const dark=mesh(scene,new T.SphereGeometry(98,24,16),new T.MeshBasicMaterial({color:'#070b2e',side:T.BackSide,transparent:true,opacity:0,depthWrite:false,fog:false}))
 dark.renderOrder=-4
 const moon=mesh(scene,new T.SphereGeometry(1.9,28,20),new T.MeshBasicMaterial({color:'#fff4d0',fog:false}))
 const ring=kit.hot(scene,0,0,-59,13);ring.material=ring.material.clone();ring.material.fog=false
 const blue=new T.Color('#8ea4ff'),lamps=[]
 function shade(k){
  if(!lamps.length)scene.traverse(o=>{if(o.isLight&&(o.parent===world||o.isDirectionalLight||o.isHemisphereLight))lamps.push({o,power:o.intensity,color:o.color.clone(),dim:o.isPointLight?.72:o.isDirectionalLight?-.25:.3})})
  for(const l of lamps){l.o.intensity=l.power*(1-l.dim*k);if(!l.o.isPointLight)l.o.color.copy(l.color).lerp(blue,k*.8)}
  dark.material.opacity=.8*k;dark.visible=moon.visible=ring.visible=k>.01
 }

 // Angels as the old painters here made them: a round face with large eyes between two bright
 // wings, and a halo of gold. One mesh each for all bodies, wings and hammers.
 const N=9,shape=make=>{const o=new T.Group();make(o);fuse(o);return o.children[0]}
 const body=shape(o=>{
  disk(o,lit('#e39a2c'),.46,.03,0,.05,-.16).rotation.x=Math.PI/2;disk(o,lit('#ffd878'),.37,.035,0,.05,-.15).rotation.x=Math.PI/2
  ball(o,lit('#2c1a1c'),1,0,.07,-.03).scale.set(.32,.33,.28);ball(o,lit('#a5683f'),1,0,0,.05).scale.set(.285,.29,.265)
  for(const d of [-1,1]){ball(o,lit('#fff8ea'),1,d*.115,.02,.27).scale.set(.075,.085,.04);ball(o,lit('#20131a'),1,d*.108,.015,.305).scale.set(.042,.055,.02);ball(o,lit('#e58a62'),1,d*.19,-.09,.23).scale.set(.05,.035,.03)}
  rod(o,lit('#7c3b2c'),vec(-.05,-.125,.295),vec(.05,-.125,.295),.014)
  cone(o,lit('#fff3da'),.3,.5,0,-.42,-.02)
 })
 const wing=shape(o=>[['#fff4dc',.62,.17,.42],['#ffb84c',.56,.14,.08],['#ff7d5c',.42,.11,-.24]].forEach(([c,l,w,r],k)=>{const f=ball(o,lit(c),1,.24+Math.cos(r)*l*.62,Math.sin(r)*l*.62,-.1-k*.02);f.scale.set(l*.62,w,.04);f.rotation.z=r}))
 const tool=shape(o=>{rod(o,lit('#c98a4a'),vec(0,0,0),vec(0,.44,0),.035);box(o,lit('#dfe8ff'),.32,.16,.16,0,.46,0)})
 const team=[[body,N],[wing,N*2],[tool,N]].map(([m,n])=>{const o=new T.InstancedMesh(m.geometry,m.material,n);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o);return o})
 const aura=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3))
 const shine=new T.Points(aura,new T.PointsMaterial({map:ring.material.map,color:'#ffc873',size:2.6,transparent:true,opacity:.18,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
 shine.frustumCulled=false;shine.renderOrder=6;scene.add(shine)
 const spot=(k,n,t,out)=>{
  const y=face(t),q=rand(k*3.1+n*7.7),x=((k*4%N+.5)/N-.5)*9.6+(q-.5)*1.3
  return out.set(x,y+.35+(rand(k+n*5.3)-.5)*1.9,-1.35-1.8*part(y,3.6,5)*(q+.3))
 }
 const HOP=.78,pose=new T.Vector3(),next=new T.Vector3()
 // Where angel k is: down from the stars, from one spot to the next, a last look, and home.
 function angel(k,t,out){
  const h=(t+k*.31)/HOP,n=Math.floor(h);spot(k,n,t,out).lerp(spot(k,n+1,t,next),smooth(part(h-n,.62,1)));out.y+=.3*arc(part(h-n,.62,1))
  const come=ease(t,2.9+k*.09,3.9+k*.09),rest=ease(t,7.3+k*.03,8.1+k*.03),leave=part(t,8.95+k*.05,9.75+k*.05)
  next.set((k-4.5)*3.4,14+k%3*2,-14);out.lerpVectors(next,out,come)
  // Two of them carry a shawl down to the mason. The others wait around the roof.
  if(k<2)next.set((k?1:-1)*.95,1.75+1.6*(1-ease(t,7.9,8.5)),.95);else{const w=(k-2)/6*Math.PI;next.set(5*Math.cos(w),4.6+2.6*Math.sin(w),-3.4)}
  out.lerp(next,rest);out.y+=.1*Math.sin(t*3+k*2)+leave*leave*13;out.z-=leave*8
  return leave<1
 }
 function choir(t){
  const on=t>2.8&&t<10.3;for(const o of team)o.visible=on;shine.visible=on
  if(!on)return
  const busy=ease(t,3.7,4)*(1-ease(t,7.2,7.6))
  for(let k=0;k<N;k++){
   const here=angel(k,t,pose),s=here?1.12:0,lean=.14*Math.sin(t*2.3+k);aura.attributes.position.setXYZ(k,pose.x,here?pose.y:-50,pose.z-.2)
   q4.setFromEuler(eu.set(.12,(pose.x<0?1:-1)*.22*busy,lean));team[0].setMatrixAt(k,m4.compose(pose,q4,size.setScalar(s)))
   for(const d of [0,1]){q4.setFromEuler(eu.set(0,d*Math.PI,.15+.42*Math.sin(t*11+k*1.7)+(d?-lean:lean)));team[1].setMatrixAt(k*2+d,m4.compose(pose,q4,size.setScalar(s)))}
   // Hammers swing in time with the tune.
   const swing=Math.abs(Math.sin(t*Math.PI*2.63+k*.5));b.set(.52,-.42,.3).add(pose);q4.setFromEuler(eu.set(0,0,-.2-1.15*swing));team[2].setMatrixAt(k,m4.compose(b,q4,size.setScalar(s*1.15*busy)))
  }
  for(const o of team)o.instanceMatrix.needsUpdate=true;aura.attributes.position.needsUpdate=true
 }

 // The mason. At rest he sits dozing in front of his finished work, under the shawl he was given.
 const live=(p,...at)=>{const o=group(p,...at);o.userData.live=true;return o}
 const skin='#7a4830',cloth='#e9dcc4',man=live(scene,0,0,.62),hips=live(man),legs=[-1,1].map(d=>{
  const o=live(hips,d*.17,.5,0);rod(o,cloth,vec(0,.04,0),vec(0,-.36,0),.15);ball(o,skin,1,0,-.43,.06).scale.set(.12,.08,.18);return fuse(o)})
 const chest=live(hips,0,.5,0);disk(chest,cloth,.31,.6,0,.3,0);disk(chest,'#3d8a62',.335,.09,0,.1,0);fuse(chest)
 const head=live(chest,0,.92,0);ball(head,skin,.37,0,0,0);ball(head,'#241816',1,0,.1,-.1).scale.set(.385,.33,.335)
 for(const d of [-1,1])ball(head,'#e57a62',1,d*.21,-.09,.29).scale.set(.055,.04,.03)
 fuse(head)
 const eyes=live(head,0,.02,.35);for(const d of [-1,1])ball(eyes,'#1d1218',.06,d*.135,0,0);fuse(eyes)
 const mouth=ball(head,'#4a1d1c',1,0,-.16,.335)
 const arms=[-1,1].map(d=>{const o=live(chest,d*.3,.5,0);rod(o,cloth,vec(),vec(d*.05,-.36,0),.11);ball(o,skin,.105,d*.06,-.44,0);return fuse(o)})
 const hammer=live(scene);rod(hammer,'#a86f3c',vec(),vec(0,.62,0),.045);box(hammer,'#aeb9cf',.42,.22,.22,0,.64,0);fuse(hammer)
 const shawl=live(chest);{
  const o=mesh(shawl,new T.SphereGeometry(1,24,12,0,TAU,0,Math.PI*.56),new T.MeshStandardMaterial({color:'#fbf4e6',side:T.DoubleSide,roughness:.85}),0,-.02,0);o.scale.set(.56,.7,.52)
  const hem=mesh(shawl,new T.TorusGeometry(1,.06,6,28),'#c93c4a',0,-.12,0);hem.rotation.x=Math.PI/2;hem.scale.set(.55,.51,1)
 }
 const zed=canvas(64,64,c=>{c.font='bold 54px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff3cf';c.fillText('z',32,30)})
 const zs=[0,1].map(()=>{const o=new T.Sprite(new T.SpriteMaterial({map:zed,transparent:true,depthWrite:false,opacity:0}));scene.add(o);return o})
 const hits=[1.35,1.75,2.15],held=new T.Vector3()
 function mason(clock,t){
  // `sit` and `doze` are his whole life. Everything else hangs on them.
  const on=t<DUR,up=on?ease(t,.1,.7)*(1-ease(t,2.65,3.1))+ease(t,9.75,10)*(1-ease(t,11.8,12.3)):0,sit=1-up
  const doze=on?1-ease(t,.05,.3)*(1-ease(t,2.75,3.2))-ease(t,9.45,9.6)*(1-ease(t,11.9,12.35)):1
  const toRock=on?hold(t,.3,2.6,.35)+hold(t,9.95,11.15,.3):0,awe=on?hold(t,10.1,11.05,.2):0,wide=on?hold(t,10.1,11.85,.15):0,yawn=on?hold(t,2.3,2.95,.18):0
  const leap=on?arc(part(t,10.05,10.45))*.75+arc(part(t,10.45,10.72))*.25:0,land=on?hold(t,10.7,10.95,.1):0
  const breath=Math.sin(clock*1.7)
  man.position.y=leap;man.rotation.y=.12+toRock*(t>9?2.6:2.2)
  hips.position.y=-.36*sit;legs.forEach((o,k)=>o.rotation.set(-1.42*sit,0,(k?1:-1)*(.12*sit+.35*leap)))
  chest.scale.set(1-.03*breath*doze+.1*land,1+.035*breath*doze-.14*land+.1*yawn,1);chest.rotation.x=-.04*doze-.12*yawn-.1*awe
  head.rotation.set((-.12+.05*breath)*doze-.3*yawn-.38*awe,0,.3*doze+(on?.16*Math.sin(t*9)*hold(t,11.2,11.8,.15):0))
  eyes.scale.set(1+.35*wide,Math.max(.12,(1-doze)*(1-.9*yawn)*(1+.45*wide)),.4)
  mouth.scale.set(.05+.05*yawn+.02*wide,.018+.1*yawn+.07*wide,.03)
  // The hammer comes down on the beat; after three blows one small chip is all he has to show.
  let blow=0;if(on)for(const h of hits)blow=Math.max(blow,t<h?ease(t,h-.32,h-.1)*(1-part(t,h-.09,h)):0)
  const work=on?hold(t,.75,2.3,.2):0
  arms[1].rotation.set(-.55*sit-.9*work-1.3*blow-2.9*awe,0,.15-.12*doze+.35*awe);arms[0].rotation.set(-.55*sit-.75*work-2.2*yawn-2.9*awe,0,-.15+.12*doze-.35*awe)
  const wear=on?1-ease(t,.15,.5)+ease(t,7.9,8.5):1,fall=on?1-ease(t,7.9,8.6):0
  shawl.visible=wear>.01;shawl.position.y=t>5?fall*2.3:0;shawl.scale.setScalar(Math.max(.01,wear*(1+.25*fall)));shawl.rotation.y=fall
  // At rest the hammer lies beside him. By day it is in his hand, by night an angel borrows it.
  held.set(.86,.12,.95);hammer.rotation.set(0,.5,-1.5);hammer.scale.setScalar(.85)
  if(on&&t>.7&&t<2.7){
   man.updateWorldMatrix(true,true);b.set(.06,-.44,.02).applyMatrix4(arms[1].matrixWorld);held.lerp(b,hold(t,.7,2.7,.25))
   hammer.quaternion.slerp(q4.setFromRotationMatrix(arms[1].matrixWorld).multiply(q5.setFromEuler(eu.set(1.75,0,0))),hold(t,.7,2.7,.25))
  }else if(on&&t>3.2&&t<8.6){
   const loan=hold(t,3.3,8.5,.7);b.set(2.2*Math.sin(t*1.5),face(t)+.7,-.9);held.lerp(b,loan);hammer.rotation.z=-1.5+loan*(1.3-.9*Math.abs(Math.sin(t*8.3)));hammer.scale.setScalar(.85+.5*loan)
  }
  hammer.position.copy(held)
  zs.forEach((o,k)=>{const f=(clock*.38+k*.5)%1;o.position.set(.42+f*.5+.1*Math.sin(clock*2+k*3),1.35+f*1.15,.75);o.scale.setScalar(.24+.34*f);o.material.opacity=Math.sin(f*Math.PI)*part(doze,.85,1)*(1-leap)})
 }

 // In calm mode the whole night is skipped through at once, so only the chisels are heard.
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 let began=-99,clock=0,chips=0
 const grit=(n,x,y,z,spread,color)=>{for(let k=0;k<n;k++)sparks.spark(a.set(x+(Math.random()-.5)*spread,y+(Math.random()-.5)*.6,z),b.set((Math.random()-.5)*2.4,Math.random()*2.2,Math.random()*2),color,clock,.5+Math.random()*.6,5,1)}
 const tap=()=>{sfx('shiftTink');grit(9,-.35,.75,.1,.2,'#ffd9a0')},sfx=n=>calm||window.Carols?.sfx(n)
 const beats=cues([[0,()=>sfx('shiftRock')],...hits.map(h=>[h,tap]),[2.35,()=>sfx('shiftYawn')],[3.75,()=>sfx('shiftNight')],[8,()=>sfx('shiftRest')],
  [9.2,()=>{sfx('shiftDawn');lights.wave(clock,.42)}],[10.1,()=>sparks.burst(vec(0,6.6,-5),{shape:'star',scale:2.6,n:150,palette:sparks.palettes[0]})]])
 shade(0)
 return {
  get on(){return clock-began<DUR},
  play(t){clock=began=t;chips=0;beats.reset();lights.wave(1e9);if(calm)window.Carols?.sfx('shiftNight')},
  update(t){
   clock=t;const age=t-began,on=age>=0&&age<DUR,at=on?age:DUR
   mason(t,at);choir(at)
   rock.visible=on&&age<8;if(rock.visible)carve(age)
   const k=on?ease(age,.1,1.1)*(1-ease(age,8.7,10)):0
   if(k||dark.visible)shade(k)
   if(!on)return
   const f=part(age,1.4,9.6);moon.position.set(lerp(25,-6,f),1+7.6*arc(f)**.6,-60);ring.position.copy(moon.position).setZ(-59);ring.material.opacity=.4*k
   beats.run(age)
   for(;chips<60&&age>3.9+chips*.056;chips++)grit(5,(Math.random()-.5)*9.4,face(age),-1.6,.7,chips%3?'#ffc27a':'#fff3cf')
  }
 }
}

// ---------- 2. The bees that knew their king ----------
// The legend tells that a swarm surrounded the newborn who later had the churches carved, and
// that his mother cried out that the bees recognised his sovereignty. That became his name.
function bees({scene,kit,sparks,sfx,now,reduce}){
 const {group,ball,hot,lit,vec}=kit
 window.Carols?.define?.({
  beesHum:(t,{glide,strike,hz})=>{for(const [n,d,v] of [[50,0,.035],[57,.5,.028],[62,1.1,.022]])glide(t+d,hz(n),hz(n)*1.02,3.4-d,v,'triangle');[74,76,79,81,86].forEach((n,i)=>strike(hz(n),t+1.2+i*.34,.03))},
  beesCrown:(t,{strike,hz})=>[[62,66,69],[67,71,74],[62,69,74,78]].forEach((c,j)=>c.forEach((n,k)=>strike(hz(n),t+j*.75+k*.05,.05,'BOX'))),
  beesGiggle:(t,{glide})=>[0,.13,.26,.42].forEach((d,i)=>glide(t+d,560+i%2*90,760-i*20,.1,.035,'triangle')),
  beesBow:(t,{strike,hz})=>[62,69,74,78,81,86,90].forEach((n,i)=>strike(hz(n),t+i*.09,.055)),
  beesHome:(t,{glide,strike,hz})=>{glide(t,hz(62),hz(50),1.8,.025,'triangle');[86,81,78,74].forEach((n,i)=>strike(hz(n),t+i*.3,.025))}
 })
 const hive=vec(0,4.55,-7.2),middle=vec(0,reduce?6.8:7.75,-6.6),perch=vec(2.35,5.05,-6.4)
 // In calm mode the camera stays put, so the vision hangs lower. Every light has a place in the swarm around the cradle and one in the crown.
 const N=760,crown=[],ring=[],tint=[],info=[],honey=['#ffb52e','#ffd56a','#fff0b8'].map(c=>new T.Color(c)),gems=['#ff5a4a','#4fe39a','#5ab8ff'].map(c=>new T.Color(c))
 const rand=k=>{const s=Math.sin(k*127.1+3.7)*43758.5;return s-Math.floor(s)}
 for(let k=0;k<N;k++){
  const f=k/N,q=rand(k),ang=rand(k+.5)*TAU;let x=0,y=0,z=0,c=honey[k%3],big=.17+.09*q
  if(f<.42){const row=k%3,g=k*2.399963;x=1.5*Math.cos(g);z=1.5*Math.sin(g);y=-.95+row*.2;if(row===1&&k%2)big=.12}
  else if(f<.72){ // Eight tall points on the band.
   const u=((f-.42)/.3*8),w=u%1,tip=1-Math.abs(w*2-1),g=u/8*TAU,r=1.5+.16*tip;x=r*Math.cos(g);z=r*Math.sin(g);y=-.5+.85*tip}
  else if(f<.9){ // Four arches meet at the top.
   const u=(f-.72)/.18*4,w=u%1,g=(Math.floor(u)+.5)*TAU/4+TAU/8,h=w*Math.PI/2;x=1.45*Math.cos(h)*Math.cos(g);z=1.45*Math.cos(h)*Math.sin(g);y=-.5+1.55*Math.sin(h)}
  else if(f<.95){const w=rand(k+9)*2-1;x=k%2?w*.24:0;y=1.42+(k%2?.08:w*.36);big=.2}
  else{const j=k%16,g=j/16*TAU,r=j%2?1.52:1.68;x=r*Math.cos(g);z=r*Math.sin(g);y=j%2?-.75:.42;c=gems[j%3];big=j%2?.42:.5}
  crown.push(x,y,z)
  // A loose band hums around the newborn.
  const far=2.1+.8*(rand(k+7)-.5);ring.push(far*Math.cos(ang),(q-.5)*.75,far*Math.sin(ang)*.75)
  tint.push(c.r,c.g,c.b);info.push(q,ang,rand(k+2),big)
 }
 const geo=new T.BufferGeometry()
 for(const [n,l,w] of [['position',crown,3],['ring',ring,3],['tint',tint,3],['info',info,4]])geo.setAttribute(n,new T.Float32BufferAttribute(l,w))
 const u={t:{value:0},h:{value:800},hive:{value:hive},mid:{value:middle}}
 const swarm=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,
  vertexShader:`attribute vec3 ring,tint;attribute vec4 info;uniform float t,h;uniform vec3 hive,mid;varying vec4 vc;
   float s(float a,float b){return smoothstep(a,b,t);}
   vec3 rise(float f){float a=info.y+f*7.5,r=.12+(1.1+1.3*info.z)*sin(min(1.,f*1.08)*2.6)*step(.001,f);return hive+vec3(r*cos(a),f*3.6,r*sin(a)*.8);}
   void main(){
    float o=clamp((t-.9-info.x*1.5)/2.3,0.,1.),g=t*.55,h2=t*1.5,m=s(5.6+info.z*.5,6.6+info.z*.5),e=s(9.3+info.x*.6,10.5+info.x*.6);
    vec3 c=vec3(position.x*cos(g)+position.z*sin(g),position.y,position.z*cos(g)-position.x*sin(g));
    c.yz=mat2(.985,.174,-.174,.985)*c.yz;
    vec3 r=vec3(ring.x*cos(h2)+ring.z*1.33*sin(h2),0.,ring.z*cos(h2)-ring.x*.75*sin(h2));
    r.y=ring.y+.12*sin(t*2.+info.y)-.42*r.z-.1; // low in front, high behind
    vec3 p=mix(rise(o*o*(3.-2.*o)),mid+r,smoothstep(.5,1.,o));
    p=mix(p,mid+vec3(0.,2.15-.55*s(6.9,7.5),0.)+c*.62,m)+vec3(cos(info.y),sin(info.y),0.)*sin(m*3.1416)*.6;
    p=mix(p,rise(1.-e),smoothstep(0.,.6,e));
    p+=.028*(1.-.7*m)*vec3(sin(t*9.+info.y*7.),cos(t*8.+info.y*9.),sin(t*7.+info.y*5.));
    float live=smoothstep(0.,.06,o)*(1.-smoothstep(.86,1.,e));
    vc=vec4(tint,live*(.72+.28*sin(t*(5.+info.z*4.)+info.y*9.)));
    vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=info.w*(1.-.42*smoothstep(.6,1.,o)*(1.-m))*mix(.75+.45*smoothstep(.6,1.,o)*(1.-.35*step(.01,position.y)*step(length(position.xz),1.46)),.6,m)*(1.-.3*e)*projectionMatrix[1][1]*h*.5/-v.z;}`,
  fragmentShader:`varying vec4 vc;void main(){float d=length(gl_PointCoord-.5)*2.,g=pow(max(0.,1.-d),2.)*.6+smoothstep(.42,.12,d);
   gl_FragColor=vec4(mix(vc.rgb,vec3(1.,.97,.8),smoothstep(.3,.0,d)*.7),min(1.,g)*vc.a);
   #include <colorspace_fragment>
  }`}))
 swarm.frustumCulled=false;swarm.renderOrder=7;swarm.onBeforeRender=r=>u.h.value=r.getDrawingBufferSize(frame).y;scene.add(swarm)
 const frame=new T.Vector2()
 // A handful of real bees, drawn large enough to love, who lead the way.
 const model=group(new T.Group());for(let k=0;k<4;k++)ball(model,lit(k%2?'#5a2c12':'#ffc23a'),.1,-.12+k*.075,0,0).scale.set(.065,[.085,.105,.1,.085][k],[.085,.105,.1,.085][k])
 ball(model,lit('#7a4218'),.075,.17,.01,0);for(const d of [-1,1])ball(model,lit('#fff6d8'),.02,.225,.035,d*.035)
 fuse(model)
 const wing=new T.CircleGeometry(1,12).rotateX(-Math.PI/2),flock=[new T.InstancedMesh(model.children[0].geometry,model.children[0].material,5),new T.InstancedMesh(wing,new T.MeshBasicMaterial({color:'#fff3cf',transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}),10)]
 for(const o of flock){o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o)}
 // The newborn the bees remember, in a woven basket of the kind still made here.
 const vision=group(scene,middle.x,middle.y,middle.z),live=(p,...at)=>{const o=group(p,...at);o.userData.live=true;return o},basket=live(vision),baby=live(vision,0,.28,.12)
 ;['#b23a48','#f3dfb0','#6d3f96','#f0b04a','#b23a48'].forEach((c,k)=>kit.disk(basket,c,.72+k*.075,.17,0,-.78+k*.165,0))
 ball(basket,'#fff7e8',1,0,-.05,0).scale.set(1.02,.24,.98);fuse(basket)
 ball(baby,'#8a5636',.56,0,.12,0);ball(baby,'#fffaf0',1,0,.2,-.14).scale.set(.66,.64,.56);ball(baby,'#fffaf0',1,0,-.45,.05).scale.set(.62,.36,.52)
 for(const d of [-1,1])ball(baby,'#ee8a6c',1,d*.31,-.02,.43).scale.set(.09,.065,.04)
 ball(baby,'#7a4a2e',.055,0,.05,.55);fuse(baby)
 const eyes=[-1,1].map(d=>{const o=live(baby,d*.2,.15,.5);ball(o,lit('#1e1218'),1,0,0,0).scale.set(.085,.1,.05);ball(o,lit('#ffffff'),.028,.025,.04,.045);return fuse(o)})
 const smile=ball(baby,'#5a1f22',1,0,-.13,.53),hands=[-1,1].map(d=>{const o=live(baby,d*.42,-.3,.3);kit.rod(o,'#fffaf0',vec(),vec(d*.12,.36,.08),.12);ball(o,'#8a5636',.125,d*.14,.44,.1);return fuse(o)})
 const blinks=[3.1,3.45,6,8.6]
 function newborn(t){
  const here=ease(t,2,2.7)*(1-ease(t,9.3,9.9));vision.visible=here>.01;if(!vision.visible)return
  const joy=hold(t,4.75,5.7,.15)+hold(t,6.9,9.2,.3),cross=hold(t,4.15,4.85,.2)
  let blink=1;for(const at of blinks)blink=Math.min(blink,Math.abs(t-at)/.09)
  vision.scale.setScalar(1.12*back(part(t,2,2.7))*(1-ease(t,9.3,9.9))||.01);vision.rotation.z=.07*Math.sin(t*1.9);vision.position.y=middle.y+.07*Math.sin(t*1.4)
  baby.rotation.set(-.05-.12*hold(t,5.8,7.2,.4),.22*Math.sin(t*1.25)*(1-cross),.06*Math.sin(t*9)*joy);baby.position.y=.28+.05*Math.abs(Math.sin(t*8))*joy
  eyes.forEach((o,k)=>{o.position.x=(k?.2:-.2)+(k?-.055:.055)*cross;o.scale.set(1,Math.max(.1,blink*(1-.65*joy)+.15*cross),1)})
  smile.scale.set(.09+.07*joy,.022+.075*joy,.04)
  hands.forEach((o,k)=>o.rotation.set(0,0,(k?-1:1)*(.15-.55*joy*(.7+.3*Math.sin(t*11+k*2)))))
 }
 const halo=hot(scene,perch.x,perch.y,perch.z,2.2),glow=hot(scene,middle.x,middle.y,middle.z-.3,1),well=hot(scene,hive.x,hive.y+.2,hive.z,1),lamp=new T.PointLight('#ffc45e',0,17)
 lamp.position.set(0,7.2,-3.4);scene.add(lamp)
 const b2=new T.Vector3(),place=(k,t,age,out)=>{
  const g=t*(1.15+k*.13)+k*TAU/5,lead=hold(age,.5,11.4,1.5),r=lerp(.5+.12*k,2.5,lead),mid=ease(age,1.2,3)*(1-ease(age,9.3,10.8))
  out.copy(perch).lerp(hive,lead).lerp(middle,mid)
  out.set(out.x+r*Math.cos(g),out.y+.16*Math.sin(t*2.3+k*2)+(k-2)*.13*(1+lead*1.6),out.z+r*.75*Math.sin(g))
  // One of them lands on the royal nose. In the end all five line up and bow.
  if(k===2)out.lerp(b2.set(middle.x,middle.y+.42,middle.z+.9),hold(age,3.7,4.95,.45))
  b2.set(middle.x+(k-2)*.92,middle.y-1.12+.1*Math.abs(k-2)-.22*hold(age,7.9,8.7,.25),middle.z+1.5)
  return out.lerp(b2,hold(age,7,9.2,.7))
 }
 function fly(t,age){
  for(let k=0;k<5;k++){
   place(k,t,age,a);place(k,t+.06,age,b).sub(a);const yaw=lerp(Math.atan2(-b.z,b.x),k<3?.35:Math.PI-.35,hold(age,7.2,9,.4)),nod=-.75*hold(age,7.9,8.7,.25),s=1.5
   q4.setFromEuler(eu.set(0,yaw,.12*Math.sin(t*6+k)+nod));flock[0].setMatrixAt(k,m4.compose(a,q4,size.setScalar(s)))
   for(const d of [0,1]){
    const flap=(d?1:-1)*(.35+.55*Math.sin(t*41+k*2));b.set(.01,.1,(d?1:-1)*.11).multiplyScalar(s).applyEuler(eu.set(0,yaw,0)).add(a)
    q4.setFromEuler(eu.set(-flap,yaw,.1,'YXZ'));eu.order='XYZ';flock[1].setMatrixAt(k*2+d,m4.compose(b,q4,size.set(.075*s,1,.12*s)))
   }
  }
  for(const o of flock)o.instanceMatrix.needsUpdate=true
 }
 let fallen=0
 const list=cues([[2.05,()=>sparks.burst(b.copy(middle),{shape:'ring',scale:1,n:70,palette:sparks.palettes[0]})],[4.75,()=>sfx('beesGiggle')],[5.8,()=>sfx('beesCrown')],[7.5,()=>{sfx('beesBow');sparks.burst(b.copy(middle),{shape:'heart',scale:1.9,n:120,palette:sparks.palettes[0]})}],[8.2,()=>sfx('beesGiggle')],[9.3,()=>sfx('beesHome')]])
 let clock=0
 function rest(){fallen=0;list.reset();u.t.value=0;vision.visible=swarm.visible=glow.visible=well.visible=false;lamp.intensity=0;halo.material.opacity=.3}
 halo.material=halo.material.clone();glow.material=glow.material.clone();well.material=well.material.clone();rest()
 return {
  id:'bees',spots:[[perch.x,perch.y,perch.z,.95]],sound:'beesHum',dur:11.6,still:8.2,look:{at:vec(0,6.1,-6.5),close:1.05},
  begin(){rest();swarm.visible=glow.visible=well.visible=true},end:rest,
  step(t,dt){
   u.t.value=t;fly(clock+t,t);newborn(t)
   const shine=ease(t,2.4,4)*(1-ease(t,9.3,10.5)),flash=ease(t,7.2,7.6)*(1-ease(t,7.6,9.2))
   lamp.intensity=20*shine+16*flash;glow.material.opacity=.32*shine+.4*flash;glow.scale.setScalar(5.5+4*flash+.2*Math.sin(t*3))
   well.material.opacity=.85*Math.max(hold(t,.2,4,.8),hold(t,9.7,11.5,.6));well.scale.setScalar(3+.3*Math.sin(t*5));halo.material.opacity=.3*(1-hold(t,.2,11.5,.8))
   if(!dt)return
   list.run(t)
   // A little of the golden light comes down to everyone who came.
   for(;fallen<130&&t>7.5+fallen*.012;fallen++)sparks.spark(a.set((Math.random()-.5)*13,6.4+Math.random()*1.6,-9+Math.random()*9),b.set((Math.random()-.5)*.4,-1.1-Math.random()*.7,0),fallen%3?'#ffcf6a':'#fff3c8',now(),2.2+Math.random()*.9,.12,.35)
  },
  idle(t){clock=t;fly(t,0)}
 }
}
