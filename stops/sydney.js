import * as T from '../vendor/three.module.min.js'
import {fuse} from '../scenery.js'

// The landmark answers a tap (its scene is in scenes.js); the secret hides nearby. See quest.js.
export const landmark={id:'oneball',said:'True! A Dane cut all those sails from one and the same ball.',clue:'The white sails are a jigsaw puzzle. The choir knows how it goes.',dur:9.8,still:4.4}
export const secret={id:'binbirds',said:'They really do teach each other. The bin chicken was already in.',clue:'Somebody put bricks on the bins. A yellow crest took that as an invitation.'}
export const hide=bins

const TAU=Math.PI*2,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t)
const back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2,hold=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
// A wobble that starts hard at `from` and rings out.
const ring=(t,from,speed=16,fade=4)=>t<from?0:Math.sin((t-from)*speed)*Math.exp((from-t)*fade)
const chance=k=>{const s=Math.sin(k*127.1+3.7)*43758.5;return s-Math.floor(s)}
// A value that moves to each new [when, what] in turn.
const follow=(t,keys,quick=.18)=>{let v=keys[0][1];for(let k=1;k<keys.length;k++)v=lerp(v,keys[k][1],ease(t,keys[k][0],keys[k][0]+quick));return v}
// Hops from place to place. Each key is [take-off, landing, x, y, z, height of the hop].
function hop(o,t,keys){
 let [,,x,y,z]=keys[0],air=0,thud=0
 for(let k=1;k<keys.length;k++){const [a,b,X,Y,Z,h]=keys[k],f=part(t,a,b),e=smooth(f);x=lerp(x,X,e);y=lerp(y,Y,e)+h*arc(f);z=lerp(z,Z,e);air+=arc(f);thud+=ring(t,b,17,7)}
 o.position.set(x,y,z);return .14*air-.2*thud
}
// Beats that happen once: sounds and sparks. Calm mode holds a single picture and skips them.
function cues(...list){let n=0;return {reset(){n=0},run(age,dt){while(dt&&n<list.length&&age>=list[n][0])list[n++][1]()}}}

// ---------- the quay: three bins, two cockatoos and a locksmith's nightmare ----------
// The parrots of this city learned to open wheelie bins and copy each other, suburb by suburb. The
// people answer with bricks, bottles and shoes, and copy each other too. The ibis is the "bin chicken".
function bins({scene,kit,guide,sparks,sfx}){
 const {mesh,ball,box,cone,rod,thread,vec,lit}=kit
 const live=(p,x=0,y=0,z=0)=>{const o=kit.group(p,x,y,z);o.userData.live=true;return o}
 // One moving part: draw into it, and it becomes a single mesh.
 const piece=(p,x,y,z,draw)=>{const o=live(p,x,y,z);draw(o);return fuse(o)}
 const cyl=(p,c,top,bottom,h,x=0,y=0,z=0,n=14)=>mesh(p,new T.CylinderGeometry(top,bottom,h,n),c,x,y,z)
 const egg=(p,c,x,y,z,a,b,d)=>{const o=ball(p,c,1,x,y,z);o.scale.set(a,b,d);return o}
 window.Carols?.define?.({
  binSqueak:(t,{glide})=>{glide(t,700,1250,.09,.03,'triangle');glide(t+.12,1100,820,.12,.025,'triangle')},
  // A cockatoo is not a songbird.
  binSquawk:(t,{glide,hiss})=>{hiss(t,{f:2100,to:1500,q:3,vol:.13,dur:.34});glide(t,1250,1750,.1,.035,'sawtooth');glide(t+.1,1750,900,.26,.035,'sawtooth')},
  binBrick:(t,{strike,hiss})=>{strike(165,t,.16,[[1,1,.12],[2.3,.5,.07]]);strike(120,t+.17,.08,[[1,1,.1]]);hiss(t,{f:900,to:250,q:.6,vol:.12,dur:.14})},
  binLid:(t,{strike,hiss})=>{strike(130,t,.17,[[1,1,.16],[1.7,.6,.12]]);strike(330,t+.02,.05,'WOOD');hiss(t,{f:700,to:200,q:.6,vol:.12,dur:.16})},
  binClatter:(t,{strike})=>[196,523,294,880,220,659,165].forEach((f,k)=>strike(f,t+k*.085+.03*(k%2),.08,k%2?'GLASS':'WOOD')),
  binHonk:(t,{glide})=>[0,.24].forEach(d=>{glide(t+d,240,185,.17,.09,'sawtooth');glide(t+d,120,95,.17,.09,'triangle')}),
  binJig:(t,{strike,hz})=>[67,67,74,71,67,71,74,79].forEach((n,k)=>{strike(hz(n),t+k*.15,.075,'BOX');if(k%2===0)strike(hz(n-24),t+k*.15,.07,'BASS')})
 })
 const X=[2.12,3.05,3.98],Z=3.15,DECK=.24,TOP=1.27,WHITE='#fffaf0',YELLOW='#ffd22e',DARK='#2b2b38'

 // The bins. Each lid hinges at the back.
 const body='#2f5a50',tub=o=>{
  const g=new T.BoxGeometry(.78,.94,.74),p=g.attributes.position;for(let k=0;k<p.count;k++)if(p.getY(k)<0){p.setX(k,p.getX(k)*.8);p.setZ(k,p.getZ(k)*.8)}
  g.computeVertexNormals();mesh(o,g,body,0,.51,0);box(o,'#3b6d61',.84,.09,.8,0,.93,0);box(o,'#141c22',.7,.02,.66,0,.98,0)
  for(const d of [-1,1]){const w=cyl(o,DARK,.13,.13,.09,d*.33,.13,-.32);w.rotation.z=Math.PI/2;box(o,'#264a42',.05,.6,.03,d*.2,.5,.34).rotation.x=.08}
  box(o,'#f7f0e2',.24,.2,.02,0,.62,.355).rotation.x=.08
 }
 const tubs=X.map(x=>piece(scene,x,DECK,Z,tub))
 const lids=X.map((x,k)=>piece(scene,x,DECK+.99,Z-.38,o=>{const c=['#d3283b','#f0b92f','#d3283b'][k];box(o,c,.88,.07,.86,0,.02,.41);box(o,c,.7,.05,.66,0,.06,.4);box(o,DARK,.6,.06,.08,0,0,-.03);box(o,c,.3,.05,.1,0,0,.87)}))
 // What the neighbours tried, each a little more desperate than the last. {o, from, to, out, home}: where it
 // rests, where it lands, when it is thrown off and when it comes back.
 const brick=o=>{box(o,'#b8563f',.36,.15,.2);for(const d of [-1,1])box(o,'#8f3d2e',.07,.02,.09,d*.09,.075,0)}
 const bottle=o=>{cyl(o,'#7fd0ea',.085,.085,.27);cone(o,'#7fd0ea',.085,.1,0,.18,0);cyl(o,'#f7f0e2',.035,.035,.05,0,.235,0);cyl(o,'#3f7fd0',.088,.088,.09)}
 const shoe=o=>{egg(o,'#f28a2e',0,.03,.06,.1,.09,.2);cyl(o,'#f28a2e',.085,.09,.14,0,.09,-.07);box(o,'#fff6e6',.17,.045,.4,0,-.045,.03);for(let k=0;k<3;k++)box(o,'#fff6e6',.1,.015,.02,0,.12-k*.012,.03+k*.05)}
 const gnome=o=>{cyl(o,'#3a6fb5',.1,.15,.24,0,.12,0);ball(o,'#f2b891',.1,0,.3,.01);egg(o,'#fff6e6',0,.22,.07,.1,.12,.06);cone(o,'#d3283b',.12,.3,0,.48,0);ball(o,'#e98d72',.028,0,.3,.11);for(const d of [-1,1])ball(o,DARK,.014,d*.04,.335,.095)}
 const padlock=o=>{box(o,'#ffc23e',.26,.22,.1,0,-.04,0);mesh(o,new T.TorusGeometry(.085,.025,6,14,Math.PI),'#cfd6e2',0,.07,0);ball(o,DARK,.03,0,-.02,.05);box(o,DARK,.02,.08,.02,0,-.07,.05)}
 const stuff=[
  [brick,[X[0]+.12,TOP+.13,Z+.1],[X[0]-.1,DECK+.08,Z+.86],1.68,9.75],
  [brick,[X[1]-.17,TOP+.13,Z+.1],[X[1]-.28,DECK+.08,Z+.9],3.72,9.65],
  [bottle,[X[1]+.12,TOP+.19,Z+.16],[X[1]+.2,DECK+.09,Z+.95],3.78,9.55],
  [shoe,[X[1]+.29,TOP+.13,Z-.03],[X[1]+.55,DECK+.08,Z+.7],3.84,9.45],
  [brick,[X[2]-.16,TOP+.13,Z+.02],[X[2]-.5,DECK+.08,Z+1.05],6.62,9.35],
  [brick,[X[2]+.18,TOP+.13,Z+.02],[X[2]+.42,DECK+.08,Z+.95],6.66,9.25],
  [brick,[X[2],TOP+.28,Z],[X[2]-.05,DECK+.08,Z+.8],6.7,9.2],
  [gnome,[X[2],TOP+.36,Z],[X[1]+.52,DECK,Z+1.3],6.74,9.3],
  [padlock,[X[2],TOP-.12,Z+.5],[X[2]+.2,DECK+.05,Z+1.3],6.6,9.4]
 ].map(([draw,from,to,out,home],k)=>({o:piece(scene,...from,draw),from,to,out,home,flat:draw===bottle||draw===padlock,turn:draw===gnome?0:(k%3-1)*.35}))
 // A chain that fastens nothing at all, and the last of the fairy lights.
 const chain=piece(scene,X[2],DECK,Z,o=>{for(const d of [-1,1])for(let k=0;k<12;k++){const f=k/11,l=mesh(o,new T.TorusGeometry(.05,.019,6,10),'#aab4c6',d*(-.37+f*.7),.8-.46*f,.4-.035*f);l.scale.x=1.35;l.rotation.set(k%2?1:0,0,d*-.58)}for(let k=0;k<8;k++)ball(o,lit(['#ffcf6a','#ff6a5e','#7fe0c0'][k%3]),.032,-.36+k*.103,.9-.1*Math.sin(k/7*Math.PI),.43)})
 // At rest, everything that stands still is a single copy.
 const props=[...tubs,...lids,...stuff.map(s=>s.o),chain],calm=live(scene)
 for(const o of props){const c=o.clone();c.traverse(q=>{q.userData={}});calm.add(c)}
 fuse(calm)
 const act=on=>{calm.visible=!on;for(const o of props)o.visible=on}

 // Cockatoos: white, loud, and a yellow crest that says what they are thinking.
 function cockatoo(){
  const o=live(scene);o.scale.setScalar(1.08);o.rotation.order='YXZ'
  piece(o,0,0,0,q=>{
   egg(q,WHITE,0,.3,0,.18,.26,.17);const tail=egg(q,'#f3ecdf',0,.12,-.2,.1,.22,.04);tail.rotation.x=.7
   for(const d of [-1,1]){rod(q,'#6d6f7d',vec(d*.08,.1,.02),vec(d*.09,.02,.04),.028);egg(q,'#6d6f7d',d*.09,.02,.08,.045,.02,.075)}
  })
  const head=live(o,0,.56,.02);head.rotation.order='YXZ'
  piece(head,0,0,0,q=>{
   egg(q,WHITE,0,.02,0,.17,.165,.165)
   egg(q,'#3a3a46',0,.02,.17,.062,.075,.08);const tip=cone(q,'#3a3a46',.045,.12,0,-.055,.215);tip.rotation.x=Math.PI-.25
   for(const d of [-1,1]){egg(q,'#ffe98f',d*.12,-.04,.08,.045,.04,.04);egg(q,'#dfe3ea',d*.095,.055,.118,.045,.045,.03);ball(q,'#15131f',.031,d*.1,.056,.14);ball(q,lit('#ffffff'),.01,d*.092,.07,.168)}
  })
  const crest=piece(head,0,.13,-.02,q=>{for(let k=0;k<5;k++){const a=(k-2)*.36,f=egg(q,YELLOW,Math.sin(a)*.17,Math.cos(a)*.17,-.02*Math.abs(k-2),.042,.18,.022);f.rotation.z=-a}})
  const wings=[-1,1].map(d=>piece(o,d*.15,.44,0,q=>{egg(q,'#fdf5e8',d*.035,-.16,-.02,.05,.2,.13)}))
  // The loot: a prawn, because it is Christmas dinner here.
  const prawn=piece(head,0,-.05,.25,q=>{const m=mesh(q,new T.TorusGeometry(.085,.034,7,12,4),'#ff8a5e');m.rotation.z=-.4;for(const d of [-1,1])egg(q,'#ff6a4a',.03+d*.03,-.1,0,.02,.045,.012);for(let k=0;k<3;k++)ball(q,'#ffd0b0',.03,.085*Math.cos(k*1.1),.085*Math.sin(k*1.1),.015)})
  return {o,head,crest,wings,prawn}
 }
 const teacher=cockatoo(),pupil=cockatoo(),pair=[teacher,pupil]
 // mood 0 to 1 raises the crest; flap opens the wings.
 function show(b,{squash=0,yaw=0,lean=0,nod=0,look=0,tilt=0,mood=0,flap=0}){
  b.o.scale.set(1.08*(1-squash*.5),1.08*(1+squash),1.08*(1-squash*.5));b.o.rotation.set(lean,yaw,0)
  b.head.rotation.set(nod,look,tilt);b.crest.rotation.x=lerp(-1.25,.05,mood);b.crest.scale.setScalar(lerp(.72,1.12,mood))
  b.wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*flap)
 }
 // The ibis: bald, black, dignified, and somehow already inside.
 const ibis=live(scene,X[2],0,Z-.02);ibis.scale.setScalar(1.1);ibis.rotation.order='YXZ'
 piece(ibis,0,0,0,o=>{egg(o,WHITE,0,.2,-.04,.25,.32,.24);for(const d of [-1,1])egg(o,'#f1eadf',d*.23,.2,-.05,.06,.25,.17);egg(o,DARK,0,.1,-.27,.16,.16,.09);thread(o,DARK,[vec(0,.4,.06),vec(0,.56,.16),vec(0,.72,.1),vec(0,.86,.1)],.062)})
 const face=live(ibis,0,.9,.1);face.rotation.order='YXZ'
 piece(face,0,0,0,o=>{
  egg(o,DARK,0,0,0,.115,.115,.135);thread(o,'#1f1f2a',[vec(0,-.02,.1),vec(0,-.04,.28),vec(0,-.11,.42),vec(0,-.22,.52)],.034)
  for(const d of [-1,1]){ball(o,WHITE,.036,d*.085,.035,.075);ball(o,'#15131f',.02,d*.1,.037,.1)}
  cone(o,'#d3283b',.13,.27,0,.2,-.02).rotation.z=-.2;cyl(o,'#fff6e6',.135,.14,.07,0,.09,-.01);ball(o,'#fff6e6',.055,.05,.33,-.02)
 })
 // A napkin says this was planned.
 const napkin=piece(ibis,0,.42,.17,o=>{const s=new T.Shape();s.moveTo(-.15,.05);s.lineTo(.15,.05);s.lineTo(0,-.26);const m=mesh(o,new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),'#e2384a',0,0,.05);m.rotation.x=-.12;for(let k=0;k<3;k++)ball(o,'#fff6e6',.018,(k-1)*.07,k===1?-.08:0,.085)})

 // Dinner flies when a lid goes up.
 const COLORS=['#ff8a5e','#ffd25e','#e2384a','#5ec9a8','#fff6e6','#5b8fe0'],THROWS=[[2.62,0],[4.2,1],[6.62,2]],EACH=12
 const scraps=new T.InstancedMesh(new T.BoxGeometry(1,.18,.7),new T.MeshStandardMaterial({color:'#ffffff',roughness:.6}),THROWS.length*EACH),dummy=new T.Object3D(),shade=new T.Color()
 scraps.frustumCulled=false;scraps.userData.live=true;scene.add(scraps);for(let k=0;k<scraps.count;k++)scraps.setColorAt(k,shade.set(COLORS[k%6]))
 function dinner(t){
  for(let k=0;k<scraps.count;k++){
   const [t0,n]=THROWS[k/EACH|0],s=t-t0,f=s/(1.1+.4*chance(k)),a=chance(k+50)*TAU
   dummy.position.set(X[n]+Math.cos(a)*s*(.5+.6*chance(k+9)),TOP+s*(2.6+2*chance(k+20))-4.6*s*s,Z+.1+Math.sin(a)*s*.5+s*.35);dummy.rotation.set(s*7+k,s*5,k)
   dummy.scale.setScalar(f<=0||f>=1?0:.1*(.7+.6*chance(k+31))*(1-f**5));dummy.updateMatrix();scraps.setMatrixAt(k,dummy.matrix)
  }
  scraps.instanceMatrix.needsUpdate=true
 }

 const p=vec(),dust=(x,z,n=10)=>sparks.puff(p.set(x,DECK+.05,z),{n,speed:1,color:'#ffdcae',life:.6,gravity:2}),glint=(n,c)=>sparks.puff(p.set(X[n],TOP+.2,Z),{n:12,speed:2,color:c,life:.8,gravity:3})
 const cue=cues([.12,()=>sfx('binSqueak')],[.62,()=>sfx('hop')],[1.98,()=>{sfx('binBrick');dust(X[0]-.1,Z+.86)}],[2.6,()=>{sfx('binLid');glint(0,'#ffd98a')}],[2.95,()=>sfx('binSquawk')],[3.42,()=>sfx('hop')],
  [3.98,()=>{sfx('binClatter');dust(X[1],Z+.9,16)}],[4.18,()=>{sfx('binLid');glint(1,'#ffd98a')}],[4.45,()=>sfx('binSquawk')],[5.75,()=>sfx('knock')],[6.1,()=>sfx('knock')],
  [6.6,()=>{sfx('pop');sfx('binLid');glint(2,'#ffb0a0')}],[6.98,()=>{sfx('binClatter');dust(X[2],Z+1,22)}],[7.2,()=>sfx('binHonk')],[7.75,()=>sfx('binJig')],[9,()=>sfx('binSqueak')],
  [9.42,()=>sfx('binLid')],[9.56,()=>sfx('binLid')],[9.7,()=>sfx('binLid')],[9.9,()=>sfx('binClatter')],[10.35,()=>sfx('land')])

 // Where everybody hops. The first key of the teacher is wherever it was peeping from.
 const PEEP=[X[0]-.1,.86,Z-.62],RIM=TOP-.03
 const steps=[[[0,0,...PEEP,0],[.2,.62,X[0]-.08,TOP+.05,Z-.14,.5],[2.5,2.88,X[0]-.1,RIM,Z+.36,.62],[9.05,9.4,...PEEP,.55]],
  [[0,0,X[1]-.12,.3,Z-.62,0],[1.1,1.4,X[1]-.12,.84,Z-.62,0],[3.1,3.42,X[1]-.05,TOP+.05,Z-.14,.5],[4.1,4.42,X[1]-.12,RIM,Z+.36,.6],[9.05,9.4,X[1]-.12,.3,Z-.62,.95]]]
 const looks=[
  {look:[[0,0],[.75,.25],[1.2,-.1],[2.05,0],[3.2,.9],[4.5,.75],[5.25,.95],[5.45,.95],[6.55,1],[8.95,0]],nod:[[0,0],[.75,.5],[1.2,0],[1.55,-.25],[1.68,.75],[1.95,.85],[2.2,.1],[2.4,.7],[2.6,-.35],[3.1,.05],[4.7,-.15],[5.3,0],[6.6,-.2],[7.6,0]],mood:[[0,1],[.5,.4],[1.2,.75],[1.6,.1],[2.65,1],[3.3,.45],[4.5,.7],[5,.05],[5.7,1],[6,.5],[6.6,1],[7.3,.15],[7.7,1],[9.05,.3]]},
  {look:[[0,0],[1.45,-.8],[2.95,-.7],[3.15,0],[4.7,.75],[5.25,-.95],[5.6,.8],[8.95,0]],nod:[[0,0],[1.75,.5],[2.05,0],[2.45,.5],[2.65,-.2],[3.62,-.2],[3.72,.8],[4,.6],[4.18,-.35],[4.7,-.2],[5.25,0],[6.6,-.25],[7.6,0]],mood:[[0,.2],[1.4,.8],[1.9,.4],[2.65,1],[3.2,.5],[4.2,1],[4.75,.6],[5,.05],[5.7,1],[6,.5],[6.6,1],[7.3,.15],[7.7,1],[9.05,.3]]}]
 const shot={at:vec(2.75,1.35,Z),close:2.15}
 let rest=0
 function peep(t){
  // Up, a look around, and down again to just the tip of the crest.
  const s=t%6,down=hold(s,3.6,3.9,4.9,5.3);teacher.o.position.set(PEEP[0],PEEP[1]-.24*down,PEEP[2])
  show(teacher,{look:.6*Math.sin(t*1.05),tilt:.18*Math.sin(t*1.7),mood:.55+.45*hold(s,1,1.15,2.2,2.6)-.4*down})
 }
 function tidy(){act(false);pupil.o.visible=ibis.visible=scraps.visible=false;teacher.prawn.visible=pupil.prawn.visible=false;rest=0;peep(0)}
 tidy()
 return {
  id:'binbirds',spots:[[X[0],1.2,Z,.75],[X[1],1,Z,.7],[X[2],1.2,Z,.75]],dur:10.8,still:8.13,look:shot,
  begin(){cue.reset();steps[0][0][3]=teacher.o.position.y;act(true);pupil.o.visible=scraps.visible=true},
  step(t,dt){
   cue.run(t,dt);dinner(t)
   // They dance side by side, stop dead when somebody looks, and are gone.
   const jig=hold(t,7.7,7.85,8.8,8.88),beat=(t-7.75)/.3*Math.PI
   pair.forEach((b,k)=>{
    const {look,nod,mood}=looks[k],squash=hop(b.o,t,steps[k]),bob=jig*Math.abs(Math.sin(beat)),off=k?1.3:0,flying=k?hold(t,4.1,4.15,4.3,4.42):hold(t,2.5,2.55,2.75,2.88)
    b.o.position.y+=.12*bob
    show(b,{squash:squash+.1*jig*Math.sin(beat*2),yaw:.25*jig*Math.sin(beat+k),lean:.3*(k?hold(t,3.68,3.74,3.9,4.05):hold(t,1.6,1.7,1.95,2.15)),nod:follow(t,nod)+.3*bob,look:follow(t,look),
     tilt:.3*hold(t,.85+off,1,1.15,1.3)+.35*hold(t,5.05,5.2,5.5,5.65)*(k?-1:1)+.35*jig*Math.sin(beat),mood:follow(t,mood),flap:.12*Math.sin(t*9)*jig+(1.5+.5*Math.sin(t*40))*flying+1.1*jig*Math.abs(Math.sin(beat))})
    b.prawn.visible=k?t>4.35&&t<9.1:t>2.8&&t<9.1
   })
   // Two lids go the easy way. The third rattles, and then opens from the inside.
   const shake=hold(t,5.7,5.75,5.9,5.95)+hold(t,6.05,6.1,6.35,6.6)
   lids.forEach((o,k)=>{const up=[2.55,4.13,6.58][k],shut=9.7-k*.14;o.rotation.x=-2*back(part(t,up,up+.34))*(1-part(t,shut-.2,shut)**2)-.07*Math.abs(ring(t,shut,22,7))-(k===2?.07*shake*Math.abs(Math.sin(t*30)):0)})
   stuff.forEach(({o,from,to,out,home,flat,turn},k)=>{
    const f=part(t,out,out+(k<4?.32:.42)),g=part(t,home,home+.5),e=f*(1-smooth(g)),high=k<4?.12:.95
    o.position.set(lerp(from[0],to[0],e),lerp(from[1],to[1],f<1?f*f:1-smooth(g))+high*arc(f)+.75*arc(g)+.06*Math.abs(ring(t,out+.42,15,7)),lerp(from[2],to[2],e))
    o.rotation.set((flat?Math.PI/2:0)*e+TAU*(k<4?1:2)*smooth(f)-TAU*smooth(g),turn*e,k<4?0:.05*shake*Math.sin(t*34+k))
    if(k>3)o.position.y+=.05*shake*Math.abs(Math.sin(t*30+k*.4))
   })
   // Up comes the regular guest.
   const rise=back(part(t,6.72,7.15))*(1-ease(t,9,9.24));ibis.visible=t>6.6&&t<9.26
   ibis.position.y=lerp(-.05,1.08,rise)+.1*jig*Math.abs(Math.sin(beat));ibis.rotation.set(0,-.45*hold(t,7.2,7.4,8.85,8.95)+.2*jig*Math.sin(beat),.1*jig*Math.sin(beat))
   face.rotation.set(-.25*hold(t,7.18,7.24,7.55,7.65)+.3*jig*Math.abs(Math.sin(beat)),-.5*hold(t,7.2,7.4,8.85,8.95),.12*jig*Math.sin(beat+1));napkin.rotation.x=.12*Math.sin(t*5)
   shot.at.set(lerp(2.75,3.15,ease(t,4.6,6)),1.35+.12*ease(t,6.4,7.2),Z);guide.rotation.y+=1.15*hold(t,1.9,2.3,9.1,9.8)
  },
  end:tidy,
  idle(t,dt){rest+=dt;peep(rest)}
 }
}
