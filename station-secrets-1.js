import {bake} from './bake.js'

// The hidden secrets of the first three stations: a very full sauna, a rock with a cold,
// and a gingerbread man with a gull on his heels. Every pose is worked out from the age
// of the act, so a slow phone may skip frames without losing the story.
export const found={
 sauna:['Always room for one more in there!','That little sauna is giggling. Knock and see who is in.'],
 troll:['Bless you! It is not every day a rock catches a cold.','One rock by the red bridge has a tree on its head. Did it just blink?'],
 runaway:['Run, run, as fast as you can… or just share your sweets.','Count the bakers’ goods on the little table. One of them is counting you.']
}
// The resting pose is whatever `end` leaves behind, so the first showing starts like every other.
export function hide(i,ctx){const act=[sauna,troll,runaway][i](ctx);act.end();return act}

const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,part=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
const smooth=t=>t*t*(3-2*t),ramp=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t),back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2
const hold=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
// A wobble that starts at `a` and dies away.
const boing=(t,a,speed=22,fade=5)=>t<a?0:Math.exp((a-t)*fade)*Math.sin((t-a)*speed)

window.Carols?.define?.({
 's1-giggle':(t,{glide})=>[660,740,700,820,760,880].forEach((f,i)=>glide(t+i*.095,f,f*.8,.06,.035,'triangle')),
 's1-door':(t,{strike,hiss})=>{strike(190,t,.13,'WOOD');hiss(t,{f:900,to:300,q:.7,vol:.12,dur:.14})},
 's1-wheee':(t,{glide})=>glide(t,420,1100,.42,.035,'triangle'),
 's1-splash':(t,{hiss,strike})=>{strike(95,t,.16,'BASS');hiss(t,{f:2600,to:420,q:.5,vol:.24,dur:.6});hiss(t+.2,{f:4200,to:1800,q:.8,vol:.06,dur:.8})},
 's1-chatter':(t,{strike})=>{for(let i=0;i<14;i++)strike(i%2?1250:1080,t+i*.055,.028,[[1,1,.05]])},
 's1-ork':(t,{glide})=>[0,.24].forEach(d=>{glide(t+d,250,390,.13,.05,'sawtooth');glide(t+d+.02,500,700,.1,.03,'triangle')}),
 's1-brr':(t,{glide})=>[0,.16,.32].forEach((d,i)=>glide(t+d,620+i*90,1250+i*90,.26,.04,'triangle')),
 's1-knock':(t,{strike})=>[0,.17,.34].forEach(d=>strike(320,t+d,.11,'WOOD')),
 's1-rise':(t,{hiss,glide})=>{hiss(t,{f:260,to:900,q:.6,vol:.2,dur:1.3,attack:.4});glide(t,62,118,1.2,.12,'triangle')},
 's1-ah':(t,{glide,hiss})=>{glide(t,170,250,.3,.075,'triangle');hiss(t,{f:700,to:1500,q:1.2,vol:.05,dur:.32,attack:.1})},
 's1-aah':(t,{glide,hiss})=>{glide(t,200,390,.6,.095,'triangle');hiss(t,{f:700,to:2400,q:1.2,vol:.08,dur:.65,attack:.2})},
 's1-choo':(t,{glide,hiss,strike})=>{glide(t,330,70,.4,.2,'triangle');hiss(t,{f:2600,to:240,q:.4,vol:.42,dur:1.1});strike(58,t,.22,'BASS');[262,311,392].forEach((f,i)=>strike(f,t+.75+i*.16,.03,'GLASS'))},
 's1-honk':(t,{glide,hiss})=>[[0,196,.3],[.38,174,.5]].forEach(([d,f,l])=>{glide(t+d,f,f*1.1,l,.05,'sawtooth');hiss(t+d,{f:500,q:2,vol:.06,dur:l})}),
 's1-gull':(t,{glide})=>[0,.2,.38].forEach((d,i)=>glide(t+d,1350-i*70,820,.15,.03,'triangle')),
 's1-boing':(t,{glide})=>glide(t,260,620,.13,.07),
 's1-snap':(t,{strike})=>{strike(900,t,.08,[[1,1,.05]]);strike(420,t+.02,.07,'WOOD')},
 's1-gulp':(t,{glide})=>{glide(t,520,150,.18,.1);glide(t+.2,190,340,.1,.07)}
})

// One-shot sounds and sprays. Late frames catch up; the calm still (dt 0) stays silent.
function cues(list){let n=0;return {reset(){n=0},run(age,dt){if(dt)while(n<list.length&&age>=list[n][0])list[n++][1]()}}}
// A smooth path through [time,x,y,z] keys.
function path(keys,t,out){
 let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++
 const p=keys[i],q=keys[i+1],o=keys[i-1]||p,r=keys[i+2]||q,w=q[0]-p[0],k=part(t,p[0],q[0]),k2=k*k,k3=k2*k
 const at=c=>(2*k3-3*k2+1)*p[c]+(k3-2*k2+k)*w*(q[c]-o[c])/(q[0]-o[0])+(3*k2-2*k3)*q[c]+(k3-k2)*w*(r[c]-p[c])/(r[0]-p[0])
 return out.set(at(1),at(2),at(3))
}
// What all three share: moving joints and rings on the water.
function workshop({T,scene,kit}){
 const joint=(p,x=0,y=0,z=0)=>{const g=kit.group(p,x,y,z);g.userData.live=true;return g}
 const blob=(p,c,x,y,z,a,b=a,d=a)=>{const m=kit.ball(p,c,1,x,y,z);m.scale.set(a,b,d);return m}
 const circle=new T.RingGeometry(.84,1,40).rotateX(-Math.PI/2)
 const rings=n=>{
  const all=Array.from({length:n},()=>{const m=new T.Mesh(circle,new T.MeshBasicMaterial({color:'#d8ecff',transparent:true,depthWrite:false}));m.visible=false;scene.add(m);return m})
  return {draw(k,x,z,f,size){const m=all[k];m.visible=f>0&&f<1;if(!m.visible)return;m.position.set(x,.225,z);m.scale.setScalar(.12+size*(1-(1-f)**2));m.material.opacity=.7*(1-f)},clear(){for(const m of all)m.visible=false}}
 }
 return {joint,blob,rings}
}

// ---------- the sauna: three bathers, one seal, no room ----------
function sauna(ctx){
 const {T,scene,world,kit,sparks,sfx,reduce}=ctx,{box,ball,mesh,vec,lit,ink,snow,thread}=kit,{joint,blob,rings}=workshop(ctx)
 const raft=world.children.find(o=>o.userData.live&&o.position.x===-3.1),watcher=raft.children.find(o=>o.userData.live)
 // A door, and a little diving board to give everybody a run-up.
 const extra=joint(raft);box(extra,'#fff0d8',.38,.64,.02,.42,.4,.36);box(extra,lit('#ffc067'),.3,.57,.02,.42,.37,.366)
 box(extra,'#b98256',.5,.06,.5,.42,.06,.68);for(const d of [-1,1])box(extra,'#7d4d32',.05,.2,.05,.42+d*.2,-.02,.88);bake(extra)
 const door=joint(raft,.27,.09,.385);box(door,'#c98a52',.3,.56,.035,.15,.28,0);for(const y of [.13,.44])box(door,'#8b5a3c',.28,.045,.05,.15,y,0);ball(door,lit('#ffd98a'),.055,.15,.33,.012);ball(door,ink,.022,.25,.25,.03);bake(door)

 const cap=(p,c,y)=>{const g=joint(p,0,y,0);blob(g,c,0,.05,0,.14,.13,.14);mesh(g,new T.TorusGeometry(.128,.034,7,16),snow,0,.01,0).rotation.x=Math.PI/2;ball(g,snow,.05,0,.2,0);bake(g);return g}
 const cloth=['#e2434f','#2fa39a','#f0b23c'],skins=['#f5a98c','#ef9c86','#c9795a']
 const bathers=cloth.map((c,n)=>{
  const g=joint(scene),wide=n===2?1.3:1;g.visible=false
  blob(g,skins[n],0,.35,0,.15*wide,.17,.13*wide)
  mesh(g,new T.CylinderGeometry(.155*wide,.175*wide,.2,16),c,0,.24,0);mesh(g,new T.TorusGeometry(.158*wide,.022,6,18),snow,0,.33,0).rotation.x=Math.PI/2
  const head=joint(g,0,.6,0);ball(head,skins[n],.14,0,0,0)
  for(const d of [-1,1]){ball(head,ink,.02,d*.05,.015,.128);blob(head,'#ff6f61',d*.083,-.035,.108,.032,.026,.018)}
  ball(head,'#ffb59c',.027,0,-.012,.142);ball(head,'#7b2f35',.026,0,-.062,.12);if(n===1)blob(head,'#fff4e4',0,-.09,.09,.09,.07,.06)
  if(!n)for(let k=-1;k<=1;k++)blob(head,'#8a4b2a',k*.045,.14,0,.02,.06,.02).rotation.z=-k*.5
  bake(head)
  const hat=cap(head,['#7a5fd0','#2f7fc0','#d8455c'][n],.07)
  const arms=[-1,1].map(d=>{const a=joint(g,d*.14*wide,.43,0);blob(a,skins[n],0,-.1,0,.042,.13,.042);bake(a);return a})
  const legs=[-1,1].map(d=>{const a=joint(g,d*.07,.16,0);blob(a,skins[n],0,-.08,0,.05,.1,.05);blob(a,skins[n],0,-.15,.03,.048,.03,.075);bake(a);return a})
  bake(g);return {g,head,hat,arms,legs}
 })
 const seal=joint(scene),coat='#8b9bb5',pale='#c9d6e6';seal.visible=false
 blob(seal,coat,0,.3,0,.23,.36,.22);blob(seal,pale,0,.3,.07,.17,.29,.17);for(const d of [-1,1])blob(seal,coat,d*.09,.03,-.24,.07,.035,.13).rotation.y=-d*.4
 const face=joint(seal,0,.68,.02);ball(face,coat,.19,0,0,0);blob(face,pale,0,-.05,.13,.12,.085,.09);blob(face,ink,0,-.005,.215,.035,.026,.02)
 for(const d of [-1,1]){ball(face,ink,.045,d*.085,.045,.155);ball(face,lit('#ffffff'),.014,d*.085+.014,.066,.193);for(let k=0;k<2;k++)thread(face,'#f4f8ff',[vec(d*.06,-.05-k*.025,.2),vec(d*.15,-.05-k*.04,.21),vec(d*.22,-.08-k*.05,.18)],.006)}
 bake(face);const prize=cap(face,'#7a5fd0',.12);prize.rotation.z=-.18;prize.scale.setScalar(1.15)
 const paws=[-1,1].map(d=>{const a=joint(seal,d*.2,.36,.04);blob(a,coat,0,-.12,0,.035,.15,.08);bake(a);return a});bake(seal)
 // A crown of water for every landing.
 const wet=new T.MeshBasicMaterial({color:'#cfe8fb'}),crowns=[0,1,2,3].map(()=>{const g=joint(scene);g.visible=false;for(let k=0;k<11;k++){const a=k*TAU/11,m=mesh(g,new T.ConeGeometry(.055,.42+k%3*.16,7),wet,Math.sin(a)*.27,.18,Math.cos(a)*.27);m.rotation.set(.42*Math.cos(a),0,-.42*Math.sin(a));ball(g,wet,.045,Math.sin(a)*.42,.46+k%3*.1,Math.cos(a)*.42)}bake(g);return g}),ripple=rings(5)
 const leak=new T.MeshBasicMaterial({color:'#fff1e2',transparent:true,opacity:.42,depthWrite:false}),steam=[0,1,2].map(()=>{const m=ball(scene,leak,.1,0,0,0);m.visible=false;return m})
 const shape=new T.Shape();for(let k=0;k<=40;k++){const a=k/40*TAU;shape[k?'lineTo':'moveTo'](Math.sin(a)**3,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16)}
 const love=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:'#ffc4cd',transparent:true,depthWrite:false}));love.visible=false;scene.add(love)

 const out=[.95,1.4,1.85],land=out.map(t=>t+.8),flee=[5.2,5.42,5.64],pools=[vec(-1.88,.2,.35),vec(-3.4,.2,.55),vec(-4.05,.2,.3)],hole=vec(-2.68,.2,.62),lip=vec(-2.68,.43,.2),inside=vec(-2.68,.4,-.42),p=vec()
 const spray=(at,n,speed)=>sparks.puff(at,{n,speed,color:'#bfe4ff',life:.9,gravity:6})
 const list=cues([
  [0,()=>sfx('s1-giggle')],[.88,()=>{sfx('s1-door');sfx('s1-wheee',.05)}],[1.4,()=>sfx('s1-wheee')],[1.85,()=>sfx('s1-wheee')],
  ...land.map((t,n)=>[t,()=>{sfx('s1-splash');spray(pools[n],n===2?110:60,n===2?4.4:3.2)}]),
  [3.5,()=>sfx('s1-chatter')],[4.05,()=>{sfx('plop');spray(hole,24,1.6)}],[4.75,()=>sfx('s1-ork')],[5.15,()=>sfx('s1-brr')],
  ...flee.map((t,n)=>[t,()=>spray(pools[n],36,2.6)]),[6.4,()=>sfx('s1-door')],[7.12,()=>spray(hole,40,2.6)],[7.65,()=>sfx('land')],[7.95,()=>sfx('s1-knock')],[8.45,()=>sfx('s1-door')],[9.2,()=>sfx('pop')],[9.4,()=>sfx('s1-door')],[9.65,()=>{sfx('s1-giggle');sfx('heart',.1)}]
 ])
 const swell=(s,w=0)=>raft.scale.set(1+s*.7+w,1+s-w,1+s*.6)
 function bather(b,n,t){
  const {g,head,hat,arms,legs}=b,off=part(t,out[n],land[n]),home=part(t,flee[n],flee[n]+.62),dash=ramp(t,flee[n]+.6,flee[n]+.78),pool=pools[n]
  const up=back(part(t,3.05+n*.13,3.45+n*.13)),cold=hold(t,3.5,3.6,4.35,4.4),flap=Math.sin(t*34+n*2)
  g.visible=t>out[n]&&dash<1&&!(t>land[n]+.12&&up<=0);g.scale.setScalar(1.1*(off<1?.45+.55*ramp(off,0,.18):1-.45*dash));g.rotation.set(0,0,0);head.rotation.set(0,0,0)
  let fling=0,tuck=0
  if(t<land[n]+.12){
   p.lerpVectors(inside,lip,part(off,0,.2));if(off>.2)p.lerpVectors(lip,pool,part(off,.2,1))
   p.y+=1.25*arc(part(off,.2,1))-ramp(t,land[n]-.05,land[n]+.1)*.8;tuck=hold(off,.25,.45,2,3);fling=1-tuck;g.rotation.x=TAU*ramp(off,.25,.95)
  }else if(home<=0){
   // Only a chilly head above the water. Everyone turns to see who has just come up.
   p.set(pool.x+.014*flap*cold,-.24-.5*(1-up)+.02*Math.sin(t*3+n),pool.z);const see=ramp(t,4.3+n*.07,4.5+n*.07)
   head.rotation.y=see*Math.atan2(hole.x-pool.x,.2);head.rotation.z=.1*flap*cold;fling=.5*see
  }else{
   p.lerpVectors(pool,lip,smooth(home));p.y+=1.05*arc(home)-.44*(1-ramp(home,0,.25));if(dash)p.lerpVectors(lip,inside,dash)
   g.rotation.y=Math.PI*ramp(home,.55,1);g.rotation.z=.2*flap;fling=1
  }
  g.position.copy(p);hat.visible=n>0||t<land[0]
  arms.forEach((a,k)=>{const d=k?1:-1;a.rotation.set(-1.25*tuck,0,d*(.35+2.1*fling+.35*flap*fling))})
  legs.forEach((a,k)=>a.rotation.x=-1.5*tuck+(k?1:-1)*.8*flap*(t>flee[n]?1:0))
 }
 return {
  id:'sauna',spots:[[-2.95,.85,-.2,.95]],sound:'',dur:11,still:4.75,look:{at:vec(-2.75,.95,.2),close:2.25},
  begin(){list.reset()},
  step(t,dt){
   list.run(t,dt)
   // The cabin fills like a balloon before it lets go, and again when the seal moves in.
   const full=hold(t,0,.8,.88,.95)*(.12+.035*Math.sin(t*38))+hold(t,9.4,9.7,10.3,10.8)*(.09+.03*Math.sin(t*30))
   swell(full,.07*(boing(t,.9)+boing(t,6.4)+boing(t,9.45))+.09*boing(t,9.15,30))
   door.rotation.y=-2.2*(back(part(t,.86,1.02))*(1-ramp(t,6.28,6.4))+back(part(t,8.42,8.6))*(1-ramp(t,9.28,9.4)))
   bathers.forEach((b,n)=>bather(b,n,t))
   const rise=back(part(t,4,4.45)),dive=ramp(t,6.85,7.1),jump=part(t,7.1,7.65),go=part(t,8.6,9.2)
   seal.visible=t>4&&go<1
   if(seal.visible){
    if(jump<=0){seal.position.set(hole.x,-.62+.5*rise-.75*dive+.025*Math.sin(t*2.6),hole.z);seal.rotation.set(0,0,0)}
    else{seal.position.lerpVectors(hole,lip,smooth(jump));seal.position.y+=.75*arc(jump)-.6*(1-ramp(jump,0,.3));seal.rotation.set(-.5*arc(jump),Math.PI*smooth(jump),0)}
    // Halfway through the door the tummy sticks. Wriggle, wriggle, pop.
    const stuck=hold(go,.2,.3,.75,.85),in2=.45*ramp(go,0,.25)+.55*ramp(go,.78,1);if(go)seal.position.lerpVectors(lip,inside,in2)
    seal.rotation.z=.2*Math.sin(t*26)*stuck;const s=.95-.35*ramp(go,.78,1),land=.22*boing(t,7.65,20,6)+.12*stuck*Math.sin(t*26);seal.scale.set(s*(1+land),s*(1-land),s)
    face.rotation.y=.65*(ramp(t,4.45,4.55)-2*ramp(t,4.72,4.82)+ramp(t,5,5.1))+.5*boing(t,5.25,9,1.6);face.rotation.x=-.22*boing(t,4.77,26,5)-.45*hold(t,7.9,8,8.35,8.45)*Math.sin((t-7.95)*36.9);face.rotation.z=.32*hold(t,6.35,6.55,6.75,6.85)
    paws.forEach((a,k)=>a.rotation.z=(k?1:-1)*(.35+.8*Math.abs(boing(t,4.75,18,3))+.9*arc(jump)))
   }
   crowns.forEach((c,n)=>{const f=n<3?part(t,land[n]-.03,land[n]+.62):part(t,7.08,7.6),q=n<3?pools[n]:hole,big=n===2?1.6:n===3?.8:1.15;c.visible=f>0&&f<1;if(c.visible){c.position.set(q.x,.2-.5*part(f,.55,1)*big,q.z);c.scale.set(big*(.5+f*.9),big*1.5*arc(Math.min(1,.12+f)),big*(.5+f*.9))}})
   for(let n=0;n<3;n++)ripple.draw(n,pools[n].x,pools[n].z,part(t,land[n],land[n]+1.5),n===2?1.5:1)
   ripple.draw(3,hole.x,hole.z,part(t,4,5.4),.9);ripple.draw(4,hole.x,hole.z,part(t,7.1,8.5),1)
   watcher.rotation.y=.9*hold(t,.9,1.1,9.6,10)+.3*Math.sin(t*3)*hold(t,1,1.2,9,9.4);watcher.scale.y=.42*(1+.18*Math.abs(Math.sin(t*9))*hold(t,1.6,1.8,3,3.2))
   const f=part(t,9.65,11);love.visible=f>0&&f<1;love.position.set(-2.68+.1*Math.sin(f*8),1.55+f*1.25,-.55);love.scale.setScalar(.34*back(Math.min(1,f*3)));love.material.opacity=.95*(1-ramp(f,.6,1))
   for(const m of steam)m.visible=false
  },
  end(){swell(0);door.rotation.y=0;watcher.rotation.y=0;watcher.scale.y=.42;for(const o of [seal,love,...crowns,...bathers.map(b=>b.g)])o.visible=false;ripple.clear()},
  // Somebody is telling jokes in there: the walls shake and steam slips past the door.
  idle(t){
   const k=(t+2)%4.6,joke=reduce?0:hold(k,0,.3,1.3,1.6)
   swell(joke*(.05+.03*Math.sin(t*30)));door.rotation.y=-.2*joke*(.6+.4*Math.sin(t*24))
   steam.forEach((m,n)=>{const f=k/1.9-n*.16;m.visible=f>0&&f<1;if(m.visible){m.position.set(-2.55+f*.35+n*.05,.75+f*.75,-.02+f*.1);m.scale.setScalar((.05+.13*f)*Math.min(1,(1-f)*3))}})
  }
 }
}

// ---------- the troll: do not tickle that rock ----------
function troll(ctx){
 const {T,scene,world,kit,guide,sparks,sfx,reduce}=ctx,{box,ball,cone,mesh,vec,lit,ink,snow,gold,rod}=kit,{joint,blob,rings}=workshop(ctx)
 const X=3.45,Z=-1.2,LOW=-2.42,HIGH=-.5,TURN=-.42
 const fur='#7d7360',fur2='#988d72',skin='#bfc488',moss='#5f8a55',me=joint(scene,X,LOW,Z);me.rotation.y=TURN
 // Rows of shaggy tufts, each hanging over the one below.
 const tuft=(p,c,a,y,r,deep,len)=>{const m=mesh(p,new T.ConeGeometry(.115,len,7),c,Math.sin(a)*r,y,Math.cos(a)*deep);m.rotation.set(Math.PI-.24*Math.cos(a),0,.24*Math.sin(a));return m}
 blob(me,fur,0,1.02,0,.86,1.1,.72);blob(me,fur2,0,.95,.2,.62,.8,.58)
 for(let r=0;r<5;r++)for(let k=0;k<20;k++)tuft(me,(k+r)%3?fur:fur2,(k+r%2*.5)*TAU/20,.45+r*.33,.88-Math.max(0,r-2)*.12,.75-Math.max(0,r-2)*.1,.55)
 mesh(me,new T.TorusGeometry(.56,.16,8,22),'#c8374a',0,1.86,.05).rotation.x=Math.PI/2;for(let k=0;k<5;k++)box(me,k%2?snow:'#c8374a',.24,.13,.08,-.34,1.72-k*.13,.68-k*.004)
 const head=joint(me,0,2.1,.05)
 blob(head,skin,0,.38,.06,.62,.58,.56);blob(head,moss,0,.66,-.08,.62,.42,.58);blob(head,snow,-.05,.98,-.06,.42,.14,.4)
 for(let k=0;k<13;k++){const a=.75+k*(TAU-1.5)/12;tuft(head,k%3?fur:moss,a,.34,.62,.56,.72)}
 for(const d of [-1,1]){blob(head,'#7c4a3a',0+d*.13,.02,.55,.13,.035,.05).rotation.z=d*.35;const tusk=cone(head,snow,.05,.13,d*.2,.09,.58);tusk.rotation.x=.1;blob(head,'#d98f78',d*.36,.22,.5,.12,.08,.06)}
 // The sapling that gives the game away.
 rod(head,'#6b4630',vec(.12,.98,-.05),vec(.17,1.3,-.05),.04);for(let k=0;k<3;k++){cone(head,'#2c7a58',.3-k*.07,.34,.17,1.34+k*.2,-.05);cone(head,snow,.2-k*.05,.14,.17,1.46+k*.2,-.05)};bake(head)
 const ears=[-1,1].map(d=>{const g=joint(head,d*.56,.42,0),m=blob(g,skin,d*.3,.05,0,.34,.15,.07);m.rotation.z=d*.2;blob(g,'#d98f78',d*.3,.05,.045,.24,.08,.04).rotation.z=d*.2;if(d>0)mesh(g,new T.TorusGeometry(.07,.018,6,14),gold,.42,-.08,.03);bake(g);return g})
 const nose=joint(head,0,.26,.54);blob(nose,'#c98a66',0,0,.16,.19,.17,.27);blob(nose,'#d99a76',0,-.01,.32,.21,.19,.18);for(const d of [-1,1])ball(nose,'#7c4a3a',.045,d*.08,-.11,.41);bake(nose);const tip=blob(nose,'#ee6a55',0,.01,.36,.225,.205,.19)
 const glow=lit('#ffe45c'),eyes=[-1,1].map(d=>{
  const g=joint(head,d*.23,.52,.5);ball(g,glow,.15,0,0,0);bake(g)
  const pupil=joint(g,0,0,.105);ball(pupil,ink,.062,0,0,0);ball(pupil,lit('#ffffff'),.018,.02,.03,.055);bake(pupil)
  const lid=ball(g,skin,.166,0,0,.005),brow=joint(head,d*.24,.72,.6);for(let k=-1;k<=1;k++)blob(brow,fur,k*.1,-Math.abs(k)*.02,0,.09,.06,.07);bake(brow);return {pupil,lid,brow}
 })
 const arms=[-1,1].map(d=>{
  const g=joint(me,d*.78,1.58,.12);blob(g,fur,0,-.4,0,.21,.52,.22);for(let k=0;k<7;k++){const a=k*TAU/7;const m=mesh(g,new T.ConeGeometry(.1,.4,6),fur2,Math.sin(a)*.15,-.72,Math.cos(a)*.15);m.rotation.x=Math.PI}
  blob(g,skin,0,-1.06,0,.2,.2,.16);for(let k=-1;k<=1;k++)blob(g,skin,k*.12,-1.25,.02,.062,.12,.065);bake(g);return g
 })
 // The end of the scarf makes an excellent handkerchief.
 const hanky=joint(arms[1],-.05,-1.22,.1);for(let k=0;k<4;k++)blob(hanky,k%2?snow:'#c8374a',(k-1.5)*.13,-.05*(k%2),0,.12,.24,.07);bake(hanky)
 const flake=joint(scene);for(let k=0;k<3;k++)box(flake,lit('#ffffff'),.3,.035,.035,0,0,0).rotation.z=k*Math.PI/3;for(let k=0;k<6;k++)ball(flake,lit('#e6f6ff'),.035,.15*Math.cos(k*Math.PI/3),.15*Math.sin(k*Math.PI/3),0);bake(flake);flake.visible=false
 // The carol singers take the full blast, and are snowmen for a moment.
 const choir=world.children.filter(o=>o.userData.live&&o.position.x<-2.4&&o.position.z>1.8&&o.position.z<2.4)
 const shells=choir.map(c=>{const g=joint(scene);g.position.copy(c.position);g.rotation.y=.35;blob(g,snow,0,.36,0,.4,.38,.38);blob(g,snow,0,.86,0,.29,.27,.28);for(const d of [-1,1])ball(g,ink,.038,d*.1,.92,.255);const m=cone(g,'#ff8b3d',.05,.26,0,.84,.37);m.rotation.x=Math.PI/2;for(let k=0;k<3;k++)ball(g,ink,.032,0,.28+k*.13,.37-Math.abs(k-1)*.015);bake(g);g.visible=false;return g})
 const N=64,storm=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:'#ffffff'}),N),m4=new T.Matrix4(),dice=(k,s)=>{const v=Math.sin(k*127.1+s*311.7)*43758.5;return v-Math.floor(v)}
 storm.frustumCulled=false;storm.visible=false;scene.add(storm)
 const balls=Array.from({length:N},(_,k)=>({d:dice(k,1)*.55,l:.45+dice(k,2)*.4,to:k%2?vec(-3.1+(dice(k,3)-.5)*1.8,.3+dice(k,4),2.1+(dice(k,5)-.5)*.6):vec(-4.5+dice(k,3)*6,.2+dice(k,4)*4,-1+dice(k,5)*4),r:.07+dice(k,6)*.13,h:.4+dice(k,7)*1.2}))
 const ripple=rings(4),CHOO=5,pops=[7,7.22,7.44],muzzle=vec(),p=vec(),q=vec(),down=vec(0,-1,0),dir=vec()
 const hang=[vec(-.32,-1,.12),vec(.32,-1,.12)].map(v=>v.normalize()),wave=vec(1,.95,.25).normalize(),shy=[vec(.6,.42,.72),vec(-.6,.42,.72)].map(v=>v.normalize()),blow=vec(-.63,.42,.82).normalize()
 const list=cues([
  [.1,()=>sfx('twinkle')],[.7,()=>{sfx('s1-rise');sparks.puff(p.set(X,.3,Z+.4),{n:50,speed:2.4,color:'#bfe4ff',life:.9})}],[2.95,()=>sfx('twinkle')],[3.2,()=>sfx('s1-ah')],[3.75,()=>sfx('s1-ah')],[4.25,()=>sfx('s1-aah')],
  [CHOO,()=>{
   sfx('s1-choo');nose.getWorldPosition(p)
   for(let k=0;k<240;k++)sparks.spark(q.set((Math.random()-.5)*.3,(Math.random()-.5)*.3,0).add(p),dir.set(-9-Math.random()*9,(Math.random()-.55)*6,3+(Math.random()-.4)*7),'#dff0ff',ctx.now()+Math.random()*.5,.7+Math.random()*.7,1.5,1.5)
   // Even the gate lets go of its snow.
   for(let k=-2;k<=2;k++)sparks.puff(q.set(k*1.1,6.1,-.4),{n:12,speed:1.3,color:'#b8cdea',life:1.3,gravity:5})
  }],
  ...pops.map((t,n)=>[t,()=>{sfx('pop');sparks.puff(p.copy(choir[n].position).setY(.8),{n:44,speed:2.6,color:'#eef6ff',life:.8})}]),
  [7.85,()=>sfx('s1-honk')],[9.35,()=>{sfx('s1-rise');sparks.puff(p.set(X,.3,Z+.5),{n:30,speed:1.8,color:'#bfe4ff',life:.8})}],[10.3,()=>sfx('plop')]
 ])
 const aim=(g,a,b,k)=>{dir.lerpVectors(a,b,k).normalize();g.quaternion.setFromUnitVectors(down,dir)}
 function look(shut,x=0,y=0,cross=0){eyes.forEach(({pupil,lid},k)=>{lid.scale.y=Math.max(.012,.166*shut);lid.position.y=.15*(1-shut);lid.visible=shut>.03;pupil.visible=shut<.8;pupil.position.set(x*.07+(k?-1:1)*cross*.07,y*.07,.105)})}
 return {
  id:'troll',spots:[[X-.05,.5,Z+.3,.95]],dur:10.9,still:6.65,look:{at:vec(.1,1.75,.2),close:1.14},
  begin(){list.reset()},
  step(t,dt){
   const up=back(part(t,.7,1.7))*(1-ramp(t,9.3,10.35)),peep=.22*hold(t,.05,.25,.6,.75),s=t-CHOO,blast=hold(s,0,.06,.75,1.25)
   // Three breaths, each deeper than the last; the nose swells and glows.
   const ah=(ramp(t,3.2,3.5)*.33+ramp(t,3.75,4)*.3+ramp(t,4.25,4.7)*.5)*(1-ramp(s,-.02,.08)),bow=hold(s,0,.1,.55,1.1),sorry=hold(t,6.05,6.3,7.5,7.75),honk=hold(t,7.7,7.9,8.65,8.85),bye=hold(t,8.85,9.05,9.75,10)
   me.position.set(X-.1*bow+.03*Math.sin(t*70)*ah*ramp(t,4.4,4.8),lerp(LOW,HIGH,up)+peep+.18*ah-.12*bow-.18*sorry+.03*Math.sin(t*2.2)*up,Z+.35*bow)
   me.rotation.set(-.12*ah+.16*bow,TURN,0);me.scale.set(1-.05*ah+.07*bow,1+.07*ah-.1*bow+.03*boing(t,1.6,14,3),1)
   head.rotation.set(-.62*ah+.42*bow+.2*sorry+.12*honk*Math.sin(t*30),.3*hold(t,1.9,2.1,2.5,2.7)+.12*sorry*Math.sin(t*4),.14*hold(t,1.9,2.2,2.6,2.8)*Math.sin(t*6)-.1*bye)
   const fat=1+.75*ah-.25*bow+.18*honk*Math.sin(t*40);nose.scale.set(fat,fat,1+.35*ah+.5*bow);tip.scale.set(.225,.205,.19).multiplyScalar(.9+.22*Math.min(1,ramp(t,3.1,3.6)-ramp(t,9,9.4)))
   ears.forEach((g,k)=>{const d=k?1:-1;g.rotation.z=d*(.15*Math.sin(t*3)+.5*ah-.75*sorry-.2*honk);g.rotation.y=d*(.2+.9*bow)})
   const squeeze=Math.max(.45*ah,ramp(s,-.55,-.2)*(1-ramp(s,.7,.9)),honk,.35*bye),blink=hold(t,1.95,2,2.05,2.1)+hold(t,6.75,6.8,6.85,6.9),glance=ramp(t,.25,.32)-2*ramp(t,.45,.52)+ramp(t,.65,.75)
   look(Math.min(1,Math.max(squeeze,blink,1-ramp(t,0,.12),ramp(t,9.9,10.2))),glance-.9*hold(t,5.9,6.1,7.4,7.6),.3*sorry+.8*hold(t,2.2,2.35,2.85,2.95)-.4*hold(t,2.9,3,3.9,4.1),hold(t,2.9,3,4.5,4.6))
   eyes.forEach(({brow},k)=>{const d=k?1:-1;brow.position.y=.72+.1*hold(t,2.9,3.1,4.4,4.6)+.1*hold(s,.8,.95,2.3,2.6);brow.rotation.z=d*(.4*bow-.45*sorry-.2*ah)})
   const hi=Math.max(hold(t,1.75,1.95,2.45,2.7),bye)
   aim(arms[0],hang[0],shy[0],sorry);if(honk||sorry)aim(arms[1],hang[1],honk>sorry?blow:shy[1],Math.max(honk,sorry));else{p.copy(wave);p.x+=.38*Math.sin(t*12);aim(arms[1],hang[1],p,hi)}
   hanky.visible=t>7.6&&t<9.1;if(hanky.visible){const k=hold(t,7.6,7.8,8.9,9.1);hanky.scale.set(k,k*(1+.22*honk*Math.sin(t*40)),k)}
   // One small snowflake chooses the worst possible place to land.
   flake.visible=t>2&&t<CHOO
   if(flake.visible){const f=part(t,2,2.95);p.set(0,.21,.5);nose.updateWorldMatrix(true,false);nose.localToWorld(p);const o=1-f;flake.position.set(p.x+o*1.1*Math.cos(f*9)*.6,p.y+o*2.2,p.z+.05+o*.4);flake.rotation.z=t*2*o;flake.scale.setScalar(1+.2*Math.sin(t*9)*(1-o))}
   if(s>0&&!muzzle.lengthSq()){p.set(0,0,.5);nose.updateWorldMatrix(true,false);muzzle.copy(nose.localToWorld(p))}
   storm.visible=s>0&&s<1.5
   if(storm.visible){balls.forEach((b,k)=>{const f=(s-b.d)/b.l,r=f>0&&f<1?b.r*Math.min(1,f*5,(1-f)*6):0;p.lerpVectors(muzzle,b.to,f);p.y+=b.h*arc(part(f,0,1));storm.setMatrixAt(k,m4.makeScale(r,r,r).setPosition(p))});storm.instanceMatrix.needsUpdate=true}
   choir.forEach((c,n)=>{
    const on=back(part(s,.45+n*.1,.75+n*.1)),free=pops[n],g=shells[n],joy=hold(t,free,free+.1,9,9.3)
    c.rotation.z+=.62*blast*(1+.12*Math.sin(t*50+n));c.position.y+=joy*.2*Math.abs(Math.sin(t*9+n))
    g.visible=on>0&&t<free;if(g.visible){const pre=ramp(t,free-.3,free);g.position.y=c.position.y;g.rotation.z=c.rotation.z+.1*Math.sin(t*60)*pre;g.scale.setScalar(on*(1+.12*pre))}
   })
   guide.rotation.z=.2*blast*(1+.15*Math.sin(t*46));guide.position.x=1.06-.1*blast
   ripple.draw(0,X,Z,part(t,.05,1.3),1.3);ripple.draw(1,X,Z,part(t,.75,2.4),2.1);ripple.draw(2,X,Z,part(t,1.05,2.9),2.5);ripple.draw(3,X,Z,part(t,9.5,10.9),1.9)
   list.run(t,dt)
  },
  end(){
   me.position.set(X,LOW,Z);me.rotation.set(0,TURN,0);me.scale.setScalar(1);head.rotation.set(0,0,0);nose.scale.setScalar(1);tip.scale.set(.2,.18,.17);ears.forEach(g=>g.rotation.set(0,0,0));arms.forEach((g,k)=>g.quaternion.setFromUnitVectors(down,hang[k]));eyes.forEach(({brow})=>{brow.position.y=.72;brow.rotation.z=0})
   for(const o of [flake,storm,...shells])o.visible=false;hanky.visible=false;ripple.clear();guide.rotation.z=0;guide.position.x=1.06;muzzle.set(0,0,0);look(1)
  },
  // Just a rock. A rock that opens one eye, then both, when it thinks nobody is looking.
  idle(t){
   const k=(t+3.3)%5.2,one=reduce?1:hold(k,0,.12,2.2,2.3),two=reduce?1:hold(k,.5,.6,2.2,2.3)-hold(k,1.5,1.56,1.6,1.66)
   look(0,reduce?0:.9*Math.sin(k*3));eyes.forEach(({lid,pupil},n)=>{const shut=1-(n?two:one);pupil.visible=shut<.8;lid.visible=shut>.03;lid.scale.y=.166*Math.max(.07,shut);lid.position.y=.15*(1-shut)})
   me.position.y=LOW+.07*Math.max(one,0)+.02*Math.sin(t*1.2)
  }
 }
}

// ---------- the runaway: fresh from the oven and off along the quay ----------
function runaway(ctx){
 const {T,scene,kit,guide,sparks,sfx,reduce}=ctx,{ball,cone,mesh,vec,lit,ink,thread}=kit,{joint,blob}=workshop(ctx)
 const bread='#c67a3c',crust='#8f4e22',icing=lit('#fff3e2'),man=joint(scene)
 // Every piece is a flat biscuit with a darker, well-baked rim behind it.
 const biscuit=(p,x,y,a,b)=>{blob(p,crust,x,y,-.02,a+.016,b+.016,.05);blob(p,bread,x,y,.01,a,b,.055)}
 biscuit(man,0,.4,.165,.2);for(const [y,c] of [[.36,'#6fdc9a'],[.27,'#7fc4ff']])ball(man,lit(c),.032,0,y,.065)
 const head=joint(man,0,.56,0);biscuit(head,0,.15,.19,.175)
 for(const d of [-1,1]){blob(head,icing,d*.07,.175,.062,.038,.044,.012);ball(head,ink,.02,d*.07,.17,.072);blob(head,'#f0787a',d*.12,.1,.055,.03,.022,.012)}
 thread(head,icing,Array.from({length:9},(_,k)=>vec((k-4)*.034,.285-Math.abs(k-4)*.012+(k%2)*.022,.05)),.012);bake(head)
 const smile=thread(head,icing,[vec(-.065,.085,.064),vec(0,.05,.07),vec(.065,.085,.064)],.012),gasp=blob(head,'#5b2a12',0,.065,.062,.035,.045,.014)
 const limb=(x,y,l)=>{const g=joint(man,x,y,0);biscuit(g,0,-l*.55,.06,l*.62);thread(g,icing,[vec(-.055,-l*.85,.045),vec(-.02,-l*.75,.06),vec(.02,-l*.88,.06),vec(.055,-l*.78,.045)],.011);bake(g);return g}
 const arms=[-1,1].map(d=>limb(d*.135,.5,.2)),legs=[-1,1].map(d=>limb(d*.075,.25,.22));bake(man)
 const sweet=blob(scene,lit('#ff4d68'),0,0,0,.05,.045,.045)
 const S=1.12,gull=joint(scene),white='#f7f9ff',grey='#9fb0c8';gull.visible=false
 blob(gull,white,0,.3,0,.2,.19,.34);blob(gull,grey,0,.38,-.06,.17,.13,.28);const tail=blob(gull,white,0,.33,-.4,.11,.03,.17);tail.rotation.x=.2
 const neck=joint(gull,0,.42,.24);blob(neck,white,0,.03,0,.11,.17,.12);ball(neck,white,.155,0,.2,.05);for(const d of [-1,1]){ball(neck,ink,.03,d*.09,.24,.165);ball(neck,lit('#ffffff'),.01,d*.09+.01,.252,.19)};bake(neck)
 const beaks=[1,-1].map(d=>{const g=joint(neck,0,.18+d*.012,.17),m=cone(g,'#ffa12e',.066,.26,0,0,.12);m.rotation.x=Math.PI/2;m.scale.z=.55;if(d<0)ball(g,'#e8483a',.02,0,-.03,.17);bake(g);return g})
 const blush=[-1,1].map(d=>blob(neck,'#ff8fa0',d*.11,.17,.15,.04,.028,.02))
 const wings=[-1,1].map(d=>{const g=joint(gull,d*.16,.4,0);blob(g,grey,d*.27,0,-.02,.32,.03,.17);const tip=joint(g,d*.52,0,0);blob(tip,grey,d*.18,0,-.05,.26,.024,.12);blob(tip,'#2c3144',d*.39,0,-.07,.11,.022,.06);bake(tip);bake(g);return {g,tip,d}})
 const feet=joint(gull,0,.14,0);for(const d of [-1,1]){kit.rod(feet,'#ffa12e',vec(d*.08,0,0),vec(d*.08,-.13,0),.016);blob(feet,'#ffa12e',d*.08,-.135,.05,.05,.012,.08)};bake(feet);bake(gull)

 // The table's back edge, the roofs, then the tops of the mooring posts.
 const den=vec(-3.02,.78,1.46),roof=vec(-2.98,1.42,1.95),post=[-2,0,2].map(x=>vec(x,1.15,1.15)),p=vec(),q=vec(),v=vec(),seat=vec(),mouth=vec()
 const hops=[[.35,.8,den,roof,.35],[1.85,2.25,roof,post[0],.75],[2.6,3,post[0],post[1],.85],[3.35,3.75,post[1],post[2],.85]]
 const chase=[[1.05,-7,6.4,-4],[1.6,-4.9,3.3,1.2],[2,-3,1.55,1.9],[2.35,-2.3,2.4,1.6],[2.75,-1.95,1.4,1.15],[3.1,-.8,2.3,1.1],[3.5,-.05,1.45,1.15],[3.85,.35,2.3,.9],[4.2,0,1.15,1.15]]
 const ride=[[6.5,0,1.15,1.15],[6.75,.7,2.2,.7],[7.05,1.95,1.42,.98],[7.4,2.9,2.3,.6],[7.95,3.1,4.2,-1.6],[8.5,.4,5,-2.6],[9,-2.4,4.3,-1.6],[9.45,-3.7,2.6,.9],[9.7,-3.1,1.75,1.75],[10.05,-3.6,3.2,1],[10.9,-7.5,7,-4]]
 const crumbs=(at,n=16)=>sparks.puff(at,{n,speed:1.3,color:'#f0b070',life:.6,gravity:5}),flakes=at=>sparks.puff(at,{n:22,speed:1.7,life:.7})
 const list=cues([
  [.35,()=>sfx('s1-boing')],[.8,()=>{sfx('land');crumbs(roof)}],[1.15,()=>sfx('s1-gull')],[1.85,()=>sfx('s1-boing')],[2,()=>{sfx('s1-snap');crumbs(roof,10)}],[2.25,()=>flakes(post[0])],[2.6,()=>sfx('s1-boing')],[2.75,()=>{sfx('s1-snap');flakes(post[0])}],[3,()=>flakes(post[1])],[3.35,()=>sfx('s1-boing')],[3.5,()=>{sfx('s1-snap');flakes(post[1])}],[3.75,()=>flakes(post[2])],[4.2,()=>{sfx('land');flakes(post[1])}],
  [4.45,()=>sfx('s1-gull')],[5.2,()=>sfx('throw')],[5.75,()=>{sfx('s1-gulp')}],[6.05,()=>{sfx('heart');sparks.burst(q.set(-.05,2.35,1.2),{shape:'heart',scale:.75,n:46,palette:['#ff8fa8','#ffd9df','#ff5a78']})}],[6.8,()=>sfx('s1-boing')],[7.3,()=>{sfx('s1-gull');sfx('whoosh',.1)}],[8.1,()=>sfx('bells')],[9.7,()=>sfx('s1-boing')],[10.15,()=>sfx('land')],[10.35,()=>sfx('twinkle')]
 ])
 const stand=(k,sway=0)=>{man.scale.set(S*(1+k*.5),S*(1-k),S);man.rotation.z=sway}
 const wave=(a,b)=>{arms[0].rotation.z=-a;arms[1].rotation.z=b},stride=k=>{legs[0].rotation.x=k;legs[1].rotation.x=-k}
 const shock=on=>{smile.visible=!on;gasp.visible=on}
 function pack(){sweet.position.set(0,.45,.066).multiplyScalar(S).applyQuaternion(man.quaternion).add(man.position)}
 function flyer(t){
  gull.visible=t>1.05
  if(!gull.visible)return
  const perched=t>4.2&&t<6.5,keys=t<4.2?chase:ride,still=hold(t,3.95,4.2,6.5,6.65)
  path(keys,t,p);path(keys,t+.06,v).sub(p);gull.position.copy(p)
  const yaw=Math.atan2(v.x,v.z),turn=Math.PI*.42;gull.rotation.set(-Math.min(.7,Math.max(-.8,v.y*2.6))*(1-still),perched?turn:lerp(yaw,turn,still),0)
  // Flat out in the chase, one long glide with a passenger aboard.
  const beat=Math.sin(t*(t<4.2?21:t<7.6?17:9)),flap=.15+.75*beat,fold=perched?1:still
  for(const {g,tip,d} of wings){g.rotation.z=d*lerp(flap,-.1,fold);g.rotation.y=d*1.42*fold;tip.rotation.z=d*lerp(.4*Math.sin(t*(t<4.2?21:9)-1),-.05,fold);tip.rotation.y=d*.22*fold}
  const snap=[2,2.75,3.5].reduce((a,c)=>Math.max(a,hold(t,c-.3,c-.08,c-.03,c+.02)),0),beg=hold(t,4.6,4.95,5.68,5.75),glad=hold(t,6,6.15,6.4,6.6)
  const open=Math.max(snap,beg*(.9+.1*Math.sin(t*20)),.5*hold(t,4.4,4.5,4.55,4.65),.45*hold(t,7.3,7.4,7.8,7.95));beaks[0].rotation.x=-.5*open;beaks[1].rotation.x=.62*open
  neck.rotation.x=.3*beg-.4*hold(t,5.75,5.85,6,6.1)+.1*glad*Math.sin(t*22);neck.rotation.z=.3*glad*Math.sin(t*8);neck.scale.setScalar(1+.18*boing(t,5.75,16,4))
  const hop=glad*Math.abs(Math.sin(t*14));gull.position.y+=.16*hop+.16;gull.scale.setScalar(1.12+.06*glad);feet.rotation.x=.9*(1-fold)
  blush.forEach(m=>m.visible=t>5.95)
 }
 return {
  id:'runaway',spots:[[-3.1,1.2,1.9,.9]],dur:11.4,still:5.1,
  look:{at:()=>seat.set(Math.max(-2,Math.min(1.6,man.position.x))*.75,Math.min(3.2,1.5+Math.max(0,man.position.y-1.2)*.6),.6),close:1.38},
  begin(){list.reset();sweet.visible=true;man.visible=true},
  step(t,dt){
   flyer(t)
   const jump=hops.find(h=>t<h[1])||hops[3],k=part(t,jump[0],jump[1]),scared=hold(t,1.35,1.4,5.95,6.05),air=k>0&&k<1
   let squash=0;for(const h of hops)squash+=.16*hold(t,h[0]-.14,h[0]-.03,h[0],h[0]+.05)+.2*boing(t,h[1],20,8)
   if(t<6.75){
    man.position.lerpVectors(jump[2],jump[3],k);man.position.y+=jump[4]*arc(k)
    if(jump===hops[0]&&k<=0)man.position.y=den.y+.05*ramp(t,0,.15)
    // Trapped on the last post: knees knock, then an idea.
    const quake=hold(t,3.9,4.1,4.95,5.05),glance=hold(t,.85,.95,1.3,1.4)*Math.sin((t-.85)*13)
    man.rotation.set(0,air?.55*(jump===hops[0]?0:1):glance*.8-.5*hold(t,3.8,4,6.2,6.4),0);stand(squash,air&&jump!==hops[0]?-.25+.5*k:.07*Math.sin(t*38)*quake)
    const pluck=hold(t,4.95,5.08,5.12,5.2),toss=hold(t,5.12,5.24,5.4,5.7),cheer=hold(t,6.05,6.2,6.6,6.75)
    wave(lerp(lerp(.5,2.5,air?1:0),2.35,quake)+toss*1.7+cheer*(2+.4*Math.sin(t*20)),lerp(lerp(.5,2.5,air?1:0),2.35,quake)-pluck*1.1+cheer*(2-.4*Math.sin(t*20)));stride(air?1:.18*Math.sin(t*38)*quake)
   }else if(t<9.7){
    // Climb on behind the neck, and hold on tight.
    const on=ramp(t,6.75,7.1),up=hold(t,7.9,8.2,9.2,9.5)
    q.set(0,.4,-.06).multiplyScalar(gull.scale.x).applyEuler(gull.rotation).add(gull.position);man.position.lerpVectors(post[2],q,on);man.position.y+=.7*arc(on)-.12*on
    man.rotation.set(gull.rotation.x*on,gull.rotation.y*on,0,'YXZ');stand(0,0);wave(lerp(1.2,2.6+.3*Math.sin(t*13),up),lerp(1.2,2.6-.3*Math.sin(t*13),up));legs.forEach((g,n)=>g.rotation.set(-1.1*on,0,(n?1:-1)*.5*on))
    if(dt&&t>7.4)for(let n=0;n<2;n++)sparks.spark(v.set((Math.random()-.5)*.4,-.05,(Math.random()-.5)*.4).add(gull.position),q.set((Math.random()-.5)*.4,-.3,0),n?'#ffd98a':'#ffb0c0',ctx.now(),.8+Math.random()*.6,.6,1)
   }else{
    const f=part(t,9.7,10.15),hi=hold(t,10.3,10.45,11.1,11.35);q.set(-3.1,1.95,1.6);man.position.lerpVectors(q,den,f);man.position.y+=.55*arc(f)-.42*hold(t,10.1,10.2,10.25,10.4)-.42*ramp(t,11.1,11.35)
    legs.forEach(g=>g.rotation.set(0,0,0));man.rotation.set(-TAU*smooth(f),0,0,'XYZ');stand(.1*boing(t,10.4,20,6),.1*hi*Math.sin(t*12));wave(.5,.6+hi*(2+.45*Math.sin(t*16)))
   }
   shock(scared>.5)
   // The red button: off his chest, over the guide's hat, down the hatch.
   const f=part(t,5.22,5.75);if(t<4.97||t>=6)pack()
   else if(f<=0){const g=ramp(t,4.97,5.2);pack();sweet.position.x-=.12*g;sweet.position.y+=.38*g;sweet.position.z+=.12*g}
   else{q.set(0,.17,.27);neck.updateWorldMatrix(true,false);mouth.copy(neck.localToWorld(q));q.copy(post[2]);q.x-=.13;q.y+=.88;q.z+=.18;sweet.position.lerpVectors(q,mouth,f);sweet.position.y+=.85*arc(f)}
   sweet.visible=t<5.75;sweet.scale.set(.05,.045,.045).multiplyScalar(1+.6*hold(t,4.97,5.15,5.75,5.8))
   guide.scale.y=1-.1*arc(part(t,5.3,5.75))
   list.run(t,dt)
  },
  end(){gull.visible=false;sweet.visible=true;sweet.scale.set(.05,.045,.045);guide.scale.y=1;man.rotation.set(0,0,0);legs.forEach(g=>g.rotation.set(0,0,0));shock(false);stand(0);this.idle(0)},
  // He keeps popping up behind the little roofs to see whether the coast is clear.
  idle(t){
   const k=(t+1.6)%4.4,up=reduce?1:hold(k,0,.25,2.6,2.8);man.position.copy(den);man.position.y-=.45*(1-up);stand(.06*boing(k,.2,20,6),.06*Math.sin(t*5)*up)
   man.rotation.y=reduce?0:.7*Math.sin(k*3.2)*up;wave(.5,.5);pack()
  }
 }
}
