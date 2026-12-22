import * as T from './vendor/three.module.min.js'
import {bake} from './bake.js'
import {fireworks} from './fireworks.js'

// The Present Express. One lever: hold Go to pick up speed, let go to roll to a stop.
// Stop in the golden light and a present hops off. Sheep like to be whistled at.
const tau=Math.PI*2,TOP=.45,PULL=.2,BRAKE=.2
const colors=['#d8344a','#7a55d6','#19a08a','#3f86e0','#e0589f','#f0a030']
// Adds light without darkening the painted page behind the canvas.
export const add={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}
const ahead=(a,b)=>((a-b)%tau+tau)%tau
export const stopAngle=i=>(i+.5)*tau/6

export function presentExpress({root,engine,wagon,kit,place}){
 const {group,mesh,box,ball,cyl}=kit
 const std=c=>new T.MeshStandardMaterial({color:c}),white=std('#fdfaf2'),coal=std('#2a2740'),ribbon=std('#ffd36a')
 const sparks=fireworks(root,{size:.5,max:3600}),v3=new T.Vector3(),m4=new T.Matrix4(),q=new T.Quaternion(),s3=new T.Vector3()
 const sfx=(n,d)=>window.Carols?.sfx(n,d)

 // Six presents ride in the open wagon.
 const gifts=colors.map((c,i)=>{
  const g=group(wagon,(i%3-1)*.86,1.12,i<3?-.3:.3),paper=std(c);g.userData.live=true
  const w=.6+i%2*.06,h=.56+(i*7%3)*.11
  box(g,paper,w,h,w*.9,0,h/2,0);box(g,ribbon,.13,h+.02,w*.92,0,h/2,0);box(g,ribbon,w+.02,h+.02,.13,0,h/2,0)
  for(const d of [-1,1]){const b=mesh(g,new T.TorusGeometry(.13,.045,6,12),ribbon,d*.13,h+.09,0);b.rotation.set(0,.5,d*.5)}
  bake(g);g.traverse(o=>{if(o.isMesh)o.castShadow=true})
  const a=stopAngle(i)+(i%2?.115:-.115)
  return {g,home:g.position.clone(),to:new T.Vector3(Math.sin(a)*10.72,-.16,Math.cos(a)*10.72),state:'aboard',start:0,from:new T.Vector3()}
 })
 // A pillar of light marks every platform that is still waiting.
 const fade=document.createElement('canvas');fade.width=4;fade.height=128
 {const c=fade.getContext('2d'),g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#000');g.addColorStop(.5,'#0c0702');g.addColorStop(1,'#3d2a10');c.fillStyle=g;c.fillRect(0,0,4,128)}
 const map=new T.CanvasTexture(fade);map.colorSpace=T.SRGBColorSpace
 const lightGeo=new T.CylinderGeometry(1.75,1.75,5.4,40,1,true),ringGeo=new T.TorusGeometry(1.72,.07,8,48)
 const beams=colors.map((_,i)=>{
  const g=group(root);place(g,stopAngle(i),12);g.visible=false
  const m=mesh(g,lightGeo,new T.MeshBasicMaterial({map,transparent:true,...add,side:T.DoubleSide,depthWrite:false}),0,2.86,0)
  const r=mesh(g,ringGeo,new T.MeshBasicMaterial({color:'#f0b445'}),0,.26,0);r.rotation.x=Math.PI/2
  return {g,m,r,k:0}
 })
 // Between the platforms: sheep in three gaps and snowdrifts in the other three.
 const curl=new T.SphereGeometry(1,14,10)
 const lamb=(p,scale)=>{
  const ball=(p,c,r,...at)=>{const m=mesh(p,curl,c,...at);m.scale.setScalar(r);return m}
  const g=group(p);g.userData.live=true;g.scale.setScalar(scale)
  const wool=ball(g,white,.4,0,.62,0);wool.scale.set(.5,.4,.4)
  for(let j=0;j<7;j++)ball(g,white,.21,.42*Math.cos(j*.9),.68+.2*Math.sin(j*2.4),.3*Math.sin(j*.9))
  const face=ball(g,coal,.2,.56,.84,0);face.scale.set(.23,.22,.17)
  ball(g,white,.13,.5,1.05,0)
  for(const d of [-1,1]){const e=ball(g,coal,.09,.46,.93,d*.22);e.scale.set(.054,.054,.135);ball(g,white,.04,.75,.89,d*.08)}
  for(const x of [-.26,.26])for(const z of [-.18,.18])box(g,coal,.1,.4,.1,x,.2,z)
  return bake(g)
 }
 const flocks=[],drifts=[]
 for(let k=0;k<6;k++){
  const a=k*tau/6,post=group(root);place(post,a,10.05)
  if(k%2===0){
   cyl(post,'#2c4766',1.25,3.4,0,-2,0);cyl(post,white,1.32,.32,0,-.3,0)
   const sheep=[-1,0,1].map(j=>{
    const g=lamb(root,j?.95:.72)
    return {g,j,k:0,a:a+j*.062,r:12+(j?.28*j:-.42),mound:[a+j*.062,10+(j?.05:.62)],turn:1.5+j*1.1+(j?0:2.4)}
   })
   flocks.push({a,sheep,away:0,late:0})
  }else{
   const g=group(root);place(g,a,12);g.userData.live=true
   for(let j=0;j<7;j++){const b=ball(g,white,1,(j-3)*.26,.3,((j*5)%7-3)*.2);b.scale.set(.5+(j%3)*.12,.46+(j%2)*.24,.52)}
   bake(g);drifts.push({a,g,k:1,gone:false})
  }
 }
 // Cotton wool steam. Each chuff leaves the chimney in time with the wheels.
 const N=46,puffs=Array.from({length:N},()=>({p:new T.Vector3(),v:new T.Vector3(),age:9,life:1,size:.4}))
 const cloud=new T.InstancedMesh(new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial({color:'#fffaf0',emissive:'#57506e',emissiveIntensity:.55}),N);cloud.frustumCulled=false;root.add(cloud)
 let next=0
 function puff(x,y,z,up,size,life,spread=.25){
  const o=puffs[next++%N];o.p.set(x,y,z).applyMatrix4(engine.matrixWorld);o.age=0;o.life=life;o.size=size
  o.v.set((Math.random()-.5)*spread-Math.sin(angle)*.35,up,(Math.random()-.5)*spread-Math.cos(angle)*.35)
 }
 function steam(dt){
  puffs.forEach((o,i)=>{
   o.age+=dt;const f=o.age/o.life
   if(f<1){o.p.addScaledVector(o.v,dt);o.v.multiplyScalar(1-dt*1.1)}
   const size=f<1?o.size*(.35+1.1*f)*Math.min(1,(1-f)*2.6):0
   cloud.setMatrixAt(i,m4.compose(o.p,q,s3.setScalar(size)))
  })
  cloud.instanceMatrix.needsUpdate=true
 }

 // ---- the cab: two buttons, a row of presents and a line of friendly advice
 const cab=document.createElement('div');cab.id='cab';cab.hidden=true
 cab.innerHTML=`<button id="whistle" aria-label="Blow the whistle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h11l5-3v10l-5-3H3zM6.5 10V7h3v3M21.5 9.5l1.5-1M21.5 12H23M21.5 14.5l1.5 1"/></svg><span>Whistle</span></button><button id="go" aria-label="Hold to drive the train"><b>Go</b><span>hold</span></button>`
 const cargo=document.createElement('div');cargo.id='cargo';cargo.hidden=true;cargo.setAttribute('role','img')
 cargo.innerHTML=colors.map(c=>`<svg viewBox="0 0 24 24" style="color:${c}" aria-hidden="true"><path fill="currentColor" d="M3 9h18v13H3z"/><path fill="#ffd36a" d="M10.3 9h3.4v13h-3.4zM12 9C6 9 5 2 9 2.5c2 .3 3 3.5 3 6.5 0-3 1-6.200 3-6.500 4-.5 3 6.500-3 6.500z"/><path class="tick" d="M6.500 15.500l4 4 7.500-9"/></svg>`).join('')
 const coach=document.createElement('p');coach.id='coach';coach.hidden=true;coach.setAttribute('aria-hidden','true')
 document.body.append(cargo,coach,cab)
 const go=cab.querySelector('#go'),pipe=cab.querySelector('#whistle'),hint=document.querySelector('#hint'),touch=matchMedia('(pointer:coarse)').matches
 let driving=false,hold=false,firm=false,power=0,speed=0,angle=0,docked=-1,touched=false,beat=0,rock=0,sway=0,clock=0,said='',sayUntil=0,tail=0,jolt=0,party=-1,pressed=0
 const left=()=>gifts.filter(g=>g.state==='aboard').length
 function say(text,for_=0){
  if(!for_&&clock<sayUntil)return
  if(for_)sayUntil=clock+for_
  if(text===said)return
  said=text;coach.textContent=text;coach.hidden=!text;if(text){hint.textContent=text;coach.animate?.([{opacity:0,transform:'translate(-50%,6px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:220,easing:'ease-out'})}
 }
 function tally(){cargo.querySelectorAll('svg').forEach((s,i)=>s.classList.toggle('done',gifts[i].state!=='aboard'));cargo.setAttribute('aria-label',(6-left())+' of 6 presents delivered')}
 const press=on=>{if(on&&!hold){touched=true;pressed=clock;wake?.()}if(!on&&hold&&clock-pressed<.3&&speed<.06&&docked<0)say('Keep holding Go to pick up speed.',2.2);hold=on;go.classList.toggle('down',on)}
 let wake=null
 function whistle(){
  sfx('toot');pipe.animate?.([{scale:1},{scale:1.12},{scale:1}],{duration:380,easing:'ease-out'})
  for(let j=0;j<11;j++)setTimeout(()=>puff(.16,2.35,.1,3.4,.26,.75,.5),j*45)
  let heard=0
  for(const f of flocks)if(!f.away&&ahead(f.a,angle)<1){f.away=1;f.late=clock;heard++}
  if(heard){sfx('baa',.28);sfx('baaa',.62);say('Thank you, sheep! Hold Go.',2.2)}
 }
 pipe.onclick=whistle
 go.onpointerdown=e=>{go.setPointerCapture(e.pointerId);press(true)}
 for(const n of ['pointerup','pointercancel','lostpointercapture'])go.addEventListener(n,()=>press(false))
 for(const b of [go,pipe])b.oncontextmenu=e=>e.preventDefault()
 const pull=e=>e.key==='ArrowUp'||e.key==='w'||e.key==='W'||e.key==='Enter'&&e.target===go
 addEventListener('keydown',e=>{
  if(!driving||document.querySelector('dialog').open)return
  if(pull(e)){e.preventDefault();if(!e.repeat)press(true)}
  else if(e.key==='ArrowDown'||e.key==='s'){e.preventDefault();press(false);firm=true}
  else if(e.key===' '&&(e.target===document.body||e.target===go||e.target.id==='globe')){e.preventDefault();if(!e.repeat)whistle()}
 })
 addEventListener('keyup',e=>{if(pull(e)){if(driving)e.preventDefault();press(false)}if(e.key==='ArrowDown'||e.key==='s')firm=false})
 addEventListener('blur',()=>press(false))
 document.addEventListener('visibilitychange',()=>press(false))

 function deliver(i){
  const g=gifts[i];g.state='waiting';g.start=clock+.35;say('A perfect stop!',1.3)
 }
 function parcels(){
  gifts.forEach((g,i)=>{
   if(g.state==='waiting'&&clock>=g.start){
    g.state='flying';root.updateMatrixWorld(true);g.g.getWorldPosition(g.from);root.worldToLocal(g.from);root.attach(g.g);g.start=clock;sfx('throw')
   }
   if(g.state==='flying'){
    const f=Math.min(1,(clock-g.start)/.95)
    g.g.position.lerpVectors(g.from,g.to,f);g.g.position.y+=Math.sin(f*Math.PI)*2.6;g.g.rotation.set(0,f*6.6,Math.sin(f*Math.PI)*.35);g.g.scale.setScalar(1+f*.25)
    if(f===1){
     g.state='landed';g.start=clock;const n=6-left();sfx('land');window.Carols?.star(n+3)
     sparks.puff(g.to,{n:46,speed:3,color:'#ffd98a',life:.9,gravity:4})
     const p=v3.copy(g.to).setLength(9.4);p.y=5;const rise=sparks.launch(p,{shape:['star','heart','ring','ball','star','heart'][i],scale:1.3,rise:.6,ground:.4,n:130});sfx('boom',rise)
     tally();cargo.children[i].animate?.([{scale:1},{scale:1.5},{scale:1}],{duration:500,easing:'ease-out'})
     const left_=left()
     if(left_)say(left_===5?'Delivered! Five more to go.':'Delivered! '+['','One','Two','Three','Four'][left_]+' to go.',3)
     else{say('Every present delivered. Well driven, Dad!',7);party=clock+.9}
    }
   }
   if(g.state==='landed'){const f=Math.min(1,(clock-g.start)/.5);g.g.position.y=g.to.y+Math.abs(Math.sin(f*Math.PI*2))*.35*(1-f);g.g.rotation.z=0}
  })
  if(party>=0&&clock>party){
   party=-1;sfx('fanfare')
   ;['ball','heart','willow','star','ring','ball','heart','willow'].forEach((shape,j)=>{
    const a=angle+(j%2?.5:-.5)*(.35+j*.16);const rise=.5+j*.34
    sparks.launch(v3.set(Math.sin(a)*4.5,11+j%3*1.6,Math.cos(a)*4.5),{shape,scale:3,rise,ground:3,n:230});sfx('boom',rise)
   })
  }
 }
 function reload(){gifts.forEach((g,i)=>{wagon.add(g.g);g.g.position.copy(g.home);g.g.rotation.set(0,0,0);g.g.scale.setScalar(1);g.state='aboard'});tally()}
 tally()

 return {
  sparks,
  get speed(){return speed},get docked(){return docked},get driving(){return driving},get jolt(){return jolt},cab,whistle,roof:0,delivered:i=>gifts[i].state==='landed',
  start(on){
   driving=on;cab.hidden=cargo.hidden=!on;hold=firm=false;go.classList.remove('down');docked=-1;said='';sayUntil=0;coach.hidden=true
   if(!on)return
   touched=false;power=0;if(!left())reload()
   say(touch?'Hold Go. Let go in time for the golden light.':'Hold ↑ or Go. Let go in time for the golden light.')
  },
  onWake(f){wake=f},
  layout(W,x,top,width,height){
   const small=width<560
   cab.style.left=x+'px';cab.style.width=Math.min(width,small?999:440)+'px';cab.style.top=top+height-(small?102:112)+'px'
   cargo.style.left=x+'px';cargo.style.top=top+12+'px';this.roof=top+(innerHeight<481?40:54);coach.style.left=x+'px';coach.style.top=top+height-(small?146:158)+'px';coach.style.maxWidth=Math.min(width-24,470)+'px'
  },
  // Where the train rolls next. `auto` is the unattended speed used on the map.
  move(dt,at,auto){
   angle=at
   if(!driving){speed+=(auto-speed)*(1-Math.exp(-dt*2));angle+=speed*dt;return angle}
   if(document.querySelector('dialog').open)hold=false
   power+=((hold?1:0)-power)*(1-Math.exp(-dt*6))
   const waiting=gifts.map((g,i)=>[i,ahead(stopAngle(i)+.12,at)-.12]).sort((a,b)=>a[1]-b[1]),near=waiting[0]
   const wanted=waiting.find(([i])=>gifts[i].state==='aboard')
   const was=speed
   if(hold&&docked>=0&&power>.3){docked=-1;this.onDock?.(-1)}
   if(docked>=0)speed=0
   else if(hold)speed+=power*PULL*(1-(speed/TOP)**2)*dt
   else if(speed>0){
    // The guard helps: braking bends a little so the engine settles exactly in the light.
    const d=near[1],need=d>.001?speed*speed/(2*d):9
    const brake=firm?.45:touched&&need>.115&&need<.46?need:BRAKE
    speed=Math.max(0,speed-brake*(1-power)*dt)
   }
   // Nobody ever bumps into a sheep.
   let sheep=9
   for(const f of flocks)if(!f.away)sheep=Math.min(sheep,ahead(f.a,at))
   if(sheep<2)speed=Math.min(speed,Math.sqrt(.9*Math.max(0,sheep-.27)))
   if(speed<.004&&!hold){
    speed=0
    if(touched&&docked<0&&Math.abs(near[1])<.13){
     docked=near[0];tail=near[1];sfx('halt');rock=-.05
     if(gifts[docked].state==='aboard')deliver(docked);else say('Hello again! Step off, or hold Go.',3)
     this.onDock?.(docked)
    }
   }
   angle+=speed*dt
   if(docked>=0){const step=tail*(1-Math.exp(-dt*3));angle+=step;tail-=step}
   sway+=(-(speed-was)/Math.max(dt,.001)*.12-sway)*(1-Math.exp(-dt*5))
   const need=wanted&&wanted[1]>0?speed*speed/(2*wanted[1]):0,ready=hold&&need>.17&&need<.5&&sheep>wanted[1],first=wanted&&wanted[1]>-.03&&wanted[1]<sheep
   go.classList.toggle('ease',ready);go.style.setProperty('--v',(speed/TOP).toFixed(3));pipe.classList.toggle('call',sheep<.95&&!first)
   if(sheep<.8&&!first&&docked<0)say('Sheep on the line! Blow the whistle.',.4)
   else if(ready)say('Let go now',.5)
   else if(wanted&&wanted[0]!==near[0]&&near[1]<0&&!hold&&speed===0&&docked<0)say('Hold Go for the next golden light.')
   else if(touched&&docked<0)say(hold||speed>0?'':left()?'Hold Go for the next golden light.':'Hold Go and enjoy the ride.')
   return angle
  },
  // Everything beside the line, whatever is moving the train.
  scenery(dt,t,at){
   angle=at;clock=t
   beat+=dt*(driving?speed:Math.max(speed,.2))
   if(beat>.062){beat%=.062;puff(.82,2.95,0,1.7,.42,1.5);if(driving)sfx('chuff')}
   rock+=-rock*Math.min(1,dt*4);engine.rotation.z=(driving?sway:0)+rock*Math.sin(t*13)
   jolt*=Math.exp(-dt*5)
   for(const f of flocks){
    const d=ahead(f.a,at),past=tau-d
    if(!f.away&&(!driving&&d<.75||past<1.35)){f.away=1;f.late=t-.4}
    if(f.away&&past>1.75&&d>1.45){f.away=0;f.late=t}
    f.sheep.forEach((s,j)=>{
     if(t-f.late>j*.13)s.k=T.MathUtils.clamp(s.k+(f.away?1:-1)*dt*2.1,0,1)
     const e=s.k*s.k*(3-2*s.k),a=T.MathUtils.lerp(s.a,s.mound[0],e),r=T.MathUtils.lerp(s.r,s.mound[1],e)
     const joy=s.k===1&&past<1.3?Math.abs(Math.sin(t*6+j))*.22:Math.max(0,Math.sin(t*1.3+s.a*9+j*2)-.93)*1.4
     s.g.position.set(Math.sin(a)*r,T.MathUtils.lerp(.14,-.16,e)+Math.sin(s.k*Math.PI)*1.5+joy,Math.cos(a)*r)
     s.g.rotation.y=a+(s.k===0||s.k===1?s.turn+.16*Math.sin(t*.8+j*2):s.turn+(f.away?1:-1)*e*1.4);s.g.rotation.z=.25*Math.sin(s.k*tau)
    })
   }
   for(const o of drifts){
    const d=ahead(o.a,at)
    if(!o.gone&&d<.2){
     o.gone=true;sfx('drift');jolt=driving?1:0
     for(let j=0;j<4;j++)sparks.puff(v3.set(Math.sin(o.a)*(11.4+j*.4),.6+j*.2,Math.cos(o.a)*(11.4+j*.4)),{n:30,speed:4.4,color:'#f2f8ff',life:1,gravity:7})
     for(let j=0;j<8;j++)puff(1.7,.6+Math.random()*.7,(j%2?1:-1)*(.5+Math.random()*.5),1.5+Math.random(),.36,.8,3)
     if(driving)speed*=.86
    }
    if(o.gone&&d<tau-2.1&&d>1.2)o.gone=false
    o.k+=((o.gone?0:1)-o.k)*(1-Math.exp(-dt*(o.gone?20:2)));o.g.scale.set(o.k*1.1,Math.max(.001,o.k),o.k*1.1);o.g.visible=o.k>.02
   }
   beams.forEach((b,i)=>{
    const want=driving&&gifts[i].state==='aboard'?1:0;b.k+=(want-b.k)*(1-Math.exp(-dt*3.5));b.g.visible=b.k>.02
    b.m.scale.set(b.k,1+(1-b.k)*.8,b.k);b.m.material.opacity=b.k*(.8+.2*Math.sin(t*3));b.r.scale.setScalar(want?1+.05*Math.sin(t*3):2-b.k);b.r.visible=b.k>.2
   })
   parcels();steam(dt);sparks.update(t,innerHeight*Math.min(devicePixelRatio,1.8))
  },
  still(){
   for(let j=0;j<6;j++)puff(.82-j*.45,3+j*.4,0,0,.42+j*.05,9);puffs.forEach(o=>o.v.set(0,0,0))
   for(const f of flocks)f.sheep.forEach(s=>{s.g.position.set(Math.sin(s.mound[0])*s.mound[1],-.16,Math.cos(s.mound[0])*s.mound[1]);s.g.rotation.y=s.mound[0]+s.turn})
   steam(.6)
  }
 }
}
