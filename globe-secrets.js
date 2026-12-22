import * as T from './vendor/three.module.min.js'
import {fireworks} from './fireworks.js'
import {letter} from './quest.js'

// Nine surprises hidden in the snow globe. Every one is a small scene with a clock: `step`
// draws the moment t, `end` puts everything back. With reduced motion only the `still`
// moment is shown, held for a few seconds.
const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clamp=T.MathUtils.clamp
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1),smooth=t=>t*t*(3-2*t),arc=t=>4*t*(1-t)
const back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2
const heart=a=>[Math.sin(a)**3,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16]
const LIST={
 snowman:['He loses his head every Christmas.','Someone by the edge of the woods is a bit top heavy.'],
 skater:['A triple spin, and a heart in the ice!','The littlest one here has big ambitions.'],
 lamps:['Lights out. Look up!','Some things only shine in the dark.'],
 chimney:['Somebody in there likes you.','Where there is smoke, there is love.'],
 sled:['It turns out the sled can fly.','Not every sled needs reindeer.'],
 fox:['A fox! Pretend you saw nothing.','The pines have eyes. Look twice.'],
 plaque:['It is a music box! Everybody dance!','Always read the label on the base.'],
 hats:['Oh dear. Those are not their hats.','Shake, shake, shake. Harder than that!'],
 santa:['Shh. He is only checking the list.','It is polite to knock three times.']
}
const IDS=Object.keys(LIST)

export function secrets({scene,camera,paint,mesh,std,groundY,glowTex,sparkTex,reduce,guides,snowman,skater,pond,sled,lamps,pines,chimneys,plaque,dim,gild}){
 const had=new Set()
 try{for(const id of JSON.parse(localStorage.globeSecrets))if(LIST[id])had.add(id)}catch{}
 const sfx=(n,d)=>window.Carols?.sfx(n,d)
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),rest=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),toward=new T.Vector3()
 const sparks=fireworks(scene,{max:4200,size:.34})
 let now=0,finaleAt=0,dimNow=0,dimTo=0,knocks=0,rustles=0,clue=0

 // ---------- the counter ----------
 const chip=document.createElement('button');chip.id='secrets';chip.title='Little surprises hidden in the globe. Tap for a clue.'
 $('#sound').before(chip)
 function count(){
  chip.innerHTML='✦ '+had.size+' / '+IDS.length+'<span> secrets</span>';chip.classList.toggle('all',had.size===IDS.length)
  chip.setAttribute('aria-label',had.size+' of '+IDS.length+' secrets found. '+(had.size<IDS.length?'Give me a clue.':'Celebrate again.'))
 }
 let said='',before='',quiet=0
 function say(text){const h=$('#hint');if(h.textContent!==said)before=h.textContent;h.textContent=said=text;clearTimeout(quiet);quiet=setTimeout(()=>{if(h.textContent===said)h.textContent=before},8000)}
 chip.onclick=()=>{
  const left=IDS.filter(id=>!had.has(id))
  if(left.length)say(LIST[left[clue++%left.length]][1])
  else if(!play('finale'))letter()
 }
 function find(id){
  if(had.has(id)){say(LIST[id][0]);return}
  had.add(id);try{localStorage.globeSecrets=JSON.stringify([...had])}catch{}
  count();say('✦ '+LIST[id][0]);sfx('found',.25)
  chip.classList.remove('new');void chip.offsetWidth;chip.classList.add('new')
  if(had.size===IDS.length)finaleAt=now+(reduce?4:5.6)
 }

 // ---------- loose snow: soft flakes that burst out and settle ----------
 const flakes=(()=>{
  const n=240,pos=new Float32Array(n*3).fill(-99),vel=new Float32Array(n*3),born=new Float32Array(n).fill(-99),geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  const p=new T.Points(geo,new T.PointsMaterial({color:'#ffffff',size:.3,map:glowTex,transparent:true,depthWrite:false}));p.frustumCulled=false;p.renderOrder=7;scene.add(p)
  let head=0,last=-99
  return {puff(at,count=30,speed=2,wide=.3){
   if(reduce)return
   last=now
   for(let i=0;i<count;i++){
    const k=head*3,q=Math.random()*TAU,r=Math.random();born[head]=now;head=(head+1)%n
    pos[k]=at.x+Math.cos(q)*r*wide;pos[k+1]=at.y+(Math.random()-.5)*wide;pos[k+2]=at.z+Math.sin(q)*r*wide
    vel[k]=Math.cos(q)*speed*r;vel[k+1]=speed*(.3+Math.random()*.9);vel[k+2]=Math.sin(q)*speed*r
   }
  },update(dt){
   if(now-last>2.2)return
   for(let i=0;i<n;i++){
    const k=i*3;if(pos[k+1]<-90)continue
    if(now-born[i]>1.7){pos[k+1]=-99;continue}
    vel[k+1]-=5*dt;pos[k]+=vel[k]*dt;pos[k+1]=Math.max(-2.95,pos[k+1]+vel[k+1]*dt);pos[k+2]+=vel[k+2]*dt
   }
   geo.attributes.position.needsUpdate=true
  }}
 })()
 function sprite(map,o={}){const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,...o}));s.visible=false;scene.add(s);return s}
 // Directions as the viewer sees them right now.
 function facing(){camera.updateMatrixWorld();right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1);toward.setFromMatrixColumn(camera.matrixWorld,2)}
 function trail(p,n=2,color='#ffd97a'){
  for(let i=0;i<n;i++){
   b.set((Math.random()-.5)*.5,-Math.random()*.4,(Math.random()-.5)*.5)
   c.set((Math.random()-.5)*.3,(Math.random()-.5)*.2,(Math.random()-.5)*.3).add(p)
   sparks.spark(c,b,color,now,.8+Math.random()*.7,.4,1)
  }
 }

 // ---------- snowman ----------
 const {g:man,head,hat,arms}=snowman,armRest=arms.map(x=>x.rotation.z)
 head.rotation.order='YXZ'
 const snowmanAct={dur:6,look:new T.Vector3(man.position.x,man.position.y+1.4,man.position.z),still:5.2,begin(){facing();this.yaw=Math.atan2(toward.x,toward.z)},step(t){
  const R=.9,start=1.1,off=smooth(part(t,.3,1.05)),roll=part(t,1.15,2.85),home=part(t,2.9,3.55),ang=start+TAU*smooth(roll)
  // Before the jump he sinks a little; afterwards he settles with a bounce.
  man.scale.y=1-.12*arc(part(t,0,.45))-.1*arc(part(t,3.55,3.85))
  const gx=Math.sin(ang)*R,gz=Math.cos(ang)*R,gy=groundY(man.position.x+gx,man.position.z+gz)-man.position.y+.27
  if(t<1.05){head.position.set(gx*off,lerp(1.68,gy,off)+1.5*arc(part(t,.3,1.05)),gz*off);head.rotation.set(TAU*off,(ang+Math.PI/2)*off,0)}
  else if(home<=0){head.position.set(gx,gy,gz);head.rotation.set(TAU*3*smooth(roll),ang+Math.PI/2,0)}
  else{const k=smooth(home);head.position.set(gx*(1-k),lerp(gy,1.68,k)+1.3*arc(home),gz*(1-k));head.rotation.set(-TAU*k,(start+Math.PI/2)*(1-k),0)}
  // The hat hovers in surprise, waiting for its head.
  const lost=smooth(part(t,.25,.8))*(1-smooth(part(t,3.45,3.85)))
  hat.position.set(0,lerp(1.93,2.75+Math.sin(t*5)*.09,lost),0);hat.rotation.set(0,t*7*lost,Math.sin(t*4)*.22*lost)
  const panic=part(t,.9,1.1)*(1-part(t,2.9,3.2)),wave=part(t,3.9,4.15)*(1-part(t,5.6,6))
  arms[0].rotation.z=armRest[0]-Math.sin(t*17)*.45*panic
  arms[1].rotation.z=armRest[1]+Math.sin(t*17)*.45*panic+(.75+Math.sin(t*10)*.4)*wave
  head.rotation.z=Math.sin(t*5)*.12*wave
  man.rotation.y=this.yaw*smooth(part(t,3.6,4))*(1-smooth(part(t,5.5,6)))
  if(!this.f&&t>1.02){this.f=1;sfx('land');a.set(gx,.1,gz).add(man.position);flakes.puff(a,26,1.7)}
  if(this.f===1&&t>3.5){this.f=2;sfx('pop');a.set(0,1.5,0).add(man.position);flakes.puff(a,22,1.5)}
 },end(){man.scale.y=1;man.rotation.y=0;head.position.set(0,1.68,0);head.rotation.set(0,0,0);hat.position.set(0,1.93,0);hat.rotation.set(0,0,0);arms.forEach((x,i)=>x.rotation.z=armRest[i])}}

 // ---------- skater ----------
 const N=90,ribbon=new T.BufferGeometry(),carve=new T.Mesh(ribbon,new T.MeshBasicMaterial({color:'#e23b63',transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}))
 {
  const p=[],idx=[],w=.045
  for(let i=0;i<=N;i++){
   const q=i/N*TAU,[x,y]=heart(q),[x1,y1]=heart(q+.02),[x0,y0]=heart(q-.02),l=Math.hypot(x1-x0,y1-y0)||1,dx=(x1-x0)/l,dy=(y1-y0)/l
   p.push(x*.8-dy*w,0,.06-y*.8-dx*w,x*.8+dy*w,0,.06-y*.8+dx*w)
   if(i<N)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
  }
  ribbon.setAttribute('position',new T.Float32BufferAttribute(p,3));ribbon.setIndex(idx)
 }
 carve.position.set(pond.x,pond.y+.012,pond.z);carve.visible=false;carve.renderOrder=1;scene.add(carve)
 const skaterAct={dur:11,linger:4,look:new T.Vector3(pond.x,pond.y+.5,pond.z),still:4.4,begin(){facing();carve.rotation.y=Math.atan2(toward.x,toward.z);carve.visible=true},step(t){
  const g=skater.g,k=smooth(part(t,1.5,4.3)),w=smooth(part(t,0,.4))*(1-smooth(part(t,4.6,5.4))),j=part(t,.35,1.35)
  const [hx,hy]=heart(k*TAU),[nx,ny]=heart(k*TAU+.03),r=carve.rotation.y,cos=Math.cos(r),sin=Math.sin(r)
  const lx=hx*.8,lz=.06-hy*.8,x=pond.x+lx*cos+lz*sin,z=pond.z-lx*sin+lz*cos
  g.position.set(lerp(g.position.x,x,w),pond.y+1.35*arc(j),lerp(g.position.z,z,w))
  if(w>0){
   const turn=t>1.4&&t<4.5?Math.atan2(nx-hx,hy-ny)+r:g.rotation.y,tuck=Math.min(1,arc(j)*2.5),arm=lerp(lerp(.9,1.5,w),2.95,tuck)
   g.rotation.y=turn+smooth(j)*TAU*3;g.rotation.z*=1-Math.min(1,arc(j)*2)
   skater.right.rotation.z=arm;skater.left.rotation.z=-arm
  }
  ribbon.setDrawRange(0,Math.floor(k*N)*6);carve.material.opacity=.95*(1-smooth(part(t,8.5,11)))
  if(!this.f&&t>1.33){this.f=1;sfx('land');flakes.puff(g.position,14,1.1,.15)}
 },end(){carve.visible=false}}

 // ---------- lamps ----------
 const nightStars=Array.from({length:14},(_,i)=>{const s=sprite(sparkTex,{color:i%3?'#ffeec2':'#bfe0ff',blending:T.AdditiveBlending});s.renderOrder=8;return s})
 let tapped=0,night=false
 const lampsAct={dur:8.4,still:3,begin(k=0){
  tapped=k;night=true;facing()
  nightStars.forEach((s,i)=>{const x=(i/13-.5)*13,y=2.6+((i*37)%11)/11*4.4;s.position.copy(up).multiplyScalar(y).addScaledVector(right,x*(1-y*.045)).addScaledVector(toward,-1.5).clampLength(0,8.8);s.visible=true})
 },step(t){
  dimTo=t>.5&&t<7?1:0
  for(const l of lamps){const d=l.position.distanceTo(lamps[tapped].position)*.085,off=part(t,d,d+.14),on=part(t,6.6+d,6.9+d);l.lit=1-off+off*on*(on>0&&on<1?.5+.5*Math.sin(t*60):1);l.show()}
  const show=smooth(part(t,.8,1.8))*(1-smooth(part(t,6.6,7.4)))
  nightStars.forEach((s,i)=>{s.scale.setScalar((1+i%4*.25)*(.8+.2*Math.sin(t*3+i*2)));s.material.opacity=show*(.65+.35*Math.sin(t*4+i*1.7));s.material.rotation=i})
  while(!reduce&&t>1.2+this.f*.21&&this.f<24){
   b.copy(up).multiplyScalar(5+Math.random()*2.6).addScaledVector(right,lerp(-3,8,Math.random())).addScaledVector(toward,(Math.random()-.6)*4).clampLength(0,9)
   const len=4+Math.random()*3;c.copy(right).multiplyScalar(-.82).addScaledVector(up,-.5)
   for(let i=0;i<34;i++){const q=i/34;sparks.spark(a.copy(b).addScaledVector(c,q*len),rest,this.f%4?'#fff0c0':'#a9d8ff',now+q*.5,.35+q*.9,0,1)}
   if(this.f%5===0)sfx('twinkle')
   this.f++
  }
 },end(){night=false;dimTo=0;lamps.forEach(l=>{l.lit=1;l.show()});nightStars.forEach(s=>s.visible=false)}}

 // ---------- chimney ----------
 const heartTex=paint(256,256,g=>{
  g.fillStyle=g.shadowColor='#fff';g.shadowBlur=30;g.beginPath();for(let i=0;i<60;i++){const [x,y]=heart(i/60*TAU);g.lineTo(128+x*78,118-y*78)}g.fill()
  // Knock soft holes in it, so it still looks like smoke.
  g.globalCompositeOperation='destination-out';g.shadowBlur=0
  for(let i=0;i<26;i++){const x=40+i*67%176,y=36+i*41%170,r=16+i*7%22,h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,'rgba(0,0,0,.13)');h.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2)}
 })
 const puffs=[0,1,2].map(()=>{const s=sprite(heartTex,{color:'#ff6288',toneMapped:false});s.renderOrder=9;return s})
 let flue=chimneys[0]
 const chimneyAct={dur:6.7,lean:.8,look:new T.Vector3(),still:2.9,begin(i=0){flue=chimneys[i];this.look.copy(flue);this.look.y+=1.6;flakes.puff(flue,16,1.1,.15)},step(t){
  puffs.forEach((s,i)=>{
   const q=(t-i*1.15)/4.2;s.visible=q>0&&q<1;if(!s.visible)return
   const e=1-(1-q)**1.8;s.position.set(flue.x*(1-e*.12)+Math.sin(t*1.7+i*2)*.28*e,flue.y+.15+e*4.4,flue.z*(1-e*.12)+Math.cos(t*1.4+i)*.2*e)
   s.scale.setScalar(.3+(i===1?2.4:1.9)*e);s.material.rotation=Math.sin(t*1.6+i)*.13;s.material.opacity=.9*Math.min(1,q*7)*(1-smooth(part(q,.6,1)))
  })
 },end(){puffs.forEach(s=>s.visible=false)}}

 // ---------- the flying sled ----------
 const sledHome=sled.position.clone(),sledTurn=sled.rotation.y,sledA=Math.atan2(sledHome.x,sledHome.z),sledR=Math.hypot(sledHome.x,sledHome.z)
 sled.rotation.order='YXZ'
 const sledAct={dur:8,still:2.6,step(t){
  const q=part(t,.7,7.3),k=q<.5?2*q*q*(1.25-.5*q):1-2*(1-q)**2*(1.25-.5*(1-q)),h=Math.sin(Math.PI*k)
  const ang=sledA-TAU*2*k,r=lerp(sledR,4.3,Math.min(1,h*1.25)),w=smooth(part(q,0,.1))*(1-smooth(part(q,.9,1)))
  sled.position.set(Math.sin(ang)*r,sledHome.y+h**.62*5.7+Math.sin(t*3)*.12*h,Math.cos(ang)*r)
  let gap=(ang-Math.PI/2-sledTurn)%TAU;if(gap>Math.PI)gap-=TAU;if(gap<-Math.PI)gap+=TAU
  sled.rotation.set(-Math.cos(Math.PI*k)*.55*w,sledTurn+gap*w,.38*w)
  sled.scale.setScalar(1+.6*Math.min(1,h*1.6))
  if(t<.7){sled.position.y+=Math.abs(Math.sin(t*22))*.07;sled.rotation.z=Math.sin(t*38)*.07}
  if(!reduce&&q>0&&q<1){trail(sled.position,3);if(t>this.f*.62){this.f++;sfx('bells')}}
  if(q>=1){
   if(!this.down){this.down=1;sfx('land');flakes.puff(sled.position,34,2,.5)}
   sled.position.y+=.22*arc(part(t,7.3,7.65))
  }
 },end(){this.down=0;sled.position.copy(sledHome);sled.scale.setScalar(1);sled.rotation.set(0,sledTurn,0)}}

 // ---------- pines and the fox ----------
 const m4=new T.Matrix4(),q4=new T.Quaternion(),eu=new T.Euler(),big=new T.Vector3()
 function lean(k,x,z){
  const [px,pz,s]=pines.spots[k];q4.setFromEuler(eu.set(x,k*2.4,z));big.setScalar(s)
  for(const inst of pines.parts){a.set(0,inst.userData.y*s,0).applyQuaternion(q4);a.x+=px;a.y+=groundY(px,pz);a.z+=pz;inst.setMatrixAt(k,m4.compose(a,q4,big));inst.instanceMatrix.needsUpdate=true}
 }
 const pineAct={dur:1.1,still:1.1,begin(k){this.k=k;const [x,z,s]=pines.spots[k];a.set(x,groundY(x,z)+1.6*s,z);flakes.puff(a,40,1.3,.75*s)},
  step(t){const e=(1-t/1.1)**2*.17;lean(this.k,Math.sin(t*23)*e,Math.cos(t*19)*e)},end(){lean(this.k,0,0)}}
 let pine=0,pineTo=0,side=1
 const fox=new T.Group(),foxBody=new T.Group(),foxHead=new T.Group(),tail=new T.Group();fox.visible=false;fox.add(foxBody);scene.add(fox)
 const fur=std('#e0702a'),cream=std('#fff3e2'),dark=std('#2b1d1c'),ball=(r,mat,parent,...p)=>mesh(new T.SphereGeometry(r,14,10),mat,parent,...p)
 mesh(new T.CapsuleGeometry(.19,.42,4,12),fur,foxBody,0,.36,-.1).rotation.x=Math.PI/2-.12
 ball(.17,cream,foxBody,0,.36,.16)
 for(const s of[-1,1])for(const z of[-.33,.14])mesh(new T.CylinderGeometry(.045,.035,.3,7),dark,foxBody,s*.1,.15,z)
 foxHead.position.set(0,.68,.24);foxBody.add(foxHead)
 ball(.22,fur,foxHead).scale.set(1.08,.92,.95)
 mesh(new T.ConeGeometry(.12,.28,12),cream,foxHead,0,-.06,.24).rotation.x=Math.PI/2
 ball(.042,dark,foxHead,0,-.05,.39)
 for(const s of[-1,1]){ball(.038,dark,foxHead,s*.1,.05,.18);ball(.09,cream,foxHead,s*.13,-.07,.13)}
 const ears=[-1,1].map(s=>{const e=mesh(new T.ConeGeometry(.095,.25,8),fur,foxHead,s*.14,.24,-.02);e.rotation.z=-s*.2;mesh(new T.ConeGeometry(.05,.15,6),dark,e,0,.055,.05);return e})
 tail.position.set(0,.4,-.42);foxBody.add(tail)
 ball(.15,fur,tail,0,.1,-.22).scale.z=1.9;ball(.11,cream,tail,0,.17,-.48).scale.z=1.35
 const clear=(x,z,skip)=>Math.hypot(x,z)<9.1&&!pines.spots.some(([px,pz,s],i)=>i!==pine&&i!==skip&&Math.hypot(px-x,pz-z)<s*.75+.25)&&!guides.some(g=>Math.hypot(g.home.x-x,g.home.z-z)<1.9)
 const foxAct={dur:5.4,linger:0,look:new T.Vector3(),still:2,begin(k){
  pine=k;facing();const [x,z,s]=pines.spots[k],yaw=Math.atan2(toward.x,toward.z),cos=Math.cos(yaw),sin=Math.sin(yaw)
  // Step out on whichever side has room, then dash for a pine with an open path.
  side=[1,-1].find(d=>clear(x+cos*d*s*1.3,z-sin*d*s*1.3,-1))??1
  this.x=x+(cos*side*1.25+sin*.7)*s;this.z=z+(-sin*side*1.25+cos*.7)*s;this.yaw=yaw
  let best=99;pineTo=k
  pines.spots.forEach(([px,pz],i)=>{
   const d=Math.hypot(px-this.x,pz-this.z);if(i===k||d<1.3||d>6||d>best)return
   for(let q=.15;q<.85;q+=.1)if(!clear(lerp(this.x,px,q),lerp(this.z,pz,q),i))return
   best=d;pineTo=i
  })
  this.n=Math.max(2,Math.round((pineTo===k?1.2:best)/.75));this.look.set(lerp(this.x,pines.spots[pineTo][0],.35),-1.8,lerp(this.z,pines.spots[pineTo][1],.35));fox.visible=true
 },step(t){
  const [x,z]=pines.spots[pine],[tx,tz]=pines.spots[pineTo],out=back(part(t,.25,.75)),run=part(t,3.5,5)
  const fx=run?lerp(this.x,tx,run):lerp(x,this.x,out),fz=run?lerp(this.z,tz,run):lerp(z,this.z,out),hop=run*this.n%1
  fox.position.set(fx,groundY(fx,fz)+arc(hop)*.42+.5*arc(part(t,.25,.75))+.1*arc(part(t,3.2,3.45)),fz)
  fox.rotation.y=run?Math.atan2(tx-this.x,tz-this.z):this.yaw-side*.35*(1-part(t,.5,.9))
  foxBody.rotation.x=run?-Math.cos(hop*Math.PI)*.3:0
  const look=smooth(part(t,1,1.3))-smooth(part(t,1.7,2))*2+smooth(part(t,2.4,2.7))
  foxHead.rotation.set(0,run?0:look*.65,run?0:Math.sin(part(t,2.7,3.2)*Math.PI)*.35)
  ears.forEach((e,i)=>e.rotation.x=Math.max(0,Math.sin(t*9+i*1.4)-.6)*.7);tail.rotation.y=Math.sin(t*(run?18:5))*.4
  fox.scale.setScalar(1.05*Math.min(part(t,.2,.45),1-part(t,4.92,5.05))+.001)
  if(run&&run*this.n>=this.f&&this.f<this.n){this.f++;flakes.puff(fox.position,7,.9,.15);sfx('hop')}
  if(run>=1&&!this.hid){this.hid=1;play('pine',pineTo)}
 },end(){fox.visible=false;this.hid=0}}

 // ---------- plaque: the globe is a music box ----------
 const front=plaque.material.map,label=paint(1024,170,(g,w,h)=>{g.drawImage(front.image,0,0);g.fillStyle='#d0a35a';g.fillRect(24,24,w-48,h-48);g.fillStyle='#3d260c';g.textAlign='center';g.textBaseline='middle';g.font='italic 60px Georgia,serif';g.fillText('Shake well before hugging  ♥',w/2,h/2+4)})
 function dance(t,w){
  guides.forEach((g,i)=>{
   const p=t*2.3-i/3,{right:r,left:l,head:h}=g.v,sway=Math.sin(p*TAU)*.35
   g.v.g.position.y+=Math.max(0,Math.sin(p*Math.PI))*.55*w;h.rotation.z=Math.sin(p*Math.PI)*.22*w
   r.rotation.z=lerp(r.rotation.z,2.5+sway,w);l.rotation.z=lerp(l.rotation.z,sway-2.5,w)
  })
  man.rotation.z=Math.sin(t*2.3*Math.PI)*.1*w
  arms.forEach((x,i)=>x.rotation.z=armRest[i]+(i?1:-1)*Math.max(0,Math.sin(t*7+i*Math.PI))*.7*w)
 }
 function undance(){guides.forEach(g=>g.v.head.rotation.z=0);arms.forEach((x,i)=>x.rotation.z=armRest[i]);man.rotation.z=0}
 const plaqueAct={dur:7.6,still:3,step(t){
  plaque.material.map=t>.25&&t<7.25?label:front
  plaque.scale.y=Math.max(.02,Math.abs(Math.cos((t<1?part(t,0,.5):part(t,7,7.5))*Math.PI)))
  dance(t,smooth(part(t,.4,.8))*(1-smooth(part(t,6.7,7.2))))
  if(!reduce&&t>.35+this.f*.3&&t<6.6){const k=this.f++,q=(k*5%12/11-.5)*.78;a.set(Math.sin(q)*11,-4.85,Math.cos(q)*11);trail(a,5,k%2?'#ffd97a':'#ff9ab0')}
 },end(){plaque.material.map=front;plaque.scale.y=1;undance()}}

 // ---------- hats ----------
 const hats=guides.map(g=>g.v.hat),from=hats.map(()=>new T.Vector3());let turn=0
 const owner=i=>guides[(i+turn)%6].v.head
 const hatsAct={dur:5.4,still:5.4,begin(){turn++;hats.forEach((h,i)=>{scene.attach(h);from[i].copy(h.position)})},step(t){
  hats.forEach((h,i)=>{
   owner(i).getWorldPosition(a);a.y+=.14
   const f=from[i],q=part(t,.05+i*.05,4.3+i*.14),k=smooth(q),a0=Math.atan2(f.x,f.z),gap=((Math.atan2(a.x,a.z)-a0)%TAU+TAU)%TAU
   const ang=a0+(gap+TAU*2)*k,r=lerp(Math.hypot(f.x,f.z),Math.hypot(a.x,a.z),k)-Math.sin(Math.PI*k)*(1+i%3*.5),lift=Math.min(1,arc(q)*1.5)
   h.position.set(Math.sin(ang)*r,lerp(f.y,a.y,k)+smooth(lift)*(3.3+i%3*1.1),Math.cos(ang)*r)
   h.rotation.set(Math.sin(t*6+i)*.7*lift,ang*2,Math.cos(t*5+i)*.7*lift);h.scale.setScalar(1.15*(1+.55*lift))
  })
  const dizzy=.4*(1-part(t,3,4.2)),gaze=.45*part(t,.3,.8)*(1-part(t,4,4.6)),reach=part(t,.4,.8)*(1-part(t,4.4,4.9))
  guides.forEach((g,i)=>{const {right:r,left:l,head:h}=g.v;h.rotation.z=Math.sin(t*8+i)*dizzy;h.rotation.x=-gaze;r.rotation.z=lerp(r.rotation.z,2.7+Math.sin(t*12+i)*.3,reach);l.rotation.z=lerp(l.rotation.z,-2.7-Math.cos(t*12+i)*.3,reach)})
  if(!this.f&&t>4.3){this.f=1;sfx('land')}
 },end(){hats.forEach((h,i)=>{owner(i).add(h);h.position.set(0,.12,0);h.rotation.set(0,0,-.12);h.scale.setScalar(1)});guides.forEach(g=>g.v.head.rotation.x=g.v.head.rotation.z=0)}}

 // ---------- knocking on the glass ----------
 const ring=new T.Mesh(new T.RingGeometry(.8,1,48),new T.MeshBasicMaterial({color:'#dff1ff',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));ring.visible=false;ring.renderOrder=31;scene.add(ring)
 const knockAct={dur:.8,still:.3,begin(p){ring.position.copy(p).multiplyScalar(1.004);ring.lookAt(a.copy(p).multiplyScalar(2));ring.visible=true},
  step(t){const q=t/.8;ring.scale.setScalar(.15+1.3*(1-(1-q)**2));ring.material.opacity=.75*(1-q)},end(){ring.visible=false}}
 const moon=sprite(paint(512,512,g=>{
  const halo=g.createRadialGradient(256,256,150,256,256,256);halo.addColorStop(0,'rgba(255,236,178,.5)');halo.addColorStop(1,'rgba(255,236,178,0)');g.fillStyle=halo;g.fillRect(0,0,512,512)
  const f=g.createRadialGradient(215,205,20,256,256,175);f.addColorStop(0,'#fffbe9');f.addColorStop(.75,'#ffeeb8');f.addColorStop(1,'#f2d48c');g.fillStyle=f;g.beginPath();g.arc(256,256,172,0,TAU);g.fill()
  for(const [x,y,r] of [[190,190,30],[318,170,20],[330,300,36],[215,330,22],[270,240,14],[160,270,16],[270,378,15]]){g.fillStyle='rgba(214,182,112,.4)';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='rgba(255,248,220,.5)';g.beginPath();g.arc(x+r*.14,y+r*.16,r*.8,0,TAU);g.fill()}
 }),{toneMapped:false,color:'#e0d2aa'});moon.renderOrder=3
 const santa=sprite(paint(1024,340,g=>{
  g.lineCap=g.lineJoin='round'
  const line=(w,c,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  const oval=(x,y,rx,ry,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,r,0,TAU);g.fill()}
  g.translate(0,34)
  line(4,'#b98a3e',[330,190],[930,120])
  // Three reindeer, the first one with a famous nose.
  for(let i=0;i<3;i++){
   const x=480+i*175,y=176-i*20,c='#6b4128'
   line(11,'#54301d',[x-42,y+12],[x-74,y+46],[x-92,y+80]);line(11,'#54301d',[x+34,y+12],[x+66,y+34],[x+96,y+28])
   line(11,c,[x-34,y+14],[x-52,y+54],[x-80,y+62]);line(11,c,[x+40,y+12],[x+76,y+16],[x+92,y+52])
   oval(x,y,56,27,c,-.12);oval(x-56,y-10,13,8,'#fff3df',-.5);line(24,c,[x+42,y-10],[x+66,y-48]);oval(x+80,y-58,30,16,c,.2)
   line(6,'#d9b98a',[x+64,y-66],[x+50,y-104],[x+30,y-118]);line(6,'#d9b98a',[x+52,y-96],[x+66,y-120]);line(6,'#d9b98a',[x+72,y-68],[x+78,y-104],[x+98,y-122]);line(6,'#d9b98a',[x+78,y-98],[x+64,y-126])
   line(10,'#cf2a45',[x+42,y-24],[x+66,y-14]);oval(x+82,y-62,4,4,'#1c1218');oval(x+108,y-53,i>1?12:7,i>1?12:7,i>1?'#ff3b30':'#1c1218')
  }
  // The sleigh, a full sack and the man himself.
  oval(140,142,66,70,'#8a5a34',-.2);line(9,'#d6aa5c',[106,86],[150,92]);oval(96,78,16,16,'#3f7fe0');oval(136,68,17,17,'#d9283c')
  oval(232,140,52,62,'#d3263c');oval(232,72,30,30,'#ffcfa6');oval(240,94,34,28,'#fff');oval(214,66,10,20,'#fff')
  g.fillStyle='#d3263c';g.beginPath();g.moveTo(200,58);g.quadraticCurveTo(214,4,160,14);g.quadraticCurveTo(230,-22,264,54);g.fill();line(15,'#fff',[202,58],[264,54]);oval(158,18,13,13,'#fff');oval(250,68,4,4,'#1c1218');oval(262,78,7,6,'#f0a07a')
  line(26,'#d3263c',[254,124],[310,150]);oval(322,156,14,14,'#fff')
  g.fillStyle='#a3192f';g.beginPath();g.moveTo(52,120);g.quadraticCurveTo(66,184,110,180);g.lineTo(290,180);g.quadraticCurveTo(340,176,356,120);g.quadraticCurveTo(376,240,290,252);g.lineTo(110,252);g.quadraticCurveTo(40,240,52,120);g.fill()
  g.strokeStyle='#f4c552';g.lineWidth=7;g.stroke();line(9,'#f4c552',[40,292],[350,292],[392,278],[396,248]);line(8,'#f4c552',[120,254],[110,290]);line(8,'#f4c552',[280,254],[290,290])
 }),{toneMapped:false});santa.renderOrder=4
 const santaAct={dur:8,still:4,begin(){facing()},step(t){
  const rise=smooth(part(t,0,1.4))*(1-smooth(part(t,6.6,8))),k=part(t,1.5,6.7)
  moon.visible=santa.visible=true
  moon.position.copy(up).multiplyScalar(lerp(3.2,5.6,rise)).addScaledVector(toward,-2.6);moon.scale.setScalar(5.6*(.7+.3*rise));moon.material.opacity=Math.min(1,rise*1.4)
  santa.position.copy(up).multiplyScalar(5+Math.sin(k*Math.PI)*.45+Math.sin(t*3.2)*.1).addScaledVector(right,lerp(-7.6,7.6,k)).addScaledVector(toward,-1.6)
  santa.material.rotation=Math.cos(k*Math.PI)*.16+Math.sin(t*3.2+.7)*.025;santa.scale.set(5.4,1.79,1);santa.material.opacity=Math.min(1,k*9,(1-k)*9)
  dimTo=rise>.3?.75:0
  if(!reduce&&k>.03&&k<.97){a.copy(santa.position).addScaledVector(right,-2.6);trail(a,2,Math.random()<.3?'#ffffff':'#ffd97a');if(t>1.5+this.f*.55){this.f++;sfx('bells')}}
 },end(){moon.visible=santa.visible=false;dimTo=0}}

 // ---------- the reward: his name in the sky, and golden snow for good ----------
 const letters=[]
 {
  const g=Object.assign(document.createElement('canvas'),{width:150,height:60}).getContext('2d',{willReadFrequently:true});g.font='bold 58px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('DAD',75,33)
  const d=g.getImageData(0,0,150,60).data
  for(let y=0;y<60;y+=2)for(let x=0;x<150;x+=2)if(d[(y*150+x)*4+3]>120)letters.push([(x-75)/150,(30-y)/150])
 }
 const name=sprite(paint(512,200,g=>{g.fillStyle='#ffe39a';g.font='bold 170px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#ffb347';g.shadowBlur=18;g.fillText('DAD',256,106)}),{toneMapped:false});name.renderOrder=9
 const shapes=['ball','star','ring','heart','ball','willow','star','heart']
 const finaleAct={dur:13,still:8,begin(){facing();this.wrote=0;say('You found them all! The snow is gold for you.')},step(t){
  dimTo=t<11.6?1:0;gild(part(t,3.6,7))
  dance(t,smooth(part(t,.3,.8))*(1-smooth(part(t,10.6,11.4))))
  if(reduce){name.visible=true;name.position.copy(up).multiplyScalar(5.2).addScaledVector(toward,2);name.scale.set(8,3.1,1);return}
  while(t>this.f*.42&&this.f<20){
   // The sky goes quiet in the middle, for the letters.
   const i=this.f++;if(i>7&&i<14)continue
   const x=(i*5%8/7-.5)*10,y=4.6+i*3%4*.75;a.copy(up).multiplyScalar(y).addScaledVector(right,x*(1-y*.045)).addScaledVector(toward,(i%3-1)*1.4)
   sparks.launch(a,{shape:shapes[i%8],scale:1.75,n:130,rise:.6,ground:-1});sfx('whistle');sfx('boom',.6)
  }
  if(!this.wrote&&t>4){
   this.wrote=1;sfx('lid')
   for(const [x,y] of letters){b.copy(right).multiplyScalar(x*33).addScaledVector(up,y*33);b.x+=(Math.random()-.5)*.12;b.y+=(Math.random()-.5)*.12;a.copy(up).multiplyScalar(4.9).addScaledVector(toward,3);sparks.spark(a,b,Math.random()<.8?'#ffcf5c':'#ff8fa6',now,3.8+Math.random()*1.3,.05,3)}
  }
 },end(){name.visible=false;dimTo=0;undance();gild(1);window.allFound=true;letter()}}

 // ---------- running the scenes ----------
 const acts={snowman:snowmanAct,skater:skaterAct,lamps:lampsAct,chimney:chimneyAct,sled:sledAct,fox:foxAct,plaque:plaqueAct,hats:hatsAct,santa:santaAct,pine:pineAct,knock:knockAct,finale:finaleAct},all=Object.values(acts)
 // Scenes that move the same villagers or the same sky wait for each other.
 const clash={plaque:['hats','finale','snowman'],hats:['plaque','finale'],snowman:['plaque','finale'],lamps:['santa','finale'],santa:['lamps','finale'],finale:['plaque','hats','snowman','lamps','santa']}
 const sound={snowman:'pop',skater:'spin',lamps:'hush',chimney:'heart',sled:'bells',fox:'yip',plaque:'musicbox',hats:'whirl',pine:'rustle',knock:'knock',santa:'hoho',finale:'musicbox'}
 const gaze={k:0,p:new T.Vector3(0,-.6,0)},want=new T.Vector3()
 let until=0,much=0
 function stop(x){x.on=false;x.end()}
 function play(id,arg){
  const x=acts[id]
  if(x.on&&(id==='pine'||id==='knock'))stop(x)
  if(x.on||clash[id]?.some(k=>acts[k].on))return false
  x.on=true;x.t0=now;x.f=0;x.begin?.(arg);if(x.look&&!reduce){want.copy(x.look);much=x.lean??1;until=now+x.dur-(x.linger??.9)}
  sfx(sound[id]);if(reduce)x.step(x.still);return true
 }
 function tap({id,arg}){
  if(id==='lamps'&&night){reduce?stop(lampsAct):lampsAct.t0=Math.min(lampsAct.t0,now-6.5);return}
  if(id==='pine'){play('pine',arg);if(++rustles%2){say('Did something move in there?');return}id='fox'}
  if(id==='knock'){play('knock',arg);if(++knocks%3){say(knocks%3===1?'Knock.':'Knock, knock.');return}id='santa'}
  if(play(id,arg))find(id)
 }
 count();gild(had.size===IDS.length?1:0)

 // Generous round targets, so small things can be hit with a thumb.
 const near=[['snowman',man.position.x,man.position.y+1.1,man.position.z,1.15],['skater',pond.x,pond.y+.3,pond.z,1.25],['sled',sledHome.x,sledHome.y+.45,sledHome.z,1.05],
  ...chimneys.map((p,i)=>['chimney',p.x,p.y+.45,p.z,.8,i]),...lamps.map((l,i)=>['lamps',l.position.x,l.position.y,l.position.z,.7,i])].map(([id,x,y,z,r,arg])=>({p:new T.Vector3(x,y,z),r,pick:{type:'secret',id,arg}}))
 const globe=new T.Sphere(new T.Vector3(),10)
 return {
  tap,
  // What a tap on empty space means: something small nearby, a pine, or the glass itself.
  pick(caster){
   const ray=caster.ray;let best=1,got=null
   for(const n of near){const d=ray.distanceToPoint(n.p)/n.r;if(d<best){best=d;got=n.pick}}
   if(got)return got
   const hit=caster.intersectObjects(pines.parts,false)[0];if(hit)return {type:'secret',id:'pine',arg:hit.instanceId,quiet:true}
   if(ray.origin.length()<10.2||!ray.intersectSphere(globe,a)||a.y<-2.2)return null
   const k=(-2.9-ray.origin.y)/ray.direction.y
   if(k>0&&Math.hypot(ray.origin.x+ray.direction.x*k,ray.origin.z+ray.direction.z*k)<9.6)return null
   return {type:'secret',id:'knock',arg:a.clone(),quiet:true}
  },
  update(t,dt,height,shaking){
   now=t
   if(shaking>8.4&&play('hats'))find('hats')
   if(finaleAt&&t>finaleAt&&!modal.open&&play('finale'))finaleAt=0
   for(const x of all){
    if(!x.on)continue
    const age=t-x.t0
    if(age>=(reduce?4:x.dur))stop(x)
    else if(!reduce)x.step(age)
    else if(x===plaqueAct||x===skaterAct||x===finaleAct)x.step(x.still)
   }
   if(dimNow!==dimTo){dimNow+=(dimTo-dimNow)*(reduce?1:Math.min(1,dt*3.5));if(Math.abs(dimNow-dimTo)<.002)dimNow=dimTo;dim(dimNow)}
   const g=now<until?much:0,e=Math.min(1,dt*(g?3.2:2.2));gaze.k+=(g-gaze.k)*e;if(g)gaze.p.lerp(want,gaze.k<.05?1:e)
   flakes.update(dt);sparks.update(t,height)
  },
  gaze,redim(){dim(dimNow)},
  // For checks: every scene, and where to tap for it.
  acts,spots:near,pines:pines.spots
 }
}
