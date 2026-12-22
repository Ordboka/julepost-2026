import * as T from '../vendor/three.module.min.js'
import {fuse} from '../scenery.js'

// The landmark answers a tap (its scene is in scenes.js); the secret hides nearby. See quest.js.
export const landmark={id:'grapes',said:'Twelve strokes, twelve grapes. And never start on the quarter bells!',clue:'The clock on the roof is nearly at midnight. Who has the grapes?',dur:12.4,still:9.6}
export const secret={id:'sparrows',said:'For 300 years sparrows got lost in that bronze mouth. All out now!',clue:'That statue has a rumbling tummy. It sounds a lot like tweeting.'}
export const hide=horse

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

// ---------- The twelve grapes ----------
// New Year's Eve: the golden ball slides down the clock tower, four quarter bells ring (far too
// early to eat, but somebody always does), and then it is one grape for each stroke of midnight.
// The market sells silly wigs, and everybody wears one. The clock is a short walk away in truth;
// here it stands on the roof.
export function grapes({kit,world,moving,figure,live,cyl,lights,sparks,sound}){
 const {group,mesh,ball,box,rod,hot,vec,lit}=kit
 window.Carols?.define?.({
  grapeBall:(t,{hiss,glide})=>{glide(t+.35,1250,480,1.15,.035);for(let i=0;i<6;i++)hiss(t+.35+i*.19,{f:2400-i*200,q:2,vol:.03,dur:.05})},
  grapeQuarter:(t,{strike})=>{for(const [f,d] of [[659,0],[523,.13]])strike(f,t+d,.05,[[1,1,.7],[2.76,.4,.4],[5.4,.15,.2]])},
  grapeStroke:(t,{strike})=>strike(262,t,.12,[[.5,.5,1.6],[1,1,1.3],[1.19,.4,1],[2,.3,.8],[2.74,.2,.5]]),
  grapeOops:(t,{glide})=>glide(t,520,290,.3,.05,'triangle'),
  grapeGulp:(t,{glide})=>{glide(t,190,70,.16,.16);glide(t+.13,130,420,.1,.1)},
  grapeHic:(t,{glide})=>glide(t,420,1150,.08,.09,'triangle')
 })
 const FLOOR=.36,Q=1.75,FIRST=4,GAP=.47,LAST=FIRST+11*GAP,GULP=10.05,HIC=11.2,TX=2.32,TY=8.9,TZ=-10.1
 // The clock tower, up among the dormers.
 const stone='#e6cfae',slate='#3b4263'
 box(world,'#b9583f',2.3,2.3,1.6,TX,TY-.2,TZ-.9);box(world,stone,2.6,.2,1.9,TX,TY+.98,TZ-.8);for(const d of [-1,1])box(world,stone,.26,2.2,.2,TX+d*1.05,TY-.15,TZ)
 const flat=o=>{o.rotation.x=Math.PI/2;return o}
 flat(cyl(world,stone,.98,.98,.2,TX,TY,TZ,32));flat(cyl(world,lit('#e8c078'),.84,.84,.22,TX,TY,TZ+.02,32))
 for(const d of [-1,1])rod(world,'#2a2334',vec(TX+d*.42,TY+1.05,TZ-.6),vec(TX+d*.12,TY+2.1,TZ-.6),.045)
 rod(world,'#2a2334',vec(TX,TY+1.05,TZ-.6),vec(TX,TY+2.25,TZ-.6),.035);mesh(world,new T.CylinderGeometry(.3,.75,.3,4).rotateY(Math.PI/4),slate,TX,TY+1.2,TZ-.8)
 const hands=[[.42,.1],[.66,.07]].map(([l,w])=>{const o=live(group(world,TX,TY,TZ+.16));box(o,'#2a2030',w,l,.04,0,l/2-.06,0);return o})
 const drop=live(group(world,TX,TY+1.9,TZ-.35));ball(drop,lit('#ffd25e'),.25);const shine=hot(drop,0,0,.1,1.5);shine.material=shine.material.clone()
 const green=lit('#b8f060'),marks=live(new T.InstancedMesh(new T.SphereGeometry(.105,10,8),green,12));marks.frustumCulled=false;world.add(marks)
 // A low wooden stage, so that they can see the clock (and we can see them).
 box(world,'#8a4b30',5.1,FLOOR-.06,1,.05,FLOOR/2-.03,.3);box(world,'#c98a4e',5.3,.08,1.14,.05,FLOOR-.04,.3)
 // Four friends in the market's finest hair, each with a bowl of grapes.
 const folk=[
  {x:-1.95,coat:'#2f6b8f',skin:'#e7b48a',wig:'#ff4fa3'},{x:-1.02,coat:'#d08a2c',skin:'#c98a5e',wig:'antlers'},
  {x:-.1,coat:'#7b4a92',skin:'#f0c4a0',wig:'#46d06a',s:.7},{x:2.05,coat:'#3c7a5a',skin:'#e7b48a',wig:'rainbow'}
 ].map(({x,coat,skin,wig,s=.84},n)=>{
  const o=live(group(world,x,FLOOR,.35)),head=group(o,0,0,0);figure(o,0,0,{coat,skin,s:1,arms:1,trousers:'#2a2740'}).position.set(0,0,0);o.scale.setScalar(s)
  cyl(o,'#f4ead2',.2,.12,.14,0,.98,.5,14);for(let k=0;k<6;k++)ball(o,green,.065,.1*Math.cos(k*1.1),1.06+(k%2)*.03,.5+.1*Math.sin(k*1.1))
  const top=group(o,0,1.6,-.05)
  if(wig==='antlers'){
   ball(top,'#8a5636',.41,0,-.02,-.02).scale.y=.33
   for(const d of [-1,1]){rod(top,'#e2b06a',vec(d*.16,.25,0),vec(d*.42,.78,0),.055);rod(top,'#e2b06a',vec(d*.29,.5,0),vec(d*.56,.56,0),.045);rod(top,'#e2b06a',vec(d*.36,.66,0),vec(d*.24,.86,0),.045);ball(top,'#8a5636',.1,d*.4,.2,0).scale.y=.06}
  }else for(let k=0;k<26;k++){
   // An afro is balls all the way round, leaving the face free.
   const y=1-k/25*1.25,q=Math.sqrt(1-Math.min(1,y*y)),a=k*2.4,z=Math.cos(a)*q
   if(y<.35&&z>.25)continue
   ball(top,wig==='rainbow'?['#ff5a5a','#ffb03a','#ffe45a','#58d06c','#4fa8ff','#b56cff'][k%6]:wig,.2,Math.sin(a)*q*.42,.12+y*.36,z*.38-.06)
  }
  fuse(top);top.userData.live=true
  const cheeks=[-1,1].map(d=>{const c=ball(head,skin,.1,d*.23,1.31,.2);c.userData.keep=true;return c}),mouth=ball(head,'#6b2230',.07,0,1.27,.33);mouth.userData.keep=true
  const eyes=group(head,0,1.45,.3);for(const d of [-1,1]){ball(eyes,'#fffdf4',.105,d*.135,0,.02);ball(eyes,'#241a2a',.045,d*.125,0,.115)}
  fuse(eyes);eyes.userData.live=true;fuse(o)
  return {o,top,cheeks,mouth,eyes,x,s,n,eager:n===1}
 })
 const snack=live(new T.InstancedMesh(new T.SphereGeometry(.085,10,8),green,5));snack.frustumCulled=false;world.add(snack)
 const place=(m,k,p,s)=>m.setMatrixAt(k,m4.compose(p,q4.identity(),size.setScalar(s)))
 // The eager one eats on the quarters too. Bites are the moments a grape lands in the mouth.
 const strokes=Array.from({length:12},(_,k)=>FIRST+k*GAP),early=[0,1,2,3].map(k=>Q+.12+k*.3)
 const bites=f=>f.eager?[...early,...strokes]:strokes
 const list=cues([
  [0,()=>sound('grapeBall')],...early.map(t=>[t-.12,()=>sound('grapeQuarter')]),[3.05,()=>sound('grapeOops')],
  ...strokes.map((t,k)=>[t,()=>{sound('grapeStroke');sparks.puff(a.set(TX,TY,TZ+.4),{n:10,speed:1.5,color:'#d8ff8a',life:.6,gravity:0});if(k>5)folk.forEach(f=>sparks.puff(a.set(f.x,FLOOR+1.15*f.s,.35+.4*f.s),{n:3,speed:.7,color:'#c8ff7a',life:.45,gravity:4}))}]),
  [GULP,()=>sound('grapeGulp')],
  [GULP+.3,()=>{sound('fanfare');folk.forEach(f=>sparks.puff(a.set(f.x,FLOOR+1.9*f.s,.35),{n:34,speed:2.6,color:['#ffd36a','#ff8ad4','#8affc0','#7cc8ff'][f.n],life:1,gravity:3}));lights.wave(now+1.0,-1.1)
   ;[[-3.3,9.9],[-.4,10],[-1.9,10.5]].forEach(([x,y],k)=>{sound('boom',.35+k*.3);sparks.launch(a.set(x,y,-13),{shape:['ball','star','ball'][k],scale:.85,rise:.35+k*.3,ground:7,n:80})})}],
  [HIC,()=>sound('grapeHic')]
 ])
 let now=0,start=-99
 function draw(t){
  const s=t?t-start:99,on=s<landmark.dur,sunk=on?ease(s,.4,1.55)*(1-ease(s,11.5,12.3)):0
  drop.position.y=TY+1.9-.62*sunk;drop.scale.setScalar(1+.12*Math.sin(t*2.6));shine.material.opacity=.55+.45*sunk
  // Three minutes to twelve for the whole evening, until it matters.
  const wind=on?ease(s,.2,1.6)*(1-ease(s,11.6,12.3)):0
  hands[0].rotation.z=.05*(1-wind);hands[1].rotation.z=.32*(1-wind)
  for(let k=0;k<12;k++){const r=(k+1)/12*TAU,h=on?part(s,strokes[k],strokes[k]+.12)*(1-part(s,11.4+k*.03,11.6+k*.03)):0;place(marks,k,a.set(TX+.88*Math.sin(r),TY+.88*Math.cos(r),TZ+.16),.5+h*1.1+(h>0?1.2*Math.max(0,1-(s-strokes[k])*4):0))}
  marks.instanceMatrix.needsUpdate=true
  folk.forEach(f=>{
   const list=bites(f),eaten=on?list.reduce((n,x)=>n+(s>=x),0):0,last=eaten?s-list[eaten-1]:9,next=on&&eaten<list.length?list[eaten]-s:9
   const full=on&&s<GULP?Math.min(1,eaten/12)*ease(s,Q,Q+.5):on?1-back(part(s,GULP,GULP+.22)):0,haste=full*full
   const munch=on&&eaten&&s<LAST+.5&&!(f.eager&&s>2.95&&s<FIRST)?Math.sin(s*(15+haste*22)+f.n*2):0
   const up=on?ease(s,.1,.5)*(1-ease(s,1.6,2)):0,shock=on?hold(s,2.75,3.85,.18):0,look=on?hold(s,LAST+.3,GULP,.12):0
   const kick=on?Math.max(0,1-last*5):0,cheer=on?hold(s,GULP+.25,HIC+.2,.2):0,hic=f.eager&&on?arc(part(s,HIC,HIC+.3)):0
   const jolt=on?arc(part(s,GULP,GULP+.25)):0
   // Everyone turns to stare at whoever started on the quarters. Then twelve strokes, no mercy.
   const glare=f.eager?0:Math.sign(folk[1].x-f.x)*(.9*shock)
   f.o.rotation.set(-.2*up-.1*jolt,glare+(f.n%2?-.5:.5)*look+.07*Math.sin(t*1.3+f.n*2)*(1-shock),.05*Math.sin(t*(2+haste*20)+f.n)*(.6+haste))
   f.o.position.y=FLOOR+.09*kick*f.s+(cheer*Math.abs(Math.sin(s*9+f.n))*.32)+hic*.25
   const sq=.09*kick-.12*jolt+(f.eager?.1*shock:0);f.o.scale.set(f.s*(1+sq),f.s*(1-sq),f.s*(1+sq))
   f.cheeks.forEach((c,k)=>{const d=k?1:-1,g=.1+.19*Math.max(0,full)+.018*munch*(k?1:-1);c.scale.set(g,g*.92,g*.9);c.position.set(d*(.2+.13*full),1.31-.02*full,.2+.05*full)})
   const open=next<.16?1-next/.16:cheer?.9:hic>0?1:Math.abs(munch)*.25;f.mouth.scale.set(.07+.03*open-.02*full,.018+.085*open,.03);f.mouth.position.z=.335+.07*Math.max(0,full)
   const pop=on?Math.max(ease(s,FIRST+4*GAP,LAST)*(1-ease(s,GULP+.1,GULP+.4)),f.eager?shock:0):0;f.eyes.visible=pop>.02;f.eyes.scale.setScalar(Math.max(.01,pop))
   f.top.position.y=1.6+.05*kick+.05*full+(on?1.15*arc(part(s,GULP+.2,GULP+.85)):0)+hic*.3;f.top.rotation.set(0,on?TAU*ease(s,GULP+.2,GULP+.85):0,.08*munch*full)
   // A grape goes up from the bowl, over the top and in.
   const g=on&&next<.34?1-next/.34:0;f.o.updateMatrix()
   place(snack,f.n,a.set(0,lerp(1.05,1.27,g)+1*arc(g)*.62,lerp(.5,.4,g)+arc(g)*.22).applyMatrix4(f.o.matrix),g>0?1.15:0)
  })
  // One grape was a grape too many. It lands in the neighbour's hair.
  const h=part(s,HIC+.08,HIC+.62),from=folk[1],to=folk[2]
  place(snack,4,a.set(lerp(from.x,to.x,h),lerp(1.27*from.s,2.26*to.s,h)+FLOOR+.9*arc(h),lerp(.7,.4,h)),on&&h>0?1.3*(1-part(s,12.1,12.35)):0)
  snack.instanceMatrix.needsUpdate=true
  if(on&&t)list.run(s)
 }
 moving.push(t=>{now=t;draw(t)})
 return t=>{if(t-start<landmark.dur)return;start=t;list.reset()}
}

// ---------- The bronze horse and the sparrows ----------
// True: the old statue was hollow and its mouth stood open. Sparrows flew in and could not find
// the way out, for some three hundred years, until it was mended and the mouth was sealed.
// Here they are all in there still, tickling, and tonight everybody gets out.
function horse({scene,world,kit,sparks,sfx}){
 const {group,ball,rod,mesh,cone,vec,snow,red,gold,lit}=kit
 window.Carols?.define?.({
  horseClang:(t,{strike,hiss})=>{for(const [f,d] of [[196,0],[247,.05]])strike(f,t+d,.1,[[1,1,1.1],[2.76,.6,.8],[5.4,.3,.4]]);hiss(t,{f:400,to:160,q:.6,vol:.12,dur:.18})},
  sparrowTickle:(t,{glide,strike})=>{for(let i=0;i<9;i++)glide(t+.1+i*.13+(i%3)*.03,2300+(i%4)*260,3100+(i%3)*300,.05,.022);strike(311,t+.95,.05,[[1,1,1.4],[2.76,.5,.9],[5.4,.2,.4]])},
  sparrowFlock:(t,{glide,hiss})=>{hiss(t,{f:900,to:2600,q:.6,vol:.13,dur:.9,attack:.1});for(let i=0;i<26;i++)glide(t+.05+i*.075+Math.random()*.05,2200+Math.random()*1100,3000+Math.random()*900,.05,.02)},
  sparrowOff:(t,{glide,hiss})=>{for(let i=0;i<8;i++){hiss(t+i*.05,{f:1500+i*120,q:1,vol:.05,dur:.05});glide(t+i*.06,2500+Math.random()*700,3300,.05,.018)}},
  sparrowPeck:(t,{strike})=>strike(1240,t,.05,[[1,1,.25],[2.76,.5,.15]]),
  horseHoof:(t,{strike})=>strike(900+Math.random()*180,t,.045,[[1,1,.07],[1.6,.5,.05]]),
  horseNeigh:(t,{ac,fx})=>{
   const o=ac.createOscillator(),w=ac.createOscillator(),d=ac.createGain(),f=ac.createBiquadFilter(),g=ac.createGain()
   o.type='sawtooth';o.frequency.setValueAtTime(620,t);o.frequency.linearRampToValueAtTime(1050,t+.18);o.frequency.exponentialRampToValueAtTime(330,t+1.1)
   w.frequency.value=13;d.gain.value=95;w.connect(d).connect(o.frequency);f.type='bandpass';f.frequency.value=1300;f.Q.value=1.1
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.06);g.gain.setValueAtTime(.045,t+.6);g.gain.exponentialRampToValueAtTime(.0001,t+1.15)
   o.connect(f).connect(g).connect(fx);for(const x of [o,w]){x.start(t);x.stop(t+1.2)}o.onended=()=>g.disconnect()
  }
 })
 const home=vec(-4.9,2.68,-6.6),old=group(scene,home.x,0,home.z)
 // The still statue steps aside for a jointed one of exactly the same shape.
 lift(world,old,p=>Math.abs(p.x)<1.4&&p.y>2.681&&p.y<4.9&&Math.abs(p.z)<.55);old.visible=false
 const metal=new T.MeshStandardMaterial({color:'#3f5a52',roughness:.72}),dull=metal.color.clone(),polished=new T.Color('#a8703a'),ember=new T.Color('#2c1606')
 const root=group(scene,home.x,home.y,home.z),lean=group(root,-.5,0,0),body=group(lean,.5,0,0)
 const tum=group(body,0,.77,0);ball(tum,metal,.4).scale.set(.68,.38,.34)
 // Somebody is moving about in there.
 const bumps=[0,1,2,3].map(()=>ball(tum,metal,.12))
 const legs=[[-.5,-.1,-.14],[-.4,.12,.17],[.42,-.05,-.17],[.56,.25,.14]].map(([x,foot,side])=>{const rest=x>0?.14:-.14,o=group(body,x,.62,rest);rod(o,metal,vec(),vec(foot,-.58,0),.085);return {o,rest,side,front:x>0}})
 const neck=group(body,.5,.87,0);rod(neck,metal,vec(),vec(.32,.65,0),.19);const muzzle=ball(neck,metal,.2,.48,.63,0);muzzle.scale.set(.32,.17,.15)
 const jaw=group(neck,.42,.56,0);ball(jaw,metal,.2,.17,-.02,0).scale.set(.2,.07,.11);const throat=ball(neck,'#5a1220',.1,.6,.55,0)
 const tail=group(body,-.62,.92,0);rod(tail,metal,vec(),vec(-.3,-.6,0),.08)
 const rider=group(body,0,1,0),cyl=(p,c,r,s,h,x,y,z)=>mesh(p,new T.CylinderGeometry(r,s,h,14),c,x,y,z)
 cyl(rider,metal,.19,.25,.75,0,.37,0);ball(rider,metal,.17,.03,.92,0)
 const brim=cyl(rider,metal,.3,.3,.04,.03,1.02,0),arm=group(rider,.1,.52,.15);rod(arm,metal,vec(),vec(.5,.15,.05),.06)
 // Only there while he is awake: ears, bright eyes, a festive blanket and a proper hat.
 const extras=[group(neck),group(tum),group(rider),group(rider,.03,1,0)],[face,rug,dress,hat]=extras
 for(const d of [-1,1]){cone(face,metal,.055,.2,.4,.84,d*.09);ball(face,lit('#fff2c0'),.036,.6,.69,d*.125)}
 for(let k=0;k<4;k++)rod(face,red,vec(-.14+k*.1,.1+k*.17,0),vec(-.2+k*.1,.2+k*.18,0),.085)
 const cloth=mesh(rug,new T.SphereGeometry(1,20,12,0,TAU,0,1.75),red);cloth.scale.set(.4,.41,.37)
 for(const x of [-.25,.25])mesh(rug,new T.TorusGeometry(.355,.028,6,24),gold,x,-.01,0).rotation.y=Math.PI/2
 cone(hat,'#e0304a',.24,.5,0,.27,0).rotation.z=.2;cyl(hat,snow,.26,.26,.11,0,.04,0);ball(hat,snow,.09,-.07,.54,0)
 // The rider gets a face, a scarf and a cape that streams out behind.
 for(const d of [-1,1])ball(dress,lit('#fff2c0'),.028,.18,.95,d*.065)
 const scarf=mesh(dress,new T.TorusGeometry(.17,.055,8,20),'#e0304a',0,.76,0);scarf.rotation.x=Math.PI/2
 const cape=new T.PlaneGeometry(.5,.8,6,6).rotateY(-Math.PI/2),C=cape.attributes.position;for(let k=0;k<C.count;k++){const f=.5-C.getY(k)/.8;C.setXYZ(k,-.2-f*.42,.74-f*.62,C.getZ(k)*(.7+f))}cape.computeVertexNormals()
 mesh(dress,cape,new T.MeshStandardMaterial({color:'#c31c31',side:T.DoubleSide}))
 extras.forEach(o=>fuse(o))
 // Fresh snow has settled on him. It has to go somewhere when he shakes.
 const caps=[group(rider,.03,1.04,0),group(body,-.3,1.05,0),group(neck,.44,.78,0)]
 ball(caps[0],snow,.2).scale.set(.27,.12,.27);ball(caps[1],snow,.2).scale.set(.26,.1,.2);ball(caps[2],snow,.1).scale.set(.15,.06,.11)
 root.traverse(o=>{if(o.isMesh)o.userData.keep=true})
 const flock=sparrows({scene,kit})
 // Once round the tree, starting at the plinth's corner; angle 0 is right in front of it.
 const A0=-2,ground=(k,out)=>out.set(2.45*Math.sin(k),0,-4.6+3.2*Math.cos(k)),heading=k=>{const h=Math.atan2(3.2*Math.sin(k),2.45*Math.cos(k));return h+TAU*Math.round((k-h)/TAU)}
 let strides=0
 const at=(x,y,z)=>root.localToWorld(b.set(x,y,z))
 const list=cues([
  [.95,()=>sparks.puff(at(0,1.3,0),{n:60,speed:2.2,color:'#eef4ff',life:.9,gravity:4})],
  [1.2,()=>sparks.puff(at(-.2,1,0),{n:30,speed:1.8,color:'#eef4ff',life:.8,gravity:4})],
  [1.45,()=>{sfx('pop');sparks.puff(at(0,2.2,0),{n:20,speed:1.4,color:'#ffd98a'})}],
  [1.75,()=>sfx('throw')],
  [2.4,()=>{sfx('horseClang');sparks.puff(at(0,.05,0),{n:46,speed:2.8,color:'#ffcf8a',gravity:5})}],
  [4.45,()=>{sfx('horseNeigh');sfx('sparrowFlock',.1)}],
  [5.6,()=>{sfx('knock');sparks.burst(at(.2,2.6,0),{shape:'star',scale:.9,n:70,palette:sparks.palettes[0]})}],
  [8.15,()=>sfx('throw')],
  [8.95,()=>{sfx('horseClang');sparks.puff(at(0,.05,0),{n:30,speed:1.8,color:'#ffcf8a',gravity:5})}],
  [10.05,()=>{sfx('splat');sfx('sparrowOff',.05);sparks.puff(at(0,2.1,0),{n:50,speed:1.9,color:'#eef4ff',life:.8,gravity:5})}],
  [10.95,()=>sfx('sparrowPeck')],[11.2,()=>sfx('sparrowPeck')]
 ])
 function snowed(k,drop=0){caps.forEach((o,i)=>{o.visible=k>0;o.scale.setScalar(Math.max(.001,k*(i?1:1+drop*.6)));if(!i)o.position.y=1.04+drop*4})}
 function rest(){
  strides=0;list.reset();root.position.copy(home);root.rotation.set(0,0,0);root.scale.setScalar(1);lean.rotation.set(0,0,0);body.position.set(.5,0,0);body.rotation.set(0,0,0)
  for(const o of [neck,tail,rider,arm,hat])o.rotation.set(0,0,0)
  legs.forEach(l=>{l.o.rotation.z=0;l.o.position.z=l.rest});extras.forEach(o=>o.visible=false);brim.visible=true;hat.position.y=1
  metal.color.copy(dull);metal.emissive.setScalar(0);snowed(1);tum.scale.setScalar(1);tum.position.y=.77;bumps.forEach(o=>o.visible=false);muzzle.scale.set(.32,.17,.15);jaw.rotation.z=0;throat.visible=false;flock.draw(99)
 }
 const act={
  id:'sparrows',spots:[[-4.55,4,-6.6,.95]],sound:'sparrowTickle',dur:11.8,still:5.5,look:{at:()=>a.set(lerp(-1.6,-.6,root.position.y<1?1:0),2.2,-3.6),close:1.28},
  begin:rest,end:rest,
  step(t,dt){
   const wake=ease(t,.9,1.5)*(1-ease(t,9.2,9.8)),down=part(t,1.75,2.4),up=part(t,8.15,8.95),floor=smooth(down)*(1-smooth(up))
   const lap=t<5?lerp(A0,0,ease(t,2.45,4.3)):lerp(0,A0+TAU,ease(t,5.95,8.15)),going=hold(t,2.4,4.35,.3)+hold(t,5.95,8.15,.35),wild=t>5?1.35:1
   const rear=hold(t,4.3,5.95,.42),tickle=hold(t,.1,1.75,.2),shake=hold(t,.9,1.5,.15)*Math.sin(t*46)+tickle*Math.sin(t*23)*.45,air=arc(down)+arc(up),step=lap*7.5
   ground(lap,a);root.position.copy(home).lerp(a,floor)
   root.position.y+=1.5*arc(down)+1.9*arc(up)+Math.abs(Math.sin(step))*.16*wild*going
   root.rotation.y=(t<2.4?heading(A0)*smooth(down):t<8.15?heading(lap):lerp(heading(A0+TAU),TAU,smooth(up)))-rear*.3
   // Bend before each leap, squash on each landing.
   const squash=.2*(hold(t,1.35,1.85,.2)+hold(t,2.36,2.75,.12)+hold(t,7.95,8.25,.12)+hold(t,8.9,9.25,.12)),big=1+.5*floor
   root.scale.set(big*(1+squash*.5),big*(1-squash),big*(1+squash*.5))
   lean.rotation.z=.82*rear+.35*(part(t,1.75,1.95)*(1-part(t,1.95,2.4))-up*(1-up)*1.2)+Math.sin(step*2)*.07*wild*going
   body.rotation.x=shake*.1;neck.rotation.set(shake*.3,-.9*hold(t,.95,1.65,.2),Math.sin(step*2+1)*.12*going-.2*air-.5*rear+Math.sin(t*9)*.08*rear+.3*rear)
   // Bumps, then a tummy tight as a drum, then cheeks, then out they all come.
   const stuffed=ease(t,1.5,2.3)*(1-ease(t,4.55,5.5)),jig=1+.06*Math.sin(t*31)*stuffed,gape=hold(t,4.45,6,.14),cheek=hold(t,4.05,4.6,.15)
   bumps.forEach((o,k)=>{const f=tickle*Math.max(0,Math.sin(t*7.5+k*1.9)),x=(k-1.5)*.26;o.visible=f>.05;o.position.set(x,(k%2?.12:-.14)+.05*Math.sin(t*9+k),.26);o.scale.setScalar(.07+.1*f)})
   tum.scale.set(1+.14*stuffed*jig,1+.42*stuffed*jig,1+.42*stuffed*jig);tum.position.y=.77+.03*stuffed
   muzzle.scale.set(.32-.05*cheek,.17+.12*cheek,.15+.13*cheek);jaw.rotation.z=-.75*gape;throat.visible=gape>.1;throat.scale.set(.17,.1*gape,.09)
   legs.forEach((l,k)=>{
    const paw=l.front?rear*(.95+.5*Math.sin(t*13+k*2.4)):-rear*.62
    l.o.position.z=lerp(l.rest,l.side,wake);l.o.rotation.z=Math.sin(step*2+[0,Math.PI,Math.PI*.9,0][k])*.62*wild*going+paw+(l.front?.8:-.8)*air
   })
   tail.rotation.set(Math.sin(t*8)*.35*wake,0,-(.35+.25*wild*going+.3*air)*wake)
   rider.rotation.z=-.12*rear+Math.sin(step*2+2)*.08*going;arm.rotation.z=1.15*rear+Math.sin(t*14)*.25*rear
   // The hat goes up at the top of the pose, and comes straight back down onto his head.
   const toss=part(t,4.85,5.6),capped=part(t,1.42,1.65)*(1-part(t,9.05,9.2))
   extras.forEach(o=>{const k=o===hat?back(capped)*(capped>0):wake;o.visible=k>.02;o.scale.setScalar(Math.max(.02,k))})
   brim.visible=!capped;hat.position.y=1+1.25*arc(toss);hat.rotation.z=TAU*2*smooth(toss)
   metal.color.copy(dull).lerp(polished,wake);metal.emissive.copy(ember).multiplyScalar(wake)
   // Off with the snow at once; one last lump finds him just as he freezes.
   if(t<9.7)snowed(1-part(t,.9,1.3));else{snowed(1,1-part(t,9.7,10.05)**2);if(t<10.05)caps[1].visible=caps[2].visible=false}
   flock.draw(t)
   if(!dt)return
   list.run(t)
   const n=Math.floor((lap-A0)*7.5/Math.PI);if(going>.2&&n>strides){strides=n;sfx('horseHoof');sparks.puff(at(-.3,.05,0),{n:7,speed:1.1,color:'#ffcf8a',life:.6,gravity:3})}
  },
  // At rest one curious sparrow sits on his nose and knocks. Now and then the tummy answers.
  idle(t){
   const f=t%4.2,w=f>2.3&&f<3.3?Math.sin((f-2.3)*Math.PI):0
   bumps.forEach((o,k)=>{const b=w*Math.max(0,Math.sin(t*9+k*1.9));o.visible=b>.05;o.position.set((k-1.5)*.26,k%2?.12:-.14,.26);o.scale.setScalar(.07+.09*b)})
   body.rotation.x=w*.05*Math.sin(t*26);flock.idle(f)
  }
 }
 // The way out is wherever his mouth is at the top of the pose.
 act.step(4.9,0);throat.getWorldPosition(flock.mouth);rest()
 return act
}

// Two dozen round sparrows in three draws: bodies, left wings, right wings. Every place is
// worked out from the age alone. Number 0 is the scout on the horse's nose.
function sparrows({scene,kit}){
 const {group,ball,cone,vec}=kit,N=26,OUT=4.55,STEP=.055,BACK=8.85,GONE=10.05
 const shape=fn=>{const o=group(scene);fn(o);fuse(o);const g=o.children[0];o.removeFromParent();return g}
 const body=shape(o=>{
  ball(o,'#a8683a',.15).scale.set(.18,.15,.15);ball(o,'#f3dfc0',.12,.045,-.04,0).scale.set(.14,.12,.13);ball(o,'#8a4a26',.12,.12,.12,0);ball(o,'#b9b3b0',.09,.125,.175,0).scale.set(.095,.07,.09)
  for(const d of [-1,1]){ball(o,'#fff4e4',.05,.17,.1,d*.075);ball(o,'#1b1420',.026,.205,.14,d*.075)}
  ball(o,'#2a1c20',.04,.215,.06,0);cone(o,'#ffb53a',.04,.1,.27,.115,0).rotation.z=-Math.PI/2;const tail=ball(o,'#6d3f22',.1,-.22,.05,0);tail.scale.set(.13,.025,.06);tail.rotation.z=-.35
 })
 const wing=d=>shape(o=>{ball(o,'#7a4526',.1,-.03,0,d*.12).scale.set(.1,.022,.14);ball(o,'#f3dfc0',.03,.02,.012,d*.11).scale.set(.025,.02,.09)})
 const parts=[body,wing(-1),wing(1)].map(g=>{const m=new T.InstancedMesh(g.geometry,g.material,N);m.frustumCulled=false;m.castShadow=false;scene.add(m);return m})
 // Places to sit, round the horse and rider first, then side by side along the string of lights.
 const seats=[[1.14,1.75,0],[.03,2.18,0],[-.45,1.28,.1],[.45,1.66,.16],[.66,1.72,.21],[.72,1.5,.02],[-.2,1.22,.26],[-.7,.12,.5],[-.35,.12,.52],[.1,.12,.52],[.5,.12,.52],[.8,.12,.4]].map(([x,y,z])=>vec(x-4.9,y+2.68,z-6.6))
 while(seats.length<N){const k=seats.length-12,x=-3.2+k*.5+(k%3)*.09,f=(x+8.6)/17.2;seats.push(vec(x,5.7-1.44*f*(1-f)+.14,-6-2*f))}
 const mouth=vec(),p=vec(),q=vec(),hop=vec(),yaw=new T.Quaternion(),flap=new T.Quaternion(),X=vec(1,0,0)
 const born=i=>i?OUT+i*STEP:1.35,leave=i=>GONE+.02+(i*7%N)*.012
 function at(i,t,out){
  const u=Math.max(0,t-born(i)),seat=seats[i]
  const w=1.25+(i%5)*.07,g=(i?.55:-1.4)+w*u+(i%4)*.12,r=3+(i%3)*.45
  out.set(r*Math.sin(g),3.9+(i%6)*.36+.35*Math.sin(u*3+i),-4.6+(r+.4)*Math.cos(g))
  // Out of the mouth in a fan, then into the big circle round the tree.
  const v=(i*2.4)%TAU;if(i)hop.copy(mouth);else hop.copy(seat);hop.x+=u*(i?2.6:1);hop.y+=u*(1.3+Math.sin(v)*1.1);hop.z+=u*(.5+Math.cos(v)*1.2)
  out.lerp(hop,1-ease(u,.3,1.5))
  const down=ease(t,BACK+(i%9)*.05,BACK+.7+(i%9)*.05);if(down){out.lerp(seat,down);out.y+=arc(down)*.4}
  const f=i?t-leave(i):0;if(f>0){out.x+=Math.sin(v)*2.4*f;out.y+=2.6*f+3*f*f;out.z+=(1+Math.cos(v))*1.2*f}
  return out
 }
 function put(i,pos,turn,tilt,beat,s){
  eu.set(0,turn,tilt,'YXZ');yaw.setFromEuler(eu)
  parts.forEach((m,k)=>{
   q4.copy(yaw);if(k)q4.multiply(flap.setFromAxisAngle(X,(k===1?1:-1)*beat))
   q.copy(pos);if(k)q.add(hop.set(-.02,.05,0).applyQuaternion(yaw).multiplyScalar(s))
   m.setMatrixAt(i,m4.compose(q,q4,size.setScalar(s)))
  })
 }
 const show=()=>parts.forEach(m=>m.instanceMatrix.needsUpdate=true)
 const peck=(t,a)=>arc(part(t,a,a+.2))
 const scout=(nod,y=0,beat=-1.1)=>put(0,p.copy(seats[0]).setY(seats[0].y+y),0,-1.1*nod-.12,beat,1.25)
 return {
  mouth,
  draw(t){
   for(let i=0;i<N;i++){
    const inside=i?t<born(i)||t>GONE+1.5:false
    if(inside){put(i,seats[i],0,0,0,0);continue}
    const sat=t>BACK+.7+(i%9)*.05&&(!i||t<leave(i))
    if(!i&&(t<born(0)||sat)){scout(t<2?Math.max(peck(t,.2),peck(t,.5)):Math.max(peck(t,10.85),peck(t,11.1)),t<2?.12*arc(part(t,.95,1.3)):.15*arc(part(t,10.05,10.3)));continue}
    at(i,t,p)
    // Perched birds look about; flying ones face where they are going.
    if(sat){put(i,p,(i%2?-.7:-2.3)+.5*Math.sin(t*3+i*2),.1*Math.sin(t*11+i),-1.1,1.25);continue}
    at(i,t+.04,q);q.sub(p);const turn=Math.atan2(-q.z,q.x),tilt=clamp(Math.atan2(q.y,Math.hypot(q.x,q.z)),-.7,.9)
    put(i,p,turn,tilt,.95*Math.sin(t*30+i*1.7),1.25*Math.min(1,i?.35+(t-born(i))*4:1))
   }
   show()
  },
  idle(f){scout(Math.max(peck(f,.5),peck(f,.8),peck(f,1.8)),.14*arc(part(f,2.4,2.65))+.1*arc(part(f,2.7,2.9)));show()}
 }
}
