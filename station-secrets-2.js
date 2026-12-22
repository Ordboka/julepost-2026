import * as T from './vendor/three.module.min.js'
import {bake} from './bake.js'

// Three shy giants beside the line: one in the firs, one in the water and one behind the
// market. Every pose is worked out from the age of the act, so a skipped frame does no harm.
const TAU=Math.PI*2,{clamp,lerp}=T.MathUtils
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=k=>k*k*(3-2*k),arc=k=>4*k*(1-k)
const ease=(t,a,b)=>smooth(part(t,a,b)),during=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const back=k=>1+2.7*(k-1)**3+1.7*(k-1)**2
const blink=(t,every=3.4)=>{const k=t%every;return k>.05&&k<.19?.08:1}
export const found={
 fir:['That was no tree. Those were very big feet.','One of these trees is wearing earmuffs.'],
 arms:['Many arms make light work.','Those bubbles have been rehearsing something.'],
 sneeze:['Bless you! Every good hat deserves a marshmallow.','One string of lights is chewing. Look behind the green stall.']
}

window.Carols?.define?.({
 tiptoe:(t,{strike,hiss})=>{strike(392+Math.random()*60,t,.045,'WOOD');hiss(t,{f:900,to:350,q:.7,vol:.07,dur:.12})},
 twig:(t,{strike,hiss})=>{strike(1650,t,.1,'WOOD');strike(1210,t+.05,.07,'WOOD');hiss(t,{f:3200,q:1,vol:.08,dur:.05})},
 dressup:(t,{strike})=>[659,784,988,1175,1319,1568,1976].forEach((f,i)=>strike(f,t+i*.06,.045,'GLASS')),
 tweet:(t,{glide})=>{for(const [d,f] of [[0,2300],[.13,2700],[.26,2450]])glide(t+d,f,f*1.25,.07,.02)},
 bubbles:(t,{glide})=>{for(let k=0;k<9;k++)glide(t+k*.1,230+k*22,520+k*45,.07,.045)},
 surface:(t,{hiss,glide})=>{hiss(t,{f:420,to:1500,q:.5,vol:.2,dur:.7});glide(t,110,330,.45,.09,'triangle')},
 juggle:(t,{strike})=>[523,659,784,659,523,784,1047,784,659,784,988,784].forEach((f,i)=>strike(f,t+i*.24,.05,'BOX')),
 ink:(t,{hiss,glide})=>{hiss(t,{f:1300,to:160,q:.5,vol:.26,dur:.55});glide(t,420,80,.35,.1,'triangle')},
 slurp:(t,{hiss})=>{for(let k=0;k<7;k++)hiss(t+k*.12,{f:700+k*130,to:1300+k*170,q:4,vol:.1,dur:.1})},
 inhale:(t,{hiss,glide})=>{for(const [d,f] of [[0,300],[.42,380]]){hiss(t+d,{f:800,to:2000,q:1,vol:.07,dur:.3,attack:.2});glide(t+d,f,f*1.35,.28,.04,'triangle')}},
 achoo:(t,{hiss,glide,bell})=>{hiss(t,{f:3200,to:500,q:.5,vol:.3,dur:.4});glide(t,520,130,.28,.12,'triangle');for(let k=0;k<4;k++)bell(t+.05+k*.09,.04)}
})

export function hide(i,ctx){return [forest,harbour,market][i-3](ctx)}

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
 function star(r){
  const g=puppet(),s=new T.Shape()
  for(let k=0;k<10;k++){const a=k*Math.PI/5,q=k%2?r*.46:r;s[k?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}
  kit.mesh(g,new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false}),kit.lit('#ffdf7a'),0,0,-.035);kit.hot(g,0,0,.1,r*5);g.visible=false;return g
 }
 let step=0
 return {puppet,blob,fairy,crowd,eyes,star,
  puff(x,y,z,o){sparks.puff(p.set(x,y,z),o)},
  // Events that happen once: `cue(n,when)` is true a single time, in order, never in the calm still.
  rewind(){step=0},cue(n,when){if(reduce||step!==n||!when)return false;step++;return true}}
}

// ---- Bigfoot, who is certain that nobody can tell him from a tree.
function forest(ctx){
 const {scene,kit,camera,reduce,sfx}=ctx,{vec}=kit,c=craft(ctx),{puppet,blob}=c
 const fur='#8c5a3c',dark='#6d422c',pale='#d7a67c',Z=2
 // Two young firs of our own, at either side of the planks.
 const firs=[[3.55,1.6,3.3],[-2.15,1.6,2.35]].map(([x,z,h])=>{
  const g=puppet(scene,x,0,z);kit.disk(g,'#7d4433',h*.035,h*.2,0,h*.08,0)
  for(let j=0;j<4;j++){const r=h*(.27-j*.052),u=h*(.25+j*.175);kit.mesh(g,new T.ConeGeometry(r,h*.36,9),j%2?'#1a5a4e':'#164a4a',0,u,0).rotation.y=j;kit.mesh(g,new T.ConeGeometry(r*.8,h*.27,9),'#eef5ff',0,u+h*.058,0).rotation.y=j+.3}
  bake(g);return g
 })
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
 const strand=[],twist=5
 for(let k=0;k<40;k++){const f=k/40,a=f*TAU*twist,r=.66-.24*f;strand.push(vec(Math.sin(a)*r,.02+f*1.38,Math.cos(a)*r*.9))}
 const shades=['#ffdf7a','#ff5a68','#7dffb4','#7fd4ff'],lights=[c.fairy(body,strand,.07,shades),...arms.flatMap(({upper,fore})=>[upper,fore].map(g=>c.fairy(g,[0,1,2].map(k=>vec(k%2?.1:-.1,-.12-k*.17,.19)),.07,shades)))]
 bake(head);bake(body)
 const star=c.star(.27),robin=puppet(),flaps=[]
 blob(robin,'#7a5a48',0,.1,0,.1,.1,.14);blob(robin,'#ff6a3c',0,.09,.05,.085,.085,.1);blob(robin,'#7a5a48',0,.21,.05,.08);kit.mesh(robin,new T.ConeGeometry(.025,.07,5),'#ffc03d',0,.21,.15).rotation.x=Math.PI/2
 for(const d of [-1,1]){kit.mesh(robin,bead,'#1d1626',d*.045,.235,.11).scale.setScalar(.018);const w=puppet(robin,d*.08,.13,0);blob(w,'#5f4335',d*.07,0,-.02,.1,.02,.07);bake(w);flaps.push(w)}
 bake(robin);robin.visible=false
 // Footprints several sizes too large.
 const sole=new T.Shape();sole.absellipse(0,-.06,.15,.29,0,TAU);const toes=[-2,-1,0,1,2].map(k=>{const s=new T.Shape();s.absellipse(k*.075,.3-Math.abs(k+.5)*.03,.042,.055,0,TAU);return s})
 const print=new T.ShapeGeometry([sole,...toes],10);print.rotateX(-Math.PI/2);print.rotateY(Math.PI/2)
 const prints=c.crowd(print,new T.MeshBasicMaterial({color:'#e3edff'}),13)
 const IN=6,OUT=6,A=[.75,3.05],B=[7.1,8.9],from=3.55,mid=-.12,to=-2.15,at=vec(),top=vec()
 const zed=x=>lerp(1,Z,ease(x>0?from-x:x-to,.1,.9))
 let yaw=0
 function peek(t){
  // Leaning out from behind the fir, then ducking when it seems wise.
  const k=reduce?1:during(t%6,.6,1.3,4.6,4.9)
  big.position.set(lerp(3.62,3.3,k),-.35,1);big.rotation.set(0,-.1,0);big.scale.setScalar(.92);body.scale.set(1,1,1);body.rotation.set(0,0,.3*k);head.rotation.set(.05,0,.02-.12*k)
  gaze(reduce?1:blink(t),Math.sin(t*1.3),0);brows.forEach(b=>b.position.y=.27);arms.forEach(({upper,fore,d})=>{upper.rotation.set(0,0,d*.1);fore.rotation.set(0,0,0)});legs.forEach(g=>g.rotation.x=0)
  firs[0].rotation.z=.012*Math.sin(t*9)*k
 }
 const act={id:'fir',spots:[[3.05,1.9,1.4,.95]],sound:'rustle',dur:11,still:4.9,look:{at:()=>at.set(clamp(big.position.x,-1.3,1.6),1.75,Z),close:1.45},
  begin(){c.rewind();peek(1.5);yaw=Math.atan2(camera.position.x,camera.position.z-Z);lights.forEach(l=>l.o.visible=false)},
  step(t){
   const leaving=t>6,[a,b]=leaving?B:A,n=leaving?OUT:IN,k=part(t,a,b)*n,i=Math.min(n-1,Math.floor(k)),f=k-i,going=t>a&&t<b
   const x=lerp(leaving?mid:from,leaving?to:mid,(i+smooth(f))/n),lift=going?arc(f):0,side=i%2,sneak=leaving?during(t,6.9,7.15,8.9,9.1):during(t,.5,.8,3,3.12)
   // A twig snaps. He freezes, swells up and becomes a tree.
   const tree=during(t,3.55,3.85,5.75,6),fright=during(t,3.1,3.16,3.45,3.6),grow=t>3.55&&t<4.1?Math.sin(part(t,3.55,4.1)*Math.PI*2)*.13:0,bow=during(t,6,6.3,6.65,6.95)
   const reach=during(t,9,9.3,9.65,9.9),gone=ease(t,9.95,10.25)
   big.position.set(x,lift*.16+(leaving?0:-.35*(1-ease(t,.5,.8)))+fright*.12,zed(x));big.scale.setScalar(lerp(.92,1,ease(t,.4,.8))*(1-gone))
   big.rotation.y=lerp(yaw,-1,sneak)*(leaving&&t>9?1-reach*.5:1)
   body.rotation.set(.24*sneak+.95*bow,0,(side?1:-1)*.07*lift);body.scale.set(1-grow*.7-.05*lift,1+grow+.05*lift-.1*fright,1-grow*.7)
   head.rotation.set(-.12*sneak-.35*bow,sneak*(.5+.25*Math.sin(t*4)),during(t,4.7,4.85,5.3,5.5)*-.1)
   legs.forEach((g,j)=>g.rotation.x=going?(j===side?-.95*lift:.35*(f-.5)):0)
   const shy=during(t,4.75,4.9,5.45,5.6)
   gaze(fright>.2?1.3:tree>.5&&!shy?lerp(1.12,.1,during(t,4.15,4.2,4.3,4.35)):blink(t,2.3),shy?-1.1:sneak?-.4+Math.sin(t*4)*.6:0,shy?.5:0);brows.forEach(b=>b.position.y=.27+.09*Math.max(fright,tree*.7))
   arms.forEach(({upper,fore,d})=>{
    const wide=1.18+.03*Math.sin(t*2)
    upper.rotation.set(-.75*sneak-.5*(d>0?bow:0),0,d*(.12+(wide-.12)*tree+.35*fright+(d<0?.9*bow+2.75*reach:0)-(d>0?.35*bow:0)))
    fore.rotation.set(-1.5*sneak-(d>0?1.1*bow:0),0,d*.22*tree-(d>0?.5*bow:0))
   })
   for(let j=0;j<prints.n-1;j++){
    const out=j>=IN,m=out?j-IN:j,[s,e]=out?B:A,when=s+(m+.85)*(e-s)/(out?OUT:IN),px=out?lerp(mid,to,(m+1)/OUT):lerp(from,mid,(m+1)/IN),size=1.15*back(part(t,when,when+.12))*(1-ease(t,9.9+j*.05,10.2+j*.05))
    prints.put(j,px,.062,zed(px)+(m%2?-.2:.2),t<when?0:size,1,t<when?0:size)
   }
   const lit=tree>.6;lights.forEach((l,j)=>{l.o.visible=t>3.6&&t<5.95;if(l.o.visible)l.paint((n,g)=>{const on=part(t,3.65+(j?.35:g*.45),3.72+(j?.35:g*.45));return .16+on*(.5+.7*Math.max(0,Math.sin(n*1.7+t*5)))*(t>5.75?.5+.5*Math.sin(t*70):1)})})
   // The star lands last, and at the end he leaves it to a tree with better qualifications.
   big.updateWorldMatrix(true,true);const give=ease(t,9.15,9.6),fall=part(t,3.95,4.25)
   star.visible=t>3.95;star.scale.setScalar((t<4.4?back(fall):1)*(1+.08*Math.sin(t*6))*(1-ease(t,10.7,11)))
   at.set(0,.86,0);head.localToWorld(at);top.set(firs[1].position.x,2.62,firs[1].position.z+.05);star.position.copy(at).lerp(top,give);star.position.y+=1.2*(1-fall)**2+.5*arc(give);star.rotation.z=head.rotation.z+(1-fall)*3
   // A robin is completely taken in.
   const land=ease(t,4.3,4.95),off=ease(t,5.75,6.6);robin.visible=t>4.3&&t<6.6
   if(robin.visible){at.set(.03,-.7,0);arms[0].fore.localToWorld(at);robin.position.set(at.x-(1-land)*2.6-off*2.8,at.y+.1+(1-land)*1.8+off*2.3+(lit?.05*Math.abs(Math.sin(t*9))*land:0),at.z);robin.rotation.y=off?-1.3:.9*(1-land)+.5*Math.sin(t*3);const w=land<1||off?Math.sin(t*38)*.9:-.9;flaps.forEach((g,j)=>g.rotation.z=(j?1:-1)*w)}
   firs[0].rotation.z=.07*Math.sin(t*26)*(1-part(t,0,.8));firs[1].rotation.z=.05*Math.sin(t*24)*during(t,9.5,9.6,9.9,10.3)
   if(c.cue(0,true))c.puff(3.4,2,1.9,{n:34,speed:1.4,color:'#dcecff'})
   for(let j=0;j<IN;j++)if(c.cue(1+j,t>A[0]+(j+.85)*(A[1]-A[0])/IN))sfx('tiptoe')
   if(c.cue(1+IN,t>3.08))sfx('twig')
   if(c.cue(2+IN,t>3.6))sfx('dressup')
   if(c.cue(3+IN,t>4.2)){c.puff(star.position.x,star.position.y,star.position.z,{n:30,speed:1.5,color:'#ffd97a',gravity:2});sfx('twinkle')}
   if(c.cue(4+IN,t>4.95))sfx('tweet')
   for(let j=0;j<OUT;j++)if(c.cue(5+IN+j,t>B[0]+(j+.85)*(B[1]-B[0])/OUT))sfx('tiptoe')
   if(c.cue(5+IN+OUT,t>9.6)){sfx('twinkle');c.puff(top.x,top.y,top.z,{n:24,speed:1.2,color:'#ffd97a',gravity:2})}
   if(c.cue(6+IN+OUT,t>10)){sfx('rustle');c.puff(to,1.3,1.5,{n:40,speed:1.7,color:'#dcecff'})}
  },
  end(){star.visible=robin.visible=false;prints.hideAll();lights.forEach(l=>l.o.visible=false);firs[1].rotation.z=0;peek(0)},
  idle(t){peek(t)}
 }
 act.end();return act
}

// ---- A pink octopus with a stage act and nerves.
function harbour(ctx){
 const {scene,kit,reduce,sfx}=ctx,{vec}=kit,c=craft(ctx),{puppet,blob}=c
 const X=-.45,Z=-1.5,SEA=.2,pink='#f0648c',deep='#c93f74'
 const root=puppet(scene,X,0,Z),body=puppet(root)
 // Head, cheeks and freckles.
 blob(body,pink,0,.95,-.1,.86,.98,.82);blob(body,pink,0,.35,.08,.74,.5,.7)
 for(const [x,y,z,r] of [[-.5,1.45,.33,.13],[-.24,1.68,.38,.08],[.52,1.35,.38,.1],[.35,1.62,.36,.13],[-.68,1.1,.3,.08],[.7,1.05,.26,.09]])blob(body,deep,x,y,z,r,r,.09)
 for(const d of [-1,1])blob(body,'#ff9d9d',d*.5,.52,.6,.13,.09,.07)
 kit.thread(body,'#7c2148',[vec(-.17,.5,.755),vec(0,.41,.775),vec(.17,.5,.755)],.025)
 const gaze=c.eyes(body,.27,.82,.67,.21);bake(body)
 const hat=puppet();kit.mesh(hat,new T.TorusGeometry(.42,.115,8,24),'#fff7ea',0,.02,0).rotation.x=Math.PI/2;kit.mesh(hat,new T.ConeGeometry(.42,.62,20),kit.red,0,.32,0)
 const tail=puppet(hat,0,.52,0);kit.mesh(tail,new T.ConeGeometry(.2,.45,14),kit.red,.1,.1,0).rotation.z=-.8;blob(tail,'#fff7ea',.33,.22,0,.13);bake(tail);bake(hat)
 // Eight arms in one mesh. Each bends in its own upright plane: yaw, first slope, bend, curl
 // at the tip, sideways sway and length. The pale underside carries the suckers.
 const N=8,RINGS=22,SIDES=8,V=(SIDES+1)*RINGS,pos=new Float32Array(N*V*3),nor=new Float32Array(N*V*3),col=new Float32Array(N*V*3),index=[],yaws=[.78,1.3,1.95,2.75,-2.75,-1.95,-1.3,-.78],arm=yaws.map(yaw=>({yaw,up:0,bend:0,curl:0,sway:0,len:0,hand:vec()}))
 const skin=new T.Color(pink),under=new T.Color('#ffd3cf'),tone=new T.Color()
 for(let a=0;a<N;a++)for(let r=0;r<RINGS;r++)for(let s=0;s<=SIDES;s++){
  const q=a*V+r*(SIDES+1)+s;tone.copy(Math.abs(s-SIDES/2)<1.5?under:skin);if(s===SIDES/2&&r%2)tone.set(deep);tone.toArray(col,q*3)
  if(r<RINGS-1&&s<SIDES)index.push(q,q+SIDES+1,q+1,q+1,q+SIDES+1,q+SIDES+2)
 }
 const geo=new T.BufferGeometry();for(const [n,v] of [['position',pos],['normal',nor],['color',col]])geo.setAttribute(n,new T.BufferAttribute(v,3));geo.setIndex(index)
 const limbs=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}));limbs.frustumCulled=false;limbs.userData.live=true;scene.add(limbs)
 function bendArms(y,spread=.5){
  for(let a=0;a<N;a++){
   const m=arm[a];let px=X+Math.sin(m.yaw)*spread,py=y,pz=Z+Math.cos(m.yaw)*spread,q=a*V*3
   for(let r=0;r<RINGS;r++){
    const f=r/(RINGS-1),e=m.up+m.bend*f+m.curl*f**4,h=m.yaw+m.sway*f,sh=Math.sin(h),ch=Math.cos(h),se=Math.sin(e),ce=Math.cos(e),R=m.len?.235*(1-f)**.8+.035*(1-f**8):0
    for(let s=0;s<=SIDES;s++,q+=3){
     const o=s/SIDES*TAU,u=Math.cos(o),w=Math.sin(o),nx=-se*sh*u+ch*w,ny=ce*u,nz=-se*ch*u-sh*w
     nor[q]=nx;nor[q+1]=ny;nor[q+2]=nz;pos[q]=px+nx*R;pos[q+1]=py+ny*R;pos[q+2]=pz+nz*R
    }
    if(r===RINGS-4)m.hand.set(px,py,pz)
    const d=m.len/(RINGS-1);px+=ce*sh*d;py+=se*d;pz+=ce*ch*d
   }
  }
  geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true
 }
 const set=(m,up,bend,curl,sway,len)=>{m.up=up;m.bend=bend;m.curl=curl;m.sway=sway;m.len=len}
 const gifts=[kit.red,'#2f9e86','#8d56b8','#f2a530','#3f8fd6'].map(col=>{const g=puppet();kit.present(g,0,0,0,col);bake(g);g.scale.setScalar(2);g.visible=false;return g})
 const foam=c.crowd(bead,new T.MeshBasicMaterial({color:'#bfeaff',transparent:true,opacity:.62,depthWrite:false}),16)
 const cloud=c.crowd(round,new T.MeshStandardMaterial({color:'#3a1f63',emissive:'#2a1050',emissiveIntensity:.5}),26)
 const ringGeo=new T.RingGeometry(.86,1,40);ringGeo.rotateX(-Math.PI/2)
 const ripples=c.crowd(ringGeo,new T.MeshBasicMaterial({color:'#cdefff',transparent:true,opacity:.4,depthWrite:false}),3)
 function froth(t,power){
  for(let k=0;k<foam.n;k++){const f=(t*(.55+k%3*.13)+k*.377)%1,a=k*2.4,r=(.12+.5*((k*7%10)/10))*(.6+.4*power);foam.put(k,X+Math.sin(a)*r,SEA+f*.42*power,Z+.7+Math.cos(a)*r,(.045+.05*(k%3))*Math.sin(Math.min(1,f*1.15)*Math.PI)*power)}
  for(let k=0;k<3;k++){const f=(t*.35+k/3)%1;ripples.put(k,X,SEA+.02,Z+.7,(.3+f*1.3)*(f<.97?power:0),1,(.3+f*1.3)*.75)}
 }
 // Now and then a single pink tip checks whether the audience has arrived.
 function rest(t){
  froth(t,1);const k=reduce?1:during(t%5,1,1.6,3.6,4.1)
  for(const m of arm)set(m,0,0,0,0,0)
  arm[0].yaw=Math.PI/2;set(arm[0],1.45,.5+.25*Math.sin(t*3),2.6,.3*Math.sin(t*2),1.75);bendArms(-1.55+k*.95,.45)
 }
 const JUG=[6,1,2,5],a=vec(),b=vec(),crown=vec(),eye=vec()
 const act={id:'arms',spots:[[X,.45,Z+.6,.85]],sound:'bubbles',dur:11.4,still:4.3,look:{at:vec(X+.25,2.05,Z),close:1.35},
  begin(){c.rewind();hat.visible=false;for(const g of gifts)g.visible=false;cloud.hideAll()},
  step(t){
   const rise=back(part(t,.8,1.6)),encore=t>7.6,shock=during(t,6.35,6.42,6.9,7),bob=.05*Math.sin(t*2.4),y=lerp(-2.6,.3,rise)+bob
   body.visible=t>.7&&!encore;root.position.y=y;root.rotation.z=.07*Math.sin(t*3.3)*during(t,2.8,3.1,6,6.2);root.rotation.y=.25*Math.sin(t*2)*during(t,1.6,1.8,2.3,2.5)
   const hit=t>6.3?Math.exp(-(t-6.3)*7)*Math.cos((t-6.3)*22):0;body.scale.set(1+.16*hit+.05*shock,1-.24*hit+.1*shock,1+.16*hit)
   froth(t,encore?.8*(1-ease(t,10.8,11.3)):1+.8*during(t,0,.3,1.4,2.2))
   const dress=during(t,1.75,2.1,2.75,3),show=during(t,2.9,3.3,6.1,6.3),beat=t*1.05
   arm.forEach((m,k)=>{
    if(encore){k?set(m,0,0,0,0,0):set(m,1.5,.15*Math.sin(t*5),.9*Math.sin(t*5-.8),0,2.6);return}
    // Resting arms loop in and out of the water like a sea serpent.
    const j=JUG.indexOf(k),u=j<0?.75*during(t,3.2,3.6,6,6.2)*(k%2?.55:.35):Math.max(show,k===6?dress:0),w=Math.sin(t*2.6+k*1.9)
    m.up=lerp((k%7?1:.6)+.1*w,1.12+.1*Math.sin(beat*TAU+k),u)+.35*shock;m.bend=lerp(-2.7,.45,u)+(1.6*shock);m.curl=lerp(.4*w,k===6&&dress>show?2.2:-1.7,u);m.sway=lerp(.3*w,k<4?-.35:.35,u);m.len=lerp(2.1,2.75,u)
   })
   arm[0].yaw=encore?Math.PI/2:yaws[0]
   bendArms(encore?lerp(-2.75,-.15,back(part(t,8,8.6)))-2.9*ease(t,10.2,10.8):y-.15,encore?.0:.45)
   // The hat arrives in one curled arm, floats when its owner bolts, and ends up as a glove.
   crown.set(-.05,1.86,-.12);body.updateWorldMatrix(true,false);body.localToWorld(crown);hat.visible=t>1.8
   if(encore){
    const up=ease(t,8,8.35),m=arm[0].hand;hat.position.set(lerp(X,m.x,up),lerp(SEA+.03+.04*Math.sin(t*4),m.y+.12,up),lerp(Z+.4,m.z,up));hat.rotation.set(0,0,lerp(.12*Math.sin(t*3),.5*Math.sin(t*5-.5),up));hat.scale.setScalar(lerp(1,.8,up))
   }else{
    const on=ease(t,2.3,2.65),fall=ease(t,7,7.5);hat.position.copy(arm[6].hand).lerp(crown,on);hat.position.y+=.5*arc(on)+.35*shock*(1-fall);hat.rotation.set(-.08,0,.14*on+.5*(1-on)+root.rotation.z);hat.scale.setScalar(1)
    hat.position.y=lerp(hat.position.y,SEA+.03,fall);hat.position.z=lerp(hat.position.z,Z+.4,fall)
   }
   tail.rotation.z=.25*Math.sin(t*5)
   // Five presents go round four arms. The finale is one very high throw.
   gifts.forEach((g,k)=>{
    const start=2.9+k*.22,high=part(t,5.45,k?6.05+k*.06:6.3),q=((t-start)*.52+4)%1*4,h=Math.floor(q),f=q-h;g.visible=t>start&&t<7.1
    if(!g.visible)return
    a.copy(arm[JUG[h]].hand).lerp(b.copy(arm[JUG[(h+1)%4]].hand),f);a.y+=.3+1.15*arc(f)
    const out=ease(t,start,start+.4);a.y=lerp(SEA-.3,a.y,out)
    // One comes down on the hat, the others in four waiting arms.
    if(t>5.45){b.copy(k?arm[JUG[k-1]].hand:crown);b.y+=k?.3:.85;a.lerp(b,smooth(high));a.y+=1.7*arc(high);if(t>6.9)a.y-=5*(t-6.9)}
    g.position.copy(a);g.rotation.set(high<1?t*3+k:0,high<1?t*2.2+k:k,high<1?0:.2*hit)
    eye.copy(a)
   })
   const watch=during(t,3,3.2,6.2,6.3)
   gaze(shock>.2?1.35:t>6.3&&t<6.42?.12:blink(t,2.7),watch?Math.sin(t*3.4):t<2.4?Math.sin(t*5)*during(t,1.6,1.7,2.2,2.4):0,watch?1:shock?.8:0,during(t,5.9,6.1,6.8,6.9))
   // Ink: a toy cloud that swells, hides the exit and shrinks away.
   for(let k=0;k<cloud.n;k++){const s=6.75+k%5*.03,o=back(part(t,s,s+.35))*(1-ease(t,7.55+k%7*.09,8.15+k%7*.09)),r=(.35+k%4*.42)*Math.min(1,part(t,s,s+.4)*1.1),q=k*2.399;cloud.put(k,X+Math.sin(q)*r*1.25,SEA+.25+(k*5%11)/11*2.1+.25*(t-s),Z+.75+Math.cos(q)*r*.55,t<s?0:o*(.42+k%3*.13))}
   if(c.cue(0,t>.85)){sfx('surface');for(const d of [-.6,0,.6])c.puff(X+d,SEA+.2,Z+.6,{n:34,speed:3,color:'#bfe9ff',gravity:7})}
   if(c.cue(1,t>2.6)){sfx('pop');c.puff(crown.x,crown.y,crown.z+.3,{n:16,speed:1.1,color:'#fff1cf'})}
   if(c.cue(2,t>2.95)){sfx('juggle');c.puff(X,SEA+.2,Z+1,{n:24,speed:2.2,color:'#bfe9ff',gravity:7})}
   if(c.cue(3,t>5.45))sfx('throw')
   if(c.cue(4,t>6.3)){sfx('land');c.puff(crown.x,crown.y+.7,crown.z+.3,{n:22,speed:1.5,color:'#ffd97a'})}
   if(c.cue(5,t>6.75))sfx('ink')
   if(c.cue(6,t>8.1)){sfx('pop');c.puff(X,SEA+.1,Z+.4,{n:20,speed:1.8,color:'#bfe9ff',gravity:7})}
   if(c.cue(7,t>8.7))sfx('bells')
   if(c.cue(8,t>10.6)){sfx('plop');c.puff(X,SEA+.1,Z+.2,{n:26,speed:2,color:'#bfe9ff',gravity:7})}
  },
  end(){body.visible=hat.visible=false;for(const g of gifts)g.visible=false;cloud.hideAll();rest(0)},
  idle(t){rest(t)}
 }
 act.end();return act
}

// ---- A moose who followed the smell of chocolate, and some decorations that followed him.
function market(ctx){
 const {scene,world,kit,guide,reduce,sfx}=ctx,{vec}=kit,c=craft(ctx),{puppet,blob}=c
 const coat='#7b4c35',dark='#573325',sock='#c9a489',horn='#e9c795'
 const moose=puppet(),body=puppet(moose,0,1.45,0),neck=puppet(body,0,.22,.66),head=puppet(neck,0,.46,.36)
 blob(body,coat,0,0,0,.47,.5,.92);blob(body,coat,0,.23,.36,.39,.44,.5);blob(body,dark,0,.08,-.93,.1,.17,.08)
 blob(neck,dark,0,.16,.12,.3,.46,.34).rotation.x=.55
 blob(head,coat,0,.02,.08,.29,.29,.33);blob(head,coat,0,-.1,.45,.22,.21,.36);blob(head,'#94644a',0,-.14,.74,.27,.235,.25);blob(head,dark,0,-.55,.1,.085,.2,.085)
 for(const d of [-1,1])blob(head,'#3a211b',d*.12,-.07,.955,.05,.04,.03)
 kit.thread(head,'#3a211b',[vec(-.17,-.23,.93),vec(0,-.29,.97),vec(.17,-.23,.93)],.017)
 const gaze=c.eyes(head,.155,.16,.33,.095),ears=[-1,1].map(d=>{const g=puppet(head,d*.24,.13,-.06);blob(g,coat,d*.17,.03,0,.19,.085,.07);blob(g,'#e2a18f',d*.18,.03,.045,.13,.05,.04);bake(g);return g})
 // Broad palmed antlers, with a borrowed string of lights wound through them.
 const blade=[[0,0],[.3,.02],[.52,-.02],[.86,.1],[1.02,.36],[.9,.32],[.94,.66],[.78,.5],[.74,.84],[.59,.58],[.5,.86],[.41,.52],[.27,.6],[.3,.3],[.05,.13]]
 for(const d of [-1,1]){const s=new T.Shape();blade.forEach(([x,y],k)=>s[k?'lineTo':'moveTo'](x,y));const g=kit.group(head,d*.13,.22,-.02);g.rotation.y=d>0?.25:Math.PI-.25;kit.mesh(g,new T.ExtrudeGeometry(s,{depth:.055,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2}),horn,0,0,-.03)}
 const wire=[[-1.1,.62,.05],[-.95,.42,.12],[-.75,.86,.05],[-.6,.45,.16],[-.35,.72,.1],[-.2,.36,.2],[.05,.5,.2],[.3,.38,.2],[.45,.76,.1],[.65,.46,.16],[.85,.8,.05],[1,.45,.12],[1.18,.5,.08],[1.2,.05,.1],[1.12,-.35,.08],[1.18,-.72,.04]].map(p=>vec(...p)),line=new T.CatmullRomCurve3(wire)
 kit.mesh(head,new T.TubeGeometry(line,70,.016,5),'#1f5a46');const bulbs=c.fairy(head,line.getSpacedPoints(26),.062,['#ffd45e','#ff5468','#6dffb0','#71ccff'])
 kit.box(head,'#1f5a46',.09,.13,.07,1.18,-.79,.04)
 const chocolate=puppet(head,0,-.2,.95);for(const d of [-1,1])blob(chocolate,'#4a2212',d*.1,0,.02,.13,.055,.05).rotation.z=-d*.35;bake(chocolate)
 const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([d,e])=>{const g=puppet(moose,d*.26,1.25,e*.55);blob(g,coat,0,-.12,0,.17,.32,.2);kit.disk(g,sock,.075,.8,0,-.68,0);kit.disk(g,dark,.11,.17,0,-1.165,.02);bake(g);return g})
 bake(neck);bake(head);bake(body)
 const mallow=puppet();kit.mesh(mallow,new T.CylinderGeometry(.115,.125,.17,16),'#fbeae0');bake(mallow)
 // The shopper beside the stall has the sense to step aside.
 const shopper=world.children.find(o=>o.userData.live&&Math.hypot(o.position.x+2.1,o.position.z+.55)<.02),home=shopper?.position.clone()
 const mug=vec(-2.45,1.4,2.39),path=new T.CatmullRomCurve3([vec(-3.95,0,-2.65),vec(-2.5,0,-2.7),vec(-1.05,0,-2),vec(-1.05,0,-.6),vec(-1.55,0,.5)]),p=vec(),q=vec(),pom=vec(),STEPS=8
 const facing=Math.atan2(mug.x+1.55,mug.z-.5)
 function stand(k,bounce=0){
  path.getPointAt(k,moose.position);path.getTangentAt(k,p);moose.position.y=bounce
  moose.rotation.y=lerp(Math.atan2(p.x,p.z),facing,ease(k,.75,1))
 }
 function behind(t){
  stand(0);const chew=Math.sin(t*5.5)*during(t%7,1,1.4,4.6,5)
  body.rotation.set(0,0,0);body.scale.set(1,1,1);neck.rotation.set(-.12+.03*chew,0,0);head.rotation.set(.1,-1.05+.25*Math.sin(t*.7),.07*chew);legs.forEach(g=>g.rotation.x=0)
  gaze(reduce?1:blink(t));ears.forEach((g,k)=>g.rotation.z=(k?1:-1)*(.2+.5*Math.max(0,Math.sin(t*2.1+k)-.8)*Math.sin(t*30)))
  bulbs.paint(n=>.55+.55*Math.max(0,Math.sin(t*3+n*2.1)))
 }
 const act={id:'sneeze',spots:[[-3.1,2.85,-2.5,.95]],sound:'bells',dur:11.2,still:5.7,look:{at:vec(-1.45,2,1.1),close:1.4},
  begin(){c.rewind();behind(0)},
  step(t){
   const go=part(t,.6,3.1),flee=part(t,8.7,10.9),k=flee>0?1-smooth(flee):smooth(go),walking=(go>0&&go<1)||(flee>0&&flee<1),pace=k*STEPS*Math.PI,stop=during(t,3,3.3,8.6,8.9)
   stand(k,walking?.09*Math.abs(Math.sin(pace)):0)
   const dip=during(t,3.95,4.35,5,5.25),wind=t<6.95?.45*ease(t,6.1,6.45)*(1-.5*ease(t,6.45,6.55))+.55*ease(t,6.55,6.9):1-ease(t,6.95,7.04),blow=t>6.95?Math.exp(-(t-6.95)*3.2)*Math.cos((t-6.95)*11):0,puzzled=during(t,5.3,5.45,6.1,6.3)
   legs.forEach((g,j)=>g.rotation.x=walking?.5*Math.sin(pace+(j===0||j===3?0:Math.PI)):0)
   body.rotation.set(-.1*wind+.12*blow+.05*dip,0,walking?.04*Math.sin(pace):0);body.scale.set(1+.1*wind-.04*blow,1+.08*wind-.07*blow,1)
   neck.rotation.set(-.12*(1-stop)+.1*stop+.42*dip-.5*wind+.75*blow+(walking?.05*Math.sin(pace*2):0),0,0)
   const glance=during(t,3.2,3.35,3.5,3.55)*.75-during(t,3.5,3.6,3.8,3.95)*.75
   head.rotation.set(.1-.3*dip+.03*Math.sin(t*24)*dip-.32*wind+.4*blow,(1-stop)*(walking?.35:-1.05*(1-go))+glance+.3*stop*(1-dip),.16*puzzled*Math.sin(t*7)+.18*during(t,8,8.2,8.6,8.8))
   const shut=t>6.45&&t<7.35;gaze(shut?.09:dip>.7?.12:puzzled>.3?1.25:blink(t,2.6),glance?Math.sign(glance)*.9:0,0,puzzled)
   ears.forEach((g,j)=>g.rotation.z=(j?1:-1)*(.15+.7*wind-1.1*blow+.35*dip*Math.sin(t*20)-.3*during(t,8,8.2,9,9.3)))
   chocolate.visible=t>4.6&&t<10.9
   // The bulbs fill up with the breath and all go off together.
   bulbs.paint((n,f)=>t>6.1&&t<6.95?(wind>f?1.35:.18):.5+.5*Math.max(0,Math.sin(t*5+n*2.1))+1.3*during(t,6.95,6.98,7.2,7.9))
   // The marshmallow: from mug to nose, from nose to the finest hat in the square.
   head.updateWorldMatrix(true,false);p.set(0,.06+.02*Math.sin(t*20)*puzzled,1.02);head.localToWorld(p);guide.updateWorldMatrix(true,false);pom.set(0,2.35,0);guide.localToWorld(pom)
   const fly=part(t,6.97,7.75);mallow.visible=t>4.7&&t<11
   if(fly){q.copy(p.set(-2.3,2,2.4)).lerp(pom,fly);q.y+=1.6*arc(fly);mallow.position.copy(q);mallow.rotation.set(fly<1?t*14:0,0,fly<1?t*9:.12*Math.sin(t*3));const s=fly<1?1:1-.35*Math.exp(-(t-7.75)*6)*Math.cos((t-7.75)*24);mallow.scale.set(2-s,s,2-s);mallow.scale.multiplyScalar(1.15*(1-ease(t,10.7,11)))}
   else{mallow.position.copy(p);mallow.rotation.set(1.1,moose.rotation.y+head.rotation.y,0);mallow.scale.setScalar(1.15*back(part(t,4.7,4.9)))}
   // The guide looks at the moose. The moose looks at the guide. Nobody mentions it.
   const turn=during(t,7.9,8.2,10,10.5);guide.rotation.y-=.75*turn;guide.scale.y=t>7.75?1-.1*Math.exp(-(t-7.75)*6)*Math.cos((t-7.75)*20):1
   if(shopper){const s=during(t,1.9,2.2,10.3,10.8),hop=arc(part(t,1.9,2.2))+arc(part(t,10.3,10.8))+(t>6.95?arc(part(t,6.95,7.3)):0);shopper.position.set(home.x-.42*s,home.y+.3*hop,home.z+.05*s)}
   for(let j=0;j<5;j++)if(c.cue(j,t>.75+j*.5))sfx('tiptoe')
   if(c.cue(5,t>4.2))sfx('slurp')
   if(c.cue(6,t>5.05)){sfx('plop');c.puff(mug.x,mug.y,mug.z,{n:22,speed:1.1,color:'#b0683c'})}
   if(c.cue(7,t>6.1))sfx('inhale')
   if(c.cue(8,t>6.95)){sfx('achoo');c.puff(-2.3,1.95,2.5,{n:70,speed:3,color:'#e8f3ff',gravity:3});for(const d of [-1,1])c.puff(moose.position.x+d*.8,3,1.3,{n:26,speed:2,color:d<0?'#ff8f9a':'#ffd97a',gravity:3})}
   if(c.cue(9,t>7.75)){sfx('pop');c.puff(pom.x,pom.y,pom.z,{n:20,speed:1.2,color:'#fff4e0'})}
   if(c.cue(10,t>8.9))sfx('bells')
  },
  end(){mallow.visible=chocolate.visible=false;guide.scale.y=1;shopper?.position.copy(home);behind(0)},
  idle(t){behind(t)}
 }
 act.end();return act
}
