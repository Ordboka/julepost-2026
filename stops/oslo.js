import * as T from '../vendor/three.module.min.js'
import {bake} from '../bake.js'

// The landmark answers a tap (its scene is in evenings.js); the secret hides nearby. See quest.js.
export const landmark={id:'tigerski',said:'A poet once called this town a tiger. An insult! Now it is proud of it.',clue:'That roof is made for walking on. Somebody stripy brought skis.',dur:11.4,still:6.3}
export const secret={id:'sauna',said:'Boil, leap into the fjord, repeat. They do this here all winter. For fun!',clue:'That little sauna is giggling. Knock and see who is in.'}
export const hide=ctx=>{const act=sauna(ctx);act.end();return act}

window.Carols?.define?.({
 // The big bells play the song everybody here sings while walking round the Christmas tree (traditional).
 's1-carillon':(t,{strike,hz})=>{let at=t+.1;for(const [n,b] of [[72,1],[72,1],[72,1],[72,2],[76,1],[79,2],[76,1],[72,3],[74,2],[74,1],[74,3],[71,2],[69,1],[67,3],[72,1],[72,1],[72,1],[72,2],[76,1],[79,2],[76,1],[72,3],[74,2],[67,1],[67,1],[69,1],[71,1],[72,3],[72,3]]){strike(hz(n),at,.055,[[.5,.35,1.6],[1,1,1.3],[1.19,.3,.8],[2,.35,.7],[2.74,.15,.4]]);at+=b*.19}},
 's1-carve':(t,{hiss})=>hiss(t,{f:2400,to:1100,q:.7,vol:.12,dur:.38,attack:.08}),
 's1-crack':(t,{strike,hiss})=>[0,.13,.2].forEach(d=>{strike(520,t+d,.08,[[1,1,.06],[2.7,.6,.04]]);hiss(t+d,{f:3600,q:1.5,vol:.09,dur:.05})}),
 's1-cheer':(t,{hiss,glide})=>{hiss(t,{f:1300,to:1900,q:.5,vol:.1,dur:1.5,attack:.3});[0,.12,.3].forEach((d,i)=>glide(t+d,500+i*110,900+i*120,.3,.022,'triangle'))},
 's1-stamp':(t,{strike})=>[0,.36,.72,1.08].forEach(d=>strike(130,t+d,.1,[[1,1,.2],[4.1,.25,.3]])),
 's1-blub':(t,{glide})=>[0,.16,.3,.52].forEach((d,i)=>glide(t+d,170+i*30,420+i*50,.1,.07)),
 's1-yowl':(t,{glide})=>{glide(t,420,1150,.28,.05,'sawtooth');glide(t+.26,1150,520,.5,.035,'sawtooth')},
 's1-giggle':(t,{glide})=>[660,740,700,820,760,880].forEach((f,i)=>glide(t+i*.095,f,f*.8,.06,.035,'triangle')),
 's1-door':(t,{strike,hiss})=>{strike(190,t,.13,'WOOD');hiss(t,{f:900,to:300,q:.7,vol:.12,dur:.14})},
 's1-wheee':(t,{glide})=>glide(t,420,1100,.42,.035,'triangle'),
 's1-splash':(t,{hiss,strike})=>{strike(95,t,.16,'BASS');hiss(t,{f:2600,to:420,q:.5,vol:.24,dur:.6});hiss(t+.2,{f:4200,to:1800,q:.8,vol:.06,dur:.8})},
 's1-chatter':(t,{strike})=>{for(let i=0;i<14;i++)strike(i%2?1250:1080,t+i*.055,.028,[[1,1,.05]])},
 's1-ork':(t,{glide})=>[0,.24].forEach(d=>{glide(t+d,250,390,.13,.05,'sawtooth');glide(t+d+.02,500,700,.1,.03,'triangle')}),
 's1-brr':(t,{glide})=>[0,.16,.32].forEach((d,i)=>glide(t+d,620+i*90,1250+i*90,.26,.04,'triangle')),
 's1-knock':(t,{strike})=>[0,.17,.34].forEach(d=>strike(320,t+d,.11,'WOOD'))
})

const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,part=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
const smooth=t=>t*t*(3-2*t),ramp=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t),back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2
const hold=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
// A wobble that starts at `a` and dies away.
const boing=(t,a,speed=22,fade=5)=>t<a?0:Math.exp((a-t)*fade)*Math.sin((t-a)*speed)
// One-shot sounds and sprays. Late frames catch up; the calm still (dt 0) stays silent.
function cues(list){let n=0;return {reset(){n=0},run(age,dt){if(dt)while(n<list.length&&age>=list[n][0])list[n++][1]()}}}
// A smooth path through [time,x,y,z] keys.
function path(keys,t,out){
 let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++
 const p=keys[i],q=keys[i+1],o=keys[i-1]||p,r=keys[i+2]||q,w=q[0]-p[0],k=part(t,p[0],q[0]),k2=k*k,k3=k2*k
 const at=c=>(2*k3-3*k2+1)*p[c]+(k3-2*k2+k)*w*(q[c]-o[c])/(q[0]-o[0])+(3*k2-2*k3)*q[c]+(k3-k2)*w*(r[c]-p[c])/(r[0]-p[0])
 return out.set(at(1),at(2),at(3))
}
// ---------- the landmark: the town's tiger skis down the roof ----------
// Built by opera() in evenings.js; `live` and `sparks` come from there. Returns {start, draw(age,t)}.
export function rooftopTiger(kit,{live,sparks,judges,sfx,reduce}){
 const {box,ball,mesh,vec,lit,ink,snow,red}=kit,fur='#ef8a2c',cream='#fff0d6',dark='#33211f',size=1.22
 const joint=(p,x=0,y=0,z=0)=>live(x,y,z,p),blob=(p,c,x,y,z,a,b=a,d=a)=>{const m=ball(p,c,1,x,y,z);m.scale.set(a,b,d);return m}
 const tube=(p,c,pts,r)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,r,8),c)
 // Where he sits, and where the ice floe waits. The two planes are the two halves of the ramp.
 const seat=vec(2.5,3.42,-4.45),floe=vec(-.32,.24,.02),ramp3=(x,z)=>Math.min(.3+.062*(x+6.6)-.956*(z+2),.3+.1994*(x+6.6)-.3228*(z+2))

 const cat=live(),torso=joint(cat);cat.scale.setScalar(size);cat.rotation.order='YXZ'
 blob(torso,fur,0,.27,0,.25,.35,.21);blob(torso,cream,0,.24,.065,.165,.27,.165)
 for(const d of [-1,1])for(let k=0;k<3;k++)blob(torso,dark,d*.195,.1+k*.15,.055,.075,.022,.12).rotation.z=d*(.35-k*.1)
 mesh(torso,new T.TorusGeometry(.155,.06,8,18),red,0,.55,0).rotation.x=Math.PI/2;for(const y of [.5,.36])box(torso,y>.4?red:snow,.1,.14,.05,.12,y-.05,.21).rotation.x=-.12
 const head=joint(torso,0,.78,.02);blob(head,fur,0,0,0,.29,.25,.24)
 for(const d of [-1,1]){
  blob(head,cream,d*.065,-.085,.19,.095,.07,.075);blob(head,cream,d*.105,.045,.2,.066,.07,.035);ball(head,ink,.04,d*.1,.04,.225);ball(head,lit('#ffffff'),.013,d*.1+.014,.058,.262)
  for(let k=0;k<2;k++)blob(head,dark,d*.245,-.02-k*.085,.09,.07,.02,.075).rotation.z=d*.3
  blob(head,dark,d*.075,.17,.165,.05,.018,.035).rotation.z=-d*.5
  blob(head,fur,d*.215,.2,-.02,.085,.095,.05);blob(head,'#ffc3a8',d*.215,.2,.02,.05,.06,.03)
 }
 blob(head,'#8e3b3f',0,-.045,.262,.042,.028,.03);tube(head,dark,[vec(-.07,-.115,.262),vec(-.03,-.135,.268),vec(0,-.1,.27),vec(.03,-.135,.268),vec(.07,-.115,.262)],.009);bake(head)
 // Closed eyes: for blinking, and for looking as if nothing whatsoever has happened.
 const lids=joint(head);for(const d of [-1,1]){blob(lids,fur,d*.102,.045,.208,.074,.078,.048);tube(lids,dark,[vec(d*.05,.03,.262),vec(d*.1,.012,.27),vec(d*.15,.03,.252)],.01)}bake(lids)
 const bobble=p=>{const g=joint(p);mesh(g,new T.ConeGeometry(.145,.3,14),red,0,.16,0);mesh(g,new T.TorusGeometry(.135,.045,7,18),snow,0,.02,0).rotation.x=Math.PI/2;ball(g,snow,.06,0,.33,0);bake(g);return g}
 const hat=bobble(head);hat.position.y=.21;const lost=bobble(live());lost.parent.scale.setScalar(size)
 const arms=[-1,1].map(d=>{const a=joint(torso,d*.2,.46,.02);a.rotation.order='ZXY';blob(a,fur,0,-.15,0,.068,.19,.072);for(let k=0;k<2;k++)blob(a,dark,d*.02,-.11-k*.09,.012,.056,.018,.07);blob(a,cream,0,-.31,.01,.072,.062,.075);bake(a);return a})
 const ski=p=>{box(p,'#2f8fd0',.115,.03,1.25,0,-.065,.1);box(p,'#2f8fd0',.115,.03,.2,0,-.03,.8).rotation.x=-.42;box(p,snow,.118,.032,.16,0,-.064,.42);return p}
 const legs=[-1,1].map(d=>{const a=joint(cat,d*.125);blob(a,fur,0,-.12,0,.095,.17,.11);blob(a,dark,d*.03,-.13,.02,.075,.02,.095);const foot=joint(a,0,-.27,0);blob(foot,cream,0,0,.05,.09,.055,.13);const s=ski(joint(foot));bake(s);bake(foot);bake(a);return {a,foot,s}})
 const curl=[vec(),vec(.16,-.05,-.13),vec(.4,.02,-.17),vec(.52,.27,-.14),vec(.46,.52,-.1)],tail=joint(torso,.03,.05,-.17);tube(tail,fur,curl,.052)
 const line=new T.CatmullRomCurve3(curl);for(let k=0;k<5;k++){const u=.3+k*.15,m=mesh(tail,new T.CylinderGeometry(.058,.058,.045,10),dark);m.position.copy(line.getPoint(u));m.quaternion.setFromUnitVectors(vec(0,1,0),line.getTangent(u))}ball(tail,dark,.062,...curl[4].toArray());bake(tail);bake(torso)
 // His skis stand in the snow beside him, as skis do outside every door here.
 const parked=live(seat.x-.72,seat.y,seat.z);parked.scale.setScalar(size);for(const d of [-1,1]){const s=ski(joint(parked,d*.09,.5,0));s.rotation.set(-Math.PI/2,0,d*.07)}bake(parked);blob(parked,snow,0,0,0,.24,.09,.16)
 const ice=live();for(const [x,z,r] of [[0,0,.78],[.42,.12,.5],[-.45,.05,.48]])mesh(ice,new T.CylinderGeometry(r,r*.94,.12,9),x?'#e3f0fb':'#f4faff',x,-.03-Math.abs(x)*.01,z).scale.z=.72;bake(ice)

 // The small bronze boy who is always furious. In December somebody lends him a scarf.
 const bronze='#c08a4c',shade='#3d2415',boy=live(4,.3,-2.2),body=joint(boy,0,.24,0);mesh(boy,new T.CylinderGeometry(.42,.48,.24,20),'#77809c',0,.1,0);boy.rotation.y=-.3;boy.scale.setScalar(1.28)
 blob(body,bronze,0,.4,0,.165,.2,.14);blob(body,bronze,0,.32,.04,.15,.14,.135);blob(body,bronze,-.09,.13,0,.075,.17,.08);blob(body,bronze,-.09,.02,.05,.07,.04,.115)
 mesh(body,new T.TorusGeometry(.115,.05,8,18),red,0,.57,0).rotation.x=Math.PI/2;box(body,red,.09,.2,.05,.08,.46,.15).rotation.x=-.1
 const kick=joint(body,.09,.27,0);blob(kick,bronze,0,-.11,.02,.075,.15,.08);blob(kick,bronze,0,-.23,.07,.07,.04,.115);bake(kick)
 // Brows like a thundercloud and a mouth that is all complaint.
 const roar=joint(body,0,.78,0);blob(roar,bronze,0,0,0,.215,.2,.2);blob(roar,shade,0,-.085,.165,.095,.062,.05);blob(roar,'#e58d72',0,-.115,.185,.055,.025,.035);blob(roar,bronze,0,-.01,.205,.03,.026,.03);blob(roar,bronze,0,.2,.02,.05,.04,.06)
 for(const d of [-1,1]){blob(roar,bronze,d*.13,-.05,.125,.07,.065,.065);blob(roar,shade,d*.08,.045,.183,.03,.022,.022);blob(roar,shade,d*.085,.1,.172,.065,.02,.03).rotation.z=d*.55;blob(roar,bronze,d*.212,-.02,0,.025,.045,.035)}bake(roar)
 const fists=[-1,1].map(d=>{const a=joint(body,d*.15,.52,0);blob(a,bronze,0,-.12,0,.05,.15,.05);ball(a,bronze,.07,0,-.26,0);a.rotation.z=d*.6;bake(a);return a});bake(body);bake(boy)

 // Marks for style, out of twenty. One of the judges is hard to please.
 const print=(text,c)=>{const q=document.createElement('canvas');q.width=128;q.height=96;const x=q.getContext('2d');x.fillStyle='#f2e8d2';x.fillRect(0,0,128,96);x.strokeStyle=c;x.lineWidth=9;x.strokeRect(5,5,118,86);x.fillStyle=c;x.font='bold 76px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,64,52);const m=new T.CanvasTexture(q);m.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:m,side:T.DoubleSide})}
 const full=print('20','#1d5b86'),zero=print('0','#b3202f'),board=new T.PlaneGeometry(.78,.585)
 const cards=[...judges,boy].map((g,n)=>{const c=live(g.position.x,0,g.position.z+.12);box(c,'#7d4d32',.05,.8,.04,0,.4,-.03);bake(c);c.add(new T.Mesh(board,n<judges.length?full:zero)).children.at(-1).position.y=.95;return c})
 const circle=new T.RingGeometry(.86,1,40).rotateX(-Math.PI/2),rings=[0,1,2].map(()=>{const m=new T.Mesh(circle,new T.MeshBasicMaterial({color:'#d8ecff',transparent:true,depthWrite:false}));live().add(m);return m})

 const lip=3.95,down=5.3,sunk=7.75,out=8.5,home=9.6
 const slope=[[1.35,seat.x,0,seat.z],[1.9,1.5,0,-4.32],[2.45,.05,0,-3.75],[3,.85,0,-3],[3.5,-2.1,0,-2.4],[lip,-1.75,0,-1.8]]
 const p=vec(),q=vec(),from=vec(-1.75,ramp3(-1.75,-1.8),-1.8),spot=vec()
 const ground=(v,t)=>{path(slope,t,v);v.y=lerp(seat.y,ramp3(v.x,v.z),ramp(t,1.95,2.2))+.25*arc(part(t,1.9,2.25));return v}
 const wet=(n,speed,y=.3)=>sparks.puff(spot.set(floe.x,y,floe.z),{n,speed,color:'#bfe4ff',life:.9,gravity:6})
 const list=cues([
  [1.1,()=>sfx('hop')],[1.4,()=>sfx('s1-wheee')],[2.35,()=>sfx('s1-carve')],[2.95,()=>sfx('s1-carve')],[3.5,()=>sfx('s1-carve')],[lip,()=>sfx('whoosh')],
  [down,()=>{sfx('land');wet(70,2.6)}],[5.75,()=>{sfx('s1-cheer');sfx('pop')}],[6.05,()=>sfx('s1-stamp')],[6.6,()=>sfx('s1-crack')],[7.1,()=>sfx('s1-blub')],[7.7,()=>{sfx('plop');wet(18,1.3)}],
  [out,()=>{sfx('s1-splash');sfx('s1-yowl');wet(130,4.6)}],[home,()=>{sfx('land');sparks.puff(spot.copy(seat),{n:40,speed:2})}],
  ...[9.8,9.95,10.1,10.25].map(t=>[t,()=>{sfx('hop');sparks.puff(spot.copy(seat).setY(4.4),{n:34,speed:2.6,color:'#bfe4ff',life:.6})}]),[10.55,()=>sfx('knock')]
 ])
 let carve=0
 return {
  start(){list.reset();carve=0;sfx('s1-carillon')},
  // `s` is the age of the show; any other time he is just a tiger enjoying the view.
  draw(s,t,dt){
   const on=s>=0&&s<landmark.dur;if(!on)s=0;else if(!reduce)list.run(s,dt)
   // The pose: how high the hips are, how each leg swings, how far he leans.
   const up=back(part(s,.55,.95))*(1-ramp(s,home+.75,home+1)),glide=hold(s,1.3,1.5,lip-.15,lip),fly=hold(s,lip,lip+.25,down-.25,down),pose=hold(s,down-.12,down+.05,out-.1,out),leap=hold(s,out,out+.08,home-.1,home)
   let yaw=-.12,pitch=0,roll=0,y=0;cat.visible=lost.visible=true
   if(s<1.35){p.copy(seat);p.y+=.5*arc(part(s,.75,1.1));yaw=lerp(yaw,-1.35,ramp(s,.85,1.3))}
   else if(s<lip){
    ground(p,s);ground(q,Math.min(lip,s+.04));if(s>lip-.04){q.copy(p);ground(p,s-.04)}
    const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz)||1;yaw=Math.atan2(dx,dz);pitch=-Math.atan2(q.y-p.y,len);if(s>lip-.04)p.copy(q)
    const side=.2;roll=s>2.1?Math.atan((ramp3(p.x+dz/len*side,p.z-dx/len*side)-ramp3(p.x,p.z))/side):0;yaw=lerp(-1.35,yaw,ramp(s,1.35,1.6))
    if(on&&!reduce&&s>2.2&&s>carve){carve=s+.05;sparks.puff(p,{n:9,speed:1.5,color:'#ffffff',life:.55,gravity:4})}
   }else if(s<down){const f=part(s,lip,down);p.lerpVectors(from,floe,f);p.y+=2.1*arc(f)*(1-.25*f);yaw=lerp(.62,.78,f);pitch=lerp(-.3,.05,ramp(f,.55,1))}
   else if(s<out){p.copy(floe);yaw=.78;p.y-=.12*Math.max(0,boing(s,down,14,4))+2.1*ramp(s,6.75,sunk)**1.3;roll=.07*Math.sin(s*11)*hold(s,6.55,6.7,7.4,7.7)}
   else if(s<home){const f=part(s,out,home);p.lerpVectors(floe,seat,smooth(f));p.y+=2.3*arc(f)-1.9*(1-ramp(f,0,.12));yaw=.78+(TAU-.9)*smooth(f)}
   else{p.copy(seat);yaw=-.12+.42*Math.sin(s*38)*hold(s,9.75,9.8,10.35,10.45)}
   const sit=(1-up)*(s<1.35||s>=home?1:0),puffed=.13*leap+.1*hold(s,home,home+.1,10.3,10.6),squash=.16*boing(s,home,20,6)+.13*boing(s,.95,20,7)+.1*boing(s,down,18,6)
   cat.position.copy(p);cat.rotation.set(pitch,yaw,roll);cat.scale.set(size*(1+puffed+squash),size*(1-squash),size*(1+puffed+squash))
   // Knees bent for the landing: one ski ahead, one behind, arms wide. The only way to land.
   const hip=lerp(lerp(.35-.09*glide,.27,pose),.13,sit),wild=Math.sin(s*40)*leap;torso.position.y=hip+.02*Math.sin(t*2.2)*sit
   torso.rotation.set(-pitch*.75*glide+.42*glide+1.3*fly-.04*pose-.2*leap,0,-roll*.7*glide);head.rotation.set(-.3*glide-1.05*fly-.06*pose,0,0)
   legs.forEach(({a,foot,s:own},k)=>{const d=k?1:-1;a.position.y=hip;a.scale.y=lerp(hip/.35,1,sit);a.rotation.set(-1.4*sit-d*.72*pose+.1*fly+d*wild*.8,d*.28*sit,d*.45*leap);foot.rotation.set(-a.rotation.x*(1-sit)*(1-leap)+.5*sit,d*.2*fly,0);own.visible=s>.8&&s<out})
   arms.forEach((a,k)=>{const d=k?1:-1;a.rotation.set(-.42*sit+.75*glide*(1-pose)+.55*fly,0,d*(.12+.3*glide+.2*fly+1.38*pose+1.9*leap+wild*.4+.06*Math.sin(s*9+k)*pose))})
   tail.rotation.set(0,0,.16*Math.sin(t*1.7)-.5*fly+.35*pose+.5*Math.sin(s*30)*leap)
   // Glances: a proud look round, then one downwards as the ice gives way.
   const worry=hold(s,6.6,6.72,7.6,7.7),proud=on?ramp(s,10.4,10.65):0,look=on?0:.38*Math.sin(t*.55)
   head.rotation.x+=.42*worry-.2*proud;head.rotation.y=look+.35*hold(s,5.7,5.85,6.2,6.35)+.3*hold(s,.1,.25,.4,.5);head.rotation.z=.07*Math.sin(t*.8)*sit
   lids.visible=proud>.5||(s>5.35&&s<6.55)||(!on&&t%3.7<.13);hat.position.y=.21+.25*hold(s,out,out+.12,home-.05,home+.1)+.12*fly
   const gone=s>7.45&&s<out;hat.visible=!gone;lost.parent.visible=gone;lost.parent.position.set(floe.x+.05,.19+.03*Math.sin(s*7),floe.z);lost.rotation.z=.25*Math.sin(s*5)
   // The skis come home by themselves, a moment later.
   parked.visible=s<.8||s>10.3;const drop=part(s,10.3,10.55);parked.position.y=seat.y+(s>10.3?1.8*(1-drop*drop):0);parked.rotation.z=.22*boing(s,10.55,24,6)
   const under=ramp(s,6.75,7.5)*(1-ramp(s,9.3,10.2));ice.position.set(floe.x,floe.y+.025*Math.sin(t*1.5)-.12*Math.max(0,boing(s,down,14,4))-.55*under,floe.z);ice.rotation.set(.03*Math.sin(t*1.2),0,.04*Math.sin(t*.9)+.1*boing(s,down,13,3)+.28*ramp(s,6.6,7.3)*(1-ramp(s,9,9.3)))
   rings.forEach((m,k)=>{const at=[down,7.65,out][k],f=part(s,at,at+1.4);m.visible=f>0&&f<1;if(m.visible){m.position.set(floe.x,.225,floe.z);m.scale.setScalar(.3+1.5*(1-(1-f)**2));m.material.opacity=.7*(1-f)}})
   cards.forEach((c,n)=>{const f=back(part(s,5.65+n*.13,5.95+n*.13))*(1-ramp(s,8.15+n*.06,8.4+n*.06)),b=n===judges.length;c.visible=f>.01;c.position.y=(b?1:.3)+(b?.5:.25)*f;c.scale.setScalar(Math.max(.01,f));c.rotation.z=(b?.16:.05)*Math.sin(s*(b?17:6)+n)})
   // Stamp, stamp, stamp. He sulks quietly for the rest of the night.
   const rage=hold(s,5.95,6.1,7.6,7.8),beat=Math.abs(Math.sin((s-6.05)*Math.PI/.72+Math.PI/2));kick.rotation.x=-.5-.55*rage*beat+.5*rage*(1-beat)-.05*Math.sin(t*2);body.position.y=.3+.06*rage*beat;body.rotation.z=.07*rage*Math.sin(s*17);roar.rotation.x=-.3*rage;fists.forEach((a,k)=>a.rotation.x=.9*rage*Math.sin(s*17+k*Math.PI))
  }
 }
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
 // Everything here ends with a heart-shaped waffle and a slice of brown cheese.
 const waffle=joint(scene),plate=joint(waffle),cheese=joint(waffle);mesh(plate,new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:true,bevelSize:.05,bevelThickness:.04,bevelSegments:2}),'#ffc05a',0,0,-.06)
 for(let k=-1;k<=1;k++){box(plate,'#dc8f35',.05,k?.98:1.05,.03,k*.4,k?.06:-.16,.11);box(plate,'#dc8f35',[.8,1.55,1.5][k+1],.05,.03,0,k*.37+.02,.11)}bake(plate)
 box(cheese,'#7d3d1c',.82,.62,.07,0,0,0);box(cheese,'#9a5227',.74,.54,.02,0,0,.035);bake(cheese);waffle.visible=false

 const out=[.95,1.4,1.85],land=out.map(t=>t+.8),flee=[5.2,5.42,5.64],pools=[vec(-1.88,.2,.35),vec(-3.4,.2,.55),vec(-4.05,.2,.3)],hole=vec(-2.68,.2,.62),lip=vec(-2.68,.43,.2),inside=vec(-2.68,.4,-.42),p=vec()
 const spray=(at,n,speed)=>sparks.puff(at,{n,speed,color:'#bfe4ff',life:.9,gravity:6})
 const list=cues([
  [0,()=>sfx('s1-giggle')],[.88,()=>{sfx('s1-door');sfx('s1-wheee',.05)}],[1.4,()=>sfx('s1-wheee')],[1.85,()=>sfx('s1-wheee')],
  ...land.map((t,n)=>[t,()=>{sfx('s1-splash');spray(pools[n],n===2?110:60,n===2?4.4:3.2)}]),
  [3.5,()=>sfx('s1-chatter')],[4.05,()=>{sfx('plop');spray(hole,24,1.6)}],[4.75,()=>sfx('s1-ork')],[5.15,()=>sfx('s1-brr')],
  ...flee.map((t,n)=>[t,()=>spray(pools[n],36,2.6)]),[6.4,()=>sfx('s1-door')],[7.12,()=>spray(hole,40,2.6)],[7.65,()=>sfx('land')],[7.95,()=>sfx('s1-knock')],[8.45,()=>sfx('s1-door')],[9.2,()=>sfx('pop')],[9.4,()=>sfx('s1-door')],[9.7,()=>{sfx('pop');sfx('s1-giggle',.1)}],[10.4,()=>{sfx('splat');sfx('heart',.1)}],[11.4,()=>sfx('plop')]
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
  id:'sauna',spots:[[-2.95,.85,-.2,.95]],sound:'',dur:12,still:4.75,look:{at:vec(-2.75,.95,.2),close:2.25},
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
   // Out of the chimney like toast: flip, catch the cheese, and back down for whoever is hungriest.
   const f=part(t,9.7,11.45),high=ramp(f,0,.3)*(1-ramp(f,.8,1)),slap=.2*boing(t,10.4,20,5);waffle.visible=f>0&&f<1;waffle.position.set(-2.68,1.5+.72*high+.04*Math.sin(t*4)-.25*Math.max(0,slap),-.5);waffle.scale.set((.05+.38*high)*(1+slap),(.05+.38*high)*(1-slap),.4);waffle.rotation.set(-TAU*ramp(f,0,.34),0,.1*Math.sin(t*5))
   cheese.visible=t>10.12;cheese.position.set(0,.05+3.2*(1-part(t,10.12,10.4)**2),.17);cheese.rotation.z=.75-.55*part(t,10.12,10.4)
   for(const m of steam)m.visible=false
  },
  end(){swell(0);door.rotation.y=0;watcher.rotation.y=0;watcher.scale.y=.42;for(const o of [seal,waffle,...crowns,...bathers.map(b=>b.g)])o.visible=false;ripple.clear()},
  // Somebody is telling jokes in there: the walls shake and steam slips past the door.
  idle(t){
   const k=(t+2)%4.6,joke=reduce?0:hold(k,0,.3,1.3,1.6)
   swell(joke*(.05+.03*Math.sin(t*30)));door.rotation.y=-.2*joke*(.6+.4*Math.sin(t*24))
   steam.forEach((m,n)=>{const f=k/1.9-n*.16;m.visible=f>0&&f<1;if(m.visible){m.position.set(-2.55+f*.35+n*.05,.75+f*.75,-.02+f*.1);m.scale.setScalar((.05+.13*f)*Math.min(1,(1-f)*3))}})
  }
 }
}
