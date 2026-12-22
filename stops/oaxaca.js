import * as T from '../vendor/three.module.min.js'
import {fuse,canvas} from '../scenery.js'

// The landmark answers a tap (its scene is in scenes.js); the secret hides nearby. See quest.js.
export const landmark={id:'radishes',said:'Carved radishes wilt within hours. Someone has to keep them sprinkled.',clue:'The dancers on the market table are fresh from the field. For now.',dur:12.3,still:7.9}
export const secret={id:'alebrije',said:'Eat the fritter, smash the bowl, make a wish. It wished to fly.',clue:'One of the wooden animals keeps glancing at the fritter in the clay bowl.'}
export const hide=alebrije

const TAU=Math.PI*2,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(part(t,a,b)),arc=t=>4*t*(1-t)
const back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2,hold=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
// A wobble that starts hard at `from` and rings out.
const ring=(t,from,speed=16,fade=4)=>t<from?0:Math.sin((t-from)*speed)*Math.exp((from-t)*fade)
const chance=k=>{const s=Math.sin(k*127.1+3.7)*43758.5;return s-Math.floor(s)}
const dummy=new T.Object3D(),shade=new T.Color()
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

// ---------- the market: a carved toy with a sweet tooth ----------
// Two customs of the same square: village carvers bring painted copal-wood creatures, and at Christmas
// people eat a thin crisp fritter from a clay bowl, then smash the bowl and make a wish.
function alebrije({scene,kit,guide,sparks,sfx,now:clock}){
 const {ball,box,cone,thread,vec,lit,hot,mesh}=kit,{live,piece,stage,cyl,dye}=maker({scene,kit})
 window.Carols?.define?.({
  // The troupe on the big table: brisk, then slower and flatter as they wilt, one last sad note, water, and off again.
  radishShow:(t,{strike,hz,hiss})=>{
   const tune=[12,16,19,16,21,19,16,12,14,16,19,16,14,12,9,7,12,16,19,16,14,12,7,4,0];let at=.25
   tune.forEach((n,k)=>{const tired=Math.max(0,k-11)/13;strike(hz(60+n-1.6*tired),t+at,.085*(1-.45*tired),'WOOD');if(k%4===0)strike(hz(48+[0,5,7,0][k>>2&3]-1.6*tired),t+at,.1,'WOOD');at+=.17+.17*tired*tired})
   hiss(t+6.2,{f:5200,q:.6,vol:.05,dur:3,attack:.2});for(let k=0;k<13;k++)strike(hz(72+[0,4,7,12][k%4]+(k>>2)*2),t+6.75+k*.2,.05,k%2?'WOOD':'GLASS')
   ;[12,16,19,24,21,19,16,19,24,28,24,24].forEach((n,k)=>{strike(hz(60+n),t+9.5+k*.17,.085,'WOOD');if(k%4===0)strike(hz(48+[0,7,0][k>>2]),t+9.5+k*.17,.1,'WOOD')})
  },
  toyCrunch:(t,{hiss,strike})=>{for(let k=0;k<4;k++)hiss(t+k*.035,{f:2600+k*500,q:1.4,vol:.13-.02*k,dur:.035});strike(240,t,.04,'WOOD')},
  toyToss:(t,{glide})=>glide(t,320,900,.5,.03),
  // Good luck sounds like broken pottery.
  toySmash:(t,{hiss,strike,hz})=>{hiss(t,{f:1500,q:.5,vol:.24,dur:.12});for(let k=0;k<9;k++)strike(900+530*chance(k),t+k*k*.007,.07/(1+k*.3),k%2?'GLASS':'WOOD');[0,4,7,12].forEach((n,k)=>strike(hz(79+n),t+.22+k*.06,.05,'GLASS'))},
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
  // A turtle and an owl keep the secret. The potsherds on the cobbles are other people's wishes.
  for(const [x,z,r] of [[-1.05,.98,0],[-.86,1.12,1.2],[-1.2,1.2,2.3],[-.72,.9,3.1],[-.98,1.34,4]]){const s=mesh(o,new T.TetrahedronGeometry(.1),r>2?'#a94e2c':'#c4623a',x,.03,z);s.scale.y=.4;s.rotation.y=r}
  const pal=kit.group(o,-.08,0,.14);ball(pal,'#1f9d92',1,-.68,.47,.12).scale.set(.17,.12,.15);for(let k=0;k<9;k++)ball(pal,k%2?'#ffe14a':'#ff5fb0',.025,-.68+.115*Math.sin(k*.7),.55,.12+.1*Math.cos(k*.7));ball(pal,'#ff8a1f',.07,-.68,.45,.31);for(const d of [-1,1]){ball(pal,'#ff8a1f',.045,-.68+d*.14,.4,.22);ball(pal,'#241622',.014,-.68+d*.03,.47,.37)}
  ball(o,'#7b3ff2',1,.72,.52,.02).scale.set(.12,.17,.11);for(const d of [-1,1]){ball(o,'#ffe14a',.052,.72+d*.045,.6,.09);ball(o,'#241622',.024,.72+d*.045,.6,.135);cone(o,'#7b3ff2',.035,.09,.72+d*.075,.71,.02);ball(o,'#ff5fb0',1,.72+d*.12,.5,.02).scale.set(.03,.11,.07)}cone(o,'#ff8a1f',.02,.05,.72,.56,.14).rotation.x=Math.PI/2
 })
 // The bowl, and a fritter nearly as wide as a plate.
 const DISH=vec(2.7,.385,1.68),SMASH=vec(2.3,.06,2.5)
 const bowl=piece(scene,DISH.x,DISH.y,DISH.z,o=>{mesh(o,new T.LatheGeometry([[0,0],[.1,0],[.19,.08],[.225,.16],[.195,.165],[.16,.09],[0,.04]].map(p=>new T.Vector2(...p)),22),'#c4623a');for(let k=0;k<12;k++)ball(o,'#fff3da',.016,.215*Math.sin(k*TAU/12),.115,.215*Math.cos(k*TAU/12))})
 const fritter=piece(scene,0,0,0,o=>{cyl(o,'#e9a03c',.235,.235,.03,0,0,0,24).rotation.x=Math.PI/2;for(let k=0;k<9;k++)ball(o,k%3?'#f6bd5c':'#cf7f28',1,.17*Math.sqrt(chance(k))*Math.sin(k*2.4),.17*Math.sqrt(chance(k))*Math.cos(k*2.4),.012).scale.set(.045,.045,.018);for(let k=0;k<16;k++)ball(o,k%4?'#ffffff':'#ff6fa0',.011,.2*Math.sqrt(chance(k+40))*Math.sin(k*2.4),.2*Math.sqrt(chance(k+40))*Math.cos(k*2.4),.027)})
 function serve(size=1){bowl.visible=fritter.visible=size>0;bowl.position.copy(DISH);bowl.rotation.set(0,0,0);bowl.scale.setScalar(size||.01);fritter.position.set(DISH.x,DISH.y+.22,DISH.z);fritter.rotation.set(-.35,0,.1);fritter.scale.setScalar(size||.01)}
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
 const BITES=[1.45,1.72,1.99],CRASH=2.8
 const sherds=shower(show,new T.TetrahedronGeometry(1),new T.MeshStandardMaterial({color:'#c4623a',roughness:.8}),[{t:CRASH,at:[SMASH.x,.1,SMASH.z],n:26,speed:1.9,rise:3.2,size:.085,life:1.5,wide:.15}],{gravity:9,floor:.05})
 const p=vec(),q=vec(),shot={at:vec(),close:1.1},cue=cues([.1,()=>sfx('toyWake')],...BITES.map(b=>[b,()=>{sfx('toyCrunch');sparks.puff(fritter.position,{n:9,speed:.9,color:'#ffd58a',life:.5})}]),[2.15,()=>sfx('toyToss')],[CRASH,()=>{sfx('toySmash');sparks.puff(SMASH,{n:16,speed:1.7,color:'#e58a5a',life:.5});sparks.burst(p.copy(SMASH).setY(.5),{shape:'star',scale:.7,n:22})}],[3.15,()=>{sfx('toyFly');sparks.burst(p.copy(SPOT).setY(1.3),{shape:'star',scale:.8,n:90})}],[7.25,()=>sfx('toyRoar')],[10.22,()=>{sfx('toyTok');sparks.puff(p.copy(SPOT),{n:9,speed:1.2,color:'#ffb35a',life:.5})}],[11.1,()=>sfx('twinkle')])
 const FACE=-.95,eye=(k,open)=>{eyes[k].visible=open;lids[k].visible=!open}
 // Flight and roar run on their own clock, which waits while there is something to eat.
 const story=age=>age<.6?age:age<CRASH?.6:age<3.1?.6+(age-CRASH)/.3*.4:age<6.9?1+(age-3.1)/3.8*4.4:age-1.5
 function pose(age,woken=0){
  // `alive` is 0 for wood and 1 for magic.
  const alive=Math.max(woken,ease(age,.75,1.5)*(1-ease(age,7.9,8.7))),home=ease(age,7.35,8.72),size=lerp(REST,BIG,ease(age,1,1.9)*(1-ease(age,7.3,8.6)))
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
 // One fritter in three bites, a flick of the nose, and the bowl goes over his shoulder for luck.
 function meal(age){
  if(age>4){serve(age>11.5?Math.max(0,back(part(age,11.5,11.8))):0);return}
  const turn=ease(age,.5,.85)*(1-ease(age,CRASH,3.15)),dip=hold(age,.82,1.05,1.08,1.3),flick=hold(age,2.08,2.18,2.24,2.5),flinch=hold(age,CRASH-.12,CRASH,2.95,3.1),bite=BITES.reduce((s,b)=>s+hold(age,b-.17,b-.05,b-.03,b+.03),0)
  toy.rotation.y-=1.5*turn;toy.rotation.z+=-.5*dip+.4*flick-.1*bite;toy.scale.y*=1-.24*flinch;head.rotation.y+=.5*turn;head.rotation.z+=.25*bite+.3*flick;jaw.rotation.z-=.65*bite+.6*hold(age,.85,1,1.05,1.12)
  const shut=age>1.5&&age<2.05||flinch>.4;if(shut){eye(0,false);eye(1,false)}
  serve();const left=BITES.filter(b=>age<b).length/3
  if(age>1.06){toy.updateMatrixWorld(true);head.localToWorld(fritter.position.set(.52,-.12,0));fritter.position.z+=.06;fritter.rotation.set(-.15,-.3,age*.6);fritter.scale.setScalar(.35+.65*left);fritter.visible=left>0}
  const f=part(age,2.15,CRASH);if(f>0){bowl.position.lerpVectors(DISH,SMASH,f);bowl.position.y+=1.35*arc(f);bowl.rotation.set(f*7,0,f*9);bowl.visible=f<1}
 }
 function settle(t){pose(0);serve();const w=t%3.4,shut=w<.14||w>.3&&w<.42;eye(0,!shut);eye(1,!shut);const look=hold(t%4.6,1.6,1.9,3.5,3.8);head.rotation.y=-1.05*look;head.rotation.z=-.2*look;jaw.rotation.z=-.03-.3*look*Math.max(0,Math.sin(t*9))}
 settle(1)
 return {
  id:'alebrije',spots:[[SPOT.x,.85,SPOT.z,.8]],dur:12.4,still:8.35,look:shot,
  begin(){cue.reset();show.visible=true},
  step(age,dt){
   const t=story(age),eat=1-ease(age,2.9,3.7);cue.run(age,dt);pose(t,age<4?ease(age,.3,.6):0);meal(age);hearts.step(t);sherds.step(age)
   // The wish runs from the broken bowl to the wings.
   if(dt&&age>CRASH&&age<3.5)for(let k=0;k<2;k++){p.copy(SMASH).lerp(toy.position,Math.random());p.y+=.3+Math.random()*.4;sparks.spark(p,q.set(.3,.7+Math.random(),-.3),k%2?'#ffe14a':'#fff6d8',clock(),.6,.2,1)}
   // Follow loosely in the air, then lean in for the roar and again for the wink.
   const roar=hold(t,5.2,6,7.4,8.2),wink=ease(t,8.2,9.1),near=.45+.4*roar+.55*wink+.55*eat
   shot.at.copy(toy.position).multiplyScalar(Math.min(1,near)).add(q.set(.75,1.35,.6).multiplyScalar(1-near*.8));shot.close=1.1+.35*roar+1.2*wink+1*eat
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
