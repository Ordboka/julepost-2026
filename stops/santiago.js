import * as T from '../vendor/three.module.min.js'
import {fuse} from '../scenery.js'

// The landmark answers a tap (its scene is in scenes.js); the secret hides nearby. See quest.js.
export const landmark={id:'peaks',said:'The evening blush is called arrebol, and everyone takes the same photo.',clue:'The snow far above the city is ready to have its picture taken.',dur:9,still:3.4}
export const secret={id:'commuter',said:'True story: a street dog here rode the bus alone, and had regular stops.',clue:'One passenger in the queue is wagging.'}
export const hide=commuter
// The deck where a queue waits, and where a cabin of the little branch line stops for it. scenes.js strings the rope.
export const DECK=.42,HALT=[4.5,2.87,1.4]
export const ROPE=[[11,4.7,3.6],[7.4,3.25,2.3],HALT,[2.4,4.35,-1.7],[-2.5,6.3,-7.4],[-9.6,9.3,-16.2]]

const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t)
const hold=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
// A wobble that starts hard at `from` and rings out.
const ring=(t,from,speed=16,fade=4)=>t<from?0:Math.sin((t-from)*speed)*Math.exp((from-t)*fade)
// Beats that happen once: sounds and sparks. Calm mode holds a single picture and skips them.
function cues(...list){let n=0;return {reset(){n=0},run(age,dt){while(dt&&n<list.length&&age>=list[n][0])list[n++][1]()}}}

// ---------- the queue: an old gentleman in far too much fur, and a regular ----------
// Woofed on the way up: the refrain everybody knows, as [beat, half tones above C].
const TUNE=[[0,4],[1,4],[2,4],[4,4],[5,4],[6,4],[8,4],[9,7],[10,0],[11.5,2],[12,4]],BEAT=.17,SING=7.55
function commuter({scene,kit,guide,sparks,sfx}){
 const {ball,box,cone,rod,thread,group,vec,lit,light}=kit
 const live=(p,x=0,y=0,z=0)=>{const o=group(p,x,y,z);o.userData.live=true;return o}
 // One moving part: draw into it, and it becomes a single mesh.
 const piece=(p,x,y,z,draw)=>{const o=live(p,x,y,z);draw(o);return fuse(o)}
 const cyl=(p,c,top,bottom,h,x=0,y=0,z=0,n=16)=>kit.mesh(p,new T.CylinderGeometry(top,bottom,h,n),c,x,y,z)
 const egg=(p,c,x,y,z,a,b,d)=>{const o=ball(p,c,1,x,y,z);o.scale.set(a,b,d);return o}
 const woof=(t,f,{glide,hiss},vol=1)=>{glide(t,f*.8,f*1.12,.05,.05*vol,'sawtooth');glide(t+.045,f*1.12,f*.72,.11,.06*vol,'triangle');hiss(t,{f:900,q:.8,vol:.05*vol,dur:.07})}
 window.Carols?.define?.({
  dogWoof:(t,k)=>woof(t,330,k),dogWoofs:(t,k)=>{woof(t,250,k);woof(t+.2,300,k)},dogYap:(t,k)=>{woof(t,720,k,.7);woof(t+.14,780,k,.7)},
  dogCarol:(t,k)=>TUNE.forEach(([b,n])=>woof(t+b*BEAT,k.hz(60+n),k)),
  cabinBell:(t,{strike})=>[0,.22].forEach(d=>strike(1180,t+d,.07,'GLASS')),
  dogNo:(t,{glide})=>[0,.2,.4].forEach((d,k)=>glide(t+d,330-k*30,270-k*30,.14,.035,'triangle'))
 })
 // Dogs of no fixed breed. They look along +z; `L` stretches the middle and `hip` is the hinge for standing up.
 function dog(p,{fur,dark,coat,trim,L=.3,s=1,floppy,shaggy,patch}){
  const o=live(p);o.scale.setScalar(s);const b=live(o,0,.36,-L)
  piece(b,0,0,0,q=>{
   egg(q,fur,0,.04,L,.18,.18,L+.13);egg(q,coat,0,.065,L,.2,.185,L+.02);for(const z of [-.5,.5])egg(q,trim,0,.065,L+z*L*1.1,.203,.187,.035)
   egg(q,fur,0,.14,L*2,.12,.17,.13);cyl(q,trim,.13,.14,.05,0,.2,L*2+.03).rotation.x=.5;ball(q,'#ffd27a',.035,0,.13,L*2+.16)
   if(shaggy)for(let k=0;k<10;k++)egg(q,k%2?fur:dark,.17*Math.sin(k*2.4),-.06,L*.2*k,.07,.11,.07)
  })
  const legs=(parent,x,y,z)=>piece(parent,x,y,z,q=>{for(const d of [-1,1]){cyl(q,fur,.055,.045,.32,d*.1,-.15,0,8);egg(q,dark,d*.1,-.31,.025,.06,.045,.08)}})
  const front=legs(b,0,0,L*2-.02),hind=legs(o,0,.36,-L+.04)
  const tail=piece(b,0,.12,-.06,q=>{thread(q,fur,[vec(),vec(0,.14,-.12),vec(0,.31,-.12),vec(0,.38,-.03)],.045);ball(q,dark,.06,0,.38,-.02)})
  const head=piece(b,0,.32,L*2+.07,q=>{
   egg(q,fur,0,.06,0,.21,.2,.2);egg(q,patch||fur,.1,.1,.08,.115,.12,.13);egg(q,'#fff0dc',0,-.02,.18,.115,.085,.13);egg(q,'#2a1b22',0,.035,.3,.048,.038,.03)
   for(const d of [-1,1]){
    ball(q,'#1d1520',.036,d*.085,.105,.185);ball(q,lit('#ffffff'),.012,d*.078,.12,.216);egg(q,dark,d*.085,.165,.165,.045,.015,.02).rotation.z=-d*.3
    if(floppy){const e=egg(q,dark,d*.21,.03,0,.055,.16,.09);e.rotation.z=d*.25}else{const e=cone(q,dark,.085,.2,d*.13,.27,-.01);e.rotation.z=-d*.25;const i=cone(q,'#f0a59a',.05,.13,d*.128,.255,.04);i.rotation.z=-d*.25}
   }
   if(shaggy)for(let k=0;k<7;k++)egg(q,k%2?dark:fur,-.15+k*.05,.2+.03*(k%2),.1,.05,.09,.06)
  })
  const mouth=piece(head,0,-.085,.21,q=>{egg(q,'#5e2028',0,0,0,.065,.045,.07);egg(q,'#ff7d8c',0,-.045,.055,.043,.075,.022)})
  return {o,b,front,hind,tail,head,mouth,L,s}
 }
 // up: standing like a person. gait: running. reach: paws on the window sill.
 function pose(d,t,{up=0,run=0,reach=0,wag=.7,nod=0,yaw=0,open=0,tilt=0}){
  const g=Math.sin(t*24);d.b.rotation.x=-1.25*up+run*.1*g;d.front.rotation.x=run*.95*g-1.35*reach+up*.75;d.hind.rotation.x=-run*.95*g
  d.tail.rotation.z=wag*Math.sin(t*15);d.head.rotation.set(1.2*up+nod,yaw,tilt);d.mouth.scale.set(1,.25+.95*open,.6+.4*open)
 }
 const straw=p=>piece(p,0,0,0,q=>{cyl(q,'#ecca82',.31,.33,.035,0,0,0,20);cyl(q,'#e2b968',.16,.19,.17,0,.09,0);cyl(q,'#b5323f',.193,.198,.05,0,.04,0)})

 // The old gentleman: white beard, winter fur, midsummer heat.
 const X=3.43,Z=1.9,old=live(scene,X,DECK,Z),S=.86;old.rotation.y=1.12
 piece(old,0,0,0,q=>{
  for(const d of [-1,1]){cyl(q,'#8f1626',.14,.13,.3,d*.17,.24,0,10);egg(q,'#2a1d28',d*.17,.09,.06,.15,.1,.21)}
  egg(q,'#c8202f',0,.72,0,.43,.44,.4);cyl(q,'#fff3e2',.41,.43,.13,0,.4,0,20);egg(q,'#fff3e2',0,.75,.375,.075,.33,.05);cyl(q,'#2a1d28',.435,.435,.09,0,.66,0,20);box(q,'#ffce5a',.16,.13,.05,0,.66,.43)
  cyl(q,'#fff3e2',.27,.32,.13,0,1.08,0,16)
  // A cold glass of peach and wheat in the far hand.
  rod(q,'#c8202f',vec(.34,.95,0),vec(.34,.8,.42),.115);ball(q,'#fff3e2',.12,.34,.8,.38);ball(q,'#e9b083',.09,.33,.81,.5);cyl(q,'#f0a040',.1,.075,.26,.3,.92,.56,12);ball(q,'#e8863a',.07,.3,1.05,.56);cyl(q,'#ffe2a0',.103,.09,.06,.3,.83,.56,12)
 })
 const face=piece(live(old,0,1.3,.02),0,0,0,q=>{
  ball(q,'#efb58a',.3,0,.04,0);egg(q,'#fffaf0',0,-.16,.15,.27,.24,.2);egg(q,'#fffaf0',0,-.32,.19,.16,.17,.12);for(let k=0;k<8;k++){const a=(k/7-.5)*4.4+Math.PI;ball(q,'#fffaf0',.085,.28*Math.sin(a),.03,.28*Math.cos(a))}
  ball(q,'#ee8a6b',.065,0,.03,.3);for(const d of [-1,1]){egg(q,'#fffaf0',d*.075,-.05,.31,.1,.04,.05).rotation.z=-d*.3;ball(q,'#1d1520',.034,d*.11,.1,.275);egg(q,'#fffaf0',d*.115,.19,.25,.075,.025,.03).rotation.z=-d*.2;ball(q,'#f0806a',.06,d*.2,0,.22)}
 }),neck=face.parent
 const arm=live(old,-.36,.95,.02);piece(arm,0,0,0,q=>{
  rod(q,'#c8202f',vec(),vec(-.05,.02,.4),.115);ball(q,'#fff3e2',.12,-.05,.02,.36);ball(q,'#e9b083',.09,-.05,.03,.48)
  const f=group(q,-.05,.12,.52);for(let k=0;k<9;k++){const l=group(f);l.rotation.x=(k-4)*.24;egg(l,k%2?'#f3cf7c':'#d9534a',0,.21,0,.018,.23,.04)}
 })
 const cap=piece(scene,0,0,0,q=>{cyl(q,'#fff3e2',.31,.32,.12,0,0,0,20);const c=cone(q,'#d3202f',.29,.42,0,.24,0);c.rotation.z=.1;ball(q,'#fff3e2',.1,-.05,.47,0)})
 const sweat=egg(old,'#a5e2ff',0,0,0,.028,.04,.028);sweat.userData.live=true

 const hero=dog(scene,{fur:'#c98a4e',dark:'#8a5530',coat:'#2f9c94',trim:'#ffd27a',s:1.18}),brim=straw(scene)
 const show=live(scene);show.visible=false
 const pack=[
  dog(show,{fur:'#8d8794',dark:'#5d5868',coat:'#d3303c',trim:'#fff0d8',s:1.3,floppy:true,shaggy:true}),
  dog(show,{fur:'#fff0dc',dark:'#3d2f3c',patch:'#3d2f3c',coat:'#f2b13c',trim:'#b5323f',s:1.12,floppy:true}),
  dog(show,{fur:'#7a4a32',dark:'#4d2d24',coat:'#7b56b0',trim:'#ffd27a',L:1.02,s:1.12,floppy:true}),
  dog(show,{fur:'#f0c98a',dark:'#c08a50',coat:'#e2607a',trim:'#fff0d8',L:.2,s:.8})]
 // A branch line cabin: open at the sides, so nobody has to bother with the door.
 const car=live(show),cabin=live(car,0,-1.4,0);piece(car,0,0,0,q=>{const iron='#2b2740';box(q,iron,.62,.09,.13,0,0,0);rod(q,iron,vec(),vec(0,-.66,0),.045)})
 piece(cabin,0,0,0,q=>{
  const paint='#d3202f',dark='#b3182a';box(q,paint,1.8,.5,1.2,0,-.5,0);box(q,dark,1.6,.14,1.05,0,-.81,0);box(q,'#fff0d8',1.84,.075,1.24,0,-.25,0)
  for(const x of [-.86,.86])for(const z of [-.56,.56])box(q,paint,.08,.86,.08,x,.18,z);box(q,paint,1.86,.13,1.26,0,.62,0);cyl(q,dark,.52,.88,.12,0,.73,0);box(q,lit('#ffc877'),1.6,.04,1,0,.54,0)
  kit.mesh(q,new T.TorusGeometry(.17,.055,7,18),'#1f7a52',0,-.5,.63);ball(q,'#ffd27a',.055,0,-.66,.66);for(let k=0;k<9;k++)ball(q,light,.035,-.8+k*.2,.56,.64)
 })
 const rope=new T.CatmullRomCurve3(ROPE.map(a=>vec(...a)),false,'centripetal'),STOP=(()=>{let k=0,best=9;for(let j=0;j<=400;j++){const d=rope.getPointAt(j/400).distanceTo(vec(...HALT));if(d<best){best=d;k=j/400}}return k})()

 // Where everyone ends up, inside the cabin: [x,y,z,yaw]. The long one never quite fits.
 const SEAT=[[-.02,-.53,-.12,0],[-.55,-.56,-.16,.12],[.53,-.5,-.12,-.12],[.02,-.33,-.22,Math.PI/2],[.1,.79,0,.35]]
 const LEAP=[2.75,3.75,4.15,4.6,6.5],GO=7.15,HOP=.5,p=vec(),q=vec(),cast=[hero,...pack]
 const puff=(x,y,z,n)=>sparks.puff(p.set(x,y,z),{n,speed:1.5,color:'#ffe2b8',life:.6,gravity:4})
 const landed=k=>()=>{sfx(k===4?'pop':'land');puff(HALT[0]-.7,k===4?2.3:1.2,1.7,9)}
 const cue=cues([.05,()=>sfx('cabinBell')],[.4,()=>sfx('pop')],[1.1,()=>sfx('cable')],[1.15,()=>sfx('plop')],[2.7,()=>sfx('hop')],[3.2,landed(0)],[3.35,()=>sfx('dogWoof')],[3.7,()=>sfx('hop')],[4.2,landed(1)],[4.22,()=>sfx('hop')],[4.65,landed(2)],[4.7,()=>sfx('hop')],[5.1,landed(3)],[5.35,()=>sfx('dogNo')],[6.05,()=>{sfx('hop');sfx('dogYap',.1)}],[6.55,()=>sfx('hop')],[7,landed(4)],[7.1,()=>sfx('cabinBell')],[SING,()=>sfx('dogCarol')],[9.75,()=>{sfx('plop');puff(X,1.9,Z,10)}],[10.35,()=>sfx('dogWoof')],[10.75,()=>sfx('hop')])
 // World position of the top of a head, where a hat belongs.
 const crown=(o,x,y,z,to)=>to.set(x,y,z).applyMatrix4(o.matrixWorld)
 function gentleman(t,{look=0,duck=0,bob=0,point=0,wave=0,pat=0}={}){
  old.scale.set(S*(1+duck*.4),S*(1-duck),S*(1+duck*.4));old.position.y=DECK+bob
  neck.rotation.set(-.06+.04*Math.sin(t*1.3),look,.04*Math.sin(t*.9))
  const calm=1-Math.max(point,wave,pat);arm.rotation.set((-.75+.32*Math.sin(t*11))*calm-1.05*point-(1.5+.3*Math.sin(t*10))*wave-1.75*pat,.25*calm+.6*point+.35*pat,0)
  const f=t*.45%1;sweat.position.set(-.29,1.42-.32*f*f,.17);sweat.scale.setScalar(.034*Math.sin(Math.min(1,f*1.3)*Math.PI));sweat.scale.y*=1.5
 }
 // The regular stands in line on two legs, face hidden, nearly passing for a passenger.
 function queueing(t,rise=1){
  if(hero.o.parent!==scene)scene.add(hero.o);hero.o.scale.setScalar(hero.s);hero.o.position.set(X-.64,DECK,Z+.08);hero.o.rotation.set(0,1.85,0)
  pose(hero,t,{up:rise,wag:t%5<3.4?.75:.12,nod:-.1+.05*Math.sin(t*1.7),yaw:.25*Math.sin(t*.6)})
 }
 const wear=(hat,o,x,y,z,s=1)=>{o.updateWorldMatrix(true,false);crown(o,x,y,z,hat.position);o.getWorldQuaternion(hat.quaternion);hat.scale.setScalar(s)}
 const heroHat=()=>wear(brim,hero.head,0,.23,-.02,1.12),oldHat=()=>wear(cap,neck,0,.26,-.02,S)
 function rest(t){gentleman(t,{look:.5*hold(t%9,5,5.4,6.4,6.8)});queueing(t);heroHat();oldHat()}
 rest(0)
 // The lady behind him (she is part of the scenery) minds his hat while he is out.
 const lady=vec(X-1.13,DECK+1.35,Z-.38),from=vec()
 const flat=(hat,s,turn=0)=>{hat.rotation.set(0,turn,0);hat.scale.setScalar(s)}
 function seated(k,t){
  const d=cast[k],at=SEAT[k],since=t-LEAP[k]-HOP,on=t>SING?(t-SING)/BEAT:-1
  if(d.o.parent!==cabin)cabin.add(d.o)
  const pop=.16*ring(t,LEAP[k]+HOP,15,5),turn=TUNE.findIndex(([b])=>on>=b&&on<b+.8),sings=turn>=0&&(turn%5===k||turn>5)?arc(part(on,TUNE[turn][0],TUNE[turn][0]+.8)):0
  d.o.position.set(at[0],at[1]+.05*sings,at[2]);d.o.rotation.set(0,at[3],0);d.o.scale.set(d.s*(1+pop*.4),d.s*(1-pop),d.s*(1+pop*.4))
  // A shake of all the heads together: so sorry, full.
  const no=hold(t,5.25,5.4,6,6.2)*Math.sin((t-5.3)*15)*.6,face=k===3?-.95:0
  pose(d,t+k*.37,{reach:k===3||k===4?0:.95,wag:.8,nod:-.08-.4*sings,yaw:face+(k===4?0:no)+.12*Math.sin(t*2+k*2),open:Math.max(sings,k?.25:hold(t,3.3,3.4,3.7,3.8)),tilt:.12*Math.sin(t*2.6+k*1.7)})
  if(k===3)d.hind.rotation.x=.75+.55*Math.sin(t*19)*(1-ease(since,2,3))
 }
 // Up on two legs, over the hat and in through the front window.
 function leaping(k,t,a,to){
  const d=cast[k],f=part(t,LEAP[k],LEAP[k]+HOP),u=smooth(f);if(d.o.parent!==show)show.add(d.o)
  d.o.position.lerpVectors(a,to,f);if(k===4)d.o.position.y+=arc(f);else{d.o.position.y+=1.3*arc(f**.75);d.o.position.z+=1.1*arc(f)}
  d.o.rotation.set(0,lerp(Math.PI/2,SEAT[k][3],part(f,.6,1)),0,'YXZ');d.o.rotation.x=.75*(u-.5)*(k===4?1:1.3);d.o.scale.setScalar(d.s)
  pose(d,t,{run:0,wag:.5,open:.8,nod:-.2});d.front.rotation.x=-1.25;d.hind.rotation.x=1.1*(1-f)
 }
 const seatAt=k=>{const s=SEAT[k];return q.set(HALT[0]+s[0],HALT[1]-1.4+s[1],HALT[2]+s[2])}
 return {
  id:'commuter',spots:[[X-.45,1.15,Z,.95]],dur:11.7,still:7.05,look:{at:vec(X+.15,2,Z-.4),close:1.6},
  begin(){cue.reset();show.visible=true},
  step(t,dt){
   cue.run(t,dt)
   // The cabin comes down from the right, waits, and leaves over the wall, fuller than allowed.
   const come=part(t,.7,2.45),gone=part(t,GO,10.9),f=t<GO?STOP*(1-(1-come)**2.2):lerp(STOP,1,gone**1.7);rope.getPointAt(Math.min(1,f),car.position)
   const jolt=LEAP.reduce((s,at,k)=>s+ring(t,at+HOP,13,3.4)*[.1,.17,.12,.17,.06][k],0),load=LEAP.reduce((s,at)=>s+part(t,at+HOP,at+HOP+.1),0)
   car.visible=t>.7&&gone<1;car.position.y-=.6*Math.max(0,jolt)*.5+.02*load;car.scale.setScalar(1-ease(gone,.93,1))
   car.rotation.set(0,-.12*gone,.16*ring(t,2.3,6,1.6)+.3*jolt+.05*Math.sin(t*6)*part(t,GO,GO+.6))
   // What the old gentleman makes of it.
   const robbed=t>6.5&&t<9.75,back=ease(t,10.5,10.75)
   gentleman(t,{look:-.9*hold(t,.45,.6,.9,1.1)-.35*hold(t,3.3,3.6,4.9,5.1)-1.1*back,duck:.24*hold(t,2.72,2.86,3.1,3.3)+.07*(ring(t,3.95,14,6)+ring(t,4.35,14,6)+ring(t,4.8,14,6))+.25*Math.max(0,ring(t,6.45,12,6))+.2*ring(t,9.75,15,6),bob:.08*arc(part(t,2.5,2.7)),point:hold(t,4.95,5.1,5.8,6),pat:hold(t,6.75,6.95,7.5,7.7),wave:hold(t,7.8,8,9.3,9.6)})
   // The regular: hat off, ears up, over the top; and home again on the other side.
   if(t<LEAP[0]){
    const crouch=hold(t,2.45,2.62,2.68,2.76);queueing(t,1-ease(t,1.9,2.2));hero.o.rotation.y=lerp(1.85,Math.PI/2,ease(t,.3,.6));hero.o.scale.y=hero.s*(1-.28*crouch+.12*ring(t,.42,17,5))
    pose(hero,t,{up:1-ease(t,1.9,2.2),wag:.4+.8*ease(t,.4,1),nod:-.25*ease(t,.5,.8),yaw:-.9*hold(t,.45,.6,1,1.2),open:hold(t,.5,.7,2.4,2.5)})
   }else if(t<LEAP[0]+HOP)leaping(0,t,from.set(X-.64,DECK,Z+.08),seatAt(0))
   else if(t<9.7)seated(0,t)
   else{
    const go=part(t,9.8,10.5),up=ease(t,10.45,10.7);queueing(t,up);hero.o.visible=go>0;hero.o.position.set(lerp(-3.6,X-.64,go),DECK*ease(go,.72,.85)+.05*(go<.8)+.09*Math.abs(Math.sin(t*12))*(1-up)*(go<1),lerp(.7,Z+.08,ease(go,.55,1)));hero.o.rotation.y=lerp(Math.PI/2,1.85,up)
    if(go<1)pose(hero,t,{run:1,wag:.4,open:.7})
   }
   if(t<9.7)hero.o.visible=true
   for(let k=1;k<5;k++){
    const d=cast[k],at=LEAP[k],off=k===4?.95:.85;d.o.visible=t>at-off
    if(!d.o.visible)continue
    if(k===4&&t<at){
     // The smallest needs a step up, and finds one.
     const run=part(t,at-off,at-.45),up=part(t,at-.45,at-.2);if(d.o.parent!==show)show.add(d.o)
     d.o.position.set(run<1?lerp(-2.5,X-.74,run):lerp(X-.74,X,up),run<1?.05+(DECK-.05)*ease(run,.7,.85)+.08*Math.abs(Math.sin(t*14)):lerp(DECK,DECK+1.63,up)+.5*arc(up),run<1?1.3:lerp(1.3,Z,up));d.o.rotation.set(0,Math.PI/2,0);d.o.scale.set(d.s,d.s*(1-.25*hold(t,at-.12,at-.06,at-.03,at)),d.s);pose(d,t,{run:up<1?1:0,wag:1,open:.6})
    }else if(t<at){
     const run=part(t,at-off,at);if(d.o.parent!==show)show.add(d.o)
     d.o.position.set(lerp(-3.4,X-(k===3?1.34:.74),run),.05+(DECK-.05)*ease(run,.75,.88)+.1*Math.abs(Math.sin(t*12)),1.25);d.o.rotation.set(0,Math.PI/2,0);d.o.scale.setScalar(d.s);pose(d,t,{run:1,wag:.4,open:.7})
    }else if(t<at+HOP)leaping(k,t,k===4?from.set(X,DECK+1.63,Z):from.set(X-(k===3?1.34:.74),DECK,1.25),seatAt(k))
    else seated(k,t)
   }
   // Two hats on the move. Straw: dog, lady, dog. Fur: gentleman, puppy, gentleman.
   if(t<.4||t>=11)heroHat()
   else if(t<1.15){const u=part(t,.4,1.15);crown(hero.head,0,.23,0,from);brim.position.lerpVectors(from,lady,u);brim.position.y+=.75*arc(u);flat(brim,1.12+.4*u,t*16)}
   else if(t<10.7){brim.position.copy(lady);brim.position.y+=.05*ring(t,1.15,15,5);flat(brim,1.52)}
   else{const u=part(t,10.7,11);hero.head.updateWorldMatrix(true,false);crown(hero.head,0,.23,0,from);brim.position.lerpVectors(lady,from,u);brim.position.y+=.45*arc(u);flat(brim,1.52-.4*u,u*6.3)}
   const pup=pack[3],drop=part(t,8.7,9.75)
   if(!robbed)oldHat()
   else if(drop<=0)wear(cap,pup.head,0,.24,0,.8)
   else{pup.head.updateWorldMatrix(true,false);crown(pup.head,0,.24,0,from);neck.updateWorldMatrix(true,false);crown(neck,0,.26,0,p);cap.position.lerpVectors(from,p,smooth(drop));cap.position.y+=.7*arc(drop);flat(cap,.86,0);cap.rotation.z=(1-drop)*12}
   guide.rotation.y+=1.5*hold(t,1,1.5,10.6,11.4)
  },
  end(){show.visible=false;hero.o.visible=true},
  idle:rest
 }
}
