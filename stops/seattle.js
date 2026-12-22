import * as T from '../vendor/three.module.min.js'
import {bake} from '../bake.js'

// The landmark answers a tap (its scene is in evenings.js); the secret hides nearby. See quest.js.
export const landmark={id:'saucer',said:'Drawn as a flying saucer for 1962, and painted Galaxy Gold.',clue:'It was drawn to look like a flying saucer. Has anybody checked?',dur:10.4,still:4.1}
export const secret={id:'flyingfish',said:'At this market they throw the fish. The new catcher has eight hands.',clue:'Mind the low-flying fish. Somebody under the bubbles wants to play.'}
export const hide=harbour

window.Carols?.define?.({
 surface:(t,{hiss,glide})=>{hiss(t,{f:420,to:1500,q:.5,vol:.2,dur:.7});glide(t,110,330,.45,.09,'triangle')},
 // One calls the order, everybody shouts it back.
 fishOrder:(t,{glide})=>{glide(t,210,330,.16,.08,'triangle');glide(t+.2,330,240,.26,.09,'triangle');for(const f of [150,196,262])glide(t+.62,f*1.25,f,.3,.05,'triangle')},
 fishHeave:(t,{glide})=>{for(const f of [165,220])glide(t,f,f*1.6,.2,.05,'triangle')},
 fishSlap:(t,{hiss,strike})=>{hiss(t,{f:1700,to:500,q:.8,vol:.13,dur:.08});strike(330,t,.05,'WOOD')},
 fishThud:(t,{hiss,strike})=>{hiss(t,{f:700,to:120,q:.5,vol:.24,dur:.25});strike(98,t,.13,'WOOD')},
 fishHooray:(t,{glide})=>{for(const f of [196,247,294,392])glide(t+f%5*.02,f,f*1.5,.5,.035,'triangle')},
 saucerLiftoff:(t,{hiss,glide})=>{hiss(t,{f:180,to:1100,q:.6,vol:.17,dur:1.5,attack:.6});glide(t+.4,130,620,1.3,.05,'triangle')},
 saucerHover:(t,{glide})=>{for(let k=0;k<9;k++)glide(t+k*.38,k%2?660:520,k%2?520:660,.36,.026)},
 saucerDock:(t,{hiss,strike})=>{strike(131,t,.13,'BASS');hiss(t,{f:900,to:160,q:.5,vol:.2,dur:.4});strike(784,t+.75,.05,'GLASS');strike(1175,t+.87,.05,'GLASS')}
})

const TAU=Math.PI*2,{clamp,lerp}=T.MathUtils
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=k=>k*k*(3-2*k),arc=k=>4*k*(1-k)
const ease=(t,a,b)=>smooth(part(t,a,b)),during=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const back=k=>1+2.7*(k-1)**3+1.7*(k-1)**2
const blink=(t,every=3.4)=>{const k=t%every;return k>.05&&k<.19?.08:1}
const bead=new T.SphereGeometry(1,8,6),round=new T.SphereGeometry(1,24,18)
// Small shared craft. `puppet` gives a moving joint, `crowd` many of one thing in one draw.
function craft({scene,kit,sparks,reduce}){
 const p=new T.Vector3(),m=new T.Matrix4()
 const puppet=(parent=scene,x=0,y=0,z=0)=>{const g=kit.group(parent,x,y,z);g.userData.live=true;return g}
 const blob=(parent,c,x,y,z,a,b=a,d=a)=>{const o=kit.mesh(parent,round,c,x,y,z);o.scale.set(a,b,d);return o}
 // Many of one shape, placed by hand every frame.
 function crowd(geo,material,n){
  const o=new T.InstancedMesh(geo,material,n);o.frustumCulled=false;o.userData.live=true;scene.add(o)
  for(let k=0;k<n;k++)o.setMatrixAt(k,m.makeScale(0,0,0));o.instanceMatrix.needsUpdate=true
  return {n,put(k,x,y,z,a,b=a,d=a){o.setMatrixAt(k,m.makeScale(a,b,d).setPosition(x,y,z));o.instanceMatrix.needsUpdate=true}}
 }
 // Round white eyes with a pupil that can look about.
 function eyes(parent,x,y,z,r){
  const pair=[-1,1].map(d=>{const g=puppet(parent,d*x,y,z);blob(g,'#fffaf0',0,0,0,r,r,r*.7);const pupil=puppet(g,0,0,r*.5);blob(pupil,'#1d1626',0,0,0,r*.58,r*.62,r*.4);kit.mesh(pupil,bead,kit.lit('#ffffff'),r*.18,r*.24,r*.33).scale.setScalar(r*.17);bake(pupil);bake(g);return {g,pupil}})
  return (open,lx=0,ly=0,cross=0)=>pair.forEach(({g,pupil},k)=>{g.scale.set(1,open,1);pupil.position.x=r*(lx*.34+(k?-1:1)*cross*.38);pupil.position.y=r*ly*.3})
 }
 let step=0
 return {puppet,blob,crowd,eyes,
  puff(x,y,z,o){sparks.puff(p.set(x,y,z),o)},
  // Events that happen once: `cue(n,when)` is true a single time, in order, never in the calm still.
  rewind(){step=0},cue(n,when){if(reduce||step!==n||!when)return false;step++;return true}}
}

// ---- The fish market where every order is shouted and then thrown across the counter, under a
// sign that really warns of low-flying fish. The bay below is home to the largest octopuses in
// the world, and one of them has been watching the game.
function harbour(ctx){
 const {scene,kit,reduce,sfx}=ctx,{vec}=kit,c=craft(ctx),{puppet,blob}=c
 const X=-.45,Z=-1.5,SEA=.2,DECK=.55,pink='#f0648c',deep='#c93f74',rubber='#ff7d1c'
 const root=puppet(scene,X,0,Z),body=puppet(root)
 // Head, cheeks and freckles.
 blob(body,pink,0,.95,-.1,.86,.98,.82);blob(body,pink,0,.35,.08,.74,.5,.7)
 for(const [x,y,z,r] of [[-.5,1.45,.33,.13],[-.24,1.68,.38,.08],[.52,1.35,.38,.1],[.35,1.62,.36,.13],[-.68,1.1,.3,.08],[.7,1.05,.26,.09]])blob(body,deep,x,y,z,r,r,.09)
 for(const d of [-1,1])blob(body,'#ff9d9d',d*.5,.52,.6,.13,.09,.07)
 kit.thread(body,'#7c2148',[vec(-.17,.5,.755),vec(0,.41,.775),vec(.17,.5,.755)],.025)
 const gaze=c.eyes(body,.27,.82,.67,.21);bake(body)
 // Eight arms in one mesh. Each bends in its own upright plane: root height, yaw, first slope,
 // bend, curl at the tip, sideways sway and length. The pale underside carries the suckers.
 const N=8,RINGS=22,SIDES=8,V=(SIDES+1)*RINGS,pos=new Float32Array(N*V*3),nor=new Float32Array(N*V*3),col=new Float32Array(N*V*3),index=[],arm=[.78,1.3,1.95,2.75,-2.75,-1.95,-1.3,-.78].map(yaw=>({yaw,y:0,up:0,bend:0,curl:0,sway:0,len:0,hand:vec()}))
 const skin=new T.Color(pink),under=new T.Color('#ffd3cf'),tone=new T.Color()
 for(let a=0;a<N;a++)for(let r=0;r<RINGS;r++)for(let s=0;s<=SIDES;s++){
  const q=a*V+r*(SIDES+1)+s;tone.copy(Math.abs(s-SIDES/2)<1.5?under:skin);if(s===SIDES/2&&r%2)tone.set(deep);tone.toArray(col,q*3)
  if(r<RINGS-1&&s<SIDES)index.push(q,q+SIDES+1,q+1,q+1,q+SIDES+1,q+SIDES+2)
 }
 const geo=new T.BufferGeometry();for(const [n,v] of [['position',pos],['normal',nor],['color',col]])geo.setAttribute(n,new T.BufferAttribute(v,3));geo.setIndex(index)
 const limbs=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}));limbs.frustumCulled=false;limbs.userData.live=true;scene.add(limbs)
 function bendArms(){
  for(let a=0;a<N;a++){
   const m=arm[a];let px=X+Math.sin(m.yaw)*.45,py=m.y,pz=Z+Math.cos(m.yaw)*.45,q=a*V*3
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
 const set=(m,y,up,bend,curl,sway,len)=>{m.y=y;m.up=up;m.bend=bend;m.curl=curl;m.sway=sway;m.len=len}

 // Two small jetties: the stall with its bed of ice to the left, the packing table to the right.
 const market=puppet(),ice='#d9f1ff',wood='#8a5238'
 for(const [x,w] of [[-3.35,3.5],[3.75,2.7]]){
  for(let k=0;k<4;k++)kit.box(market,k%2?wood:'#7a4632',w,.12,.4,x,DECK-.06,-2.75+k*.41)
  for(const d of [-1,1])for(const z of [-2.75,-1.55])kit.disk(market,'#5b3328',.1,.7,x+d*(w/2-.15),.2,z)
  for(let k=0;k<6;k++)blob(market,'#eef5ff',x+(k-2.5)*w/6,DECK,-1.32,w/11,.07,.09)
 }
 const bed=(x,w)=>{kit.box(market,'#2f7f8c',w,.5,.8,x,DECK+.25,-2.2);const o=kit.box(market,ice,w-.08,.12,.95,x,DECK+.66,-2.2);o.rotation.x=.42;for(let k=0;k<9;k++)blob(market,k%2?'#ffffff':ice,x+(k-4)*w/9.6,DECK+.5,-1.78,.1,.075,.08)}
 bed(-4,2);bed(4.3,1.5)
 for(const x of [-4.95,-3.05])kit.disk(market,wood,.05,2.1,x,DECK+1.05,-2.6)
 for(let k=0;k<8;k++){const x=-4.95+k*.271,m=k%2?'#fff4e2':'#d8323f';kit.box(market,m,.272,.07,1.15,x,DECK+2.12,-2.2).rotation.x=.28;blob(market,m,x,DECK+1.93,-1.64,.136,.12,.05)}
 for(let k=0;k<7;k++)blob(market,kit.lit(['#ffd36a','#ff7a6a','#8fe8ff'][k%3]),-4.8+k*.27,DECK+1.8,-1.6,.045)
 bake(market)
 // The warning is real, and hangs there still.
 const board=document.createElement('canvas');board.width=512;board.height=224
 {const g=board.getContext('2d');g.fillStyle='#ffd23c';g.fillRect(0,0,512,224);g.strokeStyle='#1d1626';g.lineWidth=12;g.strokeRect(12,12,488,200);g.fillStyle='#1d1626';g.textAlign='center';g.font='900 74px Arial, sans-serif';g.fillText('CAUTION',256,94);g.font='900 50px Arial, sans-serif';g.fillText('LOW-FLYING FISH',256,170,460)}
 const paint=new T.CanvasTexture(board);paint.colorSpace=T.SRGBColorSpace;paint.anisotropy=4
 const sign=puppet(scene,-4,DECK+2.78,-2.2),face=kit.mesh(sign,new T.PlaneGeometry(2.05,.9),new T.MeshBasicMaterial({map:paint}),0,0,.05);face.userData.live=true
 kit.box(sign,'#5b3328',2.15,1,.07,0,0,0);for(const d of [-1,1])kit.disk(sign,wood,.04,.6,d*.75,-.6,-.03);bake(sign)

 // The crew, in orange rubber overalls and boots.
 function monger(x,turn,shirt,hat,face,hair){
  const g=puppet(scene,x,DECK,-1.95);g.rotation.order='YXZ'
  const trunk=puppet(g);for(const d of [-1,1]){blob(trunk,rubber,d*.14,.09,.05,.12,.1,.2);kit.disk(trunk,rubber,.12,.36,d*.13,.28,0)}
  blob(trunk,shirt,0,.76,0,.3,.33,.25);blob(trunk,rubber,0,.6,.015,.32,.27,.28);kit.box(trunk,rubber,.34,.3,.1,0,.82,.22);for(const d of [-1,1])kit.box(trunk,'#ffd23c',.06,.06,.06,d*.13,.93,.26);bake(trunk)
  const head=puppet(g,0,1.24,0);blob(head,face,0,0,0,.27,.27,.25);blob(head,'#ee8d72',0,-.03,.25,.055)
  for(const d of [-1,1]){kit.mesh(head,bead,'#1d1626',d*.1,.05,.225).scale.setScalar(.034);blob(head,'#f08a78',d*.17,-.06,.18,.05,.035,.03)}
  hair(head);kit.mesh(head,new T.TorusGeometry(.235,.06,8,18),'#fff7ea',0,.13,0).rotation.x=Math.PI/2;kit.mesh(head,new T.ConeGeometry(.24,.4,16),hat,0,.34,0);blob(head,'#fff7ea',0,.55,0,.08);bake(head)
  const arms=[-1,1].map(d=>{const a=puppet(g,d*.3,.95,.02);kit.rod(a,shirt,vec(),vec(-d*.05,-.42,0),.085);blob(a,'#ffe07a',-d*.06,-.5,0,.1);bake(a);return a}),grip=vec()
  // `lift` swings both arms: 0 hanging, 1.4 straight ahead, 3 overhead.
  return {g,head,grip,turn,x,pose(lift,wide=0){arms.forEach((a,k)=>{a.rotation.x=-lift;a.rotation.z=(k?1:-1)*wide});g.updateWorldMatrix(true,false);grip.set(0,.95+.52*-Math.cos(lift),.1+.52*Math.sin(lift));g.localToWorld(grip)}}
 }
 const left=monger(-2.35,.85,'#2f6fb0','#d8323f','#f0bd8f',h=>{blob(h,'#b5592c',0,-.17,.09,.23,.17,.19);blob(h,'#b5592c',0,-.08,.23,.12,.04,.05)})
 const right=monger(2.95,-.85,'#8d56b8','#2f9e86','#a8643f',h=>{for(const d of [-1,1])blob(h,'#2c1a1c',d*.25,-.13,0,.08,.17,.1)})

 // One salmon, drawn many times.
 const fry=puppet(),shell=new T.LatheGeometry([[0,-.5],[.06,-.42],[.125,-.22],[.14,0],[.115,.2],[.05,.38],[.035,.42]].map(([a,b])=>new T.Vector2(a,b)),14);shell.rotateZ(-Math.PI/2)
 for(const [tint,y,sy,sz] of [['#f3f8ff',0,1.05,.62],['#5f88b5',.06,.62,.6],['#ff9a86',-.012,.3,.68]])kit.mesh(fry,shell,tint,0,y,0).scale.set(1,sy,sz)
 for(const d of [-1,1]){const f=kit.mesh(fry,new T.ConeGeometry(.09,.24,8),'#5f88b5',.49,d*.075,0);f.scale.z=.3;f.rotation.z=Math.PI/2-d*.6;kit.mesh(fry,bead,'#1d1626',-.36,.035,d*.062).scale.setScalar(.024)}
 blob(fry,'#5f88b5',.03,.16,0,.09,.07,.02);bake(fry);const salmon=fry.children[0];fry.removeFromParent()
 const at=new T.Matrix4(),turn=new T.Quaternion(),euler=new T.Euler(),size=vec(),p=vec(),q=vec(),crown=vec()
 const lay=(k,where,rx,ry,rz,s)=>{shoal.setMatrixAt(k,at.compose(where,turn.setFromEuler(euler.set(rx,ry,rz)),size.setScalar(s)))}
 // Rows on the ice, silver side up. The first eight fly, the ninth is wages, the tenth is the giant.
 const LIE=-1.02,slot=(x,row)=>vec(x,DECK+.86-row*.17,-2.42+row*.36)
 const flight=[ // home, thrower, moment of throwing, catching arm
  [slot(-3.45,0),left,.75,1],[slot(-3.45,1),left,2.9,6],[slot(4.72,0),right,3.3,2],[slot(-4.05,0),left,3.62,5],[slot(3.95,0),right,3.92,0],[slot(-4.05,1),left,4.18,7],[slot(4.35,.5),right,4.42,3],[slot(-4.65,0),left,4.64,4]
 ].map(([home,by,go,hand],k)=>({home,by,go,hand,got:go+(k?.52:.42),back:7.95+k*.07}))
 const wage={home:slot(-4.65,1),go:9.95,got:10.4},giant={home:vec(4.3,DECK+.8,-1.72),go:5.95,got:6.65,back:8.3,hit:8.95}
 const spare=[[-4.35,.5],[-3.75,.5],[-4.35,1.5],[-3.75,1.5],[-3.2,1.5],[-4.85,1.5]].map(([x,r])=>slot(x,r)),BIG=2.1
 const shoal=new T.InstancedMesh(salmon.geometry,salmon.material,10+spare.length);shoal.frustumCulled=false;shoal.userData.live=true;scene.add(shoal)
 const chest=m=>q.set(m.x+Math.sin(m.turn)*.35,DECK+1.35,-1.75)
 function shelves(){flight.forEach((f,k)=>lay(k,f.home,LIE,0,0,.72));lay(8,wage.home,LIE,0,0,.72);lay(9,giant.home,-.5,0,0,1.75);spare.forEach((o,k)=>lay(10+k,o,LIE,0,0,.72));shoal.instanceMatrix.needsUpdate=true}

 const foam=c.crowd(bead,new T.MeshBasicMaterial({color:'#bfeaff',transparent:true,opacity:.62,depthWrite:false}),16)
 const ringGeo=new T.RingGeometry(.86,1,40);ringGeo.rotateX(-Math.PI/2)
 const ripples=c.crowd(ringGeo,new T.MeshBasicMaterial({color:'#cdefff',transparent:true,opacity:.4,depthWrite:false}),3)
 function froth(t,power){
  for(let k=0;k<foam.n;k++){const f=(t*(.55+k%3*.13)+k*.377)%1,a=k*2.4,r=(.12+.5*((k*7%10)/10))*(.6+.4*power);foam.put(k,X+Math.sin(a)*r,SEA+f*.42*power,Z+.7+Math.cos(a)*r,(.045+.05*(k%3))*Math.sin(Math.min(1,f*1.15)*Math.PI)*power)}
  for(let k=0;k<3;k++){const f=(t*.35+k/3)%1;ripples.put(k,X,SEA+.02,Z+.7,(.3+f*1.3)*(f<.97?power:0),1,(.3+f*1.3)*.75)}
 }
 // Between customers the crew stamps its feet, and a pink tip rises to look at the fish.
 function rest(t){
  froth(t,1);const k=reduce?1:during(t%5,1,1.6,3.6,4.1)
  for(const m of arm)set(m,0,0,0,0,0,0)
  arm[1].yaw=-Math.PI/2;set(arm[1],-1.55+k*.95,1.45,.5+.25*Math.sin(t*3),2.6,.3*Math.sin(t*2),1.75);bendArms()
  for(const m of [left,right]){const s=t*2.2+m.x;m.g.position.y=DECK+.03*Math.abs(Math.sin(s));m.g.rotation.set(0,m.turn*.5,.03*Math.sin(s));m.head.rotation.set(0,.35*Math.sin(t*.5+m.x),0);m.pose(1.15+.12*Math.sin(t*4.4+m.x))}
 }
 // Where the arms of a thrower are: up behind the head, then snap.
 const swing=(m,t)=>{let k=1.05;for(const f of flight)if(f.by===m&&t>f.go-.32&&t<f.go+.4)k=t<f.go?lerp(1.05,3.2,ease(t,f.go-.32,f.go-.04)):lerp(lerp(3.2,1.3,part(t,f.go,f.go+.1)),1.05,ease(t,f.go+.15,f.go+.4));return k}
 const HOLD=[.3,.62,1,1.28,1.28,1,.62,.3]
 const act={id:'flyingfish',spots:[[X,.45,Z+.6,.85],[-4,2.3,-2,1]],sound:'fishOrder',dur:11.4,still:5.6,look:{at:vec(X+.35,2.1,Z),close:1.22},
  begin(){c.rewind();arm[1].yaw=1.3},
  step(t){
   const awake=back(part(t,1.75,2.4)),sunk=ease(t,9.75,10.25),y=lerp(-2.7,.3,awake)-3.2*sunk+.05*Math.sin(t*2.4)
   const hit=t>giant.got?Math.exp(-(t-giant.got)*5)*Math.cos((t-giant.got)*17):0,coil=during(t,7.45,7.85,7.95,8.1),bow=during(t,9.1,9.35,9.5,9.75),panic=during(t,5.3,5.6,6.6,6.7)
   body.visible=t>1.7&&t<10.3;root.position.y=y;root.rotation.set(.5*bow,.1*Math.sin(t*2)*(1-panic),.08*Math.sin(t*5)*during(t,2.8,3,5.1,5.4))
   body.scale.set(1+.2*hit+.1*coil,1-.3*hit-.2*coil+.08*panic,1+.2*hit+.1*coil)
   froth(t,1+.8*during(t,.5,.8,2.2,3)-ease(t,10.9,11.3))
   arm.forEach((m,k)=>{
    const f=flight.find(o=>o.hand===k),w=Math.sin(t*2.6+k*1.9),u=ease(t,f.got-.38,f.got-.05)*(1-ease(t,f.back+.25,f.back+.8)),dip=t>f.got?Math.exp(-(t-f.got)*7)*Math.sin((t-f.got)*20):0,fling=during(t,f.back-.04,f.back+.08,f.back+.2,f.back+.5)
    // Empty arms loop in and out of the water like a sea serpent.
    set(m,y-.15,lerp((k%7?1:.6)+.1*w,HOLD[k]+.05*w,u)-.3*dip-.3*coil+.45*fling,lerp(-2.7,.3,u)-.5*coil,lerp(.4*w,.5,u),lerp(.3*w,k<4?-.2:.2,u),(t>1.7&&t<10.3)?2.15:0)
   })
   // The first catch and the last are made by one arm alone.
   const lone=arm[1],early=1-ease(t,1.75,2.3),late=ease(t,9.95,10.2),solo=Math.max(early,late)
   if(solo){
    const reach=t<5?back(part(t,.82,1.12)):ease(t,9.95,10.3)*(1-ease(t,10.75,11.1)),wag=.12*Math.sin(t*(t<5?4:9)),l=lone
    set(l,lerp(l.y,-3+2.75*reach,solo),lerp(l.up,1.45,solo),lerp(l.bend,.25+wag,solo),lerp(l.curl,.3,solo),lerp(l.sway,wag,solo),lerp(l.len||2.8,2.8,solo))
   }
   bendArms()
   // The crew: throw, gape, cheer, and one of them goes over like a skittle.
   const gape=during(t,1.15,1.35,2.5,2.8),glance=during(t,2.15,2.3,2.6,2.8),cheer=during(t,7,7.15,7.7,7.9),flat=back(part(t,giant.hit,giant.hit+.3))*(1-ease(t,9.95,10.3)),heft=during(t,5.2,5.55,5.95,6.05)
   for(const m of [left,right]){
    const side=m===left?1:-1,hop=cheer*Math.abs(Math.sin(t*9+side)),down=m===right?flat:0
    m.g.position.y=DECK+.28*hop+.12*down;m.g.rotation.set(-1.4*down,m.turn*(1-.25*glance),m===right?.06*Math.sin(t*22)*heft:0)
    m.head.rotation.set(-.2*gape*(1-glance)+.5*bow-.25*panic,side*(.45*glance-.15*gape),.14*Math.sin(t*9)*cheer)
    let lift=swing(m,t);if(m===right){lift=lerp(lift,1.5,during(t,.9,1.1,1.6,2));lift=lerp(lift,t<giant.go?2.75:1.3,during(t,5.25,5.6,6.05,6.4));lift=lerp(lift,1.4,during(t,8.6,8.8,10.4,10.8))}
    else if(t>9)lift=lerp(lift,t<wage.go?2.8:1.2,during(t,9.6,9.9,10,10.3))
    m.pose(lerp(lift,2.9,cheer),m===right?.5*down:.35*cheer)
   }
   body.updateWorldMatrix(true,false);body.localToWorld(crown.set(0,2.05,.05))
   flight.forEach((f,k)=>{
    const hand=arm[f.hand].hand,lean=(f.hand<4?1:-1)*.35
    let spin=0,tip=LIE
    if(t<f.go-.42)p.copy(f.home)
    else if(t<f.go){const u=ease(t,f.go-.42,f.go-.2);p.copy(f.home).lerp(f.by.grip,u);p.y+=.25*arc(u);tip*=1-u}
    else if(t<f.got){const u=part(t,f.go,f.got);p.copy(chest(f.by)).setY(DECK+1.75).lerp(hand,u);p.y+=.75*arc(u);spin=lerp(-TAU*(f.by===left?1:-1),lean,u);tip=0}
    else if(t<f.back){p.copy(hand);spin=lean+.25*Math.sin(t*14+k)*Math.exp(-(t-f.got)*3);tip=0}
    else{const u=part(t,f.back,f.back+.62);p.copy(hand).lerp(f.home,u);p.y+=1.5*arc(u);spin=u<1?lerp(lean,TAU*2,u):0;tip=LIE*u}
    p.z+=t>f.got&&t<f.back?.16:0;lay(k,p,tip,0,spin,t>f.go-.3&&t<f.back+.6?.95:.72)
   })
   // Wages: one more, straight into the waiting hand, and a fresh one on the ice.
   if(t<wage.go-.4||t>11){p.copy(wage.home);lay(8,p,LIE,0,0,.72*(t>11?back(part(t,11,11.3)):1))}
   else if(t<wage.go){p.copy(wage.home).lerp(left.grip,ease(t,wage.go-.4,wage.go-.15));lay(8,p,0,0,0,.9)}
   else{const u=part(t,wage.go,wage.got);p.copy(chest(left)).setY(DECK+1.75).lerp(lone.hand,u);p.y+=.7*arc(u);lay(8,p,0,0,u<1?-TAU*(1-u):.2*Math.sin(t*9),.95)}
   // The giant: no hands left, so it is caught with the head.
   {
    let spin=0,s=BIG,tip=0
    if(t<5.2||t>10.85){p.copy(giant.home);s=1.75;tip=-.5}
    else if(t<giant.go){const u=ease(t,5.2,5.6);p.copy(giant.home).lerp(right.grip,u);p.y+=.12*u;tip=-.5*(1-u);s=lerp(1.75,BIG,u);spin=.08*Math.sin(t*22)*u}
    else if(t<giant.got){const u=part(t,giant.go,giant.got);p.copy(chest(right)).setY(DECK+1.8).lerp(crown,u);p.y+=1.3*arc(u);spin=TAU*u}
    else if(t<giant.back){p.copy(crown);spin=.12*hit+root.rotation.z}
    else if(t<giant.hit){const u=part(t,giant.back,giant.hit);p.copy(crown).lerp(chest(right),u);p.y+=1.2*arc(u);spin=-TAU*u}
    else{const u=ease(t,10.4,10.85);p.copy(right.grip).lerp(giant.home,u);p.y+=.2*arc(u)-.2*flat;tip=-.5*u;s=lerp(BIG,1.75,u)}
    lay(9,p,tip,0,spin,s)
   }
   shoal.instanceMatrix.needsUpdate=true
   const smug=during(t,5.1,5.2,5.35,5.5),stun=during(t,6.75,6.8,7.2,7.3)
   gaze(t>giant.got&&t<6.75||smug>.5?.12:panic>.3?1.35:blink(t,2.7),t<2.8?Math.sin((t-2.2)*7)*during(t,2.3,2.4,2.7,2.8):panic?1:t<5.2?Math.sin(t*6):0,t>2.8&&t<6.7?.9*(1-smug):-.6*bow,stun)
   if(c.cue(0,t>.75))sfx('throw')
   if(c.cue(1,t>1.15)){sfx('fishSlap');c.puff(X+.4,SEA+.1,Z+.4,{n:22,speed:2,color:'#bfe9ff',gravity:7})}
   if(c.cue(2,t>1.8)){sfx('surface');for(const d of [-.6,0,.6])c.puff(X+d,SEA+.2,Z+.6,{n:30,speed:3,color:'#bfe9ff',gravity:7})}
   for(let k=1;k<8;k++){if(c.cue(k*2+1,t>flight[k].go-.02))sfx('throw');if(c.cue(k*2+2,t>flight[k].go+.01))sfx('fishSlap',.5)}
   if(c.cue(17,t>5.35))sfx('fishHeave')
   if(c.cue(18,t>giant.got)){sfx('fishThud');c.puff(crown.x,crown.y,crown.z+.4,{n:26,speed:2,color:'#dff4ff'})}
   if(c.cue(19,t>7))sfx('fishHooray')
   if(c.cue(20,t>7.95)){sfx('whoosh');for(let k=0;k<8;k++)sfx('fishSlap',.62+k*.07)}
   if(c.cue(21,t>giant.hit)){sfx('fishThud');c.puff(right.x+.4,DECK+.3,-1.6,{n:26,speed:1.8,color:'#ffffff'})}
   if(c.cue(22,t>9.95)){sfx('throw');c.puff(X,SEA+.1,Z+.4,{n:20,speed:1.8,color:'#bfe9ff',gravity:7})}
   if(c.cue(23,t>wage.got)){sfx('fishSlap');sfx('bells',.1)}
   if(c.cue(24,t>10.95)){sfx('plop');c.puff(X+.4,SEA+.1,Z+.2,{n:22,speed:2,color:'#bfe9ff',gravity:7})}
  },
  end(){body.visible=false;shelves();rest(0)},
  idle(t){rest(t)}
 }
 act.end();return act
}
