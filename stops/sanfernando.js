import * as T from '../vendor/three.module.min.js'
import {fuse,canvas} from '../scenery.js'

// The landmark answers a tap (its scene is in scenes.js); the secret hides nearby. See quest.js.
export const landmark={id:'lanterns',said:'Village against village, with up to 10,000 bulbs in every lantern!',clue:'Three villages, three lanterns, one crown. Tap a lantern to start the battle.',dur:10.4,still:9}
export const secret={id:'rotor',said:'It is true: a hand-turned drum and hairpins make the big lights dance.',clue:'The Christmas mass before dawn is named after this bird. Look for the ride that winks.'}
export const hide=rotor

const TAU=Math.PI*2,{clamp,lerp}=T.MathUtils
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t)
const back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2
// Up at a, down again at b, taking `d` seconds each way.
const hold=(t,a,b,d=.4)=>ease(t,a,a+d)*(1-ease(t,b-d,b))
const a=new T.Vector3(),b=new T.Vector3(),m4=new T.Matrix4(),q4=new T.Quaternion(),eu=new T.Euler(),size=new T.Vector3()
// Runs [when,what] pairs in order, however long a frame takes.
function cues(list){let k=0;return {reset(){k=0},run(t){while(k<list.length&&t>=list[k][0])list[k++][1]()}}}

// Take pieces out of the fused scenery, so that they can move. Whole triangles inside
// `test` leave the still meshes and come back as their own, in the space of `into`.
function lift(world,into,test){
 into.updateWorldMatrix(true,false);const inverse=into.matrixWorld.clone().invert()
 for(const o of [...world.children]){
  const g=o.geometry;if(!o.isMesh||o.userData.flat||!g.index||!g.attributes.color)continue
  const {position:P,normal:N,color:C}=g.attributes,inside=new Uint8Array(P.count),keep=[],p=[],n=[],c=[],ix=[],slot=new Map()
  for(let k=0;k<P.count;k++)inside[k]=test(a.fromBufferAttribute(P,k).applyMatrix4(inverse))?1:0
  const I=g.index.array
  for(let k=0;k<I.length;k+=3){
   if(!(inside[I[k]]&&inside[I[k+1]]&&inside[I[k+2]])){keep.push(I[k],I[k+1],I[k+2]);continue}
   for(let j=k;j<k+3;j++){
    const v=I[j]
    if(!slot.has(v)){
     slot.set(v,slot.size);a.fromBufferAttribute(P,v).applyMatrix4(inverse);p.push(a.x,a.y,a.z)
     a.fromBufferAttribute(N,v).transformDirection(inverse);n.push(a.x,a.y,a.z);c.push(C.getX(v),C.getY(v),C.getZ(v))
    }
    ix.push(slot.get(v))
   }
  }
  if(!ix.length)continue
  g.setIndex(keep)
  const taken=new T.BufferGeometry()
  for(const [name,list] of [['position',p],['normal',n],['color',c]])taken.setAttribute(name,new T.Float32BufferAttribute(list,3))
  taken.setIndex(ix);into.add(new T.Mesh(taken,o.material))
 }
}

// ---------- 2. The rooster who runs the lights ----------
// The real lanterns are played by hand: a man turns a big metal drum with strips of tape on it,
// hairpins rub against the drum, and wherever they touch bare metal a string of bulbs lights up.
// The rooster belongs to the season too: the mass before dawn is the "Misa de Gallo".
function rotor({scene,world,kit,sparks,sfx}){
 const {group,ball,box,rod,thread,mesh,cone,hot,lit,vec}=kit,show=world.userData.lanterns
 const RUN=3.9,BANG=6.5,FIX=7.75,HOME=10.1,R=.52,NOTCH=.9
 // How far the drum has turned: two careful steps, a run that gets out of hand, and one last lap.
 const far=s=>2*s+1.4*s*s,turned=t=>NOTCH*(ease(t,3.1,3.3)+ease(t,3.5,3.7))+far(clamp(t-RUN,0,BANG-RUN))+TAU*ease(t,BANG,BANG+.55)
 window.Carols?.define?.({
  // One village plays a phrase, the next one answers, and the last one tops them both.
  lanternDuel:(t,{strike,hiss,hz})=>{
   const tune=(at,step,vol,list,bank)=>list.forEach((n,i)=>{if(n)strike(hz(n),t+at+i*step,vol,bank)})
   tune(.6,.22,.05,[60,64,67,72,67,72,76,0,72],'BOX');tune(2.8,.22,.05,[65,69,72,77,72,77,81,0,77],'WOOD')
   tune(5,.2,.06,[67,71,74,79,74,79,83,79,71,74,79,83,86,0],'BOX');for(const n of [60,67,72,76,84])tune(7.85,1,.055,[n],'GLASS')
   for(let i=0;i<16;i++)strike(hz(i<5?36:i<10?41:43),t+.6+i*.45,.09,'BASS')
   for(const [at,vol,dur] of [[2.3,.03,.9],[4.5,.03,.9],[8,.06,1.8]])hiss(t+at,{f:1100,to:1700,q:.6,vol,dur,attack:.2})
  },
  rotorStart:(t,{hiss,glide})=>{for(let i=0;i<9;i++)hiss(t+i*.07,{f:150+i*8,q:1.2,vol:.13,dur:.08});for(const d of [.15,.4])for(const f of [392,494])glide(t+d,f,f*.99,.14,.03,'square')},
  rotorHorn:(t,{glide})=>[523,659,784].forEach((f,i)=>{for(const k of [1,1.26])glide(t+i*.12,f*k,f*k*.99,i>1?.3:.1,.018,'square')}),
  rotorStep:(t,{strike})=>{strike(1300,t,.07,'WOOD');strike(660,t+.05,.06,'BOX')},
  // Every notch of the drum rings one note, so the tune speeds up with the runner.
  rotorRun:(t,{strike,hz})=>{const tune=[60,64,67,72,64,67,72,76,67,72,76,79,72,76,79,84];tune.forEach((n,k)=>{const s=(-2+Math.sqrt(4+5.6*NOTCH*k))/2.8;if(s>BANG-RUN)return;strike(hz(n),t+s,.06,'BOX');strike(1300,t+s,.03,'WOOD')})},
  rotorBang:(t,{hiss,glide})=>{hiss(t,{f:3000,to:300,q:.6,vol:.16,dur:.35});glide(t+.05,420,55,1,.07,'sawtooth')},
  rotorCrow:(t,{glide})=>[[0,520,700,.12],[.17,700,760,.1],[.32,760,1080,.16],[.52,1120,640,.62]].forEach(([d,f,to,dur])=>{glide(t+d,f,to,dur,.045,'sawtooth');glide(t+d,f*2,to*2,dur,.012,'triangle')})
 })
 const park=vec(-5.3,0,-2.2),spot=vec(-2.75,0,.15),jeep=group(scene,park.x,0,park.z);jeep.rotation.y=.5
 const wheels=group(jeep),top=group(jeep),hull=group(jeep),live=o=>{o.userData.live=true;return o}
 const near=p=>Math.abs(p.z)<.8&&p.x>-1.75&&p.x<2.32&&p.y>-.05&&p.y<2.3
 lift(world,wheels,p=>near(p)&&Math.abs(p.z)>.5&&[-1.1,1.45].some(x=>Math.hypot(p.x-x,p.y-.36)<.345))
 lift(world,top,p=>near(p)&&p.y>1.95);lift(world,hull,near)
 // The roof is hinged along its far edge.
 const roof=group(hull,0,1.95,-.72);for(const o of [...top.children]){o.position.set(0,-1.95,.72);roof.add(o)}
 box(roof,'#7a1c34',2.8,.03,1.3,-.2,-.005,.72);box(hull,'#2a1230',2.7,.05,1.2,-.2,1.9,0)
 const lamps=[-1,1].map(d=>{const s=hot(hull,2.24,.86,d*.42,1);s.material=s.material.clone();return s})

 // The drum: bare metal with strips of coloured tape, a steering wheel at the end, and a comb of hairpins.
 const rig=group(hull,-.25,1,0),works=group(rig),drum=group(works);rig.rotation.y=.62
 const tape=canvas(256,256,(g,w)=>{
  g.fillStyle='#c3cad8';g.fillRect(0,0,w,w);g.fillStyle='#8e97ab';for(let y=0;y<8;y++)g.fillRect(0,y*32,w,2)
  for(let k=0;k<8;k++)for(let y=0;y<8;y++)if((y*3+k*5+(k*y>>1))%8<4){g.fillStyle=['#ff3f5f','#ffb81f','#28c878','#2fa8ff','#e648c0','#ff7a2a','#7b5cff','#19c4c4'][k];g.fillRect(k*32+4,y*32+3,24,27)}
 })
 mesh(drum,new T.CylinderGeometry(R,R,1.5,32,1,true),new T.MeshStandardMaterial({map:tape,roughness:.4,metalness:.15,emissive:'#ffffff',emissiveMap:tape,emissiveIntensity:.35})).rotation.z=Math.PI/2
 const ends=group(drum)
 for(const d of [-1,1]){mesh(ends,new T.CylinderGeometry(R*.98,R*.98,.03,32),'#7c86a0',d*.75,0,0).rotation.z=Math.PI/2;mesh(ends,new T.TorusGeometry(R,.035,6,32),'#e8ecf5',d*.75,0,0).rotation.y=Math.PI/2}
 mesh(ends,new T.TorusGeometry(.34,.045,8,28),'#d42846',.95,0,0).rotation.y=Math.PI/2;for(let k=0;k<3;k++)rod(ends,'#e8ecf5',vec(.95,0,0),vec(.95,.33*Math.cos(k*TAU/3),.33*Math.sin(k*TAU/3)),.028)
 rod(ends,'#e8ecf5',vec(-.95,0,0),vec(.95,0,0),.05);fuse(ends)
 const stand=group(works)
 for(const d of [-1,1])for(const q of [-1,1])rod(stand,'#a9763f',vec(d*.86,0,0),vec(d*.86,-.72,q*.4),.05)
 rod(stand,'#a9763f',vec(-.86,-.34,.68),vec(.86,-.34,.68),.045)
 for(let k=0;k<8;k++)if(k!==5)for(const d of [-1,1])rod(stand,lit('#ffdf8c'),vec(-.656+k*.1875+d*.025,-.36,.68),vec(-.656+k*.1875,-.12,.53),.013)
 fuse(stand)
 // The hairpin he wears in his comb is the one that is missing from the row.
 const pin=group(rig);for(const d of [-1,1])rod(pin,lit('#ffe9a0'),vec(d*.045,-.2,0),vec(d*.045,.16,0),.02);mesh(pin,new T.TorusGeometry(.045,.02,6,12,Math.PI),lit('#ffe9a0'),0,.16,0);fuse(pin)
 const socket=vec(.28,-.24,.62)

 // The runner.
 const singer=group(rig),torso=group(singer,0,.42,0)
 const legs=[-1,1].map(d=>{const o=live(group(singer,d*.13,.36,0));rod(o,'#ffb02e',vec(0,0,0),vec(0,-.34,0),.04);for(const q of [-.5,0,.5])rod(o,'#ffb02e',vec(0,-.34,0),vec(q*.16,-.34,.17),.028);return fuse(o)})
 const neck=live(group(torso,0,.32,.12)),head=live(group(neck,0,.52,.06)),jaw=live(group(head,0,-.05,.17)),wings=[-1,1].map(d=>live(group(torso,d*.33,.2,0))),tail=live(group(torso,0,.24,-.28)),eyes=live(group(head,0,.06,.155))
 ball(torso,'#d63b2a',.4,0,.12,-.02).scale.set(.36,.38,.43);ball(torso,'#ff9c2f',.3,0,.2,.16).scale.set(.31,.33,.28)
 for(let k=0;k<3;k++)mesh(neck,new T.CylinderGeometry(.13+k*.045,.2+k*.05,.24,14),['#ffd257','#ffb52e','#ff8a24'][k],0,.4-k*.16,.02)
 ball(head,'#ffd257',.21);for(let k=0;k<4;k++)ball(head,'#e8203a',.1,0,.22+[.0,.05,.03,-.04][k],.12-k*.09).scale.set(.045,[.1,.14,.13,.09][k],.075)
 for(const d of [-1,1]){ball(head,'#e8203a',.07,d*.05,-.2,.17).scale.set(.045,.1,.045);ball(eyes,lit('#ffffff'),.082,d*.115,0,0);ball(eyes,'#1c1424',.042,d*.125,0,.062)}
 const beak=cone(head,'#ffb02e',.085,.24,0,-.005,.29);beak.rotation.x=Math.PI/2;const lower=cone(jaw,'#f09018',.07,.18,0,0,.1);lower.rotation.x=Math.PI/2
 for(const d of [-1,1]){const o=wings[(d+1)/2];ball(o,'#b32436',.3,d*.03,-.12,-.03).scale.set(.075,.27,.25);for(let k=0;k<3;k++)ball(o,['#ffb52e','#1f8f86','#1c5f9a'][k],.1,d*.05,-.22-k*.06,-.12+k*.1).scale.set(.06,.17,.07)}
 for(let k=0;k<7;k++){const s=(k-3)*.12,h=.95-Math.abs(k-3)*.1;thread(tail,['#12806e','#1b5fae','#2aa894','#6a3fb0'][k%4],[vec(0,-.05,0),vec(s*.7,h*.72,-.2),vec(s*1.3,h,-.55),vec(s*1.7,h*.62,-.88)],.07)}
 for(const o of [torso,neck,head,jaw,...wings,tail,eyes])fuse(live(o))

 // His portrait, for the lantern to show in bulbs.
 const face=canvas(256,256,g=>{
  const blob=(c,x,y,rx,ry=rx,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,r,0,TAU);g.fill()}
  for(let k=0;k<20;k++){g.fillStyle=k%2?'#101a7a':'#5a1690';g.beginPath();g.moveTo(128,128);g.arc(128,128,190,k*TAU/20,(k+1)*TAU/20);g.fill()}
  for(let k=0;k<4;k++)blob(['#14c8a0','#2090ff','#14c8a0','#a050ff'][k],52-k*4,120+k*22,16,56,-.95+k*.28)
  blob('#e8301c',112,212,66,58);blob('#ff8a14',142,190,42,54,-.25);blob('#ffbe20',150,142,33,52,-.12)
  for(const [x,y,r] of [[122,54,16],[144,40,19],[168,46,17]])blob('#ff1438',x,y,r,r*1.35);blob('#ffd83c',150,90,37)
  blob('#ff1438',180,128,12,21);g.fillStyle='#ff7a00';g.beginPath();g.moveTo(178,74);g.lineTo(226,95);g.lineTo(178,112);g.fill()
  blob('#ffffff',160,84,15);blob('#100820',164,84,8)
 });face.colorSpace=T.NoColorSpace
 show.list.forEach(u=>u.face.value=face)
 // The cable to the big lantern, with the current running along it.
 const wire=new T.CatmullRomCurve3([vec(-1.9,1.2,-.5),vec(-1.35,.1,-1.3),vec(-.7,.06,-3.4),vec(0,1.05,-5.1)]),cable=group(scene);mesh(cable,new T.TubeGeometry(wire,30,.035,6),'#15101f')
 const bead=lit('#ffd76a'),beads=Array.from({length:7},()=>ball(cable,bead,.075))
 // When the fuse goes, the sky-light dims as well.
 const suns=scene.children.filter(o=>o.isLight).map(o=>[o,o.intensity]),halo=world.children.find(o=>o.isPoints&&o.material.uniforms?.wave)
 const at=(o,x,y,z)=>o.localToWorld(b.set(x,y,z))
 const thud=()=>{for(const d of [-1,1])sparks.puff(at(hull,d*1.3,.1,.5),{n:16,speed:1.8,color:'#b9a8e8',life:.6,gravity:3})}
 const exhaust=()=>sparks.puff(at(hull,-1.8,.45,.4),{n:9,speed:.9,color:'#8d86b8',life:.7,gravity:-1})
 const zap=(n,color='#ffe9a0')=>sparks.puff(at(rig,.28,-.1,.6),{n,speed:1.8,color,life:.5})
 const list=cues([
  [.35,exhaust],[.65,exhaust],[.85,()=>{sfx('rotorHorn');sfx('throw')}],[1.7,()=>{sfx('land');thud()}],[2.35,()=>sfx('pop')],
  [3.15,()=>{sfx('rotorStep');zap(6)}],[3.55,()=>{sfx('rotorStep');zap(6)}],[RUN,()=>sfx('rotorRun')],[5,()=>zap(9)],[5.5,()=>zap(12)],[6,()=>zap(16)],
  [BANG,()=>{sfx('rotorBang');zap(40,'#ffffff');sparks.puff(at(rig,0,.2,.4),{n:26,speed:1.1,color:'#8f8aa8',life:1.1,gravity:-1.2})}],
  [FIX-.05,()=>{sfx('knock');zap(26)}],[FIX+.35,()=>{sfx('rotorCrow');sfx('fanfare');for(const d of [-1,1])sparks.burst(b.set(.3+d*3.6,7,-6),{shape:'star',scale:1.2,n:80})}],
  [HOME-.1,()=>sfx('throw')],[HOME+.75,()=>{sfx('land');thud()}],[11.75,()=>sfx('rotorHorn')]
 ])
 const winkAt=t=>{const f=t%4.6;return f<.35||f>.55&&f<.95?1:0}
 const DIM=[[0,6]],DIM2=[[0,5]],MAIN=[[0,4],[2.2,7],[4.7,6],[5.4,5],[6,4],[FIX,8],[HOME+.4,4]]
 function rest(){
  list.reset();jeep.position.copy(park);jeep.rotation.set(0,.5,0);jeep.scale.setScalar(1);hull.position.set(0,0,0);hull.rotation.set(0,0,0);hull.scale.setScalar(1);wheels.position.y=0;roof.rotation.x=0
  rig.visible=cable.visible=false;lamps.forEach(s=>{s.material.opacity=0;s.scale.setScalar(1.9)});suns.forEach(([o,n])=>o.intensity=n);halo.visible=true;show.held=false
 }
 rest()
 return {
  id:'rotor',spots:[[-4.75,1.5,-2,.8],[-3.9,1.1,-2.6,.6]],sound:'rotorStart',dur:12.1,still:8.9,look:{at:vec(-1.1,3.1,-1),close:1.22},
  begin(){rest();show.held=true},end:rest,
  step(t,dt){
   const rumble=hold(t,0,.9,.15),out=part(t,.9,1.7),home=part(t,HOME,HOME+.8),air=arc(out)+arc(home),away=smooth(out)*(1-smooth(home))
   const angle=turned(t),run=hold(t,RUN,BANG,.12),rush=part(t,RUN,BANG)*run,dark=hold(t,BANG,FIX+.12,.1),glory=hold(t,FIX+.3,HOME-.5,.25)
   // It clears the crowd in one bound to get to its stage, and in another to get home.
   const bend=.16*(hold(t,.6,1,.15)+hold(t,1.68,2,.1)+hold(t,HOME-.2,HOME+.1,.1)+hold(t,HOME+.78,HOME+1.1,.1))
   jeep.position.copy(park).lerp(spot,away);jeep.position.y=2.5*air;jeep.scale.set(1+bend*.4,1-bend,1+bend*.4)
   jeep.rotation.set(0,.5-.36*away,.3*(Math.sin(out*TAU)-Math.sin(home*TAU)))
   hull.position.y=.02*Math.sin(t*70)*(rumble+rush);hull.rotation.x=.03*Math.sin(t*23)*rush
   // The roof opens, the drum rises, and both are packed away before the hop home.
   const peek=hold(t,11.05,11.8,.14),up=back(part(t,2.3,2.8))*part(t,2.3,2.4)*(1-ease(t,HOME-.5,HOME-.15)),open=back(part(t,2,2.4))*part(t,2,2.1)*(1-ease(t,HOME-.3,HOME))
   roof.rotation.x=-1.85*open-.62*peek-.05*rumble*Math.abs(Math.sin(t*24))
   works.visible=up>.02;rig.visible=works.visible||peek>.02;rig.position.y=lerp(1.1,2.5,up)
   drum.rotation.x=-angle
   // He runs on top; when the fuse goes, the drum takes him along for one lap.
   const lap=-TAU*ease(t,BANG,BANG+.55),dizzy=hold(t,BANG+.5,FIX-.5,.15),idea=hold(t,FIX-.75,FIX-.4,.12),dab=hold(t,FIX-.35,FIX+.1,.13)
   const stride=t<RUN?0:far(Math.min(t,BANG)-RUN)*1.9,hop=Math.abs(Math.sin(stride))*run,notch=arc(part(t,3.05,3.3))+arc(part(t,3.45,3.7)),r=R+.12*hop+.1*notch+.16*arc(part(t,FIX+.25,FIX+.6))
   singer.position.set(0,peek>.02?-.75:r*Math.cos(lap),peek>.02?0:r*Math.sin(lap));singer.rotation.set(lap,Math.sin(t*9)*.5*peek,0);singer.scale.setScalar(peek>.02?.8:.45+.65*clamp(up,0,1))
   legs.forEach((o,i)=>{const s=stride+i*Math.PI;o.rotation.x=.95*Math.sin(s)*run-(i?part(t,3.45,3.7)<1?arc(part(t,3.45,3.7)):0:arc(part(t,3.05,3.3)))*.8;o.position.y=.36+.1*Math.max(0,Math.cos(s))*run})
   torso.position.y=.42-.05*dizzy;torso.rotation.set(.3*rush-.25*glory+.35*dab,0,.12*Math.sin(stride)*run+.12*Math.sin(t*9)*dizzy)
   // Between the first careful steps he turns to see what the lantern does.
   const see=hold(t,3.25,3.5,.08)+hold(t,3.65,3.95,.08)
   neck.rotation.set(-.12*glory+.55*dab,1.1*see,.25*Math.sin(t*8)*dizzy);neck.scale.y=1+.3*glory-.15*dizzy;head.scale.y=1/neck.scale.y;head.rotation.set(-.42*glory+.4*dab,0,.3*idea);jaw.rotation.x=.75*glory+.45*rush
   eyes.scale.set(1+.35*(rush+idea),(1+.35*(rush+idea))*(dizzy&&Math.abs(t-7)<.07?.1:1),1)
   wings.forEach((o,i)=>o.rotation.z=(i?1:-1)*(.12+.5*notch+(.5+.4*Math.sin(t*24+i))*(.4*run+rush)+1.35*glory+.35*glory*Math.sin(t*16)))
   tail.rotation.set(-.16*glory+.3*rush,.2*Math.sin(stride)*run,.12*Math.sin(t*12)*glory)
   // The hairpin leaves his comb, somersaults, and closes the circuit.
   const fly=ease(t,FIX-.4,FIX-.05);pin.visible=works.visible
   head.updateWorldMatrix(true,false);rig.updateWorldMatrix(true,false);rig.worldToLocal(at(head,.1,.3,.02));pin.position.copy(b).lerp(socket,fly);pin.position.y+=.55*arc(fly);pin.position.z+=.4*arc(fly);pin.rotation.set(-.5*fly,0,-.5*(1-fly)+TAU*fly);pin.scale.setScalar(1.25+.5*idea+.7*arc(fly))
   // Bulbs answer the drum and nothing else: when it stops, so do they.
   const glow=Math.max(1-ease(t,.3,1.3),t<BANG?.12*ease(t,1,1.3)+.88*ease(t,3.1,3.2):ease(t,FIX,FIX+.12)),side=Math.max(.1*(1-dark),1-ease(t,.3,1.3),ease(t,FIX+.5,FIX+.9)*1)
   show.play(0,t,MAIN,glow,t<2.2||t>HOME?t*2.2:angle/NOTCH);show.play(1,t,DIM,side,t*2.2);show.play(2,t,DIM2,side,t*2.2)
   show.cheer[0]=show.cheer[1]=Math.max(rush,glory);halo.visible=dark<.5;suns.forEach(([o,n])=>o.intensity=n*(1-.72*dark))
   cable.visible=t>1.7&&t<HOME;beads.forEach((o,k)=>{o.visible=t>3.1&&!(t>BANG&&t<FIX);wire.getPoint((angle*.12+t*.25*glory+k/7)%1,o.position)})
   const flash=t<.8?(t<.18||t>.36&&t<.62?1:0):t>11.7&&t<11.95?1:.4*(1-dark)*away
   lamps.forEach(s=>{s.material.opacity=flash;s.scale.setScalar(1.5+flash)})
   if(dt)list.run(t)
  },
  idle(t){
   // One headlight winks, and the roof lifts a crack as if someone inside cannot wait.
   lamps[1].material.opacity=t?winkAt(t):0;lamps[1].scale.setScalar(1.9)
   const f=t%4.6;roof.rotation.x=t&&f>1.4&&f<2.4?-.26*Math.sin((f-1.4)*Math.PI)*(.7+.3*Math.sin(f*30)):0
  }
 }
}
