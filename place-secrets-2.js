import * as T from './vendor/three.module.min.js'
import {fuse,canvas} from './scenery.js'

// The secrets of the last three landings: a fin in the harbour, two ears behind a rock and
// a wooden toy that blinks. Every pose is worked out from the age of the story, so a slow
// phone skips frames but never skips the plot.
export const found={
 surfing:['Santa caught the wave. The koala stuck the landing.','Even a shark may dress up for Christmas. If it is a shark.'],
 alpacas:['Fa la la la llama! (They are alpacas. They do mind.)','One of the rocks is all ears.'],
 alebrije:['Carved from wood, painted with dreams. It roars confetti.','One of the toys for sale is only pretending to be made of wood.']
}
const TAU=Math.PI*2,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t)
const back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2,hold=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
// A wobble that starts hard at `from` and rings out.
const ring=(t,from,speed=16,fade=4)=>t<from?0:Math.sin((t-from)*speed)*Math.exp((from-t)*fade)
const chance=k=>{const s=Math.sin(k*127.1+3.7)*43758.5;return s-Math.floor(s)}
const dummy=new T.Object3D(),shade=new T.Color()

export function hide(i,ctx){return [surfing,alpacas,alebrije][i-3](ctx)}

// Small makers shared by the three.
function maker({scene,kit}){
 const live=(p,x=0,y=0,z=0)=>{const o=kit.group(p,x,y,z);o.userData.live=true;return o}
 // One moving part: draw into it, and it becomes a single mesh.
 const piece=(p,x,y,z,draw)=>{const o=live(p,x,y,z);draw(o);return fuse(o)}
 const stage=()=>{const o=live(scene);o.visible=false;return o}
 const cyl=(p,c,top,bottom,h,x=0,y=0,z=0,n=16)=>kit.mesh(p,new T.CylinderGeometry(top,bottom,h,n),c,x,y,z)
 // Paint a shape by position, for stripes and pale bellies.
 const dyed=new T.MeshStandardMaterial({vertexColors:true,roughness:.6})
 const dye=(p,geo,pick,x=0,y=0,z=0)=>{
  const a=geo.attributes.position,c=[]
  for(let k=0;k<a.count;k++){shade.set(pick(a.getX(k),a.getY(k),a.getZ(k)));c.push(shade.r,shade.g,shade.b)}
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3));return kit.mesh(p,geo,dyed,x,y,z)
 }
 return {live,piece,stage,cyl,dye}
}
// Beats that happen once: sounds and sparks. Calm mode holds a single picture and skips them.
function cues(...list){let n=0;return {reset(){n=0},run(age,dt){while(dt&&n<list.length&&age>=list[n][0])list[n++][1]()}}}
// Drops, hearts and other bits thrown from set places at set moments.
// Each throw is {t,at:[x,y,z],n,speed,rise,size,life,wide}.
function shower(parent,geo,material,throws,{gravity=6,drag=0,colors,turn=0,floor=-9}={}){
 const n=throws.reduce((s,e)=>s+e.n,0),o=new T.InstancedMesh(geo,material,n),from=throws.flatMap(e=>Array(e.n).fill(e))
 o.frustumCulled=false;o.visible=false;parent.add(o)
 if(colors)for(let k=0;k<n;k++)o.setColorAt(k,shade.set(colors[k%colors.length]))
 return {o,step(age){
  o.visible=true
  for(let k=0;k<n;k++){
   const e=from[k],t=age-e.t,a=chance(k)*TAU,r=Math.sqrt(chance(k+99)),f=t/(e.life||1.1)
   if(f<=0||f>=1)dummy.scale.setScalar(0)
   else{
    const u=drag?(1-Math.exp(-drag*t))/drag:t,y=e.at[1]+u*e.rise*(.45+.75*chance(k+7))-gravity*t*t/2
    dummy.position.set(e.at[0]+Math.cos(a)*r*(e.wide||.2)+Math.cos(a)*r*u*e.speed+(turn?.16*Math.sin(t*3+k):0),Math.max(floor,y),e.at[2]+Math.sin(a)*r*u*e.speed*(turn?1:.45))
    dummy.scale.setScalar(e.size*(.5+chance(k+31))*Math.min(1,t*12)*(1-f**4));dummy.rotation.set(turn*.35*Math.sin(t*4+k),turn*Math.sin(t*2.6+k*2),turn*.5*Math.sin(t*3+k))
   }
   dummy.updateMatrix();o.setMatrixAt(k,dummy.matrix)
  }
  o.instanceMatrix.needsUpdate=true
 }}
}

// ---------- the harbour: a fin in a tiny hat, and the surf that follows ----------
function surfing({scene,world,kit,guide,sparks,sfx}){
 const {mesh,ball,box,cone,rod,thread,vec,lit,snow}=kit,{live,piece,stage,cyl,dye}=maker({scene,kit})
 window.Carols?.define?.({
  surfLeap:(t,{glide,hiss})=>{hiss(t,{f:1900,to:600,q:.6,vol:.12,dur:.35});[0,.12,.22,.3].forEach((d,k)=>glide(t+.15+d,1500+k*260,2300+k*200,.08,.025));hiss(t+1,{f:1500,to:300,q:.5,vol:.16,dur:.5})},
  surfSwell:(t,{hiss})=>{hiss(t,{f:160,to:900,q:.4,vol:.26,dur:4.6,attack:2});hiss(t+1.4,{f:2600,to:4200,q:.5,vol:.045,dur:3.4,attack:1.4})},
  // Three twangy bars for the ride.
  surfTwang:(t,{strike,hz})=>[52,52,55,57,59,57,55,52,64,62,59,57,59,62,64,67].forEach((n,k)=>{strike(hz(n),t+k*.15,.07,'BOX');if(k%2===0)strike(hz(n-12),t+k*.15,.06,'BASS')}),
  surfFlop:(t,{hiss,glide,strike})=>{glide(t,620,140,.5,.05,'triangle');hiss(t+.5,{f:1300,to:200,q:.4,vol:.3,dur:.7});strike(110,t+.5,.14,[[1,1,.16]])}
 })
 const HAT='#d3283b',FUR='#fff6e6',SKIN='#f0ae84',SEA='#4f7fa8'
 const hat=p=>piece(p,0,0,0,o=>{cone(o,HAT,.3,.46,0,.24,0).rotation.z=-.1;cone(o,HAT,.13,.3,.1,.47,0).rotation.z=-.9;cyl(o,FUR,.31,.32,.13,0,.03,0);ball(o,FUR,.1,.25,.55,0)})

 // The dolphin points along +x. Its back fin is all that shows at first.
 const dolphin=live(scene);dolphin.rotation.order='YXZ';dolphin.scale.setScalar(1.18)
 const bend=geo=>{const p=geo.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,p.getY(k)-.13*p.getX(k)**2);geo.computeVertexNormals();return geo}
 const hull=[[-1.1,.02],[-1,.07],[-.75,.13],[-.4,.24],[0,.33],[.35,.34],[.62,.28],[.8,.2],[.87,.115],[1,.085],[1.12,.07],[1.17,.01]]
 fuse((()=>{
  const g=new T.LatheGeometry(new T.CatmullRomCurve3(hull.map(([x,r])=>vec(r,x,0))).getPoints(34).map(p=>new T.Vector2(Math.max(.001,p.x),p.y)),20);g.rotateZ(-Math.PI/2)
  dye(dolphin,bend(g),(x,y,z)=>y+.13*x*x<-.07-.05*Math.sin(x*3)?'#e9f1f4':SEA)
  const s=new T.Shape();s.moveTo(-.3,0);s.quadraticCurveTo(-.24,.42,-.42,.62);s.quadraticCurveTo(.12,.5,.32,0);s.closePath()
  const f=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:8});f.translate(0,0,-.025)
  mesh(dolphin,f,'#416d95',.02,.27,0)
  for(const d of [-1,1]){
   const arm=ball(dolphin,'#416d95',1,.32,-.28,d*.32);arm.scale.set(.12,.045,.3);arm.rotation.set(d*.5,d*.6,0)
   ball(dolphin,'#1b2234',.05,.71,.02,d*.225);ball(dolphin,lit('#ffffff'),.018,.735,.045,d*.262)
   thread(dolphin,'#2f5274',[vec(1.1,-.17,d*.06),vec(.93,-.17,d*.11),vec(.78,-.12,d*.205),vec(.68,-.06,d*.25)],.013)
   ball(dolphin,'#f19a94',.045,.64,-.05,d*.245).scale.z=.02
  }
  return dolphin
 })())
 const fluke=piece(dolphin,-1.08,-.15,0,o=>{for(const d of [-1,1]){const l=ball(o,'#416d95',1,-.14,0,d*.2);l.scale.set(.13,.035,.29);l.rotation.y=d*.55}})
 const tiny=hat(dolphin),grand=hat(dolphin);tiny.scale.setScalar(.62);tiny.position.set(-.3,.8,0);tiny.rotation.z=.12
 grand.position.set(.6,.18,0);grand.rotation.z=-.35;grand.scale.setScalar(.95);grand.visible=false
 // Two pale rings where the fin cuts the water.
 const wake=[0,1].map(()=>{const o=mesh(scene,new T.RingGeometry(.86,1,28),new T.MeshBasicMaterial({color:'#ffe9d2',transparent:true,opacity:.4,depthWrite:false}),0,-.04,0);o.rotation.x=-Math.PI/2;return o})

 // Santa in his good bathing suit, and a passenger on the nose of the board.
 const show=stage(),ride=live(show)
 const plank=(x,y,z)=>Math.abs(z)<.05?'#fff6e6':Math.abs(z)<.13?'#e2384a':x<-.8?'#1f9d92':'#ffc64c'
 piece(ride,0,0,0,o=>{const g=new T.SphereGeometry(1,40,16);g.scale(1.35,.06,.36);const p=g.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,p.getY(k)+.1*Math.abs(p.getX(k)/1.35)**3);dye(o,g,plank)})
 const santa=live(ride,.3,.06,0),band=(x,y)=>Math.floor(y*8.5+40)%2?'#d3283b':'#fff3e2'
 piece(santa,0,0,0,o=>{
  for(const d of [-1,1]){ball(o,SKIN,1,d*.25,.05,.07).scale.set(.1,.055,.16);rod(o,SKIN,vec(d*.25,.06,0),vec(d*.19,.36,0),.075);dye(o,new T.CylinderGeometry(.15,.13,.26,14,4),(x,y)=>band(x,y+.42),d*.17,.42,0)}
  const belly=[[.001,-.42],[.2,-.4],[.36,-.25],[.43,-.05],[.4,.14],[.3,.32],[.18,.42],[.001,.45]].map(a=>new T.Vector2(...a));dye(o,new T.LatheGeometry(new T.SplineCurve(belly).getPoints(40).map(p=>new T.Vector2(Math.max(.001,p.x),p.y)),24),(x,y)=>band(x,y+.86),0,.86,0)
  for(let k=0;k<3;k++)ball(o,'#ffc64c',.03,0,.72+k*.13,.425-.05*Math.abs(k-1))
 })
 const arms=[-1,1].map(d=>piece(santa,d*.3,1.14,0,o=>{dye(o,new T.SphereGeometry(.13,14,10),(x,y)=>band(x,y+1.14));rod(o,SKIN,vec(),vec(d*.42,0,.03),.07);ball(o,SKIN,.095,d*.47,0,.03)}))
 const thumb=piece(arms[1],.47,0,.03,o=>{o.scale.setScalar(1.3);ball(o,SKIN,.125,0,0,0);rod(o,SKIN,vec(-.02,.02,.05),vec(-.13,.02,.06),.045);ball(o,SKIN,.047,-.2,.02,.06);rod(o,SKIN,vec(-.02,.02,.05),vec(-.2,.02,.06),.045)})
 const head=piece(santa,0,1.4,0,o=>{
  ball(o,SKIN,.27,0,.05,0);ball(o,FUR,1,0,-.1,.09).scale.set(.27,.24,.2);ball(o,FUR,1,0,-.27,.12).scale.set(.17,.18,.13)
  for(const d of [-1,1]){ball(o,FUR,.11,d*.25,.05,-.03);ball(o,FUR,1,d*.09,-.03,.27).scale.set(.12,.05,.06);ball(o,'#ef8d7a',.05,d*.17,.03,.22);ball(o,'#241a2a',.033,d*.095,.12,.245)}
  ball(o,'#ee8a72',.055,0,.04,.3)
 })
 const own=hat(head),borrowed=hat(head);own.position.y=.2;own.rotation.z=.12;own.scale.setScalar(.95);borrowed.position.set(.03,.3,0);borrowed.rotation.z=-.2;borrowed.scale.setScalar(.55)
 const shades=p=>piece(p,0,0,0,o=>{for(const d of [-1,1]){const l=cyl(o,'#15131f',.095,.095,.04,d*.105,0,0);l.rotation.x=Math.PI/2;box(o,lit('#ff9d5c'),.07,.016,.01,d*.105-.015,.03,.024).rotation.z=.6}box(o,'#15131f',.3,.03,.035,0,.04,0)})
 const worn=shades(head);worn.position.set(0,.12,.27)
 const koala=live(ride,-.86,.1,0),GREY='#9aa3b4'
 piece(koala,0,0,0,o=>{ball(o,GREY,1,0,.24,0).scale.set(.2,.23,.18);ball(o,'#eef0f2',1,0,.23,.06).scale.set(.14,.17,.14);for(const d of [-1,1])ball(o,'#7f8899',1,d*.12,.04,.06).scale.set(.09,.06,.13)
  cyl(o,'#d3283b',.13,.16,.07,0,.42,0);box(o,'#d3283b',.08,.2,.04,.09,.32,.16).rotation.z=.2})
 const paws=[-1,1].map(d=>piece(koala,d*.17,.34,0,o=>{rod(o,GREY,vec(),vec(d*.22,0,.02),.06);ball(o,'#7f8899',.07,d*.24,0,.02)}))
 const bear=piece(koala,0,.55,0,o=>{ball(o,GREY,1,0,.05,0).scale.set(.25,.215,.21);for(const d of [-1,1]){ball(o,GREY,.135,d*.24,.17,-.02);ball(o,'#f3e3e6',.09,d*.24,.17,.06);ball(o,'#1b1a26',.03,d*.11,.08,.19)}ball(o,'#23222f',1,0,.02,.2).scale.set(.055,.085,.05)})
 const lent=shades(bear);lent.position.set(0,.1,.21);lent.scale.setScalar(1.05)
 const loose=live(show),spare=hat(loose),flying=shades(loose)

 // The wave: a long sheet curled over in the vertex shader, with foam along its lip.
 const wave={x:{value:0},h:{value:0},t:{value:0},rider:{value:new T.Vector3(0,0,0)}},WIDE=7,FOOT=-1.2
 const swell=new T.PlaneGeometry(2,1,60,18);swell.translate(0,.5,0)
 const water=new T.Mesh(swell,new T.ShaderMaterial({side:T.DoubleSide,uniforms:wave,
  vertexShader:`uniform float x,h;varying vec3 p;varying float u,s,k;
  void main(){s=position.x;u=position.y;k=smoothstep(-1.,-.1,s)*(1.-smoothstep(.5,1.,s));float q=h*k,a=u*3.1416*(.72+.62*smoothstep(-.5,.3,s));
   p=vec3(x+s*${WIDE}.,-.1+q*.5*(1.-cos(a)),${FOOT}-q*.5*sin(a)-q*.33*a/3.1416);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float t,h;uniform vec3 rider;varying vec3 p;varying float u,s,k;
  float n(vec2 q){return sin(q.x*2.3+sin(q.y*1.7+t))*sin(q.y*2.9-t*1.3+sin(q.x*1.1));}
  void main(){float up=clamp(p.y/2.4,0.,1.);vec3 o=mix(vec3(.02,.17,.29),vec3(.05,.5,.56),smoothstep(0.,.75,up));o=mix(o,vec3(.98,.62,.42),smoothstep(.55,1.,up)*.55);
   float lines=smoothstep(.72,1.,sin(u*34.-t*5.+sin(p.x*1.3+t)*1.6));o+=lines*vec3(.2,.32,.32)*.55*(1.-up*.4);
   float broken=smoothstep(.12,.55,s)*(.55+.45*n(p.xy*2.4+vec2(t*2.,0.))),lip=smoothstep(.83,.97,u+.05*n(p.xy*3.)),base=smoothstep(.12,.02,u+.03*n(p.xy*4.));
   float behind=p.x-rider.x,trail=rider.z*smoothstep(.2,.7,behind)*(1.-smoothstep(1.5,4.5,behind))*smoothstep(.16+behind*.05,.02,abs(p.y-rider.y-behind*.12+.03*n(p.xx*5.)));
   o=mix(o,vec3(1.,.93,.87),clamp(max(max(lip,broken*.85),max(base*.8,trail)),0.,1.));if(k*h<.03)discard;gl_FragColor=vec4(o,1.);
   #include <colorspace_fragment>
  }`}))
 water.frustumCulled=false;show.add(water)
 const suds=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial({color:'#fff4ea',roughness:.9,emissive:'#5f565f'}),46);suds.frustumCulled=false;show.add(suds)
 function roll(x,h,t){
  wave.x.value=x;wave.h.value=h;wave.t.value=t;water.visible=suds.visible=h>.02
  if(!suds.visible)return
  for(let k=0;k<46;k++){
   const s=-.55+k/45*1.4,e=smooth(part(s,-1,-.1))*(1-smooth(part(s,.5,1))),q=h*e,a=Math.PI*(.72+.62*smooth(part(s,-.5,.3))),j=chance(k)
   dummy.position.set(x+s*WIDE,-.12+q*.5*(1-Math.cos(a))+.06*Math.sin(t*9+k*2),FOOT-q*.5*Math.sin(a)-q*.33*a/Math.PI+.08);dummy.rotation.set(0,0,0)
   dummy.scale.setScalar((.09+.15*j)*Math.min(1,q)*(.8+.3*Math.sin(t*7+k*4))*(.45+.75*part(s,-.5,.2)));dummy.updateMatrix();suds.setMatrixAt(k,dummy.matrix)
  }
  suds.instanceMatrix.needsUpdate=true
 }
 const Z=-2.35,SPOT=3.25,PAL=4.65
 const spray=shower(show,new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:'#e8f4fa',roughness:.4,emissive:'#5f7f92'}),[
  {t:.62,at:[-.5,0,Z],n:16,speed:1.1,rise:3.4,size:.075},{t:1.72,at:[2.1,0,Z],n:24,speed:1.5,rise:4,size:.085},
  {t:7.05,at:[SPOT,.1,-2],n:46,speed:2.1,rise:5.2,size:.11,life:1.15},{t:8.42,at:[PAL,0,-2],n:12,speed:1,rise:2.6,size:.07},{t:8.85,at:[SPOT,0,-2],n:14,speed:1,rise:2.8,size:.07}
 ],{gravity:7,floor:-.2})
 const at=vec(),shot={at:vec(1.9,1.5,-2),close:1.32},ferry=world.children.find(o=>o.position.z===-3.6),from={x:0,z:0,yaw:0}
 const splash=(x,n)=>sparks.puff(at.set(x,.1,-1.9),{n,speed:2.6,color:'#ffe9d6',life:.9,gravity:6})
 const cue=cues([0,()=>sfx('plop')],[.6,()=>{sfx('surfLeap');splash(-.5,14)}],[1.7,()=>splash(2.1,18)],[1.9,()=>sfx('surfSwell')],[2.9,()=>sfx('surfTwang')],[4.75,()=>sfx('whirl')],[6.55,()=>sfx('surfFlop')],[7.05,()=>splash(SPOT,46)],[7.5,()=>sfx('land')],[8.4,()=>sfx('plop')],[8.85,()=>{sfx('plop');sfx('hoho')}],[9.3,()=>sfx('bells')])
 function circle(t){
  const a=t*.62,x=.28+.72*Math.cos(a),z=-2.55+.42*Math.sin(a);dolphin.position.set(x,-.38+.03*Math.sin(t*2.1),z)
  dolphin.rotation.set(0,Math.atan2(-.42*Math.cos(a),-.72*Math.sin(a)),.05*Math.sin(t*2.1));tiny.rotation.z=.12+.1*Math.sin(t*2.6)
  wake.forEach((o,k)=>{const f=(t*.5+k*.5)%1;o.visible=true;o.position.x=x;o.position.z=z;o.scale.set(.35+f*.75,.16+f*.3,1);o.material.opacity=.5*(1-f)})
 }
 circle(0)
 return {
  id:'surfing',spots:[[.28,.25,-2.55,1.05]],dur:11,still:5.68,look:shot,
  begin(){cue.reset();show.visible=true;from.x=dolphin.position.x;from.z=dolphin.position.z;from.yaw=dolphin.rotation.y;for(const o of wake)o.visible=false},
  step(t,dt){
   cue.run(t,dt);spray.step(t)
   // The camera leans in for the last joke.
   const near=ease(t,7.3,8.7);shot.at.set(lerp(1.9,2.9,near),lerp(1.5,.95,near),-2);shot.close=lerp(1.32,1.75,near)
   // First the fin freezes, caught out. Then up comes the smile that belongs to it.
   const dip=ease(t,.2,.6),leap=part(t,.62,1.72),up=t>8.2
   dolphin.visible=t<1.95||up
   if(!up){
    const y=leap?-.35+2.75*arc(leap):lerp(-.38,-1.2,dip)
    dolphin.position.set(leap?lerp(-.6,2.2,leap):lerp(from.x,-.6,dip),y-1.2*part(t,1.72,1.95),leap?-2.1:from.z)
    dolphin.rotation.set(.35*Math.sin(leap*Math.PI),lerp(from.yaw,Math.round(from.yaw/TAU)*TAU,dip),leap?1.05*(1-2*leap):.05*Math.sin(t*40)*(1-dip));fluke.rotation.z=.5*Math.sin(t*16)
   }else{
    // He comes back wearing the wrong hat.
    const k=back(part(t,8.42,8.95))*(1-ease(t,10.1,10.7));dolphin.position.set(PAL,lerp(-1.6,.5,k)+.05*Math.sin(t*4),-1.95)
    dolphin.rotation.set(0,-.45,1.2+.12*Math.sin(t*5)*k)
   }
   tiny.visible=!up;grand.visible=up
   // The swell gathers, runs across the harbour and lifts the ferry as it goes.
   const x=lerp(10.6,2.6,part(t,1.9,5.9)-.12*Math.sin(part(t,1.9,5.9)*Math.PI)),h=2.55*ease(t,1.9,3.1)*(1-ease(t,6.6,7.9))
   roll(x-1.5*part(t,5.9,7.9),h,t)
   if(ferry){const e=h*Math.exp(-(((ferry.position.x-x-1)/4)**2));ferry.position.y+=e*.75;ferry.rotation.z+=.09*e*Math.sin(t*3)}
   // Santa rides, carves, and leaves the lip altogether.
   const fly=part(t,4.75,5.85),wob=hold(t,5.9,6.05,6.5,6.6),off=part(t,6.55,7.05),calm=ease(t,6.6,7.6),gone=ease(t,9.9,11)
   ride.visible=t>2.2
   ride.position.set(lerp(x-1.1-.3*Math.sin(t*2.4)*(1-calm),2.25,calm)-9*gone,lerp(.95+.32*Math.sin(t*2.6+1.2),.02+.05*Math.sin(t*3.2),calm)*Math.min(1,.2+h*.4+calm)+2.3*arc(fly),-1.75)
   ride.rotation.set(.3*(1-calm),.12*Math.sin(t*2.4)*(1-calm),(.16*Math.cos(t*2.6+1.2)+.1)*(1-calm)*(1-part(t,4.6,4.8)*(1-part(t,5.85,6)))+TAU*smooth(fly)+.14*Math.sin(t*26)*wob-.07*ring(t,7.5,9)+.04*Math.sin(t*3)*calm)
   wave.rider.value.set(ride.position.x,ride.position.y,fly>0&&fly<1||calm>.3?0:1)
   own.visible=off<=0;borrowed.visible=t>8;worn.visible=t<6.75;lent.visible=t>=7.5;thumb.visible=t>8
   const crouch=.16*hold(t,4.45,4.7,4.8,4.95)+.2*ring(t,5.85,14,5)
   if(t<8){
    santa.visible=off<1;santa.position.set(lerp(.3,SPOT-ride.position.x,off),.06+1.5*arc(off)-.6*off,off*.2);santa.rotation.set(-.25*wob,.25,.1*Math.sin(t*2.6)-.34*wob*Math.sin((t-5.9)*7)-2.6*off);santa.scale.set(1+crouch*.5,1-crouch,1+crouch*.5)
    arms[0].rotation.z=-.15-.3*Math.sin(t*3)-fly*(1-fly)*3.4+wob*Math.sin(t*24)*1.5-off;arms[1].rotation.z=.35+.3*Math.sin(t*3+1)+fly*(1-fly)*3.4-wob*Math.cos(t*24)*1.5+off
    head.rotation.set(0,-.55+.55*fly,.08*Math.sin(t*5))
   }else{
    // First a thumb, then the rest of him, in a hat several sizes too small.
    const hand=back(part(t,8.55,8.9)),k=smooth(part(t,8.85,9.25))*(1-ease(t,10,10.5));santa.visible=t>8.5&&t<10.6
    santa.position.set(SPOT-ride.position.x,lerp(-2.05,-.55,k)+.35*hand*(1-k)*(1-ease(t,10.2,10.55))+.04*Math.sin(t*3.6)-ride.position.y,.2);santa.rotation.set(0,.05,.05*Math.sin(t*3)-ride.rotation.z);santa.scale.setScalar(1.12)
    arms[0].rotation.z=.5+.2*Math.sin(t*5);arms[1].rotation.z=1.25+.12*Math.sin(t*9)*k;head.rotation.set(-.05,-.1,.1*Math.sin(t*4))
   }
   // The glasses find a better owner while the hat comes down slowly on its own.
   const toss=part(t,6.75,7.5),drop=part(t,6.6,8.2)
   flying.visible=toss>0&&toss<1;flying.position.set(lerp(SPOT-.5,ride.position.x+koala.position.x,toss),lerp(1.5,.8,toss)+1.9*arc(toss),-1.45);flying.rotation.z=TAU*2*toss
   spare.visible=drop>0&&t<8.5;spare.position.set(lerp(2.4,PAL,smooth(part(t,6.6,7.4))),(1-(1-part(t,6.6,7))**2)*2.9*(1-ease(t,7,8.2))+.3*(1-part(t,6.6,6.7))+.03*Math.sin(t*4),-1.9);spare.rotation.z=.5*Math.sin(t*4)*(1-part(t,7.9,8.2))
   // The koala never doubted any of it.
   koala.position.x=lerp(-.86,-.05,ease(t,7.1,7.5));koala.scale.y=1+.12*ring(t,5.85,14,5)+.18*ring(t,7.5,18,5)
   const joy=hold(t,2.6,3,4.5,4.7)+hold(t,4.9,5.1,5.8,6)+hold(t,9,9.2,9.9,10.1);paws[0].rotation.z=.7-1.5*joy-.2*Math.sin(t*9)*joy;paws[1].rotation.z=-.7+1.5*joy+.2*Math.sin(t*9)*joy
   bear.rotation.set(0,lerp(-.35,.75,hold(t,6.2,6.5,7.2,7.45)+.8*hold(t,8.5,8.8,9.7,10)),.1*Math.sin(t*4))
   guide.rotation.y+=2.9*hold(t,1.2,1.7,9.8,10.6)
  },
  end(){show.visible=false;dolphin.visible=tiny.visible=true;grand.visible=false;fluke.rotation.z=0},
  idle:circle
 }
}

// ---------- the hillside: two ears behind a rock, and the choir they belong to ----------
const SONG=['C5:1.5 B4:.5 A4 G4 F4 G4 A4 F4 G4:.5 A4:.5 B4:.5 G4:.5 A4:1.5 G4:.5 F4 E4 F4:2','A4:1.5 G4:.5 F4 E4 C4 E4 F4 C4 E4:.5 F4:.5 G4:.5 E4:.5 F4:1.5 E4:.5 C4 C4 A4:2','F3 C3 F3 C3 F3 C3 F3 F3 C3 C3 F3:2 C3 C3 F3:2']
const SCALE={C3:48,F3:53,C4:60,E4:64,F4:65,G4:67,A4:69,B4:70,C5:72}
function alpacas({scene,world,kit,guide,sparks,sfx}){
 const {ball,box,cone,thread,vec,lit}=kit,{live,piece,stage,cyl,dye}=maker({scene,kit}),BEAT=.28,SING=3.3
 // A nasal little voice, somewhere between a hum and a kazoo.
 const voice=(t,f,dur,vol,{ac,fx},up=1)=>{
  const o=ac.createOscillator(),v=ac.createOscillator(),d=ac.createGain(),b=ac.createBiquadFilter(),g=ac.createGain()
  o.type='sawtooth';o.frequency.setValueAtTime(f*.93,t);o.frequency.linearRampToValueAtTime(f,t+.05);if(up!==1)o.frequency.linearRampToValueAtTime(f*up,t+dur);v.frequency.value=6;d.gain.value=f*.012;v.connect(d).connect(o.frequency)
  b.type='lowpass';b.frequency.setValueAtTime(500,t);b.frequency.linearRampToValueAtTime(1300,t+.07);b.frequency.linearRampToValueAtTime(650,t+dur);b.Q.value=3
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.04);g.gain.setValueAtTime(vol,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(b).connect(g).connect(fx)
  for(const x of [o,v]){x.start(t);x.stop(t+dur+.02)}o.onended=()=>g.disconnect()
 }
 window.Carols?.define?.({
  alpacaHum:(t,k)=>voice(t,330,.32,.05,k,1.3),alpacaHuh:(t,k)=>voice(t,262,.3,.05,k,1.35),alpacaHm:(t,k)=>voice(t,196,.4,.06,k,1.25),
  alpacaChoir:(t,k)=>SONG.forEach((part,j)=>{let b=0;for(const x of part.split(' ')){const [n,d=1]=x.split(':');voice(t+b*BEAT,k.hz(SCALE[n]),d*BEAT*.92,[.045,.032,.05][j],k);b+=+d}}),
  alpacaSolo:(t,k)=>{voice(t,k.hz(72),.18,.045,k);voice(t+.2,k.hz(77),.75,.05,k)},
  alpacaBird:(t,{hiss,glide})=>{for(let j=0;j<3;j++)hiss(t+j*.3,{f:700,to:260,q:.6,vol:.12,dur:.24,attack:.06});glide(t+.75,1250,820,.28,.03,'triangle')}
 })
 const down=new T.Raycaster(),hill=world.children.filter(o=>o.isMesh&&o.userData.flat),floor=(x,z)=>{down.set(vec(x,6,z),vec(0,-1,0));return down.intersectObjects(hill,false)[0]?.point.y||0}
 const X=3.35,ZR=1.95,TOP=.74,low=floor(X,ZR)
 const rock=(p,c,r,x,y,z,k)=>{const g=new T.DodecahedronGeometry(1,1),a=g.attributes.position,m=new Map();for(let j=0;j<a.count;j++){const id=[a.getX(j),a.getY(j),a.getZ(j)].map(q=>q.toFixed(2)).join();if(!m.has(id))m.set(id,.86+.24*chance(m.size+k));a.setXYZ(j,a.getX(j)*m.get(id),Math.min(.86,a.getY(j)*m.get(id)),a.getZ(j)*m.get(id))}g.computeVertexNormals();const o=kit.mesh(p,g,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.95}),x,y,z);o.scale.set(...r);return o}
 piece(scene,X,low,ZR,o=>{
  rock(o,'#9a8790',[.98,TOP/.86,.6],0,0,0,3);rock(o,'#83727f',[.42,.42,.36],.86,.02,.22,40);rock(o,'#a8949a',[.3,.28,.28],-.86,.02,.28,80)
  for(let k=0;k<9;k++)ball(o,['#8f9a48','#a4ab55','#7c8a44'][k%3],1,-.75+k*.19,.08+.1*(k%2),.56+.05*(k%3)).scale.set(.13,.1,.09)
  for(let k=0;k<5;k++)ball(o,['#ff9a3c','#f7d34a','#e2607a'][k%3],.055,-.7+k*.33,.24+.05*(k%2),.62)
 })
 // Ears first. They belong to nobody until somebody asks.
 const WOOL=['#fff1dc','#d0935a','#7a5141'],ear=(o,c,d)=>{const l=ball(o,c,1,d*.17,.12,0);l.scale.set(.085,.23,.06);l.rotation.z=-d*.3;const q=ball(o,'#f3b3a4',1,d*.172,.12,.036);q.scale.set(.045,.16,.04);q.rotation.z=-d*.3}
 const tell=live(scene,X-.05,low+TOP,ZR-.45),lobes=[-1,1].map(d=>piece(tell,d*.06,0,0,o=>{ear(o,WOOL[0],d);ball(o,WOOL[0],.13,d*.09,-.06,0)}))
 const show=stage(),tri=a=>Math.abs((a/TAU*9+9)%1-.5)*2,DYES=[['#d9293f','#fff3dc','#1f9d92','#ffc23e'],['#1f8f8a','#ffc23e','#d9293f','#fff3dc'],['#f2a62e','#d9293f','#fff3dc','#6a4a9c']]
 // A knitted cap with ear flaps, tassels and a zigzag.
 const cap=(p,k)=>piece(p,0,0,0,o=>{
  const D=DYES[k],g=new T.SphereGeometry(.29,36,18,0,TAU,0,Math.PI*.52);g.scale(1,1.12,1);dye(o,g,(x,y,z)=>{const h=y+.045*tri(Math.atan2(x,z));return h<.04?D[1]:h<.1?D[0]:h<.17?D[2]:h<.22?D[3]:D[0]})
  cyl(o,D[1],.3,.3,.05,0,0,0,24);ball(o,D[3],.095,0,.38,0);for(let j=0;j<5;j++)ball(o,D[1],.045,.07*Math.sin(j*1.26),.38+.04*(j%2),.07*Math.cos(j*1.26))
  for(const d of [-1,1]){const f=ball(o,D[0],1,d*.275,-.1,.02);f.scale.set(.03,.15,.1);thread(o,D[3],[vec(d*.28,-.2,.02),vec(d*.3,-.3,.03),vec(d*.29,-.38,.03)],.014);ball(o,D[3],.04,d*.29,-.4,.03)}
 })
 const herd=WOOL.map((c,k)=>{
  const o=live(show),face=['#fff8ec','#eac79c','#b98a72'][k],shadow=['#e8cfae','#b57a45','#5f3d31'][k]
  piece(o,0,0,0,b=>{
   for(const d of [-1,1])for(const z of [-.24,.26]){cyl(b,c,.115,.07,.42,d*.2,.24,z,10);ball(b,'#3a2a30',.065,d*.2,.04,z+.03)}
   ball(b,c,1,0,.68,0).scale.set(.4,.33,.52)
   // Curls all over, so the outline reads as wool.
   for(let j=0;j<44;j++){const y=1-2*(j+.5)/44,r=Math.sqrt(1-y*y),a=j*2.4;ball(b,j%5?c:shadow,.115+.03*chance(j),.37*r*Math.sin(a),.69+.3*y,.48*r*Math.cos(a))}
   ball(b,c,.14,0,.8,-.55)
  })
  const neck=live(o,0,.86,.26);piece(neck,0,0,0,b=>{
   cyl(b,c,.16,.24,.72,0,.3,0,12);for(let j=0;j<22;j++){const a=j*2.4,f=j/22;ball(b,j%5?c:shadow,.095,(.2-.05*f)*Math.sin(a),-.02+.62*f,(.2-.05*f)*Math.cos(a))}
   const D=DYES[k];for(let j=0;j<3;j++)cyl(b,D[[0,1,2][j]],.255-.012*j,.262-.012*j,.07,0,.2+j*.065,.01,20)
   for(let j=0;j<5;j++)box(b,D[j%3],.15,.085,.05,.12,.12-j*.08,.24+.012*Math.sin(j)).rotation.z=.12;for(let j=0;j<4;j++)box(b,D[1],.02,.08,.03,.075+j*.035,-.29,.25)
  })
  const head=live(neck,0,.74,.03);piece(head,0,0,0,b=>{
   ball(b,c,.235,0,.06,0);for(let j=0;j<9;j++)ball(b,c,.085,.2*Math.sin(j*.7-2.8),-.04-.04*(j%2),.05+.1*Math.cos(j*.7-2.8));ball(b,face,1,0,-.02,.2).scale.set(.135,.125,.17)
   ball(b,'#4a2f33',1,0,.035,.36).scale.set(.05,.03,.025);thread(b,'#7b4a45',[vec(-.09,-.045,.33),vec(-.03,-.075,.365),vec(.03,-.075,.365),vec(.09,-.045,.33)],.01)
   for(const d of [-1,1])ball(b,'#f39c90',1,d*.15,-.01,.2).scale.set(.04,.035,.03)
  })
  const open=piece(head,0,0,0,b=>{for(const d of [-1,1]){ball(b,'#1d1520',.052,d*.135,.09,.195);ball(b,lit('#ffffff'),.017,d*.125,.112,.24)}})
  const shut=piece(head,0,0,0,b=>{for(const d of [-1,1])thread(b,'#1d1520',[vec(d*.085,.075,.225),vec(d*.13,.11,.228),vec(d*.18,.075,.2)],.014)})
  const mouth=ball(head,'#7a2f3a',1,0,-.075,.335);mouth.userData.live=true
  const ears=[-1,1].map(d=>piece(head,d*.17,.13,-.02,b=>{const l=ball(b,c,1,d*.11,.1,0);l.scale.set(.075,.2,.055);l.rotation.z=-d*.75;const q=ball(b,'#f3b3a4',1,d*.115,.1,.03);q.scale.set(.04,.14,.035);q.rotation.z=-d*.75}))
  const tuft=piece(head,0,.22,0,b=>{for(let j=0;j<8;j++){const l=ball(b,j%3?c:shadow,1,.09*Math.sin(j*2.4),.1+.05*(j%3),.07*Math.cos(j*2.4));l.scale.set(.05,.15,.05);l.rotation.z=-.7*Math.sin(j*2.4)}})
  const hat=cap(head,k);hat.position.set(0,.17,-.035);hat.rotation.x=-.12;tuft.visible=k===2
  return {o,neck,head,open,shut,mouth,ears,tuft,hat,y:floor(X+(k-1)*1.02,ZR+.1)}
 })
 // The condor: white collar, long feather fingers, no respect for headgear.
 const bird=live(show);bird.rotation.order='YXZ';bird.scale.setScalar(1.15)
 piece(bird,0,0,0,o=>{
  ball(o,'#2b2636',1,0,0,0).scale.set(.44,.17,.19);const tail=ball(o,'#2b2636',1,-.5,.02,0);tail.scale.set(.3,.03,.17);for(let j=0;j<9;j++)ball(o,'#fff3ea',.075,.34,.02+.12*Math.cos(j*.7),.12*Math.sin(j*.7))
  ball(o,'#d98a7c',.115,.5,.06,0);ball(o,'#c9695f',1,.5,.17,0).scale.set(.09,.05,.025);const beak=cone(o,'#f4dcb0',.05,.17,.65,.03,0);beak.rotation.z=-Math.PI/2-.35
  for(const d of [-1,1]){ball(o,'#1b1520',.022,.56,.1,d*.09);cyl(o,'#e8b98a',.025,.025,.16,.02,-.2,d*.09,6);ball(o,'#e8b98a',.05,.03,-.28,d*.09)}
 })
 const wings=[-1,1].map(d=>{const w=live(bird,0,.06,d*.1),s=new T.Shape([[-.3,0],[.26,0],[.27,.7],[.4,1.4],[.24,1.34],[.27,1.62],[.1,1.42],[.08,1.66],[-.05,1.38],[-.13,1.55],[-.17,1.22],[-.3,.85]].map(a=>new T.Vector2(...a))),q=new T.Shape([[-.24,.12],[-.02,.12],[.0,.85],[-.18,.78]].map(a=>new T.Vector2(...a)))
  for(const [shape,c,y] of [[s,'#2b2636',0],[q,'#efe6ea',.012],[q,'#efe6ea',-.012]])kit.mesh(w,new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.8}),0,y,0).rotation.x=d*Math.PI/2
  return fuse(w)})
 const flight=new T.CatmullRomCurve3([[-3,6.2,-4],[1.2,5,-1.2],[X+1,2.62,ZR+.1],[X+1.5,3.8,1.6],[X+.2,4.2,1.3],[X-.9,4.1,1.2],[X+1,3.9,ZR+.1],[X+3.4,5.4,0],[X+7,7.5,-4]].map(a=>vec(...a))),WHEN=[5.3,5.9,6.4,6.9,7.35,7.75,8.05,8.6,9.4]
 const loot=cap(show,2)
 const glyphs=['♪','♫'].map((c,k)=>canvas(64,64,g=>{g.fillStyle=['#fff3c9','#ffd27a'][k];g.font='52px serif';g.textAlign='center';g.fillText(c,32,49)}))
 const notes=Array.from({length:9},(_,k)=>{const s=new T.Sprite(new T.SpriteMaterial({map:glyphs[k%2],transparent:true,depthWrite:false}));s.renderOrder=6;show.add(s);return s})
 const p=vec(),q=vec(),dust=(x,y,n)=>sparks.puff(p.set(x,y,ZR),{n,speed:1.6,color:'#ffe2b8',life:.7,gravity:4})
 const cue=cues([.05,()=>sfx('rustle')],[.75,()=>{sfx('pop');sfx('alpacaHum',.25);dust(X,low+.8,16)}],[1.45,()=>{sfx('pop');sfx('alpacaHuh',.2)}],[2,()=>{sfx('pop');sfx('alpacaHm',.2)}],[2.55,()=>sfx('hop')],[2.95,()=>{sfx('land');dust(X-1,low+.1,10);dust(X+1,low+.1,10)}],[SING,()=>sfx('alpacaChoir')],[5.7,()=>sfx('alpacaBird')],[6.4,()=>sfx('pop')],[8.45,()=>{sfx('plop');dust(X+1,2.6,14)}],[9,()=>{sfx('alpacaSolo');sparks.burst(p.set(X+1.1,3.9,ZR-.6),{shape:'heart',scale:.7,n:60,palette:['#ff4f8a','#ff9ab8','#ff4f8a']})}],[9.95,()=>sfx('hop')],[10.3,()=>sfx('rustle')])
 function perk(t,rise=1){
  const w=t*.9%5,flick=w<.5?Math.sin(w*38)*.22*(1-w*2):0,scan=.35*Math.sin(t*.8);tell.position.y=low+TOP-.02-.5*(1-rise)+.03*Math.sin(t*2);tell.rotation.y=scan
  lobes[0].rotation.z=.08*Math.sin(t*1.7)+flick;lobes[1].rotation.z=-.08*Math.sin(t*1.7+.6)+(t*.9%7<.4?Math.sin(t*34)*.2:0)
 }
 perk(0)
 return {
  id:'alpacas',spots:[[X,low+.72,ZR,.82]],dur:10.8,still:5.1,look:{at:vec(X-.2,1.75,ZR),close:1.75},
  begin(){cue.reset();show.visible=true},
  step(t,dt){
   cue.run(t,dt)
   tell.visible=t<.45||t>10.35;if(tell.visible)perk(t,t<1?1-ease(t,.12,.4):back(part(t,10.35,10.65)))
   const beat=(t-SING)/BEAT,song=t>SING&&t<SING+16*BEAT,leave=ease(t,10,10.4)
   herd.forEach((a,k)=>{
    const born=[.6,1.4,1.95][k],d=k-1,robbed=k===2&&t>6.35
    // Up from behind the rock: just the eyes first, then all of the neck.
    const peek=k?0:hold(t,.55,.75,1.05,1.2),rise=k?back(part(t,born,born+.4)):Math.max(.62*peek,back(part(t,1.1,1.45))),spread=smooth(part(t,2.5,2.95)),hop=arc(part(t,2.5,2.95)),away=arc(part(t,9.85,10.15))
    const crouch=.14*ring(t,born+.4,15,5)+.22*ring(t,2.95,15,5)+(robbed?.22*ring(t,8.42,15,5)+.15*ring(t,6.4,18,6):0)+.1*hold(t,2.35,2.48,2.52,2.6),sings=song&&!robbed
    const home=k===0?0:k===1?-1:1,x=X+(k===0?0:home*.4)*(1-spread)+home*1.02*spread*(1-.55*leave),ground=[low+TOP-.03,a.y,herd[2].y][k]
    a.o.visible=t>born-.1&&t<10.42
    a.o.position.set(x,lerp(low-1.95+1.75*rise,ground,spread)+hop*(k?.7:.5)+away*.45-2.6*leave,lerp(ZR-.75,k?ZR+.1:ZR-.05,spread)-.8*leave)
    const s=[.98,.98,1.06][k];a.o.scale.set(s*(1+crouch*.5),s*(1-crouch-(sings?.045*Math.abs(Math.sin(beat*Math.PI)):0)),s*(1+crouch*.5));a.o.rotation.y=-.12-home*.22*spread
    // They glance at one another, nod, and sway together.
    const look=(k===0?.6*Math.sin((t-1.3)*4)*hold(t,1.2,1.4,2,2.3)+.7*hold(t,2,2.2,2.4,2.55):0)-home*.75*hold(t,2.95,3.1,3.2,3.4)+(k===2?0:.85*hold(t,6.7,7,9,9.3))
    const sway=sings?Math.sin(beat*Math.PI/2):0,nod=.35*arc(part(t,3.05,3.3)),up=robbed?hold(t,6.5,6.8,8.2,8.4):0,solo=k===2?hold(t,9,9.1,9.6,9.75):0
    a.neck.rotation.set(.08+nod*.5-.25*up-.22*solo,0,.13*sway*(k===0?-1:1)+(robbed?.12*Math.sin(t*9)*up:0));a.head.rotation.set(nod+(sings?-.12:0)-.5*up-.3*solo,look+(robbed?.45*Math.sin(t*4.2)*up:0),.1*sway)
    const bliss=(sings&&beat>1&&t<6.2)||solo>.4;a.shut.visible=bliss||(t*1.1+k*.7)%2.6<.1;a.open.visible=!a.shut.visible
    const sound=sings?.35+.65*Math.abs(Math.sin(beat*Math.PI+.4)):solo;a.mouth.scale.set(.03+.03*sound,.008+.055*sound+.04*hold(t,6.35,6.45,7.2,7.6)*(k===2),.03)
    a.ears.forEach((e,j)=>e.rotation.z=(j?-1:1)*(.12*Math.sin(t*6+k)-.45*up+.25*crouch))
   })
   // One hat goes for a flight, and comes back not quite the way it left.
   let i=0;while(i<WHEN.length-2&&t>=WHEN[i+1])i++
   const f=(i+part(t,WHEN[i],WHEN[i+1]))/(WHEN.length-1),last=herd[2],held=t>=6.4&&t<8.05,fall=part(t,8.05,8.42)
   bird.visible=t>5.3&&t<9.4
   if(bird.visible){flight.getPoint(f,bird.position);flight.getTangent(f,q);bird.rotation.set(-.3*Math.sin(t*2.4),Math.atan2(-q.z,q.x),clamp(q.y,-.6,.6)*.8);wings.forEach((w,k)=>w.rotation.x=(k?-1:1)*(.18+.55*Math.sin(t*11)*(.35+.65*hold(t,6.2,6.4,8.6,9))))}
   loot.visible=held||fall>0&&fall<1;last.hat.visible=t<6.4||t>=8.42;last.tuft.scale.setScalar(t<6.4?.01:1+.35*ring(t,6.4,17,4));last.tuft.visible=t>=6.4&&t<8.42
   if(held){loot.position.copy(bird.position).add(p.set(0,-.75,0));loot.rotation.set(0,0,.3*Math.sin(t*7))}
   else if(fall)loot.position.set(X+1.02,lerp(3.15,last.y+1.98,fall**1.6),ZR+.38),loot.rotation.set(0,0,-.5+.9*fall)
   const crooked=t>=8.42?1:0;last.hat.position.set(.05*crooked,crooked?.1+.04*ring(t,8.42,14,5):.17,crooked?.06:-.035);last.hat.rotation.set(-.12+.46*crooked,0,-.42*crooked)
   notes.forEach((s,k)=>{const n=(t-SING-.1)*.55+k/9,f=n%1,born=SING+.1+(Math.floor(n)-k/9)/.55,on=born>=SING&&born<SING+3.9&&t>SING;s.visible=on;if(on){s.position.set(X+(k%3-1)*1.02+.25*Math.sin(t*2+k*2)+f*.2,2.55+(k%3===1?.55:0)+f*1.5,ZR+.3);s.scale.setScalar(.22+.2*f);s.material.opacity=Math.sin(f*Math.PI)}})
   guide.rotation.y+=1.9*hold(t,.9,1.3,9.6,10.2)
  },
  end(){show.visible=false;tell.visible=true},
  idle:t=>perk(t)
 }
}

// ---------- the market: a carved toy that is only pretending ----------
function alebrije({scene,kit,guide,sparks,sfx,now:clock}){
 const {ball,box,cone,thread,vec,lit,hot,mesh}=kit,{live,piece,stage,cyl,dye}=maker({scene,kit})
 window.Carols?.define?.({
  toyWake:(t,{strike,hz})=>[0,3,7,10,14,19,24].forEach((n,k)=>strike(hz(60+n),t+k*.07,.07,k%2?'GLASS':'WOOD')),
  // A son for marimba and one very small dragon.
  toyFly:(t,{strike,hz,hiss})=>{hiss(t,{f:400,to:1600,q:.5,vol:.12,dur:1.2,attack:.4});[72,76,79,84,83,79,76,79,77,81,84,89,88,84,81,77,79,83,86,83,79,76,72,79].forEach((n,k)=>{strike(hz(n),t+.2+k*.15,.075,'WOOD');if(k%3===0)strike(hz([48,53,55,48][k/3>>1&3]),t+.2+k*.15,.08,'BASS')});hiss(t+2.4,{f:1500,to:400,q:.5,vol:.1,dur:1.2,attack:.4})},
  // A deep breath in, then a roar about the size of a party horn.
  toyRoar:(t,{glide,hiss,strike,hz})=>{hiss(t,{f:500,to:2600,q:.8,vol:.1,dur:.5,attack:.4});for(const [f,v] of [[233,.05],[294,.035],[349,.03]]){glide(t+.55,f,f*1.5,.16,v,'sawtooth');glide(t+.72,f*1.5,f*1.32,.6,v*.8,'sawtooth')}[0,4,7,12,16,19].forEach((n,k)=>strike(hz(76+n),t+.7+k*.06,.045,'GLASS'))},
  toyTok:(t,{strike})=>[[0,.13],[.17,.08],[.29,.05],[.37,.03],[.43,.02]].forEach(([d,v])=>strike(620-d*300,t+d,v,'WOOD'))
 })
 const HOT=['#ff2f8e','#ff8a1f','#14c7b4','#7b3ff2'],POP=['#ffe14a','#28f0dc','#ff5fb0','#ffffff']
 // Four hand-painted patterns on one sheet: dots, zigzags, petals and scales.
 const coat=canvas(512,512,(g,w)=>{
  const s=w/2,dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  for(let q=0;q<4;q++){
   g.save();g.translate(q%2*s,(q>>1)*s);g.beginPath();g.rect(0,0,s,s);g.clip();g.fillStyle=HOT[q];g.fillRect(0,0,s,s)
   for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    const X=x*32+16+(y%2)*16*(q!==1),Y=y*32+16
    if(q===0){dot(X,Y,11,'#4a1270');dot(X,Y,8,POP[y%2]);dot(X,Y,4,HOT[0]);dot(X+16,Y,3,'#ffffff')}
    if(q===1){g.strokeStyle=['#6a1fb0','#fff3c9','#14c7b4'][y%3];g.lineWidth=7;g.beginPath();g.moveTo(x*32,Y+9);g.lineTo(X,Y-9);g.lineTo(x*32+32,Y+9);g.stroke();dot(X,Y+7,3.4,'#ffe14a')}
    if(q===2){for(let k=0;k<5;k++)dot(X+8*Math.sin(k*1.257),Y+8*Math.cos(k*1.257),4.6,y%2?'#ff4fa3':'#ffe14a');dot(X,Y,3.4,'#5a1a90')}
    if(q===3){g.strokeStyle='#ffe14a';g.lineWidth=4;g.beginPath();g.arc(X,Y-10,14,.2,Math.PI-.2);g.stroke();dot(X,Y-4,3.6,'#28f0dc')}
   }
   g.restore()
  }
 })
 const skin=new T.MeshStandardMaterial({map:coat,emissiveMap:coat,emissive:'#ffffff',emissiveIntensity:.12,roughness:.45})
 const patch=(g,q)=>{const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,(q%2+.02+u.getX(k)*.96)/2,(1-(q>>1)+.02+u.getY(k)*.96)/2);return g}
 const lump=(q,sx,sy,sz,x,y,z,turn=0)=>{const g=patch(new T.SphereGeometry(1,22,14),q);g.scale(sx,sy,sz);g.rotateZ(turn);g.translate(x,y,z);return g}
 // Painted parts keep their patterns, so they are joined here rather than by fuse.
 const joined=(p,list,x=0,y=0,z=0)=>{
  const g=new T.BufferGeometry(),ix=[];let n=0;for(const a of list){for(const k of a.index.array)ix.push(k+n);n+=a.attributes.position.count}
  for(const [name,size] of [['position',3],['normal',3],['uv',2]])g.setAttribute(name,new T.Float32BufferAttribute(list.flatMap(a=>[...a.attributes[name].array]),size));g.setIndex(ix);return mesh(p,g,skin,x,y,z)
 }
 const SPOT=vec(3.1,.44,1.42),REST=.62,BIG=1.3
 // A low stall of carved toys on a striped cloth.
 piece(scene,SPOT.x,0,SPOT.z,o=>{
  box(o,'#8a5632',1.9,.34,.86,0,.17,0);for(const y of [.09,.25])box(o,'#6b3f26',1.92,.03,.88,0,y,0)
  for(let k=0;k<11;k++)box(o,['#d9293f','#ffc23e','#1fb4a0','#e8743b','#7b4a92'][k%5],1.9/11,.035,.94,(k-5)*1.9/11,.36,.02);for(let k=0;k<22;k++)box(o,['#fff3da','#ffc23e'][k%2],.03,.12,.02,(k-10.5)*.086,.31,.49)
  // A turtle, an owl and a spinning top keep the secret.
  const pal=kit.group(o,-.08,0,.14);ball(pal,'#1f9d92',1,-.68,.47,.12).scale.set(.17,.12,.15);for(let k=0;k<9;k++)ball(pal,k%2?'#ffe14a':'#ff5fb0',.025,-.68+.115*Math.sin(k*.7),.55,.12+.1*Math.cos(k*.7));ball(pal,'#ff8a1f',.07,-.68,.45,.31);for(const d of [-1,1]){ball(pal,'#ff8a1f',.045,-.68+d*.14,.4,.22);ball(pal,'#241622',.014,-.68+d*.03,.47,.37)}
  ball(o,'#7b3ff2',1,.72,.52,.02).scale.set(.12,.17,.11);for(const d of [-1,1]){ball(o,'#ffe14a',.052,.72+d*.045,.6,.09);ball(o,'#241622',.024,.72+d*.045,.6,.135);cone(o,'#7b3ff2',.035,.09,.72+d*.075,.71,.02);ball(o,'#ff5fb0',1,.72+d*.12,.5,.02).scale.set(.03,.11,.07)}cone(o,'#ff8a1f',.02,.05,.72,.56,.14).rotation.x=Math.PI/2
  const top=cone(o,'#ff2f8e',.1,.16,-.36,.46,.28);top.rotation.z=Math.PI-.5;cyl(o,'#ffc23e',.103,.103,.04,-.325,.525,.28).rotation.z=-.5
 })
 const toy=live(scene),body=live(toy);toy.rotation.order='YZX'
 joined(body,[lump(0,.5,.25,.23,0,.62,0),lump(1,.27,.29,.25,.34,.64,0),lump(3,.29,.3,.26,-.36,.62,0),lump(2,.17,.27,.16,.52,.86,0,-.5)])
 const limbs=[.36,-.4].map((x,k)=>joined(body,[-1,1].flatMap(d=>[lump(k?0:2,.1,.25,.09,0,-.2,d*.17,k?-.12:.05),lump(1,.13,.075,.1,.04,-.42,d*.17)]),x,.55,0))
 const head=live(body,.68,1.06,0);joined(head,[lump(0,.26,.23,.25,0,0,0),lump(1,.15,.1,.15,.22,-.03,0),lump(3,.06,.13,.08,-.03,.2,.17,.2),lump(3,.06,.13,.08,-.03,.2,-.17,.2)])
 const jaw=live(head,.08,-.09,0);joined(jaw,[lump(2,.18,.055,.13,.13,-.03,0)]);piece(jaw,0,0,0,o=>{ball(o,'#ff5a78',1,.15,.01,0).scale.set(.13,.03,.08);for(const d of [-1,1])cone(o,'#fff8ea',.02,.07,.27,.03,d*.07)})
 piece(head,0,0,0,o=>{
  ball(o,'#241244',1,.36,.03,0).scale.set(.04,.035,.055);for(const d of [-1,1]){const f=cone(o,'#fff8ea',.022,.08,.3,-.11,d*.075);f.rotation.z=Math.PI
   thread(o,'#ffc23e',[vec(-.04,.2,d*.08),vec(-.14,.38,d*.13),vec(-.05,.54,d*.17),vec(.05,.48,d*.17)],.028);ball(o,'#28f0dc',.04,.05,.48,d*.17);for(let k=0;k<3;k++)thread(o,'#fff8ea',[vec(.3,-.03-.02*k,d*.1),vec(.32,-.02+.03*(1-k),d*.32)],.006)}
 })
 const eyes=[-1,1].map(d=>piece(head,.155,.075,d*.145,o=>{o.rotation.y=-d*.5;ball(o,'#241244',.088);ball(o,lit('#fff6c8'),.076,.02,0,0);ball(o,'#1b0f33',.045,.065,0,0);ball(o,lit('#ffffff'),.016,.1,.022,-.012)}))
 const lids=[-1,1].map(d=>{const l=piece(head,.155,.075,d*.145,o=>{o.rotation.y=-d*.5;ball(o,'#ff2f8e',.086);thread(o,'#241244',[vec(.055,.005,-.065),vec(.083,-.018,0),vec(.055,.005,.065)],.012)});return l})
 // Butterfly wings, painted as one half and mirrored.
 const pane=canvas(512,512,(g,w)=>{
  const leaf=(pts,k)=>{g.save();g.translate(256,430);g.scale(k,k);g.beginPath();g.moveTo(0,0);for(const c of pts)g.bezierCurveTo(...c);g.closePath();g.restore();g.fill()}
  const fore=[[30,-120,60,-330,190,-400],[250,-420,240,-300,200,-220],[170,-140,80,-60,0,0]],hind=[[-60,-90,-190,-300,-240,-250],[-270,-190,-230,-150,-215,-110],[-250,-60,-190,-10,-130,-20],[-80,-10,-30,-5,0,0]]
  for(const [pts,cs] of [[hind,['#1a0b3a','#7b3ff2','#ff2f8e','#ffb52e']],[fore,['#1a0b3a','#14c7b4','#ffe14a','#ff6b1f']]])cs.forEach((c,k)=>{g.fillStyle=c;leaf(pts,1-k*.17)})
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  g.strokeStyle='#1a0b3a';g.lineWidth=5;for(const [x,y] of [[420,70],[440,150],[400,240],[340,330],[60,190],[60,290],[110,390]]){g.beginPath();g.moveTo(256,430);g.quadraticCurveTo((256+x)/2+20,(430+y)/2-20,x,y);g.stroke()}
  for(const [x,y,r] of [[416,110,20],[405,185,16],[372,255,13],[76,212,18],[88,296,14],[135,378,11]]){dot(x,y,r,'#1a0b3a');dot(x,y,r*.76,'#28f0dc');dot(x,y,r*.42,'#ffffff')}
  for(let k=0;k<9;k++){dot(452-k*7,44+k*34,5,'#ffffff');if(k<7)dot(28+k*5,200+k*28,5,'#ffe14a')}
 })
 const glaze=new T.MeshBasicMaterial({map:pane,alphaTest:.5,side:T.DoubleSide}),sail=new T.PlaneGeometry(1.75,1.75);sail.translate(0,.72,0)
 const wings=[-1,1].map(d=>mesh(body,sail,glaze,.06,.78,d*.08))
 // The dragon end: beads along a curve, each with a golden spike.
 const beads=new T.InstancedMesh(lump(3,1,1,1,0,0,0),skin,13),spikes=new T.InstancedMesh(new T.ConeGeometry(.5,1,6),new T.MeshStandardMaterial({color:'#ffc23e',emissive:'#7a4a00',roughness:.4}),13);for(const o of [beads,spikes]){o.frustumCulled=false;body.add(o)}
 function tail(t,life){
  for(let k=0;k<13;k++){
   const s=k/12,r=.15*(1-s)**.8+.03,x=-.56-.85*Math.sin(s*1.7),y=.66+.75*s*s*(1-.55*life)+.13*life*Math.sin(s*5-t*7),z=.16*Math.sin(s*4-t*5)*life*s
   dummy.rotation.set(0,0,0);dummy.position.set(x,y,z);dummy.scale.set(r*1.25,r,r);dummy.updateMatrix();beads.setMatrixAt(k,dummy.matrix)
   dummy.position.y+=r+.03;const h=k===12?.26:.15*(1-s*.4);if(k===12)dummy.position.set(x-.04,y+.1,z);dummy.rotation.z=.5-s*.4;dummy.scale.set(h*.6,h,h*.35);dummy.updateMatrix();spikes.setMatrixAt(k,dummy.matrix)
  }
  beads.instanceMatrix.needsUpdate=spikes.instanceMatrix.needsUpdate=true
 }
 const show=stage(),halo=hot(show,0,0,0,5);halo.material.blending=T.AdditiveBlending;halo.renderOrder=-1
 // The way round the square, and the heading at each point of it, without sudden turns.
 const FROM=1,TO=5.4,HOVER=vec(1.6,2.75,1.9),way=new T.CatmullRomCurve3([SPOT,vec(3.8,1.9,1.5),vec(2.8,3.6,1.8),vec(.2,4.05,2),vec(-2.1,3.5,1.9),vec(-2.5,2.4,1.9),vec(-.5,2.05,2),vec(1.9,2.5,1.9),vec(3.5,3.3,1.8),vec(2.9,4,1.8),HOVER])
 const N=80,pts=Array.from({length:N+1},(_,k)=>way.getPointAt(k/N)),turns=[];for(let k=0;k<=N;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(N,k+1)];let y=Math.atan2(-(b.z-a.z)*1.6,b.x-a.x);if(k)y+=Math.round((turns[k-1]-y)/TAU)*TAU;turns.push(y)}
 const place=(t,out)=>{const u=clamp((t-FROM)/(TO-FROM),0,1),k=N*(u<.5?1.6*u*u+.2*u:1-1.6*(1-u)**2-.2*(1-u)),i=Math.min(N-1,Math.floor(k));out.copy(pts[i]).lerp(pts[i+1],k-i);return lerp(turns[i],turns[i+1],k-i)}
 // A tail of light in four colours, with paper banners flying behind it.
 const ROWS=5,LONG=34,streak=new T.BufferGeometry(),sp=new Float32Array(ROWS*LONG*3),sc=new Float32Array(ROWS*LONG*4),si=[];for(let k=0;k<LONG-1;k++)for(let r=0;r<ROWS-1;r++){const a=k*ROWS+r;si.push(a,a+1,a+ROWS,a+1,a+ROWS+1,a+ROWS)}
 streak.setAttribute('position',new T.BufferAttribute(sp,3));streak.setAttribute('color',new T.BufferAttribute(sc,4));streak.setIndex(si)
 const light=mesh(show,streak,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));light.frustumCulled=false;light.renderOrder=2
 const inks=['#ff2f8e','#ff8a1f','#ffe14a','#14c7b4','#7b3ff2'].map(c=>new T.Color(c))
 const paper=canvas(128,128,(g,w)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,108);for(let k=0;k<8;k++){g.beginPath();g.moveTo(k*16,107);g.lineTo(k*16+16,107);g.lineTo(k*16+8,w);g.fill()}g.globalCompositeOperation='destination-out';const hole=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};for(let k=0;k<8;k++){hole(64+26*Math.sin(k*TAU/8),52+26*Math.cos(k*TAU/8),8);hole(10+k*15.5,9,3.5);hole(10+k*15.5,97,3.5)}hole(64,52,9)})
 const FLAGS=11,flags=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:paper,alphaTest:.5,side:T.DoubleSide}),FLAGS);flags.frustumCulled=false;show.add(flags);for(let k=0;k<FLAGS;k++)flags.setColorAt(k,shade.set(['#ff2f8e','#ffb52e','#14c7b4','#8f55ff','#ff6b3c'][k%5]))
 const heartShape=new T.Shape();heartShape.moveTo(0,-.9);heartShape.bezierCurveTo(-1.7,.3,-.8,1.35,0,.5);heartShape.bezierCurveTo(.8,1.35,1.7,.3,0,-.9)
 const hearts=shower(show,new T.ShapeGeometry(heartShape,6),new T.MeshBasicMaterial({side:T.DoubleSide}),[{t:6.32,at:[HOVER.x+.35,HOVER.y+.95,2.6],n:120,speed:5.4,rise:4.6,size:.15,life:3.3,wide:.3}],{gravity:.75,drag:2.1,turn:2.4,colors:['#ff2f6e','#ffd23e','#1fd0bb','#a56bff','#ff8a3c','#fff3e0']})
 const p=vec(),q=vec(),shot={at:vec(),close:1.1},cue=cues([.1,()=>sfx('toyWake')],[1.05,()=>{sfx('toyFly');sparks.burst(p.copy(SPOT).setY(1.3),{shape:'star',scale:.8,n:90})}],[5.75,()=>sfx('toyRoar')],[8.72,()=>{sfx('toyTok');sparks.puff(p.copy(SPOT),{n:9,speed:1.2,color:'#ffb35a',life:.5})}],[9.6,()=>sfx('twinkle')])
 const FACE=-.95,eye=(k,open)=>{eyes[k].visible=open;lids[k].visible=!open}
 function pose(age,t){
  // `alive` is 0 for wood and 1 for magic.
  const alive=ease(age,.75,1.5)*(1-ease(age,7.9,8.7)),home=ease(age,7.35,8.72),size=lerp(REST,BIG,ease(age,1,1.9)*(1-ease(age,7.3,8.6)))
  let yaw=FACE
  if(age<=FROM){toy.position.copy(SPOT)}else{const y=place(age,toy.position);yaw=lerp(FACE,y,ease(age,1,1.5));const end=Math.round((turns[N]-FACE)/TAU)*TAU+FACE;yaw=lerp(yaw,end-.2*(1-home),ease(age,4.95,5.7))
   if(age>TO){toy.position.lerp(SPOT,home);toy.position.y+=.09*Math.sin(age*4)*(1-home)+.9*arc(home);yaw+=TAU*home}}
  const crouch=.22*hold(age,.6,.9,.95,1.1)+.16*ring(age,8.72,20,6)*(1-alive),gasp=hold(age,5.75,6.2,6.28,6.4),roar=hold(age,6.26,6.36,7,7.3),flying=ease(age,1,1.5)*(1-ease(age,5,5.6)),hover=ease(age,5,5.6)*(1-ease(age,7.4,8.3))
  toy.scale.set(size*(1+crouch*.5),size*(1-crouch),size*(1+crouch*.5))
  q.copy(toy.position);if(flying>0){place(age+.06,p);q.y=clamp((p.y-q.y)*7,-.7,.8)}else q.y=0
  // Back on the cloth he rocks like any toy that has just been put down.
  toy.rotation.set((age<.75?.05*Math.sin(age*60)*hold(age,.3,.4,.6,.75):0),yaw,q.y*flying+.18*gasp-.16*roar+.3*ring(age,8.72,13,3.2))
  body.position.y=.05*Math.sin(age*8)*flying
  skin.emissiveIntensity=.12+.62*alive+.5*roar;glaze.color.setScalar(.62+.5*alive+.2*roar)
  const flap=lerp(.42,.75+.62*Math.sin(age*(hover>.5?9:13)),alive);wings[0].rotation.x=-flap;wings[1].rotation.x=flap
  limbs[0].rotation.z=.9*flying+.35*hover-.25*roar;limbs[1].rotation.z=-.95*flying-.25*hover
  head.rotation.set(0,(age<.75?-.5*hold(age,.2,.35,.6,.75):0)-.15*Math.sin(age*3)*hover-.75*back(part(age,9.15,9.4))*(1-ease(age,10.4,10.7)),.4*gasp-.12*roar);head.scale.setScalar(1.12+.2*roar);jaw.rotation.z=-.85*roar-.15*gasp-.12*flying-.03
  tail(age,alive)
  const blink=age<8.6?age>1&&age%1.9<.1:age>9.6&&age<10.1;eye(0,!(age<8.6&&blink)&&!(roar>.5));eye(1,!blink&&!(roar>.5))
 }
 function settle(t){pose(0,0);const w=t%3.4,shut=w<.14||w>.3&&w<.42;eye(0,!shut);eye(1,!shut);head.rotation.y=-.35*hold(t%6.8,4,4.2,5.2,5.4)}
 settle(1)
 return {
  id:'alebrije',spots:[[SPOT.x,.85,SPOT.z,.8]],dur:11,still:6.85,look:shot,
  begin(){cue.reset();show.visible=true},
  step(t,dt){
   cue.run(t,dt);pose(t);hearts.step(t)
   // Follow loosely in the air, then lean in for the roar and again for the wink.
   const roar=hold(t,5.2,6,7.4,8.2),wink=ease(t,8.2,9.1),near=.45+.4*roar+.55*wink
   shot.at.copy(toy.position).multiplyScalar(Math.min(1,near)).add(q.set(.75,1.35,.6).multiplyScalar(1-near*.8));shot.close=1.1+.35*roar+1.2*wink
   const glow=hold(t,1,1.6,7.2,8.2);halo.position.copy(toy.position);halo.position.y+=.8;halo.material.opacity=.2*glow;halo.scale.setScalar(5+.4*Math.sin(t*6))
   const fade=hold(t,1.1,1.5,5.3,6.2);light.visible=fade>0
   if(fade){
    for(let k=0;k<LONG;k++){const lag=k*.034;place(t-lag-.1,p);const f=(1-k/LONG)**1.3*fade*.8;for(let r=0;r<ROWS;r++){const a=(k*ROWS+r)*3,b=(k*ROWS+r)*4,c=inks[r],w=(r-2)*(.17+.004*k);sp[a]=p.x;sp[a+1]=p.y+.85+w+.1*Math.sin(t*7-k*.4);sp[a+2]=p.z-.25;sc[b]=c.r;sc[b+1]=c.g;sc[b+2]=c.b;sc[b+3]=r%4?f:0}}
    streak.attributes.position.needsUpdate=streak.attributes.color.needsUpdate=true
   }
   flags.visible=t>1.3&&t<6.4
   if(flags.visible){for(let k=0;k<FLAGS;k++){const at=t-.42-k*.115,y=place(at,p),s=.5*ease(at,FROM,FROM+.3)*(1-ease(t,5.3+k*.06,5.7+k*.06));dummy.position.set(p.x,p.y+.75+.12*Math.sin(t*6-k),p.z-.1);dummy.rotation.set(.35*Math.sin(t*8-k*1.1),.5*Math.sin(y)+.3*Math.sin(t*5-k),.12*Math.sin(t*6-k));dummy.scale.setScalar(s);dummy.updateMatrix();flags.setMatrixAt(k,dummy.matrix)}flags.instanceMatrix.needsUpdate=true}
   if(dt&&t>1.2&&t<5.2)for(let k=0;k<3;k++){p.set(toy.position.x+(Math.random()-.5)*.6,toy.position.y+.5+Math.random()*.9,toy.position.z-.2);sparks.spark(p,q.set((Math.random()-.5)*.6,-.2-Math.random()*.4,0),['#ff5fb0','#ffe14a','#28f0dc'][k],clock(),.9+Math.random()*.6,.5,1)}
   guide.rotation.y+=clamp(Math.atan2(toy.position.x-guide.position.x,Math.max(.3,2.6-toy.position.z+.8))*-1+Math.PI,0,3.4)*hold(t,1.2,1.8,8.4,9)
  },
  end(){show.visible=false;settle(1)},idle:settle
 }
}
