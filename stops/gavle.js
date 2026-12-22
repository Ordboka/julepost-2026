import * as T from '../vendor/three.module.min.js'
import {bake} from '../bake.js'

// The landmark answers a tap (its scene is in evenings.js); the secret hides nearby. See quest.js.
export const landmark={id:'jackdaws',said:'True story: one winter the jackdaws nearly ate the whole goat.',clue:'Something enormous is made of straw. The birds have noticed.',dur:9.4,still:4.1}
export const secret={id:'arrow',said:'It happened in 2005: Santa, a gingerbread man and a flaming arrow.',clue:'Why would Santa hide behind the green stall? And who is that with him?'}
export const hide=ambush

window.Carols?.define?.({
 jackdaws:(t,{glide,hiss})=>{for(let k=0;k<11;k++){const s=t+k*.14+Math.random()*.06,f=1150+Math.random()*350;glide(s,f,f*.68,.09,.035,'triangle')}hiss(t,{f:900,to:1800,q:.8,vol:.07,dur:1.5,attack:.5})},
 pecking:(t,{strike,hiss})=>{for(let k=0;k<9;k++){const s=t+k*.13+Math.random()*.05;strike(1500+Math.random()*600,s,.03,'WOOD');hiss(s,{f:3800,q:1.2,vol:.04,dur:.05})}},
 greatbaa:(t,{bleat,strike,hiss})=>{bleat(t,196);bleat(t+.03,147);strike(65,t,.14,'BASS');hiss(t,{f:500,to:1500,q:.6,vol:.12,dur:.9,attack:.1})},
 onstraw:(t,{hiss})=>hiss(t,{f:1500,to:600,q:.8,vol:.06,dur:.1}),
 kindle:(t,{hiss})=>{hiss(t,{f:5200,q:1.4,vol:.08,dur:.12});hiss(t+.12,{f:700,to:1600,q:.6,vol:.12,dur:.5})},
 twang:(t,{glide,hiss})=>{glide(t,190,120,.3,.12,'triangle');hiss(t+.03,{f:900,to:3200,q:1,vol:.12,dur:.6,attack:.1})},
 chomp:(t,{strike,hiss})=>{strike(160,t,.16,'WOOD');for(let k=0;k<5;k++)hiss(t+.03+k*.21,{f:1900-k*120,q:1,vol:.12,dur:.08})},
 gulp:(t,{glide})=>{glide(t,300,120,.16,.13,'sine');glide(t+.17,140,420,.1,.09,'sine')},
 earsteam:(t,{hiss,glide})=>{for(const d of [0,.24])hiss(t+d,{f:4200,to:2400,q:.8,vol:.14,dur:.22});glide(t,900,1500,.4,.03)}
})

const TAU=Math.PI*2,{clamp,lerp}=T.MathUtils
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=k=>k*k*(3-2*k),arc=k=>4*k*(1-k)
const ease=(t,a,b)=>smooth(part(t,a,b)),during=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const back=k=>1+2.7*(k-1)**3+1.7*(k-1)**2
const blink=(t,every=3.4)=>{const k=t%every;return k>.05&&k<.19?.08:1}
const bead=new T.SphereGeometry(1,8,6),round=new T.SphereGeometry(1,20,14)

// ---- Santa and a gingerbread man, neither of them quite genuine, with one arrow and a bad idea.
// The goat has seen it all before.
function ambush({scene,kit,sparks,reduce,sfx,now}){
 const {vec,stage}=kit,{goat}=stage,p=vec(),q=vec(),mouth=vec(),aim=vec(),X=vec(1,0,0),icing='#fff4e6'
 const puppet=(parent=scene,x=0,y=0,z=0)=>{const g=kit.group(parent,x,y,z);g.userData.live=true;return g}
 const blob=(parent,c,x,y,z,a,b=a,d=a)=>{const o=kit.mesh(parent,round,c,x,y,z);o.scale.set(a,b,d);return o}
 // Two round eyes that share a glance.
 function eyes(parent,x,y,z,r){
  const g=puppet(parent,0,y,z),pupils=puppet(g,0,0,r*.6);for(const d of [-1,1]){blob(g,kit.lit('#e8e4da'),d*x,0,0,r,r*1.1,r*.6);blob(pupils,'#1d1626',d*x,0,0,r*.55,r*.6,r*.3)}bake(pupils);bake(g)
  return (open,lx=0,ly=0)=>{g.scale.y=open;pupils.position.x=r*.4*lx;pupils.position.y=r*.4*ly}
 }
 function actor(build){
  const g=puppet(),body=puppet(g),arms=[-1,1].map(d=>puppet(body,d*.27,.72,0)),a={g,body,arms,...build(body,arms)}
  arms.forEach(o=>bake(o));bake(body);return a
 }
 const santa=actor((b,arms)=>{
  for(const d of [-1,1])kit.box(b,'#2a2233',.15,.24,.24,d*.13,.12,.03)
  kit.mesh(b,new T.CylinderGeometry(.2,.37,.66,16),'#cf2436',0,.52,0);kit.disk(b,icing,.38,.09,0,.24,0);kit.disk(b,'#2a2233',.31,.08,0,.5,0);kit.box(b,kit.gold,.13,.11,.05,0,.5,.3)
  blob(b,'#f0bd8f',0,1.06,0,.27);blob(b,'#ee8d6a',0,1.02,.27,.055)
  arms.forEach(o=>{blob(o,'#cf2436',0,-.17,0,.095,.23,.095);blob(o,'#2f7d5b',0,-.39,0,.1)})
  // The beard hangs from two bits of elastic.
  const beard=puppet(b,0,.93,.2);for(const [x,y,r] of [[0,-.08,.17],[-.13,.02,.11],[.13,.02,.11],[0,-.24,.1]])blob(beard,'#fffaf0',x,y,.03,r,r*1.1,r*.7);bake(beard)
  return {beard,look:eyes(b,.1,1.12,.235,.07)}
 })
 const ginger=actor((b,arms)=>{
  const dough='#b56a32'
  for(const d of [-1,1]){blob(b,dough,d*.16,.17,0,.15,.2,.12);kit.mesh(b,new T.TorusGeometry(.1,.02,5,14,Math.PI),icing,d*.16,.1,.1).rotation.z=Math.PI}
  blob(b,dough,0,.55,0,.32,.36,.15);blob(b,dough,0,1.08,0,.34,.32,.16)
  for(const [y,c] of [[.68,'#e8384c'],[.5,'#3fae72'],[.34,'#ffc940']])blob(b,c,0,y,.15,.05)
  kit.thread(b,icing,[-.2,-.1,0,.1,.2].map((x,k)=>vec(x,1.33-.05*(k%2)-Math.abs(x)*.25,.11)),.022);kit.thread(b,icing,[vec(-.12,.96,.155),vec(0,.91,.17),vec(.12,.96,.155)],.018)
  arms.forEach((o,k)=>{blob(o,dough,0,-.16,0,.11,.24,.1);kit.thread(o,icing,[vec(-.09,-.3,.07),vec(0,-.27,.11),vec(.09,-.3,.07)],.018)})
  return {look:eyes(b,.12,1.13,.15,.075)}
 })
 const cast=[santa,ginger],hat=puppet();kit.mesh(hat,new T.ConeGeometry(.27,.46,16),'#cf2436',0,.25,0);kit.mesh(hat,new T.TorusGeometry(.25,.065,8,18),icing,0,.03,0).rotation.x=Math.PI/2;blob(hat,icing,0,.5,0,.09);bake(hat)
 // A bow as big as its owner, and the arrow with a burning rag on its tip.
 const bow=puppet(),rim=[];for(let k=0;k<=12;k++){const a=(k/12-.5)*2.3;rim.push(vec(Math.cos(a)*.62-.4,Math.sin(a)*.74,0))}kit.thread(bow,'#8d5a34',rim,.032);kit.box(bow,'#cf2436',.08,.2,.09,.22,0,0);bake(bow)
 const cord=[0,1].map(()=>{const o=kit.mesh(bow,new T.BoxGeometry(.014,.014,1),icing);o.userData.live=true;return o}),ends=[rim[0],rim[12]],nock=vec()
 const arrow=puppet();kit.rod(arrow,'#e4b878',vec(-.5,0,0),vec(.5,0,0),.022);for(const a of [0,1])kit.box(arrow,'#e8384c',.17,.12,.015,-.42,0,0).rotation.x=a*Math.PI/2;blob(arrow,'#6b3b2a',.5,0,0,.075);bake(arrow)
 const flame=puppet(arrow,.54,0,0);blob(flame,kit.lit('#ff8a24'),0,.1,0,.1,.19,.1);blob(flame,kit.lit('#ffe27a'),0,.06,.035,.06,.11,.075);bake(flame);kit.hot(flame,0,.1,0,1.1)
 const match=puppet(santa.arms[1],0,-.42,0);kit.rod(match,'#e4b878',vec(0,0,0),vec(0,0,.26),.016);blob(match,kit.lit('#ffc04a'),0,.04,.28,.045,.08,.045);bake(match);kit.hot(match,0,.05,.28,.55)
 // What is left of them after the answer: two snowmen with a guilty look.
 const heaps=[0,1].map(()=>{const g=puppet();blob(g,'#f4f9ff',0,.3,0,.44,.36,.42);blob(g,'#f4f9ff',0,.78,0,.33,.31,.31);blob(g,'#f4f9ff',0,1.17,0,.25,.24,.24);kit.mesh(g,new T.ConeGeometry(.045,.24,8),'#f08a34',0,1.14,.32).rotation.x=Math.PI/2;for(const y of [.68,.86])blob(g,'#2a2233',0,y,.3,.035);const look=eyes(g,.09,1.24,.2,.06);bake(g);return {g,look}})
 const nook=[vec(-2.98,0,-3.12),vec(-2.66,0,-2.66)],spot=[vec(-1.3,0,-2),vec(-.2,0,-2.05)],routes=nook.map((a,k)=>new T.CatmullRomCurve3([a,vec(-2.3-.1*k,0,-2.2+.15*k),spot[k]])),SIZE=1.12
 const puff=(x,y,z,o)=>sparks.puff(p.set(x,y,z),o)
 let step=0;const cue=(n,when)=>{if(reduce||step!==n||!when)return false;step++;return true}
 // Peeping round the stall: Santa above, the gingerbread man below.
 function peep(t){
  const out=during((t+1.6)%6.5,.3,.8,4.9,5.2)
  cast.forEach((a,k)=>{a.g.visible=true;a.g.position.copy(nook[k]);a.g.position.x-=.62*(1-out);a.g.rotation.set(0,.35,-.2*out);a.g.scale.set(SIZE,SIZE*(k?.74:1.16),SIZE);a.arms.forEach((o,j)=>o.rotation.set(0,0,(j?1:-1)*.25));a.look(blink(t+k*1.3,2.9),Math.sin(t*1.1+k*2)>0?.9:-.6,.5)})
  santa.beard.position.set(0,.93,.2);santa.beard.rotation.set(0,0,0);match.visible=true;match.scale.setScalar(.9+.15*Math.sin(t*13));hat.visible=true;wear()
  bow.visible=arrow.visible=false;heaps.forEach(h=>h.g.visible=false)
 }
 function wear(){santa.body.updateWorldMatrix(true,false);hat.position.set(0,1.22,-.02);santa.body.localToWorld(hat.position);santa.body.getWorldQuaternion(hat.quaternion);hat.scale.setScalar(SIZE)}
 const act={id:'arrow',spots:[[-2.85,.95,-2.9,.95]],sound:'onstraw',dur:11.4,still:4.72,look:{at:vec(-1.1,3.3,-3.6),close:1.38},
  begin(){stage.held=true;step=0;peep(0)},
  step(t){
   // The goat. It plays dead whenever they look round, and never misses a snack.
   const wake=t<1.2?0:t<2?ease(t,1.2,1.35):t<2.75?0:ease(t,2.75,2.9)*(1-ease(t,11.05,11.3)),gape=during(t,4.55,4.85,4.98,5.04),chew=during(t,5.05,5.15,6,6.1),fizz=during(t,6.35,6.45,7,7.1),hic=arc(part(t,7.1,7.32)),stern=during(t,7.35,7.65,9.1,9.4),wind=during(t,7.75,8.15,8.2,8.28),blow=during(t,8.22,8.32,8.8,9.1),proud=during(t,9.4,9.8,11,11.3)
   const spy=during(t,1.2,1.5,1.95,2.02)+during(t,2.8,3.1,4.5,4.7),jig=Math.sin(t*22)
   goat.body.rotation.z=.05*wind-.06*blow;goat.body.scale.set(1+.03*wind,1+.08*wind-.03*blow,1+.05*wind)
   goat.neck.rotation.set(.03*fizz*jig,0,-.12*spy+.1*gape-.3*stern*(1-wind)+.2*wind-.16*blow+.08*proud+.08*hic);goat.neck.scale.setScalar(1+.12*arc(part(t,6.1,6.45)))
   goat.head.rotation.set(.05*fizz*jig,-.12*chew*Math.sin(t*7),-.38*spy+.3*gape-.45*stern*(1-wind)+.3*wind-.22*blow+.1*proud+.16*hic+.05*chew*Math.sin(t*15))
   goat.jaw.rotation.z=-.75*gape-.3*chew*Math.max(0,Math.sin(t*15))-.7*blow*(.9+.1*jig)-.2*wind-.35*hic;goat.tail.rotation.z=.25*Math.sin(t*16)*(chew+proud);goat.tail.rotation.x=.1*fizz*jig
   const wink=t>9.95&&t<10.2,half=stern*(1-blow)*.45
   goat.look(wake*(wink?.1:chew>.4?.35:(1-half)*(1+.25*fizz+.2*gape)*blink(t+.9,3.7)),.25*spy+.3*stern,-.55*spy-.5*stern+.15*gape)
   goat.snow.visible=t<8.25;goat.root.updateMatrixWorld(true);goat.head.localToWorld(mouth.set(1.02,-.3,0))
   // The two of them: tiptoe, check, light it, let go, cheer, regret.
   const caught=t>8.3,flee=smooth(part(t,9.55,10.75)),check=during(t,2,2.15,2.55,2.7),cheer=during(t,4.35,4.45,4.98,5.04),dread=ease(t,5.05,5.2)*(1-ease(t,8.3,8.35))
   cast.forEach((a,k)=>{
    const f=caught?1-flee:smooth(part(t,.35+k*.12,1.95+k*.08)),moving=f>0&&f<1,pace=f*(caught?11:7)*Math.PI;routes[k].getPointAt(f,a.g.position);routes[k].getTangentAt(clamp(f,.01,.99),q)
    const settle=ease(t,1.85,2.1),pose=k?-.8:.75,walk=Math.atan2(q.x,q.z)*(caught?-1:1);let yaw=lerp(walk,pose,settle)
    yaw=lerp(yaw,k?-2.5:-2.8+TAU,check);if(k)yaw=lerp(yaw,-2.2,dread*(1-during(t,6.5,6.6,7.2,7.4))*.35);else yaw=lerp(yaw,2.4,dread*.4*(1-during(t,6.5,6.6,7.2,7.4)))
    const hop=cheer*Math.abs(Math.sin(t*13+k)),shiver=dread*ease(t,6.4,7.8)*.04*Math.sin(t*48+k*2)
    a.g.position.y=(moving&&!caught?.13*Math.abs(Math.sin(pace)):0)+.35*hop;a.g.position.x+=shiver;a.g.rotation.set(0,yaw,moving?.1*Math.sin(pace):0);a.g.scale.set(SIZE*(1+.06*hop),SIZE*(1-.12*ease(t,7.4,7.9)),SIZE)
    a.look(dread>.5?1.3:check>.4?1:blink(t+k,2.6),dread*(t<7.3&&t>6.5?.9*(k?-1:1):0),dread?.9:.4);a.g.visible=!caught||t>10.8
    const h=heaps[k],s=caught?back(part(t,8.3,8.55))*(1-part(t,10.7,10.85)):0;h.g.visible=s>.01
    if(h.g.visible){h.g.position.copy(a.g.position);h.g.position.y=.16*Math.abs(Math.sin(pace))*(moving?1:0);h.g.rotation.set(0,flee>0?-1.1:.15,(moving?.2*Math.sin(pace):0)+.05*Math.sin(t*46)*during(t,8.95,9.05,9.35,9.45));h.g.scale.set(s*(1+.08*arc(part(t,8.5,8.9))),s,s);h.look(t<8.75?.06:blink(t-8.75,9)*1.2,flee?0:t<9.25?(k?-1:1):.1,.5)}
   })
   const lit=t>3.25,draw=.42*ease(t,3.5,4.05)*(1-part(t,4.2,4.23)),raise=ease(t,2.65,3)
   santa.arms[0].rotation.set(-2.7*cheer,0,-.25);santa.arms[1].rotation.set(-1.5*during(t,2.8,3.1,3.45,3.7)-2.7*cheer,0,.25);match.visible=t<3.7
   ginger.arms[0].rotation.set(-1.9*raise*(1-dread)-.7*cheer,0,-.2);ginger.arms[1].rotation.set(-1.5*raise*(1-dread)-1.2*cheer,0,.2)
   // Elastic has its limits.
   santa.beard.position.y=.93-.16*ease(t,5.05,5.2);santa.beard.rotation.z=.35*ease(t,5.05,5.2)
   bow.visible=t>2.6&&!caught;bow.position.copy(ginger.g.position).add(p.set(-.4,.98,.28));bow.position.y-=.45*dread;aim.copy(mouth).sub(bow.position).normalize();q.set(-.92,.39,.1).normalize().lerp(aim,raise).normalize();bow.quaternion.setFromUnitVectors(X,q);bow.scale.setScalar(Math.max(.01,back(part(t,2.6,2.85))))
   nock.set(-.16-draw,0,0);cord.forEach((o,k)=>{o.position.lerpVectors(ends[k],nock,.5);p.copy(nock);bow.updateWorldMatrix(true,false);o.lookAt(bow.localToWorld(p));o.scale.z=ends[k].distanceTo(nock)})
   const fly=part(t,4.2,5);arrow.visible=t>2.6&&t<5
   if(fly){
    p.copy(bow.position).lerp(mouth,fly);p.y+=1.1*arc(fly);arrow.position.copy(p);q.copy(mouth).sub(bow.position);q.y+=4.4*(1-2*fly)
    arrow.quaternion.setFromUnitVectors(X,q.normalize());arrow.position.addScaledVector(q,-.45*fly)
    if(!reduce&&fly<1)for(let k=0;k<2;k++)puff(p.x,p.y,p.z,{n:1,speed:.3,color:k?'#ff9a3c':'#ffd27a',life:.5,gravity:.6})
   }else{arrow.position.copy(bow.position).addScaledVector(q,.34-draw);arrow.quaternion.copy(bow.quaternion)}
   arrow.scale.setScalar(fly?1.35:1);flame.visible=lit;flame.quaternion.copy(arrow.quaternion).invert();flame.scale.setScalar((1+.18*Math.sin(t*31))*back(part(t,3.25,3.5))+.01)
   // The hat changes owner: the goat has waited years for one.
   if(!caught)wear()
   else{
    const f=part(t,8.32,9.35),off=ease(t,11,11.25);goat.head.localToWorld(p.set(.12,.5,0));hat.position.copy(spot[0]).lerp(p,smooth(f));hat.position.y+=(1-f)*1.4+2.2*arc(f)
    if(f<1)hat.rotation.set(f*TAU*2,0,.3+f*TAU);else{goat.head.getWorldQuaternion(hat.quaternion)}
    const s=f<1?1:1-.3*Math.exp(-(t-9.35)*6)*Math.cos((t-9.35)*24);hat.scale.set(2.05-.4*s,s*1.65,2.05-.4*s).multiplyScalar(lerp(.7,1.12,f)*(1-off)+.001);hat.visible=off<1
   }
   for(let j=0;j<5;j++)if(cue(j,t>.45+j*.31))sfx('onstraw')
   if(cue(5,t>3.2))sfx('kindle')
   if(cue(6,t>4.2))sfx('twang')
   if(cue(7,t>5)){sfx('chomp');puff(mouth.x,mouth.y,mouth.z+.2,{n:26,speed:1.7,color:'#ffb04a',life:.6})}
   if(cue(8,t>6.15))sfx('gulp')
   for(const j of [0,1])if(cue(9+j,t>6.42+j*.26)){if(!j)sfx('earsteam');for(const d of [-1,1]){goat.head.localToWorld(q.set(-.4,.15,d*1.05));for(let k=0;k<22;k++)sparks.spark(q,p.set((Math.random()-.5)*.8+d*-.9,1.6+Math.random()*2,(Math.random()-.5)*.8),'#dfe8f5',now(),.8+Math.random()*.4,-.6,1.8)}}
   if(cue(11,t>7.14)){sfx('pop');puff(mouth.x,mouth.y,mouth.z,{n:24,speed:1,color:'#aab4c8',life:1,gravity:-1})}
   if(cue(12,t>8.25)){
    sfx('greatbaa');sfx('drift',.1)
    for(let k=0;k<110;k++){const a=k/110;q.copy(spot[k%2]).sub(mouth).add(p.set((Math.random()-.5)*2.4,Math.random()*1.4,(Math.random()-.5)*2));sparks.spark(mouth,q.multiplyScalar(1.7+Math.random()*1.3),k%5?'#eaf4ff':'#ffd272',now()+a*.35,.75+Math.random()*.4,2,1.6)}
    for(const s of spot)puff(s.x,.6,s.z,{n:40,speed:2.6,color:'#eaf4ff',life:1})
   }
   stage.roost()
   if(cue(13,t>9.35)){sfx('land');goat.head.localToWorld(q.set(.1,.6,0));sparks.puff(q,{n:16,speed:1.3,color:'#fff0c8'})}
   if(cue(14,t>9.6))sfx('hush')
  },
  end(){stage.held=false;goat.neck.scale.setScalar(1);goat.rest();stage.roost();peep(0)},
  idle(t){peep(t)}
 }
 act.end();return act
}
