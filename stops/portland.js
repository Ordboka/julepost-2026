import * as T from '../vendor/three.module.min.js'
import {bake} from '../bake.js'

// The landmark answers a tap (its scene is in evenings.js); the secret hides nearby. See quest.js.
export const landmark={id:'nose',said:'Every Christmas since 1959, the stag on the roof gets a red nose.',clue:'Someone up on the roof is still waiting for his Christmas nose.',dur:9,still:5.9}
export const secret={id:'tinypark',said:'True story: the tiniest park had its only tree stolen, then brought back.',clue:'There is a park here just two feet wide. Someone with bigger feet wants its tree.'}
export const hide=park

window.Carols?.define?.({
 tiptoe:(t,{strike,hiss})=>{strike(392+Math.random()*60,t,.045,'WOOD');hiss(t,{f:900,to:350,q:.7,vol:.07,dur:.12})},
 pluck:(t,{glide,strike})=>{glide(t,240,980,.11,.11);strike(1480,t+.1,.05,'WOOD')},
 grumble:(t,{glide})=>[0,.13,.26,.45].forEach((d,k)=>glide(t+d,430-k*35,300-k*20,.1,.05,'triangle')),
 clap:(t,{hiss})=>{for(const d of [0,.24])hiss(t+d,{f:2100,q:1.2,vol:.13,dur:.05})},
 jig:(t,{strike})=>[784,988,1175,988,1319,1175,988,1175,1568].forEach((f,k)=>strike(f,t+k*.13,.05,'BOX')),
 blackout:(t,{glide,hiss})=>{glide(t,190,45,.45,.09,'triangle');for(const d of [0,.09,.22])hiss(t+d,{f:3600,q:2,vol:.05,dur:.04})},
 neon:(t,{glide,hiss,strike})=>{hiss(t,{f:4200,q:2,vol:.07,dur:.06});glide(t+.06,95,190,.5,.06,'triangle');[523,659,784,1047,1319].forEach((f,k)=>strike(f,t+.12+k*.1,.05,'GLASS'))}
})

const TAU=Math.PI*2,{clamp,lerp}=T.MathUtils
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=k=>k*k*(3-2*k),arc=k=>4*k*(1-k)
const ease=(t,a,b)=>smooth(part(t,a,b)),during=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const back=k=>1+2.7*(k-1)**3+1.7*(k-1)**2
const blink=(t,every=3.4)=>{const k=t%every;return k>.05&&k<.19?.08:1}
const bead=new T.SphereGeometry(1,8,6),round=new T.SphereGeometry(1,24,18)
// Small shared craft. `puppet` gives a moving joint, `fairy` a string of lights in one draw.
function craft({scene,kit,sparks,reduce}){
 const p=new T.Vector3(),m=new T.Matrix4(),tone=new T.Color()
 const puppet=(parent=scene,x=0,y=0,z=0)=>{const g=kit.group(parent,x,y,z);g.userData.live=true;return g}
 const blob=(parent,c,x,y,z,a,b=a,d=a)=>{const o=kit.mesh(parent,round,c,x,y,z);o.scale.set(a,b,d);return o}
 function fairy(parent,points,r,colors){
  const o=new T.InstancedMesh(bead,new T.MeshBasicMaterial(),points.length),base=colors.map(c=>new T.Color(c));o.userData.live=true
  points.forEach((q,k)=>{o.setMatrixAt(k,m.makeScale(r,r,r).setPosition(q));o.setColorAt(k,base[k%base.length])});parent.add(o)
  return {o,paint(gain){for(let k=0;k<points.length;k++)o.setColorAt(k,tone.copy(base[k%base.length]).multiplyScalar(gain(k,k/points.length)));o.instanceColor.needsUpdate=true}}
 }
 // Many of one shape, placed by hand every frame.
 function crowd(geo,material,n){
  const o=new T.InstancedMesh(geo,material,n);o.frustumCulled=false;o.userData.live=true;scene.add(o)
  const hideAll=()=>{for(let k=0;k<n;k++)o.setMatrixAt(k,m.makeScale(0,0,0));o.instanceMatrix.needsUpdate=true};hideAll()
  return {n,o,hideAll,put(k,x,y,z,a,b=a,d=a){o.setMatrixAt(k,m.makeScale(a,b,d).setPosition(x,y,z));o.instanceMatrix.needsUpdate=true}}
 }
 // Round white eyes with a pupil that can look about.
 function eyes(parent,x,y,z,r,skin){
  const pair=[-1,1].map(d=>{const g=puppet(parent,d*x,y,z);blob(g,'#fffaf0',0,0,0,r,r,r*.7);const pupil=puppet(g,0,0,r*.5);blob(pupil,'#1d1626',0,0,0,r*.58,r*.62,r*.4);kit.mesh(pupil,bead,kit.lit('#ffffff'),r*.18,r*.24,r*.33).scale.setScalar(r*.17);bake(pupil);bake(g);return {g,pupil}})
  return (open,lx=0,ly=0,cross=0)=>pair.forEach(({g,pupil},k)=>{g.scale.set(1,open,1);pupil.position.x=r*(lx*.34+(k?-1:1)*cross*.38);pupil.position.y=r*ly*.3})
 }
 let step=0
 return {puppet,blob,fairy,crowd,eyes,
  puff(x,y,z,o){sparks.puff(p.set(x,y,z),o)},
  // Events that happen once: `cue(n,when)` is true a single time, in order, never in the calm still.
  rewind(){step=0},cue(n,when){if(reduce||step!==n||!when)return false;step++;return true}}
}

// ---- The smallest park there is: one planter, one tree, a pool for butterflies and a leprechaun
// colony. (Mill Ends Park, dedicated in 1948. In 2013 its tree was stolen and replaced, and the
// next day the stolen one was found beside the new one. Who did it is hereby settled.)
const PX=-.02,PZ=2.5,SOIL=.2
function park(ctx){
 const {scene,kit,camera,reduce,sfx}=ctx,{vec}=kit,c=craft(ctx),{puppet,blob}=c
 // Two young firs of our own, at either side of the planks. Somebody stands behind the first.
 const firs=[[3.55,1.6,3.3],[-2.15,1.6,2.35]].map(([x,z,h])=>{
  const g=puppet(scene,x,0,z);kit.disk(g,'#7d4433',h*.035,h*.2,0,h*.08,0)
  for(let j=0;j<4;j++){const r=h*(.27-j*.052),u=h*(.25+j*.175);kit.mesh(g,new T.ConeGeometry(r,h*.36,9),j%2?'#1a5a4e':'#164a4a',0,u,0).rotation.y=j;kit.mesh(g,new T.ConeGeometry(r*.8,h*.27,9),'#eef5ff',0,u+h*.058,0).rotation.y=j+.3}
  bake(g);return g
 })
 // The whole park, with fence, sign, bench and diving board.
 const lot=puppet(scene,PX,0,PZ)
 kit.disk(lot,'#b9c3d6',.56,.16,0,.08,0);kit.mesh(lot,new T.TorusGeometry(.53,.05,8,32),'#f4f8ff',0,.17,0).rotation.x=Math.PI/2;kit.disk(lot,'#3f7d4a',.5,.04,0,.18,0)
 for(let k=0;k<11;k++){const a=Math.PI*(.5+(k-5)*.13)+Math.PI,x=Math.cos(a)*.47,z=Math.sin(a)*.47;kit.box(lot,'#fff6e6',.045,.2,.03,x,.28,z).rotation.y=-a+Math.PI/2;kit.mesh(lot,new T.ConeGeometry(.032,.05,4),'#fff6e6',x,.4,z)}
 kit.thread(lot,'#fff6e6',Array.from({length:11},(_,k)=>{const a=Math.PI*(1.5+(k-5)*.13);return vec(Math.cos(a)*.47,.3,Math.sin(a)*.47)}),.014)
 kit.disk(lot,'#fff6e6',.125,.03,.25,.205,.27);kit.disk(lot,kit.lit('#58cdf0'),.1,.034,.25,.206,.27);kit.box(lot,'#e0344a',.05,.02,.17,.37,.28,.2).rotation.y=-.7;kit.disk(lot,'#fff6e6',.014,.09,.4,.24,.16)
 kit.disk(lot,'#7d4433',.018,.3,-.4,.32,.12);kit.box(lot,'#7d4433',.25,.17,.03,-.4,.5,.12);kit.mesh(lot,new T.ConeGeometry(.05,.1,3),kit.lit('#ffe08a'),-.4,.505,.13).scale.z=.3
 bake(lot)
 // Its one tree, and the replacement.
 const sprig=()=>{
  const g=puppet();kit.disk(g,'#7d4433',.022,.12,0,.05,0);for(let k=0;k<3;k++){kit.mesh(g,new T.ConeGeometry(.17-k*.042,.22,9),k%2?'#2f9a62':'#23855a',0,.17+k*.12,0).rotation.y=k}
  kit.mesh(g,bead,kit.lit('#ffdf7a'),0,.54,0).scale.setScalar(.035);bake(g)
  const spots=[];for(let k=0;k<13;k++){const f=k/13,a=f*TAU*3.2,r=.165-.125*f;spots.push(vec(Math.sin(a)*r,.12+f*.35,Math.cos(a)*r))}
  kit.hot(g,0,.32,.05,.6)
  return {g,glow:g.children.at(-1),lights:c.fairy(g,spots,.019,['#ffdf7a','#ff5a68','#7dffb4','#7fd4ff'])}
 }
 const tree=sprig(),spare=sprig(),home=vec(PX+.03,SOIL,PZ-.12),beside=vec(PX+.27,SOIL,PZ-.04)
 // Head of the colony: ginger beard, green hat, no patience.
 const lep=puppet(),chest=puppet(lep,0,.12,0),face=puppet(chest,0,.25,0),hat=puppet(face,0,.09,0),coat='#1f9a4a',skin='#ffcda2',ginger='#f0782c'
 for(const d of [-1,1])blob(lep,'#2b1d2a',d*.055,.03,.03,.045,.035,.075),kit.rod(lep,'#fff4df',vec(d*.05,.04,0),vec(d*.05,.14,0),.027)
 kit.mesh(chest,new T.CylinderGeometry(.075,.13,.22,12),coat,0,.09,0);kit.disk(chest,'#4a2a24',.118,.035,0,.05,0);kit.box(chest,'#ffd24a',.055,.05,.02,0,.05,.115)
 blob(face,skin,0,0,0,.105);blob(face,ginger,0,-.065,.035,.1,.1,.085);blob(face,ginger,0,-.13,.055,.055,.07,.05);blob(face,skin,0,-.012,.105,.03);for(const d of [-1,1]){blob(face,ginger,d*.1,-.01,0,.035,.065,.05);blob(face,ginger,d*.043,.075,.09,.03,.012,.015)}
 kit.disk(hat,coat,.155,.022,0,0,0);kit.mesh(hat,new T.CylinderGeometry(.1,.088,.17,14),coat,0,.09,0);kit.disk(hat,'#4a2a24',.092,.04,0,.03,0);kit.box(hat,'#ffd24a',.05,.045,.02,0,.03,.09)
 const wink=c.eyes(face,.042,.03,.088,.03),hands=[-1,1].map(d=>{const g=puppet(chest,d*.085,.17,0);kit.rod(g,coat,vec(),vec(0,-.13,0),.032);blob(g,skin,0,-.15,0,.036);bake(g);return g})
 bake(lep);bake(chest);bake(face);bake(hat)

 // Bigfoot, who is certain that nobody can tell him from a tree.
 const fur='#8c5a3c',dark='#6d422c',pale='#d7a67c'
 const big=puppet(),body=puppet(big,0,.55,0),head=puppet(body,0,1.72,.1),tuft=new T.ConeGeometry(.12,.46,6)
 // Shaggy fur hangs in rings, wider towards the bottom, rather like branches.
 const shag=(p,x,y,z,a,r,len,col)=>{const o=kit.mesh(p,tuft,col,x+Math.sin(a)*r,y,z+Math.cos(a)*r);o.scale.set(1,len,1);o.rotation.set(Math.PI-.2*Math.cos(a),0,.2*Math.sin(a));return o}
 blob(body,fur,0,.62,0,.56,.86,.46);blob(body,fur,0,1.2,.02,.46,.4,.38)
 for(let j=0;j<5;j++)for(let k=0;k<13;k++)shag(body,0,.16+j*.29,0,(k+j%2*.5)*TAU/13,.56-j*.045,1,(k+j)%3?fur:dark)
 blob(head,fur,0,.1,0,.42,.46,.38);blob(head,pale,0,.02,.2,.31,.31,.24);blob(head,pale,0,-.12,.33,.22,.15,.15);blob(head,'#4a2a24',0,.01,.47,.09,.06,.05)
 for(let k=0;k<9;k++)shag(head,0,.32,-.05,k*TAU/9,.3,.7,k%2?fur:dark);for(const d of [-1,0,1]){const o=kit.mesh(head,tuft,dark,d*.09,.62,0);o.rotation.z=-d*.5;o.scale.set(.6,.7,.6)}
 kit.thread(head,'#5b2f28',[vec(-.12,-.13,.46),vec(0,-.19,.49),vec(.12,-.13,.46)],.016)
 // Tiny red earmuffs, a present from his mother.
 kit.mesh(head,new T.TorusGeometry(.45,.03,6,20,Math.PI),'#ffe9c4',0,.12,0);for(const d of [-1,1]){blob(head,'#e0344a',d*.45,.1,0,.11,.17,.17);blob(head,'#ff8b93',d*.53,.1,0,.05,.09,.09)}
 const gaze=c.eyes(head,.13,.12,.4,.095),brows=[-1,1].map(d=>{const g=puppet(head,d*.14,.27,.41);blob(g,dark,0,0,0,.11,.035,.05);bake(g);return g})
 const arms=[-1,1].map(d=>{
  const upper=puppet(body,d*.42,1.3,0),fore=puppet(upper,0,-.52,0);blob(upper,fur,0,-.24,0,.17,.36,.17);blob(fore,fur,0,-.24,0,.15,.36,.15);blob(fore,pale,0,-.6,.02,.13,.16,.1)
  for(let k=0;k<7;k++){shag(upper,0,-.3,0,k*TAU/7,.12,.75,k%2?fur:dark);shag(fore,0,-.36,0,k*TAU/7,.11,.75,k%2?dark:fur)}
  bake(fore);bake(upper);return {upper,fore,d}
 })
 const legs=[-1,1].map(d=>{const g=puppet(big,d*.25,.62,0);blob(g,fur,0,-.24,0,.2,.36,.2);blob(g,pale,0,-.55,.16,.19,.09,.36);for(let k=0;k<5;k++)blob(g,pale,(k-2)*.075,-.53,.49-Math.abs(k-1.6)*.025,.05,.06,.06);bake(g);return g})
 bake(head);bake(body)
 // Footprints several sizes too large.
 const sole=new T.Shape();sole.absellipse(0,-.06,.15,.29,0,TAU);const toes=[-2,-1,0,1,2].map(k=>{const s=new T.Shape();s.absellipse(k*.075,.3-Math.abs(k+.5)*.03,.042,.055,0,TAU);return s})
 const print=new T.ShapeGeometry([sole,...toes],10);print.rotateX(-Math.PI/2);print.rotateY(Math.PI/2)
 const prints=c.crowd(print,new T.MeshBasicMaterial({color:'#e3edff'}),12)
 const STEPS=6,BIG=1.26,A=[1.5,3.15],B=[9.05,10.6],from=3.55,to=.04,at=vec(),grip=vec(),crown=vec(),brim=vec()
 const zed=x=>lerp(1.55,1,ease(x,2.3,3.5)),stand=vec(PX-.2,SOIL,PZ+.2)
 let yaw=0
 function rest(t){
  // Leaning out from behind the fir with an eye on the park, then ducking when it seems wise.
  const k=reduce?1:during(t%6,.6,1.3,4.6,4.9)
  big.position.set(lerp(3.62,3.3,k),-.35,1);big.rotation.set(0,-.1,0);big.scale.setScalar(.92);body.scale.set(1,1,1);body.rotation.set(0,0,.3*k);head.rotation.set(.05,0,.02-.12*k)
  gaze(reduce?1:blink(t),-.7+.5*Math.sin(t*1.3),-.4);brows.forEach(b=>b.position.y=.27);arms.forEach(({upper,fore,d})=>{upper.rotation.set(0,0,d*.1);fore.rotation.set(0,0,0)});legs.forEach(g=>g.rotation.x=0)
  firs[0].rotation.z=.012*Math.sin(t*9)*k
  // And a small green hat comes up for air beside the tree.
  const up=reduce?1:during((t+2.5)%5,.5,.8,3.6,3.8)
  lep.position.set(stand.x,SOIL-.76+.33*up,stand.z);lep.rotation.set(0,.5*Math.sin(t*1.7),0);lep.scale.setScalar(BIG);chest.rotation.set(0,0,0);face.rotation.set(0,0,0);hat.position.y=.09;hat.rotation.set(0,0,0);hands.forEach(g=>g.rotation.set(0,0,0));wink(reduce?1:blink(t,2.1),Math.sin(t*1.7),.4)
  shineOn(tree,t,.25)
 }
 function shineOn({lights,glow},t,k){lights.paint(n=>k*(.75+.5*Math.sin(t*5+n*1.9)));glow.visible=k>.5}
 const act={id:'tinypark',spots:[[PX,.42,PZ,.6],[3.05,1.9,1.4,.8]],sound:'rustle',dur:11.3,still:8.45,look:{at:()=>at.set(.05,1.15,PZ-.4),close:1.95},
  begin(){c.rewind();rest(1.5);yaw=Math.atan2(camera.position.x,camera.position.z-1.5)*.6},
  step(t){
   const leaving=t>6,[a,b]=leaving?B:A,k=part(t,a,b)*STEPS,i=Math.min(STEPS-1,Math.floor(k)),f=k-i,going=t>a&&t<b
   const way=(i+smooth(f))/STEPS,x=leaving?lerp(to,3.62,way):lerp(from,to,way),lift=going?arc(f):0,side=i%2,sneak=during(t,1.2,1.5,3,3.2),off=during(t,8.85,9.1,10.55,10.8)
   // He bends down twice: once to take it, once to put it back.
   const bow=Math.max(during(t,3.25,3.62,3.72,4.1),during(t,7.05,7.5,7.68,8.05)),posing=during(t,4.3,4.5,6.35,6.7),place=during(t,4.02,4.25,4.4,4.6)+during(t,6.45,6.7,6.85,7.15),shy=during(t,5.5,5.6,6.1,6.25),glad=during(t,8,8.2,8.75,8.95)
   const swell=t>4.4&&t<5?Math.sin(part(t,4.4,5)*TAU)*.09:0,hop=glad*Math.abs(Math.sin(t*9)),low=-.35*(1-ease(t,1.2,1.6)+ease(t,10.1,10.6))
   big.position.set(x,lift*.16+low+hop*.14,zed(x));big.scale.setScalar(lerp(.92,1,ease(t,1.2,1.6)-ease(t,10.1,10.6)))
   big.rotation.y=lerp(yaw,-1,sneak)*(1-off)+1*off-.1*(1-ease(t,1.2,1.5))
   body.rotation.set(.24*Math.max(sneak,off)+.78*bow,0,(side?1:-1)*.07*lift+.07*glad*Math.sin(t*9));body.scale.set(1-swell*.7,1+swell+.03*lift,1-swell*.7)
   head.rotation.set(-.12*sneak-.2*bow,sneak*.4-off*.35,.12*shy)
   legs.forEach((g,j)=>g.rotation.x=going?(j===side?-.95*lift:.35*(f-.5)):0)
   gaze(posing>.5&&!shy?1.25:blink(t,2.3),shy?0:posing>.5?-.9:sneak?-.8:0,shy?.5:bow>.3||posing>.5?-1:-.5);brows.forEach(g=>g.position.y=.27+.08*Math.max(posing,glad))
   arms.forEach(({upper,fore,d})=>{
    const works=d>0?1:0,wide=1.2+.03*Math.sin(t*2)
    upper.rotation.set(-.75*sneak-bow*(works?.78:-.35),0,d*(.12+(wide-.12)*posing*(1-place*works)+works*2.55*place+glad*(1.9+.3*Math.sin(t*12))-works*.45*bow))
    fore.rotation.set(-1.5*sneak-1.35*works*during(t,3.75,4.05,4.1,4.25)-.7*off,0,d*(.22*posing+.55*works*place))
   })
   for(let j=0;j<prints.n;j++){
    const out=j>=STEPS,m=out?j-STEPS:j,[s,e]=out?B:A,when=s+(m+.85)*(e-s)/STEPS,px=out?lerp(to,3.2,(m+1)/STEPS):lerp(3.3,to,(m+1)/STEPS),size=t<when?0:1.1*back(part(t,when,when+.12))*(1-ease(t,10.7,11.1))
    prints.put(j,px,.062,zed(px)+(m%2?-.2:.2),size,1,size)
   }
   // The tree: planted, pinched, worn as a hat, and returned with apologies.
   big.updateWorldMatrix(true,true);arms[1].fore.localToWorld(grip.set(0,-.68,.1));grip.y-=.46;head.localToWorld(crown.set(0,.5,0))
   const loose=t>3.66&&t<7.6,worn=ease(t,4.12,4.36)*(1-ease(t,6.72,6.98)),down=ease(t,7.4,7.6),away=ease(t,10.35,10.65)
   if(loose)at.copy(grip).lerp(crown,worn).lerp(beside,down);else at.copy(t<7?home:beside).lerp(brim.set(stand.x+.16,SOIL+.1,stand.z),away)
   tree.g.position.copy(at);tree.g.position.y+=.14*arc(ease(t,3.6,3.72))-away*ease(t,10.65,10.95)*.8;tree.g.rotation.z=loose?.16*Math.sin(t*7)*(1-worn)*(1-down)+head.rotation.z:t>7.5?-.16+.2*Math.sin((t-7.6)*22)*(1-part(t,7.6,8.1)):0;tree.g.scale.setScalar(1)
   // The replacement comes out of the hat, where else.
   const grown=part(t,5.95,6.4);spare.g.visible=t>5.95;if(spare.g.visible){spare.g.position.set(stand.x,SOIL+.76,stand.z).lerp(home,smooth(grown));spare.g.position.y+=.3*arc(grown);spare.g.scale.setScalar(Math.max(.05,back(part(t,5.95,6.5))));spare.g.rotation.z=(1-grown)*2}
   const party=during(t,7.75,7.95,10.2,10.7);shineOn(tree,t,Math.max(.25,.95*during(t,1.3,1.4,10.6,10.9)+.6*party));shineOn(spare,t,t>6.5?.95*(1-ease(t,10.6,11.1))+.25+.35*party:.25)
   // The leprechaun: out, clap, bow. Then the outrage.
   const out=ease(t,.2,.5)*(1-ease(t,10.65,10.95)),leap=.34*arc(part(t,.2,.75)),fright=arc(part(t,3.85,4.2)),fury=during(t,4.5,4.6,5.35,5.5),jump=fury*Math.abs(Math.sin(t*13))*.1+fright*.24+arc(part(t,7.58,7.85))*.16,dance=during(t,8,8.1,9,9.1),nod=during(t,1.75,1.95,2.3,2.5),peer=during(t,4.5,4.75,5.4,5.55),dig=during(t,5.75,5.9,6.1,6.3),wave=during(t,9.1,9.3,10,10.3)
   const back2=2.75*during(t,3.95,4.12,5.45,5.6),see=during(t,7.6,7.75,7.95,8.05)
   lep.position.set(stand.x,lerp(SOIL-.8,SOIL,out)+leap+jump+dance*Math.abs(Math.sin(t*11))*.13,stand.z);lep.rotation.set(0,back2+.9*see+dance*Math.sin(t*5.5)*1.2+.5*wave,.18*dance*Math.sin(t*11))
   const squash=.12*Math.sin(part(t,.72,1)*Math.PI)+.1*fright;lep.scale.set(1+squash,1-squash+.2*fright,1+squash).multiplyScalar(BIG)
   chest.rotation.set(.75*nod,0,0);face.rotation.set(-.55*peer+.35*dig,(t>4.12&&t<4.5?.8*Math.sin((t-4.12)*17):0)+.4*see*Math.sin(t*22),0)
   hat.position.y=.09+.26*fright+.3*dig;hat.rotation.set(0,0,.9*fright+2.4*dig);const clap=during(t,.95,1.05,1.4,1.5),beat=.5+.5*Math.cos((t-1.1)*TAU/.24)
   hands.forEach((g,j)=>{const d=j?1:-1;g.rotation.set(-1.45*clap-.2*nod,0,d*(.15-.5*clap*beat+1*fright+2.5*dig+fury*(j?2.6+.5*Math.sin(t*26):.9)+2.4*dance+(j?wave*(2.4+.5*Math.sin(t*13)):0)))})
   wink(fright>.2?1.35:nod>.5?.1:blink(t,1.9),t>5.5&&t<5.8?0:.2,peer?1:0)
   firs[0].rotation.z=.06*Math.sin(t*26)*(during(t,1.2,1.3,1.6,1.9)+during(t,10.4,10.5,10.9,11.2))
   if(c.cue(0,t>.2)){c.puff(stand.x,SOIL+.1,stand.z,{n:16,speed:.8,color:'#dcecff'});sfx('pluck')}
   if(c.cue(1,t>1.08))sfx('clap')
   if(c.cue(2,t>1.36))sfx('twinkle')
   let n=3
   for(let j=0;j<STEPS;j++)if(c.cue(n++,t>A[0]+(j+.85)*(A[1]-A[0])/STEPS))sfx('tiptoe')
   if(c.cue(n++,t>3.66)){sfx('pluck');c.puff(home.x,SOIL+.1,home.z,{n:22,speed:1,color:'#dcecff'})}
   if(c.cue(n++,t>4.5))sfx('grumble')
   if(c.cue(n++,t>5.05))sfx('grumble')
   if(c.cue(n++,t>6.35)){sfx('pluck');c.puff(home.x,SOIL+.3,home.z,{n:20,speed:1,color:'#ffd97a',gravity:2})}
   if(c.cue(n++,t>7.6)){sfx('tiptoe');c.puff(beside.x,SOIL+.1,beside.z,{n:18,speed:.8,color:'#dcecff'})}
   if(c.cue(n++,t>8)){sfx('jig');c.puff(PX+.15,SOIL+.75,PZ,{n:44,speed:1.6,color:'#ffd97a',gravity:2})}
   for(let j=0;j<STEPS;j++)if(c.cue(n++,t>B[0]+(j+.85)*(B[1]-B[0])/STEPS))sfx('tiptoe')
   if(c.cue(n++,t>10.7)){sfx('rustle');c.puff(stand.x,SOIL+.1,stand.z,{n:16,speed:.8,color:'#dcecff'})}
  },
  end(){spare.g.visible=false;prints.hideAll();tree.g.position.copy(home);tree.g.rotation.z=0;firs[0].rotation.z=0;rest(0)},
  idle:rest
 }
 act.end();return act
}
